import { SCENES, TEXTURES } from "../config";
import { UI_STRINGS } from "../i18n/languages";
import Phaser from "phaser";
import { addFlagpole } from "../objects/artwork";
import { Arthur } from "../objects/Arthur";
import { SeaScene } from "./SeaScene";
import { gameState, getTreasure } from "../state/gameState";
import { setMusicMuted } from "../audio/music";
import { goldText, iconButton, pixelText, signboard, textButton } from "../ui/widgets";

export class TitleScene extends SeaScene {
  constructor() {
    super(SCENES.title);
  }

  protected buildBackdrop(): void {
    const L = this.layout;
    this.add.image(L.cx, L.cy, TEXTURES.beachHero).setDepth(-100).setDisplaySize(L.w, L.h);
  }

  protected buildContent(): void {
    const L = this.layout;
    const titleSize = Math.min(L.safeW / 16, 58 * L.s);
    const ty = L.top + L.safeH * 0.14;

    const title = goldText(this, L.cx, ty, UI_STRINGS.title, titleSize);
    signboard(this, L.cx, ty, title.width + 64 * L.s, title.height + 30 * L.s);
    title.setDepth(1);
    this.add
      .image(L.cx, ty, TEXTURES.glow)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(0.5)
      .setAlpha(0.5)
      .setDisplaySize(title.width * 0.9, title.height * 1.3);
    pixelText(this, L.cx, ty + L.safeH * 0.17, UI_STRINGS.subtitle, titleSize * 0.44, "#e0d2aa");

    addFlagpole(this, L.left + L.safeW * 0.88, L.h * 0.56, L.safeH * 0.3, L.s);

    this.add.image(L.left + 42 * L.s, L.top + 36 * L.s, TEXTURES.coin).setDisplaySize(38 * L.s, 38 * L.s);
    pixelText(this, L.left + 66 * L.s, L.top + 36 * L.s, `${getTreasure()}`, 22 * L.s, "#c8a24a").setOrigin(0, 0.5);
    const muteIcon = (): string => (gameState.muted ? TEXTURES.iconMute : TEXTURES.iconSpeaker);
    const muteBtn = iconButton(this, L.right - 40 * L.s, L.top + L.safeH * 0.34, muteIcon(), () => {
      gameState.muted = !gameState.muted;
      setMusicMuted(gameState.muted);
      (muteBtn.getAt(muteBtn.length - 1) as Phaser.GameObjects.Image).setTexture(muteIcon());
    }, 56 * L.s);
    new Arthur(this, L.cx, L.cy + L.safeH * 0.08, 1.7 * L.s);

    const btnY = L.bottom - L.safeH * 0.1;
    textButton(this, L.cx - 150 * L.s, btnY, UI_STRINGS.start, () => this.transitionTo(SCENES.language), {
      width: 250 * L.s,
      height: 88 * L.s,
      fontSize: 30 * L.s,
      icon: TEXTURES.iconPlay,
    });
    textButton(this, L.cx + 150 * L.s, btnY, "DUEL", () => this.transitionTo(SCENES.fight), {
      width: 250 * L.s,
      height: 88 * L.s,
      fontSize: 26 * L.s,
      icon: TEXTURES.iconSword,
    });

    const blink = pixelText(this, L.cx, btnY - L.safeH * 0.16, "★ PUSH START ★", 15 * L.s, "#e0d2aa");
    this.time.addEvent({ delay: 520, loop: true, callback: () => blink.setVisible(!blink.visible) });
  }
}
