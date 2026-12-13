// stickman.js - Articulated Stickman Rig, Weapons, Stylized Red Effects, Paramedics & 120 Ambulance

// Compute joint positions from pose parameters
// facing: +1 (right) or -1 (left)
// Angles in radians relative to downward vertical (+Y) for limbs, or upward (-Y) for torso:
//   torsoLean: 0 = upright, positive = lean forward (in facing direction)
//   arm/leg angles: 0 = straight down, positive = forward (in facing direction), negative = backward
window.computeStickmanJoints = function (p) {
  const f = p.facing || 1;
  const s = p.scale || 1.0;
  const hipX = p.x;
  const hipY = p.y - (78 - (p.crouch || 0)) * s;

  const torsoLen = 62 * s;
  const lean = (p.torsoLean || 0) * f;
  const neckX = hipX + Math.sin(lean) * torsoLen;
  const neckY = hipY - Math.cos(lean) * torsoLen;

  const headR = 21 * s;
  const headX = neckX + Math.sin(lean * 0.85) * (headR + 5 * s);
  const headY = neckY - Math.cos(lean * 0.85) * (headR + 5 * s);

  const upperArm = 36 * s;
  const foreArm = 36 * s;
  const thigh = 42 * s;
  const shin = 42 * s;

  const limb = (ox, oy, a1, a2, l1, l2) => {
    const j1x = ox + Math.sin(a1 * f) * l1;
    const j1y = oy + Math.cos(a1 * f) * l1;
    const j2x = j1x + Math.sin(a2 * f) * l2;
    const j2y = j1y + Math.cos(a2 * f) * l2;
    return { j1x, j1y, j2x, j2y };
  };

  // Shoulder sits slightly below neck
  const shX = hipX + Math.sin(lean) * (torsoLen * 0.88);
  const shY = hipY - Math.cos(lean) * (torsoLen * 0.88);

  const lArm = limb(shX, shY, p.lSh ?? -0.45, p.lEl ?? 0.35, upperArm, foreArm);
  const rArm = limb(shX, shY, p.rSh ?? 0.65, p.rEl ?? 1.25, upperArm, foreArm);
  const lLeg = limb(hipX, hipY, p.lHip ?? -0.42, p.lKnee ?? -0.55, thigh, shin);
  const rLeg = limb(hipX, hipY, p.rHip ?? 0.45, p.rKnee ?? 0.12, thigh, shin);

  return {
    hipX, hipY, neckX, neckY, shX, shY, headX, headY, headR, lean, s, f,
    lElbX: lArm.j1x, lElbY: lArm.j1y, lHandX: lArm.j2x, lHandY: lArm.j2y,
    rElbX: rArm.j1x, rElbY: rArm.j1y, rHandX: rArm.j2x, rHandY: rArm.j2y,
    lKneeX: lLeg.j1x, lKneeY: lLeg.j1y, lFootX: lLeg.j2x, lFootY: lLeg.j2y,
    rKneeX: rLeg.j1x, rKneeY: rLeg.j1y, rFootX: rLeg.j2x, rFootY: rLeg.j2y,
  };
};

// Draw a weapon in hand, returning its tip position in world coordinates
window.drawWeapon = function (ctx, hx, hy, angle, facing, type, scale, glowAlpha, spinAngle) {
  if (!type || type === 'none') return { tipX: hx, tipY: hy };
  const s = scale || 1.0;
  const totalAng = angle + (spinAngle || 0);

  ctx.save();
  ctx.translate(hx, hy);
  if (facing < 0) ctx.scale(-1, 1);
  ctx.rotate(totalAng);

  let tipLocal = { x: 65 * s, y: 0 };

  if (type === 'knife') {
    // Classic CF Tactical Combat Knife (小刀)
    ctx.fillStyle = '#222';
    ctx.fillRect(-14 * s, -4.5 * s, 20 * s, 9 * s);
    ctx.fillStyle = '#555';
    ctx.fillRect(4 * s, -9 * s, 5 * s, 18 * s); // crossguard
    // Steel blade
    const bg = ctx.createLinearGradient(9 * s, -7 * s, 68 * s, 7 * s);
    bg.addColorStop(0, '#cfd8e3');
    bg.addColorStop(0.5, '#ffffff');
    bg.addColorStop(1, '#8b99ab');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(9 * s, -6 * s);
    ctx.lineTo(54 * s, -5 * s);
    ctx.lineTo(70 * s, 1 * s);
    ctx.lineTo(52 * s, 6 * s);
    ctx.lineTo(9 * s, 5 * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1b222c';
    ctx.lineWidth = 2 * s;
    ctx.stroke();
    tipLocal = { x: 70 * s, y: 0 };
  } else if (type === 'nepal') {
    // CF 尼泊尔军刀 (Curved Kukri with Gold/Steel Shine)
    ctx.fillStyle = '#2b1b12';
    ctx.fillRect(-18 * s, -5 * s, 24 * s, 10 * s);
    ctx.fillStyle = '#d4a33b';
    ctx.fillRect(4 * s, -10 * s, 6 * s, 20 * s);
    // Curved wide blade
    const bg = ctx.createLinearGradient(8 * s, -14 * s, 94 * s, 14 * s);
    bg.addColorStop(0, '#dfe6ee');
    bg.addColorStop(0.45, '#ffffff');
    bg.addColorStop(1, '#a9b6c7');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(10 * s, -6 * s);
    ctx.quadraticCurveTo(48 * s, -18 * s, 94 * s, -14 * s);
    ctx.quadraticCurveTo(86 * s, 10 * s, 56 * s, 14 * s);
    ctx.quadraticCurveTo(30 * s, 6 * s, 10 * s, 6 * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1f2630';
    ctx.lineWidth = 2.4 * s;
    ctx.stroke();
    // Gold spine trim
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(10 * s, -5 * s);
    ctx.quadraticCurveTo(48 * s, -16 * s, 90 * s, -13 * s);
    ctx.stroke();
    tipLocal = { x: 94 * s, y: -12 * s };
  } else if (type === 'dragon') {
    // CF 英雄级 · 屠龙 (Giant Fiery Gold & Obsidian Dragon Kukri!)
    if (glowAlpha > 0) {
      ctx.shadowColor = '#ff5e1a';
      ctx.shadowBlur = 22 * glowAlpha;
    }
    // Dragon hilt
    ctx.fillStyle = '#1f1916';
    ctx.fillRect(-24 * s, -6 * s, 30 * s, 12 * s);
    ctx.fillStyle = '#ffbe3b';
    ctx.beginPath();
    ctx.arc(-24 * s, 0, 7 * s, 0, Math.PI * 2);
    ctx.fill();
    // Guard
    ctx.fillStyle = '#f5a623';
    ctx.beginPath();
    ctx.moveTo(4 * s, -14 * s);
    ctx.lineTo(14 * s, -10 * s);
    ctx.lineTo(14 * s, 12 * s);
    ctx.lineTo(4 * s, 14 * s);
    ctx.closePath();
    ctx.fill();

    // Massive curved dragon blade
    const bg = ctx.createLinearGradient(10 * s, -24 * s, 128 * s, 20 * s);
    bg.addColorStop(0, '#2a2220');
    bg.addColorStop(0.35, '#ff8e2b');
    bg.addColorStop(0.7, '#fff3b0');
    bg.addColorStop(1, '#ff3b1f');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(12 * s, -8 * s);
    ctx.quadraticCurveTo(60 * s, -26 * s, 128 * s, -20 * s);
    ctx.quadraticCurveTo(116 * s, 16 * s, 72 * s, 22 * s);
    ctx.quadraticCurveTo(40 * s, 10 * s, 12 * s, 8 * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1a0c08';
    ctx.lineWidth = 2.6 * s;
    ctx.stroke();

    // Golden dragon rib notches along spine
    ctx.strokeStyle = '#ffe066';
    ctx.lineWidth = 3.5 * s;
    ctx.beginPath();
    ctx.moveTo(14 * s, -7 * s);
    ctx.quadraticCurveTo(60 * s, -24 * s, 124 * s, -18 * s);
    ctx.stroke();

    // Glowing crimson eye jewel near guard
    ctx.fillStyle = '#ff1e2d';
    ctx.beginPath();
    ctx.arc(24 * s, -4 * s, 4.5 * s, 0, Math.PI * 2);
    ctx.fill();
    tipLocal = { x: 128 * s, y: -18 * s };
  } else if (type === 'machete') {
    // 重型大砍刀 / 马来剑 (Crimson-edged broad cleaver)
    if (glowAlpha > 0) {
      ctx.shadowColor = '#ff2244';
      ctx.shadowBlur = 18 * glowAlpha;
    }
    ctx.fillStyle = '#261a1a';
    ctx.fillRect(-20 * s, -5.5 * s, 26 * s, 11 * s);
    ctx.fillStyle = '#c42737';
    ctx.fillRect(4 * s, -11 * s, 6 * s, 22 * s);
    const bg = ctx.createLinearGradient(10 * s, -15 * s, 115 * s, 15 * s);
    bg.addColorStop(0, '#3a3f4a');
    bg.addColorStop(0.55, '#d9e0ea');
    bg.addColorStop(1, '#ffffff');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(10 * s, -7 * s);
    ctx.lineTo(106 * s, -16 * s);
    ctx.lineTo(118 * s, 3 * s);
    ctx.lineTo(95 * s, 14 * s);
    ctx.lineTo(10 * s, 7 * s);
    ctx.closePath();
    ctx.fill();
    // Red war-edge highlight
    ctx.strokeStyle = '#e01b36';
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(12 * s, 6 * s);
    ctx.lineTo(95 * s, 13 * s);
    ctx.lineTo(117 * s, 2 * s);
    ctx.stroke();
    ctx.strokeStyle = '#14171c';
    ctx.lineWidth = 2.2 * s;
    ctx.stroke();
    tipLocal = { x: 118 * s, y: 0 };
  }

  ctx.restore();

  // Transform tipLocal back to world coords
  const ca = Math.cos(totalAng), sa = Math.sin(totalAng);
  const rx = tipLocal.x * ca - tipLocal.y * sa;
  const ry = tipLocal.x * sa + tipLocal.y * ca;
  return {
    tipX: hx + rx * facing,
    tipY: hy + ry,
  };
};

// Draw a full stickman fighter (or bystander / paramedic)
window.drawStickman = function (ctx, p, opts) {
  const o = opts || {};
  const j = window.computeStickmanJoints(p);
  const s = j.s;
  const alpha = o.alpha !== undefined ? o.alpha : 1.0;

  ctx.save();
  ctx.globalAlpha = alpha;

  // Ground contact shadow BEFORE body rotation so downed shadow stays flat on sidewalk!
  if (!o.isAfterimage && !o.noShadow) {
    const distFromGround = Math.max(0, window.GROUND_Y - p.y);
    const shScale = Math.max(0.3, 1 - distFromGround / 320);
    ctx.fillStyle = `rgba(0, 0, 0, ${0.34 * shScale})`;
    ctx.beginPath();
    ctx.ellipse(p.x + (p.bodyRot ? -45 * s : 0), window.GROUND_Y + 4, (p.bodyRot ? 78 : 42) * s * shScale, 10 * s * shScale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Optional downed rotation (lying flat on pavement!)
  if (p.bodyRot) {
    ctx.translate(p.x, p.y - 12 * s);
    ctx.rotate(p.bodyRot);
    ctx.translate(-p.x, -(p.y - 12 * s));
  }

  const ink = o.hitFlash ? '#ffffff' : (o.color || '#101218');
  const rim = o.superArmor ? 'rgba(255, 198, 52, 0.92)' : (o.hitFlash ? '#ff2a3c' : (o.rimColor || null));
  const heavyBulk = o.heroId === 'heavy' ? 4.2 : 0;
  const strokeW = ((o.lineWidth || 12.5) + heavyBulk) * s;

  // Helper to stroke skeletal segment with optional subtle rim glow for supreme readability
  const drawSkeleton = (color, width) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Back leg (left)
    ctx.beginPath();
    ctx.moveTo(j.hipX, j.hipY);
    ctx.lineTo(j.lKneeX, j.lKneeY);
    ctx.lineTo(j.lFootX, j.lFootY);
    ctx.stroke();

    // Front leg (right)
    ctx.beginPath();
    ctx.moveTo(j.hipX, j.hipY);
    ctx.lineTo(j.rKneeX, j.rKneeY);
    ctx.lineTo(j.rFootX, j.rFootY);
    ctx.stroke();

    // Spine / torso
    ctx.beginPath();
    ctx.moveTo(j.hipX, j.hipY);
    ctx.lineTo(j.neckX, j.neckY);
    ctx.stroke();

    // Back arm (left)
    ctx.beginPath();
    ctx.moveTo(j.shX, j.shY);
    ctx.lineTo(j.lElbX, j.lElbY);
    ctx.lineTo(j.lHandX, j.lHandY);
    ctx.stroke();

    // Front arm (right)
    ctx.beginPath();
    ctx.moveTo(j.shX, j.shY);
    ctx.lineTo(j.rElbX, j.rElbY);
    ctx.lineTo(j.rHandX, j.rHandY);
    ctx.stroke();

    // Head
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(j.headX, j.headY, j.headR + (width - strokeW) * 0.45, 0, Math.PI * 2);
    ctx.fill();
  };

  // Subtle colored outline rim so dark stickmen POP against dark doorways & red tiles
  if (rim && !o.isAfterimage) {
    drawSkeleton(rim, strokeW + (o.superArmor ? 9 : 5) * s);
  }
  drawSkeleton(ink, strokeW);

  // Per-Character Visual Cosmetics (still keeps Blue/Red team headband crystal clear!)
  if (o.heroId && !o.isAfterimage && !o.hitFlash) {
    ctx.save();
    if (o.heroId === 'tea') {
      // 上海少妇店长翡翠绿围裙 + 复古发髻
      ctx.strokeStyle = '#0f8a62';
      ctx.lineWidth = strokeW + 5 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(j.hipX, j.hipY + 6 * s);
      ctx.lineTo((j.hipX + j.shX) * 0.5, (j.hipY + j.shY) * 0.5 - 4 * s);
      ctx.stroke();
      // Gold badge dot on apron
      ctx.fillStyle = '#ffe599';
      ctx.beginPath();
      ctx.arc((j.hipX + j.shX) * 0.5, (j.hipY + j.shY) * 0.5, 4.5 * s, 0, Math.PI * 2);
      ctx.fill();
      // Retro side bun hair silhouette
      ctx.fillStyle = '#141a22';
      ctx.beginPath();
      ctx.arc(j.headX - j.f * 16 * s, j.headY - 14 * s, 9 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#3be08c';
      ctx.lineWidth = 2.5 * s;
      ctx.beginPath();
      ctx.moveTo(j.headX - j.f * 24 * s, j.headY - 19 * s);
      ctx.lineTo(j.headX - j.f * 9 * s, j.headY - 9 * s);
      ctx.stroke();
    } else if (o.heroId === 'heavy') {
      // 霸王火焰莫西干 + 重甲护肩
      ctx.fillStyle = '#ff3838';
      ctx.beginPath();
      ctx.moveTo(j.headX - 8 * s, j.headY - 18 * s);
      ctx.lineTo(j.headX - 4 * s, j.headY - 35 * s);
      ctx.lineTo(j.headX + 4 * s, j.headY - 22 * s);
      ctx.lineTo(j.headX + 10 * s, j.headY - 34 * s);
      ctx.lineTo(j.headX + 14 * s, j.headY - 16 * s);
      ctx.closePath();
      ctx.fill();
      // Spiked shoulder pad
      ctx.fillStyle = '#3a2228';
      ctx.strokeStyle = '#ff9d2e';
      ctx.lineWidth = 2.5 * s;
      ctx.beginPath();
      ctx.arc(j.shX, j.shY, 12 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (o.heroId === 'ninja') {
      // 鬼影忍者面罩 + 紫电围巾
      ctx.fillStyle = '#251838';
      ctx.beginPath();
      ctx.arc(j.headX, j.headY + 4 * s, j.headR * 0.92, 0.1, Math.PI - 0.1);
      ctx.fill();
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 6 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(j.neckX - 8 * s, j.neckY + 2 * s);
      ctx.lineTo(j.neckX + 8 * s, j.neckY + 2 * s);
      ctx.stroke();
    } else if (o.heroId === 'brawler') {
      // 德克士炮哥墨镜 + 金链子 + 烈焰护腕
      ctx.fillStyle = '#111';
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.roundRect(j.headX + j.f * 1 * s - 9 * s, j.headY - 6 * s, 20 * s, 9 * s, 2 * s);
      ctx.fill();
      ctx.stroke();
      // Gold chain across chest
      ctx.strokeStyle = '#ffcf33';
      ctx.lineWidth = 3.5 * s;
      ctx.beginPath();
      ctx.arc(j.shX, j.shY + 8 * s, 10 * s, 0.2, Math.PI - 0.2);
      ctx.stroke();
      // Flame wrist wraps
      ctx.fillStyle = '#ff8c24';
      ctx.beginPath();
      ctx.arc(j.lHandX, j.lHandY, 7.5 * s, 0, Math.PI * 2);
      ctx.arc(j.rHandX, j.rHandY, 7.5 * s, 0, Math.PI * 2);
      ctx.fill();
    } else if (o.heroId === 'blade') {
      // 剑圣斗笠光环徽记 + 银色护腕
      ctx.strokeStyle = '#8ef0ff';
      ctx.lineWidth = 3 * s;
      ctx.beginPath();
      ctx.moveTo(j.headX - 24 * s, j.headY - 14 * s);
      ctx.quadraticCurveTo(j.headX, j.headY - 29 * s, j.headX + 24 * s, j.headY - 14 * s);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Paramedic white coat & medical cross cap!
  if (o.isParamedic) {
    ctx.strokeStyle = '#f4f7fa';
    ctx.lineWidth = strokeW + 7 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(j.hipX, j.hipY + 8 * s);
    ctx.lineTo(j.shX, j.shY);
    ctx.stroke();
    // Red cross on torso
    const mx = (j.hipX + j.shX) / 2;
    const my = (j.hipY + j.shY) / 2;
    ctx.fillStyle = '#e62233';
    ctx.fillRect(mx - 3 * s, my - 9 * s, 6 * s, 18 * s);
    ctx.fillRect(mx - 9 * s, my - 3 * s, 18 * s, 6 * s);
    // White cap with red cross
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#243040';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.roundRect(j.headX - 18 * s, j.headY - 28 * s, 36 * s, 14 * s, 4 * s);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e62233';
    ctx.fillRect(j.headX - 2 * s, j.headY - 26 * s, 4 * s, 10 * s);
    ctx.fillRect(j.headX - 5 * s, j.headY - 23 * s, 10 * s, 4 * s);
  }

  // Headband + fluttering cloth ribbon tails (Blue for 保卫者, Red for 潜伏者)
  if (o.headbandColor && !o.isAfterimage) {
    const hbY = j.headY - 6 * s;
    ctx.strokeStyle = o.headbandColor;
    ctx.lineWidth = 7.5 * s;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.moveTo(j.headX - j.headR * 0.96, hbY);
    ctx.lineTo(j.headX + j.headR * 0.96, hbY);
    ctx.stroke();

    // Fluttering cloth tails behind head
    const tailDir = -j.f;
    const tNow = o.time || 0;
    const wave1 = Math.sin(tNow * 18 + (o.tailPhase || 0)) * 10 * s;
    const wave2 = Math.cos(tNow * 22 + (o.tailPhase || 0)) * 14 * s;
    const startX = j.headX + tailDir * (j.headR * 0.85);
    const startY = hbY;
    ctx.strokeStyle = o.headbandColor;
    ctx.lineCap = 'round';
    ctx.lineWidth = 5.5 * s;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo(startX + tailDir * 24 * s, startY + 6 * s + wave1, startX + tailDir * 48 * s, startY + 12 * s + wave2);
    ctx.stroke();

    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.moveTo(startX, startY + 2 * s);
    ctx.quadraticCurveTo(startX + tailDir * 20 * s, startY + 14 * s - wave1 * 0.6, startX + tailDir * 38 * s, startY + 22 * s - wave2 * 0.5);
    ctx.stroke();
  }

  // Stylized cartoon red splatter coverage on injured stickman ("浑身都是血"!)
  const bLvl = o.bloodLevel || 0;
  if (bLvl > 0 && !o.isAfterimage) {
    ctx.save();
    // Deterministic comic red splatters across torso, head, and limbs scaling with bloodLevel 1..5
    const drawSplat = (sx, sy, rx, ry, rot) => {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(rot);
      ctx.fillStyle = '#c80818';
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * s, ry * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff1c33';
      ctx.beginPath();
      ctx.ellipse(-rx * 0.2 * s, -ry * 0.2 * s, rx * 0.45 * s, ry * 0.45 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    // Level 1+: Chest / shoulder slash mark
    drawSplat((j.shX + j.hipX) * 0.5, (j.shY + j.hipY) * 0.45, 9, 13, 0.4);
    if (bLvl >= 2) {
      // Level 2+: Forehead streak, hip & arm blotches
      drawSplat(j.headX + 5 * j.f * s, j.headY + 4 * s, 6, 9, -0.2);
      drawSplat(j.rElbX, j.rElbY, 7, 10, 0.6);
      drawSplat(j.hipX, j.hipY, 10, 8, 0.1);
    }
    if (bLvl >= 3) {
      // Level 3+: Heavy crimson coating over legs, arms, face
      drawSplat(j.lKneeX, j.lKneeY, 8, 11, -0.3);
      drawSplat(j.rKneeX, j.rKneeY, 7, 10, 0.5);
      drawSplat(j.lElbX, j.lElbY, 8, 8, 0.2);
      drawSplat(j.headX - 4 * j.f * s, j.headY - 2 * s, 8, 9, 0.4);
    }
    if (bLvl >= 4) {
      // Level 4+: Completely drenched cartoon red overlay on limbs & head!
      ctx.strokeStyle = 'rgba(215, 10, 26, 0.88)';
      ctx.lineWidth = strokeW * 0.72;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(j.hipX, j.hipY);
      ctx.lineTo(j.neckX, j.neckY);
      ctx.moveTo(j.shX, j.shY);
      ctx.lineTo(j.rHandX, j.rHandY);
      ctx.moveTo(j.hipX, j.hipY);
      ctx.lineTo(j.rKneeX, j.rKneeY);
      ctx.moveTo(j.hipX, j.hipY);
      ctx.lineTo(j.lKneeX, j.lKneeY);
      ctx.stroke();

      // Big stylized comic splatters on head & chest
      drawSplat(j.headX, j.headY + 2 * s, 14, 13, 0.3);
      drawSplat(j.shX, j.shY + 12 * s, 15, 18, -0.2);
      drawSplat(j.lHandX, j.lHandY, 7, 7, 0);
      drawSplat(j.rFootX, j.rFootY, 8, 6, 0);
      drawSplat(j.lFootX, j.lFootY, 7, 6, 0);

      // Animated red drips falling off body when standing/lifted
      const tNow = o.time || 0;
      ctx.fillStyle = '#e00b1d';
      for (let d = 0; d < 5; d++) {
        const phase = ((tNow * 2.2 + d * 0.37) % 1);
        const dx = j.shX + (d - 2) * 11 * s;
        const dy = j.shY + phase * 55 * s;
        ctx.beginPath();
        ctx.arc(dx, dy, (3.2 - phase * 1.4) * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Expressive Cartoon Eyes (fierce / shocked / dizzy ×_×)
  if (o.face && !o.isAfterimage) {
    const ex = j.headX + j.f * 7 * s;
    const ey = j.headY + 1 * s;
    ctx.save();
    if (o.face === 'angry') {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3 * s;
      ctx.beginPath();
      ctx.moveTo(ex - 6 * j.f * s, ey - 4 * s);
      ctx.lineTo(ex + 5 * j.f * s, ey + 1 * s);
      ctx.stroke();
      ctx.fillStyle = o.eyeGlow || '#ff3b3b';
      ctx.beginPath();
      ctx.arc(ex + 1 * j.f * s, ey + 2 * s, 3.2 * s, 0, Math.PI * 2);
      ctx.fill();
    } else if (o.face === 'shock') {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex, ey - 2 * s, 5.5 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(ex + 1 * j.f * s, ey - 2 * s, 2 * s, 0, Math.PI * 2);
      ctx.fill();
      // Open screaming mouth
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(ex + 2 * j.f * s, ey + 8 * s, 4 * s, 6 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (o.face === 'dizzy') {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3 * s;
      const drawX = (cx, cy, r) => {
        ctx.beginPath();
        ctx.moveTo(cx - r, cy - r);
        ctx.lineTo(cx + r, cy + r);
        ctx.moveTo(cx + r, cy - r);
        ctx.lineTo(cx - r, cy + r);
        ctx.stroke();
      };
      drawX(j.headX - 6 * s, j.headY - 1 * s, 4.5 * s);
      drawX(j.headX + 6 * s, j.headY - 1 * s, 4.5 * s);
      // Orbiting yellow cartoon dizzy stars
      const tNow = o.time || 0;
      for (let k = 0; k < 3; k++) {
        const ang = tNow * 6 + k * (Math.PI * 2 / 3);
        const sx = j.headX + Math.cos(ang) * 26 * s;
        const sy = j.headY - 26 * s + Math.sin(ang) * 7 * s;
        ctx.fillStyle = '#ffe03b';
        ctx.beginPath();
        ctx.arc(sx, sy, 4 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Optional Milk Tea Cup in bystander's hand (沪上阿姨 green & white cup!)
  if (o.holdingTea) {
    ctx.save();
    ctx.translate(j.rHandX, j.rHandY);
    ctx.fillStyle = '#fff9ea';
    ctx.strokeStyle = '#0f7a57';
    ctx.lineWidth = 2.5 * s;
    ctx.beginPath();
    ctx.moveTo(-7 * s, -16 * s);
    ctx.lineTo(7 * s, -16 * s);
    ctx.lineTo(5 * s, 5 * s);
    ctx.lineTo(-5 * s, 5 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0f7a57';
    ctx.fillRect(-6 * s, -9 * s, 12 * s, 7 * s);
    ctx.strokeStyle = '#d93838';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(0, -16 * s);
    ctx.lineTo(4 * s, -27 * s);
    ctx.stroke();
    ctx.restore();
  }

  // Draw equipped weapon in right hand
  let tip = { tipX: j.rHandX, tipY: j.rHandY };
  if (p.weapon && p.weapon !== 'none') {
    tip = window.drawWeapon(
      ctx,
      j.rHandX,
      j.rHandY,
      p.weaponAngle || 0,
      j.f,
      p.weapon,
      s,
      o.weaponGlow || 0.8,
      p.weaponSpin || 0
    );
  }

  ctx.restore();
  return { joints: j, tip };
};

// Draw comic speech bubble above a stickman
window.drawSpeechBubble = function (ctx, x, y, text, opts) {
  const o = opts || {};
  ctx.save();
  ctx.font = `900 ${o.fontSize || 24}px "Microsoft YaHei", "SimHei", sans-serif`;
  const w = ctx.measureText(text).width + 32;
  const h = (o.fontSize || 24) + 22;
  const bx = x - w / 2;
  const by = y - h - 18;

  ctx.fillStyle = o.bg || 'rgba(255, 255, 255, 0.96)';
  ctx.strokeStyle = o.border || '#14171f';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(bx, by, w, h, 14);
  ctx.fill();
  ctx.stroke();

  // Tail triangle
  ctx.beginPath();
  ctx.moveTo(x - 10, by + h - 2);
  ctx.lineTo(x + 2, by + h + 15);
  ctx.lineTo(x + 12, by + h - 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Cover seam
  ctx.fillStyle = o.bg || 'rgba(255, 255, 255, 0.96)';
  ctx.fillRect(x - 9, by + h - 5, 20, 6);

  ctx.fillStyle = o.textColor || '#14171f';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, by + h / 2 + 1);
  ctx.restore();
};

// Draw Detailed 120 Chinese Emergency Ambulance!
// (x, y) is center-bottom of tires on road/curb
window.drawAmbulance120 = function (ctx, x, y, opts) {
  const o = opts || {};
  const scale = o.scale || 1.0;
  const doorOpen = o.doorOpen || 0; // 0..1
  const bounce = o.bounce || 0;
  const pitch = o.pitch || 0; // tilt during drift/acceleration!
  const wheelAngle = o.wheelAngle || 0;
  const sirenPhase = o.sirenPhase || 0; // alternates red/blue on beat!

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Ground shadow under van
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 240, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, bounce);
  ctx.rotate(pitch);

  // Volumetric Red/Blue Siren Glow Cones on Roof!
  const isRedOn = Math.floor(sirenPhase) % 2 === 0;
  const sirenGlow = (sx, sy, col1, col2, radius) => {
    const g = ctx.createRadialGradient(sx, sy, 6, sx, sy, radius);
    g.addColorStop(0, col1);
    g.addColorStop(0.35, col2);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, sy, radius, 0, Math.PI * 2);
    ctx.fill();
  };

  // Roof lightbar
  ctx.fillStyle = '#252b36';
  ctx.fillRect(28, -228, 76, 18);
  ctx.fillStyle = isRedOn ? '#ff2438' : '#701822';
  ctx.fillRect(32, -238, 32, 16);
  ctx.fillStyle = !isRedOn ? '#1e8cff' : '#143866';
  ctx.fillRect(68, -238, 32, 16);

  // Huge pulsing siren flash halos
  if (isRedOn) {
    sirenGlow(48, -232, 'rgba(255, 60, 80, 0.95)', 'rgba(255, 20, 40, 0.35)', 240);
  } else {
    sirenGlow(84, -232, 'rgba(60, 170, 255, 0.95)', 'rgba(20, 110, 255, 0.35)', 240);
  }
  // Rear beacon
  ctx.fillStyle = !isRedOn ? '#ff2438' : '#1e8cff';
  ctx.fillRect(-195, -228, 22, 14);
  sirenGlow(-184, -222, !isRedOn ? 'rgba(255,50,70,0.85)' : 'rgba(50,160,255,0.85)', !isRedOn ? 'rgba(255,20,40,0.2)' : 'rgba(20,120,255,0.2)', 130);

  // Main Ambulance Body (Van facing right: front cab on right +X, rear patient bay on left -X)
  ctx.fillStyle = '#f2f5f8';
  ctx.strokeStyle = '#1e242e';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-215, -34);
  ctx.lineTo(-215, -206);
  ctx.quadraticCurveTo(-215, -218, -200, -218);
  ctx.lineTo(105, -218);
  ctx.quadraticCurveTo(132, -218, 152, -182);
  ctx.lineTo(192, -124);
  ctx.quadraticCurveTo(222, -112, 226, -78);
  ctx.lineTo(226, -34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rear patient bay dark interior when doors open!
  if (doorOpen > 0.05) {
    ctx.fillStyle = '#252d3a';
    ctx.fillRect(-214, -196, 36 * doorOpen, 148);
    // Swung open rear door
    ctx.fillStyle = '#dce2ea';
    ctx.strokeStyle = '#1e242e';
    ctx.lineWidth = 3.5;
    ctx.fillRect(-215 - 52 * doorOpen, -198, 52 * doorOpen, 152);
    ctx.strokeRect(-215 - 52 * doorOpen, -198, 52 * doorOpen, 152);
  }

  // Signature Chinese Ambulance Red & Blue Stripes
  ctx.fillStyle = '#e01b2f';
  ctx.fillRect(-213, -102, 437, 24);
  ctx.fillStyle = '#1462c4';
  ctx.fillRect(-213, -78, 437, 10);

  // Cab Windshield & Side Window
  const winGrad = ctx.createLinearGradient(110, -200, 175, -125);
  winGrad.addColorStop(0, '#4f7396');
  winGrad.addColorStop(1, '#1e3042');
  ctx.fillStyle = winGrad;
  ctx.beginPath();
  ctx.moveTo(108, -202);
  ctx.lineTo(140, -202);
  ctx.lineTo(182, -126);
  ctx.lineTo(108, -126);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#1e242e';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Driver silhouette inside cab
  ctx.fillStyle = '#141921';
  ctx.beginPath();
  ctx.arc(132, -162, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(117, -149, 28, 23, 6);
  ctx.fill();

  // Side frosted medical window
  ctx.fillStyle = '#b9d4e8';
  ctx.fillRect(-165, -195, 115, 62);
  ctx.strokeStyle = '#1e242e';
  ctx.lineWidth = 3.5;
  ctx.strokeRect(-165, -195, 115, 62);
  // White cross inside side window
  ctx.fillStyle = '#e01b2f';
  ctx.fillRect(-114, -183, 14, 38);
  ctx.fillRect(-126, -171, 38, 14);

  // Bold "120 急救" Side Branding!
  ctx.fillStyle = '#e01b2f';
  ctx.font = '900 54px "Impact", "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('120', 22, -166);
  ctx.fillStyle = '#1462c4';
  ctx.font = '900 23px "Microsoft YaHei", "SimHei", sans-serif';
  ctx.fillText('月半龙急救', 22, -125);

  // Headlight + glowing beam!
  ctx.fillStyle = '#fff5b8';
  ctx.fillRect(208, -88, 18, 22);
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 2;
  ctx.strokeRect(208, -88, 18, 22);
  const beam = ctx.createLinearGradient(226, -77, 500, -77);
  beam.addColorStop(0, 'rgba(255, 248, 185, 0.55)');
  beam.addColorStop(1, 'rgba(255, 248, 185, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(226, -88);
  ctx.lineTo(500, -145);
  ctx.lineTo(500, -15);
  ctx.lineTo(226, -66);
  ctx.closePath();
  ctx.fill();

  // Rear Bumper & Tail Light
  ctx.fillStyle = '#2a303b';
  ctx.fillRect(-222, -52, 24, 18);
  ctx.fillRect(205, -52, 26, 18);
  ctx.fillStyle = '#ff2a38';
  ctx.fillRect(-217, -96, 9, 32);

  // Wheel arches & spinning tires
  const drawWheel = (wx) => {
    ctx.fillStyle = '#171b22';
    ctx.beginPath();
    ctx.arc(wx, -34, 42, Math.PI, 0);
    ctx.fill();

    ctx.save();
    ctx.translate(wx, -34);
    ctx.rotate(wheelAngle);
    ctx.fillStyle = '#1c2026';
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0d0f12';
    ctx.lineWidth = 4;
    ctx.stroke();
    // Rim & spokes
    ctx.fillStyle = '#c4cdd9';
    ctx.beginPath();
    ctx.arc(0, 0, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#535e6e';
    ctx.lineWidth = 3.5;
    for (let k = 0; k < 5; k++) {
      const a = k * (Math.PI * 2 / 5);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 18, Math.sin(a) * 18);
      ctx.stroke();
    }
    ctx.restore();
  };
  drawWheel(-128);
  drawWheel(132);

  ctx.restore();
};

// Draw rolling stretcher carrying the red-splattered victim!
window.drawStretcherWithVictim = function (ctx, x, y, opts) {
  const o = opts || {};
  const t = o.time || 0;
  ctx.save();
  ctx.translate(x, y);

  // Stretcher metal frame & wheels
  ctx.strokeStyle = '#cfd8e3';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-78, -42);
  ctx.lineTo(78, -42);
  ctx.moveTo(-55, -42);
  ctx.lineTo(-42, -6);
  ctx.moveTo(55, -42);
  ctx.lineTo(42, -6);
  ctx.moveTo(-48, -22);
  ctx.lineTo(48, -22);
  ctx.stroke();
  // Little wheels
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(-42, -5, 7, 0, Math.PI * 2);
  ctx.arc(42, -5, 7, 0, Math.PI * 2);
  ctx.fill();

  // White stretcher mattress (stained with dramatic cartoon red marks!)
  ctx.fillStyle = '#f5f7fa';
  ctx.strokeStyle = '#364152';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-72, -54, 144, 15, 6);
  ctx.fill();
  ctx.stroke();
  // Stylized red stain soaking onto sheet
  ctx.fillStyle = '#cc0a1d';
  ctx.beginPath();
  ctx.ellipse(0, -47, 46, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Lying stickman victim on stretcher (drenched in cartoon red!)
  ctx.save();
  ctx.strokeStyle = '#12141a';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  // Body & legs
  ctx.beginPath();
  ctx.moveTo(-42, -56);
  ctx.lineTo(54, -56);
  ctx.lineTo(66, -48);
  ctx.stroke();
  // Limp arm hanging down
  ctx.beginPath();
  ctx.moveTo(-18, -56);
  ctx.lineTo(-10, -28);
  ctx.stroke();
  // Head
  ctx.fillStyle = '#12141a';
  ctx.beginPath();
  ctx.arc(-56, -60, 17, 0, Math.PI * 2);
  ctx.fill();
  // Red headband
  ctx.strokeStyle = '#ff2a3c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-56, -77);
  ctx.lineTo(-56, -43);
  ctx.stroke();
  // Heavy cartoon red coverage all over victim on stretcher!
  ctx.fillStyle = '#d9091e';
  for (const [bx, by, br] of [[-54, -58, 10], [-30, -57, 12], [-8, -56, 13], [16, -56, 11], [38, -56, 9], [-12, -34, 6]]) {
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }
  // White dizzy X eyes
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-62, -65); ctx.lineTo(-54, -57);
  ctx.moveTo(-54, -65); ctx.lineTo(-62, -57);
  ctx.stroke();

  // Dripping red drops off hanging arm
  const p = (t * 2.5) % 1;
  ctx.fillStyle = '#e60b22';
  ctx.beginPath();
  ctx.arc(-10, -26 + p * 24, 3.2 - p * 1.4, 0, Math.PI * 2);
  ctx.fill();

  // Mini IV pole attached to stretcher (hilarious hospital detail!)
  ctx.strokeStyle = '#b7c4d4';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(48, -52);
  ctx.lineTo(48, -124);
  ctx.lineTo(36, -124);
  ctx.stroke();
  ctx.fillStyle = 'rgba(215, 240, 255, 0.9)';
  ctx.strokeStyle = '#3875b8';
  ctx.lineWidth = 2;
  ctx.fillRect(28, -122, 16, 26);
  ctx.strokeRect(28, -122, 16, 26);

  ctx.restore();
  ctx.restore();
};
