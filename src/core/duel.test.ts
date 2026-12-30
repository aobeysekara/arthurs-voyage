import { expect, it } from "vitest";
import { approach, duelSpacing } from "./duel";

it.each([[718, 348], [540, 300], [968, 705]])(
  "keeps the two players clear of their controls at %i by %i",
  (width, height) => {
    const { scale, limit, gap, attackInset, guardInset, radius } = duelSpacing(width, height);
    expect(guardInset - attackInset).toBeGreaterThan(2 * radius);
    expect(width / 2 - limit - 100 * scale).toBeGreaterThan(guardInset + radius);
    expect(2 * limit).toBeGreaterThan(gap);
  },
);

it.each([30, 60, 120])("settles at striking distance without crossing at %i fps", (fps) => {
  const { gap, limit, scale } = duelSpacing(718, 348);
  let distance = 2 * limit;
  for (let frame = 0; frame < fps; frame++) {
    distance -= 2 * approach(distance - gap, scale, 1 / fps);
    expect(distance).toBeGreaterThanOrEqual(gap);
  }
  expect(distance - gap).toBeLessThan(0.1);
  expect(approach(16, scale, 0.5)).toBeLessThanOrEqual(8);
});
