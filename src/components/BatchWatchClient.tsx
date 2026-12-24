"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, m } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock,
  FileText,
  ListVideo,
  PanelRightClose,
  PanelRightOpen,
  X,
} from "lucide-react";
import { getAllBatchVideos, type Batch, type Video } from "@/data/batches";
import { siteConfig } from "@/config/site";
import { useBatchProgress } from "@/hooks/useBatchProgress";
import { LiteVideoPlayer } from "./course/LiteVideoPlayer";
import { DeveloperBadge, SiteFooter } from "./DeveloperCredit";

interface BatchWatchClientProps {
  batch: Batch;
  video: Video;
}

export function BatchWatchClient({ batch, video }: BatchWatchClientProps) {
  const allVideos = useMemo(() => getAllBatchVideos(batch), [batch]);
  const {
    completedIds,
    isHydrated,
    toggleVideoComplete,
    setLastWatched,
    isCompleted,
  } = useBatchProgress(batch.slug);

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [collapsedChapters, setCollapsedChapters] = useState<
    Record<string, boolean>
  >({});

  useEffect(() => {
    if (isHydrated) {
      setLastWatched(video.id);
    }
  }, [isHydrated, video.id, setLastWatched]);

  const lectureIndexMap = useMemo(() => {
    const map = new Map<string, string>();
    allVideos.forEach((v, i) => {
      map.set(v.id, `Lec ${String(i + 1).padStart(2, "0")}`);
    });
    return map;
  }, [allVideos]);

  const activeChapter = useMemo(
    () =>
      batch.chapters.find((ch) =>
        ch.videos.some((item) => item.id === video.id)
      ),
    [batch.chapters, video.id]
  );

  const currentIndex = useMemo(
    () => allVideos.findIndex((v) => v.id === video.id),
    [allVideos, video.id]
  );
  const prevVideo = currentIndex > 0 ? allVideos[currentIndex - 1] : null;
  const nextVideo =
    currentIndex >= 0 && currentIndex < allVideos.length - 1
      ? allVideos[currentIndex + 1]
      : null;

  const lectureLabel = lectureIndexMap.get(video.id) ?? "Lec";
  const completed = isHydrated && isCompleted(video.id);
  const completedCount = isHydrated ? completedIds.length : 0;
  const percent =
    allVideos.length > 0
      ? Math.round((completedCount / allVideos.length) * 100)
      : 0;

  const toggleChapter = (chapterId: string) => {
    setCollapsedChapters((prev) => ({
      ...prev,
      [chapterId]: !prev[chapterId],
    }));
  };

  const playlistContent = (
    <div className="flex h-full flex-col">
      <div className="border-b border-[#23293A] px-5 py-4">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="uppercase tracking-wider text-[#9CA3AF]">
            Chapter Playlist
          </span>
          <span className="text-[#F3F4F6]">
            {completedCount}/{allVideos.length}
          </span>
        </div>
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#0B0E14]">
          <div
            className="h-full origin-left rounded-full bg-[#5A4BDA] transition-transform duration-200 ease-out"
            style={{ transform: `scaleX(${percent / 100})` }}
          />
        </div>
      </div>

      <div className="dark-scroll flex-1 overflow-y-auto divide-y divide-[#23293A]">
        {batch.chapters.map((chapter) => {
          const isCollapsed = Boolean(collapsedChapters[chapter.id]);
          return (
            <div key={chapter.id}>
              <button
                type="button"
                onClick={() => toggleChapter(chapter.id)}
                className="flex w-full items-center justify-between gap-2 bg-[#0B0E14]/40 px-5 py-3 text-left transition-colors duration-150 hover:bg-[#0B0E14]/70"
              >
                <span className="font-display text-xs font-semibold uppercase tracking-wider text-[#9CA3AF]">
                  {chapter.code} · {chapter.title}
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#9CA3AF] transition-transform duration-150 ${
                    isCollapsed ? "-rotate-90" : "rotate-0"
                  }`}
                />
              </button>

              {!isCollapsed && (
                <ul className="divide-y divide-[#23293A]/60">
                  {chapter.videos.map((item) => {
                    const isActive = item.id === video.id;
                    const isDone = isHydrated && isCompleted(item.id);
                    const itemLabel = lectureIndexMap.get(item.id) ?? "Lec";

                    return (
                      <li key={item.id}>
                        <Link
                          href={`/batch/${batch.slug}/watch/${item.id}`}
                          onClick={() => setMobileDrawerOpen(false)}
                          className={`flex items-start gap-3 px-5 py-3.5 transition-colors duration-150 ${
                            isActive
                              ? "border-l-2 border-l-[#5A4BDA] bg-[#5A4BDA]/15"
                              : "hover:bg-[#0B0E14]/40"
                          }`}
                        >
                          <span className="mt-0.5 shrink-0">
                            {isDone ? (
                              <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                            ) : (
                              <Circle
                                className={`h-4 w-4 ${
                                  isActive ? "text-[#5A4BDA]" : "text-[#4B5563]"
                                }`}
                              />
                            )}
                          </span>

                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-sm leading-snug ${
                                isActive
                                  ? "font-semibold text-[#F3F4F6]"
                                  : "font-medium text-[#D1D5DB]"
                              }`}
                            >
                              <span className="mr-1.5 text-xs font-semibold text-[#5A4BDA]">
                                {itemLabel}
                              </span>
                              {item.title}
                            </p>
                            <div className="mt-1 flex items-center gap-3 text-xs text-[#9CA3AF]">
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {item.duration}
                              </span>
                              {item.pdfUrl && (
                                <span className="inline-flex items-center gap-1 text-[#5A4BDA]">
                                  <FileText className="h-3 w-3" />
                                  PDF
                                </span>
                              )}
                            </div>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#0B0E14]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#23293A] bg-[#131722]">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <m.div whileTap={{ scale: 0.97 }}>
              <Link
                href={`/batch/${batch.slug}`}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#23293A] bg-[#0B0E14] px-3 py-1.5 text-xs font-medium text-[#F3F4F6] transition-colors duration-150 hover:border-[#5A4BDA]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Classroom</span>
              </Link>
            </m.div>

            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold text-[#F3F4F6]">
                {activeChapter ? `${activeChapter.code} · ` : ""}
                {video.title}
              </p>
              <p className="hidden truncate text-[11px] text-[#9CA3AF] sm:block">
                {batch.title}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            <DeveloperBadge />

            <m.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => setSidebarOpen((prev) => !prev)}
              className="hidden items-center gap-1.5 rounded-lg border border-[#23293A] bg-[#0B0E14] px-3 py-1.5 text-xs font-medium text-[#F3F4F6] transition-colors duration-150 hover:border-[#5A4BDA] lg:inline-flex"
            >
              {sidebarOpen ? (
                <>
                  <PanelRightClose className="h-4 w-4 text-[#9CA3AF]" />
                  <span>Hide Playlist</span>
                </>
              ) : (
                <>
                  <PanelRightOpen className="h-4 w-4 text-[#9CA3AF]" />
                  <span>Playlist</span>
                </>
              )}
            </m.button>

            <m.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => setMobileDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#5A4BDA] px-3 py-1.5 text-xs font-semibold text-[#F3F4F6] lg:hidden"
            >
              <ListVideo className="h-4 w-4" />
              <span>
                Playlist ({completedCount}/{allVideos.length})
              </span>
            </m.button>
          </div>
        </div>
      </header>

      {/* Main Stage + Right Sidebar */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col lg:flex-row">
        <main className="flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
          <m.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className={sidebarOpen ? "mx-auto max-w-4xl" : "mx-auto max-w-6xl"}
          >
            <LiteVideoPlayer
              video={video}
              lectureLabel={lectureLabel}
              isTheaterMode={!sidebarOpen}
              onToggleTheaterMode={() => setSidebarOpen((prev) => !prev)}
              onEnded={() => {
                if (!isCompleted(video.id)) {
                  toggleVideoComplete(video.id);
                }
              }}
            />

            {/* Action Bar */}
            <div className="mt-4 flex flex-col justify-between gap-4 rounded-xl border border-[#23293A] bg-[#131722] p-4 sm:flex-row sm:items-center sm:p-5">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs text-[#9CA3AF]">
                  <span className="rounded bg-[#0B0E14] px-2 py-0.5 font-semibold text-[#5A4BDA]">
                    {lectureLabel}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {video.duration}
                  </span>
                </div>
                <h1 className="mt-1.5 font-display text-lg font-bold tracking-tight text-[#F3F4F6] sm:text-xl">
                  {video.title}
                </h1>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                {prevVideo ? (
                  <m.div whileTap={{ scale: 0.97 }}>
                    <Link
                      href={`/batch/${batch.slug}/watch/${prevVideo.id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#23293A] bg-[#0B0E14] px-3 py-2 text-xs font-medium text-[#F3F4F6] transition-colors duration-150 hover:border-[#333B52]"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span>Previous</span>
                    </Link>
                  </m.div>
                ) : (
                  <span className="inline-flex cursor-not-allowed items-center gap-1 rounded-lg border border-[#23293A] bg-[#0B0E14]/50 px-3 py-2 text-xs font-medium text-[#4B5563]">
                    <ChevronLeft className="h-4 w-4" />
                    <span>Previous</span>
                  </span>
                )}

                {nextVideo ? (
                  <m.div whileTap={{ scale: 0.97 }}>
                    <Link
                      href={`/batch/${batch.slug}/watch/${nextVideo.id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#23293A] bg-[#0B0E14] px-3 py-2 text-xs font-medium text-[#F3F4F6] transition-colors duration-150 hover:border-[#333B52]"
                    >
                      <span>Next</span>
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </m.div>
                ) : (
                  <span className="inline-flex cursor-not-allowed items-center gap-1 rounded-lg border border-[#23293A] bg-[#0B0E14]/50 px-3 py-2 text-xs font-medium text-[#4B5563]">
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" />
                  </span>
                )}

                {video.pdfUrl ? (
                  <m.a
                    whileTap={{ scale: 0.97 }}
                    href={video.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={video.pdfTitle ?? "Open PDF Notes"}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#23293A] bg-[#0B0E14] px-3.5 py-2 text-xs font-semibold text-[#F3F4F6] transition-colors duration-150 hover:border-[#5A4BDA] hover:bg-[#5A4BDA]/15"
                  >
                    <FileText className="h-3.5 w-3.5 text-[#5A4BDA]" />
                    <span>PDF Notes</span>
                  </m.a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-lg border border-[#23293A] bg-[#0B0E14]/50 px-3.5 py-2 text-xs font-medium text-[#6B7280]"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>No PDF attached</span>
                  </button>
                )}

                <m.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => toggleVideoComplete(video.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors duration-150 ${
                    completed
                      ? "border border-[#10B981]/40 bg-[#10B981]/15 text-[#10B981]"
                      : "bg-[#5A4BDA] text-[#F3F4F6] hover:bg-[#4D3FC7]"
                  }`}
                >
                  {completed ? (
                    <m.span
                      key="checked"
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{
                        type: "spring",
                        stiffness: 480,
                        damping: 22,
                      }}
                      className="inline-flex"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                    </m.span>
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  <span>{completed ? "Completed" : "Mark Complete"}</span>
                </m.button>
              </div>
            </div>

            <p className="mt-3 text-center text-xs font-medium text-[#9CA3AF] sm:text-right">
              {siteConfig.brandName} • Developed by{" "}
              <span className="bg-gradient-to-r from-[#818CF8] to-[#A78BFA] bg-clip-text font-semibold text-transparent">
                Arpit
              </span>
            </p>
          </m.div>
        </main>

        {/* Desktop Right Sidebar */}
        {sidebarOpen && (
          <aside className="hidden w-[360px] shrink-0 border-l border-[#23293A] bg-[#131722] lg:block xl:w-[390px]">
            <div className="sticky top-14 h-[calc(100vh-3.5rem)]">
              {playlistContent}
            </div>
          </aside>
        )}
      </div>

      {/* Mobile Playlist Drawer (translateX only, zero width animation) */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <m.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setMobileDrawerOpen(false)}
              className="fixed inset-0 bg-black/70"
            />
            <m.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 420, damping: 36 }}
              className="fixed inset-y-0 right-0 flex w-full max-w-sm flex-col border-l border-[#23293A] bg-[#131722] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#23293A] px-5 py-3.5">
                <span className="font-display text-sm font-bold text-[#F3F4F6]">
                  {batch.title}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label="Close playlist drawer"
                  className="rounded-md p-1.5 text-[#9CA3AF] hover:bg-[#0B0E14] hover:text-[#F3F4F6]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-hidden">{playlistContent}</div>
            </m.div>
          </div>
        )}
      </AnimatePresence>

      <SiteFooter />
    </div>
  );
}
