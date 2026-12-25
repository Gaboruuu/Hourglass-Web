import { expect, test } from "vitest";
import { at, makeEvent, NOW } from "@/test/makeEvent";
import { DAY, HOUR, localMondays } from "./time";
import { placeLabel, positionIn, spreadOut, timelineRange } from "./timeline";

test("shows 5 days back and 40 ahead, more for a late start, but never without limit", () => {
  const days = (start: number) => {
    const range = timelineRange([makeEvent({ start })], NOW);
    return [(range.start - NOW) / DAY, (range.end - NOW) / DAY];
  };
  expect(days(NOW)).toEqual([-5, 40]);
  expect(days(NOW + 50 * DAY)).toEqual([-5, 57]);
  expect(days(NOW + 3650 * DAY)).toEqual([-5, 75]);
  expect(timelineRange([], NOW).end).toBe(NOW + 40 * DAY);
});

test("positions stay inside the range", () => {
  const range = { start: 0, end: 100 };
  expect([-10, 0, 25, 100, 400].map((time) => positionIn(range, time))).toEqual([0, 0, 0.25, 1, 1]);
});

test("puts the label in the first place where it fits", () => {
  const place = (barLeft: number, barRight: number, labelWidth = 200) =>
    placeLabel({ barLeft, barRight, labelWidth, pictureWidth: 50, plotWidth: 600 });
  expect(place(100, 350)).toBe("inside");
  expect(place(100, 349)).toBe("right");
  expect(place(200, 401)).toBe("left");
  expect(place(150, 401, 250)).toBe("over");
  expect(place(250, 500, 400)).toBe("wrapOver");
  expect(place(350, 500, 400)).toBe("wrapLeft");
});

test("a label never needs more room than its place has", () => {
  const plotWidth = 500;
  for (let barLeft = 0; barLeft <= 500; barLeft += 20) {
    for (let barRight = barLeft + 4; barRight <= 500; barRight += 20) {
      for (const labelWidth of [80, 200, 320]) {
        const place = placeLabel({ barLeft, barRight, pictureWidth: 50, plotWidth, labelWidth });
        if (place === "right") expect(barRight + labelWidth).toBeLessThanOrEqual(plotWidth);
        if (place === "left") expect(barLeft - labelWidth).toBeGreaterThanOrEqual(0);
        if (place === "inside") expect(barLeft + 50 + labelWidth).toBeLessThanOrEqual(barRight);
        if (place === "over") expect(Math.min(barLeft + 50, barRight) + labelWidth).toBeLessThanOrEqual(plotWidth);
      }
    }
  }
});

test("leaves out dates that would touch each other or Today", () => {
  const today = { start: 80, end: 140 };
  expect(spreadOut([0, 30, 60, 100, 140, 170, 240], 60, today)).toEqual([0, 140, 240]);
  expect(spreadOut([21, 200], 60, today)).toEqual([200]);
});

test("Mondays are midnight on the visitor's calendar, also across clock changes", () => {
  // Clocks change on 8 March (New York) and 29 March (Bucharest)
  const mondays = localMondays({ start: at("2027-03-01T12:00Z"), end: at("2027-04-14T12:00Z") });
  expect(mondays).toHaveLength(6);
  for (const monday of mondays) {
    const date = new Date(monday);
    expect([date.getDay(), date.getHours(), date.getMinutes()]).toEqual([1, 0, 0]);
  }
  expect(mondays.every((monday, index) => !index || Math.abs(monday - mondays[index - 1]! - 7 * DAY) <= HOUR)).toBe(true);
});
