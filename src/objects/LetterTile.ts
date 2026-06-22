import Phaser from "phaser";
import { COLOURS_CSS, FONT_FAMILY, TEXTURES } from "../config";

export class LetterTile extends Phaser.GameObjects.Container {
  readonly letter: string;
  placed = false;
  homeX: number;
  homeY: number;
  private restScale = 1;
  private readonly image: Phaser.GameObjects.Image;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    letter: string,
    onTap: (tile: LetterTile) => void,
  ) {
    super(scene, x, y);
    this.letter = letter;
    this.homeX = x;
    this.homeY = y;

    this.image = scene.add.image(0, 0, TEXTURES.tile);
    const label = scene.add.text(0, 0, letter, {
      fontFamily: FONT_FAMILY,
      fontSize: "40px",
      color: COLOURS_CSS.black,
    });
    label.setOrigin(0.5);

    this.add([this.image, label]);
    this.setSize(this.image.width, this.image.height);
    this.enableInput();
    this.on("pointerover", () => !this.placed && this.setScale(this.restScale * 1.06));
    this.on("pointerout", () => this.setScale(this.restScale));
    this.on("pointerdown", () => onTap(this));

    scene.add.existing(this);
  }

  setRestScale(scale: number): void {
    this.restScale = scale;
    this.setScale(scale);
  }

  private enableInput(): void {
    const w = this.image.width;
    const h = this.image.height;
    // Top-left hit-area coords (Phaser offsets by the display origin), padded for easy tapping.
    const pad = 14;
    this.setInteractive({
      hitArea: new Phaser.Geom.Rectangle(-pad, -pad, w + pad * 2, h + pad * 2),
      hitAreaCallback: Phaser.Geom.Rectangle.Contains,
      useHandCursor: true,
    });
  }

  setEnabled(enabled: boolean): void {
    if (enabled) {
      this.enableInput();
      this.setAlpha(1);
    } else {
      this.disableInteractive();
      this.setAlpha(0.4);
    }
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
    this.setEnabled(true);
    this.scene.tweens.add({
      targets: this,
      x: this.homeX,
      y: this.homeY,
      duration: 220,
      ease: "Back.easeOut",
    });
  }

  animateTo(x: number, y: number, onComplete?: () => void): void {
    this.scene.tweens.add({
      targets: this,
      x,
      y,
      duration: 220,
      ease: "Back.easeOut",
      onComplete: () => {
        // A little "thunk" squash on landing.
        this.scene.tweens.add({
          targets: this,
          scaleY: this.restScale * 0.82,
          scaleX: this.restScale * 1.12,
          duration: 90,
          yoyo: true,
          ease: "Quad.easeOut",
        });
        onComplete?.();
      },
    });
  }
}
