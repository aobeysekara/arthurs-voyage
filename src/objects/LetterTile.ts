import Phaser from "phaser";
import { FONT_FAMILY } from "../config";
import type { Cell } from "../ui/spellingLayout";

export class LetterTile extends Phaser.GameObjects.Container {
  placed = false;
  private readonly restScale: number;

  constructor(
    scene: Phaser.Scene,
    private readonly home: Cell,
    readonly letter: string,
    onTap: (tile: LetterTile) => void,
  ) {
    super(scene, home.x, home.y);
    this.restScale = home.size / 96;

    const image = scene.add.image(0, 0, "ivory-tile").setDisplaySize(96, 96);
    const label = scene.add.text(3, 2, letter, {
      fontFamily: FONT_FAMILY,
      fontSize: "54px",
      color: "#092439",
    }).setOrigin(0.5);

    this.add([image, label]);
    this.setSize(96, 96).setScale(this.restScale);
    this.setInteractive({
      hitArea: new Phaser.Geom.Rectangle(-7, -7, 110, 110),
      hitAreaCallback: Phaser.Geom.Rectangle.Contains,
      useHandCursor: true,
    });
    this.on("pointerover", () => !this.placed && this.setScale(this.restScale * 1.06));
    this.on("pointerout", () => !this.placed && this.setScale(this.restScale));
    this.on("pointerdown", () => onTap(this));

    scene.add.existing(this);
  }

  highlight(): void {
    this.scene.tweens.add({
      targets: this,
      scale: { from: this.restScale, to: this.restScale * 1.2 },
      duration: 260,
      yoyo: true,
      repeat: 2,
      ease: "Sine.easeInOut",
    });
  }

  returnHome(): void {
    this.placed = false;
    this.scene.tweens.killTweensOf(this);
    this.scene.tweens.add({
      targets: this,
      x: this.home.x,
      y: this.home.y,
      scale: this.restScale,
      duration: 220,
      ease: "Back.easeOut",
    });
  }

  animateTo(cell: Cell, onComplete: () => void): void {
    this.placed = true;
    this.scene.tweens.killTweensOf(this);
    const scale = cell.size / 96;
    this.scene.tweens.add({
      targets: this,
      x: cell.x,
      y: cell.y,
      scale,
      duration: 220,
      ease: "Back.easeOut",
      onComplete: () => {
        this.scene.tweens.add({
          targets: this,
          scaleY: scale * 0.82,
          scaleX: scale * 1.12,
          duration: 90,
          yoyo: true,
          ease: "Quad.easeOut",
        });
        onComplete();
      },
    });
  }
}
