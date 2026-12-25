import { formatDateTime } from "@/domain/time";
import { useEvents } from "@/state/events";
import styles from "./LoadStatus.module.css";

/** Says what's going on while there are no events, or when the list couldn't be updated. */
export function LoadStatus() {
  const { saved, status, reload } = useEvents();

  if (status === "failed") {
    return (
      <div className={styles.box} role="alert">
        <div>
          <p className={styles.title}>{saved ? "Couldn't update the events" : "Couldn't load the events"}</p>
          <p>
            {saved
              ? `You're seeing the list from ${formatDateTime(saved.savedAt)}.`
              : "Check your connection, or try again in a minute."}
          </p>
        </div>
        <button type="button" className={styles.button} onClick={reload}>
          Try again
        </button>
      </div>
    );
  }

  // With a list on the page, an update in the background needs no message
  if (saved) return null;

  return (
    <div className={styles.box} role="status">
      <span className={styles.spinner} aria-hidden="true" />
      <div>
        <p className={styles.title}>{status === "waking" ? "Waking up the server" : "Loading events"}</p>
        {status === "waking" && <p>It sleeps when nobody is around, so this can take about a minute.</p>}
      </div>
    </div>
  );
}
