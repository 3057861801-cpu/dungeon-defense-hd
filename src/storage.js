/**
 * Achievement Medals (localStorage Persistence)
 */
const MEDAL_STORAGE_KEY = 'dd_hd_medals_v1';

export function loadMedals() {
  try {
    return JSON.parse(localStorage.getItem(MEDAL_STORAGE_KEY)) || {};
  } catch (e) {
    return {};
  }
}

export function saveMedal(mapId, diffKey) {
  const data = loadMedals();
  if (!data[mapId]) data[mapId] = {};
  data[mapId][diffKey] = true;
  try {
    localStorage.setItem(MEDAL_STORAGE_KEY, JSON.stringify(data));
  } catch (e) {}
}

export function renderMedalBadges() {
  const data = loadMedals();
  ['siege', 'king', 'bloodorb', 'portal'].forEach(mapId => {
    const el = document.getElementById(`medals-${mapId}`);
    if (!el) return;
    const m = data[mapId] || {};
    el.innerHTML = `
      <span title="简单：青铜勋章" class="${m.easy ? 'opacity-100' : 'opacity-25 grayscale'}">🥉</span>
      <span title="普通：白银勋章" class="${m.normal ? 'opacity-100' : 'opacity-25 grayscale'}">🥈</span>
      <span title="困难：黄金勋章" class="${m.hard ? 'opacity-100' : 'opacity-25 grayscale'}">🥇</span>
    `;
  });
}
