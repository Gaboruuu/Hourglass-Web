import type { HourglassEvent } from "@/domain/types";
import styles from "./EventTags.module.css";

const KINDS = { main: "Main", side: "Side", recurring: "Recurring" };

export function EventTags({ event }: { event: HourglassEvent }) {
  return (
    <span className={styles.tags}>
      <span>{KINDS[event.kind]}</span>
      {event.dailyLogin && <span>Daily login</span>}
    </span>
  );
}
