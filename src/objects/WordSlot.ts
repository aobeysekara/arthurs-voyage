import Phaser from "phaser";
import { TEXTURES } from "../config";
import type { LetterTile } from "./LetterTile";

export class WordSlot {
  readonly expected: string;
  tile: LetterTile | null = null;
  readonly image: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene, x: number, y: number, expected: string) {
    this.expected = expected;
    this.image = scene.add.image(x, y, TEXTURES.slot);
  }

  get x(): number {
    return this.image.x;
  }

  get y(): number {
    return this.image.y;
  }

  get gameObject(): Phaser.GameObjects.Image {
    return this.image;
  }

  get filled(): boolean {
    return this.tile !== null;
  }

  setDisplaySize(size: number): void {
    this.image.setDisplaySize(size, size);
  }

  flash(scene: Phaser.Scene, tint: number): void {
    this.image.setTint(tint);
    scene.time.delayedCall(600, () => this.image.clearTint());
  }
}
