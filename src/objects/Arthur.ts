import Phaser from "phaser";

// Arthur is an AI-sliced, pixel-stylised captain sprite (eye patch, cutlass and
// spyglass drawn into the frames). Idle frames are ~95px tall; scale up to hero size.
const HEIGHT_SCALE = 1.45;

export class Arthur extends Phaser.GameObjects.Sprite {
  private bob: Phaser.Tweens.Tween;
  private parrot: Phaser.GameObjects.Sprite;

  constructor(scene: Phaser.Scene, x: number, y: number, scale = 1) {
    super(scene, x, y, "captain-idle");
    scene.add.existing(this);
    const sc = scale * HEIGHT_SCALE;
    this.setScale(sc);
    this.play("captain-idle");

    // Soft contact shadow at his feet (stays put while he bobs).
    scene.add
      .ellipse(x, y + this.displayHeight * 0.42, this.displayWidth * 0.42, 12 * scale, 0x000000, 0.22)
      .setDepth(this.depth - 1);

    // Authored macaw perched on his (screen-left) shoulder, riding his bob.
    const px = x - 0.24 * this.displayWidth;
    const py = y - 0.3 * this.displayHeight;
    this.parrot = scene.add.sprite(px, py, "parrot-idle").setScale(sc * 0.17).setFlipX(true).setDepth(this.depth + 1).play("parrot-idle");

    // Occasional chatter while perched.
    scene.time.addEvent({
      delay: 5000,
      loop: true,
      callback: () => {
        if (this.parrot.anims.getName() !== "parrot-idle") return;
        this.parrot.play(Math.random() < 0.5 ? "parrot-talk" : "parrot-squawk");
        this.parrot.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => this.parrot.play("parrot-idle"));
      },
    });

    this.bob = scene.tweens.add({
      targets: [this, this.parrot],
      y: "-=6",
      duration: 1100,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    // Occasionally raise the spyglass to scan the horizon.
    scene.time.addEvent({
      delay: 7000,
      loop: true,
      callback: () => {
        if (this.anims.getName() !== "captain-idle") return;
        this.play("captain-telescope");
        this.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => this.play("captain-idle"));
      },
    });
  }

  cheer(): void {
    this.bob.pause();
    this.play("captain-attack");
    this.parrot.play("parrot-fly");
    this.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => {
      this.play("captain-idle");
      this.parrot.play("parrot-idle");
      this.bob.resume();
    });
    this.scene.tweens.add({
      targets: [this, this.parrot],
      y: "-=36",
      duration: 240,
      yoyo: true,
      repeat: 1,
      ease: "Quad.easeOut",
    });
  }
}
