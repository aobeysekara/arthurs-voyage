import type Phaser from "phaser";
import type { Layout } from "./responsive";
import { pixelText } from "./widgets";

export class DuelHud {
  readonly timer: Phaser.GameObjects.Text;
  private readonly bars: Phaser.GameObjects.Graphics;
  private readonly width: number;
  private readonly gap: number;
  private readonly y: number;

  constructor(
    scene: Phaser.Scene,
    private readonly layout: Layout,
    private readonly scale: number,
    twoPlayer: boolean,
  ) {
    const { cx, top, safeW } = layout;
    const s = scale;
    this.y = top + 40 * s;
    this.width = Math.min(280 * s, safeW / 2 - 128 * s);
    this.gap = 45 * s;
    const frame = scene.add.graphics().setDepth(20);
    frame.fillStyle(0x44210b).fillRect(cx - 50 * s, this.y - 9 * s, 100 * s, 18 * s);
    frame.fillStyle(0xffc534).fillRect(cx - 50 * s, this.y - 7 * s, 100 * s, 12 * s);
    this.nameplate(scene, frame, -1, twoPlayer ? "PLAYER 1" : "ARTHUR", false);
    this.nameplate(scene, frame, 1, twoPlayer ? "PLAYER 2" : "KRAKEN", !twoPlayer);
    scene.add.image(cx, this.y, "button-round").setDisplaySize(82 * s, 82 * s).setDepth(21);
    this.timer = pixelText(scene, cx + s, this.y, "60", 23 * s, "#fff5ce").setDepth(22);
    this.bars = scene.add.graphics().setDepth(21);
    this.update(100, 100);
  }

  private nameplate(
    scene: Phaser.Scene, g: Phaser.GameObjects.Graphics, side: number, name: string, cpu: boolean,
  ): void {
    const s = this.scale;
    const x = this.layout.cx + side * (this.gap + this.width / 2);
    const left = x - this.width / 2;
    const y = this.y;
    const trim = [0x2a130e, 0xac5012, 0xffde70, 0xe99a22, 0x46240b, 0x101f36];
    trim.forEach((colour, i) => {
      const inset = i * 1.4 * s;
      g.fillStyle(colour).fillRoundedRect(left + inset, y - 32 * s + inset,
        this.width - 2 * inset, 64 * s - 2 * inset, (13 - i) * s);
    });
    for (const dx of [-1, 1]) {
      const bolt = x + dx * (this.width / 2 - 13 * s);
      g.fillStyle(0x975115).fillCircle(bolt, y - 16 * s, 4 * s);
      g.fillStyle(0xffdc66).fillCircle(bolt, y - 17 * s, 3 * s);
    }
    pixelText(scene, x - (cpu ? 26 * s : 0), y - 13 * s, name, 17 * s, "#fff2c7").setDepth(21);
    if (cpu) {
      const badge = x + 66 * s;
      g.fillStyle(0xfac247).fillRoundedRect(badge - 24 * s, y - 22 * s, 48 * s, 18 * s, 5 * s);
      g.fillStyle(0x552710).fillRoundedRect(badge - 22 * s, y - 20 * s, 44 * s, 14 * s, 3 * s);
      pixelText(scene, badge, y - 13 * s, "CPU", 11 * s, "#fff4cf").setDepth(21);
    }
    g.fillStyle(0xffc348).fillRoundedRect(left + 17 * s, y, this.width - 34 * s, 21 * s, 6 * s);
    g.fillStyle(0x050f20).fillRoundedRect(left + 19 * s, y + 2 * s, this.width - 38 * s, 17 * s, 5 * s);
  }

  update(left: number, right: number): void {
    this.bars.clear();
    this.drawBar(left, -1);
    this.drawBar(right, 1);
  }

  private drawBar(health: number, side: number): void {
    const s = this.scale;
    const colours = health > 40 ? [0x46920c, 0x99ec12, 0xe4ff72]
      : health > 20 ? [0x9e4714, 0xffa219, 0xffef74] : [0xa81c20, 0xff5338, 0xffb39c];
    const edge = this.layout.cx + side * (this.gap + this.width - 21 * s);
    const step = (this.width - 42 * s) / 10;
    const y = this.y + 4 * s;
    for (let i = 0; i < 10 && i * 10 < health; i++) {
      const width = (step - s) * Math.min(1, health / 10 - i);
      const x = edge - side * i * step - (side === 1 ? width : 0);
      this.bars.fillStyle(colours[0]).fillRect(x, y, width, 13 * s);
      this.bars.fillStyle(colours[1]).fillRect(x, y, width, 9 * s);
      this.bars.fillStyle(colours[2]).fillRect(x, y + s, width, 3 * s);
    }
  }
}
