import { act, fireEvent, render, screen } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { saveEvents } from "@/api/events";
import { App } from "@/App";
import { MINUTE } from "@/domain/time";
import { makeApiEvent, respond } from "@/test/makeApiEvent";
import { EventsProvider } from "./EventsProvider";

const fetchMock = vi.fn<(url: string, init: RequestInit) => Promise<Response>>();

beforeEach(() => {
  vi.useFakeTimers();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
});

const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
const showPage = async () => {
  render(
    <App />,
  );
  await wait(0);
};
const answerAfter = (ms: number) => () =>
  new Promise<Response>((resolve) => setTimeout(() => resolve(Response.json([makeApiEvent()])), ms));

test("goes from loading to waking up to the events", async () => {
  fetchMock.mockImplementation(answerAfter(20_000));
  await showPage();
  expect(screen.getByRole("status")).toHaveTextContent("Loading events");
  await wait(5_000);
  expect(screen.getByRole("status")).toHaveTextContent("Waking up the server");
  await wait(15_000);
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
  expect(screen.getByText("Test Event", { selector: "article h2 a, article h3 a" })).toBeInTheDocument();
});

test("shows the saved list at once, then the new one", async () => {
  saveEvents({ savedAt: Date.now(), events: [makeApiEvent({ event_name: "Old Event" })] });
  fetchMock.mockImplementation(answerAfter(20_000));
  await showPage();
  await wait(10_000);
  expect(screen.getByText("Old Event", { selector: "article h2 a, article h3 a" })).toBeInTheDocument();
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
  await wait(10_000);
  expect(screen.getByText("Test Event", { selector: "article h2 a, article h3 a" })).toBeInTheDocument();
  expect(screen.queryByText("Old Event", { selector: "article h2 a, article h3 a" })).not.toBeInTheDocument();
});

test("keeps the saved list and says so when the update fails", async () => {
  saveEvents({ savedAt: Date.now(), events: [makeApiEvent()] });
  fetchMock.mockImplementation(respond({}, 500));
  await showPage();
  await wait(3_000);
  expect(screen.getByRole("alert")).toHaveTextContent("You're seeing the list from");
  expect(screen.getByText("Test Event", { selector: "article h2 a, article h3 a" })).toBeInTheDocument();
});

test("can try again after an error", async () => {
  fetchMock.mockImplementation(respond({}, 429));
  await showPage();
  expect(screen.getByRole("alert")).toHaveTextContent("Couldn't load the events");
  fetchMock.mockImplementation(respond([makeApiEvent()]));
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  await wait(0);
  expect(screen.getByText("Test Event", { selector: "article h2 a, article h3 a" })).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("refreshes when the visitor returns, but only after 30 minutes", async () => {
  fetchMock.mockImplementation(respond([makeApiEvent()]));
  await showPage();
  await wait(29 * MINUTE);
  fireEvent(document, new Event("visibilitychange"));
  await wait(0);
  expect(fetchMock).toHaveBeenCalledTimes(1);
  await wait(MINUTE);
  fireEvent(document, new Event("visibilitychange"));
  await wait(0);
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

test("tries again when the connection is back", async () => {
  fetchMock.mockImplementation(respond({}, 429));
  await showPage();
  fetchMock.mockImplementation(respond([makeApiEvent()]));
  fireEvent(window, new Event("online"));
  await wait(0);
  expect(screen.getByText("Test Event", { selector: "article h2 a, article h3 a" })).toBeInTheDocument();
});

test("stops its request when it's removed", async () => {
  fetchMock.mockImplementation(() => new Promise(() => {}));
  const { unmount } = render(
    <StrictMode>
      <EventsProvider>{null}</EventsProvider>
    </StrictMode>,
  );
  unmount();
  expect(fetchMock.mock.calls.every(([, init]) => init.signal?.aborted)).toBe(true);
});
