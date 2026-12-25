import { isClosed } from "@/domain/time";
import type { HourglassEvent } from "@/domain/types";
import { usePageData } from "@/state/page";
import styles from "./EventTags.module.css";

const KINDS = { main: "Main", side: "Side", recurring: "Recurring" };

export function EventTags({ event }: { event: HourglassEvent }) {
  const { now } = usePageData();
  return (
    <span className={styles.tags}>
      {isClosed(event, now) && <span>Upcoming</span>}
      <span>{KINDS[event.kind]}</span>
      {event.dailyLogin && <span>Daily login</span>}
    </span>
  );
}
