import { useState } from "react";
import { REGIONS } from "@/domain/time";
import type { Region } from "@/domain/types";
import { readStorage, writeStorage } from "./storage";

export const REGION_KEY = "hourglass-region";
export const SIDEBAR_KEY = "hourglass-sidebar";
export const GROUP_KEY = "hourglass-group";

const isRegion = (value: string | null): value is Region => value !== null && Object.hasOwn(REGIONS, value);

export function useRegion() {
  const [region, setRegion] = useState<Region>(() => {
    const saved = readStorage(REGION_KEY);
    return isRegion(saved) ? saved : "europe";
  });

  return [
    region,
    (next: Region) => {
      setRegion(next);
      writeStorage(REGION_KEY, next);
    },
  ] as const;
}

export function useSidebarCollapsed() {
  const [collapsed, setCollapsed] = useState(() => readStorage(SIDEBAR_KEY) === "collapsed");

  return [
    collapsed,
    (next: boolean) => {
      setCollapsed(next);
      writeStorage(SIDEBAR_KEY, next ? "collapsed" : "full");
    },
  ] as const;
}

export function useGroupByGame() {
  const [grouped, setGrouped] = useState(() => readStorage(GROUP_KEY) === "game");

  return [
    grouped,
    (next: boolean) => {
      setGrouped(next);
      writeStorage(GROUP_KEY, next ? "game" : "none");
    },
  ] as const;
}
