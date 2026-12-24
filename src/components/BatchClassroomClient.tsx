"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { AnimatePresence, m } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Download,
  Eye,
  FileText,
  Play,
} from "lucide-react";
import { getBatchVideoCount, type Batch } from "@/data/batches";
import { useBatchProgress } from "@/hooks/useBatchProgress";
import { VideoThumbnail } from "./VideoThumbnail";
import { DeveloperBadge, SiteFooter } from "./DeveloperCredit";

type ClassroomTab =
  | "All"
  | "Lectures"
  | "DPPs"
  | "Notes"
  | "DPP PDFs"
  | "DPP Videos";

const TABS: ClassroomTab[] = [
  "All",
  "Lectures",
  "DPPs",
  "Notes",
  "DPP PDFs",
  "DPP Videos",
];

const listContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.04,
    },
  },
};

const listItemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] as const },
  },
};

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
  const [activeChapterId, setActiveChapterId] = useState<string>(
    batch.chapters[0]?.id ?? ""
  );
  const [activeTab, setActiveTab] = useState<ClassroomTab>("All");

  const { completedIds, isHydrated, toggleVideoComplete, isCompleted } =
    useBatchProgress(batch.slug);

  const totalCount = useMemo(() => getBatchVideoCount(batch), [batch]);
  const completedCount = isHydrated ? completedIds.length : 0;

  const activeChapter = useMemo(
    () =>
      batch.chapters.find((ch) => ch.id === activeChapterId) ??
      batch.chapters[0],
    [batch.chapters, activeChapterId]
  );

  const filteredVideos = useMemo(() => {
    const videos = activeChapter?.videos ?? [];
    switch (activeTab) {
      case "All":
      case "Lectures":
        return videos;
      case "Notes":
        return videos.filter((v) => Boolean(v.pdfUrl));
      case "DPPs":
      case "DPP PDFs":
      case "DPP Videos":
        return [];
      default:
        return videos;
    }
  }, [activeChapter, activeTab]);

  return (
    <div className="flex min-h-screen flex-col bg-[#0B0E14]">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#23293A] bg-[#131722]">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#F3F4F6] transition-colors duration-150 hover:text-[#5A4BDA]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>All Classes</span>
          </Link>

          <div className="flex items-center gap-3">
            <DeveloperBadge />

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#23293A] bg-[#0B0E14] px-3 py-1 text-xs font-semibold text-[#F3F4F6]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" />
              <span>
                {completedCount} / {totalCount} Done
              </span>
            </span>
          </div>
        </div>
      </header>

      {/* Main Split View Container */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col overflow-hidden rounded-xl border border-[#23293A] bg-[#131722] lg:min-h-[calc(100vh-7.5rem)] lg:flex-row">
          {/* Left Sidebar: ALL CHAPTERS with sliding layoutId highlight */}
          <aside className="w-full shrink-0 border-b border-[#23293A] bg-[#131722] lg:w-[300px] lg:border-r lg:border-b-0 xl:w-[320px]">
            <div className="border-b border-[#23293A] px-5 py-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#F3F4F6]">
                ALL CHAPTERS
              </p>
              <p className="mt-0.5 text-xs text-[#9CA3AF]">{batch.title}</p>
            </div>

            <nav
              aria-label="Chapters"
              className="dark-scroll max-h-64 overflow-y-auto p-2.5 lg:max-h-[calc(100vh-13rem)]"
            >
              <ul className="space-y-1.5">
                {batch.chapters.map((chapter) => {
                  const isActive = chapter.id === activeChapter?.id;
                  return (
                    <li key={chapter.id}>
                      <button
                        type="button"
                        onClick={() => setActiveChapterId(chapter.id)}
                        className={`relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors duration-150 ${
                          isActive
                            ? "text-[#F3F4F6]"
                            : "text-[#9CA3AF] hover:bg-[#0B0E14]/50 hover:text-[#F3F4F6]"
                        }`}
                      >
                        {isActive && (
                          <m.span
                            layoutId="classroomChapterHighlight"
                            transition={{
                              type: "spring",
                              stiffness: 420,
                              damping: 32,
                            }}
                            className="absolute inset-0 rounded-lg border-l-2 border-l-[#5A4BDA] bg-[#5A4BDA]/15"
                          />
                        )}
                        <span
                          className={`relative z-10 shrink-0 rounded px-2 py-0.5 text-[11px] font-bold ${
                            isActive
                              ? "bg-[#5A4BDA] text-[#F3F4F6]"
                              : "border border-[#23293A] bg-[#0B0E14] text-[#9CA3AF]"
                          }`}
                        >
                          {chapter.code}
                        </span>
                        <span className="relative z-10 line-clamp-1 text-sm font-medium">
                          {chapter.title}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </aside>

          {/* Right Content Panel */}
          <section className="flex min-w-0 flex-1 flex-col bg-[#131722] p-4 sm:p-6">
            {/* Underlined Tabs with sliding layoutId */}
            <div
              role="tablist"
              aria-label="Classroom content"
              className="dark-scroll flex items-center gap-6 overflow-x-auto border-b border-[#23293A]"
            >
              {TABS.map((tab) => {
                const isActive = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab)}
                    className={`relative shrink-0 pb-3 text-sm font-medium transition-colors duration-150 ${
                      isActive
                        ? "text-[#F3F4F6]"
                        : "text-[#9CA3AF] hover:text-[#F3F4F6]"
                    }`}
                  >
                    {tab}
                    {isActive && (
                      <m.span
                        layoutId="classroomTabUnderline"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#5A4BDA]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Tab Content with AnimatePresence cross-fade */}
            <div className="dark-scroll mt-5 flex-1 overflow-y-auto pr-1">
              <AnimatePresence mode="wait">
                <m.div
                  key={`${activeChapter?.id ?? "none"}-${activeTab}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                >
                  {filteredVideos.length === 0 ? (
                    <div className="rounded-xl border border-[#23293A] bg-[#0B0E14]/50 p-10 text-center">
                      <p className="font-display text-base font-semibold text-[#F3F4F6]">
                        No {activeTab} in this chapter yet
                      </p>
                      <p className="mt-1 text-xs text-[#9CA3AF]">
                        Switch back to All or Lectures to view available videos.
                      </p>
                    </div>
                  ) : activeTab === "Notes" ? (
                    <m.div
                      variants={listContainerVariants}
                      initial="hidden"
                      animate="visible"
                      className="space-y-4"
                    >
                      {filteredVideos.map((video) => {
                        const pdfUrl = video.pdfUrl!;
                        const downloadHref = getDownloadUrl(pdfUrl);

                        return (
                          <m.article
                            key={video.id}
                            variants={listItemVariants}
                            whileHover={{ y: -2 }}
                            transition={{
                              type: "spring",
                              stiffness: 420,
                              damping: 32,
                            }}
                            className="flex items-start gap-4 rounded-xl border border-[#23293A] bg-[#0B0E14]/70 p-4 transition-colors duration-150 hover:border-[#5A4BDA]/50"
                          >
                            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#5A4BDA]/25 bg-[#5A4BDA]/12 text-[#5A4BDA]">
                              <FileText className="h-7 w-7" aria-hidden="true" />
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-medium uppercase tracking-wide text-[#9CA3AF]">
                                NOTES • {video.date}
                              </p>

                              <h2 className="mt-1 font-display text-sm font-bold text-[#F3F4F6] sm:text-base">
                                {video.title} : Class Notes
                              </h2>

                              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                                <m.a
                                  whileTap={{ scale: 0.97 }}
                                  href={pdfUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-2 rounded-lg border border-[#23293A] bg-[#131722] px-4 py-2 text-xs font-semibold text-[#F3F4F6] transition-colors duration-150 hover:border-[#5A4BDA] hover:bg-[#5A4BDA]/15"
                                >
                                  <Eye className="h-3.5 w-3.5 text-[#5A4BDA]" />
                                  <span>View Note</span>
                                </m.a>

                                <m.a
                                  whileTap={{ scale: 0.97 }}
                                  href={downloadHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  download={video.pdfTitle ?? true}
                                  aria-label={`Download ${video.title} Class Notes`}
                                  title="Download PDF"
                                  className="inline-flex items-center justify-center rounded-lg border border-[#23293A] bg-[#131722] p-2 text-[#9CA3AF] transition-colors duration-150 hover:border-[#5A4BDA] hover:bg-[#5A4BDA]/15 hover:text-[#F3F4F6]"
                                >
                                  <Download className="h-4 w-4" />
                                </m.a>
                              </div>
                            </div>
                          </m.article>
                        );
                      })}
                    </m.div>
                  ) : (
                    <m.div
                      variants={listContainerVariants}
                      initial="hidden"
                      animate="visible"
                      className="space-y-4"
                    >
                      {filteredVideos.map((video) => {
                        const completed = isHydrated && isCompleted(video.id);

                        return (
                          <m.article
                            key={video.id}
                            variants={listItemVariants}
                            whileHover={{ y: -2 }}
                            transition={{
                              type: "spring",
                              stiffness: 420,
                              damping: 32,
                            }}
                            className="overflow-hidden rounded-xl border border-[#23293A] bg-[#0B0E14]/70 transition-colors duration-150 hover:border-[#5A4BDA]/50"
                          >
                            <div
                              className={`h-1 w-full transition-colors duration-150 ${
                                completed ? "bg-[#10B981]" : "bg-[#5A4BDA]/70"
                              }`}
                            />

                            <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start">
                              <Link
                                href={`/batch/${batch.slug}/watch/${video.id}`}
                                className="relative shrink-0 overflow-hidden rounded-lg bg-[#131722] sm:w-36"
                              >
                                <VideoThumbnail
                                  youtubeId={
                                    video.videoProvider === "youtube"
                                      ? video.videoId
                                      : undefined
                                  }
                                  src={batch.thumbnail}
                                  alt={video.title}
                                  width={160}
                                  height={90}
                                  loading="lazy"
                                  className="aspect-video w-full object-cover sm:w-36"
                                />
                                <span className="absolute right-2 bottom-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#5A4BDA] text-[#F3F4F6] shadow">
                                  <Play className="ml-0.5 h-3 w-3 fill-current" />
                                </span>
                              </Link>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <p className="text-xs font-medium text-[#9CA3AF]">
                                    Lecture • {video.date}
                                  </p>

                                  <m.button
                                    type="button"
                                    whileTap={{ scale: 0.88 }}
                                    onClick={() => toggleVideoComplete(video.id)}
                                    aria-label={
                                      completed
                                        ? `Mark ${video.title} as unwatched`
                                        : `Mark ${video.title} as watched`
                                    }
                                    className="rounded-full p-0.5"
                                  >
                                    {completed ? (
                                      <m.span
                                        key="done"
                                        initial={{ scale: 0.6, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        transition={{
                                          type: "spring",
                                          stiffness: 480,
                                          damping: 22,
                                        }}
                                        className="block"
                                      >
                                        <CheckCircle2 className="h-5 w-5 text-[#10B981]" />
                                      </m.span>
                                    ) : (
                                      <Circle className="h-5 w-5 text-[#4B5563] hover:text-[#9CA3AF]" />
                                    )}
                                  </m.button>
                                </div>

                                <h2 className="mt-1 font-display text-sm font-bold text-[#F3F4F6] sm:text-base">
                                  {video.title}
                                </h2>

                                <p className="mt-1 text-xs text-[#9CA3AF]">
                                  {video.duration}
                                </p>

                                <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                                  <m.div whileTap={{ scale: 0.97 }}>
                                    <Link
                                      href={`/batch/${batch.slug}/watch/${video.id}`}
                                      className="inline-flex items-center gap-2 rounded-lg border border-[#23293A] bg-[#131722] px-4 py-2 text-xs font-semibold text-[#F3F4F6] transition-colors duration-150 hover:border-[#5A4BDA] hover:bg-[#5A4BDA]/15"
                                    >
                                      <Play className="h-3.5 w-3.5 fill-current" />
                                      <span>
                                        {completed ? "Watch Again" : "Watch"}
                                      </span>
                                    </Link>
                                  </m.div>

                                  {video.pdfUrl && (
                                    <m.a
                                      whileTap={{ scale: 0.97 }}
                                      href={video.pdfUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      title={video.pdfTitle ?? "Open Lecture PDF"}
                                      className="inline-flex items-center gap-2 rounded-lg border border-[#23293A] bg-[#131722] px-4 py-2 text-xs font-semibold text-[#F3F4F6] transition-colors duration-150 hover:border-[#5A4BDA] hover:bg-[#5A4BDA]/15"
                                    >
                                      <FileText className="h-3.5 w-3.5 text-[#5A4BDA]" />
                                      <span>Notes &amp; more</span>
                                    </m.a>
                                  )}
                                </div>
                              </div>
                            </div>
                          </m.article>
                        );
                      })}
                    </m.div>
                  )}
                </m.div>
              </AnimatePresence>
            </div>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
