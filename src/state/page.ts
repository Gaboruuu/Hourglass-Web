import { useOutletContext } from "react-router";
import type { HourglassEvent, Region } from "@/domain/types";

/** What Layout works out once for the sidebar and every page. */
export interface PageData {
  /** All events in the chosen region, before filtering. Null until the first list arrives. */
  events: HourglassEvent[] | null;
  region: Region;
  /** Updated every minute. */
  now: number;
  /** Keys of the events marked as done. */
  done: ReadonlySet<string>;
  toggleDone: (key: string) => void;
}

export const usePageData = () => useOutletContext<PageData>();
