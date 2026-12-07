/**
 * Dark Dungeon 2.5D Articulated Procedural Model Renderer
 * (Skeletons Lv.1-3, Bone Piles, Dungeon King, Blood-Orb, Sarcophagus, 5 Hero Classes)
 */
export const DarkDungeonModels = {
  drawSkeleton(c, opts) {
    const { typeKey, level = 1, time = 0, swingAnim = 0, facing = 1, hitFlash = 0, hasteActive = false, scale = 1, walking = false } = opts;
    c.save();
    c.scale(scale, scale);

    const isAxe = typeKey === 'axeman';
    const isSword = typeKey === 'swordsman';
    const isArch = typeKey === 'archer';
    const bodyScale = isAxe ? 1.18 : (isArch ? 0.96 : 1.02);
    const bob = Math.sin(time * (walking ? 12 : 4.5)) * (walking ? 2.2 : 0.9);
    const legSwing = walking ? Math.sin(time * 12) * 4.5 : 0;

    // 1. Ground Ambient-Occlusion Shadow
    c.fillStyle = 'rgba(0, 0, 0, 0.58)';
    c.beginPath();
    c.ellipse(0, 14 * bodyScale, 13 * bodyScale, 5.5 * bodyScale, 0, 0, Math.PI * 2);
    c.fill();

    // Haste Aura Ring
    if (hasteActive) {
      c.strokeStyle = '#fbbf24';
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(0, 13 * bodyScale, 16 * bodyScale + Math.sin(time * 12) * 2, 7 * bodyScale, 0, 0, Math.PI * 2);
      c.stroke();
    }

    // Lv.3 Axeman pulsing dark-iron taunt ring
    if (isAxe && level === 3) {
      c.strokeStyle = `rgba(251, 146, 60, ${0.35 + Math.sin(time * 6) * 0.2})`;
      c.lineWidth = 1.6;
      c.beginPath();
      c.ellipse(0, 13 * bodyScale, 17, 7, 0, 0, Math.PI * 2);
      c.stroke();
    }

    c.translate(0, bob);
    c.scale(facing * bodyScale, bodyScale);

    // 2. Flowing Tattered Crimson Cape (Lv.3 Swordsman) or Shadow Cloak (Archer)
    if (isSword && level === 3) {
      c.fillStyle = '#450a0a';
      c.beginPath();
      c.moveTo(-4, -8);
      c.quadraticCurveTo(-16, 2 + Math.sin(time * 7) * 2, -13, 14);
      c.lineTo(-3, 11);
      c.closePath();
      c.fill();
      c.strokeStyle = '#991b1b';
      c.lineWidth = 1;
      c.stroke();
    } else if (isArch) {
      c.fillStyle = level === 3 ? '#1e1b4b' : '#1f2937';
      c.beginPath();
      c.moveTo(-5, -10);
      c.lineTo(-12, 11);
      c.lineTo(4, 10);
      c.closePath();
      c.fill();
    }

    // 3. Articulated Legs & Dark Iron Boots
    c.strokeStyle = hitFlash > 0 ? '#ffffff' : '#d6d3d1';
    c.lineWidth = isAxe ? 3.2 : 2.4;
    c.lineCap = 'round';
    // Back leg
    c.beginPath(); c.moveTo(-3, 4); c.lineTo(-4 - legSwing, 12); c.stroke();
    // Front leg
    c.beginPath(); c.moveTo(3, 4); c.lineTo(4 + legSwing, 12); c.stroke();
    // Boots
    c.fillStyle = level >= 2 ? '#27272a' : '#44403c';
    c.fillRect(-6 - legSwing, 11, 5, 3);
    c.fillRect(2 + legSwing, 11, 5, 3);

    // 4. Tattered Dark Loincloth / Skirt
    c.fillStyle = isSword ? '#3f1d2b' : (isAxe ? '#292524' : '#1f2937');
    c.beginPath();
    c.moveTo(-6, 2); c.lineTo(6, 2); c.lineTo(5, 8); c.lineTo(0, 6); c.lineTo(-5, 9);
    c.closePath();
    c.fill();

    // 5. Shaded Ivory-Ash Ribcage & Dread-Plate Torso
    const ribCol = hitFlash > 0 ? '#ffffff' : '#e7e5e4';
    const armorCol = level === 3 ? '#18181b' : (level === 2 ? '#3f3f46' : '#57534e');
    c.fillStyle = (level >= 2 && (isAxe || isSword)) ? armorCol : '#292524';
    c.beginPath();
    c.roundRect(-7, -9, 14, 12, 3);
    c.fill();
    c.strokeStyle = '#09090b';
    c.lineWidth = 1.2;
    c.stroke();

    // Rib lines or Molten Cracks (Lv.3 Axeman)
    if (isAxe && level === 3) {
      c.strokeStyle = '#f97316';
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(-4, -6); c.lineTo(1, -2); c.lineTo(4, -5);
      c.moveTo(-2, 0); c.lineTo(3, 2);
      c.stroke();
    } else {
      c.strokeStyle = ribCol;
      c.lineWidth = 1.4;
      for (let ry = -6; ry <= 0; ry += 2.6) {
        c.beginPath(); c.moveTo(-4.5, ry); c.lineTo(4.5, ry); c.stroke();
      }
    }

    // Pauldrons / Spiked Shoulders
    if (level >= 2 || isAxe) {
      c.fillStyle = level === 3 ? '#27272a' : '#52525b';
      c.beginPath(); c.arc(-7.5, -7, isAxe ? 4.5 : 3.5, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(7.5, -7, isAxe ? 4.5 : 3.5, 0, Math.PI * 2); c.fill();
      c.strokeStyle = level === 3 ? '#f59e0b' : '#18181b';
      c.lineWidth = 1;
      c.stroke();
    }

    // 6. Detailed Skull with Dark Hollow Eye Sockets, Jagged Jaw & Necrotic Embers
    c.save();
    c.translate(0, -14);
    // Skull cranium
    c.fillStyle = hitFlash > 0 ? '#ffffff' : '#f5f5f4';
    c.beginPath();
    c.arc(0, -1, 6.2, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#1c1917';
    c.lineWidth = 1.2;
    c.stroke();
    // Jagged jaw
    c.fillStyle = hitFlash > 0 ? '#ffffff' : '#d6d3d1';
    c.fillRect(-3.5, 3, 7, 3);
    c.strokeStyle = '#1c1917';
    c.lineWidth = 0.8;
    c.beginPath(); c.moveTo(-1.5, 3); c.lineTo(-1.5, 6); c.moveTo(1.5, 3); c.lineTo(1.5, 6); c.stroke();

    // Eye sockets & glowing necrotic embers
    c.fillStyle = '#09090b';
    c.fillRect(-3.6, -2.5, 2.8, 2.5);
    c.fillRect(0.8, -2.5, 2.8, 2.5);
    const eyeCol = isArch ? (level >= 2 ? '#f97316' : '#38bdf8') : (isAxe ? '#fb923c' : (level === 3 ? '#f43f5e' : '#38bdf8'));
    c.fillStyle = eyeCol;
    c.fillRect(-2.7, -1.8, 1.3, 1.3);
    c.fillRect(1.5, -1.8, 1.3, 1.3);

    // Headgear per class & level
    if (isArch) {
      // Sinister Hood / Shadow Cowl
      c.fillStyle = level === 3 ? '#312e81' : (level === 2 ? '#1f2937' : '#292524');
      c.beginPath();
      c.arc(0, -2, 7.2, Math.PI * 0.9, Math.PI * 2.1);
      c.lineTo(6, 3); c.lineTo(-6, 3); c.closePath();
      c.fill();
      if (level >= 2) {
        c.strokeStyle = level === 3 ? '#f97316' : '#9ca3af';
        c.lineWidth = 1.1;
        c.stroke();
      }
    } else if (level >= 2) {
      // Horned Dark Iron Helm
      c.fillStyle = level === 3 ? '#18181b' : '#3f3f46';
      c.beginPath();
      c.arc(0, -3, 6.8, Math.PI, 0);
      c.fill();
      // Horns
      c.strokeStyle = '#e7e5e4';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(-5, -5); c.quadraticCurveTo(-10, -9, -8, -13);
      c.moveTo(5, -5); c.quadraticCurveTo(10, -9, 8, -13);
      c.stroke();
    }
    c.restore();

    // 7. Articulated Weapon Arm & Class Weapons (Lv.1 -> Lv.2 -> Lv.3 Evolution)
    c.save();
    c.translate(6, -5);
    if (swingAnim > 0) c.rotate(swingAnim * 1.15);

    // Bone Arm
    c.strokeStyle = ribCol;
    c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(5, 3); c.stroke();

    if (isSword) {
      const bladeLen = level === 3 ? 22 : (level === 2 ? 18 : 15);
      // Hilt & crossguard
      c.strokeStyle = '#d97706'; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(2, 5); c.lineTo(8, 1); c.stroke();
      // Blade
      c.strokeStyle = level === 3 ? '#e11d48' : (level === 2 ? '#fca5a5' : '#9ca3af');
      c.lineWidth = level === 3 ? 3.8 : 2.8;
      c.beginPath(); c.moveTo(5, 3); c.lineTo(5 + bladeLen * 0.75, 3 - bladeLen * 0.85); c.stroke();
      if (level >= 2) {
        // Glowing rune edge
        c.strokeStyle = level === 3 ? '#f43f5e' : '#ef4444';
        c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(7, 1); c.lineTo(5 + bladeLen * 0.75, 3 - bladeLen * 0.85); c.stroke();
      }
      // Wide crimson cleave arc when swinging
      if (swingAnim > 0.35 && level >= 2) {
        c.strokeStyle = level === 3 ? 'rgba(244, 63, 94, 0.75)' : 'rgba(251, 191, 36, 0.65)';
        c.lineWidth = 3;
        c.beginPath();
        c.arc(0, 0, 19, -1.2, 0.8);
        c.stroke();
      }
    } else if (isAxe) {
      // Shaft
      c.strokeStyle = '#57534e'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(2, 8); c.lineTo(12, -14); c.stroke();
      // Axe head
      c.fillStyle = level === 3 ? '#18181b' : (level === 2 ? '#52525b' : '#71717a');
      c.beginPath();
      c.moveTo(9, -8); c.lineTo(19, -15); c.quadraticCurveTo(21, -6, 14, -2); c.closePath();
      c.fill();
      c.strokeStyle = level === 3 ? '#f97316' : '#e4e4e7';
      c.lineWidth = 1.4;
      c.stroke();
      // Twin-blade for Lv.3 Obsidian Greataxe
      if (level === 3) {
        c.beginPath();
        c.moveTo(10, -10); c.lineTo(2, -17); c.quadraticCurveTo(1, -10, 7, -6); c.closePath();
        c.fill(); c.stroke();
      }
    } else if (isArch) {
      // Curved Bone / Flaming / Brimstone Bow
      c.strokeStyle = level === 3 ? '#ea580c' : (level === 2 ? '#f97316' : '#d6d3d1');
      c.lineWidth = level === 3 ? 3 : 2.3;
      c.beginPath();
      c.arc(4, 0, 11, -Math.PI * 0.45, Math.PI * 0.45);
      c.stroke();
      // Bowstring
      c.strokeStyle = 'rgba(255,255,255,0.45)';
      c.lineWidth = 1;
      c.beginPath(); c.moveTo(6, -10); c.lineTo(3, 0); c.lineTo(6, 10); c.stroke();
      // Nocked Arrow (flaming at Lv.2+)
      c.strokeStyle = level >= 2 ? '#fb923c' : '#e5e7eb';
      c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(3, 0); c.lineTo(16, 0); c.stroke();
      if (level >= 2) {
        c.fillStyle = '#fde047';
        c.beginPath(); c.arc(16, 0, 2.8, 0, Math.PI * 2); c.fill();
      }
    }
    c.restore();

    c.restore();
  },

  drawBonePile(c, x, y, progress, time) {
    c.save();
    c.translate(x, y);

    // Swirling glowing blue necrotic summoning rune circle
    c.save();
    c.rotate(time * 1.4);
    c.strokeStyle = `rgba(56, 189, 248, ${0.35 + progress * 0.55})`;
    c.lineWidth = 1.6;
    c.setLineDash([5, 4]);
    c.beginPath(); c.arc(0, 2, 16, 0, Math.PI * 2); c.stroke();
    c.setLineDash([]);
    c.restore();

    // Progress arc
    c.strokeStyle = '#38bdf8';
    c.lineWidth = 2.4;
    c.beginPath();
    c.arc(0, 2, 18, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
    c.stroke();

    // Ash mound
    c.fillStyle = 'rgba(24, 24, 27, 0.85)';
    c.beginPath(); c.ellipse(0, 5, 13, 6.5, 0, 0, Math.PI * 2); c.fill();

    // Scattered bones & ribcage
    c.strokeStyle = '#d6d3d1';
    c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(-9, 6); c.lineTo(5, 2);
    c.moveTo(-5, 8); c.lineTo(9, 6);
    c.stroke();

    // Cracked skull resting in ash
    c.fillStyle = '#e7e5e4';
    c.beginPath(); c.arc(-2, 1, 5.2, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#09090b';
    c.fillRect(-4, 0, 1.8, 1.8); c.fillRect(-1, 0, 1.8, 1.8);

    // Flickering soul-fire ember
    const flick = Math.sin(time * 10) * 1.5;
    c.fillStyle = 'rgba(56, 189, 248, 0.85)';
    c.beginPath(); c.arc(2, -4 + flick, 2.5, 0, Math.PI * 2); c.fill();

    c.restore();
  },

  drawDungeonKing(c, k, time, scale = 1) {
    c.save();
    c.scale(scale, scale);

    const floatY = Math.sin(time * 3) * 2;

    // Swirling abyssal ground aura
    c.strokeStyle = `rgba(168, 85, 247, ${0.4 + Math.sin(time * 5) * 0.2})`;
    c.lineWidth = 2.5;
    c.beginPath();
    c.ellipse(0, 16, 30, 12, 0, 0, Math.PI * 2);
    c.stroke();

    // Spiked Obsidian Throne
    c.fillStyle = '#1e1b2e';
    c.beginPath();
    c.moveTo(-24, 12); c.lineTo(-26, -34); c.lineTo(-16, -44);
    c.lineTo(0, -36); c.lineTo(16, -44); c.lineTo(26, -34); c.lineTo(24, 12);
    c.closePath();
    c.fill();
    c.strokeStyle = '#7c3aed';
    c.lineWidth = 2;
    c.stroke();

    c.translate(0, floatY);

    // Billowing Shadow Mantle
    c.fillStyle = k.hitFlash > 0 ? '#ffffff' : '#3b0764';
    c.beginPath();
    c.moveTo(-16, -8); c.quadraticCurveTo(-22, 12, -14, 18);
    c.lineTo(14, 18); c.quadraticCurveTo(22, 12, 16, -8);
    c.closePath();
    c.fill();
    c.strokeStyle = '#d97706';
    c.lineWidth = 1.8;
    c.stroke();

    // Dark Plate Torso & Rib Motif
    c.fillStyle = '#18181b';
    c.fillRect(-10, -10, 20, 18);
    c.strokeStyle = '#a855f7';
    c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(-6, -6); c.lineTo(6, -6); c.moveTo(-5, -1); c.lineTo(5, -1); c.stroke();

    // Lich Skull Head
    c.fillStyle = '#f8fafc';
    c.beginPath(); c.arc(0, -16, 9, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#1e1b4b'; c.lineWidth = 1.5; c.stroke();
    // Glowing purple-crimson eyes
    c.fillStyle = '#e11d48';
    c.fillRect(-4.5, -17.5, 3, 2.8);
    c.fillRect(1.5, -17.5, 3, 2.8);

    // Jagged Black-Iron Crown
    c.fillStyle = '#18181b';
    c.strokeStyle = '#fbbf24';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(-10, -22); c.lineTo(-12, -32); c.lineTo(-5, -26);
    c.lineTo(0, -36); c.lineTo(5, -26); c.lineTo(12, -32); c.lineTo(10, -22);
    c.closePath();
    c.fill(); c.stroke();

    // Floating Dark-Rune Scepter
    c.strokeStyle = '#d97706'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(19, 14); c.lineTo(19, -24); c.stroke();
    c.fillStyle = k.castAnim > 0 ? '#38bdf8' : '#c084fc';
    c.shadowBlur = 10; c.shadowColor = '#a855f7';
    c.beginPath(); c.arc(19, -27, 5.5 + (k.castAnim || 0) * 3, 0, Math.PI * 2); c.fill();
    c.shadowBlur = 0;

    c.restore();
  },

  drawBloodOrb(c, orb, time, scale = 1) {
    c.save();
    c.scale(scale, scale);

    const floatY = Math.sin(time * 3.2) * 3.5;
    const drainActive = orb.skills && orb.skills.drain && orb.skills.drain.activeTimer > 0;
    const pulse = Math.sin(time * (drainActive ? 9 : 4.5));

    // Ground shadow & pulsing blood-magic aura
    c.fillStyle = 'rgba(0, 0, 0, 0.58)';
    c.beginPath();
    c.ellipse(0, 22, 30, 12, 0, 0, Math.PI * 2);
    c.fill();

    c.strokeStyle = drainActive
      ? `rgba(251, 113, 133, ${0.65 + pulse * 0.25})`
      : `rgba(225, 29, 72, ${0.38 + pulse * 0.18})`;
    c.lineWidth = drainActive ? 3 : 2;
    c.beginPath();
    c.ellipse(0, 21, 32 + pulse * 2, 13 + pulse, 0, 0, Math.PI * 2);
    c.stroke();

    // Dark Iron & Obsidian Pedestal Base
    c.fillStyle = '#1c1218';
    c.beginPath();
    c.moveTo(-22, 22); c.lineTo(-16, 4); c.lineTo(16, 4); c.lineTo(22, 22);
    c.closePath();
    c.fill();
    c.strokeStyle = '#9f1239';
    c.lineWidth = 1.8;
    c.stroke();

    // Pedestal Carved Rune Trim
    c.strokeStyle = '#f43f5e';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(-12, 14); c.lineTo(0, 9); c.lineTo(12, 14);
    c.stroke();

    // Back Iron Containment Claws
    c.strokeStyle = '#3f2e36';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(-16, 8); c.quadraticCurveTo(-24, -10, -14, -24);
    c.moveTo(16, 8); c.quadraticCurveTo(24, -10, 14, -24);
    c.stroke();

    // Levitating Blood-Orb Sphere
    c.save();
    c.translate(0, -12 + floatY);

    // Outer crimson halo
    const haloR = 26 + (orb.castAnim || 0) * 8 + (drainActive ? 6 : 0);
    const halo = c.createRadialGradient(0, 0, 6, 0, 0, haloR);
    halo.addColorStop(0, orb.hitFlash > 0 ? 'rgba(255,255,255,0.85)' : 'rgba(244, 63, 94, 0.72)');
    halo.addColorStop(0.55, 'rgba(190, 18, 60, 0.35)');
    halo.addColorStop(1, 'rgba(136, 19, 55, 0)');
    c.fillStyle = halo;
    c.beginPath(); c.arc(0, 0, haloR, 0, Math.PI * 2); c.fill();

    // Core Crystal-Blood Sphere
    const orbR = 17 + (orb.castAnim || 0) * 2;
    const grad = c.createRadialGradient(-5, -6, 2, 0, 0, orbR);
    if (orb.hitFlash > 0) {
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.6, '#fda4af');
      grad.addColorStop(1, '#e11d48');
    } else {
      grad.addColorStop(0, '#ffe4e6');
      grad.addColorStop(0.28, '#f43f5e');
      grad.addColorStop(0.68, '#9f1239');
      grad.addColorStop(1, '#3b0714');
    }
    c.fillStyle = grad;
    c.beginPath(); c.arc(0, 0, orbR, 0, Math.PI * 2); c.fill();

    // Swirling Internal Blood Tendrils
    c.save();
    c.rotate(time * (drainActive ? 2.6 : 1.1));
    c.strokeStyle = 'rgba(254, 205, 211, 0.52)';
    c.lineWidth = 1.6;
    c.beginPath(); c.arc(0, 0, orbR * 0.62, 0, Math.PI * 1.15); c.stroke();
    c.beginPath(); c.arc(0, 0, orbR * 0.4, Math.PI, Math.PI * 2.1); c.stroke();
    c.restore();

    // Orbiting Blood Shards
    for (let i = 0; i < 3; i++) {
      const ang = time * (drainActive ? 3.8 : 1.8) + (i * Math.PI * 2) / 3;
      const sx = Math.cos(ang) * 23;
      const sy = Math.sin(ang) * 9;
      c.fillStyle = i % 2 === 0 ? '#fb7185' : '#fbbf24';
      c.beginPath();
      c.moveTo(sx, sy - 4); c.lineTo(sx + 3, sy); c.lineTo(sx, sy + 4); c.lineTo(sx - 3, sy);
      c.closePath();
      c.fill();
    }

    // Specular Glass Highlight
    c.fillStyle = 'rgba(255, 255, 255, 0.55)';
    c.beginPath();
    c.ellipse(-5.5, -6.5, 4.8, 2.8, -0.55, 0, Math.PI * 2);
    c.fill();

    // Rim Stroke
    c.strokeStyle = drainActive ? '#fda4af' : '#fb7185';
    c.lineWidth = 1.4;
    c.beginPath(); c.arc(0, 0, orbR, 0, Math.PI * 2); c.stroke();
    c.restore();

    // Front Iron Pedestal Prongs
    c.strokeStyle = '#52525b';
    c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(-10, 12); c.quadraticCurveTo(-13, 0, -9, -6);
    c.moveTo(10, 12); c.quadraticCurveTo(13, 0, 9, -6);
    c.stroke();

    c.restore();
  },

  drawSarcophagus(c, sarc, time, scale = 1) {
    c.save();
    c.scale(scale, scale);

    const active = sarc.activeTimer > 0;
    const ready = sarc.cd <= 0;
    const pulse = Math.sin(time * (active ? 8 : 3.5));

    // Ground shadow
    c.fillStyle = 'rgba(0, 0, 0, 0.58)';
    c.beginPath();
    c.ellipse(0, 18, 28, 12, 0, 0, Math.PI * 2);
    c.fill();

    // Toxic aura glow ring
    c.strokeStyle = active
      ? `rgba(74, 222, 128, ${0.75 + pulse * 0.2})`
      : (ready ? `rgba(45, 212, 191, ${0.42 + pulse * 0.18})` : 'rgba(100, 116, 139, 0.28)');
    c.lineWidth = active ? 2.8 : 1.8;
    c.beginPath();
    c.ellipse(0, 16, 26 + (active ? pulse * 2 : 0), 11, 0, 0, Math.PI * 2);
    c.stroke();

    // Stone Casket Lower Base (2.5D trapezoid)
    c.fillStyle = '#1e293b';
    c.beginPath();
    c.moveTo(-22, 14); c.lineTo(-18, -10); c.lineTo(18, -10); c.lineTo(22, 14);
    c.closePath();
    c.fill();
    c.strokeStyle = '#0f172a';
    c.lineWidth = 2;
    c.stroke();

    // Inner Toxic Chasm (visible when active/cracked open)
    if (active) {
      const gGrad = c.createRadialGradient(0, 0, 2, 0, 0, 18);
      gGrad.addColorStop(0, '#bbf7d0');
      gGrad.addColorStop(0.5, '#22c55e');
      gGrad.addColorStop(1, '#064e3b');
      c.fillStyle = gGrad;
      c.fillRect(-15, -8, 30, 18);
    }

    // Heavy Carved Stone Lid (shifts sideways & tilts open when active)
    c.save();
    if (active) {
      c.translate(8, -5);
      c.rotate(0.24);
    }
    c.fillStyle = ready || active ? '#334155' : '#26303f';
    c.beginPath();
    c.moveTo(-20, 8); c.lineTo(-16, -15); c.lineTo(16, -15); c.lineTo(20, 8);
    c.closePath();
    c.fill();
    c.strokeStyle = active ? '#4ade80' : (ready ? '#2dd4bf' : '#475569');
    c.lineWidth = 1.6;
    c.stroke();

    // Bevel highlight & carved skull relief on lid
    c.fillStyle = '#475569';
    c.fillRect(-12, -11, 24, 15);
    c.fillStyle = active ? '#86efac' : (ready ? '#99f6e4' : '#64748b');
    c.beginPath(); c.arc(0, -5, 4.2, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#0f172a';
    c.fillRect(-2, -6, 1.4, 1.4);
    c.fillRect(0.6, -6, 1.4, 1.4);
    // Carved cross-rune beneath skull
    c.strokeStyle = active ? '#4ade80' : (ready ? '#2dd4bf' : '#64748b');
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(0, 0); c.lineTo(0, 5);
    c.moveTo(-4, 2); c.lineTo(4, 2);
    c.stroke();
    c.restore();

    // Level emerald gems along the front base
    const lv = sarc.level || 1;
    for (let i = 0; i < lv; i++) {
      c.fillStyle = '#34d399';
      c.beginPath();
      c.arc(-(lv - 1) * 4.5 + i * 9, 13, 2.2, 0, Math.PI * 2);
      c.fill();
    }

    c.restore();
  },

  drawHero(c, e, time, slowActive) {
    c.save();
    const sc = e.boss ? 1.38 : 1.0;
    const bob = Math.sin(time * 10 + (e.x + e.y) * 0.05) * 1.8;

    // Slowed dark-frost ground rune
    if (slowActive) {
      c.strokeStyle = '#a855f7';
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(0, 12 * sc, 15 * sc, 7 * sc, 0, 0, Math.PI * 2);
      c.stroke();
    }

    // Poisoned toxic-green ground ring (Map 4 Sarcophagus Gas)
    if (e.poisonTimer > 0) {
      c.strokeStyle = `rgba(74, 222, 128, ${0.65 + Math.sin(time * 8) * 0.25})`;
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(0, 12 * sc, 13 * sc, 6 * sc, 0, 0, Math.PI * 2);
      c.stroke();
    }

    // Paladin Boss Golden Aura
    if (e.boss) {
      c.strokeStyle = `rgba(251, 191, 36, ${0.45 + Math.sin(time * 5) * 0.25})`;
      c.lineWidth = 2.4;
      c.beginPath();
      c.ellipse(0, 11 * sc, 18 * sc, 8 * sc, 0, 0, Math.PI * 2);
      c.stroke();
    }

    // Ground shadow
    c.fillStyle = 'rgba(0,0,0,0.52)';
    c.beginPath();
    c.ellipse(0, 11 * sc, 11 * sc, 4.8 * sc, 0, 0, Math.PI * 2);
    c.fill();

    c.translate(0, bob);
    c.scale(sc, sc);

    const flash = e.hitFlash > 0;

    if (e.typeKey === 'paladin') {
      // Royal flowing cape
      c.fillStyle = '#991b1b';
      c.beginPath(); c.moveTo(-7, -8); c.lineTo(-12, 10); c.lineTo(12, 10); c.lineTo(7, -8); c.closePath(); c.fill();
      // Ornate silver-gold plate
      c.fillStyle = flash ? '#ffffff' : '#cbd5e1';
      c.beginPath(); c.roundRect(-8, -8, 16, 16, 3); c.fill();
      c.strokeStyle = '#f59e0b'; c.lineWidth = 1.8; c.stroke();
      // Plumed Greathelm
      c.fillStyle = flash ? '#ffffff' : '#e2e8f0';
      c.beginPath(); c.arc(0, -13, 6.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ef4444'; // Red plume
      c.beginPath(); c.arc(0, -20, 4, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#1e293b'; c.fillRect(-4, -14, 8, 2); // Visor slit
      // Radiant Greatsword
      c.strokeStyle = '#fde047'; c.lineWidth = 3.2;
      c.beginPath(); c.moveTo(9, 5); c.lineTo(15, -16); c.stroke();
    } else if (e.typeKey === 'mage') {
      // Deep indigo gothic robe with gold trim
      c.fillStyle = flash ? '#ffffff' : '#1e3a8a';
      c.beginPath(); c.moveTo(-8, 10); c.lineTo(-5, -9); c.lineTo(5, -9); c.lineTo(8, 10); c.closePath(); c.fill();
      c.strokeStyle = '#fbbf24'; c.lineWidth = 1.2; c.stroke();
      // Pointed wizard hood
      c.fillStyle = flash ? '#ffffff' : '#1d4ed8';
      c.beginPath(); c.moveTo(-6, -10); c.lineTo(0, -23); c.lineTo(6, -10); c.closePath(); c.fill();
      // Arcane Staff
      c.strokeStyle = '#78350f'; c.lineWidth = 2.2;
      c.beginPath(); c.moveTo(8, 10); c.lineTo(10, -14); c.stroke();
      c.fillStyle = '#60a5fa';
      c.beginPath(); c.arc(10, -15, 3.5, 0, Math.PI * 2); c.fill();
    } else if (e.typeKey === 'cleric') {
      // Ivory & gold vestments
      c.fillStyle = flash ? '#ffffff' : '#fef3c7';
      c.beginPath(); c.moveTo(-7, 10); c.lineTo(-5, -8); c.lineTo(5, -8); c.lineTo(7, 10); c.closePath(); c.fill();
      c.strokeStyle = '#d97706'; c.lineWidth = 1.5; c.stroke();
      // Mitre hood
      c.fillStyle = '#f59e0b';
      c.beginPath(); c.moveTo(-5, -10); c.lineTo(0, -20); c.lineTo(5, -10); c.closePath(); c.fill();
      // Radiant Censer/Mace
      c.strokeStyle = '#b45309'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(7, 4); c.lineTo(11, -10); c.stroke();
      c.fillStyle = '#fde047';
      c.beginPath(); c.arc(11, -11, 3.5, 0, Math.PI * 2); c.fill();
    } else if (e.typeKey === 'rogue') {
      // Dark forest hooded cloak
      c.fillStyle = flash ? '#ffffff' : '#14532d';
      c.beginPath(); c.roundRect(-6, -8, 12, 16, 3); c.fill();
      c.fillStyle = '#166534';
      c.beginPath(); c.arc(0, -12, 5.5, 0, Math.PI * 2); c.fill();
      // Bow
      c.strokeStyle = '#a16207'; c.lineWidth = 2;
      c.beginPath(); c.arc(6, -1, 7, -1.2, 1.2); c.stroke();
    } else {
      // Warrior: chainmail tunic, steel visored helm, kite shield, broadsword
      c.fillStyle = flash ? '#ffffff' : '#475569';
      c.beginPath(); c.roundRect(-6.5, -8, 13, 15, 2); c.fill();
      // Steel visored helm
      c.fillStyle = flash ? '#ffffff' : '#94a3b8';
      c.beginPath(); c.arc(0, -12, 5.8, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#0f172a'; c.fillRect(-3.5, -13, 7, 1.8);
      // Battered kite shield
      c.fillStyle = '#334155';
      c.beginPath(); c.moveTo(-10, -5); c.lineTo(-3, -5); c.lineTo(-3, 4); c.lineTo(-6.5, 9); c.lineTo(-10, 4); c.closePath(); c.fill();
      c.strokeStyle = '#cbd5e1'; c.lineWidth = 1.2; c.stroke();
      // Broadsword
      c.strokeStyle = '#e2e8f0'; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(7, 3); c.lineTo(12, -10); c.stroke();
    }

    c.restore();
  }
};
