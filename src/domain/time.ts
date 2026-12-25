import type { HourglassEvent, Period, Region } from "./types";

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

/** Game servers don't use daylight saving, so these never change during the year. */
export const REGIONS: Record<Region, { name: string; utcOffset: number }> = {
  europe: { name: "Europe", utcOffset: 1 },
  america: { name: "America", utcOffset: -5 },
  asia: { name: "Asia", utcOffset: 8 },
};

/** Every game resets at 04:00 server time. */
export const RESET_HOUR = 4;

/** "2026-12-25" as UTC midnight, or null when it isn't a real date (such as 2026-02-30). */
export function parseDay(date: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) return null;
  const day = Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return new Date(day).toISOString().startsWith(date) ? day : null;
}

/** Turns a server day (its UTC midnight) and server hour into a real moment. */
export const serverTime = (day: number, hour: number, region: Region) =>
  day + (hour - REGIONS[region].utcOffset) * HOUR;

/** The server's calendar date at a moment, as "YYYY-MM-DD". */
export const serverDate = (time: number, region: Region) =>
  new Date(time + REGIONS[region].utcOffset * HOUR).toISOString().slice(0, 10);

export const hasStarted = (event: HourglassEvent, now: number) => event.start <= now;

/** Between two openings, so nobody can play it now. The views show it as disabled. */
export const isClosed = (event: HourglassEvent, now: number) =>
  Boolean(event.opensAndCloses) && !hasStarted(event, now);

/** Starts over at its end, without a break. Every other event really ends. */
export const isReset = (event: HourglassEvent) => event.kind === "recurring" && !event.opensAndCloses;

/** The moment a countdown runs to: the start of an upcoming event, otherwise the end. */
export const nextMoment = (event: HourglassEvent, now: number) => (hasStarted(event, now) ? event.end : event.start);

/** How much of the event is over, from 0 to 1. */
export const progress = ({ start, end }: Period, now: number) =>
  Math.min(1, Math.max(0, (now - start) / (end - start)));

/** Colour level of a countdown. An event that hasn't started is never urgent. */
export function urgency(event: HourglassEvent, now: number): "urgent" | "soon" | "none" {
  if (!hasStarted(event, now)) return "none";
  const left = event.end - now;
  if (left < 3 * DAY) return "urgent";
  return left < 7 * DAY ? "soon" : "none";
}

/** "3d 4h" or "4h 5m". With seconds: "3d 4h 5m 6s". */
export function formatCountdown(left: number, withSeconds = false): string {
  const time = Math.max(0, left);
  const days = Math.floor(time / DAY);
  const hours = Math.floor((time % DAY) / HOUR);
  const minutes = Math.floor((time % HOUR) / MINUTE);
  const seconds = Math.floor((time % MINUTE) / 1000);
  if (withSeconds) return `${days ? `${days}d ` : ""}${hours}h ${minutes}m ${seconds}s`;
  return days ? `${days}d ${hours}h` : `${hours}h ${minutes}m`;
}

/** "3 days", "1 hour", "5 minutes". Never less than "1 minute". */
export function formatTimeLeft(left: number): string {
  const count = (value: number, unit: string) => `${value} ${unit}${value === 1 ? "" : "s"}`;
  if (left >= DAY) return count(Math.floor(left / DAY), "day");
  if (left >= HOUR) return count(Math.floor(left / HOUR), "hour");
  return count(Math.max(1, Math.floor(left / MINUTE)), "minute");
}

// ---- Shown in the visitor's own timezone, everywhere, so all screens agree on the day ----

/** "25 Dec" */
export const formatDay = (time: number) =>
  new Date(time).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

/** "Fri" */
export const formatWeekday = (time: number) => new Date(time).toLocaleDateString("en-GB", { weekday: "short" });

/** "Fri 25 Dec, 04:00" */
export const formatDateTime = (time: number) =>
  new Date(time).toLocaleString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

/** "Fri 25 Dec 2026, 04:00", for pages that can show an old event. */
export const formatFullDate = (time: number) =>
  new Date(time).toLocaleString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

/** Midnight at the start of the visitor's day. */
export function startOfLocalDay(time: number): number {
  const date = new Date(time);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

/** Midnight at the start of every Monday in the period, on the visitor's calendar. */
export function localMondays({ start, end }: Period): number[] {
  const date = new Date(startOfLocalDay(start));
  date.setDate(date.getDate() + ((8 - date.getDay()) % 7));
  const mondays: number[] = [];
  // Moves by calendar days, because a week with a clock change isn't 7 x 24 hours
  for (; date.getTime() < end; date.setDate(date.getDate() + 7)) {
    if (date.getTime() >= start) mondays.push(date.getTime());
  }
  return mondays;
}
