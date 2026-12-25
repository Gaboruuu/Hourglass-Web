import { CardsView } from "@/components/CardsView";
import { DayList } from "@/components/DayList";
import { EventLink } from "@/components/EventLink";
import { LoadStatus } from "@/components/LoadStatus";
import { SearchField } from "@/components/SearchField";
import { Timeline } from "@/components/Timeline";
import { filterEvents, NO_FILTERS } from "@/domain/filters";
import { summarize } from "@/domain/summary";
import { useFilters } from "@/state/filters";
import { usePageData } from "@/state/page";
import { useMediaQuery } from "@/state/useMediaQuery";
import styles from "./EventsPage.module.css";

export function EventsPage() {
  const { events: allEvents, now, done } = usePageData();
  const { filters, view, setFilters } = useFilters();
  const events = allEvents && filterEvents(allEvents, filters);
  // Same width as in the stylesheets
  const isPhone = useMediaQuery("(max-width: 800px)");
  const summary = events && summarize(events, done, now);

  return (
    <>
      <div className={styles.top}>
        <div>
          <h1>{summary ? summary.title : "Events"}</h1>
          {summary && (
            <p className={styles.summary}>
              {summary.text.map((part) =>
                typeof part === "string" ? (
                  part
                ) : (
                  <EventLink key={part.key} event={part}>
                    {part.name}
                  </EventLink>
                ),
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
      {events && view === "timeline" && (isPhone ? <DayList events={events} /> : <Timeline events={events} />)}
    </>
  );
}
