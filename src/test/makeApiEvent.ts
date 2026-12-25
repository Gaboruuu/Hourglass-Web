import type { ApiEvent } from "@/domain/types";

const dayFromNow = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);

/** A main Genshin event that is running now and ends in 10 days, with any field changed. */
export const makeApiEvent = (changes: Partial<ApiEvent> = {}): ApiEvent => ({
  event_id: 359,
  game_id: 4,
  event_name: "Test Event",
  event_type: "main",
  start_date: dayFromNow(-5),
  expiry_date: dayFromNow(10),
  daily_login: 0,
  background_url: null,
  ...changes,
});

/** A fetch answer for mocks: `vi.fn(respond([makeApiEvent()]))`. */
export const respond = (body: unknown, status = 200) => () => Promise.resolve(Response.json(body, { status }));
