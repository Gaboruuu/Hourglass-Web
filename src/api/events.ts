import type { ApiEvent } from "@/domain/types";

const API_URL = import.meta.env.VITE_API_URL || "https://hourglass-h6zo.onrender.com";

/** The backend sleeps when nobody uses it, and can take about a minute to wake up. */
const TIMEOUT = 75_000;
const RETRY_DELAY = 2_000;

export const CACHE_KEY = "hourglass-events";

export interface SavedEvents {
  /** When the list came from the backend. */
  savedAt: number;
  events: ApiEvent[];
}

/** An error that would only happen again, so it isn't retried. */
class FinalError extends Error {}

class NotFoundError extends FinalError {}

/** Loads all events, with one retry. Rejects when both tries fail or `signal` aborts. */
export const fetchEvents = (signal: AbortSignal) => load("/api/events", signal, parseEvents);

/** Loads one event, also when it has ended. Null if it doesn't exist. */
export async function fetchEvent(id: string, signal: AbortSignal): Promise<ApiEvent | null> {
  try {
    return await load(`/api/events/id/${id}`, signal, (data) => parseEvents([data])[0] ?? null);
  } catch (error) {
    if (error instanceof NotFoundError) return null;
    throw error;
  }
}

async function load<T>(path: string, signal: AbortSignal, parse: (data: unknown) => T): Promise<T> {
  try {
    return parse(await request(path, signal));
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "TimeoutError";
    if (signal.aborted || timedOut || error instanceof FinalError) throw error;
  }
  await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY));
  return parse(await request(path, signal));
}

async function request(path: string, signal: AbortSignal): Promise<unknown> {
  const response = await fetch(`${API_URL}${path}`, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT)]),
  });
  if (!response.ok) {
    if (response.status === 404) throw new NotFoundError("The backend doesn't have it");
    const message = `The backend answered ${response.status}`;
    // 4xx includes 429 (too many requests), where a retry makes it worse
    throw response.status < 500 ? new FinalError(message) : new Error(message);
  }
  return response.json();
}

/** Keeps the valid events. Throws if there are none in a filled list, because then the format changed. */
export function parseEvents(data: unknown): ApiEvent[] {
  if (!Array.isArray(data)) throw new FinalError("The backend didn't send a list");
  const events = data.filter(isApiEvent).map(pickFields);
  if (data.length && !events.length) throw new FinalError("The backend sent no valid events");
  if (events.length < data.length) console.warn(`Skipped ${data.length - events.length} invalid events`);
  return events;
}

function isApiEvent(value: unknown): value is ApiEvent {
  if (typeof value !== "object" || value === null) return false;
  const event = value as Record<keyof ApiEvent, unknown>;
  return (
    typeof event.event_id === "number" &&
    typeof event.game_id === "number" &&
    typeof event.event_name === "string" &&
    typeof event.event_type === "string" &&
    typeof event.start_date === "string" &&
    typeof event.expiry_date === "string"
  );
}

/** Leaves out what the site doesn't use, which also keeps the saved copy small. */
const pickFields = (event: ApiEvent): ApiEvent => ({
  event_id: event.event_id,
  game_id: event.game_id,
  event_name: event.event_name,
  event_type: event.event_type,
  start_date: event.start_date,
  expiry_date: event.expiry_date,
  daily_login: event.daily_login,
  background_url: typeof event.background_url === "string" ? event.background_url : null,
});

/** The list from the last visit, or null if there is none or it can't be read. */
export function readSavedEvents(): SavedEvents | null {
  try {
    const saved = JSON.parse(localStorage.getItem(CACHE_KEY) ?? "null") as Partial<SavedEvents> | null;
    if (typeof saved?.savedAt !== "number") return null;
    return { savedAt: saved.savedAt, events: parseEvents(saved.events) };
  } catch {
    return null;
  }
}

export function saveEvents(saved: SavedEvents) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(saved));
  } catch {
    // Storage blocked or full: the site works, the next visit just starts without a list
  }
}
