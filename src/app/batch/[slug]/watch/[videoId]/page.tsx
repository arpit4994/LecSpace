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
    return { title: `Lecture Not Found · ${siteConfig.brandName}` };
  }

  return {
    title: `${video.title} · ${batch.title} · ${siteConfig.brandName}`,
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
        <div className="flex min-h-screen items-center justify-center bg-[#181922] text-xs text-zinc-400">
          Loading...
        </div>
      }
    >
      <BatchWatchClient batch={batch} video={video} />
    </Suspense>
  );
}
