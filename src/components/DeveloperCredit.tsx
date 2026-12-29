"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { siteConfig } from "@/config/site";

export function DeveloperBadge() {
  return (
    <span className="inline-flex items-center gap-2 border border-[var(--grid-line-strong)] bg-[var(--bg-surface-hover)] px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-primary)]">
      <span className="h-1.5 w-1.5 bg-[var(--accent)]" aria-hidden="true" />
      <span>DEVELOPED BY ARPIT</span>
    </span>
  );
}

export function SiteFooter() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", handleKey);
    window.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  return (
    <footer className="mt-12 border-t border-[var(--grid-line)] bg-[var(--bg-canvas)]">
      <div className="mx-auto grid max-w-5xl grid-cols-1 border-x border-[var(--grid-line)] md:grid-cols-3">
        {/* Left Cell: Brand Lockup & One-liner */}
        <div className="flex flex-col justify-center gap-1.5 border-b border-[var(--grid-line)] px-5 py-6 md:border-r md:border-b-0">
          <Link
            href="/"
            className="inline-flex w-fit items-center gap-2 focus:outline-none"
          >
            <span className="h-3.5 w-3.5 bg-[var(--accent)]" aria-hidden="true" />
            <span className="font-display text-sm font-bold uppercase tracking-tight text-[var(--text-primary)]">
              {siteConfig.brandName}
            </span>
          </Link>
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            FOCUSED VIDEO LECTURES // NOTES // PROGRESS
          </p>
        </div>

        {/* Center Cell: Quick Minimal Links */}
        <nav
          aria-label="Footer"
          className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-[var(--grid-line)] px-5 py-6 font-mono text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] md:justify-center md:border-r md:border-b-0"
        >
          <Link
            href="/"
            className="transition-colors hover:text-[var(--text-primary)]"
          >
            EXPLORE BATCHES
          </Link>
          <Link
            href="/batch/spoken-english"
            className="transition-colors hover:text-[var(--text-primary)]"
          >
            SPOKEN ENGLISH
          </Link>
          <Link
            href="/batch/spoken-english?tab=Notes"
            className="transition-colors hover:text-[var(--text-primary)]"
          >
            CLASS NOTES
          </Link>
        </nav>

        {/* Right Cell: Developer Signature + Popover */}
        <div
          ref={containerRef}
          className="relative flex items-center px-5 py-6 md:justify-end"
        >
          {open && (
            <div
              role="dialog"
              aria-label="About the Developer"
              className="absolute right-4 bottom-full z-40 mb-2 w-64 border border-[var(--grid-line-strong)] bg-[var(--bg-surface-hover)] p-4 text-left"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--accent)]">
                    ABOUT THE DEVELOPER
                  </p>
                  <p className="mt-1 font-display text-sm font-bold text-[var(--text-primary)]">
                    Arpit Agarwal
                  </p>
                  <p className="font-mono text-[11px] text-[var(--text-muted)]">
                    Creator of {siteConfig.brandName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close developer info"
                  className="border border-[var(--grid-line)] p-1 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-canvas)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="brutal-btn-secondary inline-flex items-center gap-2 px-3.5 py-2 font-mono text-xs font-bold uppercase tracking-wider"
          >
            <span className="h-2 w-2 bg-[var(--accent)]" aria-hidden="true" />
            <span>DEVELOPED BY ARPIT</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
