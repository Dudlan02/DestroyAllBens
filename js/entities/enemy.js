import { ENEMY_TYPES } from '../utils/constants.js';
import { drawAlienBody } from '../utils/alienBody.js';

export class Enemy {
  constructor(typeId, gridX, gridY, bodyColor) {
    const type = ENEMY_TYPES[typeId];
    this.typeId = typeId;
    this.type = type;
    this.bodyColor = bodyColor;
    this.gridX = gridX;
    this.gridY = gridY;
    this.hp = type.hp;
    this.maxHp = type.hp;
    this.alive = true;
    this.x = 0;
    this.y = 0;
    this.flashTimer = 0;
    this.headSize = type.headSize;
    this.bodyWidth = type.bodyWidth;
    this.bodyHeight = type.bodyHeight;
    this.homeX = 0;
    this.homeY = 0;
    this.mode = 'formation';
    this.behaviorMode = 'invaders';
    this.pathIndex = 0;
    this.diveTime = 0;
    this.diveDuration = 2;
    this.diveStartX = 0;
    this.diveStartY = 0;
    this.dropSpeed = 100;
    this.dropTime = 0;
    this.facing = 1;
    this.blinkOffset = gridX * 0.9 + gridY * 1.4;
  }

  trackFacing(dx) {
    if (dx > 0.3) this.facing = 1;
    else if (dx < -0.3) this.facing = -1;
  }

  get width() {
    return Math.max(this.headSize, this.bodyWidth);
  }

  get height() {
    return this.headSize + this.bodyHeight + 4;
  }

  get bounds() {
    return { x: this.x, y: this.y, w: this.width, h: this.height };
  }

  get centerX() {
    return this.x + this.width / 2;
  }

  get centerY() {
    return this.y + this.height / 2;
  }

  damage() {
    this.hp -= 1;
    this.flashTimer = 0.12;
    if (this.hp <= 0) {
      this.alive = false;
      return true;
    }
    return false;
  }

  update(dt) {
    if (this.flashTimer > 0) this.flashTimer -= dt;
  }

  draw(ctx, benHead) {
    if (!this.alive) return;

    const headX = this.x + (this.width - this.headSize) / 2;
    const headY = this.y;
    const bodyX = this.x + (this.width - this.bodyWidth) / 2;
    const bodyY = headY + this.headSize + 2;

    drawAlienBody(ctx, bodyX, bodyY, this.bodyWidth, this.bodyHeight, this.bodyColor, this.blinkOffset);

    if (benHead && benHead.complete) {
      ctx.save();
      const cx = headX + this.headSize / 2;
      const cy = headY + this.headSize / 2;
      const r = this.headSize / 2;

      if (this.hp < this.maxHp) {
        ctx.filter = 'sepia(1) saturate(5) hue-rotate(-30deg)';
      }

      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();

      if (this.facing < 0) {
        ctx.translate(cx, cy);
        ctx.scale(-1, 1);
        ctx.translate(-cx, -cy);
      }

      ctx.drawImage(benHead, headX, headY, this.headSize, this.headSize);
      ctx.restore();
    }

    if (this.flashTimer > 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.fillRect(headX, headY, this.headSize, this.headSize);
    }

    if (this.mode === 'diving') {
      ctx.strokeStyle = 'rgba(255, 100, 0, 0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(this.centerX, this.centerY);
      ctx.lineTo(this.centerX, this.centerY + 20);
      ctx.stroke();
    }
  }
}
