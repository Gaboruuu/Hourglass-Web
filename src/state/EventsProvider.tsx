import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { fetchEvents, readSavedEvents, saveEvents } from "@/api/events";
import { MINUTE } from "@/domain/time";
import { EventsContext, type EventsState } from "./events";

const WAKING_AFTER = 5_000;
const REFRESH_AFTER = 30 * MINUTE;

/** Shows the list from the last visit at once and loads a new one in the background. */
export function EventsProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState(readSavedEvents);
  const [status, setStatus] = useState<EventsState["status"]>("loading");
  const running = useRef<AbortController | null>(null);
  const loadedAt = useRef(0);

  const load = useCallback(() => {
    if (running.current) return;
    const controller = new AbortController();
    running.current = controller;
    const waking = setTimeout(() => setStatus("waking"), WAKING_AFTER);

    fetchEvents(controller.signal)
      .then((events) => {
        if (controller.signal.aborted) return;
        const next = { savedAt: Date.now(), events };
        loadedAt.current = next.savedAt;
        saveEvents(next);
        setSaved(next);
        setStatus("ready");
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error("Couldn't load the events", error);
        setStatus("failed");
      })
      .finally(() => {
        clearTimeout(waking);
        if (running.current === controller) running.current = null;
      });
  }, []);

  const reload = useCallback(() => {
    if (running.current) return;
    setStatus("loading");
    load();
  }, [load]);

  useEffect(() => {
    load();
    return () => {
      running.current?.abort();
      running.current = null;
    };
  }, [load]);

  // A tab can stay open for days. After a failed load, loadedAt is old too, so these also try again
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible" && Date.now() - loadedAt.current >= REFRESH_AFTER) reload();
    };
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("online", refresh);
    return () => {
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("online", refresh);
    };
  }, [reload]);

  return <EventsContext value={{ saved, status, reload }}>{children}</EventsContext>;
}
