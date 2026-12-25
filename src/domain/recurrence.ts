import { DAY, HOUR, parseDay, REGIONS, RESET_HOUR, serverTime } from "./time";
import type { Period, Region } from "./types";

/** 0 = Sunday, 1 = Monday ... 6 = Saturday */
type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface WeeklyWindow {
  startWeekday: Weekday;
  startHour: number;
  endWeekday: Weekday;
  endHour: number;
}

/** All days and hours are server time. */
export type Schedule =
  | { type: "weekly"; weekday: Weekday }
  /** `day` must exist in every month, so 1 to 28. */
  | { type: "monthly"; day: number }
  | { type: "cycle"; firstDay: string; days: number }
  /** Only open during these windows, closed in between. */
  | { type: "windows"; windows: readonly WeeklyWindow[] };

/** The period running now, or the next one if nothing is running. A period is over at its exact end. */
export function currentPeriod(schedule: Schedule, region: Region, now: number): Period {
  const reset = (day: number) => serverTime(day, RESET_HOUR, region);
  const serverNow = now + REGIONS[region].utcOffset * HOUR;
  // The game's day starts at the reset, not at midnight
  const gameDay = Math.floor((serverNow - RESET_HOUR * HOUR) / DAY) * DAY;

  switch (schedule.type) {
    case "weekly": {
      const start = gameDay - daysSince(schedule.weekday, gameDay) * DAY;
      return { start: reset(start), end: reset(start + 7 * DAY) };
    }
    case "monthly": {
      const date = new Date(gameDay);
      const year = date.getUTCFullYear();
      const month = date.getUTCMonth() - (date.getUTCDate() < schedule.day ? 1 : 0);
      return { start: reset(Date.UTC(year, month, schedule.day)), end: reset(Date.UTC(year, month + 1, schedule.day)) };
    }
    case "cycle": {
      const first = parseDay(schedule.firstDay);
      if (first === null) throw new Error(`Invalid first day: ${schedule.firstDay}`);
      const length = schedule.days * DAY;
      const start = first + Math.max(0, Math.floor((gameDay - first) / length)) * length;
      return { start: reset(start), end: reset(start + length) };
    }
    case "windows": {
      const today = Math.floor(serverNow / DAY) * DAY;
      const sunday = today - daysSince(0, today) * DAY;
      // Last week too, because a window can cross into this week
      const periods = [-7, 0, 7].flatMap((week) =>
        schedule.windows.map((window) => {
          const startDay = sunday + (week + window.startWeekday) * DAY;
          const length = (window.endWeekday - window.startWeekday + 7) % 7;
          return {
            start: serverTime(startDay, window.startHour, region),
            end: serverTime(startDay + length * DAY, window.endHour, region),
          };
        }),
      );
      const next = periods.filter((period) => period.end > now).sort((a, b) => a.start - b.start)[0];
      if (!next) throw new Error("A schedule needs at least one window");
      return next;
    }
  }
}

/** Days from the last `weekday` to `day` (a UTC midnight). 0 when it is that weekday. */
const daysSince = (weekday: Weekday, day: number) => (new Date(day).getUTCDay() - weekday + 7) % 7;
