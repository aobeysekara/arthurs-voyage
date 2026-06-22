import Phaser from "phaser";
import { TEXTURES } from "./config";
import { buildTextures } from "./objects/artwork";
import { loadPirate, registerPirateAnims } from "./sprites/pirate";

const W = 1280;
const H = 900;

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

    // Hero: Arthur big on the left.
    const arthur = this.add.image(230, 360, TEXTURES.arthur).setScale(4);
    arthur.setOrigin(0.5);
    label(20, 40, "ARTHUR (4x)");

    // Everything else in a grid on the right.
    const keys: string[] = [
      TEXTURES.shark,
      TEXTURES.fighterA,
      TEXTURES.fighterB,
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

    // Imported Pirate Bomb sprites (CC0), playing their animations (on top of bg).
    const animKeys = ["captain-idle", "captain-run", "captain-attack", "bald-idle", "bald-attack", "whale-idle"];
    animKeys.forEach((key, i) => {
      const ax = 90 + (i % 3) * 150;
      const ay = 720 + Math.floor(i / 3) * 120;
      this.add.text(ax - 45, ay - 80, key, { fontFamily: "Arial", fontSize: "12px", color: "#9fe0ff" }).setDepth(10);
      this.add.sprite(ax, ay, key).setScale(1.7).setDepth(10).play(key);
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
