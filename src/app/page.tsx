import { Suspense } from "react";
import type { Metadata } from "next";
import { BatchesDashboardClient } from "@/components/BatchesDashboardClient";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `Explore Batches · ${siteConfig.brandName}`,
  description:
    "Browse live batches, track lecture progress, and access class notes PDFs on LecSpace.",
};

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
          LOADING...
        </div>
      }
    >
      <BatchesDashboardClient />
    </Suspense>
  );
}
