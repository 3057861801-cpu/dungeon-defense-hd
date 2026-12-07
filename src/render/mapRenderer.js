/**
 * Procedural 2.5D Static Map Renderer (Offscreen Background Canvas)
 */
import { MAP_W, MAP_H, MAPS } from '../config/maps.js';

export const bgCanvas = document.createElement('canvas');
bgCanvas.width = MAP_W;
bgCanvas.height = MAP_H;
const bgCtx = bgCanvas.getContext('2d');

export function renderStaticMap(mapId) {
  const map = MAPS[mapId];
  bgCtx.clearRect(0, 0, MAP_W, MAP_H);

  if (mapId === 'siege') {
    // ---- MAP 1: CRYPT SIEGE (Gritty Mossy Dark-Stone Fortress) ----
    bgCtx.fillStyle = '#181e15';
    bgCtx.fillRect(0, 0, MAP_W, MAP_H);

    // Dark mossy stone flagstones with cracks & stains
    for (let x = 40; x < 960; x += 48) {
      for (let y = 40; y < 610; y += 48) {
        const hash = ((x * 37 + y * 17) % 100) / 100;
        bgCtx.fillStyle = hash > 0.65 ? '#1f261b' : (hash > 0.3 ? '#1a2017' : '#151a13');
        bgCtx.fillRect(x + 1, y + 1, 46, 46);
        bgCtx.strokeStyle = 'rgba(0,0,0,0.45)';
        bgCtx.lineWidth = 1.2;
        bgCtx.strokeRect(x + 1, y + 1, 46, 46);
        if (hash > 0.78) {
          // Stone crack
          bgCtx.strokeStyle = 'rgba(8,10,8,0.65)';
          bgCtx.beginPath();
          bgCtx.moveTo(x + 10, y + 12);
          bgCtx.lineTo(x + 24, y + 26);
          bgCtx.lineTo(x + 36, y + 22);
          bgCtx.stroke();
        }
      }
    }

    // Moss patches & dark grime
    for (let i = 0; i < 650; i++) {
      const rx = (i * 197) % MAP_W;
      const ry = (i * 353) % MAP_H;
      const r = 5 + (i % 14);
      bgCtx.fillStyle = i % 3 === 0 ? 'rgba(38, 56, 28, 0.38)' : (i % 3 === 1 ? 'rgba(10, 12, 10, 0.4)' : 'rgba(58, 48, 34, 0.22)');
      bgCtx.beginPath();
      bgCtx.arc(rx, ry, r, 0, Math.PI * 2);
      bgCtx.fill();
    }

    // Cobblestone road
    drawRoad(map.paths[0], '#121410', '#2c2d28', '#383933');

    // Bottom-Left Stone Steps
    drawStoneStairs(58, 595, 104, 5, '#4b4c46', '#3a3b36');

    // 2.5D Stone Walls with subtle chains/skulls
    drawWalls(map.walls, '#252930', '#3d434d');

    // Top-Left Dungeon Portal Archway
    bgCtx.fillStyle = '#111318';
    bgCtx.beginPath();
    bgCtx.arc(135, 125, 44, 0, Math.PI * 2);
    bgCtx.fill();
    bgCtx.strokeStyle = '#474d59';
    bgCtx.lineWidth = 7;
    bgCtx.stroke();
  } else if (mapId === 'king') {
    // ---- MAP 2: DUNGEON KING (Obsidian Throne Hall) ----
    bgCtx.fillStyle = '#0f1018';
    bgCtx.fillRect(0, 0, MAP_W, MAP_H);

    // Obsidian stone floor tiles with cracks
    bgCtx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
    bgCtx.lineWidth = 1;
    for (let x = 40; x < 960; x += 40) {
      for (let y = 40; y < 610; y += 40) {
        bgCtx.fillStyle = ((x + y) / 40) % 2 === 0 ? '#151722' : '#11131c';
        bgCtx.fillRect(x, y, 40, 40);
        bgCtx.strokeRect(x, y, 40, 40);
      }
    }

    // Dual converging stone invasion corridors
    map.paths.forEach(p => drawRoad(p, '#0a0b10', '#212333', '#2a2d40'));

    // Royal Purple & Gold Carpet up the central hall to the Throne
    bgCtx.fillStyle = '#3b0764';
    bgCtx.fillRect(474, 150, 52, 230);
    bgCtx.strokeStyle = '#d97706';
    bgCtx.lineWidth = 3;
    bgCtx.strokeRect(477, 150, 46, 230);

    // Grand Steps leading to Throne Dais
    for (let i = 0; i < 4; i++) {
      const y = 215 - i * 10;
      bgCtx.fillStyle = i % 2 === 0 ? '#32354a' : '#26283a';
      bgCtx.fillRect(410, y, 180, 10);
      bgCtx.strokeStyle = '#0d0e14';
      bgCtx.lineWidth = 1.5;
      bgCtx.strokeRect(410, y, 180, 10);
    }

    // Elevated Obsidian Throne Platform (Top-Center)
    bgCtx.fillStyle = '#181426';
    bgCtx.fillRect(360, 56, 280, 122);
    bgCtx.strokeStyle = '#7c3aed';
    bgCtx.lineWidth = 3;
    bgCtx.strokeRect(360, 56, 280, 122);

    // Arcane Rune Circle under the Throne
    bgCtx.strokeStyle = 'rgba(167, 139, 250, 0.35)';
    bgCtx.lineWidth = 2;
    bgCtx.beginPath();
    bgCtx.arc(500, 120, 48, 0, Math.PI * 2);
    bgCtx.stroke();
    bgCtx.beginPath();
    bgCtx.arc(500, 120, 36, 0, Math.PI * 2);
    bgCtx.stroke();

    // Bottom-Left & Bottom-Right Invasion Stone Stairs
    drawStoneStairs(78, 595, 104, 5, '#3a3d52', '#2c2f40');
    drawStoneStairs(818, 595, 104, 5, '#3a3d52', '#2c2f40');

    // 2.5D Obsidian Stone Walls
    drawWalls(map.walls, '#1c1e2b', '#2f3348');
  } else if (mapId === 'bloodorb') {
    // ---- MAP 3: BLOOD-ORB (Crimson Sanctum Arena) ----
    bgCtx.fillStyle = '#140c10';
    bgCtx.fillRect(0, 0, MAP_W, MAP_H);

    // Dark bloodstone flagstones with volcanic cracks
    for (let x = 38; x < 962; x += 44) {
      for (let y = 38; y < 612; y += 44) {
        const hash = ((x * 41 + y * 23) % 100) / 100;
        bgCtx.fillStyle = hash > 0.65 ? '#211419' : (hash > 0.3 ? '#1a1015' : '#150d11');
        bgCtx.fillRect(x + 1, y + 1, 42, 42);
        bgCtx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
        bgCtx.lineWidth = 1.2;
        bgCtx.strokeRect(x + 1, y + 1, 42, 42);
        if (hash > 0.82) {
          bgCtx.strokeStyle = 'rgba(159, 18, 57, 0.25)';
          bgCtx.beginPath();
          bgCtx.moveTo(x + 8, y + 14);
          bgCtx.lineTo(x + 22, y + 25);
          bgCtx.lineTo(x + 34, y + 18);
          bgCtx.stroke();
        }
      }
    }

    // Subtle crimson grime & ritual stains
    for (let i = 0; i < 420; i++) {
      const rx = (i * 211) % MAP_W;
      const ry = (i * 367) % MAP_H;
      const r = 4 + (i % 12);
      bgCtx.fillStyle = i % 3 === 0 ? 'rgba(136, 19, 55, 0.16)' : 'rgba(10, 5, 8, 0.35)';
      bgCtx.beginPath();
      bgCtx.arc(rx, ry, r, 0, Math.PI * 2);
      bgCtx.fill();
    }

    // Four converging dark bloodstone invasion corridors
    map.paths.forEach(p => drawRoad(p, '#0f080b', '#2b1c22', '#3a242c'));

    // Central Crimson Sanctum Octagonal Dais
    bgCtx.save();
    bgCtx.translate(500, 325);
    bgCtx.fillStyle = '#1f0d15';
    bgCtx.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = (Math.PI / 4) * i + Math.PI / 8;
      const px = Math.cos(ang) * 116;
      const py = Math.sin(ang) * 116;
      if (i === 0) bgCtx.moveTo(px, py); else bgCtx.lineTo(px, py);
    }
    bgCtx.closePath();
    bgCtx.fill();
    bgCtx.strokeStyle = '#9f1239';
    bgCtx.lineWidth = 3;
    bgCtx.stroke();

    // Concentric blood-magic ritual circles & radial spokes
    bgCtx.strokeStyle = 'rgba(244, 63, 94, 0.32)';
    bgCtx.lineWidth = 2;
    bgCtx.beginPath(); bgCtx.arc(0, 0, 88, 0, Math.PI * 2); bgCtx.stroke();
    bgCtx.beginPath(); bgCtx.arc(0, 0, 56, 0, Math.PI * 2); bgCtx.stroke();
    bgCtx.strokeStyle = 'rgba(251, 113, 133, 0.2)';
    bgCtx.lineWidth = 1.5;
    for (let i = 0; i < 8; i++) {
      const ang = (Math.PI / 4) * i;
      bgCtx.beginPath();
      bgCtx.moveTo(Math.cos(ang) * 56, Math.sin(ang) * 56);
      bgCtx.lineTo(Math.cos(ang) * 88, Math.sin(ang) * 88);
      bgCtx.stroke();
    }
    bgCtx.restore();

    // Four Corner Invasion Stone Stairways (Top-Left, Top-Right, Bottom-Left, Bottom-Right)
    drawStoneStairs(58, 0, 104, 4, '#473038', '#332027');
    drawStoneStairs(838, 0, 104, 4, '#473038', '#332027');
    drawStoneStairs(58, 610, 104, 4, '#473038', '#332027');
    drawStoneStairs(838, 610, 104, 4, '#473038', '#332027');

    // 2.5D Crimson Obsidian Walls
    drawWalls(map.walls, '#26151c', '#3d222d');
  } else if (mapId === 'portal') {
    // ---- MAP 4: PORTAL (Astral Necropolis & Sarcophagus Crypt) ----
    bgCtx.fillStyle = '#0c1318';
    bgCtx.fillRect(0, 0, MAP_W, MAP_H);

    // Dark slate-teal necropolis flagstones with subtle spectral cracks
    for (let x = 38; x < 962; x += 44) {
      for (let y = 38; y < 612; y += 44) {
        const hash = ((x * 29 + y * 31) % 100) / 100;
        bgCtx.fillStyle = hash > 0.65 ? '#142029' : (hash > 0.3 ? '#101a22' : '#0d151c');
        bgCtx.fillRect(x + 1, y + 1, 42, 42);
        bgCtx.strokeStyle = 'rgba(0, 0, 0, 0.48)';
        bgCtx.lineWidth = 1.2;
        bgCtx.strokeRect(x + 1, y + 1, 42, 42);
        if (hash > 0.84) {
          bgCtx.strokeStyle = 'rgba(45, 212, 191, 0.16)';
          bgCtx.beginPath();
          bgCtx.moveTo(x + 10, y + 10);
          bgCtx.lineTo(x + 25, y + 26);
          bgCtx.lineTo(x + 35, y + 20);
          bgCtx.stroke();
        }
      }
    }

    // Three converging necropolis stone corridors
    map.paths.forEach(p => drawRoad(p, '#080e12', '#1b2833', '#243645'));

    // Eastern Grand Abyssal Portal Stone Dais & Monolith Arch
    bgCtx.save();
    bgCtx.translate(865, 325);
    bgCtx.fillStyle = '#0e1b24';
    bgCtx.beginPath(); bgCtx.arc(0, 0, 74, 0, Math.PI * 2); bgCtx.fill();
    bgCtx.strokeStyle = '#0ea5e9';
    bgCtx.lineWidth = 3;
    bgCtx.stroke();
    bgCtx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    bgCtx.lineWidth = 2;
    bgCtx.beginPath(); bgCtx.arc(0, 0, 56, 0, Math.PI * 2); bgCtx.stroke();
    // Stone portal frame
    bgCtx.fillStyle = '#1e293b';
    bgCtx.beginPath(); bgCtx.arc(0, 0, 44, 0, Math.PI * 2); bgCtx.fill();
    bgCtx.strokeStyle = '#38bdf8';
    bgCtx.lineWidth = 5;
    bgCtx.stroke();
    bgCtx.restore();

    // Three West Entry Stone Thresholds (NW, Mid-W, SW)
    [86, 283, 480].forEach(sy => {
      for (let i = 0; i < 4; i++) {
        bgCtx.fillStyle = i % 2 === 0 ? '#2b3b4a' : '#1f2c38';
        bgCtx.fillRect(i * 10, sy, 10, 84);
        bgCtx.strokeStyle = 'rgba(0,0,0,0.65)';
        bgCtx.lineWidth = 1.2;
        bgCtx.strokeRect(i * 10, sy, 10, 84);
      }
    });

    // 2.5D Slate-Teal Crypt Walls
    drawWalls(map.walls, '#16212b', '#26394a');
  }

  // Draw iron wall braziers at torch locations
  map.torches.forEach(t => {
    bgCtx.fillStyle = '#18181b';
    bgCtx.beginPath();
    bgCtx.arc(t.x, t.y, 7, 0, Math.PI * 2);
    bgCtx.fill();
    bgCtx.strokeStyle = '#52525b';
    bgCtx.lineWidth = 1.8;
    bgCtx.stroke();
  });
}

function drawRoad(path, borderCol, fillCol, stoneCol) {
  bgCtx.save();
  bgCtx.lineCap = 'round';
  bgCtx.lineJoin = 'round';
  const trace = () => {
    bgCtx.beginPath();
    path.forEach((p, i) => (i === 0 ? bgCtx.moveTo(p.x, p.y) : bgCtx.lineTo(p.x, p.y)));
  };
  trace();
  bgCtx.strokeStyle = borderCol;
  bgCtx.lineWidth = 76;
  bgCtx.stroke();

  trace();
  bgCtx.strokeStyle = fillCol;
  bgCtx.lineWidth = 66;
  bgCtx.stroke();

  bgCtx.fillStyle = stoneCol;
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i], b = path[i + 1];
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    const steps = Math.max(1, Math.floor(dist / 22));
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const cx = a.x + (b.x - a.x) * t + (((i * 13 + s * 7) % 24) - 12);
      const cy = a.y + (b.y - a.y) * t + (((i * 17 + s * 11) % 24) - 12);
      bgCtx.fillRect(cx - 6, cy - 4, 12, 8);
    }
  }
  bgCtx.restore();
}

function drawStoneStairs(x, y, w, steps, lightCol, darkCol) {
  const sh = 10;
  for (let i = 0; i < steps; i++) {
    bgCtx.fillStyle = i % 2 === 0 ? lightCol : darkCol;
    bgCtx.fillRect(x, y + i * sh, w, sh);
    bgCtx.strokeStyle = 'rgba(0,0,0,0.65)';
    bgCtx.lineWidth = 1.5;
    bgCtx.strokeRect(x, y + i * sh, w, sh);
  }
}

function drawWalls(walls, frontCol, topCol) {
  walls.forEach((w, idx) => {
    bgCtx.fillStyle = 'rgba(0, 0, 0, 0.62)';
    bgCtx.fillRect(w.x + 6, w.y + 8, w.w, w.h);

    bgCtx.fillStyle = frontCol;
    bgCtx.fillRect(w.x, w.y, w.w, w.h);

    bgCtx.fillStyle = topCol;
    bgCtx.fillRect(w.x, w.y, w.w, Math.max(8, w.h - 10));

    bgCtx.strokeStyle = 'rgba(8, 10, 15, 0.65)';
    bgCtx.lineWidth = 1.5;
    for (let bx = w.x; bx < w.x + w.w; bx += 26) {
      bgCtx.beginPath(); bgCtx.moveTo(bx, w.y); bgCtx.lineTo(bx, w.y + w.h); bgCtx.stroke();
    }
    for (let by = w.y; by < w.y + w.h; by += 18) {
      bgCtx.beginPath(); bgCtx.moveTo(w.x, by); bgCtx.lineTo(w.x + w.w, by); bgCtx.stroke();
    }
    bgCtx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    bgCtx.strokeRect(w.x + 1, w.y + 1, w.w - 2, w.h - 2);

    // Subtle decorative skulls & hanging iron chains along wide walls
    if (w.w >= 140 && idx % 2 === 0) {
      const sx = w.x + w.w * 0.5;
      const sy = w.y + w.h - 5;
      bgCtx.fillStyle = '#9ca3af';
      bgCtx.beginPath(); bgCtx.arc(sx, sy, 3.2, 0, Math.PI * 2); bgCtx.fill();
      bgCtx.fillStyle = '#111827';
      bgCtx.fillRect(sx - 1.5, sy - 0.5, 1, 1);
      bgCtx.fillRect(sx + 0.5, sy - 0.5, 1, 1);
    }
  });
}
