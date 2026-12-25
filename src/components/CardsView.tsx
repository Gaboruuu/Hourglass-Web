import { arrangeCards } from "@/domain/cards";
import type { HourglassEvent } from "@/domain/types";
import { usePageData } from "@/state/page";
import styles from "./CardsView.module.css";
import { BannerCard, DeadlineCard, EventCard } from "./EventCard";

export function CardsView({ events }: { events: readonly HourglassEvent[] }) {
  const { now, done } = usePageData();
  const { banner, next, groups } = arrangeCards(events, done, now);

  return (
    <>
      {banner && (
        <div className={`${styles.top} ${next.length ? "" : styles.alone}`}>
          <BannerCard key={banner.key} event={banner} />
          {next.length > 0 && (
            <section className={styles.next} aria-label="Next deadlines">
              {next.map((event) => (
                <DeadlineCard key={event.key} event={event} />
              ))}
            </section>
          )}
        </div>
      )}
      {groups.map(({ title, events }) => (
        <section key={title} aria-label={title}>
          <div className={styles.heading}>
            <h2>{title}</h2>
            <span>{events.length}</span>
          </div>
          <div className={styles.cards}>
            {events.map((event) => (
              <EventCard key={event.key} event={event} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
