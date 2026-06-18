import { describe, expect, it } from "vitest";
import { checkAnswer, normalise } from "./checkAnswer";

describe("normalise", () => {
  it.each([
    ["épée", "epee"],
    ["capitán", "capitan"],
    ["brújula", "brujula"],
    ["île", "ile"],
    ["SHIP", "ship"],
    ["  Mer ", "mer"],
  ])("strips accents, case and surrounding space: %s -> %s", (input, expected) => {
    expect(normalise(input)).toBe(expected);
  });
});

describe("checkAnswer", () => {
  it("accepts an accent-free attempt for an accented word", () => {
    expect(checkAnswer("epee", "épée")).toBe(true);
  });

  it("accepts a case-insensitive attempt", () => {
    expect(checkAnswer("SHIP", "ship")).toBe(true);
  });

  it("rejects a misspelling", () => {
    expect(checkAnswer("shp", "ship")).toBe(false);
  });
});
