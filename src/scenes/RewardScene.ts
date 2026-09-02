import { SCENES, TEXTURES } from "../config";
import { UI_STRINGS } from "../i18n/languages";
import { coinBurst } from "../objects/artwork";
import { Arthur } from "../objects/Arthur";
import { SeaScene } from "./SeaScene";
import { goldText, iconButton, pixelText, signboard, textButton } from "../ui/widgets";

interface RewardData {
  stars: number;
  total: number;
}

export class RewardScene extends SeaScene {
  private rewardData!: RewardData;

  constructor() {
    super(SCENES.reward);
  }

  init(data: RewardData): void {
    this.rewardData = data;
  }

  protected buildContent(): void {
    const L = this.layout;
    const s = L.s;
    const data = this.rewardData;

    signboard(this, L.cx, L.top + L.safeH * 0.12, L.safeW * 0.6, 70 * s);
    goldText(this, L.cx, L.top + L.safeH * 0.11, UI_STRINGS.levelComplete, Math.min(34 * s, L.safeW / 16));

    const chestX = L.cx - L.safeW * 0.16;
    const chestY = L.cy - L.safeH * 0.04;
    const chest = this.add.sprite(chestX, chestY, "chest-closed").setScale(0.9 * s).play("chest-closed");
    this.time.delayedCall(500, () => {
      chest.play("chest-opening");
      chest.once("animationcomplete", () => chest.play("chest-open"));
      coinBurst(this, chestX, chestY - 20 * s, 18);
    });

    // Celebratory firework bursts (Pirate Bomb explosion, CC0).
    const firework = (fx: number, fy: number, delay: number): void => {
      this.time.delayedCall(delay, () => {
        const ex = this.add.sprite(fx, fy, "bomb-explode").setScale(1.1 * s).setDepth(45).play("bomb-explode");
        ex.once("animationcomplete", () => ex.destroy());
      });
    };
    firework(chestX, chestY - 30 * s, 520);
    firework(L.cx - L.safeW * 0.28, L.top + L.safeH * 0.28, 900);
    firework(L.cx + L.safeW * 0.3, L.top + L.safeH * 0.22, 1300);
    firework(L.cx, L.top + L.safeH * 0.16, 1700);

    new Arthur(this, L.cx + L.safeW * 0.2, chestY + L.safeH * 0.04, 1.1 * s);

    const starGap = Math.min(64 * s, L.safeW / (data.total + 1));
    const startX = L.cx - (starGap * (data.total - 1)) / 2;
    for (let i = 0; i < data.total; i++) {
      const star = this.add.image(startX + i * starGap, L.cy + L.safeH * 0.2, TEXTURES.star).setScale(0.9 * s);
      star.setAlpha(0.2);
      if (i < data.stars) {
        this.tweens.add({
          targets: star,
          alpha: 1,
          scale: { from: 0.2, to: 1.05 * s },
          delay: 700 + i * 180,
          duration: 320,
          ease: "Back.easeOut",
        });
      }
    }

    pixelText(this, L.cx, L.cy + L.safeH * 0.33, `${data.stars} / ${data.total}`, 26 * s, "#e0d2aa");

    const btnW = Math.min(280 * s, L.safeW * 0.4);
    textButton(this, L.cx - btnW * 0.62, L.bottom - L.safeH * 0.08, UI_STRINGS.playAgain, () =>
      this.transitionTo(SCENES.game), { width: btnW, height: 76 * s, fontSize: 22 * s, icon: TEXTURES.iconReplay });
    textButton(this, L.cx + btnW * 0.62, L.bottom - L.safeH * 0.08, UI_STRINGS.back, () =>
      this.transitionTo(SCENES.level), { width: btnW, height: 76 * s, fontSize: 22 * s, icon: TEXTURES.iconHome });

    iconButton(this, L.left + 40 * s, L.top + 36 * s, TEXTURES.iconBack, () => this.transitionTo(SCENES.level), 66 * s);
  }
}
