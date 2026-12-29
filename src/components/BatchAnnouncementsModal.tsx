"use client";

import { useEffect, useMemo, useState } from "react";
import { Megaphone, Pin, X } from "lucide-react";
import type { Batch, BatchAnnouncement } from "@/data/batches";

interface AnnouncementsButtonProps {
  hasAnnouncements: boolean;
  onClick: () => void;
  compact?: boolean;
}

export function AnnouncementsButton({
  hasAnnouncements,
  onClick,
  compact = false,
}: AnnouncementsButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`brutal-btn-secondary inline-flex items-center justify-center gap-2 font-mono font-bold uppercase tracking-wider ${
        compact ? "px-3.5 py-2 text-[11px]" : "px-4 py-2.5 text-xs"
      }`}
    >
      <Megaphone className="h-3.5 w-3.5 text-[var(--accent)]" />
      <span>ANNOUNCEMENTS</span>
      {hasAnnouncements && (
        <span
          aria-label="Unread announcements"
          className="h-1.5 w-1.5 bg-[var(--accent)]"
        />
      )}
    </button>
  );
}

function AnnouncementImage({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src.trim()) {
    return null;
  }

  if (failed) {
    return (
      <div className="mt-3 border border-[var(--grid-line)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
        IMAGE UNAVAILABLE
      </div>
    );
  }

  return (
    <div className="mt-3 overflow-hidden border border-[var(--grid-line)] bg-[var(--bg-canvas)] p-1">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="blueprint-thumb block max-h-64 w-full object-cover"
      />
    </div>
  );
}

interface BatchAnnouncementsModalProps {
  batch: Batch | null;
  onClose: () => void;
}

export function BatchAnnouncementsModal({
  batch,
  onClose,
}: BatchAnnouncementsModalProps) {
  useEffect(() => {
    if (!batch) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [batch, onClose]);

  const sortedAnnouncements = useMemo<BatchAnnouncement[]>(() => {
    const list = batch?.announcements ?? [];
    return [...list].sort((a, b) => {
      const timeA = Date.parse(a.date);
      const timeB = Date.parse(b.date);
      const validA = Number.isNaN(timeA) ? 0 : timeA;
      const validB = Number.isNaN(timeB) ? 0 : timeB;
      if (validB !== validA) {
        return validB - validA;
      }
      return Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned));
    });
  }, [batch]);

  if (!batch) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--overlay-scrim)] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="announcements-modal-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85vh] w-full max-w-xl flex-col border border-[var(--grid-line-strong)] bg-[var(--bg-canvas)]"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--grid-line)] bg-[var(--bg-surface-hover)] px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center border border-[var(--grid-line)] bg-[var(--bg-canvas)] text-[var(--accent)]">
              <Megaphone className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2
                id="announcements-modal-title"
                className="truncate font-display text-base font-bold uppercase tracking-tight text-[var(--text-primary)]"
              >
                ANNOUNCEMENTS
              </h2>
              <p className="truncate font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                {batch.title}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close announcements"
            className="brutal-btn-secondary flex h-8 w-8 shrink-0 items-center justify-center"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="dark-scroll flex-1 space-y-3 overflow-y-auto p-5">
          {sortedAnnouncements.length === 0 ? (
            <div className="border border-[var(--grid-line)] bg-[var(--bg-surface-hover)] p-8 text-center">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                NO ANNOUNCEMENTS YET
              </p>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                UPDATES FOR {batch.title} WILL APPEAR HERE.
              </p>
            </div>
          ) : (
            sortedAnnouncements.map((item) => (
              <article
                key={item.id}
                className="border border-[var(--grid-line)] bg-[var(--bg-surface-hover)] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {item.isPinned && (
                      <span className="inline-flex items-center gap-1 bg-[var(--accent)] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--accent-fg)]">
                        <Pin className="h-2.5 w-2.5" />
                        IMPORTANT
                      </span>
                    )}
                    <time className="border border-[var(--grid-line)] bg-[var(--bg-canvas)] px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      {item.date}
                    </time>
                  </div>
                </div>

                <h3 className="mt-2 font-display text-base font-bold text-[var(--text-primary)]">
                  {item.title}
                </h3>

                <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-[var(--text-muted)]">
                  {item.message}
                </p>

                {item.imageUrl ? (
                  <AnnouncementImage src={item.imageUrl} alt={item.title} />
                ) : null}
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
