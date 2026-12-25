"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { m } from "framer-motion";
import { Download } from "lucide-react";
import { getBatchVideoCount, type Batch } from "@/data/batches";
import { useBatchProgress } from "@/hooks/useBatchProgress";
import { Navbar } from "./Navbar";
import { BatchArtworkTile } from "./BatchArtworkTile";
import { SiteFooter } from "./DeveloperCredit";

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

const TILE_GRADIENTS = [
  "from-[#3b3596] to-[#23205e]",
  "from-[#16657a] to-[#0f3f4c]",
  "from-[#7a265f] to-[#471638]",
  "from-[#5b4b24] to-[#342b14]",
] as const;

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

  const totalCount = useMemo(() => getBatchVideoCount(batch), [batch]);
  const completedCount = isHydrated ? completedIds.length : 0;
  const percent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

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
        return bySearch;
      case "Notes":
        return bySearch.filter((v) => Boolean(v.pdfUrl));
      case "DPPs":
      case "DPP PDFs":
      case "DPP videos":
        return [];
      default:
        return bySearch;
    }
  }, [batch.chapters, activeChapterId, activeTab, search]);

  return (
    <div className="flex min-h-screen flex-col text-[#F3F4F6]">
      <Navbar variant="search" searchValue={search} onSearchChange={setSearch} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Top Batch Summary Card with Left Artwork Thumbnail */}
        <section className="neu-raised flex flex-col justify-between gap-5 rounded-2xl p-5 sm:p-6 md:flex-row md:items-center">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <BatchArtworkTile
              badge={batch.badge}
              thumbnail={batch.thumbnail}
              title={batch.title}
              size="banner"
            />

            <div>
              <h1 className="font-display text-xl font-bold text-white sm:text-2xl">
                {batch.title}
              </h1>
              <p className="mt-1.5 text-xs text-zinc-400 sm:text-sm">
                Free batch &bull; {totalCount}{" "}
                {totalCount === 1 ? "video" : "videos"} &bull;{" "}
                {batch.chapters.length}{" "}
                {batch.chapters.length === 1 ? "chapter" : "chapters"}
              </p>
            </div>
          </div>

          <div className="w-full shrink-0 md:w-56">
            <div className="neu-inset h-2 w-full overflow-hidden rounded-full">
              <div
                className="h-full origin-left rounded-full bg-gradient-to-r from-[#7868f5] to-[#5b4be0] shadow-[0_0_12px_rgba(120,104,245,0.55)] transition-transform duration-200 ease-out"
                style={{ transform: `scaleX(${percent / 100})` }}
              />
            </div>
            <p className="mt-2 text-xs text-zinc-400 md:text-right">
              {completedCount} of {totalCount} done ({percent}%)
            </p>
          </div>
        </section>

        {/* Split Syllabus Workspace */}
        <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-start">
          {/* Left Chapters Panel */}
          <aside className="neu-raised w-full shrink-0 rounded-2xl p-5 lg:w-[270px]">
            <button
              type="button"
              onClick={() => setActiveChapterId("all")}
              className={`text-left text-xs font-semibold transition-colors ${
                activeChapterId === "all"
                  ? "text-white"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              All chapters
            </button>

            <div className="mt-4 space-y-2.5">
              {batch.chapters.map((chapter) => {
                const isSelected = activeChapterId === chapter.id;
                const showRecessed =
                  isSelected ||
                  (activeChapterId === "all" &&
                    batch.chapters[0]?.id === chapter.id);

                return (
                  <button
                    key={chapter.id}
                    type="button"
                    onClick={() =>
                      setActiveChapterId((prev) =>
                        prev === chapter.id ? "all" : chapter.id
                      )
                    }
                    className={`w-full rounded-xl p-3.5 text-left transition-all ${
                      showRecessed
                        ? "neu-inset"
                        : "neu-pill-muted"
                    }`}
                  >
                    <p className="text-xs font-bold text-[#7c6cf0]">
                      {chapter.code.replace(" - ", " ")}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-white">
                      {chapter.title}
                    </p>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Filter Pills + Fixed-Grid Lecture Rows */}
          <section className="min-w-0 flex-1">
            <div className="dark-scroll flex items-center gap-2.5 overflow-x-auto pb-2">
              {TABS.map((tab) => {
                const isActive = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold ${
                      isActive
                        ? "neu-pill-active text-white"
                        : "neu-pill-muted text-zinc-300 hover:text-white"
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            <m.div
              key={`${activeTab}-${activeChapterId}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="mt-5 space-y-4"
            >
              {visibleVideos.length === 0 ? (
                <div className="neu-raised rounded-2xl p-10 text-center">
                  <p className="text-sm font-medium text-zinc-400">
                    No {activeTab.toLowerCase()} in this view yet.
                  </p>
                </div>
              ) : (
                visibleVideos.map((video, idx) => {
                  const epNum = String(idx + 1).padStart(2, "0");
                  const completed = isHydrated && isCompleted(video.id);
                  const gradClass =
                    TILE_GRADIENTS[idx % TILE_GRADIENTS.length];

                  return (
                    <article
                      key={video.id}
                      className="neu-raised neu-raised-hover grid grid-cols-1 items-center gap-4 rounded-2xl p-4 sm:grid-cols-[88px_minmax(0,1fr)_auto]"
                    >
                      {/* Col 1: Fixed 88px Gradient Index Tile */}
                      <Link
                        href={`/batch/${batch.slug}/watch/${video.id}`}
                        className={`flex h-14 w-[88px] shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${gradClass} font-display text-lg font-bold text-white shadow-[0_6px_16px_rgba(0,0,0,0.35)]`}
                      >
                        {epNum}
                      </Link>

                      {/* Col 2: Title (2-line natural wrap) + Date/Duration */}
                      <div className="min-w-0">
                        <h2 className="line-clamp-2 font-display text-sm font-bold leading-snug text-white sm:text-base">
                          {video.title}
                        </h2>
                        <p className="mt-1 text-xs text-zinc-400">
                          {video.date} &bull; {video.duration}
                        </p>
                      </div>

                      {/* Col 3: Fixed Shrink-0 Action Group */}
                      <div className="flex shrink-0 items-center justify-end gap-2.5">
                        {activeTab === "Notes" || activeTab === "DPP PDFs" ? (
                          video.pdfUrl ? (
                            <>
                              <a
                                href={video.pdfUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="neu-pill-active rounded-full px-5 py-2 text-xs font-semibold text-white"
                              >
                                View Notes
                              </a>
                              <a
                                href={getDownloadUrl(video.pdfUrl)}
                                target="_blank"
                                rel="noopener noreferrer"
                                download={video.pdfTitle ?? true}
                                aria-label={`Download ${video.title} PDF`}
                                title="Download PDF"
                                className="neu-pill-muted inline-flex items-center justify-center rounded-full p-2 text-zinc-200 hover:text-white"
                              >
                                <Download className="h-4 w-4" />
                              </a>
                            </>
                          ) : null
                        ) : (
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
                                className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer items-center rounded-full border border-white/[0.04] shadow-[inset_2px_2px_6px_rgba(0,0,0,0.75)] transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7868f5] ${
                                  completed ? "bg-emerald-500" : "bg-[#12141c]"
                                }`}
                              >
                                <span
                                  className={`pointer-events-none block h-4 w-4 rounded-full bg-white shadow-[0_2px_6px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.5)] transition-transform duration-150 ${
                                    completed
                                      ? "translate-x-5"
                                      : "translate-x-0.5"
                                  }`}
                                />
                              </button>
                              <span
                                className={`text-[11px] font-medium ${
                                  completed
                                    ? "text-emerald-400"
                                    : "text-zinc-400"
                                }`}
                              >
                                Done
                              </span>
                            </div>

                            {video.pdfUrl ? (
                              <a
                                href={video.pdfUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="neu-pill-muted rounded-full px-4 py-2 text-xs font-semibold text-zinc-200 hover:text-white"
                              >
                                Notes
                              </a>
                            ) : (
                              <span className="cursor-not-allowed rounded-full border border-white/[0.03] bg-[#12141c] px-4 py-2 text-xs font-medium text-zinc-600 shadow-[inset_2px_2px_5px_rgba(0,0,0,0.55)]">
                                Notes
                              </span>
                            )}

                            <Link
                              href={`/batch/${batch.slug}/watch/${video.id}`}
                              className="neu-pill-active rounded-full px-5 py-2 text-xs font-semibold text-white"
                            >
                              {completed ? "Watch again" : "Watch"}
                            </Link>
                          </>
                        )}
                      </div>
                    </article>
                  );
                })
              )}
            </m.div>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
