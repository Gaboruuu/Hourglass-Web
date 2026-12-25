import { useEffect, useRef } from "react";
import { FilterControls, type FilterControlsProps } from "./FilterControls";
import styles from "./FilterSheet.module.css";

/** The phone's filters, in a panel from the bottom. The browser's dialog keeps the keyboard inside it. */
export function FilterSheet({ onClose, ...controls }: FilterControlsProps & { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();

    // Turning a tablet can bring back the sidebar, which has the same filters
    const wide = window.matchMedia("(min-width: 801px)");
    const close = () => element?.close();
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  return (
    <dialog
      ref={dialog}
      className={styles.sheet}
      aria-label="Filters"
      onClose={onClose}
      onClick={(click) => {
        // The content covers the whole dialog, so a click on the dialog itself is outside the panel
        if (click.target === dialog.current) dialog.current.close();
      }}
    >
      <div className={styles.content}>
        <FilterControls {...controls} />
        <button type="button" className={styles.close} onClick={() => dialog.current?.close()}>
          Show events
        </button>
      </div>
    </dialog>
  );
}
