import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  COMBO_WINDOW,
  COMBO_MAX,
  WAVE_TRANSITION_TIME,
  BOSS_INTRO_TIME,
  BOSS_EXPLOSION_TIME,
  BOSS_POINTS,
  POWERUP_FALL_SPEED,
  PICKUP_RISK_BONUS_TIME,
  PICKUP_RISK_BONUS_POINTS,
} from './utils/constants.js';
import { loadAssets } from './utils/assets.js';
import { isHighScore, saveHighScore } from './utils/storage.js';
import { initInput, getMovement, wantsFire, wantsPause, clearJustPressed, wasPressed } from './input.js';
import { Player } from './entities/player.js';
import { createPlayerBullet } from './entities/bullet.js';
import { Pickup } from './entities/pickup.js';
import { aabb, isOffScreen } from './systems/collision.js';
import { WaveManager } from './systems/waves.js';
import { createBoss } from './entities/boss.js';
import { PowerupManager, rollPowerupType } from './systems/powerups.js';
import { ParticleSystem } from './systems/particles.js';
import { drawHUD, drawWaveBanner, drawFlash } from './ui/hud.js';
import {
  drawMainMenu,
  drawGameOver,
  drawPause,
  drawLoading,
  drawBackground,
  setupMenuButtons,
  setupGameOverButtons,
  handleMenuClick,
} from './ui/menus.js';

class Game {
  constructor(canvas, assets) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.assets = assets;
    this.state = 'menu';
    this.player = new Player();
    this.waves = new WaveManager();
    this.powerups = new PowerupManager();
    this.particles = new ParticleSystem();
    this.bullets = [];
    this.pickups = [];
    this.pickupQueue = [];
    this.score = 0;
    this.wave = 0;
    this.combo = 1;
    this.comboTimer = 0;
    this.lastKillTime = 0;
    this.waveTransitionTimer = 0;
    this.waveBannerText = '';
    this.waveBannerSubtext = '';
    this.boss = null;
    this.bossExplosionTimer = 0;
    this.screenShake = 0;
    this.flashAlpha = 0;
    this.flashColor = '#fff';
    this.newHighScore = false;
    this.paused = false;
    this.lastTime = 0;

    this.resize();
    window.addEventListener('resize', () => this.resize());

    canvas.addEventListener('click', (e) => this.handleClick(e));

    setupMenuButtons(canvas, () => this.startGame());
  }

  resize() {
    const scale = Math.min(
      window.innerWidth / CANVAS_WIDTH,
      window.innerHeight / CANVAS_HEIGHT
    );
    this.canvas.width = CANVAS_WIDTH;
    this.canvas.height = CANVAS_HEIGHT;
    this.canvas.style.width = `${CANVAS_WIDTH * scale}px`;
    this.canvas.style.height = `${CANVAS_HEIGHT * scale}px`;
    this.scale = scale;
  }

  handleClick(e) {
    const rect = this.canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (CANVAS_WIDTH / rect.width);
    const y = (e.clientY - rect.top) * (CANVAS_HEIGHT / rect.height);

    if (this.state === 'menu' || this.state === 'gameOver') {
      handleMenuClick(x, y);
    }
  }

  startGame() {
    this.state = 'playing';
    this.paused = false;
    this.score = 0;
    this.wave = 0;
    this.combo = 1;
    this.comboTimer = 0;
    this.bullets = [];
    this.pickups = [];
    this.pickupQueue = [];
    this.player.reset();
    this.powerups.reset();
    this.particles = new ParticleSystem();
    this.newHighScore = false;
    this.boss = null;
    this.bossExplosionTimer = 0;
    this.beginWave(1);
  }

  beginWave(n) {
    this.wave = n;
    this.boss = null;
    this.waves.startWave(n);
    const pattern = this.waves.pattern;
    this.waveBannerText = `WAVE ${n}`;
    this.waveBannerSubtext = `${pattern.label} · ${pattern.layoutLabel}`;
    this.waveTransitionTimer = WAVE_TRANSITION_TIME;
    this.state = 'waveTransition';
    this.bullets = this.bullets.filter((b) => !b.fromPlayer);
  }

  spawnBoss() {
    this.boss = createBoss(this.wave);
    this.waveBannerText = `BOSS BEN — ${this.boss.maxHp} HITS`;
    this.waveBannerSubtext = `${this.boss.moveLabel} · ${this.boss.attackLabel}`;
    this.waveTransitionTimer = BOSS_INTRO_TIME;
    this.state = 'bossIntro';
    this.bullets = this.bullets.filter((b) => !b.fromPlayer);
  }

  defeatBoss() {
    if (!this.boss || this.boss.exploding) return;

    this.boss.exploding = true;
    this.boss.alive = false;
    this.addScore(BOSS_POINTS * this.wave);
    this.registerKill();

    this.particles.emitAtomicExplosion(this.boss.centerX, this.boss.centerY);
    this.particles.emitText(this.boss.centerX, this.boss.centerY - 60, 'ATOMIC BLAST!', '#ffffaa');
    this.screenShake = 1.4;
    this.flashAlpha = 1;
    this.flashColor = '#ffffff';
    this.bossExplosionTimer = BOSS_EXPLOSION_TIME;
    this.state = 'bossExploding';

    if (Math.random() < 0.75) {
      this.pickups.push(new Pickup(this.boss.centerX, this.boss.centerY, rollPowerupType()));
    }
  }

  addScore(points) {
    this.score += Math.floor(points * this.powerups.scoreMultiplier);
  }

  registerKill() {
    const now = performance.now() / 1000;
    if (now - this.lastKillTime < COMBO_WINDOW) {
      this.combo = Math.min(COMBO_MAX, this.combo + 1);
    } else {
      this.combo = 1;
    }
    this.lastKillTime = now;
    this.comboTimer = COMBO_WINDOW;
  }

  tryDropPowerup(enemy) {
    if (Math.random() >= enemy.type.dropChance) return;

    const typeId = rollPowerupType();
    const pickup = {
      x: enemy.centerX,
      y: enemy.centerY,
      typeId,
      spawnTime: performance.now() / 1000,
    };

    if (this.pickups.length === 0) {
      this.pickups.push(new Pickup(pickup.x, pickup.y, pickup.typeId));
      this.pickups[this.pickups.length - 1].spawnTime = pickup.spawnTime;
    } else {
      this.pickupQueue.push(pickup);
    }
  }

  spawnQueuedPickup() {
    if (this.pickupQueue.length === 0 || this.pickups.length > 0) return;
    const next = this.pickupQueue.shift();
    const p = new Pickup(next.x, next.y, next.typeId);
    p.spawnTime = next.spawnTime;
    this.pickups.push(p);
  }

  triggerMegaBlast() {
    this.flashAlpha = 0.8;
    this.flashColor = '#ff8800';
    this.screenShake = 0.5;

    const alive = this.waves.aliveEnemies;
    for (const enemy of [...alive]) {
      this.particles.emit(enemy.centerX, enemy.centerY, {
        count: 16,
        color: enemy.bodyColor,
        speed: 180,
      });
      this.addScore(enemy.type.points);
      enemy.alive = false;
    }

    if (this.boss && this.boss.alive && !this.boss.exploding) {
      const killed = this.boss.damage(3);
      this.particles.emit(this.boss.centerX, this.boss.centerY, {
        count: 24,
        color: '#ff8800',
        speed: 200,
      });
      if (killed) this.defeatBoss();
    }

    this.registerKill();
  }

  playerFire() {
    if (!this.player.canFire()) return;

    const playerBullets = this.bullets.filter((b) => b.alive && b.fromPlayer);
    if (playerBullets.length >= this.player.maxBullets) return;

    const cx = this.player.x + this.player.width / 2;
    const cy = this.player.y;

    if (this.player.tripleShot) {
      this.bullets.push(createPlayerBullet(cx, cy, 0, this.player.wideBeam));
      this.bullets.push(createPlayerBullet(cx, cy, -0.26, this.player.wideBeam));
      this.bullets.push(createPlayerBullet(cx, cy, 0.26, this.player.wideBeam));
    } else {
      this.bullets.push(createPlayerBullet(cx, cy, 0, this.player.wideBeam));
    }

    this.player.fired();
  }

  playerHit() {
    const hadShield = this.player.shieldActive;
    const tookLife = this.player.hit();

    if (!tookLife && hadShield && !this.player.shieldActive && this.powerups.activeId === 'shield') {
      this.powerups.activeId = null;
      this.player.glowColor = null;
    }

    if (tookLife) {
      this.powerups.clearOnDeath(this);
      this.screenShake = 0.35;
      this.particles.emit(
        this.player.x + this.player.width / 2,
        this.player.y + this.player.height / 2,
        { count: 20, color: '#00ffcc', speed: 150 }
      );
      if (this.player.lives <= 0) {
        this.gameOver();
      }
    } else if (this.player.shieldActive) {
      this.particles.emit(
        this.player.x + this.player.width / 2,
        this.player.y,
        { count: 8, color: '#4488ff', speed: 100 }
      );
    }
  }

  gameOver() {
    this.state = 'gameOver';
    this.newHighScore = isHighScore(this.score);
    if (this.newHighScore) saveHighScore(this.score, this.wave);
    setupGameOverButtons(
      this.canvas,
      () => this.startGame(),
      () => {
        this.state = 'menu';
        setupMenuButtons(this.canvas, () => this.startGame());
      }
    );
  }

  update(dt) {
    if (this.screenShake > 0) this.screenShake -= dt;
    if (this.flashAlpha > 0) this.flashAlpha -= dt * 2;

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 1;
    }

    this.particles.update(dt);

    if (this.state === 'waveTransition' || this.state === 'bossIntro') {
      this.waveTransitionTimer -= dt;
      if (this.waveTransitionTimer <= 0) {
        this.state = 'playing';
      }
      return;
    }

    if (this.state === 'bossExploding') {
      this.bossExplosionTimer -= dt;
      if (this.bossExplosionTimer <= 0) {
        this.boss = null;
        this.beginWave(this.wave + 1);
      }
      return;
    }

    if (this.state !== 'playing' || this.paused) return;

    const timeScale = this.powerups.slowMotion ? 0.5 : 1;

    this.player.update(dt, getMovement());
    if (wantsFire()) this.playerFire();

    this.waves.update(dt, this, timeScale);

    if (this.boss && this.boss.alive && !this.boss.exploding) {
      this.boss.update(dt, this, timeScale);
    }

    this.powerups.update(dt, this);

    for (const bullet of this.bullets) {
      bullet.update(dt * timeScale);
      if (isOffScreen(bullet, CANVAS_WIDTH, CANVAS_HEIGHT)) {
        bullet.alive = false;
      }
    }

    this.handleBulletCollisions();
    this.handlePickupCollisions();

    for (const pickup of this.pickups) {
      pickup.update(dt, POWERUP_FALL_SPEED);
      if (pickup.y > CANVAS_HEIGHT) {
        pickup.alive = false;
        this.spawnQueuedPickup();
      }
    }
    this.pickups = this.pickups.filter((p) => p.alive);

    if (
      this.waves.aliveEnemies.length === 0 &&
      !this.boss &&
      this.state === 'playing'
    ) {
      this.addScore(this.wave * 100);
      this.spawnBoss();
    }

    this.bullets = this.bullets.filter((b) => b.alive);
  }

  handleBulletCollisions() {
    for (const bullet of this.bullets) {
      if (!bullet.alive) continue;

      if (bullet.fromPlayer) {
        if (this.boss && this.boss.alive && !this.boss.exploding) {
          if (aabb(bullet.bounds, this.boss.bounds)) {
            const killed = this.boss.damage();
            this.particles.emit(bullet.x, bullet.y, {
              count: 8,
              color: '#ffaa00',
              speed: 100,
            });
            if (killed) {
              this.defeatBoss();
            }
            if (bullet.pierce > 0) {
              bullet.pierce -= 1;
            } else {
              bullet.alive = false;
            }
            continue;
          }
        }

        for (const enemy of this.waves.enemies) {
          if (!enemy.alive) continue;
          if (aabb(bullet.bounds, enemy.bounds)) {
            const killed = enemy.damage();
            if (killed) {
              this.addScore(enemy.type.points * this.combo);
              this.registerKill();
              this.particles.emit(enemy.centerX, enemy.centerY, {
                count: 14,
                color: enemy.bodyColor,
              });
              this.particles.emit(enemy.centerX, enemy.centerY - 10, {
                count: 6,
                color: '#ffd2a0',
                size: 3,
              });
              this.tryDropPowerup(enemy);
            }
            if (bullet.pierce > 0) {
              bullet.pierce -= 1;
            } else {
              bullet.alive = false;
            }
            break;
          }
        }
      } else if (aabb(bullet.bounds, this.player.bounds)) {
        bullet.alive = false;
        this.playerHit();
      }
    }
  }

  handlePickupCollisions() {
    for (const pickup of this.pickups) {
      if (!pickup.alive) continue;
      if (aabb(pickup.bounds, this.player.bounds)) {
        pickup.alive = false;
        const now = performance.now() / 1000;
        if (now - pickup.spawnTime < PICKUP_RISK_BONUS_TIME) {
          this.addScore(PICKUP_RISK_BONUS_POINTS);
        }
        this.powerups.activate(pickup.typeId, this);
        this.particles.emit(pickup.x + pickup.size / 2, pickup.y, {
          count: 10,
          color: pickup.def.color,
          speed: 80,
        });
        this.spawnQueuedPickup();
      }
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.save();

    if (this.screenShake > 0) {
      const shake = this.screenShake * 8;
      ctx.translate(
        (Math.random() - 0.5) * shake,
        (Math.random() - 0.5) * shake
      );
    }

    if (this.state === 'menu') {
      drawMainMenu(ctx, this.assets);
    } else {
      drawBackground(ctx);

      for (const enemy of this.waves.enemies) {
        enemy.draw(ctx, this.assets.benHead);
      }

      if (this.boss && !this.boss.exploding) {
        this.boss.draw(ctx, this.assets.benHead);
      }

      for (const bullet of this.bullets) bullet.draw(ctx);
      for (const pickup of this.pickups) pickup.draw(ctx);
      this.player.draw(ctx);
      this.particles.draw(ctx);
      drawHUD(ctx, this);

      if (this.state === 'waveTransition' || this.state === 'bossIntro') {
        const alpha = Math.min(1, this.waveTransitionTimer);
        drawWaveBanner(ctx, this.waveBannerText, alpha, this.waveBannerSubtext || '');
      }

      if (this.paused) drawPause(ctx);
      if (this.state === 'gameOver') drawGameOver(ctx, this);
    }

    if (this.flashAlpha > 0) {
      drawFlash(ctx, this.flashAlpha, this.flashColor);
    }

    ctx.restore();
  }

  loop(timestamp) {
    const dt = Math.min(0.05, (timestamp - this.lastTime) / 1000 || 0);
    this.lastTime = timestamp;

    if (this.state === 'playing' && wantsPause()) {
      this.paused = !this.paused;
    }

    if (wasPressed('Space') && this.state === 'menu') {
      this.startGame();
    }

    clearJustPressed();
    this.update(dt);
    this.render();
    requestAnimationFrame((t) => this.loop(t));
  }
}

async function main() {
  initInput();
  const canvas = document.getElementById('game');
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;

  const ctx = canvas.getContext('2d');
  drawLoading(ctx);

  try {
    const assets = await loadAssets();
    const game = new Game(canvas, assets);
    requestAnimationFrame((t) => game.loop(t));
  } catch (err) {
    ctx.fillStyle = '#0a0a12';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.fillStyle = '#ff4466';
    ctx.font = '18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Failed to load Ben.png', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 10);
    ctx.fillStyle = '#aaa';
    ctx.font = '14px monospace';
    ctx.fillText('Make sure Ben.png is in the project folder', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 20);
  }
}

main();
