import { describe, expect, test } from "vitest";
import { at, makeEvent, NOW, TIMEZONE } from "@/test/makeEvent";
import {
  DAY,
  formatCountdown,
  formatDateTime,
  formatDay,
  formatTimeLeft,
  HOUR,
  MINUTE,
  parseDay,
  RESET_HOUR,
  serverDate,
  serverTime,
  startOfLocalDay,
  urgency,
} from "./time";

test("the test run really uses the visitor's timezone", () => {
  const winterOffsets = { "Europe/Bucharest": -120, "America/New_York": 300, "Asia/Tokyo": -540 };
  expect(new Date(NOW).getTimezoneOffset()).toBe(winterOffsets[TIMEZONE]);
});

test("parses real dates only", () => {
  expect(parseDay("2026-12-25")).toBe(at("2026-12-25T00:00Z"));
  expect(parseDay("2028-02-29")).toBe(at("2028-02-29T00:00Z"));
  for (const bad of ["2026-02-30", "2027-02-29", "2026-13-01", "2026-1-5", "2026-12-25T00:00Z", ""]) {
    expect(parseDay(bad), bad).toBeNull();
  }
});

test.each([
  ["europe", "2026-12-25T03:00Z"],
  ["america", "2026-12-25T09:00Z"],
  ["asia", "2026-12-24T20:00Z"],
] as const)("resets at 04:00 server time in %s", (region, expected) => {
  const reset = serverTime(at("2026-12-25T00:00Z"), RESET_HOUR, region);
  expect(reset).toBe(at(expected));
  expect(serverDate(reset, region)).toBe("2026-12-25");
});

test("server times don't move with daylight saving", () => {
  expect(serverTime(at("2026-07-10T00:00Z"), RESET_HOUR, "europe")).toBe(at("2026-07-10T03:00Z"));
  expect(serverTime(at("2026-07-10T00:00Z"), RESET_HOUR, "america")).toBe(at("2026-07-10T09:00Z"));
});

test("formats countdowns", () => {
  const left = 3 * DAY + 4 * HOUR + 5 * MINUTE + 6000;
  expect(formatCountdown(left)).toBe("3d 4h");
  expect(formatCountdown(left, true)).toBe("3d 4h 5m 6s");
  expect(formatCountdown(4 * HOUR + 5 * MINUTE)).toBe("4h 5m");
  expect(formatCountdown(4 * HOUR + 5 * MINUTE, true)).toBe("4h 5m 0s");
  expect(formatCountdown(-1000, true)).toBe("0h 0m 0s");
});

test("formats the time left in words", () => {
  expect(formatTimeLeft(2 * DAY + 23 * HOUR)).toBe("2 days");
  expect(formatTimeLeft(DAY)).toBe("1 day");
  expect(formatTimeLeft(DAY - 1)).toBe("23 hours");
  expect(formatTimeLeft(5 * MINUTE)).toBe("5 minutes");
  expect(formatTimeLeft(10)).toBe("1 minute");
});

test("is urgent below 3 days and soon below 7, but never before the start", () => {
  const ending = (left: number) => urgency(makeEvent({ end: NOW + left }), NOW);
  expect(ending(3 * DAY - 1)).toBe("urgent");
  expect(ending(3 * DAY)).toBe("soon");
  expect(ending(7 * DAY - 1)).toBe("soon");
  expect(ending(7 * DAY)).toBe("none");
  expect(urgency(makeEvent({ start: NOW + 1, end: NOW + DAY }), NOW)).toBe("none");
});

describe("in the visitor's timezone", () => {
  test("shows the day and time", () => {
    // 20:00 UTC is still the 24th in Bucharest and New York, and already the 25th in Tokyo
    const reset = at("2026-12-24T20:00Z");
    const day = { "Europe/Bucharest": "24 Dec", "America/New_York": "24 Dec", "Asia/Tokyo": "25 Dec" };
    const hour = { "Europe/Bucharest": "22:00", "America/New_York": "15:00", "Asia/Tokyo": "05:00" };
    expect(formatDay(reset)).toBe(day[TIMEZONE]);
    expect(formatDateTime(reset)).toContain(hour[TIMEZONE]);
    expect(formatDateTime(reset)).toContain(day[TIMEZONE]);
  });

  test("finds the start of the day, also when the clocks change", () => {
    const expected = {
      // Clocks go forward at 03:00 on 28 March 2027
      "Europe/Bucharest": ["2027-03-28T12:00Z", "2027-03-27T22:00Z"],
      // Clocks go forward at 02:00 on 14 March 2027
      "America/New_York": ["2027-03-14T12:00Z", "2027-03-14T05:00Z"],
      "Asia/Tokyo": ["2027-03-14T12:00Z", "2027-03-13T15:00Z"],
    } as const;
    const [time, start] = expected[TIMEZONE];
    expect(startOfLocalDay(at(time))).toBe(at(start));
  });
});
