import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  FORMATION_COLS,
  FORMATION_ROWS,
  FORMATION_PADDING_X,
  FORMATION_PADDING_Y,
  FORMATION_STEP_DOWN,
  BASE_FORMATION_SPEED,
  ENEMY_FIRE_MAX_INTERVAL,
  MAX_ENEMY_BULLETS_BASE,
  MAX_ENEMY_BULLETS_CAP,
  WAVE_SPEED_SCALE,
  WAVE_FIRE_SCALE,
  WAVE_MOVE_SPEED,
} from '../utils/constants.js';
import { createFormation, pickLevelPattern } from './levelPatterns.js';
import { createEnemyBullet } from '../entities/bullet.js';

export class WaveManager {
  constructor() {
    this.wave = 0;
    this.enemies = [];
    this.pattern = null;
    this.initialEnemyCount = 0;
    this.direction = 1;
    this.moveTimer = 0;
    this.moveInterval = 0.5;
    this.fireTimer = 0;
    this.fireInterval = 1.5;
    this.baseSpeed = BASE_FORMATION_SPEED;
    this.diveTimer = 0;
    this.dropTimer = 0;
    this.bobPhase = 0;
    this.centipedeDropCooldown = 0;
  }

  startWave(waveNumber) {
    this.wave = waveNumber;
    this.pattern = pickLevelPattern(waveNumber);
    this.enemies = createFormation(waveNumber, this.pattern);
    this.initialEnemyCount = this.enemies.length;
    this.direction = 1;
    this.moveTimer = 0;
    this.moveInterval = (this.pattern.behavior === 'centipede' ? 0.35 : 0.55) / WAVE_MOVE_SPEED;
    this.fireTimer = 1;
    this.fireInterval = ENEMY_FIRE_MAX_INTERVAL;
    this.baseSpeed = BASE_FORMATION_SPEED * (1 + (waveNumber - 1) * WAVE_SPEED_SCALE);
    this.diveTimer = 1.5;
    this.dropTimer = 2;
    this.bobPhase = 0;
    this.centipedeDropCooldown = 0;
    this.layoutFormation();
  }

  layoutFormation() {
    const alive = this.enemies.filter((e) => e.alive && e.mode === 'formation');
    if (alive.length === 0) return;

    const maxW = Math.max(...this.enemies.map((e) => e.width));
    const maxH = Math.max(...this.enemies.map((e) => e.height));
    const gapX = maxW + 10;
    const gapY = maxH + 8;

    for (const enemy of alive) {
      enemy.homeX = FORMATION_PADDING_X + enemy.gridX * gapX;
      enemy.homeY = FORMATION_PADDING_Y + enemy.gridY * gapY;
      enemy.x = enemy.homeX;
      enemy.y = enemy.homeY;
    }
  }

  get aliveEnemies() {
    return this.enemies.filter((e) => e.alive);
  }

  get formationEnemies() {
    return this.enemies.filter((e) => e.alive && e.mode === 'formation');
  }

  get speedMultiplier() {
    const remaining = this.aliveEnemies.length;
    return 1 + (this.initialEnemyCount - remaining) * 0.04;
  }

  get maxEnemyBullets() {
    return Math.min(
      MAX_ENEMY_BULLETS_CAP,
      MAX_ENEMY_BULLETS_BASE + Math.floor((this.wave - 1) / 2)
    );
  }

  update(dt, game, timeScale = 1) {
    const scaledDt = dt * timeScale;
    const alive = this.aliveEnemies;
    if (alive.length === 0) return;

    for (const enemy of alive) {
      enemy.update(scaledDt);
      this.updateEnemyMovement(enemy, scaledDt, game);
    }

    this.bobPhase += scaledDt;

    switch (this.pattern?.behavior) {
      case 'centipede':
        this.updateCentipedeFormation(scaledDt, game);
        break;
      case 'galaga':
        this.updateGalagaFormation(scaledDt, game);
        break;
      default:
        this.updateInvadersFormation(scaledDt, game);
    }

    this.fireTimer += scaledDt;
    const fireRate = this.fireInterval * (1 - (this.wave - 1) * WAVE_FIRE_SCALE);
    if (this.fireTimer >= Math.max(0.35, fireRate)) {
      this.fireTimer = 0;
      this.enemyFire(game);
    }
  }

  updateEnemyMovement(enemy, dt, game) {
    const prevX = enemy.x;

    if (enemy.mode === 'diving') {
      enemy.diveTime += dt;
      const t = Math.min(1, enemy.diveTime / enemy.diveDuration);
      const px = game.player.x + game.player.width / 2;
      enemy.x = enemy.diveStartX + (px - enemy.diveStartX) * t + Math.sin(t * Math.PI * 4) * 70 * (1 - t);
      enemy.y = enemy.diveStartY + t * t * (CANVAS_HEIGHT * 0.55);

      if (enemy.diveTime > 0.4 && enemy.diveTime - dt <= 0.4) {
        game.bullets.push(createEnemyBullet(enemy.centerX, enemy.y + enemy.height));
      }

      if (t >= 1 || enemy.y > CANVAS_HEIGHT) {
        enemy.mode = 'returning';
        enemy.diveTime = 0;
      }
    } else if (enemy.mode === 'returning') {
      enemy.diveTime += dt;
      const t = Math.min(1, enemy.diveTime / 1.2);
      enemy.x += (enemy.homeX - enemy.x) * dt * 3 * WAVE_MOVE_SPEED;
      enemy.y += (enemy.homeY - enemy.y) * dt * 3 * WAVE_MOVE_SPEED;
      if (t >= 1 || (Math.abs(enemy.x - enemy.homeX) < 2 && Math.abs(enemy.y - enemy.homeY) < 2)) {
        enemy.x = enemy.homeX;
        enemy.y = enemy.homeY;
        enemy.mode = 'formation';
        enemy.diveTime = 0;
      }
    } else if (enemy.mode === 'dropping') {
      enemy.y += enemy.dropSpeed * WAVE_MOVE_SPEED * dt;
      enemy.x += Math.sin(enemy.dropTime * 8) * 40 * WAVE_MOVE_SPEED * dt;
      enemy.dropTime += dt;

      if (enemy.dropTime > 0.5 && Math.floor(enemy.dropTime * 3) !== Math.floor((enemy.dropTime - dt) * 3)) {
        game.bullets.push(createEnemyBullet(enemy.centerX, enemy.y + enemy.height));
      }

      if (enemy.y > CANVAS_HEIGHT + 20) {
        enemy.alive = false;
      } else if (enemy.y + enemy.height >= game.player.y - 10) {
        game.playerHit();
        enemy.alive = false;
      }
    }

    enemy.trackFacing(enemy.x - prevX);
  }

  updateInvadersFormation(dt, game) {
    const formation = this.formationEnemies;
    if (formation.length === 0) return;

    this.moveTimer += dt;
    if (this.moveTimer >= this.moveInterval) {
      this.moveTimer = 0;
      this.stepHorizontalFormation(game, formation, 6);
    }
  }

  updateCentipedeFormation(dt, game) {
    const formation = this.formationEnemies;
    if (formation.length === 0) return;

    this.moveTimer += dt;
    if (this.moveTimer >= this.moveInterval) {
      this.moveTimer = 0;
      this.stepHorizontalFormation(game, formation, 8, FORMATION_STEP_DOWN * 0.7);
    }

    this.centipedeDropCooldown -= dt;
    if (this.centipedeDropCooldown <= 0 && formation.length > 0) {
      this.centipedeDropCooldown = 2.5 - this.wave * 0.08;
      const dropper = formation[Math.floor(Math.random() * formation.length)];
      dropper.mode = 'dropping';
      dropper.dropSpeed = 120 + this.wave * 8;
      dropper.dropTime = 0;
    }
  }

  updateGalagaFormation(dt, game) {
    const formation = this.formationEnemies;

    for (const enemy of formation) {
      enemy.x = enemy.homeX + Math.sin(this.bobPhase * 2 + enemy.gridX * 0.5) * 6;
      enemy.y = enemy.homeY + Math.cos(this.bobPhase * 1.5 + enemy.gridY * 0.4) * 5;
    }

    this.moveTimer += dt;
    if (this.moveTimer >= this.moveInterval * 1.4) {
      this.moveTimer = 0;
      const drift = this.direction * 3 * this.speedMultiplier * WAVE_MOVE_SPEED;
      for (const enemy of formation) {
        enemy.homeX += drift;
        enemy.x += drift;
        enemy.facing = this.direction;
      }
      const left = Math.min(...formation.map((e) => e.x));
      const right = Math.max(...formation.map((e) => e.x + e.width));
      if (left <= 15 || right >= CANVAS_WIDTH - 15) {
        this.direction *= -1;
      }
    }

    this.diveTimer -= dt;
    if (this.diveTimer <= 0 && formation.length > 0) {
      this.diveTimer = Math.max(0.8, 2.8 - this.wave * 0.12);
      const diver = formation[Math.floor(Math.random() * formation.length)];
      diver.mode = 'diving';
      diver.diveStartX = diver.x;
      diver.diveStartY = diver.y;
      diver.diveTime = 0;
      diver.diveDuration = (1.6 + Math.random() * 0.6) / WAVE_MOVE_SPEED;
    }
  }

  stepHorizontalFormation(game, formation, baseStep, stepDown = FORMATION_STEP_DOWN) {
    const step = baseStep * this.speedMultiplier * WAVE_MOVE_SPEED;
    const drop = stepDown * WAVE_MOVE_SPEED;

    for (const enemy of formation) {
      enemy.x += this.direction * step;
      enemy.homeX += this.direction * step;
      enemy.facing = this.direction;
    }

    let hitEdge = false;
    for (const enemy of formation) {
      if (enemy.x <= 10 || enemy.x + enemy.width >= CANVAS_WIDTH - 10) {
        hitEdge = true;
        break;
      }
    }

    if (hitEdge) {
      this.direction *= -1;
      for (const enemy of formation) {
        enemy.x += this.direction * step;
        enemy.homeX += this.direction * step;
        enemy.y += drop;
        enemy.homeY += drop;
        enemy.facing = this.direction;
        if (enemy.y + enemy.height >= game.player.y - 10) {
          game.playerHit();
        }
      }
    }
  }

  enemyFire(game) {
    const shooters = this.aliveEnemies.filter((e) => e.mode === 'formation' || e.mode === 'dropping');
    if (shooters.length === 0) return;

    const enemyBullets = game.bullets.filter((b) => b.alive && !b.fromPlayer);
    if (enemyBullets.length >= this.maxEnemyBullets) return;

    const shooter = shooters[Math.floor(Math.random() * shooters.length)];
    game.bullets.push(
      createEnemyBullet(shooter.centerX, shooter.y + shooter.height)
    );
  }
}
