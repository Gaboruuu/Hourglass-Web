import { useMemo } from "react";
import { EventPicture } from "@/components/EventPicture";
import { LoadStatus } from "@/components/LoadStatus";
import { GAME_NAMES } from "@/data/games";
import { buildEvents } from "@/domain/events";
import { groupByDeadline } from "@/domain/filters";
import { summarize } from "@/domain/summary";
import { formatCountdown, hasStarted, MINUTE, nextMoment } from "@/domain/time";
import { useEvents } from "@/state/events";
import { useNow } from "@/state/useNow";
import styles from "./EventsPage.module.css";

// The region choice and "Mark as done" come with the sidebar and the cards
const REGION = "europe";
const DONE: ReadonlySet<string> = new Set();

export function EventsPage() {
  const { saved } = useEvents();
  const now = useNow(MINUTE);
  const events = useMemo(() => (saved ? buildEvents(saved.events, REGION, now) : null), [saved, now]);
  const summary = events && summarize(events, DONE, now);

  return (
    <>
      <h1>{summary ? summary.title : "Events"}</h1>
      {summary && (
        <p className={styles.summary}>
          {summary.text.map((part) => (typeof part === "string" ? part : part.name)).join("")}
        </p>
      )}
      <LoadStatus />
      {events &&
        groupByDeadline(events, DONE, now).map((group) => (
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
