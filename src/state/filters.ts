import { useMemo } from "react";
import { createSearchParams, useLocation, useNavigate } from "react-router";
import { GAMES } from "@/data/games";
import type { Filters } from "@/domain/filters";
import { useOpenedFrom } from "./navigation";

export type View = "cards" | "timeline";

/** Reads "?game=gi&game=hsr&show=recurring&daily=1&q=abyss&view=timeline". Unknown values are ignored. */
export function readAddress(params: URLSearchParams): { filters: Filters; view: View } {
  const games = params.getAll("game");
  const show = params.getAll("show");
  return {
    filters: {
      games: GAMES.map((game) => game.id).filter((id) => games.includes(id)),
      events: show.includes("events"),
      recurring: show.includes("recurring"),
      dailyLogin: params.get("daily") === "1",
      query: params.get("q") ?? "",
    },
    view: params.get("view") === "timeline" ? "timeline" : "cards",
  };
}

/** Leaves out everything that isn't set, so the unfiltered page has a clean address. */
export function writeAddress(filters: Filters, view: View): string {
  const show = [...(filters.events ? ["events"] : []), ...(filters.recurring ? ["recurring"] : [])];
  return createSearchParams({
    game: [...filters.games],
    show,
    ...(filters.dailyLogin && { daily: "1" }),
    ...(filters.query.trim() && { q: filters.query }),
    ...(view === "timeline" && { view }),
  }).toString();
}

/**
 * The filters and view live in the address, so a filtered page can be reloaded and shared.
 * On a details page they are the ones of the list it was opened from, and changing one goes back to the list.
 */
export function useFilters() {
  const { pathname, search } = useLocation();
  const onList = pathname === "/";
  const openedFrom = useOpenedFrom();
  const navigate = useNavigate();
  const list = onList ? search : (openedFrom?.list ?? "");
  const { filters, view } = useMemo(() => readAddress(new URLSearchParams(list)), [list]);

  // Replaces the address, so Back leaves the page instead of undoing filters one by one
  const go = (nextFilters: Filters, nextView: View) =>
    void navigate({ pathname: "/", search: writeAddress(nextFilters, nextView) }, { replace: onList });

  return {
    filters,
    view,
    setFilters: (changes: Partial<Filters>) => go({ ...filters, ...changes }, view),
    setView: (next: View) => go(filters, next),
  };
}
