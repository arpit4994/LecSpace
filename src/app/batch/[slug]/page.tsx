import { Suspense } from "react";
import { notFound } from "next/navigation";
import { batches, getBatchBySlug } from "@/data/batches";
import { BatchClassroomClient } from "@/components/BatchClassroomClient";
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
    return { title: `Batch Not Found · ${siteConfig.brandName}` };
  }
  return {
    title: `${batch.title} · ${siteConfig.brandName}`,
  };
}

export default async function BatchPage({ params }: BatchPageProps) {
  const { slug } = await params;
  const batch = getBatchBySlug(slug);

  if (!batch) {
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
      <BatchClassroomClient batch={batch} />
    </Suspense>
  );
}
