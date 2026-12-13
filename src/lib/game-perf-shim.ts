/**
 * Lightweight runtime Performance Shim injected into proxied iSpring HTML5 game entry files.
 *
 * Goals:
 * - Track setInterval / setTimeout / requestAnimationFrame so the parent player can stop
 *   every loop instantaneously (< 1ms) on Back / Restart / Switch via window.__dnamTeardown().
 * - Pause rAF loops and active audio/video automatically while the tab is hidden.
 * - Force async decoding on dynamically injected slide <img> tags to prevent main-thread stalls.
 * - Release GPU work (blur filters, will-change, CSS animations) on hidden slides.
 * - Pause detached <audio>/<video> elements removed from DOM without breaking reused audio pools.
 */

export const GAME_SHIM_VERSION = "1";

const SHIM_STYLE = `<style data-dnam-shim="${GAME_SHIM_VERSION}">
#playerView [style*="visibility: hidden"],
#playerView [style*="visibility:hidden"],
#playerView [style*="display: none"],
#playerView [style*="display:none"] {
  will-change: auto !important;
  filter: none !important;
  -webkit-filter: none !important;
  animation-play-state: paused !important;
}
#playerView [style*="blur("] {
  filter: none !important;
  -webkit-filter: none !important;
}
</style>`;

const SHIM_SCRIPT = `<script data-dnam-shim="${GAME_SHIM_VERSION}">
(function () {
  if (window.__dnamShimInstalled) return;
  window.__dnamShimInstalled = true;

  var intervals = new Set();
  var timeouts = new Set();
  var rafs = new Set();
  var pausedRafQueue = [];
  var canceledSyntheticRafs = new Set();
  var nextSyntheticRafId = -1;
  var tearingDown = false;
  var pausedByVisibility = typeof WeakSet === "function" ? new WeakSet() : null;
  var observer = null;

  var nativeSetInterval = window.setInterval.bind(window);
  var nativeClearInterval = window.clearInterval.bind(window);
  var nativeSetTimeout = window.setTimeout.bind(window);
  var nativeClearTimeout = window.clearTimeout.bind(window);
  var nativeRAF = window.requestAnimationFrame ? window.requestAnimationFrame.bind(window) : null;
  var nativeCAF = window.cancelAnimationFrame ? window.cancelAnimationFrame.bind(window) : null;

  window.setInterval = function (fn, delay) {
    if (tearingDown) return 0;
    var args = Array.prototype.slice.call(arguments);
    var id = nativeSetInterval.apply(window, args);
    intervals.add(id);
    return id;
  };

  window.clearInterval = function (id) {
    intervals.delete(id);
    return nativeClearInterval(id);
  };

  window.setTimeout = function (fn, delay) {
    if (tearingDown) return 0;
    var rest = Array.prototype.slice.call(arguments, 2);
    if (typeof fn === "function") {
      var id;
      var wrapped = function () {
        timeouts.delete(id);
        if (tearingDown) return;
        return fn.apply(this, rest);
      };
      id = nativeSetTimeout(wrapped, delay);
      timeouts.add(id);
      return id;
    }
    var rawId = nativeSetTimeout.apply(window, arguments);
    timeouts.add(rawId);
    return rawId;
  };

  window.clearTimeout = function (id) {
    timeouts.delete(id);
    return nativeClearTimeout(id);
  };

  if (nativeRAF && nativeCAF) {
    window.requestAnimationFrame = function (cb) {
      if (tearingDown) return 0;
      if (document.hidden) {
        var syntheticId = nextSyntheticRafId--;
        pausedRafQueue.push({ id: syntheticId, cb: cb });
        return syntheticId;
      }
      var id;
      var wrapped = function (ts) {
        rafs.delete(id);
        if (tearingDown) return;
        return cb(ts);
      };
      id = nativeRAF(wrapped);
      rafs.add(id);
      return id;
    };

    window.cancelAnimationFrame = function (id) {
      if (id < 0) {
        canceledSyntheticRafs.add(id);
        return;
      }
      rafs.delete(id);
      return nativeCAF(id);
    };
  }

  function flushPausedRafs() {
    if (tearingDown || !nativeRAF || pausedRafQueue.length === 0) return;
    var queue = pausedRafQueue;
    pausedRafQueue = [];
    for (var i = 0; i < queue.length; i++) {
      var item = queue[i];
      if (canceledSyntheticRafs.has(item.id)) {
        canceledSyntheticRafs.delete(item.id);
        continue;
      }
      (function (cb) {
        var realId;
        realId = nativeRAF(function (ts) {
          rafs.delete(realId);
          if (tearingDown) return;
          return cb(ts);
        });
        rafs.add(realId);
      })(item.cb);
    }
  }

  function stopDetachedMedia(root) {
    if (!root || root.nodeType !== 1) return;
    var tag = root.tagName;
    if (tag === "AUDIO" || tag === "VIDEO") {
      try {
        root.pause();
        root.muted = true;
      } catch (e) {}
      return;
    }
    if (root.querySelectorAll) {
      var list = root.querySelectorAll("audio, video");
      for (var i = 0; i < list.length; i++) {
        try {
          list[i].pause();
          list[i].muted = true;
        } catch (e) {}
      }
    }
  }

  function tuneAddedNode(root) {
    if (!root || root.nodeType !== 1) return;
    var tag = root.tagName;
    if (tag === "IMG") {
      try {
        if (!root.getAttribute("decoding")) root.decoding = "async";
      } catch (e) {}
      return;
    }
    if (tag === "AUDIO" || tag === "VIDEO") {
      try {
        if (!root.getAttribute("preload")) root.preload = "metadata";
      } catch (e) {}
      return;
    }
    if (!root.querySelectorAll) return;
    var imgs = root.querySelectorAll("img:not([decoding])");
    for (var i = 0; i < imgs.length; i++) {
      try {
        imgs[i].decoding = "async";
      } catch (e) {}
    }
    var medias = root.querySelectorAll("audio:not([preload]), video:not([preload])");
    for (var j = 0; j < medias.length; j++) {
      try {
        medias[j].preload = "metadata";
      } catch (e) {}
    }
  }

  function startObserver() {
    if (tearingDown || observer || typeof MutationObserver === "undefined") return;
    var target = document.body || document.documentElement;
    if (!target) return;
    tuneAddedNode(target);
    observer = new MutationObserver(function (mutations) {
      if (tearingDown) return;
      for (var i = 0; i < mutations.length; i++) {
        var m = mutations[i];
        var added = m.addedNodes;
        for (var a = 0; a < added.length; a++) {
          tuneAddedNode(added[a]);
        }
        var removed = m.removedNodes;
        for (var r = 0; r < removed.length; r++) {
          stopDetachedMedia(removed[r]);
        }
      }
    });
    observer.observe(target, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startObserver, { once: true });
  } else {
    startObserver();
  }

  document.addEventListener("visibilitychange", function () {
    if (tearingDown) return;
    var medias = document.querySelectorAll("audio, video");
    if (document.hidden) {
      for (var i = 0; i < medias.length; i++) {
        var el = medias[i];
        try {
          if (!el.paused && !el.ended) {
            if (pausedByVisibility) pausedByVisibility.add(el);
            el.pause();
          }
        } catch (e) {}
      }
    } else {
      flushPausedRafs();
      if (pausedByVisibility) {
        for (var j = 0; j < medias.length; j++) {
          var item = medias[j];
          if (pausedByVisibility.has(item)) {
            pausedByVisibility.delete(item);
            try {
              var p = item.play();
              if (p && typeof p.catch === "function") p.catch(function () {});
            } catch (e) {}
          }
        }
      }
    }
  });

  function teardown() {
    if (tearingDown) return;
    tearingDown = true;

    if (observer) {
      try {
        observer.disconnect();
      } catch (e) {}
      observer = null;
    }

    intervals.forEach(function (id) {
      try {
        nativeClearInterval(id);
      } catch (e) {}
    });
    intervals.clear();

    timeouts.forEach(function (id) {
      try {
        nativeClearTimeout(id);
      } catch (e) {}
    });
    timeouts.clear();

    if (nativeCAF) {
      rafs.forEach(function (id) {
        try {
          nativeCAF(id);
        } catch (e) {}
      });
    }
    rafs.clear();
    pausedRafQueue.length = 0;
    canceledSyntheticRafs.clear();

    try {
      var medias = document.querySelectorAll("audio, video");
      for (var i = 0; i < medias.length; i++) {
        try {
          medias[i].pause();
          medias[i].muted = true;
        } catch (e) {}
      }
    } catch (e) {}
  }

  window.__dnamTeardown = teardown;
  window.addEventListener("pagehide", teardown);
})();
</script>`;

const SHIM_SNIPPET = `${SHIM_STYLE}\n${SHIM_SCRIPT}\n`;

/**
 * Injects the Performance Shim before the first <script> tag (or before </head>) so it
 * wraps timers/rAF before iSpring's data/player.js executes while keeping <meta charset> first.
 */
export function injectGamePerfShim(html: string): string {
  if (html.includes("data-dnam-shim=")) {
    return html;
  }

  const firstScriptMatch = /<script\b/i.exec(html);
  if (firstScriptMatch && firstScriptMatch.index !== undefined) {
    const idx = firstScriptMatch.index;
    return `${html.slice(0, idx)}${SHIM_SNIPPET}${html.slice(idx)}`;
  }

  const headCloseMatch = /<\/head>/i.exec(html);
  if (headCloseMatch && headCloseMatch.index !== undefined) {
    const idx = headCloseMatch.index;
    return `${html.slice(0, idx)}${SHIM_SNIPPET}${html.slice(idx)}`;
  }

  return `${SHIM_SNIPPET}${html}`;
}
