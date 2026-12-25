import { formatCountdown, hasStarted, nextMoment, urgency } from "@/domain/time";
import type { HourglassEvent } from "@/domain/types";
import { useNow } from "@/state/useNow";
import styles from "./Countdown.module.css";

export function countdownLabel(event: HourglassEvent, now: number): string {
  if (!hasStarted(event, now)) return "Starts in";
  return event.kind === "recurring" ? "Resets in" : "Ends in";
}

/** Time left in days and hours, in the colour of its urgency. */
export function Countdown({ event, now }: { event: HourglassEvent; now: number }) {
  return (
    <span className={`${styles.countdown} ${styles[urgency(event, now)]}`}>
      {formatCountdown(nextMoment(event, now) - now)}
    </span>
  );
}

/** Ticks every second. It has its own clock, so the rest of the page isn't drawn again each time. */
export function TickingCountdown({ event }: { event: HourglassEvent }) {
  const now = useNow(1000);
  return (
    <span className={`${styles.countdown} ${styles[urgency(event, now)]}`} role="timer">
      {formatCountdown(nextMoment(event, now) - now, true)}
    </span>
  );
}
