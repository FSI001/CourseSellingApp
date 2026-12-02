"use client";

import { useEffect, useId, useMemo, useRef } from "react";
import { useTranslations } from "next-intl";

type YTPlayer = {
  playVideo(): void;
  pauseVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  getCurrentTime(): number;
  getDuration(): number;
  getVideoLoadedFraction(): number;
  isMuted(): boolean;
  mute(): void;
  unMute(): void;
  destroy(): void;
};

type YTNamespace = {
  Player: new (
    target: HTMLElement,
    options: {
      videoId: string;
      host: string;
      width: string;
      height: string;
      playerVars: Record<string, string | number>;
      events: {
        onReady: () => void;
        onStateChange: (event: { data: number }) => void;
        onError: (event: { data: number }) => void;
      };
    },
  ) => YTPlayer;
};

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

const STATE = {
  UNSTARTED: -1,
  ENDED: 0,
  PLAYING: 1,
  PAUSED: 2,
  BUFFERING: 3,
  CUED: 5,
} as const;

const SEEK_STEP = 5;
const IDLE_DELAY = 2800;
const API_TIMEOUT = 15000;
const FRAME_INTERVAL = 80;

/** One shared loader: the YouTube API must only be injected once per document. */
let apiPromise: Promise<void> | null = null;

function loadApi() {
  if (apiPromise) return apiPromise;

  apiPromise = new Promise<void>((resolve, reject) => {
    if (window.YT?.Player) {
      resolve();
      return;
    }

    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      try {
        previous?.();
      } finally {
        resolve();
      }
    };

    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    script.onerror = () => reject(new Error("YouTube API failed to load"));
    document.head.appendChild(script);
  });

  void apiPromise.catch(() => {
    apiPromise = null;
  });

  return apiPromise;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) seconds = 0;
  const total = Math.floor(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = String(total % 60).padStart(2, "0");
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${secs}`
    : `${minutes}:${secs}`;
}

type WebkitDocument = Document & { webkitFullscreenElement?: Element; webkitExitFullscreen?: () => void };
type WebkitElement = HTMLElement & { webkitRequestFullscreen?: () => void };

export function YouTubeEmbed({ id, title }: { id: string; title: string }) {
  const t = useTranslations("player");
  const rootRef = useRef<HTMLDivElement>(null);
  const helpId = useId();
  const thumb = `https://i.ytimg.com/vi/${encodeURIComponent(id)}/`;

  // Built once per locale and read from a ref inside the imperative player code,
  // so switching language never re-initialises the video.
  const labels = useMemo(
    () => ({
      play: t("play"),
      pause: t("pause"),
      replay: t("replay"),
      enterFullscreen: t("enterFullscreen"),
      exitFullscreen: t("exitFullscreen"),
      range: (current: string, duration: string) => t("timeRange", { current, duration }),
      errors: {
        2: t("errorInvalid"),
        5: t("errorHtml5"),
        100: t("errorRemoved"),
        101: t("errorEmbed"),
        150: t("errorEmbed"),
      } as Record<number, string>,
      errorGeneric: t("errorGeneric"),
      errorTimeout: t("errorTimeout"),
      errorNetwork: t("errorNetwork"),
    }),
    [t],
  );
  const labelsRef = useRef(labels);
  useEffect(() => {
    labelsRef.current = labels;
  }, [labels]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const find = <T extends Element>(name: string): T => {
      const node = root.querySelector<T>(`[data-ytc="${name}"]`);
      if (!node) throw new Error(`Missing player element: ${name}`);
      return node;
    };

    const el = {
      shell: root,
      stage: find<HTMLDivElement>("stage"),
      mount: find<HTMLDivElement>("mount"),
      poster: find<HTMLButtonElement>("poster"),
      posterImg: find<HTMLImageElement>("posterImg"),
      catchLayer: find<HTMLDivElement>("catch"),
      spinner: find<HTMLDivElement>("spinner"),
      error: find<HTMLDivElement>("error"),
      errorText: find<HTMLParagraphElement>("errorText"),
      controls: find<HTMLDivElement>("controls"),
      scrub: find<HTMLDivElement>("scrub"),
      buffer: find<HTMLDivElement>("buffer"),
      fill: find<HTMLDivElement>("fill"),
      play: find<HTMLButtonElement>("play"),
      fullscreen: find<HTMLButtonElement>("fullscreen"),
      timeCurrent: find<HTMLSpanElement>("timeCurrent"),
      timeDuration: find<HTMLSpanElement>("timeDuration"),
    };

    const listeners = new AbortController();
    const on = <T extends EventTarget>(target: T, type: string, handler: EventListenerOrEventListenerObject) =>
      target.addEventListener(type, handler, { signal: listeners.signal });

    let player: YTPlayer | null = null;
    let disposed = false;
    let ready = false;
    let playState: number = STATE.UNSTARTED;
    let duration = 0;
    let isPlaying = false;
    let scrubbing = false;
    let scrubRatio = 0;
    let holdingControls = false;
    let idleTimer = 0;
    let bufferTimer = 0;
    let apiTimer = 0;
    let rafId = 0;
    let lastFrame = 0;

    function playerTime() {
      if (!player || typeof player.getCurrentTime !== "function") return 0;
      return player.getCurrentTime() || 0;
    }

    function playerDuration() {
      if (!player || typeof player.getDuration !== "function") return 0;
      return player.getDuration() || 0;
    }

    function setStageState(kind: string) {
      el.stage.classList.toggle("is-paused", kind === "paused");
      el.stage.classList.toggle("is-ended", kind === "ended");
      el.stage.classList.toggle("is-buffering", kind === "buffering");
    }

    function setSpinner(visible: boolean) {
      el.spinner.hidden = !visible;
    }

    function showError(message: string) {
      el.errorText.textContent = message;
      el.error.hidden = false;
      setStageState("idle");
      setSpinner(false);
      el.poster.hidden = true;
    }

    function syncDuration() {
      el.timeDuration.textContent = formatTime(duration);
      el.scrub.setAttribute("aria-valuemax", String(Math.round(duration)));
      el.scrub.setAttribute("aria-valuetext", labelsRef.current.range(formatTime(playerTime()), formatTime(duration)));
    }

    function paint(ratio: number, seconds: number) {
      const safeRatio = clamp(ratio, 0, 1);
      el.fill.style.width = `${safeRatio * 100}%`;
      el.timeCurrent.textContent = formatTime(seconds);
      el.scrub.setAttribute("aria-valuenow", String(Math.round(seconds)));
      el.scrub.setAttribute("aria-valuetext", labelsRef.current.range(formatTime(seconds), formatTime(duration)));
    }

    function updateProgress() {
      if (!player) return;

      const current = playerTime();
      const total = playerDuration();
      if (total !== duration) {
        duration = total;
        syncDuration();
      }

      const ratio = duration > 0 ? clamp(current / duration, 0, 1) : 0;
      paint(ratio, current);

      const loaded = typeof player.getVideoLoadedFraction === "function"
        ? player.getVideoLoadedFraction()
        : 0;
      el.buffer.style.width = `${clamp(loaded, 0, 1) * 100}%`;
    }

    function tick(now: number) {
      rafId = requestAnimationFrame(tick);
      if (!ready || scrubbing) return;

      if (now - lastFrame < FRAME_INTERVAL) return;
      lastFrame = now;
      if (!isPlaying && playState !== STATE.BUFFERING) return;
      updateProgress();
    }

    function setPlaying(value: boolean) {
      isPlaying = value;
      el.play.dataset.state = playState === STATE.ENDED ? "ended" : value ? "playing" : "paused";
      el.play.setAttribute(
        "aria-label",
        value
          ? labelsRef.current.pause
          : playState === STATE.ENDED
            ? labelsRef.current.replay
            : labelsRef.current.play,
      );
    }

    function dismissPoster() {
      el.poster.hidden = true;
      el.catchLayer.hidden = false;
    }

    function fullscreenElement() {
      const doc = document as WebkitDocument;
      return doc.fullscreenElement || doc.webkitFullscreenElement || null;
    }

    function revealControls() {
      el.shell.classList.remove("is-idle");
      window.clearTimeout(idleTimer);

      if (!fullscreenElement() || !isPlaying || scrubbing || holdingControls) return;
      idleTimer = window.setTimeout(() => {
        if (isPlaying && !scrubbing && !holdingControls && fullscreenElement()) {
          el.shell.classList.add("is-idle");
        }
      }, IDLE_DELAY);
    }

    function handleReady() {
      window.clearTimeout(apiTimer);
      ready = true;
      el.error.hidden = true;
      const iframe = el.stage.querySelector("iframe");
      if (iframe) {
        iframe.title = title;
        // The API adds this permission even with controls=0; remove it so
        // YouTube's share sheet is unavailable anywhere in the embed.
        const allow = iframe.getAttribute("allow");
        if (allow?.includes("web-share")) {
          iframe.setAttribute(
            "allow",
            allow.split(";").map((part) => part.trim()).filter((part) => part && part !== "web-share").join("; "),
          );
        }
      }
      duration = playerDuration();
      syncDuration();
      paint(0, 0);
      setPlaying(false);
      rafId = requestAnimationFrame(tick);
    }

    function handleStateChange(event: { data: number }) {
      playState = event.data;
      setPlaying(playState === STATE.PLAYING);

      switch (playState) {
        case STATE.PLAYING:
          setStageState("playing");
          dismissPoster();
          setSpinner(false);
          duration = playerDuration() || duration;
          syncDuration();
          updateProgress();
          break;
        case STATE.PAUSED:
          setStageState("paused");
          setSpinner(false);
          updateProgress();
          break;
        case STATE.BUFFERING:
          setStageState("buffering");
          if (el.poster.hidden) setSpinner(true);
          break;
        case STATE.ENDED:
          setStageState("ended");
          setSpinner(false);
          paint(1, duration);
          break;
        case STATE.CUED:
        case STATE.UNSTARTED:
          setStageState("idle");
          duration = playerDuration() || duration;
          syncDuration();
          break;
        default:
          setStageState("idle");
      }

      revealControls();
    }

    function handleError(event: { data: number }) {
      setSpinner(false);
      showError(labelsRef.current.errors[event.data] ?? labelsRef.current.errorGeneric);
    }

    function togglePlayback() {
      if (!ready || !player) return;
      if (scrubbing) commitScrub();

      if (playState === STATE.ENDED) {
        player.seekTo(0, true);
        player.playVideo();
        return;
      }

      if (isPlaying) {
        player.pauseVideo();
      } else {
        dismissPoster();
        if (el.poster.hidden) setSpinner(true);
        player.playVideo();
      }

      revealControls();
    }

    function seekToTime(seconds: number) {
      if (!ready || !player || duration <= 0) return;
      const target = clamp(seconds, 0, duration);
      player.seekTo(target, true);
      paint(target / duration, target);
      updateProgress();
      revealControls();
    }

    const ratioFromPointer = (event: PointerEvent) => {
      const rect = el.scrub.getBoundingClientRect();
      if (rect.width === 0) return 0;
      return clamp((event.clientX - rect.left) / rect.width, 0, 1);
    };

    function previewScrub(ratio: number) {
      scrubRatio = clamp(ratio, 0, 1);
      el.fill.style.width = `${scrubRatio * 100}%`;
      const seconds = scrubRatio * duration;
      el.timeCurrent.textContent = formatTime(seconds);
      el.scrub.setAttribute("aria-valuenow", String(Math.round(seconds)));
      el.scrub.setAttribute("aria-valuetext", labelsRef.current.range(formatTime(seconds), formatTime(duration)));
    }

    function commitScrub() {
      if (!scrubbing) return;

      scrubbing = false;
      el.scrub.classList.remove("is-scrubbing");
      const target = scrubRatio * duration;
      player?.seekTo(target, true);
      paint(scrubRatio, target);
      window.clearTimeout(bufferTimer);
      bufferTimer = window.setTimeout(updateProgress, 260);
      revealControls();
    }

    async function toggleFullscreen() {
      try {
        const doc = document as WebkitDocument;
        if (!fullscreenElement()) {
          if (el.shell.requestFullscreen) {
            await el.shell.requestFullscreen({ navigationUI: "hide" });
          } else if ((el.shell as WebkitElement).webkitRequestFullscreen) {
            (el.shell as WebkitElement).webkitRequestFullscreen?.();
          }
        } else if (doc.exitFullscreen) {
          await doc.exitFullscreen();
        } else if (doc.webkitExitFullscreen) {
          doc.webkitExitFullscreen();
        }
      } catch (error) {
        console.warn("[player] Fullscreen request was rejected:", error);
      }
    }

    function syncFullscreenUi() {
      const active = Boolean(fullscreenElement());
      el.fullscreen.dataset.state = active ? "active" : "inactive";
      el.fullscreen.setAttribute("aria-pressed", String(active));
      el.fullscreen.setAttribute(
        "aria-label",
        active ? labelsRef.current.exitFullscreen : labelsRef.current.enterFullscreen,
      );

      if (!active) {
        window.clearTimeout(idleTimer);
        el.shell.classList.remove("is-idle");
      }
      revealControls();
    }

    function toggleMute() {
      if (!ready || !player) return;
      if (player.isMuted()) player.unMute();
      else player.mute();
    }

    function createPlayer() {
      if (player || disposed || !window.YT?.Player) return;
      player = new window.YT.Player(el.mount, {
        videoId: id,
        host: "https://www.youtube-nocookie.com",
        width: "100%",
        height: "100%",
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          rel: 0,
          iv_load_policy: 3,
          playsinline: 1,
          enablejsapi: 1,
          ...(window.location.protocol.startsWith("http") ? { origin: window.location.origin } : {}),
        },
        events: {
          onReady: handleReady,
          onStateChange: handleStateChange,
          onError: handleError,
        },
      });
    }

    on(el.stage, "contextmenu", (event) => event.preventDefault());
    on(el.play, "click", togglePlayback);
    on(el.catchLayer, "click", togglePlayback);
    on(el.poster, "click", togglePlayback);
    on(el.fullscreen, "click", () => void toggleFullscreen());
    on(el.posterImg, "error", () => {
      if (!el.posterImg.src.endsWith("/hqdefault.jpg")) el.posterImg.src = `${thumb}hqdefault.jpg`;
    });

    on(el.scrub, "pointerdown", (event) => {
      const pointer = event as PointerEvent;
      if (!ready || duration <= 0 || pointer.button !== 0) return;
      event.preventDefault();
      scrubbing = true;
      el.scrub.classList.add("is-scrubbing");
      try {
        el.scrub.setPointerCapture(pointer.pointerId);
      } catch {
        /* pointer capture is best-effort */
      }
      previewScrub(ratioFromPointer(pointer));
      revealControls();
    });

    on(el.scrub, "pointermove", (event) => {
      if (scrubbing) previewScrub(ratioFromPointer(event as PointerEvent));
    });

    on(el.scrub, "pointerup", (event) => {
      if (!scrubbing) return;
      const pointer = event as PointerEvent;
      previewScrub(ratioFromPointer(pointer));
      commitScrub();
      if (el.scrub.hasPointerCapture?.(pointer.pointerId)) {
        el.scrub.releasePointerCapture(pointer.pointerId);
      }
    });

    on(el.scrub, "pointercancel", () => {
      if (!scrubbing) return;
      scrubbing = false;
      el.scrub.classList.remove("is-scrubbing");
      updateProgress();
    });

    on(el.scrub, "keydown", (event) => {
      const keyEvent = event as KeyboardEvent;
      if (!ready || duration <= 0) return;
      const current = playerTime();
      let handled = true;

      switch (keyEvent.key) {
        case "ArrowRight":
        case "ArrowUp":
          seekToTime(current + SEEK_STEP);
          break;
        case "ArrowLeft":
        case "ArrowDown":
          seekToTime(current - SEEK_STEP);
          break;
        case "Home":
          seekToTime(0);
          break;
        case "End":
          seekToTime(duration);
          break;
        case "PageUp":
          seekToTime(current + 30);
          break;
        case "PageDown":
          seekToTime(current - 30);
          break;
        case " ":
        case "Enter":
          togglePlayback();
          break;
        default:
          handled = false;
      }

      if (handled) {
        keyEvent.preventDefault();
        keyEvent.stopPropagation();
      }
    });

    on(el.shell, "pointermove", revealControls);
    on(el.shell, "pointerdown", revealControls);
    on(el.controls, "pointerenter", () => {
      holdingControls = true;
      revealControls();
    });
    on(el.controls, "pointerleave", () => {
      holdingControls = false;
      revealControls();
    });
    on(el.controls, "focusin", () => {
      holdingControls = true;
      revealControls();
    });
    on(el.controls, "focusout", () => {
      holdingControls = false;
      revealControls();
    });
    on(document, "fullscreenchange", syncFullscreenUi);
    on(document, "webkitfullscreenchange", syncFullscreenUi);

    on(document, "keydown", (event) => {
      const keyEvent = event as KeyboardEvent;
      if (keyEvent.defaultPrevented || keyEvent.ctrlKey || keyEvent.metaKey || keyEvent.altKey) return;

      const target = keyEvent.target;
      if (target instanceof HTMLElement &&
          (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) {
        return;
      }
      if ((keyEvent.key === " " || keyEvent.key === "Enter") &&
          target instanceof Element && target.closest("button")) {
        return;
      }

      switch (keyEvent.key) {
        case " ":
        case "k":
        case "K":
          togglePlayback();
          break;
        case "ArrowRight":
          seekToTime(playerTime() + SEEK_STEP);
          break;
        case "ArrowLeft":
          seekToTime(playerTime() - SEEK_STEP);
          break;
        case "f":
        case "F":
          void toggleFullscreen();
          break;
        case "m":
        case "M":
          toggleMute();
          break;
        default:
          return;
      }

      keyEvent.preventDefault();
      revealControls();
    });

    apiTimer = window.setTimeout(() => {
      if (!ready && !disposed) showError(labelsRef.current.errorTimeout);
    }, API_TIMEOUT);

    void loadApi()
      .then(() => {
        if (!disposed) createPlayer();
      })
      .catch(() => {
        if (!disposed) showError(labelsRef.current.errorNetwork);
      });

    return () => {
      disposed = true;
      listeners.abort();
      window.clearTimeout(apiTimer);
      window.clearTimeout(idleTimer);
      window.clearTimeout(bufferTimer);
      cancelAnimationFrame(rafId);
      if (player && typeof player.destroy === "function") player.destroy();
      player = null;
      ready = false;
    };
  }, [id, title, thumb]);

  return (
    <div ref={rootRef} className="ytc-player" aria-label={t("label")}>
      <div className="ytc-stage" data-ytc="stage">
        <div className="ytc-frame" data-ytc="mount" title={title} />

        <div className="ytc-stage__catch" data-ytc="catch" hidden aria-hidden="true" />

        <div className="ytc-stage__veil" data-ytc="veil" aria-hidden="true">
          <span className="ytc-stage__veil-btn">
            <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
              <path d="M8.6 5.1a1 1 0 0 1 1.54-.84l9.2 6.9a1 1 0 0 1 0 1.68l-9.2 6.9a1 1 0 0 1-1.54-.84V5.1Z" />
            </svg>
          </span>
        </div>

        <button className="ytc-poster" data-ytc="poster" type="button" aria-label={t("playTitle", { title })}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="ytc-poster__img"
            data-ytc="posterImg"
            src={`${thumb}maxres2.jpg`}
            alt=""
            width={1280}
            height={720}
            draggable={false}
            decoding="async"
          />
          <span className="ytc-poster__scrim" aria-hidden="true" />
          <span className="ytc-poster__play" aria-hidden="true">
            <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
              <path d="M8.6 5.1a1 1 0 0 1 1.54-.84l9.2 6.9a1 1 0 0 1 0 1.68l-9.2 6.9a1 1 0 0 1-1.54-.84V5.1Z" />
            </svg>
          </span>
        </button>

        <div className="ytc-stage__spinner" data-ytc="spinner" hidden aria-hidden="true" />

        <div className="ytc-stage__error" data-ytc="error" hidden role="alert">
          <p data-ytc="errorText">{t("errorLoad")}</p>
        </div>
      </div>

      <div className="ytc-controls" data-ytc="controls">
        <div
          className="ytc-scrub"
          data-ytc="scrub"
          role="slider"
          tabIndex={0}
          aria-label={t("seek")}
          aria-valuemin={0}
          aria-valuemax={0}
          aria-valuenow={0}
          aria-valuetext="0:00 of 0:00"
          aria-describedby={`${helpId}-help`}
        >
          <div className="ytc-scrub__rail">
            <div className="ytc-scrub__buffer" data-ytc="buffer" />
            <div className="ytc-scrub__fill" data-ytc="fill">
              <span className="ytc-scrub__thumb" aria-hidden="true" />
            </div>
          </div>
        </div>
        <p className="sr-only" id={`${helpId}-help`}>
          {t("help")}
        </p>

        <div className="ytc-controls__row">
          <button
            className="ytc-ctl"
            data-ytc="play"
            type="button"
            data-state="paused"
            aria-label={t("play")}
          >
            <svg className="ytc-icon ytc-icon--play" viewBox="0 0 24 24" focusable="false" aria-hidden="true">
              <path d="M8.6 5.1a1 1 0 0 1 1.54-.84l9.2 6.9a1 1 0 0 1 0 1.68l-9.2 6.9a1 1 0 0 1-1.54-.84V5.1Z" />
            </svg>
            <svg className="ytc-icon ytc-icon--pause" viewBox="0 0 24 24" focusable="false" aria-hidden="true">
              <path d="M7 5.5A1.5 1.5 0 0 1 8.5 4h2A1.5 1.5 0 0 1 12 5.5v13A1.5 1.5 0 0 1 10.5 20h-2A1.5 1.5 0 0 1 7 18.5v-13Zm6.5 0A1.5 1.5 0 0 1 15 4h2a1.5 1.5 0 0 1 1.5 1.5v13A1.5 1.5 0 0 1 17 20h-2a1.5 1.5 0 0 1-1.5-1.5v-13Z" />
            </svg>
          </button>

          <div className="ytc-time" aria-hidden="true">
            <span className="ytc-time__current" data-ytc="timeCurrent">0:00</span>
            <span className="ytc-time__sep">/</span>
            <span className="ytc-time__duration" data-ytc="timeDuration">0:00</span>
          </div>

          <span className="ytc-controls__spacer" />

          <button
            className="ytc-ctl ytc-ctl--stroke"
            data-ytc="fullscreen"
            type="button"
            data-state="inactive"
            aria-label={t("enterFullscreen")}
            aria-pressed={false}
          >
            <svg className="ytc-icon ytc-icon--fs-enter" viewBox="0 0 24 24" focusable="false" aria-hidden="true">
              <path d="M4 9V5.5A1.5 1.5 0 0 1 5.5 4H9M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9M20 15v3.5a1.5 1.5 0 0 1-1.5 1.5H15M9 20H5.5A1.5 1.5 0 0 1 4 18.5V15" />
            </svg>
            <svg className="ytc-icon ytc-icon--fs-exit" viewBox="0 0 24 24" focusable="false" aria-hidden="true">
              <path d="M9 4v3.5A1.5 1.5 0 0 1 7.5 9H4M15 4v3.5A1.5 1.5 0 0 0 16.5 9H20M20 15h-3.5a1.5 1.5 0 0 0-1.5 1.5V20M4 15h3.5A1.5 1.5 0 0 1 9 16.5V20" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
