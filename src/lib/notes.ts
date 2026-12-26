import type { Video } from "@/data/batches";

export interface LectureNotesStatus {
  hasPdf: boolean;
  isManualOverride: boolean;
  label: "PDF READY" | "NO PDF";
}

export const NOTES_UPDATED_EVENT = "lecspace:notes-updated";

export function getNoPdfStorageKey(batchSlug: string): string {
  return `lecspace_no_pdf_${batchSlug}`;
}

export function getEffectiveNotesUrl(lecture: Video): string | null {
  if (lecture.notesUrl !== undefined) {
    return lecture.notesUrl && lecture.notesUrl.trim() ? lecture.notesUrl : null;
  }
  return lecture.pdfUrl && lecture.pdfUrl.trim() ? lecture.pdfUrl : null;
}

export function readNoPdfIds(batchSlug: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(getNoPdfStorageKey(batchSlug));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

export function writeNoPdfIds(batchSlug: string, ids: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      getNoPdfStorageKey(batchSlug),
      JSON.stringify(ids)
    );
    window.dispatchEvent(
      new CustomEvent(NOTES_UPDATED_EVENT, { detail: { batchSlug } })
    );
  } catch {
    // Ignore storage errors
  }
}

export function getLectureNotesStatus(
  batchSlug: string,
  lecture: Video,
  noPdfIdsOverride?: string[]
): LectureNotesStatus {
  const overrideIds = noPdfIdsOverride ?? readNoPdfIds(batchSlug);
  const effectiveUrl = getEffectiveNotesUrl(lecture);
  const hasSourcePdf = lecture.hasPdf !== false && Boolean(effectiveUrl);
  // Never let stale localStorage overrides hide a lecture explicitly marked hasPdf: true
  const isManualOverride =
    lecture.hasPdf === true ? false : overrideIds.includes(lecture.id);
  const hasPdf = hasSourcePdf && !isManualOverride;

  return {
    hasPdf,
    isManualOverride,
    label: hasPdf ? "PDF READY" : "NO PDF",
  };
}
