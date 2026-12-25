import { type ReactNode, useEffect } from "react";
import { useParams } from "react-router";
import { countdownLabel, TickingCountdown } from "@/components/Countdown";
import { DoneButton } from "@/components/DoneButton";
import { EventCard } from "@/components/EventCard";
import { EventPicture } from "@/components/EventPicture";
import { EventTags } from "@/components/EventTags";
import { Icon } from "@/components/Icon";
import { LoadStatus } from "@/components/LoadStatus";
import { gameIcon } from "@/data/art";
import { GAME_NAMES } from "@/data/games";
import { moreFromGame } from "@/domain/cards";
import { formatFullDate, hasStarted, isClosed, isReset, progress, REGIONS } from "@/domain/time";
import type { HourglassEvent } from "@/domain/types";
import { useBackToList } from "@/state/navigation";
import { usePageData } from "@/state/page";
import { useEvent } from "@/state/useEvent";
import styles from "./EventPage.module.css";

export function EventPage() {
  const { id = "" } = useParams();
  const { event, status, retry } = useEvent(id);
  const back = useBackToList();
  const name = event?.name;

  useEffect(() => {
    if (!name) return;
    const title = document.title;
    document.title = `${name} · Hourglass`;
    return () => {
      document.title = title;
    };
  }, [name]);

  return (
    <>
      <button type="button" className={styles.button} onClick={back}>
        <Icon name="back" />
        Back to events
      </button>
      {event && <Details key={event.id} event={event} />}
      {status === "waiting" && (
        <div className={styles.waiting}>
          <LoadStatus />
        </div>
      )}
      {status === "loading" && (
        <p className={styles.message} role="status">
          Loading the event
        </p>
      )}
      {status === "failed" && (
        <Message title="Couldn't load this event" text="Check your connection, or try again in a minute.">
          <button type="button" className={styles.button} onClick={retry}>
            Try again
          </button>
        </Message>
      )}
      {status === "missing" && (
        <Message title="Event not found" text="It may have been removed, or the link isn't complete." />
      )}
    </>
  );
}

function Message({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <div className={styles.message} role="alert">
      <h1>{title}</h1>
      <p>{text}</p>
      {children}
    </div>
  );
}

function Details({ event }: { event: HourglassEvent }) {
  const { events, now, done } = usePageData();
  const game = GAME_NAMES[event.game];
  const more = moreFromGame(events ?? [], event, done, now);

  return (
    <>
      <article>
        <EventPicture
          event={event}
          className={`${styles.picture} ${isClosed(event, now) ? styles.closed : ""}`}
          eager
        />
        <div className={styles.columns}>
          <div>
            <div className={styles.game}>
              <img src={gameIcon(event.game)} alt="" width={22} height={22} />
              <span>{game}</span>
              <EventTags event={event} />
            </div>
            <h1>{event.name}</h1>
            {event.description && <p>{event.description}</p>}
          </div>
          <Times event={event} />
        </div>
      </article>
      {more.length > 0 && (
        <section className={styles.more} aria-label={`More from ${game}`}>
          <h2>More from {game}</h2>
          <div>
            {more.map((other) => (
              <EventCard key={other.key} event={other} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

function Times({ event }: { event: HourglassEvent }) {
  const { now, region } = usePageData();
  const ended = event.end <= now;
  const running = hasStarted(event, now) && !ended;

  return (
    <div className={styles.times}>
      {ended ? (
        <div>
          <h2>This event has ended</h2>
          <p className={styles.muted}>You can't take part in it anymore.</p>
        </div>
      ) : (
        <div>
          <p className={styles.muted}>{countdownLabel(event, now)}</p>
          <p className={styles.big}>
            <TickingCountdown event={event} />
          </p>
        </div>
      )}
      {running && (
        <div className={styles.progress} aria-hidden="true">
          <div style={{ width: `${progress(event, now) * 100}%` }} />
        </div>
      )}
      <dl>
        <dt>{hasStarted(event, now) ? "Started" : "Starts"}</dt>
        <dd>{formatFullDate(event.start)}</dd>
        <dt>{ended ? "Ended" : isReset(event) ? "Resets" : "Ends"}</dt>
        <dd>{formatFullDate(event.end)}</dd>
        <dt>Server</dt>
        <dd>{REGIONS[region].name}</dd>
        <dt>Daily login</dt>
        <dd>{event.dailyLogin ? "Yes" : "No"}</dd>
      </dl>
      <p className={styles.muted}>Times are shown in your local time.</p>
      {running && <DoneButton event={event} withText />}
    </div>
  );
}
