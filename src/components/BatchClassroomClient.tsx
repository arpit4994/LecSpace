"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Download, FileX } from "lucide-react";
import {
  getAllBatchVideos,
  getBatchVideoCount,
  type Batch,
} from "@/data/batches";
import { useBatchProgress } from "@/hooks/useBatchProgress";
import { useBatchNotes } from "@/hooks/useBatchNotes";
import { getEffectiveNotesUrl } from "@/lib/notes";
import { Navbar } from "./Navbar";
import { BatchArtworkTile } from "./BatchArtworkTile";
import { SiteFooter } from "./DeveloperCredit";
import {
  AnnouncementsButton,
  BatchAnnouncementsModal,
} from "./BatchAnnouncementsModal";

type SyllabusTab =
  | "All"
  | "Lectures"
  | "DPPs"
  | "Notes"
  | "DPP PDFs"
  | "DPP videos";

const TABS: SyllabusTab[] = [
  "All",
  "Lectures",
  "DPPs",
  "Notes",
  "DPP PDFs",
  "DPP videos",
];

interface BatchClassroomClientProps {
  batch: Batch;
}

function getDownloadUrl(url: string): string {
  const driveMatch = url.match(/drive\.google\.com\/file\/d\/([^/]+)/);
  if (driveMatch?.[1]) {
    return `https://drive.google.com/uc?export=download&id=${driveMatch[1]}`;
  }
  return url;
}

export function BatchClassroomClient({ batch }: BatchClassroomClientProps) {
  const searchParams = useSearchParams();
  const initialTabParam = searchParams.get("tab");

  const [search, setSearch] = useState("");
  const [activeChapterId, setActiveChapterId] = useState<string>("all");
  const [announcementsOpen, setAnnouncementsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<SyllabusTab>(
    initialTabParam === "Notes" ? "Notes" : "All"
  );

  useEffect(() => {
    if (initialTabParam === "Notes") {
      setActiveTab("Notes");
    } else if (initialTabParam === "Lectures") {
      setActiveTab("Lectures");
    }
  }, [initialTabParam]);

  const { completedIds, isHydrated, toggleVideoComplete, isCompleted } =
    useBatchProgress(batch.slug);
  const { getStatus } = useBatchNotes(batch.slug);

  const allVideos = useMemo(() => getAllBatchVideos(batch), [batch]);
  const totalCount = useMemo(() => getBatchVideoCount(batch), [batch]);
  const completedCount = isHydrated ? completedIds.length : 0;
  const percent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const totalPdfCount = useMemo(
    () => allVideos.filter((v) => getStatus(v).hasPdf).length,
    [allVideos, getStatus]
  );

  const visibleVideos = useMemo(() => {
    const base =
      activeChapterId === "all"
        ? batch.chapters.flatMap((ch) => ch.videos)
        : batch.chapters.find((ch) => ch.id === activeChapterId)?.videos ?? [];

    const q = search.trim().toLowerCase();
    const bySearch = q
      ? base.filter((v) => v.title.toLowerCase().includes(q))
      : base;

    switch (activeTab) {
      case "All":
      case "Lectures":
      case "Notes":
        return bySearch;
      case "DPPs":
      case "DPP PDFs":
      case "DPP videos":
        return [];
      default:
        return bySearch;
    }
  }, [batch.chapters, activeChapterId, activeTab, search]);

  const pdfReadyVideos = useMemo(
    () => visibleVideos.filter((v) => getStatus(v).hasPdf),
    [visibleVideos, getStatus]
  );
  const noPdfVideos = useMemo(
    () => visibleVideos.filter((v) => !getStatus(v).hasPdf),
    [visibleVideos, getStatus]
  );

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Navbar variant="search" searchValue={search} onSearchChange={setSearch} />

      <main className="blueprint-grid-bg mx-auto w-full max-w-5xl flex-1 border-x border-[var(--grid-line)]">
        {/* Top Batch Summary Header Cell */}
        <section className="flex flex-col justify-between gap-6 border-b border-[var(--grid-line)] p-6 md:flex-row md:items-center">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <BatchArtworkTile
              badge={batch.badge}
              status={batch.status}
              thumbnail={batch.thumbnail}
              title={batch.title}
              size="banner"
            />

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="h-2 w-2 bg-[var(--accent)]"
                  aria-hidden="true"
                />
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  BATCH // {batch.badge}
                </span>
                <span className="border border-[var(--grid-line)] bg-[var(--bg-badge)] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  {totalPdfCount > 0
                    ? `${totalPdfCount}/${totalCount} PDFS`
                    : "NO PDF"}
                </span>
              </div>
              <h1 className="mt-1.5 font-display text-2xl font-bold uppercase tracking-tight text-[var(--text-primary)] sm:text-3xl">
                {batch.title}
              </h1>
              <p className="mt-1 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                {String(totalCount).padStart(2, "0")}{" "}
                {totalCount === 1 ? "VIDEO" : "VIDEOS"} {"//"}{" "}
                {String(batch.chapters.length).padStart(2, "0")}{" "}
                {batch.chapters.length === 1 ? "CHAPTER" : "CHAPTERS"}
              </p>
            </div>
          </div>

          <div className="flex w-full shrink-0 flex-col gap-3 md:w-64 md:items-end">
            <AnnouncementsButton
              hasAnnouncements={(batch.announcements?.length ?? 0) > 0}
              onClick={() => setAnnouncementsOpen(true)}
              compact
            />

            <div className="w-full">
              <div className="h-2 w-full bg-[var(--track-bg)]">
                <div
                  className="h-full origin-left bg-[var(--accent)] transition-transform duration-200 ease-out"
                  style={{ transform: `scaleX(${percent / 100})` }}
                />
              </div>
              <p className="mt-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] md:text-right">
                {completedCount} OF {totalCount} DONE ({percent}%)
              </p>
            </div>
          </div>
        </section>

        <BatchAnnouncementsModal
          batch={announcementsOpen ? batch : null}
          onClose={() => setAnnouncementsOpen(false)}
        />

        {/* Split Syllabus Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)]">
          {/* Left Chapters Panel */}
          <aside className="border-b border-[var(--grid-line)] p-5 lg:border-r lg:border-b-0">
            <button
              type="button"
              onClick={() => setActiveChapterId("all")}
              className={`font-mono text-xs font-bold uppercase tracking-wider transition-colors ${
                activeChapterId === "all"
                  ? "text-[var(--text-primary)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              ALL CHAPTERS
            </button>

            <div className="mt-4 space-y-2.5">
              {batch.chapters.map((chapter) => {
                const isSelected = activeChapterId === chapter.id;
                const showActive =
                  isSelected ||
                  (activeChapterId === "all" &&
                    batch.chapters[0]?.id === chapter.id);
                const chTotal = chapter.videos.length;
                const chPdfCount = chapter.videos.filter(
                  (v) => getStatus(v).hasPdf
                ).length;

                return (
                  <button
                    key={chapter.id}
                    type="button"
                    onClick={() =>
                      setActiveChapterId((prev) =>
                        prev === chapter.id ? "all" : chapter.id
                      )
                    }
                    className={`w-full border p-3.5 text-left transition-colors ${
                      showActive
                        ? "border-[var(--accent)] bg-[var(--bg-surface-hover)]"
                        : "border-[var(--grid-line)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-surface-hover)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
                        {chapter.code.replace(" - ", " ")}
                      </p>
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                        {chPdfCount > 0
                          ? `${chPdfCount}/${chTotal} PDFS`
                          : "NO PDF"}
                      </span>
                    </div>
                    <p className="mt-1 font-display text-sm font-bold tracking-tight text-[var(--text-primary)]">
                      {chapter.title}
                    </p>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Filter Tabs + Fixed-Grid Lecture Rows */}
          <section className="min-w-0">
            <div className="dark-scroll flex items-center overflow-x-auto border-b border-[var(--grid-line)]">
              {TABS.map((tab) => {
                const isActive = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`shrink-0 border-r border-[var(--grid-line)] px-5 py-3.5 font-mono text-xs font-bold uppercase tracking-wider transition-colors ${
                      isActive
                        ? "bg-[var(--text-primary)] text-[var(--bg-canvas)]"
                        : "bg-[var(--bg-canvas)] text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            {activeTab === "Notes" ? (
              <div>
                {pdfReadyVideos.length === 0 && noPdfVideos.length === 0 ? (
                  <div className="border-b border-[var(--grid-line)] p-12 text-center">
                    <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      NO NOTES IN THIS VIEW YET.
                    </p>
                  </div>
                ) : (
                  <>
                    {pdfReadyVideos.map((video, idx) => {
                      const epNum = String(idx + 1).padStart(2, "0");
                      const notesUrl = getEffectiveNotesUrl(video);
                      if (!notesUrl) return null;

                      return (
                        <article
                          key={video.id}
                          className="grid grid-cols-1 items-center gap-4 border-b border-[var(--grid-line)] bg-[var(--bg-canvas)] p-4 transition-colors hover:bg-[var(--bg-surface-hover)] sm:grid-cols-[88px_minmax(0,1fr)_auto] sm:px-6"
                        >
                          <Link
                            href={`/batch/${batch.slug}/watch/${video.id}`}
                            className="flex h-14 w-[88px] shrink-0 items-center justify-center border border-[var(--grid-line-strong)] bg-[var(--bg-surface-hover)] font-mono text-lg font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-fg)]"
                          >
                            {epNum}
                          </Link>

                          <div className="min-w-0">
                            <h2 className="line-clamp-2 font-display text-sm font-bold leading-snug text-[var(--text-primary)] sm:text-base">
                              {video.pdfTitle ?? video.title}
                            </h2>
                            <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                              NOTES {"//"} {video.date}
                            </p>
                          </div>

                          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                            <a
                              href={notesUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="brutal-btn-primary px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider"
                            >
                              VIEW NOTES
                            </a>
                            <a
                              href={getDownloadUrl(notesUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              download={video.pdfTitle ?? true}
                              aria-label={`Download ${video.title} PDF`}
                              title="Download PDF"
                              className="brutal-btn-secondary inline-flex items-center justify-center p-2"
                            >
                              <Download className="h-4 w-4" />
                            </a>
                          </div>
                        </article>
                      );
                    })}

                    {noPdfVideos.length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 border-b border-[var(--grid-line)] bg-[var(--bg-surface-hover)] px-6 py-2.5">
                          <FileX
                            className="h-3.5 w-3.5 text-[var(--text-muted)]"
                            aria-hidden="true"
                          />
                          <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                            NO CLASS NOTES ({noPdfVideos.length})
                          </span>
                        </div>

                        {noPdfVideos.map((video, idx) => {
                          const epNum = String(
                            pdfReadyVideos.length + idx + 1
                          ).padStart(2, "0");
                          const notesStatus = getStatus(video);

                          return (
                            <article
                              key={video.id}
                              className="grid grid-cols-1 items-center gap-4 border-b border-[var(--grid-line)] bg-[var(--bg-canvas)] p-4 sm:grid-cols-[88px_minmax(0,1fr)_auto] sm:px-6"
                            >
                              <div className="flex h-14 w-[88px] shrink-0 items-center justify-center border border-[var(--grid-line)] bg-[var(--bg-canvas)] font-mono text-lg font-bold text-[var(--text-muted)]">
                                {epNum}
                              </div>

                              <div className="min-w-0">
                                <h2 className="line-clamp-2 font-display text-sm font-bold leading-snug text-[var(--text-muted)] sm:text-base">
                                  {video.title}
                                </h2>
                                <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                                  NO CLASS NOTES ATTACHED {"//"} {video.date}
                                </p>
                              </div>

                              <div className="flex shrink-0 items-center justify-end gap-2">
                                <span className="border border-[var(--grid-line)] bg-[var(--bg-badge)] px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                                  {notesStatus.label}
                                </span>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    )}
                  </>
                )}
              </div>
            ) : (
              <div>
                {visibleVideos.length === 0 ? (
                  <div className="border-b border-[var(--grid-line)] p-12 text-center">
                    <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      NO {activeTab.toUpperCase()} IN THIS VIEW YET.
                    </p>
                  </div>
                ) : (
                  visibleVideos.map((video, idx) => {
                    const epNum = String(idx + 1).padStart(2, "0");
                    const completed = isHydrated && isCompleted(video.id);
                    const notesStatus = getStatus(video);
                    const notesUrl = getEffectiveNotesUrl(video);

                    return (
                      <article
                        key={video.id}
                        className="grid grid-cols-1 items-center gap-4 border-b border-[var(--grid-line)] bg-[var(--bg-canvas)] p-4 transition-colors hover:bg-[var(--bg-surface-hover)] sm:grid-cols-[88px_minmax(0,1fr)_auto] sm:px-6"
                      >
                        {/* Col 1: Fixed 88px Sharp Index Tile */}
                        <Link
                          href={`/batch/${batch.slug}/watch/${video.id}`}
                          className="flex h-14 w-[88px] shrink-0 items-center justify-center border border-[var(--grid-line-strong)] bg-[var(--bg-surface-hover)] font-mono text-lg font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-fg)]"
                        >
                          {epNum}
                        </Link>

                        {/* Col 2: Title (2-line natural wrap) + Date/Duration */}
                        <div className="min-w-0">
                          <h2 className="line-clamp-2 font-display text-sm font-bold leading-snug text-[var(--text-primary)] sm:text-base">
                            {video.title}
                          </h2>
                          <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                            {video.date} {"//"} {video.duration}
                          </p>
                        </div>

                        {/* Col 3: Fixed Shrink-0 Action Group */}
                        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                          {activeTab === "DPP PDFs" ? null : (
                            <>
                              <div className="flex shrink-0 items-center gap-2">
                                <button
                                  type="button"
                                  role="switch"
                                  aria-checked={completed}
                                  aria-label={`Mark ${video.title} as ${
                                    completed ? "incomplete" : "complete"
                                  }`}
                                  onClick={() => toggleVideoComplete(video.id)}
                                  className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer items-center border border-[var(--grid-line-strong)] transition-colors duration-150 focus:outline-none ${
                                    completed
                                      ? "bg-[var(--accent)]"
                                      : "bg-[var(--track-bg)]"
                                  }`}
                                >
                                  <span
                                    className={`pointer-events-none block h-3.5 w-3.5 transition-transform duration-150 ${
                                      completed
                                        ? "translate-x-5 bg-[var(--accent-fg)]"
                                        : "translate-x-0.5 bg-[var(--text-primary)]"
                                    }`}
                                  />
                                </button>
                                <span
                                  className={`font-mono text-[10px] font-bold uppercase tracking-wider ${
                                    completed
                                      ? "text-[var(--accent)]"
                                      : "text-[var(--text-muted)]"
                                  }`}
                                >
                                  DONE
                                </span>
                              </div>

                              {notesStatus.hasPdf && notesUrl ? (
                                <a
                                  href={notesUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="brutal-btn-secondary px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-wider"
                                >
                                  NOTES
                                </a>
                              ) : (
                                <span className="border border-[var(--grid-line)] bg-[var(--bg-badge)] px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                                  NO PDF
                                </span>
                              )}

                              <Link
                                href={`/batch/${batch.slug}/watch/${video.id}`}
                                className="brutal-btn-primary px-5 py-2 font-mono text-xs font-bold uppercase tracking-wider"
                              >
                                {completed ? "WATCH AGAIN" : "WATCH"}
                              </Link>
                            </>
                          )}
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            )}
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
