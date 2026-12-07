/**
 * Game Balance Constants: Difficulties, Skeletons, Heroes, Waves & Sarcophagi
 */
export const DIFFICULTIES = {
  easy:   { label: '简单', medal: '🥉 青铜勋章', startGold: 340, lives: 20, kingHp: 1400, orbHp: 1500, hpMult: 0.80, dmgMult: 0.80, goldMult: 1.15 },
  normal: { label: '普通', medal: '🥈 白银勋章', startGold: 260, lives: 15, kingHp: 1100, orbHp: 1200, hpMult: 1.00, dmgMult: 1.00, goldMult: 1.00 },
  hard:   { label: '困难', medal: '🥇 黄金勋章', startGold: 235, lives: 10, kingHp: 900,  orbHp: 950,  hpMult: 1.24, dmgMult: 1.18, goldMult: 0.95 }
};

export const SKELETON_TYPES = {
  swordsman: {
    id: 'swordsman', name: '骷髅剑士', icon: '⚔️', role: '近战输出 / 暴击', color: '#38bdf8', cost: 60,
    levels: [
      { hp: 170, dmg: 22, atkSpeed: 0.85, armor: 2, aggroRange: 98,  atkRange: 30, critChance: 0.18, upgradeCost: 85,  desc: '主动迎敌劈砍，18% 概率触发 2 倍背刺暴击。' },
      { hp: 250, dmg: 35, atkSpeed: 0.78, armor: 4, aggroRange: 108, atkRange: 32, critChance: 0.32, upgradeCost: 130, desc: '强化剑术，32% 概率触发 2 倍黄金暴击斩击，复活更快。' },
      { hp: 360, dmg: 52, atkSpeed: 0.70, armor: 7, aggroRange: 118, atkRange: 34, critChance: 0.48, upgradeCost: 0,   desc: '宗师级骷髅剑士，48% 致命暴击，斩杀圣骑士利器。' }
    ]
  },
  axeman: {
    id: 'axeman', name: '骷髅斧手', icon: '🪓', role: '重甲前排 / 嘲讽', color: '#fb923c', cost: 75,
    levels: [
      { hp: 300, dmg: 18, atkSpeed: 1.15, armor: 6,  aggroRange: 108, atkRange: 32, tauntRadius: 95,  upgradeCost: 95,  desc: '重甲护身，自动嘲讽 95 码内英雄攻击自己。' },
      { hp: 440, dmg: 28, atkSpeed: 1.08, armor: 10, aggroRange: 118, atkRange: 34, tauntRadius: 125, upgradeCost: 145, desc: '大幅提升护甲与血量，嘲讽范围扩大至 125 码，复活更快。' },
      { hp: 620, dmg: 42, atkSpeed: 1.00, armor: 15, aggroRange: 128, atkRange: 36, tauntRadius: 155, upgradeCost: 0,   desc: '不朽骸骨壁垒，155 码强力群嘲，死锁防线。' }
    ]
  },
  archer: {
    id: 'archer', name: '骷髅弓箭手', icon: '🏹', role: '远程支援 / 爆炸箭', color: '#f87171', cost: 70,
    levels: [
      { hp: 115, dmg: 20, atkSpeed: 1.02, armor: 1, aggroRange: 220, atkRange: 220, splashRadius: 0,  fire: false, burnDps: 0,  upgradeCost: 95,  desc: '越过石墙与高台远程射击，精准打击敌军。' },
      { hp: 155, dmg: 28, atkSpeed: 0.96, armor: 2, aggroRange: 240, atkRange: 240, splashRadius: 56, fire: true,  burnDps: 8,  upgradeCost: 150, desc: '解锁【火焰爆炸箭】，主目标全伤 + 范围 70% 溅射与灼烧！' },
      { hp: 215, dmg: 42, atkSpeed: 0.88, armor: 3, aggroRange: 265, atkRange: 265, splashRadius: 74, fire: true,  burnDps: 12, upgradeCost: 0,   desc: '地狱火雨箭，大范围烈焰溅射与高额灼烧，成片清剿敌群。' }
    ]
  }
};

export const ENEMY_TYPES = {
  warrior: { name: '人类战士', color: '#94a3b8', accent: '#cbd5e1', hp: 115, dmg: 14, atkSpeed: 1.05, speed: 46, range: 28, armor: 2, gold: 14, score: 25, radius: 13 },
  rogue:   { name: '疾风游侠', color: '#22c55e', accent: '#86efac', hp: 84,  dmg: 13, atkSpeed: 0.78, speed: 74, range: 26, armor: 0, gold: 15, score: 30, radius: 11 },
  mage:    { name: '蓝袍法师', color: '#2563eb', accent: '#60a5fa', hp: 92,  dmg: 19, atkSpeed: 1.48, speed: 42, range: 145, armor: 1, gold: 20, score: 45, radius: 12, ranged: true },
  cleric:  { name: '圣光牧师', color: '#eab308', accent: '#fef08a', hp: 132, dmg: 10, atkSpeed: 1.40, speed: 44, range: 110, armor: 2, gold: 24, score: 55, radius: 12, healer: true },
  paladin: { name: '圣骑士首领', color: '#f59e0b', accent: '#fde68a', hp: 620, dmg: 31, atkSpeed: 1.22, speed: 36, range: 34, armor: 7, gold: 90, score: 250, radius: 18, boss: true }
};

export const WAVES = [
  { desc: '先遣步兵试探进攻', spawns: [{ type: 'warrior', count: 5, interval: 1.6 }] },
  { desc: '人类战士小队集结', spawns: [{ type: 'warrior', count: 8, interval: 1.35 }] },
  { desc: '疾风游侠首次现身', spawns: [{ type: 'warrior', count: 5, interval: 1.2 }, { type: 'rogue', count: 4, interval: 1.0 }] },
  { desc: '蓝袍法师加入攻城', spawns: [{ type: 'warrior', count: 6, interval: 1.1 }, { type: 'mage', count: 3, interval: 1.5 }] },
  { desc: '【首领波】圣骑士首领亲征！', spawns: [{ type: 'warrior', count: 5, interval: 1.0 }, { type: 'paladin', count: 1, interval: 2.0 }, { type: 'mage', count: 2, interval: 1.4 }] },
  { desc: '游侠突袭与步兵推进', spawns: [{ type: 'rogue', count: 8, interval: 0.85 }, { type: 'warrior', count: 6, interval: 1.0 }] },
  { desc: '圣光牧师提供战地治疗', spawns: [{ type: 'warrior', count: 7, interval: 1.0 }, { type: 'cleric', count: 2, interval: 2.0 }, { type: 'mage', count: 3, interval: 1.3 }] },
  { desc: '法系火力压制防线', spawns: [{ type: 'warrior', count: 6, interval: 0.9 }, { type: 'mage', count: 6, interval: 1.1 }] },
  { desc: '快速游侠与牧师混编', spawns: [{ type: 'rogue', count: 10, interval: 0.75 }, { type: 'cleric', count: 3, interval: 1.6 }, { type: 'warrior', count: 6, interval: 0.9 }] },
  { desc: '【首领波】双圣骑士强攻！', spawns: [{ type: 'paladin', count: 2, interval: 3.5 }, { type: 'cleric', count: 2, interval: 1.8 }, { type: 'mage', count: 4, interval: 1.2 }] },
  { desc: '大规模步兵围攻', spawns: [{ type: 'warrior', count: 14, interval: 0.75 }, { type: 'mage', count: 5, interval: 1.1 }] },
  { desc: '高速游侠洪流', spawns: [{ type: 'rogue', count: 15, interval: 0.6 }, { type: 'cleric', count: 3, interval: 1.5 }] },
  { desc: '奥术法师团齐射', spawns: [{ type: 'warrior', count: 8, interval: 0.8 }, { type: 'mage', count: 9, interval: 0.9 }, { type: 'cleric', count: 2, interval: 1.6 }] },
  { desc: '全兵种协同总攻', spawns: [{ type: 'warrior', count: 10, interval: 0.7 }, { type: 'rogue', count: 8, interval: 0.7 }, { type: 'mage', count: 6, interval: 1.0 }, { type: 'cleric', count: 3, interval: 1.5 }] },
  { desc: '【首领波】圣光远征军！', spawns: [{ type: 'paladin', count: 2, interval: 3.0 }, { type: 'cleric', count: 4, interval: 1.4 }, { type: 'mage', count: 6, interval: 0.9 }, { type: 'rogue', count: 6, interval: 0.7 }] },
  { desc: '精锐重步兵碾压', spawns: [{ type: 'warrior', count: 16, interval: 0.65 }, { type: 'cleric', count: 4, interval: 1.3 }, { type: 'mage', count: 6, interval: 0.9 }] },
  { desc: '暗影游侠与法术风暴', spawns: [{ type: 'rogue', count: 16, interval: 0.55 }, { type: 'mage', count: 10, interval: 0.8 }] },
  { desc: '圣骑士先遣大队', spawns: [{ type: 'paladin', count: 2, interval: 2.5 }, { type: 'warrior', count: 12, interval: 0.65 }, { type: 'cleric', count: 4, interval: 1.2 }] },
  { desc: '决战前夜：英雄联军', spawns: [{ type: 'warrior', count: 12, interval: 0.6 }, { type: 'rogue', count: 12, interval: 0.55 }, { type: 'mage', count: 10, interval: 0.75 }, { type: 'cleric', count: 5, interval: 1.1 }] },
  { desc: '【最终决战】圣骑士军团总攻！', spawns: [{ type: 'paladin', count: 4, interval: 2.8 }, { type: 'cleric', count: 5, interval: 1.2 }, { type: 'mage', count: 10, interval: 0.7 }, { type: 'rogue', count: 10, interval: 0.55 }] }
];

export const SARCOPHAGUS_LEVELS = [
  { radius: 120, dps: 22, duration: 6.0, maxCd: 18, slow: 0.30, upgradeCost: 100, desc: '开启古代石棺释放 120 码剧毒瘴气，无视护甲持续灼蚀并减速 30%。' },
  { radius: 142, dps: 33, duration: 6.5, maxCd: 15, slow: 0.36, upgradeCost: 155, desc: '强化瘟疫瘴气：范围扩大至 142 码，剧毒伤害与减速增强，冷却缩短至 15 秒。' },
  { radius: 165, dps: 46, duration: 7.0, maxCd: 12, slow: 0.42, upgradeCost: 0,   desc: '深渊死疫石棺：165 码超大范围剧毒云雾，42% 强力减速，冷却仅 12 秒！' }
];
