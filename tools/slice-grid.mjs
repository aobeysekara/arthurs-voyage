// Slices a fixed COLS x ROWS grid of single UI assets (on a baked-in
// checkerboard) into individual transparent PNGs under public/assets/pirate/,
// named row-major. Fixed cells (not connected-components) so detached bits — a
// speaker's sound waves, the red X on the mute icon — stay with their icon.
//
//   node tools/slice-grid.mjs "<sheet.png>" <cols> <rows> name1,name2,...
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { PNG } from "pngjs";

const SRC = process.argv[2];
const COLS = parseInt(process.argv[3], 10);
const ROWS = parseInt(process.argv[4], 10);
const NAMES = (process.argv[5] || "").split(",").filter(Boolean);
if (!SRC || !COLS || !ROWS || !NAMES.length) {
  console.error('usage: node tools/slice-grid.mjs "<sheet.png>" <cols> <rows> name1,name2,...');
  process.exit(1);
}

const OUT = resolve("public/assets/pirate");
mkdirSync(OUT, { recursive: true });

const img = PNG.sync.read(readFileSync(SRC));
const W = img.width;
const H = img.height;

// flood-fill key the bright low-saturation checkerboard from the borders
const grey = (i) => {
  const r = img.data[i];
  const g = img.data[i + 1];
  const b = img.data[i + 2];
  return Math.max(r, g, b) - Math.min(r, g, b) < 22 && Math.max(r, g, b) > 205;
};
for (let i = 3; i < img.data.length; i += 4) img.data[i] = 255;
const seen = new Uint8Array(W * H);
const st = [];
for (let x = 0; x < W; x++) st.push(x, (H - 1) * W + x);
for (let y = 0; y < H; y++) st.push(y * W, y * W + (W - 1));
while (st.length) {
  const p = st.pop();
  if (seen[p] || !grey(p * 4)) continue;
  seen[p] = 1;
  img.data[p * 4 + 3] = 0;
  const x = p % W;
  const y = (p / W) | 0;
  if (x > 0) st.push(p - 1);
  if (x < W - 1) st.push(p + 1);
  if (y > 0) st.push(p - W);
  if (y < H - 1) st.push(p + W);
}

const on = (x, y) => img.data[(y * W + x) * 4 + 3] > 40;

const props = {};
let n = 0;
for (let r = 0; r < ROWS; r++) {
  for (let c = 0; c < COLS; c++) {
    const name = NAMES[n++];
    if (!name) continue;
    const cx0 = Math.round((c * W) / COLS);
    const cx1 = Math.round(((c + 1) * W) / COLS);
    const cy0 = Math.round((r * H) / ROWS);
    const cy1 = Math.round(((r + 1) * H) / ROWS);
    let tx0 = cx1;
    let tx1 = cx0;
    let ty0 = cy1;
    let ty1 = cy0;
    let area = 0;
    for (let y = cy0; y < cy1; y++)
      for (let x = cx0; x < cx1; x++)
        if (on(x, y)) {
          area++;
          if (x < tx0) tx0 = x;
          if (x > tx1) tx1 = x;
          if (y < ty0) ty0 = y;
          if (y > ty1) ty1 = y;
        }
    if (area < 200) {
      console.error(`cell r${r}c${c} (${name}) nearly empty (${area}px) — grid misaligned?`);
      continue;
    }
    const w = tx1 - tx0 + 1;
    const h = ty1 - ty0 + 1;
    const out = new PNG({ width: w, height: h });
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const si = ((ty0 + y) * W + (tx0 + x)) * 4;
        const di = (y * w + x) * 4;
        out.data[di] = img.data[si];
        out.data[di + 1] = img.data[si + 1];
        out.data[di + 2] = img.data[si + 2];
        out.data[di + 3] = img.data[si + 3];
      }
    writeFileSync(join(OUT, `${name}.png`), PNG.sync.write(out));
    props[name] = { url: `assets/pirate/${name}.png`, width: w, height: h };
    console.log(`${name}.png  ${w}x${h}`);
  }
}
console.log("\nprops:\n" + JSON.stringify(props, null, 2));
