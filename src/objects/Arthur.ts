import Phaser from "phaser";

export class Arthur extends Phaser.GameObjects.Sprite {
  constructor(scene: Phaser.Scene, x: number, ground: number, scale = 1) {
    super(scene, x, ground, "captain-idle");
    scene.add.existing(this);
    this.setOrigin(0.5, 0.975).setScale(0.54 * scale);
    scene.add.ellipse(x, ground, 76 * scale, 12 * scale, 0x160c09, 0.32).setDepth(-1);
    this.play("captain-idle");
    this.on(Phaser.Animations.Events.ANIMATION_COMPLETE, () => this.play("captain-idle"));

    scene.time.addEvent({
      delay: 7000,
      loop: true,
      callback: () => {
        if (this.anims.getName() === "captain-idle") this.play("captain-telescope");
      },
    });
  }

  cheer(): void {
    this.play("captain-cheer");
    this.scene.tweens.add({
      targets: this,
      y: this.y - this.displayHeight * 0.23,
      delay: 100,
      duration: 245,
      yoyo: true,
      ease: "Quad.easeOut",
    });
  }
}
