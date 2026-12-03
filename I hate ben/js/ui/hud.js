import { COLORS, GAME_NAME } from '../utils/constants.js';

export function drawHUD(ctx, game) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = COLORS.accent;
  ctx.font = 'bold 22px monospace';
  ctx.fillText(GAME_NAME, ctx.canvas.width / 2, 8);

  ctx.fillStyle = COLORS.hud;
  ctx.font = '16px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE: ${game.score}`, 16, 36);
  ctx.fillText(`WAVE: ${game.wave}`, 16, 58);

  ctx.textAlign = 'right';
  ctx.fillText(`LIVES: ${'♥'.repeat(game.player.lives)}`, ctx.canvas.width - 16, 36);

  if (game.combo > 1) {
    ctx.fillStyle = COLORS.accent;
    ctx.fillText(`COMBO x${game.combo}`, ctx.canvas.width - 16, 58);
  }

  if (game.waves.pattern && !game.boss) {
    ctx.fillStyle = '#778899';
    ctx.font = '11px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`${game.waves.pattern.label} · ${game.waves.pattern.layoutLabel}`, 16, 76);
  }

  const active = game.powerups.getActiveList();
  if (active.length > 0) {
    ctx.textAlign = 'left';
    let bx = 16;
    const by = game.boss && game.boss.alive ? 108 : (game.waves.pattern ? 96 : 82);
    for (const buff of active) {
      ctx.fillStyle = buff.def.color;
      ctx.fillRect(bx, by, 52, 20);
      ctx.fillStyle = '#000';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(buff.def.icon, bx + 14, by + 11);
      ctx.font = '8px monospace';
      ctx.fillText(buff.def.name.split(' ')[0], bx + 38, by + 11);
      bx += 58;
    }
  }

  if (game.boss && game.boss.alive && !game.boss.exploding) {
    drawBossHealthBar(ctx, game.boss);
    ctx.fillStyle = '#8899aa';
    ctx.font = '10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${game.boss.moveLabel} · ${game.boss.attackLabel}`, ctx.canvas.width / 2, 118);
  }
}

function drawBossHealthBar(ctx, boss) {
  const barW = 280;
  const barH = 14;
  const x = (ctx.canvas.width - barW) / 2;
  const y = 82;
  const ratio = boss.hp / boss.maxHp;

  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(x - 2, y - 2, barW + 4, barH + 4);

  ctx.fillStyle = '#440000';
  ctx.fillRect(x, y, barW, barH);

  ctx.fillStyle = ratio > 0.3 ? '#ff4400' : '#ff0044';
  ctx.fillRect(x, y, barW * ratio, barH);

  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, barW, barH);

  ctx.fillStyle = '#fff';
  ctx.font = '11px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`BOSS BEN  ${boss.hp} / ${boss.maxHp}`, ctx.canvas.width / 2, y + barH + 14);
}

export function drawWaveBanner(ctx, text, alpha, subtext = '') {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  const boxH = subtext ? 100 : 80;
  ctx.fillRect(0, ctx.canvas.height / 2 - boxH / 2, ctx.canvas.width, boxH);
  ctx.fillStyle = COLORS.accent;
  ctx.font = 'bold 36px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, ctx.canvas.width / 2, ctx.canvas.height / 2 - (subtext ? 14 : 0));
  if (subtext) {
    ctx.font = 'bold 18px monospace';
    ctx.fillStyle = '#aaffff';
    ctx.fillText(subtext, ctx.canvas.width / 2, ctx.canvas.height / 2 + 22);
  }
  ctx.restore();
}

export function drawFlash(ctx, alpha, color = '#ffffff') {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
}
