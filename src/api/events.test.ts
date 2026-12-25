import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { makeApiEvent, respond } from "@/test/makeApiEvent";
import { CACHE_KEY, fetchEvent, fetchEvents, parseEvents, readSavedEvents, saveEvents } from "./events";

describe("fetchEvents", () => {
  const load = (signal = new AbortController().signal) => fetchEvents(signal);
  const mockFetch = () => {
    const fetchMock = vi.fn<() => Promise<Response>>();
    vi.stubGlobal("fetch", fetchMock);
    return fetchMock;
  };

  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
  });

  test("loads the list", async () => {
    const fetchMock = mockFetch().mockImplementation(respond([makeApiEvent()]));
    await expect(load()).resolves.toEqual([makeApiEvent()]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  test.each([
    ["a server error", respond({}, 500)],
    ["a lost connection", () => Promise.reject(new TypeError("Failed to fetch"))],
  ])("tries once more after %s", async (_, failure) => {
    const fetchMock = mockFetch().mockImplementationOnce(failure).mockImplementation(respond([makeApiEvent()]));
    const result = load();
    await vi.runAllTimersAsync();
    await expect(result).resolves.toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  test("gives up after the second failure", async () => {
    const fetchMock = mockFetch().mockImplementation(respond({}, 503));
    const result = expect(load()).rejects.toThrow("503");
    await vi.runAllTimersAsync();
    await result;
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  test.each([
    ["too many requests", respond({}, 429)],
    ["an unknown format", respond([{ hello: 1 }])],
    ["a timeout", () => Promise.reject(new DOMException("Timed out", "TimeoutError"))],
  ])("doesn't try again after %s", async (_, failure) => {
    const fetchMock = mockFetch().mockImplementation(failure);
    const result = expect(load()).rejects.toThrow();
    await vi.runAllTimersAsync();
    await result;
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

test("skips invalid events and keeps the rest, without unused fields", () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  const event = { ...makeApiEvent(), game_name: "Genshin Impact" };
  expect(parseEvents([null, "x", { event_id: "1" }, event])).toEqual([makeApiEvent()]);
  expect(warn).toHaveBeenCalledWith("Skipped 3 invalid events");
});

test("rejects something that isn't an event list", () => {
  expect(() => parseEvents({ message: "hi" })).toThrow();
  expect(() => parseEvents([{ hello: 1 }])).toThrow();
  expect(parseEvents([])).toEqual([]);
});

describe("saved list", () => {
  test("can be read back", () => {
    const saved = { savedAt: 123, events: [makeApiEvent()] };
    saveEvents(saved);
    expect(readSavedEvents()).toEqual(saved);
  });

  test.each(["not json", "null", "[]", '{"savedAt":1}', '{"savedAt":"x","events":[]}'])("ignores %s", (value) => {
    localStorage.setItem(CACHE_KEY, value);
    expect(readSavedEvents()).toBeNull();
  });

  test("works without storage", () => {
    const blocked = () => {
      throw new Error("blocked");
    };
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(blocked);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);
    expect(readSavedEvents()).toBeNull();
    expect(() => saveEvents({ savedAt: 1, events: [] })).not.toThrow();
  });
});

describe("fetchEvent", () => {
  const { signal } = new AbortController();

  test("loads one event", async () => {
    const fetchMock = vi.fn<(url: string) => Promise<Response>>(respond(makeApiEvent()));
    vi.stubGlobal("fetch", fetchMock);
    await expect(fetchEvent("359", signal)).resolves.toEqual(makeApiEvent());
    expect(fetchMock.mock.calls[0]?.[0]).toMatch(/\/api\/events\/id\/359$/);
  });

  test("is null when it doesn't exist, and an error when the backend has a problem", async () => {
    vi.stubGlobal("fetch", respond({}, 404));
    await expect(fetchEvent("1", signal)).resolves.toBeNull();
    vi.stubGlobal("fetch", respond({}, 429));
    await expect(fetchEvent("1", signal)).rejects.toThrow("429");
  });
});
