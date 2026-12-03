export class ParticleSystem {
  constructor() {
    this.particles = [];
  }

  emit(x, y, options = {}) {
    const count = options.count ?? 12;
    const color = options.color ?? '#fff';
    const speed = options.speed ?? 120;
    const life = options.life ?? 0.6;
    const size = options.size ?? 4;

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = speed * (0.4 + Math.random() * 0.6);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        life: life * (0.6 + Math.random() * 0.4),
        maxLife: life,
        color,
        size: size * (0.5 + Math.random()),
      });
    }
  }

  emitText(x, y, text, color = '#fff') {
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: -40,
      life: 1.2,
      maxLife: 1.2,
      text,
      color,
      isText: true,
    });
  }

  emitAtomicExplosion(x, y) {
    const burstColors = ['#fff', '#ffffaa', '#ffaa00', '#ff6600', '#ff2200', '#ff4400', '#888888'];

    for (let ring = 0; ring < 4; ring++) {
      this.particles.push({
        x,
        y,
        vx: 0,
        vy: 0,
        life: 1.8 - ring * 0.25,
        maxLife: 1.8 - ring * 0.25,
        isRing: true,
        ringRadius: 20 + ring * 30,
        ringExpand: 280 + ring * 80,
        color: burstColors[ring + 2] ?? '#ff6600',
        lineWidth: 6 - ring,
      });
    }

    for (let i = 0; i < 120; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = 80 + Math.random() * 420;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        life: 0.8 + Math.random() * 1.4,
        maxLife: 1.4,
        color: burstColors[Math.floor(Math.random() * burstColors.length)],
        size: 3 + Math.random() * 10,
      });
    }

    for (let i = 0; i < 40; i++) {
      const angle = (Math.random() - 0.5) * Math.PI * 0.5 - Math.PI / 2;
      const spd = 60 + Math.random() * 200;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 40,
        y: y - 20,
        vx: Math.cos(angle) * spd * 0.4,
        vy: Math.sin(angle) * spd,
        life: 1.2 + Math.random() * 1.6,
        maxLife: 2,
        color: burstColors[Math.floor(Math.random() * 4)],
        size: 6 + Math.random() * 14,
        isMushroom: true,
      });
    }

    for (let i = 0; i < 25; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 100,
        y: y + Math.random() * 30,
        vx: (Math.random() - 0.5) * 60,
        vy: -30 - Math.random() * 80,
        life: 2 + Math.random() * 1.5,
        maxLife: 2.5,
        color: '#cccccc',
        size: 8 + Math.random() * 16,
        isSmoke: true,
      });
    }
  }

  update(dt) {
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;

      if (p.isRing) {
        p.ringRadius += p.ringExpand * dt;
      } else if (!p.isText) {
        if (p.isSmoke) {
          p.vy -= 20 * dt;
          p.vx *= 1 - dt * 0.5;
        } else if (p.isMushroom) {
          p.vy -= 40 * dt;
        } else {
          p.vy += 80 * dt;
        }
      }
    }
    this.particles = this.particles.filter((p) => p.life > 0);
  }

  draw(ctx) {
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      if (p.isRing) {
        ctx.save();
        ctx.globalAlpha = alpha * 0.85;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.lineWidth;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.ringRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (p.isText) {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.font = 'bold 16px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y);
        ctx.globalAlpha = 1;
      } else {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        if (p.isSmoke || p.isMushroom) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(p.x, p.y, p.size, p.size);
        }
        ctx.globalAlpha = 1;
      }
    }
  }
}
