import type { HourglassEvent } from "@/domain/types";

export const at = (iso: string) => {
  const time = Date.parse(iso);
  if (Number.isNaN(time)) throw new Error(`Invalid test date: ${iso}`);
  return time;
};

/** The visitor timezone of this test run, set in vite.config.ts. */
export const TIMEZONE = import.meta.env.TZ as "Europe/Bucharest" | "America/New_York" | "Asia/Tokyo";

/** Friday 25 December 2026, 12:00 UTC. The "now" of most tests. */
export const NOW = at("2026-12-25T12:00Z");

/** A running main event that ends in 10 days, with any field changed. */
export function makeEvent(changes: Partial<HourglassEvent> = {}): HourglassEvent {
  const id = changes.id ?? "1";
  return {
    id,
    key: `${id}@key`,
    game: "gi",
    name: `Event ${id}`,
    kind: "main",
    start: at("2026-12-20T03:00Z"),
    end: at("2027-01-04T12:00Z"),
    dailyLogin: false,
    picture: null,
    ...changes,
  };
}
