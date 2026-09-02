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
import { speak, speakCheer, speakTryAgain } from "../audio/speech";
import { setMusicMuted } from "../audio/music";
import { success } from "../native/feedback";
import { goldText, iconButton, pixelText, signboard } from "../ui/widgets";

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
  private progressDots: Phaser.GameObjects.Image[] = [];
  private treasureText!: Phaser.GameObjects.Text;
  private hintButton!: Phaser.GameObjects.Container;
  private hintHearts: Phaser.GameObjects.Sprite[] = [];
  private muteButton!: Phaser.GameObjects.Container;

  // Layout anchors (px), computed per build.
  private stageCx = 0;
  private stageW = 0;
  private slotY = 0;
  private trayY = 0;
  private pictureSize = 0;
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
    this.streak = 0;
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

    // HUD: title (centre), back (left), treasure (right).
    signboard(this, L.cx, L.top + 30 * s, 240 * s, 56 * s);
    pixelText(this, L.cx, L.top + 28 * s, LEVELS[gameState.difficulty].title, 22 * s, "#c8a24a");
    this.scoreX = L.right - 36 * s;
    this.scoreY = L.top + 34 * s;
    this.add.image(this.scoreX, this.scoreY, TEXTURES.glow).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(60 * s, 60 * s);
    this.add.image(this.scoreX, this.scoreY, TEXTURES.coin).setDisplaySize(38 * s, 38 * s);
    this.treasureText = pixelText(this, this.scoreX - 28 * s, this.scoreY, `${getTreasure()}`, 24 * s, "#c8a24a");
    this.treasureText.setOrigin(1, 0.5);

    const dotGap = 24 * s;
    for (let i = 0; i < WORDS_PER_LEVEL; i++) {
      const dot = this.add
        .image(L.cx - (dotGap * (WORDS_PER_LEVEL - 1)) / 2 + i * dotGap, L.top + 66 * s, TEXTURES.star)
        .setDisplaySize(16 * s, 16 * s)
        .setAlpha(0.25);
      this.progressDots.push(dot);
    }

    this.pictureSize = Math.min(110 * s, L.safeH * 0.22);
    const py = L.top + L.safeH * 0.26;
    this.add.image(this.stageCx, py, TEXTURES.porthole).setDisplaySize(this.pictureSize * 1.5, this.pictureSize * 1.5);
    this.picture = this.add
      .image(this.stageCx, py, emojiTexture(this, this.words[0].emoji))
      .setDisplaySize(this.pictureSize, this.pictureSize);
    this.tweens.add({
      targets: this.picture,
      y: py - 6 * s,
      duration: 1300,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
    this.banner = pixelText(
      this,
      this.stageCx,
      L.top + L.safeH * 0.41,
      UI_STRINGS.spellTheWord,
      Math.min(24 * s, this.stageW / 14),
      "#e0d2aa",
    );

    // Props and pirates stand on the beach's painted sand (no wooden deck).
    const deckTop = L.bottom - L.safeH * 0.22;
    const barrel = this.add.image(L.right - 66 * s, deckTop + 30 * s, "pirate-barrel").setOrigin(0.5, 1).setDepth(-18).setScale(1.1 * s);
    this.tweens.add({ targets: barrel, angle: { from: -3, to: 3 }, duration: 1900, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    const bottle = this.add.image(L.right - 106 * s, deckTop + 26 * s, "pirate-bottle").setOrigin(0.5, 1).setDepth(-18).setScale(1.1 * s);
    this.tweens.add({ targets: bottle, angle: { from: 3, to: -4 }, duration: 2300, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    // Flickering candle for constant ambient motion.
    this.add.sprite(L.left + 150 * s, deckTop + 4 * s, "candle").setOrigin(0.5, 1).setDepth(-17).setScale(1.2 * s).play("candle");

    this.arthur = new Arthur(this, L.left + 66 * s, L.bottom - L.safeH * 0.23, 1.0 * s);

    iconButton(this, L.left + 40 * s, L.top + 34 * s, TEXTURES.iconBack, () => this.transitionTo(SCENES.level), 66 * s);
    iconButton(this, this.stageCx + this.pictureSize * 0.8 + 36 * s, L.top + L.safeH * 0.26, TEXTURES.iconSpeaker, () => this.speakWord(), 58 * s);
    const hintY = L.cy - L.safeH * 0.02;
    this.hintButton = iconButton(this, L.right - 42 * s, hintY, TEXTURES.iconTelescope, () => this.useHint(), 76 * s);
    // Remaining hints shown as heart tokens under the spyglass.
    this.hintHearts = [];
    for (let i = 0; i < MAX_HINTS_PER_LEVEL; i++) {
      const hx = L.right - 42 * s + (i - (MAX_HINTS_PER_LEVEL - 1) / 2) * 24 * s;
      this.hintHearts.push(this.add.sprite(hx, hintY + 52 * s, "heart").setScale(1.2 * s).play("heart"));
    }
    this.muteButton = iconButton(this, L.right - 42 * s, L.cy + L.safeH * 0.2, this.muteIcon(), () => this.toggleMute(), 64 * s);

    this.startRound();
  }

  private muteIcon(): string {
    return gameState.muted ? TEXTURES.iconMute : TEXTURES.iconSpeaker;
  }

  private toggleMute(): void {
    gameState.muted = !gameState.muted;
    setMusicMuted(gameState.muted);
    // Update the icon in place; restarting would re-roll the words and reset progress.
    const label = this.muteButton.getAt(this.muteButton.length - 1) as Phaser.GameObjects.Image;
    label.setTexture(this.muteIcon());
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
    this.picture.setTexture(emojiTexture(this, item.emoji)).setDisplaySize(this.pictureSize, this.pictureSize);
    const target = this.picture.scaleX;
    this.picture.setScale(target * 0.5);
    this.tweens.add({ targets: this.picture, scaleX: target, scaleY: target, duration: 320, ease: "Back.easeOut" });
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
    // Two-row trays use smaller tiles so the top row clears the word slots.
    const spacing = Math.min(rows === 2 ? 82 * s : 104 * s, this.stageW / perRow);
    const size = spacing * (rows === 2 ? 0.8 : 0.86);
    const rowGap = size + (rows === 2 ? 6 * s : 14 * s);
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
    this.banner.setText(UI_STRINGS.correct);
    this.banner.setColor("#7a9a52");
    this.stampFeedback(TEXTURES.iconCheck, 1300);
    this.arthur.cheer();
    this.stars += 1;
    this.progressDots[this.index]?.setAlpha(1);
    coinBurst(this, this.stageCx, this.slotY, 14 + Math.min(this.streak * 3, 18));
    const base = COIN_REWARD[gameState.difficulty] ?? 1;
    const bonus = this.streak >= 3 ? Math.floor(this.streak / 2) : 0;
    const reward = base + bonus;
    this.flyCoins(reward, addTreasure(reward));
    this.celebrateWord(reward);
    if (this.streak >= 2) this.showStreak(this.streak);
    success();
    if (!gameState.muted) speakCheer();
    this.time.delayedCall(1400, () => this.nextRound());
  }

  // Escalating "N IN A ROW!" fanfare for consecutive correct words.
  private showStreak(n: number): void {
    const s = this.layout.s;
    const size = Math.min((18 + n * 2) * s, 34 * s);
    const t = goldText(this, this.stageCx, this.slotY - 84 * s, `${n} IN A ROW!`, size).setDepth(62);
    t.setScale(0.3);
    this.tweens.add({ targets: t, scale: 1, duration: 300, ease: "Back.easeOut" });
    this.tweens.add({
      targets: t,
      alpha: 0,
      y: t.y - 44 * s,
      delay: 720,
      duration: 520,
      onComplete: () => t.destroy(),
    });
  }

  private onWrong(): void {
    this.locked = true;
    this.streak = 0;
    this.banner.setText(UI_STRINGS.tryAgain);
    this.banner.setColor("#a8483a");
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
      this.banner.setColor("#e0d2aa");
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
    const pop = goldText(this, this.stageCx, this.slotY - 30 * s, `+${reward}`, 30 * s).setDepth(60);
    this.tweens.add({
      targets: pop,
      y: pop.y - 55 * s,
      alpha: 0,
      duration: 950,
      ease: "Cubic.easeOut",
      onComplete: () => pop.destroy(),
    });
    // Left-to-right sparkle sweep across the solved word.
    this.slots.forEach((slot, i) => {
      this.time.delayedCall(i * 90, () => {
        const star = this.add.image(slot.x, this.slotY, TEXTURES.star).setScale(0.2).setDepth(55);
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
          this.treasureText.setText(`${startShown + i + 1}`);
          this.tweens.add({ targets: this.treasureText, scale: { from: 1.4, to: 1 }, duration: 200 });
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
