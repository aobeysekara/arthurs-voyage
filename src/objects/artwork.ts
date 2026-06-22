import Phaser from "phaser";
import { PALETTE, TEXTURES } from "../config";
import type { Layout } from "../ui/responsive";
import { applyCRT } from "../fx/crt";

// Render a pixel-map (array of equal-length rows) as crisp pixel-art cells.
function drawPixels(
  g: Phaser.GameObjects.Graphics,
  rows: string[],
  palette: Record<string, number>,
  cell: number,
): void {
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const col = palette[row[x]];
      if (col === undefined) continue;
      g.fillStyle(col, 1);
      g.fillRect(x * cell, y * cell, cell, cell);
    }
  }
}

function drawTile(g: Phaser.GameObjects.Graphics, size: number): void {
  g.fillStyle(PALETTE.woodDark, 1);
  g.fillRoundedRect(0, 0, size, size, 10);
  g.fillStyle(PALETTE.woodLight, 1);
  g.fillRoundedRect(4, 4, size - 8, size - 8, 8);
  g.fillStyle(PALETTE.plank, 1);
  g.fillRoundedRect(8, 8, size - 16, size - 16, 6);
  // Plank grain.
  g.fillStyle(PALETTE.woodLight, 0.5);
  g.fillRect(12, size * 0.32, size - 24, 2);
  g.fillRect(12, size * 0.62, size - 24, 2);
}

function drawSlot(g: Phaser.GameObjects.Graphics, size: number): void {
  g.fillStyle(PALETTE.black, 0.28);
  g.fillRoundedRect(0, 0, size, size, 10);
  g.lineStyle(4, PALETTE.parchment, 0.9);
  g.strokeRoundedRect(3, 3, size - 6, size - 6, 8);
}

function drawWoodButton(g: Phaser.GameObjects.Graphics, size: number): void {
  const r = size / 2;
  g.fillStyle(PALETTE.goldDark, 1);
  g.fillCircle(r, r, r);
  g.fillStyle(PALETTE.wood, 1);
  g.fillCircle(r, r, r - 5);
  g.fillStyle(PALETTE.woodLight, 1);
  g.fillCircle(r, r, r - 12);
}

function starPoints(cx: number, cy: number, outer: number, inner: number): number[] {
  const points: number[] = [];
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    points.push(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
  }
  return points;
}

function drawStar(g: Phaser.GameObjects.Graphics, size: number): void {
  const c = size / 2;
  g.fillStyle(PALETTE.goldDark, 1);
  g.fillPoints(toPointArray(starPoints(c, c, c - 2, (c - 2) * 0.45)), true);
  g.fillStyle(PALETTE.gold, 1);
  g.fillPoints(toPointArray(starPoints(c, c, c - 6, (c - 6) * 0.45)), true);
}

function toPointArray(flat: number[]): Phaser.Geom.Point[] {
  const points: Phaser.Geom.Point[] = [];
  for (let i = 0; i < flat.length; i += 2) {
    points.push(new Phaser.Geom.Point(flat[i], flat[i + 1]));
  }
  return points;
}

function drawCoin(g: Phaser.GameObjects.Graphics, size: number): void {
  const r = size / 2;
  g.fillStyle(PALETTE.goldDark, 1);
  g.fillCircle(r, r, r);
  g.fillStyle(PALETTE.gold, 1);
  g.fillCircle(r, r, r - 4);
  g.fillStyle(PALETTE.goldDark, 1);
  g.fillCircle(r, r, r - 10);
  g.fillStyle(PALETTE.gold, 1);
  g.fillCircle(r, r, r - 13);
}

function drawChest(g: Phaser.GameObjects.Graphics, open: boolean): void {
  const w = 120;
  // Gold pile (only visible when open).
  if (open) {
    g.fillStyle(PALETTE.gold, 1);
    g.fillCircle(40, 40, 12);
    g.fillCircle(60, 36, 14);
    g.fillCircle(82, 42, 11);
    g.fillStyle(PALETTE.goldDark, 1);
    g.fillCircle(50, 46, 7);
    g.fillCircle(72, 46, 7);
  }
  // Box base.
  g.fillStyle(PALETTE.woodDark, 1);
  g.fillRoundedRect(8, 48, w - 16, 44, 6);
  g.fillStyle(PALETTE.wood, 1);
  g.fillRoundedRect(12, 52, w - 24, 36, 4);
  // Lid.
  g.fillStyle(PALETTE.woodDark, 1);
  if (open) {
    g.fillRoundedRect(8, 6, w - 16, 18, 6);
  } else {
    g.fillRoundedRect(8, 30, w - 16, 22, 8);
    g.fillStyle(PALETTE.wood, 1);
    g.fillRect(12, 38, w - 24, 12);
  }
  // Gold bands and lock.
  g.fillStyle(PALETTE.gold, 1);
  g.fillRect(30, 48, 6, 44);
  g.fillRect(84, 48, 6, 44);
  if (!open) {
    g.fillStyle(PALETTE.gold, 1);
    g.fillRect(54, 44, 12, 14);
    g.fillStyle(PALETTE.woodDark, 1);
    g.fillCircle(60, 51, 2);
  }
}

// A blocky pixel-art galleon, drawn on a grid (native 192x150).
function drawShip(g: Phaser.GameObjects.Graphics): void {
  const px = (x: number, y: number, w: number, h: number, c: number): void => {
    g.fillStyle(c, 1);
    g.fillRect(x, y, w, h);
  };
  const sail = 0xe0d2aa;
  const sailSh = 0xc9b78a;
  const stripe = PALETTE.red;
  const mast = 0x3a2716;

  // Rigging lines.
  px(95, 18, 2, 86, 0x2a1d10);
  px(133, 30, 2, 74, 0x2a1d10);

  // Sails (behind masts).
  px(56, 38, 76, 56, sail); // main sail
  px(122, 86, 10, 8, sailSh);
  px(56, 50, 76, 8, stripe);
  px(56, 72, 76, 8, stripe);
  px(124, 38, 4, 56, sailSh); // billow shade
  px(74, 18, 44, 16, sail); // topsail
  px(74, 26, 44, 5, stripe);
  px(132, 50, 38, 40, sail); // fore sail
  px(132, 62, 38, 7, stripe);
  px(166, 50, 4, 40, sailSh);

  // Jolly Roger on the main sail.
  px(86, 56, 16, 16, PALETTE.white);
  px(88, 72, 12, 4, PALETTE.white);
  px(90, 61, 4, 4, PALETTE.black);
  px(96, 61, 4, 4, PALETTE.black);

  // Masts + crow's nest.
  px(92, 16, 6, 88, mast);
  px(130, 30, 5, 74, mast);
  px(84, 14, 22, 8, PALETTE.wood);
  px(84, 12, 22, 3, PALETTE.gold);

  // Flag.
  px(98, 4, 30, 13, PALETTE.black);
  px(108, 7, 7, 7, PALETTE.white);
  px(106, 14, 11, 3, PALETTE.white);

  // Hull (stepped pixel trapezoid).
  px(20, 96, 152, 6, PALETTE.woodLight); // deck rail
  px(24, 102, 144, 5, PALETTE.gold); // gold trim
  px(20, 107, 152, 12, PALETTE.wood);
  px(32, 119, 128, 11, PALETTE.wood);
  px(48, 130, 96, 10, PALETTE.woodDark);
  px(64, 140, 64, 7, PALETTE.woodDark);
  // Portholes.
  for (const x of [54, 82, 110, 138]) {
    px(x, 110, 10, 10, PALETTE.gold);
    px(x + 3, 113, 4, 4, PALETTE.black);
  }
  // Bowsprit.
  px(168, 98, 22, 5, PALETTE.woodDark);
  // Foam at the waterline.
  for (let x = 40; x < 160; x += 18) px(x, 146, 9, 4, 0xece2cb);
}

function drawPorthole(g: Phaser.GameObjects.Graphics, size: number): void {
  const r = size / 2;
  g.fillStyle(PALETTE.goldDark, 1);
  g.fillCircle(r, r, r);
  g.fillStyle(PALETTE.gold, 1);
  g.fillCircle(r, r, r - 4);
  g.fillStyle(PALETTE.goldDark, 1);
  g.fillCircle(r, r, r - 10);
  g.fillStyle(0x12262c, 1);
  g.fillCircle(r, r, r - 16);
  // Rivets around the rim.
  g.fillStyle(PALETTE.cream, 0.9);
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * 2 * i) / 8;
    g.fillCircle(r + Math.cos(a) * (r - 7), r + Math.sin(a) * (r - 7), 2.5);
  }
}

function icon(
  g: Phaser.GameObjects.Graphics,
  key: keyof typeof TEXTURES_ICON,
): void {
  const c = PALETTE.cream;
  const gold = PALETTE.gold;
  const blade = 0xc9d1d3;
  if (key === "iconBack") {
    g.fillStyle(c, 1);
    g.fillRect(5, 14, 4, 4);
    g.fillRect(9, 10, 4, 4);
    g.fillRect(9, 18, 4, 4);
    g.fillRect(13, 6, 4, 4);
    g.fillRect(13, 22, 4, 4);
    g.fillRect(13, 13, 16, 6);
  } else if (key === "iconSpeaker" || key === "iconMute") {
    g.fillStyle(c, 1);
    g.fillRect(5, 13, 5, 6);
    g.fillTriangle(10, 16, 18, 8, 18, 24);
    if (key === "iconSpeaker") {
      g.fillStyle(c, 1);
      g.fillRect(21, 14, 2, 4);
      g.fillRect(24, 12, 2, 8);
      g.fillRect(27, 10, 2, 12);
    } else {
      g.lineStyle(3, PALETTE.red, 1);
      g.lineBetween(21, 10, 29, 22);
      g.lineBetween(29, 10, 21, 22);
    }
  } else if (key === "iconTelescope") {
    g.lineStyle(7, gold, 1);
    g.lineBetween(7, 25, 23, 9);
    g.fillStyle(PALETTE.goldDark, 1);
    g.fillRect(21, 5, 8, 8);
    g.fillStyle(c, 0.8);
    g.fillRect(6, 22, 5, 5);
  } else if (key === "iconSword") {
    g.lineStyle(3, blade, 1);
    g.lineBetween(7, 25, 25, 7);
    g.lineBetween(25, 25, 7, 7);
    g.fillStyle(gold, 1);
    g.fillRect(4, 23, 6, 5);
    g.fillRect(22, 23, 6, 5);
  } else if (key === "iconShield") {
    g.fillStyle(PALETTE.goldDark, 1);
    g.fillPoints(toPointArray([6, 6, 26, 6, 26, 17, 16, 27, 6, 17]), true);
    g.fillStyle(gold, 1);
    g.fillPoints(toPointArray([9, 9, 23, 9, 23, 16, 16, 23, 9, 16]), true);
    g.fillStyle(PALETTE.red, 1);
    g.fillRect(14, 11, 4, 11);
    g.fillRect(10, 14, 12, 4);
  }
}

const TEXTURES_ICON = {
  iconBack: 0,
  iconSpeaker: 0,
  iconMute: 0,
  iconTelescope: 0,
  iconSword: 0,
  iconShield: 0,
} as const;

export function makeGlow(scene: Phaser.Scene): void {
  if (scene.textures.exists(TEXTURES.glow)) return;
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, "rgba(255,240,200,0.9)");
    grad.addColorStop(0.5, "rgba(255,225,150,0.35)");
    grad.addColorStop(1, "rgba(255,225,150,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  scene.textures.addCanvas(TEXTURES.glow, canvas);
}

export function emojiTexture(scene: Phaser.Scene, emoji: string): string {
  const key = `emoji:${emoji}`;
  if (scene.textures.exists(key)) return key;
  const size = 46;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `${Math.floor(size * 0.78)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    ctx.fillText(emoji, size / 2, size / 2 + size * 0.04);
  }
  scene.textures.addCanvas(key, canvas);
  return key;
}

function drawCloud(g: Phaser.GameObjects.Graphics): void {
  g.fillStyle(PALETTE.white, 1);
  g.fillCircle(40, 42, 24);
  g.fillCircle(72, 30, 30);
  g.fillCircle(104, 42, 24);
  g.fillRect(40, 40, 64, 22);
  g.fillStyle(0xd7e3f4, 1);
  g.fillRect(40, 58, 64, 4);
}

function drawGull(g: Phaser.GameObjects.Graphics): void {
  g.fillStyle(0x21384f, 1);
  g.fillPoints(toPointArray([1, 11, 9, 2, 13, 10]), true);
  g.fillPoints(toPointArray([13, 10, 18, 2, 28, 11]), true);
  g.fillRect(12, 9, 6, 3);
}

function drawIsland(g: Phaser.GameObjects.Graphics): void {
  g.fillStyle(0xe7c98f, 1);
  g.fillEllipse(85, 94, 154, 32);
  g.fillStyle(0x3f7d3f, 1);
  g.fillEllipse(85, 78, 98, 46);
  g.fillStyle(0x2f5f2f, 1);
  g.fillEllipse(66, 84, 44, 26);
  g.fillStyle(PALETTE.woodDark, 1);
  g.fillRect(112, 40, 8, 46);
  g.fillStyle(0x4ea24e, 1);
  g.fillPoints(toPointArray([116, 40, 80, 30, 94, 48]), true);
  g.fillPoints(toPointArray([116, 40, 152, 30, 138, 48]), true);
  g.fillPoints(toPointArray([116, 40, 98, 16, 118, 30]), true);
  g.fillPoints(toPointArray([116, 40, 134, 16, 114, 30]), true);
  g.fillStyle(0x6fb86f, 1);
  g.fillCircle(116, 40, 5);
  g.fillStyle(PALETTE.woodDark, 1);
  g.fillCircle(110, 45, 3);
  g.fillCircle(122, 45, 3);
}

const PARROT_PAL: Record<string, number> = {
  O: 0x1a1209, // outline
  r: 0xb0483a, // body red
  d: 0x8a3327, // body shadow
  h: 0xc75f4e, // body highlight
  u: 0x2e6da4, // wing blue
  b: 0x1f4f7a, // wing shadow
  y: 0xe0b23a, // beak gold
  W: 0xece2cb, // eye white
  G: 0x4ea24e, // tail green
  f: 0x8a6c2c, // feet
};
// 14 x 16 grid (cell 4 = 56 x 64), facing left. Two frames for a wing flap.
const PARROT_A = [
  ".....OOOO.....",
  "....OhhhrO....",
  "...OhrrrrrO...",
  "..OhrrWOrrO...",
  ".yyOrrWOrrrO..",
  ".yyOrrrrrruuO.",
  "..OrrrrrruubO.",
  "..OrrhrrruubO.",
  "..OdrrrrruubO.",
  "...OdrrrrubO..",
  "...OddrrrbO.GG",
  "....OddrrO.GG.",
  "....OdddO.G...",
  ".....OOO......",
  "....f.f.......",
  "...ff.ff......",
];
const PARROT_B = [
  ".....OOOO...bb",
  "....OhhhrO.bbu",
  "...OhrrrrrObuu",
  "..OhrrWOrrOuuu",
  ".yyOrrWOrruuO.",
  ".yyOrrrrruuO..",
  "..OrrrrrruO...",
  "..OrrhrrrrO...",
  "..OdrrrrrO.GG.",
  "...OdrrrrO.GG.",
  "...OddrrrO.G..",
  "....OddrrO....",
  "....OdddO.....",
  ".....OOO......",
  "....f.f.......",
  "...ff.ff......",
];

function drawParrot(g: Phaser.GameObjects.Graphics, rows: string[]): void {
  drawPixels(g, rows, PARROT_PAL, 4);
}

// A cutlass held pointing down at Arthur's side.
function drawHeldSword(g: Phaser.GameObjects.Graphics): void {
  const O = 0x1a1209;
  const steel = 0xc4ccd2;
  const steelHi = 0xeef2f5;
  const gold = 0xc8a24a;
  const goldD = 0x8a6c2c;
  const grip = 0x5a3a22;
  g.fillStyle(O, 1);
  g.fillRect(5, 0, 5, 16); // grip block
  g.fillStyle(grip, 1);
  g.fillRect(6, 2, 3, 12);
  g.fillStyle(gold, 1);
  g.fillRect(5, 0, 5, 2); // pommel
  g.fillStyle(O, 1);
  g.fillRect(1, 15, 13, 5); // crossguard outline
  g.fillStyle(gold, 1);
  g.fillRect(2, 16, 11, 3);
  g.fillStyle(goldD, 1);
  g.fillRect(2, 18, 11, 1);
  g.fillStyle(O, 1);
  g.fillTriangle(4, 20, 11, 20, 7, 46); // blade outline
  g.fillStyle(steel, 1);
  g.fillTriangle(5, 21, 10, 21, 7, 44);
  g.fillStyle(steelHi, 1);
  g.fillRect(6, 22, 1, 19); // edge highlight
}

// A brass spyglass.
function drawHeldScope(g: Phaser.GameObjects.Graphics): void {
  const O = 0x1a1209;
  const brass = 0xc89a3a;
  const brassD = 0x8a6420;
  const lens = 0xbfe0ea;
  g.fillStyle(O, 1);
  g.fillRect(0, 1, 36, 11); // body outline
  g.fillStyle(brassD, 1);
  g.fillRect(1, 2, 34, 9);
  g.fillStyle(brass, 1);
  g.fillRect(1, 3, 34, 4); // highlight band
  g.fillStyle(O, 1);
  g.fillRect(11, 1, 2, 11); // ring
  g.fillRect(23, 1, 2, 11); // ring
  g.fillStyle(lens, 1);
  g.fillRect(33, 3, 3, 7); // objective lens
  g.fillStyle(brassD, 1);
  g.fillRect(0, 3, 2, 6); // eyepiece
}

function drawFish(g: Phaser.GameObjects.Graphics): void {
  g.fillStyle(0x5f7a78, 1);
  g.fillTriangle(2, 13, 14, 4, 14, 22); // tail
  g.fillStyle(0x7e9a98, 1);
  g.fillEllipse(24, 13, 34, 18); // body
  g.fillStyle(0x5f7a78, 1);
  g.fillTriangle(20, 3, 30, 3, 24, 11); // top fin
  g.fillStyle(0xece2cb, 1);
  g.fillCircle(33, 10, 3); // eye
  g.fillStyle(0x20180f, 1);
  g.fillCircle(34, 10, 1.5);
}

function drawBarrel(g: Phaser.GameObjects.Graphics): void {
  g.fillStyle(PALETTE.woodDark, 1);
  g.fillRoundedRect(2, 4, 36, 44, 9);
  g.fillStyle(PALETTE.wood, 1);
  g.fillRoundedRect(5, 7, 30, 38, 7);
  g.fillStyle(PALETTE.woodLight, 0.35);
  g.fillRect(14, 7, 2, 38);
  g.fillRect(24, 7, 2, 38);
  g.fillStyle(PALETTE.goldDark, 1);
  g.fillRect(2, 13, 36, 5);
  g.fillRect(2, 34, 36, 5);
}

function drawFlag(g: Phaser.GameObjects.Graphics): void {
  g.fillStyle(PALETTE.black, 1);
  g.fillRect(0, 0, 50, 34);
  g.fillStyle(PALETTE.white, 1);
  g.fillCircle(25, 13, 8);
  g.fillRect(19, 19, 12, 5);
  g.fillStyle(PALETTE.black, 1);
  g.fillCircle(22, 12, 2);
  g.fillCircle(28, 12, 2);
  g.lineStyle(3, PALETTE.white, 1);
  g.lineBetween(15, 25, 35, 33);
  g.lineBetween(35, 25, 15, 33);
}

// Tileable foam crest (repeats every 96px) for scrolling water layers.
function drawFoam(g: Phaser.GameObjects.Graphics): void {
  g.fillStyle(0xece2cb, 0.85);
  g.fillRect(0, 6, 96, 5);
  for (const x of [16, 48, 80]) g.fillCircle(x, 8, 7);
  g.fillStyle(0xece2cb, 0.16);
  g.fillRect(0, 11, 96, 17);
}

function drawShark(g: Phaser.GameObjects.Graphics): void {
  g.fillStyle(0x687a82, 1);
  g.fillTriangle(2, 20, 16, 8, 16, 32); // tail
  g.fillEllipse(38, 21, 58, 20); // body
  g.fillStyle(0x97a4aa, 1);
  g.fillEllipse(38, 27, 50, 9); // belly
  g.fillStyle(0x556067, 1);
  g.fillTriangle(34, 3, 46, 18, 26, 18); // dorsal fin
  g.fillTriangle(42, 30, 54, 30, 46, 40); // pectoral fin
  g.fillStyle(0xece2cb, 1);
  g.fillTriangle(56, 23, 67, 20, 66, 27); // mouth
  g.fillStyle(0x20180f, 1);
  g.fillCircle(55, 15, 2.4); // eye
}

export function buildTextures(scene: Phaser.Scene): void {
  const make = (
    key: string,
    width: number,
    height: number,
    draw: (g: Phaser.GameObjects.Graphics) => void,
  ): void => {
    if (scene.textures.exists(key)) return;
    const g = scene.add.graphics();
    draw(g);
    g.generateTexture(key, width, height);
    g.destroy();
  };

  make(TEXTURES.tile, 96, 96, (g) => drawTile(g, 96));
  make(TEXTURES.slot, 88, 88, (g) => drawSlot(g, 88));
  make(TEXTURES.woodButton, 88, 88, (g) => drawWoodButton(g, 88));
  make(TEXTURES.star, 64, 64, (g) => drawStar(g, 64));
  make(TEXTURES.coin, 44, 44, (g) => drawCoin(g, 44));
  make(TEXTURES.chest, 120, 100, (g) => drawChest(g, false));
  make(TEXTURES.chestOpen, 120, 100, (g) => drawChest(g, true));
  make(TEXTURES.ship, 180, 140, drawShip);
  make(TEXTURES.cloud, 144, 66, drawCloud);
  make(TEXTURES.gull, 30, 16, drawGull);
  make(TEXTURES.island, 170, 110, drawIsland);
  make(TEXTURES.parrot, 56, 64, (g) => drawParrot(g, PARROT_A));
  make(TEXTURES.parrotFlap, 56, 64, (g) => drawParrot(g, PARROT_B));
  make(TEXTURES.heldSword, 14, 46, drawHeldSword);
  make(TEXTURES.heldScope, 36, 12, drawHeldScope);
  make(TEXTURES.fish, 44, 26, drawFish);
  make(TEXTURES.barrel, 40, 52, drawBarrel);
  make(TEXTURES.flag, 50, 34, drawFlag);
  make(TEXTURES.shark, 72, 40, drawShark);
  make(TEXTURES.foam, 96, 28, drawFoam);
  make(TEXTURES.porthole, 160, 160, (g) => drawPorthole(g, 160));
  make(TEXTURES.iconBack, 34, 34, (g) => icon(g, "iconBack"));
  make(TEXTURES.iconSpeaker, 34, 34, (g) => icon(g, "iconSpeaker"));
  make(TEXTURES.iconMute, 34, 34, (g) => icon(g, "iconMute"));
  make(TEXTURES.iconTelescope, 34, 34, (g) => icon(g, "iconTelescope"));
  make(TEXTURES.iconSword, 34, 34, (g) => icon(g, "iconSword"));
  make(TEXTURES.iconShield, 34, 34, (g) => icon(g, "iconShield"));
  makeGlow(scene);
}

function mix(c1: number, c2: number, t: number): number {
  const r1 = (c1 >> 16) & 0xff;
  const g1 = (c1 >> 8) & 0xff;
  const b1 = c1 & 0xff;
  const r = Math.round(r1 + (((c2 >> 16) & 0xff) - r1) * t);
  const gg = Math.round(g1 + (((c2 >> 8) & 0xff) - g1) * t);
  const b = Math.round(b1 + ((c2 & 0xff) - b1) * t);
  return (r << 16) | (gg << 8) | b;
}

// Posterised colour bands with a checkerboard dither between them — classic 8-bit gradient.
function posterise(
  g: Phaser.GameObjects.Graphics,
  top: number,
  height: number,
  c1: number,
  c2: number,
  bands: number,
  w: number,
  cell: number,
): void {
  const bandH = height / bands;
  const cols: number[] = [];
  for (let i = 0; i < bands; i++) cols.push(mix(c1, c2, bands === 1 ? 0 : i / (bands - 1)));
  for (let i = 0; i < bands; i++) {
    g.fillStyle(cols[i], 1);
    g.fillRect(0, Math.floor(top + i * bandH), w, Math.ceil(bandH) + 1);
  }
  for (let i = 0; i < bands - 1; i++) {
    const by = Math.floor(top + (i + 1) * bandH);
    g.fillStyle(cols[i + 1], 1);
    for (let cx = 0; cx < w; cx += cell * 2) g.fillRect(cx, by - cell, cell, cell);
    g.fillStyle(cols[i], 1);
    for (let cx = cell; cx < w; cx += cell * 2) g.fillRect(cx, by, cell, cell);
  }
}

export interface Mood {
  skyTop: number;
  skyBottom: number;
  seaTop: number;
  seaBottom: number;
  sun: number; // sun or moon disc
  stars: boolean;
  rain: boolean;
  lightning: boolean;
}

// Per-level time-of-day moods. `dusk` reproduces the original look.
export const MOODS: Record<string, Mood> = {
  dusk: { skyTop: 0x2e3b51, skyBottom: 0x6a7486, seaTop: 0x356b6b, seaBottom: 0x1d3538, sun: 0xcdb783, stars: true, rain: false, lightning: false },
  day: { skyTop: 0x4a86c4, skyBottom: 0xa6d4ec, seaTop: 0x2f8fa0, seaBottom: 0x16555f, sun: 0xfff0b4, stars: false, rain: false, lightning: false },
  sunset: { skyTop: 0x4a2f63, skyBottom: 0xe0915a, seaTop: 0x8a5f54, seaBottom: 0x2c2336, sun: 0xffcf72, stars: true, rain: false, lightning: false },
  storm: { skyTop: 0x161d2b, skyBottom: 0x3a4257, seaTop: 0x274550, seaBottom: 0x101f24, sun: 0x8b94a6, stars: true, rain: true, lightning: true },
};

export function buildBackground(scene: Phaser.Scene, L: Layout, mood: Mood = MOODS.dusk): void {
  const { w, h, s } = L;
  const horizon = Math.round(h * 0.52);
  const cell = 5;

  const g = scene.add.graphics().setDepth(-100);
  posterise(g, 0, horizon, mood.skyTop, mood.skyBottom, 5, w, cell);
  posterise(g, horizon, h - horizon, mood.seaTop, mood.seaBottom, 5, w, cell);

  // Pixel starfield in the upper sky.
  if (mood.stars) {
    g.fillStyle(PALETTE.cream, 0.7);
    for (let i = 0; i < 26; i++) {
      const sx = (i * 137 + 40) % w;
      const sy = (i * 89 + 30) % Math.floor(horizon * 0.6);
      g.fillRect(sx, sy, 3, 3);
    }
  }

  // Sun or moon, near the top-left.
  const sunX = L.left + 50 * s;
  const sunY = horizon * 0.42;
  g.fillStyle(mood.sun, 0.22);
  g.fillCircle(sunX, sunY, 64 * s);
  g.fillStyle(mood.sun, 1);
  g.fillCircle(sunX, sunY, 44 * s);

  // Wave highlights.
  g.fillStyle(PALETTE.white, 0.08);
  const waveGap = Math.max(16, (h - horizon) / 7);
  for (let i = 0; i < 6; i++) {
    g.fillRect(0, horizon + 12 + i * waveGap, w, Math.max(2, 3 * s));
  }

  // Twinkling water glints.
  for (let i = 0; i < 14; i++) {
    const gx = (i * 101 + 30) % w;
    const gy = horizon + 18 + ((i * 57) % Math.max(20, h - horizon - 30));
    const glint = scene.add.rectangle(gx, gy, 5, 2, 0xece2cb, 0.0).setDepth(-90);
    scene.tweens.add({
      targets: glint,
      alpha: { from: 0, to: 0.55 },
      duration: 800 + (i % 5) * 160,
      delay: i * 170,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
  }

  spawnIsland(scene, L, horizon);
  spawnClouds(scene, L, horizon);
  spawnShips(scene, L, horizon);
  spawnWhale(scene, L, horizon);
  spawnGulls(scene, L, horizon);
  spawnBarrel(scene, L, horizon);
  spawnLeapingFish(scene, L, horizon);
  spawnWater(scene, L, horizon);
  if (mood.rain) spawnRain(scene, L);
  if (mood.lightning) spawnLightning(scene, L);
}

// Slanted rain streaks falling continuously across the screen.
function spawnRain(scene: Phaser.Scene, L: Layout): void {
  const { w, h } = L;
  for (let i = 0; i < 46; i++) {
    const x = (i * 53) % w;
    const len = 14 + (i % 3) * 6;
    const drop = scene.add.line(0, 0, x, -len, x - 7, 0, 0xbfd0dd, 0.35).setOrigin(0, 0).setDepth(-30);
    const fall = (): void => {
      drop.y = -len;
      drop.x = 0;
      scene.tweens.add({
        targets: drop,
        y: h + len,
        x: -40,
        duration: 620 + (i % 5) * 80,
        ease: "Linear",
        onComplete: fall,
      });
    };
    scene.time.delayedCall((i * 37) % 900, fall);
  }
}

// Occasional lightning flash, with a brief sky-brightening.
function spawnLightning(scene: Phaser.Scene, L: Layout): void {
  const flash = scene.add.rectangle(L.cx, L.cy, L.w, L.h, 0xdfe7f4, 0).setDepth(960);
  const strike = (): void => {
    scene.tweens.add({
      targets: flash,
      alpha: { from: 0.55, to: 0 },
      duration: 220,
      ease: "Quad.easeOut",
    });
  };
  scene.time.addEvent({ delay: 6000, loop: true, startAt: 3000, callback: strike });
}

// Scrolling foam layers: a slow far line and a faster near band (parallax depth).
function spawnWater(scene: Phaser.Scene, L: Layout, horizon: number): void {
  const { w, h, s } = L;
  const far = scene.add
    .tileSprite(w / 2, horizon + (h - horizon) * 0.4, w, 28 * 0.7 * s, TEXTURES.foam)
    .setDepth(-66)
    .setTileScale(0.7 * s)
    .setAlpha(0.4);
  scene.tweens.add({ targets: far, tilePositionX: "-=96", duration: 7000, repeat: -1 });
  const near = scene.add
    .tileSprite(w / 2, h - 14 * s, w, 28 * s, TEXTURES.foam)
    .setDepth(-44)
    .setTileScale(s)
    .setAlpha(0.85);
  scene.tweens.add({ targets: near, tilePositionX: "+=96", duration: 2600, repeat: -1 });
}

function spawnBarrel(scene: Phaser.Scene, L: Layout, horizon: number): void {
  const y = horizon + (L.h - horizon) * 0.6;
  const barrel = scene.add
    .image(L.left + L.safeW * 0.8, y, TEXTURES.barrel)
    .setDepth(-58)
    .setScale(0.7 * L.s)
    .setAlpha(0.95);
  scene.tweens.add({ targets: barrel, y: y - 6 * L.s, duration: 1500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  scene.tweens.add({
    targets: barrel,
    angle: { from: -6, to: 6 },
    duration: 2100,
    yoyo: true,
    repeat: -1,
    ease: "Sine.easeInOut",
  });
}

function spawnLeapingFish(scene: Phaser.Scene, L: Layout, horizon: number): void {
  const launch = (): void => {
    const x = L.left + 40 + Math.random() * (L.safeW - 80);
    const dir = Math.random() < 0.5 ? 1 : -1;
    const peak = 40 + Math.random() * 40;
    const fish = scene.add
      .image(x, horizon + 10, TEXTURES.fish)
      .setDepth(-59)
      .setScale(0.8 * L.s)
      .setAlpha(0.9)
      .setFlipX(dir < 0);
    scene.tweens.add({
      targets: fish,
      y: horizon - peak * L.s,
      duration: 700,
      yoyo: true,
      ease: "Quad.easeOut",
      onComplete: () => fish.destroy(),
    });
    scene.tweens.add({ targets: fish, x: x + dir * 70 * L.s, duration: 1400, ease: "Linear" });
    scene.tweens.add({ targets: fish, angle: { from: dir * -35, to: dir * 35 }, duration: 1400, ease: "Sine.easeInOut" });
  };
  scene.time.addEvent({ delay: 5200, loop: true, callback: launch });
  scene.time.delayedCall(1800, launch);
}

export function addScanlines(scene: Phaser.Scene, L: Layout): void {
  // On WebGL the CRT post-FX shader handles curvature, scanlines, aberration
  // and vignette; only draw those by hand as a Canvas fallback.
  const shader = applyCRT(scene);

  if (!shader) {
    // Vignette: a soft dark gradient on every edge, built from thin fading strips.
    const v = scene.add.graphics().setDepth(998);
    const edge = Math.min(L.w, L.h) * 0.18;
    const step = 3;
    for (let k = 0; k < edge; k += step) {
      const a = 0.5 * (1 - k / edge);
      v.fillStyle(0x000000, a);
      v.fillRect(0, k, L.w, step); // top
      v.fillRect(0, L.h - k - step, L.w, step); // bottom
      v.fillRect(k, 0, step, L.h); // left
      v.fillRect(L.w - k - step, 0, step, L.h); // right
    }
    v.fillStyle(PALETTE.black, 0.13);
    for (let y = 0; y < L.h; y += 3) {
      v.fillRect(0, y, L.w, 1);
    }
  }

  // CRT bezel: a chunky dark frame with a faint gold inner edge.
  const g = scene.add.graphics().setDepth(1000);
  g.lineStyle(Math.max(8, 10 * L.s), 0x0a0806, 1);
  g.strokeRoundedRect(3, 3, L.w - 6, L.h - 6, 26);
  g.lineStyle(2, PALETTE.gold, 0.25);
  g.strokeRoundedRect(11, 11, L.w - 22, L.h - 22, 20);
}

export function addFlagpole(scene: Phaser.Scene, x: number, baseY: number, height: number, scale: number): void {
  scene.add.rectangle(x, baseY - height / 2, 5 * scale, height, PALETTE.woodDark).setDepth(-40);
  scene.add.circle(x, baseY - height, 5 * scale, PALETTE.gold).setDepth(-40);
  const flag = scene.add
    .image(x + 2, baseY - height + 8 * scale, TEXTURES.flag)
    .setOrigin(0, 0.5)
    .setDepth(-40)
    .setScale(scale);
  scene.tweens.add({
    targets: flag,
    scaleX: { from: scale, to: scale * 0.82 },
    duration: 700,
    yoyo: true,
    repeat: -1,
    ease: "Sine.easeInOut",
  });
  scene.tweens.add({
    targets: flag,
    angle: { from: -2.5, to: 2.5 },
    duration: 1100,
    yoyo: true,
    repeat: -1,
    ease: "Sine.easeInOut",
  });
}

function spawnIsland(scene: Phaser.Scene, L: Layout, horizon: number): void {
  scene.add
    .image(L.right - 55 * L.s, horizon + 4, TEXTURES.island)
    .setOrigin(0.5, 1)
    .setDepth(-80)
    .setScale(0.62 * L.s);
}

function spawnClouds(scene: Phaser.Scene, L: Layout, horizon: number): void {
  const { w, s } = L;
  scene.add.image(L.left + L.safeW * 0.28, horizon * 0.3, TEXTURES.cloud).setDepth(-70).setScale(0.85 * s).setAlpha(0.9);
  scene.add.image(L.left + L.safeW * 0.7, horizon * 0.2, TEXTURES.cloud).setDepth(-70).setScale(0.65 * s).setAlpha(0.85);

  const drifters = [
    { y: horizon * 0.18, scale: 0.8 * s, duration: 48000, delay: 0 },
    { y: horizon * 0.5, scale: 0.6 * s, duration: 64000, delay: 16000 },
  ];
  for (const c of drifters) {
    const cloud = scene.add.image(-160, c.y, TEXTURES.cloud).setDepth(-70).setScale(c.scale).setAlpha(0.88);
    scene.tweens.add({
      targets: cloud,
      x: w + 160,
      duration: c.duration,
      delay: c.delay,
      repeat: -1,
      ease: "Linear",
    });
  }
}

// A whale (CC0 Pirate Bomb) surfacing in the deep sea, breaching now and then.
function spawnWhale(scene: Phaser.Scene, L: Layout, horizon: number): void {
  const { w, h, s } = L;
  const sea = h - horizon;
  const swimY = horizon + sea * 0.34;
  const whale = scene.add
    .sprite(-140, swimY, "whale-idle")
    .setDepth(-62)
    .setScale(1.0 * s)
    .setAlpha(0.82)
    .setFlipX(true)
    .play("whale-idle");
  scene.tweens.add({ targets: whale, x: w + 140, duration: 38000, repeat: -1, ease: "Linear" });
  // Gentle breach: rises out of the swell and sinks back, on a slow loop.
  scene.tweens.add({
    targets: whale,
    y: swimY - sea * 0.12,
    duration: 4200,
    yoyo: true,
    repeat: -1,
    ease: "Sine.easeInOut",
  });
}

function spawnShips(scene: Phaser.Scene, L: Layout, horizon: number): void {
  const { w, h, s } = L;
  const sea = h - horizon;
  const ships = [
    { y: horizon + sea * 0.18, scale: 0.58 * s, duration: 42000, delay: 0, rightward: true },
    { y: horizon + sea * 0.4, scale: 0.44 * s, duration: 56000, delay: 7000, rightward: false },
  ];
  for (const ship of ships) {
    const fromX = ship.rightward ? -180 : w + 180;
    const toX = ship.rightward ? w + 180 : -180;
    const img = scene.add
      .image(fromX, ship.y, TEXTURES.ship)
      .setDepth(-60)
      .setScale(ship.scale)
      .setAlpha(0.95)
      .setFlipX(!ship.rightward);
    scene.tweens.add({ targets: img, x: toX, duration: ship.duration, delay: ship.delay, repeat: -1, ease: "Linear" });
    scene.tweens.add({ targets: img, y: ship.y - 5, duration: 1700, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    scene.tweens.add({
      targets: img,
      angle: { from: -2.5, to: 2.5 },
      duration: 2400,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
  }
}

export function coinBurst(scene: Phaser.Scene, x: number, y: number, count = 14): void {
  for (let i = 0; i < count; i++) {
    const key = i % 2 === 0 ? TEXTURES.coin : TEXTURES.star;
    const particle = scene.add.image(x, y, key).setDepth(50).setScale(0.7);
    const angle = (Math.PI * 2 * i) / count;
    const dist = 120 + (i % 3) * 30;
    scene.tweens.add({
      targets: particle,
      x: x + Math.cos(angle) * dist,
      y: y + Math.sin(angle) * dist - 40,
      angle: 360,
      alpha: 0,
      scale: 0.2,
      duration: 850,
      ease: "Cubic.easeOut",
      onComplete: () => particle.destroy(),
    });
  }
}

export function addParrot(
  scene: Phaser.Scene,
  x: number,
  y: number,
  scale = 1.1,
): Phaser.GameObjects.Image {
  const parrot = scene.add.image(x, y, TEXTURES.parrot).setScale(scale);
  // Flap the wings by alternating the two frames.
  scene.time.addEvent({
    delay: 260,
    loop: true,
    callback: () => parrot.setTexture(parrot.texture.key === TEXTURES.parrot ? TEXTURES.parrotFlap : TEXTURES.parrot),
  });
  scene.tweens.add({
    targets: parrot,
    y: y - 6,
    duration: 900,
    yoyo: true,
    repeat: -1,
    ease: "Sine.easeInOut",
  });
  scene.tweens.add({
    targets: parrot,
    angle: { from: -5, to: 5 },
    duration: 1300,
    yoyo: true,
    repeat: -1,
    ease: "Sine.easeInOut",
  });
  return parrot;
}

function spawnGulls(scene: Phaser.Scene, L: Layout, horizon: number): void {
  const { w, s } = L;
  const gulls = [
    { y: horizon * 0.34, scale: 1.3 * s, duration: 24000, delay: 2000 },
    { y: horizon * 0.5, scale: 1.0 * s, duration: 30000, delay: 11000 },
    { y: horizon * 0.22, scale: 1.15 * s, duration: 27000, delay: 19000 },
  ];
  for (const data of gulls) {
    const gull = scene.add.image(-40, data.y, TEXTURES.gull).setDepth(-55).setScale(data.scale);
    scene.tweens.add({
      targets: gull,
      x: w + 40,
      y: data.y - 24,
      duration: data.duration,
      delay: data.delay,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
    scene.tweens.add({
      targets: gull,
      scaleY: { from: data.scale, to: data.scale * 0.5 },
      duration: 320,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
  }
}
