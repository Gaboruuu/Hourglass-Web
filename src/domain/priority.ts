import { DAY, hasStarted } from "./time";
import type { HourglassEvent } from "./types";

/** Events the visitor can still do something about, soonest end first. */
export const openEvents = (events: readonly HourglassEvent[], done: ReadonlySet<string>, now: number) =>
  events.filter((event) => hasStarted(event, now) && !done.has(event.key)).sort((a, b) => a.end - b.end);

/**
 * The event in the banner. This is the only place with this rule, because it will later use rewards.
 * For now: limited events ending within 7 days (main before side), then the next main event,
 * then the next side event, then the next reset.
 */
export function pickBanner(
  events: readonly HourglassEvent[],
  done: ReadonlySet<string>,
  now: number,
): HourglassEvent | undefined {
  const open = openEvents(events, done, now);
  const limited = open.filter((event) => event.kind !== "recurring");
  const thisWeek = limited.filter((event) => event.end - now < 7 * DAY);
  const mainFirst = (list: HourglassEvent[]) => list.find((event) => event.kind === "main") ?? list[0];
  return mainFirst(thisWeek) ?? mainFirst(limited) ?? open[0];
}
