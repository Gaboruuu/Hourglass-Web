import { render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { App } from "@/App";
import { respond } from "@/test/makeApiEvent";

// Superstring Dimension is the recurring event that closes: Monday to Wednesday and Friday to Sunday in Europe
const OPEN = "2026-12-29T12:00Z";
const CLOSED = "2026-12-31T12:00Z";

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(respond([])));
});

afterEach(() => {
  vi.useRealTimers();
});

async function show(now: string, address: string) {
  vi.useFakeTimers({ now: new Date(now), toFake: ["Date"] });
  window.location.hash = address;
  render(<App />);
  const heading = await screen.findByRole("heading", { name: "Superstring Dimension" });
  return within(heading.closest("article")!);
}

test.each(["#/", "#/event/superstring-dimension"])("is upcoming while it's closed, on %s", async (address) => {
  const event = await show(CLOSED, address);
  expect(event.getByText("Upcoming")).toBeInTheDocument();
  expect(event.getByText("Starts in")).toBeInTheDocument();
  expect(event.queryByText(/^(Ends|Resets) in/)).not.toBeInTheDocument();
  expect(event.queryByText("Resets")).not.toBeInTheDocument();
  expect(event.queryByRole("button")).not.toBeInTheDocument();
});

test("says so in the timeline too", async () => {
  const event = await show(CLOSED, "#/?view=timeline");
  expect(event.getByText("Starts in")).toBeInTheDocument();
});

test("ends instead of resetting while it's open", async () => {
  const event = await show(OPEN, "#/");
  expect(event.queryByText("Upcoming")).not.toBeInTheDocument();
  expect(event.getByText("Ends in")).toBeInTheDocument();
  expect(event.getByRole("button", { name: "Mark Superstring Dimension as done" })).toBeInTheDocument();
  expect(screen.getByRole("main")).toHaveTextContent("Superstring Dimension ends first, in 1 day.");
});
