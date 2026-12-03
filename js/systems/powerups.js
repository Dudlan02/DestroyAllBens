export const POWERUP_DEFS = {
  tripleShot: {
    id: 'tripleShot',
    name: 'TRIPLE SHOT',
    icon: '3x',
    color: '#00ffff',
    persistent: true,
  },
  rapidFire: {
    id: 'rapidFire',
    name: 'RAPID FIRE',
    icon: 'RF',
    color: '#ffdd00',
    persistent: true,
  },
  scoreX2: {
    id: 'scoreX2',
    name: 'SCORE x2',
    icon: '2x',
    color: '#ffd700',
    persistent: true,
  },
  shield: {
    id: 'shield',
    name: 'SHIELD',
    icon: 'SH',
    color: '#4488ff',
    persistent: true,
  },
  wideBeam: {
    id: 'wideBeam',
    name: 'WIDE BEAM',
    icon: 'WB',
    color: '#44ff44',
    persistent: true,
  },
  slowMotion: {
    id: 'slowMotion',
    name: 'SLOW MO',
    icon: 'SM',
    color: '#aa44ff',
    persistent: true,
  },
  megaBlast: {
    id: 'megaBlast',
    name: 'MEGA BLAST',
    icon: 'MB',
    color: '#ff8800',
    persistent: false,
  },
  extraLife: {
    id: 'extraLife',
    name: 'EXTRA LIFE',
    icon: '+1',
    color: '#ff66aa',
    persistent: false,
  },
};

const ALL_POWERUP_IDS = Object.keys(POWERUP_DEFS);

export function rollPowerupType() {
  return ALL_POWERUP_IDS[Math.floor(Math.random() * ALL_POWERUP_IDS.length)];
}

export class PowerupManager {
  constructor() {
    this.activeId = null;
    this.scoreMultiplier = 1;
    this.slowMotion = false;
  }

  reset() {
    this.activeId = null;
    this.scoreMultiplier = 1;
    this.slowMotion = false;
  }

  activate(typeId, game) {
    const def = POWERUP_DEFS[typeId];
    if (!def) return;

    const { player, particles } = game;

    if (!def.persistent) {
      switch (typeId) {
        case 'megaBlast':
          game.triggerMegaBlast();
          break;
        case 'extraLife':
          player.applyPowerupEffects({ extraLife: true });
          break;
      }
      particles.emitText(player.x + player.width / 2, player.y - 20, def.name, def.color);
      return;
    }

    if (this.activeId && this.activeId !== typeId) {
      this.deactivate(this.activeId, game);
    }

    this.activeId = typeId;
    this.apply(typeId, game);

    particles.emitText(player.x + player.width / 2, player.y - 20, def.name, def.color);
  }

  apply(typeId, game) {
    const def = POWERUP_DEFS[typeId];
    const { player } = game;

    switch (typeId) {
      case 'tripleShot':
        player.applyPowerupEffects({ tripleShot: true, glowColor: def.color });
        break;
      case 'rapidFire':
        player.applyPowerupEffects({ rapidFire: true, glowColor: def.color });
        break;
      case 'scoreX2':
        this.scoreMultiplier = 2;
        player.glowColor = def.color;
        break;
      case 'shield':
        player.applyPowerupEffects({
          shield: true,
          shieldHits: 1,
          glowColor: def.color,
        });
        break;
      case 'wideBeam':
        player.applyPowerupEffects({ wideBeam: true, glowColor: def.color });
        break;
      case 'slowMotion':
        this.slowMotion = true;
        player.glowColor = def.color;
        break;
    }
  }

  clearOnDeath(game) {
    if (this.activeId) {
      this.deactivate(this.activeId, game);
      this.activeId = null;
    }
    this.scoreMultiplier = 1;
    this.slowMotion = false;
    game.player.glowColor = null;
  }

  update(_dt, _game) {
    // Powerups persist until death or replaced — no time decay.
  }

  deactivate(typeId, game) {
    const { player } = game;
    switch (typeId) {
      case 'tripleShot':
        player.tripleShot = false;
        break;
      case 'rapidFire':
        player.applyPowerupEffects({ rapidFire: false });
        break;
      case 'scoreX2':
        this.scoreMultiplier = 1;
        break;
      case 'shield':
        player.shieldActive = false;
        player.shieldHits = 0;
        break;
      case 'wideBeam':
        player.wideBeam = false;
        break;
      case 'slowMotion':
        this.slowMotion = false;
        break;
    }
    player.glowColor = null;
  }

  getActiveList() {
    if (!this.activeId) return [];
    return [{
      id: this.activeId,
      def: POWERUP_DEFS[this.activeId],
    }];
  }
}
