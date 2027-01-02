export type VideoProvider = "youtube" | "wistia" | "vimeo" | "embed" | "html5";

export type BatchBadge = "FREE" | "NEW" | "COMING SOON";

export type BatchStatus = "live" | "coming-soon";

export interface Video {
  id: string;
  title: string;
  duration: string;
  date: string;
  videoProvider: VideoProvider;
  /** YouTube ID, Wistia ID, Vimeo ID, or direct iframe URL when videoProvider === "embed" */
  videoId: string;
  /** Optional local (/pdfs/...) or external (e.g. Google Drive) PDF attachment */
  pdfUrl?: string;
  notesUrl?: string | null;
  hasPdf?: boolean;
  pdfTitle?: string;
}

export interface Chapter {
  id: string;
  code: string;
  title: string;
  videos: Video[];
}

export interface BatchAnnouncement {
  id: string;
  title: string;
  message: string;
  date: string;
  imageUrl?: string; // supports /public images or external URLs
  isPinned?: boolean;
}

export interface Batch {
  slug: string;
  title: string;
  thumbnail: string;
  badge: BatchBadge;
  status: BatchStatus;
  chapters: Chapter[];
  announcements?: BatchAnnouncement[];
}

export const batches: Batch[] = [
  {
    slug: "spoken-english",
    title: "Spoken English by Anaa Ma'am",
    thumbnail:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRcL-TUCgjAIqU5f5lMOmvBMrpXCgZFjVR8TdOGt79KZrPv0i657F_19x91&s=10",
    badge: "FREE",
    status: "live",
    announcements: [
      {
        id: "ann-01",
        title: "No Class at 26 Dec 2026",
        message:
          "No Class",
        date: "26 Dec 2026",
        isPinned: true,
        imageUrl: "/announcements/class-update.jpg"
      },
      {
        id: "ann-02",
        title: "Class Schedule Update",
        message:
          "Schedule",
        date: "29 Dec 2026",
        isPinned: true,
        imageUrl: "/announcements/class-schedule.jpeg"
      },
    ],
    chapters: [
      {
        id: "ch-1",
        code: "CH - 01",
        title: "Daily Foundations & Pronunciation",
        videos: [
          {
            id: "lec-01",
            title: "Spoken English By Anaa Ma'am 01",
            duration: "01:05:21",
            date: "30 Apr 2026",
            videoProvider: "youtube",
            videoId: "mpUiljPiqEQ",
            hasPdf: false,
          },
          {
            id: "lec-02",
            title: "Spoken English By Anaa Ma'am 02 : English Alphabet and Basic Sounds",
            duration: "1:11:25",
            date: "24 Dec 2026",
            videoProvider: "youtube",
            videoId: "1CjLNBjv-y4",
            pdfUrl:
              "https://drive.google.com/file/d/10Vxp8lYVtTzqezoh3o4g3oNzPKKD8qb8/view?usp=drive_link",
            pdfTitle:
              "02 Spoken English By Anaa Ma'am : English Alphabet and Basic Sounds",
            hasPdf: true,
          },
          {
            id: "lec-03",
            title: "Spoken English By Anaa Ma'am 03: Greetings and Farewells",
            duration: "1:07:49",
            date: "25 Dec 2026",
            videoProvider: "youtube",
            videoId: "eCE7mI5XRAk",
            pdfUrl: "https://drive.google.com/file/d/1D6nI6ifod6aOR3L8LbOY2MjdHVITXHsF/view?usp=drive_link",
            pdfTitle: "03 Spoken English By Anaa Ma'am: Greetings and Farewells",
            hasPdf: true,
          },
          {
            id: "lec-04",
            title: "Spoken English By Anaa Ma'am 04: Introducing Yourself",
            duration: "1:10:44",
            date: "26 Dec 2026",
            videoProvider: "youtube",
            videoId: "4SdPO2WZhzQ",
            hasPdf: false,
          },
           {
            id: "lec-05",
            title: "Spoken English By Anaa Ma'am 05: Numbers, Days and Months",
            duration: "1:11:52",
            date: "1 Jan 2027",
            videoProvider: "youtube",
            videoId: "lJiXcKrgzqo",
            pdfUrl: "https://drive.google.com/file/d/1t0MJ70UBLUePz5nc6QXj4rrAEcTS9417/view?usp=drive_link",
            pdfTitle: "05 Spoken English By Anaa Ma'am: Numbers, Days and Months",
            hasPdf: true,
          },
        ],
      },
    ],
  },
];

export function getBatchBySlug(slug: string): Batch | undefined {
  return batches.find((b) => b.slug === slug);
}

export function getAllBatchVideos(batch: Batch): Video[] {
  return batch.chapters.flatMap((ch) => ch.videos);
}

export function getBatchVideoCount(batch: Batch): number {
  return batch.chapters.reduce((sum, ch) => sum + ch.videos.length, 0);
}

export function getVideoThumbnail(video: Video, fallback: string): string {
  if (video.videoProvider === "youtube") {
    return `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`;
  }
  return fallback;
}

export function getDefaultPdfUrl(video: Video): string | undefined {
  if (video.hasPdf === false) return undefined;
  return video.pdfUrl || video.notesUrl || undefined;
}