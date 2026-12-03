import {
  BULLET_WIDTH,
  BULLET_HEIGHT,
  PLAYER_BULLET_SPEED,
  ENEMY_BULLET_SPEED,
  COLORS,
} from '../utils/constants.js';

export class Bullet {
  constructor(x, y, vx, vy, fromPlayer, options = {}) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.fromPlayer = fromPlayer;
    this.alive = true;
    this.wide = options.wide || false;
    this.pierce = options.pierce || 0;
    this.width = this.wide ? 14 : BULLET_WIDTH;
    this.height = this.wide ? 22 : BULLET_HEIGHT;
  }

  get bounds() {
    return { x: this.x, y: this.y, w: this.width, h: this.height };
  }

  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }

  draw(ctx) {
    ctx.fillStyle = this.fromPlayer
      ? (this.wide ? '#44ff88' : COLORS.playerBullet)
      : COLORS.enemyBullet;
    if (this.wide) {
      ctx.shadowColor = '#44ff88';
      ctx.shadowBlur = 8;
    }
    ctx.fillRect(this.x, this.y, this.width, this.height);
    ctx.shadowBlur = 0;
  }
}

export function createPlayerBullet(x, y, angle = 0, wide = false) {
  const speed = PLAYER_BULLET_SPEED;
  const vx = Math.sin(angle) * speed;
  const vy = -Math.cos(angle) * speed;
  return new Bullet(
    x - (wide ? 7 : BULLET_WIDTH / 2),
    y - BULLET_HEIGHT,
    vx,
    vy,
    true,
    { wide, pierce: wide ? 3 : 0 }
  );
}

export function createEnemyBullet(x, y) {
  return new Bullet(
    x - BULLET_WIDTH / 2,
    y,
    0,
    ENEMY_BULLET_SPEED,
    false
  );
}
