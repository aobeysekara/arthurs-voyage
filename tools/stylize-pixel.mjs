// Post-processes the extracted captain strips (public/assets/pirate/arthur-*.png)
// toward the Pirate Bomb look: downsamples to pixel-art density, hardens edges,
// reduces to a single shared limited palette across all animations (so colours
// do not flicker between frames), and adds a clean dark outline.
//
// Run AFTER tools/extract-arthur.mjs, once:
//   node tools/extract-arthur.mjs "<sheet.png>" && node tools/stylize-pixel.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";
import { PNG } from "pngjs";

const DIR = resolve("public/assets/pirate");
const D = 2; // downsample factor (pixel-art density)
const ALPHA_T = 110; // hard-edge alpha threshold
const PALETTE_DEPTH = 5; // median-cut depth -> up to 2^5 = 32 colours
const OUTLINE = [24, 18, 28, 255];

// anim -> frame count (matches tools/extract-arthur.mjs)
const ANIMS = { idle: 4, run: 4, attack: 5, telescope: 4, hit: 1, dead: 4 };

function downsampleFrame(src, fx, fw, fh) {
  const w = Math.floor(fw / D);
  const h = Math.floor(fh / D);
  const out = { w, h, data: new Uint8ClampedArray(w * h * 4) };
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      let n = 0;
      for (let dy = 0; dy < D; dy++)
        for (let dx = 0; dx < D; dx++) {
          const i = ((y * D + dy) * src.width + (fx + x * D + dx)) * 4;
          const sa = src.data[i + 3];
          a += sa;
          if (sa > 20) {
            r += src.data[i];
            g += src.data[i + 1];
            b += src.data[i + 2];
            n++;
          }
        }
      const di = (y * w + x) * 4;
      if (n) {
        out.data[di] = r / n;
        out.data[di + 1] = g / n;
        out.data[di + 2] = b / n;
      }
      out.data[di + 3] = a / (D * D) >= ALPHA_T ? 255 : 0;
    }
  return out;
}

function medianCut(arr, depth) {
  if (depth === 0 || arr.length <= 1) {
    const m = [0, 0, 0];
    for (const p of arr) {
      m[0] += p[0];
      m[1] += p[1];
      m[2] += p[2];
    }
    const n = arr.length || 1;
    return [[m[0] / n, m[1] / n, m[2] / n]];
  }
  const mn = [255, 255, 255];
  const mx = [0, 0, 0];
  for (const p of arr)
    for (let k = 0; k < 3; k++) {
      if (p[k] < mn[k]) mn[k] = p[k];
      if (p[k] > mx[k]) mx[k] = p[k];
    }
  let ch = 0;
  let best = -1;
  for (let k = 0; k < 3; k++) {
    const r = mx[k] - mn[k];
    if (r > best) {
      best = r;
      ch = k;
    }
  }
  arr.sort((a, b) => a[ch] - b[ch]);
  const mid = arr.length >> 1;
  return medianCut(arr.slice(0, mid), depth - 1).concat(medianCut(arr.slice(mid), depth - 1));
}

// Pass 1: downsample every frame, gather opaque pixels for one global palette.
const strips = {};
const allPx = [];
for (const [name, frames] of Object.entries(ANIMS)) {
  const src = PNG.sync.read(readFileSync(join(DIR, `arthur-${name}.png`)));
  const fw = src.width / frames;
  const fh = src.height;
  const ds = [];
  for (let f = 0; f < frames; f++) {
    const d = downsampleFrame(src, f * fw, fw, fh);
    ds.push(d);
    for (let i = 0; i < d.data.length; i += 4)
      if (d.data[i + 3]) allPx.push([d.data[i], d.data[i + 1], d.data[i + 2]]);
  }
  strips[name] = { frames, cw: ds[0].w, ch: ds[0].h, ds };
}
const pal = medianCut(allPx, PALETTE_DEPTH);
const near = (r, g, b) => {
  let bi = 0;
  let bd = 1e9;
  for (let i = 0; i < pal.length; i++) {
    const dr = r - pal[i][0];
    const dg = g - pal[i][1];
    const db = b - pal[i][2];
    const d = dr * dr + dg * dg + db * db;
    if (d < bd) {
      bd = d;
      bi = i;
    }
  }
  return pal[bi];
};
console.log(`shared palette: ${pal.length} colours`);

// Pass 2: snap to palette, outline, re-pack each strip.
const manifest = {};
const FPS = { idle: 6, run: 10, attack: 14, telescope: 8, hit: 12, dead: 8 };
const REPEAT = { idle: -1, run: -1, attack: 0, telescope: 0, hit: 0, dead: 0 };
for (const [name, s] of Object.entries(strips)) {
  const strip = new PNG({ width: s.cw * s.frames, height: s.ch });
  s.ds.forEach((d, f) => {
    for (let i = 0; i < d.data.length; i += 4)
      if (d.data[i + 3]) {
        const c = near(d.data[i], d.data[i + 1], d.data[i + 2]);
        d.data[i] = Math.round(c[0]);
        d.data[i + 1] = Math.round(c[1]);
        d.data[i + 2] = Math.round(c[2]);
      }
    const op = (x, y) => x >= 0 && y >= 0 && x < d.w && y < d.h && d.data[(y * d.w + x) * 4 + 3] > 0;
    for (let y = 0; y < d.h; y++)
      for (let x = 0; x < d.w; x++) {
        const di = (y * strip.width + (f * s.cw + x)) * 4;
        if (op(x, y)) {
          const si = (y * d.w + x) * 4;
          strip.data[di] = d.data[si];
          strip.data[di + 1] = d.data[si + 1];
          strip.data[di + 2] = d.data[si + 2];
          strip.data[di + 3] = 255;
        } else if (OUTLINE && (op(x + 1, y) || op(x - 1, y) || op(x, y + 1) || op(x, y - 1))) {
          [strip.data[di], strip.data[di + 1], strip.data[di + 2], strip.data[di + 3]] = OUTLINE;
        }
      }
  });
  writeFileSync(join(DIR, `arthur-${name}.png`), PNG.sync.write(strip));
  manifest[`captain-${name}`] = {
    url: `assets/pirate/arthur-${name}.png`,
    frameWidth: s.cw,
    frameHeight: s.ch,
    frames: s.frames,
    fps: FPS[name],
    repeat: REPEAT[name],
  };
  console.log(`arthur-${name}.png  ${s.frames}f @ ${s.cw}x${s.ch}`);
}
console.log("\nmanifest entries:\n" + JSON.stringify(manifest, null, 2));
