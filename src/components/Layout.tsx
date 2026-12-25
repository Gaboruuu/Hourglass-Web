import { useMemo, useRef, useState } from "react";
import { Outlet } from "react-router";
import { buildEvents } from "@/domain/events";
import { countByGame } from "@/domain/filters";
import { MINUTE } from "@/domain/time";
import { useDone } from "@/state/done";
import { useEvents } from "@/state/events";
import { useFilters } from "@/state/filters";
import { useScrollAndFocus } from "@/state/navigation";
import type { PageData } from "@/state/page";
import { useRegion, useSidebarCollapsed } from "@/state/settings";
import { useTheme } from "@/state/theme";
import { useNow } from "@/state/useNow";
import type { FilterControlsProps } from "./FilterControls";
import { FilterSheet } from "./FilterSheet";
import { Footer } from "./Footer";
import { Icon } from "./Icon";
import styles from "./Layout.module.css";
import { Logo } from "./Logo";
import { Sidebar } from "./Sidebar";
import { ViewSwitch } from "./ViewSwitch";

export function Layout() {
  const { saved } = useEvents();
  const { filters } = useFilters();
  const { theme, toggleTheme } = useTheme();
  const [region, setRegion] = useRegion();
  const [collapsed, setCollapsed] = useSidebarCollapsed();
  const { done, toggleDone } = useDone();
  const [sheetOpen, setSheetOpen] = useState(false);
  const main = useRef<HTMLElement>(null);
  useScrollAndFocus(main);
  const now = useNow(MINUTE);
  const events = useMemo(() => (saved ? buildEvents(saved.events, region, now) : null), [saved, region, now]);

  const controls: FilterControlsProps = {
    counts: events && countByGame(events, filters),
    region,
    onRegionChange: setRegion,
    theme,
    onThemeToggle: toggleTheme,
  };
  const active = filters.games.length + Number(filters.events) + Number(filters.recurring) + Number(filters.dailyLogin);

  return (
    <>
      {/* A normal skip link would change the hash, which is the page address here */}
      <button type="button" className={styles.skip} onClick={() => main.current?.focus()}>
        Skip to content
      </button>
      <header className={styles.bar}>
        <Logo />
        <div>
          <ViewSwitch iconsOnly />
          <button
            type="button"
            aria-haspopup="dialog"
            aria-label={active ? `Filters (${active})` : "Filters"}
            onClick={() => setSheetOpen(true)}
          >
            <Icon name="filter" />
            Filters
            {active > 0 && <span className={styles.badge}>{active}</span>}
          </button>
        </div>
      </header>
      {sheetOpen && <FilterSheet {...controls} onClose={() => setSheetOpen(false)} />}
      <div className={`${styles.layout} ${collapsed ? styles.collapsed : ""}`}>
        <Sidebar {...controls} collapsed={collapsed} onCollapsedChange={setCollapsed} />
        <div className={styles.page}>
          <main ref={main} className={styles.main} tabIndex={-1}>
            <Outlet context={{ events, region, now, done, toggleDone } satisfies PageData} />
          </main>
          <Footer />
        </div>
      </div>
    </>
  );
}
