import { describe, expect, test } from "vitest";
import { makeEvent, NOW } from "@/test/makeEvent";
import { pickBanner } from "./priority";
import { summarize } from "./summary";
import { DAY } from "./time";
import type { HourglassEvent } from "./types";

const NONE = new Set<string>();
const main = makeEvent({ id: "main", end: NOW + 6 * DAY });
const side = makeEvent({ id: "side", kind: "side", end: NOW + 2 * DAY });
const reset = makeEvent({ id: "reset", kind: "recurring", end: NOW + DAY });
const laterMain = makeEvent({ id: "later-main", end: NOW + 20 * DAY });
const laterSide = makeEvent({ id: "later-side", kind: "side", end: NOW + 10 * DAY });
const upcoming = makeEvent({ id: "upcoming", start: NOW + DAY, end: NOW + 3 * DAY });

describe("banner", () => {
  const pick = (events: HourglassEvent[], done: ReadonlySet<string> = NONE) => pickBanner(events, done, NOW)?.id;

  test("follows the order: this week main, this week side, main, side, reset", () => {
    expect(pick([reset, side, main, laterSide, laterMain, upcoming])).toBe("main");
    expect(pick([reset, side, laterSide, laterMain])).toBe("side");
    expect(pick([reset, laterSide, laterMain])).toBe("later-main");
    expect(pick([reset, laterSide])).toBe("later-side");
    expect(pick([reset, upcoming])).toBe("reset");
    expect(pick([upcoming])).toBeUndefined();
  });

  test("skips done events", () => {
    expect(pick([side, main], new Set([main.key]))).toBe("side");
  });
});

describe("summary", () => {
  const read = (events: HourglassEvent[], done: ReadonlySet<string> = NONE) => {
    const { title, text } = summarize(events, done, NOW);
    return [title, text.map((part) => (typeof part === "string" ? part : part.name)).join("")];
  };

  test("names what ends first and what to start with", () => {
    expect(read([main, side, reset, laterMain])).toEqual([
      "3 events end this week",
      "Event reset resets first, in 1 day. Among limited events, start with Event main.",
    ]);
  });

  test("doesn't recommend the same event twice", () => {
    expect(read([main])).toEqual(["1 event ends this week", "Event main ends first, in 6 days."]);
  });

  test("says reset when only recurring events are left this week", () => {
    expect(read([reset])[0]).toBe("1 event resets this week");
    expect(read([reset, { ...reset, id: "b" }])[0]).toBe("2 events reset this week");
  });

  test("counts running daily login events", () => {
    expect(read([{ ...laterMain, dailyLogin: true }, { ...upcoming, dailyLogin: true }])).toEqual([
      "Nothing ends this week",
      "Event later-main ends first, in 20 days. You also have 1 daily login event running.",
    ]);
  });

  test("has a message when nothing is left or found", () => {
    expect(read([main, upcoming], new Set([main.key]))[0]).toBe("All caught up");
    expect(read([main, upcoming], new Set([main.key]))[1]).toContain("more events are on the way");
    expect(read([main], new Set([main.key]))[1]).toBe("Nothing is left to do.");
    expect(read([])[0]).toBe("No events found");
  });
});
