"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  VideoOff,
} from "lucide-react";
import type { Video, VideoProvider } from "@/data/batches";
import { VideoThumbnail } from "../VideoThumbnail";

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  setPlaybackRate: (suggestedRate: number) => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  getCurrentTime: () => number;
  getDuration: () => number;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement | string,
    options: {
      videoId: string;
      host?: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YTPlayerInstance }) => void;
        onStateChange?: (event: {
          data: number;
          target: YTPlayerInstance;
        }) => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface LiteVideoPlayerProps {
  video: Video;
  lectureLabel: string;
  onEnded?: () => void;
}

const SPEED_OPTIONS = [1, 1.25, 1.5, 2] as const;

let ytApiPromise: Promise<YTNamespace> | null = null;

function loadYouTubeIframeAPI(): Promise<YTNamespace> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Window unavailable"));
  }
  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) {
    return ytApiPromise;
  }

  ytApiPromise = new Promise<YTNamespace>((resolve) => {
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevCallback?.();
      if (window.YT) {
        resolve(window.YT);
      }
    };

    if (
      !document.querySelector('script[src="https://www.youtube.com/iframe_api"]')
    ) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      document.head.appendChild(script);
    }
  });

  return ytApiPromise;
}

function getEmbedUrl(provider: VideoProvider, videoId: string): string {
  switch (provider) {
    case "wistia":
      return `https://fast.wistia.net/embed/iframe/${videoId}?autoPlay=true`;
    case "vimeo":
      return `https://player.vimeo.com/video/${videoId}?autoplay=1`;
    case "embed":
    default:
      return videoId;
  }
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function LiteVideoPlayer({
  video,
  lectureLabel,
  onEnded,
}: LiteVideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const ytMountRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const onEndedRef = useRef(onEnded);
  onEndedRef.current = onEnded;

  const [isActivated, setIsActivated] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const isYouTube = video.videoProvider === "youtube";
  const hasVideo = Boolean(video.videoId && video.videoId.trim().length > 0);

  useEffect(() => {
    setIsActivated(false);
    setIsReady(false);
    setIsPlaying(false);
    setIsMuted(false);
    setCurrentTime(0);
    setDuration(0);
    setPlaybackRate(1);
    if (playerRef.current) {
      playerRef.current.destroy();
      playerRef.current = null;
    }
  }, [video.id]);

  useEffect(() => {
    if (!isActivated || !isYouTube || !hasVideo) return;

    let cancelled = false;

    void loadYouTubeIframeAPI().then((YT) => {
      if (cancelled || !ytMountRef.current) return;

      const mountEl = document.createElement("div");
      mountEl.className = "h-full w-full";
      ytMountRef.current.innerHTML = "";
      ytMountRef.current.appendChild(mountEl);

      playerRef.current = new YT.Player(mountEl, {
        videoId: video.videoId,
        host: "https://www.youtube-nocookie.com",
        playerVars: {
          autoplay: 1,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
        },
        events: {
          onReady: (event) => {
            if (cancelled) return;
            setIsReady(true);
            setIsPlaying(true);
            setDuration(event.target.getDuration() || 0);
            setIsMuted(event.target.isMuted());
          },
          onStateChange: (event) => {
            if (cancelled) return;
            if (event.data === YT.PlayerState.PLAYING) {
              setIsPlaying(true);
              const d = event.target.getDuration();
              if (d > 0) setDuration(d);
            } else if (event.data === YT.PlayerState.PAUSED) {
              setIsPlaying(false);
            } else if (event.data === YT.PlayerState.ENDED) {
              setIsPlaying(false);
              setCurrentTime(event.target.getDuration() || 0);
              onEndedRef.current?.();
            }
          },
        },
      });
    });

    return () => {
      cancelled = true;
      if (playerRef.current) {
        playerRef.current.destroy();
        playerRef.current = null;
      }
    };
  }, [isActivated, isYouTube, hasVideo, video.videoId]);

  useEffect(() => {
    if (!isPlaying || !isReady) return;
    const interval = window.setInterval(() => {
      if (playerRef.current) {
        setCurrentTime(playerRef.current.getCurrentTime() || 0);
      }
    }, 500);
    return () => window.clearInterval(interval);
  }, [isPlaying, isReady]);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => document.removeEventListener("fullscreenchange", handleFsChange);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen errors if blocked
    }
  }, []);

  const handlePlayPause = () => {
    const player = playerRef.current;
    if (!player) return;
    if (isPlaying) {
      player.pauseVideo();
    } else {
      player.playVideo();
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const targetTime = Number(e.target.value);
    setCurrentTime(targetTime);
    playerRef.current?.seekTo(targetTime, true);
  };

  const handleSpeedChange = (rate: number) => {
    setPlaybackRate(rate);
    playerRef.current?.setPlaybackRate(rate);
  };

  const handleMuteToggle = () => {
    const player = playerRef.current;
    if (!player) return;
    if (isMuted) {
      player.unMute();
      setIsMuted(false);
    } else {
      player.mute();
      setIsMuted(true);
    }
  };

  const progressRatio = duration > 0 ? Math.min(currentTime / duration, 1) : 0;

  return (
    <div
      ref={containerRef}
      className="border border-[var(--grid-line-strong)] bg-[var(--bg-surface-hover)]"
    >
      {/* 16:9 Video Frame */}
      <div className="relative aspect-video w-full bg-[#121214]">
        {!hasVideo ? (
          <div className="flex h-full w-full flex-col items-center justify-center px-4 text-center">
            <VideoOff className="h-9 w-9 text-[#9ca3af]" aria-hidden="true" />
            <p className="mt-3 font-mono text-xs font-bold uppercase tracking-wider text-[#e4e4e7]">
              VIDEO NOT AVAILABLE YET
            </p>
          </div>
        ) : !isActivated ? (
          <button
            type="button"
            onClick={() => setIsActivated(true)}
            aria-label={`Play Lecture ${lectureLabel}: ${video.title}`}
            className="group relative h-full w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            {isYouTube ? (
              <VideoThumbnail
                youtubeId={video.videoId}
                alt={video.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 70vw"
                className="blueprint-thumb object-cover"
              />
            ) : (
              <div className="absolute inset-0 bg-[#1b1b1e]" />
            )}

            {/* Centered Accent Play Button */}
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="brutal-chamfer flex h-16 w-16 items-center justify-center bg-[var(--accent)] text-[var(--accent-fg)] transition-colors duration-150 group-hover:bg-[var(--accent-hover)]">
                <Play className="ml-1 h-7 w-7 fill-current" aria-hidden="true" />
              </span>
            </div>
          </button>
        ) : isYouTube ? (
          <div ref={ytMountRef} className="h-full w-full" />
        ) : (
          <iframe
            src={getEmbedUrl(video.videoProvider, video.videoId)}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="h-full w-full border-0"
          />
        )}
      </div>

      {/* Control Bar BELOW the 16:9 Iframe (only shown when YouTube API is active) */}
      {isYouTube && isActivated && (
        <div className="border-t border-[var(--grid-line)] bg-[var(--bg-surface-hover)] px-4 py-3">
          <div className="relative mb-2.5 flex items-center">
            <div className="relative h-1.5 w-full bg-[var(--track-bg)]">
              <div
                className="h-full origin-left bg-[var(--accent)]"
                style={{ transform: `scaleX(${progressRatio})` }}
              />
            </div>
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={1}
              value={currentTime}
              onChange={handleSeek}
              disabled={!isReady}
              aria-label="Seek lecture"
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[var(--text-primary)]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePlayPause}
                disabled={!isReady}
                aria-label={isPlaying ? "Pause" : "Play"}
                className="p-1.5 text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-canvas)] disabled:opacity-40"
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4 fill-current" />
                ) : (
                  <Play className="h-4 w-4 fill-current" />
                )}
              </button>

              <button
                type="button"
                onClick={handleMuteToggle}
                disabled={!isReady}
                aria-label={isMuted ? "Unmute" : "Mute"}
                className="p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-canvas)] hover:text-[var(--text-primary)] disabled:opacity-40"
              >
                {isMuted ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>

              <span className="tabular-nums text-[11px] text-[var(--text-muted)]">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div
                role="group"
                aria-label="Playback speed"
                className="flex items-center border border-[var(--grid-line)] bg-[var(--bg-canvas)] p-0.5"
              >
                {SPEED_OPTIONS.map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    disabled={!isReady}
                    onClick={() => handleSpeedChange(rate)}
                    className={`px-2 py-0.5 text-[11px] font-bold transition-colors ${
                      playbackRate === rate
                        ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={toggleFullscreen}
                title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                className="border border-[var(--grid-line)] bg-[var(--bg-canvas)] p-1.5 text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
              >
                {isFullscreen ? (
                  <Minimize2 className="h-3.5 w-3.5" />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
