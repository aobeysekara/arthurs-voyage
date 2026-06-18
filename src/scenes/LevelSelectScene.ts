import Phaser from "phaser";
import { GAME_WIDTH, SCENES, TEXTURES } from "../config";
import { UI_STRINGS } from "../i18n/languages";
import { LEVELS, LEVEL_ORDER } from "../data/words";
import { addBackground } from "../objects/artwork";
import { gameState, getStars } from "../state/gameState";
import { iconButton, pixelText, textButton } from "../ui/widgets";
import { WORDS_PER_LEVEL } from "../config";

export class LevelSelectScene extends Phaser.Scene {
  constructor() {
    super(SCENES.level);
  }

  create(): void {
    addBackground(this);
    pixelText(this, GAME_WIDTH / 2, 100, UI_STRINGS.chooseLevel, 28, "#ffd23f");

    const spacing = 290;
    const startX = GAME_WIDTH / 2 - spacing;
    LEVEL_ORDER.forEach((difficulty, i) => {
      const level = LEVELS[difficulty];
      const x = startX + i * spacing;
      pixelText(this, x, 240, level.icon, 72);
      pixelText(this, x, 320, level.subtitle, 16, "#f6e7c1");

      const earned = getStars(gameState.language, difficulty);
      for (let s = 0; s < WORDS_PER_LEVEL; s++) {
        const star = this.add.image(x - 80 + s * 40, 370, TEXTURES.star).setDisplaySize(30, 30);
        star.setAlpha(s < earned ? 1 : 0.25);
      }

      textButton(this, x, 440, level.title, () => {
        gameState.difficulty = difficulty;
        this.scene.start(SCENES.game);
      }, { width: 240, fontSize: 22 });
    });

    iconButton(this, 70, 70, "⬅", () => this.scene.start(SCENES.language));
  }
}
