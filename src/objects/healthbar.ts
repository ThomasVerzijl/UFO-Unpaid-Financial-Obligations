import Phaser from "phaser";

export class HealthBar {
  private bgRect: Phaser.GameObjects.Rectangle;
  private fillRect: Phaser.GameObjects.Rectangle;
  private maxWidth: number;
  private height: number;
  private x: number;
  private y: number;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    width = 200,
    height = 18,
    fixedToCamera = true,
  ) {
    this.x = x;
    this.y = y;
    this.maxWidth = width;
    this.height = height;

    // Background rectangle (left-aligned using origin 0, 0)
    this.bgRect = scene.add
      .rectangle(x, y, width, height, 0x1e1e1e)
      .setOrigin(0, 0)
      .setDepth(100);

    // Remaining health rectangle (green)
    this.fillRect = scene.add
      .rectangle(x, y, width, height, 0x2ecc71)
      .setOrigin(0, 0)
      .setDepth(101);

    if (fixedToCamera) {
      this.bgRect.setScrollFactor(0);
      this.fillRect.setScrollFactor(0);
    }
  }

  update(current: number, max: number, x = this.x, y = this.y) {
    const ratio = Phaser.Math.Clamp(max > 0 ? current / max : 0, 0, 1);

    this.x = x;
    this.y = y;

    this.bgRect.setPosition(x, y);
    this.fillRect.setPosition(x, y);
    this.fillRect.setSize(this.maxWidth * ratio, this.height);
    this.fillRect.setVisible(ratio > 0);
  }

  destroy() {
    this.bgRect.destroy();
    this.fillRect.destroy();
  }
}
