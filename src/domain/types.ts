export type GameId = "gi" | "hsr" | "zzz" | "wuwa" | "hi3";

export type Region = "europe" | "america" | "asia";

export type EventKind = "main" | "side" | "recurring";

/** One event as the API sends it. Dates are "YYYY-MM-DD" without a time or timezone. */
export interface ApiEvent {
  event_id: number;
  game_id: number;
  event_name: string;
  event_type: string;
  start_date: string;
  expiry_date: string;
  daily_login: number | boolean | null;
  background_url: string | null;
}

/** The one shape every screen uses, for limited and recurring events. Times are UTC milliseconds. */
export interface HourglassEvent {
  /** Used in the address: "359" or "spiral-abyss". */
  id: string;
  /** Id plus end date. "Done" is saved with it, so a recurring event becomes active again after its reset. */
  key: string;
  game: GameId;
  name: string;
  kind: EventKind;
  start: number;
  end: number;
  dailyLogin: boolean;
  /** Address of the event's own picture. Recurring events have none, they use the site's files. */
  picture: string | null;
  description?: string;
  /** A recurring event that is only open at certain times, so it ends and starts again instead of resetting. */
  opensAndCloses?: boolean;
}

export interface Period {
  start: number;
  end: number;
}
