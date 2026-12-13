"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import ThemeToggle from "@/src/components/theme-toggle";
import { getGameIframeSrc, type PowerPointGame } from "@/src/lib/games-shared";
import "./game-player.css";

type FullscreenCapableElement = HTMLDivElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

type FullscreenCapableDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};

export default function GamePlayer({
  game,
  allGames,
}: {
  game: PowerPointGame;
  allGames: PowerPointGame[];
}) {
  const stageRef = React.useRef<FullscreenCapableElement | null>(null);
  const iframeRef = React.useRef<HTMLIFrameElement | null>(null);
  const isStoppedRef = React.useRef(false);
  const iframeSrc = getGameIframeSrc(game);
  const isPlayable = Boolean(iframeSrc);

  const [reloadCount, setReloadCount] = React.useState(0);
  const [loadedRunKey, setLoadedRunKey] = React.useState<string | null>(null);
  const [erroredRunKey, setErroredRunKey] = React.useState<string | null>(null);
  const [isNativeFullscreen, setIsNativeFullscreen] = React.useState(false);
  const [isPseudoFullscreen, setIsPseudoFullscreen] = React.useState(false);

  const runKey = iframeSrc ? `${iframeSrc}#${reloadCount}` : null;
  const isLoading = Boolean(runKey && loadedRunKey !== runKey && erroredRunKey !== runKey);
  const hasError = Boolean(runKey && erroredRunKey === runKey);
  const isFullscreen = isNativeFullscreen || isPseudoFullscreen;

  const stopIframeMedia = React.useCallback(() => {
    const iframe = iframeRef.current;
    if (!iframe || isStoppedRef.current) return;
    isStoppedRef.current = true;

    const muteDocument = (doc: Document) => {
      doc.querySelectorAll<HTMLMediaElement>("audio, video").forEach((media) => {
        try {
          media.pause();
          media.muted = true;
          media.removeAttribute("src");
          media.load();
        } catch {
          // Ignore detached media errors.
        }
      });
      doc.querySelectorAll("iframe").forEach((nested) => {
        try {
          if (nested.contentDocument) muteDocument(nested.contentDocument);
          nested.src = "about:blank";
        } catch {
          // Ignore cross-origin nested frames.
        }
      });
    };

    try {
      const win = iframe.contentWindow;
      const doc = iframe.contentDocument || win?.document;
      if (doc) muteDocument(doc);
      if (win) {
        win.location.replace("about:blank");
      }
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
      setLoadedRunKey(null);
      setErroredRunKey(null);
      setReloadCount((prev) => prev + 1);
    }

    window.addEventListener("pagehide", stopIframeMedia);
    return () => {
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

  const handleRestart = () => {
    if (!isPlayable) return;
    stopIframeMedia();
    isStoppedRef.current = false;
    setLoadedRunKey(null);
    setErroredRunKey(null);
    setReloadCount((prev) => prev + 1);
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

  const renderSwitcher = (extraClassName: string) => (
    <nav className={`gp-switcher ${extraClassName}`} aria-label="Chọn trò chơi PowerPoint">
      {allGames.map((item) => {
        const active = item.slug === game.slug;
        return (
          <Link
            key={item.slug}
            href={`/play/${item.slug}`}
            className="gp-tab"
            aria-current={active ? "page" : undefined}
            onClick={active ? undefined : stopIframeMedia}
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
  );

  return (
    <div className="gp-page">
      <header className="gp-header">
        <div className="gp-header-left">
          <Link
            href="/#projects"
            className="gp-back-link"
            aria-label="Quay lại mục Giảng dạy"
            onClick={stopIframeMedia}
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 8H3m4-4L3 8l4 4" />
            </svg>
            <span className="gp-back-label">Quay lại Portfolio</span>
          </Link>
          <div className="gp-title-wrap">
            <h1 className="gp-title">{game.title}</h1>
            <span className="gp-ratio-pill">16:9</span>
          </div>
        </div>

        {renderSwitcher("gp-header-switcher")}

        <div className="gp-actions">
          <button
            type="button"
            className="gp-btn"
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

          <ThemeToggle
            label="Đổi giao diện sáng tối"
            lightHint="Chuyển sang giao diện sáng"
            darkHint="Chuyển sang giao diện tối"
          />
        </div>
      </header>

      <main className="gp-main">
        {renderSwitcher("gp-mobile-switcher")}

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

          <div className="gp-stage-inner">
            {isPlayable && iframeSrc ? (
              <>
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
                        <Link href="/#projects" className="gp-card-link" onClick={stopIframeMedia}>
                          Quay lại Portfolio
                        </Link>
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
                        onClick={stopIframeMedia}
                      >
                        Chơi thử {firstOtherPlayable.title}
                      </Link>
                    )}
                    <Link href="/#projects" className="gp-card-link" onClick={stopIframeMedia}>
                      ← Quay lại Portfolio
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="gp-footer">
        <p className="gp-footer-desc">
          {game.description || "Học liệu Tin học tương tác thiết kế trên PowerPoint (tỷ lệ 16:9)."}
        </p>
        <div className="gp-footer-meta">
          <span>02 · Trò chơi PowerPoint</span>
          {game.version && <span>Phiên bản: {game.version}</span>}
        </div>
      </footer>
    </div>
  );
}
