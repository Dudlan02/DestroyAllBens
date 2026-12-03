import {
  CANVAS_WIDTH,
  BOSS_HEAD_SIZE,
  BOSS_BODY_WIDTH,
  BOSS_BODY_HEIGHT,
} from '../utils/constants.js';
import { ENEMY_COLOR_PALETTE } from '../utils/constants.js';
import { createEnemyBullet } from './bullet.js';
import { drawAlienBody } from '../utils/alienBody.js';

const MOVEMENT_STYLES = ['patrol', 'sine', 'stalk', 'dash', 'orbit', 'figureEight'];
const ATTACK_STYLES = ['spread', 'fan', 'aimed', 'burst', 'ring', 'rain'];

const MOVE_LABELS = {
  patrol: 'PATROL',
  sine: 'SWAY',
  stalk: 'STALK',
  dash: 'DASH',
  orbit: 'ORBIT',
  figureEight: 'FIGURE 8',
};

const ATTACK_LABELS = {
  spread: 'SPREAD SHOT',
  fan: 'FAN FIRE',
  aimed: 'SNIPER',
  burst: 'BURST',
  ring: 'DOWN SALVO',
  rain: 'BULLET RAIN',
};

export class Boss {
  constructor(wave) {
    this.wave = wave;
    this.maxHp = 30;
    this.hp = 30;
    this.alive = true;
    this.exploding = false;
    this.headSize = BOSS_HEAD_SIZE;
    this.bodyWidth = BOSS_BODY_WIDTH;
    this.bodyHeight = BOSS_BODY_HEIGHT;
    this.bodyColor = ENEMY_COLOR_PALETTE[Math.floor(Math.random() * ENEMY_COLOR_PALETTE.length)];
    this.width = Math.max(this.headSize, this.bodyWidth);
    this.height = this.headSize + this.bodyHeight + 8;
    this.x = CANVAS_WIDTH / 2 - this.width / 2;
    this.y = 70;
    this.baseY = 70;

    this.moveStyle = MOVEMENT_STYLES[Math.floor(Math.random() * MOVEMENT_STYLES.length)];
    this.attackStyle = ATTACK_STYLES[Math.floor(Math.random() * ATTACK_STYLES.length)];
    this.moveLabel = MOVE_LABELS[this.moveStyle];
    this.attackLabel = ATTACK_LABELS[this.attackStyle];

    this.direction = 1;
    this.speed = 90 + wave * 8;
    this.flashTimer = 0;
    this.fireTimer = 0.5;
    this.fireInterval = Math.max(0.35, 0.85 - wave * 0.04);
    this.hitPulse = 0;
    this.movePhase = 0;
    this.dashTimer = 0;
    this.dashDuration = 0;
    this.dashTargetX = this.x;
    this.orbitAngle = 0;
    this.burstShotsLeft = 0;
    this.burstCooldown = 0;
    this.facing = 1;
    this.blinkOffset = Math.random() * Math.PI * 2;
  }

  trackFacing(dx) {
    if (dx > 0.3) this.facing = 1;
    else if (dx < -0.3) this.facing = -1;
  }

  get bounds() {
    return { x: this.x + 8, y: this.y + 4, w: this.width - 16, h: this.height - 8 };
  }

  get centerX() {
    return this.x + this.width / 2;
  }

  get centerY() {
    return this.y + this.height / 2;
  }

  get hitsTaken() {
    return this.maxHp - this.hp;
  }

  get moveSpeedMult() {
    const tiers = Math.floor(this.hitsTaken / 5);
    return 1 + tiers * 0.12;
  }

  damage(amount = 1) {
    this.hp -= amount;
    this.flashTimer = 0.15;
    this.hitPulse = 1;
    if (this.hp <= 0) {
      this.hp = 0;
      this.alive = false;
      return true;
    }
    return false;
  }

  update(dt, game, timeScale = 1) {
    if (!this.alive || this.exploding) return;

    const scaledDt = dt * timeScale;
    if (this.flashTimer > 0) this.flashTimer -= scaledDt;
    if (this.hitPulse > 0) this.hitPulse -= scaledDt * 2;

    const prevX = this.x;
    this.movePhase += scaledDt * this.moveSpeedMult;
    this.updateMovement(scaledDt, game);
    this.trackFacing(this.x - prevX);

    this.fireTimer += scaledDt;
    if (this.burstShotsLeft > 0) {
      this.burstCooldown -= scaledDt;
      if (this.burstCooldown <= 0) {
        this.fireAimed(game);
        this.burstShotsLeft -= 1;
        this.burstCooldown = 0.12;
      }
    } else if (this.fireTimer >= this.fireInterval) {
      this.fireTimer = 0;
      this.fire(game);
    }
  }

  updateMovement(dt, game) {
    const playerCx = game.player.x + game.player.width / 2;
    const m = this.moveSpeedMult;
    dt *= m;

    switch (this.moveStyle) {
      case 'sine':
        this.x += this.direction * this.speed * dt;
        this.y = this.baseY + Math.sin(this.movePhase * 2.2) * 45;
        this.bounceHorizontal();
        break;

      case 'stalk': {
        const targetX = playerCx - this.width / 2;
        this.x += (targetX - this.x) * dt * 1.2;
        this.y = this.baseY + Math.sin(this.movePhase * 3) * 25;
        this.x = Math.max(20, Math.min(CANVAS_WIDTH - this.width - 20, this.x));
        break;
      }

      case 'dash':
        this.dashTimer -= dt;
        if (this.dashDuration > 0) {
          this.x += (this.dashTargetX - this.x) * dt * 6;
          this.dashDuration -= dt;
        } else if (this.dashTimer <= 0) {
          this.dashTimer = 2.2 - this.wave * 0.05;
          this.dashTargetX = playerCx - this.width / 2;
          this.dashTargetX = Math.max(20, Math.min(CANVAS_WIDTH - this.width - 20, this.dashTargetX));
          this.dashDuration = 0.45;
        } else {
          this.x += this.direction * this.speed * 0.6 * dt;
          this.bounceHorizontal();
        }
        break;

      case 'orbit': {
        this.orbitAngle += dt * 1.1;
        const cx = CANVAS_WIDTH / 2;
        const cy = 110;
        const rx = 220;
        const ry = 35;
        this.x = cx + Math.cos(this.orbitAngle) * rx - this.width / 2;
        this.y = cy + Math.sin(this.orbitAngle) * ry;
        break;
      }

      case 'figureEight': {
        const cx = CANVAS_WIDTH / 2 - this.width / 2;
        this.x = cx + Math.sin(this.movePhase * 1.6) * 200;
        this.y = this.baseY + Math.sin(this.movePhase * 3.2) * 50;
        break;
      }

      default:
        this.x += this.direction * this.speed * dt;
        this.bounceHorizontal();
    }
  }

  bounceHorizontal() {
    if (this.x <= 20) {
      this.x = 20;
      this.direction = 1;
    } else if (this.x + this.width >= CANVAS_WIDTH - 20) {
      this.x = CANVAS_WIDTH - 20 - this.width;
      this.direction = -1;
    }
  }

  fire(game) {
    const enemyBullets = game.bullets.filter((b) => b.alive && !b.fromPlayer);
    const maxBullets = 4 + Math.floor(this.wave / 2);
    if (enemyBullets.length >= maxBullets + 4) return;

    switch (this.attackStyle) {
      case 'fan':
        this.fireFan(game);
        break;
      case 'aimed':
        this.fireAimed(game);
        break;
      case 'burst':
        this.burstShotsLeft = 4;
        this.burstCooldown = 0;
        break;
      case 'ring':
        this.fireRing(game);
        break;
      case 'rain':
        this.fireRain(game);
        break;
      default:
        this.fireSpread(game);
    }
  }

  fireSpread(game) {
    const y = this.y + this.height;
    const offsets = [-50, 0, 50];
    for (const offset of offsets) {
      this.spawnDownBullet(game, this.centerX + offset, y);
    }
  }

  fireFan(game) {
    const y = this.y + this.height;
    const offsets = [-80, -40, 0, 40, 80];
    for (const offset of offsets) {
      this.spawnDownBullet(game, this.centerX + offset, y);
    }
  }

  fireAimed(game) {
    const px = game.player.x + game.player.width / 2;
    this.spawnDownBullet(game, px, this.y + this.height, 1.15);
  }

  fireRing(game) {
    const y = this.y + this.height;
    const offsets = [-100, -50, 0, 50, 100];
    for (const offset of offsets) {
      this.spawnDownBullet(game, this.centerX + offset, y, 0.9);
    }
  }

  fireRain(game) {
    const px = game.player.x + game.player.width / 2;
    const y = this.y + this.height;
    for (let i = 0; i < 5; i++) {
      const offsetX = (Math.random() - 0.5) * 120;
      this.spawnDownBullet(game, px + offsetX, y, 0.85 + Math.random() * 0.2);
    }
  }

  spawnDownBullet(game, x, y, speedMult = 1) {
    const bullet = createEnemyBullet(x, y);
    bullet.vx = 0;
    bullet.vy = bullet.vy * speedMult;
    game.bullets.push(bullet);
  }

  draw(ctx, benHead) {
    if (this.exploding) return;

    const headX = this.x + (this.width - this.headSize) / 2;
    const headY = this.y;
    const bodyX = this.x + (this.width - this.bodyWidth) / 2;
    const bodyY = headY + this.headSize + 4;
    const pulse = 1 + this.hitPulse * 0.06;

    drawAlienBody(
      ctx,
      bodyX,
      bodyY,
      this.bodyWidth,
      this.bodyHeight,
      this.bodyColor,
      this.blinkOffset,
      1.4
    );

    if (benHead && benHead.complete) {
      ctx.save();
      const cx = headX + this.headSize / 2;
      const cy = headY + this.headSize / 2;
      const r = (this.headSize / 2) * pulse;

      if (this.hp < this.maxHp) {
        ctx.filter = `hue-rotate(${(this.maxHp - this.hp) * 12}deg) saturate(1.4)`;
      }

      ctx.shadowColor = '#ff4400';
      ctx.shadowBlur = 16 + this.hitPulse * 20;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();

      if (this.facing < 0) {
        ctx.translate(cx, cy);
        ctx.scale(-1, 1);
        ctx.translate(-cx, -cy);
      }

      ctx.drawImage(benHead, cx - r, cy - r, r * 2, r * 2);
      ctx.restore();
    }

    if (this.flashTimer > 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.arc(headX + this.headSize / 2, headY + this.headSize / 2, this.headSize / 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function createBoss(wave) {
  return new Boss(wave);
}
