import { ENEMY_TYPES, ENEMY_COLOR_PALETTE, FORMATION_COLS, FORMATION_ROWS } from '../utils/constants.js';
import { Enemy } from '../entities/enemy.js';

export const BEHAVIOR_LABELS = {
  invaders: 'SPACE INVADERS',
  centipede: 'CENTIPEDE',
  galaga: 'GALAGA',
};

const LAYOUTS_BY_BEHAVIOR = {
  invaders: ['grid', 'pyramid', 'checker', 'diamond', 'staggered'],
  centipede: ['snake', 'rows', 'staggered', 'grid'],
  galaga: ['columns', 'wings', 'vShape', 'diamond', 'arc'],
};

function shuffleColors() {
  const colors = [...ENEMY_COLOR_PALETTE];
  for (let i = colors.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [colors[i], colors[j]] = [colors[j], colors[i]];
  }
  return colors;
}

function pickType(wave, row, totalRows, index) {
  if (wave >= 7 && row === 0) return 'elite';
  if (wave >= 4 && row <= 1) return 'soldier';
  if (wave >= 5 && index % 5 === 0) return 'soldier';
  return 'grunt';
}

function buildSlots(layout, wave) {
  const slots = [];

  switch (layout) {
    case 'grid':
      for (let row = 0; row < FORMATION_ROWS; row++) {
        for (let col = 0; col < FORMATION_COLS; col++) {
          slots.push({ col, row, typeId: pickType(wave, row, FORMATION_ROWS, col) });
        }
      }
      break;

    case 'pyramid': {
      const rows = [
        [3],
        [2, 3, 4],
        [1, 2, 3, 4, 5],
        [0, 1, 2, 3, 4, 5, 6],
      ];
      rows.forEach((cols, row) => {
        cols.forEach((col) => {
          slots.push({ col, row, typeId: pickType(wave, row, rows.length, col) });
        });
      });
      break;
    }

    case 'checker':
      for (let row = 0; row < FORMATION_ROWS; row++) {
        for (let col = 0; col < FORMATION_COLS; col++) {
          if ((row + col) % 2 === 0) {
            slots.push({ col, row, typeId: pickType(wave, row, FORMATION_ROWS, col) });
          }
        }
      }
      break;

    case 'diamond': {
      const mid = Math.floor(FORMATION_COLS / 2);
      for (let row = 0; row < FORMATION_ROWS; row++) {
        const span = Math.min(row + 1, FORMATION_ROWS - row);
        for (let i = 0; i < span; i++) {
          const col = mid - span + 1 + i * 2;
          if (col >= 0 && col < FORMATION_COLS) {
            slots.push({ col, row, typeId: pickType(wave, row, FORMATION_ROWS, col) });
          }
        }
      }
      break;
    }

    case 'staggered':
      for (let row = 0; row < FORMATION_ROWS; row++) {
        const offset = row % 2;
        for (let col = offset; col < FORMATION_COLS; col += 2) {
          slots.push({ col, row, typeId: pickType(wave, row, FORMATION_ROWS, col) });
        }
      }
      break;

    case 'snake': {
      let row = 0;
      let col = 0;
      let dir = 1;
      const total = FORMATION_COLS * FORMATION_ROWS;
      for (let i = 0; i < total; i++) {
        slots.push({ col, row, typeId: pickType(wave, row, FORMATION_ROWS, i), pathIndex: i });
        if (dir === 1) {
          col++;
          if (col >= FORMATION_COLS) {
            col = FORMATION_COLS - 1;
            row++;
            dir = -1;
          }
        } else {
          col--;
          if (col < 0) {
            col = 0;
            row++;
            dir = 1;
          }
        }
        if (row >= FORMATION_ROWS) break;
      }
      break;
    }

    case 'rows': {
      const rowLengths = [7, 6, 5, 4];
      rowLengths.forEach((len, row) => {
        const start = Math.floor((FORMATION_COLS - len) / 2);
        for (let i = 0; i < len; i++) {
          slots.push({ col: start + i, row, typeId: pickType(wave, row, rowLengths.length, i) });
        }
      });
      break;
    }

    case 'columns':
      for (let col = 0; col < FORMATION_COLS; col += 2) {
        for (let row = 0; row < FORMATION_ROWS + 1; row++) {
          if (row < FORMATION_ROWS || col === Math.floor(FORMATION_COLS / 2)) {
            slots.push({ col, row, typeId: pickType(wave, row, FORMATION_ROWS + 1, col) });
          }
        }
      }
      break;

    case 'wings': {
      const wingRows = [
        [0, 6],
        [1, 5],
        [2, 4],
        [3],
        [2, 4],
        [1, 5],
        [0, 6],
      ];
      wingRows.forEach((cols, row) => {
        cols.forEach((col) => {
          slots.push({ col, row, typeId: pickType(wave, row, wingRows.length, col) });
        });
      });
      break;
    }

    case 'vShape':
      for (let row = 0; row < FORMATION_ROWS; row++) {
        slots.push({ col: row, row, typeId: pickType(wave, row, FORMATION_ROWS, row) });
        const rightCol = FORMATION_COLS - row - 1;
        if (rightCol !== row) {
          slots.push({ col: rightCol, row, typeId: pickType(wave, row, FORMATION_ROWS, rightCol) });
        }
      }
      break;

    case 'arc': {
      for (let col = 0; col < FORMATION_COLS; col++) {
        const dist = Math.abs(col - (FORMATION_COLS - 1) / 2);
        const row = Math.floor(dist * 0.8);
        slots.push({ col, row, typeId: pickType(wave, row, FORMATION_ROWS, col) });
        if (row + 1 < FORMATION_ROWS && col % 2 === 0) {
          slots.push({ col, row: row + 1, typeId: pickType(wave, row + 1, FORMATION_ROWS, col) });
        }
      }
      break;
    }

    default:
      for (let row = 0; row < FORMATION_ROWS; row++) {
        for (let col = 0; col < FORMATION_COLS; col++) {
          slots.push({ col, row, typeId: pickType(wave, row, FORMATION_ROWS, col) });
        }
      }
  }

  return slots;
}

export function pickLevelPattern(wave) {
  const behaviors = Object.keys(BEHAVIOR_LABELS);
  const behavior = behaviors[Math.floor(Math.random() * behaviors.length)];
  const layouts = LAYOUTS_BY_BEHAVIOR[behavior];
  const layout = layouts[Math.floor(Math.random() * layouts.length)];

  return {
    behavior,
    layout,
    label: BEHAVIOR_LABELS[behavior],
    layoutLabel: layout.toUpperCase(),
  };
}

export function createFormation(wave, pattern) {
  const slots = buildSlots(pattern.layout, wave);
  const colors = shuffleColors();
  const enemies = [];

  slots.forEach((slot, index) => {
    const enemy = new Enemy(slot.typeId, slot.col, slot.row, colors[index % colors.length]);
    enemy.pathIndex = slot.pathIndex ?? index;
    enemy.behaviorMode = pattern.behavior;
    enemies.push(enemy);
  });

  return enemies;
}
