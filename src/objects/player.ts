import Phaser from "phaser";

export class Player extends Phaser.Physics.Arcade.Sprite {
  stats = {
    speed: 500,
    damage: 10,
    health: 100,
    maxHealth: 100,
  };
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, "player");
    this.setScale(6);

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.body.setCollideWorldBounds(true);
  }
  move(horizontal: number, vertical: number): void {
    const length = Math.hypot(horizontal, vertical) || 1;

    this.body.setVelocity(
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
