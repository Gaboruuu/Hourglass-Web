import { useEffect, useState } from "react";

/** The current time, updated every `interval` milliseconds and when the visitor returns to the tab. */
export function useNow(interval: number): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const update = () => setNow(Date.now());
    const timer = setInterval(update, interval);
    // Browsers slow down timers in hidden tabs
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [interval]);

  return now;
}
