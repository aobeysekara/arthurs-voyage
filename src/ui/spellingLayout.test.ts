import { expect, it } from "vitest";
import { chartWidth, spellingRows } from "./spellingLayout";

it.each([
  { word: "CAT", extra: 0, rows: 1 },
  { word: "PIRATE", extra: 2, rows: 2 },
  { word: "HELICOPTERO", extra: 2, rows: 2 },
])("keeps $word and its $rows tray rows separate on a landscape phone", ({ word, extra, rows }) => {
  const phone = { cx: 426, top: 12, safeW: 718, safeH: 348 };
  const width = chartWidth(phone, extra);
  const { slots, tiles } = spellingRows(phone, width, word.length, word.length + extra);

  expect(slots).toHaveLength(word.length);
  expect(tiles).toHaveLength(word.length + extra);
  expect(new Set(tiles.map((tile) => tile.y)).size).toBe(rows);
  const cells = [...slots, ...tiles];
  for (const [index, cell] of cells.entries()) {
    expect(Math.abs(cell.x - phone.cx) + cell.size / 2).toBeLessThan(width / 2);
    expect(cell.y + cell.size / 2).toBeLessThan(phone.top + phone.safeH);
    for (const other of cells.slice(index + 1)) {
      const distance = Math.max(Math.abs(cell.x - other.x), Math.abs(cell.y - other.y));
      expect(distance).toBeGreaterThan((cell.size + other.size) / 2);
    }
  }
});
