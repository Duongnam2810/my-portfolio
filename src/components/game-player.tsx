"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import ThemeToggle from "@/src/components/theme-toggle";
import type { GameTourController } from "@/src/components/game-tour";
import { GAME_TOUR_STORAGE_KEY } from "@/src/lib/game-tour-steps";
import { getGameIframeSrc, type PowerPointGame } from "@/src/lib/games-shared";
import "./game-player.css";

let gameTourSeenInSession = false;

function hasSeenGameTour(): boolean {
  if (gameTourSeenInSession) return true;
  try {
    return window.localStorage.getItem(GAME_TOUR_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function markGameTourSeen(): void {
  gameTourSeenInSession = true;
  try {
    window.localStorage.setItem(GAME_TOUR_STORAGE_KEY, "1");
  } catch {
    // Keep in-memory session flag when storage is unavailable.
  }
}

type FullscreenCapableElement = HTMLDivElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

type FullscreenCapableDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};

type ShimmedGameWindow = Window & {
  __dnamTeardown?: () => void;
};

function GameSwitcher({
  allGames,
  activeSlug,
  onSelectOther,
}: {
  allGames: PowerPointGame[];
  activeSlug: string;
  onSelectOther: () => void;
}) {
  const scrollerRef = React.useRef<HTMLDivElement | null>(null);
  const draggedRef = React.useRef(false);
  const [dragging, setDragging] = React.useState(false);
  const [scrollState, setScrollState] = React.useState({
    canLeft: false,
    canRight: false,
    overflows: false,
  });

  const activeIndex = Math.max(
    0,
    allGames.findIndex((item) => item.slug === activeSlug)
  );
  const pad2 = (n: number) => (n < 10 ? `0${n}` : `${n}`);

  const updateScrollState = React.useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    const overflows = maxScroll > 2;
    const canLeft = overflows && el.scrollLeft > 2;
    const canRight = overflows && el.scrollLeft < maxScroll - 2;
    setScrollState((prev) =>
      prev.canLeft === canLeft && prev.canRight === canRight && prev.overflows === overflows
        ? prev
        : { canLeft, canRight, overflows }
    );
  }, []);

  React.useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const activeTab = el.querySelector<HTMLElement>('[aria-current="page"]');
    if (activeTab) {
      const targetLeft = activeTab.offsetLeft - (el.clientWidth - activeTab.offsetWidth) / 2;
      el.scrollLeft = Math.max(0, targetLeft);
    }

    updateScrollState();

    const onWheel = (event: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth + 2) return;
      const delta =
        Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      if (delta === 0) return;
      event.preventDefault();
      el.scrollLeft += delta;
    };

    const ro = new ResizeObserver(updateScrollState);
    ro.observe(el);
    el.addEventListener("scroll", updateScrollState, { passive: true });
    el.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", updateScrollState);
      el.removeEventListener("wheel", onWheel);
    };
  }, [activeSlug, allGames.length, updateScrollState]);

  const handleMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const el = scrollerRef.current;
    if (!el || el.scrollWidth <= el.clientWidth + 2) return;

    const startX = event.clientX;
    const startScrollLeft = el.scrollLeft;
    let moved = false;
    draggedRef.current = false;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const dx = moveEvent.clientX - startX;
      if (!moved && Math.abs(dx) > 5) {
        moved = true;
        draggedRef.current = true;
        setDragging(true);
      }
      if (moved) {
        moveEvent.preventDefault();
        el.scrollLeft = startScrollLeft - dx;
      }
    };

    const onMouseUp = () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      if (moved) {
        setDragging(false);
        window.setTimeout(() => {
          draggedRef.current = false;
        }, 60);
      }
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  };

  const scrollByStep = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.max(200, Math.round(el.clientWidth * 0.65));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * step, behavior: reduced ? "auto" : "smooth" });
  };

  if (allGames.length <= 1) return null;

  return (
    <div
      className="gp-switcher-bar"
      data-tour="game-switcher"
      data-overflow={scrollState.overflows ? "true" : undefined}
    >
      <span className="gp-switcher-meta" aria-hidden="true">
        <span className="gp-switcher-label">Trò chơi</span>
        <span className="gp-switcher-count">
          {pad2(activeIndex + 1)} / {pad2(allGames.length)}
        </span>
      </span>

      <div
        className="gp-switcher-shell"
        data-can-left={scrollState.canLeft ? "true" : undefined}
        data-can-right={scrollState.canRight ? "true" : undefined}
      >
        {scrollState.overflows && (
          <button
            type="button"
            className="gp-switcher-arrow"
            disabled={!scrollState.canLeft}
            onClick={() => scrollByStep(-1)}
            aria-label="Cuộn danh sách trò chơi sang trái"
          >
            <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12.5 5 7.5 10l5 5" />
            </svg>
          </button>
        )}

        <nav
          ref={scrollerRef}
          className="gp-switcher"
          aria-label="Chọn trò chơi PowerPoint"
          data-scrollable={scrollState.overflows ? "true" : undefined}
          data-dragging={dragging ? "true" : undefined}
          data-fade-left={scrollState.canLeft ? "true" : undefined}
          data-fade-right={scrollState.canRight ? "true" : undefined}
          onMouseDown={handleMouseDown}
        >
          {allGames.map((item) => {
            const active = item.slug === activeSlug;
            return (
              <Link
                key={item.slug}
                href={`/play/${item.slug}`}
                className="gp-tab"
                draggable={false}
                aria-current={active ? "page" : undefined}
                onClick={(event) => {
                  if (draggedRef.current) {
                    event.preventDefault();
                    event.stopPropagation();
                    return;
                  }
                  if (!active) onSelectOther();
                }}
              >
                <span
                  className="gp-tab-dot"
                  data-ready={item.isPlayable ? "true" : "false"}
                  aria-hidden="true"
                />
                <span>{item.title}</span>
              </Link>
            );
          })}
        </nav>

        {scrollState.overflows && (
          <button
            type="button"
            className="gp-switcher-arrow"
            disabled={!scrollState.canRight}
            onClick={() => scrollByStep(1)}
            aria-label="Cuộn danh sách trò chơi sang phải"
          >
            <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 5 12.5 10l-5 5" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}

export default function GamePlayer({
  game,
  allGames,
}: {
  game: PowerPointGame;
  allGames: PowerPointGame[];
}) {
  const stageRef = React.useRef<FullscreenCapableElement | null>(null);
  const stageInnerRef = React.useRef<HTMLDivElement | null>(null);
  const iframeRef = React.useRef<HTMLIFrameElement | null>(null);
  const isStoppedRef = React.useRef(false);
  const resetRafRef = React.useRef<number | null>(null);
  const tourControllerRef = React.useRef<GameTourController | null>(null);
  const tourAbortRef = React.useRef<AbortController | null>(null);
  const tourLaunchingRef = React.useRef(false);
  const iframeSrc = getGameIframeSrc(game);
  const isPlayable = Boolean(iframeSrc);

  const [reloadCount, setReloadCount] = React.useState(0);
  const [isResetting, setIsResetting] = React.useState(false);
  const [loadedRunKey, setLoadedRunKey] = React.useState<string | null>(null);
  const [erroredRunKey, setErroredRunKey] = React.useState<string | null>(null);
  const [isNativeFullscreen, setIsNativeFullscreen] = React.useState(false);
  const [isPseudoFullscreen, setIsPseudoFullscreen] = React.useState(false);

  const runKey = iframeSrc ? `${iframeSrc}#${reloadCount}` : null;
  const isLoading = Boolean(
    isResetting || (runKey && loadedRunKey !== runKey && erroredRunKey !== runKey)
  );
  const hasError = Boolean(!isResetting && runKey && erroredRunKey === runKey);
  const isFullscreen = isNativeFullscreen || isPseudoFullscreen;

  const stopIframeMedia = React.useCallback(() => {
    const iframe = iframeRef.current;
    if (!iframe || isStoppedRef.current) return;
    isStoppedRef.current = true;

    const pauseDocument = (doc: Document) => {
      doc.querySelectorAll<HTMLMediaElement>("audio, video").forEach((media) => {
        try {
          media.pause();
          media.muted = true;
        } catch {
          // Ignore detached media errors.
        }
      });
      doc.querySelectorAll("iframe").forEach((nested) => {
        try {
          const nestedWin = nested.contentWindow as ShimmedGameWindow | null;
          nestedWin?.__dnamTeardown?.();
          if (nested.contentDocument) pauseDocument(nested.contentDocument);
          nested.src = "about:blank";
        } catch {
          // Ignore cross-origin nested frames.
        }
      });
    };

    try {
      const win = iframe.contentWindow as ShimmedGameWindow | null;
      win?.__dnamTeardown?.();
      const doc = iframe.contentDocument || win?.document;
      if (doc) pauseDocument(doc);
    } catch {
      // Ignore cross-origin restrictions.
    }

    try {
      iframe.src = "about:blank";
    } catch {
      // Ignore detached iframe errors.
    }
  }, []);

  React.useEffect(() => {
    if (isStoppedRef.current && iframeSrc) {
      // Reload cleanly if React <Activity> reactivates a previously stopped route.
      isStoppedRef.current = false;
      setIsResetting(false);
      setLoadedRunKey(null);
      setErroredRunKey(null);
      setReloadCount((prev) => prev + 1);
    }

    window.addEventListener("pagehide", stopIframeMedia);
    return () => {
      if (resetRafRef.current !== null) {
        window.cancelAnimationFrame(resetRafRef.current);
        resetRafRef.current = null;
      }
      window.removeEventListener("pagehide", stopIframeMedia);
      stopIframeMedia();
    };
  }, [iframeSrc, stopIframeMedia]);

  React.useEffect(() => {
    const doc = document as FullscreenCapableDocument;
    const syncFullscreen = () => {
      const activeEl = document.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
      setIsNativeFullscreen(Boolean(activeEl && activeEl === stageRef.current));
    };

    document.addEventListener("fullscreenchange", syncFullscreen);
    document.addEventListener("webkitfullscreenchange", syncFullscreen);
    return () => {
      document.removeEventListener("fullscreenchange", syncFullscreen);
      document.removeEventListener("webkitfullscreenchange", syncFullscreen);
    };
  }, []);

  React.useEffect(() => {
    if (!isPseudoFullscreen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsPseudoFullscreen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isPseudoFullscreen]);

  const stopTour = React.useCallback(() => {
    if (tourAbortRef.current) {
      tourAbortRef.current.abort();
      tourAbortRef.current = null;
    }
    if (tourControllerRef.current) {
      tourControllerRef.current.destroy();
      tourControllerRef.current = null;
    }
    tourLaunchingRef.current = false;
  }, []);

  const launchTour = React.useCallback(
    async ({
      waitForPlayerReady,
      settleIfReady = false,
      markSeen,
    }: {
      waitForPlayerReady: boolean;
      settleIfReady?: boolean;
      markSeen: boolean;
    }) => {
      if (isFullscreen) return;

      stopTour();
      const abortController = new AbortController();
      tourAbortRef.current = abortController;
      tourLaunchingRef.current = true;

      try {
        const { startGameTour } = await import("./game-tour");
        if (abortController.signal.aborted) return;

        const controller = await startGameTour({
          iframe: iframeRef.current,
          stageInner: stageInnerRef.current,
          waitForPlayerReady,
          settleIfReady,
          signal: abortController.signal,
          onStart: () => {
            if (markSeen) markGameTourSeen();
          },
          onFinish: () => {
            tourControllerRef.current = null;
          },
        });

        if (abortController.signal.aborted) {
          controller?.destroy();
          return;
        }

        tourControllerRef.current = controller;
      } catch {
        // Gracefully ignore tour load errors so gameplay is never interrupted.
      } finally {
        if (tourAbortRef.current === abortController) {
          tourAbortRef.current = null;
          tourLaunchingRef.current = false;
        }
      }
    },
    [isFullscreen, stopTour]
  );

  React.useEffect(() => {
    if (isFullscreen) {
      stopTour();
    }
  }, [isFullscreen, stopTour]);

  React.useEffect(() => {
    if (!isPlayable || isLoading || hasError || isFullscreen) return;
    if (hasSeenGameTour()) return;

    void launchTour({ waitForPlayerReady: true, settleIfReady: true, markSeen: true });
    return () => {
      stopTour();
    };
  }, [isPlayable, isLoading, hasError, isFullscreen, runKey, launchTour, stopTour]);

  React.useEffect(() => {
    return () => {
      stopTour();
    };
  }, [stopTour]);

  const handleSwitchGame = React.useCallback(() => {
    stopTour();
    stopIframeMedia();
    setIsResetting(true);
  }, [stopIframeMedia, stopTour]);

  const handleExitToPortfolio = React.useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
        return;
      }
      stopTour();
      stopIframeMedia();
      setIsResetting(true);
    },
    [stopIframeMedia, stopTour]
  );

  const handleRestart = () => {
    if (!isPlayable) return;
    stopTour();
    if (resetRafRef.current !== null) {
      window.cancelAnimationFrame(resetRafRef.current);
      resetRafRef.current = null;
    }
    stopIframeMedia();
    setLoadedRunKey(null);
    setErroredRunKey(null);
    setIsResetting(true);
    // Unmount the old iframe for one frame so the browser fully releases its memory/decoders.
    resetRafRef.current = window.requestAnimationFrame(() => {
      resetRafRef.current = null;
      isStoppedRef.current = false;
      setReloadCount((prev) => prev + 1);
      setIsResetting(false);
    });
  };

  const handleStartTourClick = () => {
    if (isFullscreen || tourLaunchingRef.current) return;
    void launchTour({ waitForPlayerReady: isPlayable, markSeen: true });
  };

  const handleToggleFullscreen = async () => {
    const el = stageRef.current;
    const doc = document as FullscreenCapableDocument;
    if (!el) return;

    if (isPseudoFullscreen) {
      setIsPseudoFullscreen(false);
      return;
    }

    if (isNativeFullscreen) {
      try {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        }
      } catch {
        setIsNativeFullscreen(false);
      }
      return;
    }

    try {
      if (el.requestFullscreen) {
        await el.requestFullscreen();
        return;
      }
      if (el.webkitRequestFullscreen) {
        await el.webkitRequestFullscreen();
        return;
      }
    } catch {
      // Fall back to CSS fullscreen on iOS Safari or restricted environments.
    }

    setIsPseudoFullscreen(true);
  };

  const firstOtherPlayable = allGames.find(
    (candidate) => candidate.slug !== game.slug && candidate.isPlayable
  );

  return (
    <div className="gp-page">
      <header className="gp-header">
        <div className="gp-header-left">
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- Intentional full reload to release iSpring iframe memory */}
          <a
            href="/#projects"
            className="gp-back-link"
            aria-label="Quay lại mục Giảng dạy"
            onClick={handleExitToPortfolio}
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 8H3m4-4L3 8l4 4" />
            </svg>
            <span className="gp-back-label">Quay lại Portfolio</span>
          </a>
          <div className="gp-title-wrap">
            <h1 className="gp-title">{game.title}</h1>
            <span className="gp-ratio-pill">16:9</span>
          </div>
        </div>

        <div className="gp-actions">
          {!isFullscreen && (
            <button
              type="button"
              className="gp-btn"
              data-tour="tour-trigger"
              onClick={handleStartTourClick}
              disabled={isPlayable && isLoading}
              aria-label="Mở hướng dẫn sử dụng"
              title="Hướng dẫn sử dụng"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <circle cx="12" cy="12" r="9.5" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.6 9.5a2.5 2.5 0 0 1 4.8.9c0 1.6-2.4 2.1-2.4 3.4" />
                <circle cx="12" cy="17.2" r="0.85" fill="currentColor" stroke="none" />
              </svg>
              <span className="gp-btn-label">Hướng dẫn</span>
            </button>
          )}

          <button
            type="button"
            className="gp-btn"
            data-tour="restart"
            onClick={handleRestart}
            disabled={!isPlayable}
            aria-label="Chơi lại từ đầu"
            title="Chơi lại từ đầu"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5" />
            </svg>
            <span className="gp-btn-label">Chơi lại</span>
          </button>

          <button
            type="button"
            className="gp-btn gp-btn-primary"
            data-tour="fullscreen"
            onClick={handleToggleFullscreen}
            aria-pressed={isFullscreen}
            aria-label={isFullscreen ? "Thoát toàn màn hình" : "Mở toàn màn hình"}
            title={isFullscreen ? "Thoát toàn màn hình" : "Mở toàn màn hình"}
          >
            {isFullscreen ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3m8 0v-3a2 2 0 0 1 2-2h3" />
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3" />
              </svg>
            )}
            <span className="gp-btn-label">{isFullscreen ? "Thu nhỏ" : "Toàn màn hình"}</span>
          </button>

          <span className="gp-theme-slot" data-tour="theme-toggle">
            <ThemeToggle
              label="Đổi giao diện sáng tối"
              lightHint="Chuyển sang giao diện sáng"
              darkHint="Chuyển sang giao diện tối"
            />
          </span>
        </div>
      </header>

      <main className="gp-main">
        <GameSwitcher
          allGames={allGames}
          activeSlug={game.slug}
          onSelectOther={handleSwitchGame}
        />

        <p className="gp-portrait-hint">
          Mẹo: Xoay ngang màn hình hoặc bấm <strong>Toàn màn hình</strong> để trải nghiệm trò chơi tỷ lệ 16:9 rõ nét nhất.
        </p>

        <div
          ref={stageRef}
          className="gp-stage-shell"
          data-pseudo-fullscreen={isPseudoFullscreen ? "true" : undefined}
        >
          {isFullscreen && (
            <button
              type="button"
              className="gp-exit-fs"
              onClick={handleToggleFullscreen}
              aria-label="Thoát chế độ toàn màn hình"
            >
              Thu nhỏ (Esc)
            </button>
          )}

          <div ref={stageInnerRef} className="gp-stage-inner">
            {isPlayable && iframeSrc ? (
              <>
                {!isResetting && (
                  <iframe
                    ref={iframeRef}
                    key={`${game.slug}-${game.version}-${reloadCount}`}
                    src={iframeSrc}
                    title={`${game.title} — Trò chơi PowerPoint tương tác`}
                    className="gp-iframe"
                    allow="fullscreen; autoplay"
                    loading="eager"
                    onLoad={() => {
                      if (!isStoppedRef.current) setLoadedRunKey(runKey);
                    }}
                    onError={() => {
                      if (!isStoppedRef.current) setErroredRunKey(runKey);
                    }}
                  />
                )}

                {isLoading && !hasError && (
                  <div className="gp-overlay" role="status" aria-live="polite">
                    {game.thumbnailUrl && (
                      <div className="gp-overlay-bg" aria-hidden="true">
                        <Image
                          src={game.thumbnailUrl}
                          alt=""
                          fill
                          sizes="480px"
                          quality={40}
                          loading="lazy"
                          fetchPriority="low"
                        />
                      </div>
                    )}
                    <div className="gp-card">
                      <div className="gp-spinner" aria-hidden="true" />
                      <h2>Đang tải {game.title}...</h2>
                      <p>Đang khởi chạy gói trò chơi tương tác tỷ lệ 16:9.</p>
                    </div>
                  </div>
                )}

                {hasError && (
                  <div className="gp-overlay" role="alert">
                    <div className="gp-card">
                      <h2>Không thể tải trò chơi</h2>
                      <p>
                        Kết nối tới gói học liệu gặp gián đoạn. Vui lòng thử tải lại hoặc quay về danh sách trò chơi.
                      </p>
                      <div className="gp-card-actions">
                        <button
                          type="button"
                          className="gp-card-link gp-card-link-primary"
                          onClick={handleRestart}
                        >
                          Thử tải lại
                        </button>
                        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- Intentional full reload to release iSpring iframe memory */}
                        <a href="/#projects" className="gp-card-link" onClick={handleExitToPortfolio}>
                          Quay lại Portfolio
                        </a>
                      </div>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="gp-overlay">
                {game.thumbnailUrl && (
                  <div className="gp-overlay-bg">
                    <Image
                      src={game.thumbnailUrl}
                      alt={game.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 1280px"
                      loading="eager"
                    />
                  </div>
                )}
                <div className="gp-card">
                  <span className="gp-status-pill">Đang cập nhật bản chơi trực tuyến</span>
                  <h2>{game.title}</h2>
                  <p>
                    {game.description ||
                      "Trò chơi PowerPoint này đang được đóng gói bản HTML5 để bạn có thể chơi trực tiếp ngay trên trình duyệt."}
                  </p>
                  <div className="gp-card-actions">
                    {firstOtherPlayable && (
                      <Link
                        href={`/play/${firstOtherPlayable.slug}`}
                        className="gp-card-link gp-card-link-primary"
                        onClick={handleSwitchGame}
                      >
                        Chơi thử {firstOtherPlayable.title}
                      </Link>
                    )}
                    {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- Intentional full reload to release iSpring iframe memory */}
                    <a href="/#projects" className="gp-card-link" onClick={handleExitToPortfolio}>
                      ← Quay lại Portfolio
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="gp-footer" data-tour="game-footer">
        <p className="gp-footer-desc">
          {game.description || "Học liệu Tin học tương tác thiết kế trên PowerPoint (tỷ lệ 16:9)."}
        </p>
        <div className="gp-footer-meta">
          <span>01 · Trò chơi PowerPoint</span>
          {game.version && <span>Phiên bản: {game.version}</span>}
        </div>
      </footer>
    </div>
  );
}
