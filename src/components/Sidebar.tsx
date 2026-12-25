import { FilterControls, type FilterControlsProps } from "./FilterControls";
import { Icon } from "./Icon";
import { Logo } from "./Logo";
import styles from "./Sidebar.module.css";
import { ViewSwitch } from "./ViewSwitch";

interface Props extends FilterControlsProps {
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
}

export function Sidebar({ collapsed, onCollapsedChange, ...controls }: Props) {
  return (
    <aside className={`${styles.sidebar} ${collapsed ? styles.collapsed : ""}`} aria-label="View and filters">
      <Logo iconOnly={collapsed} />
      <div className={styles.view}>
        {!collapsed && <p>View</p>}
        <ViewSwitch iconsOnly={collapsed} stacked={collapsed} />
      </div>
      <FilterControls {...controls} collapsed={collapsed} onExpand={() => onCollapsedChange(false)} />
      <button
        type="button"
        className={styles.fold}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        title={collapsed ? "Expand sidebar" : undefined}
        onClick={() => onCollapsedChange(!collapsed)}
      >
        <Icon name={collapsed ? "expand" : "collapse"} />
        {!collapsed && "Collapse"}
      </button>
    </aside>
  );
}
