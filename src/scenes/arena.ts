import Phaser from "phaser";
import { Player } from "../objects/player";
import { HealthBar } from "../objects/healthbar";

export class ArenaScene extends Phaser.Scene {
  private player!: Player;
  private healthBar!: HealthBar;
  private healZone!: Phaser.GameObjects.Rectangle;
  private damageZone!: Phaser.GameObjects.Rectangle;
  private readonly healPerSecond = 20;
  private readonly damagePerSecond = 10;
  private readonly worldWidth = 2000;
  private readonly worldHeight = 2000;
  private wasd!: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
  };
  private arrows!: Phaser.Types.Input.Keyboard.CursorKeys;

  constructor() {
    super("ArenaScene");
  }
  preload() {
    this.load.image("marsTile", "/pixels/marstile.png");
    this.load.image("player", "/pixels/player.png");
    this.load.image("projectile", "/pixels/bullet.png");
  }
  create() {
    const keyboard = this.input.keyboard!;
    this.arrows = keyboard.createCursorKeys();
    this.wasd = {
      up: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      down: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      left: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right: keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    };

    this.add
      .tileSprite(0, 0, this.worldWidth, this.worldHeight, "marsTile")
      .setOrigin(0, 0);

    this.physics.world.setBounds(0, 0, this.worldWidth, this.worldHeight);
    this.cameras.main.setBounds(0, 0, this.worldWidth, this.worldHeight);

    this.healZone = this.add
      .rectangle(100, 100, 100, 100, 0x00ff00)
      .setAlpha(0.4);
    this.damageZone = this.add
      .rectangle(500, 100, 100, 100, 0xff0000)
      .setAlpha(0.4);

    //player
    this.player = new Player(this, 1000, 300);
    //health bar
    this.healthBar = new HealthBar(this, 500, 10, 500, 18);
    //camera
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
  }
  update(_time: number, delta: number) {
    //movement
    const horizontal =
      Number(this.wasd.right.isDown || this.arrows.right.isDown) -
      Number(this.wasd.left.isDown || this.arrows.left.isDown);
    const vertical =
      Number(this.wasd.down.isDown || this.arrows.down.isDown) -
      Number(this.wasd.up.isDown || this.arrows.up.isDown);

    this.player.move(horizontal, vertical);
    this.player.shoot();

    const playerBounds = this.player.getBounds();
    const elapsedSeconds = delta / 1000;

    //heal damage zones temp
    if (
      Phaser.Geom.Intersects.RectangleToRectangle(
        playerBounds,
        this.healZone.getBounds(),
      )
    ) {
      this.player.heal(this.healPerSecond * elapsedSeconds);
    }

    if (
      Phaser.Geom.Intersects.RectangleToRectangle(
        playerBounds,
        this.damageZone.getBounds(),
      )
    ) {
      this.player.hurt(this.damagePerSecond * elapsedSeconds);
    }
    this.healthBar.update(
      this.player.stats.health,
      this.player.stats.maxHealth,
    );
    console.log(this.player.stats.health);
  }
}
