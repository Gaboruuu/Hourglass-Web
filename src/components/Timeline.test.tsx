import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { App } from "@/App";
import { DONE_KEY } from "@/state/done";
import { makeApiEvent, respond } from "@/test/makeApiEvent";

const day = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);

beforeEach(() => {
  window.location.hash = "#/?show=events&view=timeline";
  vi.stubGlobal(
    "fetch",
    vi.fn(
      respond([
        makeApiEvent({ event_id: 1, event_name: "Running", expiry_date: day(5) }),
        makeApiEvent({ event_id: 2, event_name: "Upcoming", game_id: 2, start_date: day(4), expiry_date: day(20) }),
      ]),
    ),
  );
});

const showOnPhone = () =>
  vi
    .spyOn(window, "matchMedia")
    .mockImplementation(() => Object.assign(new EventTarget(), { matches: true }) as MediaQueryList);

test("groups the bars by game and remembers it", async () => {
  const user = userEvent.setup();
  render(<App />);
  expect(await screen.findAllByRole("article")).toHaveLength(2);
  expect(screen.queryByRole("region", { name: "Genshin Impact" })).not.toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Group by game" }));
  const group = within(screen.getByRole("region", { name: "Genshin Impact" }));
  expect(group.getAllByRole("article")).toHaveLength(1);
  expect(screen.queryByRole("region", { name: "Wuthering Waves" })).not.toBeInTheDocument();

  cleanup();
  render(<App />);
  expect(await screen.findByRole("region", { name: "Zenless Zone Zero" })).toBeInTheDocument();
});

test("a bar tells its game, state and time in words too", async () => {
  render(<App />);
  const bar = (await screen.findByRole("heading", { name: "Upcoming" })).closest("article");
  expect(bar).toHaveTextContent(/Zenless Zone Zero, .+ – .+\. Starts in/);
});

test("phones get the day list, where events can be marked as done", async () => {
  showOnPhone();
  const user = userEvent.setup();
  render(<App />);
  await user.click(await screen.findByRole("button", { name: "Mark Running as done" }));
  expect(screen.getByRole("button", { name: "Mark Running as done" })).toHaveAttribute("aria-pressed", "true");
  expect(localStorage.getItem(DONE_KEY)).toContain("1@");
  expect(screen.queryByRole("button", { name: "Mark Upcoming as done" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Group by game" })).not.toBeInTheDocument();
});
