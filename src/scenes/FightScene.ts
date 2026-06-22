import Phaser from "phaser";
import { PALETTE, SCENES, TEXTURES } from "../config";
import { Fighter } from "../objects/Fighter";
import { SeaScene } from "./SeaScene";
import { holdButton, iconButton, pixelText, textButton } from "../ui/widgets";
import { impact } from "../native/feedback";

interface FightData {
  twoPlayer?: boolean;
}

export class FightScene extends SeaScene {
  private twoPlayer = false;
  private p1!: Fighter;
  private p2!: Fighter;
  private bars!: Phaser.GameObjects.Graphics;
  private banner!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private barW = 0;
  private barInset = 0;
  private barY = 0;
  private p1x = 0;
  private p2x = 0;
  private attackRange = 0;
  private groundY = 0;
  private deckProps: Phaser.GameObjects.Image[] = [];

  private intro = true;
  private over = false;
  private timeLeft = 60;

  private block1?: { down: boolean };
  private block2?: { down: boolean };
  private keyBlock1?: Phaser.Input.Keyboard.Key;
  private keyBlock2?: Phaser.Input.Keyboard.Key;
  private cpuNext = 0;
  private cpuBlockUntil = 0;

  constructor() {
    super(SCENES.fight);
  }

  init(data: FightData): void {
    this.twoPlayer = !!data?.twoPlayer;
  }

  protected bgKey(): string {
    return "bg-storm";
  }

  protected buildContent(): void {
    const L = this.layout;
    const s = L.s;
    this.intro = true;
    this.over = false;
    this.timeLeft = 60;

    const groundY = L.bottom - L.safeH * 0.26;
    const stageL = L.left + 28 * s;
    const stageR = L.right - 28 * s;
    this.attackRange = 150 * s;
    const cfg = { scale: 2.4 * s, speed: 175 * s, gap: 120 * s, minGap: 90 * s, minX: stageL, maxX: stageR };

    // Deck (a wooden plank strip the pirates stand on).
    const deck = this.add.graphics().setDepth(-10);
    deck.fillStyle(PALETTE.woodDark, 1);
    deck.fillRect(0, groundY, L.w, L.bottom - groundY + 20 * s);
    deck.fillStyle(PALETTE.wood, 1);
    deck.fillRect(0, groundY, L.w, 8 * s);

    this.groundY = groundY;
    this.addDeckProps(stageL, stageR, groundY, s);

    this.p1x = L.cx - L.safeW * 0.22;
    this.p2x = L.cx + L.safeW * 0.22;
    this.p1 = new Fighter(this, this.p1x, groundY, "captain", 1, cfg);
    this.p2 = new Fighter(this, this.p2x, groundY, "bald", -1, cfg);

    // Health bars + names (kept clear of the back button on the left).
    this.barInset = 78 * s;
    this.barW = L.safeW * 0.3;
    this.barY = L.top + 22 * s;
    this.bars = this.add.graphics().setDepth(20);
    pixelText(this, L.left + this.barInset + this.barW / 2, this.barY - 16 * s, this.twoPlayer ? "PLAYER 1" : "ARTHUR", 13 * s, "#e0d2aa");
    pixelText(this, L.right - this.barInset - this.barW / 2, this.barY - 16 * s, this.twoPlayer ? "PLAYER 2" : "RIVAL", 13 * s, "#e0d2aa");
    this.timerText = pixelText(this, L.cx, this.barY + 6 * s, "60", 26 * s, "#c8a24a");
    this.updateBars();

    this.banner = pixelText(this, L.cx, L.cy - L.safeH * 0.12, "", 44 * s, "#c8a24a").setDepth(30);

    // Controls.
    const btnY = L.bottom - L.safeH * 0.085;
    const bs = 82 * s;
    iconButton(this, L.left + 34 * s, this.barY, TEXTURES.iconBack, () => this.transitionTo(SCENES.title), 52 * s);
    holdButton(this, L.left + 64 * s, btnY, TEXTURES.iconSword, bs, () => this.tryAttack(this.p1));
    this.block1 = holdButton(this, L.left + 64 * s + bs + 18 * s, btnY, TEXTURES.iconShield, bs);

    if (this.twoPlayer) {
      this.block2 = holdButton(this, L.right - 64 * s - bs - 18 * s, btnY, TEXTURES.iconShield, bs);
      holdButton(this, L.right - 64 * s, btnY, TEXTURES.iconSword, bs, () => this.tryAttack(this.p2));
    } else {
      pixelText(this, L.right - 90 * s, btnY, "CPU", 20 * s, "#e0d2aa");
    }

    textButton(this, L.cx, btnY, this.twoPlayer ? "VS CPU" : "2 PLAYER", () =>
      this.scene.restart({ twoPlayer: !this.twoPlayer }), { width: 150 * s, height: 50 * s, fontSize: 15 * s });

    const kb = this.input.keyboard;
    if (kb) {
      kb.on("keydown-F", () => this.tryAttack(this.p1));
      this.keyBlock1 = kb.addKey("S");
      kb.on("keydown-K", () => this.twoPlayer && this.tryAttack(this.p2));
      this.keyBlock2 = kb.addKey("L");
    }

    this.time.delayedCall(700, () => {
      if (!this.scene.isActive()) return;
      this.banner.setText("FIGHT!");
      this.banner.setColor("#a8483a");
      this.popBanner();
    });
    this.banner.setText("READY");
    this.time.delayedCall(1500, () => {
      if (!this.scene.isActive()) return;
      this.intro = false;
      this.banner.setText("");
      this.startTimer();
    });
  }

  private startTimer(): void {
    this.time.addEvent({
      delay: 1000,
      loop: true,
      callback: () => {
        if (this.intro || this.over) return;
        this.timeLeft -= 1;
        this.timerText.setText(`${Math.max(0, this.timeLeft)}`);
        if (this.timeLeft <= 0) this.endByTimeout();
      },
    });
    // Stray bombs lob onto the deck and blow up for spectacle (no damage).
    this.time.addEvent({
      delay: 5200,
      loop: true,
      callback: () => {
        if (!this.intro && !this.over) this.dropBomb();
      },
    });
  }

  private addDeckProps(stageL: number, stageR: number, groundY: number, s: number): void {
    this.deckProps = [];
    const place = (x: number, y: number, key: string, flip = false): void => {
      this.deckProps.push(
        this.add.image(x, y, key).setOrigin(0.5, 1).setDepth(-5).setScale(1.4 * s).setFlipX(flip),
      );
    };
    place(stageL + 34 * s, groundY, "pirate-barrel");
    place(stageL + 72 * s, groundY, "pirate-bottle");
    const tableX = stageR - 74 * s;
    place(tableX - 46 * s, groundY, "pirate-chair");
    place(tableX + 46 * s, groundY, "pirate-chair", true);
    place(tableX, groundY, "pirate-table");
    place(tableX, groundY - 42 * s, "pirate-skull");
  }

  // Rock the deck props (they rotate about their base on the planks).
  private jiggleProps(intensity = 1): void {
    for (const p of this.deckProps) {
      this.tweens.killTweensOf(p);
      p.angle = 0;
      this.tweens.add({
        targets: p,
        angle: (Math.random() < 0.5 ? -1 : 1) * 5 * intensity,
        duration: 70,
        yoyo: true,
        repeat: 1,
        ease: "Sine.easeInOut",
        onComplete: () => {
          p.angle = 0;
        },
      });
    }
  }

  private dropBomb(): void {
    const s = this.layout.s;
    const x = this.layout.left + this.layout.safeW * (0.18 + Math.random() * 0.64);
    const bomb = this.add.sprite(x, this.groundY - 210 * s, "bomb-on").setOrigin(0.5, 1).setDepth(-3).setScale(s).play("bomb-on");
    this.tweens.add({
      targets: bomb,
      y: this.groundY,
      duration: 720,
      ease: "Quad.easeIn",
      onComplete: () => {
        bomb.play("bomb-explode");
        bomb.once("animationcomplete", () => bomb.destroy());
        this.cameras.main.shake(150, 0.004);
        this.jiggleProps(1);
      },
    });
  }

  private tryAttack(f: Fighter): void {
    if (this.intro || this.over) return;
    f.attack(this.time.now);
  }

  private blockDown(btn: { down: boolean } | undefined, key: Phaser.Input.Keyboard.Key | undefined): boolean {
    return !!btn?.down || !!key?.isDown;
  }

  private cpuThink(now: number): void {
    if (now > this.cpuNext) {
      this.cpuNext = now + 600 + Math.random() * 520;
      const dist = Math.abs(this.p1.x - this.p2.x);
      if (dist <= this.attackRange * 1.05 && Math.random() < 0.7) {
        this.p2.attack(now);
      } else if (Math.random() < 0.5) {
        this.cpuBlockUntil = now + 380 + Math.random() * 320;
      }
    }
    this.p2.setBlock(now < this.cpuBlockUntil, now);
  }

  update(time: number, delta: number): void {
    if (!this.p1) return;
    const dt = delta / 1000;
    const now = time;

    if (!this.intro && !this.over) {
      this.p1.setBlock(this.blockDown(this.block1, this.keyBlock1), now);
      if (this.twoPlayer) this.p2.setBlock(this.blockDown(this.block2, this.keyBlock2), now);
      else this.cpuThink(now);
    }

    this.p1.update(dt, now, this.p2);
    this.p2.update(dt, now, this.p1);

    if (!this.over) {
      if (this.p1.consumeHit(now)) this.resolve(this.p1, this.p2, now);
      if (this.p2.consumeHit(now)) this.resolve(this.p2, this.p1, now);
    }
  }

  private resolve(attacker: Fighter, defender: Fighter, now: number): void {
    const dist = Math.abs(attacker.x - defender.x);
    const facingOpp = (defender.x - attacker.x) * attacker.facing >= 0;
    if (dist > this.attackRange || !facingOpp || defender.koed) return;
    const result = defender.takeHit(now, 10, attacker.facing);
    if (result === "blocked") {
      this.spark(defender.sprite.x + attacker.facing * 30, defender.sprite.y - defender.sprite.displayHeight * 0.55, 0x6f93c4);
    } else if (result === "hit") {
      this.spark(defender.sprite.x, defender.sprite.y - defender.sprite.displayHeight * 0.55, 0xe0c060);
      this.cameras.main.shake(130, 0.005);
      this.jiggleProps(0.8);
      impact();
    }
    this.updateBars();
    if (defender.koed) this.endRound(attacker);
  }

  private endRound(winner: Fighter): void {
    if (this.over) return;
    this.over = true;
    const L = this.layout;
    // KO finisher: a bomb blast at the loser's feet.
    const loser = winner === this.p1 ? this.p2 : this.p1;
    const boom = this.add.sprite(loser.sprite.x, this.groundY, "bomb-explode").setOrigin(0.5, 1).setDepth(15).setScale(1.5 * L.s).play("bomb-explode");
    boom.once("animationcomplete", () => boom.destroy());
    this.cameras.main.shake(240, 0.008);
    this.jiggleProps(1.6);
    this.banner.setText("K.O.");
    this.banner.setColor("#a8483a");
    this.popBanner();
    const name = winner === this.p1 ? (this.twoPlayer ? "PLAYER 1" : "ARTHUR") : this.twoPlayer ? "PLAYER 2" : "RIVAL";
    this.time.delayedCall(900, () => {
      this.banner.setText(`${name}\nWINS!`);
      this.banner.setColor("#c8a24a");
      this.popBanner();
      this.showEndButtons(L);
    });
  }

  private endByTimeout(): void {
    if (this.over) return;
    this.over = true;
    const L = this.layout;
    const winner = this.p1.health > this.p2.health ? this.p1 : this.p2.health > this.p1.health ? this.p2 : null;
    if (!winner) {
      this.banner.setText("DRAW!");
    } else {
      const name = winner === this.p1 ? (this.twoPlayer ? "PLAYER 1" : "ARTHUR") : this.twoPlayer ? "PLAYER 2" : "RIVAL";
      this.banner.setText(`${name}\nWINS!`);
    }
    this.banner.setColor("#c8a24a");
    this.popBanner();
    this.showEndButtons(L);
  }

  private showEndButtons(L: typeof this.layout): void {
    const s = L.s;
    textButton(this, L.cx - 110 * s, L.cy + L.safeH * 0.16, "REMATCH", () =>
      this.scene.restart({ twoPlayer: this.twoPlayer }), { width: 200 * s, height: 70 * s, fontSize: 20 * s });
    textButton(this, L.cx + 110 * s, L.cy + L.safeH * 0.16, "BACK", () =>
      this.transitionTo(SCENES.title), { width: 200 * s, height: 70 * s, fontSize: 20 * s });
  }

  private popBanner(): void {
    this.banner.setScale(0.4);
    this.banner.setAlpha(1);
    this.tweens.add({ targets: this.banner, scale: 1, duration: 320, ease: "Back.easeOut" });
  }

  private spark(x: number, y: number, colour: number): void {
    for (let i = 0; i < 6; i++) {
      const star = this.add.image(x, y, TEXTURES.star).setScale(0.25).setDepth(25).setTint(colour);
      const a = (Math.PI * 2 * i) / 6;
      this.tweens.add({
        targets: star,
        x: x + Math.cos(a) * 50,
        y: y + Math.sin(a) * 50,
        alpha: 0,
        scale: 0.05,
        duration: 360,
        ease: "Cubic.easeOut",
        onComplete: () => star.destroy(),
      });
    }
  }

  private updateBars(): void {
    const L = this.layout;
    this.bars.clear();
    this.drawBar(L.left + this.barInset, this.barY - 10 * L.s, this.p1.health / 100, true);
    this.drawBar(L.right - this.barInset - this.barW, this.barY - 10 * L.s, this.p2.health / 100, false);
  }

  private drawBar(x: number, y: number, frac: number, fromLeft: boolean): void {
    const g = this.bars;
    const w = this.barW;
    const h = 22 * this.layout.s;
    g.fillStyle(PALETTE.black, 0.55);
    g.fillRoundedRect(x, y, w, h, 6);
    const iw = (w - 6) * Phaser.Math.Clamp(frac, 0, 1);
    const colour = frac > 0.4 ? PALETTE.highlight : frac > 0.2 ? PALETTE.gold : PALETTE.red;
    g.fillStyle(colour, 1);
    if (fromLeft) g.fillRoundedRect(x + 3, y + 3, iw, h - 6, 4);
    else g.fillRoundedRect(x + w - 3 - iw, y + 3, iw, h - 6, 4);
    g.lineStyle(3, PALETTE.gold, 0.85);
    g.strokeRoundedRect(x, y, w, h, 6);
  }
}
