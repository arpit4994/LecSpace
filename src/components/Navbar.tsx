import Link from "next/link";
import { Search } from "lucide-react";
import { siteConfig } from "@/config/site";
import { DeveloperBadge } from "./DeveloperCredit";

interface NavbarProps {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
}

export function Navbar({ searchValue, onSearchChange }: NavbarProps) {
  const showSearch = typeof onSearchChange === "function";

  return (
    <header className="sticky top-0 z-40 border-b border-[#23293A] bg-[#131722]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2 focus:outline-none sm:gap-2.5"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#5A4BDA] font-display text-base font-bold text-[#F3F4F6] transition-transform duration-150 group-hover:scale-[1.04]">
            {siteConfig.brandMarkLetter}
          </span>
          <span className="font-display text-base font-bold tracking-tight text-[#F3F4F6] sm:text-lg">
            {siteConfig.brandName}
          </span>
        </Link>

        {showSearch && (
          <div className="relative hidden w-full max-w-xs sm:block sm:max-w-sm">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchValue ?? ""}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search batches..."
              aria-label="Search batches"
              className="w-full rounded-lg border border-[#23293A] bg-[#0B0E14] py-2 pr-3.5 pl-10 text-sm text-[#F3F4F6] placeholder:text-[#9CA3AF] focus:border-[#5A4BDA] focus:outline-none"
            />
          </div>
        )}

        <DeveloperBadge />
      </div>
    </header>
  );
}
