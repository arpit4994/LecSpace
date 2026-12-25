"use client";

import { Pencil } from "lucide-react";
import { useUserName } from "./NameProvider";

export function UserMenu() {
  const { name, isHydrated, openNamePrompt } = useUserName();

  if (!isHydrated || !name) return null;

  return (
    <button
      type="button"
      onClick={openNamePrompt}
      title="Edit your name"
      aria-label="Edit your name"
      className="group inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-medium text-zinc-200 transition-colors hover:bg-[#232532] hover:text-white"
    >
      <span className="max-w-[95px] truncate sm:max-w-[150px]">
        Hi, {name}
      </span>
      <Pencil
        className="h-3 w-3 shrink-0 text-zinc-500 transition-colors group-hover:text-[#7c6cf0]"
        aria-hidden="true"
      />
    </button>
  );
}
