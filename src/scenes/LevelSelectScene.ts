import Phaser from "phaser";
import { PALETTE, SCENES, TEXTURES, WORDS_PER_LEVEL } from "../config";
import { UI_STRINGS } from "../i18n/languages";
import { LEVELS, LEVEL_ORDER } from "../data/words";
import { emojiTexture } from "../objects/artwork";
import { gameState, getStars } from "../state/gameState";
import { SeaScene } from "./SeaScene";
import { goldText, iconButton, pixelText } from "../ui/widgets";

export class LevelSelectScene extends SeaScene {
  constructor() {
    super(SCENES.level);
  }

  protected buildContent(): void {
    const L = this.layout;
    const s = L.s;

    // Parchment treasure map.
    const mx = L.left + 8 * s;
    const my = L.top + L.safeH * 0.2;
    const mw = L.right - L.left - 16 * s;
    const mh = L.bottom - my - 6 * s;
    const map = this.add.graphics();
    map.fillStyle(PALETTE.woodDark, 1);
    map.fillRoundedRect(mx, my, mw, mh, 16);
    map.fillStyle(PALETTE.parchment, 1);
    map.fillRoundedRect(mx + 6, my + 6, mw - 12, mh - 12, 12);
    map.fillStyle(0xc7b388, 1); // faint stains
    for (let i = 0; i < 7; i++) {
      map.fillCircle(mx + 40 + ((i * 173) % (mw - 80)), my + 30 + ((i * 97) % (mh - 60)), 10 + (i % 3) * 6);
    }
    map.lineStyle(3, PALETTE.goldDark, 0.5);
    map.strokeRoundedRect(mx + 6, my + 6, mw - 12, mh - 12, 12);

    goldText(this, L.cx, L.top + L.safeH * 0.1, UI_STRINGS.chooseLevel, Math.min(L.safeW / 22, 30 * s));

    // Three island markers along a dotted route.
    const nodes = LEVEL_ORDER.map((difficulty, i) => ({
      difficulty,
      x: mx + mw * (0.2 + i * 0.3),
      y: my + mh * (i % 2 === 0 ? 0.5 : 0.34),
    }));

    // Dotted path between markers (drawn under the markers).
    map.fillStyle(PALETTE.red, 0.7);
    for (let i = 0; i < nodes.length - 1; i++) {
      const a = nodes[i];
      const c = nodes[i + 1];
      const steps = 9;
      for (let t = 1; t < steps; t++) {
        map.fillCircle(a.x + ((c.x - a.x) * t) / steps, a.y + ((c.y - a.y) * t) / steps, 3.5);
      }
    }

    nodes.forEach((node, i) => {
      const level = LEVELS[node.difficulty];
      const earned = getStars(gameState.language, node.difficulty);

      this.add.image(node.x, node.y, TEXTURES.glow).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(96 * s, 96 * s);
      const disc = this.add.image(node.x, node.y, TEXTURES.woodButton).setDisplaySize(76 * s, 76 * s);
      this.add.image(node.x, node.y, emojiTexture(this, level.icon)).setDisplaySize(46 * s, 46 * s);
      if (i === nodes.length - 1) {
        pixelText(this, node.x + 40 * s, node.y - 34 * s, "X", 26 * s, "#a8483a");
      }

      goldText(this, node.x, node.y + 52 * s, level.title, 17 * s);
      pixelText(this, node.x, node.y + 72 * s, level.subtitle, 12 * s, "#5c4a2a");
      this.add.image(node.x - 22 * s, node.y + 90 * s, TEXTURES.star).setDisplaySize(18 * s, 18 * s);
      pixelText(this, node.x + 4 * s, node.y + 90 * s, `${earned}/${WORDS_PER_LEVEL}`, 13 * s, "#5c4a2a").setOrigin(0, 0.5);

      disc.setInteractive({ useHandCursor: true });
      disc.on("pointerover", () => disc.setScale(disc.scale * 1.08));
      disc.on("pointerout", () => disc.setDisplaySize(76 * s, 76 * s));
      disc.on("pointerdown", () => {
        this.tweens.add({ targets: disc, scale: disc.scale * 0.9, duration: 80, yoyo: true });
        gameState.difficulty = node.difficulty;
        this.transitionTo(SCENES.game);
      });
    });

    iconButton(this, L.left + 40 * s, L.top + 36 * s, TEXTURES.iconBack, () => this.transitionTo(SCENES.language), 70 * s);
  }
}
