/**
 * Application Bootstrap, Input Handling, Keybindings & Animation Loop
 */
import { MAP_W, MAP_H } from './config/maps.js';
import { game } from './state.js';
import { sfx } from './audio.js';
import { renderMedalBadges } from './storage.js';
import { renderStaticMap } from './render/mapRenderer.js';
import { renderGame, renderSidebarPortraits } from './render/gameRenderer.js';
import { startNextWave, updateGame } from './game/simulation.js';
import {
  castKingSkill,
  healKing,
  castOrbSkill,
  healOrb,
  triggerSarcophagus,
  upgradeSarcophagus,
  recruitSkeleton,
  upgradeSkeleton,
  healSkeleton,
  dismissSkeleton,
  repairGate
} from './game/actions.js';
import {
  selectMapCard,
  openMapOverlay,
  closeMapOverlay,
  startGame,
  startSelectedGame,
  restartCurrentMap,
  renderTacticalPanel,
  selectGate,
  selectKing,
  selectOrb,
  selectSarcophagus,
  clearSelection
} from './ui.js';

// Expose UI action handlers for inline HTML onclick attributes
Object.assign(window, {
  selectMapCard,
  openMapOverlay,
  closeMapOverlay,
  startGame,
  startSelectedGame,
  restartCurrentMap,
  castKingSkill,
  healKing,
  castOrbSkill,
  healOrb,
  triggerSarcophagus,
  upgradeSarcophagus,
  recruitSkeleton,
  upgradeSkeleton,
  healSkeleton,
  dismissSkeleton,
  repairGate,
  selectGate,
  selectKing,
  selectOrb,
  selectSarcophagus,
  clearSelection
});

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
let lastTime = 0;

function resizeCanvas() {
  const container = document.getElementById('canvas-container');
  const scale = Math.min(container.clientWidth / MAP_W, container.clientHeight / MAP_H);
  canvas.style.width = `${Math.floor(MAP_W * scale)}px`;
  canvas.style.height = `${Math.floor(MAP_H * scale)}px`;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = MAP_W * dpr;
  canvas.height = MAP_H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function handleCanvasClick(clientX, clientY) {
  const state = game.state;
  if (!state || !state.running) return;
  const rect = canvas.getBoundingClientRect();
  const x = ((clientX - rect.left) / rect.width) * MAP_W;
  const y = ((clientY - rect.top) / rect.height) * MAP_H;

  // 1. Check Dungeon King (Map 2)
  if (state.king && Math.hypot(x - state.king.x, y - state.king.y) <= 34) {
    state.selected = { type: 'king', id: 0 };
    renderTacticalPanel();
    return;
  }

  // 1b. Check Blood-Orb (Map 3)
  if (state.orb && Math.hypot(x - state.orb.x, y - state.orb.y) <= 34) {
    state.selected = { type: 'orb', id: 0 };
    renderTacticalPanel();
    return;
  }

  // 1c. Check Ancient Sarcophagi (Map 4)
  if (state.sarcophagi && state.sarcophagi.length > 0) {
    for (const s of state.sarcophagi) {
      if (Math.hypot(x - s.x, y - s.y) <= 28) {
        state.selected = { type: 'sarcophagus', id: s.id };
        renderTacticalPanel();
        return;
      }
    }
  }

  // 2. Check Slots
  for (const slot of state.slots) {
    const dSlot = Math.hypot(x - slot.x, y - slot.y);
    const dUnit = slot.unit ? Math.hypot(x - slot.unit.x, y - slot.unit.y) : Infinity;
    if (dSlot <= 28 || dUnit <= 24) {
      state.selected = { type: 'slot', id: slot.id };
      renderTacticalPanel();
      return;
    }
  }

  // 3. Check Gates (Map 1)
  for (const g of state.gates) {
    if (Math.abs(x - g.x) <= g.w / 2 + 16 && Math.abs(y - g.y) <= g.h / 2 + 16) {
      state.selected = { type: 'gate', id: g.id };
      renderTacticalPanel();
      return;
    }
  }

  state.selected = null;
  renderTacticalPanel();
}

canvas.addEventListener('click', (e) => handleCanvasClick(e.clientX, e.clientY));

// Keyboard shortcuts 1 / 2 / 3 for King / Blood-Orb / Sarcophagus skills, Space for pause
window.addEventListener('keydown', (e) => {
  const state = game.state;
  if (!state || !state.running) return;
  if (e.key === '1') {
    if (state.king) castKingSkill('haste');
    else if (state.orb) castOrbSkill('lightning');
    else if (state.sarcophagi && state.sarcophagi[0]) triggerSarcophagus(0);
  } else if (e.key === '2') {
    if (state.king) castKingSkill('slow');
    else if (state.orb) castOrbSkill('drain');
    else if (state.sarcophagi && state.sarcophagi[1]) triggerSarcophagus(1);
  } else if (e.key === '3') {
    if (state.king) castKingSkill('lightning');
    else if (state.sarcophagi && state.sarcophagi[2]) triggerSarcophagus(2);
  } else if (e.code === 'Space') {
    e.preventDefault();
    state.paused = !state.paused;
    document.getElementById('btn-pause').textContent = state.paused ? '▶' : '⏸';
  }
});

// Top HUD buttons
document.getElementById('btn-switch-map').addEventListener('click', openMapOverlay);
document.getElementById('btn-next-wave').addEventListener('click', () => startNextWave(true));
document.getElementById('btn-speed').addEventListener('click', () => {
  if (!game.state) return;
  game.state.speed = game.state.speed === 1 ? 2 : 1;
  document.getElementById('btn-speed').textContent = `${game.state.speed}x`;
});
document.getElementById('btn-pause').addEventListener('click', () => {
  if (!game.state) return;
  game.state.paused = !game.state.paused;
  document.getElementById('btn-pause').textContent = game.state.paused ? '▶' : '⏸';
});
document.getElementById('btn-mute').addEventListener('click', () => {
  sfx.muted = !sfx.muted;
  document.getElementById('btn-mute').textContent = sfx.muted ? '🔇' : '🔊';
});

function gameLoop(timestamp) {
  if (!lastTime) lastTime = timestamp;
  const dt = Math.min(0.05, (timestamp - lastTime) / 1000);
  lastTime = timestamp;

  updateGame(dt);
  renderGame(ctx);
  renderSidebarPortraits();
  requestAnimationFrame(gameLoop);
}

window.addEventListener('resize', resizeCanvas);
renderMedalBadges();
renderStaticMap('siege');
resizeCanvas();
requestAnimationFrame(gameLoop);
