import { Link } from "react-router";
import styles from "./Logo.module.css";

export function Logo({ iconOnly = false }: { iconOnly?: boolean }) {
  return (
    <Link to="/" className={styles.logo} aria-label="Hourglass, all events">
      <img src="/icon.png" alt="" width={34} height={34} />
      {!iconOnly && "Hourglass"}
    </Link>
  );
}
