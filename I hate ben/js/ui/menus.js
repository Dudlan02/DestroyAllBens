import { COLORS, GAME_NAME } from '../utils/constants.js';
import { getHighScores } from '../utils/storage.js';

const buttons = [];

function clearButtons() {
  buttons.length = 0;
}

function addButton(x, y, w, h, label, action) {
  buttons.push({ x, y, w, h, label, action });
}

export function setupMenuButtons(canvas, onStart) {
  clearButtons();
  const cx = canvas.width / 2;
  addButton(cx - 100, 320, 200, 44, 'START', onStart);
}

export function setupGameOverButtons(canvas, onRestart, onMenu) {
  clearButtons();
  const cx = canvas.width / 2;
  addButton(cx - 100, 360, 200, 40, 'RESTART', onRestart);
  addButton(cx - 100, 415, 200, 40, 'MENU', onMenu);
}

export function handleMenuClick(x, y) {
  for (const btn of buttons) {
    if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
      btn.action();
      return true;
    }
  }
  return false;
}

function drawButton(ctx, btn, hovered = false) {
  ctx.fillStyle = hovered ? '#00cccc' : COLORS.accent;
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.fillRect(btn.x, btn.y, btn.w, btn.h);
  ctx.strokeRect(btn.x, btn.y, btn.w, btn.h);
  ctx.fillStyle = '#000';
  ctx.font = 'bold 18px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2);
}

export function drawMainMenu(ctx, assets) {
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  drawStars(ctx);

  if (assets.benHead) {
    const size = 96;
    const x = ctx.canvas.width / 2 - size / 2;
    const y = 60;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(assets.benHead, x, y, size, size);
    ctx.restore();
  }

  ctx.fillStyle = COLORS.accent;
  ctx.font = 'bold 48px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(GAME_NAME, ctx.canvas.width / 2, 190);

  ctx.fillStyle = '#aaa';
  ctx.font = '14px monospace';
  ctx.fillText('Destroy All Bens. Collect powerups. Survive.', ctx.canvas.width / 2, 240);
  ctx.fillText('← → move   SPACE fire   P pause', ctx.canvas.width / 2, 265);

  for (const btn of buttons) drawButton(ctx, btn);

  const scores = getHighScores();
  if (scores.length > 0) {
    ctx.fillStyle = '#888';
    ctx.font = '14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('HIGH SCORES', ctx.canvas.width / 2, 420);
    scores.slice(0, 5).forEach((s, i) => {
      ctx.fillText(`${i + 1}. ${s.score}  (Wave ${s.wave})  ${s.date}`, ctx.canvas.width / 2, 445 + i * 22);
    });
  }
}

export function drawGameOver(ctx, game) {
  ctx.fillStyle = 'rgba(0,0,0,0.75)';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  ctx.fillStyle = '#ff4466';
  ctx.font = 'bold 42px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('GAME OVER', ctx.canvas.width / 2, 180);

  ctx.fillStyle = '#fff';
  ctx.font = '20px monospace';
  ctx.fillText(`Score: ${game.score}`, ctx.canvas.width / 2, 250);
  ctx.fillText(`Wave: ${game.wave}`, ctx.canvas.width / 2, 280);

  if (game.newHighScore) {
    ctx.fillStyle = COLORS.accent;
    ctx.fillText('NEW HIGH SCORE!', ctx.canvas.width / 2, 320);
  }

  for (const btn of buttons) drawButton(ctx, btn);
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 36px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', ctx.canvas.width / 2, ctx.canvas.height / 2);
  ctx.font = '14px monospace';
  ctx.fillText('Press P or Esc to resume', ctx.canvas.width / 2, ctx.canvas.height / 2 + 36);
}

export function drawLoading(ctx) {
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.fillStyle = COLORS.accent;
  ctx.font = '24px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('Loading...', ctx.canvas.width / 2, ctx.canvas.height / 2);
}

function drawStars(ctx) {
  ctx.fillStyle = COLORS.stars;
  for (let i = 0; i < 60; i++) {
    const x = (i * 137) % ctx.canvas.width;
    const y = (i * 89) % ctx.canvas.height;
    ctx.fillRect(x, y, 2, 2);
  }
}

export function drawBackground(ctx) {
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  drawStars(ctx);
}

export { drawStars };
