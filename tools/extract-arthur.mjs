// Slices the AI-generated captain sheet into per-animation strips under
// public/assets/pirate/ (arthur-<anim>.png). The source sheet has a
// transparent background and irregular rows, so frames are found by body mass
// (tall dense columns = a torso) with each frame owning the space up to the
// midpoint of its neighbour, which keeps swords/telescopes attached.
//
//   node tools/extract-arthur.mjs "/path/to/captain-sheet.png"
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { PNG } from "pngjs";

const SRC = process.argv[2];
if (!SRC) {
  console.error('usage: node tools/extract-arthur.mjs "<sheet.png>"');
  process.exit(1);
}

const OUT = resolve("public/assets/pirate");
mkdirSync(OUT, { recursive: true });

const img = PNG.sync.read(readFileSync(SRC));
const W = img.width;
const A = 40;
const aAt = (x, y) => (x < 0 || y < 0 || x >= W || y >= img.height ? 0 : img.data[(y * W + x) * 4 + 3]);

// Manually tuned row bands for the 7-row sheet (each row of standing pirates).
const ROWS = [
  [55, 232],
  [248, 422],
  [432, 628],
  [632, 832],
  [842, 1030],
  [1052, 1248],
  [1265, 1432],
];

function detectFrames() {
  const frames = [];
  for (const [y0, y1] of ROWS) {
    const rh = y1 - y0;
    const col = new Array(W).fill(0);
    for (let x = 0; x < W; x++) {
      let c = 0;
      for (let y = y0; y < y1; y++) if (aAt(x, y) > A) c++;
      col[x] = c;
    }
    const bodyMin = Math.round(rh * 0.42);
    const cores = [];
    let s = -1;
    for (let x = 0; x <= W; x++) {
      const on = x < W && col[x] > bodyMin;
      if (on) {
        if (s < 0) s = x;
      } else if (s >= 0) {
        if (x - s > 18) cores.push([s, x - 1]);
        s = -1;
      }
    }
    const bounds = [0];
    for (let i = 0; i < cores.length - 1; i++) bounds.push(Math.round((cores[i][1] + cores[i + 1][0]) / 2));
    bounds.push(W);
    cores.forEach((_, ci) => {
      const lo = bounds[ci];
      const hi = bounds[ci + 1];
      let a = hi;
      let b = lo;
      let c = y1;
      let d = y0;
      for (let y = y0; y < y1; y++)
        for (let x = lo; x < hi; x++)
          if (aAt(x, y) > A) {
            if (x < a) a = x;
            if (x > b) b = x;
            if (y < c) c = y;
            if (y > d) d = y;
          }
      frames.push({ x: a, y: c, w: b - a + 1, h: d - c + 1 });
    });
  }
  return frames;
}

function bodyCenter(b) {
  const cnt = new Array(b.w).fill(0);
  for (let x = 0; x < b.w; x++) {
    let c = 0;
    for (let y = 0; y < b.h; y++) if (aAt(b.x + x, b.y + y) > A) c++;
    cnt[x] = c;
  }
  const th = b.h * 0.4;
  const xs = [];
  for (let x = 0; x < b.w; x++) if (cnt[x] > th) xs.push(x);
  return xs.length ? (xs[0] + xs[xs.length - 1]) / 2 : b.w / 2;
}

// Frames are numbered 1..30 left-to-right, top-to-bottom (see numbered.png).
// Upright anims align on body centre; lying anims align on the bounding box.
const ANIMS = {
  idle: { ids: [6, 7, 11, 20], fps: 6, repeat: -1, mode: "body" },
  run: { ids: [12, 13, 24, 25], fps: 10, repeat: -1, mode: "body" },
  attack: { ids: [8, 14, 18, 19, 5], fps: 14, repeat: 0, mode: "body" },
  telescope: { ids: [4, 16, 17, 22], fps: 8, repeat: 0, mode: "body" },
  hit: { ids: [26], fps: 12, repeat: 0, mode: "bbox" },
  dead: { ids: [26, 28, 29, 30], fps: 8, repeat: 0, mode: "bbox" },
};

const F = detectFrames();
if (F.length !== 30) {
  console.error(`expected 30 frames, detected ${F.length} - row bands may need re-tuning for this sheet`);
  process.exit(1);
}

const manifest = {};
for (const [name, cfg] of Object.entries(ANIMS)) {
  const metas = cfg.ids.map((i) => {
    const b = F[i - 1];
    return { b, cx: cfg.mode === "body" ? bodyCenter(b) : b.w / 2 };
  });
  const maxL = Math.max(...metas.map((m) => m.cx));
  const maxR = Math.max(...metas.map((m) => m.b.w - m.cx));
  const cellW = Math.ceil(maxL + maxR) + 8;
  const cellH = Math.max(...metas.map((m) => m.b.h)) + 8;
  const cx = Math.round(maxL + 4);
  const strip = new PNG({ width: cellW * metas.length, height: cellH });
  metas.forEach((m, i) => {
    const b = m.b;
    const ox = i * cellW + Math.round(cx - m.cx);
    const oy = cellH - 4 - b.h;
    for (let y = 0; y < b.h; y++)
      for (let x = 0; x < b.w; x++) {
        const sa = aAt(b.x + x, b.y + y);
        if (sa > 20) {
          const si = ((b.y + y) * W + (b.x + x)) * 4;
          const di = ((oy + y) * strip.width + (ox + x)) * 4;
          strip.data[di] = img.data[si];
          strip.data[di + 1] = img.data[si + 1];
          strip.data[di + 2] = img.data[si + 2];
          strip.data[di + 3] = sa;
        }
      }
  });
  writeFileSync(join(OUT, `arthur-${name}.png`), PNG.sync.write(strip));
  manifest[`captain-${name}`] = {
    url: `assets/pirate/arthur-${name}.png`,
    frameWidth: cellW,
    frameHeight: cellH,
    frames: metas.length,
    fps: cfg.fps,
    repeat: cfg.repeat,
  };
  console.log(`arthur-${name}.png  ${metas.length}f @ ${cellW}x${cellH}`);
}
console.log("\nmanifest entries:\n" + JSON.stringify(manifest, null, 2));
