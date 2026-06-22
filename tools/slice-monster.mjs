// Slices a sea-monster sprite sheet into per-animation strips under
// public/assets/pirate/ (<name>-<anim>.png). Handles sheets exported with a
// baked-in light checkerboard "transparency" (keys it out by low saturation)
// as well as sheets that already carry real alpha. Frames are found by
// alpha/row+column projection; each anim is bottom-aligned (monster sits on the
// seabed) and centred on its bounding box.
//
//   node tools/slice-monster.mjs kraken "/path/to/kraken-sheet.png"
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { PNG } from "pngjs";

// name -> { fps/repeat per anim, and frame indices (1-based, in detected order) }
const CREATURES = {
  kraken: {
    rows: [5, 5, 3, 4],
    anims: {
      idle: { ids: [1, 2, 3, 4, 5], fps: 8, repeat: -1 },
      attack: { ids: [6, 7, 8, 9, 10], fps: 12, repeat: 0 },
      hit: { ids: [11, 12, 13], fps: 12, repeat: 0 },
      dead: { ids: [14, 15, 16, 17], fps: 10, repeat: 0 },
    },
  },
  shark: {
    rows: [5, 5, 3, 4],
    anims: {
      idle: { ids: [1, 2, 3, 4, 5], fps: 8, repeat: -1 },
      attack: { ids: [6, 7, 8, 9, 10], fps: 14, repeat: 0 },
      hit: { ids: [11, 12, 13], fps: 12, repeat: 0 },
      dead: { ids: [14, 15, 16, 17], fps: 10, repeat: 0 },
    },
  },
  arthur: {
    rows: [5, 5, 4, 5],
    rowGap: 12,
    anims: {
      idle: { ids: [1, 2, 3, 4, 5], fps: 6, repeat: -1 },
      run: { ids: [6, 7, 8, 9, 10], fps: 10, repeat: -1 },
      attack: { ids: [11, 12, 13, 14], fps: 14, repeat: 0 },
      telescope: { ids: [15, 16, 17, 18, 19], fps: 8, repeat: 0 },
    },
  },
  parrot: {
    rows: [4, 5, 4, 3],
    anims: {
      idle: { ids: [1, 2, 3, 4], fps: 6, repeat: -1 },
      fly: { ids: [5, 6, 7, 8, 9], fps: 12, repeat: -1 },
      talk: { ids: [10, 11, 12, 13], fps: 8, repeat: 0 },
      squawk: { ids: [14, 15, 16], fps: 10, repeat: 0 },
    },
  },
  chest: {
    rows: [4, 5, 4, 4],
    anims: {
      closed: { ids: [1, 2, 3, 4], fps: 6, repeat: -1 },
      opening: { ids: [5, 6, 7, 8, 9], fps: 12, repeat: 0 },
      open: { ids: [10, 11, 12, 13], fps: 6, repeat: -1 },
      closing: { ids: [14, 15, 16, 17], fps: 12, repeat: 0 },
    },
  },
  cannon: {
    rows: [4, 5, 4],
    equalSplit: true,
    anims: {
      idle: { ids: [1, 2, 3, 4], fps: 6, repeat: -1 },
      fire: { ids: [5, 6, 7, 8, 9], fps: 16, repeat: 0 },
      smoke: { ids: [10, 11, 12, 13], fps: 10, repeat: 0 },
    },
  },
};

const name = process.argv[2];
const SRC = process.argv[3];
if (!name || !SRC || !CREATURES[name]) {
  console.error("usage: node tools/slice-monster.mjs <kraken|shark|...> <sheet.png>");
  process.exit(1);
}

const OUT = resolve("public/assets/pirate");
mkdirSync(OUT, { recursive: true });

const img = PNG.sync.read(readFileSync(SRC));
const W = img.width;
const H = img.height;

// Establish alpha. If the sheet has no real transparency, key out the bright
// low-saturation checkerboard background by flood-filling from the borders, so
// only background-connected grey is removed and interior grey (e.g. a shark's
// light belly) is preserved.
const hasAlpha = img.data.some((v, i) => i % 4 === 3 && v < 255);
if (!hasAlpha) {
  const greyish = (i) => {
    const r = img.data[i];
    const g = img.data[i + 1];
    const b = img.data[i + 2];
    return Math.max(r, g, b) - Math.min(r, g, b) < 18 && Math.max(r, g, b) > 210;
  };
  for (let i = 3; i < img.data.length; i += 4) img.data[i] = 255;
  const seen = new Uint8Array(W * H);
  const stack = [];
  for (let x = 0; x < W; x++) {
    stack.push(x, (H - 1) * W + x);
  }
  for (let y = 0; y < H; y++) {
    stack.push(y * W, y * W + (W - 1));
  }
  while (stack.length) {
    const p = stack.pop();
    if (seen[p] || !greyish(p * 4)) continue;
    seen[p] = 1;
    img.data[p * 4 + 3] = 0;
    const x = p % W;
    const y = (p / W) | 0;
    if (x > 0) stack.push(p - 1);
    if (x < W - 1) stack.push(p + 1);
    if (y > 0) stack.push(p - W);
    if (y < H - 1) stack.push(p + W);
  }
}

const A = 40;
const mask = (x, y) => img.data[(y * W + x) * 4 + 3] > A;

function bands(arr, minGap, minLen) {
  const b = [];
  let s = -1;
  let gap = 0;
  for (let i = 0; i < arr.length; i++) {
    if (arr[i]) {
      if (s < 0) s = i;
      gap = 0;
    } else if (s >= 0) {
      gap++;
      if (gap > minGap) {
        if (i - gap - s >= minLen) b.push([s, i - gap]);
        s = -1;
      }
    }
  }
  if (s >= 0 && arr.length - s >= minLen) b.push([s, arr.length]);
  return b;
}

const rowHas = new Array(H).fill(false);
for (let y = 0; y < H; y++) {
  let c = 0;
  for (let x = 0; x < W; x++) if (mask(x, y)) c++;
  rowHas[y] = c > 6;
}
const rows = bands(rowHas, CREATURES[name].rowGap ?? 24, 40);
const rowCounts = CREATURES[name].rows;
if (rows.length !== rowCounts.length) {
  console.error(`detected ${rows.length} rows, config expects ${rowCounts.length}`);
  process.exit(1);
}

// Split a row band into exactly K frames by cutting at its K-1 widest interior
// gaps (full-height transparent columns between sprites). Robust to uneven
// spacing and decorative bubbles, unlike a fixed gap threshold.
function splitRow(y0, y1, K) {
  const content = [];
  for (let x = 0; x < W; x++) {
    let c = 0;
    for (let y = y0; y < y1; y++) if (mask(x, y)) c++;
    content[x] = c > 1;
  }
  let first = content.indexOf(true);
  let last = content.lastIndexOf(true);
  let edges;
  if (CREATURES[name].equalSplit) {
    // Even cells across the content extent — robust when smoke/spray bridges the
    // gaps between evenly-spaced frames.
    const cw = (last - first + 1) / K;
    edges = Array.from({ length: K + 1 }, (_, i) => Math.round(first + i * cw));
  } else {
    const gaps = [];
    let s = -1;
    for (let x = first; x <= last; x++) {
      if (!content[x]) {
        if (s < 0) s = x;
      } else if (s >= 0) {
        gaps.push({ mid: (s + x - 1) >> 1, w: x - s });
        s = -1;
      }
    }
    const cuts = gaps
      .sort((a, b) => b.w - a.w)
      .slice(0, K - 1)
      .map((g) => g.mid)
      .sort((a, b) => a - b);
    edges = [first, ...cuts, last + 1];
  }
  const out = [];
  for (let i = 0; i < K; i++) {
    const x0 = edges[i];
    const x1 = edges[i + 1];
    let tx0 = x1;
    let tx1 = x0;
    let ty0 = y1;
    let ty1 = y0;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++)
        if (mask(x, y)) {
          if (x < tx0) tx0 = x;
          if (x > tx1) tx1 = x;
          if (y < ty0) ty0 = y;
          if (y > ty1) ty1 = y;
        }
    out.push({ x: tx0, y: ty0, w: tx1 - tx0 + 1, h: ty1 - ty0 + 1 });
  }
  return out;
}

const frames = [];
rows.forEach(([y0, y1], i) => frames.push(...splitRow(y0, y1, rowCounts[i])));
console.log(`detected ${frames.length} frames (rows ${rows.map((_, i) => rowCounts[i]).join("/")})`);

const manifest = {};
for (const [anim, cfg] of Object.entries(CREATURES[name].anims)) {
  const boxes = cfg.ids.map((i) => frames[i - 1]);
  const cellW = Math.max(...boxes.map((b) => b.w)) + 6;
  const cellH = Math.max(...boxes.map((b) => b.h)) + 6;
  const strip = new PNG({ width: cellW * boxes.length, height: cellH });
  boxes.forEach((b, i) => {
    const ox = i * cellW + Math.round((cellW - b.w) / 2);
    const oy = cellH - 3 - b.h; // bottom align onto the seabed
    for (let y = 0; y < b.h; y++)
      for (let x = 0; x < b.w; x++) {
        const sa = img.data[((b.y + y) * W + (b.x + x)) * 4 + 3];
        if (sa > A) {
          const si = ((b.y + y) * W + (b.x + x)) * 4;
          const di = ((oy + y) * strip.width + (ox + x)) * 4;
          strip.data[di] = img.data[si];
          strip.data[di + 1] = img.data[si + 1];
          strip.data[di + 2] = img.data[si + 2];
          strip.data[di + 3] = 255;
        }
      }
  });
  writeFileSync(join(OUT, `${name}-${anim}.png`), PNG.sync.write(strip));
  manifest[`${name}-${anim}`] = {
    url: `assets/pirate/${name}-${anim}.png`,
    frameWidth: cellW,
    frameHeight: cellH,
    frames: boxes.length,
    fps: cfg.fps,
    repeat: cfg.repeat,
  };
  console.log(`${name}-${anim}.png  ${boxes.length}f @ ${cellW}x${cellH}`);
}
console.log("\nmanifest entries:\n" + JSON.stringify(manifest, null, 2));
