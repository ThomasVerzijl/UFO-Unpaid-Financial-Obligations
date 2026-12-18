import Phaser from "phaser";
import { Player } from "../objects/player";
import { HealthBar } from "../objects/healthbar";
import { Melee, type EnemyConfig } from "../objects/monster";

export class ArenaScene extends Phaser.Scene {
  private player!: Player;
  private meleeEnemies: Melee[] = [];
  private monsterGroup!: Phaser.Physics.Arcade.Group;
  private healthBar!: HealthBar;
  private fpsText!: Phaser.GameObjects.Text;
  private fpsElapsedMs = 0;
  private fpsFrameCount = 0;
  private healZone!: Phaser.GameObjects.Rectangle;
  private damageZone!: Phaser.GameObjects.Rectangle;
  private readonly healPerSecond = 20;
  private readonly damagePerSecond = 10;
  private readonly worldWidth = 20000;
  private readonly worldHeight = 20000;
  private readonly stressTestEnemyCount = 1000;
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
    this.load.image("marsCrack", "/pixels/marscrack.png");
    this.load.image("marsCrater", "/pixels/marstile_crator.png");
    this.load.image("player", "/pixels/player.png");
    this.load.image("enemyTemp", "/pixels/enemy_temp.png");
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
      .setOrigin(0, 0)
      .setTileScale(5);
    this.createRandomGroundTiles();

    this.physics.world.setBounds(0, 0, this.worldWidth, this.worldHeight);
    this.cameras.main.setBounds(0, 0, this.worldWidth, this.worldHeight);

    this.healZone = this.add
      .rectangle(100, 100, 100, 100, 0x00ff00)
      .setAlpha(0.4);
    this.damageZone = this.add
      .rectangle(500, 100, 100, 100, 0xff0000)
      .setAlpha(0.4);

    //player
    this.player = new Player(this, 1500, 1500);

    //enemy
    const testMeleeConfig: EnemyConfig = {
      texture: "enemyTemp",
      health: 100,
      speed: 200,
      damage: 10,
      type: "melee",
      range: 100,
    };
    this.meleeEnemies = Array.from(
      { length: this.stressTestEnemyCount },
      () => {
        const angle = Math.random() * Math.PI * 2;
        const distance = Phaser.Math.Between(250, 1200);
        const x = this.player.x + Math.cos(angle) * distance;
        const y = this.player.y + Math.sin(angle) * distance;
        return new Melee(this, x, y, testMeleeConfig);
      },
    );
    this.monsterGroup = this.physics.add.group();
    this.monsterGroup.addMultiple(this.meleeEnemies);
    // this.physics.add.collider(this.monsterGroup, this.monsterGroup);
    this.physics.add.collider(
      this.player,
      this.monsterGroup,
      (_player, enemy) => {
        if (enemy instanceof Melee) {
          enemy.setPushable(false);
        }
      },
      (_player, enemy) => {
        if (!(enemy instanceof Melee)) {
          return false;
        }

        enemy.setPushable(true);
        return true;
      },
    );
    //health bar
    this.healthBar = new HealthBar(this, 390, 10, 500, 18);
    this.fpsText = this.add
      .text(10, 10, "FPS: --", {
        fontSize: "14px",
        color: "#00ff00",
        backgroundColor: "#000000",
        padding: { x: 6, y: 4 },
      })
      .setScrollFactor(0)
      .setDepth(9999);
    //camera
    this.cameras.main.startFollow(this.player, true, 0.3, 0.3);
  }

  private createRandomGroundTiles(): void {
    const sourceTileWidth = 32;
    const sourceTileHeight = 32;
    const targetTileScale = 5;
    const columns = Math.ceil(
      this.worldWidth / (sourceTileWidth * targetTileScale),
    );
    const rows = Math.ceil(
      this.worldHeight / (sourceTileHeight * targetTileScale),
    );
    const tileWidth = this.worldWidth / columns;
    const tileHeight = this.worldHeight / rows;
    const normalScale = Math.min(
      tileWidth / sourceTileWidth,
      tileHeight / sourceTileHeight,
    );
    const rotatedScale = Math.min(
      tileWidth / sourceTileHeight,
      tileHeight / sourceTileWidth,
    );
    const craterCandidates: { row: number; column: number }[] = [];

    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        if (Math.random() < 0.08) {
          craterCandidates.push({ row, column });
        }
      }
    }

    for (let index = craterCandidates.length - 1; index > 0; index--) {
      const swapIndex = Phaser.Math.Between(0, index);
      [craterCandidates[index], craterCandidates[swapIndex]] = [
        craterCandidates[swapIndex],
        craterCandidates[index],
      ];
    }

    const craterCells: { row: number; column: number }[] = [];
    for (const candidate of craterCandidates) {
      const spacedFromExisting = craterCells.every(
        (existing) =>
          Math.hypot(
            candidate.column - existing.column,
            candidate.row - existing.row,
          ) >= 2.5,
      );

      if (spacedFromExisting) {
        craterCells.push(candidate);
      }
    }

    const craterCellIndexes = new Set(
      craterCells.map((cell) => cell.row * columns + cell.column),
    );
    const craterPositions: { x: number; y: number }[] = [];

    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const x = column * tileWidth;
        const y = row * tileHeight;
        const tileX = x + tileWidth / 2;
        const tileY = y + tileHeight / 2;

        if (craterCellIndexes.has(row * columns + column)) {
          craterPositions.push({ x: tileX, y: tileY });
          continue;
        }

        const texture = Math.random() < 0.02 ? "marsCrack" : "marsTile";
        const angle = Phaser.Math.Between(0, 3) * 90;

        this.add
          .image(tileX, tileY, texture)
          .setScale(angle % 180 === 0 ? normalScale : rotatedScale)
          .setAngle(angle);
      }
    }

    for (const position of craterPositions) {
      this.add
        .image(position.x, position.y, "marsCrater")
        .setScale(normalScale);
    }
  }

  private updateMeleeEnemies(delta: number): void {
    const cellSize = this.meleeEnemies.reduce(
      (size, enemy) => Math.max(size, enemy.displayWidth + 8),
      1,
    );
    const grid = new Map<string, Melee[]>();
    const getCellKey = (column: number, row: number) => `${column},${row}`;

    for (const enemy of this.meleeEnemies) {
      if (!enemy.active) {
        continue;
      }

      const column = Math.floor(enemy.x / cellSize);
      const row = Math.floor(enemy.y / cellSize);
      const key = getCellKey(column, row);
      const cell = grid.get(key) ?? [];
      cell.push(enemy);
      grid.set(key, cell);
    }

    for (const enemy of this.meleeEnemies) {
      if (!enemy.active) {
        continue;
      }

      const column = Math.floor(enemy.x / cellSize);
      const row = Math.floor(enemy.y / cellSize);
      const nearbyEnemies: Melee[] = [];

      for (let nearbyRow = row - 1; nearbyRow <= row + 1; nearbyRow++) {
        for (
          let nearbyColumn = column - 1;
          nearbyColumn <= column + 1;
          nearbyColumn++
        ) {
          const cell = grid.get(getCellKey(nearbyColumn, nearbyRow));
          if (cell) {
            nearbyEnemies.push(...cell);
          }
        }
      }

      enemy.updateAI(this.player, delta, nearbyEnemies);
    }
  }

  update(_time: number, delta: number) {
    this.fpsElapsedMs += delta;
    this.fpsFrameCount++;
    if (this.fpsElapsedMs >= 500) {
      const fps = (this.fpsFrameCount * 1000) / this.fpsElapsedMs;
      const averageFrameMs = this.fpsElapsedMs / this.fpsFrameCount;
      this.fpsText.setText(
        `FPS: ${fps.toFixed(0)} (${averageFrameMs.toFixed(1)} ms)`,
      );
      this.fpsElapsedMs = 0;
      this.fpsFrameCount = 0;
    }

    //movement
    const horizontal =
      Number(this.wasd.right.isDown || this.arrows.right.isDown) -
      Number(this.wasd.left.isDown || this.arrows.left.isDown);
    const vertical =
      Number(this.wasd.down.isDown || this.arrows.down.isDown) -
      Number(this.wasd.up.isDown || this.arrows.up.isDown);
    //player movement and shooting
    this.player.move(horizontal, vertical);
    this.player.shoot();

    //enemy movement and attack
    this.updateMeleeEnemies(delta);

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
