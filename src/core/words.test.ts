import { describe, expect, it } from "vitest";
import { WORDS } from "../data/words";
import { distractorLetters, lettersFor, selectWords } from "./words";
import { makeRng } from "./shuffle";

describe("lettersFor", () => {
  it("returns upper-case accent-free letters of the chosen language", () => {
    const sword = WORDS.medium.find((w) => w.id === "sword")!;
    expect(lettersFor(sword, "fr")).toEqual(["E", "P", "E", "E"]);
  });
});

describe("selectWords", () => {
  it("returns the requested number of distinct words", () => {
    const picked = selectWords("easy", 5, makeRng(3));
    expect(picked).toHaveLength(5);
    expect(new Set(picked.map((w) => w.id)).size).toBe(5);
  });

  it("caps at the number of available words", () => {
    const available = WORDS.hard.length;
    const picked = selectWords("hard", available + 10, makeRng(1));
    expect(picked).toHaveLength(available);
  });
});

describe("distractorLetters", () => {
  it("returns the requested count, upper-case and excluding given letters", () => {
    const exclude = ["S", "H", "I", "P"];
    const extras = distractorLetters(3, exclude, makeRng(9));
    expect(extras).toHaveLength(3);
    for (const letter of extras) {
      expect(letter).toMatch(/^[A-Z]$/);
      expect(exclude).not.toContain(letter);
    }
  });
});
