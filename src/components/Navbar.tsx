"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { UserMenu } from "./UserMenu";
import { ThemeToggle } from "./ThemeToggle";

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
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isNotes = searchParams.get("tab") === "Notes";

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname, isNotes]);

  useEffect(() => {
    if (variant !== "search") return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (!isTyping && e.key === "/") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [variant]);

  const navLinks = [
    { label: "HOME", href: "/", active: pathname === "/" },
    {
      label: "BATCHES",
      href: "/batch/spoken-english",
      active: pathname.startsWith("/batch") && !isNotes,
    },
    {
      label: "NOTES",
      href: "/batch/spoken-english?tab=Notes",
      active: pathname.startsWith("/batch") && isNotes,
    },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--grid-line)] bg-[var(--bg-canvas)]">
      <div className="mx-auto grid h-14 max-w-5xl grid-cols-[auto_1fr_auto] items-stretch border-x border-[var(--grid-line)]">
        {/* Left Cell: Brand Lockup */}
        <div className="flex min-w-0 items-center gap-2.5 border-r border-[var(--grid-line)] px-3 sm:gap-3 sm:px-5">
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

          <span className="hidden border border-[var(--grid-line)] bg-[var(--bg-badge)] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] sm:inline-block">
            BY ARPIT
          </span>
        </div>

        {/* Center Cell: Search or Nav (hidden on mobile to prevent crowding) */}
        {variant === "search" ? (
          <div className="flex min-w-0 items-center border-r border-[var(--grid-line)] px-3 sm:px-5">
            <div className="hidden w-full items-center gap-2.5 sm:flex">
              <Search
                className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="search"
                value={searchValue ?? ""}
                onChange={(e) => onSearchChange?.(e.target.value)}
                placeholder="SEARCH BATCHES..."
                aria-label="Search batches"
                className="w-full bg-transparent font-mono text-xs uppercase tracking-wider text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
              <kbd className="hidden shrink-0 border border-[var(--grid-line)] bg-[var(--bg-surface-hover)] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--text-muted)] md:inline-block">
                /
              </kbd>
            </div>
          </div>
        ) : (
          <nav
            aria-label="Primary"
            className="flex min-w-0 items-center justify-center border-r border-[var(--grid-line)] px-2 sm:px-5"
          >
            <div className="hidden items-center gap-2 sm:flex sm:gap-4">
              {navLinks.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider transition-colors sm:text-xs ${
                    item.active
                      ? "bg-[var(--text-primary)] text-[var(--bg-canvas)]"
                      : "text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </nav>
        )}

        {/* Right Cell: Desktop Theme + User / Mobile Hamburger */}
        <div className="flex shrink-0 items-center gap-2 px-3 sm:gap-3 sm:px-4">
          <div className="hidden sm:flex">
            <ThemeToggle />
          </div>
          <UserMenu />
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            className="brutal-btn-secondary inline-flex h-8 w-8 items-center justify-center sm:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-[var(--grid-line)] bg-[var(--bg-surface-hover)] sm:hidden"
        >
          <div className="mx-auto max-w-5xl border-x border-[var(--grid-line)] px-4 py-4">
            <nav aria-label="Mobile" className="flex flex-col gap-2">
              {navLinks.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`border px-3 py-2 font-mono text-xs font-bold uppercase tracking-wider transition-colors ${
                    item.active
                      ? "border-[var(--accent)] bg-[var(--text-primary)] text-[var(--bg-canvas)]"
                      : "border-[var(--grid-line)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[var(--accent)]"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="mt-4 flex items-center justify-between border-t border-[var(--grid-line)] pt-3">
              <span className="border border-[var(--grid-line)] bg-[var(--bg-badge)] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                BY ARPIT
              </span>
              <ThemeToggle />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
