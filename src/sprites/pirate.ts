import Phaser from "phaser";
import manifest from "./pirate-manifest.json";

type Sheet = { url: string; frameWidth: number; frameHeight: number; frames: number; fps: number; repeat: number };
type Prop = { url: string; width: number; height: number };

const SHEETS = manifest.sheets as Record<string, Sheet>;
const PROPS = manifest.props as Record<string, Prop>;

const poses: Record<string, [frame: number, duration: number][]> = {
  "captain-idle": [[0, 1200], [1, 650], [0, 1050], [2, 110], [3, 850]],
  "captain-telescope": [[0, 120], [1, 100], [2, 540], [3, 180], [2, 320], [1, 100], [0, 120]],
  "captain-cheer": [[0, 100], [1, 490], [0, 120]],
};

// Queue every pirate sprite strip and prop for loading. Call from a scene preload().
export function loadPirate(scene: Phaser.Scene): void {
  for (const [key, s] of Object.entries(SHEETS)) {
    if (scene.textures.exists(key)) continue;
    scene.load.spritesheet(key, s.url, { frameWidth: s.frameWidth, frameHeight: s.frameHeight });
  }
  for (const [key, p] of Object.entries(PROPS)) {
    if (scene.textures.exists(key)) continue;
    scene.load.image(key, p.url);
  }
}

// Register one global animation per strip (anims manager is shared across scenes).
export function registerPirateAnims(scene: Phaser.Scene): void {
  for (const [key, s] of Object.entries(SHEETS)) {
    if (scene.anims.exists(key)) continue;
    scene.anims.create({
      key,
      frames: poses[key]?.map(([frame, duration]) => ({ key, frame, duration }))
        ?? scene.anims.generateFrameNumbers(key, { start: 0, end: s.frames - 1 }),
      frameRate: s.fps,
      repeat: s.repeat,
    });
  }
}

export function pirateLoaded(scene: Phaser.Scene): boolean {
  return scene.textures.exists("captain-idle");
}
