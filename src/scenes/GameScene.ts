import Phaser from "phaser";
import { MAX_HINTS_PER_LEVEL, PALETTE, SCENES, TEXTURES, WORDS_PER_LEVEL } from "../config";
import { UI_STRINGS } from "../i18n/languages";
import type { WordItem } from "../data/words";
import { LEVELS, wordFor } from "../data/words";
import { distractorLetters, lettersFor, selectWords } from "../core/words";
import { shuffle } from "../core/shuffle";
import { addParrot, coinBurst } from "../objects/artwork";
import { Arthur } from "../objects/Arthur";
import { LetterTile } from "../objects/LetterTile";
import { WordSlot } from "../objects/WordSlot";
import { SeaScene } from "./SeaScene";
import { gameState, recordStars } from "../state/gameState";
import { speak, speakCheer, speakTryAgain } from "../audio/speech";
import { setMusicMuted } from "../audio/music";
import { success } from "../native/feedback";
import { iconButton, pixelText, signboard } from "../ui/widgets";

const DISTRACTORS: Record<string, number> = { easy: 0, medium: 1, hard: 2 };

export class GameScene extends SeaScene {
  private words: WordItem[] = [];
  private index = 0;
  private stars = 0;
  private hintsLeft = MAX_HINTS_PER_LEVEL;
  private locked = false;

  private slots: WordSlot[] = [];
  private tiles: LetterTile[] = [];
  private roundLayer!: Phaser.GameObjects.Layer;

  private arthur!: Arthur;
  private picture!: Phaser.GameObjects.Text;
  private banner!: Phaser.GameObjects.Text;
  private progressDots: Phaser.GameObjects.Image[] = [];
  private scoreText!: Phaser.GameObjects.Text;
  private hintButton!: Phaser.GameObjects.Container;
  private muteButton!: Phaser.GameObjects.Container;

  // Layout anchors (px), computed per build.
  private stageCx = 0;
  private stageW = 0;
  private slotY = 0;
  private trayY = 0;
  private scoreX = 0;
  private scoreY = 0;

  constructor() {
    super(SCENES.game);
  }

  protected buildContent(): void {
    const L = this.layout;
    const s = L.s;
    this.words = selectWords(gameState.difficulty, WORDS_PER_LEVEL, () => Math.random());
    this.index = 0;
    this.stars = 0;
    this.hintsLeft = MAX_HINTS_PER_LEVEL;
    this.locked = false;
    this.progressDots = [];

    this.roundLayer = this.add.layer();

    // Stage region (centre column) reserves the left for Arthur and the right for controls.
    const stageLeft = L.left + L.safeW * 0.17;
    const stageRight = L.right - L.safeW * 0.11;
    this.stageCx = (stageLeft + stageRight) / 2;
    this.stageW = stageRight - stageLeft;
    this.slotY = L.top + L.safeH * 0.56;
    this.trayY = L.bottom - L.safeH * 0.13;

    // HUD: title (centre), back (left), score (right).
    signboard(this, L.cx, L.top + 30 * s, 240 * s, 56 * s);
    pixelText(this, L.cx, L.top + 28 * s, LEVELS[gameState.difficulty].title, 22 * s, "#c8a24a");
    this.scoreX = L.right - 54 * s;
    this.scoreY = L.top + 34 * s;
    this.add.image(L.right - 100 * s, this.scoreY, TEXTURES.star).setDisplaySize(36 * s, 36 * s);
    this.scoreText = pixelText(this, this.scoreX, this.scoreY, "0", 28 * s, "#c8a24a");

    const dotGap = 26 * s;
    for (let i = 0; i < WORDS_PER_LEVEL; i++) {
      const dot = this.add
        .image(L.cx - (dotGap * (WORDS_PER_LEVEL - 1)) / 2 + i * dotGap, L.top + 66 * s, TEXTURES.coin)
        .setDisplaySize(18 * s, 18 * s)
        .setAlpha(0.25);
      this.progressDots.push(dot);
    }

    const pictureSize = Math.min(96 * s, L.safeH * 0.2);
    this.picture = pixelText(this, this.stageCx, L.top + L.safeH * 0.26, "", pictureSize);
    this.banner = pixelText(
      this,
      this.stageCx,
      L.top + L.safeH * 0.41,
      UI_STRINGS.spellTheWord,
      Math.min(24 * s, this.stageW / 14),
      "#e0d2aa",
    );

    this.arthur = new Arthur(this, L.left + L.safeW * 0.07, L.bottom - L.safeH * 0.16, 1.05 * s);
    addParrot(this, L.left + L.safeW * 0.12, L.bottom - L.safeH * 0.3, 1.05 * s);

    iconButton(this, L.left + 40 * s, L.top + 34 * s, "⬅", () => this.scene.start(SCENES.level), 66 * s);
    iconButton(this, this.stageCx + pictureSize * 0.8 + 36 * s, L.top + L.safeH * 0.26, "🔊", () => this.speakWord(), 58 * s);
    this.hintButton = iconButton(this, L.right - 42 * s, L.cy - L.safeH * 0.02, "🔭", () => this.useHint(), 76 * s);
    this.muteButton = iconButton(this, L.right - 42 * s, L.cy + L.safeH * 0.2, this.muteIcon(), () => this.toggleMute(), 64 * s);

    this.startRound();
  }

  private muteIcon(): string {
    return gameState.muted ? "🔇" : "🔊";
  }

  private toggleMute(): void {
    gameState.muted = !gameState.muted;
    setMusicMuted(gameState.muted);
    // Update the icon in place; restarting would re-roll the words and reset progress.
    const label = this.muteButton.getAt(this.muteButton.length - 1) as Phaser.GameObjects.Text;
    label.setText(this.muteIcon());
  }

  private speakWord(): void {
    if (gameState.muted) return;
    speak(wordFor(this.words[this.index], gameState.language), gameState.language);
  }

  private startRound(): void {
    this.roundLayer.removeAll(true);
    this.tiles = [];
    this.slots = [];
    this.locked = false;

    const item = this.words[this.index];
    const letters = lettersFor(item, gameState.language);
    this.picture.setText(item.emoji);
    this.banner.setText(UI_STRINGS.spellTheWord);
    this.banner.setColor("#e0d2aa");

    this.buildSlots(letters);
    this.buildTiles(letters);

    this.time.delayedCall(350, () => this.speakWord());
  }

  private buildSlots(letters: string[]): void {
    const s = this.layout.s;
    const count = letters.length;
    const spacing = Math.min(98 * s, this.stageW / count);
    const size = spacing * 0.86;
    const startX = this.stageCx - ((count - 1) * spacing) / 2;
    letters.forEach((letter, i) => {
      const slot = new WordSlot(this, startX + i * spacing, this.slotY, letter);
      slot.setDisplaySize(size);
      this.slots.push(slot);
      this.roundLayer.add(slot.gameObject);
    });
  }

  private buildTiles(letters: string[]): void {
    const s = this.layout.s;
    const extraCount = DISTRACTORS[gameState.difficulty] ?? 0;
    const extras = distractorLetters(extraCount, letters, () => Math.random());
    const pool = shuffle([...letters, ...extras], () => Math.random());

    const rows = pool.length > 7 ? 2 : 1;
    const perRow = Math.ceil(pool.length / rows);
    const spacing = Math.min(104 * s, this.stageW / perRow);
    const size = spacing * 0.86;
    const rowGap = size + 14 * s;
    const topY = this.trayY - (rows - 1) * rowGap;

    pool.forEach((letter, i) => {
      const row = Math.floor(i / perRow);
      const inRow = i % perRow;
      const countInRow = row === rows - 1 ? pool.length - perRow * row : perRow;
      const startX = this.stageCx - ((countInRow - 1) * spacing) / 2;
      const x = startX + inRow * spacing;
      const y = topY + row * rowGap;
      const tile = new LetterTile(this, x, y, letter, (t) => this.onTileTap(t));
      tile.setRestScale(size / 96);
      tile.homeX = x;
      tile.homeY = y;
      this.tiles.push(tile);
      this.roundLayer.add(tile);
    });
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
    tile.placed = true;
    slot.tile = tile;
    tile.animateTo(slot.x, slot.y, () => this.maybeEvaluate());
  }

  private maybeEvaluate(): void {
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
    this.banner.setText(UI_STRINGS.correct);
    this.banner.setColor("#7a9a52");
    this.arthur.cheer();
    this.stars += 1;
    this.scoreText.setText(`${this.stars}`);
    this.progressDots[this.index]?.setAlpha(1);
    coinBurst(this, this.stageCx, this.slotY);
    this.flyCoin();
    success();
    if (!gameState.muted) speakCheer();
    this.time.delayedCall(1400, () => this.nextRound());
  }

  private onWrong(): void {
    this.locked = true;
    this.banner.setText(UI_STRINGS.tryAgain);
    this.banner.setColor("#a8483a");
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
      this.banner.setColor("#e0d2aa");
      this.locked = false;
    });
  }

  private flyCoin(): void {
    const coin = this.add.image(this.stageCx, this.slotY, TEXTURES.coin).setDisplaySize(40, 40);
    this.tweens.add({
      targets: coin,
      x: this.scoreX,
      y: this.scoreY,
      scale: 0.5,
      duration: 600,
      ease: "Cubic.easeIn",
      onComplete: () => coin.destroy(),
    });
  }

  private useHint(): void {
    if (this.locked || this.hintsLeft <= 0) return;
    const slot = this.slots.find((s) => !s.filled);
    if (!slot) return;
    const tile = this.tiles.find((t) => !t.placed && t.letter === slot.expected);
    if (!tile) return;
    tile.highlight();
    this.hintsLeft -= 1;
    if (this.hintsLeft <= 0) this.hintButton.setAlpha(0.35);
  }

  private nextRound(): void {
    this.index += 1;
    if (this.index >= this.words.length) {
      recordStars(gameState.language, gameState.difficulty, this.stars);
      this.scene.start(SCENES.reward, { stars: this.stars, total: this.words.length });
      return;
    }
    this.startRound();
  }
}
