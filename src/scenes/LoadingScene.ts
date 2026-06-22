import Phaser from "phaser";
import { PALETTE, SCENES, TEXTURES } from "../config";
import { SeaScene } from "./SeaScene";
import { pixelText } from "../ui/widgets";

const DURATION = 3200;

export class LoadingScene extends SeaScene {
  constructor() {
    super(SCENES.loading);
  }

  protected bgKey(): string {
    return "bg-night";
  }

  protected buildContent(): void {
    const L = this.layout;
    const s = L.s;
    const cx = L.cx;
    const cy = L.cy - L.safeH * 0.04;
    const gap = 92 * s;

    // Sharks circling the duel.
    const path = new Phaser.Curves.Path().add(
      new Phaser.Curves.Ellipse(cx, cy + L.safeH * 0.12, L.safeW * 0.42, L.safeH * 0.34),
    );
    for (let i = 0; i < 3; i++) {
      const shark = this.add
        .follower(path, 0, 0, TEXTURES.shark)
        .setScale(0.85 * s)
        .setDepth(-5)
        .setAlpha(0.92);
      shark.startFollow({ duration: 9000, repeat: -1, rotateToPath: true, startAt: i / 3 });
    }

    // Two pirates duelling.
    const a = this.add.sprite(cx - gap, cy, "captain-idle").setOrigin(0.5, 0.9).setScale(1.45 * s).play("captain-idle");
    const b = this.add.sprite(cx + gap, cy, "bald-idle").setOrigin(0.5, 0.9).setScale(1.9 * s).setFlipX(true).play("bald-idle");
    this.tweens.add({
      targets: a,
      x: cx - gap + 30 * s,
      angle: 7,
      duration: 520,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
    this.tweens.add({
      targets: b,
      x: cx + gap - 30 * s,
      angle: -7,
      duration: 520,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
    // Sword-clash sparks, synced to the lunge.
    this.time.addEvent({
      delay: 1040,
      loop: true,
      startAt: 520,
      callback: () => this.spark(cx, cy - 34 * s),
    });

    // Loading bar.
    pixelText(this, cx, L.bottom - L.safeH * 0.2, "LOADING", Math.min(22 * s, L.safeW / 18), "#c8a24a");
    const barW = L.safeW * 0.5;
    const barH = 22 * s;
    const by = L.bottom - L.safeH * 0.12;
    const bg = this.add.graphics().setDepth(1);
    bg.fillStyle(PALETTE.black, 0.5);
    bg.fillRoundedRect(cx - barW / 2, by - barH / 2, barW, barH, 8);
    bg.lineStyle(3, PALETTE.gold, 0.85);
    bg.strokeRoundedRect(cx - barW / 2, by - barH / 2, barW, barH, 8);
    const fill = this.add.graphics().setDepth(2);
    this.tweens.addCounter({
      from: 0,
      to: 1,
      duration: DURATION,
      onUpdate: (tw) => {
        const v = tw.getValue() ?? 0;
        fill.clear();
        fill.fillStyle(PALETTE.gold, 1);
        fill.fillRoundedRect(cx - barW / 2 + 4, by - barH / 2 + 4, (barW - 8) * v, barH - 8, 5);
      },
    });

    // CRT power-on flash: a bright line snaps open vertically, then fades.
    const flash = this.add.rectangle(L.cx, L.cy, L.w, L.h, 0xeaf2ff, 1).setDepth(2000);
    flash.setScale(1, 0.015);
    this.tweens.add({
      targets: flash,
      scaleY: 1,
      duration: 260,
      ease: "Quad.easeOut",
      onComplete: () =>
        this.tweens.add({ targets: flash, alpha: 0, duration: 240, onComplete: () => flash.destroy() }),
    });

    this.time.delayedCall(DURATION + 250, () => this.transitionTo(SCENES.title));
    this.input.once("pointerdown", () => this.transitionTo(SCENES.title));
  }

  private spark(x: number, y: number): void {
    const star = this.add.image(x, y, TEXTURES.star).setScale(0.2).setDepth(3);
    this.tweens.add({
      targets: star,
      scale: 0.7,
      alpha: 0,
      angle: 120,
      duration: 320,
      ease: "Quad.easeOut",
      onComplete: () => star.destroy(),
    });
  }
}
