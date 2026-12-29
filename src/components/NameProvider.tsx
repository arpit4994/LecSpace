"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m } from "framer-motion";
import { ArrowRight, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { DeveloperBadge } from "./DeveloperCredit";
import { useToast } from "./ToastProvider";

const STORAGE_KEY = "lecspace_user_name";

interface NameContextValue {
  name: string | null;
  isHydrated: boolean;
  openNamePrompt: () => void;
}

const NameContext = createContext<NameContextValue | undefined>(undefined);

export function NameProvider({ children }: { children: ReactNode }) {
  const [name, setName] = useState<string | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [draftName, setDraftName] = useState("");
  const { showToast } = useToast();

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)?.trim() || null;
      setName(saved);
      if (saved) setDraftName(saved);
    } catch {
      // Ignore storage read errors
    } finally {
      setIsHydrated(true);
    }
  }, []);

  const openNamePrompt = useCallback(() => {
    setDraftName(name ?? "");
    setIsEditing(true);
  }, [name]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftName.trim();
    if (!trimmed) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, trimmed);
    } catch {
      // Ignore storage write errors
    }
    setName(trimmed);
    setIsEditing(false);
    showToast(`WELCOME, ${trimmed.toUpperCase()}`);
  };

  const showWelcome = isHydrated && (!name || isEditing);

  const value = useMemo(
    () => ({
      name,
      isHydrated,
      openNamePrompt,
    }),
    [name, isHydrated, openNamePrompt]
  );

  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">
        <NameContext.Provider value={value}>
          {children}

          <AnimatePresence>
            {showWelcome && (
              <m.div
                role="dialog"
                aria-modal="true"
                aria-labelledby="welcome-heading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15, ease: "easeOut" }}
                className="fixed inset-0 z-50 flex min-h-screen items-center justify-center bg-[var(--overlay-scrim)] px-4"
              >
                <m.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                  className="relative w-full max-w-md border border-[var(--grid-line-strong)] bg-[var(--bg-surface-hover)] p-7 sm:p-8"
                >
                  {isEditing && name && (
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      aria-label="Close"
                      className="brutal-btn-secondary absolute top-4 right-4 p-2"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}

                  <div className="mb-6 flex items-center gap-2.5">
                    <span className="h-3.5 w-3.5 bg-[var(--accent)]" aria-hidden="true" />
                    <span className="font-display text-lg font-bold uppercase tracking-tight text-[var(--text-primary)]">
                      {siteConfig.brandName}
                    </span>
                  </div>

                  <h1
                    id="welcome-heading"
                    className="font-display text-2xl font-bold uppercase tracking-tight text-[var(--text-primary)]"
                  >
                    {isEditing ? "UPDATE YOUR NAME" : "WELCOME TO LECSPACE"}
                  </h1>
                  <p className="mt-1.5 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                    {isEditing
                      ? "CHANGE HOW YOUR NAME APPEARS IN THE TOP BAR."
                      : "ENTER YOUR FIRST NAME TO START LEARNING."}
                  </p>

                  <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <div>
                      <label htmlFor="lecspace-name-input" className="sr-only">
                        Your name
                      </label>
                      <input
                        id="lecspace-name-input"
                        type="text"
                        autoFocus
                        maxLength={40}
                        value={draftName}
                        onChange={(e) => setDraftName(e.target.value)}
                        placeholder="YOUR FIRST NAME"
                        required
                        className="w-full border border-[var(--grid-line-strong)] bg-[var(--bg-canvas)] px-4 py-3 font-mono text-xs uppercase tracking-wider text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="brutal-btn-primary flex w-full items-center justify-center gap-2 px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider"
                    >
                      <span>{isEditing ? "SAVE NAME" : "CONTINUE"}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>

                    <div className="flex justify-center pt-2">
                      <DeveloperBadge />
                    </div>
                  </form>
                </m.div>
              </m.div>
            )}
          </AnimatePresence>
        </NameContext.Provider>
      </MotionConfig>
    </LazyMotion>
  );
}

export function useUserName(): NameContextValue {
  const ctx = useContext(NameContext);
  if (!ctx) {
    throw new Error("useUserName must be used within a NameProvider");
  }
  return ctx;
}
