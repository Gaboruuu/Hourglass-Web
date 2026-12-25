import { type EventGroup, groupByDeadline } from "./filters";
import { openEvents, pickBanner } from "./priority";
import type { HourglassEvent } from "./types";

export interface CardLayout {
  banner: HourglassEvent | undefined;
  /** The next deadlines beside the banner. */
  next: HourglassEvent[];
  /** Everything else, so no event is on the page twice. */
  groups: EventGroup[];
}

const NEXT_COUNT = 4;

export function arrangeCards(
  events: readonly HourglassEvent[],
  done: ReadonlySet<string>,
  now: number,
): CardLayout {
  const banner = pickBanner(events, done, now);
  const next = openEvents(events, done, now)
    .filter((event) => event !== banner)
    .slice(0, NEXT_COUNT);
  const rest = events.filter((event) => event !== banner && !next.includes(event));
  return { banner, next, groups: groupByDeadline(rest, done, now) };
}

/** For the bottom of a details page: the next deadlines of the same game. */
export const moreFromGame = (
  events: readonly HourglassEvent[],
  event: HourglassEvent,
  done: ReadonlySet<string>,
  now: number,
) =>
  openEvents(events, done, now)
    .filter((other) => other.game === event.game && other.id !== event.id)
    .slice(0, 3);
