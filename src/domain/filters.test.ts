import { expect, test } from "vitest";
import { at, makeEvent, NOW, TIMEZONE } from "@/test/makeEvent";
import { countByGame, filterEvents, type Filters, groupByDay, groupByDeadline, groupByGame, NO_FILTERS } from "./filters";
import { DAY } from "./time";

const events = [
  makeEvent({ id: "abyss", name: "Spiral Abyss", kind: "recurring" }),
  makeEvent({ id: "login", name: "Winter Gifts", dailyLogin: true }),
  makeEvent({ id: "rail", name: "Pure Fiction", game: "hsr", kind: "recurring" }),
  makeEvent({ id: "side", name: "Side Story", game: "hsr", kind: "side" }),
];
const ids = (changes: Partial<Filters>) => filterEvents(events, { ...NO_FILTERS, ...changes }).map(({ id }) => id);

test("shows both types when neither or both are selected", () => {
  expect(ids({})).toHaveLength(4);
  expect(ids({ events: true, recurring: true })).toHaveLength(4);
  expect(ids({ events: true })).toEqual(["login", "side"]);
  expect(ids({ recurring: true })).toEqual(["abyss", "rail"]);
});

test("combines filters", () => {
  expect(ids({ games: ["hsr"] })).toEqual(["rail", "side"]);
  expect(ids({ games: ["gi", "hsr"], events: true })).toEqual(["login", "side"]);
  expect(ids({ dailyLogin: true })).toEqual(["login"]);
  expect(ids({ dailyLogin: true, games: ["hsr"] })).toEqual([]);
});

test("searches event and game names", () => {
  expect(ids({ query: "  spiral " })).toEqual(["abyss"]);
  expect(ids({ query: "STAR RAIL" })).toEqual(["rail", "side"]);
});

test("the numbers next to the games ignore the game choice", () => {
  const counts = countByGame(events, { ...NO_FILTERS, games: ["gi"], recurring: true });
  expect(counts).toEqual({ gi: 1, hsr: 1, zzz: 0, wuwa: 0, hi3: 0 });
});

test("groups cards by deadline, with done events last", () => {
  const list = [
    makeEvent({ id: "week", end: NOW + 7 * DAY - 1 }),
    makeEvent({ id: "month", end: NOW + 7 * DAY }),
    makeEvent({ id: "later", end: NOW + 28 * DAY }),
    makeEvent({ id: "next", start: NOW + 1, end: NOW + 2 * DAY }),
    makeEvent({ id: "done", end: NOW + DAY }),
  ];
  const groups = groupByDeadline(list, new Set(["done@key"]), NOW);
  expect(groups.map((group) => [group.title, group.events.map(({ id }) => id)])).toEqual([
    ["Ending this week", ["week"]],
    ["Ending in 1–4 weeks", ["month"]],
    ["Ending later", ["later"]],
    ["Upcoming", ["next"]],
    ["Done", ["done"]],
  ]);
  expect(groupByDeadline([], new Set(), NOW)).toEqual([]);
});

test("groups the timeline by game, without empty games", () => {
  expect(groupByGame(events).map(({ game, events }) => [game.id, events.length])).toEqual([
    ["gi", 2],
    ["hsr", 2],
  ]);
});

test("the day list uses the visitor's day, and the start of upcoming events", () => {
  const ending = makeEvent({ id: "ending", end: at("2026-12-28T20:00Z") });
  const starting = makeEvent({ id: "starting", start: at("2026-12-29T03:00Z"), end: at("2027-01-20T03:00Z") });
  const groups = groupByDay([starting, ending], NOW).map(({ day, events }) => [
    new Date(day).toLocaleDateString("en-GB", { day: "numeric", month: "numeric" }),
    events.map(({ id }) => id),
  ]);
  const expected = {
    "Europe/Bucharest": [["28/12", ["ending"]], ["29/12", ["starting"]]],
    "America/New_York": [["28/12", ["ending", "starting"]]],
    "Asia/Tokyo": [["29/12", ["ending", "starting"]]],
  };
  expect(groups).toEqual(expected[TIMEZONE]);
});
