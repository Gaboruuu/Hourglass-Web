import type { GameId } from "@/domain/types";

export interface Game {
  id: GameId;
  /** game_id in the backend. */
  apiId: number;
  name: string;
}

/** In the order the sidebar and the grouped timeline show them. */
export const GAMES: readonly Game[] = [
  { id: "gi", apiId: 4, name: "Genshin Impact" },
  { id: "hsr", apiId: 3, name: "Honkai: Star Rail" },
  { id: "zzz", apiId: 2, name: "Zenless Zone Zero" },
  { id: "wuwa", apiId: 5, name: "Wuthering Waves" },
  { id: "hi3", apiId: 1, name: "Honkai Impact 3rd" },
];

export const GAME_NAMES = Object.fromEntries(GAMES.map((game) => [game.id, game.name])) as Record<GameId, string>;
