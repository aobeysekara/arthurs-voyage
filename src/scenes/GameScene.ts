import Phaser from "phaser";
import { MAX_HINTS_PER_LEVEL, PALETTE, SCENES, TEXTURES, WORDS_PER_LEVEL } from "../config";
import { UI_STRINGS } from "../i18n/languages";
import type { WordItem } from "../data/words";
import { LEVELS, wordFor } from "../data/words";
import { distractorLetters, lettersFor, selectWords } from "../core/words";
import { shuffle } from "../core/shuffle";
import { coinBurst, emojiTexture } from "../objects/artwork";
import { Arthur } from "../objects/Arthur";
import { LetterTile } from "../objects/LetterTile";
import { WordSlot } from "../objects/WordSlot";
import { SeaScene } from "./SeaScene";
import { addTreasure, gameState, getTreasure, recordStars } from "../state/gameState";
import { speak, speakCheer, speakTryAgain, stopSpeech } from "../audio/speech";
import { setMusicMuted } from "../audio/music";
import { success } from "../native/feedback";
import { spellingChart } from "../ui/spellingChart";
import { chartWidth, spellingRows } from "../ui/spellingLayout";
import { coinFontSize, goldText, iconButton, pixelText, treasureCounter } from "../ui/widgets";

const DISTRACTORS: Record<string, number> = { easy: 0, medium: 1, hard: 2 };
const COIN_REWARD: Record<string, number> = { easy: 1, medium: 2, hard: 3 };

export class GameScene extends SeaScene {
  private words: WordItem[] = [];
  private index = 0;
  private stars = 0;
  private streak = 0;
  private hintsLeft = MAX_HINTS_PER_LEVEL;
  private locked = false;

  private slots: WordSlot[] = [];
  private tiles: LetterTile[] = [];
  private roundLayer!: Phaser.GameObjects.Layer;

  private arthur!: Arthur;
  private picture!: Phaser.GameObjects.Image;
  private banner!: Phaser.GameObjects.Text;
  private progressDots: Phaser.GameObjects.Star[] = [];
  private treasureText!: Phaser.GameObjects.Text;
  private hintButton!: Phaser.GameObjects.Container;
  private hintHearts: Phaser.GameObjects.Sprite[] = [];
  private muteButton!: Phaser.GameObjects.Container;

  private stageCx = 0;
  private stageW = 0;
  private slotY = 0;
  private pictureSize = 0;
  private scoreX = 0;
  private scoreY = 0;
  private controlScale = 1;

  constructor() {
    super(SCENES.game);
  }

  protected buildBackdrop(): void {
    const { w, h } = this.layout;
    this.add.image(w / 2, h / 2, "sunset").setDepth(-100).setDisplaySize(w, h);
  }

  protected buildContent(): void {
    this.events.once("shutdown", stopSpeech);
    const L = this.layout;
    const s = L.s;
    this.words = selectWords(gameState.difficulty, WORDS_PER_LEVEL, () => Math.random());
    this.index = 0;
    this.stars = 0;
    this.hintsLeft = MAX_HINTS_PER_LEVEL;
    this.streak = 0;
    this.locked = false;
    this.stageCx = L.cx;
    this.stageW = chartWidth(L, DISTRACTORS[gameState.difficulty]);

    const leftEdge = L.cx - this.stageW / 2;
    const side = leftEdge - L.left;
    const x = Math.min(0.135 * L.w, L.left + side / 2);
    const scale = Math.min(L.h * 0.39 / 138, (leftEdge - x - 4) / 61, (x - L.left + L.h * 0.02) / 52);
    this.arthur = new Arthur(this, x, L.h * 0.81, scale);
    this.progressDots = spellingChart(this, L, this.stageW, LEVELS[gameState.difficulty].title);
    this.roundLayer = this.add.layer();

    const controlScale = Math.min(s, side / 114);
    this.controlScale = controlScale;
    this.scoreY = L.top + 34 * controlScale;
    this.treasureText = treasureCounter(this, L.right, this.scoreY, controlScale, getTreasure());
    this.scoreX = this.treasureText.x;
    iconButton(this, L.left + 36 * controlScale, this.scoreY, TEXTURES.iconBack,
      () => this.transitionTo(SCENES.level), 66 * controlScale);

    const py = L.top + L.safeH * 0.261;
    const frame = L.safeH * 0.222;
    this.pictureSize = frame * 0.67;
    this.add.image(L.cx, py, "clue-frame").setDisplaySize(frame, frame);
    this.picture = this.add.image(L.cx, py, emojiTexture(this, this.words[0].emoji));
    this.tweens.add({
      targets: this.picture,
      y: py - 2 * s,
      duration: 1300,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
    const ear = this.add.image(L.cx + frame * 0.91, py, "listen")
      .setDisplaySize(frame * 0.63, frame * 0.63)
      .setInteractive({ useHandCursor: true });
    ear.on("pointerdown", () => {
      this.tweens.add({ targets: ear, scale: ear.scale * 0.9, duration: 80, yoyo: true });
      this.speakWord();
    });
    this.banner = pixelText(
      this, L.cx, L.top + L.safeH * 0.427, UI_STRINGS.spellTheWord,
      Math.min(23 * s, (this.stageW - 48 * s) / UI_STRINGS.tryAgain.length), "#fff1ce",
    );

    const hintX = L.right - 45 * controlScale;
    const hintY = L.top + L.safeH * 0.48;
    this.hintButton = iconButton(this, hintX, hintY, TEXTURES.iconTelescope, () => this.useHint(), 82 * controlScale);
    this.hintHearts = [];
    for (let i = 0; i < MAX_HINTS_PER_LEVEL; i++) {
      const hx = hintX + (i - (MAX_HINTS_PER_LEVEL - 1) / 2) * 26 * controlScale;
      this.hintHearts.push(this.add.sprite(hx, hintY + 56 * controlScale, "heart")
        .setScale(1.25 * controlScale).play("heart"));
    }
    this.muteButton = iconButton(this, hintX, L.top + L.safeH * 0.77,
      this.muteIcon(), () => this.toggleMute(), 64 * controlScale);

    this.startRound();
  }

  private muteIcon(): string {
    return gameState.muted ? TEXTURES.iconMute : TEXTURES.iconSpeaker;
  }

  private toggleMute(): void {
    gameState.muted = !gameState.muted;
    if (gameState.muted) stopSpeech();
    setMusicMuted(gameState.muted);
    // Update the icon in place; restarting would re-roll the words and reset progress.
    const label = this.muteButton.getAt(this.muteButton.length - 1) as Phaser.GameObjects.Image;
    label.setTexture(this.muteIcon());
  }

  private speakWord(): void {
    if (gameState.muted || this.locked) return;
    speak(wordFor(this.words[this.index], gameState.language), gameState.language);
  }

  private startRound(): void {
    this.roundLayer.removeAll(true);
    this.locked = false;

    const item = this.words[this.index];
    const letters = lettersFor(item, gameState.language);
    this.picture.setTexture(emojiTexture(this, item.emoji)).setDisplaySize(this.pictureSize, this.pictureSize);
    const target = this.picture.scaleX;
    this.picture.setScale(target * 0.5);
    this.tweens.add({ targets: this.picture, scaleX: target, scaleY: target, duration: 320, ease: "Back.easeOut" });
    this.banner.setText(UI_STRINGS.spellTheWord);
    this.banner.setColor("#fff1ce");

    const extras = distractorLetters(DISTRACTORS[gameState.difficulty], letters, () => Math.random());
    const pool = shuffle([...letters, ...extras], () => Math.random());
    const { slots, tiles } = spellingRows(this.layout, this.stageW, letters.length, pool.length);
    this.slotY = slots[0].y;
    this.slots = slots.map((cell, i) => {
      const slot = new WordSlot(this, cell, letters[i]);
      this.roundLayer.add(slot.image);
      return slot;
    });
    this.tiles = tiles.map((cell, i) => {
      const tile = new LetterTile(this, cell, pool[i], (t) => this.onTileTap(t));
      this.roundLayer.add(tile);
      return tile;
    });
    this.time.delayedCall(350, () => this.speakWord());
  }

  private onTileTap(tile: LetterTile): void {
    if (this.locked) return;
    if (tile.placed) {
      const slot = this.slots.find((s) => s.tile === tile);
      if (slot) slot.tile = null;
      tile.returnHome();
      return;
    }
    const slot = this.slots.find((s) => !s.filled);
    if (!slot) return;
    slot.tile = tile;
    tile.animateTo(slot.cell, () => this.maybeEvaluate());
  }

  private maybeEvaluate(): void {
    if (this.locked) return;
    if (!this.slots.every((s) => s.filled)) return;
    const correct = this.slots.every((s) => s.tile!.letter === s.expected);
    if (correct) {
      this.onCorrect();
    } else {
      this.onWrong();
    }
  }

  private onCorrect(): void {
    this.locked = true;
    this.streak += 1;
    const streak = this.streak >= 2;
    this.banner.setText(streak ? `${this.streak} IN A ROW!` : UI_STRINGS.correct);
    this.banner.setColor(streak ? "#ffdc70" : "#a2f89d");
    this.stampFeedback(TEXTURES.iconCheck, 1300);
    this.arthur.cheer();
    this.stars += 1;
    this.progressDots[this.index].setFillStyle(0xffbc26).setStrokeStyle(2 * this.layout.s, 0x784109);
    coinBurst(this, this.stageCx, this.slotY, 14 + Math.min(this.streak * 3, 18));
    const base = COIN_REWARD[gameState.difficulty] ?? 1;
    const bonus = this.streak >= 3 ? Math.floor(this.streak / 2) : 0;
    const reward = base + bonus;
    this.flyCoins(reward, addTreasure(reward));
    this.celebrateWord(reward);
    success();
    if (!gameState.muted) speakCheer();
    this.time.delayedCall(1400, () => this.nextRound());
  }

  private onWrong(): void {
    this.locked = true;
    this.streak = 0;
    this.banner.setText(UI_STRINGS.tryAgain);
    this.banner.setColor("#ffab7b");
    this.stampFeedback(TEXTURES.iconWrong, 680);
    this.cameras.main.shake(220, 0.006);
    if (!gameState.muted) speakTryAgain();
    this.slots.forEach((slot) => {
      if (slot.tile && slot.tile.letter !== slot.expected) {
        slot.flash(this, PALETTE.red);
      }
    });
    this.time.delayedCall(700, () => {
      this.slots.forEach((slot) => {
        if (slot.tile) {
          slot.tile.returnHome();
          slot.tile = null;
        }
      });
      this.banner.setText(UI_STRINGS.spellTheWord);
      this.banner.setColor("#fff1ce");
      this.locked = false;
    });
  }

  private stampFeedback(key: string, lifetime: number): void {
    const s = this.layout.s;
    const stamp = this.add.image(this.picture.x, this.picture.y, key).setDepth(60).setScale(0.2).setAlpha(0);
    this.tweens.add({ targets: stamp, scale: 1.5 * s, alpha: 1, duration: 240, ease: "Back.easeOut" });
    this.tweens.add({ targets: stamp, alpha: 0, delay: lifetime - 260, duration: 260, onComplete: () => stamp.destroy() });
  }

  private celebrateWord(reward: number): void {
    const s = this.layout.s;
    const pop = goldText(this, this.scoreX, this.scoreY + 79 * s, `+${reward}`, 23 * s).setDepth(60);
    this.tweens.add({
      targets: pop,
      y: pop.y - 33 * s,
      alpha: 0,
      duration: 950,
      ease: "Cubic.easeOut",
      onComplete: () => pop.destroy(),
    });
    // Left-to-right sparkle sweep across the solved word.
    this.slots.forEach((slot, i) => {
      this.time.delayedCall(i * 90, () => {
        const star = this.add.image(slot.cell.x, this.slotY, TEXTURES.star).setScale(0.2).setDepth(55);
        this.tweens.add({
          targets: star,
          scale: 0.85,
          alpha: 0,
          angle: 90,
          duration: 460,
          ease: "Cubic.easeOut",
          onComplete: () => star.destroy(),
        });
      });
    });
  }

  private flyCoins(count: number, total: number): void {
    const startShown = total - count;
    for (let i = 0; i < count; i++) {
      const coin = this.add.image(this.stageCx, this.slotY, TEXTURES.coin).setDisplaySize(42, 42).setDepth(60);
      this.tweens.add({
        targets: coin,
        x: this.scoreX,
        y: this.scoreY,
        scale: 0.5,
        delay: i * 130,
        duration: 520,
        ease: "Cubic.easeIn",
        onComplete: () => {
          coin.destroy();
          const amount = startShown + i + 1;
          this.treasureText.setFontSize(coinFontSize(amount, this.controlScale)).setText(String(amount));
          this.tweens.add({ targets: this.treasureText, scale: { from: 1.12, to: 1 }, duration: 200 });
        },
      });
    }
  }

  private useHint(): void {
    if (this.locked || this.hintsLeft <= 0) return;
    const slot = this.slots.find((s) => !s.filled);
    if (!slot) return;
    const tile = this.tiles.find((t) => !t.placed && t.letter === slot.expected);
    if (!tile) return;
    tile.highlight();
    this.hintsLeft -= 1;
    const spent = this.hintHearts[this.hintsLeft];
    if (spent) {
      spent.stop();
      this.tweens.add({ targets: spent, alpha: 0.2, scale: spent.scale * 0.8, duration: 260, ease: "Quad.easeOut" });
    }
    if (this.hintsLeft <= 0) this.hintButton.setAlpha(0.35);
  }

  private nextRound(): void {
    this.index += 1;
    if (this.index >= this.words.length) {
      recordStars(gameState.language, gameState.difficulty, this.stars);
      this.transitionTo(SCENES.reward, { stars: this.stars, total: this.words.length });
      return;
    }
    this.startRound();
  }
}
