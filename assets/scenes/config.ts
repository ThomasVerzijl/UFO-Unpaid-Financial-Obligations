import Phaser from "phaser";
import { MainMenuScene } from "./mainMenu";
export const gameConfig = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  parent: "game-container",
  backgroundColor: "#000000",
  scene: [MainMenuScene],
};
