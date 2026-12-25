import { act, cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { App } from "@/App";
import { REGION_KEY, SIDEBAR_KEY } from "@/state/settings";
import { makeApiEvent, respond } from "@/test/makeApiEvent";

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(
      respond([
        makeApiEvent({ event_id: 1, event_name: "Genshin daily", daily_login: 1 }),
        makeApiEvent({ event_id: 2, event_name: "Genshin main" }),
        makeApiEvent({ event_id: 3, event_name: "Zenless main", game_id: 2 }),
      ]),
    ),
  );
});

const open = async () => {
  render(<App />);
  await screen.findAllByRole("article");
  return within(screen.getByRole("complementary", { name: "View and filters" }));
};
const main = () => within(screen.getByRole("main"));
const names = () =>
  main()
    .queryAllByRole("article")
    .map((event) => event.querySelector("h2, h3")?.textContent);
const RECURRING = 11;

test("each filter works alone and all of them combine", async () => {
  const user = userEvent.setup();
  const sidebar = await open();
  expect(names()).toHaveLength(3 + RECURRING);

  await user.click(sidebar.getByRole("button", { name: "Events" }));
  expect(names().sort()).toEqual(["Genshin daily", "Genshin main", "Zenless main"]);

  await user.click(sidebar.getByRole("button", { name: /^Genshin Impact/ }));
  expect(names().sort()).toEqual(["Genshin daily", "Genshin main"]);

  await user.click(sidebar.getByRole("button", { name: "Daily login" }));
  expect(names()).toEqual(["Genshin daily"]);

  await user.click(sidebar.getByRole("button", { name: "Daily login" }));
  await user.type(main().getByRole("searchbox"), "MAIN");
  expect(names()).toEqual(["Genshin main"]);

  await user.click(sidebar.getByRole("button", { name: "All games" }));
  expect(names().sort()).toEqual(["Genshin main", "Zenless main"]);
});

test("Recurring alone hides events, and both together show everything", async () => {
  const user = userEvent.setup();
  const sidebar = await open();
  await user.click(sidebar.getByRole("button", { name: "Recurring" }));
  expect(names()).toHaveLength(RECURRING);
  await user.click(sidebar.getByRole("button", { name: "Events" }));
  expect(names()).toHaveLength(3 + RECURRING);
});

test("several games can be chosen, and their numbers follow the other filters", async () => {
  const user = userEvent.setup();
  const sidebar = await open();
  await user.click(sidebar.getByRole("button", { name: "Events" }));
  await user.click(sidebar.getByRole("button", { name: "Genshin Impact 2" }));
  await user.click(sidebar.getByRole("button", { name: "Zenless Zone Zero 1" }));
  expect(names()).toHaveLength(3);
  expect(sidebar.getByRole("button", { name: "Honkai: Star Rail 0" })).toBeInTheDocument();
  expect(sidebar.getByRole("button", { name: "All games" })).toHaveAttribute("aria-pressed", "false");
});

test("filters, search and view survive a reload", async () => {
  const user = userEvent.setup();
  const sidebar = await open();
  await user.click(sidebar.getByRole("button", { name: "Events" }));
  await user.click(sidebar.getByRole("button", { name: "Timeline" }));
  await user.type(main().getByRole("searchbox"), "genshin");
  const before = names();
  expect(window.location.hash).toBe("#/?show=events&q=genshin&view=timeline");

  cleanup();
  const again = await open();
  expect(names()).toEqual(before);
  expect(main().getByRole("searchbox")).toHaveValue("genshin");
  expect(again.getByRole("button", { name: "Timeline" })).toHaveAttribute("aria-pressed", "true");
});

test("offers to clear the filters when nothing matches", async () => {
  const user = userEvent.setup();
  await open();
  await user.type(main().getByRole("searchbox"), "no such event");
  expect(screen.getByRole("heading", { name: "No events found" })).toBeInTheDocument();
  await user.click(main().getByRole("button", { name: "Clear filters" }));
  expect(names()).toHaveLength(3 + RECURRING);
  expect(main().getByRole("searchbox")).toHaveValue("");
});

test("clearing the filters also empties a search that still has the cursor", async () => {
  const user = userEvent.setup();
  await open();
  await user.type(main().getByRole("searchbox"), "genshin");
  expect(names()).toHaveLength(4);
  act(() => {
    window.location.hash = "#/";
  });
  await waitFor(() => expect(names()).toHaveLength(3 + RECURRING));
  expect(main().getByRole("searchbox")).toHaveFocus();
  expect(main().getByRole("searchbox")).toHaveValue("");
});

test("filters work with the keyboard", async () => {
  const user = userEvent.setup();
  const sidebar = await open();
  sidebar.getByRole("button", { name: "Events" }).focus();
  await user.keyboard("{Enter}");
  expect(names()).toHaveLength(3);
  await user.tab();
  expect(sidebar.getByRole("button", { name: "Recurring" })).toHaveFocus();
  await user.keyboard(" ");
  expect(names()).toHaveLength(3 + RECURRING);
});

test("remembers the region", async () => {
  const user = userEvent.setup();
  const sidebar = await open();
  await user.selectOptions(sidebar.getByRole("combobox", { name: "Server region" }), "Asia");
  expect(localStorage.getItem(REGION_KEY)).toBe("asia");

  cleanup();
  const again = await open();
  expect(again.getByRole("combobox", { name: "Server region" })).toHaveValue("asia");
});

test("an unknown saved region falls back to Europe", async () => {
  localStorage.setItem(REGION_KEY, "toString");
  const sidebar = await open();
  expect(sidebar.getByRole("combobox", { name: "Server region" })).toHaveValue("europe");
});

test("the collapsed sidebar keeps its names and is remembered", async () => {
  const user = userEvent.setup();
  const sidebar = await open();
  await user.click(sidebar.getByRole("button", { name: "Collapse sidebar" }));
  expect(localStorage.getItem(SIDEBAR_KEY)).toBe("collapsed");
  expect(sidebar.getByRole("button", { name: /^Genshin Impact/ })).toHaveAttribute("title", "Genshin Impact");

  await user.click(sidebar.getByRole("button", { name: "Change server region, now Europe" }));
  expect(localStorage.getItem(SIDEBAR_KEY)).toBe("full");
  expect(sidebar.getByRole("combobox", { name: "Server region" })).toHaveFocus();
});

test("the phone panel filters the list and shows how many filters are on", async () => {
  const user = userEvent.setup();
  await open();
  await user.click(screen.getByRole("button", { name: "Filters" }));
  const panel = within(screen.getByRole("dialog", { name: "Filters" }));
  await user.click(panel.getByRole("button", { name: "Events" }));
  await user.click(panel.getByRole("button", { name: /^Zenless/ }));
  await user.click(panel.getByRole("button", { name: "Show events" }));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(names()).toEqual(["Zenless main"]);
  expect(screen.getByRole("button", { name: "Filters (2)" })).toBeInTheDocument();
});

test("everything still works when storage is blocked", async () => {
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new Error("blocked");
  });
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("blocked");
  });
  const user = userEvent.setup();
  const sidebar = await open();
  await user.selectOptions(sidebar.getByRole("combobox", { name: "Server region" }), "America");
  await user.click(sidebar.getByRole("button", { name: "Collapse sidebar" }));
  expect(sidebar.getByRole("button", { name: "Change server region, now America" })).toBeInTheDocument();
});

test("the skip button moves the keyboard to the events", async () => {
  const user = userEvent.setup();
  await open();
  await user.click(screen.getByRole("button", { name: "Skip to content" }));
  expect(screen.getByRole("main")).toHaveFocus();
});
