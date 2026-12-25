import { expect, test } from "vitest";
import { at, NOW } from "@/test/makeEvent";
import { buildEvents, fromApi, recurringEvents } from "./events";
import type { ApiEvent } from "./types";

const api = (changes: Partial<ApiEvent> = {}): ApiEvent => ({
  event_id: 359,
  game_id: 4,
  event_name: " Test Event ",
  event_type: "main",
  start_date: "2026-12-20",
  expiry_date: "2027-01-10",
  daily_login: 1,
  background_url: "https://example.com/a.webp",
  ...changes,
});

test("turns an API event into a site event", () => {
  expect(fromApi(api(), "europe")).toEqual({
    id: "359",
    key: "359@2027-01-10",
    game: "gi",
    name: "Test Event",
    kind: "main",
    start: at("2026-12-20T03:00Z"),
    end: at("2027-01-10T03:00Z"),
    dailyLogin: true,
    picture: "https://example.com/a.webp",
  });
});

test.each([
  ["another type", { event_type: "banner" }],
  ["an unknown game", { game_id: 99 }],
  ["a broken date", { expiry_date: "soon" }],
  ["an end before the start", { expiry_date: "2026-12-01" }],
])("skips an event with %s", (_, changes) => {
  expect(fromApi(api(changes), "europe")).toBeNull();
});

test("ignores a picture that isn't an https address", () => {
  expect(fromApi(api({ background_url: "http://example.com/a.webp" }), "europe")?.picture).toBeNull();
  expect(fromApi(api({ background_url: null }), "europe")?.picture).toBeNull();
});

test("keeps an event until its reset, not until midnight", () => {
  const ids = (now: string) => buildEvents([api({ expiry_date: "2026-12-26" })], "america", at(now)).map(({ id }) => id);
  expect(ids("2026-12-26T08:59Z")).toContain("359");
  expect(ids("2026-12-26T09:00Z")).not.toContain("359");
});

test("sorts limited and recurring events by end", () => {
  const events = buildEvents([api()], "europe", NOW);
  expect(events).toHaveLength(12);
  expect(events.map(({ end }) => end)).toEqual(events.map(({ end }) => end).sort((a, b) => a - b));
});

test("the done key changes after a reset, but not with the region", () => {
  const key = (region: "europe" | "asia", now: number) =>
    recurringEvents(region, now).find(({ id }) => id === "elysia-realm")?.key;
  expect(key("europe", NOW)).toBe("elysia-realm@2026-12-28");
  expect(key("asia", NOW)).toBe("elysia-realm@2026-12-28");
  expect(key("europe", at("2026-12-28T03:00Z"))).toBe("elysia-realm@2027-01-04");
  expect(fromApi(api(), "asia")?.key).toBe(fromApi(api(), "america")?.key);
});
