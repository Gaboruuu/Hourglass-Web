import { useEffect, useRef } from "react";
import type { HourglassEvent } from "@/domain/types";
import { usePageData } from "@/state/page";
import styles from "./DoneButton.module.css";
import { Icon } from "./Icon";

/** The event whose button was just pressed. Its card moves to another group, which makes a new button. */
let pressed: string | null = null;

export function DoneButton({ event, withText = false }: { event: HourglassEvent; withText?: boolean }) {
  const { done, toggleDone } = usePageData();
  const button = useRef<HTMLButtonElement>(null);
  const isDone = done.has(event.key);

  // Keeps the keyboard on the same event after it moved, without scrolling there
  useEffect(() => {
    if (pressed !== event.key) return;
    pressed = null;
    button.current?.focus({ preventScroll: true });
  }, [event.key, isDone]);

  return (
    <button
      ref={button}
      type="button"
      className={`${styles.button} ${withText ? styles.withText : ""}`}
      aria-pressed={isDone}
      aria-label={`Mark ${event.name} as done`}
      title={isDone ? "Done, click to undo" : "Mark as done"}
      onClick={() => {
        pressed = event.key;
        toggleDone(event.key);
      }}
    >
      <Icon name="check" />
      {withText && (isDone ? "Done" : "Mark as done")}
    </button>
  );
}
