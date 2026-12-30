import type Phaser from "phaser";
import type { Cell } from "../ui/spellingLayout";
import type { LetterTile } from "./LetterTile";

export class WordSlot {
  tile: LetterTile | null = null;
  readonly image: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene, readonly cell: Cell, readonly expected: string) {
    this.image = scene.add.image(cell.x, cell.y, "chart-slot").setDisplaySize(cell.size, cell.size);
  }

  get filled(): boolean {
    return this.tile !== null;
  }

  flash(scene: Phaser.Scene, tint: number): void {
    this.image.setTint(tint);
    scene.time.delayedCall(600, () => this.image.clearTint());
  }
}
