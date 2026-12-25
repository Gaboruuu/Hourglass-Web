import type { ComponentProps } from "react";
import { Link } from "react-router";
import type { HourglassEvent } from "@/domain/types";
import { useLinkState } from "@/state/navigation";
import styles from "./EventLink.module.css";

interface Props extends Omit<ComponentProps<typeof Link>, "to" | "state"> {
  event: HourglassEvent;
  /** Makes the whole card around it clickable. The card needs `position: relative`. */
  cover?: boolean;
}

/** Opens the event's details page. */
export function EventLink({ event, cover = false, className = "", ...props }: Props) {
  const state = useLinkState();
  return (
    <Link
      to={`/event/${event.id}`}
      state={state}
      className={`${styles.link} ${cover ? styles.cover : ""} ${className}`}
      {...props}
    />
  );
}
