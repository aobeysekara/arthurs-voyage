import Phaser from "phaser";
import {
  GAME_WIDTH,
  MAX_HINTS_PER_LEVEL,
  PALETTE,
  SCENES,
  TEXTURES,
  WORDS_PER_LEVEL,
} from "../config";
import { UI_STRINGS } from "../i18n/languages";
import type { WordItem } from "../data/words";
import { LEVELS, wordFor } from "../data/words";
import { distractorLetters, lettersFor, selectWords } from "../core/words";
import { shuffle } from "../core/shuffle";
import { addBackground, addParrot, coinBurst } from "../objects/artwork";
import { Arthur } from "../objects/Arthur";
import { LetterTile } from "../objects/LetterTile";
import { WordSlot } from "../objects/WordSlot";
import { gameState, recordStars } from "../state/gameState";
import { speak } from "../audio/speech";
import { iconButton, pixelText } from "../ui/widgets";

const DISTRACTORS: Record<string, number> = { easy: 0, medium: 1, hard: 2 };

export class GameScene extends Phaser.Scene {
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

  constructor() {
    super(SCENES.game);
  }

  create(): void {
    this.words = selectWords(gameState.difficulty, WORDS_PER_LEVEL, () => Math.random());
    this.index = 0;
    this.stars = 0;
    this.hintsLeft = MAX_HINTS_PER_LEVEL;
    this.locked = false;
    this.progressDots = [];

    addBackground(this);
    this.roundLayer = this.add.layer();

    pixelText(this, GAME_WIDTH / 2, 44, LEVELS[gameState.difficulty].title, 22, "#ffd23f");
    this.scoreText = pixelText(this, GAME_WIDTH - 120, 44, "0", 26, "#ffd23f");
    this.add.image(GAME_WIDTH - 160, 44, TEXTURES.star).setDisplaySize(34, 34);

    for (let i = 0; i < WORDS_PER_LEVEL; i++) {
      const dot = this.add.image(GAME_WIDTH / 2 - 90 + i * 45, 84, TEXTURES.coin);
      dot.setDisplaySize(22, 22).setAlpha(0.25);
      this.progressDots.push(dot);
    }

    this.picture = pixelText(this, GAME_WIDTH / 2, 180, "", 96);
    this.banner = pixelText(this, GAME_WIDTH / 2, 250, UI_STRINGS.spellTheWord, 22, "#f6e7c1");

    this.arthur = new Arthur(this, 110, 430, 1.25);
    addParrot(this, 170, 372);

    iconButton(this, 70, 44, "⬅", () => this.scene.start(SCENES.level), 64);
    iconButton(this, GAME_WIDTH / 2 + 220, 180, "🔊", () => this.speakWord(), 64);
    this.hintButton = iconButton(this, GAME_WIDTH - 70, 120, "🔭", () => this.useHint(), 72);
    iconButton(this, GAME_WIDTH - 70, 210, this.muteIcon(), () => this.toggleMute(), 64);

    this.startRound();
  }

  private muteIcon(): string {
    return gameState.muted ? "🔇" : "🔊";
  }

  private toggleMute(): void {
    gameState.muted = !gameState.muted;
    this.scene.restart();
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
    this.banner.setColor("#f6e7c1");

    this.buildSlots(letters);
    this.buildTiles(letters);

    this.time.delayedCall(350, () => this.speakWord());
  }

  private buildSlots(letters: string[]): void {
    const count = letters.length;
    const spacing = Math.min(100, 860 / count);
    const size = spacing * 0.86;
    const startX = GAME_WIDTH / 2 - ((count - 1) * spacing) / 2;
    letters.forEach((letter, i) => {
      const slot = new WordSlot(this, startX + i * spacing, 340, letter);
      slot.setDisplaySize(size);
      this.slots.push(slot);
      this.roundLayer.add(slot.gameObject);
    });
  }

  private buildTiles(letters: string[]): void {
    const extraCount = DISTRACTORS[gameState.difficulty] ?? 0;
    const extras = distractorLetters(extraCount, letters, () => Math.random());
    const pool = shuffle([...letters, ...extras], () => Math.random());

    const rows = pool.length > 7 ? 2 : 1;
    const perRow = Math.ceil(pool.length / rows);
    const spacing = Math.min(104, 860 / perRow);
    const size = spacing * 0.86;

    pool.forEach((letter, i) => {
      const row = Math.floor(i / perRow);
      const inRow = i % perRow;
      const countInRow = row === rows - 1 ? pool.length - perRow * row : perRow;
      const startX = GAME_WIDTH / 2 - ((countInRow - 1) * spacing) / 2;
      const x = startX + inRow * spacing;
      const y = 470 + row * (size + 16);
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
    this.banner.setColor("#4ee04e");
    this.arthur.cheer();
    this.stars += 1;
    this.scoreText.setText(`${this.stars}`);
    this.progressDots[this.index]?.setAlpha(1);
    coinBurst(this, GAME_WIDTH / 2, 340);
    this.flyCoin();
    this.time.delayedCall(1400, () => this.nextRound());
  }

  private onWrong(): void {
    this.locked = true;
    this.banner.setText(UI_STRINGS.tryAgain);
    this.banner.setColor("#d7263d");
    this.cameras.main.shake(220, 0.006);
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
      this.banner.setColor("#f6e7c1");
      this.locked = false;
    });
  }

  private flyCoin(): void {
    const coin = this.add.image(GAME_WIDTH / 2, 340, TEXTURES.coin).setDisplaySize(40, 40);
    this.tweens.add({
      targets: coin,
      x: GAME_WIDTH - 160,
      y: 44,
      scale: 0.6,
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
