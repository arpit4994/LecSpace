"use client";

import { useState, useEffect, useCallback } from "react";

interface StoredBatchProgress {
  completedIds: string[];
  lastWatchedId: string | null;
}

const DEFAULT_PROGRESS: StoredBatchProgress = {
  completedIds: [],
  lastWatchedId: null,
};

export function useBatchProgress(batchSlug: string) {
  const storageKey = `pw_batch_progress_${batchSlug}`;
  const [progress, setProgress] = useState<StoredBatchProgress>(DEFAULT_PROGRESS);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoredBatchProgress>;
        setProgress({
          completedIds: Array.isArray(parsed.completedIds)
            ? parsed.completedIds
            : [],
          lastWatchedId:
            typeof parsed.lastWatchedId === "string"
              ? parsed.lastWatchedId
              : null,
        });
      }
    } catch {
      // Ignore storage read errors
    } finally {
      setIsHydrated(true);
    }
  }, [storageKey]);

  const toggleVideoComplete = useCallback(
    (videoId: string) => {
      setProgress((prev) => {
        const exists = prev.completedIds.includes(videoId);
        const completedIds = exists
          ? prev.completedIds.filter((id) => id !== videoId)
          : [...prev.completedIds, videoId];
        const next: StoredBatchProgress = { ...prev, completedIds };
        try {
          window.localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {
          // Ignore storage write errors
        }
        return next;
      });
    },
    [storageKey]
  );

  const setLastWatched = useCallback(
    (videoId: string) => {
      setProgress((prev) => {
        if (prev.lastWatchedId === videoId) return prev;
        const next: StoredBatchProgress = { ...prev, lastWatchedId: videoId };
        try {
          window.localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {
          // Ignore storage write errors
        }
        return next;
      });
    },
    [storageKey]
  );

  const isCompleted = useCallback(
    (videoId: string) => progress.completedIds.includes(videoId),
    [progress.completedIds]
  );

  return {
    completedIds: progress.completedIds,
    lastWatchedId: progress.lastWatchedId,
    isHydrated,
    toggleVideoComplete,
    setLastWatched,
    isCompleted,
  };
}
