/**
 * Player Tactical Actions: King/Orb/Sarcophagus Skills, Skeleton Recruitment & Gate Repair
 */
import { SKELETON_TYPES, SARCOPHAGUS_LEVELS } from '../config/units.js';
import { game } from '../state.js';
import { sfx } from '../audio.js';
import { updateHUD, updateSkillButtonsUI, renderTacticalPanel, showToast } from '../ui.js';
import { damageEnemy, spawnParticles, addFloatingText } from './simulation.js';

export function castKingSkill(skillKey) {
  if (!game.state || !game.state.running || !game.state.king) return;
  const k = game.state.king;
  const sk = k.skills[skillKey];
  if (!sk) return;
  if (sk.cd > 0) {
    showToast(`技能冷却中，剩余 ${Math.ceil(sk.cd)} 秒`);
    return;
  }

  if (skillKey === 'haste') {
    sk.cd = sk.maxCd;
    sk.activeTimer = sk.duration;
    k.castAnim = 1;
    sfx.play('haste');
    game.state.slots.forEach(s => {
      if (s.unit && !s.unit.dead) spawnParticles(s.unit.x, s.unit.y, '#fbbf24', 10);
    });
    addFloatingText(k.x, k.y - 42, '⚡ 全军加速！', '#fbbf24', 18);
    showToast('⚡ 地牢之王施放【全军加速】：骷髅攻速+65%，移速+50%！');
  } else if (skillKey === 'slow') {
    sk.cd = sk.maxCd;
    sk.activeTimer = sk.duration;
    k.castAnim = 1;
    sfx.play('slow');
    game.state.enemies.forEach(e => spawnParticles(e.x, e.y, '#a855f7', 8));
    addFloatingText(k.x, k.y - 42, '❄️ 英雄减速！', '#c084fc', 18);
    showToast('❄️ 地牢之王施放【英雄减速】：全员移速-50%，攻速-35%！');
  } else if (skillKey === 'lightning') {
    const targets = game.state.enemies
      .filter(e => e.hp > 0)
      .sort((a, b) => Math.hypot(a.x - k.x, a.y - k.y) - Math.hypot(b.x - k.x, b.y - k.y))
      .slice(0, 5);

    if (targets.length === 0) {
      showToast('当前战场上没有可打击的敌人！');
      return;
    }

    sk.cd = sk.maxCd;
    k.castAnim = 1;
    game.state.screenShake = 0.28;
    sfx.play('thunder');

    const boltDmg = 135 + game.state.wave * 12;
    let prevX = k.x + 14, prevY = k.y - 20;
    targets.forEach(t => {
      game.state.lightningArcs.push({
        x1: prevX, y1: prevY, x2: t.x, y2: t.y,
        color: '#e0f2fe', glow: '#38bdf8', life: 0.35, maxLife: 0.35, width: 3.5
      });
      prevX = t.x; prevY = t.y;
      spawnParticles(t.x, t.y, '#38bdf8', 12);
      damageEnemy(t, boltDmg, false);
    });
    addFloatingText(k.x, k.y - 42, '🌩️ 雷霆风暴！', '#38bdf8', 18);
  }

  updateSkillButtonsUI();
}

export function healKing() {
  if (!game.state || !game.state.king) return;
  const k = game.state.king;
  if (k.hp >= k.maxHp) { showToast('地牢之王生命值已满！'); return; }
  if (game.state.gold < 65) { showToast('金币不足（需要 65 金币）！'); return; }

  game.state.gold -= 65;
  const healAmt = Math.round(k.maxHp * 0.25);
  k.hp = Math.min(k.maxHp, k.hp + healAmt);
  sfx.play('heal');
  spawnParticles(k.x, k.y, '#a855f7', 18);
  addFloatingText(k.x, k.y - 34, `+${healAmt} 黑暗治疗`, '#c084fc', 15);
  updateHUD();
  renderTacticalPanel();
}

export function castOrbSkill(skillKey) {
  if (!game.state || !game.state.running || !game.state.orb) return;
  const orb = game.state.orb;
  const sk = orb.skills[skillKey];
  if (!sk) return;
  if (sk.cd > 0) {
    showToast(`技能冷却中，剩余 ${Math.ceil(sk.cd)} 秒`);
    return;
  }

  if (skillKey === 'lightning') {
    const targets = game.state.enemies
      .filter(e => e.hp > 0)
      .sort((a, b) => Math.hypot(a.x - orb.x, a.y - orb.y) - Math.hypot(b.x - orb.x, b.y - orb.y))
      .slice(0, 6);

    if (targets.length === 0) {
      showToast('当前战场上没有可打击的敌人！');
      return;
    }

    sk.cd = sk.maxCd;
    orb.castAnim = 1;
    game.state.screenShake = 0.26;
    sfx.play('thunder');

    const boltDmg = 125 + game.state.wave * 11;
    let prevX = orb.x, prevY = orb.y - 12;
    let totalSiphon = 0;
    targets.forEach(t => {
      game.state.lightningArcs.push({
        x1: prevX, y1: prevY, x2: t.x, y2: t.y,
        color: '#ffe4e6', glow: '#e11d48', life: 0.36, maxLife: 0.36, width: 3.6
      });
      prevX = t.x; prevY = t.y;
      spawnParticles(t.x, t.y, '#f43f5e', 12);
      damageEnemy(t, boltDmg, false);
      totalSiphon += Math.round(boltDmg * 0.10);
    });
    if (orb.hp < orb.maxHp && totalSiphon > 0) {
      const heal = Math.min(orb.maxHp - orb.hp, totalSiphon);
      orb.hp += heal;
      addFloatingText(orb.x, orb.y - 54, `+${heal} 鲜血汲取`, '#fb7185', 13);
    }
    addFloatingText(orb.x, orb.y - 38, '⚡ 猩红闪电！', '#fda4af', 18);
    showToast(`⚡ 鲜血宝珠释放【猩红闪电】，连锁击穿 ${targets.length} 名英雄！`);
  } else if (skillKey === 'drain') {
    const nearby = game.state.enemies.filter(e => e.hp > 0 && Math.hypot(e.x - orb.x, e.y - orb.y) <= 290);
    if (nearby.length === 0) {
      showToast('宝珠 290 码范围内没有可吸取生命的敌人！');
      return;
    }

    sk.cd = sk.maxCd;
    sk.activeTimer = sk.duration;
    orb.drainTickTimer = 0.05;
    orb.castAnim = 1;
    sfx.play('drain');
    game.state.particles.push({
      type: 'ring', x: orb.x, y: orb.y, r: 16, maxR: 290,
      color: '#f43f5e', life: 0.5, maxLife: 0.5
    });
    addFloatingText(orb.x, orb.y - 38, '🩸 生命吸取！', '#fb7185', 18);
    showToast('🩸 鲜血宝珠施放【生命吸取】：持续虹吸最多 4 名英雄生命恢复宝珠与近卫！');
  }

  updateSkillButtonsUI();
}

export function healOrb() {
  if (!game.state || !game.state.orb) return;
  const orb = game.state.orb;
  if (orb.hp >= orb.maxHp) { showToast('鲜血宝珠生命值已满！'); return; }
  if (game.state.gold < 65) { showToast('金币不足（需要 65 金币）！'); return; }

  game.state.gold -= 65;
  const healAmt = Math.round(orb.maxHp * 0.25);
  orb.hp = Math.min(orb.maxHp, orb.hp + healAmt);
  sfx.play('heal');
  spawnParticles(orb.x, orb.y, '#f43f5e', 18);
  addFloatingText(orb.x, orb.y - 34, `+${healAmt} 献祭注血`, '#fb7185', 15);
  updateHUD();
  renderTacticalPanel();
}

export function triggerSarcophagus(id) {
  if (!game.state || !game.state.running || !game.state.sarcophagi || !game.state.sarcophagi[id]) return;
  const sarc = game.state.sarcophagi[id];
  const stats = SARCOPHAGUS_LEVELS[sarc.level - 1];
  if (sarc.cd > 0) {
    showToast(`${sarc.name}冷却中，剩余 ${Math.ceil(sarc.cd)} 秒`);
    return;
  }

  sarc.cd = stats.maxCd;
  sarc.activeTimer = stats.duration;
  sfx.play('poison');

  game.state.poisonClouds.push({
    sarcId: sarc.id,
    x: sarc.x,
    y: sarc.y,
    radius: stats.radius,
    dps: stats.dps + game.state.wave * 1.6,
    slow: stats.slow,
    life: stats.duration,
    maxLife: stats.duration
  });

  game.state.particles.push({
    type: 'ring', x: sarc.x, y: sarc.y, r: 16, maxR: stats.radius,
    color: '#4ade80', life: 0.55, maxLife: 0.55
  });
  spawnParticles(sarc.x, sarc.y, '#4ade80', 18);
  addFloatingText(sarc.x, sarc.y - 28, `☠️ ${sarc.name}毒气爆发！`, '#4ade80', 15);
  showToast(`☠️ 【${sarc.name} Lv.${sarc.level}】开启，释放 ${stats.radius} 码剧毒瘴气！`);
  updateSkillButtonsUI();
  renderTacticalPanel();
}

export function upgradeSarcophagus(id) {
  if (!game.state || !game.state.sarcophagi || !game.state.sarcophagi[id]) return;
  const sarc = game.state.sarcophagi[id];
  if (sarc.level >= 3) return;
  const curr = SARCOPHAGUS_LEVELS[sarc.level - 1];
  if (game.state.gold < curr.upgradeCost) {
    showToast(`金币不足（需要 ${curr.upgradeCost} 金币）！`);
    return;
  }

  game.state.gold -= curr.upgradeCost;
  sarc.level++;
  sarc.cd = Math.min(sarc.cd, SARCOPHAGUS_LEVELS[sarc.level - 1].maxCd);
  sfx.play('revive');
  spawnParticles(sarc.x, sarc.y, '#34d399', 18);
  addFloatingText(sarc.x, sarc.y - 26, `${sarc.name} Lv.${sarc.level}!`, '#34d399', 15);
  updateHUD();
  renderTacticalPanel();
}

export function recruitSkeleton(slotId, typeKey) {
  const slot = game.state.slots[slotId];
  const def = SKELETON_TYPES[typeKey];
  if (!slot || slot.unit || !def) return;
  if (game.state.gold < def.cost) { showToast('金币不足！'); return; }

  game.state.gold -= def.cost;
  const lv1 = def.levels[0];
  slot.unit = {
    slotId,
    typeKey,
    level: 1,
    x: slot.x,
    y: slot.y,
    homeX: slot.x,
    homeY: slot.y,
    hp: lv1.hp,
    maxHp: lv1.hp,
    totalInvested: def.cost,
    atkCooldown: 0,
    tauntCooldown: 0,
    dead: false,
    respawnTimer: 0,
    respawnDuration: 10,
    facing: 1,
    swingAnim: 0,
    hitFlash: 0
  };

  sfx.play('coin');
  spawnParticles(slot.x, slot.y, def.color, 12);
  updateHUD();
  renderTacticalPanel();
}

export function upgradeSkeleton(slotId) {
  const slot = game.state.slots[slotId];
  if (!slot || !slot.unit || slot.unit.level >= 3) return;
  const u = slot.unit;
  const def = SKELETON_TYPES[u.typeKey];
  const curr = def.levels[u.level - 1];
  if (game.state.gold < curr.upgradeCost) { showToast('金币不足！'); return; }

  game.state.gold -= curr.upgradeCost;
  u.totalInvested += curr.upgradeCost;
  u.level++;
  const next = def.levels[u.level - 1];
  const hpDiff = next.hp - u.maxHp;
  u.maxHp = next.hp;
  u.respawnDuration = u.level === 3 ? 7.0 : 8.5;
  if (!u.dead) u.hp = Math.min(u.maxHp, u.hp + hpDiff + 40);

  sfx.play('revive');
  spawnParticles(u.x, u.y, '#fbbf24', 18);
  addFloatingText(u.x, u.y - 20, `升级 Lv.${u.level}!`, '#fbbf24', 15);
  updateHUD();
  renderTacticalPanel();
}

export function healSkeleton(slotId) {
  const slot = game.state.slots[slotId];
  if (!slot || !slot.unit) return;
  const u = slot.unit;
  if (u.dead) { showToast('骨堆复活读条中，无法治疗'); return; }
  if (u.hp >= u.maxHp) { showToast('生命值已满！'); return; }
  const healCost = 25 + u.level * 10;
  if (game.state.gold < healCost) { showToast('金币不足！'); return; }

  game.state.gold -= healCost;
  u.hp = u.maxHp;
  sfx.play('heal');
  spawnParticles(u.x, u.y, '#4ade80', 14);
  addFloatingText(u.x, u.y - 18, '+满血治疗', '#4ade80', 14);
  updateHUD();
  renderTacticalPanel();
}

export function dismissSkeleton(slotId) {
  const slot = game.state.slots[slotId];
  if (!slot || !slot.unit) return;
  const refund = Math.round(slot.unit.totalInvested * 0.70); // 70% refund
  game.state.gold += refund;
  addFloatingText(slot.x, slot.y - 15, `+${refund} 金币`, '#fbbf24', 14);
  spawnParticles(slot.x, slot.y, '#9ca3af', 10);
  slot.unit = null;
  sfx.play('coin');
  updateHUD();
  renderTacticalPanel();
}

export function repairGate(gateId) {
  const gate = game.state.gates[gateId];
  if (!gate || gate.hp >= gate.maxHp) return;
  const cost = Math.max(25, Math.round((1 - gate.hp / gate.maxHp) * 100));
  if (game.state.gold < cost) { showToast('金币不足！'); return; }
  game.state.gold -= cost;
  gate.hp = gate.maxHp;
  sfx.play('heal');
  spawnParticles(gate.x, gate.y, '#f59e0b', 18);
  addFloatingText(gate.x, gate.y - 20, '城门已修复!', '#fbbf24', 15);
  updateHUD();
  renderTacticalPanel();
}
