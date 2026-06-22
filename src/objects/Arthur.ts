import Phaser from "phaser";

// Arthur is the Pixel Frog "Captain" sprite (CC0). The frame is 80x72; the old
// hand-drawn sprite was ~150 tall, so we scale up to keep call-site sizing.
const HEIGHT_SCALE = 1.9;

export class Arthur extends Phaser.GameObjects.Sprite {
  private bob: Phaser.Tweens.Tween;

  constructor(scene: Phaser.Scene, x: number, y: number, scale = 1) {
    super(scene, x, y, "captain-idle");
    scene.add.existing(this);
    this.setScale(scale * HEIGHT_SCALE);
    this.play("captain-idle");
    // Soft contact shadow at his feet (stays put while he bobs).
    scene.add
      .ellipse(x, y + this.displayHeight * 0.4, this.displayWidth * 0.46, 12 * scale, 0x000000, 0.22)
      .setDepth(this.depth - 1);
    this.bob = scene.tweens.add({
      targets: this,
      y: y - 6,
      duration: 1100,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
  }

  cheer(): void {
    this.bob.pause();
    this.play("captain-attack");
    this.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
      this.play("captain-idle");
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
