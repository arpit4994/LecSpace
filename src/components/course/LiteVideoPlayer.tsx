"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  RectangleHorizontal,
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
  isTheaterMode?: boolean;
  onToggleTheaterMode?: () => void;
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

    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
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
  isTheaterMode = false,
  onToggleTheaterMode,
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

  // Reset to lite thumbnail facade when switching lectures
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

  // Mount YouTube IFrame Player API only after user clicks play on the lite facade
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

  // Poll getCurrentTime() only while playing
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
      className="overflow-hidden rounded-xl border border-[#23293A] bg-[#0B0E14]"
    >
      {/* 16:9 Video Frame (Never overlaid once iframe is active) */}
      <div className="relative aspect-video w-full bg-black">
        {!hasVideo ? (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[#131722] px-4 text-center">
            <VideoOff className="h-9 w-9 text-[#9CA3AF]" aria-hidden="true" />
            <p className="mt-3 font-display text-sm font-semibold text-[#F3F4F6]">
              Video not available yet
            </p>
            <p className="mt-1 text-xs text-[#9CA3AF]">
              This lecture&apos;s video ID hasn&apos;t been attached yet.
            </p>
          </div>
        ) : !isActivated ? (
          <button
            type="button"
            onClick={() => setIsActivated(true)}
            aria-label={`Play ${lectureLabel}: ${video.title}`}
            className="group relative h-full w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5A4BDA]"
          >
            {isYouTube ? (
              <VideoThumbnail
                youtubeId={video.videoId}
                alt={video.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 66vw"
                className="object-cover transition-transform duration-200 group-hover:scale-[1.02]"
              />
            ) : (
              <div className="absolute inset-0 bg-[#131722]" />
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E14]/95 via-[#0B0E14]/35 to-[#0B0E14]/25 transition-opacity duration-150 group-hover:opacity-90" />

            <div className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#5A4BDA] text-[#F3F4F6] shadow-lg transition-transform duration-150 group-hover:scale-110">
                <Play className="ml-1 h-7 w-7 fill-current" aria-hidden="true" />
              </span>
            </div>

            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
              <span className="inline-block rounded-md border border-[#23293A] bg-[#131722]/90 px-2.5 py-1 text-xs font-semibold text-[#F3F4F6]">
                {lectureLabel} · {video.duration}
              </span>
              <p className="mt-2 font-display text-lg font-bold text-[#F3F4F6] sm:text-xl">
                {video.title}
              </p>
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

      {/* Custom PW-Style Control Bar BELOW the 16:9 Iframe */}
      {isYouTube && isActivated ? (
        <div className="border-t border-[#23293A] bg-[#131722] px-3 py-2.5 sm:px-4">
          {/* Seek Bar synced via getCurrentTime() + seekTo() */}
          <div className="relative mb-2.5 flex items-center">
            <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-[#23293A]">
              <div
                className="h-full origin-left bg-[#5A4BDA]"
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

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#F3F4F6]">
            {/* Left: Play/Pause, Mute/Unmute, Time */}
            <div className="flex items-center gap-1.5 sm:gap-2.5">
              <button
                type="button"
                onClick={handlePlayPause}
                disabled={!isReady}
                aria-label={isPlaying ? "Pause" : "Play"}
                className="rounded-md p-1.5 text-[#F3F4F6] transition-colors hover:bg-[#23293A] disabled:opacity-40"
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
                className="rounded-md p-1.5 text-[#9CA3AF] transition-colors hover:bg-[#23293A] hover:text-[#F3F4F6] disabled:opacity-40"
              >
                {isMuted ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>

              <span className="font-mono text-[11px] text-[#9CA3AF]">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            {/* Right: Speed Selector (1x / 1.25x / 1.5x / 2x), Theater, Fullscreen */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div
                role="group"
                aria-label="Playback speed"
                className="flex items-center overflow-hidden rounded-md border border-[#23293A] bg-[#0B0E14]"
              >
                {SPEED_OPTIONS.map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    disabled={!isReady}
                    onClick={() => handleSpeedChange(rate)}
                    className={`px-2 py-1 text-[11px] font-semibold transition-colors ${
                      playbackRate === rate
                        ? "bg-[#5A4BDA] text-[#F3F4F6]"
                        : "text-[#9CA3AF] hover:text-[#F3F4F6]"
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>

              {onToggleTheaterMode && (
                <button
                  type="button"
                  onClick={onToggleTheaterMode}
                  title={isTheaterMode ? "Exit focus mode" : "Theater mode"}
                  className={`hidden rounded-md border border-[#23293A] bg-[#0B0E14] p-1.5 transition-colors lg:inline-flex ${
                    isTheaterMode
                      ? "border-[#5A4BDA] text-[#F3F4F6]"
                      : "text-[#9CA3AF] hover:text-[#F3F4F6]"
                  }`}
                >
                  <RectangleHorizontal className="h-3.5 w-3.5" />
                </button>
              )}

              <button
                type="button"
                onClick={toggleFullscreen}
                title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                className="rounded-md border border-[#23293A] bg-[#0B0E14] p-1.5 text-[#9CA3AF] transition-colors hover:text-[#F3F4F6]"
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
      ) : (
        <div className="flex items-center justify-between border-t border-[#23293A] bg-[#131722] px-4 py-2 text-xs text-[#9CA3AF]">
          <span className="font-medium text-[#D1D5DB]">
            {lectureLabel} · {video.duration}
          </span>

          <div className="flex items-center gap-2">
            {onToggleTheaterMode && (
              <button
                type="button"
                onClick={onToggleTheaterMode}
                title={isTheaterMode ? "Exit focus mode" : "Theater / Focus mode"}
                className={`hidden items-center gap-1.5 rounded-md border border-[#23293A] bg-[#0B0E14] px-2.5 py-1 text-[11px] font-medium transition-colors lg:inline-flex ${
                  isTheaterMode
                    ? "border-[#5A4BDA] text-[#F3F4F6]"
                    : "text-[#9CA3AF] hover:text-[#F3F4F6]"
                }`}
              >
                <RectangleHorizontal className="h-3.5 w-3.5" />
                <span>{isTheaterMode ? "Exit Focus" : "Theater"}</span>
              </button>
            )}

            <button
              type="button"
              onClick={toggleFullscreen}
              title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#23293A] bg-[#0B0E14] px-2.5 py-1 text-[11px] font-medium text-[#9CA3AF] transition-colors hover:text-[#F3F4F6]"
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">
                {isFullscreen ? "Exit" : "Fullscreen"}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
