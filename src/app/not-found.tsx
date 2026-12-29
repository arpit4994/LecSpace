import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { siteConfig } from "@/config/site";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="border-b border-[var(--grid-line)] bg-[var(--bg-canvas)]">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between border-x border-[var(--grid-line)] px-4 sm:px-5">
          <Link
            href="/"
            className="group flex items-center gap-2.5 focus:outline-none"
          >
            <span
              aria-hidden="true"
              className="h-4 w-4 shrink-0 bg-[var(--accent)] transition-colors group-hover:bg-[var(--accent-hover)]"
            />
            <span className="font-display text-base font-bold uppercase tracking-tight text-[var(--text-primary)] sm:text-lg">
              {siteConfig.brandName}
            </span>
          </Link>
          <span className="border border-[var(--grid-line)] bg-[var(--bg-badge)] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            BY ARPIT
          </span>
        </div>
      </header>

      <main className="blueprint-grid-bg mx-auto flex w-full max-w-5xl flex-1 items-center justify-center border-x border-[var(--grid-line)] px-6 py-12">
        <section className="relative w-full max-w-lg border border-[var(--grid-line-strong)] bg-[var(--bg-surface-hover)] p-8">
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

          <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
            ERROR // 404
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold uppercase tracking-tight text-[var(--text-primary)]">
            PAGE NOT FOUND
          </h1>
          <p className="mt-2 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
            THE REQUESTED BATCH OR LECTURE ROUTE DOES NOT EXIST.
          </p>

          <div className="mt-6">
            <Link
              href="/"
              className="brutal-btn-primary inline-flex items-center gap-2 px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>BACK TO EXPLORE BATCHES</span>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
