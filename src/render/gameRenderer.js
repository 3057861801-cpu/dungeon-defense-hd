/**
 * Real-Time Canvas Viewport & Tactical Sidebar HD Portrait Renderer
 */
import { MAP_W, MAP_H } from '../config/maps.js';
import { SKELETON_TYPES, SARCOPHAGUS_LEVELS } from '../config/units.js';
import { game } from '../state.js';
import { bgCanvas } from './mapRenderer.js';
import { DarkDungeonModels } from './models.js';

export function renderGame(ctx) {
  ctx.save();
  ctx.clearRect(0, 0, MAP_W, MAP_H);

  if (game.state && game.state.screenShake > 0) {
    const mag = game.state.screenShake * 18;
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }

  // 1. Static dungeon background
  ctx.drawImage(bgCanvas, 0, 0);
  if (!game.state) { ctx.restore(); return; }

  const hasteActive = game.state.king && game.state.king.skills.haste.activeTimer > 0;
  const slowActive = game.state.king && game.state.king.skills.slow.activeTimer > 0;

  // 2. Map-specific Ambient Core (Portal on Map 1, Throne Runes on Map 2, Crimson Sanctum on Map 3, Abyssal Portal on Map 4)
  if (game.state.king) {
    // Rotating purple arcane glow on Throne Platform
    const pulse = Math.sin(game.state.time * 3.5) * 6;
    const tGrad = ctx.createRadialGradient(500, 120, 8, 500, 120, 62 + pulse);
    tGrad.addColorStop(0, 'rgba(167, 139, 250, 0.35)');
    tGrad.addColorStop(0.6, 'rgba(109, 40, 217, 0.14)');
    tGrad.addColorStop(1, 'rgba(109, 40, 217, 0)');
    ctx.fillStyle = tGrad;
    ctx.beginPath(); ctx.arc(500, 120, 62 + pulse, 0, Math.PI * 2); ctx.fill();
  } else if (game.state.orb) {
    // Pulsing crimson ritual sanctum glow under the Blood-Orb
    const drainOn = game.state.orb.skills.drain.activeTimer > 0;
    const pulse = Math.sin(game.state.time * (drainOn ? 7 : 3.5)) * 8;
    const oGrad = ctx.createRadialGradient(500, 325, 10, 500, 325, (drainOn ? 115 : 85) + pulse);
    oGrad.addColorStop(0, drainOn ? 'rgba(251, 113, 133, 0.42)' : 'rgba(225, 29, 72, 0.30)');
    oGrad.addColorStop(0.6, 'rgba(136, 19, 55, 0.14)');
    oGrad.addColorStop(1, 'rgba(136, 19, 55, 0)');
    ctx.fillStyle = oGrad;
    ctx.beginPath(); ctx.arc(500, 325, (drainOn ? 115 : 85) + pulse, 0, Math.PI * 2); ctx.fill();
  } else if (game.state.map.hasPortal) {
    // Swirling Cyan-Indigo Abyssal Portal Vortex at (865, 325)
    const px = game.state.map.portalPos.x, py = game.state.map.portalPos.y;
    const pulse = Math.sin(game.state.time * 4.2) * 5;
    const pGrad = ctx.createRadialGradient(px, py, 4, px, py, 44 + pulse);
    pGrad.addColorStop(0, '#e0f2fe');
    pGrad.addColorStop(0.35, '#38bdf8');
    pGrad.addColorStop(0.7, '#4f46e5');
    pGrad.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = pGrad;
    ctx.beginPath(); ctx.arc(px, py, 44 + pulse, 0, Math.PI * 2); ctx.fill();

    // Rotating dimensional swirl arcs
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(game.state.time * 2.2);
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.72)';
    ctx.lineWidth = 2.4;
    for (let a = 0; a < 3; a++) {
      const base = (a * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.arc(0, 0, 24, base, base + 1.25);
      ctx.stroke();
    }
    ctx.rotate(-game.state.time * 3.8);
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.65)';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 1.4); ctx.stroke();
    ctx.restore();
  } else {
    const pulse = Math.sin(game.state.time * 4) * 4;
    const grad = ctx.createRadialGradient(135, 125, 4, 135, 125, 36 + pulse);
    grad.addColorStop(0, '#a7f3d0');
    grad.addColorStop(0.4, '#10b981');
    grad.addColorStop(1, 'rgba(16, 185, 129, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(135, 125, 36 + pulse, 0, Math.PI * 2); ctx.fill();
  }

  // 3. Flickering Wall Torches (Animated Multi-Layer Flames)
  game.state.map.torches.forEach((t, idx) => {
    const flick = Math.sin(game.state.time * 9 + idx * 1.7) * 5;
    const sway = Math.sin(game.state.time * 13 + idx * 2.3) * 1.8;
    const tGrad = ctx.createRadialGradient(t.x, t.y, 2, t.x, t.y, 44 + flick);
    let outerFlame = '#ea580c', midFlame = '#f59e0b', coreFlame = '#fef08a';
    if (game.state.king) {
      tGrad.addColorStop(0, 'rgba(216, 180, 254, 0.58)');
      tGrad.addColorStop(0.5, 'rgba(147, 51, 234, 0.24)');
      tGrad.addColorStop(1, 'rgba(147, 51, 234, 0)');
      outerFlame = '#7c3aed'; midFlame = '#c084fc'; coreFlame = '#f5f3ff';
    } else if (game.state.orb) {
      tGrad.addColorStop(0, 'rgba(253, 164, 175, 0.58)');
      tGrad.addColorStop(0.5, 'rgba(225, 29, 72, 0.25)');
      tGrad.addColorStop(1, 'rgba(159, 18, 57, 0)');
      outerFlame = '#be123c'; midFlame = '#fb7185'; coreFlame = '#fff1f2';
    } else if (game.state.map.hasPortal) {
      tGrad.addColorStop(0, 'rgba(153, 246, 228, 0.58)');
      tGrad.addColorStop(0.5, 'rgba(20, 184, 166, 0.25)');
      tGrad.addColorStop(1, 'rgba(15, 118, 110, 0)');
      outerFlame = '#0d9488'; midFlame = '#2dd4bf'; coreFlame = '#f0fdfa';
    } else {
      tGrad.addColorStop(0, 'rgba(251, 191, 36, 0.58)');
      tGrad.addColorStop(0.5, 'rgba(234, 88, 12, 0.22)');
      tGrad.addColorStop(1, 'rgba(234, 88, 12, 0)');
    }
    ctx.fillStyle = tGrad;
    ctx.beginPath(); ctx.arc(t.x, t.y, 44 + flick, 0, Math.PI * 2); ctx.fill();

    // Outer flickering flame teardrop
    const fh = 10 + flick * 0.45;
    ctx.fillStyle = outerFlame;
    ctx.beginPath();
    ctx.moveTo(t.x - 4.5, t.y + 1);
    ctx.quadraticCurveTo(t.x - 5, t.y - fh * 0.6, t.x + sway, t.y - fh);
    ctx.quadraticCurveTo(t.x + 5, t.y - fh * 0.6, t.x + 4.5, t.y + 1);
    ctx.closePath();
    ctx.fill();

    // Inner bright flame core
    ctx.fillStyle = midFlame;
    ctx.beginPath();
    ctx.moveTo(t.x - 2.6, t.y + 1);
    ctx.quadraticCurveTo(t.x - 2.8, t.y - fh * 0.45, t.x + sway * 0.6, t.y - fh * 0.72);
    ctx.quadraticCurveTo(t.x + 2.8, t.y - fh * 0.45, t.x + 2.6, t.y + 1);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = coreFlame;
    ctx.beginPath(); ctx.arc(t.x, t.y - 1.5, 2.2, 0, Math.PI * 2); ctx.fill();
  });

  // 4. Yellow "X" Deployment Slots & Range Preview
  game.state.slots.forEach(slot => {
    const isSel = game.state.selected && game.state.selected.type === 'slot' && game.state.selected.id === slot.id;
    if (isSel) {
      const range = slot.unit ? SKELETON_TYPES[slot.unit.typeKey].levels[slot.unit.level - 1].aggroRange : 110;
      ctx.fillStyle = 'rgba(250, 204, 21, 0.08)';
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(slot.x, slot.y, range, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    const xSize = isSel ? 13 : 10;
    ctx.strokeStyle = isSel ? '#fde047' : (slot.unit ? 'rgba(250, 204, 21, 0.25)' : 'rgba(250, 204, 21, 0.8)');
    ctx.lineWidth = isSel ? 3.5 : 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(slot.x - xSize, slot.y - xSize); ctx.lineTo(slot.x + xSize, slot.y + xSize);
    ctx.moveTo(slot.x + xSize, slot.y - xSize); ctx.lineTo(slot.x - xSize, slot.y + xSize);
    ctx.stroke();
  });

  // 5. Destructible Wooden Gates (Map 1)
  game.state.gates.forEach(g => {
    const isSel = game.state.selected && game.state.selected.type === 'gate' && game.state.selected.id === g.id;
    ctx.save();
    if (g.hp > 0) {
      const ratio = g.hp / g.maxHp;
      ctx.fillStyle = g.hitFlash > 0 ? '#fca5a5' : (ratio > 0.4 ? '#78350f' : '#57260b');
      ctx.fillRect(g.x - g.w / 2, g.y - g.h / 2, g.w, g.h);
      ctx.strokeStyle = isSel ? '#fde047' : '#29150a';
      ctx.lineWidth = isSel ? 3 : 2;
      ctx.strokeRect(g.x - g.w / 2, g.y - g.h / 2, g.w, g.h);

      ctx.fillStyle = '#374151';
      if (g.orientation === 'vertical') {
        ctx.fillRect(g.x - g.w / 2, g.y - g.h / 3, g.w, 8);
        ctx.fillRect(g.x - g.w / 2, g.y + g.h / 3 - 8, g.w, 8);
      } else {
        ctx.fillRect(g.x - g.w / 3, g.y - g.h / 2, 8, g.h);
        ctx.fillRect(g.x + g.w / 3 - 8, g.y - g.h / 2, 8, g.h);
      }

      const bw = 58, bh = 7, bx = g.x - bw / 2, by = g.y - g.h / 2 - 14;
      ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
      ctx.fillStyle = ratio > 0.55 ? '#22c55e' : (ratio > 0.25 ? '#eab308' : '#ef4444');
      ctx.fillRect(bx, by, bw * ratio, bh);
    } else {
      ctx.fillStyle = 'rgba(120, 53, 15, 0.55)';
      for (let r = 0; r < 6; r++) {
        ctx.fillRect(g.x + ((r * 29) % 44) - 22, g.y + ((r * 19) % 44) - 22, 12, 6);
      }
      if (isSel) {
        ctx.strokeStyle = '#fde047'; ctx.setLineDash([4, 4]);
        ctx.strokeRect(g.x - g.w / 2, g.y - g.h / 2, g.w, g.h);
        ctx.setLineDash([]);
      }
    }
    ctx.restore();
  });

  // 6. Dungeon King on Obsidian Throne (Map 2)
  if (game.state.king) {
    const k = game.state.king;
    const isSel = game.state.selected && game.state.selected.type === 'king';
    if (isSel) {
      ctx.fillStyle = 'rgba(167, 139, 250, 0.08)';
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(k.x, k.y, k.range, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    ctx.save();
    ctx.translate(k.x, k.y);
    DarkDungeonModels.drawDungeonKing(ctx, k, game.state.time, 1.0);
    ctx.restore();

    // Prominent King HP Bar
    const bw = 96, bh = 9, bx = k.x - bw / 2, by = k.y - 52;
    const ratio = Math.max(0, k.hp / k.maxHp);
    ctx.fillStyle = 'rgba(0,0,0,0.85)'; ctx.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
    ctx.fillStyle = ratio > 0.5 ? '#a855f7' : (ratio > 0.25 ? '#eab308' : '#ef4444');
    ctx.fillRect(bx, by, bw * ratio, bh);
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1; ctx.strokeRect(bx - 1, by - 1, bw + 2, bh + 2);
  }

  // 6b. Blood-Orb on Crimson Sanctum Pedestal (Map 3)
  if (game.state.orb) {
    const orb = game.state.orb;
    const isSel = game.state.selected && game.state.selected.type === 'orb';
    if (isSel) {
      ctx.fillStyle = 'rgba(244, 63, 94, 0.08)';
      ctx.strokeStyle = 'rgba(251, 113, 133, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(orb.x, orb.y, orb.range, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // Active Life Drain Tether Beams (Enemy -> Blood-Orb)
    if (orb.skills.drain.activeTimer > 0 && orb.drainTargets && orb.drainTargets.length > 0) {
      orb.drainTargets.forEach((t, idx) => {
        if (!t || t.hp <= 0) return;
        const ox = orb.x, oy = orb.y - 12;
        const mx = (ox + t.x) / 2 + Math.sin(game.state.time * 12 + idx) * 18;
        const my = (oy + t.y) / 2 + Math.cos(game.state.time * 12 + idx) * 18;
        ctx.save();
        ctx.shadowBlur = 12;
        ctx.shadowColor = '#e11d48';
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.85)';
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.moveTo(t.x, t.y - 4);
        ctx.quadraticCurveTo(mx, my, ox, oy);
        ctx.stroke();

        ctx.strokeStyle = '#ffe4e6';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(t.x, t.y - 4);
        ctx.quadraticCurveTo(mx, my, ox, oy);
        ctx.stroke();

        // Traveling blood siphon orb along the bezier curve
        const u = (game.state.time * 1.9 + idx * 0.27) % 1;
        const inv = 1 - u;
        const bx = inv * inv * t.x + 2 * inv * u * mx + u * u * ox;
        const by = inv * inv * (t.y - 4) + 2 * inv * u * my + u * u * oy;
        ctx.fillStyle = '#fda4af';
        ctx.beginPath(); ctx.arc(bx, by, 4, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
    }

    ctx.save();
    ctx.translate(orb.x, orb.y);
    DarkDungeonModels.drawBloodOrb(ctx, orb, game.state.time, 1.0);
    ctx.restore();

    // Prominent Blood-Orb HP Bar
    const bw = 96, bh = 9, bx = orb.x - bw / 2, by = orb.y - 52;
    const ratio = Math.max(0, orb.hp / orb.maxHp);
    ctx.fillStyle = 'rgba(0,0,0,0.85)'; ctx.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
    ctx.fillStyle = ratio > 0.5 ? '#e11d48' : (ratio > 0.25 ? '#eab308' : '#ef4444');
    ctx.fillRect(bx, by, bw * ratio, bh);
    ctx.strokeStyle = '#fda4af'; ctx.lineWidth = 1; ctx.strokeRect(bx - 1, by - 1, bw + 2, bh + 2);
  }

  // 6c. Billowing Poison Gas Clouds & Ancient Sarcophagi (Map 4)
  if (game.state.poisonClouds && game.state.poisonClouds.length > 0) {
    game.state.poisonClouds.forEach(pc => {
      const fade = Math.min(1, pc.life / 1.2);
      ctx.save();
      ctx.globalAlpha = 0.72 * fade;
      const g = ctx.createRadialGradient(pc.x, pc.y, 12, pc.x, pc.y, pc.radius);
      g.addColorStop(0, 'rgba(74, 222, 128, 0.52)');
      g.addColorStop(0.55, 'rgba(22, 163, 74, 0.34)');
      g.addColorStop(0.85, 'rgba(132, 204, 22, 0.16)');
      g.addColorStop(1, 'rgba(21, 128, 61, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(pc.x, pc.y, pc.radius, 0, Math.PI * 2); ctx.fill();

      // Swirling mist puffs
      for (let p = 0; p < 6; p++) {
        const ang = game.state.time * 0.7 + (p * Math.PI * 2) / 6;
        const px = pc.x + Math.cos(ang) * (pc.radius * 0.45);
        const py = pc.y + Math.sin(ang) * (pc.radius * 0.45);
        ctx.fillStyle = 'rgba(134, 239, 172, 0.16)';
        ctx.beginPath(); ctx.arc(px, py, pc.radius * 0.36, 0, Math.PI * 2); ctx.fill();
      }

      ctx.strokeStyle = 'rgba(74, 222, 128, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.arc(pc.x, pc.y, pc.radius, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    });
  }

  if (game.state.sarcophagi && game.state.sarcophagi.length > 0) {
    game.state.sarcophagi.forEach(sarc => {
      const stats = SARCOPHAGUS_LEVELS[sarc.level - 1];
      const isSel = game.state.selected && game.state.selected.type === 'sarcophagus' && game.state.selected.id === sarc.id;
      if (isSel) {
        ctx.fillStyle = 'rgba(45, 212, 191, 0.08)';
        ctx.strokeStyle = 'rgba(74, 222, 128, 0.6)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(sarc.x, sarc.y, stats.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }

      ctx.save();
      ctx.translate(sarc.x, sarc.y);
      DarkDungeonModels.drawSarcophagus(ctx, sarc, game.state.time, 1.0);
      ctx.restore();

      // Keybind / Status badge above Sarcophagus
      ctx.save();
      ctx.font = 'bold 10px "Noto Sans SC", sans-serif';
      ctx.textAlign = 'center';
      const label = sarc.activeTimer > 0
        ? `☠️ 毒气 ${sarc.activeTimer.toFixed(0)}s`
        : (sarc.cd > 0 ? `冷却 ${Math.ceil(sarc.cd)}s` : `[${sarc.id + 1}] 就绪`);
      ctx.fillStyle = 'rgba(8, 15, 22, 0.82)';
      ctx.fillRect(sarc.x - 26, sarc.y - 31, 52, 14);
      ctx.fillStyle = sarc.activeTimer > 0 ? '#4ade80' : (sarc.cd > 0 ? '#94a3b8' : '#2dd4bf');
      ctx.fillText(label, sarc.x, sarc.y - 21);
      ctx.restore();
    });
  }

  // 7. Skeletons & Bone Piles (Articulated Dark Dungeon Models)
  game.state.slots.forEach(slot => {
    const u = slot.unit;
    if (!u) return;

    if (u.dead) {
      const progress = Math.min(1, u.respawnTimer / u.respawnDuration);
      DarkDungeonModels.drawBonePile(ctx, u.x, u.y, progress, game.state.time);
      return;
    }

    const walking = Math.hypot(u.x - u.homeX, u.y - u.homeY) > 4;
    ctx.save();
    ctx.translate(u.x, u.y);
    DarkDungeonModels.drawSkeleton(ctx, {
      typeKey: u.typeKey,
      level: u.level,
      time: game.state.time,
      swingAnim: u.swingAnim,
      facing: u.facing,
      hitFlash: u.hitFlash,
      hasteActive,
      walking
    });
    ctx.restore();

    // Level pips
    for (let lv = 0; lv < u.level; lv++) {
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath(); ctx.arc(u.x - (u.level - 1) * 4 + lv * 8, u.y + 19, 2.2, 0, Math.PI * 2); ctx.fill();
    }

    // HP Bar
    const bw = 32, bh = 4, hpRatio = u.hp / u.maxHp;
    ctx.fillStyle = 'rgba(0,0,0,0.78)'; ctx.fillRect(u.x - bw / 2, u.y - 28, bw, bh);
    ctx.fillStyle = hpRatio > 0.45 ? '#22c55e' : '#ef4444'; ctx.fillRect(u.x - bw / 2, u.y - 28, bw * hpRatio, bh);
  });

  // 8. Enemy Heroes (Articulated Dark Dungeon Models)
  game.state.enemies.forEach(e => {
    ctx.save();
    ctx.translate(e.x, e.y);
    DarkDungeonModels.drawHero(ctx, e, game.state.time, slowActive);
    ctx.restore();

    const bw = e.boss ? 46 : 28, bh = e.boss ? 5 : 4;
    const hpRatio = Math.max(0, e.hp / e.maxHp);
    const yOff = e.boss ? 34 : 24;
    ctx.fillStyle = 'rgba(0,0,0,0.82)'; ctx.fillRect(e.x - bw / 2, e.y - yOff, bw, bh);
    ctx.fillStyle = e.boss ? '#f59e0b' : '#ef4444'; ctx.fillRect(e.x - bw / 2, e.y - yOff, bw * hpRatio, bh);
  });

  // 9. Projectiles (With Tapered Motion-Blur Drag Trails)
  game.state.projectiles.forEach(p => {
    const angle = Math.atan2(p.ty - p.y, p.tx - p.x);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(angle);
    if (p.fromEnemy) {
      const trailGrad = ctx.createLinearGradient(-22, 0, 4, 0);
      trailGrad.addColorStop(0, 'rgba(96, 165, 250, 0)');
      trailGrad.addColorStop(1, p.color || '#60a5fa');
      ctx.strokeStyle = trailGrad;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(0, 0); ctx.stroke();

      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, Math.PI * 2); ctx.fill();
    } else {
      const tailLen = p.fire ? 28 : 18;
      const trailGrad = ctx.createLinearGradient(-tailLen, 0, 6, 0);
      trailGrad.addColorStop(0, p.fire ? 'rgba(249, 115, 22, 0)' : 'rgba(229, 231, 235, 0)');
      trailGrad.addColorStop(1, p.fire ? 'rgba(251, 146, 60, 0.85)' : 'rgba(229, 231, 235, 0.55)');
      ctx.strokeStyle = trailGrad;
      ctx.lineWidth = p.fire ? 4.2 : 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-tailLen, 0); ctx.lineTo(6, 0); ctx.stroke();

      ctx.strokeStyle = p.fire ? '#f97316' : '#f1f5f9';
      ctx.lineWidth = p.fire ? 2.6 : 1.8;
      ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.stroke();
      if (p.fire) {
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.arc(7, 0, 3.6, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  });

  // 9.5 Weighty Tapered Crescent Slash Smears (Leading Edge Sweeps Fast, Tail Drags Behind)
  (game.state.slashEffects || []).forEach(sl => {
    const p = 1 - sl.life / sl.maxLife; // 0 -> 1
    const fade = Math.pow(Math.max(0, sl.life / sl.maxLife), 0.7);
    const leadEase = 1 - Math.pow(1 - Math.min(1, p * 1.45), 3); // Fast initial cleave
    const tailEase = Math.pow(p, 1.85);                            // Heavy lagging drag tail

    const half = sl.arcSpan * 0.5;
    const dir = sl.dir || 1;
    const startA = -half * dir;
    const curTail = startA + sl.arcSpan * tailEase * dir;
    const curLead = startA + sl.arcSpan * leadEase * dir;
    if (Math.abs(curLead - curTail) < 0.04) return;

    const rOuter = sl.radius * (0.94 + p * 0.16);
    const thick = sl.thickness * (1 - p * 0.42);
    const steps = 12;

    ctx.save();
    ctx.translate(sl.x, sl.y);
    ctx.rotate(sl.angle);
    ctx.globalAlpha = fade * 0.92;

    // Build tapered crescent polygon (thick near leading edge, razor-tapered at dragging tail)
    const buildCrescent = (thickScale, radOffset) => {
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const a = curTail + (curLead - curTail) * u;
        const ro = rOuter + radOffset;
        const px = Math.cos(a) * ro;
        const py = Math.sin(a) * ro;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      for (let i = steps; i >= 0; i--) {
        const u = i / steps;
        const a = curTail + (curLead - curTail) * u;
        // Taper profile: 0 at tail, peaks near u = 0.72, tapers sharply to tip at u = 1.0
        const taper = Math.sin(Math.pow(u, 0.75) * Math.PI);
        const ri = Math.max(4, (rOuter + radOffset) - thick * thickScale * taper);
        ctx.lineTo(Math.cos(a) * ri, Math.sin(a) * ri);
      }
      ctx.closePath();
    };

    // Layer 1: Outer smoky drag glow
    ctx.shadowBlur = sl.isCrit ? 16 : (sl.isAxe ? 12 : 8);
    ctx.shadowColor = sl.glow;
    ctx.fillStyle = sl.glow;
    ctx.globalAlpha = fade * 0.45;
    buildCrescent(1.45, 2);
    ctx.fill();

    // Layer 2: Main weighted blade smear
    ctx.shadowBlur = 0;
    ctx.fillStyle = sl.color;
    ctx.globalAlpha = fade * 0.88;
    buildCrescent(1.0, 0);
    ctx.fill();

    // Layer 3: White-hot razor leading highlight
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = fade * (sl.isCrit ? 0.92 : 0.65);
    buildCrescent(0.36, 0.5);
    ctx.fill();

    ctx.restore();
  });

  // 10. Jagged Chain Lightning Arcs (King Auto-Attack & Thunder Storm)
  game.state.lightningArcs.forEach(arc => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, arc.life / arc.maxLife);
    ctx.shadowBlur = 12;
    ctx.shadowColor = arc.glow;
    ctx.strokeStyle = arc.color;
    ctx.lineWidth = arc.width;
    ctx.beginPath();
    ctx.moveTo(arc.x1, arc.y1);
    const segs = 6;
    for (let s = 1; s < segs; s++) {
      const t = s / segs;
      const jitter = (Math.random() - 0.5) * 24;
      ctx.lineTo(arc.x1 + (arc.x2 - arc.x1) * t + jitter, arc.y1 + (arc.y2 - arc.y1) * t + jitter);
    }
    ctx.lineTo(arc.x2, arc.y2);
    ctx.stroke();
    ctx.restore();
  });

  // 11. Particles, Drag Spark Streaks & Floating Texts
  game.state.particles.forEach(pt => {
    ctx.save();
    const alpha = Math.max(0, pt.life / pt.maxLife);
    ctx.globalAlpha = alpha;
    if (pt.type === 'ring') {
      ctx.strokeStyle = pt.color; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.stroke();
    } else if (pt.type === 'streak') {
      const spd = Math.hypot(pt.vx, pt.vy);
      const ang = Math.atan2(pt.vy, pt.vx);
      const drawLen = Math.max(2.5, pt.len * Math.min(1.2, spd / 110 + 0.25));
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = pt.width * alpha + 0.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      ctx.lineTo(pt.x - Math.cos(ang) * drawLen, pt.y - Math.sin(ang) * drawLen);
      ctx.stroke();
    } else {
      ctx.fillStyle = pt.color;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  });

  game.state.floatingTexts.forEach(ft => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
    ctx.font = `bold ${ft.size}px "Noto Sans SC", sans-serif`;
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(0,0,0,0.85)'; ctx.lineWidth = 3;
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  });

  // 12. Subtle Dark Gothic Vignette
  const vig = ctx.createRadialGradient(MAP_W / 2, MAP_H / 2, MAP_H * 0.38, MAP_W / 2, MAP_H / 2, MAP_W * 0.65);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(4,5,10,0.48)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, MAP_W, MAP_H);

  ctx.restore();
}

export function renderSidebarPortraits() {
  const canvases = document.querySelectorAll('.portrait-canvas');
  if (!canvases.length) return;
  const t = game.state ? game.state.time : performance.now() / 1000;

  canvases.forEach(pc => {
    const pctx = pc.getContext('2d');
    pctx.clearRect(0, 0, pc.width, pc.height);

    // Dark gothic radial backdrop
    const bg = pctx.createRadialGradient(pc.width / 2, pc.height / 2, 4, pc.width / 2, pc.height / 2, pc.width * 0.55);
    bg.addColorStop(0, '#27273a');
    bg.addColorStop(1, '#0c0d14');
    pctx.fillStyle = bg;
    pctx.fillRect(0, 0, pc.width, pc.height);

    const kind = pc.dataset.kind;
    pctx.save();
    if (kind === 'king') {
      pctx.translate(pc.width / 2, pc.height * 0.62);
      DarkDungeonModels.drawDungeonKing(pctx, { hitFlash: 0, castAnim: 0.2 }, t, 1.05);
    } else if (kind === 'orb') {
      pctx.translate(pc.width / 2, pc.height * 0.56);
      DarkDungeonModels.drawBloodOrb(pctx, game.state && game.state.orb ? game.state.orb : { hitFlash: 0, castAnim: 0.2 }, t, 1.05);
    } else if (kind === 'sarcophagus') {
      const sid = parseInt(pc.dataset.sarcId || '0', 10);
      const sarc = (game.state && game.state.sarcophagi && game.state.sarcophagi[sid]) || { level: 1, cd: 0, activeTimer: 0 };
      pctx.translate(pc.width / 2, pc.height * 0.54);
      DarkDungeonModels.drawSarcophagus(pctx, sarc, t, 1.25);
    } else {
      const level = parseInt(pc.dataset.level || '1', 10);
      pctx.translate(pc.width / 2, pc.height * 0.64);
      DarkDungeonModels.drawSkeleton(pctx, {
        typeKey: kind,
        level,
        time: t,
        swingAnim: 0,
        facing: 1,
        hitFlash: 0,
        hasteActive: false,
        scale: pc.width > 64 ? 1.85 : 1.15,
        walking: false
      });
    }
    pctx.restore();
  });
}
