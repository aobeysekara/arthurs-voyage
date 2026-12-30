import { SCENES, TEXTURES } from "../config";
import { UI_STRINGS } from "../i18n/languages";
import Phaser from "phaser";
import { Arthur } from "../objects/Arthur";
import { SeaScene } from "./SeaScene";
import { gameState, getTreasure } from "../state/gameState";
import { setMusicMuted } from "../audio/music";
import { iconButton, textButton, treasureCounter } from "../ui/widgets";

export class TitleScene extends SeaScene {
  constructor() {
    super(SCENES.title);
  }

  protected buildBackdrop(): void {
    const { w, h } = this.layout;
    this.add.image(w / 2, h / 2, TEXTURES.beachHero).setDepth(-100).setDisplaySize(w, h);
  }

  protected buildContent(): void {
    const { top, left, right, safeW, safeH, s } = this.layout;
    const x = left + safeW * 0.66;
    const width = Math.min(safeW * 0.61, safeH * 1.21);
    const logo = this.add.image(x, top + safeH * 0.32, "voyage-logo");
    logo.setScale(width / logo.width);

    const heroHeight = Math.min(safeH * 0.74, safeW * 0.36);
    new Arthur(this, left + safeW * 0.17, top + safeH * 0.91, heroHeight / 138);
    this.add.sprite(left + safeW * 0.326, top + safeH * 0.51, "ship-sailing")
      .setDepth(-10).setScale(Math.min(safeW * 0.065, safeH * 0.14) / 154).play("ship-sailing");

    treasureCounter(this, left + 106 * s, top + 34 * s, s, getTreasure());
    const muteIcon = (): string => (gameState.muted ? TEXTURES.iconMute : TEXTURES.iconSpeaker);
    const muteBtn = iconButton(this, right - 30 * s, top + 32 * s, muteIcon(), () => {
      gameState.muted = !gameState.muted;
      setMusicMuted(gameState.muted);
      (muteBtn.getAt(muteBtn.length - 1) as Phaser.GameObjects.Image).setTexture(muteIcon());
    }, 56 * s);

    const y = top + safeH * 0.8;
    const height = Math.min(106 * s, width * 0.21);
    textButton(this, x - width * 0.24, y, UI_STRINGS.start, () => this.transitionTo(SCENES.language), {
      width: width * 0.53,
      height,
      fontSize: 32 * s,
      icon: TEXTURES.iconPlay,
      primary: true,
    });
    textButton(this, x + width * 0.295, y, "DUEL", () => this.transitionTo(SCENES.fight), {
      width: width * 0.42,
      height: height * 0.87,
      fontSize: 26 * s,
      icon: TEXTURES.iconSword,
    });
  }
}
