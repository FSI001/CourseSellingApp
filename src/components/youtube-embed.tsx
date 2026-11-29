"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";
import { Maximize, Pause, Play, Volume2, VolumeX } from "@/components/icons";

type YTPlayer = {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  destroy: () => void;
};

type YTNamespace = {
  Player: new (
    element: HTMLElement,
    options: {
      host?: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YTPlayer }) => void;
        onStateChange?: (event: { data: number; target: YTPlayer }) => void;
      };
    },
  ) => YTPlayer;
};

declare global {
  interface Window {
    YT?: YTNamespace;
  }
}

/** controls=0 removes YouTube's bar, including its Share / copy-link button. */
const EMBED_PARAMS = new URLSearchParams({
  rel: "0",
  modestbranding: "1",
  playsinline: "1",
  controls: "0",
  disablekb: "1",
  fs: "0",
  enablejsapi: "1",
});

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

export function YouTubeEmbed({ id, title }: { id: string; title: string }) {
  const shellRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);

  const attachPlayer = useCallback(() => {
    const YT = window.YT;
    const iframe = iframeRef.current;
    if (!YT?.Player || !iframe || playerRef.current) return;

    playerRef.current = new YT.Player(iframe, {
      host: "https://www.youtube-nocookie.com",
      playerVars: {
        controls: 0,
        disablekb: 1,
        fs: 0,
        playsinline: 1,
        rel: 0,
        enablejsapi: 1,
        origin: window.location.origin,
      },
      events: {
        onReady: (event) => {
          setReady(true);
          setMuted(event.target.isMuted());
          setDuration(event.target.getDuration() || 0);
        },
        onStateChange: (event) => {
          setPlaying(event.data === 1);
          const total = event.target.getDuration();
          if (total > 0) setDuration(total);
        },
      },
    });
  }, []);

  useEffect(() => {
    playerRef.current?.destroy();
    playerRef.current = null;
    setReady(false);
    setPlaying(false);
    setMuted(false);
    setCurrent(0);
    setDuration(0);
    if (window.YT?.Player) attachPlayer();
  }, [id, attachPlayer]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      const player = playerRef.current;
      if (!player) return;
      setCurrent(player.getCurrentTime() || 0);
      const total = player.getDuration();
      if (total > 0) setDuration(total);
    }, 250);
    return () => window.clearInterval(timer);
  }, [playing]);

  useEffect(() => {
    return () => {
      playerRef.current?.destroy();
      playerRef.current = null;
    };
  }, []);

  function togglePlay() {
    const player = playerRef.current;
    if (!player) return;
    if (playing) player.pauseVideo();
    else player.playVideo();
  }

  function toggleMute() {
    const player = playerRef.current;
    if (!player) return;
    if (player.isMuted()) {
      player.unMute();
      setMuted(false);
    } else {
      player.mute();
      setMuted(true);
    }
  }

  function seek(seconds: number) {
    playerRef.current?.seekTo(seconds, true);
    setCurrent(seconds);
  }

  function fullscreen() {
    if (shellRef.current?.requestFullscreen) {
      void shellRef.current.requestFullscreen();
    }
  }

  const seekMax = duration > 0 ? duration : 1;

  return (
    <div className="rounded-xl border border-line bg-black">
      <Script
        src="https://www.youtube.com/iframe_api"
        strategy="afterInteractive"
        onReady={attachPlayer}
      />

      <div ref={shellRef} className="overflow-hidden rounded-xl bg-black">
        <div className="relative aspect-video w-full">
          <iframe
            key={id}
            ref={iframeRef}
            src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?${EMBED_PARAMS.toString()}`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
            className="absolute inset-0 h-full w-full"
          />
        </div>

        <div className="flex items-center gap-3 border-t border-line bg-surface px-3 py-2.5">
          <button
            type="button"
            onClick={togglePlay}
            disabled={!ready}
            aria-label={playing ? "Pause video" : "Play video"}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-ink transition-colors hover:bg-surface-3 disabled:opacity-40"
          >
            {playing ? <Pause width={16} height={16} /> : <Play width={16} height={16} />}
          </button>

          <span className="w-10 shrink-0 text-right font-mono text-[11px] tabular-nums text-faint">
            {formatTime(current)}
          </span>

          <input
            type="range"
            min={0}
            max={seekMax}
            step={0.5}
            value={Math.min(current, seekMax)}
            onChange={(event) => seek(Number(event.target.value))}
            disabled={!ready || duration === 0}
            aria-label="Seek video"
            className="h-1.5 min-w-0 flex-1 cursor-pointer appearance-none rounded-full bg-surface-3 accent-[var(--color-accent)] disabled:cursor-not-allowed disabled:opacity-50"
          />

          <span className="w-10 shrink-0 font-mono text-[11px] tabular-nums text-faint">
            {formatTime(duration)}
          </span>

          <button
            type="button"
            onClick={toggleMute}
            disabled={!ready}
            aria-label={muted ? "Unmute video" : "Mute video"}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-3 hover:text-ink disabled:opacity-40"
          >
            {muted ? <VolumeX width={16} height={16} /> : <Volume2 width={16} height={16} />}
          </button>

          <button
            type="button"
            onClick={fullscreen}
            aria-label="Fullscreen video"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-3 hover:text-ink"
          >
            <Maximize width={15} height={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
