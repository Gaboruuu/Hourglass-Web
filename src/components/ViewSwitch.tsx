import { useFilters, type View } from "@/state/filters";
import { Icon } from "./Icon";
import styles from "./ViewSwitch.module.css";

const VIEWS: { id: View; name: string }[] = [
  { id: "cards", name: "Cards" },
  { id: "timeline", name: "Timeline" },
];

/** "stacked" is for the collapsed sidebar. */
export function ViewSwitch({ iconsOnly = false, stacked = false }: { iconsOnly?: boolean; stacked?: boolean }) {
  const { view, setView } = useFilters();

  return (
    <div className={`${styles.switch} ${stacked ? styles.stacked : ""}`} role="group" aria-label="View">
      {VIEWS.map(({ id, name }) => (
        <button
          key={id}
          type="button"
          aria-pressed={view === id}
          aria-label={name}
          title={iconsOnly ? name : undefined}
          onClick={() => setView(id)}
        >
          <Icon name={id} />
          {!iconsOnly && name}
        </button>
      ))}
    </div>
  );
}
