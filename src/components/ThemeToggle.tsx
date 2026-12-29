"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useToast } from "./ToastProvider";

type BlueprintTheme = "light" | "dark";

const STORAGE_KEY = "lecspace_theme";

export function ThemeToggle() {
  const [theme, setTheme] = useState<BlueprintTheme>("light");
  const [mounted, setMounted] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    const current =
      document.documentElement.getAttribute("data-theme") === "dark"
        ? "dark"
        : "light";
    setTheme(current);
    setMounted(true);
  }, []);

  const selectTheme = (next: BlueprintTheme) => {
    setTheme(next);
    if (next === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
    showToast(
      next === "dark" ? "DARK BLUEPRINT ACTIVE" : "LIGHT BLUEPRINT ACTIVE"
    );
  };

  const activeTheme = mounted ? theme : "light";

  return (
    <div
      role="group"
      aria-label="Theme mode"
      className="inline-flex shrink-0 items-stretch border border-[var(--grid-line-strong)] bg-[var(--bg-canvas)]"
    >
      <button
        type="button"
        onClick={() => selectTheme("light")}
        aria-pressed={activeTheme === "light"}
        title="Light Blueprint"
        className={`inline-flex items-center gap-1 px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wider transition-colors ${
          activeTheme === "light"
            ? "bg-[var(--accent)] text-[var(--accent-fg)]"
            : "text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
        }`}
      >
        <Sun className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span className="hidden md:inline">LIGHT</span>
      </button>

      <button
        type="button"
        onClick={() => selectTheme("dark")}
        aria-pressed={activeTheme === "dark"}
        title="Dark Blueprint"
        className={`inline-flex items-center gap-1 border-l border-[var(--grid-line-strong)] px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wider transition-colors ${
          activeTheme === "dark"
            ? "bg-[var(--accent)] text-[var(--accent-fg)]"
            : "text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
        }`}
      >
        <Moon className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span className="hidden md:inline">DARK</span>
      </button>
    </div>
  );
}
