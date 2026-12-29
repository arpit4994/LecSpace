import { Suspense } from "react";
import { notFound } from "next/navigation";
import {
  batches,
  getAllBatchVideos,
  getBatchBySlug,
} from "@/data/batches";
import { BatchWatchClient } from "@/components/BatchWatchClient";
import { siteConfig } from "@/config/site";
import type { Metadata } from "next";

interface WatchPageProps {
  params: Promise<{ slug: string; videoId: string }>;
}

export function generateStaticParams() {
  return batches.flatMap((batch) =>
    getAllBatchVideos(batch).map((video) => ({
      slug: batch.slug,
      videoId: video.id,
    }))
  );
}

export async function generateMetadata({
  params,
}: WatchPageProps): Promise<Metadata> {
  const { slug, videoId } = await params;
  const batch = getBatchBySlug(slug);
  const video = batch
    ? getAllBatchVideos(batch).find((v) => v.id === videoId)
    : undefined;

  if (!batch || !video) {
    return {
      title: `Lecture Not Found · ${siteConfig.brandName}`,
      description: "The requested lecture could not be found on LecSpace.",
    };
  }

  return {
    title: `${video.title} · ${batch.title} · ${siteConfig.brandName}`,
    description: `Watch ${video.title} (${video.duration}) from ${batch.title} on ${siteConfig.brandName}.`,
  };
}

export default async function WatchPage({ params }: WatchPageProps) {
  const { slug, videoId } = await params;
  const batch = getBatchBySlug(slug);

  if (!batch) {
    notFound();
  }

  const video = getAllBatchVideos(batch).find((v) => v.id === videoId);

  if (!video) {
    notFound();
  }

  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
          LOADING...
        </div>
      }
    >
      <BatchWatchClient batch={batch} video={video} />
    </Suspense>
  );
}
