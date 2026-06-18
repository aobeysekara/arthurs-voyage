import Phaser from "phaser";
import { GAME_WIDTH, SCENES } from "../config";
import { LANGUAGE_ORDER, LANGUAGES, UI_STRINGS } from "../i18n/languages";
import { addBackground } from "../objects/artwork";
import { gameState } from "../state/gameState";
import { iconButton, pixelText, textButton } from "../ui/widgets";
import { speak } from "../audio/speech";

export class LanguageSelectScene extends Phaser.Scene {
  constructor() {
    super(SCENES.language);
  }

  create(): void {
    addBackground(this);
    pixelText(this, GAME_WIDTH / 2, 110, UI_STRINGS.chooseLanguage, 28, "#ffd23f");

    const spacing = 280;
    const startX = GAME_WIDTH / 2 - spacing;
    LANGUAGE_ORDER.forEach((code, i) => {
      const lang = LANGUAGES[code];
      const x = startX + i * spacing;
      pixelText(this, x, 280, lang.flag, 90);
      textButton(this, x, 400, lang.label, () => {
        gameState.language = code;
        if (!gameState.muted) speak(lang.label, code);
        this.scene.start(SCENES.level);
      }, { width: 230, fontSize: 22 });
    });

    iconButton(this, 70, 70, "⬅", () => this.scene.start(SCENES.title));
  }
}
