/**
 * HUD, Tactical Command Sidebar, Skill Cooldown UI & Map/End Overlays
 */
import { MAPS } from './config/maps.js';
import { WAVES, SKELETON_TYPES, SARCOPHAGUS_LEVELS } from './config/units.js';
import { game, createInitialState } from './state.js';
import { sfx } from './audio.js';
import { saveMedal, renderMedalBadges } from './storage.js';
import { renderStaticMap } from './render/mapRenderer.js';

let toastTimeout = null;

export function startSelectedGame(diffKey) {
  startGame(game.selectedMapChoice, diffKey);
}

export function selectMapCard(mapId) {
  if (!MAPS[mapId]) return;
  game.selectedMapChoice = mapId;
  ['siege', 'king', 'bloodorb', 'portal'].forEach(id => {
    const card = document.getElementById(`card-${id}`);
    if (card) card.classList.toggle('selected', id === mapId);
  });
}

export function openMapOverlay() {
  if (game.state && game.state.running) {
    game.state.paused = true;
    document.getElementById('btn-pause').textContent = '▶';
  }
  const endOv = document.getElementById('overlay-end');
  endOv.classList.add('hidden');
  endOv.classList.remove('flex');

  const resumeBtn = document.getElementById('btn-resume-overlay');
  if (game.state && game.state.running) resumeBtn.classList.remove('hidden');
  else resumeBtn.classList.add('hidden');

  renderMedalBadges();
  const titleOv = document.getElementById('overlay-title');
  titleOv.classList.remove('hidden');
  titleOv.classList.add('flex');
}

export function closeMapOverlay() {
  const titleOv = document.getElementById('overlay-title');
  titleOv.classList.add('hidden');
  titleOv.classList.remove('flex');
  if (game.state && game.state.running) {
    game.state.paused = false;
    document.getElementById('btn-pause').textContent = '⏸';
  }
}

export function startGame(mapId, diffKey) {
  sfx.init();
  game.selectedMapChoice = mapId;
  game.state = createInitialState(mapId, diffKey);
  renderStaticMap(mapId);

  const titleOv = document.getElementById('overlay-title');
  titleOv.classList.add('hidden');
  titleOv.classList.remove('flex');
  const endOv = document.getElementById('overlay-end');
  endOv.classList.add('hidden');
  endOv.classList.remove('flex');

  // Update top HUD map metadata
  document.getElementById('hud-map-icon').textContent = game.state.map.icon;
  document.getElementById('hud-map-name').textContent = game.state.map.name;
  document.getElementById('hud-diff-badge').textContent = game.state.diff.label;
  document.getElementById('hud-core-icon').textContent = game.state.king ? '👑' : (game.state.orb ? '🩸' : (game.state.map.hasPortal ? '🌀' : '💚'));
  document.getElementById('hud-core-label').textContent = game.state.king ? '魔王' : (game.state.orb ? '宝珠' : (game.state.map.hasPortal ? '传送门' : '地牢'));
  document.getElementById('btn-speed').textContent = '1x';
  document.getElementById('btn-pause').textContent = '⏸';

  // Show/hide Dungeon King skills panel (Map 2)
  const kingPanel = document.getElementById('king-skills-panel');
  if (game.state.king) {
    kingPanel.classList.remove('hidden');
    kingPanel.classList.add('flex');
  } else {
    kingPanel.classList.add('hidden');
    kingPanel.classList.remove('flex');
  }

  // Show/hide Blood-Orb skills panel (Map 3)
  const orbPanel = document.getElementById('orb-skills-panel');
  if (game.state.orb) {
    orbPanel.classList.remove('hidden');
    orbPanel.classList.add('flex');
  } else {
    orbPanel.classList.add('hidden');
    orbPanel.classList.remove('flex');
  }

  // Show/hide Portal Sarcophagus skills panel (Map 4)
  const portalPanel = document.getElementById('portal-skills-panel');
  if (game.state.sarcophagi && game.state.sarcophagi.length > 0) {
    portalPanel.classList.remove('hidden');
    portalPanel.classList.add('flex');
  } else {
    portalPanel.classList.add('hidden');
    portalPanel.classList.remove('flex');
  }

  updateHUD();
  updateSkillButtonsUI();
  renderTacticalPanel();
  showToast(`⚔️ 进入【${game.state.map.name} · ${game.state.diff.label}】，点击黄色 ✕ 部署骷髅军团！`);
}

export function restartCurrentMap() {
  if (!game.state) return;
  startGame(game.state.mapId, game.state.diffKey);
}

export function endGame(victory) {
  game.state.running = false;
  sfx.play(victory ? 'victory' : 'defeat');

  const medalBox = document.getElementById('end-medal-box');
  if (victory) {
    saveMedal(game.state.mapId, game.state.diffKey);
    renderMedalBadges();
    medalBox.classList.remove('hidden');
    medalBox.textContent = `🎉 解锁成就勋章：【${game.state.map.name} · ${game.state.diff.medal}】`;
  } else {
    medalBox.classList.add('hidden');
  }

  const overlay = document.getElementById('overlay-end');
  overlay.classList.remove('hidden');
  overlay.classList.add('flex');

  document.getElementById('end-icon').textContent = victory ? '🏆' : '💀';
  document.getElementById('end-title').textContent = victory
    ? '地牢守卫胜利！'
    : (game.state.king ? '地牢之王陨落' : (game.state.orb ? '鲜血宝珠碎裂' : '地牢防线失守'));
  document.getElementById('end-title').className = `font-title text-2xl sm:text-3xl font-black mb-1 ${victory ? 'text-amber-400' : 'text-red-500'}`;
  document.getElementById('end-subtitle').textContent = victory
    ? `你在【${game.state.map.name}】成功粉碎了全部 20 波英雄的围攻！`
    : `人类英雄攻破了防线，你在第 ${game.state.wave} 波倒下了。`;
  document.getElementById('end-score').textContent = game.state.score;
  document.getElementById('end-waves').textContent = `${game.state.wave}/${WAVES.length}`;
  document.getElementById('end-kills').textContent = game.state.kills;
}

export function renderTacticalPanel() {
  const container = document.getElementById('panel-content');
  if (!game.state) return;
  if (game.state.selected) {
    const panel = document.getElementById('tactical-panel');
    if (panel) panel.scrollTop = 0;
  }

  // Case 1: Overview
  if (!game.state.selected) {
    const nextWave = WAVES[Math.min(game.state.wave, WAVES.length - 1)];
    container.innerHTML = `
      <div class="text-xs font-bold text-amber-400 border-b border-gray-700/80 pb-1.5 flex items-center justify-between">
        <span>📜 战术指挥面板</span>
        <span class="text-gray-400 font-normal">${game.state.map.name}</span>
      </div>
      <div class="bg-black/35 border border-gray-800 rounded-xl p-2.5 text-xs space-y-1.5 text-gray-400">
        <div>• 点击黄色 <span class="text-yellow-400 font-bold">✕</span> 槽位召唤三大骷髅兵种。</div>
        <div>• 点击已部署骷髅可<span class="text-amber-300">升级</span>、<span class="text-emerald-300">治疗</span>或<span class="text-red-300">70%撤回</span>。</div>
        ${game.state.king
          ? `<div>• 点击王座上的<span class="text-purple-300">地牢之王</span>可消耗金币为其治疗。</div>`
          : (game.state.orb
            ? `<div>• 点击中央的<span class="text-rose-300">鲜血宝珠</span>可管理血量，并用快捷键 <span class="text-rose-200 font-bold">1/2</span> 释放猩红闪电与生命吸取。</div>`
            : (game.state.sarcophagi && game.state.sarcophagi.length > 0
              ? `<div>• 点击墓廊中的<span class="text-teal-300">古代石棺</span>可强化升级，按 <span class="text-emerald-300 font-bold">1/2/3</span> 释放范围剧毒瘴气。</div>`
              : `<div>• 点击受损的<span class="text-orange-300">外城/内城木门</span>可花金币修复。</div>`))}
      </div>
      <div class="bg-black/35 border border-purple-900/50 rounded-xl p-2.5 text-xs space-y-1">
        <div class="text-purple-300 font-bold">即将到来：第 ${game.state.wave < WAVES.length ? game.state.wave + 1 : WAVES.length} 波</div>
        <div class="text-gray-300">${nextWave.desc}</div>
      </div>
      <div class="mt-auto">
        ${game.state.king ? `
          <button onclick="selectKing()" class="btn-royal w-full rounded-xl p-2.5 text-left flex items-center justify-between cursor-pointer">
            <div>
              <div class="font-bold text-xs text-amber-300">👑 地牢之王</div>
              <div class="text-[11px] text-purple-200 mt-0.5">HP: ${Math.ceil(game.state.king.hp)} / ${game.state.king.maxHp}</div>
            </div>
            <span class="text-xs text-amber-200 font-bold">点击管理 →</span>
          </button>
        ` : (game.state.orb ? `
          <button onclick="selectOrb()" class="btn-blood w-full rounded-xl p-2.5 text-left flex items-center justify-between cursor-pointer">
            <div>
              <div class="font-bold text-xs text-rose-200">🩸 鲜血宝珠</div>
              <div class="text-[11px] text-rose-100/90 mt-0.5">HP: ${Math.ceil(game.state.orb.hp)} / ${game.state.orb.maxHp}</div>
            </div>
            <span class="text-xs text-amber-200 font-bold">点击管理 →</span>
          </button>
        ` : (game.state.sarcophagi && game.state.sarcophagi.length > 0 ? `
          <div class="grid grid-cols-3 gap-1.5 text-[11px]">
            ${game.state.sarcophagi.map(s => `
              <button onclick="selectSarcophagus(${s.id})" class="btn-toxic rounded-lg p-2 text-left cursor-pointer">
                <div class="font-bold text-emerald-200 truncate">${s.name}</div>
                <div class="text-[10px] text-teal-100/80 mt-0.5">Lv.${s.level} · ${s.cd > 0 ? Math.ceil(s.cd) + 's' : '就绪'}</div>
              </button>
            `).join('')}
          </div>
        ` : `
          <div class="grid grid-cols-2 gap-2 text-[11px]">
            ${game.state.gates.map(g => `
              <button onclick="selectGate(${g.id})" class="btn-fantasy rounded-lg p-2 text-left cursor-pointer">
                <div class="font-bold text-amber-300">${g.name}</div>
                <div class="text-gray-400 mt-0.5">${g.hp > 0 ? Math.round((g.hp / g.maxHp) * 100) + '% 耐久' : '已攻破'}</div>
              </button>
            `).join('')}
          </div>
        `))}
      </div>
    `;
    return;
  }

  // Case 2: Dungeon King Selected (Map 2)
  if (game.state.selected.type === 'king' && game.state.king) {
    const k = game.state.king;
    const ratio = Math.round((k.hp / k.maxHp) * 100);
    container.innerHTML = `
      <div class="text-xs font-bold text-purple-300 border-b border-gray-700/80 pb-1.5 flex items-center justify-between">
        <span>👑 地牢之王（王座核心）</span>
        <button onclick="clearSelection()" class="text-gray-400 hover:text-white cursor-pointer">✕</button>
      </div>
      <div class="flex items-center gap-3 bg-black/40 border border-purple-800/50 rounded-xl p-2.5">
        <canvas class="portrait-canvas rounded-lg border border-purple-500/50 shrink-0" width="84" height="84" data-kind="king"></canvas>
        <div class="flex-1 text-xs space-y-1.5">
          <div class="font-bold text-amber-300">黑曜石巫妖王</div>
          <div class="text-[11px] text-gray-300">自动释放暗影闪电打击逼近王座的英雄。</div>
        </div>
      </div>
      <div class="bg-black/40 border border-purple-800/50 rounded-xl p-3 space-y-2 text-xs">
        <div>
          <div class="flex justify-between text-[11px] mb-1">
            <span class="text-gray-400">魔王生命值</span>
            <span id="live-king-hp" class="text-purple-200 font-bold">${Math.ceil(k.hp)} / ${k.maxHp} (${ratio}%)</span>
          </div>
          <div class="w-full h-2.5 bg-gray-800 rounded-full overflow-hidden">
            <div id="live-king-bar" class="h-full transition-all bg-purple-500" style="width:${ratio}%"></div>
          </div>
        </div>
      </div>
      <button onclick="healKing()" ${k.hp >= k.maxHp || game.state.gold < 65 ? 'disabled' : ''} class="btn-emerald text-white font-bold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer">
        <span>✚ 黑暗治疗（恢复 25% HP）</span>
        <span class="text-emerald-200">(65 🪙)</span>
      </button>
    `;
    return;
  }

  // Case 2b: Blood-Orb Selected (Map 3)
  if (game.state.selected.type === 'orb' && game.state.orb) {
    const orb = game.state.orb;
    const ratio = Math.round((orb.hp / orb.maxHp) * 100);
    container.innerHTML = `
      <div class="text-xs font-bold text-rose-300 border-b border-gray-700/80 pb-1.5 flex items-center justify-between">
        <span>🩸 鲜血宝珠（圣坛核心）</span>
        <button onclick="clearSelection()" class="text-gray-400 hover:text-white cursor-pointer">✕</button>
      </div>
      <div class="flex items-center gap-3 bg-black/40 border border-rose-800/50 rounded-xl p-2.5">
        <canvas class="portrait-canvas rounded-lg border border-rose-500/50 shrink-0" width="84" height="84" data-kind="orb"></canvas>
        <div class="flex-1 text-xs space-y-1.5">
          <div class="font-bold text-rose-300">猩红魔晶宝珠</div>
          <div class="text-[11px] text-gray-300 leading-snug">自动发射猩红闪电反击并微量吸血；主动技能可连锁电击与虹吸自愈。</div>
        </div>
      </div>
      <div class="bg-black/40 border border-rose-800/50 rounded-xl p-3 space-y-2 text-xs">
        <div>
          <div class="flex justify-between text-[11px] mb-1">
            <span class="text-gray-400">宝珠生命值</span>
            <span id="live-orb-hp" class="text-rose-200 font-bold">${Math.ceil(orb.hp)} / ${orb.maxHp} (${ratio}%)</span>
          </div>
          <div class="w-full h-2.5 bg-gray-800 rounded-full overflow-hidden">
            <div id="live-orb-bar" class="h-full transition-all bg-rose-500" style="width:${ratio}%"></div>
          </div>
        </div>
      </div>
      <button onclick="healOrb()" ${orb.hp >= orb.maxHp || game.state.gold < 65 ? 'disabled' : ''} class="btn-blood text-white font-bold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer">
        <span>🩸 献祭注血（恢复 25% HP）</span>
        <span class="text-rose-200">(65 🪙)</span>
      </button>
    `;
    return;
  }

  // Case 2c: Sarcophagus Selected (Map 4)
  if (game.state.selected.type === 'sarcophagus' && game.state.sarcophagi[game.state.selected.id]) {
    const sarc = game.state.sarcophagi[game.state.selected.id];
    const stats = SARCOPHAGUS_LEVELS[sarc.level - 1];
    container.innerHTML = `
      <div class="text-xs font-bold text-teal-300 border-b border-gray-700/80 pb-1.5 flex items-center justify-between">
        <span>⚰️ ${sarc.name} <span class="text-emerald-300">Lv.${sarc.level}</span></span>
        <button onclick="clearSelection()" class="text-gray-400 hover:text-white cursor-pointer">✕</button>
      </div>
      <div class="flex items-center gap-3 bg-black/40 border border-teal-800/50 rounded-xl p-2.5">
        <canvas class="portrait-canvas rounded-lg border border-teal-500/50 shrink-0" width="84" height="84" data-kind="sarcophagus" data-sarc-id="${sarc.id}"></canvas>
        <div class="flex-1 text-xs space-y-1">
          <div class="font-bold text-emerald-300">${sarc.zone} · 快捷键 [${sarc.id + 1}]</div>
          <div class="text-[10px] text-gray-300 leading-relaxed">${stats.desc}</div>
        </div>
      </div>
      <div class="bg-black/40 border border-teal-800/50 rounded-xl p-2.5 space-y-2 text-xs">
        <div class="flex justify-between text-[11px]">
          <span class="text-gray-400">机关状态</span>
          <span id="live-sarc-status" class="font-bold ${sarc.activeTimer > 0 ? 'text-emerald-400' : (sarc.cd > 0 ? 'text-amber-300' : 'text-teal-300')}">
            ${sarc.activeTimer > 0 ? `毒气弥漫中 (${sarc.activeTimer.toFixed(1)}s)` : (sarc.cd > 0 ? `冷却中 (${Math.ceil(sarc.cd)}s)` : '就绪可释放')}
          </span>
        </div>
        <div class="grid grid-cols-3 gap-1.5 text-center">
          <div class="bg-black/40 rounded-lg py-1"><div class="text-[10px] text-gray-400">毒伤/秒</div><div class="font-bold text-emerald-300">${Math.round(stats.dps + game.state.wave * 1.6)}</div></div>
          <div class="bg-black/40 rounded-lg py-1"><div class="text-[10px] text-gray-400">范围</div><div class="font-bold text-teal-300">${stats.radius}</div></div>
          <div class="bg-black/40 rounded-lg py-1"><div class="text-[10px] text-gray-400">冷却</div><div class="font-bold text-sky-300">${stats.maxCd}s</div></div>
        </div>
      </div>
      <div class="flex flex-col gap-1.5">
        <button onclick="triggerSarcophagus(${sarc.id})" ${sarc.cd > 0 ? 'disabled' : ''} class="btn-toxic text-white font-bold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer">
          <span>☠️ 释放石棺毒气 [${sarc.id + 1}]</span>
        </button>
        ${sarc.level < 3 ? `
          <button onclick="upgradeSarcophagus(${sarc.id})" ${game.state.gold < stats.upgradeCost ? 'disabled' : ''} class="btn-gold text-white font-bold py-2 px-3 rounded-xl text-xs flex items-center justify-between cursor-pointer">
            <span>⬆️ 强化石棺至 Lv.${sarc.level + 1}</span>
            <span>${stats.upgradeCost} 🪙</span>
          </button>
        ` : `<div class="text-center text-xs font-bold text-emerald-400 bg-emerald-900/20 border border-emerald-600/30 rounded-xl py-1.5">★ 已达最高等级 Lv.3</div>`}
      </div>
    `;
    return;
  }

  // Case 3: Gate Selected (Map 1)
  if (game.state.selected.type === 'gate') {
    const g = game.state.gates[game.state.selected.id];
    const ratio = Math.round((g.hp / g.maxHp) * 100);
    const repairCost = g.hp < g.maxHp ? Math.max(25, Math.round((1 - g.hp / g.maxHp) * 100)) : 0;
    container.innerHTML = `
      <div class="text-xs font-bold text-amber-400 border-b border-gray-700/80 pb-1.5 flex items-center justify-between">
        <span>🚪 ${g.name}</span>
        <button onclick="clearSelection()" class="text-gray-400 hover:text-white cursor-pointer">✕</button>
      </div>
      <div class="bg-black/40 border border-gray-800 rounded-xl p-3 space-y-2 text-xs">
        <div class="flex justify-between">
          <span class="text-gray-400">城门状态</span>
          <span class="font-bold ${g.hp > 0 ? 'text-emerald-400' : 'text-red-400'}">${g.hp > 0 ? '防守中' : '已摧毁'}</span>
        </div>
        <div>
          <div class="flex justify-between text-[11px] mb-1">
            <span class="text-gray-400">耐久度</span>
            <span id="live-gate-hp" class="text-white font-bold">${Math.ceil(g.hp)} / ${g.maxHp} (${ratio}%)</span>
          </div>
          <div class="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
            <div id="live-gate-bar" class="h-full transition-all ${ratio > 55 ? 'bg-emerald-500' : (ratio > 25 ? 'bg-yellow-500' : 'bg-red-500')}" style="width:${ratio}%"></div>
          </div>
        </div>
      </div>
      <button onclick="repairGate(${g.id})" ${g.hp >= g.maxHp ? 'disabled' : ''} class="btn-gold text-white font-bold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer">
        <span>🛠️ 修复城门</span>
        ${repairCost > 0 ? `<span class="text-amber-200">(${repairCost} 🪙)</span>` : '<span class="text-amber-100">(已满)</span>'}
      </button>
    `;
    return;
  }

  // Case 4: Slot Selected
  const slot = game.state.slots[game.state.selected.id];
  if (!slot.unit) {
    container.innerHTML = `
      <div class="text-xs font-bold text-amber-400 border-b border-gray-700/80 pb-1.5 flex items-center justify-between">
        <span>✕ 槽位 #${slot.id + 1} (${slot.zone})</span>
        <button onclick="clearSelection()" class="text-gray-400 hover:text-white cursor-pointer">✕</button>
      </div>
      <div class="flex flex-col gap-2">
        ${Object.values(SKELETON_TYPES).map(def => `
          <button onclick="recruitSkeleton(${slot.id}, '${def.id}')" ${game.state.gold < def.cost ? 'disabled' : ''} class="btn-fantasy rounded-xl p-2 text-left flex items-center gap-2.5 cursor-pointer">
            <canvas class="portrait-canvas rounded-lg border border-gray-700 shrink-0" width="54" height="54" data-kind="${def.id}" data-level="1"></canvas>
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between">
                <span class="font-bold text-xs text-white">${def.name}</span>
                <span class="text-xs font-bold text-amber-300">${def.cost} 🪙</span>
              </div>
              <div class="text-[10px] text-sky-300 mt-0.5">${def.role}</div>
              <div class="text-[10px] text-gray-400 mt-0.5 leading-snug">${def.levels[0].desc}</div>
            </div>
          </button>
        `).join('')}
      </div>
    `;
  } else {
    const u = slot.unit;
    const def = SKELETON_TYPES[u.typeKey];
    const stats = def.levels[u.level - 1];
    const healCost = 25 + u.level * 10;
    const refund = Math.round(u.totalInvested * 0.70);
    const hpRatio = Math.round((u.hp / u.maxHp) * 100);

    container.innerHTML = `
      <div class="text-xs font-bold text-amber-400 border-b border-gray-700/80 pb-1.5 flex items-center justify-between">
        <span>${def.icon} ${def.name} <span class="text-sky-300">Lv.${u.level}</span></span>
        <button onclick="clearSelection()" class="text-gray-400 hover:text-white cursor-pointer">✕</button>
      </div>
      <div class="flex items-center gap-3 bg-black/40 border border-gray-800 rounded-xl p-2.5">
        <canvas class="portrait-canvas rounded-lg border border-amber-500/40 shrink-0" width="82" height="82" data-kind="${u.typeKey}" data-level="${u.level}"></canvas>
        <div class="flex-1 space-y-1 text-xs">
          <div class="font-bold text-amber-300">${def.role}</div>
          <div class="text-[10px] text-gray-300 leading-relaxed">${stats.desc}</div>
        </div>
      </div>
      <div class="bg-black/40 border border-gray-800 rounded-xl p-2.5 space-y-2 text-xs">
        <div>
          <div class="flex justify-between text-[11px] mb-1">
            <span class="text-gray-400">${u.dead ? '💀 骨堆复活读条中' : '生命值'}</span>
            <span id="live-unit-hp" class="font-bold ${u.dead ? 'text-sky-400' : 'text-white'}">${u.dead ? Math.round((u.respawnTimer / u.respawnDuration) * 100) + '%' : `${Math.ceil(u.hp)} / ${u.maxHp}`}</span>
          </div>
          <div class="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
            <div id="live-unit-bar" class="h-full transition-all ${u.dead ? 'bg-sky-400' : 'bg-emerald-500'}" style="width:${u.dead ? Math.round((u.respawnTimer / u.respawnDuration) * 100) : hpRatio}%"></div>
          </div>
        </div>
        <div class="grid grid-cols-3 gap-1.5 text-center">
          <div class="bg-black/40 rounded-lg py-1"><div class="text-[10px] text-gray-400">攻击</div><div class="font-bold text-amber-300">${stats.dmg}</div></div>
          <div class="bg-black/40 rounded-lg py-1"><div class="text-[10px] text-gray-400">护甲</div><div class="font-bold text-sky-300">${stats.armor}</div></div>
          <div class="bg-black/40 rounded-lg py-1"><div class="text-[10px] text-gray-400">射程</div><div class="font-bold text-emerald-300">${stats.aggroRange}</div></div>
        </div>
      </div>
      <div class="flex flex-col gap-1.5">
        ${u.level < 3 ? `
          <button onclick="upgradeSkeleton(${slot.id})" ${game.state.gold < stats.upgradeCost ? 'disabled' : ''} class="btn-gold text-white font-bold py-2 px-3 rounded-xl text-xs flex items-center justify-between cursor-pointer">
            <span>⬆️ 升级至 Lv.${u.level + 1}</span>
            <span>${stats.upgradeCost} 🪙</span>
          </button>
        ` : `<div class="text-center text-xs font-bold text-amber-400 bg-amber-900/20 border border-amber-600/30 rounded-xl py-1.5">★ 已达最高等级 Lv.3</div>`}
        <div class="grid grid-cols-2 gap-1.5">
          <button onclick="healSkeleton(${slot.id})" ${u.dead || u.hp >= u.maxHp || game.state.gold < healCost ? 'disabled' : ''} class="btn-emerald text-white font-bold py-2 px-2 rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer">
            <span class="text-red-200 font-black">✚</span><span>治疗 (${healCost})</span>
          </button>
          <button onclick="dismissSkeleton(${slot.id})" class="btn-crimson text-white font-bold py-2 px-2 rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer">
            <span>撤回 (+${refund})</span>
          </button>
        </div>
      </div>
    `;
  }
}

export function updateSelectedPanelLive() {
  if (!game.state || !game.state.selected) return;
  if (game.state.selected.type === 'king' && game.state.king) {
    const k = game.state.king, ratio = Math.round((k.hp / k.maxHp) * 100);
    const hpEl = document.getElementById('live-king-hp'), barEl = document.getElementById('live-king-bar');
    if (hpEl) hpEl.textContent = `${Math.ceil(k.hp)} / ${k.maxHp} (${ratio}%)`;
    if (barEl) barEl.style.width = `${ratio}%`;
  } else if (game.state.selected.type === 'orb' && game.state.orb) {
    const orb = game.state.orb, ratio = Math.round((orb.hp / orb.maxHp) * 100);
    const hpEl = document.getElementById('live-orb-hp'), barEl = document.getElementById('live-orb-bar');
    if (hpEl) hpEl.textContent = `${Math.ceil(orb.hp)} / ${orb.maxHp} (${ratio}%)`;
    if (barEl) barEl.style.width = `${ratio}%`;
  } else if (game.state.selected.type === 'sarcophagus' && game.state.sarcophagi[game.state.selected.id]) {
    const sarc = game.state.sarcophagi[game.state.selected.id];
    const statusEl = document.getElementById('live-sarc-status');
    if (statusEl) {
      statusEl.textContent = sarc.activeTimer > 0
        ? `毒气弥漫中 (${sarc.activeTimer.toFixed(1)}s)`
        : (sarc.cd > 0 ? `冷却中 (${Math.ceil(sarc.cd)}s)` : '就绪可释放');
    }
  } else if (game.state.selected.type === 'gate') {
    const g = game.state.gates[game.state.selected.id], ratio = Math.round((g.hp / g.maxHp) * 100);
    const hpEl = document.getElementById('live-gate-hp'), barEl = document.getElementById('live-gate-bar');
    if (hpEl) hpEl.textContent = `${Math.ceil(g.hp)} / ${g.maxHp} (${ratio}%)`;
    if (barEl) barEl.style.width = `${ratio}%`;
  } else if (game.state.selected.type === 'slot') {
    const u = game.state.slots[game.state.selected.id].unit;
    if (!u) return;
    const hpEl = document.getElementById('live-unit-hp'), barEl = document.getElementById('live-unit-bar');
    if (u.dead) {
      const pct = Math.round((u.respawnTimer / u.respawnDuration) * 100);
      if (hpEl) hpEl.textContent = `${pct}%`;
      if (barEl) { barEl.style.width = `${pct}%`; barEl.className = 'h-full transition-all bg-sky-400'; }
    } else {
      const pct = Math.round((u.hp / u.maxHp) * 100);
      if (hpEl) hpEl.textContent = `${Math.ceil(u.hp)} / ${u.maxHp}`;
      if (barEl) { barEl.style.width = `${pct}%`; barEl.className = 'h-full transition-all bg-emerald-500'; }
    }
  }
}

export function selectGate(id) { if (!game.state) return; game.state.selected = { type: 'gate', id }; renderTacticalPanel(); }
export function selectKing() { if (!game.state || !game.state.king) return; game.state.selected = { type: 'king', id: 0 }; renderTacticalPanel(); }
export function selectOrb() { if (!game.state || !game.state.orb) return; game.state.selected = { type: 'orb', id: 0 }; renderTacticalPanel(); }
export function selectSarcophagus(id) { if (!game.state || !game.state.sarcophagi[id]) return; game.state.selected = { type: 'sarcophagus', id }; renderTacticalPanel(); }
export function clearSelection() { if (!game.state) return; game.state.selected = null; renderTacticalPanel(); }

export function showToast(msg) {
  const box = document.getElementById('toast-box');
  const txt = document.getElementById('toast-text');
  txt.textContent = msg;
  box.classList.remove('opacity-0', '-translate-y-2');
  box.classList.add('opacity-100', 'translate-y-0');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    box.classList.remove('opacity-100', 'translate-y-0');
    box.classList.add('opacity-0', '-translate-y-2');
  }, 2800);
}

/**
 * ============================================================================
 * 12. HUD, SKILL BUTTONS & TACTICAL SIDEBAR
 * ============================================================================
 */
export function updateHUD() {
  if (!game.state) return;
  document.getElementById('hud-wave').textContent = `${game.state.wave}/${WAVES.length}`;
  document.getElementById('hud-enemies').textContent = game.state.enemies.length + game.state.spawnQueue.length;
  document.getElementById('hud-gold').textContent = game.state.gold;
  document.getElementById('hud-lives').textContent = game.state.king
    ? `${Math.ceil(game.state.king.hp)}/${game.state.king.maxHp}`
    : (game.state.orb ? `${Math.ceil(game.state.orb.hp)}/${game.state.orb.maxHp}` : game.state.lives);
  document.getElementById('hud-score').textContent = game.state.score;

  const waveBanner = document.getElementById('wave-banner');
  const nextBtn = document.getElementById('btn-next-wave');
  if (!game.state.waveActive && game.state.wave < WAVES.length && game.state.running) {
    waveBanner.classList.remove('hidden');
    document.getElementById('wave-timer-text').textContent = `${Math.max(1, Math.ceil(game.state.waveCooldown))}s`;
    nextBtn.disabled = false;
  } else {
    waveBanner.classList.add('hidden');
    nextBtn.disabled = true;
  }

  // Active King / Blood-Orb / Sarcophagus Buff indicators
  const buffBanner = document.getElementById('buff-banner');
  if (game.state.king) {
    const buffs = [];
    if (game.state.king.skills.haste.activeTimer > 0) {
      buffs.push(`<div class="px-2.5 py-1 rounded-lg bg-amber-950/85 border border-amber-400/60 text-amber-300 text-xs font-bold">⚡ 全军加速 ${game.state.king.skills.haste.activeTimer.toFixed(1)}s</div>`);
    }
    if (game.state.king.skills.slow.activeTimer > 0) {
      buffs.push(`<div class="px-2.5 py-1 rounded-lg bg-purple-950/85 border border-purple-400/60 text-purple-200 text-xs font-bold">❄️ 英雄减速 ${game.state.king.skills.slow.activeTimer.toFixed(1)}s</div>`);
    }
    buffBanner.innerHTML = buffs.join('');
  } else if (game.state.orb) {
    const buffs = [];
    if (game.state.orb.skills.drain.activeTimer > 0) {
      buffs.push(`<div class="px-2.5 py-1 rounded-lg bg-rose-950/85 border border-rose-400/60 text-rose-200 text-xs font-bold">🩸 生命吸取 ${game.state.orb.skills.drain.activeTimer.toFixed(1)}s</div>`);
    }
    buffBanner.innerHTML = buffs.join('');
  } else if (game.state.sarcophagi && game.state.sarcophagi.length > 0) {
    const buffs = game.state.sarcophagi
      .filter(s => s.activeTimer > 0)
      .map(s => `<div class="px-2.5 py-1 rounded-lg bg-teal-950/85 border border-emerald-400/60 text-emerald-300 text-xs font-bold">☠️ ${s.name}毒气 ${s.activeTimer.toFixed(1)}s</div>`);
    buffBanner.innerHTML = buffs.join('');
  } else {
    buffBanner.innerHTML = '';
  }
}

export function updateSkillButtonsUI() {
  if (!game.state) return;
  if (game.state.king) {
    ['haste', 'slow', 'lightning'].forEach(key => {
      const sk = game.state.king.skills[key];
      const btn = document.getElementById(`skill-btn-${key}`);
      const cdEl = document.getElementById(`skill-cd-${key}`);
      if (!btn || !cdEl) return;
      if (sk.cd > 0) {
        btn.disabled = true;
        cdEl.classList.remove('hidden');
        cdEl.textContent = `${Math.ceil(sk.cd)}s`;
      } else {
        btn.disabled = false;
        cdEl.classList.add('hidden');
      }
    });
  }
  if (game.state.orb) {
    ['lightning', 'drain'].forEach(key => {
      const sk = game.state.orb.skills[key];
      const btn = document.getElementById(`orb-skill-btn-${key}`);
      const cdEl = document.getElementById(`orb-skill-cd-${key}`);
      if (!btn || !cdEl) return;
      if (sk.cd > 0) {
        btn.disabled = true;
        cdEl.classList.remove('hidden');
        cdEl.textContent = `${Math.ceil(sk.cd)}s`;
      } else {
        btn.disabled = false;
        cdEl.classList.add('hidden');
      }
    });
  }
  if (game.state.sarcophagi && game.state.sarcophagi.length > 0) {
    game.state.sarcophagi.forEach(s => {
      const btn = document.getElementById(`sarc-btn-${s.id}`);
      const cdEl = document.getElementById(`sarc-cd-${s.id}`);
      if (!btn || !cdEl) return;
      if (s.cd > 0) {
        btn.disabled = true;
        cdEl.classList.remove('hidden');
        cdEl.textContent = `${Math.ceil(s.cd)}s`;
      } else {
        btn.disabled = false;
        cdEl.classList.add('hidden');
      }
    });
  }
}
