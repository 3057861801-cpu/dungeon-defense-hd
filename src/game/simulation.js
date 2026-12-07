/**
 * Main Combat Simulation Loop, Wave Spawning, Damage Resolution & VFX Particles
 */
import { MAP_W } from '../config/maps.js';
import { SKELETON_TYPES, ENEMY_TYPES, WAVES } from '../config/units.js';
import { game } from '../state.js';
import { sfx } from '../audio.js';
import {
  updateHUD,
  updateSkillButtonsUI,
  updateSelectedPanelLive,
  renderTacticalPanel,
  showToast,
  endGame
} from '../ui.js';

export function startNextWave(early) {
  if (!game.state || !game.state.running || game.state.waveActive || game.state.wave >= WAVES.length) return;

  if (early && game.state.waveCooldown > 0.5) {
    const bonus = Math.max(5, Math.ceil(game.state.waveCooldown * 4));
    game.state.gold += bonus;
    addFloatingText(MAP_W / 2, 95, `提前出兵奖励 +${bonus} 🪙`, '#fbbf24', 16);
    sfx.play('coin');
  }

  game.state.wave++;
  game.state.waveActive = true;
  game.state.waveCooldown = 0;
  game.state.spawnTimer = 0;
  game.state.spawnQueue = [];

  const waveDef = WAVES[game.state.wave - 1];
  let t = 0.2;
  waveDef.spawns.forEach(group => {
    for (let i = 0; i < group.count; i++) {
      game.state.spawnQueue.push({ type: group.type, delay: t });
      t += group.interval;
    }
  });

  showToast(`⚔️ 第 ${game.state.wave}/${WAVES.length} 波：${waveDef.desc}`);
  updateHUD();
  renderTacticalPanel();
}

export function spawnEnemy(typeKey) {
  const def = ENEMY_TYPES[typeKey];
  const pathIdx = game.state.map.paths.length > 1
    ? (game.state.spawnLaneToggle++ % game.state.map.paths.length)
    : 0;
  const startPt = game.state.map.paths[pathIdx][0];
  const waveScale = 1 + (game.state.wave - 1) * 0.095;
  const maxHp = Math.round(def.hp * waveScale * game.state.diff.hpMult);
  const dmg = Math.round(def.dmg * (1 + (game.state.wave - 1) * 0.045) * game.state.diff.dmgMult);
  const gold = Math.max(5, Math.round(def.gold * game.state.diff.goldMult));

  game.state.enemies.push({
    typeKey,
    name: def.name,
    color: def.color,
    accent: def.accent,
    x: startPt.x + (Math.random() * 16 - 8),
    y: startPt.y + (Math.random() * 10 - 5),
    pathIdx,
    wpIdx: 1,
    hp: maxHp,
    maxHp,
    dmg,
    atkSpeed: def.atkSpeed,
    atkCooldown: 0,
    speed: def.speed,
    range: def.range,
    armor: def.armor,
    gold,
    score: def.score,
    radius: def.radius,
    ranged: !!def.ranged,
    healer: !!def.healer,
    healCooldown: 1.5,
    boss: !!def.boss,
    targetUnit: null,
    burnTimer: 0,
    burnDps: 8,
    poisonTimer: 0,
    hitFlash: 0
  });
}

export function updateGame(dt) {
  if (!game.state || !game.state.running || game.state.paused) return;

  const scaledDt = dt * game.state.speed;
  game.state.time += scaledDt;
  if (game.state.screenShake > 0) game.state.screenShake = Math.max(0, game.state.screenShake - dt);

  // 1. Wave Spawning & Cooldown
  if (game.state.waveActive) {
    if (game.state.spawnQueue.length > 0) {
      game.state.spawnTimer += scaledDt;
      while (game.state.spawnQueue.length > 0 && game.state.spawnTimer >= game.state.spawnQueue[0].delay) {
        spawnEnemy(game.state.spawnQueue.shift().type);
      }
    } else if (game.state.enemies.length === 0) {
      game.state.waveActive = false;
      const waveBonus = 30 + game.state.wave * 8;
      game.state.gold += waveBonus;
      game.state.score += game.state.wave * 100;
      addFloatingText(MAP_W / 2, 180, `第 ${game.state.wave} 波守卫成功! +${waveBonus} 金`, '#34d399', 20);
      sfx.play('coin');
      if (game.state.wave >= WAVES.length) {
        endGame(true);
        return;
      }
      game.state.waveCooldown = 8.0;
      renderTacticalPanel();
    }
  } else {
    game.state.waveCooldown -= scaledDt;
    if (game.state.waveCooldown <= 0) startNextWave(false);
  }

  // 2. Gates & Dungeon King Update
  game.state.gates.forEach(g => { if (g.hitFlash > 0) g.hitFlash = Math.max(0, g.hitFlash - scaledDt * 5); });

  const hasteActive = game.state.king && game.state.king.skills.haste.activeTimer > 0;
  const slowActive = game.state.king && game.state.king.skills.slow.activeTimer > 0;

  if (game.state.king) {
    const k = game.state.king;
    if (k.hitFlash > 0) k.hitFlash = Math.max(0, k.hitFlash - scaledDt * 5);
    if (k.castAnim > 0) k.castAnim = Math.max(0, k.castAnim - scaledDt * 3);
    if (k.atkCooldown > 0) k.atkCooldown -= scaledDt;

    Object.values(k.skills).forEach(sk => {
      if (sk.cd > 0) sk.cd = Math.max(0, sk.cd - scaledDt);
      if (sk.activeTimer > 0) sk.activeTimer = Math.max(0, sk.activeTimer - scaledDt);
    });

    // King auto-casts dark lightning bolts at enemies nearing the throne
    if (k.atkCooldown <= 0) {
      let bestTarget = null, bestD = Infinity;
      for (const e of game.state.enemies) {
        if (e.hp <= 0) continue;
        const d = Math.hypot(e.x - k.x, e.y - k.y);
        if (d <= k.range && d < bestD) { bestD = d; bestTarget = e; }
      }
      if (bestTarget) {
        k.atkCooldown = k.atkSpeed;
        k.castAnim = 0.65;
        sfx.play('magic');
        game.state.lightningArcs.push({
          x1: k.x + 14, y1: k.y - 16, x2: bestTarget.x, y2: bestTarget.y,
          color: '#e9d5ff', glow: '#9333ea', life: 0.22, maxLife: 0.22, width: 2.5
        });
        damageEnemy(bestTarget, k.dmg + game.state.wave * 2, false);
        spawnParticles(bestTarget.x, bestTarget.y, '#a855f7', 6);
      }
    }
  }

  if (game.state.orb) {
    const orb = game.state.orb;
    if (orb.hitFlash > 0) orb.hitFlash = Math.max(0, orb.hitFlash - scaledDt * 5);
    if (orb.castAnim > 0) orb.castAnim = Math.max(0, orb.castAnim - scaledDt * 3);
    if (orb.atkCooldown > 0) orb.atkCooldown -= scaledDt;

    Object.values(orb.skills).forEach(sk => {
      if (sk.cd > 0) sk.cd = Math.max(0, sk.cd - scaledDt);
      if (sk.activeTimer > 0) sk.activeTimer = Math.max(0, sk.activeTimer - scaledDt);
    });

    // Passive auto-cast crimson lightning at nearest enemy within orb.range
    if (orb.atkCooldown <= 0) {
      let bestTarget = null, bestD = Infinity;
      for (const e of game.state.enemies) {
        if (e.hp <= 0) continue;
        const d = Math.hypot(e.x - orb.x, e.y - orb.y);
        if (d <= orb.range && d < bestD) { bestD = d; bestTarget = e; }
      }
      if (bestTarget) {
        orb.atkCooldown = orb.atkSpeed;
        orb.castAnim = 0.6;
        sfx.play('magic');
        game.state.lightningArcs.push({
          x1: orb.x, y1: orb.y - 12, x2: bestTarget.x, y2: bestTarget.y,
          color: '#ffe4e6', glow: '#e11d48', life: 0.22, maxLife: 0.22, width: 2.6
        });
        const autoDmg = orb.dmg + game.state.wave * 2;
        damageEnemy(bestTarget, autoDmg, false);
        spawnParticles(bestTarget.x, bestTarget.y, '#f43f5e', 6);
        if (orb.hp < orb.maxHp) {
          orb.hp = Math.min(orb.maxHp, orb.hp + Math.max(2, Math.round(autoDmg * 0.10)));
        }
      }
    }

    // Active Life Drain channeling (tethers up to 4 enemies within 290px)
    if (orb.skills.drain.activeTimer > 0) {
      orb.drainTargets = game.state.enemies
        .filter(e => e.hp > 0 && Math.hypot(e.x - orb.x, e.y - orb.y) <= 290)
        .sort((a, b) => Math.hypot(a.x - orb.x, a.y - orb.y) - Math.hypot(b.x - orb.x, b.y - orb.y))
        .slice(0, 4);

      orb.drainTickTimer -= scaledDt;
      if (orb.drainTickTimer <= 0 && orb.drainTargets.length > 0) {
        orb.drainTickTimer = 0.50;
        orb.castAnim = Math.max(orb.castAnim, 0.5);
        const tickDmg = 18 + game.state.wave * 1.8;
        let totalDrained = 0;

        orb.drainTargets.forEach(t => {
          if (t.hp <= 0) return;
          damageEnemy(t, tickDmg, false);
          totalDrained += tickDmg;
          // Blood particles flowing from enemy toward the Blood-Orb
          const ang = Math.atan2((orb.y - 12) - t.y, orb.x - t.x);
          for (let p = 0; p < 3; p++) {
            game.state.particles.push({
              type: 'dot', x: t.x, y: t.y,
              vx: Math.cos(ang + (Math.random() - 0.5) * 0.35) * 140,
              vy: Math.sin(ang + (Math.random() - 0.5) * 0.35) * 140,
              r: 2.8, color: '#fb7185', life: 0.38, maxLife: 0.38
            });
          }
        });

        const totalHeal = Math.round(totalDrained * 0.45);
        const orbMissing = Math.max(0, orb.maxHp - orb.hp);
        const orbHeal = Math.min(orbMissing, totalHeal);
        if (orbHeal > 0) {
          orb.hp += orbHeal;
          addFloatingText(orb.x, orb.y - 42, `+${Math.round(orbHeal)} 吸血`, '#fb7185', 13);
        }
        // Overflow blood healing restores injured skeletons guarding the sanctum
        const overflow = Math.round((totalHeal - orbHeal) * 0.40);
        if (overflow > 4) {
          game.state.slots.forEach(s => {
            const u = s.unit;
            if (u && !u.dead && u.hp < u.maxHp && Math.hypot(u.x - orb.x, u.y - orb.y) <= 185) {
              const uHeal = Math.min(u.maxHp - u.hp, overflow);
              u.hp += uHeal;
              if (uHeal >= 8) spawnParticles(u.x, u.y, '#fb7185', 4);
            }
          });
        }
      }
    } else {
      orb.drainTargets = [];
    }
  }

  // 2c. Ancient Sarcophagi & Poison Gas Clouds Update (Map 4)
  if (game.state.sarcophagi && game.state.sarcophagi.length > 0) {
    game.state.sarcophagi.forEach(s => {
      if (s.cd > 0) s.cd = Math.max(0, s.cd - scaledDt);
      if (s.activeTimer > 0) s.activeTimer = Math.max(0, s.activeTimer - scaledDt);
    });
  }
  for (let i = game.state.poisonClouds.length - 1; i >= 0; i--) {
    const pc = game.state.poisonClouds[i];
    pc.life -= scaledDt;
    if (pc.life <= 0) {
      game.state.poisonClouds.splice(i, 1);
      continue;
    }
    if (Math.random() < 0.45) {
      const ang = Math.random() * Math.PI * 2;
      const dist = Math.random() * pc.radius * 0.85;
      game.state.particles.push({
        type: 'dot',
        x: pc.x + Math.cos(ang) * dist,
        y: pc.y + Math.sin(ang) * dist,
        vx: (Math.random() - 0.5) * 18,
        vy: -16 - Math.random() * 24,
        r: 2.5 + Math.random() * 3,
        color: Math.random() < 0.5 ? '#4ade80' : '#a3e635',
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8
      });
    }
  }

  // 3. Skeletons Update
  const skelAtkMult = hasteActive ? 1.65 : 1.0;
  const skelMoveMult = hasteActive ? 1.50 : 1.0;

  game.state.slots.forEach(slot => {
    const u = slot.unit;
    if (!u) return;

    if (u.hitFlash > 0) u.hitFlash = Math.max(0, u.hitFlash - scaledDt * 5);
    if (u.swingAnim > 0) {
      const swingDecay = u.typeKey === 'axeman' ? 1.85 : (u.typeKey === 'swordsman' ? 2.35 : 2.6);
      u.swingAnim = Math.max(0, u.swingAnim - scaledDt * swingDecay);
    }

    if (u.dead) {
      u.respawnTimer += scaledDt;
      if (u.respawnTimer >= u.respawnDuration) {
        u.dead = false; u.respawnTimer = 0; u.hp = u.maxHp;
        u.x = u.homeX; u.y = u.homeY;
        sfx.play('revive');
        spawnParticles(u.x, u.y, '#38bdf8', 14);
        addFloatingText(u.x, u.y - 18, '骷髅复活!', '#38bdf8', 13);
      }
      return;
    }

    const stats = SKELETON_TYPES[u.typeKey].levels[u.level - 1];
    if (u.atkCooldown > 0) u.atkCooldown -= scaledDt;
    if (u.tauntCooldown > 0) u.tauntCooldown -= scaledDt;

    // Haste glowing trail
    if (hasteActive && Math.random() < 0.25) {
      spawnParticles(u.x, u.y, Math.random() < 0.5 ? '#fbbf24' : '#a78bfa', 1);
    }

    // Axeman Taunt Aura
    if (u.typeKey === 'axeman' && u.tauntCooldown <= 0) {
      let taunted = false;
      game.state.enemies.forEach(e => {
        if (e.hp > 0 && Math.hypot(e.x - u.x, e.y - u.y) <= stats.tauntRadius) {
          e.targetUnit = u;
          taunted = true;
        }
      });
      if (taunted) {
        u.tauntCooldown = 2.4;
        game.state.particles.push({
          type: 'ring', x: u.x, y: u.y, r: 10, maxR: stats.tauntRadius,
          color: '#fb923c', life: 0.42, maxLife: 0.42
        });
      }
    }

    // Target enemy within aggroRange of home slot
    let target = null, bestDist = Infinity;
    for (const e of game.state.enemies) {
      if (e.hp <= 0) continue;
      if (Math.hypot(e.x - u.homeX, e.y - u.homeY) <= stats.aggroRange) {
        const dSelf = Math.hypot(e.x - u.x, e.y - u.y);
        if (dSelf < bestDist) { bestDist = dSelf; target = e; }
      }
    }

    if (u.typeKey === 'archer') {
      if (target && u.atkCooldown <= 0) {
        u.facing = target.x >= u.x ? 1 : -1;
        u.atkCooldown = stats.atkSpeed / skelAtkMult;
        u.swingAnim = 1;
        sfx.play('bow');
        game.state.projectiles.push({
          x: u.x, y: u.y - 8, tx: target.x, ty: target.y,
          target, speed: 430, dmg: stats.dmg,
          fire: stats.fire, splashRadius: stats.splashRadius, burnDps: stats.burnDps || 8, fromEnemy: false
        });
      }
    } else {
      if (target) {
        const dx = target.x - u.x, dy = target.y - u.y;
        const dist = Math.hypot(dx, dy);
        u.facing = dx >= 0 ? 1 : -1;

        if (dist <= stats.atkRange + target.radius * 0.5) {
          if (u.atkCooldown <= 0) {
            u.atkCooldown = stats.atkSpeed / skelAtkMult;
            u.swingAnim = 1;
            let dmg = stats.dmg;
            let isCrit = false;
            if (u.typeKey === 'swordsman' && Math.random() < stats.critChance) {
              dmg *= 2; isCrit = true;
              sfx.play('crit');
              game.state.screenShake = Math.max(game.state.screenShake, 0.11);
              addFloatingText(target.x, target.y - 22, `暴击 ${dmg}!`, '#fbbf24', 15);
            } else {
              sfx.play('sword');
            }
            const strikeAngle = Math.atan2(dy, dx);
            const isAxe = u.typeKey === 'axeman';
            // Spawn weighty tapered crescent slash smear with trailing drag
            const dur = isAxe ? 0.46 : (isCrit ? 0.42 : 0.34);
            game.state.slashEffects.push({
              x: u.x + Math.cos(strikeAngle) * 10,
              y: u.y - 4 + Math.sin(strikeAngle) * 10,
              vx: Math.cos(strikeAngle) * (isAxe ? 28 : 38),
              vy: Math.sin(strikeAngle) * (isAxe ? 28 : 38),
              angle: strikeAngle,
              radius: isAxe ? 28 + u.level * 3 : (isCrit ? 30 + u.level * 2 : 23 + u.level * 2),
              arcSpan: isAxe ? 2.25 : (isCrit ? 2.4 : 1.85),
              thickness: isAxe ? 9.5 : (isCrit ? 8.5 : 6.0),
              dir: u.facing,
              isCrit,
              isAxe,
              color: isCrit ? '#fbbf24' : (isAxe ? (u.level === 3 ? '#f97316' : '#fb923c') : (u.level === 3 ? '#f43f5e' : '#e2e8f0')),
              glow: isCrit ? '#f59e0b' : (isAxe ? '#ea580c' : (u.level === 3 ? '#e11d48' : '#38bdf8')),
              life: dur,
              maxLife: dur
            });
            if (isCrit) {
              // Secondary cross-slash afterimage on critical strikes
              game.state.slashEffects.push({
                x: target.x, y: target.y - 4,
                vx: Math.cos(strikeAngle) * 18, vy: Math.sin(strikeAngle) * 18,
                angle: strikeAngle + 0.35, radius: 24, arcSpan: 1.9, thickness: 5.5,
                dir: -u.facing, isCrit: true, isAxe: false,
                color: '#fef08a', glow: '#f43f5e', life: 0.32, maxLife: 0.32
              });
            }
            // Directional impact recoil & elongated drag sparks
            const knock = isCrit ? 7.5 : (isAxe ? 6.5 : 4.2);
            target.recoilX = (target.recoilX || 0) + Math.cos(strikeAngle) * knock;
            target.recoilY = (target.recoilY || 0) + Math.sin(strikeAngle) * knock;
            spawnImpactStreaks(target.x, target.y - 4, strikeAngle, isCrit ? '#fbbf24' : (isAxe ? '#fb923c' : '#f8fafc'), isCrit ? 9 : (isAxe ? 7 : 5));
            damageEnemy(target, dmg, isCrit);
          }
        } else {
          const spd = 78 * skelMoveMult;
          u.x += (dx / dist) * spd * scaledDt;
          u.y += (dy / dist) * spd * scaledDt;
        }
      } else {
        const dx = u.homeX - u.x, dy = u.homeY - u.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 3) {
          const spd = 65 * skelMoveMult;
          u.x += (dx / dist) * spd * scaledDt;
          u.y += (dy / dist) * spd * scaledDt;
        }
      }
    }
  });

  // 4. Enemies Update
  const enemyMoveMult = slowActive ? 0.55 : 1.0;
  const enemyAtkCdMult = slowActive ? (1 / 0.65) : 1.0; // -35% attack speed
  const recoilDamp = Math.pow(0.0008, scaledDt);

  for (let i = game.state.enemies.length - 1; i >= 0; i--) {
    const e = game.state.enemies[i];
    if (e.hp <= 0) { game.state.enemies.splice(i, 1); continue; }

    if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - scaledDt * 5);
    if (e.atkCooldown > 0) e.atkCooldown -= scaledDt;
    if (e.recoilX) { e.recoilX *= recoilDamp; if (Math.abs(e.recoilX) < 0.1) e.recoilX = 0; }
    if (e.recoilY) { e.recoilY *= recoilDamp; if (Math.abs(e.recoilY) < 0.1) e.recoilY = 0; }

    // Burn DoT
    if (e.burnTimer > 0) {
      e.burnTimer -= scaledDt;
      e.hp -= (e.burnDps || 8) * scaledDt;
      if (Math.random() < 0.2) spawnParticles(e.x, e.y, '#f97316', 1);
      if (e.hp <= 0) { onEnemyKilled(e); game.state.enemies.splice(i, 1); continue; }
    }

    // Sarcophagus Poison Gas Cloud Exposure & Residual Poison DoT (Map 4)
    let gasSlowMult = 1.0;
    if (game.state.poisonClouds.length > 0) {
      let maxCloudSlow = 0;
      for (const pc of game.state.poisonClouds) {
        if (Math.hypot(e.x - pc.x, e.y - pc.y) <= pc.radius) {
          e.hp -= pc.dps * scaledDt;
          e.poisonTimer = 3.0;
          if (pc.slow > maxCloudSlow) maxCloudSlow = pc.slow;
        }
      }
      if (maxCloudSlow > 0) gasSlowMult = 1 - maxCloudSlow;
      if (e.hp <= 0) { onEnemyKilled(e); game.state.enemies.splice(i, 1); continue; }
    }
    if (e.poisonTimer > 0) {
      e.poisonTimer -= scaledDt;
      e.hp -= (9 + game.state.wave * 1.0) * scaledDt;
      if (Math.random() < 0.22) spawnParticles(e.x, e.y - 4, '#4ade80', 1);
      if (e.hp <= 0) { onEnemyKilled(e); game.state.enemies.splice(i, 1); continue; }
    }

    const effectiveMoveMult = enemyMoveMult * gasSlowMult;

    // Cleric Healing (scales smoothly with wave)
    if (e.healer) {
      e.healCooldown -= scaledDt;
      if (e.healCooldown <= 0) {
        let healed = false;
        const healAmt = 32 + game.state.wave * 3;
        for (const ally of game.state.enemies) {
          if (ally.hp > 0 && ally.hp < ally.maxHp && Math.hypot(ally.x - e.x, ally.y - e.y) <= 115) {
            ally.hp = Math.min(ally.maxHp, ally.hp + healAmt);
            spawnParticles(ally.x, ally.y, '#fef08a', 6);
            healed = true;
          }
        }
        e.healCooldown = healed ? 3.8 : 0.8;
        if (healed) sfx.play('heal');
      }
    }

    // Validate engaged skeleton target
    if (e.targetUnit && (e.targetUnit.dead || !game.state.slots[e.targetUnit.slotId].unit || Math.hypot(e.targetUnit.x - e.x, e.targetUnit.y - e.y) > (e.ranged ? e.range + 30 : 75))) {
      e.targetUnit = null;
    }

    // Acquire nearby skeleton
    if (!e.targetUnit) {
      const detectRange = e.ranged ? e.range : (e.typeKey === 'rogue' ? 26 : 52);
      let closestSkel = null, bestD = Infinity;
      for (const slot of game.state.slots) {
        const u = slot.unit;
        if (!u || u.dead) continue;
        if (!e.ranged && u.typeKey === 'archer' && Math.hypot(u.x - e.x, u.y - e.y) > 26) continue;
        const d = Math.hypot(u.x - e.x, u.y - e.y);
        if (d <= detectRange && d < bestD) { bestD = d; closestSkel = u; }
      }
      if (closestSkel) e.targetUnit = closestSkel;
    }

    // Priority 1: Fight Skeleton
    if (e.targetUnit) {
      const u = e.targetUnit;
      const dx = u.x - e.x, dy = u.y - e.y;
      const dist = Math.hypot(dx, dy);
      if (Math.abs(dx) > 1) e.facing = dx >= 0 ? 1 : -1;
      if (dist <= e.range + 10) {
        if (e.atkCooldown <= 0) {
          e.atkCooldown = e.atkSpeed * enemyAtkCdMult;
          if (e.ranged) {
            sfx.play('magic');
            game.state.projectiles.push({
              x: e.x, y: e.y - 6, tx: u.x, ty: u.y,
              targetUnit: u, speed: 320, dmg: e.dmg, fromEnemy: true, color: '#60a5fa'
            });
          } else {
            damageSkeleton(u, e.dmg);
          }
        }
      } else {
        e.x += (dx / dist) * e.speed * effectiveMoveMult * scaledDt;
        e.y += (dy / dist) * e.speed * effectiveMoveMult * scaledDt;
      }
      continue;
    }

    // Priority 2: Blocking Wooden Gate (Map 1)
    let blockingGate = null;
    for (const g of game.state.gates) {
      if (g.hp > 0 && e.wpIdx <= g.waypointIdx) {
        const stopDist = e.ranged ? Math.min(e.range, 130) : 44;
        if (Math.hypot(g.x - e.x, g.y - e.y) <= stopDist) { blockingGate = g; break; }
      }
    }
    if (blockingGate) {
      if (e.atkCooldown <= 0) {
        e.atkCooldown = e.atkSpeed * enemyAtkCdMult;
        if (e.ranged) {
          sfx.play('magic');
          game.state.projectiles.push({
            x: e.x, y: e.y - 6, tx: blockingGate.x, ty: blockingGate.y,
            targetGate: blockingGate, speed: 320, dmg: e.dmg, fromEnemy: true, color: '#60a5fa'
          });
        } else {
          damageGate(blockingGate, e.dmg);
        }
      }
      continue;
    }

    // Priority 3: Attack Dungeon King when in range (Map 2)
    if (game.state.king) {
      const k = game.state.king;
      const dKing = Math.hypot(k.x - e.x, k.y - e.y);
      const kingEngageRange = e.ranged ? e.range : 44;
      if (dKing <= kingEngageRange) {
        if (e.atkCooldown <= 0) {
          e.atkCooldown = e.atkSpeed * enemyAtkCdMult;
          if (e.ranged) {
            sfx.play('magic');
            game.state.projectiles.push({
              x: e.x, y: e.y - 6, tx: k.x, ty: k.y,
              targetKing: true, speed: 320, dmg: e.dmg, fromEnemy: true, color: '#60a5fa'
            });
          } else {
            damageKing(e.dmg);
          }
        }
        continue;
      }
    }

    // Priority 3b: Attack Blood-Orb when in range (Map 3)
    if (game.state.orb) {
      const orb = game.state.orb;
      const dOrb = Math.hypot(orb.x - e.x, orb.y - e.y);
      const orbEngageRange = e.ranged ? e.range : 46;
      if (dOrb <= orbEngageRange) {
        if (e.atkCooldown <= 0) {
          e.atkCooldown = e.atkSpeed * enemyAtkCdMult;
          if (e.ranged) {
            sfx.play('magic');
            game.state.projectiles.push({
              x: e.x, y: e.y - 6, tx: orb.x, ty: orb.y - 10,
              targetOrb: true, speed: 320, dmg: e.dmg, fromEnemy: true, color: '#60a5fa'
            });
          } else {
            damageOrb(e.dmg);
          }
        }
        continue;
      }
    }

    // Priority 4: Advance along Map Waypoints
    const path = game.state.map.paths[e.pathIdx];
    const wp = path[e.wpIdx];
    if (!wp) {
      if (!game.state.king && !game.state.orb) {
        // Map 1 & Map 4: Entered Dungeon / Abyssal Portal
        const portalPos = game.state.map.portalPos || { x: 135, y: 125 };
        const lifeLoss = e.boss ? 3 : 1;
        game.state.lives = Math.max(0, game.state.lives - lifeLoss);
        addFloatingText(portalPos.x, portalPos.y - 15, `${game.state.map.hasPortal ? '传送门失守' : '地牢失守'} -${lifeLoss}!`, '#ef4444', 18);
        spawnParticles(portalPos.x, portalPos.y, game.state.map.hasPortal ? '#38bdf8' : '#10b981', 18);
        sfx.play('collapse');
        game.state.enemies.splice(i, 1);
        updateHUD();
        if (game.state.lives <= 0) { endGame(false); return; }
      }
      continue;
    }

    const dx = wp.x - e.x, dy = wp.y - e.y;
    const dist = Math.hypot(dx, dy);
    if (Math.abs(dx) > 1) e.facing = dx >= 0 ? 1 : -1;
    if (dist < 10) {
      e.wpIdx++;
    } else {
      e.x += (dx / dist) * e.speed * effectiveMoveMult * scaledDt;
      e.y += (dy / dist) * e.speed * effectiveMoveMult * scaledDt;
    }
  }

  // 5. Projectiles Update
  for (let i = game.state.projectiles.length - 1; i >= 0; i--) {
    const p = game.state.projectiles[i];
    if (p.target && p.target.hp > 0) { p.tx = p.target.x; p.ty = p.target.y; }
    if (p.targetUnit && !p.targetUnit.dead) { p.tx = p.targetUnit.x; p.ty = p.targetUnit.y; }

    const dx = p.tx - p.x, dy = p.ty - p.y;
    const dist = Math.hypot(dx, dy);
    const step = p.speed * scaledDt;

    if (p.fire && Math.random() < 0.6) spawnParticles(p.x, p.y, '#f97316', 1);

    if (dist <= step + 6) {
      if (p.fromEnemy) {
        if (p.targetUnit && !p.targetUnit.dead) damageSkeleton(p.targetUnit, p.dmg);
        else if (p.targetGate && p.targetGate.hp > 0) damageGate(p.targetGate, p.dmg);
        else if (p.targetKing && game.state.king) damageKing(p.dmg);
        else if (p.targetOrb && game.state.orb) damageOrb(p.dmg);
        spawnParticles(p.tx, p.ty, p.color || '#60a5fa', 6);
      } else {
        if (p.fire && p.splashRadius > 0) {
          sfx.play('explosion');
          spawnParticles(p.tx, p.ty, '#f97316', 16);
          spawnParticles(p.tx, p.ty, '#fde047', 10);
          game.state.particles.push({
            type: 'ring', x: p.tx, y: p.ty, r: 8, maxR: p.splashRadius,
            color: '#f97316', life: 0.32, maxLife: 0.32
          });
          game.state.enemies.forEach(e => {
            if (e.hp > 0 && Math.hypot(e.x - p.tx, e.y - p.ty) <= p.splashRadius) {
              e.burnTimer = 2.5;
              e.burnDps = Math.max(e.burnDps || 0, p.burnDps || 8);
              const hitDmg = e === p.target ? p.dmg : Math.round(p.dmg * 0.70);
              damageEnemy(e, hitDmg, false);
            }
          });
        } else if (p.target && p.target.hp > 0) {
          damageEnemy(p.target, p.dmg, false);
          spawnParticles(p.tx, p.ty, '#e5e7eb', 4);
        }
      }
      game.state.projectiles.splice(i, 1);
    } else {
      p.x += (dx / dist) * step;
      p.y += (dy / dist) * step;
    }
  }

  // 6. Particles, Slash Smears, Lightning Arcs & Floating Texts
  const dragFactor = Math.pow(0.06, scaledDt);
  for (let i = game.state.particles.length - 1; i >= 0; i--) {
    const pt = game.state.particles[i];
    pt.life -= scaledDt;
    if (pt.life <= 0) { game.state.particles.splice(i, 1); continue; }
    if (pt.type === 'ring') {
      pt.r += (pt.maxR - pt.r) * Math.min(1, scaledDt * 10);
    } else if (pt.type === 'streak') {
      pt.x += pt.vx * scaledDt;
      pt.y += pt.vy * scaledDt;
      pt.vx *= dragFactor;
      pt.vy *= dragFactor;
    } else {
      pt.x += pt.vx * scaledDt;
      pt.y += pt.vy * scaledDt;
    }
  }

  for (let i = game.state.slashEffects.length - 1; i >= 0; i--) {
    const sl = game.state.slashEffects[i];
    sl.life -= scaledDt;
    if (sl.life <= 0) { game.state.slashEffects.splice(i, 1); continue; }
    sl.x += sl.vx * scaledDt;
    sl.y += sl.vy * scaledDt;
    sl.vx *= dragFactor;
    sl.vy *= dragFactor;
  }

  for (let i = game.state.lightningArcs.length - 1; i >= 0; i--) {
    game.state.lightningArcs[i].life -= dt;
    if (game.state.lightningArcs[i].life <= 0) game.state.lightningArcs.splice(i, 1);
  }

  for (let i = game.state.floatingTexts.length - 1; i >= 0; i--) {
    const ft = game.state.floatingTexts[i];
    ft.life -= scaledDt;
    ft.y -= 26 * scaledDt;
    if (ft.life <= 0) game.state.floatingTexts.splice(i, 1);
  }

  // Periodic UI refresh
  game.uiTimer += dt;
  if (game.uiTimer >= 0.14) {
    game.uiTimer = 0;
    updateHUD();
    updateSkillButtonsUI();
    if (game.state.selected) updateSelectedPanelLive();
  }
}

export function spawnImpactStreaks(x, y, baseAngle, color, count = 6) {
  for (let i = 0; i < count; i++) {
    const spread = (Math.random() - 0.5) * 1.45;
    const ang = baseAngle + spread;
    const speed = 95 + Math.random() * 145;
    game.state.particles.push({
      type: 'streak',
      x, y,
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed,
      len: 7 + Math.random() * 8,
      width: 1.6 + Math.random() * 1.4,
      color,
      life: 0.24 + Math.random() * 0.22,
      maxLife: 0.46
    });
  }
}

export function damageEnemy(e, rawDmg, isCrit) {
  const dmg = Math.max(2, Math.round(rawDmg - e.armor));
  e.hp -= dmg;
  e.hitFlash = 1;
  if (!isCrit) addFloatingText(e.x, e.y - 14, `-${dmg}`, '#f87171', 12);
  if (e.hp <= 0) onEnemyKilled(e);
}

export function onEnemyKilled(e) {
  game.state.gold += e.gold;
  game.state.score += e.score;
  game.state.kills++;
  spawnParticles(e.x, e.y, '#dc2626', 10);
  addFloatingText(e.x, e.y - 22, `+${e.gold}🪙`, '#fbbf24', 13);
  sfx.play('coin');
}

export function damageSkeleton(u, rawDmg) {
  if (u.dead) return;
  const stats = SKELETON_TYPES[u.typeKey].levels[u.level - 1];
  const dmg = Math.max(2, Math.round(rawDmg - stats.armor));
  u.hp -= dmg;
  u.hitFlash = 1;
  if (u.hp <= 0) {
    u.hp = 0; u.dead = true; u.respawnTimer = 0;
    sfx.play('collapse');
    spawnParticles(u.x, u.y, '#e5e7eb', 14);
    addFloatingText(u.x, u.y - 16, '阵亡·复活读条', '#60a5fa', 12);
  }
}

export function damageGate(gate, dmg) {
  if (gate.hp <= 0) return;
  gate.hp = Math.max(0, gate.hp - dmg);
  gate.hitFlash = 1;
  sfx.play('gate');
  spawnParticles(gate.x + (Math.random() * 20 - 10), gate.y + (Math.random() * 20 - 10), '#92400e', 5);
  if (gate.hp <= 0) {
    sfx.play('explosion');
    spawnParticles(gate.x, gate.y, '#78350f', 26);
    showToast(`⚠️ ${gate.name}已被攻破！敌军正在涌入内城！`);
    renderTacticalPanel();
  }
}

export function damageKing(rawDmg) {
  if (!game.state || !game.state.king) return;
  const k = game.state.king;
  const dmg = Math.max(4, Math.round(rawDmg));
  k.hp = Math.max(0, k.hp - dmg);
  k.hitFlash = 1;
  sfx.play('gate');
  addFloatingText(k.x + (Math.random() * 20 - 10), k.y - 28, `-${dmg}`, '#f43f5e', 14);
  if (k.hp <= 0) {
    endGame(false);
  }
}

export function damageOrb(rawDmg) {
  if (!game.state || !game.state.orb) return;
  const orb = game.state.orb;
  const dmg = Math.max(4, Math.round(rawDmg));
  orb.hp = Math.max(0, orb.hp - dmg);
  orb.hitFlash = 1;
  sfx.play('gate');
  spawnParticles(orb.x + (Math.random() * 18 - 9), orb.y - 10, '#f43f5e', 4);
  addFloatingText(orb.x + (Math.random() * 20 - 10), orb.y - 34, `-${dmg}`, '#f43f5e', 14);
  if (orb.hp <= 0) {
    spawnParticles(orb.x, orb.y - 10, '#e11d48', 30);
    endGame(false);
  }
}

export function spawnParticles(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 25 + Math.random() * 85;
    game.state.particles.push({
      type: 'dot', x, y,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      r: 2 + Math.random() * 3, color,
      life: 0.25 + Math.random() * 0.35, maxLife: 0.6
    });
  }
}

export function addFloatingText(x, y, text, color, size = 13) {
  game.state.floatingTexts.push({ x, y, text, color, size, life: 0.9, maxLife: 0.9 });
}
