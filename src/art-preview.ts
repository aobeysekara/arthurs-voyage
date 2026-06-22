import Phaser from "phaser";
import { TEXTURES } from "./config";
import { buildTextures } from "./objects/artwork";
import { loadPirate, registerPirateAnims } from "./sprites/pirate";

const W = 1280;
const H = 1000;

class PreviewScene extends Phaser.Scene {
  preload(): void {
    loadPirate(this);
  }

  create(): void {
    buildTextures(this);
    registerPirateAnims(this);

    // Mid-grey checker so both light and dark sprites read.
    const bg = this.add.graphics();
    for (let y = 0; y < H; y += 40) {
      for (let x = 0; x < W; x += 40) {
        bg.fillStyle((x / 40 + y / 40) % 2 === 0 ? 0x3a3a3a : 0x303030, 1);
        bg.fillRect(x, y, 40, 40);
      }
    }

    const label = (x: number, y: number, t: string): void => {
      this.add.text(x, y, t, { fontFamily: "Arial", fontSize: "14px", color: "#ffe08a" });
    };

    // Hero: animated Arthur (Captain) big on the left.
    this.add.sprite(230, 360, "captain-idle").setScale(3.0).play("captain-idle");
    label(20, 40, "ARTHUR (captain, 3x)");

    // Remaining code-drawn art in a grid on the right.
    const keys: string[] = [
      TEXTURES.shark,
      TEXTURES.parrot,
      TEXTURES.chest,
      TEXTURES.chestOpen,
      TEXTURES.ship,
      TEXTURES.fish,
      TEXTURES.barrel,
      TEXTURES.flag,
      TEXTURES.island,
      TEXTURES.coin,
      TEXTURES.star,
      TEXTURES.tile,
      TEXTURES.slot,
    ];
    const startX = 520;
    const cellW = 240;
    const cellH = 220;
    const cols = 3;
    keys.forEach((key, i) => {
      const cx = startX + (i % cols) * cellW + cellW / 2;
      const cy = 80 + Math.floor(i / cols) * cellH + cellH / 2;
      const tex = this.textures.get(key).getSourceImage();
      const scale = Math.min((cellW - 40) / tex.width, (cellH - 60) / tex.height, 3);
      this.add.image(cx, cy, key).setScale(scale);
      label(cx - cellW / 2 + 10, cy - cellH / 2 + 4, key);
    });

    // Imported sprites, playing their animations, each fit to a ~120px box.
    const animKeys = [
      "captain-idle", "captain-run", "captain-attack", "captain-telescope", "bald-idle",
      "whale-idle", "kraken-idle", "kraken-attack", "shark-idle", "shark-attack",
    ];
    animKeys.forEach((key, i) => {
      const ax = 95 + (i % 5) * 150;
      const ay = 690 + Math.floor(i / 5) * 150;
      this.add.text(ax - 64, ay - 76, key, { fontFamily: "Arial", fontSize: "11px", color: "#9fe0ff" }).setDepth(10);
      const spr = this.add.sprite(ax, ay, key).setDepth(10).play(key);
      spr.setScale(120 / Math.max(spr.width, spr.height));
    });

    (window as unknown as { __ready: boolean }).__ready = true;
  }
}

new Phaser.Game({
  type: Phaser.CANVAS,
  parent: "game",
  width: W,
  height: H,
  backgroundColor: "#2a2a2a",
  pixelArt: true,
  scene: [PreviewScene],
});
