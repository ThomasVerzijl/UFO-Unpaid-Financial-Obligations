import Phaser from "phaser";
import { MainMenuScene } from "./mainMenu";
import { ArenaScene } from "./arena";
export const gameConfig = {
  type: Phaser.AUTO,
  width: 1280,
  height: 720,
  world_Width: 2000,
  world_Height: 2000,
  physics: {
    default: "arcade",
    arcade: {
      gravity: { y: 0 },
      debug: false,
    },
  },
  pixelArt: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  parent: "game-container",
  backgroundColor: "#000000",
  scene: [MainMenuScene, ArenaScene],
};
