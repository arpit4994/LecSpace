"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { Check, Copy, FileX } from "lucide-react";
import { getAllBatchVideos, type Batch, type Video } from "@/data/batches";
import { useBatchProgress } from "@/hooks/useBatchProgress";
import { useBatchNotes } from "@/hooks/useBatchNotes";
import { getEffectiveNotesUrl } from "@/lib/notes";
import { useToast } from "./ToastProvider";
import { Navbar } from "./Navbar";
import { LiteVideoPlayer } from "./course/LiteVideoPlayer";
import { SiteFooter } from "./DeveloperCredit";

interface BatchWatchClientProps {
  batch: Batch;
  video: Video;
}

export function BatchWatchClient({ batch, video }: BatchWatchClientProps) {
  const allVideos = useMemo(() => getAllBatchVideos(batch), [batch]);
  const { isHydrated, toggleVideoComplete, setLastWatched, isCompleted } =
    useBatchProgress(batch.slug);
  const { getStatus } = useBatchNotes(batch.slug);
  const { showToast } = useToast();

  useEffect(() => {
    if (isHydrated) {
      setLastWatched(video.id);
    }
  }, [isHydrated, video.id, setLastWatched]);

  const currentIndex = useMemo(
    () => allVideos.findIndex((v) => v.id === video.id),
    [allVideos, video.id]
  );

  const lectureNum =
    currentIndex >= 0 ? String(currentIndex + 1).padStart(2, "0") : "01";
  const completed = isHydrated && isCompleted(video.id);
  const notesStatus = getStatus(video);
  const notesUrl = getEffectiveNotesUrl(video);

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Navbar variant="nav" />

      <main className="blueprint-grid-bg mx-auto grid w-full max-w-5xl flex-1 grid-cols-1 border-x border-[var(--grid-line)] lg:grid-cols-[minmax(0,1fr)_330px]">
        {/* Left Main Stage */}
        <div className="min-w-0 border-b border-[var(--grid-line)] p-5 sm:p-6 lg:border-r lg:border-b-0">
          <LiteVideoPlayer
            video={video}
            lectureLabel={lectureNum}
            onEnded={() => {
              if (!isCompleted(video.id)) {
                toggleVideoComplete(video.id);
              }
            }}
          />

          <div className="mt-5 flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            <span
              className="h-1.5 w-1.5 bg-[var(--accent)]"
              aria-hidden="true"
            />
            <span>
              LEC {lectureNum} {"//"} {video.duration}
            </span>
          </div>

          <h1 className="mt-1.5 font-display text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
            {video.title}
          </h1>

          {/* Action Buttons */}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                toggleVideoComplete(video.id);
                showToast(
                  completed ? "MARKED AS INCOMPLETE" : "MARKED AS COMPLETE"
                );
              }}
              className={`inline-flex items-center gap-2 px-6 py-2.5 font-mono text-xs font-bold uppercase tracking-wider ${
                completed
                  ? "border border-[var(--grid-line-strong)] bg-[var(--bg-surface-hover)] text-[var(--text-primary)]"
                  : "brutal-btn-primary"
              }`}
            >
              {completed && <Check className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />}
              <span>{completed ? "COMPLETED" : "MARK AS COMPLETE"}</span>
            </button>

            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(window.location.href);
                  showToast("LECTURE LINK COPIED");
                } catch {
                  showToast("UNABLE TO COPY LINK", "error");
                }
              }}
              className="brutal-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>COPY LINK</span>
            </button>

            {notesStatus.hasPdf && notesUrl ? (
              <a
                href={notesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="brutal-btn-secondary px-6 py-2.5 font-mono text-xs font-bold uppercase tracking-wider"
              >
                CLASS NOTES
              </a>
            ) : (
              <div className="flex flex-wrap items-center gap-2 border border-[var(--grid-line)] bg-[var(--bg-badge)] px-4 py-2">
                <FileX
                  className="h-3.5 w-3.5 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  NO PDF FOR THIS LECTURE
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right "Up next" Queue */}
        <aside className="p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <span
              className="h-1.5 w-1.5 bg-[var(--accent)]"
              aria-hidden="true"
            />
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              UP NEXT // QUEUE
            </h2>
          </div>

          <ul className="mt-4 space-y-2.5">
            {allVideos.map((item, idx) => {
              const isActive = item.id === video.id;
              const num = String(idx + 1).padStart(2, "0");
              const itemNotes = getStatus(item);
              return (
                <li key={item.id}>
                  <Link
                    href={`/batch/${batch.slug}/watch/${item.id}`}
                    className={`block border p-3.5 transition-colors ${
                      isActive
                        ? "border-[var(--accent)] bg-[var(--bg-surface-hover)] text-[var(--text-primary)]"
                        : "border-[var(--grid-line)] bg-[var(--bg-canvas)] text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono text-[10px] font-bold uppercase tracking-wider ${
                          isActive
                            ? "text-[var(--accent)]"
                            : "text-[var(--text-muted)]"
                        }`}
                      >
                        LEC {num} {"//"} {item.duration}
                      </span>
                      {!itemNotes.hasPdf && (
                        <span className="border border-[var(--grid-line)] bg-[var(--bg-badge)] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                          NO PDF
                        </span>
                      )}
                    </div>
                    <span className="mt-1 block text-xs font-semibold leading-snug text-[var(--text-primary)] sm:text-sm">
                      {item.title}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </aside>
      </main>

      <SiteFooter />
    </div>
  );
}
