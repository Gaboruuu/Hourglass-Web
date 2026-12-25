import { useCallback, useEffect, useState } from "react";
import { DAY, parseDay } from "@/domain/time";
import { readStorage, writeStorage } from "./storage";

export const DONE_KEY = "hourglass-done";

/** Keys look like "359@2026-12-28". Older ones can go, because that event or period is over in every region. */
const isCurrent = (key: unknown): key is string => {
  if (typeof key !== "string") return false;
  const end = parseDay(key.slice(key.lastIndexOf("@") + 1));
  return end !== null && end > Date.now() - 2 * DAY;
};

function parse(saved: string | null): ReadonlySet<string> {
  try {
    const keys: unknown = JSON.parse(saved ?? "[]");
    return new Set(Array.isArray(keys) ? keys.filter(isCurrent) : []);
  } catch {
    return new Set();
  }
}

/** The events the visitor marked as done, saved in their browser. */
export function useDone() {
  const [done, setDone] = useState(() => parse(readStorage(DONE_KEY)));

  // Another tab changed the list. Without this, the next click here would overwrite it
  useEffect(() => {
    const update = (change: StorageEvent) => {
      if (change.key === DONE_KEY) setDone(parse(change.newValue));
    };
    window.addEventListener("storage", update);
    return () => window.removeEventListener("storage", update);
  }, []);

  const toggleDone = useCallback(
    (key: string) => {
      const next = new Set(done);
      if (!next.delete(key)) next.add(key);
      setDone(next);
      writeStorage(DONE_KEY, JSON.stringify([...next]));
    },
    [done],
  );

  return { done, toggleDone };
}
