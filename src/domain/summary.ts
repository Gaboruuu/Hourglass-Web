import { openEvents, pickBanner } from "./priority";
import { DAY, formatTimeLeft, hasStarted } from "./time";
import type { HourglassEvent } from "./types";

export interface Summary {
  title: string;
  /** Text and events in reading order. The page shows each event as a link. */
  text: (string | HourglassEvent)[];
}

/** The sentence at the top of the page, for the events left after filtering. */
export function summarize(events: readonly HourglassEvent[], done: ReadonlySet<string>, now: number): Summary {
  const open = openEvents(events, done, now);
  const first = open[0];

  if (!first) {
    if (!events.length) return { title: "No events found", text: ["Try changing the filters to see more events."] };
    const upcoming = events.some((event) => !hasStarted(event, now));
    return {
      title: "All caught up",
      text: [upcoming ? "Nothing is left to do right now, but more events are on the way." : "Nothing is left to do."],
    };
  }

  const verb = first.kind === "recurring" ? "resets" : "ends";
  const text: Summary["text"] = [first, ` ${verb} first, in ${formatTimeLeft(first.end - now)}.`];

  const banner = pickBanner(events, done, now);
  if (banner && banner !== first) text.push(" Among limited events, start with ", banner, ".");

  const daily = open.filter((event) => event.dailyLogin).length;
  if (daily) text.push(` You also have ${daily} daily login ${daily === 1 ? "event" : "events"} running.`);

  return { title: weekTitle(open.filter((event) => event.end - now < 7 * DAY)), text };
}

function weekTitle(thisWeek: HourglassEvent[]): string {
  if (!thisWeek.length) return "Nothing ends this week";
  const one = thisWeek.length === 1;
  const verb = thisWeek.every((event) => event.kind === "recurring") ? "reset" : "end";
  return `${thisWeek.length} ${one ? "event" : "events"} ${verb}${one ? "s" : ""} this week`;
}
