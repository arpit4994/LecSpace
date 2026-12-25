"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { m } from "framer-motion";
import { getAllBatchVideos, type Batch, type Video } from "@/data/batches";
import { useBatchProgress } from "@/hooks/useBatchProgress";
import { Navbar } from "./Navbar";
import { LiteVideoPlayer } from "./course/LiteVideoPlayer";
import { SiteFooter } from "./DeveloperCredit";

interface BatchWatchClientProps {
  batch: Batch;
  video: Video;
}

export function BatchWatchClient({ batch, video }: BatchWatchClientProps) {
  const allVideos = useMemo(() => getAllBatchVideos(batch), [batch]);
  const { isHydrated, toggleVideoComplete, setLastWatched, isCompleted } =
    useBatchProgress(batch.slug);

  useEffect(() => {
    if (isHydrated) {
      setLastWatched(video.id);
    }
  }, [isHydrated, video.id, setLastWatched]);

  const currentIndex = useMemo(
    () => allVideos.findIndex((v) => v.id === video.id),
    [allVideos, video.id]
  );

  const lectureNum =
    currentIndex >= 0 ? String(currentIndex + 1).padStart(2, "0") : "01";
  const completed = isHydrated && isCompleted(video.id);

  return (
    <div className="flex min-h-screen flex-col text-[#F3F4F6]">
      <Navbar variant="nav" />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:items-start lg:px-8 lg:py-8">
        {/* Left Main Stage */}
        <m.div
          key={video.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="min-w-0 flex-1"
        >
          <LiteVideoPlayer
            video={video}
            lectureLabel={lectureNum}
            onEnded={() => {
              if (!isCompleted(video.id)) {
                toggleVideoComplete(video.id);
              }
            }}
          />

          <h1 className="mt-5 font-display text-xl font-bold text-white sm:text-2xl">
            {video.title}
          </h1>

          {/* Pill Action Buttons */}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => toggleVideoComplete(video.id)}
              className={`rounded-full px-6 py-2.5 text-xs font-semibold ${
                completed
                  ? "bg-emerald-500 text-[#0b1f17] shadow-[0_6px_18px_rgba(16,185,129,0.35),inset_0_1px_0_rgba(255,255,255,0.25)]"
                  : "neu-pill-active text-white"
              }`}
            >
              {completed ? "Completed" : "Mark as complete"}
            </button>

            {video.pdfUrl ? (
              <a
                href={video.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="neu-pill-muted rounded-full px-6 py-2.5 text-xs font-semibold text-zinc-200 hover:text-white"
              >
                Class notes
              </a>
            ) : (
              <span className="cursor-not-allowed rounded-full border border-white/[0.03] bg-[#12141c] px-6 py-2.5 text-xs font-medium text-zinc-500 shadow-[inset_2px_2px_5px_rgba(0,0,0,0.55)]">
                No class notes
              </span>
            )}
          </div>
        </m.div>

        {/* Right "Up next" Queue */}
        <aside className="neu-raised w-full shrink-0 rounded-2xl p-5 lg:w-[320px] xl:w-[340px]">
          <h2 className="font-display text-base font-bold text-white">
            Up next
          </h2>

          <ul className="mt-4 space-y-3">
            {allVideos.map((item) => {
              const isActive = item.id === video.id;
              return (
                <li key={item.id}>
                  <Link
                    href={`/batch/${batch.slug}/watch/${item.id}`}
                    className={`block rounded-xl px-4 py-3.5 text-xs font-semibold leading-snug transition-all sm:text-sm ${
                      isActive
                        ? "neu-inset text-[#8b7cf6]"
                        : "neu-pill-muted text-zinc-200 hover:text-white"
                    }`}
                  >
                    {item.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </aside>
      </main>

      <SiteFooter />
    </div>
  );
}
