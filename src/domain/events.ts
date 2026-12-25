import { GAMES } from "@/data/games";
import { RECURRING_EVENTS } from "@/data/recurring";
import { currentPeriod } from "./recurrence";
import { parseDay, RESET_HOUR, serverDate, serverTime } from "./time";
import type { ApiEvent, HourglassEvent, Region } from "./types";

const doneKey = (id: string, end: number, region: Region) => `${id}@${serverDate(end, region)}`;

/** Null for events the site can't show: another type (such as banners), an unknown game or broken dates. */
export function fromApi(event: ApiEvent, region: Region): HourglassEvent | null {
  const game = GAMES.find(({ apiId }) => apiId === event.game_id);
  const kind = event.event_type;
  const startDay = parseDay(event.start_date);
  const endDay = parseDay(event.expiry_date);
  if (!game || (kind !== "main" && kind !== "side")) return null;
  if (startDay === null || endDay === null || startDay >= endDay) return null;

  const id = String(event.event_id);
  const end = serverTime(endDay, RESET_HOUR, region);
  return {
    id,
    key: doneKey(id, end, region),
    game: game.id,
    name: event.event_name.trim(),
    kind,
    start: serverTime(startDay, RESET_HOUR, region),
    end,
    dailyLogin: Boolean(event.daily_login),
    // Browsers don't load http pictures on an https page
    picture: event.background_url?.startsWith("https://") ? event.background_url : null,
  };
}

export function recurringEvents(region: Region, now: number): HourglassEvent[] {
  return RECURRING_EVENTS.map(({ schedule, ...event }) => {
    const period = currentPeriod(schedule, region, now);
    const key = doneKey(event.id, period.end, region);
    return {
      ...event,
      ...period,
      key,
      kind: "recurring",
      dailyLogin: false,
      picture: null,
      opensAndCloses: schedule.type === "windows",
    };
  });
}

/** Everything that is running or coming up, soonest end first. */
export function buildEvents(apiEvents: readonly ApiEvent[], region: Region, now: number): HourglassEvent[] {
  const limited = apiEvents.map((event) => fromApi(event, region)).filter((event) => event !== null);
  return [...limited, ...recurringEvents(region, now)]
    .filter((event) => event.end > now)
    .sort((a, b) => a.end - b.end || a.name.localeCompare(b.name));
}
