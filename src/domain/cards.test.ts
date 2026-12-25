import { expect, test } from "vitest";
import { makeEvent, NOW } from "@/test/makeEvent";
import { arrangeCards, moreFromGame } from "./cards";
import { DAY } from "./time";

const list = [1, 2, 3, 4, 5, 6].map((days) =>
  makeEvent({ id: `day${days}`, kind: days === 3 ? "main" : "side", end: NOW + days * DAY }),
);
const upcoming = makeEvent({ id: "upcoming", start: NOW + 1, end: NOW + 9 * DAY });
const ids = (events: { id: string }[]) => events.map(({ id }) => id);

test("shows the banner, then the next four deadlines, then the rest", () => {
  const { banner, next, groups } = arrangeCards([...list, upcoming], new Set(), NOW);
  expect(banner?.id).toBe("day3");
  expect(ids(next)).toEqual(["day1", "day2", "day4", "day5"]);
  expect(groups.map((group) => [group.title, ids(group.events)])).toEqual([
    ["Ending this week", ["day6"]],
    ["Upcoming", ["upcoming"]],
  ]);
});

test("a done event leaves the banner and the deadlines, and the next ones move up", () => {
  const { banner, next, groups } = arrangeCards(list, new Set(["day3@key", "day1@key"]), NOW);
  expect(banner?.id).toBe("day2");
  expect(ids(next)).toEqual(["day4", "day5", "day6"]);
  expect(groups.map((group) => [group.title, ids(group.events)])).toEqual([["Done", ["day1", "day3"]]]);
});

test("has no banner when nothing is left to do", () => {
  expect(arrangeCards([], new Set(), NOW)).toEqual({ banner: undefined, next: [], groups: [] });
  expect(arrangeCards([upcoming], new Set(), NOW).banner).toBeUndefined();
});

test("shows three more events of the same game that still can be done", () => {
  const others = [makeEvent({ id: "other", game: "hsr", end: NOW + 1 }), upcoming];
  const more = moreFromGame([...others, ...list], list[0]!, new Set(["day2@key"]), NOW);
  expect(ids(more)).toEqual(["day3", "day4", "day5"]);
});
