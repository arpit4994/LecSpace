import { siteConfig } from "@/config/site";

export function DeveloperBadge() {
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-indigo-500/40 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-medium text-[#F3F4F6] transition-transform duration-150 hover:-translate-y-0.5 sm:gap-2 sm:px-3 sm:text-xs">
      <span
        className="h-1.5 w-1.5 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.85)]"
        aria-hidden="true"
      />
      <span>
        Developed by{" "}
        <strong className="bg-gradient-to-r from-[#818CF8] to-[#A78BFA] bg-clip-text font-semibold text-transparent">
          Arpit
        </strong>
      </span>
    </span>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-[#23293A] bg-[#131722] py-5">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#5A4BDA] font-display text-xs font-bold text-[#F3F4F6]">
            {siteConfig.brandMarkLetter}
          </span>
          <span className="font-display text-sm font-bold text-[#F3F4F6]">
            {siteConfig.brandName}
          </span>
        </div>

        <p className="text-sm font-semibold text-[#D1D5DB]">
          Developed by{" "}
          <span className="bg-gradient-to-r from-[#818CF8] via-[#A78BFA] to-[#6366F1] bg-clip-text font-bold text-transparent">
            Arpit
          </span>
        </p>
      </div>
    </footer>
  );
}
