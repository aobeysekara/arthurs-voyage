import Phaser from "phaser";
import { COLOURS_CSS, FONT_FAMILY, PALETTE, TEXTURES } from "../config";

export function treasureCounter(
  scene: Phaser.Scene, right: number, y: number, scale: number, amount: number,
): Phaser.GameObjects.Text {
  const width = 106 * scale;
  const frame = scene.add.graphics().setPosition(right - width, y).setScale(scale);
  frame.fillStyle(0x271711).fillRoundedRect(18, -21, 88, 46, 14);
  frame.fillStyle(0xffc555).fillRoundedRect(18, -20, 86, 41, 12);
  frame.fillStyle(0x0b2234).fillRoundedRect(20, -17, 81, 35, 10);
  scene.add.image(right - width + 23 * scale, y, TEXTURES.coin).setDisplaySize(49 * scale, 49 * scale);
  return pixelText(scene, right - 31 * scale, y, String(amount), coinFontSize(amount, scale), "#ffe598");
}

export function coinFontSize(amount: number, scale: number): number {
  return Math.floor(Math.min(23, 50 / String(amount).length) * scale);
}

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
  const image = scene.add.image(0, 0, "button-round").setDisplaySize(size, size);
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
  const shadow = scene.add.circle(0, size * 0.05, size / 2, 0x160c14, 0.6);
  const image = scene.add.image(0, 0, icon).setDisplaySize(size, size);
  const container = scene.add.container(x, y, [shadow, image]);
  container.setSize(size, size);
  container.setInteractive({
    hitArea: new Phaser.Geom.Circle(size / 2, size / 2, size * 0.56),
    hitAreaCallback: Phaser.Geom.Circle.Contains,
    useHandCursor: true,
  });
  const state: HoldButton = { down: false, container };
  let owner: number | undefined;
  const press = (pointer: Phaser.Input.Pointer): void => {
    if (state.down) return;
    owner = pointer.id;
    state.down = true;
    image.setDisplaySize(size * 0.91, size * 0.91).setY(size * 0.04);
    onPress?.();
  };
  const release = (pointer: Phaser.Input.Pointer): void => {
    if (owner !== pointer.id) return;
    owner = undefined;
    state.down = false;
    image.setDisplaySize(size, size).setY(0);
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
  options: { width?: number; height?: number; fontSize?: number; icon?: string; primary?: boolean } = {},
): Phaser.GameObjects.Container {
  const width = options.width ?? 320;
  const height = options.height ?? 84;
  const fontSize = options.fontSize ?? 26;

  const image = scene.add.image(0, 0, "wood-button").setDisplaySize(width, height);
  const parts: Phaser.GameObjects.GameObject[] = [image];
  const ink = options.primary ? "#081d32" : "#fff0c6";
  if (options.primary) {
    const face = scene.add.graphics();
    const end = width * 0.31;
    const colours = [0xfff2b1, 0xffe584, 0xffdc66, 0xffd053, 0xffc440, 0xffad22, 0xd77a12];
    colours.forEach((colour, i) => {
      face.fillStyle(colour).fillRect(-end, height * (i - 3.5) * 0.11, end * 2, height * 0.11 + 1);
    });
    face.lineStyle(2, 0x8a4108).strokeRect(-end, -height * 0.39, end * 2, height * 0.78);
    parts.push(face);
  }
  const label = pixelText(scene, 0, 0, text, fontSize, ink);
  if (options.primary) label.setStroke(ink, 1).setShadow();
  const iconSize = options.icon ? height * 0.34 : 0;
  const gap = iconSize * 0.26;
  label.setScale(Math.min(1, (width * 0.57 - iconSize - gap) / label.width));
  parts.push(label);
  if (options.icon) {
    const icon = scene.add.image(0, 0, options.icon).setDisplaySize(iconSize, iconSize);
    if (options.primary) icon.setTintFill(0x081d32);
    icon.setX(-(label.displayWidth + gap) / 2);
    label.setX((iconSize + gap) / 2);
    parts.push(icon);
  }

  const container = scene.add.container(x, y, parts);
  container.setSize(width, height);
  // Top-left hit-area coords (Phaser offsets by the display origin), padded for forgiving taps.
  const pad = 16;
  container.setInteractive({
    hitArea: new Phaser.Geom.Rectangle(-pad, -pad, width + pad * 2, height + pad * 2),
    hitAreaCallback: Phaser.Geom.Rectangle.Contains,
    useHandCursor: true,
  });
  const setBtn = (key: string): void => {
    image.setTexture(key);
    image.setDisplaySize(width, height);
  };
  container.on("pointerover", () => container.setScale(1.05));
  container.on("pointerout", () => {
    container.setScale(1);
    setBtn("wood-button");
  });
  container.on("pointerdown", () => {
    setBtn("wood-button-press");
    scene.tweens.add({ targets: container, scale: 0.95, duration: 80, yoyo: true });
    onClick();
  });
  container.on("pointerup", () => setBtn("wood-button"));
  return container;
}
