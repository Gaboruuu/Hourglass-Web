import { useState } from "react";

export type Theme = "dark" | "light";

/** index.html reads the same key before the first paint. */
export const THEME_KEY = "hourglass-theme";

const currentTheme = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(currentTheme);

  const toggleTheme = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    setTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Storage blocked: the theme still changes, it just isn't remembered
    }
  };

  return { theme, toggleTheme };
}
