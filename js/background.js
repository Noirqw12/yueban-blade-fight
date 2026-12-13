// background.js v5.0 - Expanded 4320x1350 Street Arena with 6 Iconic Shops!
// Left -> Right exact layout:
// 1. 解愁奶奶麻辣串店 (x: 180..720)
// 2. 上海少妇 鲜果茶   (x: 724..1244)
// 3. 江东大炒         (x: 1248..1768)
// 4. 月半龙大厦 正门   (x: 1776..3036)
// 5. 找一名零食店      (x: 3044..3584)
// 6. 睿新咖啡店        (x: 3588..4128) [Right Boundary]

window.WORLD_W = 4320;
window.WORLD_H = 1350;
window.GROUND_Y = 935;

window.SHOP_ZONES = [
  { id: 'skewer', name: '解愁奶奶麻辣串', short: '麻辣串', icon: '🍢', x: 450, color: '#ff5238', buff: '+18HP · 8秒伤害+30%' },
  { id: 'tea',    name: '上海少妇奶茶',   short: '上海少妇', icon: '🧋', x: 984, color: '#2bd989', buff: '+26HP · 怒气+28% · 清减速' },
  { id: 'wok',    name: '江东大炒',       short: '江东大炒', icon: '🥘', x: 1508, color: '#ff9d2e', buff: '+22HP · 6秒铁锅霸体减伤' },
  { id: 'main',   name: '月半龙大厦',     short: '月半龙大厦', icon: '🏢', x: 2406, color: '#ff3b47', buff: '主战场正门' },
  { id: 'snack',  name: '找一名零食店',   short: '找一名零食', icon: '🍿', x: 3314, color: '#ffd13b', buff: '+15HP · 技能CD瞬间清零' },
  { id: 'coffee', name: '睿新咖啡店',     short: '睿新咖啡', icon: '☕', x: 3858, color: '#38bdf8', buff: '+12HP · 8秒极速狂飙+20%怒' },
];

window.createStreetBackdrop = function () {
  const c = document.createElement('canvas');
  c.width = window.WORLD_W;
  c.height = window.WORLD_H;
  const ctx = c.getContext('2d');

  // 1. Dusk / Golden-Hour Sky Gradient
  const sky = ctx.createLinearGradient(0, 0, 0, 800);
  sky.addColorStop(0, '#1a2233');
  sky.addColorStop(0.45, '#37455e');
  sky.addColorStop(0.78, '#87655e');
  sky.addColorStop(1, '#c99374');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, c.width, 840);

  // Stylized drifting clouds across the wider 4320px sky
  ctx.save();
  ctx.fillStyle = 'rgba(255, 212, 178, 0.14)';
  const drawCloud = (cx, cy, r) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.arc(cx + r * 0.9, cy - r * 0.25, r * 0.78, 0, Math.PI * 2);
    ctx.arc(cx + r * 1.7, cy + r * 0.05, r * 0.65, 0, Math.PI * 2);
    ctx.arc(cx - r * 0.8, cy + r * 0.1, r * 0.65, 0, Math.PI * 2);
    ctx.fill();
  };
  drawCloud(320, 150, 72);
  drawCloud(1260, 130, 82);
  drawCloud(2280, 165, 68);
  drawCloud(3180, 140, 86);
  drawCloud(3960, 175, 64);
  ctx.restore();

  // Distant city skyline silhouettes framing far left & far right
  const drawDistantBldg = (bx, by, bw, bh) => {
    ctx.fillStyle = '#232b3b';
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = 'rgba(255, 224, 150, 0.32)';
    for (let wy = by + 22; wy < by + bh - 120; wy += 34) {
      for (let wx = bx + 16; wx < bx + bw - 20; wx += 30) {
        if ((wx * 7 + wy * 13) % 5 !== 0) ctx.fillRect(wx, wy, 11, 15);
      }
    }
  };
  drawDistantBldg(0, 310, 185, 595);
  drawDistantBldg(4130, 290, 190, 615);

  // Shared helper: dark-framed office / annex window
  const drawOfficeWindow = (wx, wy, ww, wh) => {
    ctx.fillStyle = '#333944';
    ctx.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
    const wg = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh);
    wg.addColorStop(0, '#2a3748');
    wg.addColorStop(0.5, '#3b4e63');
    wg.addColorStop(1, '#1d2734');
    ctx.fillStyle = wg;
    ctx.fillRect(wx, wy, ww, wh);
    ctx.strokeStyle = '#5d6775';
    ctx.lineWidth = 4;
    ctx.strokeRect(wx, wy, ww, wh);
    ctx.beginPath();
    ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh);
    ctx.moveTo(wx, wy + wh * 0.32); ctx.lineTo(wx + ww, wy + wh * 0.32);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 240, 220, 0.12)';
    ctx.beginPath();
    ctx.moveTo(wx + 8, wy + 8); ctx.lineTo(wx + ww * 0.55, wy + 8); ctx.lineTo(wx + 8, wy + wh * 0.72);
    ctx.closePath(); ctx.fill();
  };

  // Shared helper: warm residential upper wall above low-rise street shops
  const drawAnnexUpper = (x, w, tone) => {
    ctx.fillStyle = tone || '#7d838e';
    ctx.fillRect(x, 275, w, 200);
    ctx.strokeStyle = '#515660';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, 275, w, 200);
    drawOfficeWindow(x + w * 0.14, 320, 118, 96);
    drawOfficeWindow(x + w * 0.62, 320, 118, 96);
  };

  // Shared helper: hanging red lantern
  const drawLantern = (lx, ly, r) => {
    ctx.save();
    ctx.strokeStyle = '#2b1b12'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(lx, ly - r - 12); ctx.lineTo(lx, ly - r); ctx.stroke();
    const glow = ctx.createRadialGradient(lx, ly, 4, lx, ly, r * 2.4);
    glow.addColorStop(0, 'rgba(255, 120, 40, 0.55)'); glow.addColorStop(1, 'rgba(255, 80, 20, 0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lx, ly, r * 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e02128'; ctx.strokeStyle = '#ffcf5c'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(lx, ly, r * 1.15, r, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffcf5c'; ctx.fillRect(lx - r * 0.45, ly - r - 3, r * 0.9, 5); ctx.fillRect(lx - r * 0.45, ly + r - 2, r * 0.9, 5);
    ctx.strokeStyle = '#ffae2b'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(lx, ly + r + 3); ctx.lineTo(lx, ly + r + 16); ctx.stroke();
    ctx.restore();
  };

  // =========================================================================
  // SHOP 1 (FAR LEFT): 解愁奶奶麻辣串店 (x: 180 .. 720, w: 540)
  // =========================================================================
  (function drawGrandmaSkewers() {
    const sx = 180, sy = 468, sw = 540, sh = 437;
    drawAnnexUpper(sx, sw, '#877d78');

    // Warm brick-cream shop facade
    ctx.fillStyle = '#f0dfd0';
    ctx.fillRect(sx, sy + 130, sw, sh - 130);
    ctx.strokeStyle = '#6e1d16'; ctx.lineWidth = 4;
    ctx.strokeRect(sx, sy + 130, sw, sh - 130);

    // Spicy Crimson-Orange Fascia Signboard
    const fg = ctx.createLinearGradient(sx, sy, sx, sy + 134);
    fg.addColorStop(0, '#c9261e');
    fg.addColorStop(1, '#7a0f12');
    ctx.fillStyle = fg;
    ctx.fillRect(sx - 4, sy, sw + 8, 134);
    ctx.strokeStyle = '#ffd06b'; ctx.lineWidth = 4;
    ctx.strokeRect(sx + 8, sy + 9, sw - 16, 116);

    // Cute Grandma Emblem Circle
    const cx = sx + 74, cy = sy + 67;
    ctx.fillStyle = '#fff5dc'; ctx.beginPath(); ctx.arc(cx, cy, 40, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffae2b'; ctx.lineWidth = 3.5; ctx.stroke();
    // Silver bun + smiling grandma glasses
    ctx.fillStyle = '#d4dae3';
    ctx.beginPath(); ctx.arc(cx, cy - 22, 13, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy - 6, 22, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe0c2'; ctx.beginPath(); ctx.arc(cx, cy + 4, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5a321a'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(cx - 6, cy + 3, 5, 0, Math.PI * 2); ctx.arc(cx + 6, cy + 3, 5, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#d92626'; ctx.beginPath(); ctx.arc(cx, cy + 9, 6, 0.15, Math.PI - 0.15); ctx.stroke();

    // Signboard Text
    ctx.save();
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.font = '900 50px "Microsoft YaHei", "SimHei", sans-serif';
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillText('解愁奶奶麻辣串', sx + 128, sy + 52);
    ctx.fillStyle = '#fff4c4'; ctx.fillText('解愁奶奶麻辣串', sx + 125, sy + 49);
    ctx.font = 'bold 21px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#ffbe4f';
    ctx.fillText('🍢 秘制爆辣 · 吃串解愁 · 增伤补给', sx + 128, sy + 98);
    ctx.restore();

    // Striped red/yellow awning
    const ay = sy + 134;
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#b81d18' : '#ffd166';
      ctx.fillRect(sx + i * (sw / 10), ay, sw / 10 + 1, 22);
    }

    // Glowing Street Skewer Window & Steaming Pot
    const wx = sx + 24, wy = ay + 36, ww = 310, wh = 205;
    const wg = ctx.createLinearGradient(wx, wy, wx, wy + wh);
    wg.addColorStop(0, '#ffe8b8'); wg.addColorStop(1, '#f29e52');
    ctx.fillStyle = wg; ctx.fillRect(wx, wy, ww, wh);
    ctx.strokeStyle = '#7a1212'; ctx.lineWidth = 5; ctx.strokeRect(wx, wy, ww, wh);
    // Menu board inside
    ctx.fillStyle = '#5c0e0e'; ctx.fillRect(wx + 16, wy + 14, 195, 72);
    ctx.fillStyle = '#ffe588'; ctx.font = 'bold 19px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('★ 爆辣牛肉串 ¥2', wx + 26, wy + 40);
    ctx.fillText('★ 祖传麻辣烫 ¥15', wx + 26, wy + 68);
    // Stainless spicy pot + skewer sticks!
    ctx.fillStyle = '#a3adb8'; ctx.fillRect(wx + 24, wy + 145, 260, 56);
    ctx.fillStyle = '#c41e1e'; ctx.fillRect(wx + 34, wy + 138, 150, 14);
    ctx.strokeStyle = '#ffe8a3'; ctx.lineWidth = 3;
    for (let k = 0; k < 7; k++) {
      ctx.beginPath(); ctx.moveTo(wx + 48 + k * 20, wy + 142); ctx.lineTo(wx + 56 + k * 20, wy + 106); ctx.stroke();
    }

    // Shop Glass Door
    const dx = sx + 356, dy = ay + 36, dw = 158, dh = 240;
    ctx.fillStyle = '#e8c4a0'; ctx.fillRect(dx, dy, dw, dh);
    ctx.strokeStyle = '#7a1212'; ctx.lineWidth = 5; ctx.strokeRect(dx, dy, dw, dh);
    ctx.fillStyle = '#7a1212'; ctx.font = '900 22px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('现炸现涮', dx + dw / 2, dy + 44);
    ctx.fillText('辣到过瘾', dx + dw / 2, dy + 78);

    drawLantern(sx + 34, ay + 48, 17);
    drawLantern(sx + sw - 34, ay + 48, 17);
  })();

  // =========================================================================
  // SHOP 2 (LEFT): 上海少妇 鲜果茶 (x: 724 .. 1244, w: 520) — MOVED LEFT!
  // =========================================================================
  (function drawShanghaiShaofu() {
    const hx = 724, hy = 460, hw = 520, hh = 445;
    drawAnnexUpper(hx, hw, '#7e8590');

    ctx.fillStyle = '#f2ece1';
    ctx.fillRect(hx, hy + 135, hw, hh - 135);
    ctx.strokeStyle = '#1b4738'; ctx.lineWidth = 4;
    ctx.strokeRect(hx, hy + 135, hw, hh - 135);

    const fasciaH = 140;
    const fGrad = ctx.createLinearGradient(hx, hy, hx, hy + fasciaH);
    fGrad.addColorStop(0, '#0f7a57'); fGrad.addColorStop(1, '#09523a');
    ctx.fillStyle = fGrad; ctx.fillRect(hx - 4, hy, hw + 8, fasciaH);
    ctx.strokeStyle = '#f2d99d'; ctx.lineWidth = 4;
    ctx.strokeRect(hx + 8, hy + 10, hw - 16, fasciaH - 20);

    // Vintage Shanghai Lady Circular Emblem
    ctx.save();
    const lxC = hx + 78, lyC = hy + fasciaH / 2;
    ctx.fillStyle = '#fff5dc'; ctx.beginPath(); ctx.arc(lxC, lyC, 42, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d4aa5a'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#0c5c42';
    ctx.beginPath(); ctx.arc(lxC - 14, lyC - 14, 12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(lxC + 2, lyC - 4, 22, Math.PI * 0.95, Math.PI * 2.1); ctx.fill();
    ctx.fillStyle = '#ffe5c8'; ctx.beginPath(); ctx.arc(lxC + 4, lyC + 3, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0c5c42'; ctx.beginPath(); ctx.arc(lxC + 9, lyC, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c43b4b'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(lxC + 7, lyC + 6, 5.5, 0.1, Math.PI * 0.85); ctx.stroke();
    ctx.fillStyle = '#c43b4b'; ctx.beginPath(); ctx.roundRect(lxC - 13, lyC + 19, 32, 16, 5); ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.font = '900 66px "Microsoft YaHei", "SimHei", sans-serif';
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillText('上海少妇', hx + 140, hy + 56);
    ctx.fillStyle = '#fff9ea'; ctx.fillText('上海少妇', hx + 137, hy + 53);
    ctx.font = 'bold 21px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#f5d98e';
    ctx.fillText('SHANGHAI SHAOFU · 鲜果茶', hx + 140, hy + 104);
    ctx.restore();

    const stY = hy + fasciaH;
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#0d6b4c' : '#f7f0df';
      ctx.fillRect(hx + i * (hw / 10), stY, hw / 10 + 1, 22);
    }

    const winX = hx + 22, winY = stY + 36, winW = 296, winH = 212;
    const shopGlow = ctx.createLinearGradient(winX, winY, winX, winY + winH);
    shopGlow.addColorStop(0, '#fff4cf'); shopGlow.addColorStop(1, '#f0d29c');
    ctx.fillStyle = shopGlow; ctx.fillRect(winX, winY, winW, winH);
    ctx.strokeStyle = '#0d6b4c'; ctx.lineWidth = 5; ctx.strokeRect(winX, winY, winW, winH);

    ctx.fillStyle = '#114d38'; ctx.fillRect(winX + 16, winY + 14, 190, 72);
    ctx.fillStyle = '#ffe599'; ctx.font = 'bold 19px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('★ 血糯米奶茶 ¥14', winX + 26, winY + 40);
    ctx.fillText('★ 杨枝甘露   ¥16', winX + 26, winY + 68);

    // Shop clerk + counter cups
    ctx.fillStyle = '#25332d';
    ctx.beginPath(); ctx.arc(winX + 248, winY + 86, 16, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.roundRect(winX + 228, winY + 104, 40, 56, 10); ctx.fill();
    ctx.fillStyle = '#0f7a57'; ctx.fillRect(winX + 233, winY + 114, 30, 44);
    ctx.fillStyle = '#c99765'; ctx.fillRect(winX, winY + 154, winW, 58);
    ctx.fillStyle = '#8f633a'; ctx.fillRect(winX, winY + 154, winW, 11);
    for (let cx = winX + 36; cx <= winX + 115; cx += 34) {
      ctx.fillStyle = '#fff'; ctx.fillRect(cx, winY + 130, 15, 24);
      ctx.fillStyle = '#0f7a57'; ctx.fillRect(cx, winY + 137, 15, 8);
      ctx.strokeStyle = '#d9483b'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx + 7, winY + 130); ctx.lineTo(cx + 11, winY + 118); ctx.stroke();
    }

    const sdX = hx + 340, sdY = stY + 36, sdW = 158, sdH = 240;
    ctx.fillStyle = '#e8d8b5'; ctx.fillRect(sdX, sdY, sdW, sdH);
    ctx.strokeStyle = '#0d6b4c'; ctx.lineWidth = 5; ctx.strokeRect(sdX, sdY, sdW, sdH);
    ctx.fillStyle = '#0d6b4c'; ctx.font = '900 22px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('取餐处', sdX + sdW / 2, sdY + 44);
    ctx.fillText('回血补给', sdX + sdW / 2, sdY + 78);
  })();

  // =========================================================================
  // SHOP 3 (LEFT-CENTER, RIGHT OF 奶茶店): 江东大炒 (x: 1248 .. 1768, w: 520)
  // =========================================================================
  (function drawJiangdongWok() {
    const jx = 1248, jy = 464, jw = 520, jh = 441;
    drawAnnexUpper(jx, jw, '#8a827a');

    ctx.fillStyle = '#ebe1d1';
    ctx.fillRect(jx, jy + 134, jw, jh - 134);
    ctx.strokeStyle = '#5e280d'; ctx.lineWidth = 4;
    ctx.strokeRect(jx, jy + 134, jw, jh - 134);

    // Rich Imperial Crimson-Gold Chinese Restaurant Signboard
    const jg = ctx.createLinearGradient(jx, jy, jx, jy + 136);
    jg.addColorStop(0, '#9e1c14'); jg.addColorStop(1, '#4f0c0a');
    ctx.fillStyle = jg; ctx.fillRect(jx - 4, jy, jw + 8, 136);
    ctx.strokeStyle = '#ffcb47'; ctx.lineWidth = 4.5;
    ctx.strokeRect(jx + 8, jy + 9, jw - 16, 118);

    // Golden Wok Flame Emblem
    const ex = jx + 76, ey = jy + 68;
    ctx.fillStyle = '#2b120a'; ctx.beginPath(); ctx.arc(ex, ey, 40, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffcb47'; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.fillStyle = '#ff7b1c';
    ctx.beginPath(); ctx.moveTo(ex - 16, ey + 8); ctx.quadraticCurveTo(ex, ey - 32, ex + 16, ey + 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe570';
    ctx.beginPath(); ctx.moveTo(ex - 9, ey + 8); ctx.quadraticCurveTo(ex, ey - 16, ex + 9, ey + 8); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#d6e0ed'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(ex, ey + 4, 20, 0.15, Math.PI - 0.15); ctx.stroke();

    ctx.save();
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.font = '900 64px "Microsoft YaHei", "SimHei", sans-serif';
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillText('江东大炒', jx + 136, jy + 55);
    ctx.fillStyle = '#ffdf78'; ctx.fillText('江东大炒', jx + 133, jy + 52);
    ctx.font = 'bold 21px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#ffd2a6';
    ctx.fillText('🥘 猛火现炒 · 铁锅盖饭 · 霸体补给', jx + 136, jy + 104);
    ctx.restore();

    // Wooden carved Chinese eaves
    const ey2 = jy + 136;
    ctx.fillStyle = '#4f200d'; ctx.fillRect(jx, ey2, jw, 22);
    ctx.fillStyle = '#ffbe4f';
    for (let x = jx + 14; x < jx + jw - 14; x += 40) ctx.fillRect(x, ey2 + 6, 22, 10);

    // Warm Bright Kitchen Showcase Window
    const wx = jx + 22, wy = ey2 + 34, ww = 296, wh = 212;
    const wg = ctx.createLinearGradient(wx, wy, wx, wy + wh);
    wg.addColorStop(0, '#ffefc4'); wg.addColorStop(1, '#e8a864');
    ctx.fillStyle = wg; ctx.fillRect(wx, wy, ww, wh);
    ctx.strokeStyle = '#5e220b'; ctx.lineWidth = 5; ctx.strokeRect(wx, wy, ww, wh);
    ctx.fillStyle = '#6e160d'; ctx.fillRect(wx + 16, wy + 14, 210, 72);
    ctx.fillStyle = '#ffe588'; ctx.font = 'bold 19px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('★ 小炒黄牛肉 ¥28', wx + 26, wy + 40);
    ctx.fillText('★ 猛火蛋炒饭 ¥16', wx + 26, wy + 68);
    // Dining tables silhouette
    ctx.fillStyle = '#7a3b1b'; ctx.fillRect(wx + 24, wy + 148, 248, 56);
    ctx.fillStyle = '#fff5e0';
    for (let bx = wx + 52; bx <= wx + 220; bx += 68) {
      ctx.beginPath(); ctx.arc(bx, wy + 144, 16, Math.PI, 0); ctx.fill();
    }

    const dx = jx + 340, dy = ey2 + 34, dw = 158, dh = 240;
    ctx.fillStyle = '#d9b589'; ctx.fillRect(dx, dy, dw, dh);
    ctx.strokeStyle = '#5e220b'; ctx.lineWidth = 5; ctx.strokeRect(dx, dy, dw, dh);
    ctx.fillStyle = '#7a150e'; ctx.font = '900 22px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('欢迎光临', dx + dw / 2, dy + 44);
    ctx.fillText('烟火气足', dx + dw / 2, dy + 78);

    drawLantern(jx + 32, ey2 + 44, 16);
    drawLantern(jx + jw - 32, ey2 + 44, 16);
  })();

  // =========================================================================
  // CENTER MAIN LANDMARK: 月半龙大厦 (x: 1776 .. 3036, w: 1260)
  // =========================================================================
  (function drawYuebanlongTower() {
    const bx = 1776, by = 115, bw = 1260, bh = 790;
    const ox = bx - 250; // Offset from original 250 -> 1776 (+1526px!)

    const wallGrad = ctx.createLinearGradient(bx, by, bx, by + bh);
    wallGrad.addColorStop(0, '#9ea4ad');
    wallGrad.addColorStop(0.55, '#8c929c');
    wallGrad.addColorStop(1, '#6f7580');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(bx, by, bw, bh);

    ctx.strokeStyle = 'rgba(40, 45, 55, 0.22)'; ctx.lineWidth = 1.5;
    for (let y = by; y < by + bh; y += 44) { ctx.beginPath(); ctx.moveTo(bx, y); ctx.lineTo(bx + bw, y); ctx.stroke(); }
    for (let x = bx; x < bx + bw; x += 63) { ctx.beginPath(); ctx.moveTo(x, by); ctx.lineTo(x, by + bh); ctx.stroke(); }

    ctx.fillStyle = '#5c626d'; ctx.fillRect(bx - 12, by - 18, bw + 24, 26);
    ctx.fillStyle = '#40454f'; ctx.fillRect(bx - 12, by + 6, bw + 24, 8);

    // Office windows
    drawOfficeWindow(310 + ox, 240, 96, 128);
    drawOfficeWindow(455 + ox, 240, 115, 128);
    drawOfficeWindow(310 + ox, 420, 96, 118);
    drawOfficeWindow(455 + ox, 420, 115, 118);
    drawOfficeWindow(1220 + ox, 240, 108, 128);
    drawOfficeWindow(1370 + ox, 240, 96, 128);
    drawOfficeWindow(1220 + ox, 420, 108, 118);
    drawOfficeWindow(1370 + ox, 420, 96, 118);

    // Center Chinese Lattice Panel (回字纹格栅)
    const lx = 635 + ox, ly = 140, lw = 510, lh = 515;
    ctx.fillStyle = '#7b8088'; ctx.fillRect(lx, ly, lw, lh);
    ctx.strokeStyle = '#4f545c'; ctx.lineWidth = 7; ctx.strokeRect(lx, ly, lw, lh);
    ctx.save();
    ctx.beginPath(); ctx.rect(lx + 4, ly + 4, lw - 8, lh - 8); ctx.clip();
    ctx.strokeStyle = '#595e68'; ctx.lineWidth = 5;
    const cell = 64;
    for (let gx = lx; gx < lx + lw; gx += cell) {
      for (let gy = ly; gy < ly + lh; gy += cell) {
        ctx.strokeRect(gx + 6, gy + 6, cell - 12, cell - 12);
        ctx.strokeRect(gx + 18, gy + 18, cell - 36, cell - 36);
        ctx.beginPath();
        ctx.moveTo(gx, gy + cell / 2); ctx.lineTo(gx + 18, gy + cell / 2);
        ctx.moveTo(gx + cell - 18, gy + cell / 2); ctx.lineTo(gx + cell, gy + cell / 2);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Rooftop Grand Plaque: 月 半 龙 大 厦
    ctx.save();
    const signW = 500, signH = 82, signX = 268 + ox, signY = 58;
    ctx.fillStyle = '#383d47';
    ctx.fillRect(signX + 36, signY + signH, 12, 42);
    ctx.fillRect(signX + signW - 48, signY + signH, 12, 42);
    ctx.fillRect(signX + signW / 2 - 6, signY + signH, 12, 42);
    const plGrad = ctx.createLinearGradient(signX, signY, signX, signY + signH);
    plGrad.addColorStop(0, '#a81b1b'); plGrad.addColorStop(1, '#610c0c');
    ctx.fillStyle = plGrad; ctx.fillRect(signX, signY, signW, signH);
    ctx.strokeStyle = '#f2c96b'; ctx.lineWidth = 5; ctx.strokeRect(signX + 3, signY + 3, signW - 6, signH - 6);
    ctx.font = '900 48px "Microsoft YaHei", "SimHei", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillText('月 半 龙 大 厦', signX + signW / 2 + 3, signY + signH / 2 + 4);
    ctx.fillStyle = '#fff5d6'; ctx.fillText('月 半 龙 大 厦', signX + signW / 2, signY + signH / 2 + 1);
    ctx.restore();

    // Orange "二楼 台球"
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 56px "Microsoft YaHei", "SimHei", sans-serif';
    ctx.lineWidth = 7; ctx.strokeStyle = '#3a2208'; ctx.strokeText('二楼 台球', 890 + ox, 260);
    ctx.fillStyle = '#ff8c24'; ctx.fillText('二楼 台球', 890 + ox, 260);
    ctx.restore();

    // Green Dicos badge + "德克士"
    ctx.save();
    const dx = 768 + ox, dy = 345;
    ctx.fillStyle = '#48b849'; ctx.beginPath(); ctx.roundRect(dx, dy, 66, 66, 14); ctx.fill();
    ctx.strokeStyle = '#1f5e20'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(dx + 32, dy + 35, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#48b849'; ctx.beginPath(); ctx.arc(dx + 26, dy + 33, 6, 0, Math.PI * 2); ctx.fill();
    ctx.font = '900 50px "Microsoft YaHei", "SimHei", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 6; ctx.strokeStyle = '#163d17'; ctx.strokeText('德克士', dx + 82, dy + 35);
    ctx.fillStyle = '#5ee060'; ctx.fillText('德克士', dx + 82, dy + 35);
    ctx.restore();

    // Giant 3D Green "绿 惠 生 活 超 市"
    ctx.save();
    ctx.font = '900 78px "Microsoft YaHei", "SimHei", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const supText = '绿 惠 生 活 超 市';
    ctx.fillStyle = '#1f4a21'; ctx.fillText(supText, 895 + ox, 514); ctx.fillText(supText, 893 + ox, 511);
    ctx.lineWidth = 6; ctx.strokeStyle = '#183d19'; ctx.strokeText(supText, 890 + ox, 507);
    const gText = ctx.createLinearGradient(0, 465, 0, 545);
    gText.addColorStop(0, '#9cf587'); gText.addColorStop(0.55, '#59c959'); gText.addColorStop(1, '#3b963d');
    ctx.fillStyle = gText; ctx.fillText(supText, 890 + ox, 507);
    ctx.restore();

    // Ground Floor Facade & Pillars
    ctx.fillStyle = '#2b303a'; ctx.fillRect(bx, 655, bw, 250);
    const pillarGrad = ctx.createLinearGradient(0, 655, 0, 905);
    pillarGrad.addColorStop(0, '#5a606c'); pillarGrad.addColorStop(1, '#3f4550');
    for (const px of [250 + ox, 560 + ox, 1140 + ox, 1450 + ox]) {
      ctx.fillStyle = pillarGrad; ctx.fillRect(px, 655, 62, 250);
      ctx.strokeStyle = '#232730'; ctx.lineWidth = 3; ctx.strokeRect(px, 655, 62, 250);
    }

    // Left Supermarket Window
    ctx.fillStyle = '#202b36'; ctx.fillRect(320 + ox, 685, 232, 220);
    ctx.fillStyle = 'rgba(255, 235, 175, 0.22)'; ctx.fillRect(332 + ox, 700, 208, 185);
    ctx.fillStyle = 'rgba(40, 55, 65, 0.55)';
    for (let sy = 735; sy <= 855; sy += 40) ctx.fillRect(342 + ox, sy, 188, 12);
    ctx.fillStyle = '#e8f5d5'; ctx.font = 'bold 24px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('超市入口', 436 + ox, 722);

    // Center Main Entrance Glass Doors (x: 2161..2651)
    const foyerGrad = ctx.createLinearGradient(0, 680, 0, 905);
    foyerGrad.addColorStop(0, '#13171f'); foyerGrad.addColorStop(1, '#262b36');
    ctx.fillStyle = foyerGrad; ctx.fillRect(635 + ox, 680, 490, 225);
    ctx.fillStyle = 'rgba(255, 230, 170, 0.35)'; ctx.fillRect(720 + ox, 695, 320, 14);
    for (const dxp of [648 + ox, 766 + ox, 884 + ox, 1002 + ox]) {
      ctx.fillStyle = 'rgba(130, 185, 220, 0.16)'; ctx.fillRect(dxp, 692, 112, 213);
      ctx.strokeStyle = '#6f798a'; ctx.lineWidth = 4; ctx.strokeRect(dxp, 692, 112, 213);
      ctx.fillStyle = '#b7c2d1'; ctx.fillRect(dxp + 10, 796, 92, 8);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.beginPath(); ctx.moveTo(dxp + 10, 696); ctx.lineTo(dxp + 55, 696); ctx.lineTo(dxp + 10, 810); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#7d1515'; ctx.fillRect(710 + ox, 656, 340, 34);
    ctx.strokeStyle = '#e3b85b'; ctx.lineWidth = 2; ctx.strokeRect(710 + ox, 656, 340, 34);
    ctx.fillStyle = '#ffe9b8'; ctx.font = 'bold 22px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('月半龙大厦 · 正门', 880 + ox, 673);

    // Right Billiards Window
    ctx.fillStyle = '#202b36'; ctx.fillRect(1210 + ox, 685, 232, 220);
    ctx.fillStyle = 'rgba(255, 190, 120, 0.18)'; ctx.fillRect(1222 + ox, 700, 208, 190);
    ctx.fillStyle = '#ff9f43'; ctx.font = 'bold 26px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('二楼台球厅入口', 1326 + ox, 745);
    ctx.fillStyle = '#ddd'; ctx.font = 'bold 20px "Microsoft YaHei", sans-serif';
    ctx.fillText('↑ 请上二楼 ↑', 1326 + ox, 785);

    // Iconic Sloped Red Tiled Awning Roof
    ctx.save();
    const roofTopY = 582, roofBotY = 664;
    ctx.beginPath();
    ctx.moveTo(bx + 20, roofTopY); ctx.lineTo(bx + bw - 20, roofTopY);
    ctx.lineTo(bx + bw + 18, roofBotY); ctx.lineTo(bx - 18, roofBotY); ctx.closePath();
    const roofGrad = ctx.createLinearGradient(0, roofTopY, 0, roofBotY);
    roofGrad.addColorStop(0, '#db4d5d'); roofGrad.addColorStop(0.55, '#c43546'); roofGrad.addColorStop(1, '#8f1f2d');
    ctx.fillStyle = roofGrad; ctx.fill();
    ctx.strokeStyle = 'rgba(70, 10, 18, 0.45)'; ctx.lineWidth = 3;
    for (let rx = bx - 6; rx <= bx + bw + 6; rx += 22) {
      ctx.beginPath(); ctx.moveTo(rx, roofTopY); ctx.lineTo(rx - 4, roofBotY); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255, 195, 200, 0.28)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx + 5, roofTopY + 26); ctx.lineTo(bx + bw - 5, roofTopY + 26);
    ctx.moveTo(bx - 6, roofTopY + 54); ctx.lineTo(bx + bw + 6, roofTopY + 54);
    ctx.stroke();
    ctx.fillStyle = 'rgba(10, 12, 18, 0.55)'; ctx.fillRect(bx - 16, roofBotY, bw + 32, 14);

    // Front Awning Badge "月 半 龙 大 厦"
    ctx.fillStyle = '#781018'; ctx.fillRect(700 + ox, roofTopY + 12, 360, 56);
    ctx.strokeStyle = '#f5d278'; ctx.lineWidth = 3.5; ctx.strokeRect(700 + ox, roofTopY + 12, 360, 56);
    ctx.font = '900 35px "Microsoft YaHei", "SimHei", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff8e0'; ctx.fillText('月 半 龙 大 厦', 880 + ox, roofTopY + 41);
    ctx.restore();
  })();

  // =========================================================================
  // SHOP 5 (RIGHT OF ENTRANCE): 找一名零食店 (x: 3044 .. 3584, w: 540)
  // =========================================================================
  (function drawSnackShop() {
    const sx = 3044, sy = 462, sw = 540, sh = 443;
    drawAnnexUpper(sx, sw, '#878b94');

    ctx.fillStyle = '#fff6dc';
    ctx.fillRect(sx, sy + 135, sw, sh - 135);
    ctx.strokeStyle = '#c45800'; ctx.lineWidth = 4;
    ctx.strokeRect(sx, sy + 135, sw, sh - 135);

    // Bright Cheerful Snack Megastore Yellow-Orange Fascia!
    const sg = ctx.createLinearGradient(sx, sy, sx, sy + 138);
    sg.addColorStop(0, '#ffcb2b'); sg.addColorStop(1, '#f58410');
    ctx.fillStyle = sg; ctx.fillRect(sx - 4, sy, sw + 8, 138);
    ctx.strokeStyle = '#fff8d6'; ctx.lineWidth = 4.5;
    ctx.strokeRect(sx + 8, sy + 9, sw - 16, 120);

    // Cheerful Popcorn / Snack Mascot Circle
    const mx = sx + 74, my = sy + 69;
    ctx.fillStyle = '#e02432'; ctx.beginPath(); ctx.arc(mx, my, 40, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#fff4c4';
    ctx.fillRect(mx - 15, my - 4, 30, 26);
    ctx.fillStyle = '#ff3845'; ctx.fillRect(mx - 15, my + 2, 10, 20); ctx.fillRect(mx + 5, my + 2, 10, 20);
    ctx.fillStyle = '#ffe875';
    ctx.beginPath(); ctx.arc(mx - 9, my - 10, 9, 0, Math.PI * 2); ctx.arc(mx + 1, my - 15, 10, 0, Math.PI * 2); ctx.arc(mx + 10, my - 9, 8, 0, Math.PI * 2); ctx.fill();

    ctx.save();
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.font = '900 58px "Microsoft YaHei", "SimHei", sans-serif';
    ctx.fillStyle = '#8c1d00'; ctx.fillText('找一名零食店', sx + 130, sy + 56);
    ctx.fillStyle = '#ffffff'; ctx.lineWidth = 5; ctx.strokeStyle = '#b52a00';
    ctx.strokeText('找一名零食店', sx + 127, sy + 53);
    ctx.fillText('找一名零食店', sx + 127, sy + 53);
    ctx.font = 'bold 21px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#6e1900';
    ctx.fillText('🍿 量贩平价零食 · 吃包辣条刷满CD', sx + 130, sy + 104);
    ctx.restore();

    // Colorful Festive Bunting Pennants under fascia
    const py = sy + 138;
    const pCols = ['#ff3845', '#ffcb2b', '#2ec4b6', '#ff7b1c', '#9b5de5'];
    for (let i = 0; i < 12; i++) {
      const px = sx + i * (sw / 12);
      ctx.fillStyle = pCols[i % pCols.length];
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + sw / 12, py); ctx.lineTo(px + sw / 24, py + 24); ctx.closePath(); ctx.fill();
    }

    // Super Bright Snack Shelf Window!
    const wx = sx + 22, wy = py + 34, ww = 315, wh = 212;
    ctx.fillStyle = '#fff9e6'; ctx.fillRect(wx, wy, ww, wh);
    ctx.strokeStyle = '#e06900'; ctx.lineWidth = 5; ctx.strokeRect(wx, wy, ww, wh);
    // Colorful snack bags stacked on 3 rows of shelves!
    const bagCols = ['#ff4757', '#ffa502', '#2ed573', '#1e90ff', '#ff6b81', '#eccc68', '#a29bfe'];
    for (let row = 0; row < 3; row++) {
      const ry = wy + 52 + row * 56;
      ctx.fillStyle = '#d98c36'; ctx.fillRect(wx + 12, ry, ww - 24, 6);
      for (let col = 0; col < 8; col++) {
        ctx.fillStyle = bagCols[(row * 3 + col) % bagCols.length];
        ctx.beginPath(); ctx.roundRect(wx + 18 + col * 35, ry - 34, 28, 34, 4); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(wx + 22 + col * 35, ry - 26, 20, 8);
      }
    }

    // Sliding Automatic Door
    const dx = sx + 358, dy = py + 34, dw = 160, dh = 240;
    ctx.fillStyle = '#ffeab8'; ctx.fillRect(dx, dy, dw, dh);
    ctx.strokeStyle = '#e06900'; ctx.lineWidth = 5; ctx.strokeRect(dx, dy, dw, dh);
    ctx.fillStyle = '#d9381e'; ctx.font = '900 22px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('全场超低价', dx + dw / 2, dy + 46);
    ctx.fillStyle = '#b54d00'; ctx.fillText('技能刷新补给', dx + dw / 2, dy + 82);
  })();

  // =========================================================================
  // SHOP 6 (FAR RIGHT BOUNDARY): 睿新咖啡店 (x: 3588 .. 4128, w: 540)
  // =========================================================================
  (function drawRuixinCoffee() {
    const cx = 3588, cy = 460, cw = 540, ch = 445;
    drawAnnexUpper(cx, cw, '#717a88');

    // Modern Warm-Wood & Slate Coffeehouse Facade
    ctx.fillStyle = '#e8e4dc';
    ctx.fillRect(cx, cy + 136, cw, ch - 136);
    ctx.strokeStyle = '#143366'; ctx.lineWidth = 4;
    ctx.strokeRect(cx, cy + 136, cw, ch - 136);

    // Signature Deep Cobalt-Blue Modern Coffee Signboard!
    const cg = ctx.createLinearGradient(cx, cy, cx, cy + 140);
    cg.addColorStop(0, '#14449c'); cg.addColorStop(1, '#092254');
    ctx.fillStyle = cg; ctx.fillRect(cx - 4, cy, cw + 8, 140);
    ctx.strokeStyle = '#7ce8ff'; ctx.lineWidth = 3.5;
    ctx.strokeRect(cx + 8, cy + 10, cw - 16, 120);

    // Sleek Coffee Cup & Steam Emblem
    const ex = cx + 78, ey = cy + 70;
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ex, ey, 40, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.fillStyle = '#14449c';
    ctx.beginPath(); ctx.roundRect(ex - 16, ey - 8, 32, 26, 6); ctx.fill();
    ctx.strokeStyle = '#14449c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(ex + 16, ey + 4, 8, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
    ctx.strokeStyle = '#ff9d2e'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ex - 6, ey - 14); ctx.quadraticCurveTo(ex - 10, ey - 22, ex - 4, ey - 28);
    ctx.moveTo(ex + 6, ey - 14); ctx.quadraticCurveTo(ex + 2, ey - 22, ex + 8, ey - 28);
    ctx.stroke();

    ctx.save();
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.font = '900 62px "Microsoft YaHei", "SimHei", sans-serif';
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillText('睿新咖啡店', cx + 136, cy + 56);
    ctx.fillStyle = '#ffffff'; ctx.fillText('睿新咖啡店', cx + 133, cy + 53);
    ctx.font = 'bold 21px "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#7ce8ff';
    ctx.fillText('RUIXIN COFFEE · 冰美式极速补给', cx + 136, cy + 104);
    ctx.restore();

    // Sleek Navy/White Cafe Awning
    const ay = cy + 140;
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#113a85' : '#eef5ff';
      ctx.fillRect(cx + i * (cw / 10), ay, cw / 10 + 1, 22);
    }

    // Warm Modern Espresso Bar Window with Pendant Lights
    const wx = cx + 22, wy = ay + 34, ww = 312, wh = 212;
    const wg = ctx.createLinearGradient(wx, wy, wx, wy + wh);
    wg.addColorStop(0, '#362b26'); wg.addColorStop(0.35, '#6b513e'); wg.addColorStop(1, '#c9a074');
    ctx.fillStyle = wg; ctx.fillRect(wx, wy, ww, wh);
    ctx.strokeStyle = '#143366'; ctx.lineWidth = 5; ctx.strokeRect(wx, wy, ww, wh);
    // Warm hanging pendant bulbs
    for (const px of [wx + 75, wx + 156, wx + 238]) {
      ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(px, wy); ctx.lineTo(px, wy + 34); ctx.stroke();
      const lg = ctx.createRadialGradient(px, wy + 42, 3, px, wy + 42, 42);
      lg.addColorStop(0, 'rgba(255, 232, 160, 0.95)'); lg.addColorStop(1, 'rgba(255, 200, 100, 0)');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(px, wy + 42, 42, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff5d6'; ctx.beginPath(); ctx.arc(px, wy + 38, 8, 0, Math.PI * 2); ctx.fill();
    }
    // Espresso machine & wooden bar
    ctx.fillStyle = '#472d1c'; ctx.fillRect(wx, wy + 152, ww, 60);
    ctx.fillStyle = '#cfd8e3'; ctx.fillRect(wx + 42, wy + 104, 68, 48);
    ctx.fillStyle = '#14449c'; ctx.fillRect(wx + 150, wy + 126, 16, 26); ctx.fillRect(wx + 180, wy + 126, 16, 26);

    // Glass Cafe Door
    const dx = cx + 356, dy = ay + 34, dw = 160, dh = 240;
    ctx.fillStyle = '#cfe4f7'; ctx.fillRect(dx, dy, dw, dh);
    ctx.strokeStyle = '#143366'; ctx.lineWidth = 5; ctx.strokeRect(dx, dy, dw, dh);
    ctx.fillStyle = '#143366'; ctx.font = '900 22px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('生椰拿铁 ¥9.9', dx + dw / 2, dy + 46);
    ctx.fillText('现磨美式', dx + dw / 2, dy + 82);

    // Right boundary guardrail sign
    ctx.fillStyle = '#262f3d'; ctx.fillRect(cx + cw + 12, 825, 16, 80);
    ctx.fillStyle = '#ffbe2e'; ctx.fillRect(cx + cw + 4, 835, 32, 16);
  })();

  // =========================================================================
  // SIDEWALK, BLIND PAVING, CURB, ASPHALT ROAD & STREETLAMPS (FULL 4320px!)
  // =========================================================================
  const swGrad = ctx.createLinearGradient(0, 905, 0, 1015);
  swGrad.addColorStop(0, '#c8c3b8'); swGrad.addColorStop(1, '#a6a095');
  ctx.fillStyle = swGrad; ctx.fillRect(0, 905, c.width, 110);

  ctx.strokeStyle = 'rgba(65, 62, 58, 0.25)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 940); ctx.lineTo(c.width, 940);
  ctx.moveTo(0, 978); ctx.lineTo(c.width, 978);
  ctx.stroke();
  for (let x = 0; x < c.width; x += 90) {
    ctx.beginPath(); ctx.moveTo(x, 905); ctx.lineTo(x - 28, 1015); ctx.stroke();
  }

  // Yellow tactile blind paving strip
  ctx.fillStyle = '#d6b347'; ctx.fillRect(0, 982, c.width, 16);
  ctx.strokeStyle = '#a88626'; ctx.lineWidth = 1.5; ctx.strokeRect(0, 982, c.width, 16);

  ctx.fillStyle = '#87837a'; ctx.fillRect(0, 1008, c.width, 18);
  ctx.fillStyle = '#524f49'; ctx.fillRect(0, 1024, c.width, 5);

  const roadGrad = ctx.createLinearGradient(0, 1029, 0, 1350);
  roadGrad.addColorStop(0, '#3a3e47'); roadGrad.addColorStop(0.5, '#2f333b'); roadGrad.addColorStop(1, '#23262c');
  ctx.fillStyle = roadGrad; ctx.fillRect(0, 1029, c.width, 321);

  ctx.fillStyle = 'rgba(235, 235, 225, 0.55)';
  for (let x = 60; x < c.width; x += 210) ctx.fillRect(x, 1145, 115, 11);
  ctx.fillStyle = 'rgba(225, 180, 50, 0.65)'; ctx.fillRect(0, 1034, c.width, 7);

  // Streetlamps along the entire 4320px street
  const drawLamp = (lxP) => {
    ctx.fillStyle = '#303640';
    ctx.fillRect(lxP - 6, 360, 12, 550);
    ctx.fillRect(lxP - 14, 880, 28, 30);
    ctx.strokeStyle = '#303640'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(lxP, 368); ctx.quadraticCurveTo(lxP + 35, 340, lxP + 75, 355); ctx.stroke();
    ctx.fillStyle = '#47505e'; ctx.fillRect(lxP + 55, 350, 36, 12);
    const glow = ctx.createRadialGradient(lxP + 73, 366, 4, lxP + 73, 366, 130);
    glow.addColorStop(0, 'rgba(255, 225, 145, 0.85)');
    glow.addColorStop(0.3, 'rgba(255, 200, 110, 0.25)');
    glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lxP + 73, 366, 130, 0, Math.PI * 2); ctx.fill();
  };
  for (const lxP of [140, 1235, 1765, 3038, 3580, 4155]) drawLamp(lxP);

  return c;
};

// Sidewalk A-frame promo stand outside 上海少妇 (can be knocked flying!)
window.drawMilkTeaStand = function (ctx, x, y, rot, broken) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.strokeStyle = '#0c5c42'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-18, -82); ctx.lineTo(18, -82); ctx.lineTo(26, 0); ctx.stroke();
  ctx.fillStyle = '#0f7a57'; ctx.fillRect(-24, -78, 48, 62);
  ctx.fillStyle = '#fff5dc'; ctx.fillRect(-19, -72, 38, 50);
  ctx.fillStyle = '#c43b4b'; ctx.font = 'bold 11px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('上海少妇', 0, -56);
  ctx.fillStyle = '#0d6b4c'; ctx.font = 'bold 11px "Microsoft YaHei", sans-serif';
  ctx.fillText('鲜果茶', 0, -41);
  ctx.fillText('第二杯半价', 0, -27);
  if (broken) {
    ctx.strokeStyle = '#222'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-22, -50); ctx.lineTo(2, -42); ctx.lineTo(22, -62); ctx.stroke();
  }
  ctx.restore();
};

// Draw any of the 5 Shop Supply Pickups on the street with custom icon + aura!
window.drawShopPickup = function (ctx, kind, x, y, now) {
  const bob = Math.sin(now * 6) * 7;
  const specs = {
    skewer: { glow: 'rgba(255, 88, 50, 0.80)', text: '🍢 麻辣串 · 增伤+30%', color: '#ff8a65' },
    tea:    { glow: 'rgba(65, 245, 165, 0.80)', text: '🧋 少妇果茶 +26HP', color: '#7dffb3' },
    wok:    { glow: 'rgba(255, 175, 50, 0.82)', text: '🥘 江东炒饭 · 铁锅霸体', color: '#ffd166' },
    snack:  { glow: 'rgba(255, 225, 65, 0.82)', text: '🍿 零食礼包 · 刷新CD!', color: '#fff08a' },
    coffee: { glow: 'rgba(56, 195, 255, 0.82)', text: '☕ 睿新美式 · 极速狂飙', color: '#7ce8ff' },
  };
  const sp = specs[kind] || specs.tea;

  ctx.save();
  ctx.translate(x, y + bob);
  const g = ctx.createRadialGradient(0, -14, 5, 0, -14, 68);
  g.addColorStop(0, sp.glow); g.addColorStop(0.55, 'rgba(255,255,255,0.18)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -14, 68, 0, Math.PI * 2); ctx.fill();

  if (kind === 'skewer') {
    // Spicy red skewer stick!
    ctx.strokeStyle = '#ffe599'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-14, 4); ctx.lineTo(18, -36); ctx.stroke();
    ctx.fillStyle = '#c9261e'; ctx.strokeStyle = '#ffcb47'; ctx.lineWidth = 2;
    for (let k = 0; k < 3; k++) {
      const px = -4 + k * 9, py = -8 - k * 11;
      ctx.beginPath(); ctx.roundRect(px - 8, py - 6, 16, 12, 4); ctx.fill(); ctx.stroke();
    }
  } else if (kind === 'wok') {
    // Steaming golden rice bowl!
    ctx.fillStyle = '#c9261e'; ctx.strokeStyle = '#ffcb47'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -12, 22, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffeaa0'; ctx.beginPath(); ctx.arc(0, -12, 18, Math.PI, 0); ctx.fill();
  } else if (kind === 'snack') {
    // Bright crispy snack bag!
    ctx.fillStyle = '#ff9d2e'; ctx.strokeStyle = '#fff4ad'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(-16, -34, 32, 38, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff2b3c'; ctx.fillRect(-15, -22, 30, 14);
    ctx.fillStyle = '#fff'; ctx.font = '900 12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('辣条', 0, -11);
  } else if (kind === 'coffee') {
    // Cobalt iced coffee cup!
    ctx.fillStyle = '#e8f5ff'; ctx.strokeStyle = '#14449c'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.roundRect(-14, -32, 28, 36, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#14449c'; ctx.fillRect(-13, -18, 26, 13);
    ctx.strokeStyle = '#111'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -32); ctx.lineTo(7, -46); ctx.stroke();
  } else {
    // 上海少妇 milk-tea cup!
    ctx.fillStyle = '#fff9ea'; ctx.strokeStyle = '#0f7a57'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.roundRect(-14, -32, 28, 36, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0f7a57'; ctx.fillRect(-13, -18, 26, 12);
    ctx.strokeStyle = '#ff3845'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(0, -32); ctx.lineTo(8, -48); ctx.stroke();
  }

  ctx.font = '900 18px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center';
  ctx.strokeStyle = '#0c1018'; ctx.lineWidth = 4.5; ctx.strokeText(sp.text, 0, -56);
  ctx.fillStyle = sp.color; ctx.fillText(sp.text, 0, -56);
  ctx.restore();
};
