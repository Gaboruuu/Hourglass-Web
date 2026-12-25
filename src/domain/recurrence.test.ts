import { describe, expect, test } from "vitest";
import { RECURRING_EVENTS } from "@/data/recurring";
import { at, NOW } from "@/test/makeEvent";
import { currentPeriod } from "./recurrence";
import { DAY, HOUR } from "./time";
import type { Region } from "./types";

const REGION_IDS: Region[] = ["europe", "america", "asia"];

function period(id: string, region: Region, now: number) {
  const event = RECURRING_EVENTS.find((recurring) => recurring.id === id);
  if (!event) throw new Error(`No recurring event ${id}`);
  const { start, end } = currentPeriod(event.schedule, region, now);
  const short = (time: number) => new Date(time).toISOString().slice(0, 16) + "Z";
  return [short(start), short(end)];
}

test.each([
  ["spiral-abyss", "2026-12-16T03:00Z", "2027-01-16T03:00Z"],
  ["imaginarium-theater", "2026-12-01T03:00Z", "2027-01-01T03:00Z"],
  ["memory-of-chaos", "2026-12-21T03:00Z", "2027-02-01T03:00Z"],
  ["pure-fiction", "2026-12-07T03:00Z", "2027-01-18T03:00Z"],
  ["apocalyptic-shadow", "2026-11-23T03:00Z", "2027-01-04T03:00Z"],
  ["anomaly-arbitration", "2026-11-17T03:00Z", "2026-12-29T03:00Z"],
  ["shiyu-defense", "2026-12-25T03:00Z", "2027-01-08T03:00Z"],
  ["tower-of-adversity", "2026-12-07T03:00Z", "2027-01-04T03:00Z"],
  ["whimpering-wastes", "2026-12-21T03:00Z", "2027-01-18T03:00Z"],
  ["elysia-realm", "2026-12-21T03:00Z", "2026-12-28T03:00Z"],
  ["superstring-dimension", "2026-12-25T14:00Z", "2026-12-27T21:00Z"],
])("%s on 25 December 2026 in Europe", (id, start, end) => {
  expect(period(id, "europe", NOW)).toEqual([start, end]);
});

test("each region has its own reset", () => {
  expect(period("elysia-realm", "america", NOW)).toEqual(["2026-12-21T09:00Z", "2026-12-28T09:00Z"]);
  expect(period("elysia-realm", "asia", NOW)).toEqual(["2026-12-20T20:00Z", "2026-12-27T20:00Z"]);
});

test.each([
  ["europe", "2026-12-28T03:00Z"],
  ["america", "2026-12-28T09:00Z"],
  ["asia", "2026-12-27T20:00Z"],
] as const)("a new period starts exactly at the reset in %s", (region, reset) => {
  expect(period("elysia-realm", region, at(reset) - 1)[1]).toBe(reset);
  expect(period("elysia-realm", region, at(reset))[0]).toBe(reset);
});

test("monthly events cross the year and short months", () => {
  expect(period("imaginarium-theater", "europe", at("2027-01-01T02:59Z"))[1]).toBe("2027-01-01T03:00Z");
  expect(period("imaginarium-theater", "europe", at("2027-01-01T03:00Z"))[1]).toBe("2027-02-01T03:00Z");
  expect(period("spiral-abyss", "europe", at("2028-02-29T12:00Z"))).toEqual(["2028-02-16T03:00Z", "2028-03-16T03:00Z"]);
  // The 1st in Asia starts while it's still the 31st in UTC
  expect(period("imaginarium-theater", "asia", at("2026-12-31T20:00Z"))[0]).toBe("2026-12-31T20:00Z");
});

test("a cycle that hasn't begun yet shows its first period", () => {
  const schedule = { type: "cycle", firstDay: "2027-02-01", days: 14 } as const;
  expect(currentPeriod(schedule, "europe", NOW)).toEqual({ start: at("2027-02-01T03:00Z"), end: at("2027-02-15T03:00Z") });
});

describe("Superstring Dimension", () => {
  test.each([
    ["Monday before it opens", "2026-12-28T13:59Z", "2026-12-28T14:00Z", "2026-12-30T21:00Z"],
    ["Tuesday, open", "2026-12-29T12:00Z", "2026-12-28T14:00Z", "2026-12-30T21:00Z"],
    ["Wednesday, the moment it closes", "2026-12-30T21:00Z", "2027-01-01T14:00Z", "2027-01-03T21:00Z"],
    ["Thursday, closed", "2026-12-31T12:00Z", "2027-01-01T14:00Z", "2027-01-03T21:00Z"],
    ["Sunday, open since Friday", "2026-12-27T12:00Z", "2026-12-25T14:00Z", "2026-12-27T21:00Z"],
    ["Sunday, after it closes", "2026-12-27T22:00Z", "2026-12-28T14:00Z", "2026-12-30T21:00Z"],
  ])("%s", (_, now, start, end) => {
    expect(period("superstring-dimension", "europe", at(now))).toEqual([start, end]);
  });

  test("uses the server's hours in other regions", () => {
    expect(period("superstring-dimension", "america", NOW)).toEqual(["2026-12-25T20:00Z", "2026-12-28T03:00Z"]);
    expect(period("superstring-dimension", "asia", NOW)).toEqual(["2026-12-25T07:00Z", "2026-12-27T14:00Z"]);
  });
});

test("every hour of 14 months has a valid period, without gaps for events that are always open", () => {
  const problems: string[] = [];
  for (const { id, schedule } of RECURRING_EVENTS) {
    for (const region of REGION_IDS) {
      for (let now = NOW; now < NOW + 425 * DAY; now += HOUR) {
        const { start, end } = currentPeriod(schedule, region, now);
        const next = currentPeriod(schedule, region, end);
        const open = schedule.type === "windows" || (start <= now && next.start === end);
        if (!(start < end && end > now && next.start >= end && open)) problems.push(`${id} ${region} ${now}`);
      }
    }
  }
  expect(problems).toEqual([]);
});
