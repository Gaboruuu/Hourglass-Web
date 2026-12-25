import type { Schedule } from "@/domain/recurrence";
import type { GameId } from "@/domain/types";

export interface RecurringEvent {
  id: string;
  game: GameId;
  name: string;
  description: string;
  schedule: Schedule;
}

/**
 * The mobile app has its own copy in Hourglass/data/permanentEvents.
 * A schedule change has to be made in both places.
 */
export const RECURRING_EVENTS: readonly RecurringEvent[] = [
  {
    id: "spiral-abyss",
    game: "gi",
    name: "Spiral Abyss",
    description: "Permanent end game content that resets every month.",
    schedule: { type: "monthly", day: 16 },
  },
  {
    id: "imaginarium-theater",
    game: "gi",
    name: "Imaginarium Theater",
    description: "Permanent end game content that resets every month.",
    schedule: { type: "monthly", day: 1 },
  },
  {
    id: "memory-of-chaos",
    game: "hsr",
    name: "Memory of Chaos",
    description: "Time-limited combat against elite and boss enemies.",
    schedule: { type: "cycle", firstDay: "2026-07-06", days: 42 },
  },
  {
    id: "pure-fiction",
    game: "hsr",
    name: "Pure Fiction",
    description: "AoE combat where enemies continuously respawn in waves.",
    schedule: { type: "cycle", firstDay: "2026-06-22", days: 42 },
  },
  {
    id: "apocalyptic-shadow",
    game: "hsr",
    name: "Apocalyptic Shadow",
    description: "Boss-rush mechanics heavily centered around Weakness Breaking.",
    schedule: { type: "cycle", firstDay: "2026-07-20", days: 42 },
  },
  {
    id: "anomaly-arbitration",
    game: "hsr",
    name: "Anomaly Arbitration",
    description: "Endgame mode featuring three Knight stages and a King in Check boss stage.",
    schedule: { type: "cycle", firstDay: "2026-07-14", days: 42 },
  },
  {
    id: "shiyu-defense",
    game: "zzz",
    name: "Shiyu Defense",
    description: "Endgame mode that resets every 14 days.",
    schedule: { type: "cycle", firstDay: "2026-02-20", days: 14 },
  },
  {
    id: "tower-of-adversity",
    game: "wuwa",
    name: "Tower of Adversity",
    description: "Endgame mode that resets every 28 days.",
    schedule: { type: "cycle", firstDay: "2025-08-18", days: 28 },
  },
  {
    id: "whimpering-wastes",
    game: "wuwa",
    name: "Whimpering Wastes",
    description: "Endgame mode that resets every 28 days.",
    schedule: { type: "cycle", firstDay: "2025-09-01", days: 28 },
  },
  {
    id: "elysia-realm",
    game: "hi3",
    name: "Elysia Realm",
    description: "Permanent end game content that resets every week.",
    schedule: { type: "weekly", weekday: 1 },
  },
  {
    id: "superstring-dimension",
    game: "hi3",
    name: "Superstring Dimension",
    description: "A challenging event that opens twice a week.",
    schedule: {
      type: "windows",
      windows: [
        { startWeekday: 1, startHour: 15, endWeekday: 3, endHour: 22 },
        { startWeekday: 5, startHour: 15, endWeekday: 0, endHour: 22 },
      ],
    },
  },
];
