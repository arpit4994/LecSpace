"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { siteConfig } from "@/config/site";

export function DeveloperBadge() {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#12141c] px-3.5 py-1.5 text-xs font-medium text-zinc-300 shadow-[inset_2px_2px_5px_rgba(0,0,0,0.6),inset_-1px_-1px_3px_rgba(255,255,255,0.04)]">
      <span
        className="h-2 w-2 rounded-full bg-[#7868f5] shadow-[0_0_8px_#7868f5]"
        aria-hidden="true"
      />
      <span>Crafted &amp; Developed by Arpit</span>
    </span>
  );
}

export function FloatingDeveloperPill() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-2">
      {open && (
        <div
          role="dialog"
          aria-label="About the Developer"
          className="neu-raised w-64 rounded-2xl p-4 text-left backdrop-blur-md"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8b7cf6]">
                About the Developer
              </p>
              <p className="mt-1 font-display text-sm font-bold text-white">
                Arpit Agarwal
              </p>
              <p className="text-xs text-zinc-400">
                Creator of {siteConfig.brandName}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close developer info"
              className="rounded-full p-1 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="neu-pill-muted inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium text-zinc-200 backdrop-blur-md hover:text-white"
      >
        <span className="relative flex h-2 w-2" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#7868f5] opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-[#7868f5]" />
        </span>
        <span>Developed by Arpit</span>
      </button>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-white/[0.05] bg-[#101118]/90 py-5">
      <div className="mx-auto flex max-w-6xl items-center justify-center px-4 text-xs text-zinc-400 sm:px-6 lg:px-8">
        <p className="font-medium text-zinc-300">
          {siteConfig.brandName} &bull; Designed &amp; Developed by{" "}
          <span className="font-semibold text-white">Arpit</span>
        </p>
      </div>
    </footer>
  );
}
