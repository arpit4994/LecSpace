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
import { DeveloperBadge, FloatingDeveloperPill } from "./DeveloperCredit";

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
          <FloatingDeveloperPill />

          <AnimatePresence>
            {showWelcome && (
              <m.div
                role="dialog"
                aria-modal="true"
                aria-labelledby="welcome-heading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                className="fixed inset-0 z-50 flex min-h-screen items-center justify-center bg-[#15161d]/95 px-4"
              >
                <m.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="neu-raised relative w-full max-w-md rounded-3xl p-7 sm:p-8"
                >
                  {isEditing && name && (
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      aria-label="Close"
                      className="absolute top-4 right-4 rounded-full p-2 text-zinc-400 transition-colors hover:bg-[#232532] hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}

                  <div className="mb-6 flex items-center justify-between gap-2">
                    <span className="font-display text-xl font-bold tracking-tight text-white">
                      {siteConfig.brandName}
                    </span>
                  </div>

                  <h1
                    id="welcome-heading"
                    className="font-display text-2xl font-bold text-white"
                  >
                    {isEditing ? "Update your name" : "Welcome to LecSpace"}
                  </h1>
                  <p className="mt-1.5 text-sm text-zinc-400">
                    {isEditing
                      ? "Change how your name appears in the top bar."
                      : "Enter your first name to start learning."}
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
                        placeholder="Your first name"
                        required
                        className="neu-inset w-full rounded-full px-5 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-[#7868f5]"
                      />
                    </div>

                    <button
                      type="submit"
                      className="neu-pill-active flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white"
                    >
                      <span>{isEditing ? "Save Name" : "Continue"}</span>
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
