export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;

export const GAME_NAME = 'Destroy All Bens';

export const PLAYER_SPEED = 320;
export const PLAYER_WIDTH = 40;
export const PLAYER_HEIGHT = 24;
export const PLAYER_Y_OFFSET = 50;
export const FIRE_COOLDOWN = 0.1;
export const STARTING_LIVES = 3;
export const MAX_LIVES = 5;

export const BULLET_WIDTH = 4;
export const BULLET_HEIGHT = 14;
export const PLAYER_BULLET_SPEED = 520;
export const ENEMY_BULLET_SPEED = 280;

export const ENEMY_TYPES = {
  grunt: {
    id: 'grunt',
    headSize: 34,
    bodyWidth: 38,
    bodyHeight: 20,
    points: 10,
    hp: 1,
    dropChance: 0.18,
  },
  soldier: {
    id: 'soldier',
    headSize: 44,
    bodyWidth: 48,
    bodyHeight: 24,
    points: 25,
    hp: 1,
    dropChance: 0.28,
  },
  elite: {
    id: 'elite',
    headSize: 54,
    bodyWidth: 58,
    bodyHeight: 28,
    points: 50,
    hp: 2,
    dropChance: 0.38,
  },
};

/** Distinct body colors — one assigned per enemy in the formation. */
export const ENEMY_COLOR_PALETTE = [
  '#e74c3c', '#e67e22', '#f39c12', '#f1c40f', '#d4ac0d',
  '#2ecc71', '#27ae60', '#1abc9c', '#16a085', '#00b894',
  '#3498db', '#2980b9', '#0984e3', '#00cec9', '#6c5ce7',
  '#9b59b6', '#8e44ad', '#a29bfe', '#fd79a8', '#e84393',
  '#ff7675', '#fab1a0', '#ff6b6b', '#ee5a24', '#f368e0',
  '#48dbfb', '#1dd1a1', '#10ac84', '#5f27cd', '#341f97',
  '#c44569', '#218c74', '#b71540',
];

export const FORMATION_COLS = 7;
export const FORMATION_ROWS = 4;
export const FORMATION_PADDING_X = 48;
export const FORMATION_PADDING_Y = 50;
export const FORMATION_STEP_DOWN = 18;
export const BASE_FORMATION_SPEED = 40;
export const FORMATION_SPEED_PER_REMAINING = 2.5;
export const WAVE_MOVE_SPEED = 1.3;

export const ENEMY_FIRE_MIN_INTERVAL = 0.8;
export const ENEMY_FIRE_MAX_INTERVAL = 2.5;
export const MAX_ENEMY_BULLETS_BASE = 2;
export const MAX_ENEMY_BULLETS_CAP = 5;

export const POWERUP_FALL_SPEED = 90;
export const POWERUP_LIFETIME = 6;
export const POWERUP_SIZE = 22;
export const PICKUP_RISK_BONUS_TIME = 1;
export const PICKUP_RISK_BONUS_POINTS = 50;

export const COMBO_WINDOW = 1.5;
export const COMBO_MAX = 5;

export const WAVE_TRANSITION_TIME = 2;
export const WAVE_SPEED_SCALE = 0.1;
export const WAVE_FIRE_SCALE = 0.05;

export const BOSS_HEAD_SIZE = 128;
export const BOSS_BODY_WIDTH = 140;
export const BOSS_BODY_HEIGHT = 44;
export const BOSS_POINTS = 500;
export const BOSS_EXPLOSION_TIME = 2.8;
export const BOSS_INTRO_TIME = 2;

export const COLORS = {
  bg: '#0a0a12',
  stars: '#ffffff22',
  player: '#00ffcc',
  playerBullet: '#00ff88',
  enemyBullet: '#ff4466',
  hud: '#ffffff',
  accent: '#00ffff',
};
