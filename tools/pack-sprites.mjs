// Packs Pixel Frog "Pirate Bomb" (CC0) per-frame PNGs into horizontal sprite
// strips under public/assets/pirate/, and writes a manifest the game loads.
//
// Source art: https://pixelfrog-assets.itch.io/pirate-bomb (CC0, no attribution
// required). Only the packed strips are committed; the per-frame source tree is
// not. Re-run with the extracted pack:
//   node tools/pack-sprites.mjs /path/to/PirateBomb/Assets/Sprites
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { PNG } from "pngjs";

const SRC = process.argv[2];
if (!SRC) {
  console.error("usage: node tools/pack-sprites.mjs <pack-Sprites-dir>");
  process.exit(1);
}

const OUT_DIR = resolve("public/assets/pirate");
mkdirSync(OUT_DIR, { recursive: true });

// Arthur (the captain-* keys) is sliced from an AI sprite sheet by
// tools/extract-arthur.mjs, not from the Pirate Bomb pack, so we only reference
// those strips here (they must already exist in public/assets/pirate/).
const CAPTAIN_SHEETS = {
  "captain-idle": { url: "assets/pirate/arthur-idle.png", frameWidth: 155, frameHeight: 190, frames: 4, fps: 6, repeat: -1 },
  "captain-run": { url: "assets/pirate/arthur-run.png", frameWidth: 165, frameHeight: 196, frames: 4, fps: 10, repeat: -1 },
  "captain-attack": { url: "assets/pirate/arthur-attack.png", frameWidth: 221, frameHeight: 206, frames: 5, fps: 14, repeat: 0 },
  "captain-telescope": { url: "assets/pirate/arthur-telescope.png", frameWidth: 210, frameHeight: 206, frames: 4, fps: 8, repeat: 0 },
  "captain-hit": { url: "assets/pirate/arthur-hit.png", frameWidth: 351, frameHeight: 180, frames: 1, fps: 12, repeat: 0 },
  "captain-dead": { url: "assets/pirate/arthur-dead.png", frameWidth: 351, frameHeight: 180, frames: 4, fps: 8, repeat: 0 },
};

// character -> { dir, cell:[w,h], anims:{ name:[subdir, fps, repeat] }, recolor? }
const CHARS = {
  bald: {
    dir: "2-Enemy-Bald Pirate",
    anims: {
      idle: ["1-Idle", 14, -1],
      run: ["2-Run", 18, -1],
      attack: ["7-Attack", 18, 0],
      hit: ["8-Hit", 18, 0],
      dead: ["9-Dead Hit", 14, 0],
    },
  },
  whale: {
    dir: "6-Enemy-Whale",
    anims: {
      idle: ["1-Idle", 12, -1],
      attack: ["7-Attack", 16, 0],
    },
  },
};

// standalone object animations
const OBJECTS = {
  "bomb-on": ["7-Objects/1-BOMB/2-Bomb On", 14, -1],
  "bomb-explode": ["7-Objects/1-BOMB/3-Explotion", 18, 0],
  "cannon-idle": ["7-Objects/16-Enemy-Cannon/1-Idle", 6, -1],
  "cannon-attack": ["7-Objects/16-Enemy-Cannon/2-Attack", 18, 0],
  heart: ["7-Objects/17-Heart/1-Idle", 12, -1],
  candle: ["7-Objects/6-Candle", 10, -1],
};

// single 64x64 tiles cropped from a tileset atlas: [file, col, row, size]
const TILES = {
  "deck-plank": ["8-Tile-Sets/Tile-Sets (64-64).png", 4, 2, 64],
};

function frameFiles(dir) {
  return readdirSync(dir)
    .filter((f) => /^\d+\.png$/.test(f))
    .sort((a, b) => parseInt(a) - parseInt(b))
    .map((f) => join(dir, f));
}

function packStrip(files, outName, recolor) {
  const frames = files.map((f) => PNG.sync.read(readFileSync(f)));
  const w = frames[0].width;
  const h = frames[0].height;
  for (const fr of frames) {
    if (fr.width !== w || fr.height !== h) {
      throw new Error(`non-uniform frame in ${outName}: ${fr.width}x${fr.height} vs ${w}x${h}`);
    }
  }
  const strip = new PNG({ width: w * frames.length, height: h });
  frames.forEach((fr, i) => {
    PNG.bitblt(fr, strip, 0, 0, w, h, i * w, 0);
  });
  if (recolor) recolor(strip.data);
  writeFileSync(join(OUT_DIR, `${outName}.png`), PNG.sync.write(strip));
  return { w, h, count: frames.length };
}

const manifest = { sheets: { ...CAPTAIN_SHEETS } };

for (const [char, cfg] of Object.entries(CHARS)) {
  for (const [anim, [sub, fps, repeat]] of Object.entries(cfg.anims)) {
    const key = `${char}-${anim}`;
    const { w, h, count } = packStrip(frameFiles(join(SRC, cfg.dir, sub)), key, cfg.recolor);
    manifest.sheets[key] = { url: `assets/pirate/${key}.png`, frameWidth: w, frameHeight: h, frames: count, fps, repeat };
    console.log(`${key}: ${count} frames @ ${w}x${h}`);
  }
}

for (const [key, [sub, fps, repeat]] of Object.entries(OBJECTS)) {
  const { w, h, count } = packStrip(frameFiles(join(SRC, sub)), key);
  manifest.sheets[key] = { url: `assets/pirate/${key}.png`, frameWidth: w, frameHeight: h, frames: count, fps, repeat };
  console.log(`${key}: ${count} frames @ ${w}x${h}`);
}

// single-image props (no animation)
const PROPS = {
  "pirate-barrel": "7-Objects/12-Other Objects/Barrel.png",
  "pirate-bottle": "7-Objects/12-Other Objects/Green Bottle.png",
  "pirate-table": "7-Objects/12-Other Objects/Table.png",
  "pirate-chair": "7-Objects/12-Other Objects/Chair.png",
  "pirate-skull": "7-Objects/12-Other Objects/Skull.png",
  "bomb-off": "7-Objects/1-BOMB/1-Bomb Off/1.png",
  cannonball: "7-Objects/16-Enemy-Cannon/3-Cannon Ball/1.png",
};

manifest.props = {};
for (const [key, rel] of Object.entries(PROPS)) {
  const img = PNG.sync.read(readFileSync(join(SRC, rel)));
  writeFileSync(join(OUT_DIR, `${key}.png`), PNG.sync.write(img));
  manifest.props[key] = { url: `assets/pirate/${key}.png`, width: img.width, height: img.height };
  console.log(`${key}: prop ${img.width}x${img.height}`);
}

for (const [key, [rel, col, row, size]] of Object.entries(TILES)) {
  const img = PNG.sync.read(readFileSync(join(SRC, rel)));
  const tile = new PNG({ width: size, height: size });
  PNG.bitblt(img, tile, col * size, row * size, size, size, 0, 0);
  writeFileSync(join(OUT_DIR, `${key}.png`), PNG.sync.write(tile));
  manifest.props[key] = { url: `assets/pirate/${key}.png`, width: size, height: size };
  console.log(`${key}: tile ${size}x${size}`);
}

mkdirSync(resolve("src/sprites"), { recursive: true });
writeFileSync(resolve("src/sprites/pirate-manifest.json"), JSON.stringify(manifest, null, 2));
console.log("wrote src/sprites/pirate-manifest.json");
