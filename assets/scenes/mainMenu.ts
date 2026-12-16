import Phaser from "phaser";

export class MainMenuScene extends Phaser.Scene {
  constructor() {
    super("MainMenuScene");
  }

  create(): void {
    const { width, height } = this.scale;

    // Game title centered near the top
    this.add
      .text(width / 2, height * 0.3, "UFO: Unpaid Financial Obligations", {
        fontSize: "28px",
        color: "#ffffff",
        align: "center",
      })
      .setOrigin(0.5);

    // Play button container
    const buttonWidth = 180;
    const buttonHeight = 54;
    const buttonY = height * 0.58;

    const buttonBg = this.add
      .rectangle(width / 2, buttonY, buttonWidth, buttonHeight, 0x22c55e)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    const buttonLabel = this.add
      .text(width / 2, buttonY, "PLAY", {
        fontSize: "22px",
        color: "#08110c",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    // Hover & click feedback
    buttonBg.on("pointerover", () => {
      buttonBg.setFillStyle(0x4ade80);
      buttonLabel.setScale(1.05);
      buttonBg.setScale(1.05);
    });

    buttonBg.on("pointerout", () => {
      buttonBg.setFillStyle(0x22c55e);
      buttonLabel.setScale(1);
      buttonBg.setScale(1);
    });

    buttonBg.on("pointerdown", () => {
      this.scene.start("ArenaScene");
    });
  }
}
