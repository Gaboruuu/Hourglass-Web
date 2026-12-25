import { useState } from "react";
import { type Crop, cropFor, eventPictures } from "@/data/art";
import type { HourglassEvent } from "@/domain/types";
import styles from "./EventPicture.module.css";

interface Props {
  event: HourglassEvent;
  className?: string;
  /** For pictures at the top of the page, which are always seen. */
  eager?: boolean;
}

const percent = (part: number) => `${(part * 100).toFixed(2)}%`;

/** Makes the picture bigger than its frame and moves it, so the frame hides the parts to cut off. */
const cropStyle = (crop: Crop | undefined) =>
  crop && {
    width: percent(1 / (1 - 2 * crop.side)),
    height: percent(1 / (1 - crop.top - crop.bottom)),
    transform: `translate(-${percent(crop.side)}, -${percent(crop.top)})`,
    objectPosition: `${percent(crop.focus)} top`,
  };

/** The event's picture, or its game's backup if it doesn't load. The parent decides the size. */
export function EventPicture({ event, className = "", eager = false }: Props) {
  const [failed, setFailed] = useState<readonly string[]>([]);
  const picture = eventPictures(event).find((url) => !failed.includes(url));

  return (
    <div className={`${styles.frame} ${event.kind === "recurring" ? styles.left : ""} ${className}`}>
      {picture && (
        // Decorative: the event's name is always next to it
        <img
          key={picture}
          src={picture}
          alt=""
          loading={eager ? "eager" : "lazy"}
          style={cropStyle(cropFor(event, picture))}
          onError={() => setFailed([...failed, picture])}
        />
      )}
    </div>
  );
}
