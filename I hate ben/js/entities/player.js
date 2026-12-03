import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  PLAYER_SPEED,
  PLAYER_WIDTH,
  PLAYER_HEIGHT,
  PLAYER_Y_OFFSET,
  FIRE_COOLDOWN,
  STARTING_LIVES,
  MAX_LIVES,
  COLORS,
} from '../utils/constants.js';

export class Player {
  constructor() {
    this.reset();
  }

  reset() {
    this.width = PLAYER_WIDTH;
    this.height = PLAYER_HEIGHT;
    this.x = CANVAS_WIDTH / 2 - this.width / 2;
    this.y = CANVAS_HEIGHT - PLAYER_Y_OFFSET;
    this.lives = STARTING_LIVES;
    this.fireCooldown = 0;
    this.invincible = 0;
    this.shieldActive = false;
    this.shieldHits = 0;
    this.rapidFire = false;
    this.tripleShot = false;
    this.wideBeam = false;
    this.maxBullets = 10;
    this.fireRate = FIRE_COOLDOWN;
    this.glowColor = null;
  }

  get bounds() {
    return { x: this.x, y: this.y, w: this.width, h: this.height };
  }

  update(dt, moveDir) {
    this.x += moveDir * PLAYER_SPEED * dt;
    this.x = Math.max(0, Math.min(CANVAS_WIDTH - this.width, this.x));

    if (this.fireCooldown > 0) this.fireCooldown -= dt;
    if (this.invincible > 0) this.invincible -= dt;
  }

  canFire() {
    return this.fireCooldown <= 0;
  }

  fired() {
    this.fireCooldown = this.fireRate;
  }

  applyPowerupEffects(effects) {
    if (effects.rapidFire !== undefined) {
      this.rapidFire = effects.rapidFire;
      this.fireRate = effects.rapidFire ? FIRE_COOLDOWN / 2 : FIRE_COOLDOWN;
      this.maxBullets = effects.rapidFire ? 20 : 10;
    }
    if (effects.tripleShot !== undefined) this.tripleShot = effects.tripleShot;
    if (effects.wideBeam !== undefined) this.wideBeam = effects.wideBeam;
    if (effects.shield !== undefined) {
      this.shieldActive = effects.shield;
      if (effects.shield) {
        this.shieldHits = effects.shieldHits ?? 1;
      } else {
        this.shieldHits = 0;
      }
    }
    if (effects.glowColor !== undefined) this.glowColor = effects.glowColor;
    if (effects.extraLife) {
      this.lives = Math.min(MAX_LIVES, this.lives + 1);
    }
  }

  hit() {
    if (this.invincible > 0) return false;

    if (this.shieldActive && this.shieldHits > 0) {
      this.shieldHits -= 1;
      if (this.shieldHits <= 0) this.shieldActive = false;
      this.invincible = 0.5;
      return false;
    }

    this.lives -= 1;
    this.invincible = 1.5;
    return true;
  }

  draw(ctx) {
    if (this.invincible > 0 && Math.floor(this.invincible * 10) % 2 === 0) return;

    if (this.glowColor) {
      ctx.shadowColor = this.glowColor;
      ctx.shadowBlur = 12;
    }

    if (this.shieldActive) {
      ctx.strokeStyle = 'rgba(80, 160, 255, 0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(
        this.x + this.width / 2,
        this.y + this.height / 2,
        this.width * 0.85,
        this.height * 1.2,
        0, 0, Math.PI * 2
      );
      ctx.stroke();
    }

    ctx.fillStyle = COLORS.player;
    ctx.beginPath();
    ctx.moveTo(this.x + this.width / 2, this.y);
    ctx.lineTo(this.x + this.width, this.y + this.height);
    ctx.lineTo(this.x + this.width / 2, this.y + this.height - 6);
    ctx.lineTo(this.x, this.y + this.height);
    ctx.closePath();
    ctx.fill();

    ctx.shadowBlur = 0;
  }
}
