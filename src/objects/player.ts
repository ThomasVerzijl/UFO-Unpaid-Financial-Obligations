import Phaser from "phaser";
import { ProjectileSpawner } from "./projectileSpawner";
import type { Projectile } from "./projectile";

export class Player extends Phaser.Physics.Arcade.Sprite {
  public readonly projectileSpawner: ProjectileSpawner;

  stats = {
    speed: 500,
    damage: 10,
    health: 100,
    maxHealth: 100,
  };
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, "player");
    this.setScale(6);
    1;

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setCollideWorldBounds(true);
    this.setPushable(false);
    this.projectileSpawner = new ProjectileSpawner(scene);
  }
  shoot(angleRad = this.projectileSpawner.stats.angle): Projectile | null {
    return this.projectileSpawner.fire(this.x, this.y, angleRad, {
      damage: this.stats.damage,
    });
  }
  move(horizontal: number, vertical: number): void {
    if (horizontal !== 0 || vertical !== 0) {
      this.projectileSpawner.stats.angle = Math.atan2(vertical, horizontal);
    }

    const length = Math.hypot(horizontal, vertical) || 1;

    this.setVelocity(
      (horizontal / length) * this.stats.speed,
      (vertical / length) * this.stats.speed,
    );
  }
  hurt(damage: number) {
    if (this.stats.health <= 0) {
      return;
    }

    this.stats.health = Math.max(0, this.stats.health - damage);
    if (this.stats.health === 0) {
      console.log("gameover");
    }
  }
  heal(healAmount: number) {
    this.stats.health = Math.min(
      this.stats.maxHealth,
      this.stats.health + healAmount,
    );
  }
}
