import Phaser from "phaser";
import { SCENES, TEXTURES } from "../config";
import { duelSpacing } from "../core/duel";
import { impact } from "../native/feedback";
import { Fighter } from "../objects/Fighter";
import { DuelHud } from "../ui/duelHud";
import { holdButton, iconButton, pixelText, textButton, type HoldButton } from "../ui/widgets";
import { SeaScene } from "./SeaScene";

interface FightData {
  twoPlayer?: boolean;
}

interface Controls {
  attack: HoldButton;
  guard: HoldButton;
  keyGuard?: Phaser.Input.Keyboard.Key;
}

export class FightScene extends SeaScene {
  private twoPlayer = false;
  private p1!: Fighter;
  private p2!: Fighter;
  private hud!: DuelHud;
  private banner!: Phaser.GameObjects.Text;
  private modeButton!: Phaser.GameObjects.Container;
  private recovery!: Phaser.GameObjects.Graphics;
  private left!: Controls;
  private right?: Controls;
  private spacing!: ReturnType<typeof duelSpacing>;
  private groundY = 0;
  private intro = true;
  private over = false;
  private timeLeft = 60;
  private cpuNext = 0;
  private cpuBlockUntil = 0;

  constructor() {
    super(SCENES.fight);
  }

  init(data: FightData): void {
    this.twoPlayer = !!data?.twoPlayer;
  }

  protected buildBackdrop(): void {
    const { w, h } = this.layout;
    this.add.image(w / 2, h / 2, "duel-sunset").setDisplaySize(w, h).setDepth(-10);
  }

  protected buildContent(): void {
    const L = this.layout;
    this.intro = true;
    this.over = false;
    this.timeLeft = 60;
    this.cpuNext = 0;
    this.cpuBlockUntil = 0;

    this.spacing = duelSpacing(L.safeW, L.safeH);
    const { scale: s, limit, gap } = this.spacing;
    this.groundY = L.h * 0.775;
    const cfg = { scale: s, gap, minX: L.cx - limit, maxX: L.cx + limit };
    this.p1 = new Fighter(this, cfg.minX, this.groundY, "captain", cfg);
    this.p2 = new Fighter(this, cfg.maxX, this.groundY, "kraken", cfg);
    this.hud = new DuelHud(this, L, s, this.twoPlayer);
    iconButton(this, L.left + 34 * s, L.top + 40 * s, TEXTURES.iconBack,
      () => this.transitionTo(SCENES.title), 58 * s);

    this.left = this.controls(this.p1);
    this.right = this.twoPlayer ? this.controls(this.p2) : undefined;
    this.recovery = this.add.graphics().setDepth(10);
    this.modeButton = textButton(this,
      this.twoPlayer ? L.cx : L.right - 98 * s,
      L.bottom - (this.twoPlayer ? 27 : 42) * s,
      this.twoPlayer ? "VS CPU" : "2 PLAYER",
      () => this.scene.restart({ twoPlayer: !this.twoPlayer }),
      { width: 196 * s, height: 54 * s, fontSize: 16 * s },
    );
    this.banner = pixelText(this, L.cx, L.top + L.safeH * 0.272, "READY", 39 * s, "#fff3c6")
      .setDepth(30);
    this.time.delayedCall(700, () => this.popBanner("FIGHT!", "#ffdb54"));
    this.time.delayedCall(1500, () => {
      this.intro = false;
      this.banner.setText("");
      this.startTimer();
    });
  }

  private controls(fighter: Fighter): Controls {
    const { attackInset, guardInset, radius } = this.spacing;
    const side = fighter.facing;
    const edge = side === 1 ? this.layout.left : this.layout.right;
    const y = this.layout.bottom - radius;
    const strike = () => {
      if (!this.intro && !this.over) fighter.attack(this.time.now);
    };
    const attack = holdButton(this, edge + side * attackInset, y, "duel-attack", radius * 2, strike);
    const guard = holdButton(this, edge + side * guardInset, y, "duel-guard", radius * 2);
    const kb = this.input.keyboard;
    kb?.addKey(side === 1 ? "F" : "K").on("down", strike);
    return { attack, guard, keyGuard: kb?.addKey(side === 1 ? "S" : "L") };
  }

  private startTimer(): void {
    this.time.addEvent({
      delay: 1000,
      repeat: 59,
      callback: () => {
        if (this.over) return;
        this.timeLeft -= 1;
        this.hud.timer.setText(String(this.timeLeft));
        if (this.timeLeft <= 10) this.hud.timer.setColor("#ffb681");
        if (this.timeLeft === 0) {
          const lead = this.p1.health - this.p2.health;
          this.endRound(lead > 0 ? this.p1 : lead < 0 ? this.p2 : null);
        }
      },
    });
  }

  private readControls(fighter: Fighter, controls: Controls, now: number): void {
    fighter.setBlock(controls.guard.down || !!controls.keyGuard?.isDown, now);
    const button = controls.attack.container;
    const fraction = fighter.recovery(now);
    button.setAlpha(fraction > 0 ? 0.58 : 1);
    if (fraction > 0) {
      const start = -Math.PI / 2;
      this.recovery.lineStyle(4 * this.spacing.scale, 0xffed92)
        .beginPath().arc(button.x, button.y, this.spacing.radius, start, start + fraction * Math.PI * 2)
        .strokePath();
    }
  }

  private cpuThink(now: number): void {
    if (now > this.cpuNext) {
      this.cpuNext = now + 600 + Math.random() * 520;
      if (this.p2.x - this.p1.x <= this.spacing.gap * 1.16 && Math.random() < 0.7) {
        this.p2.attack(now);
      } else if (Math.random() < 0.5) {
        this.cpuBlockUntil = now + 380 + Math.random() * 320;
      }
    }
    this.p2.setBlock(now < this.cpuBlockUntil, now);
  }

  update(time: number, delta: number): void {
    const dt = delta / 1000;
    if (!this.intro && !this.over) {
      this.recovery.clear();
      this.readControls(this.p1, this.left, time);
      if (this.right) this.readControls(this.p2, this.right, time);
      else this.cpuThink(time);
    }
    const leftX = this.p1.x;
    this.p1.update(dt, time, this.p2.x, this.over);
    this.p2.update(dt, time, leftX, this.over);

    if (this.over) return;
    if (this.p1.consumeHit(time)) this.resolve(this.p1, this.p2, time);
    if (this.p2.consumeHit(time)) this.resolve(this.p2, this.p1, time);
  }

  private resolve(attacker: Fighter, defender: Fighter, now: number): void {
    if (this.p2.x - this.p1.x > this.spacing.gap * 1.16) return;
    const result = defender.takeHit(now, 10, attacker.facing);
    const blocked = result === "blocked";
    const s = this.spacing.scale;
    const reach = blocked ? 73 : defender === this.p2 ? 85 : 58;
    this.spark(defender.x + defender.facing * reach * s, this.groundY - (blocked ? 86 : 104) * s, blocked);
    if (!blocked) {
      this.cameras.main.shake(80, 0.002);
      impact();
    }
    this.hud.update(this.p1.health, this.p2.health);
    if (defender.koed) this.endRound(attacker);
  }

  private endRound(winner: Fighter | null): void {
    this.over = true;
    this.recovery.clear();
    this.modeButton.disableInteractive().setVisible(false);
    for (const controls of [this.left, this.right]) {
      controls?.attack.container.disableInteractive().setVisible(false);
      controls?.guard.container.disableInteractive().setVisible(false);
    }
    const loser = winner === this.p1 ? this.p2 : this.p1;
    const s = this.spacing.scale;
    if (loser.koed) {
      const boom = this.add.sprite(loser.x, this.groundY, "bomb-explode").setOrigin(0.5, 1)
        .setDepth(15).setScale(1.5 * s).play("bomb-explode");
      boom.once("animationcomplete", () => boom.destroy());
      this.popBanner("K.O.", "#ffb681");
    }
    this.time.delayedCall(loser.koed ? 900 : 0, () => {
      const names = this.twoPlayer ? ["PLAYER 1", "PLAYER 2"] : ["ARTHUR", "KRAKEN"];
      const name = names[winner === this.p1 ? 0 : 1];
      this.banner.setFontSize(Math.round(30 * s));
      this.popBanner(winner ? `${name} WINS!` : "DRAW!", "#ffe589");
      const { cx, bottom } = this.layout;
      const y = bottom - 30 * s;
      const options = { width: 222 * s, height: 59 * s, fontSize: 18 * s };
      textButton(this, cx - 135 * s, y, "REMATCH",
        () => this.scene.restart({ twoPlayer: this.twoPlayer }), { ...options, primary: true });
      textButton(this, cx + 135 * s, y, "BACK", () => this.transitionTo(SCENES.title), options);
    });
  }

  private popBanner(text: string, colour: string): void {
    this.banner.setText(text).setColor(colour).setScale(0.4);
    this.tweens.add({ targets: this.banner, scale: 1, duration: 280, ease: "Back.easeOut" });
  }

  private spark(x: number, y: number, blocked: boolean): void {
    const s = this.spacing.scale;
    const colour = blocked ? 0x76efff : 0xffcf26;
    const flare = this.add.star(x, y, 8, 6 * s, 26 * s, 0xfff9da).setStrokeStyle(3 * s, colour)
      .setDepth(24);
    this.tweens.add({ targets: flare, scale: 0.2, alpha: 0, duration: 180, onComplete: () => flare.destroy() });
    for (let i = 0; i < 8; i++) {
      const angle = (i + 0.5) * Math.PI / 4;
      const distance = (i % 2 ? 45 : 65) * s;
      const spark = this.add.rectangle(x, y, 18 * s, 4 * s, colour).setRotation(angle).setDepth(25);
      this.tweens.add({
        targets: spark,
        x: x + Math.cos(angle) * distance,
        y: y + Math.sin(angle) * distance,
        alpha: 0,
        scale: 0.25,
        duration: 280,
        ease: "Quad.easeOut",
        onComplete: () => spark.destroy(),
      });
    }
  }
}
