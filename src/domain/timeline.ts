import { DAY } from "./time";
import type { HourglassEvent, Period } from "./types";

const DAYS_BEFORE = 5;
const DAYS_AFTER = 40;
/** A wrong date far in the future shouldn't squeeze every other bar. */
const MAX_DAYS_AFTER = 75;
const DAYS_AFTER_LAST_START = 7;

/** The days the timeline shows. It gets longer when an event starts after the usual 40 days. */
export function timelineRange(events: readonly HourglassEvent[], now: number): Period {
  const lastStart = Math.max(now, ...events.map((event) => event.start));
  const end = Math.max(now + DAYS_AFTER * DAY, lastStart + DAYS_AFTER_LAST_START * DAY);
  return { start: now - DAYS_BEFORE * DAY, end: Math.min(end, now + MAX_DAYS_AFTER * DAY) };
}

/** Where a moment is in the range: 0 = left edge, 1 = right edge. */
export const positionIn = (range: Period, time: number) =>
  Math.min(1, Math.max(0, (time - range.start) / (range.end - range.start)));

/**
 * - inside: in the bar, next to its picture
 * - right / left: beside the bar
 * - over: starts in the bar and runs on past its end
 * - wrapOver / wrapLeft: like those two, but the name needs two lines. Uses the side with more room
 */
export type LabelPlace = "inside" | "right" | "left" | "over" | "wrapOver" | "wrapLeft";

interface Space {
  /** All in pixels. */
  barLeft: number;
  barRight: number;
  pictureWidth: number;
  plotWidth: number;
  labelWidth: number;
}

/** The first place where the whole label fits without leaving the timeline. */
export function placeLabel({ barLeft, barRight, pictureWidth, plotWidth, labelWidth }: Space): LabelPlace {
  const textStart = Math.min(barLeft + pictureWidth, barRight);
  if (barRight - textStart >= labelWidth) return "inside";
  if (plotWidth - barRight >= labelWidth) return "right";
  if (barLeft >= labelWidth) return "left";
  if (plotWidth - textStart >= labelWidth) return "over";
  return barLeft > plotWidth - textStart ? "wrapLeft" : "wrapOver";
}

/** Leaves out dates that would touch the one before or run into `reserved`. Each needs `width`. */
export function spreadOut(positions: readonly number[], width: number, reserved: Period): number[] {
  const kept: number[] = [];
  for (const position of positions) {
    const previous = kept.at(-1);
    if (position < reserved.end && position + width > reserved.start) continue;
    if (previous !== undefined && position - previous < width) continue;
    kept.push(position);
  }
  return kept;
}
