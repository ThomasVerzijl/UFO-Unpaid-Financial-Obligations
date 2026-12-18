import Phaser from "phaser";
import type { Player } from "./player";

export interface EnemyConfig {
  texture: string;
  health: number;
  speed: number;
  damage: number;
  distance?: number;
  type: string;
  range: number;
}

export class Enemy extends Phaser.Physics.Arcade.Sprite {
  public readonly stats: Pick<
    EnemyConfig,
    "health" | "speed" | "damage" | "type" | "distance" | "range"
  >;

  constructor(scene: Phaser.Scene, x: number, y: number, config: EnemyConfig) {
    super(scene, x, y, config.texture);

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setCollideWorldBounds(true);
    this.setPushable(false);

    this.stats = {
      health: config.health,
      speed: config.speed,
      damage: config.damage,
      type: config.type,
      distance: config.distance,
      range: config.range,
    };
  }
  takeDamage(damage: number) {
    this.stats.health = Math.max(0, this.stats.health - damage);
    if (this.stats.health === 0) {
      this.destroy();
    }
  }
}
export class Melee extends Enemy {
  private cooldownRemainingMs = 0;
  private readonly attackCooldownMs = 1000;

  constructor(scene: Phaser.Scene, x: number, y: number, config: EnemyConfig) {
    super(scene, x, y, config);
    this.setScale(9);
  }

  updateAI(
    target: Player,
    delta: number,
    otherEnemies: readonly Melee[] = [],
  ): void {
    this.cooldownRemainingMs = Math.max(0, this.cooldownRemainingMs - delta);

    const targetX = target.x - this.x;
    const targetY = target.y - this.y;
    const distance = Math.hypot(targetX, targetY);
    let directionX = targetX / (distance || 1);
    let directionY = targetY / (distance || 1);

    const separationDistance = this.displayWidth + 8;
    for (const other of otherEnemies) {
      if (other === this) {
        continue;
      }

      const offsetX = this.x - other.x;
      const offsetY = this.y - other.y;
      const otherDistance = Math.hypot(offsetX, offsetY);

      if (otherDistance > 0 && otherDistance < separationDistance) {
        const strength = (separationDistance - otherDistance) / separationDistance;
        directionX += (offsetX / otherDistance) * strength * 1.5;
        directionY += (offsetY / otherDistance) * strength * 1.5;
      }
    }

    const directionLength = Math.hypot(directionX, directionY) || 1;
    this.setVelocity(
      (directionX / directionLength) * this.stats.speed,
      (directionY / directionLength) * this.stats.speed,
    );

    if (distance <= this.stats.range && this.cooldownRemainingMs === 0) {
      target.hurt(this.stats.damage);
      this.cooldownRemainingMs = this.attackCooldownMs;
    }
  }
}
