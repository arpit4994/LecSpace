"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Film } from "lucide-react";

interface VideoThumbnailProps {
  youtubeId?: string;
  src?: string;
  alt: string;
  width?: number;
  height?: number;
  fill?: boolean;
  sizes?: string;
  priority?: boolean;
  loading?: "lazy" | "eager";
  className?: string;
}

export function VideoThumbnail({
  youtubeId,
  src,
  alt,
  width,
  height,
  fill = false,
  sizes,
  priority = false,
  loading,
  className = "object-cover",
}: VideoThumbnailProps) {
  const [fallbackStep, setFallbackStep] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    setFallbackStep(0);
  }, [youtubeId, src]);

  const resolvedSrc = youtubeId
    ? fallbackStep === 0
      ? `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`
      : fallbackStep === 1
      ? `https://i.ytimg.com/vi/${youtubeId}/mqdefault.jpg`
      : ""
    : fallbackStep === 0
    ? src ?? ""
    : "";

  const isExternalYouTube = resolvedSrc.includes("i.ytimg.com");

  if (!resolvedSrc) {
    return (
      <div
        className={`flex h-full w-full items-center justify-center bg-[#131722] text-[#9CA3AF] ${
          fill ? "absolute inset-0" : "aspect-video"
        }`}
      >
        <Film className="h-6 w-6 opacity-60" aria-hidden="true" />
      </div>
    );
  }

  return (
    <Image
      src={resolvedSrc}
      alt={alt}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      fill={fill}
      sizes={sizes}
      priority={priority}
      loading={priority ? undefined : loading}
      unoptimized={isExternalYouTube}
      onError={() => {
        if (youtubeId && fallbackStep === 0) {
          setFallbackStep(1);
        } else {
          setFallbackStep(2);
        }
      }}
      className={className}
    />
  );
}
