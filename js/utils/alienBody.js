const LIGHT_COLORS = ['#00ffff', '#ff3366', '#ffdd00', '#44ff88', '#ff8800'];

function blinkOn(time, offset, index, speed = 5) {
  return Math.sin(time * speed + offset + index * 1.7) > 0.25;
}

function darken(hex, amount = 0.25) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, ((n >> 16) & 255) * (1 - amount));
  const g = Math.max(0, ((n >> 8) & 255) * (1 - amount));
  const b = Math.max(0, (n & 255) * (1 - amount));
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}

function drawLight(ctx, x, y, radius, color, glow) {
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = glow;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.arc(x - radius * 0.2, y - radius * 0.2, radius * 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawAlienBody(ctx, bodyX, bodyY, bodyW, bodyH, bodyColor, blinkOffset = 0, scale = 1) {
  const cx = bodyX + bodyW / 2;
  const cy = bodyY + bodyH / 2;
  const time = performance.now() / 1000;
  const r = Math.min(bodyW, bodyH) * 0.08 * scale;

  ctx.save();

  // Smooth alien torso — rounded dome + tapered hull
  const gradient = ctx.createLinearGradient(bodyX, bodyY, bodyX, bodyY + bodyH);
  gradient.addColorStop(0, bodyColor);
  gradient.addColorStop(0.55, bodyColor);
  gradient.addColorStop(1, darken(bodyColor, 0.35));

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(cx, bodyY + bodyH * 0.08);
  ctx.bezierCurveTo(
    bodyX + bodyW * 1.05, bodyY + bodyH * 0.12,
    bodyX + bodyW * 0.98, bodyY + bodyH * 0.82,
    cx, bodyY + bodyH * 0.98
  );
  ctx.bezierCurveTo(
    bodyX + bodyW * 0.02, bodyY + bodyH * 0.82,
    bodyX - bodyW * 0.05, bodyY + bodyH * 0.12,
    cx, bodyY + bodyH * 0.08
  );
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = darken(bodyColor, 0.15);
  ctx.lineWidth = 1.5 * scale;
  ctx.stroke();

  // Inner cockpit ring
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 1 * scale;
  ctx.beginPath();
  ctx.ellipse(cx, bodyY + bodyH * 0.22, bodyW * 0.38, bodyH * 0.12, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Smooth tentacle legs
  ctx.strokeStyle = darken(bodyColor, 0.1);
  ctx.lineWidth = 3 * scale;
  ctx.lineCap = 'round';
  const legY = bodyY + bodyH * 0.88;
  const sway = Math.sin(time * 3 + blinkOffset) * 2 * scale;

  for (const side of [-1, 1]) {
    const baseX = cx + side * bodyW * 0.28;
    ctx.beginPath();
    ctx.moveTo(baseX, legY);
    ctx.quadraticCurveTo(
      baseX + side * (8 * scale + sway),
      legY + bodyH * 0.18,
      baseX + side * bodyW * 0.22,
      legY + bodyH * 0.28
    );
    ctx.stroke();
  }

  // Side pods
  ctx.fillStyle = darken(bodyColor, 0.2);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(
      cx + side * bodyW * 0.42,
      cy + bodyH * 0.08,
      bodyW * 0.12,
      bodyH * 0.22,
      side * 0.3,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // Blinking lights along the hull
  const lights = [
    [cx - bodyW * 0.28, bodyY + bodyH * 0.45],
    [cx, bodyY + bodyH * 0.58],
    [cx + bodyW * 0.28, bodyY + bodyH * 0.45],
    [cx - bodyW * 0.14, bodyY + bodyH * 0.72],
    [cx + bodyW * 0.14, bodyY + bodyH * 0.72],
  ];

  lights.forEach(([lx, ly], i) => {
    if (blinkOn(time, blinkOffset, i)) {
      drawLight(ctx, lx, ly, r, LIGHT_COLORS[i % LIGHT_COLORS.length], 8 * scale);
    } else if (blinkOn(time, blinkOffset + 0.5, i, 2.5)) {
      drawLight(ctx, lx, ly, r * 0.55, LIGHT_COLORS[(i + 2) % LIGHT_COLORS.length], 3 * scale);
    }
  });

  ctx.restore();
}
