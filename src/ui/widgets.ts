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
    fontSize: `${Math.round(size)}px`,
    color: colour,
    align: "center",
    stroke: COLOURS_CSS.black,
    strokeThickness: Math.max(2, Math.round(size / 7)),
  });
  label.setOrigin(0.5);
  label.setShadow(0, Math.max(2, Math.round(size / 12)), "#00000055", 0, true, true);
  return label;
}

// Pixel text with a vertical gold gradient fill and dark outline — for titles and banners.
export function goldText(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  size: number,
): Phaser.GameObjects.Text {
  const label = scene.add.text(x, y, text, {
    fontFamily: FONT_FAMILY,
    fontSize: `${Math.round(size)}px`,
    color: "#ffe9a8",
    align: "center",
    stroke: COLOURS_CSS.black,
    strokeThickness: Math.max(3, Math.round(size / 6)),
  });
  label.setOrigin(0.5);
  const grad = label.context.createLinearGradient(0, 0, 0, label.height);
  grad.addColorStop(0, "#ffe9a8");
  grad.addColorStop(0.5, "#e0b94e");
  grad.addColorStop(0.5, "#cf9a2e");
  grad.addColorStop(1, "#8a6c2c");
  label.setFill(grad);
  label.setShadow(0, Math.max(2, Math.round(size / 10)), "#00000066", 0, false, true);
  return label;
}

export function panel(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  h: number,
  radius = 18,
): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  const hw = w / 2;
  const hh = h / 2;
  g.fillStyle(PALETTE.woodDark, 0.92);
  g.fillRoundedRect(x - hw, y - hh, w, h, radius);
  g.fillStyle(PALETTE.black, 0.34);
  g.fillRoundedRect(x - hw + 5, y - hh + 5, w - 10, h - 10, radius - 3);
  g.lineStyle(2, PALETTE.gold, 0.6);
  g.strokeRoundedRect(x - hw + 5, y - hh + 5, w - 10, h - 10, radius - 3);
  // Brass rivets in the corners.
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      g.fillStyle(PALETTE.gold, 1);
      g.fillCircle(x + sx * (hw - 14), y + sy * (hh - 14), 3);
      g.fillStyle(PALETTE.goldDark, 1);
      g.fillCircle(x + sx * (hw - 14), y + sy * (hh - 14), 1.3);
    }
  }
  return g;
}

export function signboard(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  h: number,
): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  // Posts.
  g.fillStyle(PALETTE.woodDark, 1);
  g.fillRect(x - w * 0.32, y - h * 0.2, 10, h * 1.1);
  g.fillRect(x + w * 0.32 - 10, y - h * 0.2, 10, h * 1.1);
  // Plank.
  g.fillStyle(PALETTE.woodDark, 1);
  g.fillRoundedRect(x - w / 2, y - h / 2, w, h, 12);
  g.fillStyle(PALETTE.wood, 1);
  g.fillRoundedRect(x - w / 2 + 5, y - h / 2 + 5, w - 10, h - 10, 9);
  g.lineStyle(3, PALETTE.gold, 0.8);
  g.strokeRoundedRect(x - w / 2 + 5, y - h / 2 + 5, w - 10, h - 10, 9);
  return g;
}

function iconGlyph(scene: Phaser.Scene, icon: string, size: number): Phaser.GameObjects.GameObject {
  if (scene.textures.exists(icon)) {
    return scene.add.image(0, 0, icon).setDisplaySize(size * 0.58, size * 0.58);
  }
  const label = scene.add.text(0, 0, icon, { fontFamily: FONT_FAMILY, fontSize: `${Math.round(size * 0.44)}px` });
  return label.setOrigin(0.5);
}

export function iconButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  icon: string,
  onClick: () => void,
  size = 88,
): Phaser.GameObjects.Container {
  const shadow = scene.add.circle(0, size * 0.06, size / 2, 0x000000, 0.28);
  const image = scene.add.image(0, 0, TEXTURES.woodButton).setDisplaySize(size, size);
  const label = iconGlyph(scene, icon, size);
  const container = scene.add.container(x, y, [shadow, image, label]);
  container.setSize(size, size);
  // Container hit areas are offset by the display origin, so the centre is at (size/2, size/2).
  // Pad the radius so taps anywhere on (or slightly beyond) the button register.
  container.setInteractive({
    hitArea: new Phaser.Geom.Circle(size / 2, size / 2, size / 2 + 16),
    hitAreaCallback: Phaser.Geom.Circle.Contains,
    useHandCursor: true,
  });
  container.on("pointerover", () => container.setScale(1.08));
  container.on("pointerout", () => container.setScale(1));
  container.on("pointerdown", () => {
    scene.tweens.add({ targets: container, scale: 0.9, duration: 80, yoyo: true });
    onClick();
  });
  return container;
}

export interface HoldButton {
  down: boolean;
  container: Phaser.GameObjects.Container;
}

export function holdButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  icon: string,
  size: number,
  onPress?: () => void,
): HoldButton {
  const image = scene.add.image(0, 0, TEXTURES.woodButton).setDisplaySize(size, size);
  const label = iconGlyph(scene, icon, size);
  const container = scene.add.container(x, y, [image, label]);
  container.setSize(size, size);
  container.setInteractive({
    hitArea: new Phaser.Geom.Circle(size / 2, size / 2, size / 2 + 14),
    hitAreaCallback: Phaser.Geom.Circle.Contains,
    useHandCursor: true,
  });
  const state: HoldButton = { down: false, container };
  const press = (): void => {
    state.down = true;
    container.setScale(0.92);
    onPress?.();
  };
  const release = (): void => {
    state.down = false;
    container.setScale(1);
  };
  container.on("pointerdown", press);
  container.on("pointerup", release);
  container.on("pointerout", release);
  container.on("pointerupoutside", release);
  return state;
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
  const r = Math.min(18, height / 2.4);

  const g = scene.add.graphics();
  const hw = width / 2;
  const hh = height / 2;
  g.fillStyle(PALETTE.black, 0.3);
  g.fillRoundedRect(-hw, -hh + 6, width, height, r);
  g.fillStyle(PALETTE.goldDark, 1);
  g.fillRoundedRect(-hw, -hh, width, height, r);
  g.fillStyle(PALETTE.red, 1);
  g.fillRoundedRect(-hw + 5, -hh + 5, width - 10, height - 10, r - 3);
  // Bottom bevel (darker) then glossy top highlight.
  g.fillStyle(0x7e3128, 1);
  g.fillRoundedRect(-hw + 5, hh - 14, width - 10, 9, r - 3);
  g.fillStyle(PALETTE.white, 0.14);
  g.fillRoundedRect(-hw + 9, -hh + 9, width - 18, height * 0.34, r - 4);
  g.lineStyle(3, PALETTE.gold, 1);
  g.strokeRoundedRect(-hw + 5, -hh + 5, width - 10, height - 10, r - 3);
  // Brass rivets in the corners.
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      g.fillStyle(PALETTE.gold, 1);
      g.fillCircle(sx * (hw - 14), sy * (hh - 12), 3.2);
      g.fillStyle(PALETTE.goldDark, 1);
      g.fillCircle(sx * (hw - 14), sy * (hh - 12), 1.4);
    }
  }

  const label = pixelText(scene, 0, 0, text, fontSize, COLOURS_CSS.gold);

  const container = scene.add.container(x, y, [g, label]);
  container.setSize(width, height);
  // Top-left hit-area coords (Phaser offsets by the display origin), padded for forgiving taps.
  const pad = 16;
  container.setInteractive({
    hitArea: new Phaser.Geom.Rectangle(-pad, -pad, width + pad * 2, height + pad * 2),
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
