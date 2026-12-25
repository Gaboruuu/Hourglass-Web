import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { App } from "@/App";

const notice = () => screen.queryByRole("dialog", { name: "This site isn't finished yet" });

beforeEach(() => {
  vi.stubGlobal("fetch", () => new Promise(() => {}));
  sessionStorage.clear();
});

test("shows the notice once per visit", async () => {
  render(<App />);
  expect(notice()).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Got it" }));
  expect(notice()).not.toBeInTheDocument();

  cleanup();
  render(<App />);
  expect(notice()).not.toBeInTheDocument();

  cleanup();
  sessionStorage.clear();
  render(<App />);
  expect(notice()).toBeInTheDocument();
});

test("also shows on a shared event link", () => {
  window.location.hash = "#/event/8";
  render(<App />);
  expect(notice()).toBeInTheDocument();
});

test("still closes when storage is blocked", async () => {
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new Error("blocked");
  });
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("blocked");
  });
  render(<App />);
  await userEvent.click(screen.getByRole("button", { name: "Got it" }));
  expect(notice()).not.toBeInTheDocument();
});
