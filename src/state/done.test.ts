import { act, renderHook } from "@testing-library/react";
import { expect, test } from "vitest";
import { DAY } from "@/domain/time";
import { DONE_KEY, useDone } from "./done";

const keyInDays = (id: string, days: number) => `${id}@${new Date(Date.now() + days * DAY).toISOString().slice(0, 10)}`;
const saved = () => JSON.parse(localStorage.getItem(DONE_KEY) ?? "null") as unknown;

test("saves and removes a key", () => {
  const key = keyInDays("1", 3);
  const { result } = renderHook(useDone);
  act(() => result.current.toggleDone(key));
  expect(result.current.done.has(key)).toBe(true);
  expect(saved()).toEqual([key]);
  act(() => result.current.toggleDone(key));
  expect(result.current.done.size).toBe(0);
  expect(saved()).toEqual([]);
});

test("forgets events that are long over, and ignores broken data", () => {
  const current = keyInDays("spiral-abyss", 3);
  localStorage.setItem(DONE_KEY, JSON.stringify([current, keyInDays("old", -5), "no-date", 7, null]));
  expect([...renderHook(useDone).result.current.done]).toEqual([current]);
  for (const broken of ["{", "null", '"text"', "{}"]) {
    localStorage.setItem(DONE_KEY, broken);
    expect(renderHook(useDone).result.current.done.size).toBe(0);
  }
});

test("follows changes from another tab", () => {
  const key = keyInDays("1", 3);
  const { result } = renderHook(useDone);
  act(() => {
    window.dispatchEvent(new StorageEvent("storage", { key: DONE_KEY, newValue: JSON.stringify([key]) }));
  });
  expect([...result.current.done]).toEqual([key]);
});
