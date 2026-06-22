import type { LanguageCode } from "../i18n/languages";
import type { Difficulty } from "../data/words";

const STORAGE_KEY = "arthurs-voyage-progress";

interface Progress {
  stars: Record<string, number>;
  treasure?: number;
}

export interface GameState {
  language: LanguageCode;
  difficulty: Difficulty;
  muted: boolean;
}

export const gameState: GameState = {
  language: "en",
  difficulty: "easy",
  muted: false,
};

function progressKey(language: LanguageCode, difficulty: Difficulty): string {
  return `${language}:${difficulty}`;
}

function loadProgress(): Progress {
  if (typeof localStorage === "undefined") return { stars: {} };
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return { stars: {} };
  try {
    const parsed = JSON.parse(raw) as Progress;
    return parsed.stars ? parsed : { stars: {} };
  } catch (e) {
    return { stars: {} };
  }
}

export function getStars(language: LanguageCode, difficulty: Difficulty): number {
  return loadProgress().stars[progressKey(language, difficulty)] ?? 0;
}

export function recordStars(
  language: LanguageCode,
  difficulty: Difficulty,
  stars: number,
): void {
  if (typeof localStorage === "undefined") return;
  const progress = loadProgress();
  const key = progressKey(language, difficulty);
  progress.stars[key] = Math.max(progress.stars[key] ?? 0, stars);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function getTreasure(): number {
  return loadProgress().treasure ?? 0;
}

export function addTreasure(amount: number): number {
  const progress = loadProgress();
  const total = (progress.treasure ?? 0) + amount;
  progress.treasure = total;
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  }
  return total;
}
