import Phaser from "phaser";
import { TEXTURES } from "../config";

export class Arthur extends Phaser.GameObjects.Image {
  private bob: Phaser.Tweens.Tween;

  constructor(scene: Phaser.Scene, x: number, y: number, scale = 1) {
    super(scene, x, y, TEXTURES.arthur);
    scene.add.existing(this);
    this.setScale(scale);
    // Soft contact shadow at his feet (stays on the ground while he bobs).
    scene.add
      .ellipse(x, y + this.displayHeight * 0.46, this.displayWidth * 0.62, 14 * scale, 0x000000, 0.22)
      .setDepth(this.depth - 1);
    this.bob = scene.tweens.add({
      targets: this,
      y: y - 8,
      duration: 1100,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
  }

  cheer(): void {
    this.bob.pause();
    this.scene.tweens.add({
      targets: this,
      y: this.y - 40,
      angle: { from: -6, to: 6 },
      duration: 220,
      yoyo: true,
      repeat: 2,
      ease: "Quad.easeOut",
      onComplete: () => {
        this.angle = 0;
        this.bob.resume();
      },
    });
  }
}
