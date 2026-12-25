import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { App } from "@/App";
import { THEME_KEY } from "@/state/theme";

// These tests are about the frame around the page, so the events never arrive
beforeEach(() => {
  vi.stubGlobal("fetch", () => new Promise(() => {}));
});

test("shows the events page", () => {
  render(<App />);
  expect(screen.getByRole("heading", { name: "Events" })).toBeInTheDocument();
});

test("sends unknown addresses to the events page", () => {
  window.location.hash = "#/nothing-here";
  render(<App />);
  expect(screen.getByRole("heading", { name: "Events" })).toBeInTheDocument();
  expect(window.location.hash).toBe("#/");
});

test("switches the theme and remembers it", async () => {
  render(<App />);
  await userEvent.click(screen.getByRole("button", { name: "Use light theme" }));
  expect(document.documentElement.dataset.theme).toBe("light");
  expect(localStorage.getItem(THEME_KEY)).toBe("light");

  await userEvent.click(screen.getByRole("button", { name: "Use dark theme" }));
  expect(document.documentElement.dataset.theme).toBe("dark");
  expect(localStorage.getItem(THEME_KEY)).toBe("dark");
});

test("still switches the theme when storage is blocked", async () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("blocked");
  });
  render(<App />);
  await userEvent.click(screen.getByRole("button", { name: "Use light theme" }));
  expect(document.documentElement.dataset.theme).toBe("light");
});
