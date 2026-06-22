// Slices the labelled ship sprite sheet into per-animation strips under
// public/assets/pirate/ (ship-<anim>.png). The sheet bakes in text labels and
// packs two animations per row, so the row Y-bands are given explicitly (the
// label strips sit in the gaps between bands and are skipped). Each row is cut
// at its (total-1) widest gaps, frames are assigned to the two groups in order,
// and each frame is aligned on its hull centre (bottom band) + waterline so the
// cannon fire / wake does not make the ship drift between frames.
//
//   node tools/slice-ship.mjs "/path/to/ship-sheet.png"
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { PNG } from "pngjs";

const SRC = process.argv[2];
if (!SRC) {
  console.error('usage: node tools/slice-ship.mjs "<sheet.png>"');
  process.exit(1);
}

// y0,y1 = ship band (label strip above is skipped). groups run left->right.
const BANDS = [
  { y0: 64, y1: 239, groups: [{ anim: "idle", n: 4, fps: 6, repeat: -1 }, { anim: "sailing", n: 6, fps: 10, repeat: -1 }] },
  { y0: 341, y1: 499, groups: [{ anim: "accelerate", n: 5, fps: 12, repeat: 0 }, { anim: "decelerate", n: 5, fps: 12, repeat: 0 }] },
  { y0: 597, y1: 759, groups: [{ anim: "attack", n: 5, fps: 14, repeat: 0 }, { anim: "damage", n: 5, fps: 14, repeat: 0 }] },
  { y0: 847, y1: 1013, groups: [{ anim: "sinking", n: 6, fps: 10, repeat: 0 }, { anim: "victory", n: 4, fps: 6, repeat: -1 }] },
];

const OUT = resolve("public/assets/pirate");
mkdirSync(OUT, { recursive: true });

const img = PNG.sync.read(readFileSync(SRC));
const W = img.width;
const H = img.height;

// Key out the bright low-saturation background by border flood-fill.
const hasAlpha = img.data.some((v, i) => i % 4 === 3 && v < 255);
if (!hasAlpha) {
  const greyish = (i) => {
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
}

const A = 40;
const on = (x, y) => img.data[(y * W + x) * 4 + 3] > A;

function tightCrop(x0, x1, y0, y1) {
  let tx0 = x1;
  let tx1 = x0;
  let ty0 = y1;
  let ty1 = y0;
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++)
      if (on(x, y)) {
        if (x < tx0) tx0 = x;
        if (x > tx1) tx1 = x;
        if (y < ty0) ty0 = y;
        if (y > ty1) ty1 = y;
      }
  return { x: tx0, y: ty0, w: tx1 - tx0 + 1, h: ty1 - ty0 + 1 };
}

// Split a band into its two groups at the single widest gap (group separator),
// then divide each group region into n equal-width cells. Equal division is
// robust to wake/spray bridging the gaps between adjacent ships within a group.
function splitBandGroups(y0, y1, counts) {
  const content = [];
  for (let x = 0; x < W; x++) {
    let c = 0;
    for (let y = y0; y < y1; y++) if (on(x, y)) c++;
    content[x] = c > 1;
  }
  const first = content.indexOf(true);
  const last = content.lastIndexOf(true);
  let best = { s: 0, e: 0, w: -1 };
  let s = -1;
  for (let x = first; x <= last; x++) {
    if (!content[x]) {
      if (s < 0) s = x;
    } else if (s >= 0) {
      if (x - s > best.w) best = { s, e: x - 1, w: x - s };
      s = -1;
    }
  }
  const regions = [
    [first, best.s - 1],
    [best.e + 1, last],
  ];
  return regions.map(([rx0, rx1], gi) => {
    const n = counts[gi];
    const cw = (rx1 - rx0 + 1) / n;
    const boxes = [];
    for (let k = 0; k < n; k++) {
      boxes.push(tightCrop(Math.round(rx0 + k * cw), Math.round(rx0 + (k + 1) * cw), y0, y1));
    }
    return boxes;
  });
}

// Horizontal anchor = centroid of the bottom 28% (the hull/waterline), which is
// stable even when a cannonball or wake juts out sideways.
function hullCenter(b) {
  const y0 = b.y + Math.floor(b.h * 0.72);
  let sum = 0;
  let cnt = 0;
  for (let y = y0; y < b.y + b.h; y++)
    for (let x = b.x; x < b.x + b.w; x++)
      if (on(x, y)) {
        sum += x - b.x;
        cnt++;
      }
  return cnt ? sum / cnt : b.w / 2;
}

const manifest = {};
for (const band of BANDS) {
  const groups = splitBandGroups(band.y0, band.y1, band.groups.map((g) => g.n));
  band.groups.forEach((g, gi) => {
    const group = groups[gi];
    const metas = group.map((b) => ({ b, cx: hullCenter(b) }));
    const maxL = Math.max(...metas.map((m) => m.cx));
    const maxR = Math.max(...metas.map((m) => m.b.w - m.cx));
    const cellW = Math.ceil(maxL + maxR) + 8;
    const cellH = Math.max(...group.map((b) => b.h)) + 8;
    const anchor = Math.round(maxL + 4);
    const strip = new PNG({ width: cellW * group.length, height: cellH });
    metas.forEach((m, i) => {
      const b = m.b;
      const ox = i * cellW + Math.round(anchor - m.cx);
      const oy = cellH - 4 - b.h;
      for (let y = 0; y < b.h; y++)
        for (let x = 0; x < b.w; x++) {
          const sa = img.data[((b.y + y) * W + (b.x + x)) * 4 + 3];
          if (sa > A) {
            const si = ((b.y + y) * W + (b.x + x)) * 4;
            const di = ((oy + y) * strip.width + (ox + x)) * 4;
            strip.data[di] = img.data[si];
            strip.data[di + 1] = img.data[si + 1];
            strip.data[di + 2] = img.data[si + 2];
            strip.data[di + 3] = sa;
          }
        }
    });
    writeFileSync(join(OUT, `ship-${g.anim}.png`), PNG.sync.write(strip));
    manifest[`ship-${g.anim}`] = {
      url: `assets/pirate/ship-${g.anim}.png`,
      frameWidth: cellW,
      frameHeight: cellH,
      frames: group.length,
      fps: g.fps,
      repeat: g.repeat,
    };
    console.log(`ship-${g.anim}.png  ${group.length}f @ ${cellW}x${cellH}`);
  });
}
console.log("\nmanifest entries:\n" + JSON.stringify(manifest, null, 2));
