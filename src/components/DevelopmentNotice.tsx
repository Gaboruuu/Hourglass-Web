import { useEffect, useRef, useState } from "react";
import { NOTICE_KEY, noticeSeen, rememberNotice } from "@/state/notice";
import styles from "./DevelopmentNotice.module.css";

/** Tells visitors the site is unfinished, once per visit. Remove it from `App` when the site is finished. */
export function DevelopmentNotice() {
  const [open, setOpen] = useState(() => !noticeSeen());
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
  }, []);

  if (!open) return null;

  return (
    <dialog
      ref={dialog}
      className={styles.notice}
      aria-labelledby={`${NOTICE_KEY}-title`}
      aria-describedby={`${NOTICE_KEY}-text`}
      onClose={() => {
        rememberNotice();
        setOpen(false);
      }}
      onClick={(click) => {
        // The content covers the whole dialog, so a click on the dialog itself is outside the box
        if (click.target === dialog.current) dialog.current.close();
      }}
    >
      <div className={styles.content}>
        <p className={styles.label}>In development</p>
        <h2 id={`${NOTICE_KEY}-title`}>This site isn't finished yet</h2>
        <p id={`${NOTICE_KEY}-text`} className={styles.text}>
          Hourglass is still being built, so some parts may change or not work properly. Event dates can be wrong or
          missing, so check important ones in the game.
        </p>
        <button type="button" className={styles.close} onClick={() => dialog.current?.close()}>
          Got it
        </button>
      </div>
    </dialog>
  );
}
