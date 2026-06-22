import Phaser from "phaser";
import { TEXTURES } from "../config";

// Arthur is the Pixel Frog "Captain" sprite (CC0). The frame is 80x72; the old
// hand-drawn sprite was ~150 tall, so we scale up to keep call-site sizing.
const HEIGHT_SCALE = 1.9;

export class Arthur extends Phaser.GameObjects.Sprite {
  private bob: Phaser.Tweens.Tween;
  private sword: Phaser.GameObjects.Image;
  private scope: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene, x: number, y: number, scale = 1) {
    super(scene, x, y, "captain-idle");
    scene.add.existing(this);
    const sc = scale * HEIGHT_SCALE;
    this.setScale(sc);
    this.play("captain-idle");

    // Held cutlass (his left side) and brass spyglass (his right side).
    const accScale = sc * 0.55;
    this.sword = scene.add
      .image(x + 23 * sc, y + 9 * sc, TEXTURES.heldSword)
      .setOrigin(0.5, 0)
      .setScale(accScale)
      .setDepth(this.depth + 1);
    this.scope = scene.add
      .image(x - 24 * sc, y + 14 * sc, TEXTURES.heldScope)
      .setOrigin(0.5, 0.5)
      .setAngle(22)
      .setScale(accScale)
      .setDepth(this.depth + 1);

    // Soft contact shadow at his feet (stays put while he bobs).
    scene.add
      .ellipse(x, y + this.displayHeight * 0.4, this.displayWidth * 0.46, 12 * scale, 0x000000, 0.22)
      .setDepth(this.depth - 1);

    this.bob = scene.tweens.add({
      targets: [this, this.sword, this.scope],
      y: "-=6",
      duration: 1100,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
  }

  cheer(): void {
    this.bob.pause();
    this.sword.setVisible(false);
    this.scope.setVisible(false);
    this.play("captain-attack");
    this.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
      this.play("captain-idle");
      this.sword.setVisible(true);
      this.scope.setVisible(true);
      this.bob.resume();
    });
    this.scene.tweens.add({
      targets: this,
      y: this.y - 36,
      duration: 240,
      yoyo: true,
      repeat: 1,
      ease: "Quad.easeOut",
    });
  }
}
