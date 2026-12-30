import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PNG } from "pngjs";
import { describe, expect, it } from "vitest";
import manifest from "./pirate-manifest.json";

type Sheet = { url: string; frameWidth: number; frameHeight: number; frames: number };

const sheets = Object.entries(manifest.sheets as Record<string, Sheet>);

describe("pirate-manifest sheets match the PNGs on disk", () => {
  it("shows a single captain in every attack frame", () => {
    const sheet = manifest.sheets["captain-attack"];
    const png = PNG.sync.read(readFileSync(new URL(`../../public/${sheet.url}`, import.meta.url)));
    for (let frame = 0; frame < sheet.frames; frame++) {
      const columns = Array.from({ length: sheet.frameWidth }, (_, x) => {
        for (let y = 0; y < sheet.frameHeight; y++) {
          const pixel = y * png.width + frame * sheet.frameWidth + x;
          if (png.data[pixel * 4 + 3] > 128) return "#";
        }
        return " ";
      });
      expect(columns.join("").trim().split(/ {8,}/), `frame ${frame + 1}`).toHaveLength(1);
    }
  });

  it.each(sheets)("%s", (_key, sheet) => {
    const path = fileURLToPath(new URL(`../../public/${sheet.url}`, import.meta.url));
    const png = PNG.sync.read(readFileSync(path));
    expect(png.width).toBeGreaterThanOrEqual(sheet.frameWidth * sheet.frames);
    expect(png.height).toBeGreaterThanOrEqual(sheet.frameHeight);
  });
});
