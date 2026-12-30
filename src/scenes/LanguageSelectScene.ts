import { SCENES, TEXTURES } from "../config";
import { LANGUAGE_ORDER, LANGUAGES, UI_STRINGS } from "../i18n/languages";
import { gameState } from "../state/gameState";
import { SeaScene } from "./SeaScene";
import { goldText, iconButton, panel, pixelText, textButton } from "../ui/widgets";
import { speak } from "../audio/speech";

export class LanguageSelectScene extends SeaScene {
  constructor() {
    super(SCENES.language);
  }

  protected buildContent(): void {
    const L = this.layout;
    goldText(this, L.cx, L.top + L.safeH * 0.1, UI_STRINGS.chooseLanguage, Math.min(L.safeW / 22, 30 * L.s));

    const colW = L.safeW / 3;
    LANGUAGE_ORDER.forEach((code, i) => {
      const lang = LANGUAGES[code];
      const x = L.left + colW * (i + 0.5);
      const cardW = Math.min(colW - 18 * L.s, 275 * L.s);
      panel(this, x, L.cy + L.safeH * 0.02, cardW, L.safeH * 0.6);
      pixelText(this, x, L.cy - L.safeH * 0.14, lang.flag, Math.min(cardW * 0.5, 96 * L.s));
      textButton(this, x, L.cy + L.safeH * 0.18, lang.label, () => {
        gameState.language = code;
        if (!gameState.muted) speak(lang.label, code);
        this.transitionTo(SCENES.level);
      }, { width: cardW * 0.94, height: 78 * L.s, fontSize: 21 * L.s });
    });

    iconButton(this, L.left + 40 * L.s, L.top + 36 * L.s, TEXTURES.iconBack, () => this.transitionTo(SCENES.title), 70 * L.s);
  }
}
