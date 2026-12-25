import { type CSSProperties, useRef } from "react";
import { gameIcon } from "@/data/art";
import { GAME_NAMES } from "@/data/games";
import { groupByGame } from "@/domain/filters";
import { formatDay, hasStarted, isClosed, localMondays } from "@/domain/time";
import { placeLabel, positionIn, spreadOut, timelineRange } from "@/domain/timeline";
import type { HourglassEvent, Period } from "@/domain/types";
import { usePageData } from "@/state/page";
import { useGroupByGame } from "@/state/settings";
import { useWidth } from "@/state/useWidth";
import { Countdown, countdownLabel } from "./Countdown";
import { EventLink } from "./EventLink";
import { EventPicture } from "./EventPicture";
import styles from "./Timeline.module.css";

const PICTURE_WIDTH = 50;
/** Keeps an event that is almost over, or starts after the last day, visible. */
const MIN_BAR_WIDTH = 14;
const DATE_WIDTH = 58;
/** Half of the Today label, with some space beside it. */
const TODAY_HALF = 34;

/** A bit more than a label really needs: the countdown and spacing, plus wide letters at 13px. */
const labelWidth = (event: HourglassEvent, now: number) =>
  80 + event.name.length * 7.6 + (hasStarted(event, now) ? 0 : 58);

const at = (left: number): CSSProperties => ({ left });

export function Timeline({ events }: { events: readonly HourglassEvent[] }) {
  const { now } = usePageData();
  const [grouped, setGrouped] = useGroupByGame();
  const chart = useRef<HTMLDivElement>(null);
  const width = useWidth(chart, 900);

  const range = timelineRange(events, now);
  const today = positionIn(range, now) * width;
  const mondays = localMondays(range).map((time) => ({ time, left: positionIn(range, time) * width }));
  const shown = spreadOut(
    mondays.map(({ left }) => left).filter((left) => left < width - DATE_WIDTH * 0.75),
    DATE_WIDTH,
    { start: today - TODAY_HALF, end: today + TODAY_HALF },
  );

  const rows = (list: readonly HourglassEvent[]) => (
    <div className={styles.plot}>
      {mondays.map(({ time, left }) => (
        <i key={time} className={styles.week} style={at(left)} />
      ))}
      <i className={styles.now} style={at(today)} />
      {list.map((event) => (
        <Row key={event.key} event={event} range={range} width={width} />
      ))}
    </div>
  );

  return (
    <>
      <div className={styles.tools}>
        <p>Solid bars are running, dashed bars haven't started</p>
        <button type="button" aria-pressed={grouped} onClick={() => setGrouped(!grouped)}>
          Group by game
        </button>
      </div>
      <div ref={chart}>
        <div className={styles.dates} aria-hidden="true">
          {mondays
            .filter(({ left }) => shown.includes(left))
            .map(({ time, left }) => (
              <span key={time} style={at(left)}>
                {formatDay(time)}
              </span>
            ))}
          <span className={styles.today} style={at(today)}>
            Today
          </span>
        </div>
        {grouped
          ? groupByGame(events).map(({ game, events }) => (
              <section key={game.id} aria-label={game.name}>
                <div className={styles.game}>
                  <img src={gameIcon(game.id)} alt="" width={22} height={22} />
                  <h2>{game.name}</h2>
                  <span>{events.length}</span>
                </div>
                {rows(events)}
              </section>
            ))
          : rows(events)}
      </div>
    </>
  );
}

function Row({ event, range, width }: { event: HourglassEvent; range: Period; width: number }) {
  const { now, done } = usePageData();
  const start = Math.min(positionIn(range, event.start) * width, width - MIN_BAR_WIDTH);
  const end = Math.max(positionIn(range, event.end) * width, start + MIN_BAR_WIDTH);
  const pictureWidth = Math.min(PICTURE_WIDTH, end - start);
  const place = placeLabel({
    barLeft: start,
    barRight: end,
    // The bar's border
    pictureWidth: pictureWidth + 2,
    plotWidth: width,
    labelWidth: labelWidth(event, now),
  });
  const wrapWidth =
    place === "wrapOver"
      ? { width: width - start - pictureWidth - 2 }
      : place === "wrapLeft"
        ? { width: "max-content", maxWidth: start - 2 }
        : undefined;
  const dates = `${formatDay(event.start)} – ${formatDay(event.end)}`;

  const classes = [
    styles.bar,
    !hasStarted(event, now) && styles.upcoming,
    isClosed(event, now) && styles.closed,
    done.has(event.key) && styles.done,
    // A straight edge where the event goes on outside the timeline
    event.start < range.start && styles.startsBefore,
    event.end > range.end && styles.endsAfter,
  ].filter(Boolean);

  return (
    <article className={styles.row}>
      <EventLink
        event={event}
        className={classes.join(" ")}
        style={{ left: start, width: end - start, "--game": `var(--game-${event.game})` } as CSSProperties}
        title={`${event.name}\n${GAME_NAMES[event.game]}, ${dates}`}
      >
        <div className={styles.picture} style={{ width: pictureWidth }}>
          <EventPicture event={event} />
        </div>
        <div
          className={`${styles.label} ${styles[place]}`}
          style={wrapWidth}
        >
          <h3>{event.name}</h3>
          <span className={styles.hidden}>
            {GAME_NAMES[event.game]}, {dates}. {done.has(event.key) && "Done. "}
            {hasStarted(event, now) && countdownLabel(event, now)}
          </span>
          {/* Otherwise it looks like the time left */}
          {!hasStarted(event, now) && <span className={styles.starts}>{countdownLabel(event, now)}</span>}
          <Countdown event={event} now={now} />
        </div>
      </EventLink>
    </article>
  );
}
