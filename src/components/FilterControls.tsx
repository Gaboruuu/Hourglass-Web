import { useState } from "react";
import { gameIcon } from "@/data/art";
import { GAMES } from "@/data/games";
import { REGIONS } from "@/domain/time";
import type { GameId, Region } from "@/domain/types";
import { useFilters } from "@/state/filters";
import type { Theme } from "@/state/theme";
import styles from "./FilterControls.module.css";
import { Icon } from "./Icon";

export interface FilterControlsProps {
  /** Null while there are no events to count. */
  counts: Record<GameId, number> | null;
  region: Region;
  onRegionChange: (region: Region) => void;
  theme: Theme;
  onThemeToggle: () => void;
}

interface Props extends FilterControlsProps {
  /** Icons only. The names stay available to screen readers and as tooltips. */
  collapsed?: boolean;
  onExpand?: () => void;
}

/** The filters and settings, used by the sidebar on computers and the panel on phones. */
export function FilterControls(props: Props) {
  const { counts, region, onRegionChange, theme, onThemeToggle, collapsed = false, onExpand } = props;
  const { filters, setFilters } = useFilters();
  const [openedForRegion, setOpenedForRegion] = useState(false);
  const themeName = theme === "dark" ? "Light theme" : "Dark theme";
  const tooltip = (name: string) => (collapsed ? name : undefined);

  const toggleGame = (id: GameId) =>
    setFilters({
      games: filters.games.includes(id) ? filters.games.filter((game) => game !== id) : [...filters.games, id],
    });

  const shows = [
    { key: "events", icon: "events", name: "Events" },
    { key: "recurring", icon: "recurring", name: "Recurring" },
    { key: "dailyLogin", icon: "daily", name: "Daily login" },
  ] as const;

  return (
    <div className={`${styles.controls} ${collapsed ? styles.collapsed : ""}`}>
      <p className={styles.heading}>Games</p>
      <div className={styles.games} role="group" aria-label="Games">
        <button
          type="button"
          aria-pressed={!filters.games.length}
          title={tooltip("All games")}
          onClick={() => setFilters({ games: [] })}
        >
          <Icon name="games" />
          <span className={styles.name}>All games</span>
        </button>
        {GAMES.map(({ id, name }) => (
          <button
            key={id}
            type="button"
            aria-pressed={filters.games.includes(id)}
            title={tooltip(name)}
            onClick={() => toggleGame(id)}
          >
            <img src={gameIcon(id)} alt="" width={22} height={22} />
            {/* The space keeps screen readers from joining the name and number */}
            <span className={styles.name}>{name}</span> {counts && <span className={styles.count}>{counts[id]}</span>}
          </button>
        ))}
      </div>

      <p className={styles.heading}>Show</p>
      <div className={styles.group} role="group" aria-label="Show">
        {shows.map(({ key, icon, name }) => (
          <button
            key={key}
            type="button"
            aria-pressed={filters[key]}
            title={tooltip(name)}
            onClick={() => setFilters({ [key]: !filters[key] })}
          >
            <Icon name={icon} />
            <span className={styles.name}>{name}</span>
          </button>
        ))}
      </div>

      <p className={styles.heading}>Server region</p>
      <div className={styles.group}>
        {collapsed ? (
          <button
            type="button"
            title={`Server region: ${REGIONS[region].name}`}
            onClick={() => {
              setOpenedForRegion(true);
              onExpand?.();
            }}
          >
            <Icon name="region" />
            <span className={styles.name}>Change server region, now {REGIONS[region].name}</span>
          </button>
        ) : (
          <select
            aria-label="Server region"
            // The button that opened the sidebar is gone, so the keyboard continues here
            autoFocus={openedForRegion}
            value={region}
            onChange={(change) => onRegionChange(change.target.value as Region)}
          >
            {Object.entries(REGIONS).map(([id, { name }]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        )}
        <button type="button" title={tooltip(themeName)} onClick={onThemeToggle}>
          <Icon name="theme" />
          <span className={styles.name}>{themeName}</span>
        </button>
      </div>
    </div>
  );
}
