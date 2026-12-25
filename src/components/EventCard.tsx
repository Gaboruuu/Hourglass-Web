import { gameIcon } from "@/data/art";
import { GAME_NAMES } from "@/data/games";
import { formatDay, hasStarted, isClosed } from "@/domain/time";
import type { HourglassEvent } from "@/domain/types";
import { usePageData } from "@/state/page";
import { Countdown, countdownLabel, TickingCountdown } from "./Countdown";
import { DoneButton } from "./DoneButton";
import styles from "./EventCard.module.css";
import { EventLink } from "./EventLink";
import { EventPicture } from "./EventPicture";
import { EventTags } from "./EventTags";

const GameIcon = ({ event, named = false }: { event: HourglassEvent; named?: boolean }) => (
  <img src={gameIcon(event.game)} alt={named ? GAME_NAMES[event.game] : ""} width={22} height={22} />
);

/** The big one at the top. */
export function BannerCard({ event }: { event: HourglassEvent }) {
  const { now } = usePageData();
  return (
    <article className={`${styles.onPicture} ${styles.banner}`}>
      <EventPicture event={event} className={styles.background} eager />
      <div className={styles.text}>
        <div className={styles.game}>
          <GameIcon event={event} />
          <span>{GAME_NAMES[event.game]}</span>
          <EventTags event={event} />
        </div>
        <h2>
          <EventLink event={event} cover>
            {event.name}
          </EventLink>
        </h2>
        <p className={styles.muted}>{countdownLabel(event, now)}</p>
        <p className={styles.big}>
          <TickingCountdown event={event} />
        </p>
      </div>
      <DoneButton event={event} withText />
    </article>
  );
}

/** One of the next deadlines beside the banner. */
export function DeadlineCard({ event }: { event: HourglassEvent }) {
  const { now } = usePageData();
  return (
    <article className={styles.deadline}>
      <EventPicture event={event} className={styles.thumbnail} eager />
      <div>
        <h3>
          <EventLink event={event} cover>
            {event.name}
          </EventLink>
        </h3>
        <p>
          <span className={styles.muted}>{countdownLabel(event, now)}</span> <Countdown event={event} now={now} />
        </p>
      </div>
      <DoneButton event={event} />
    </article>
  );
}

/** A picture card in the groups. */
export function EventCard({ event }: { event: HourglassEvent }) {
  const { now, done } = usePageData();
  const look = done.has(event.key) ? styles.done : isClosed(event, now) ? styles.closed : "";
  return (
    <article className={`${styles.onPicture} ${styles.card} ${look}`}>
      <EventPicture event={event} className={styles.background} />
      <div className={styles.corners}>
        <GameIcon event={event} named />
        <EventTags event={event} />
      </div>
      <div className={styles.text}>
        <h3>
          <EventLink event={event} cover>
            {event.name}
          </EventLink>
        </h3>
        <p>
          <span className={styles.muted}>{countdownLabel(event, now)}</span> <Countdown event={event} now={now} />
        </p>
        <p className={styles.muted}>
          {formatDay(event.start)} – {formatDay(event.end)}
        </p>
      </div>
      {hasStarted(event, now) && <DoneButton event={event} />}
    </article>
  );
}
