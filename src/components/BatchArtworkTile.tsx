"use client";

import { useState, useEffect } from "react";
import type { BatchBadge, BatchStatus } from "@/data/batches";

interface BatchArtworkTileProps {
  badge: BatchBadge;
  status?: BatchStatus;
  thumbnail?: string;
  title?: string;
  size?: "card" | "banner";
}

export function BatchArtworkTile({
  badge,
  status,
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
      className={`relative overflow-hidden border border-[var(--grid-line-strong)] bg-[var(--bg-surface-hover)] ${
        isBanner ? "h-28 w-full shrink-0 sm:w-48" : "h-48 w-full sm:h-52"
      }`}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={thumbnail}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="blueprint-thumb h-full w-full object-cover object-top"
        />
      ) : (
        <div className="flex h-full w-full flex-col justify-between bg-[var(--bg-surface-hover)] p-4 text-[var(--text-primary)]">
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--accent)]">
            {badge}
          </span>
          <div className="flex items-end justify-between gap-2">
            <p
              className={`line-clamp-2 font-display font-bold leading-tight text-[var(--text-primary)] ${
                isBanner ? "text-sm" : "text-xl"
              }`}
            >
              {title}
            </p>
            <span
              aria-hidden="true"
              className={`select-none shrink-0 font-mono font-bold leading-none text-[var(--text-muted)]/30 ${
                isBanner ? "text-2xl" : "text-4xl"
              }`}
            >
              {title
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((w) => w[0]?.toUpperCase() ?? "")
                .join("") || "LS"}
            </span>
          </div>
        </div>
      )}

      {/* Corner Crosshair Brackets */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1.5 left-1.5 h-2.5 w-2.5 border-t border-l border-[var(--accent)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1.5 right-1.5 h-2.5 w-2.5 border-t border-r border-[var(--accent)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1.5 left-1.5 h-2.5 w-2.5 border-b border-l border-[var(--accent)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1.5 right-1.5 h-2.5 w-2.5 border-b border-r border-[var(--accent)]"
      />

      {/* Top-left Status Tag */}
      {status && (
        <div className="absolute top-2.5 left-2.5 z-10">
          {status === "live" ? (
            <span className="inline-flex items-center gap-1.5 border border-white/[0.15] bg-[#161618] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#e4e4e7]">
              <span
                className="h-1.5 w-1.5 bg-[var(--accent)]"
                aria-hidden="true"
              />
              LIVE // {badge}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 border border-white/[0.12] bg-[#27272a] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#e4e4e7]">
              COMING SOON
            </span>
          )}
        </div>
      )}
    </div>
  );
}
