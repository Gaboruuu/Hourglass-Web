import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { App } from "@/App";
import { DONE_KEY } from "@/state/done";
import { makeApiEvent, respond } from "@/test/makeApiEvent";

const day = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);

const running = makeApiEvent({ event_id: 1, event_name: "Running", expiry_date: day(5) });
const upcoming = makeApiEvent({ event_id: 2, event_name: "Upcoming", start_date: day(4), expiry_date: day(20) });
const other = makeApiEvent({ event_id: 3, event_name: "Other", expiry_date: day(9) });
const old = makeApiEvent({ event_id: 9, event_name: "Old", start_date: "2026-01-01", expiry_date: "2026-01-20" });

/** Answers the list, and `single` for one event. */
const mockBackend = (single: () => Promise<Response> = respond({}, 404)) =>
  vi.stubGlobal(
    "fetch",
    vi.fn((url: string) => (url.includes("/id/") ? single() : respond([running, upcoming, other])())),
  );

const heading = (name: string) => screen.findByRole("heading", { level: 1, name });
const back = () => screen.getByRole("button", { name: "Back to events" });

beforeEach(() => {
  history.replaceState(null, "", "#/");
  mockBackend();
});

test("opens directly from a link, and Back goes to all events", async () => {
  window.location.hash = "#/event/1";
  render(<App />);
  expect(await heading("Running")).toBeInTheDocument();
  expect(document.title).toMatch(/^Running/);
  expect(screen.getByRole("timer")).toBeInTheDocument();
  await userEvent.click(back());
  await waitFor(() => expect(window.location.hash).toBe("#/"));
  expect(await screen.findByRole("searchbox")).toBeInTheDocument();
  expect(document.title).not.toMatch(/Running/);
});

test("Back returns to the filtered list, also after opening another event", async () => {
  const user = userEvent.setup();
  window.location.hash = "#/?game=gi&show=events&view=timeline";
  render(<App />);
  await user.click(await screen.findByRole("link", { name: /^Running.+Genshin/ }));
  await heading("Running");
  // The address is only the event, but the sidebar still shows the list's filters
  expect(window.location.hash).toBe("#/event/1");
  expect(screen.getAllByRole("button", { name: "Timeline" })[0]).toHaveAttribute("aria-pressed", "true");

  const more = within(screen.getByRole("region", { name: "More from Genshin Impact" }));
  await user.click(more.getByRole("link", { name: "Other" }));
  await heading("Other");
  await user.click(back());
  await waitFor(() => expect(window.location.hash).toBe("#/?game=gi&show=events&view=timeline"));
});

test("the keyboard is on the same event after Back", async () => {
  const user = userEvent.setup();
  window.location.hash = "#/?show=events&view=timeline";
  render(<App />);
  await user.click(await screen.findByRole("link", { name: /^Other.+Genshin/ }));
  await heading("Other");
  history.back();
  await waitFor(() => expect(screen.getByRole("link", { name: /^Other.+Genshin/ })).toHaveFocus());
});

test("Back returns to the scroll position, even if the scroll event didn't arrive", async () => {
  const user = userEvent.setup();
  let position = 0;
  vi.spyOn(window, "scrollY", "get").mockImplementation(() => position);
  vi.spyOn(window, "scrollTo").mockImplementation(((_: number, top: number) => {
    position = top;
  }) as typeof window.scrollTo);
  window.location.hash = "#/?show=events";
  render(<App />);
  await screen.findByRole("heading", { name: "Other" });
  await user.click(screen.getAllByRole("button", { name: "Timeline" })[0]!);
  const link = await screen.findByRole("link", { name: /^Other.+Genshin/ });
  position = 600;
  await user.click(link);
  await heading("Other");
  expect(position).toBe(0);
  history.back();
  await waitFor(() => expect(position).toBe(600));
});

test("changing a filter goes back to the list with it", async () => {
  const user = userEvent.setup();
  window.location.hash = "#/event/1";
  render(<App />);
  await heading("Running");
  await user.click(screen.getAllByRole("button", { name: "Timeline" })[0]!);
  expect(window.location.hash).toBe("#/?view=timeline");
});

test("marks a running event as done, but not an upcoming one", async () => {
  window.location.hash = "#/event/1";
  const { unmount } = render(<App />);
  await heading("Running");
  await userEvent.click(screen.getByRole("button", { name: "Mark Running as done" }));
  expect(localStorage.getItem(DONE_KEY)).toContain("1@");
  unmount();

  window.location.hash = "#/event/2";
  render(<App />);
  await heading("Upcoming");
  expect(screen.queryByRole("button", { name: "Mark Upcoming as done" })).not.toBeInTheDocument();
});

test("a recurring event shows its description", async () => {
  window.location.hash = "#/event/spiral-abyss";
  render(<App />);
  await heading("Spiral Abyss");
  expect(screen.getByText(/resets every month/)).toBeInTheDocument();
});

test("an old link shows the event with an ended message", async () => {
  mockBackend(respond(old));
  window.location.hash = "#/event/9";
  render(<App />);
  await heading("Old");
  expect(screen.getByText("This event has ended")).toBeInTheDocument();
  expect(screen.queryByRole("timer")).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Mark Old as done" })).not.toBeInTheDocument();
});

test.each(["999", "not-an-event"])("says when there is no event %s", async (id) => {
  window.location.hash = `#/event/${id}`;
  render(<App />);
  expect(await heading("Event not found")).toBeInTheDocument();
});

test("can try again when the event didn't load", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  mockBackend(respond({}, 429));
  window.location.hash = "#/event/9";
  render(<App />);
  await heading("Couldn't load this event");
  mockBackend(respond(old));
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(await heading("Old")).toBeInTheDocument();
});
