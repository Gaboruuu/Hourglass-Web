import { EventPicture } from "@/components/EventPicture";
import { LoadStatus } from "@/components/LoadStatus";
import { SearchField } from "@/components/SearchField";
import { GAME_NAMES } from "@/data/games";
import { filterEvents, groupByDay, groupByDeadline, NO_FILTERS } from "@/domain/filters";
import { summarize } from "@/domain/summary";
import { formatCountdown, formatDay, hasStarted, nextMoment } from "@/domain/time";
import { useFilters } from "@/state/filters";
import { usePageData } from "@/state/page";
import styles from "./EventsPage.module.css";

// "Mark as done" comes with the cards
const DONE: ReadonlySet<string> = new Set();

export function EventsPage() {
  const { events: allEvents, now } = usePageData();
  const { filters, view, setFilters } = useFilters();
  const events = allEvents && filterEvents(allEvents, filters);
  const summary = events && summarize(events, DONE, now);

  // Plain lists until the cards and the timeline are built
  const groups =
    view === "cards"
      ? groupByDeadline(events ?? [], DONE, now)
      : groupByDay(events ?? [], now).map(({ day, events }) => ({ title: formatDay(day), events }));

  return (
    <>
      <div className={styles.top}>
        <div>
          <h1>{summary ? summary.title : "Events"}</h1>
          {summary && (
            <p className={styles.summary}>
              {summary.text.map((part) =>
                typeof part === "string" ? part : <strong key={part.key}>{part.name}</strong>,
              )}
            </p>
          )}
        </div>
        <SearchField />
      </div>
      <LoadStatus />
      {allEvents && !events?.length && (
        <button type="button" className={styles.clear} onClick={() => setFilters(NO_FILTERS)}>
          Clear filters
        </button>
      )}
      {groups.map((group) => (
        <section key={group.title} className={styles.group}>
          <h2>{group.title}</h2>
          <ul>
            {group.events.map((event) => (
              <li key={event.key}>
                <EventPicture event={event} className={styles.picture} />
                <span>
                  <strong>{event.name}</strong>
                  <br />
                  <span className={styles.muted}>{GAME_NAMES[event.game]}</span>
                </span>
                <span>
                  {!hasStarted(event, now) ? "Starts" : event.kind === "recurring" ? "Resets" : "Ends"} in{" "}
                  {formatCountdown(nextMoment(event, now) - now)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
