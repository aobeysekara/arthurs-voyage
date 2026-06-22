// Slices the pirate-items icon sheet (4x4 grid of single props on a baked-in
// checkerboard) into individual transparent PNGs under public/assets/pirate/
// (item-<name>.png), named row-major.
//
//   node tools/slice-items.mjs "/path/to/items-sheet.png"
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { PNG } from "pngjs";

const SRC = process.argv[2];
if (!SRC) {
  console.error('usage: node tools/slice-items.mjs "<sheet.png>"');
  process.exit(1);
}

// row-major names; row lengths give the per-row icon counts
const NAMES = [
  ["coins", "gem", "key", "map"],
  ["compass", "rope", "barrel", "lantern"],
  ["anchor", "wheel", "spyglass", "bottle"],
  ["flag", "shell"],
];

const OUT = resolve("public/assets/pirate");
mkdirSync(OUT, { recursive: true });

const img = PNG.sync.read(readFileSync(SRC));
const W = img.width;
const H = img.height;

// Flood-fill key the bright low-saturation checkerboard from the borders.
const greyish = (i) => {
  const r = img.data[i];
  const g = img.data[i + 1];
  const b = img.data[i + 2];
  return Math.max(r, g, b) - Math.min(r, g, b) < 20 && Math.max(r, g, b) > 205;
};
for (let i = 3; i < img.data.length; i += 4) img.data[i] = 255;
const seen = new Uint8Array(W * H);
const st = [];
for (let x = 0; x < W; x++) st.push(x, (H - 1) * W + x);
for (let y = 0; y < H; y++) st.push(y * W, y * W + (W - 1));
while (st.length) {
  const p = st.pop();
  if (seen[p] || !greyish(p * 4)) continue;
  seen[p] = 1;
  img.data[p * 4 + 3] = 0;
  const x = p % W;
  const y = (p / W) | 0;
  if (x > 0) st.push(p - 1);
  if (x < W - 1) st.push(p + 1);
  if (y > 0) st.push(p - W);
  if (y < H - 1) st.push(p + W);
}

const on = (p) => img.data[p * 4 + 3] > 40;

// Connected-component labelling: each icon is one blob, robust to off-grid
// placement (the flag's flowing cloth straddles two grid columns).
const lab = new Int32Array(W * H).fill(-1);
const comps = [];
for (let p0 = 0; p0 < W * H; p0++) {
  if (!on(p0) || lab[p0] >= 0) continue;
  const stack = [p0];
  lab[p0] = comps.length;
  let a = 0;
  let x0 = W;
  let x1 = 0;
  let y0 = H;
  let y1 = 0;
  while (stack.length) {
    const p = stack.pop();
    a++;
    const x = p % W;
    const y = (p / W) | 0;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
    for (const q of [p - 1, p + 1, p - W, p + W]) {
      if (q >= 0 && q < W * H && on(q) && lab[q] < 0) {
        lab[q] = comps.length;
        stack.push(q);
      }
    }
  }
  comps.push({ a, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 });
}

// Keep icon-sized blobs, bucket into rows by vertical position, sort each row by x.
const icons = comps.filter((c) => c.a > 2000).sort((A, B) => A.y0 - B.y0);
const rows = [];
for (const c of icons) {
  const row = rows.find((r) => Math.abs(r.y - c.y0) < 150);
  if (row) row.items.push(c);
  else rows.push({ y: c.y0, items: [c] });
}
const ordered = rows.flatMap((r) => r.items.sort((a, b) => a.x0 - b.x0));
const flatNames = NAMES.flat();
if (ordered.length !== flatNames.length) {
  console.error(`found ${ordered.length} icons, expected ${flatNames.length}`);
  process.exit(1);
}

const props = {};
ordered.forEach((c, i) => {
  const name = flatNames[i];
  const out = new PNG({ width: c.w, height: c.h });
  for (let y = 0; y < c.h; y++)
    for (let x = 0; x < c.w; x++) {
      const si = ((c.y0 + y) * W + (c.x0 + x)) * 4;
      const di = (y * c.w + x) * 4;
      out.data[di] = img.data[si];
      out.data[di + 1] = img.data[si + 1];
      out.data[di + 2] = img.data[si + 2];
      out.data[di + 3] = img.data[si + 3];
    }
  writeFileSync(join(OUT, `item-${name}.png`), PNG.sync.write(out));
  props[`item-${name}`] = { url: `assets/pirate/item-${name}.png`, width: c.w, height: c.h };
  console.log(`item-${name}.png  ${c.w}x${c.h}`);
});
console.log("\nmanifest props:\n" + JSON.stringify(props, null, 2));
