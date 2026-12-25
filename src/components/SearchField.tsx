import { useEffect, useRef } from "react";
import { useFilters } from "@/state/filters";
import styles from "./SearchField.module.css";

export function SearchField() {
  const { filters, setFilters } = useFilters();
  const input = useRef<HTMLInputElement>(null);
  // Typed texts the address hasn't caught up with yet
  const pending = useRef<string[]>([]);

  // The address follows a moment after each key press. Writing those late updates back would drop letters,
  // so only a change from somewhere else (Clear filters, Back) replaces the text
  useEffect(() => {
    if (!input.current) return;
    const typed = pending.current.indexOf(filters.query);
    if (typed >= 0 && input.current.value !== filters.query) {
      pending.current = pending.current.slice(typed + 1);
    } else {
      pending.current = [];
      input.current.value = filters.query;
    }
  }, [filters.query]);

  return (
    <input
      ref={input}
      type="search"
      className={styles.search}
      placeholder="Search events"
      aria-label="Search events"
      defaultValue={filters.query}
      onChange={(change) => {
        pending.current.push(change.target.value);
        setFilters({ query: change.target.value });
      }}
    />
  );
}
