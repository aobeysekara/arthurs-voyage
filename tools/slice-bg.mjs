// Slices a 2x3 grid of animated-background frames (a 6-frame loop, numbered
// 1..6 row-major) into a uniform horizontal spritesheet strip
// public/assets/bg-<name>.png. The grid sits on dark-grey gutters (not pure
// black), so panels are found by per-row/column "grey-gutter fraction" — robust
// even for dark night/storm scenes. The baked-in corner numbers live in the
// gutters and are excluded.
//
//   node tools/slice-bg.mjs night "/path/to/night-sheet.png"
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { PNG } from "pngjs";

const name = process.argv[2];
const SRC = process.argv[3];
if (!name || !SRC) {
  console.error("usage: node tools/slice-bg.mjs <name> <sheet.png>");
  process.exit(1);
}

const OUT = resolve("public/assets");
mkdirSync(OUT, { recursive: true });

const img = PNG.sync.read(readFileSync(SRC));
const W = img.width;
const H = img.height;

const gutter = (x, y) => {
  const i = (y * W + x) * 4;
  const r = img.data[i];
  const g = img.data[i + 1];
  const b = img.data[i + 2];
  return Math.max(r, g, b) < 55 && Math.max(r, g, b) - Math.min(r, g, b) < 12;
};

// Runs of low-gutter-fraction = panel bands.
function panelBands(profileLen, fracAt, want) {
  const isPanel = [];
  for (let i = 0; i < profileLen; i++) isPanel[i] = fracAt(i) < 0.6;
  const bands = [];
  let s = -1;
  for (let i = 0; i <= profileLen; i++) {
    if (i < profileLen && isPanel[i]) {
      if (s < 0) s = i;
    } else if (s >= 0) {
      if (i - s > profileLen * 0.1) bands.push([s, i - 1]);
      s = -1;
    }
  }
  if (bands.length !== want) {
    console.error(`expected ${want} bands, found ${bands.length}`);
    process.exit(1);
  }
  return bands;
}

const rowBands = panelBands(H, (y) => {
  let c = 0;
  for (let x = 0; x < W; x++) if (gutter(x, y)) c++;
  return c / W;
}, 3);
const colBands = panelBands(W, (x) => {
  let c = 0;
  for (let y = 0; y < H; y++) if (gutter(x, y)) c++;
  return c / H;
}, 2);

// Uniform frame size = smallest panel, cropped from each panel's top-left.
const fw = Math.min(...colBands.map(([a, b]) => b - a + 1));
const fh = Math.min(...rowBands.map(([a, b]) => b - a + 1));
const strip = new PNG({ width: fw * 6, height: fh });
let f = 0;
for (const [ry0] of rowBands) {
  for (const [rx0] of colBands) {
    for (let y = 0; y < fh; y++)
      for (let x = 0; x < fw; x++) {
        const si = ((ry0 + y) * W + (rx0 + x)) * 4;
        const di = (y * strip.width + (f * fw + x)) * 4;
        strip.data[di] = img.data[si];
        strip.data[di + 1] = img.data[si + 1];
        strip.data[di + 2] = img.data[si + 2];
        strip.data[di + 3] = 255;
      }
    f++;
  }
}
writeFileSync(join(OUT, `bg-${name}.png`), PNG.sync.write(strip));
console.log(`bg-${name}.png  6f @ ${fw}x${fh}`);
console.log(
  JSON.stringify({ [`bg-${name}`]: { url: `assets/bg-${name}.png`, frameWidth: fw, frameHeight: fh, frames: 6, fps: 6, repeat: -1 } }, null, 2)
);
