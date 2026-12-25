import { CardsView } from "@/components/CardsView";
import { Countdown, countdownLabel } from "@/components/Countdown";
import { EventPicture } from "@/components/EventPicture";
import { LoadStatus } from "@/components/LoadStatus";
import { SearchField } from "@/components/SearchField";
import { GAME_NAMES } from "@/data/games";
import { filterEvents, groupByDay, NO_FILTERS } from "@/domain/filters";
import { summarize } from "@/domain/summary";
import { formatDay } from "@/domain/time";
import { useFilters } from "@/state/filters";
import { usePageData } from "@/state/page";
import styles from "./EventsPage.module.css";

export function EventsPage() {
  const { events: allEvents, now, done } = usePageData();
  const { filters, view, setFilters } = useFilters();
  const events = allEvents && filterEvents(allEvents, filters);
  const summary = events && summarize(events, done, now);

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
      {events && view === "cards" && <CardsView events={events} />}
      {/* A plain list until the timeline is built */}
      {events &&
        view === "timeline" &&
        groupByDay(events, now).map(({ day, events }) => (
          <section key={day} className={styles.group}>
            <h2>{formatDay(day)}</h2>
            {events.map((event) => (
              <article key={event.key}>
                <EventPicture event={event} className={styles.picture} />
                <div>
                  <h3>{event.name}</h3>
                  <span className={styles.muted}>{GAME_NAMES[event.game]}</span>
                </div>
                <p>
                  {countdownLabel(event, now)} <Countdown event={event} now={now} />
                </p>
              </article>
            ))}
          </section>
        ))}
    </>
  );
}
