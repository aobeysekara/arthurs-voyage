import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PNG } from "pngjs";
import { describe, expect, it } from "vitest";
import manifest from "./pirate-manifest.json";

type Sheet = { url: string; frameWidth: number; frameHeight: number; frames: number };

const sheets = Object.entries(manifest.sheets as Record<string, Sheet>);

describe("pirate-manifest sheets match the PNGs on disk", () => {
  it.each(sheets)("%s", (_key, sheet) => {
    const path = fileURLToPath(new URL(`../../public/${sheet.url}`, import.meta.url));
    const png = PNG.sync.read(readFileSync(path));
    expect(png.width).toBeGreaterThanOrEqual(sheet.frameWidth * sheet.frames);
    expect(png.height).toBeGreaterThanOrEqual(sheet.frameHeight);
  });
});
