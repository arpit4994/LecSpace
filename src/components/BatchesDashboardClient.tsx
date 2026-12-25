"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { m } from "framer-motion";
import { batches, getBatchVideoCount } from "@/data/batches";
import { useBatchProgress } from "@/hooks/useBatchProgress";
import { Navbar } from "./Navbar";
import { BatchArtworkTile } from "./BatchArtworkTile";
import { SiteFooter } from "./DeveloperCredit";

type BatchFilter = "All batches" | "My batches" | "Free";

const FILTERS: BatchFilter[] = ["All batches", "My batches", "Free"];

export function BatchesDashboardClient() {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<BatchFilter>("All batches");

  const featuredBatch = batches[0];
  const { completedIds, isHydrated } = useBatchProgress(featuredBatch.slug);

  const filteredBatches = useMemo(() => {
    const q = search.trim().toLowerCase();
    return batches.filter((batch) => {
      const matchesSearch = !q || batch.title.toLowerCase().includes(q);
      const matchesFilter =
        activeFilter === "All batches" ||
        activeFilter === "My batches" ||
        (activeFilter === "Free" && batch.badge === "FREE");
      return matchesSearch && matchesFilter;
    });
  }, [search, activeFilter]);

  return (
    <div className="flex min-h-screen flex-col text-[#F3F4F6]">
      <Navbar variant="search" searchValue={search} onSearchChange={setSearch} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Mobile Search */}
        <div className="mb-5 sm:hidden">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search batches..."
            aria-label="Search batches"
            className="neu-inset w-full rounded-full px-5 py-2.5 text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#7868f5]/60"
          />
        </div>

        {/* Explore Batches Heading */}
        <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Explore batches
        </h1>

        {/* Filter Pills */}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {FILTERS.map((filter) => {
            const isActive = activeFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={`rounded-full px-5 py-2 text-xs font-semibold ${
                  isActive
                    ? "neu-pill-active text-white"
                    : "neu-pill-muted text-zinc-300 hover:text-white"
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>

        {/* Real Batches Grid */}
        {filteredBatches.length === 0 ? (
          <div className="neu-raised mt-7 rounded-2xl p-10 text-center">
            <p className="text-sm font-medium text-zinc-400">
              No batches match your search.
            </p>
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredBatches.map((batch) => {
              const totalVideos = getBatchVideoCount(batch);
              const completedCount = isHydrated ? completedIds.length : 0;
              const percent =
                totalVideos > 0
                  ? Math.round((completedCount / totalVideos) * 100)
                  : 0;
              const chapterCount = batch.chapters.length;

              return (
                <m.article
                  key={batch.slug}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  className="neu-raised neu-raised-hover flex flex-col justify-between rounded-2xl p-5"
                >
                  <div>
                    <BatchArtworkTile
                      badge={batch.badge}
                      thumbnail={batch.thumbnail}
                      title={batch.title}
                      size="card"
                    />

                    {/* Batch Title & Meta */}
                    <h2 className="mt-4 font-display text-base font-bold text-white sm:text-lg">
                      {batch.title}
                    </h2>

                    <p className="mt-1 text-xs text-zinc-400">
                      {totalVideos} {totalVideos === 1 ? "video" : "videos"},{" "}
                      {chapterCount}{" "}
                      {chapterCount === 1 ? "chapter" : "chapters"}
                    </p>

                    {/* Progress Bar */}
                    <div className="mt-4">
                      <div className="neu-inset h-2 w-full overflow-hidden rounded-full">
                        <div
                          className="h-full origin-left rounded-full bg-gradient-to-r from-[#7868f5] to-[#5b4be0] shadow-[0_0_12px_rgba(120,104,245,0.55)] transition-transform duration-200 ease-out"
                          style={{ transform: `scaleX(${percent / 100})` }}
                        />
                      </div>
                      <p className="mt-2 text-xs text-zinc-400">
                        {completedCount} of {totalVideos} done ({percent}%)
                      </p>
                    </div>
                  </div>

                  {/* Study CTA */}
                  <Link
                    href={`/batch/${batch.slug}`}
                    className="neu-pill-active mt-5 flex w-full items-center justify-center rounded-full py-3 text-sm font-semibold text-white"
                  >
                    Study
                  </Link>
                </m.article>
              );
            })}
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
