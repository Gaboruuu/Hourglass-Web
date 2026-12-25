import { useState } from "react";
import { REGIONS } from "@/domain/time";
import type { Region } from "@/domain/types";

export const REGION_KEY = "hourglass-region";
export const SIDEBAR_KEY = "hourglass-sidebar";

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage blocked: the choice still works until the page is closed
  }
}

const isRegion = (value: string | null): value is Region => value !== null && Object.hasOwn(REGIONS, value);

export function useRegion() {
  const [region, setRegion] = useState<Region>(() => {
    const saved = read(REGION_KEY);
    return isRegion(saved) ? saved : "europe";
  });

  return [
    region,
    (next: Region) => {
      setRegion(next);
      save(REGION_KEY, next);
    },
  ] as const;
}

export function useSidebarCollapsed() {
  const [collapsed, setCollapsed] = useState(() => read(SIDEBAR_KEY) === "collapsed");

  return [
    collapsed,
    (next: boolean) => {
      setCollapsed(next);
      save(SIDEBAR_KEY, next ? "collapsed" : "full");
    },
  ] as const;
}
