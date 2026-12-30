import { FONT_FAMILY, SCENES, TEXTURES, WORDS_PER_LEVEL } from "../config";
import { UI_STRINGS } from "../i18n/languages";
import { LEVELS, LEVEL_ORDER } from "../data/words";
import { gameState, getStars } from "../state/gameState";
import { SeaScene } from "./SeaScene";
import { goldText, iconButton } from "../ui/widgets";

export class LevelSelectScene extends SeaScene {
  constructor() {
    super(SCENES.level);
  }

  protected buildContent(): void {
    const { cx, left, top, safeH, safeW, s } = this.layout;
    const w = Math.min(safeW * 1.02, safeH * 2.18);
    const h = Math.min(safeH * 0.83, w * 0.49);
    const y = top + safeH * 0.59 - h / 2;
    const size = Math.min(w / 47, h / 17);
    this.add.image(cx, y, "voyage-map").setOrigin(0.5, 0).setDisplaySize(w, h);
    goldText(this, cx, top + safeH * 0.09, UI_STRINGS.chooseLevel, Math.min(safeW / 23, 31 * s));

    LEVEL_ORDER.forEach((difficulty, index) => {
      const level = LEVELS[difficulty];
      const earned = getStars(gameState.language, difficulty);
      const x = cx + (index - 1) * w * 0.29;
      const base = y + h * (index === 1 ? 0.515 : 0.645);
      const style = { fontFamily: FONT_FAMILY, color: "#0b2538" };
      const name = this.add.text(x, base, level.title, {
        ...style, fontSize: Math.round(size), stroke: style.color, strokeThickness: 1,
      }).setOrigin(0.5);
      this.add.text(x, base + h * 0.087, level.subtitle, {
        ...style, fontSize: Math.round(size * 0.73),
      }).setOrigin(0.5);
      const starY = base + h * 0.18;
      this.add.image(x - size * 1.7, starY, TEXTURES.star).setDisplaySize(size * 1.28, size * 1.28);
      this.add.text(x + size * 0.62, starY, `${earned}/${WORDS_PER_LEVEL}`, {
        ...style, fontSize: Math.round(size * 0.87),
      }).setOrigin(0.5);

      const island = this.add.zone(x, y + h * 0.49, w * 0.28, h * 0.82);
      island.setInteractive({ useHandCursor: true });
      island.on("pointerover", () => name.setScale(1.08));
      island.on("pointerout", () => name.setScale(1));
      island.on("pointerdown", () => {
        gameState.difficulty = difficulty;
        this.transitionTo(SCENES.game);
      });
    });

    iconButton(this, left + 36 * s, top + 36 * s, TEXTURES.iconBack,
      () => this.transitionTo(SCENES.language), 64 * s);
  }
}
