import Phaser from "phaser";
import { GAME_HEIGHT, GAME_WIDTH, PALETTE, TEXTURES } from "../config";

const ART = {
  hatBlack: 0x1a1208,
  gold: 0xffd23f,
  goldDark: 0xc79100,
  skin: 0xf0b27a,
  skinShadow: 0xcd8f5a,
  patch: 0x0e0a04,
  white: 0xffffff,
  coatRed: 0xd7263d,
  coatDark: 0xa51d2d,
  navy: 0x27496d,
  boot: 0x3a2a17,
  blade: 0xc9d1d3,
  bladeEdge: 0x8a9396,
  brass: 0xcd9b3b,
  brassDark: 0x8a6a22,
};

export const ARTHUR_W = 112;
export const ARTHUR_H = 154;

function drawArthur(g: Phaser.GameObjects.Graphics): void {
  // Sword on right hip (drawn first, behind the coat arm).
  g.fillStyle(ART.bladeEdge, 1);
  g.fillTriangle(82, 108, 92, 108, 87, 146);
  g.fillStyle(ART.blade, 1);
  g.fillTriangle(83, 108, 90, 108, 86, 142);
  g.fillStyle(ART.gold, 1);
  g.fillRect(80, 100, 14, 7);
  g.fillRect(85, 96, 4, 12);

  // Legs and boots.
  g.fillStyle(ART.navy, 1);
  g.fillRect(40, 120, 13, 22);
  g.fillRect(59, 120, 13, 22);
  g.fillStyle(ART.boot, 1);
  g.fillRect(36, 140, 19, 12);
  g.fillRect(57, 140, 19, 12);

  // Coat body.
  g.fillStyle(ART.coatRed, 1);
  g.fillRoundedRect(33, 74, 46, 50, 8);
  g.fillStyle(ART.coatDark, 1);
  g.fillTriangle(56, 78, 40, 78, 56, 110);
  g.fillTriangle(56, 78, 72, 78, 56, 110);
  // Belt and buckle.
  g.fillStyle(ART.boot, 1);
  g.fillRect(33, 112, 46, 9);
  g.fillStyle(ART.gold, 1);
  g.fillRect(51, 112, 10, 9);
  // Gold buttons.
  g.fillStyle(ART.gold, 1);
  g.fillCircle(56, 86, 3);
  g.fillCircle(56, 98, 3);

  // Right arm (down, by the sword).
  g.fillStyle(ART.coatRed, 1);
  g.fillRoundedRect(72, 80, 13, 28, 5);
  // Left arm raised, holding the telescope.
  g.fillRoundedRect(24, 64, 18, 12, 5);

  // Head.
  g.fillStyle(ART.skin, 1);
  g.fillRoundedRect(36, 38, 40, 40, 12);
  g.fillStyle(ART.skinShadow, 1);
  g.fillRect(36, 70, 40, 6);

  // Eyes: good eye + patch.
  g.fillStyle(ART.white, 1);
  g.fillCircle(47, 56, 5);
  g.fillStyle(ART.patch, 1);
  g.fillCircle(47, 56, 2);
  g.fillRoundedRect(60, 50, 14, 13, 4); // eye patch
  // Patch strap across the brow.
  g.fillStyle(ART.patch, 1);
  g.fillRect(36, 46, 40, 4);
  // Smile.
  g.fillStyle(ART.coatDark, 1);
  g.fillRect(48, 68, 16, 3);

  // Telescope held to the good eye.
  g.fillStyle(ART.brass, 1);
  g.fillRect(14, 52, 26, 10);
  g.fillStyle(ART.brassDark, 1);
  g.fillRect(12, 49, 6, 16);
  g.fillRect(34, 51, 4, 12);
  // Hand on the telescope.
  g.fillStyle(ART.skin, 1);
  g.fillCircle(40, 58, 5);

  // Tricorne hat.
  g.fillStyle(ART.hatBlack, 1);
  g.fillEllipse(56, 40, 88, 18);
  g.fillTriangle(28, 42, 84, 42, 56, 6);
  g.fillStyle(ART.gold, 1);
  g.fillRect(24, 36, 64, 4);
  // Skull emblem on the hat.
  g.fillStyle(ART.white, 1);
  g.fillCircle(56, 24, 6);
  g.fillRect(52, 30, 8, 3);
  g.fillStyle(ART.hatBlack, 1);
  g.fillCircle(54, 23, 1.4);
  g.fillCircle(58, 23, 1.4);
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

  make(TEXTURES.arthur, ARTHUR_W, ARTHUR_H, drawArthur);
  make(TEXTURES.tile, 96, 96, (g) => drawTile(g, 96));
  make(TEXTURES.slot, 88, 88, (g) => drawSlot(g, 88));
  make(TEXTURES.woodButton, 88, 88, (g) => drawWoodButton(g, 88));
  make(TEXTURES.star, 64, 64, (g) => drawStar(g, 64));
  make(TEXTURES.coin, 44, 44, (g) => drawCoin(g, 44));
  make(TEXTURES.chest, 120, 100, (g) => drawChest(g, false));
  make(TEXTURES.chestOpen, 120, 100, (g) => drawChest(g, true));
}

export function addBackground(scene: Phaser.Scene): void {
  const g = scene.add.graphics();
  g.setDepth(-100);
  // Sky.
  g.fillStyle(PALETTE.skyTop, 1);
  g.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT * 0.55);
  g.fillStyle(PALETTE.skyBottom, 1);
  g.fillRect(0, GAME_HEIGHT * 0.28, GAME_WIDTH, GAME_HEIGHT * 0.3);
  // Sun (kept clear of the title text and the top-right HUD).
  g.fillStyle(PALETTE.sun, 1);
  g.fillCircle(150, 300, 50);
  g.fillStyle(PALETTE.sun, 0.22);
  g.fillCircle(150, 300, 72);
  // Sea.
  g.fillStyle(PALETTE.seaTop, 1);
  g.fillRect(0, GAME_HEIGHT * 0.55, GAME_WIDTH, GAME_HEIGHT * 0.45);
  g.fillStyle(PALETTE.seaBottom, 1);
  g.fillRect(0, GAME_HEIGHT * 0.78, GAME_WIDTH, GAME_HEIGHT * 0.22);
  // Wave highlights.
  g.fillStyle(PALETTE.white, 0.12);
  for (let i = 0; i < 5; i++) {
    const y = GAME_HEIGHT * 0.58 + i * 26;
    g.fillRect(0, y, GAME_WIDTH, 4);
  }
}
