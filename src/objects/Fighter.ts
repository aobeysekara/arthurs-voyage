import type Phaser from "phaser";
import { approach } from "../core/duel";

export type HitResult = "hit" | "blocked" | "none";

interface FighterConfig {
  scale: number;
  gap: number;
  minX: number;
  maxX: number;
}

const STRIKE = 260;
const ATTACK_FPS = 20;
const RECOVERY = 640;

export class Fighter {
  readonly sprite: Phaser.GameObjects.Sprite;
  readonly facing: number;
  health = 100;
  koed = false;
  blocking = false;

  private recoil = 0;
  private stride = 0;
  private attackUntil = 0;
  private cooldownUntil = 0;
  private hitUntil = 0;
  private hitDue = 0;
  private currentAnim = "";
  private readonly shadow: Phaser.GameObjects.Ellipse;
  private readonly shield: Phaser.GameObjects.Image;

  constructor(
    scene: Phaser.Scene,
    public x: number,
    private readonly ground: number,
    private readonly char: "captain" | "kraken",
    private readonly cfg: FighterConfig,
  ) {
    this.facing = char === "captain" ? 1 : -1;
    const s = cfg.scale;
    this.shadow = scene.add.ellipse(x, ground, (char === "captain" ? 156 : 202) * s,
      21 * s, 0x1e0c1d, 0.64).setDepth(-1);
    this.sprite = scene.add.sprite(x, ground, `${char}-idle`)
      .setOrigin(0.5, 0.975).setScale(0.79 * s).setFlipX(this.facing < 0);
    this.shield = scene.add.image(x, ground, "duel-guard")
      .setDisplaySize(62 * s, 62 * s).setVisible(false).setDepth(4);
    this.play("idle");
  }

  private play(anim: string): void {
    const key = `${this.char}-${anim}`;
    if (this.currentAnim === key) return;
    this.currentAnim = key;
    this.sprite.play(anim === "attack" ? { key, frameRate: ATTACK_FPS } : key);
  }

  private canAct(now: number): boolean {
    return !this.koed && now >= this.hitUntil && now >= this.attackUntil;
  }

  recovery(now: number): number {
    return Math.max(0, this.cooldownUntil - now) / RECOVERY;
  }

  attack(now: number): void {
    if (!this.canAct(now) || now < this.cooldownUntil) return;
    this.attackUntil = now + STRIKE;
    this.cooldownUntil = now + RECOVERY;
    const impactFrame = this.char === "captain" ? 2 : 3;
    this.hitDue = now + impactFrame * 1000 / ATTACK_FPS;
    this.blocking = false;
    this.play("attack");
  }

  setBlock(on: boolean, now: number): void {
    this.blocking = on && this.canAct(now) && now >= this.cooldownUntil;
  }

  consumeHit(now: number): boolean {
    if (this.hitDue === 0 || now < this.hitDue) return false;
    this.hitDue = 0;
    return true;
  }

  takeHit(now: number, dmg: number, dir: number): HitResult {
    if (this.koed) return "none";
    const blocked = this.blocking;
    this.health = Math.max(0, this.health - (blocked ? 1 : dmg));
    this.koed = this.health === 0;
    this.recoil = dir * this.cfg.scale * (blocked ? 8 : 36);
    if (!blocked || this.koed) {
      this.hitUntil = now + 320;
      this.attackUntil = 0;
      this.hitDue = 0;
      this.blocking = false;
    }
    return blocked ? "blocked" : "hit";
  }

  update(dt: number, now: number, opponentX: number, over: boolean): void {
    const { scale, gap, minX, maxX } = this.cfg;
    const remaining = Math.abs(opponentX - this.x) - gap;
    const step = this.canAct(now) && !this.blocking && !over
      ? approach(remaining, scale, dt) : 0;
    const push = this.recoil * (1 - Math.exp(-14 * dt));
    this.recoil -= push;
    this.x = Math.max(minX, Math.min(maxX, this.x + step * this.facing + push));
    this.stride += step / (13 * scale);
    this.shadow.x = this.x;
    this.pose(now, step > 0 && remaining > 4 * scale);
  }

  private pose(now: number, moving: boolean): void {
    const s = this.cfg.scale;
    let offset = 0;
    let lift = 0;
    this.sprite.clearTint();
    if (this.koed) {
      this.play("dead");
    } else if (now < this.hitUntil) {
      this.play("hit");
      const progress = 1 - (this.hitUntil - now) / 320;
      lift = 9 * Math.sin(progress * Math.PI);
      if (progress < 0.36) this.sprite.setTint(0xff9587);
    } else if (now < this.attackUntil) {
      this.play("attack");
      const progress = 1 - (this.attackUntil - now) / STRIKE;
      offset = (this.char === "captain" ? 14 : 28) * Math.sin(progress * Math.PI);
    } else if (this.blocking) {
      this.play("idle");
      this.sprite.setTint(0xabdbff);
    } else {
      this.play(moving && this.char === "captain" ? "run" : "idle");
      if (moving) lift = 4 * Math.abs(Math.sin(this.stride));
    }
    this.sprite.setPosition(this.x + offset * this.facing * s, this.ground - lift * s);
    this.shield.setVisible(this.blocking)
      .setPosition(this.x + this.facing * 73 * s, this.ground - 86 * s);
  }
}
