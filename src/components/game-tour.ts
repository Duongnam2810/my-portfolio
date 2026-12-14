import { driver, type DriveStep, type Driver } from "driver.js";
import "driver.js/dist/driver.css";
import "./game-tour.css";
import {
  GAME_TOUR_LABELS,
  GAME_TOUR_STEPS,
  type GameTourStepConfig,
  type IframeTargetMatcher,
} from "@/src/lib/game-tour-steps";

export type GameTourController = {
  destroy: () => void;
  isActive: () => boolean;
};

export type StartGameTourOptions = {
  iframe: HTMLIFrameElement | null;
  stageInner: HTMLDivElement | null;
  waitForPlayerReady?: boolean;
  settleIfReady?: boolean;
  signal?: AbortSignal;
  onStart?: () => void;
  onFinish?: () => void;
};

type FrameInfo = {
  doc: Document;
  win: Window;
  /** Offset from the root iframe's border-box top-left to this frame's viewport top-left. */
  offsetX: number;
  offsetY: number;
};

type ResolvedIframeTarget = {
  element: Element;
  frame: FrameInfo;
};

type AnchorBinding = {
  anchor: HTMLDivElement;
  matchers: IframeTargetMatcher[];
  resolved: ResolvedIframeTarget;
};

type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
};

const ISPRING_CHROME_SELECTOR =
  ".universal-control-panel, .universal-top-panel, .universal-side-panel, .universal_mini";

let activeController: GameTourController | null = null;

function isDocumentFullscreen(): boolean {
  const doc = document as FullscreenDocument;
  return Boolean(document.fullscreenElement ?? doc.webkitFullscreenElement ?? null);
}

function isElementVisible(el: Element, win: Window): boolean {
  if (!el.isConnected) return false;
  if (el.getClientRects().length === 0) return false;

  const rect = el.getBoundingClientRect();
  if (rect.width < 4 || rect.height < 4) return false;

  let cur: Element | null = el;
  while (cur) {
    const style = win.getComputedStyle(cur);
    if (
      style.display === "none" ||
      style.visibility === "hidden" ||
      style.visibility === "collapse" ||
      Number.parseFloat(style.opacity) <= 0.01
    ) {
      return false;
    }
    cur = cur.parentElement;
  }

  return true;
}

function collectSameOriginFrames(rootIframe: HTMLIFrameElement): FrameInfo[] {
  const frames: FrameInfo[] = [];

  const visit = (frameEl: HTMLIFrameElement, parentOffsetX: number, parentOffsetY: number) => {
    try {
      const win = frameEl.contentWindow;
      const doc = frameEl.contentDocument || win?.document;
      if (!win || !doc) return;

      const offsetX = parentOffsetX + frameEl.clientLeft;
      const offsetY = parentOffsetY + frameEl.clientTop;
      frames.push({ doc, win, offsetX, offsetY });

      const nestedFrames = doc.querySelectorAll("iframe");
      nestedFrames.forEach((nested) => {
        const nestedRect = nested.getBoundingClientRect();
        visit(nested, offsetX + nestedRect.left, offsetY + nestedRect.top);
      });
    } catch {
      // Ignore cross-origin frame access errors.
    }
  };

  visit(rootIframe, 0, 0);
  return frames;
}

function getElementLabelText(el: Element): string {
  return [
    el.textContent ?? "",
    el.getAttribute("aria-label") ?? "",
    el.getAttribute("title") ?? "",
  ]
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

function findIframeTarget(
  rootIframe: HTMLIFrameElement,
  matchers: IframeTargetMatcher[]
): ResolvedIframeTarget | null {
  const iframeRect = rootIframe.getBoundingClientRect();
  if (iframeRect.width < 10 || iframeRect.height < 10) return null;

  const frames = collectSameOriginFrames(rootIframe);
  if (frames.length === 0) return null;

  for (const matcher of matchers) {
    for (const frame of frames) {
      let candidates: NodeListOf<Element>;
      try {
        candidates = frame.doc.querySelectorAll(matcher.selector);
      } catch {
        continue;
      }

      for (const el of candidates) {
        if (matcher.labelMatch && !matcher.labelMatch.test(getElementLabelText(el))) {
          continue;
        }
        if (!isElementVisible(el, frame.win)) {
          continue;
        }

        const rect = el.getBoundingClientRect();
        const relLeft = frame.offsetX + rect.left;
        const relTop = frame.offsetY + rect.top;
        const relRight = relLeft + rect.width;
        const relBottom = relTop + rect.height;

        // Ensure the matched element actually intersects the visible iframe viewport.
        if (
          relRight <= 2 ||
          relBottom <= 2 ||
          relLeft >= iframeRect.width - 2 ||
          relTop >= iframeRect.height - 2
        ) {
          continue;
        }

        if (matcher.requireVisibleChild) {
          const children = el.querySelectorAll(matcher.requireVisibleChild);
          let hasVisibleChild = false;
          for (const child of children) {
            if (isElementVisible(child, frame.win)) {
              hasVisibleChild = true;
              break;
            }
          }
          if (!hasVisibleChild) continue;
        }

        return { element: el, frame };
      }
    }
  }

  return null;
}

function delay(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) return Promise.resolve();
  return new Promise((resolve) => {
    const timer = window.setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);

    const onAbort = () => {
      window.clearTimeout(timer);
      resolve();
    };

    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

function isISpringDomReady(iframe: HTMLIFrameElement): boolean {
  try {
    const win = iframe.contentWindow;
    const doc = iframe.contentDocument || win?.document;
    if (!win || !doc || doc.readyState === "loading") return false;

    const preloader = doc.getElementById("preloader");
    if (preloader && isElementVisible(preloader, win)) {
      return false;
    }

    const chrome = doc.querySelector(ISPRING_CHROME_SELECTOR);
    if (chrome && isElementVisible(chrome, win)) {
      return true;
    }

    const playerView = doc.getElementById("playerView");
    return Boolean(playerView && playerView.childElementCount > 0);
  } catch {
    return true;
  }
}

async function waitForISpringReady(
  iframe: HTMLIFrameElement,
  settleIfReady: boolean,
  signal?: AbortSignal
): Promise<void> {
  const maxWaitMs = 2600;
  const pollIntervalMs = 120;
  const startedAt = Date.now();
  let hadToWait = false;

  while (!signal?.aborted && Date.now() - startedAt < maxWaitMs) {
    if (isISpringDomReady(iframe)) {
      if (hadToWait || settleIfReady) {
        // Allow iSpring's post-mount rAF layout/scaling pass to settle before reading rects.
        await delay(260, signal);
      }
      return;
    }
    hadToWait = true;
    await delay(pollIntervalMs, signal);
  }
}

function positionAnchor(
  binding: AnchorBinding,
  iframe: HTMLIFrameElement,
  stageInner: HTMLDivElement
): void {
  if (!binding.resolved.element.isConnected) {
    const reResolved = findIframeTarget(iframe, binding.matchers);
    if (!reResolved) return;
    binding.resolved = reResolved;
  }

  const stageRect = stageInner.getBoundingClientRect();
  const iframeRect = iframe.getBoundingClientRect();
  const targetRect = binding.resolved.element.getBoundingClientRect();

  const rawLeft =
    iframeRect.left - stageRect.left + binding.resolved.frame.offsetX + targetRect.left;
  const rawTop =
    iframeRect.top - stageRect.top + binding.resolved.frame.offsetY + targetRect.top;

  const left = Math.max(0, Math.min(rawLeft, stageRect.width));
  const top = Math.max(0, Math.min(rawTop, stageRect.height));
  const right = Math.max(left, Math.min(rawLeft + targetRect.width, stageRect.width));
  const bottom = Math.max(top, Math.min(rawTop + targetRect.height, stageRect.height));

  binding.anchor.style.left = `${Math.round(left)}px`;
  binding.anchor.style.top = `${Math.round(top)}px`;
  binding.anchor.style.width = `${Math.max(4, Math.round(right - left))}px`;
  binding.anchor.style.height = `${Math.max(4, Math.round(bottom - top))}px`;
}

export function destroyActiveGameTour(): void {
  activeController?.destroy();
  activeController = null;
}

export async function startGameTour(
  options: StartGameTourOptions
): Promise<GameTourController | null> {
  const {
    iframe,
    stageInner,
    waitForPlayerReady = false,
    settleIfReady = false,
    signal,
    onStart,
    onFinish,
  } = options;

  if (signal?.aborted || isDocumentFullscreen()) {
    return null;
  }

  if (waitForPlayerReady && iframe) {
    await waitForISpringReady(iframe, settleIfReady, signal);
  }

  if (signal?.aborted || isDocumentFullscreen()) {
    return null;
  }

  // Close any previous active tour before starting a fresh one.
  destroyActiveGameTour();

  const anchorBindings: AnchorBinding[] = [];
  const driveSteps: DriveStep[] = [];

  const syncAllAnchors = () => {
    if (!iframe || !stageInner) return;
    for (const binding of anchorBindings) {
      positionAnchor(binding, iframe, stageInner);
    }
  };

  for (const step of GAME_TOUR_STEPS as readonly GameTourStepConfig[]) {
    if (step.target.kind === "parent") {
      const targetEl = document.querySelector(step.target.selector);
      if (!targetEl || !isElementVisible(targetEl, window)) {
        continue;
      }

      driveSteps.push({
        element: targetEl,
        popover: {
          title: step.title,
          description: step.description,
          side: step.side,
          align: step.align,
        },
      });
      continue;
    }

    if (!iframe || !stageInner) continue;
    const resolved = findIframeTarget(iframe, step.target.matchers);
    if (!resolved) continue;

    const anchor = document.createElement("div");
    anchor.className = "gp-tour-anchor";
    anchor.setAttribute("aria-hidden", "true");
    anchor.dataset.tourAnchor = step.id;
    stageInner.appendChild(anchor);

    const binding: AnchorBinding = {
      anchor,
      matchers: step.target.matchers,
      resolved,
    };
    positionAnchor(binding, iframe, stageInner);
    anchorBindings.push(binding);

    driveSteps.push({
      element: anchor,
      onHighlightStarted: () => {
        syncAllAnchors();
      },
      popover: {
        title: step.title,
        description: step.description,
        side: step.side,
        align: step.align,
      },
    });
  }

  if (driveSteps.length === 0) {
    anchorBindings.forEach((b) => b.anchor.remove());
    return null;
  }

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let driverInstance: Driver | null = null;
  let cleanedUp = false;
  let syncRafId: number | null = null;
  let settleTimerId: number | null = null;
  let resizeObserver: ResizeObserver | null = null;

  const scheduleAnchorSyncAndRefresh = () => {
    if (cleanedUp || !driverInstance?.isActive()) return;

    if (syncRafId !== null) {
      window.cancelAnimationFrame(syncRafId);
    }
    syncRafId = window.requestAnimationFrame(() => {
      syncRafId = null;
      if (cleanedUp || !driverInstance?.isActive()) return;
      syncAllAnchors();
      driverInstance.refresh();
    });

    // iSpring recalculates player scale asynchronously after resize; sync once more after settle.
    if (settleTimerId !== null) {
      window.clearTimeout(settleTimerId);
    }
    settleTimerId = window.setTimeout(() => {
      settleTimerId = null;
      if (cleanedUp || !driverInstance?.isActive()) return;
      syncAllAnchors();
      driverInstance.refresh();
    }, 180);
  };

  const handleFullscreenChange = () => {
    if (isDocumentFullscreen()) {
      driverInstance?.destroy();
    }
  };

  const handleAbort = () => {
    driverInstance?.destroy();
  };

  const cleanup = () => {
    if (cleanedUp) return;
    cleanedUp = true;

    if (syncRafId !== null) {
      window.cancelAnimationFrame(syncRafId);
      syncRafId = null;
    }
    if (settleTimerId !== null) {
      window.clearTimeout(settleTimerId);
      settleTimerId = null;
    }

    resizeObserver?.disconnect();
    resizeObserver = null;

    window.removeEventListener("resize", scheduleAnchorSyncAndRefresh);
    document.removeEventListener("fullscreenchange", handleFullscreenChange);
    document.removeEventListener("webkitfullscreenchange", handleFullscreenChange);
    signal?.removeEventListener("abort", handleAbort);

    anchorBindings.forEach((b) => b.anchor.remove());
    anchorBindings.length = 0;

    if (activeController === controller) {
      activeController = null;
    }

    onFinish?.();
  };

  driverInstance = driver({
    steps: driveSteps,
    animate: !prefersReducedMotion,
    smoothScroll: !prefersReducedMotion,
    allowClose: true,
    allowKeyboardControl: true,
    disableActiveInteraction: true,
    overlayClickBehavior: "close",
    overlayColor: "#0b0e14",
    overlayOpacity: 0.62,
    stagePadding: 6,
    stageRadius: 10,
    popoverOffset: 12,
    popoverClass: "gp-tour-popover",
    showProgress: true,
    progressText: GAME_TOUR_LABELS.progress,
    nextBtnText: GAME_TOUR_LABELS.next,
    prevBtnText: GAME_TOUR_LABELS.prev,
    doneBtnText: GAME_TOUR_LABELS.done,
    closeBtnLabel: GAME_TOUR_LABELS.close,
    showButtons: ["previous", "next", "close"],
    onDestroyed: cleanup,
  });

  const controller: GameTourController = {
    destroy: () => {
      if (driverInstance?.isActive()) {
        driverInstance.destroy();
      } else {
        cleanup();
      }
    },
    isActive: () => Boolean(driverInstance?.isActive()),
  };

  activeController = controller;

  if (anchorBindings.length > 0 && stageInner && typeof ResizeObserver !== "undefined") {
    resizeObserver = new ResizeObserver(scheduleAnchorSyncAndRefresh);
    resizeObserver.observe(stageInner);
  }
  window.addEventListener("resize", scheduleAnchorSyncAndRefresh, { passive: true });
  document.addEventListener("fullscreenchange", handleFullscreenChange);
  document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
  signal?.addEventListener("abort", handleAbort, { once: true });

  onStart?.();
  driverInstance.drive(0);

  return controller;
}
