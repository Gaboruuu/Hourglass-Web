import { fireEvent, render } from "@testing-library/react";
import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { cropFor, eventPictures, gameIcon } from "@/data/art";
import { GAMES } from "@/data/games";
import { recurringEvents } from "@/domain/events";
import { makeEvent, NOW } from "@/test/makeEvent";
import { EventPicture } from "./EventPicture";

const REMOTE = "https://example.com/event.webp";
const picture = (container: HTMLElement) => container.querySelector("img")?.getAttribute("src");

test("shows the event's own picture, then the backup when it doesn't load", () => {
  const { container } = render(<EventPicture event={makeEvent({ picture: REMOTE })} />);
  expect(picture(container)).toBe(REMOTE);
  fireEvent.error(container.querySelector("img")!);
  expect(picture(container)).toBe("/art/backups/gi.webp");
  // Even the backup can fail: then the empty frame stays, without a broken picture icon
  fireEvent.error(container.querySelector("img")!);
  expect(container.querySelector("img")).toBeNull();
});

test("never shows a picture with another site's name on it", () => {
  expect(eventPictures(makeEvent({ id: "90386", picture: REMOTE, game: "zzz" }))).toEqual(["/art/backups/zzz.webp"]);
});

test("shows the backup when the event has no picture", () => {
  const { container } = render(<EventPicture event={makeEvent({ picture: null, game: "wuwa" })} />);
  expect(picture(container)).toBe("/art/backups/wuwa.webp");
});

test("cuts the text off the bottom of a database picture, but not off our own", () => {
  const event = makeEvent({ picture: REMOTE, game: "zzz" });
  expect(cropFor(event, REMOTE)?.bottom).toBeGreaterThan(0);
  expect(cropFor(event, "/art/backups/zzz.webp")).toBeUndefined();
  expect(cropFor(makeEvent({ picture: REMOTE, game: "gi" }), REMOTE)).toBeUndefined();
});

test("every picture of our own exists", () => {
  const files = [
    ...GAMES.map((game) => gameIcon(game.id)),
    ...GAMES.flatMap((game) => eventPictures(makeEvent({ game: game.id }))),
    ...recurringEvents("europe", NOW).flatMap(eventPictures),
  ];
  expect(files).toHaveLength(21);
  expect(files.filter((file) => !existsSync(`public${file}`))).toEqual([]);
});
