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

const CAPTAIN_SHEETS = {
  "captain-idle": { url: "assets/pirate/arthur-idle.png", frameWidth: 192, frameHeight: 256, frames: 4, fps: 10, repeat: -1 },
  "captain-run": { url: "assets/pirate/arthur-run.png", frameWidth: 232, frameHeight: 256, frames: 4, fps: 12, repeat: -1 },
  "captain-attack": { url: "assets/pirate/arthur-attack.png", frameWidth: 368, frameHeight: 256, frames: 4, fps: 20, repeat: 0 },
  "captain-telescope": { url: "assets/pirate/arthur-telescope.png", frameWidth: 224, frameHeight: 256, frames: 4, fps: 10, repeat: 0 },
  "captain-cheer": { url: "assets/pirate/arthur-cheer.png", frameWidth: 208, frameHeight: 256, frames: 2, fps: 10, repeat: 0 },
  "captain-hit": { url: "assets/pirate/arthur-hit.png", frameWidth: 208, frameHeight: 256, frames: 1, fps: 12, repeat: 0 },
  "captain-dead": { url: "assets/pirate/arthur-dead.png", frameWidth: 208, frameHeight: 256, frames: 1, fps: 8, repeat: 0 },
};

// Kraken + shark: sliced from clean pixel-art sheets by tools/slice-monster.mjs
// (native res, no stylise pass). Pre-built here so pack-sprites doesn't wipe them.
const MONSTER_SHEETS = {
  "kraken-idle": { url: "assets/pirate/kraken-idle.png", frameWidth: 258, frameHeight: 208, frames: 5, fps: 8, repeat: -1 },
  "kraken-attack": { url: "assets/pirate/kraken-attack.png", frameWidth: 276, frameHeight: 245, frames: 5, fps: 12, repeat: 0 },
  "kraken-hit": { url: "assets/pirate/kraken-hit.png", frameWidth: 250, frameHeight: 200, frames: 3, fps: 12, repeat: 0 },
  "kraken-dead": { url: "assets/pirate/kraken-dead.png", frameWidth: 254, frameHeight: 200, frames: 4, fps: 10, repeat: 0 },
  "shark-idle": { url: "assets/pirate/shark-idle.png", frameWidth: 278, frameHeight: 171, frames: 5, fps: 8, repeat: -1 },
  "shark-attack": { url: "assets/pirate/shark-attack.png", frameWidth: 268, frameHeight: 172, frames: 5, fps: 14, repeat: 0 },
  "shark-hit": { url: "assets/pirate/shark-hit.png", frameWidth: 263, frameHeight: 169, frames: 3, fps: 12, repeat: 0 },
  "shark-dead": { url: "assets/pirate/shark-dead.png", frameWidth: 269, frameHeight: 194, frames: 4, fps: 10, repeat: 0 },
};

// Animated pirate galleon, sliced by tools/slice-ship.mjs (native res, crisp).
const SHIP_SHEETS = {
  "ship-idle": { url: "assets/pirate/ship-idle.png", frameWidth: 133, frameHeight: 174, frames: 4, fps: 6, repeat: -1 },
  "ship-sailing": { url: "assets/pirate/ship-sailing.png", frameWidth: 154, frameHeight: 183, frames: 6, fps: 10, repeat: -1 },
  "ship-accelerate": { url: "assets/pirate/ship-accelerate.png", frameWidth: 147, frameHeight: 166, frames: 5, fps: 12, repeat: 0 },
  "ship-decelerate": { url: "assets/pirate/ship-decelerate.png", frameWidth: 136, frameHeight: 161, frames: 5, fps: 12, repeat: 0 },
  "ship-attack": { url: "assets/pirate/ship-attack.png", frameWidth: 163, frameHeight: 167, frames: 5, fps: 14, repeat: 0 },
  "ship-damage": { url: "assets/pirate/ship-damage.png", frameWidth: 151, frameHeight: 167, frames: 5, fps: 14, repeat: 0 },
  "ship-sinking": { url: "assets/pirate/ship-sinking.png", frameWidth: 152, frameHeight: 149, frames: 6, fps: 10, repeat: 0 },
  "ship-victory": { url: "assets/pirate/ship-victory.png", frameWidth: 137, frameHeight: 168, frames: 4, fps: 6, repeat: -1 },
};

// Static scene art (single images), in assets/ root: the sunny-beach background
// and the duel deck strip. Auto-loaded as images by pirate.ts.
const SCENE_PROPS = {
  "sunset": { url: "assets/sunset.png", width: 1846, height: 852 },
  beach: { url: "assets/beach.png", width: 1400, height: 646 },
  "beach-hero": { url: "assets/beach-hero.png", width: 1536, height: 556 },
  deck: { url: "assets/deck.png", width: 1846, height: 354 },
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
  heart: ["7-Objects/17-Heart/1-Idle", 12, -1],
  candle: ["7-Objects/6-Candle", 10, -1],
};

// Authored parrot / chest / cannon, sliced by tools/slice-monster.mjs (native
// res). Pre-built so a repack from the Pirate Bomb pack can't clobber them.
const EXTRA_SHEETS = {
  "parrot-idle": { url: "assets/pirate/parrot-idle.png", frameWidth: 174, frameHeight: 228, frames: 4, fps: 6, repeat: -1 },
  "parrot-fly": { url: "assets/pirate/parrot-fly.png", frameWidth: 274, frameHeight: 220, frames: 5, fps: 12, repeat: -1 },
  "parrot-talk": { url: "assets/pirate/parrot-talk.png", frameWidth: 236, frameHeight: 208, frames: 4, fps: 8, repeat: 0 },
  "parrot-squawk": { url: "assets/pirate/parrot-squawk.png", frameWidth: 243, frameHeight: 245, frames: 3, fps: 10, repeat: 0 },
  "chest-closed": { url: "assets/pirate/chest-closed.png", frameWidth: 206, frameHeight: 173, frames: 4, fps: 6, repeat: -1 },
  "chest-opening": { url: "assets/pirate/chest-opening.png", frameWidth: 214, frameHeight: 204, frames: 5, fps: 12, repeat: 0 },
  "chest-open": { url: "assets/pirate/chest-open.png", frameWidth: 217, frameHeight: 203, frames: 4, fps: 6, repeat: -1 },
  "chest-closing": { url: "assets/pirate/chest-closing.png", frameWidth: 216, frameHeight: 206, frames: 4, fps: 12, repeat: 0 },
  "cannon-fire": { url: "assets/pirate/cannon-fire.png", frameWidth: 271, frameHeight: 207, frames: 5, fps: 16, repeat: 0 },
  "cannon-smoke": { url: "assets/pirate/cannon-smoke.png", frameWidth: 309, frameHeight: 223, frames: 4, fps: 10, repeat: 0 },
};

// Authored UI (icons, buttons, tile, slot), sliced by tools/slice-grid.mjs and
// downscaled. Keys match the existing TEXTURES values so call sites are unchanged.
const UI_PROPS = {
  "duel-guard": { url: "assets/pirate/duel-guard.png", width: 180, height: 180 },
  "duel-attack": { url: "assets/pirate/duel-attack.png", width: 180, height: 180 },
  "duel-sunset": { url: "assets/pirate/duel-sunset.png", width: 1846, height: 852 },
  "voyage-map": { url: "assets/pirate/voyage-map.png", width: 1536, height: 603 },
  "voyage-logo": { url: "assets/pirate/voyage-logo.png", width: 960, height: 469 },
  "listen": { url: "assets/pirate/listen.png", width: 144, height: 144 },
  "clue-frame": { url: "assets/pirate/clue-frame.png", width: 144, height: 144 },
  "chart-slot": { url: "assets/pirate/chart-slot.png", width: 144, height: 144 },
  "ivory-tile": { url: "assets/pirate/ivory-tile.png", width: 144, height: 144 },
  "icon-back": { url: "assets/pirate/icon-back.png", width: 64, height: 60 },
  "icon-speaker": { url: "assets/pirate/icon-speaker.png", width: 64, height: 59 },
  "icon-mute": { url: "assets/pirate/icon-mute.png", width: 64, height: 59 },
  "icon-telescope": { url: "assets/pirate/icon-telescope.png", width: 64, height: 44 },
  "icon-settings": { url: "assets/pirate/icon-settings.png", width: 64, height: 63 },
  "icon-play": { url: "assets/pirate/icon-play.png", width: 51, height: 64 },
  "icon-pause": { url: "assets/pirate/icon-pause.png", width: 53, height: 64 },
  "icon-replay": { url: "assets/pirate/icon-replay.png", width: 55, height: 64 },
  "icon-home": { url: "assets/pirate/icon-home.png", width: 62, height: 64 },
  "icon-next": { url: "assets/pirate/icon-next.png", width: 64, height: 60 },
  "icon-close": { url: "assets/pirate/icon-close.png", width: 61, height: 64 },
  "icon-check": { url: "assets/pirate/icon-check.png", width: 59, height: 64 },
  "icon-wrong": { url: "assets/pirate/icon-wrong.png", width: 61, height: 64 },
  "icon-heart": { url: "assets/pirate/icon-heart.png", width: 64, height: 63 },
  "icon-star": { url: "assets/pirate/icon-star.png", width: 64, height: 63 },
  "icon-hint": { url: "assets/pirate/icon-hint.png", width: 45, height: 64 },
  "icon-sword": { url: "assets/pirate/icon-sword.png", width: 51, height: 64 },
  "icon-shield": { url: "assets/pirate/icon-shield.png", width: 61, height: 64 },
  "wood-button": { url: "assets/pirate/wood-button.png", width: 360, height: 151 },
  "wood-button-press": { url: "assets/pirate/wood-button-press.png", width: 360, height: 152 },
  "wood-button-disabled": { url: "assets/pirate/wood-button-disabled.png", width: 360, height: 152 },
  "button-round": { url: "assets/pirate/button-round.png", width: 144, height: 150 },
  "button-round-press": { url: "assets/pirate/button-round-press.png", width: 145, height: 150 },
  tile: { url: "assets/pirate/tile.png", width: 96, height: 96 },
  "tile-selected": { url: "assets/pirate/tile-selected.png", width: 96, height: 96 },
  slot: { url: "assets/pirate/slot.png", width: 127, height: 128 },
};

// Single authored item props, sliced by tools/slice-items.mjs.
const ITEM_PROPS = {
  "item-coins": { url: "assets/pirate/item-coins.png", width: 277, height: 215 },
  "item-gem": { url: "assets/pirate/item-gem.png", width: 210, height: 189 },
  "item-key": { url: "assets/pirate/item-key.png", width: 186, height: 276 },
  "item-map": { url: "assets/pirate/item-map.png", width: 266, height: 252 },
  "item-compass": { url: "assets/pirate/item-compass.png", width: 212, height: 263 },
  "item-rope": { url: "assets/pirate/item-rope.png", width: 246, height: 220 },
  "item-barrel": { url: "assets/pirate/item-barrel.png", width: 205, height: 260 },
  "item-lantern": { url: "assets/pirate/item-lantern.png", width: 173, height: 286 },
  "item-anchor": { url: "assets/pirate/item-anchor.png", width: 216, height: 268 },
  "item-wheel": { url: "assets/pirate/item-wheel.png", width: 275, height: 274 },
  "item-spyglass": { url: "assets/pirate/item-spyglass.png", width: 256, height: 243 },
  "item-bottle": { url: "assets/pirate/item-bottle.png", width: 153, height: 270 },
  "item-flag": { url: "assets/pirate/item-flag.png", width: 312, height: 262 },
  "item-shell": { url: "assets/pirate/item-shell.png", width: 236, height: 235 },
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

const manifest = { sheets: { ...CAPTAIN_SHEETS, ...MONSTER_SHEETS, ...SHIP_SHEETS, ...EXTRA_SHEETS } };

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

manifest.props = { ...ITEM_PROPS, ...SCENE_PROPS, ...UI_PROPS };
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
