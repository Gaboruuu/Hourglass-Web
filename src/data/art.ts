import type { GameId, HourglassEvent } from "@/domain/types";

/**
 * Limited events show the picture from the database, which is loaded from another site (HG-79 will change that).
 * Set to false to show only the pictures in public/art.
 */
const USE_DATABASE_PICTURES = true;

/** For limited events without a picture, or when it doesn't load. */
const BACKUPS: Record<GameId, string> = {
  gi: "/art/backups/gi.webp",
  hsr: "/art/recurring/pure-fiction.webp",
  zzz: "/art/backups/zzz.webp",
  wuwa: "/art/backups/wuwa.webp",
  hi3: "/art/recurring/elysia-realm.webp",
};

export const gameIcon = (game: GameId) => `/art/games/${game}.webp`;

/** The pictures of an event in the order to try them. The last one is always our own file. */
export function eventPictures(event: HourglassEvent): string[] {
  if (event.kind === "recurring") return [`/art/recurring/${event.id}.webp`];
  const backup = BACKUPS[event.game];
  return USE_DATABASE_PICTURES && event.picture ? [event.picture, backup] : [backup];
}
