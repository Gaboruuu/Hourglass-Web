import { useCallback, useEffect, useState } from "react";
import { fetchEvent } from "@/api/events";
import { fromApi } from "@/domain/events";
import type { ApiEvent, HourglassEvent } from "@/domain/types";
import { useEvents } from "./events";
import { usePageData } from "./page";

interface Answer {
  id: string;
  /** Null when the backend doesn't have it. */
  event: ApiEvent | null | "failed";
}

export interface EventState {
  event: HourglassEvent | null;
  /** "waiting" is for the list, which LoadStatus talks about. */
  status: "found" | "missing" | "waiting" | "loading" | "failed";
  retry: () => void;
}

/** One event by the id in the address. Asks the backend for events that aren't in the list, such as old ones. */
export function useEvent(id: string): EventState {
  const { saved } = useEvents();
  const { events, region } = usePageData();
  const [answer, setAnswer] = useState<Answer | null>(null);
  const retry = useCallback(() => setAnswer(null), []);

  const current = events?.find((event) => event.id === id);
  const listed = saved?.events.find((event) => String(event.event_id) === id);
  const own = answer?.id === id ? answer.event : undefined;
  // Recurring events have a name as id and are never in the backend
  const ask = saved !== null && !current && !listed && own === undefined && /^\d+$/.test(id);

  useEffect(() => {
    if (!ask) return;
    const controller = new AbortController();
    fetchEvent(id, controller.signal)
      .then((event) => {
        if (!controller.signal.aborted) setAnswer({ id, event });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error("Couldn't load the event", error);
        setAnswer({ id, event: "failed" });
      });
    return () => controller.abort();
  }, [ask, id]);

  if (current) return { event: current, status: "found", retry };
  if (!saved) return { event: null, status: "waiting", retry };
  if (ask) return { event: null, status: "loading", retry };

  const raw = listed ?? own;
  if (raw === "failed") return { event: null, status: "failed", retry };
  const event = raw ? fromApi(raw, region) : null;
  return { event, status: event ? "found" : "missing", retry };
}
