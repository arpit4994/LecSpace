"use client";

import { Pencil } from "lucide-react";
import { useUserName } from "./NameProvider";

export function UserMenu() {
  const { name, isHydrated, openNamePrompt } = useUserName();

  if (!isHydrated || !name) return null;

  const firstName = name.trim().split(/\s+/)[0] || name.trim();

  return (
    <button
      type="button"
      onClick={openNamePrompt}
      title={`Edit your name (${name})`}
      aria-label="Edit your name"
      className="group inline-flex shrink-0 items-center gap-2 whitespace-nowrap font-mono text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]"
    >
      <span className="sm:hidden">HI, {firstName}</span>
      <span className="hidden sm:inline">HI, {name}</span>
      <span className="brutal-btn-primary inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider">
        <Pencil className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">EDIT</span>
      </span>
    </button>
  );
}
