import { gameIcon } from "@/data/art";
import { GAME_NAMES } from "@/data/games";
import { groupByDay } from "@/domain/filters";
import { formatDay, formatWeekday, hasStarted, isClosed, startOfLocalDay } from "@/domain/time";
import type { HourglassEvent } from "@/domain/types";
import { usePageData } from "@/state/page";
import { Countdown, countdownLabel } from "./Countdown";
import styles from "./DayList.module.css";
import { DoneButton } from "./DoneButton";
import { EventLink } from "./EventLink";

/** The phone's timeline: every event on the day it ends, or the day it starts if it's upcoming. */
export function DayList({ events }: { events: readonly HourglassEvent[] }) {
  const { now, done } = usePageData();

  return groupByDay(events, now).map(({ day, events }) => (
    <section key={day} className={styles.day} aria-label={`${formatWeekday(day)} ${formatDay(day)}`}>
      <div className={styles.date}>
        <h2>{formatDay(day)}</h2>
        <span>{day === startOfLocalDay(now) ? "Today" : formatWeekday(day)}</span>
      </div>
      <div className={styles.events}>
        {events.map((event) => (
          <article
            key={event.key}
            className={done.has(event.key) ? styles.done : isClosed(event, now) ? styles.closed : undefined}
          >
            <img src={gameIcon(event.game)} alt={GAME_NAMES[event.game]} width={34} height={34} />
            <div>
              <h3>
                <EventLink event={event} cover>
                  {event.name}
                </EventLink>
              </h3>
              <p>
                <span>{countdownLabel(event, now)}</span> <Countdown event={event} now={now} />
              </p>
            </div>
            {hasStarted(event, now) && <DoneButton event={event} />}
          </article>
        ))}
      </div>
    </section>
  ));
}
