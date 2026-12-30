import type Phaser from "phaser";
import { expect, it, vi } from "vitest";
import { Fighter } from "./Fighter";

it("registers the kraken slam once on its fourth frame", () => {
  const sprite = {
    setOrigin: vi.fn().mockReturnThis(),
    setScale: vi.fn().mockReturnThis(),
    setFlipX: vi.fn().mockReturnThis(),
    setDepth: vi.fn().mockReturnThis(),
    setDisplaySize: vi.fn().mockReturnThis(),
    setVisible: vi.fn().mockReturnThis(),
    play: vi.fn(),
  };
  const add = { sprite: () => sprite, ellipse: () => sprite, image: () => sprite };
  const scene = { add } as unknown as Phaser.Scene;
  const kraken = new Fighter(scene, 500, 320, "kraken", { scale: 1, gap: 210, minX: 0, maxX: 800 });
  kraken.attack(1000);
  const frame = 1000 / sprite.play.mock.lastCall![0].frameRate;
  expect(kraken.consumeHit(1000 + 3 * frame - 1)).toBe(false);
  expect(kraken.consumeHit(1000 + 3 * frame)).toBe(true);
  expect(kraken.consumeHit(1000 + 4 * frame)).toBe(false);
});
