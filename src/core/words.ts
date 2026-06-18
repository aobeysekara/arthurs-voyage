import type { LanguageCode } from "../i18n/languages";
import type { Difficulty, WordItem } from "../data/words";
import { WORDS, wordFor } from "../data/words";
import { normalise } from "./checkAnswer";
import { shuffle } from "./shuffle";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export function lettersFor(item: WordItem, lang: LanguageCode): string[] {
  return normalise(wordFor(item, lang)).toUpperCase().split("");
}

export function selectWords(
  difficulty: Difficulty,
  count: number,
  rng: () => number,
): WordItem[] {
  return shuffle(WORDS[difficulty], rng).slice(0, count);
}

export function distractorLetters(
  count: number,
  exclude: readonly string[],
  rng: () => number,
): string[] {
  const pool = ALPHABET.filter((letter) => !exclude.includes(letter));
  return shuffle(pool, rng).slice(0, count);
}
