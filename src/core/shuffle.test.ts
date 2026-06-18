import { describe, expect, it } from "vitest";
import { makeRng, shuffle } from "./shuffle";

describe("shuffle", () => {
  it("is deterministic for a given seed", () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8];
    const a = shuffle(input, makeRng(42));
    const b = shuffle(input, makeRng(42));
    expect(a).toEqual(b);
  });

  it("produces a different order for different seeds", () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8];
    const a = shuffle(input, makeRng(1));
    const b = shuffle(input, makeRng(2));
    expect(a).not.toEqual(b);
  });

  it("is a permutation of the input and does not mutate it", () => {
    const input = ["a", "b", "c", "d"];
    const result = shuffle(input, makeRng(7));
    expect([...result].sort()).toEqual([...input].sort());
    expect(input).toEqual(["a", "b", "c", "d"]);
  });
});
