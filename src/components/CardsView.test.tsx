import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { App } from "@/App";
import { makeApiEvent, respond } from "@/test/makeApiEvent";

const day = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);

beforeEach(() => {
  window.location.hash = "#/?show=events";
  vi.stubGlobal(
    "fetch",
    vi.fn(
      respond([
        makeApiEvent({ event_id: 1, event_name: "First", expiry_date: day(3) }),
        makeApiEvent({ event_id: 2, event_name: "Second", expiry_date: day(5), daily_login: 1 }),
        makeApiEvent({ event_id: 3, event_name: "Later", start_date: day(4), expiry_date: day(20) }),
      ]),
    ),
  );
});

const card = async (name: string) => within((await screen.findByRole("heading", { name })).closest("article")!);
const region = (name: string) => within(screen.getByRole("region", { name }));

test("marking the banner as done moves the next event up, and undo brings it back", async () => {
  const user = userEvent.setup();
  render(<App />);
  expect((await card("First")).getByRole("timer")).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("2 events end this week");

  await user.click(screen.getByRole("button", { name: "Mark First as done" }));
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("1 event ends this week");
  expect((await card("Second")).getByRole("timer")).toBeInTheDocument();
  const undo = region("Done").getByRole("button", { name: "Mark First as done" });
  expect(undo).toHaveAttribute("aria-pressed", "true");
  expect(undo).toHaveFocus();

  await user.keyboard("{Enter}");
  expect(screen.queryByRole("region", { name: "Done" })).not.toBeInTheDocument();
  expect((await card("First")).getByRole("timer")).toBeInTheDocument();
});

test("done events are still done after a reload", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(await screen.findByRole("button", { name: "Mark Second as done" }));
  cleanup();
  render(<App />);
  await screen.findByRole("region", { name: "Done" });
  expect(region("Done").getByRole("heading", { name: "Second" })).toBeInTheDocument();
});

test("an upcoming event can't be marked as done", async () => {
  render(<App />);
  const later = await card("Later");
  expect(later.getByText("Starts in")).toBeInTheDocument();
  expect(later.queryByRole("button")).not.toBeInTheDocument();
});

test("a daily login event says so", async () => {
  render(<App />);
  await (await card("Later")).findByText("Main");
  await userEvent.click(screen.getByRole("button", { name: "Mark First as done" }));
  expect((await card("Second")).getByText("Daily login")).toBeInTheDocument();
});
