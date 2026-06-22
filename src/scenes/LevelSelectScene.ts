import { SCENES, TEXTURES, WORDS_PER_LEVEL } from "../config";
import { UI_STRINGS } from "../i18n/languages";
import { LEVELS, LEVEL_ORDER } from "../data/words";
import { gameState, getStars } from "../state/gameState";
import { SeaScene } from "./SeaScene";
import { goldText, iconButton, panel, pixelText, textButton } from "../ui/widgets";

export class LevelSelectScene extends SeaScene {
  constructor() {
    super(SCENES.level);
  }

  protected buildContent(): void {
    const L = this.layout;
    goldText(this, L.cx, L.top + L.safeH * 0.1, UI_STRINGS.chooseLevel, Math.min(L.safeW / 22, 30 * L.s));

    const colW = L.safeW / 3;
    LEVEL_ORDER.forEach((difficulty, i) => {
      const level = LEVELS[difficulty];
      const x = L.left + colW * (i + 0.5);
      const cardW = Math.min(colW - 24 * L.s, 260 * L.s);
      panel(this, x, L.cy + L.safeH * 0.04, cardW, L.safeH * 0.68);

      pixelText(this, x, L.cy - L.safeH * 0.18, level.icon, Math.min(cardW * 0.4, 76 * L.s));
      pixelText(this, x, L.cy - L.safeH * 0.04, level.subtitle, 16 * L.s, "#e0d2aa");

      const earned = getStars(gameState.language, difficulty);
      const starGap = Math.min(38 * L.s, cardW / (WORDS_PER_LEVEL + 1));
      for (let s = 0; s < WORDS_PER_LEVEL; s++) {
        const star = this.add
          .image(x - (starGap * (WORDS_PER_LEVEL - 1)) / 2 + s * starGap, L.cy + L.safeH * 0.08, TEXTURES.star)
          .setDisplaySize(28 * L.s, 28 * L.s);
        star.setAlpha(s < earned ? 1 : 0.25);
      }

      textButton(this, x, L.cy + L.safeH * 0.24, level.title, () => {
        gameState.difficulty = difficulty;
        this.transitionTo(SCENES.game);
      }, { width: cardW * 0.86, height: 76 * L.s, fontSize: 22 * L.s });
    });

    iconButton(this, L.left + 40 * L.s, L.top + 36 * L.s, TEXTURES.iconBack, () => this.transitionTo(SCENES.language), 70 * L.s);
  }
}
