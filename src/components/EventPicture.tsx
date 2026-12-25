import { useState } from "react";
import { eventPictures } from "@/data/art";
import type { HourglassEvent } from "@/domain/types";
import styles from "./EventPicture.module.css";

interface Props {
  event: HourglassEvent;
  className?: string;
}

/** The event's picture, or its game's backup if it doesn't load. The parent decides the size. */
export function EventPicture({ event, className = "" }: Props) {
  const [failed, setFailed] = useState<readonly string[]>([]);
  const picture = eventPictures(event).find((url) => !failed.includes(url));

  return (
    <div className={`${styles.frame} ${event.kind === "recurring" ? styles.left : ""} ${className}`}>
      {picture && (
        // Decorative: the event's name is always next to it
        <img key={picture} src={picture} alt="" loading="lazy" onError={() => setFailed([...failed, picture])} />
      )}
    </div>
  );
}
