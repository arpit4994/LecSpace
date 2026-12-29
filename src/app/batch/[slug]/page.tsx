import { Suspense } from "react";
import { notFound } from "next/navigation";
import { batches, getBatchBySlug, getBatchVideoCount } from "@/data/batches";
import { BatchClassroomClient } from "@/components/BatchClassroomClient";
import { ComingSoonBatchView } from "@/components/ComingSoonBatchView";
import { siteConfig } from "@/config/site";
import type { Metadata } from "next";

interface BatchPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return batches.map((batch) => ({ slug: batch.slug }));
}

export async function generateMetadata({
  params,
}: BatchPageProps): Promise<Metadata> {
  const { slug } = await params;
  const batch = getBatchBySlug(slug);
  if (!batch) {
    return {
      title: `Batch Not Found · ${siteConfig.brandName}`,
      description: "The requested batch could not be found on LecSpace.",
    };
  }
  const videoCount = getBatchVideoCount(batch);
  return {
    title: `${batch.title} · ${siteConfig.brandName}`,
    description: `${batch.title} — ${videoCount} video lectures, chapters, and class notes on ${siteConfig.brandName}.`,
  };
}

export default async function BatchPage({ params }: BatchPageProps) {
  const { slug } = await params;
  const batch = getBatchBySlug(slug);

  if (!batch) {
    notFound();
  }

  if (batch.status === "coming-soon" || batch.chapters.length === 0) {
    return (
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
            LOADING...
          </div>
        }
      >
        <ComingSoonBatchView batch={batch} />
      </Suspense>
    );
  }

  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
          LOADING...
        </div>
      }
    >
      <BatchClassroomClient batch={batch} />
    </Suspense>
  );
}
