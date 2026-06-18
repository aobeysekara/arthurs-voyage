import Phaser from "phaser";
import { COLOURS_CSS, FONT_FAMILY, PALETTE, TEXTURES } from "../config";

export function pixelText(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  size: number,
  colour: string = COLOURS_CSS.cream,
): Phaser.GameObjects.Text {
  const label = scene.add.text(x, y, text, {
    fontFamily: FONT_FAMILY,
    fontSize: `${size}px`,
    color: colour,
    align: "center",
    stroke: COLOURS_CSS.black,
    strokeThickness: Math.max(2, Math.round(size / 8)),
  });
  label.setOrigin(0.5);
  return label;
}

export function iconButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  icon: string,
  onClick: () => void,
  size = 88,
): Phaser.GameObjects.Container {
  const image = scene.add.image(0, 0, TEXTURES.woodButton).setDisplaySize(size, size);
  const label = scene.add.text(0, 0, icon, {
    fontFamily: FONT_FAMILY,
    fontSize: `${Math.round(size * 0.42)}px`,
  });
  label.setOrigin(0.5);
  const container = scene.add.container(x, y, [image, label]);
  container.setSize(size, size);
  container.setInteractive({
    hitArea: new Phaser.Geom.Rectangle(-size / 2, -size / 2, size, size),
    hitAreaCallback: Phaser.Geom.Rectangle.Contains,
    useHandCursor: true,
  });
  container.on("pointerover", () => container.setScale(1.08));
  container.on("pointerout", () => container.setScale(1));
  container.on("pointerdown", () => {
    scene.tweens.add({ targets: container, scale: 0.92, duration: 80, yoyo: true });
    onClick();
  });
  return container;
}

export function textButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  onClick: () => void,
  options: { width?: number; height?: number; fontSize?: number } = {},
): Phaser.GameObjects.Container {
  const width = options.width ?? 320;
  const height = options.height ?? 84;
  const fontSize = options.fontSize ?? 26;

  const g = scene.add.graphics();
  g.fillStyle(PALETTE.goldDark, 1);
  g.fillRoundedRect(-width / 2, -height / 2, width, height, 14);
  g.fillStyle(PALETTE.red, 1);
  g.fillRoundedRect(-width / 2 + 5, -height / 2 + 5, width - 10, height - 10, 10);
  g.lineStyle(3, PALETTE.gold, 1);
  g.strokeRoundedRect(-width / 2 + 5, -height / 2 + 5, width - 10, height - 10, 10);

  const label = pixelText(scene, 0, 0, text, fontSize, COLOURS_CSS.gold);

  const container = scene.add.container(x, y, [g, label]);
  container.setSize(width, height);
  container.setInteractive({
    hitArea: new Phaser.Geom.Rectangle(-width / 2, -height / 2, width, height),
    hitAreaCallback: Phaser.Geom.Rectangle.Contains,
    useHandCursor: true,
  });
  container.on("pointerover", () => container.setScale(1.05));
  container.on("pointerout", () => container.setScale(1));
  container.on("pointerdown", () => {
    scene.tweens.add({ targets: container, scale: 0.95, duration: 80, yoyo: true });
    onClick();
  });
  return container;
}
