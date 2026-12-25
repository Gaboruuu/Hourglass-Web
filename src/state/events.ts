import { createContext, useContext } from "react";
import type { SavedEvents } from "@/api/events";

export interface EventsState {
  /** From the backend or the last visit. Null until the first list arrives. */
  saved: SavedEvents | null;
  /** "waking" is a load that takes longer than 5 seconds. */
  status: "loading" | "waking" | "ready" | "failed";
  reload: () => void;
}

export const EventsContext = createContext<EventsState | null>(null);

export function useEvents(): EventsState {
  const state = useContext(EventsContext);
  if (!state) throw new Error("useEvents needs an EventsProvider above it");
  return state;
}
