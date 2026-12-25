"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { siteConfig } from "@/config/site";
import { UserMenu } from "./UserMenu";

interface NavbarProps {
  variant?: "search" | "nav";
  searchValue?: string;
  onSearchChange?: (value: string) => void;
}

export function Navbar({
  variant = "search",
  searchValue,
  onSearchChange,
}: NavbarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isNotes = searchParams.get("tab") === "Notes";

  const navLinks = [
    { label: "Home", href: "/", active: pathname === "/" },
    {
      label: "Batches",
      href: "/batch/spoken-english",
      active: pathname.startsWith("/batch") && !isNotes,
    },
    {
      label: "Notes",
      href: "/batch/spoken-english?tab=Notes",
      active: pathname.startsWith("/batch") && isNotes,
    },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.04] bg-[#101118]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/"
            className="font-display text-xl font-bold tracking-tight text-white"
          >
            {siteConfig.brandName}
          </Link>
          <span className="rounded-full border border-white/[0.08] bg-[#12141c] px-2 py-0.5 text-[11px] font-medium text-zinc-400 shadow-[inset_1px_1px_3px_rgba(0,0,0,0.6)] transition-colors hover:border-[#7868f5]/50 hover:text-white">
            by Arpit
          </span>
        </div>

        {variant === "search" ? (
          <div className="hidden w-full max-w-md sm:block">
            <input
              type="search"
              value={searchValue ?? ""}
              onChange={(e) => onSearchChange?.(e.target.value)}
              placeholder="Search batches..."
              aria-label="Search batches"
              className="neu-inset w-full rounded-full px-5 py-2.5 text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#7868f5]/60"
            />
          </div>
        ) : (
          <nav
            aria-label="Primary"
            className="neu-raised flex items-center gap-1 rounded-full px-3 py-1.5 sm:gap-6 sm:px-6"
          >
            {navLinks.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors sm:text-sm ${
                  item.active
                    ? "text-[#8b7cf6]"
                    : "text-zinc-300 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}

        <UserMenu />
      </div>
    </header>
  );
}
