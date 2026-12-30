import type Phaser from "phaser";
import { FONT_FAMILY, WORDS_PER_LEVEL } from "../config";
import type { Layout } from "./responsive";

type Graphics = Phaser.GameObjects.Graphics;

function plate(g: Graphics, x: number, y: number, w: number, h: number, cut: number, colour: number) {
  g.fillStyle(colour).fillPoints([
    { x: x + cut, y }, { x: x + w - cut, y },
    { x: x + w, y: y + cut }, { x: x + w, y: y + h - cut },
    { x: x + w - cut, y: y + h }, { x: x + cut, y: y + h },
    { x, y: y + h - cut }, { x, y: y + cut },
  ], true);
}

function rivet(g: Graphics, x: number, y: number) {
  g.fillStyle(0x54270e).fillCircle(x, y + 1, 6);
  g.fillStyle(0xcd7016).fillCircle(x, y, 5);
  g.fillStyle(0xffcd52).fillCircle(x, y - 1, 4);
  g.fillStyle(0xfff6bf).fillRect(x - 2, y - 4, 3, 3);
}

function compass(g: Graphics, x: number, y: number) {
  g.lineStyle(2, 0x328285).strokeCircle(x, y, 19);
  for (let i = 0; i < 8; i++) {
    const angle = (Math.PI * i) / 4;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const r = i % 2 === 0 ? 29 : 17;
    for (const side of [-1, 1]) {
      g.fillStyle(side === 1 ? 0x36898b : 0x16606a)
        .fillTriangle(x, y, x + dx * r, y + dy * r, x + dx * 6 - side * dy * 4, y + dy * 6 + side * dx * 4);
    }
  }
}

function shore(g: Graphics, x: number, y: number, sx: number, sy: number) {
  const coast = [
    [0, 51], [12, 36], [15, 37], [19, 30], [17, 23], [23, 18], [32, 26], [42, 25],
    [48, 18], [58, 18], [65, 9], [58, 1], [59, 0],
  ];
  for (const offset of [0, 8, 16]) {
    g.lineStyle(offset ? 1 : 2, 0x2b838a, offset ? 0.5 : 0.85);
    g.strokePoints(coast.map(([u, v]) => ({
      x: x + sx * u * (1 + offset / 60),
      y: y + sy * v * (1 + offset / 60),
    })));
  }
}

function brassFrame(g: Graphics, w: number, h: number) {
  plate(g, 0, 4, w, h, 14, 0x140e18);
  plate(g, 0, 0, w, h, 14, 0x3c1b13);
  plate(g, 2, 2, w - 4, h - 4, 13, 0xc56d16);
  plate(g, 3, 3, w - 6, h - 7, 12, 0xffd66c);
  plate(g, 5, 6, w - 10, h - 12, 10, 0xb05c16);
  plate(g, 7, 8, w - 14, h - 16, 9, 0x061624);
  plate(g, 10, 11, w - 20, h - 22, 7, 0x103f48);
  plate(g, 13, 15, w - 26, h - 30, 6, 0x07313d);
  g.lineStyle(1, 0x27717a).strokeRect(17, 17, w - 34, h - 34);
  for (const y of [0, h - 14]) {
    plate(g, w / 2 - 14, y, 28, 15, 3, 0x4f210c);
    plate(g, w / 2 - 12, y + 2, 24, 11, 2, 0xf5b136);
    rivet(g, w / 2, y + 7);
  }
  for (const dx of [-1, 1]) {
    for (const dy of [-1, 1]) {
      const x = dx === 1 ? 0 : w;
      const y = dy === 1 ? 0 : h;
      const corner = [[0, 14], [14, 0], [39, 0], [39, 9], [9, 39], [0, 39]];
      const points = corner.map(([u, v]) => ({ x: x + u * dx, y: y + v * dy }));
      g.fillStyle(0xf8b432).fillPoints(points, true);
      g.lineStyle(2, 0x54270e).strokePoints(points, true);
      g.lineStyle(2, 0xffed9b).lineBetween(x + dx * 3, y + dy * 15, x + dx * 15, y + dy * 3);
      rivet(g, x + dx * 15, y + dy * 15);
    }
  }
}

export function spellingChart(scene: Phaser.Scene, layout: Layout, width: number, title: string) {
  const { cx, top, safeH } = layout;
  const scale = safeH / 430;
  const w = width / scale;
  const g = scene.add.graphics().setPosition(cx - width / 2, top).setScale(scale);
  brassFrame(g, w, 430);
  shore(g, 18, 63, 1, 1);
  shore(g, w - 18, 411, -1, -1);
  shore(g, 18, 411, 0.75, -0.75);
  compass(g, w - 57, 99);

  const inset = 34;
  const span = w - inset * 2;
  plate(g, inset, 17, span, 42, 10, 0x081824);
  plate(g, inset, 15, span, 41, 10, 0x8c4e23);
  plate(g, inset + 2, 17, span - 4, 36, 9, 0xfff2bf);
  plate(g, inset + 3, 20, span - 6, 32, 8, 0xf5dba4);
  rivet(g, inset + 15, 35);
  rivet(g, w - inset - 15, 35);

  const half = (span / 2 - 30) * scale;
  const y = top + 35 * scale;
  scene.add.text(cx - half / 2 - 4 * scale, y, title, {
    fontFamily: FONT_FAMILY,
    fontSize: Math.floor(Math.min(20 * scale, half / title.length)),
    color: "#0c2339",
  }).setOrigin(0.5);

  const step = half / WORDS_PER_LEVEL;
  return Array.from({ length: WORDS_PER_LEVEL }, (_, i) => scene.add
    .star(cx + (i + 0.5) * step, y, 5, step * 0.22, step * 0.43, 0xffeac0)
    .setStrokeStyle(2.4 * scale, 0x152b40));
}
