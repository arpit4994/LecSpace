"use client";

import Link from "next/link";
import { m } from "framer-motion";
import { PlayCircle, ArrowRight, Layers } from "lucide-react";
import { getBatchVideoCount, type Batch } from "@/data/batches";
import { useBatchProgress } from "@/hooks/useBatchProgress";
import { VideoThumbnail } from "./VideoThumbnail";

interface BatchCardProps {
  batch: Batch;
}

const cardVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export function BatchCard({ batch }: BatchCardProps) {
  const isLive = batch.status === "live";
  const totalVideos = getBatchVideoCount(batch);
  const { completedIds, isHydrated } = useBatchProgress(batch.slug);
  const completedCount = isHydrated ? completedIds.length : 0;
  const percent =
    totalVideos > 0 ? Math.round((completedCount / totalVideos) * 100) : 0;

  return (
    <m.article
      variants={cardVariants}
      whileHover={{ y: -4, scale: 1.015 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      className="group flex flex-col overflow-hidden rounded-xl border border-[#23293A] bg-[#131722] transition-colors duration-150 hover:border-[#333B52]"
    >
      {/* 16:9 Thumbnail */}
      <div className="p-3 pb-0">
        <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-[#0B0E14]">
          {batch.thumbnail ? (
            <VideoThumbnail
              src={batch.thumbnail}
              alt={batch.title}
              width={640}
              height={360}
              priority
              className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm font-medium text-[#9CA3AF]">
              {batch.title}
            </div>
          )}

          {/* Badge */}
          <div className="absolute top-2.5 left-2.5">
            <span
              className={`inline-flex items-center rounded-md px-2.5 py-1 text-[11px] font-semibold tracking-wide ${
                batch.badge === "FREE"
                  ? "bg-[#10B981] text-[#0B0E14]"
                  : batch.badge === "NEW"
                  ? "bg-[#5A4BDA] text-[#F3F4F6]"
                  : "border border-[#23293A] bg-[#0B0E14] text-[#9CA3AF]"
              }`}
            >
              {batch.badge}
            </span>
          </div>
        </div>
      </div>

      {/* Card Content */}
      <div className="flex flex-1 flex-col justify-between p-4 pt-3.5">
        <div>
          <h2 className="font-display text-lg font-bold tracking-tight text-[#F3F4F6]">
            {batch.title}
          </h2>

          <div className="mt-2 flex items-center gap-4 text-xs text-[#9CA3AF]">
            <span className="flex items-center gap-1.5">
              <PlayCircle className="h-3.5 w-3.5 text-[#5A4BDA]" />
              {totalVideos} {totalVideos === 1 ? "Video" : "Videos"}
            </span>
            <span className="flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5 text-[#9CA3AF]" />
              {batch.chapters.length}{" "}
              {batch.chapters.length === 1 ? "Chapter" : "Chapters"}
            </span>
          </div>
        </div>

        <div className="mt-5">
          {isLive && (
            <div className="mb-4">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="text-[#9CA3AF]">Progress</span>
                <span className="font-semibold text-[#F3F4F6]">
                  {completedCount}/{totalVideos} ({percent}%)
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#0B0E14]">
                <div
                  className="h-full origin-left rounded-full bg-[#5A4BDA] transition-transform duration-200 ease-out"
                  style={{ transform: `scaleX(${percent / 100})` }}
                />
              </div>
            </div>
          )}

          {isLive ? (
            <Link
              href={`/batch/${batch.slug}`}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#5A4BDA] px-4 py-2.5 text-sm font-semibold text-[#F3F4F6] transition-colors duration-150 hover:bg-[#4D3FC7]"
            >
              <span>Study</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="flex w-full cursor-not-allowed items-center justify-center rounded-lg border border-[#23293A] bg-[#0B0E14] px-4 py-2.5 text-sm font-medium text-[#9CA3AF]"
            >
              Coming Soon
            </button>
          )}
        </div>
      </div>
    </m.article>
  );
}
