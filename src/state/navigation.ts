import { type RefObject, useEffect, useLayoutEffect, useRef } from "react";
import { useLocation, useNavigate, useNavigationType } from "react-router";

/** Kept with a details page in the browser's history, so the event's address stays short and good to share. */
export interface OpenedFrom {
  /** The filters and view of the list, as in its address. */
  list: string;
  /** How many pages back the list is. More than 1 after opening another event from a details page. */
  steps: number;
}

/** Null on the list, and on a details page opened directly from a link. */
export function useOpenedFrom(): OpenedFrom | null {
  const { pathname, state } = useLocation();
  const from = state as Partial<OpenedFrom> | null;
  if (pathname === "/" || typeof from?.list !== "string" || typeof from.steps !== "number") return null;
  return { list: from.list, steps: from.steps };
}

/** What a link to an event has to pass on. */
export function useLinkState(): OpenedFrom | null {
  const { pathname, search } = useLocation();
  const from = useOpenedFrom();
  if (pathname === "/") return { list: search, steps: 1 };
  return from && { ...from, steps: from.steps + 1 };
}

export function useBackToList() {
  const navigate = useNavigate();
  const from = useOpenedFrom();
  return () => void (from ? navigate(-from.steps) : navigate("/"));
}

const SCROLL_KEY = "hourglass-scroll";

function readPositions(): Record<string, number> {
  try {
    return (JSON.parse(sessionStorage.getItem(SCROLL_KEY) ?? "{}") as Record<string, number> | null) ?? {};
  } catch {
    return {};
  }
}

/**
 * New pages start at the top, Back and Forward return to where the visitor was.
 * The browser can't do this itself, because it scrolls before React has drawn the page.
 */
export function useScrollAndFocus(main: RefObject<HTMLElement | null>) {
  const { key, pathname } = useLocation();
  const type = useNavigationType();
  const page = `${key} ${pathname}`;
  const positions = useRef<Record<string, number> | null>(null);
  const previousPath = useRef(pathname);

  useEffect(() => {
    history.scrollRestoration = "manual";
    // For a reload, or coming back from another site
    const save = () => {
      try {
        sessionStorage.setItem(SCROLL_KEY, JSON.stringify(positions.current));
      } catch {
        // Storage blocked: the page just starts at the top
      }
    };
    window.addEventListener("pagehide", save);
    return () => window.removeEventListener("pagehide", save);
  }, []);

  useLayoutEffect(() => {
    const saved = (positions.current ??= readPositions());
    // A replaced address is a changed filter: stay where we are
    if (type !== "REPLACE") window.scrollTo(0, type === "POP" ? (saved[page] ?? 0) : 0);

    const remember = () => {
      saved[page] = window.scrollY;
    };
    remember();
    // A scroll event can arrive late on a busy page, so also look right before the page can change
    const moments = ["scroll", "click", "popstate"];
    for (const moment of moments) window.addEventListener(moment, remember, { capture: true, passive: true });
    return () => {
      for (const moment of moments) window.removeEventListener(moment, remember, { capture: true });
    };
  }, [page, type]);

  // The link or button that was pressed is gone now, and the keyboard would start again at the top
  useLayoutEffect(() => {
    const previous = previousPath.current;
    previousPath.current = pathname;
    // On <main> after opening an event, on <body> when the pressed element was removed
    const lost = document.activeElement === document.body || document.activeElement === main.current;
    if (previous === pathname || !lost) return;
    const opened = main.current?.querySelector<HTMLElement>(`article a[href=${JSON.stringify(`#${previous}`)}]`);
    (opened ?? main.current)?.focus({ preventScroll: true });
  }, [main, pathname]);
}
