import Phaser from "phaser";

export interface ProjectileStats {
  velocity?: number;
  damage?: number;
  lifespanMS?: number;
}

export class Projectile extends Phaser.Physics.Arcade.Sprite {
  public stats = {
    velocity: 1000,
    damage: 10,
    lifespanMS: 1000,
  };

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    angleRad = 0,
    customStats?: ProjectileStats,
  ) {
    super(scene, x, y, "projectile");

    if (customStats) {
      this.stats = { ...this.stats, ...customStats };
    }

    scene.add.existing(this);
    scene.physics.add.existing(this);

    const vx = Math.cos(angleRad) * this.stats.velocity;
    const vy = Math.sin(angleRad) * this.stats.velocity;

    this.setVelocity(vx, vy);
    this.setScale(3);
    this.setRotation(angleRad + Math.PI / 2);
  }

  protected preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);

    this.stats.lifespanMS -= delta;
    if (this.stats.lifespanMS <= 0) {
      this.destroy();
    }
  }
}
