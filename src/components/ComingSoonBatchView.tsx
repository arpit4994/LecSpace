"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Clock } from "lucide-react";
import type { Batch } from "@/data/batches";
import { Navbar } from "./Navbar";
import { BatchArtworkTile } from "./BatchArtworkTile";
import { SiteFooter } from "./DeveloperCredit";
import {
  AnnouncementsButton,
  BatchAnnouncementsModal,
} from "./BatchAnnouncementsModal";

interface ComingSoonBatchViewProps {
  batch: Batch;
}

export function ComingSoonBatchView({ batch }: ComingSoonBatchViewProps) {
  const [announcementsOpen, setAnnouncementsOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Navbar variant="nav" />

      <main className="blueprint-grid-bg mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center border-x border-[var(--grid-line)] px-6 py-10">
        <div className="mb-6">
          <Link
            href="/"
            className="brutal-btn-secondary inline-flex items-center gap-2 px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>ALL BATCHES</span>
          </Link>
        </div>

        <section className="relative border border-[var(--grid-line-strong)] bg-[var(--bg-surface-hover)] p-6 sm:p-8">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 h-1.5 w-1.5 bg-[var(--accent)]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0 h-1.5 w-1.5 bg-[var(--accent)]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-1.5 w-1.5 bg-[var(--accent)]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 right-0 h-1.5 w-1.5 bg-[var(--accent)]"
          />

          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <BatchArtworkTile
              badge={batch.badge}
              status={batch.status}
              thumbnail={batch.thumbnail}
              title={batch.title}
              size="banner"
            />

            <div className="min-w-0 flex-1">
              <div className="inline-flex items-center gap-1.5 border border-[var(--grid-line)] bg-[var(--track-bg)] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                <Clock className="h-3 w-3 text-[var(--accent)]" />
                <span>COMING SOON</span>
              </div>

              <h1 className="mt-3 font-display text-2xl font-bold uppercase tracking-tight text-[var(--text-primary)] sm:text-3xl">
                {batch.title}
              </h1>

              <p className="mt-2 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                THIS BATCH IS LAUNCHING SOON. LECTURES AND PDF NOTES WILL APPEAR
                HERE ONCE CLASSES BEGIN.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/"
                  className="brutal-btn-primary inline-flex items-center gap-2 px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider"
                >
                  BACK TO EXPLORE BATCHES
                </Link>
                <AnnouncementsButton
                  hasAnnouncements={(batch.announcements?.length ?? 0) > 0}
                  onClick={() => setAnnouncementsOpen(true)}
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <BatchAnnouncementsModal
        batch={announcementsOpen ? batch : null}
        onClose={() => setAnnouncementsOpen(false)}
      />

      <SiteFooter />
    </div>
  );
}
