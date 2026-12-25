import { GAME_NAMES, GAMES } from "@/data/games";
import { DAY, hasStarted, nextMoment, startOfLocalDay } from "./time";
import type { GameId, HourglassEvent } from "./types";

export interface Filters {
  /** Empty = all games. */
  games: readonly GameId[];
  /** Neither or both of these = show both. */
  events: boolean;
  recurring: boolean;
  dailyLogin: boolean;
  query: string;
}

export const NO_FILTERS: Filters = { games: [], events: false, recurring: false, dailyLogin: false, query: "" };

/** Every filter except the games, because the numbers next to the games ignore the game choice. */
function matchesExceptGame(event: HourglassEvent, filters: Filters): boolean {
  const recurring = event.kind === "recurring";
  if (filters.events !== filters.recurring && filters.recurring !== recurring) return false;
  if (filters.dailyLogin && !event.dailyLogin) return false;
  return `${event.name} ${GAME_NAMES[event.game]}`.toLowerCase().includes(filters.query.trim().toLowerCase());
}

export const filterEvents = (events: readonly HourglassEvent[], filters: Filters) =>
  events.filter(
    (event) => (!filters.games.length || filters.games.includes(event.game)) && matchesExceptGame(event, filters),
  );

/** How many events each game has with the other filters applied. */
export function countByGame(events: readonly HourglassEvent[], filters: Filters): Record<GameId, number> {
  const counts: Record<GameId, number> = { gi: 0, hsr: 0, zzz: 0, wuwa: 0, hi3: 0 };
  for (const event of events) if (matchesExceptGame(event, filters)) counts[event.game]++;
  return counts;
}

export interface EventGroup {
  title: string;
  events: HourglassEvent[];
}

/** Card groups, without empty ones. Done events always go to the last group. */
export function groupByDeadline(
  events: readonly HourglassEvent[],
  done: ReadonlySet<string>,
  now: number,
): EventGroup[] {
  const titles = ["Ending this week", "Ending in 1–4 weeks", "Ending later", "Upcoming", "Done"] as const;
  const titleOf = (event: HourglassEvent): (typeof titles)[number] => {
    if (done.has(event.key)) return "Done";
    if (!hasStarted(event, now)) return "Upcoming";
    const left = event.end - now;
    if (left < 7 * DAY) return "Ending this week";
    return left < 28 * DAY ? "Ending in 1–4 weeks" : "Ending later";
  };
  return titles
    .map((title) => ({ title, events: events.filter((event) => titleOf(event) === title) }))
    .filter((group) => group.events.length > 0);
}

/** Timeline rows per game, without games that have no events. */
export const groupByGame = (events: readonly HourglassEvent[]) =>
  GAMES.map((game) => ({ game, events: events.filter((event) => event.game === game.id) })).filter(
    (group) => group.events.length > 0,
  );

export interface DayGroup {
  /** Midnight at the start of the day, in the visitor's timezone. */
  day: number;
  events: HourglassEvent[];
}

/** The phone's day list: each event on the visitor's day it ends, or starts if it's upcoming. */
export function groupByDay(events: readonly HourglassEvent[], now: number): DayGroup[] {
  const days = new Map<number, HourglassEvent[]>();
  for (const event of [...events].sort((a, b) => nextMoment(a, now) - nextMoment(b, now))) {
    const day = startOfLocalDay(nextMoment(event, now));
    days.set(day, [...(days.get(day) ?? []), event]);
  }
  return [...days].map(([day, dayEvents]) => ({ day, events: dayEvents }));
}
