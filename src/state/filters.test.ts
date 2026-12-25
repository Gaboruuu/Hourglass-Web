import { expect, test } from "vitest";
import { type Filters, NO_FILTERS } from "@/domain/filters";
import { readAddress, writeAddress } from "./filters";

test("an address without filters is empty", () => {
  expect(writeAddress(NO_FILTERS, "cards")).toBe("");
  expect(readAddress(new URLSearchParams(""))).toEqual({ filters: NO_FILTERS, view: "cards" });
});

test("everything written to the address is read back the same", () => {
  const filters: Filters = {
    games: ["gi", "wuwa"],
    events: true,
    recurring: true,
    dailyLogin: true,
    query: "a & b = “é”",
  };
  expect(readAddress(new URLSearchParams(writeAddress(filters, "timeline")))).toEqual({ filters, view: "timeline" });
});

test("ignores unknown and repeated values", () => {
  const params = new URLSearchParams("game=gi&game=gi&game=pgr&show=everything&daily=yes&view=list");
  expect(readAddress(params)).toEqual({ filters: { ...NO_FILTERS, games: ["gi"] }, view: "cards" });
});
