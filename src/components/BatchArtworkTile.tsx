"use client";

import { useState, useEffect } from "react";
import type { BatchBadge } from "@/data/batches";

interface BatchArtworkTileProps {
  badge: BatchBadge;
  thumbnail?: string;
  title?: string;
  size?: "card" | "banner";
}

export function BatchArtworkTile({
  badge,
  thumbnail,
  title = "Spoken English",
  size = "card",
}: BatchArtworkTileProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [thumbnail]);

  const isBanner = size === "banner";
  const showImage = Boolean(thumbnail && thumbnail.trim() && !imgError);

  return (
    <div
      className={`rounded-2xl border border-white/[0.04] bg-[#11131b] p-1 shadow-[inset_2px_2px_6px_rgba(0,0,0,0.75),inset_-1px_-1px_3px_rgba(255,255,255,0.03)] ${
        isBanner ? "h-28 w-full shrink-0 sm:w-48" : "h-44 w-full"
      }`}
    >
      <div
        className={`relative flex h-full w-full flex-col justify-between overflow-hidden rounded-xl bg-gradient-to-br from-[#3b3596] via-[#2b266e] to-[#1e1b4b] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] ${
          isBanner ? "p-3" : "p-4"
        }`}
      >
        {showImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumbnail}
            alt={title}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : null}

        <span
          className={`relative z-10 inline-flex w-fit items-center rounded-full bg-[#10B981] font-bold uppercase tracking-wide text-[#0b1f17] shadow-[0_2px_8px_rgba(16,185,129,0.35)] ${
            isBanner ? "px-2 py-0.5 text-[9px]" : "px-2.5 py-0.5 text-[10px]"
          }`}
        >
          {badge}
        </span>

        {!showImage && (
          <div className="relative z-10 flex items-end justify-between">
            <p
              className={`font-display font-bold leading-tight text-white ${
                isBanner ? "text-sm" : "text-xl"
              }`}
            >
              Spoken
              <br />
              English
            </p>
            <span
              aria-hidden="true"
              className={`select-none font-display font-bold leading-none text-white/15 ${
                isBanner ? "text-3xl" : "text-6xl"
              }`}
            >
              Aa
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
