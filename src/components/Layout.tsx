import { Link, Outlet } from "react-router";
import { useTheme } from "@/state/theme";
import styles from "./Layout.module.css";

export function Layout() {
  const { theme, toggleTheme } = useTheme();

  return (
    <>
      <header className={styles.header}>
        <Link to="/" className={styles.logo}>
          <img src="/icon.png" alt="" width={34} height={34} />
          Hourglass
        </Link>
        <button type="button" className={styles.button} onClick={toggleTheme}>
          {theme === "dark" ? "Use light theme" : "Use dark theme"}
        </button>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </>
  );
}
