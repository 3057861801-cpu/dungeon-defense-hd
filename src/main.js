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
  if (!container || container.clientWidth === 0 || container.clientHeight === 0) return;
  const scale = Math.min(container.clientWidth / MAP_W, container.clientHeight / MAP_H);
  canvas.style.width = `${Math.floor(MAP_W * scale)}px`;
  canvas.style.height = `${Math.floor(MAP_H * scale)}px`;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = MAP_W * dpr;
  canvas.height = MAP_H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function handleCanvasTap(clientX, clientY, isTouch = false) {
  const state = game.state;
  if (!state || !state.running) return;
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;

  const x = ((clientX - rect.left) / rect.width) * MAP_W;
  const y = ((clientY - rect.top) / rect.height) * MAP_H;

  // Adaptive hit-slop for touchscreens so small mobile viewports remain easy to tap
  const cssScale = rect.width / MAP_W;
  const touchBoost = isTouch ? Math.min(2.1, Math.max(1.35, 22 / Math.max(cssScale * 28, 8))) : 1.0;

  if (isTouch) {
    state.particles.push({
      type: 'ring', x, y, r: 4, maxR: 26,
      color: '#fde047', life: 0.24, maxLife: 0.24
    });
  }

  // Pick the closest valid interactive target within its hit radius
  let bestTarget = null;
  let bestDist = Infinity;

  const consider = (type, id, dist, maxDist) => {
    if (dist <= maxDist && dist < bestDist) {
      bestDist = dist;
      bestTarget = { type, id };
    }
  };

  if (state.king) {
    consider('king', 0, Math.hypot(x - state.king.x, y - state.king.y), 34 * touchBoost);
  }
  if (state.orb) {
    consider('orb', 0, Math.hypot(x - state.orb.x, y - state.orb.y), 34 * touchBoost);
  }
  if (state.sarcophagi && state.sarcophagi.length > 0) {
    for (const s of state.sarcophagi) {
      consider('sarcophagus', s.id, Math.hypot(x - s.x, y - s.y), 28 * touchBoost);
    }
  }
  for (const slot of state.slots) {
    const dSlot = Math.hypot(x - slot.x, y - slot.y);
    const dUnit = slot.unit ? Math.hypot(x - slot.unit.x, y - slot.unit.y) : Infinity;
    consider('slot', slot.id, Math.min(dSlot, dUnit), 28 * touchBoost);
  }
  for (const g of state.gates) {
    const pad = 16 * touchBoost;
    if (Math.abs(x - g.x) <= g.w / 2 + pad && Math.abs(y - g.y) <= g.h / 2 + pad) {
      consider('gate', g.id, Math.hypot(x - g.x, y - g.y), Math.max(g.w, g.h) * 0.65 + pad);
    }
  }

  state.selected = bestTarget;
  renderTacticalPanel();
}

// Unified pointer handling (zero 300ms click delay on mobile, drag-tolerant)
let pointerDownPos = null;
canvas.addEventListener('pointerdown', (e) => {
  sfx.init();
  pointerDownPos = { x: e.clientX, y: e.clientY, pointerId: e.pointerId };
});
canvas.addEventListener('pointerup', (e) => {
  if (!pointerDownPos || pointerDownPos.pointerId !== e.pointerId) return;
  const moveDist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  pointerDownPos = null;
  if (moveDist <= 18) {
    handleCanvasTap(e.clientX, e.clientY, e.pointerType === 'touch');
  }
});
canvas.addEventListener('pointercancel', () => { pointerDownPos = null; });

// Unlock Web Audio on first user touch/pointer gesture (iOS Safari / mobile Chrome)
window.addEventListener('pointerdown', () => sfx.init(), { once: true, passive: true });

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

const scheduleResize = () => {
  resizeCanvas();
  setTimeout(resizeCanvas, 120);
};
window.addEventListener('resize', resizeCanvas);
window.addEventListener('orientationchange', scheduleResize);
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', resizeCanvas);
}

renderMedalBadges();
renderStaticMap('siege');
resizeCanvas();
requestAnimationFrame(gameLoop);
