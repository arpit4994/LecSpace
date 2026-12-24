"use client";

import { useState, useMemo } from "react";
import { m } from "framer-motion";
import { Search } from "lucide-react";
import { batches } from "@/data/batches";
import { Navbar } from "./Navbar";
import { BatchCard } from "./BatchCard";
import { SiteFooter } from "./DeveloperCredit";

const gridVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.05,
    },
  },
};

export function BatchesDashboardClient() {
  const [search, setSearch] = useState("");

  const filteredBatches = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return batches;
    return batches.filter((batch) =>
      batch.title.toLowerCase().includes(query)
    );
  }, [search]);

  return (
    <div className="flex min-h-screen flex-col bg-[#0B0E14]">
      <Navbar searchValue={search} onSearchChange={setSearch} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {/* Mobile search bar */}
        <div className="relative mb-6 sm:hidden">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search batches..."
            aria-label="Search batches"
            className="w-full rounded-lg border border-[#23293A] bg-[#131722] py-2.5 pr-3.5 pl-10 text-sm text-[#F3F4F6] placeholder:text-[#9CA3AF] focus:border-[#5A4BDA] focus:outline-none"
          />
        </div>

        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#23293A] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#5A4BDA]">
              My Batches
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#F3F4F6] sm:text-3xl">
              Explore Batches
            </h1>
            <p className="mt-2.5 inline-flex items-center gap-2 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-[#F3F4F6]">
              <span>Built &amp; Maintained by</span>
              <span className="bg-gradient-to-r from-[#818CF8] to-[#A78BFA] bg-clip-text font-bold text-transparent">
                Arpit
              </span>
            </p>
          </div>
          <p className="text-sm text-[#9CA3AF]">
            {filteredBatches.length}{" "}
            {filteredBatches.length === 1 ? "batch" : "batches"} available
          </p>
        </div>

        {filteredBatches.length === 0 ? (
          <div className="rounded-xl border border-[#23293A] bg-[#131722] p-12 text-center">
            <p className="font-display text-lg font-semibold text-[#F3F4F6]">
              No batches found
            </p>
            <p className="mt-1 text-sm text-[#9CA3AF]">
              Try searching with a different keyword.
            </p>
          </div>
        ) : (
          <m.div
            variants={gridVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filteredBatches.map((batch) => (
              <BatchCard key={batch.slug} batch={batch} />
            ))}
          </m.div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
