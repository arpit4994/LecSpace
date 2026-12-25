"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Megaphone } from "lucide-react";
import { batches, getBatchVideoCount, type Batch } from "@/data/batches";
import { useBatchProgress } from "@/hooks/useBatchProgress";
import { Navbar } from "./Navbar";
import { BatchArtworkTile } from "./BatchArtworkTile";
import { SiteFooter } from "./DeveloperCredit";
import { BatchAnnouncementsModal } from "./BatchAnnouncementsModal";

function BatchCard({
  batch,
  onOpenAnnouncements,
}: {
  batch: Batch;
  onOpenAnnouncements: (batch: Batch) => void;
}) {
  const isComingSoon = batch.status === "coming-soon";
  const hasAnnouncements = (batch.announcements?.length ?? 0) > 0;
  const { completedIds, isHydrated } = useBatchProgress(batch.slug);
  const totalVideos = getBatchVideoCount(batch);
  const completedCount = isHydrated ? completedIds.length : 0;
  const percent =
    totalVideos > 0 ? Math.round((completedCount / totalVideos) * 100) : 0;
  const chapterCount = batch.chapters.length;

  const videoLabel = String(totalVideos).padStart(2, "0");
  const chapterLabel = String(chapterCount).padStart(2, "0");

  return (
    <article className="group relative flex flex-col justify-between border-b border-[var(--grid-line)] bg-[var(--bg-canvas)] p-4 transition-colors duration-150 hover:bg-[var(--bg-surface-hover)] md:odd:border-r">
      {/* 6px x 6px Corner Registration Dots */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-1.5 w-1.5 bg-[var(--accent)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 h-1.5 w-1.5 bg-[var(--accent)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-1.5 w-1.5 bg-[var(--accent)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 h-1.5 w-1.5 bg-[var(--accent)]"
      />

      <div>
        <BatchArtworkTile
          badge={batch.badge}
          status={batch.status}
          thumbnail={batch.thumbnail}
          title={batch.title}
          size="card"
        />

        <div className="mt-3">
          <div className="flex items-center justify-between gap-2">
            {isComingSoon ? (
              <span className="border border-[var(--grid-line)] bg-[var(--bg-badge)] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                COMING SOON
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 border border-[var(--grid-line)] bg-[var(--bg-badge)] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-primary)]">
                <span
                  className="h-1.5 w-1.5 bg-[var(--accent)]"
                  aria-hidden="true"
                />
                LIVE // {batch.badge}
              </span>
            )}
          </div>

          <h2 className="mt-2 font-display text-lg font-bold leading-snug tracking-tight text-[var(--text-primary)] sm:text-xl">
            {batch.title}
          </h2>

          {isComingSoon ? (
            <div className="mt-1.5 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
              <Clock className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
              <span>LAUNCHING SOON // LOCKED PREVIEW</span>
            </div>
          ) : (
            <>
              <p className="mt-1 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                {videoLabel} {totalVideos === 1 ? "VIDEO" : "VIDEOS"} {"//"}{" "}
                {chapterLabel} {chapterCount === 1 ? "CHAPTER" : "CHAPTERS"}
              </p>

              {/* Flat Sharp Progress Bar */}
              <div className="mt-3 flex items-center gap-3">
                <div className="h-2 flex-1 bg-[var(--track-bg)]">
                  <div
                    className="h-full origin-left bg-[var(--accent)] transition-transform duration-200 ease-out"
                    style={{ transform: `scaleX(${percent / 100})` }}
                  />
                </div>
                <span className="shrink-0 font-mono text-xs font-bold tabular-nums text-[var(--text-primary)]">
                  {percent}%
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Bottom Action Row */}
      <div className="mt-4 flex items-center gap-2.5">
        {isComingSoon ? (
          <Link
            href={`/batch/${batch.slug}`}
            className="brutal-btn-secondary inline-flex h-10 flex-1 items-center justify-center gap-2 px-4 font-mono text-xs font-bold uppercase tracking-wider"
          >
            <span>PREVIEW</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        ) : (
          <Link
            href={`/batch/${batch.slug}`}
            className="brutal-btn-primary inline-flex h-10 flex-1 items-center justify-center gap-2 px-4 font-mono text-xs font-bold uppercase tracking-wider"
          >
            <span>STUDY</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}

        <button
          type="button"
          onClick={() => onOpenAnnouncements(batch)}
          className="brutal-btn-secondary inline-flex h-10 shrink-0 items-center justify-center gap-2 px-3.5 font-mono text-xs font-bold uppercase tracking-wider"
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
      </div>
    </article>
  );
}

export function BatchesDashboardClient() {
  const [search, setSearch] = useState("");
  const [announcementsBatch, setAnnouncementsBatch] = useState<Batch | null>(
    null
  );

  const filteredBatches = useMemo(() => {
    const q = search.trim().toLowerCase();
    return batches.filter(
      (batch) => !q || batch.title.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Navbar variant="search" searchValue={search} onSearchChange={setSearch} />

      <main className="blueprint-grid-bg mx-auto w-full max-w-5xl flex-1 border-x border-[var(--grid-line)]">
        {/* Mobile Search */}
        <div className="border-b border-[var(--grid-line)] bg-[var(--bg-canvas)] p-3.5 sm:hidden">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="SEARCH BATCHES..."
            aria-label="Search batches"
            className="w-full border border-[var(--grid-line-strong)] bg-[var(--bg-badge)] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        {/* Technical Swiss Header Cell */}
        <div className="relative border-b border-[var(--grid-line)] px-5 py-4 sm:px-6 sm:py-5">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 h-1.5 w-1.5 bg-[var(--accent)]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0 h-1.5 w-1.5 bg-[var(--accent)]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-1.5 w-1.5 bg-[var(--accent)]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 right-0 h-1.5 w-1.5 bg-[var(--accent)]"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2.5">
                <span
                  className="h-2 w-2 bg-[var(--accent)]"
                  aria-hidden="true"
                />
                <span className="border border-[var(--grid-line)] bg-[var(--bg-badge)] px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  CATALOG // {String(batches.length).padStart(2, "0")}{" "}
                  {batches.length === 1 ? "BATCH" : "BATCHES"}
                </span>
              </div>
              <h1 className="mt-1.5 font-display text-2xl font-bold uppercase tracking-tight text-[var(--text-primary)] md:text-3xl">
                EXPLORE BATCHES
              </h1>
            </div>

            <p className="border border-[var(--grid-line)] bg-[var(--bg-badge)] px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              STRUCTURED VIDEO LECTURES &amp; CLASS NOTES
            </p>
          </div>
        </div>

        {/* 1px Bordered Blueprint Batch Grid */}
        {filteredBatches.length === 0 ? (
          <div className="border-b border-[var(--grid-line)] p-12 text-center">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              NO BATCHES MATCH YOUR SEARCH.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2">
            {filteredBatches.map((batch) => (
              <BatchCard
                key={batch.slug}
                batch={batch}
                onOpenAnnouncements={setAnnouncementsBatch}
              />
            ))}
          </div>
        )}
      </main>

      <BatchAnnouncementsModal
        batch={announcementsBatch}
        onClose={() => setAnnouncementsBatch(null)}
      />

      <SiteFooter />
    </div>
  );
}
