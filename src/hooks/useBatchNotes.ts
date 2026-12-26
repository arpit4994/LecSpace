"use client";

import { useState, useEffect, useCallback } from "react";
import type { Video } from "@/data/batches";
import {
  getLectureNotesStatus,
  NOTES_UPDATED_EVENT,
  readNoPdfIds,
  writeNoPdfIds,
  type LectureNotesStatus,
} from "@/lib/notes";

export function useBatchNotes(batchSlug: string) {
  const [noPdfIds, setNoPdfIds] = useState<string[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const stored = readNoPdfIds(batchSlug);
    if (stored.length > 0) {
      // Clear stale localStorage no-pdf overrides so data in batches.ts is the source of truth
      writeNoPdfIds(batchSlug, []);
    }
    setNoPdfIds([]);
    setIsHydrated(true);

    const handleStorage = (e: StorageEvent) => {
      if (e.key === `lecspace_no_pdf_${batchSlug}`) {
        setNoPdfIds(readNoPdfIds(batchSlug));
      }
    };

    const handleCustom = (e: Event) => {
      const detail = (e as CustomEvent<{ batchSlug?: string }>).detail;
      if (!detail?.batchSlug || detail.batchSlug === batchSlug) {
        setNoPdfIds(readNoPdfIds(batchSlug));
      }
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener(NOTES_UPDATED_EVENT, handleCustom);
    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener(NOTES_UPDATED_EVENT, handleCustom);
    };
  }, [batchSlug]);

  const toggleNoPdf = useCallback(
    (lectureId: string) => {
      setNoPdfIds((prev) => {
        const exists = prev.includes(lectureId);
        const next = exists
          ? prev.filter((id) => id !== lectureId)
          : [...prev, lectureId];
        writeNoPdfIds(batchSlug, next);
        return next;
      });
    },
    [batchSlug]
  );

  const restorePdf = useCallback(
    (lectureId: string) => {
      setNoPdfIds((prev) => {
        if (!prev.includes(lectureId)) return prev;
        const next = prev.filter((id) => id !== lectureId);
        writeNoPdfIds(batchSlug, next);
        return next;
      });
    },
    [batchSlug]
  );

  const getStatus = useCallback(
    (lecture: Video): LectureNotesStatus => {
      return getLectureNotesStatus(
        batchSlug,
        lecture,
        isHydrated ? noPdfIds : []
      );
    },
    [batchSlug, isHydrated, noPdfIds]
  );

  return {
    noPdfIds,
    isHydrated,
    getStatus,
    toggleNoPdf,
    restorePdf,
  };
}
