/**
 * Global Runtime Game State Container & Factory
 */
import { MAPS } from './config/maps.js';
import { DIFFICULTIES } from './config/units.js';

export const game = {
  state: null,
  selectedMapChoice: 'siege',
  uiTimer: 0
};

export function createInitialState(mapId, diffKey) {
  const map = MAPS[mapId] || MAPS.siege;
  const diff = DIFFICULTIES[diffKey] || DIFFICULTIES.normal;

  return {
    running: true,
    paused: false,
    speed: 1,
    mapId,
    map,
    diffKey,
    diff,
    gold: diff.startGold,
    lives: diff.lives,
    maxLives: diff.lives,
    score: 0,
    kills: 0,
    wave: 0,
    waveActive: false,
    waveCooldown: 5.5,
    spawnQueue: [],
    spawnTimer: 0,
    spawnLaneToggle: 0,
    time: 0,
    screenShake: 0,

    // Selection: { type: 'slot'|'gate'|'king'|'orb'|'sarcophagus', id: number } | null
    selected: null,

    // Gates (Map 1)
    gates: map.gates.map(g => ({ ...g })),

    // Dungeon King (Map 2)
    king: map.hasKing ? {
      x: map.kingPos.x,
      y: map.kingPos.y,
      hp: diff.kingHp,
      maxHp: diff.kingHp,
      range: 225,
      dmg: 32,
      atkSpeed: 1.25,
      atkCooldown: 0,
      hitFlash: 0,
      castAnim: 0,
      skills: {
        haste:     { cd: 0, maxCd: 22, duration: 8, activeTimer: 0 },
        slow:      { cd: 0, maxCd: 25, duration: 8, activeTimer: 0 },
        lightning: { cd: 0, maxCd: 15, duration: 0, activeTimer: 0 }
      }
    } : null,

    // Blood-Orb (Map 3)
    orb: map.hasOrb ? {
      x: map.orbPos.x,
      y: map.orbPos.y,
      hp: diff.orbHp,
      maxHp: diff.orbHp,
      range: 235,
      dmg: 28,
      atkSpeed: 1.15,
      atkCooldown: 0,
      drainTickTimer: 0,
      hitFlash: 0,
      castAnim: 0,
      drainTargets: [],
      skills: {
        lightning: { cd: 0, maxCd: 15, duration: 0, activeTimer: 0 },
        drain:     { cd: 0, maxCd: 20, duration: 6, activeTimer: 0 }
      }
    } : null,

    // Ancient Sarcophagi (Map 4)
    sarcophagi: (map.sarcophagi || []).map(s => ({
      ...s,
      level: 1,
      cd: 0,
      activeTimer: 0
    })),
    poisonClouds: [],

    // Slots
    slots: map.slots.map(s => ({ ...s, unit: null })),

    enemies: [],
    projectiles: [],
    particles: [],
    lightningArcs: [],
    slashEffects: [],
    floatingTexts: []
  };
}
