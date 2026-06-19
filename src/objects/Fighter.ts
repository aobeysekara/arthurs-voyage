import Phaser from "phaser";

export type HitResult = "hit" | "blocked" | "none";

export interface FighterConfig {
  scale: number;
  speed: number;
  gap: number;
  minGap: number;
  minX: number;
  maxX: number;
}

export class Fighter {
  readonly sprite: Phaser.GameObjects.Image;
  health = 100;
  facing: number;
  koed = false;
  blocking = false;

  private vx = 0;
  private attackUntil = 0;
  private cooldownUntil = 0;
  private hitUntil = 0;
  private hitDue = 0;
  private readonly base: number;
  private readonly cfg: FighterConfig;

  constructor(scene: Phaser.Scene, x: number, y: number, texture: string, facing: number, cfg: FighterConfig) {
    this.sprite = scene.add.image(x, y, texture).setOrigin(0.5, 1).setScale(cfg.scale);
    this.facing = facing;
    this.base = cfg.scale;
    this.cfg = cfg;
    this.sprite.setFlipX(facing < 0);
  }

  get x(): number {
    return this.sprite.x;
  }

  canAct(now: number): boolean {
    return !this.koed && now >= this.hitUntil && now >= this.attackUntil;
  }

  attack(now: number): boolean {
    if (!this.canAct(now) || now < this.cooldownUntil) return false;
    this.attackUntil = now + 260;
    this.cooldownUntil = now + 640;
    this.hitDue = now + 120;
    this.blocking = false;
    return true;
  }

  setBlock(on: boolean, now: number): void {
    this.blocking = on && this.canAct(now) && now >= this.cooldownUntil;
  }

  consumeHit(now: number): boolean {
    if (this.hitDue > 0 && now >= this.hitDue) {
      this.hitDue = 0;
      return true;
    }
    return false;
  }

  takeHit(now: number, dmg: number, dir: number): HitResult {
    if (this.koed) return "none";
    if (this.blocking) {
      this.health = Math.max(0, this.health - 1);
      this.vx = dir * this.cfg.speed * 0.7;
      return "blocked";
    }
    this.health = Math.max(0, this.health - dmg);
    this.hitUntil = now + 320;
    this.attackUntil = 0;
    this.hitDue = 0;
    this.vx = dir * this.cfg.speed * 1.7;
    if (this.health <= 0) this.koed = true;
    return "hit";
  }

  update(dt: number, now: number, opp: Fighter): void {
    if (!this.koed) this.facing = opp.x >= this.sprite.x ? 1 : -1;
    const dist = Math.abs(opp.x - this.sprite.x);
    if (this.koed || now < this.hitUntil) {
      this.vx *= 0.86;
    } else if (now < this.attackUntil || this.blocking) {
      this.vx = 0;
    } else {
      this.vx = dist > this.cfg.gap ? this.facing * this.cfg.speed : 0;
    }
    let nx = Phaser.Math.Clamp(this.sprite.x + this.vx * dt, this.cfg.minX, this.cfg.maxX);
    if (!this.koed && Math.abs(opp.x - nx) < this.cfg.minGap) {
      nx = Phaser.Math.Clamp(opp.x - this.facing * this.cfg.minGap, this.cfg.minX, this.cfg.maxX);
    }
    this.sprite.x = nx;
    this.applyPose(now);
  }

  private applyPose(now: number): void {
    const b = this.base;
    let angle = 0;
    let sx = b;
    let sy = b;
    let tint: number | null = null;
    if (this.koed) {
      angle = this.facing * 82;
    } else if (now < this.hitUntil) {
      angle = -this.facing * 16;
      tint = 0xc24a3a;
    } else if (now < this.attackUntil) {
      angle = this.facing * 14;
    } else if (this.blocking) {
      sx = b * 1.06;
      sy = b * 0.86;
      tint = 0x6f93c4;
    }
    this.sprite.setFlipX(this.facing < 0);
    this.sprite.setScale(sx, sy);
    this.sprite.setAngle(angle);
    if (tint === null) this.sprite.clearTint();
    else this.sprite.setTint(tint);
  }
}
