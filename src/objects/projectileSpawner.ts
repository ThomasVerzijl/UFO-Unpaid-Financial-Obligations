import Phaser from "phaser";
import { Projectile, type ProjectileStats } from "./projectile";

export class ProjectileSpawner {
  public stats = {
    fireRate: 500,
    angle: 0,
  };

  private lastFiredAt = Number.NEGATIVE_INFINITY;
  private readonly scene: Phaser.Scene;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  fire(
    x: number,
    y: number,
    angleRad = this.stats.angle,
    projectileStats?: ProjectileStats,
  ): Projectile | null {
    const now = this.scene.time.now;
    if (now - this.lastFiredAt < this.stats.fireRate) {
      return null;
    }

    this.lastFiredAt = now;
    return new Projectile(this.scene, x, y, angleRad, projectileStats);
  }
}
