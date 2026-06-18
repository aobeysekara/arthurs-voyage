import Phaser from "phaser";
import { GAME_WIDTH, SCENES } from "../config";
import { UI_STRINGS } from "../i18n/languages";
import { addBackground, addParrot } from "../objects/artwork";
import { Arthur } from "../objects/Arthur";
import { pixelText, textButton } from "../ui/widgets";

export class TitleScene extends Phaser.Scene {
  constructor() {
    super(SCENES.title);
  }

  create(): void {
    addBackground(this);
    pixelText(this, GAME_WIDTH / 2, 130, UI_STRINGS.title, 52, "#ffd23f");
    pixelText(this, GAME_WIDTH / 2, 195, UI_STRINGS.subtitle, 24, "#f6e7c1");
    new Arthur(this, GAME_WIDTH / 2, 360, 1.6);
    addParrot(this, GAME_WIDTH / 2 + 130, 330, 1.3);
    textButton(this, GAME_WIDTH / 2, 540, UI_STRINGS.start, () => this.scene.start(SCENES.language), {
      width: 280,
      fontSize: 30,
    });
  }
}
