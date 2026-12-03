import { POWERUP_SIZE } from '../utils/constants.js';
import { POWERUP_DEFS } from '../systems/powerups.js';

export class Pickup {
  constructor(x, y, typeId) {
    this.typeId = typeId;
    this.def = POWERUP_DEFS[typeId];
    this.x = x - POWERUP_SIZE / 2;
    this.y = y;
    this.alive = true;
    this.lifetime = 6;
    this.age = 0;
    this.size = POWERUP_SIZE;
    this.spawnTime = performance.now() / 1000;
  }

  get bounds() {
    return { x: this.x, y: this.y, w: this.size, h: this.size };
  }

  update(dt, fallSpeed) {
    this.y += fallSpeed * dt;
    this.age += dt;
    if (this.age >= this.lifetime) this.alive = false;
  }

  draw(ctx) {
    const pulse = 0.85 + Math.sin(this.age * 8) * 0.15;
    const s = this.size * pulse;
    const ox = this.x + (this.size - s) / 2;
    const oy = this.y + (this.size - s) / 2;

    ctx.fillStyle = this.def.color;
    ctx.shadowColor = this.def.color;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(ox + s / 2, oy + s / 2, s / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#000';
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.def.icon, ox + s / 2, oy + s / 2);
  }
}
