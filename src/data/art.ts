import type { GameId, HourglassEvent } from "@/domain/types";

/**
 * Limited events show the picture from the database, which is loaded from another site (HG-79 will change that).
 * Set to false to show only the pictures in public/art.
 */
const USE_DATABASE_PICTURES = true;

/** Events whose database picture has another site's name all over it, where a crop doesn't help. They get the backup. */
const UNUSABLE_PICTURES: readonly string[] = ["90386"];

/** For limited events without a picture, or when it doesn't load. */
const BACKUPS: Record<GameId, string> = {
  gi: "/art/backups/gi.webp",
  hsr: "/art/recurring/pure-fiction.webp",
  zzz: "/art/backups/zzz.webp",
  wuwa: "/art/backups/wuwa.webp",
  hi3: "/art/recurring/elysia-realm.webp",
};

/** What to cut off a picture. All numbers are parts of its width or height. */
export interface Crop {
  top: number;
  bottom: number;
  /** Cut off on the left and on the right. */
  side: number;
  /** Which part stays in view when the frame is narrower than the picture: 0 = left, 1 = right. */
  focus: number;
}

/**
 * The database pictures of these games have a frame, a logo at the top left and the event's name along the bottom.
 * The name would show behind our own title.
 */
const DATABASE_PICTURE_CROPS: Partial<Record<GameId, Crop>> = {
  zzz: { top: 0.09, bottom: 0.4, side: 0.04, focus: 0.75 },
  wuwa: { top: 0.05, bottom: 0.31, side: 0.03, focus: 0.58 },
  hsr: { top: 0.02, bottom: 0.24, side: 0.01, focus: 0.5 },
};

export const cropFor = (event: HourglassEvent, url: string) =>
  url === event.picture ? DATABASE_PICTURE_CROPS[event.game] : undefined;

export const gameIcon = (game: GameId) => `/art/games/${game}.webp`;

/** The pictures of an event in the order to try them. The last one is always our own file. */
export function eventPictures(event: HourglassEvent): string[] {
  if (event.kind === "recurring") return [`/art/recurring/${event.id}.webp`];
  const backup = BACKUPS[event.game];
  const usable = USE_DATABASE_PICTURES && !UNUSABLE_PICTURES.includes(event.id);
  return usable && event.picture ? [event.picture, backup] : [backup];
}
