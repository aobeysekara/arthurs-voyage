import Phaser from "phaser";
import { GAME_WIDTH, SCENES, TEXTURES } from "../config";
import { UI_STRINGS } from "../i18n/languages";
import { addBackground, addParrot, coinBurst } from "../objects/artwork";
import { Arthur } from "../objects/Arthur";
import { iconButton, pixelText, textButton } from "../ui/widgets";

interface RewardData {
  stars: number;
  total: number;
}

export class RewardScene extends Phaser.Scene {
  constructor() {
    super(SCENES.reward);
  }

  create(data: RewardData): void {
    addBackground(this);
    pixelText(this, GAME_WIDTH / 2, 90, UI_STRINGS.levelComplete, 32, "#ffd23f");

    const chest = this.add.image(GAME_WIDTH / 2, 250, TEXTURES.chest).setScale(1.6);
    this.time.delayedCall(500, () => {
      chest.setTexture(TEXTURES.chestOpen);
      coinBurst(this, GAME_WIDTH / 2, 230, 18);
    });

    new Arthur(this, GAME_WIDTH / 2 + 220, 280, 1.1);
    addParrot(this, GAME_WIDTH / 2 + 280, 250, 1.1);

    const startX = GAME_WIDTH / 2 - ((data.total - 1) * 64) / 2;
    for (let i = 0; i < data.total; i++) {
      const star = this.add.image(startX + i * 64, 400, TEXTURES.star).setScale(0.9);
      star.setAlpha(0.2);
      if (i < data.stars) {
        this.tweens.add({
          targets: star,
          alpha: 1,
          scale: { from: 0.2, to: 1.1 },
          delay: 700 + i * 180,
          duration: 320,
          ease: "Back.easeOut",
        });
      }
    }

    pixelText(this, GAME_WIDTH / 2, 470, `${data.stars} / ${data.total}`, 26, "#f6e7c1");

    textButton(this, GAME_WIDTH / 2 - 170, 560, UI_STRINGS.playAgain, () =>
      this.scene.start(SCENES.game),
    );
    textButton(this, GAME_WIDTH / 2 + 170, 560, UI_STRINGS.back, () =>
      this.scene.start(SCENES.level),
    );

    iconButton(this, 70, 70, "⬅", () => this.scene.start(SCENES.level), 64);
  }
}
