// game.js v5.1 - Balanced 5 Heroes + 4320px 6-Shop Commercial Street + 5 Supply Buffs + 5 Cinematic Anime Ultimates + Full Skill Codex
'use strict';

(function () {
  const W = 1920, H = 1080;
  const WORLD_W = window.WORLD_W || 4320;
  const GROUND_Y = window.GROUND_Y || 935;
  const ARENA_MIN_X = 240, ARENA_MAX_X = 4040;
  const MOVE_SPEED = 490, JUMP_VY = -860, GRAVITY = 2240;
  const WEAPON_ORDER = ['knife', 'nepal', 'dragon', 'machete'];
  const WEAPON_NAMES = { knife: 'CF小刀', nepal: '尼泊尔军刀', dragon: '英雄级·屠龙', machete: '重型大砍刀' };
  const WEAPON_SHORT = { knife: '小刀', nepal: '尼泊尔', dragon: '屠龙', machete: '砍刀' };

  const KB_STORAGE_KEY = 'panglong_keybinds_v3';
  const TOUCH_STORAGE_KEY = 'panglong_touch_layout_v3';
  const HERO_STORAGE_KEY = 'panglong_hero_v4';

  const CHARACTERS = {
    blade: {
      id: 'blade', name: '月半剑圣', tag: '居合·连斩', icon: '⚔️', accent: '#4fc3ff',
      bio: '月半龙大厦头号刀客，105血攻守均衡，拔刀速度极快，擅长穿身居合与旋风反制飞行物。',
      maxHp: 105, speedMult: 1.03, dmgMult: 1.00, scale: 1.08,
      s1: { name: '居合瞬斩', short: '瞬斩', cd: '5.0s', desc: '极速穿身闪电拔刀斩（22暴击伤，可穿透对手，被弹反会受硬直）' },
      s2: { name: '旋风刀阵', short: '旋风', cd: '5.2s', desc: '360°两段龙卷刀气击飞近敌，并直接斩碎飞刀/奶茶回怒' },
      ult: { name: '月半万刃斩', short: '万刃斩', kanji: '万刃断空', desc: '展开万剑领域，18柄光剑降临 + 4段全屏次元斩裂空间终结（满伤39）' },
    },
    tea: {
      id: 'tea', name: '少妇茶王', tag: '控场·回血', icon: '🧋', accent: '#3be08c',
      bio: '上海少妇鲜果茶金牌店长，110血高续航，擅长远程奶茶减速消耗与原地回血反打。',
      maxHp: 110, speedMult: 1.00, dmgMult: 0.98, scale: 1.06,
      s1: { name: '三连泼奶茶', short: '泼奶茶', cd: '5.2s', desc: '扇形连抛3杯滚烫波霸奶茶（每杯8伤），命中烫伤并大幅减速2.2秒' },
      s2: { name: '鲜果茶猛吸', short: '回血', cd: '7.0s', desc: '原地猛嘬杨枝甘露瞬回+22HP、清减速+15%怒，并12伤震退贴脸敌人' },
      ult: { name: '珍珠暴雨斩', short: '奶茶雨', kanji: '珍珠暴雨', desc: '召唤翡翠茶云漩涡，10杯特大号奶茶陨石（每杯11伤）轰炸全场珍珠喷泉' },
    },
    heavy: {
      id: 'heavy', name: '月半霸王', tag: '重装·霸体', icon: '🔥', accent: '#ff5252',
      bio: '130全场最高血量与110%单刀重伤，技能自带金红霸体（减伤50%不可打断），移速较慢。',
      maxHp: 130, speedMult: 0.93, dmgMult: 1.10, scale: 1.17,
      s1: { name: '霸体裂地劈', short: '裂地', cd: '5.5s', desc: '霸体跃起重劈砸地（24伤），引爆大范围猩红震波（破防+高额击飞）' },
      s2: { name: '铁山靠撞击', short: '铁山靠', cd: '5.2s', desc: '金红霸体高速顶撞冲锋（19伤），直接震碎弹反并令对手眩晕0.75秒' },
      ult: { name: '天崩地裂斩', short: '天崩斩', kanji: '天崩地裂', desc: '熔岩裂隙撕裂整条街，连续喷发3道660px巨型火山岩浆柱（满伤44）' },
    },
    ninja: {
      id: 'ninja', name: '台球厅鬼影', tag: '瞬移·脆皮', icon: '⚡', accent: '#c084fc',
      bio: '二楼台球厅高机动刺客，110%最快移速但仅88血/90%单刀伤害，考验拉扯与抓破绽。',
      maxHp: 88, speedMult: 1.10, dmgMult: 0.90, scale: 1.02,
      s1: { name: '影袭背刺', short: '背刺', cd: '6.5s', desc: '0.16s紫电蓄力后闪至520px内敌人背后背刺（约16伤）；超距则前闪420px，被弹反重晕0.65s' },
      s2: { name: '三连飞刀', short: '飞刀', cd: '5.6s', desc: '抛射3枚紫电手里剑（每枚约5伤，无连续硬直，主打远程压血与补刀）' },
      ult: { name: '瞬狱影杀阵', short: '影杀阵', kanji: '灭', desc: '锁定580px内目标开启黑夜结界，5段紫电分身瞬移斩杀（前4段可冲刺躲避，满伤约33）' },
    },
    brawler: {
      id: 'brawler', name: '德克士炮哥', tag: '升龙·破防', icon: '💥', accent: '#ffb830',
      bio: '112血墨镜金链街霸战神，擅长火焰升龙打浮空与金色狮吼强行破防连招。',
      maxHp: 112, speedMult: 1.04, dmgMult: 1.04, scale: 1.10,
      s1: { name: '烈焰升龙刀', short: '升龙', cd: '5.0s', desc: '携烈焰旋风腾空升龙上挑（约21伤），把对手轰上高空打出浮空追击' },
      s2: { name: '狮吼震破防', short: '破防吼', cd: '5.8s', desc: '275px超大金色声波环（约12伤），强行震碎防御并造成0.78秒眩晕' },
      ult: { name: '炎龙无双舞', short: '炎龙舞', kanji: '炎龙破天', desc: '召唤巨型烈焰火龙盘旋狂飙，5连烈火拳刀乱舞 + 超新星爆裂终结（满伤44）' },
    },
  };
  const HERO_LIST = Object.values(CHARACTERS);

  const SHOP_ZONES = window.SHOP_ZONES || [
    { id: 'skewer', name: '解愁奶奶麻辣串', short: '麻辣串', icon: '🍢', x: 450, color: '#ff5238', buff: '+18HP · 8秒伤害+30%' },
    { id: 'tea',    name: '上海少妇奶茶',   short: '上海少妇', icon: '🧋', x: 984, color: '#2bd989', buff: '+26HP · 怒气+28% · 清减速' },
    { id: 'wok',    name: '江东大炒',       short: '江东大炒', icon: '🥘', x: 1508, color: '#ff9d2e', buff: '+22HP · 6秒铁锅霸体减伤' },
    { id: 'main',   name: '月半龙大厦',     short: '月半龙大厦', icon: '🏢', x: 2406, color: '#ff3b47', buff: '主战场正门' },
    { id: 'snack',  name: '找一名零食店',   short: '找一名零食', icon: '🍿', x: 3314, color: '#ffd13b', buff: '+15HP · 技能CD瞬间清零' },
    { id: 'coffee', name: '睿新咖啡店',     short: '睿新咖啡', icon: '☕', x: 3858, color: '#38bdf8', buff: '+12HP · 8秒极速狂飙+20%怒' },
  ];

  // DOM References
  const viewportRoot = document.getElementById('viewport-root');
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  const topBar = document.getElementById('top-bar');
  const lobbyOverlay = document.getElementById('lobby-overlay');
  const viewBrowser = document.getElementById('view-browser');
  const viewRoom = document.getElementById('view-room');
  const errorBox = document.getElementById('error-box');
  const onlineStatus = document.getElementById('online-status');
  const onlineBadgeMobile = document.getElementById('online-badge-mobile');
  const pingBadge = document.getElementById('ping-badge');

  const btnMuteBgm = document.getElementById('btn-mute-bgm');
  const btnMuteSfx = document.getElementById('btn-mute-sfx');
  const btnSettings = document.getElementById('btn-settings');
  const btnOpenSettingsLobby = document.getElementById('btn-open-settings-lobby');
  const btnFlipOrient = document.getElementById('btn-flip-orient');
  const btnFullscreen = document.getElementById('btn-fullscreen');
  const btnExitMatch = document.getElementById('btn-exit-match');
  const lobbyKeyGrid = document.getElementById('lobby-key-grid');

  const heroGridEl = document.getElementById('hero-grid');
  const heroStatsBadge = document.getElementById('hero-stats-badge');
  const heroSkillPreview = document.getElementById('hero-skill-preview');
  const btnHeroCodex = document.getElementById('btn-hero-codex');
  const heroCodexModal = document.getElementById('hero-codex-modal');
  const btnCloseCodex = document.getElementById('btn-close-codex');
  const codexHeroList = document.getElementById('codex-hero-list');
  const codexShopList = document.getElementById('codex-shop-list');

  const inputName = document.getElementById('input-name');
  const inputCode = document.getElementById('input-code');
  const btnQuick = document.getElementById('btn-quick');
  const btnCreate = document.getElementById('btn-create');
  const btnBot = document.getElementById('btn-bot');
  const btnJoin = document.getElementById('btn-join');
  const roomListEl = document.getElementById('room-list');

  const roomCodeTitle = document.getElementById('room-code-title');
  const btnCopyLink = document.getElementById('btn-copy-link');
  const btnLeaveRoom = document.getElementById('btn-leave-room');
  const slotBlueName = document.getElementById('slot-blue-name');
  const slotBlueStatus = document.getElementById('slot-blue-status');
  const slotRedName = document.getElementById('slot-red-name');
  const slotRedStatus = document.getElementById('slot-red-status');
  const winsBlueEl = document.getElementById('wins-blue');
  const winsRedEl = document.getElementById('wins-red');
  const roomChatEl = document.getElementById('room-chat');
  const inputChat = document.getElementById('input-chat');
  const btnSendChat = document.getElementById('btn-send-chat');
  const btnReady = document.getElementById('btn-ready');

  const weaponBar = document.getElementById('weapon-bar');
  const btnSkillIaido = document.getElementById('btn-skill-iaido');
  const btnSkillTea = document.getElementById('btn-skill-tea');
  const btnSkillUlt = document.getElementById('btn-skill-ult');
  const btnTaunt = document.getElementById('btn-taunt');
  const rematchBar = document.getElementById('rematch-bar');
  const rematchInfo = document.getElementById('rematch-info');
  const btnRematch = document.getElementById('btn-rematch');
  const btnBackLobby = document.getElementById('btn-back-lobby');
  const touchControls = document.getElementById('touch-controls');

  const settingsModal = document.getElementById('settings-modal');
  const btnCloseSettings = document.getElementById('btn-close-settings');
  const tabKb = document.getElementById('tab-kb');
  const tabTouch = document.getElementById('tab-touch');
  const panelKb = document.getElementById('panel-kb');
  const panelTouch = document.getElementById('panel-touch');
  const kbListenTip = document.getElementById('kb-listen-tip');
  const kbListEl = document.getElementById('kb-list');
  const chkMouseAtk = document.getElementById('chk-mouse-atk');
  const chkArrowMove = document.getElementById('chk-arrow-move');
  const btnResetKb = document.getElementById('btn-reset-kb');

  const chkTouchEnable = document.getElementById('chk-touch-enable');
  const rngTouchScale = document.getElementById('rng-touch-scale');
  const valTouchScale = document.getElementById('val-touch-scale');
  const rngTouchOpacity = document.getElementById('rng-touch-opacity');
  const valTouchOpacity = document.getElementById('val-touch-opacity');
  const btnEnterTouchEdit = document.getElementById('btn-enter-touch-edit');
  const btnTouchPresetRight = document.getElementById('btn-touch-preset-right');
  const btnTouchPresetLeft = document.getElementById('btn-touch-preset-left');
  const btnTouchResetAll = document.getElementById('btn-touch-reset-all');

  const touchEditHud = document.getElementById('touch-edit-hud');
  const editSelectedLabel = document.getElementById('edit-selected-label');
  const editBtnScale = document.getElementById('edit-btn-scale');
  const editBtnScaleVal = document.getElementById('edit-btn-scale-val');
  const editOpacity = document.getElementById('edit-opacity');
  const editOpacityVal = document.getElementById('edit-opacity-val');
  const btnEditPresetRight = document.getElementById('btn-edit-preset-right');
  const btnEditPresetLeft = document.getElementById('btn-edit-preset-left');
  const btnEditReset = document.getElementById('btn-edit-reset');
  const btnEditDone = document.getElementById('btn-edit-done');

  const backdrop = window.createStreetBackdrop();

  // =========================================================================
  // DEVICE DETECTION & FORCED-LANDSCAPE STAGE ENGINE
  // =========================================================================
  const isMobileDevice = (function () {
    const ua = /Android|iPhone|iPad|iPod|Mobile|MicroMessenger|HarmonyOS/i.test(navigator.userAgent);
    const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    const noHover = window.matchMedia && window.matchMedia('(hover: none)').matches;
    const iPadDesktopUA = /Macintosh/i.test(navigator.userAgent) && (navigator.maxTouchPoints || 0) > 1;
    return !!(ua || iPadDesktopUA || (coarse && noHover));
  })();

  let stageW = window.innerWidth, stageH = window.innerHeight;
  let isRotated = false, rotateDir = 1, isMobileCompact = false;
  let touchEnabled = isMobileDevice, isTouchEditMode = false;

  function vibrateHit(ms) {
    if (isMobileDevice && navigator.vibrate) { try { navigator.vibrate(ms); } catch (_) {} }
  }

  function syncViewportStage() {
    const vw = window.innerWidth, vh = window.innerHeight;
    const inputFocused = document.activeElement && document.activeElement.tagName === 'INPUT';
    if (!inputFocused) isRotated = isMobileDevice && vh > vw;

    if (isRotated) {
      stageW = Math.max(vw, vh); stageH = Math.min(vw, vh);
      viewportRoot.style.width = `${stageW}px`; viewportRoot.style.height = `${stageH}px`;
      viewportRoot.style.transform = rotateDir === 1 ? `translate3d(${vw}px, 0, 0) rotate(90deg)` : `translate3d(0, ${vh}px, 0) rotate(-90deg)`;
      viewportRoot.classList.add('is-rotated'); btnFlipOrient.classList.remove('hidden');
    } else {
      stageW = vw; stageH = vh;
      viewportRoot.style.width = `${stageW}px`; viewportRoot.style.height = `${stageH}px`;
      viewportRoot.style.transform = 'none';
      viewportRoot.classList.remove('is-rotated'); btnFlipOrient.classList.add('hidden');
    }

    isMobileCompact = stageH <= 540;
    viewportRoot.classList.toggle('is-mobile-compact', isMobileCompact);

    const aspect = 16 / 9;
    let cw = stageW, ch = stageW / aspect;
    if (ch > stageH) { ch = stageH; cw = stageH * aspect; }
    canvas.style.width = `${Math.floor(cw)}px`;
    canvas.style.height = `${Math.floor(ch)}px`;
    refreshPingText();
  }

  function clientToStage(clientX, clientY) {
    const vw = window.innerWidth, vh = window.innerHeight;
    if (!isRotated) return { x: clientX, y: clientY };
    return rotateDir === 1 ? { x: clientY, y: vw - clientX } : { x: vh - clientY, y: clientX };
  }

  async function toggleFullscreenLandscape() {
    btnFullscreen.blur(); window.SoundFX.ensureContext();
    try {
      const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
      if (fsEl) {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) await document.webkitExitFullscreen();
      } else {
        const docEl = document.documentElement;
        if (docEl.requestFullscreen) await docEl.requestFullscreen({ navigationUI: 'hide' }).catch(() => docEl.requestFullscreen());
        else if (docEl.webkitRequestFullscreen) await docEl.webkitRequestFullscreen();
        if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape').catch(() => {});
      }
    } catch (_) {}
    setTimeout(syncViewportStage, 120);
  }

  window.addEventListener('resize', syncViewportStage);
  window.addEventListener('orientationchange', () => setTimeout(syncViewportStage, 80));
  document.addEventListener('fullscreenchange', () => setTimeout(syncViewportStage, 80));
  btnFullscreen.onclick = toggleFullscreenLandscape;
  btnFlipOrient.onclick = () => { btnFlipOrient.blur(); rotateDir = -rotateDir; syncViewportStage(); };

  // =========================================================================
  // 5-HERO SELECTOR + FULL CHARACTER SKILL CODEX MODAL
  // =========================================================================
  let selectedHero = (function () {
    try { const s = localStorage.getItem(HERO_STORAGE_KEY); if (s && CHARACTERS[s]) return s; } catch (_) {}
    return 'blade';
  })();

  function getActiveHeroSpec() {
    if (serverState && mySide && serverState.fighters && serverState.fighters[mySide]) {
      return CHARACTERS[serverState.fighters[mySide].hero] || CHARACTERS[selectedHero];
    }
    return CHARACTERS[selectedHero] || CHARACTERS.blade;
  }

  function selectHeroById(heroId) {
    if (!CHARACTERS[heroId]) return;
    selectedHero = heroId;
    try { localStorage.setItem(HERO_STORAGE_KEY, selectedHero); } catch (_) {}
    sendWS({ type: 'selectHero', hero: selectedHero });
    renderHeroPicker();
    renderHeroCodex();
    refreshDynamicKeyLabels();
  }

  function renderHeroPicker() {
    const h = CHARACTERS[selectedHero] || CHARACTERS.blade;
    heroStatsBadge.textContent = `HP ${h.maxHp} · 速${Math.round(h.speedMult * 100)}% · 伤${Math.round(h.dmgMult * 100)}%`;
    heroGridEl.innerHTML = '';
    for (const item of HERO_LIST) {
      const btn = document.createElement('button');
      btn.className = `hero-card ${item.id === selectedHero ? 'active' : ''}`;
      btn.style.setProperty('--hero-accent', item.accent);
      btn.dataset.hero = item.id;
      btn.tabIndex = -1;
      btn.innerHTML = `<span class="hc-ico">${item.icon}</span><span class="hc-name">${item.name}</span><span class="hc-tag">${item.tag}</span>`;
      btn.onclick = () => {
        btn.blur(); window.SoundFX.ensureContext(); window.SoundFX.playClick();
        selectHeroById(item.id);
      };
      heroGridEl.appendChild(btn);
    }

    heroSkillPreview.innerHTML = `
      <div class="hero-skill-line"><span class="skill-tag-pill" style="color:#7ce8ff;">[${keyLabel('iaido')}] ${h.s1.name} · CD ${h.s1.cd}</span><span>${h.s1.desc}</span></div>
      <div class="hero-skill-line"><span class="skill-tag-pill" style="color:#6df0bd;">[${keyLabel('tea')}] ${h.s2.name} · CD ${h.s2.cd}</span><span>${h.s2.desc}</span></div>
      <div class="hero-skill-line"><span class="skill-tag-pill" style="color:#ffd166;">[${keyLabel('ult')}] 奥义·${h.ult.name}</span><span>${h.ult.desc}</span></div>
    `;
  }

  function renderHeroCodex() {
    codexHeroList.innerHTML = '';
    for (const h of HERO_LIST) {
      const isSel = h.id === selectedHero;
      const card = document.createElement('div');
      card.className = `codex-hero-item ${isSel ? 'selected' : ''}`;
      card.style.setProperty('--hero-accent', h.accent);
      card.innerHTML = `
        <div class="codex-hero-top">
          <div>
            <div class="codex-hero-title"><span>${h.icon}</span><span>${h.name}</span><span class="skill-tag-pill" style="color:${h.accent};">${h.tag}</span></div>
            <div class="codex-hero-stats">血量 ${h.maxHp} · 移速 ${Math.round(h.speedMult * 100)}% · 攻击倍率 ${Math.round(h.dmgMult * 100)}%</div>
          </div>
          <button class="pill-btn ${isSel ? 'accent-btn' : ''}" data-pick="${h.id}" tabindex="-1">${isSel ? '✅ 当前出战' : '⚔️ 选择出战'}</button>
        </div>
        <div style="font-size:11.5px;color:#aebfd4;">${h.bio}</div>
        <div class="codex-skill-row"><b>[${keyLabel('iaido')}] ${h.s1.name}（CD ${h.s1.cd}）</b>：${h.s1.desc}</div>
        <div class="codex-skill-row s2"><b>[${keyLabel('tea')}] ${h.s2.name}（CD ${h.s2.cd}）</b>：${h.s2.desc}</div>
        <div class="codex-skill-row ult"><b>[${keyLabel('ult')}] 满怒奥义 · ${h.ult.name}</b>：${h.ult.desc}</div>
      `;
      card.querySelector('button[data-pick]').onclick = () => {
        window.SoundFX.playClick();
        selectHeroById(h.id);
      };
      codexHeroList.appendChild(card);
    }

    codexShopList.innerHTML = '';
    for (const sh of SHOP_ZONES) {
      const el = document.createElement('div');
      el.className = 'codex-shop-pill';
      el.style.setProperty('--shop-col', sh.color);
      el.innerHTML = `<div style="font-size:18px;">${sh.icon}</div><strong>${sh.name}</strong><span>${sh.buff}</span>`;
      codexShopList.appendChild(el);
    }
  }

  btnHeroCodex.onclick = () => {
    btnHeroCodex.blur(); window.SoundFX.ensureContext(); window.SoundFX.playClick();
    renderHeroCodex();
    heroCodexModal.classList.remove('hidden');
  };
  btnCloseCodex.onclick = () => { window.SoundFX.playClick(); heroCodexModal.classList.add('hidden'); };
  heroCodexModal.addEventListener('click', (e) => { if (e.target === heroCodexModal) heroCodexModal.classList.add('hidden'); });

  // =========================================================================
  // DESKTOP KEYBIND CUSTOMIZATION SYSTEM
  // =========================================================================
  const KB_ACTIONS = [
    { id: 'left', label: '向左移动', def: 'KeyA' },
    { id: 'right', label: '向右移动', def: 'KeyD' },
    { id: 'jump', label: '跳跃', def: 'KeyW' },
    { id: 'jump2', label: '跳跃(备用)', def: 'Space' },
    { id: 'light', label: '轻刀(3连)', def: 'KeyJ' },
    { id: 'heavy', label: '重刀劈砍', def: 'KeyK' },
    { id: 'parry', label: '弹反 / 冲刺', def: 'KeyL' },
    { id: 'parry2', label: '弹反(备用)', def: 'ShiftLeft' },
    { id: 'iaido', label: '专属技能1', def: 'KeyR' },
    { id: 'tea', label: '专属技能2', def: 'KeyF' },
    { id: 'ult', label: '满怒终极奥义', def: 'KeyG' },
    { id: 'cycleWpn', label: '顺序切刀', def: 'KeyQ' },
    { id: 'taunt', label: '喊话挑衅', def: 'KeyE' },
    { id: 'wpn1', label: '切·小刀', def: 'Digit1' },
    { id: 'wpn2', label: '切·尼泊尔', def: 'Digit2' },
    { id: 'wpn3', label: '切·屠龙', def: 'Digit3' },
    { id: 'wpn4', label: '切·大砍刀', def: 'Digit4' },
  ];

  function makeDefaultKbConfig() {
    const binds = {};
    for (const a of KB_ACTIONS) binds[a.id] = a.def;
    return { binds, mouseAttack: true, arrowMove: true };
  }
  function loadKbConfig() {
    const cfg = makeDefaultKbConfig();
    try {
      const saved = JSON.parse(localStorage.getItem(KB_STORAGE_KEY) || 'null');
      if (saved && saved.binds) {
        for (const a of KB_ACTIONS) if (typeof saved.binds[a.id] === 'string' && saved.binds[a.id]) cfg.binds[a.id] = saved.binds[a.id];
        if (typeof saved.mouseAttack === 'boolean') cfg.mouseAttack = saved.mouseAttack;
        if (typeof saved.arrowMove === 'boolean') cfg.arrowMove = saved.arrowMove;
      }
    } catch (_) {}
    return cfg;
  }

  let kbConfig = loadKbConfig();
  let listeningAction = null;
  function saveKbConfig() { try { localStorage.setItem(KB_STORAGE_KEY, JSON.stringify(kbConfig)); } catch (_) {} }

  function formatKeyCode(code) {
    if (!code) return '--';
    if (code.startsWith('Key')) return code.slice(3);
    if (code.startsWith('Digit')) return code.slice(5);
    if (code.startsWith('Numpad')) return 'Num' + code.slice(6);
    const map = {
      Space: 'Space', ShiftLeft: 'Shift', ShiftRight: 'RShift', ControlLeft: 'Ctrl', ControlRight: 'RCtrl',
      AltLeft: 'Alt', AltRight: 'RAlt', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓',
      Enter: 'Enter', Tab: 'Tab', Backspace: 'Back', CapsLock: 'Caps', Backquote: '`', Minus: '-', Equal: '=',
      BracketLeft: '[', BracketRight: ']', Backslash: '\\', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/',
    };
    return map[code] || code;
  }
  function keyLabel(actionId) { return formatKeyCode(kbConfig.binds[actionId]); }

  function refreshDynamicKeyLabels() {
    const h = getActiveHeroSpec();
    const mobileNote = (isMobileDevice || isMobileCompact)
      ? '<span style="color:#52ff94;width:100%;font-weight:800;">📱 已自动横屏适配 · 5大商铺均可吃补给 · 点「全部角色技能图鉴」看详情</span>'
      : '';
    lobbyKeyGrid.innerHTML = `${mobileNote}
      <span><kbd>${keyLabel('left')}</kbd><kbd>${keyLabel('right')}</kbd> 移动</span>
      <span><kbd>${keyLabel('jump')}</kbd>/<kbd>${keyLabel('jump2')}</kbd> 跳</span>
      <span><kbd>${keyLabel('light')}</kbd> 3连轻刀</span>
      <span><kbd>${keyLabel('heavy')}</kbd> 重刀</span>
      <span><kbd>${keyLabel('parry')}</kbd>/<kbd>${keyLabel('parry2')}</kbd> 弹反/闪避</span>
      <span><kbd>${keyLabel('wpn1')}</kbd>-<kbd>${keyLabel('wpn4')}</kbd>/<kbd>${keyLabel('cycleWpn')}</kbd> 切刀</span>
      <span style="color:#7ce8ff;"><kbd>${keyLabel('iaido')}</kbd> ${h.s1.name}</span>
      <span style="color:#6df0bd;"><kbd>${keyLabel('tea')}</kbd> ${h.s2.name}</span>
      <span style="color:#ffd166;"><kbd>${keyLabel('ult')}</kbd> ${h.ult.name}</span>
      <span><kbd>${keyLabel('taunt')}</kbd> 喊话</span>
    `;
    const wpnKeyIds = { knife: 'wpn1', nepal: 'wpn2', dragon: 'wpn3', machete: 'wpn4' };
    const wpnLabels = { knife: '小刀', nepal: '尼泊尔', dragon: '屠龙', machete: '大砍刀' };
    weaponBar.querySelectorAll('.wpn-slot[data-wpn]').forEach((btn) => {
      const w = btn.dataset.wpn; btn.textContent = `[${keyLabel(wpnKeyIds[w])}] ${wpnLabels[w]}`;
    });
    btnTaunt.textContent = `[${keyLabel('taunt')}] 喊话`;
    if (!serverState) {
      btnSkillIaido.textContent = `[${keyLabel('iaido')}] ${h.s1.name}`;
      btnSkillTea.textContent = `[${keyLabel('tea')}] ${h.s2.name}`;
      btnSkillUlt.textContent = `[${keyLabel('ult')}] ${h.ult.short} 0%`;
    }
    if (touchBtnMap.iaido) touchBtnMap.iaido.querySelector('.t-main').textContent = h.s1.short;
    if (touchBtnMap.tea) touchBtnMap.tea.querySelector('.t-main').textContent = h.s2.short;
    if (touchBtnMap.ult && (!serverState || !mySide)) touchBtnMap.ult.querySelector('.t-main').textContent = h.ult.short;
    renderHeroPicker();
  }

  function renderKbSettingsGrid() {
    chkMouseAtk.checked = kbConfig.mouseAttack;
    chkArrowMove.checked = kbConfig.arrowMove;
    kbListEl.innerHTML = '';
    for (const act of KB_ACTIONS) {
      const row = document.createElement('div'); row.className = 'kb-item';
      const isListen = listeningAction === act.id;
      row.innerHTML = `<span class="kb-label">${act.label}</span><button class="kb-bind-btn ${isListen ? 'listening' : ''}" data-act="${act.id}" tabindex="-1">${isListen ? '请按键...' : formatKeyCode(kbConfig.binds[act.id])}</button>`;
      row.querySelector('button').onclick = () => {
        window.SoundFX.playClick(); listeningAction = act.id;
        kbListenTip.textContent = `正在修改【${act.label}】：请直接按下新的键盘按键（按 ESC 取消）`;
        kbListenTip.classList.add('listening'); renderKbSettingsGrid();
      };
      kbListEl.appendChild(row);
    }
    if (!listeningAction) { kbListenTip.textContent = '点击右侧按键框后，按下任意键盘键即可改键（按 ESC 取消）。设置自动保存！'; kbListenTip.classList.remove('listening'); }
  }
  chkMouseAtk.onchange = () => { kbConfig.mouseAttack = chkMouseAtk.checked; saveKbConfig(); };
  chkArrowMove.onchange = () => { kbConfig.arrowMove = chkArrowMove.checked; saveKbConfig(); };
  btnResetKb.onclick = () => { window.SoundFX.playClick(); listeningAction = null; kbConfig = makeDefaultKbConfig(); saveKbConfig(); renderKbSettingsGrid(); refreshDynamicKeyLabels(); };

  // =========================================================================
  // MOBILE TOUCH LAYOUT CUSTOMIZATION ENGINE
  // =========================================================================
  const TOUCH_BTN_NAMES = {
    left: '左移 ◀', right: '右移 ▶', jump: '跳跃', taunt: '喊话',
    light: '轻刀(3连)', heavy: '重刀', parry: '弹反/冲刺',
    iaido: '专属技能1', tea: '专属技能2', ult: '终极奥义', cycleWpn: '切刀',
  };
  function makeDefaultTouchLayout(leftHanded) {
    const base = {
      left: { x: 8.0, y: 78.0, scale: 1.14 }, right: { x: 19.5, y: 78.0, scale: 1.14 },
      jump: { x: 13.8, y: 56.0, scale: 1.02 }, taunt: { x: 6.5, y: 36.0, scale: 0.78 },
      parry: { x: 71.0, y: 81.0, scale: 1.00 }, light: { x: 81.8, y: 79.0, scale: 1.18 },
      heavy: { x: 92.5, y: 69.0, scale: 1.12 }, iaido: { x: 73.2, y: 59.0, scale: 0.92 },
      tea: { x: 82.8, y: 53.0, scale: 0.92 }, ult: { x: 92.5, y: 45.0, scale: 0.96 },
      cycleWpn: { x: 93.0, y: 24.0, scale: 0.80 },
    };
    const buttons = {};
    for (const [k, v] of Object.entries(base)) buttons[k] = { x: leftHanded ? Number((100 - v.x).toFixed(1)) : v.x, y: v.y, scale: v.scale };
    return { globalScale: 1.0, opacity: 0.84, buttons };
  }
  function loadTouchLayout() {
    const def = makeDefaultTouchLayout(false);
    try {
      const saved = JSON.parse(localStorage.getItem(TOUCH_STORAGE_KEY) || 'null');
      if (saved && saved.buttons) {
        if (typeof saved.globalScale === 'number') def.globalScale = clamp(saved.globalScale, 0.7, 1.4);
        if (typeof saved.opacity === 'number') def.opacity = clamp(saved.opacity, 0.35, 1.0);
        for (const k of Object.keys(def.buttons)) {
          const sb = saved.buttons[k];
          if (sb && typeof sb.x === 'number' && typeof sb.y === 'number') {
            def.buttons[k] = { x: clamp(sb.x, 4, 96), y: clamp(sb.y, 12, 92), scale: typeof sb.scale === 'number' ? clamp(sb.scale, 0.65, 1.55) : def.buttons[k].scale };
          }
        }
      }
    } catch (_) {}
    return def;
  }

  let touchLayout = loadTouchLayout();
  let editSelectedId = 'light';
  function saveTouchLayout() { try { localStorage.setItem(TOUCH_STORAGE_KEY, JSON.stringify(touchLayout)); } catch (_) {} }
  const touchBtnMap = {};
  document.querySelectorAll('#touch-controls .t-btn').forEach((btn) => { touchBtnMap[btn.dataset.tid] = btn; });

  function applyTouchLayout() {
    for (const [tid, btn] of Object.entries(touchBtnMap)) {
      const cfg = touchLayout.buttons[tid]; if (!cfg) continue;
      btn.style.left = `${cfg.x}%`; btn.style.top = `${cfg.y}%`;
      btn.style.setProperty('--btn-scale', (cfg.scale * touchLayout.globalScale).toFixed(3));
      btn.style.opacity = isTouchEditMode ? '1' : String(touchLayout.opacity);
      btn.classList.toggle('selected', isTouchEditMode && tid === editSelectedId);
    }
    rngTouchScale.value = String(Math.round(touchLayout.globalScale * 100)); valTouchScale.textContent = `${Math.round(touchLayout.globalScale * 100)}%`;
    rngTouchOpacity.value = String(Math.round(touchLayout.opacity * 100)); valTouchOpacity.textContent = `${Math.round(touchLayout.opacity * 100)}%`;
    chkTouchEnable.checked = touchEnabled;
    const selCfg = touchLayout.buttons[editSelectedId] || { scale: 1.0 };
    editSelectedLabel.textContent = `已选: ${TOUCH_BTN_NAMES[editSelectedId] || editSelectedId}`;
    editBtnScale.value = String(Math.round(selCfg.scale * 100)); editBtnScaleVal.textContent = `${Math.round(selCfg.scale * 100)}%`;
    editOpacity.value = String(Math.round(touchLayout.opacity * 100)); editOpacityVal.textContent = `${Math.round(touchLayout.opacity * 100)}%`;
  }

  function syncControlVisibility() {
    if (isTouchEditMode) {
      topBar.classList.add('hidden'); lobbyOverlay.classList.add('hidden'); weaponBar.classList.add('hidden'); rematchBar.classList.add('hidden');
      touchControls.classList.remove('hidden'); touchControls.classList.add('edit-mode'); touchEditHud.classList.remove('hidden');
      applyTouchLayout(); return;
    }
    topBar.classList.remove('hidden'); touchControls.classList.remove('edit-mode'); touchEditHud.classList.add('hidden');
    const phase = roomState ? roomState.phase : 'lobby';
    if (phase === 'lobby') {
      lobbyOverlay.classList.remove('hidden'); weaponBar.classList.add('hidden'); touchControls.classList.add('hidden'); rematchBar.classList.add('hidden'); btnExitMatch.classList.add('hidden');
    } else {
      lobbyOverlay.classList.add('hidden'); btnExitMatch.classList.remove('hidden');
      if (phase === 'fight' || phase === 'countdown') {
        rematchBar.classList.add('hidden');
        if (touchEnabled) { touchControls.classList.remove('hidden'); weaponBar.classList.add('hidden'); }
        else { touchControls.classList.add('hidden'); weaponBar.classList.remove('hidden'); }
      } else if (phase === 'ko') { weaponBar.classList.add('hidden'); touchControls.classList.add('hidden'); }
    }
    applyTouchLayout();
  }

  function switchSettingsTab(which) {
    listeningAction = null;
    if (which === 'touch') { tabTouch.classList.add('active'); tabKb.classList.remove('active'); panelTouch.classList.remove('hidden'); panelKb.classList.add('hidden'); }
    else { tabKb.classList.add('active'); tabTouch.classList.remove('active'); panelKb.classList.remove('hidden'); panelTouch.classList.add('hidden'); }
    renderKbSettingsGrid(); applyTouchLayout();
  }
  function openSettings(defaultTab) {
    btnSettings.blur(); if (btnOpenSettingsLobby) btnOpenSettingsLobby.blur();
    window.SoundFX.ensureContext(); window.SoundFX.playClick();
    settingsModal.classList.remove('hidden');
    switchSettingsTab(defaultTab || ((isMobileDevice || touchEnabled) ? 'touch' : 'kb'));
  }
  function closeSettings() { listeningAction = null; settingsModal.classList.add('hidden'); }

  btnSettings.onclick = () => openSettings();
  btnOpenSettingsLobby.onclick = () => openSettings();
  btnCloseSettings.onclick = () => { window.SoundFX.playClick(); closeSettings(); };
  tabKb.onclick = () => { window.SoundFX.playClick(); switchSettingsTab('kb'); };
  tabTouch.onclick = () => { window.SoundFX.playClick(); switchSettingsTab('touch'); };
  settingsModal.addEventListener('click', (e) => { if (e.target === settingsModal) closeSettings(); });

  chkTouchEnable.onchange = () => { touchEnabled = chkTouchEnable.checked; syncControlVisibility(); };
  rngTouchScale.oninput = () => { touchLayout.globalScale = Number(rngTouchScale.value) / 100; applyTouchLayout(); saveTouchLayout(); };
  rngTouchOpacity.oninput = () => { touchLayout.opacity = Number(rngTouchOpacity.value) / 100; applyTouchLayout(); saveTouchLayout(); };
  function applyPreset(leftHanded) {
    window.SoundFX.playClick(); const ks = touchLayout.globalScale, ko = touchLayout.opacity;
    touchLayout = makeDefaultTouchLayout(leftHanded); touchLayout.globalScale = ks; touchLayout.opacity = ko;
    saveTouchLayout(); applyTouchLayout();
  }
  btnTouchPresetRight.onclick = () => applyPreset(false);
  btnTouchPresetLeft.onclick = () => applyPreset(true);
  btnTouchResetAll.onclick = () => { window.SoundFX.playClick(); touchLayout = makeDefaultTouchLayout(false); saveTouchLayout(); applyTouchLayout(); };
  btnEnterTouchEdit.onclick = () => { window.SoundFX.playClick(); closeSettings(); touchEnabled = true; isTouchEditMode = true; clearAllInputs(); syncControlVisibility(); };
  btnEditDone.onclick = () => { window.SoundFX.playClick(); saveTouchLayout(); isTouchEditMode = false; syncControlVisibility(); };
  btnEditPresetRight.onclick = () => applyPreset(false);
  btnEditPresetLeft.onclick = () => applyPreset(true);
  btnEditReset.onclick = () => { window.SoundFX.playClick(); touchLayout = makeDefaultTouchLayout(false); saveTouchLayout(); applyTouchLayout(); };
  editBtnScale.oninput = () => { if (touchLayout.buttons[editSelectedId]) { touchLayout.buttons[editSelectedId].scale = Number(editBtnScale.value) / 100; applyTouchLayout(); saveTouchLayout(); } };
  editOpacity.oninput = () => { touchLayout.opacity = Number(editOpacity.value) / 100; applyTouchLayout(); saveTouchLayout(); };

  // =========================================================================
  // POSES & HELPERS
  // =========================================================================
  const POSES = {
    idle: { crouch: 10, torsoLean: 0.14, lSh: -0.45, lEl: 0.45, rSh: 0.65, rEl: 1.25, lHip: -0.42, lKnee: -0.58, rHip: 0.45, rKnee: 0.16, weaponAngle: -0.48 },
    runA: { crouch: 14, torsoLean: 0.36, lSh: -0.85, lEl: -0.25, rSh: 0.75, rEl: 1.15, lHip: -0.78, lKnee: -1.15, rHip: 0.72, rKnee: 0.32, weaponAngle: -0.25 },
    runB: { crouch: 14, torsoLean: 0.36, lSh: 0.72, lEl: 1.05, rSh: -0.55, rEl: 0.10, lHip: 0.72, lKnee: 0.32, rHip: -0.78, rKnee: -1.15, weaponAngle: -0.25 },
    jump: { crouch: 22, torsoLean: 0.25, lSh: -1.1, lEl: -0.3, rSh: 1.2, rEl: 1.8, lHip: 0.55, lKnee: -0.55, rHip: 0.95, rKnee: -0.15, weaponAngle: -0.75 },
    windupLight: { crouch: 16, torsoLean: -0.16, lSh: 0.55, lEl: 1.25, rSh: -1.85, rEl: -1.35, lHip: -0.55, lKnee: -0.78, rHip: 0.56, rKnee: 0.18, weaponAngle: -1.9 },
    windupHeavy: { crouch: 26, torsoLean: -0.32, lSh: 0.85, lEl: 1.55, rSh: -2.55, rEl: -2.05, lHip: -0.75, lKnee: -1.05, rHip: 0.68, rKnee: 0.12, weaponAngle: -2.35 },
    slashLight: { crouch: 22, torsoLean: 0.52, lSh: -1.1, lEl: -0.5, rSh: 1.45, rEl: 1.55, lHip: -0.82, lKnee: -1.08, rHip: 0.82, rKnee: 0.15, weaponAngle: 0.18 },
    slashUp: { crouch: 14, torsoLean: -0.12, lSh: -0.8, lEl: -0.2, rSh: 2.35, rEl: 2.65, lHip: -0.55, lKnee: -0.75, rHip: 0.65, rKnee: 0.2, weaponAngle: -1.15 },
    slashHeavy: { crouch: 30, torsoLean: 0.66, lSh: -1.35, lEl: -0.8, rSh: 0.88, rEl: 0.98, lHip: -0.92, lKnee: -1.25, rHip: 0.92, rKnee: 0.08, weaponAngle: 0.76 },
    parry: { crouch: 24, torsoLean: -0.20, lSh: 0.88, lEl: 1.55, rSh: 1.15, rEl: 2.05, lHip: -0.75, lKnee: -0.95, rHip: 0.65, rKnee: 0.08, weaponAngle: -1.35 },
    dash: { crouch: 32, torsoLean: 0.78, lSh: -1.45, lEl: -1.0, rSh: -1.1, rEl: -0.5, lHip: -0.95, lKnee: -1.4, rHip: 0.92, rKnee: -0.1, weaponAngle: -2.4 },
    shoulder: { crouch: 26, torsoLean: 0.72, lSh: 0.45, lEl: 1.55, rSh: -0.85, rEl: 0.35, lHip: -0.92, lKnee: -1.25, rHip: 0.85, rKnee: 0.1, weaponAngle: -2.2 },
    iaidoWindup: { crouch: 38, torsoLean: 0.62, lSh: 0.25, lEl: 0.95, rSh: -0.4, rEl: 0.65, lHip: -0.9, lKnee: -1.5, rHip: 0.88, rKnee: -0.05, weaponAngle: -2.8 },
    roar: { crouch: 18, torsoLean: -0.32, lSh: -1.35, lEl: -0.75, rSh: -1.55, rEl: -0.95, lHip: -0.68, lKnee: -0.92, rHip: 0.68, rKnee: 0.15, weaponAngle: -2.1 },
    ultCharge: { crouch: 18, torsoLean: -0.28, lSh: -1.4, lEl: -0.9, rSh: -2.6, rEl: -2.3, lHip: -0.6, lKnee: -0.9, rHip: 0.6, rKnee: 0.2, weaponAngle: -1.6 },
    hitstun: { crouch: 14, torsoLean: -0.62, lSh: 1.15, lEl: 1.85, rSh: -0.85, rEl: -0.2, lHip: -0.35, lKnee: -0.75, rHip: 0.45, rKnee: 0.05, weaponAngle: 0.88 },
    stunned: { crouch: 22, torsoLean: -0.35, lSh: 0.72, lEl: 1.85, rSh: 0.52, rEl: 1.65, lHip: -0.42, lKnee: -0.88, rHip: 0.32, rKnee: -0.15, weaponAngle: 1.45 },
    downed: { crouch: 16, torsoLean: 0.08, lSh: -1.4, lEl: -1.0, rSh: 1.2, rEl: 0.85, lHip: -0.25, lKnee: -0.45, rHip: 0.35, rKnee: 0.1, weaponAngle: 1.5 },
    victoryFlick: { crouch: 8, torsoLean: -0.06, lSh: -0.4, lEl: 0.2, rSh: 1.35, rEl: 1.85, lHip: -0.38, lKnee: -0.45, rHip: 0.42, rKnee: 0.18, weaponAngle: -0.95 },
    panicA: { crouch: 18, torsoLean: 0.52, lSh: 1.8, lEl: 2.4, rSh: -1.4, rEl: -0.5, lHip: -0.95, lKnee: -1.45, rHip: 0.95, rKnee: 0.35, weaponAngle: -0.5 },
    panicB: { crouch: 18, torsoLean: 0.52, lSh: -1.4, lEl: -0.5, rSh: 1.8, rEl: 2.4, lHip: 0.95, rKnee: 0.35, rHip: -0.95, rKnee: -1.45, weaponAngle: -0.5 },
  };

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function lerp(a, b, t) { return a + (b - a) * clamp(t, 0, 1); }
  function easeOutCubic(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
  function easeInOutQuad(t) { t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function blendPose(a, b, u) { const out = {}; for (const k of Object.keys(POSES.idle)) out[k] = lerp(a[k], b[k], u); return out; }

  // Connection & State
  let ws = null, connected = false, myRoomCode = null, mySide = null, myIsBot = false;
  let roomState = null, serverState = null;
  let fighterNames = { blue: '保卫者·阿蓝', red: '潜伏者·阿红' };
  let inputSeq = 0, smoothedPing = 0;

  const kbHeld = { left: false, right: false, jump: false };
  const activeTouchPointers = new Map();
  const keys = { left: false, right: false, jump: false };
  let lastKeysSig = '';

  const vis = {
    blue: { x: 2160, y: GROUND_Y, vy: 0, hpLag: 100, spinAngle: 0, hitFlash: 0 },
    red: { x: 2660, y: GROUND_Y, vy: 0, hpLag: 100, spinAngle: 0, hitFlash: 0 },
  };

  const fx = {
    camX: 2406, camY: 592, camZoom: 0.92,
    camPunchX: 0, camPunchY: 0, hitZoomBoost: 0,
    shake: 0, chromatic: 0, redVignette: 0, whiteFlash: 0,
    impactFrames: 0, hitStop: 0,
    speedLines: 0, speedLinesColor: 'rgba(255,255,255,0.45)',
    puddles: [], wallSplats: [], glassCracks: [],
    blood: [], sparks: [], boba: [], healParts: [], dust: [], debris: [], embers: [],
    shockwaves: [], slashArcs: [], iaidoBeams: [], impactStars: [], seismicPillars: [],
    judgmentCuts: [], shadowLines: [], fireRings: [], teaGeysers: [],
    smoke: [], texts: [], afterimages: [], flyingCups: [],
    ultCutIn: null, ultDomain: null, kanjiFinale: null,
    weaponToast: null, killfeed: null,
    bystanderFleeTime: -1, koLocalTime: 0, sirenStep: -1, stampPlayed: false,
    lastAmbSmoke: 0, winnerFledX: 0,
  };

  function resetRoundFX() {
    fx.puddles = []; fx.wallSplats = []; fx.glassCracks = [];
    fx.blood = []; fx.sparks = []; fx.boba = []; fx.healParts = []; fx.dust = []; fx.debris = []; fx.embers = [];
    fx.shockwaves = []; fx.slashArcs = []; fx.iaidoBeams = []; fx.impactStars = []; fx.seismicPillars = [];
    fx.judgmentCuts = []; fx.shadowLines = []; fx.fireRings = []; fx.teaGeysers = [];
    fx.smoke = []; fx.texts = []; fx.afterimages = []; fx.flyingCups = [];
    fx.ultCutIn = null; fx.ultDomain = null; fx.kanjiFinale = null;
    fx.weaponToast = null; fx.killfeed = null;
    fx.bystanderFleeTime = -1; fx.koLocalTime = 0; fx.sirenStep = -1; fx.stampPlayed = false;
    fx.redVignette = 0; fx.impactFrames = 0; fx.hitStop = 0;
    fx.camPunchX = 0; fx.camPunchY = 0; fx.hitZoomBoost = 0;
    vis.blue.hitFlash = 0; vis.red.hitFlash = 0;
    rematchBar.classList.add('hidden');
  }

  function showError(msg) {
    errorBox.textContent = msg; errorBox.classList.remove('hidden');
    clearTimeout(showError._t); showError._t = setTimeout(() => errorBox.classList.add('hidden'), 3500);
  }

  function refreshPingText() {
    if (!connected) { pingBadge.textContent = isMobileCompact ? '重连' : '重连中...'; pingBadge.style.color = '#ff6b75'; return; }
    if (smoothedPing > 0) {
      pingBadge.textContent = isMobileCompact ? `${smoothedPing}ms` : `Ping ${smoothedPing}ms`;
      pingBadge.style.color = smoothedPing < 75 ? '#79f2a0' : (smoothedPing < 150 ? '#ffd166' : '#ff6b75');
    } else { pingBadge.textContent = isMobileCompact ? '在线' : '已联机'; pingBadge.style.color = '#79f2a0'; }
  }

  // =========================================================================
  // WEBSOCKET CLIENT
  // =========================================================================
  function connectWS() {
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    ws = new WebSocket(`${proto}//${location.host}`);
    ws.onopen = () => {
      connected = true; refreshPingText();
      sendWS({ type: 'ping', ts: Date.now() });
      sendWS({ type: 'selectHero', hero: selectedHero });
      const inviteRoom = new URLSearchParams(location.search).get('room');
      if (inviteRoom && !myRoomCode) sendWS({ type: 'joinRoom', code: inviteRoom.trim(), name: inputName.value.trim(), hero: selectedHero });
    };
    ws.onmessage = (ev) => {
      let msg; try { msg = JSON.parse(ev.data); } catch (_) { return; }
      if (msg.type === 'pong') { const r = Math.max(1, Date.now() - msg.ts); smoothedPing = smoothedPing ? Math.round(smoothedPing * 0.6 + r * 0.4) : r; refreshPingText(); return; }
      if (msg.type === 'welcome') { if (!inputName.value) inputName.value = msg.name; renderRoomList(msg.rooms, msg.online); return; }
      if (msg.type === 'roomList') { renderRoomList(msg.rooms, msg.online); return; }
      if (msg.type === 'error') { showError(msg.message); return; }
      if (msg.type === 'joined') {
        myRoomCode = msg.code; mySide = msg.side; myIsBot = !!msg.isBot;
        viewBrowser.classList.add('hidden'); viewRoom.classList.remove('hidden');
        roomCodeTitle.textContent = msg.isBot ? `单人练手房 #${msg.code}` : `房间号: ${msg.code}`;
        if (!msg.isBot && history.replaceState) history.replaceState(null, '', `?room=${msg.code}`);
        return;
      }
      if (msg.type === 'left') {
        myRoomCode = null; mySide = null; roomState = null; serverState = null;
        clearAllInputs(); window.SoundFX.stopBGM();
        viewRoom.classList.add('hidden'); viewBrowser.classList.remove('hidden');
        syncControlVisibility(); refreshDynamicKeyLabels();
        if (history.replaceState) history.replaceState(null, '', location.pathname);
        renderRoomList(msg.rooms, msg.online); return;
      }
      if (msg.type === 'roomState') {
        roomState = msg;
        if (msg.slots.blue) fighterNames.blue = msg.slots.blue.name;
        if (msg.slots.red) fighterNames.red = msg.slots.red.name;
        updateRoomUI(); return;
      }
      if (msg.type === 'chat') { appendChatLine(msg.color, msg.text); return; }
      if (msg.type === 's') { handleCompactState(msg); }
    };
    if (window.__mod && window.__mod.bindInbound) window.__mod.bindInbound(ev => ws.onmessage(ev));
    ws.onclose = () => { connected = false; refreshPingText(); setTimeout(connectWS, 1600); };
  }
  function sendWS(obj) { if (window.__mod && window.__mod.isBot && window.__mod.isBot()) { window.__mod.route(obj); return; } if (ws && ws.readyState === 1) ws.send(JSON.stringify(obj)); }
  setInterval(() => { if (connected) sendWS({ type: 'ping', ts: Date.now() }); }, 2000);

  function renderRoomList(list, onlineCount) {
    onlineStatus.textContent = `在线: ${onlineCount || 1} 人 · 解愁奶奶麻辣串 ~ 睿新咖啡 6大商铺全景激战`;
    if (onlineBadgeMobile) onlineBadgeMobile.textContent = `在线 ${onlineCount || 1} 人`;
    if (!list || list.length === 0) { roomListEl.innerHTML = '<div class="room-empty">暂无公开房间，选好角色点「创建联机房间」或「快速匹配」开砍！</div>'; return; }
    roomListEl.innerHTML = '';
    for (const r of list) {
      const div = document.createElement('div'); div.className = 'room-item';
      const full = r.players >= 2;
      div.innerHTML = `<div><strong style="color:#ffe082;">#${r.code}</strong><span style="margin-left:6px;color:#cfd8e3;">${r.hostName}</span><span style="margin-left:6px;font-size:11px;color:${full ? '#ff6b75' : '#6bff95'};">${r.players}/2 ${r.phase === 'lobby' ? '等待中' : '激战中'}</span></div><button class="pill-btn" ${full ? 'disabled style="opacity:0.4;"' : ''}>${full ? '已满' : '加入'}</button>`;
      if (!full) div.querySelector('button').onclick = () => { window.SoundFX.ensureContext(); window.SoundFX.playClick(); sendWS({ type: 'joinRoom', code: r.code, name: inputName.value.trim(), hero: selectedHero }); };
      roomListEl.appendChild(div);
    }
  }
  function appendChatLine(color, text) { const p = document.createElement('div'); p.style.color = color || '#e0e6ed'; p.textContent = text; roomChatEl.appendChild(p); roomChatEl.scrollTop = roomChatEl.scrollHeight; }

  function updateRoomUI() {
    if (!roomState) return;
    const b = roomState.slots.blue, r = roomState.slots.red;
    const bH = b && CHARACTERS[b.hero] ? ` ${CHARACTERS[b.hero].icon}${CHARACTERS[b.hero].name}` : '';
    const rH = r && CHARACTERS[r.hero] ? ` ${CHARACTERS[r.hero].icon}${CHARACTERS[r.hero].name}` : '';
    slotBlueName.textContent = b ? `${b.name}${mySide === 'blue' ? '(你)' : ''}${bH}` : '等待保卫者...';
    slotBlueStatus.textContent = b ? (b.ready ? '已准备' : '未准备') : '--';
    slotBlueStatus.className = b && b.ready ? 'status-ready' : 'status-wait';
    winsBlueEl.textContent = `胜场: ${b ? b.wins : 0}`;
    slotRedName.textContent = r ? `${r.name}${mySide === 'red' ? '(你)' : ''}${rH}` : '等待对手加入...';
    slotRedStatus.textContent = r ? (r.ready ? '已准备' : '未准备') : '--';
    slotRedStatus.className = r && r.ready ? 'status-ready' : 'status-wait';
    winsRedEl.textContent = `胜场: ${r ? r.wins : 0}`;
    if (roomChatEl.childElementCount === 0 && roomState.chat) for (const c of roomState.chat) appendChatLine(c.color, c.text);
    const meSlot = mySide ? roomState.slots[mySide] : null;
    const bothPresent = !!(b && r);
    btnReady.disabled = !bothPresent;
    if (!bothPresent) btnReady.textContent = '等待另一位玩家进入房间...';
    else if (meSlot && meSlot.ready) btnReady.textContent = '✅ 已准备（等待对方...）';
    else btnReady.textContent = '⚔️ 准 备 开 砍 (READY)';
    if (roomState.phase === 'ko') {
      clearAllInputs();
      const rc = (b && b.ready ? 1 : 0) + (r && r.ready ? 1 : 0);
      btnRematch.textContent = myIsBot ? '🔄 再来一局' : (meSlot && meSlot.ready ? `✅ 已准备再来 (${rc}/2)` : `🔄 再来一局 (${rc}/2)`);
    }
    syncControlVisibility();
  }

  // =========================================================================
  // PARTICLE & CINEMATIC FX SPAWNERS
  // =========================================================================
  function spawnRedBurst(x, y, count, dirX, power, wallChance) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.random() - 0.5) * Math.PI * 1.45 + (dirX >= 0 ? -0.35 : Math.PI + 0.35);
      const spd = (0.35 + Math.random() * 0.95) * power;
      fx.blood.push({ x: x + (Math.random() - 0.5) * 24, y: y + (Math.random() - 0.5) * 28, vx: Math.cos(ang) * spd + dirX * power * 0.25, vy: Math.sin(ang) * spd - 140 - Math.random() * 210, r: 3.5 + Math.random() * 7.2, life: 1.0, bright: Math.random() > 0.45, stickWall: Math.random() < (wallChance || 0.30) });
    }
    if (fx.puddles.length < 180) fx.puddles.push({ x: x + dirX * (20 + Math.random() * 55), y: GROUND_Y + 2 + (Math.random() - 0.5) * 14, rx: 18 + Math.random() * 28, ry: 4.5 + Math.random() * 5.5, scale: 0.25, targetScale: 1.0 });
  }
  function spawnDust(x, y, count, dirX) {
    for (let i = 0; i < count; i++) fx.dust.push({ x: x + (Math.random() - 0.5) * 34, y: y - Math.random() * 8, vx: (dirX || 0) * (60 + Math.random() * 140) + (Math.random() - 0.5) * 160, vy: -40 - Math.random() * 110, r: 7 + Math.random() * 12, life: 0.35 + Math.random() * 0.22, maxLife: 0.55 });
  }
  function spawnDebris(x, y, count) {
    for (let i = 0; i < count; i++) {
      fx.debris.push({ x: x + (Math.random() - 0.5) * 90, y: y - Math.random() * 25, vx: (Math.random() - 0.5) * 620, vy: -320 - Math.random() * 580, sz: 8 + Math.random() * 16, rot: Math.random() * 6, vrot: (Math.random() - 0.5) * 14, life: 0.9 + Math.random() * 0.4, color: Math.random() > 0.35 ? '#4c4844' : '#ff6b2b' });
    }
  }
  function spawnEmbers(x, y, count, color) {
    for (let i = 0; i < count; i++) fx.embers.push({ x: x + (Math.random() - 0.5) * 1100, y: y - Math.random() * 400, vx: (Math.random() - 0.5) * 120, vy: -90 - Math.random() * 220, r: 3 + Math.random() * 5, color: color || '#ff9d2e', life: 0.8 + Math.random() * 0.7, maxLife: 1.5 });
  }
  function spawnImpactStar(x, y, size, color) { fx.impactStars.push({ x, y, size, color: color || '#ffffff', angle: (Math.random() - 0.5) * 0.6, life: 0.17, maxLife: 0.17 }); }
  function spawnBobaBurst(x, y, count) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2, spd = 180 + Math.random() * 480, isPearl = i % 3 === 0;
      fx.boba.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 180, r: isPearl ? 6.5 : (4 + Math.random() * 6), pearl: isPearl, life: 1.1 });
    }
  }
  function spawnHealSparkles(x, y) {
    for (let i = 0; i < 28; i++) fx.healParts.push({ x: x + (Math.random() - 0.5) * 85, y: y + (Math.random() - 0.5) * 90, vy: -120 - Math.random() * 140, size: 7 + Math.random() * 8, life: 0.9, maxLife: 0.9 });
  }
  function spawnSparks(x, y, count, color, power) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2, spd = (0.3 + Math.random() * 0.9) * (power || 720);
      fx.sparks.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 80, life: 0.24 + Math.random() * 0.28, maxLife: 0.52, color: color || (Math.random() > 0.35 ? '#fff3a8' : '#ff8c24'), len: 12 + Math.random() * 24 });
    }
  }
  function spawnSmoke(x, y, count, vxBase) {
    for (let i = 0; i < count; i++) fx.smoke.push({ x: x + (Math.random() - 0.5) * 26, y: y + (Math.random() - 0.5) * 18, vx: (vxBase || -140) + (Math.random() - 0.5) * 110, vy: -35 - Math.random() * 70, r: 16 + Math.random() * 24, life: 0.65 + Math.random() * 0.45, maxLife: 1.1 });
  }
  function addGlassCrack(x, y) {
    if (x > 2140 && x < 2670 && fx.glassCracks.length < 10) {
      const rays = [];
      for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + (Math.random() - 0.5) * 0.4; rays.push({ dx: Math.cos(a) * (35 + Math.random() * 48), dy: Math.sin(a) * (35 + Math.random() * 48) }); }
      fx.glassCracks.push({ x, y: clamp(y, 710, 865), rays });
    }
  }

  function unpackFighter(p, side) {
    return {
      side, name: fighterNames[side], hero: p.hr || 'blade',
      x: p.x, y: p.y, vx: p.vx, vy: p.vy, facing: p.f,
      hp: p.hp, maxHp: p.mh || 100, stamina: p.sp, rage: p.rg,
      weapon: p.wp, weaponName: WEAPON_NAMES[p.wp] || p.wp,
      bloodLevel: p.bl, state: p.st, attackKind: p.ak, comboStep: p.cs || 0,
      cd1: p.ci, cd2: p.ct, armored: !!p.ar, dmgBuff: !!p.db, speedBuff: !!p.sb, slowed: !!p.sl,
      spin: !!p.sn, taunt: p.tt, combo: p.cb, wins: p.wn, seq: p.sq,
    };
  }

  function handleCompactState(raw) {
    const prevPhase = serverState ? serverState.phase : null;
    const st = {
      phase: raw.ph, phaseTimer: raw.pt, matchTime: raw.mt, winner: raw.w, bystandersFled: !!raw.bf,
      stand: { x: raw.st[0], y: raw.st[1], rot: raw.st[2], hit: !!raw.st[3] },
      fighters: { blue: unpackFighter(raw.b, 'blue'), red: unpackFighter(raw.r, 'red') },
      projectiles: (raw.pr || []).map((a) => ({ id: a[0], owner: a[1] === 0 ? 'blue' : 'red', x: a[2], y: a[3], rot: a[4], kind: a[5] || 0 })),
      pickups: (raw.pks || []).map((a) => ({ id: a[0], kind: a[1], x: a[2], y: a[3] })),
      events: raw.ev || [],
    };
    serverState = st;

    if (mySide && st.fighters[mySide]) {
      const me = st.fighters[mySide];
      const hs = CHARACTERS[me.hero] || CHARACTERS.blade;
      document.querySelectorAll('.wpn-slot[data-wpn]').forEach((el) => el.classList.toggle('active', el.dataset.wpn === me.weapon));
      const k1 = keyLabel('iaido'), k2 = keyLabel('tea'), kUlt = keyLabel('ult');
      btnSkillIaido.textContent = me.cd1 > 0 ? `[${k1}] ${hs.s1.short} ${me.cd1.toFixed(1)}s` : `[${k1}] ${hs.s1.name}`;
      btnSkillIaido.classList.toggle('cooling', me.cd1 > 0);
      btnSkillTea.textContent = me.cd2 > 0 ? `[${k2}] ${hs.s2.short} ${me.cd2.toFixed(1)}s` : `[${k2}] ${hs.s2.name}`;
      btnSkillTea.classList.toggle('cooling', me.cd2 > 0);
      const uRdy = me.rage >= 100;
      btnSkillUlt.textContent = uRdy ? `🔥 [${kUlt}] ${hs.ult.short}!` : `[${kUlt}] ${hs.ult.short} ${me.rage}%`;
      btnSkillUlt.classList.toggle('cooling', !uRdy); btnSkillUlt.classList.toggle('ult-ready', uRdy);

      const tS1 = touchBtnMap.iaido;
      if (tS1) { tS1.classList.toggle('cooling', me.cd1 > 0); tS1.querySelector('.t-main').textContent = hs.s1.short; tS1.querySelector('.t-sub').textContent = me.cd1 > 0 ? `${me.cd1.toFixed(1)}s` : ''; }
      const tS2 = touchBtnMap.tea;
      if (tS2) { tS2.classList.toggle('cooling', me.cd2 > 0); tS2.querySelector('.t-main').textContent = hs.s2.short; tS2.querySelector('.t-sub').textContent = me.cd2 > 0 ? `${me.cd2.toFixed(1)}s` : ''; }
      const tUlt = touchBtnMap.ult;
      if (tUlt) { tUlt.classList.toggle('cooling', !uRdy); tUlt.classList.toggle('ult-ready', uRdy); tUlt.querySelector('.t-main').textContent = uRdy ? '开大!' : hs.ult.short; tUlt.querySelector('.t-sub').textContent = uRdy ? '🔥MAX' : `${me.rage}%`; }
      if (touchBtnMap.cycleWpn) touchBtnMap.cycleWpn.querySelector('.t-sub').textContent = WEAPON_SHORT[me.weapon] || '小刀';
    }

    if (prevPhase !== 'countdown' && st.phase === 'countdown') {
      resetRoundFX();
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      vis.blue.x = st.fighters.blue.x; vis.blue.y = st.fighters.blue.y; vis.blue.vy = 0; vis.blue.hpLag = st.fighters.blue.maxHp;
      vis.red.x = st.fighters.red.x; vis.red.y = st.fighters.red.y; vis.red.vy = 0; vis.red.hpLag = st.fighters.red.maxHp;
      fx.camX = 2406; fx.camY = 592; fx.camZoom = 0.92;
      window.SoundFX.startBGM(false);
    }

    if (st.events.length > 0) {
      const now = performance.now() / 1000;
      for (const ev of st.events) {
        if (ev.kind === 'fightBegin') {
          fx.shake = 22; fx.whiteFlash = 0.65; fx.speedLines = 0.85;
          fx.bystanderFleeTime = now;
          fx.flyingCups = [
            { x: 920, y: GROUND_Y - 95, vx: -55, vy: -320, rot: 0, vrot: -7, landed: false },
            { x: 1060, y: GROUND_Y - 95, vx: 65, vy: -380, rot: 0, vrot: 9, landed: false },
          ];
          window.SoundFX.startBGM(true); window.SoundFX.playParry(false);
        } else if (ev.kind === 'land') {
          spawnDust(ev.x, ev.y, 7, 0); window.SoundFX.playLand();
        } else if (ev.kind === 'slash') {
          const isHeavy = ev.attackKind === 'heavy' || ev.comboStep === 3;
          const col = ev.weapon === 'dragon' ? '#ff9924' : (ev.comboStep === 3 ? '#ffe047' : (ev.side === 'blue' ? '#4fc3ff' : '#ff2e42'));
          const r = ev.weapon === 'dragon' ? 192 : (ev.weapon === 'machete' ? 172 : (ev.weapon === 'nepal' ? 154 : 126));
          if (ev.comboStep === 2) {
            const sa = ev.facing > 0 ? -0.9 : Math.PI - 0.9, ea = ev.facing > 0 ? 1.55 : Math.PI + 1.55;
            fx.slashArcs.push({ x: ev.x, y: ev.y, r, startA: sa, endA: ea, color: col, width: 32, life: 0.19, maxLife: 0.19 });
          } else {
            const sa = ev.facing > 0 ? -1.95 : 1.15, ea = ev.facing > 0 ? 0.95 : 4.05;
            fx.slashArcs.push({ x: ev.x, y: ev.y, r: isHeavy ? r * 1.12 : r, startA: sa, endA: ea, color: col, width: isHeavy ? 52 : 30, life: isHeavy ? 0.28 : 0.18, maxLife: isHeavy ? 0.28 : 0.18 });
            if (ev.comboStep === 3) fx.slashArcs.push({ x: ev.x, y: ev.y, r: r * 0.92, startA: sa + 0.25, endA: ea + 0.35, color: '#ffffff', width: 22, life: 0.22, maxLife: 0.22 });
          }
          window.SoundFX.playSlash(ev.weapon, isHeavy, ev.comboStep);
        } else if (ev.kind === 'iaidoCharge') {
          spawnSparks(ev.x, ev.y, 16, ev.side === 'blue' ? '#6ef7ff' : '#ff6b75', 420);
          fx.shockwaves.push({ x: ev.x, y: ev.y, r: 10, maxR: 120, color: '#ffffff', width: 8, life: 0.7 });
          window.SoundFX.playIaidoCharge();
        } else if (ev.kind === 'iaidoDash') {
          fx.shake = 24; fx.speedLines = 0.9; fx.chromatic = 10;
          const col = ev.side === 'blue' ? '#40e0ff' : '#ff2442';
          fx.iaidoBeams.push({ x1: ev.x1, x2: ev.x2, y: ev.y, color: col, life: 0.36, maxLife: 0.36 });
          for (let k = 0; k < 5; k++) fx.afterimages.push({ x: lerp(ev.x1, ev.x2, k / 5), y: GROUND_Y, facing: ev.facing, weapon: st.fighters[ev.side].weapon, pose: POSES.dash, color: col, alpha: 0.55 - k * 0.06 });
          spawnSparks(ev.x2, ev.y, 26, col, 820); window.SoundFX.playIaidoDash();
        } else if (ev.kind === 'whirlwind' || ev.kind === 'whirlwindSlash') {
          fx.shake = 14; const col = ev.side === 'blue' ? '#5ce6ff' : '#ff4d5a';
          fx.slashArcs.push({ x: ev.x, y: ev.y, r: 175, startA: 0, endA: Math.PI * 1.85, color: col, width: 34, life: 0.24, maxLife: 0.24 });
          fx.shockwaves.push({ x: ev.x, y: ev.y, r: 24, maxR: 215, color: col, width: 10, life: 0.8 });
          spawnSparks(ev.x, ev.y, 18, '#a6f6ff', 720);
          if (ev.kind === 'whirlwind') window.SoundFX.playWhirlwind();
        } else if (ev.kind === 'teaSelfHeal') {
          spawnHealSparkles(ev.x, ev.y);
          fx.shockwaves.push({ x: ev.x, y: ev.y, r: 18, maxR: 210, color: '#3be08c', width: 12, life: 0.9 });
          fx.texts.push({ x: ev.x, y: ev.y - 75, vy: -125, text: `上海少妇真香! +${ev.heal}HP`, color: '#52ff94', size: 36, life: 1.15, maxLife: 1.15 });
          window.SoundFX.playPickup();
        } else if (ev.kind === 'slamStart') {
          spawnDust(ev.x, GROUND_Y, 10, 0); window.SoundFX.playUppercut();
        } else if (ev.kind === 'earthquake') {
          fx.shake = 36; fx.camPunchY = 22; fx.hitZoomBoost = 0.05; fx.chromatic = 12;
          spawnDust(ev.x, ev.y, 22, 0); spawnDebris(ev.x, ev.y, 16); spawnSparks(ev.x, ev.y - 20, 34, '#ff5252', 940);
          fx.shockwaves.push({ x: ev.x, y: ev.y - 10, r: 25, maxR: 320, color: '#ff3838', width: 18, life: 1.0 });
          fx.seismicPillars.push({ x: ev.x, y: ev.y, w: 135, h: 360, color: '#ff2b3c', life: 0.38, maxLife: 0.38 });
          addGlassCrack(ev.x, ev.y - 120); vibrateHit(35); window.SoundFX.playEarthquake();
        } else if (ev.kind === 'seismicPillar') {
          // HEAVY ULTIMATE VOLCANIC PILLAR ERUPTION!
          fx.shake = ev.final ? 48 : 30; fx.camPunchY = ev.final ? 30 : 18; fx.chromatic = ev.final ? 18 : 10;
          spawnDust(ev.x, ev.y, 24, 0); spawnDebris(ev.x, ev.y, ev.final ? 32 : 18); spawnEmbers(ev.x, ev.y, 28, '#ff7b1c');
          spawnSparks(ev.x, ev.y - 110, ev.final ? 50 : 26, '#ffae2b', 980);
          fx.shockwaves.push({ x: ev.x, y: ev.y - 16, r: 24, maxR: ev.final ? 460 : 280, color: '#ff521a', width: 20, life: 1.0 });
          fx.seismicPillars.push({ x: ev.x, y: ev.y, w: ev.final ? 220 : 145, h: ev.final ? 680 : 460, color: ev.final ? '#ffae2b' : '#ff243c', life: 0.56, maxLife: 0.56 });
          if (ev.final) {
            addGlassCrack(ev.x, ev.y - 140);
            fx.kanjiFinale = { text: '天崩地裂', color: '#ff521a', start: now, end: now + 0.52 };
            fx.impactFrames = 2; fx.hitStop = 0.085;
            window.SoundFX.playUltFinale();
          }
          vibrateHit(ev.final ? 48 : 24); window.SoundFX.playEarthquake();
        } else if (ev.kind === 'shoulderCharge') {
          fx.shake = 14; spawnDust(ev.x, GROUND_Y, 12, -ev.dir);
          fx.shockwaves.push({ x: ev.x, y: ev.y, r: 16, maxR: 150, color: '#ffae2b', width: 12, life: 0.8 });
          window.SoundFX.playIaidoDash();
        } else if (ev.kind === 'blinkStart') {
          spawnSmoke(ev.x, ev.y, 8, 0); spawnSparks(ev.x, ev.y, 14, '#c084fc', 540); window.SoundFX.playBlink();
        } else if (ev.kind === 'blinkStrike') {
          fx.shake = 22; fx.chromatic = 10;
          fx.iaidoBeams.push({ x1: ev.x1, x2: ev.x2, y: ev.y, color: '#c084fc', life: 0.30, maxLife: 0.30 });
          fx.slashArcs.push({ x: ev.x2 + ev.facing * 35, y: ev.y, r: 155, startA: -1.8, endA: 1.4, color: '#d8b4fe', width: 42, life: 0.24, maxLife: 0.24 });
          spawnImpactStar(ev.x2 + ev.facing * 45, ev.y, 95, '#e879f9'); window.SoundFX.playSlash('dragon', true, 3);
        } else if (ev.kind === 'shurikenThrow') {
          spawnSparks(ev.x, ev.y, 12, '#e879f9', 580); window.SoundFX.playShuriken();
        } else if (ev.kind === 'uppercut') {
          fx.shake = 20; fx.camPunchY = -18; spawnSparks(ev.x, ev.y, 26, '#ff9d2e', 850);
          fx.slashArcs.push({ x: ev.x, y: ev.y - 30, r: 175, startA: ev.facing > 0 ? -1.9 : 1.1, endA: ev.facing > 0 ? 0.6 : 3.6, color: '#ff9d2e', width: 46, life: 0.28, maxLife: 0.28 });
          window.SoundFX.playUppercut();
        } else if (ev.kind === 'roarWave') {
          fx.shake = 28; fx.hitZoomBoost = 0.04;
          fx.shockwaves.push({ x: ev.x, y: ev.y, r: 22, maxR: 310, color: '#ffd166', width: 18, life: 1.0 });
          fx.shockwaves.push({ x: ev.x, y: ev.y, r: 10, maxR: 220, color: '#ffffff', width: 10, life: 0.85 });
          fx.texts.push({ x: ev.x, y: ev.y - 80, vy: -115, text: '🦁 狮吼破防!!', color: '#ffd166', size: 42, life: 0.95, maxLife: 0.95 });
          window.SoundFX.playRoar();
        } else if (ev.kind === 'parryBreak') {
          fx.shake = 26; fx.whiteFlash = 0.45; spawnImpactStar(ev.x, ev.y, 115, '#ffd166');
          spawnSparks(ev.x, ev.y, 32, '#ffd166', 920);
          fx.texts.push({ x: ev.x, y: ev.y - 75, vy: -130, text: '💥 破防眩晕!!', color: '#ffe047', size: 48, life: 1.0, maxLife: 1.0 });
          vibrateHit(32);
        } else if (ev.kind === 'teaThrow') {
          window.SoundFX.playSlash('knife', false);
        } else if (ev.kind === 'teaSplash') {
          spawnBobaBurst(ev.x, ev.y, 30);
          if (fx.ultDomain && fx.ultDomain.hero === 'tea' && now < fx.ultDomain.end + 0.8) {
            // Creamy-gold Milk-Tea Geyser Column during 珍珠暴雨斩!
            fx.teaGeysers.push({ x: ev.x, y: GROUND_Y, w: 72, h: 310, life: 0.42, maxLife: 0.42 });
            fx.shake = Math.max(fx.shake, 16);
          }
          if (ev.victim) fx.texts.push({ x: ev.x, y: ev.y - 65, vy: -120, text: '糊一脸奶茶! 减速!', color: '#f7c566', size: 36, life: 1.0, maxLife: 1.0 });
          window.SoundFX.playTeaSplash();
        } else if (ev.kind === 'teaCut') {
          spawnBobaBurst(ev.x, ev.y, 16); spawnSparks(ev.x, ev.y, 20, '#6ef7ff', 650);
          fx.texts.push({ x: ev.x, y: ev.y - 55, vy: -135, text: ev.projKind === 'shuriken' ? '弹飞飞刀! 怒气+15' : '斩碎奶茶! 怒气+15', color: '#6ef7ff', size: 34, life: 0.95, maxLife: 0.95 });
          window.SoundFX.playParry(false);
        } else if (ev.kind === 'ultStart') {
          // LAUNCH CINEMATIC ANIME ULTIMATE DOMAIN + CUT-IN!!
          const hs = CHARACTERS[ev.hero] || CHARACTERS.blade;
          fx.shake = 34; fx.whiteFlash = 0.72; fx.speedLines = 1.0; fx.hitZoomBoost = 0.08;
          fx.speedLinesColor = hs.accent;
          fx.ultCutIn = { side: ev.side, hero: ev.hero, icon: hs.icon, accent: hs.accent, ultName: ev.ultName || hs.ult.name, name: ev.name, start: now, end: now + 0.74 };
          fx.ultDomain = {
            hero: ev.hero, side: ev.side, accent: hs.accent,
            originX: ev.x, targetX: ev.targetX || ev.x, facing: st.fighters[ev.side].facing,
            start: now, end: now + (ev.hero === 'tea' ? 1.85 : 1.48),
          };
          fx.shockwaves.push({ x: ev.x, y: ev.y, r: 20, maxR: 460, color: hs.accent, width: 22, life: 1.0 });
          if (ev.hero === 'heavy' || ev.hero === 'brawler') spawnEmbers(ev.x, GROUND_Y, 45, ev.hero === 'heavy' ? '#ff4757' : '#ffae2b');
          vibrateHit(48);
          window.SoundFX.playUltRoar(ev.hero);
        } else if (ev.kind === 'ultSlash') {
          // HERO-SPECIFIC CINEMATIC ULTIMATE BARRAGE!
          fx.shake = ev.final ? 46 : 22;
          fx.chromatic = ev.final ? 20 : 8;
          fx.camPunchX = ev.facing * (ev.final ? 32 : 12);
          fx.speedLines = Math.max(fx.speedLines, ev.final ? 1.0 : 0.65);

          if (ev.hero === 'blade') {
            // Screen-wide space-shattering cyan-white Judgment Cut laser lines!
            for (let k = 0; k < (ev.final ? 4 : 2); k++) {
              fx.judgmentCuts.push({
                ang: (Math.random() - 0.5) * 1.4, cx: W * (0.3 + Math.random() * 0.4), cy: H * (0.28 + Math.random() * 0.44),
                color: ev.final ? '#ffe066' : '#5ce6ff', width: ev.final ? 26 : 14, life: 0.44, maxLife: 0.44,
              });
            }
          } else if (ev.hero === 'ninja') {
            // Violet shadow-prison hexagram cross-beams around the target!
            const rad = 250;
            const a1 = Math.random() * Math.PI;
            fx.shadowLines.push({
              x1: ev.x - Math.cos(a1) * rad, y1: ev.y - Math.sin(a1) * rad * 0.72,
              x2: ev.x + Math.cos(a1) * rad, y2: ev.y + Math.sin(a1) * rad * 0.72,
              color: ev.final ? '#ff38a8' : '#c084fc', width: ev.final ? 26 : 14, life: 0.52, maxLife: 0.52,
            });
            window.SoundFX.playBlink();
          } else if (ev.hero === 'brawler') {
            // Blazing fire rings & rising embers!
            fx.fireRings.push({ x: ev.x, y: ev.y, r: 24, maxR: ev.final ? 390 : 210, color: ev.final ? '#ff4500' : '#ffae2b', life: 0.45, maxLife: 0.45 });
            spawnEmbers(ev.x, ev.y, ev.final ? 36 : 14, '#ffae2b');
          }

          if (ev.final) {
            fx.hitStop = 0.090; fx.hitZoomBoost = 0.08; fx.impactFrames = 3;
            addGlassCrack(ev.x, ev.y);
            spawnImpactStar(ev.x, ev.y, 185, '#fff4ad');
            fx.shockwaves.push({ x: ev.x, y: ev.y, r: 22, maxR: 480, color: '#ff9224', width: 22, life: 1.0 });
            const hs = CHARACTERS[ev.hero] || CHARACTERS.blade;
            fx.kanjiFinale = { text: hs.ult.kanji || '绝杀', color: ev.hero === 'ninja' ? '#ff2442' : hs.accent, start: now, end: now + 0.54 };
            vibrateHit(52);
            window.SoundFX.playUltFinale();
          }
          const col = ev.hero === 'ninja' ? '#d8b4fe' : (ev.hero === 'brawler' ? '#ff9d2e' : (ev.final ? '#ffae2b' : (ev.side === 'blue' ? '#5ce6ff' : '#ff243c')));
          fx.slashArcs.push({ x: ev.x, y: ev.y, r: ev.final ? 285 : 205, startA: -2.2, endA: 1.1, color: col, width: ev.final ? 68 : 38, life: 0.32, maxLife: 0.32 });
          fx.slashArcs.push({ x: ev.x, y: ev.y, r: ev.final ? 275 : 192, startA: 1.0, endA: 4.3, color: ev.hero === 'ninja' ? '#38bdf8' : '#ff1f38', width: ev.final ? 58 : 32, life: 0.32, maxLife: 0.32 });
          spawnSparks(ev.x, ev.y, ev.final ? 52 : 22, '#ffe875', 980);
          window.SoundFX.playSlash('dragon', ev.final, ev.final ? 3 : 2);
        } else if (ev.kind === 'pickupSpawn') {
          fx.weaponToast = { start: now, end: now + 2.4, text: ev.toast || `🎁 ${ev.shopName} 补给已刷出！` };
          fx.texts.push({ x: ev.x, y: ev.y - 60, vy: -80, text: ev.toast || '🎁 商铺补给掉落!', color: '#7dffb3', size: 32, life: 1.6, maxLife: 1.6 });
        } else if (ev.kind === 'pickupDrink') {
          spawnHealSparkles(ev.x, ev.y);
          fx.shockwaves.push({ x: ev.x, y: ev.y, r: 16, maxR: 185, color: '#52ff94', width: 10, life: 0.85 });
          fx.texts.push({ x: ev.x, y: ev.y - 80, vy: -125, text: ev.label || `补给生效 +${ev.heal}HP!`, color: '#52ff94', size: 36, life: 1.35, maxLife: 1.35 });
          window.SoundFX.playPickup();
        } else if (ev.kind === 'hit') {
          const heavy = ev.heavy || ev.crit || ev.comboStep === 3;
          if (vis[ev.victim]) vis[ev.victim].hitFlash = heavy ? 0.10 : 0.065;
          fx.camPunchX = (ev.dir || 1) * (heavy ? 24 : 11); fx.camPunchY = heavy ? -10 : -4;
          fx.hitZoomBoost = heavy ? 0.048 : 0.018; fx.shake = heavy ? 32 : 16; fx.chromatic = heavy ? 13 : 5;
          fx.hitStop = ev.crit ? 0.062 : (heavy ? 0.046 : 0.024);
          if (ev.crit) addGlassCrack(ev.x, ev.y);
          if (ev.victim === mySide || heavy) fx.redVignette = Math.max(fx.redVignette, heavy ? 0.88 : 0.52);
          if (ev.crit) fx.impactFrames = 2;
          spawnImpactStar(ev.x, ev.y, ev.crit ? 135 : (heavy ? 105 : 64), ev.armored ? '#ffd166' : (ev.crit ? '#ffe047' : '#ffffff'));
          spawnRedBurst(ev.x, ev.y, heavy ? 58 : 30, ev.dir, heavy ? 800 : 540, heavy ? 0.42 : 0.25);
          spawnSparks(ev.x, ev.y, heavy ? 24 : 12, ev.armored ? '#ffd166' : '#ff8a8a', 680);
          fx.shockwaves.push({ x: ev.x, y: ev.y, r: 16, maxR: heavy ? 270 : 165, color: ev.armored ? '#ffd166' : '#ff263c', width: heavy ? 14 : 9, life: 1.0 });

          let txt = `-${ev.dmg}`;
          if (ev.armored) txt = `霸体减伤 -${ev.dmg}`;
          else if (ev.skill === 'iaido') txt = `瞬斩 -${ev.dmg}!!`;
          else if (ev.skill === 'backstab') txt = `背刺暴击 -${ev.dmg}!!`;
          else if (ev.skill === 'uppercut') txt = `升龙 -${ev.dmg}!!`;
          else if (ev.skill === 'slam') txt = `裂地重击 -${ev.dmg}!!`;
          else if (ev.skill === 'shoulder') txt = `铁山靠 -${ev.dmg}!`;
          else if (ev.comboStep === 3) txt = `三连终结 -${ev.dmg}!!`;
          else if (ev.crit) txt = `暴击 -${ev.dmg}!!`;
          else if (ev.heavy) txt = `重击 -${ev.dmg}!`;

          fx.texts.push({ x: ev.x, y: ev.y - 75, vy: -155, text: txt, color: ev.armored ? '#ffd166' : (ev.crit ? '#ffe03b' : '#ff2438'), size: ev.crit ? 58 : (heavy ? 50 : 40), life: 0.88, maxLife: 0.88 });
          if (heavy) vibrateHit(ev.crit ? 30 : 18);
          window.SoundFX.playHit(heavy, ev.crit);
        } else if (ev.kind === 'parry') {
          fx.shake = ev.perfect ? 28 : 16; fx.whiteFlash = ev.perfect ? 0.55 : 0.30;
          fx.speedLines = ev.perfect ? 0.85 : 0.45; fx.hitZoomBoost = ev.perfect ? 0.05 : 0.02;
          fx.hitStop = ev.perfect ? 0.062 : 0.032;
          spawnImpactStar(ev.x, ev.y, ev.perfect ? 130 : 85, '#ffe875');
          spawnSparks(ev.x, ev.y, ev.perfect ? 46 : 26, '#ffe875', 960);
          fx.shockwaves.push({ x: ev.x, y: ev.y, r: 18, maxR: ev.perfect ? 330 : 215, color: '#ffe066', width: 14, life: 1.0 });
          fx.texts.push({ x: ev.x, y: ev.y - 80, vy: -130, text: ev.perfect ? '完美弹反! 怒气+35' : '拼刀!', color: '#ffe570', size: ev.perfect ? 52 : 42, life: 0.85, maxLife: 0.85 });
          vibrateHit(ev.perfect ? 28 : 14); window.SoundFX.playParry(ev.perfect);
        } else if (ev.kind === 'weaponSwap') {
          spawnSparks(ev.x, ev.y, 18, '#ffd24d', 540);
          fx.weaponToast = { start: now, end: now + 1.4, text: `【${ev.side === 'blue' ? '保卫者' : '潜伏者'} 切换武器：${ev.name}】` };
          window.SoundFX.playWeaponSwap();
        } else if (ev.kind === 'dash') {
          spawnDust(ev.x, GROUND_Y, 9, -ev.dir);
          fx.shockwaves.push({ x: ev.x, y: ev.y, r: 12, maxR: 135, color: ev.side === 'blue' ? '#5cc8ff' : '#ff6b75', width: 8, life: 0.8 });
        } else if (ev.kind === 'standHit') {
          fx.shake = 18; spawnSparks(ev.x, ev.y, 24, '#ffffff', 550);
          fx.texts.push({ x: ev.x, y: ev.y - 60, vy: -120, text: '上海少妇立牌飞了!!', color: '#8ef5b0', size: 32, life: 1.1, maxLife: 1.1 });
        } else if (ev.kind === 'ko') {
          fx.shake = 48; fx.chromatic = 20; fx.whiteFlash = 0.92; fx.redVignette = 1.0;
          fx.impactFrames = 3; fx.hitStop = 0.095; fx.hitZoomBoost = 0.08;
          fx.speedLines = 1.0; fx.speedLinesColor = 'rgba(255, 25, 45, 0.72)';
          fx.koLocalTime = 0; fx.sirenStep = -1; fx.stampPlayed = false;
          fx.winnerFledX = st.fighters[ev.winner].x;
          fx.killfeed = { winnerName: ev.winnerName, loserName: ev.loserName, weaponName: ev.weaponName, winnerSide: ev.winner };
          addGlassCrack(ev.x, ev.y); spawnImpactStar(ev.x, ev.y, 190, '#ff3845');
          spawnRedBurst(ev.x, ev.y, 125, 0, 960, 0.55);
          fx.shockwaves.push({ x: ev.x, y: ev.y, r: 20, maxR: 460, color: '#ff172e', width: 20, life: 1.0 });
          fx.texts.push({ x: ev.x, y: ev.y - 105, vy: -115, text: '暴击 KO!!', color: '#ff1429', size: 74, life: 1.4, maxLife: 1.4 });
          for (let k = 0; k < 7; k++) fx.puddles.push({ x: ev.x + (k - 3) * 34, y: GROUND_Y + 4 + (k % 2) * 8, rx: 42 + (k === 3 ? 34 : 14), ry: 10 + (k === 3 ? 5 : 2), scale: 0.2, targetScale: 1.35 });
          vibrateHit(60); window.SoundFX.playKO();
        }
      }
    }
  }

  // =========================================================================
  // UTILITY BUTTONS & INPUT ENGINE
  // =========================================================================
  btnMuteBgm.onclick = () => {
    btnMuteBgm.blur(); window.SoundFX.ensureContext(); const m = window.SoundFX.toggleBgmMute();
    btnMuteBgm.querySelector('.ico').textContent = m ? '🔇' : '🎵'; btnMuteBgm.querySelector('.lbl').textContent = m ? ' BGM关' : ' BGM';
  };
  btnMuteSfx.onclick = () => {
    btnMuteSfx.blur(); window.SoundFX.ensureContext(); const m = window.SoundFX.toggleSfxMute();
    btnMuteSfx.querySelector('.ico').textContent = m ? '🔕' : '🔊'; btnMuteSfx.querySelector('.lbl').textContent = m ? ' 音效关' : ' 音效';
  };
  btnQuick.onclick = () => { window.SoundFX.ensureContext(); window.SoundFX.playClick(); sendWS({ type: 'quickMatch', name: inputName.value.trim(), hero: selectedHero }); };
  btnCreate.onclick = () => { window.SoundFX.ensureContext(); window.SoundFX.playClick(); sendWS({ type: 'createRoom', name: inputName.value.trim(), hero: selectedHero }); };
  btnBot.onclick = () => { window.SoundFX.ensureContext(); window.SoundFX.playClick(); if (window.__mod && window.__mod.startBot) { window.__mod.startBot(inputName.value.trim(), selectedHero); return; } sendWS({ type: 'createBot', name: inputName.value.trim(), hero: selectedHero }); };
  btnJoin.onclick = () => {
    window.SoundFX.ensureContext(); window.SoundFX.playClick();
    const code = inputCode.value.trim(); if (!code) return showError('请输入 4 位房间号');
    sendWS({ type: 'joinRoom', code, name: inputName.value.trim(), hero: selectedHero });
  };
  btnCopyLink.onclick = () => {
    btnCopyLink.blur(); window.SoundFX.playClick();
    const shareUrl = `${location.origin}${location.pathname}?room=${myRoomCode}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareUrl).then(() => { btnCopyLink.textContent = '✅ 已复制!'; setTimeout(() => (btnCopyLink.textContent = '🔗 复制链接'), 1800); }).catch(() => prompt('复制此链接发给好友加入房间:', shareUrl));
    } else prompt('复制此链接发给好友加入房间:', shareUrl);
  };
  const doLeave = () => { window.SoundFX.playClick(); sendWS({ type: 'leaveRoom' }); };
  btnLeaveRoom.onclick = doLeave; btnExitMatch.onclick = () => { btnExitMatch.blur(); doLeave(); }; btnBackLobby.onclick = doLeave;
  const doSendChat = () => { const txt = inputChat.value.trim(); if (!txt) return; sendWS({ type: 'chat', text: txt }); inputChat.value = ''; };
  btnSendChat.onclick = doSendChat; inputChat.addEventListener('keydown', (e) => { if (e.key === 'Enter') doSendChat(); });
  btnReady.onclick = () => { btnReady.blur(); window.SoundFX.ensureContext(); window.SoundFX.playClick(); sendWS({ type: 'ready' }); };
  btnRematch.onclick = () => { btnRematch.blur(); window.SoundFX.ensureContext(); window.SoundFX.playClick(); sendWS({ type: 'ready' }); };

  function syncDirectionalKeys(force) {
    let tL = false, tR = false, tJ = false;
    for (const k of activeTouchPointers.values()) { if (k === 'left') tL = true; else if (k === 'right') tR = true; else if (k === 'jump') tJ = true; }
    keys.left = kbHeld.left || tL; keys.right = kbHeld.right || tR; keys.jump = kbHeld.jump || tJ;
    flushKeys(force);
  }
  function clearAllInputs() {
    kbHeld.left = kbHeld.right = kbHeld.jump = false; activeTouchPointers.clear();
    document.querySelectorAll('#touch-controls .t-btn.pressed').forEach((b) => b.classList.remove('pressed'));
    syncDirectionalKeys(true);
  }
  function sendAction(action, extra) {
    if (!serverState) return;
    if (action === 'cycleWpn') {
      const cur = mySide && serverState.fighters[mySide] ? serverState.fighters[mySide].weapon : 'knife';
      const next = WEAPON_ORDER[(WEAPON_ORDER.indexOf(cur) + 1) % WEAPON_ORDER.length];
      inputSeq++; sendWS({ type: 'input', seq: inputSeq, action: 'weapon', weapon: next, keys: { ...keys } }); return;
    }
    inputSeq++; sendWS({ type: 'input', seq: inputSeq, action, keys: { ...keys }, ...(extra || {}) });
  }
  document.querySelectorAll('.wpn-slot[data-wpn]').forEach((btn) => { btn.onclick = () => { btn.blur(); window.SoundFX.ensureContext(); sendAction('weapon', { weapon: btn.dataset.wpn }); }; });
  btnTaunt.onclick = (e) => { e.target.blur(); sendAction('taunt'); };
  btnSkillIaido.onclick = () => { btnSkillIaido.blur(); sendAction('iaido'); };
  btnSkillTea.onclick = () => { btnSkillTea.blur(); sendAction('tea'); };
  btnSkillUlt.onclick = () => { btnSkillUlt.blur(); sendAction('ult'); };

  function flushKeys(force) {
    if (!serverState || serverState.phase !== 'fight') return;
    const sig = `${keys.left ? 1 : 0}${keys.right ? 1 : 0}${keys.jump ? 1 : 0}`;
    if (force || sig !== lastKeysSig) { lastKeysSig = sig; inputSeq++; sendWS({ type: 'input', seq: inputSeq, keys: { ...keys } }); }
  }
  setInterval(() => { if (keys.left || keys.right || keys.jump) flushKeys(true); }, 250);

  function codeIsExplicitlyBound(code) { for (const v of Object.values(kbConfig.binds)) if (v === code) return true; return false; }
  function resolveActionsForCode(code) {
    const out = [];
    for (const [act, bc] of Object.entries(kbConfig.binds)) if (bc === code) out.push(act);
    if (code === 'ShiftRight' && !codeIsExplicitlyBound('ShiftRight')) for (const [act, bc] of Object.entries(kbConfig.binds)) if (bc === 'ShiftLeft') out.push(act);
    if (kbConfig.arrowMove && !codeIsExplicitlyBound(code)) { if (code === 'ArrowLeft') out.push('left'); else if (code === 'ArrowRight') out.push('right'); else if (code === 'ArrowUp') out.push('jump'); }
    return out;
  }

  window.addEventListener('keydown', (e) => {
    if (listeningAction) {
      e.preventDefault(); e.stopPropagation();
      if (e.code === 'Escape') { listeningAction = null; renderKbSettingsGrid(); return; }
      const newCode = e.code, prevCode = kbConfig.binds[listeningAction];
      for (const a of KB_ACTIONS) if (a.id !== listeningAction && kbConfig.binds[a.id] === newCode) kbConfig.binds[a.id] = prevCode;
      kbConfig.binds[listeningAction] = newCode; listeningAction = null;
      saveKbConfig(); renderKbSettingsGrid(); refreshDynamicKeyLabels(); window.SoundFX.playClick(); return;
    }
    if (e.code === 'Escape') {
      if (!heroCodexModal.classList.contains('hidden')) { heroCodexModal.classList.add('hidden'); return; }
      if (!settingsModal.classList.contains('hidden')) { closeSettings(); return; }
    }
    if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
    if (!settingsModal.classList.contains('hidden') || !heroCodexModal.classList.contains('hidden') || isTouchEditMode) return;
    window.SoundFX.ensureContext();
    const matched = resolveActionsForCode(e.code);
    if (matched.length === 0) return;
    const inMatch = serverState && (serverState.phase === 'fight' || serverState.phase === 'countdown');
    if (inMatch && ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    let dirChanged = false;
    for (const act of matched) {
      if (act === 'left') { kbHeld.left = true; dirChanged = true; }
      else if (act === 'right') { kbHeld.right = true; dirChanged = true; }
      else if (act === 'jump' || act === 'jump2') { kbHeld.jump = true; dirChanged = true; }
      else if (!e.repeat && inMatch) {
        if (act === 'wpn1') sendAction('weapon', { weapon: 'knife' });
        else if (act === 'wpn2') sendAction('weapon', { weapon: 'nepal' });
        else if (act === 'wpn3') sendAction('weapon', { weapon: 'dragon' });
        else if (act === 'wpn4') sendAction('weapon', { weapon: 'machete' });
        else if (act === 'cycleWpn') sendAction('cycleWpn');
        else if (act === 'taunt') sendAction('taunt');
        else if (serverState.phase === 'fight') {
          if (act === 'light') sendAction('light');
          else if (act === 'heavy') sendAction('heavy');
          else if (act === 'parry' || act === 'parry2') sendAction('parry');
          else if (act === 'iaido') sendAction('iaido');
          else if (act === 'tea') sendAction('tea');
          else if (act === 'ult') sendAction('ult');
        }
      }
    }
    if (dirChanged) syncDirectionalKeys();
  });

  window.addEventListener('keyup', (e) => {
    const matched = resolveActionsForCode(e.code); let dirChanged = false;
    for (const act of matched) {
      if (act === 'left') { kbHeld.left = false; dirChanged = true; }
      else if (act === 'right') { kbHeld.right = false; dirChanged = true; }
      else if (act === 'jump' || act === 'jump2') { kbHeld.jump = false; dirChanged = true; }
    }
    if (dirChanged) syncDirectionalKeys();
  });
  window.addEventListener('blur', clearAllInputs);
  document.addEventListener('visibilitychange', () => { if (document.hidden) clearAllInputs(); });

  canvas.addEventListener('mousedown', (e) => {
    if (!kbConfig.mouseAttack || touchEnabled || isTouchEditMode) return;
    if (!serverState || serverState.phase !== 'fight') return;
    window.SoundFX.ensureContext();
    if (e.button === 0) sendAction('light'); else if (e.button === 2) sendAction('heavy');
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  let dragState = null;
  document.querySelectorAll('#touch-controls .t-btn').forEach((btn) => {
    const tid = btn.dataset.tid, keyName = btn.dataset.key, actName = btn.dataset.act;
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault(); e.stopPropagation(); window.SoundFX.ensureContext();
      try { btn.setPointerCapture(e.pointerId); } catch (_) {}
      if (isTouchEditMode) {
        editSelectedId = tid; const stPt = clientToStage(e.clientX, e.clientY); const cfg = touchLayout.buttons[tid];
        dragState = { tid, pointerId: e.pointerId, startStageX: stPt.x, startStageY: stPt.y, origX: cfg.x, origY: cfg.y };
        applyTouchLayout(); return;
      }
      btn.classList.add('pressed');
      if (keyName) { activeTouchPointers.set(e.pointerId, keyName); syncDirectionalKeys(); }
      else if (actName) sendAction(actName);
    });
    btn.addEventListener('pointermove', (e) => {
      if (!isTouchEditMode || !dragState || dragState.pointerId !== e.pointerId || dragState.tid !== tid) return;
      e.preventDefault(); const stPt = clientToStage(e.clientX, e.clientY);
      touchLayout.buttons[tid].x = Number(clamp(dragState.origX + ((stPt.x - dragState.startStageX) / Math.max(1, stageW)) * 100, 4, 96).toFixed(1));
      touchLayout.buttons[tid].y = Number(clamp(dragState.origY + ((stPt.y - dragState.startStageY) / Math.max(1, stageH)) * 100, 12, 92).toFixed(1));
      applyTouchLayout();
    });
    const onPointerEnd = (e) => {
      if (isTouchEditMode) { if (dragState && dragState.pointerId === e.pointerId) { dragState = null; saveTouchLayout(); } return; }
      btn.classList.remove('pressed');
      if (activeTouchPointers.has(e.pointerId)) { activeTouchPointers.delete(e.pointerId); syncDirectionalKeys(); }
    };
    btn.addEventListener('pointerup', onPointerEnd); btn.addEventListener('pointercancel', onPointerEnd);
  });

  // =========================================================================
  // 60FPS RENDER LOOP + CINEMATIC ULTIMATE RENDERERS
  // =========================================================================
  function getFighterPose(f, now) {
    if (f.state === 'dead') return POSES.downed;
    if (f.state === 'stunned') return POSES.stunned;
    if (f.state === 'hitstun') return POSES.hitstun;
    if (f.state === 'parry') return POSES.parry;
    if (f.state === 'dash' || f.state === 'iaidoDash') return POSES.dash;
    if (f.state === 'shoulderCharge') return POSES.shoulder;
    if (f.state === 'iaidoWindup' || f.state === 'blinkWindup') return POSES.iaidoWindup;
    if (f.state === 'blinkSlash') return POSES.slashHeavy;
    if (f.state === 'uppercut') return POSES.slashUp;
    if (f.state === 'roarCast' || f.state === 'teaHeal') return POSES.roar;
    if (f.state === 'slamJump') return POSES.windupHeavy;
    if (f.state === 'slamFall') return POSES.slashHeavy;
    if (f.state === 'whirlwind') return (Math.floor(now * 26) % 2 === 0) ? POSES.slashHeavy : POSES.slashUp;
    if (f.state === 'ultCharge') return POSES.ultCharge;
    if (f.state === 'ultActive') return (Math.floor(now * 26) % 2 === 0) ? POSES.slashHeavy : POSES.slashLight;
    if (f.state === 'windup') return f.attackKind === 'heavy' ? POSES.windupHeavy : POSES.windupLight;
    if (f.state === 'active' || f.state === 'recovery') {
      if (f.attackKind === 'heavy' || f.comboStep === 3) return POSES.slashHeavy;
      if (f.comboStep === 2) return POSES.slashUp;
      return POSES.slashLight;
    }
    if (f.state === 'jump') return POSES.jump;
    if (f.state === 'move') return blendPose(POSES.runA, POSES.runB, (Math.sin(now * 17) + 1) * 0.5);
    return POSES.idle;
  }

  let lastFrameMs = performance.now();

  function frameLoop(nowMs) {
    requestAnimationFrame(frameLoop);
    const rawDt = Math.min(0.05, (nowMs - lastFrameMs) / 1000);
    lastFrameMs = nowMs;
    const now = nowMs / 1000;

    if (fx.hitStop > 0) { fx.hitStop = Math.max(0, fx.hitStop - rawDt); renderWorld(now, 0.002); return; }

    const isKoSlow = serverState && serverState.phase === 'ko' && fx.koLocalTime < 0.42;
    const dt = isKoSlow ? rawDt * 0.42 : rawDt;

    fx.shake *= Math.pow(0.04, rawDt * 3.8); if (fx.shake < 0.3) fx.shake = 0;
    fx.chromatic *= Math.pow(0.04, rawDt * 3.8); if (fx.chromatic < 0.3) fx.chromatic = 0;
    fx.camPunchX *= Math.pow(0.02, rawDt * 4.5); if (Math.abs(fx.camPunchX) < 0.2) fx.camPunchX = 0;
    fx.camPunchY *= Math.pow(0.02, rawDt * 4.5); if (Math.abs(fx.camPunchY) < 0.2) fx.camPunchY = 0;
    fx.hitZoomBoost *= Math.pow(0.04, rawDt * 4.2); if (fx.hitZoomBoost < 0.001) fx.hitZoomBoost = 0;
    fx.redVignette = Math.max(0, fx.redVignette - rawDt * 1.4);
    fx.whiteFlash = Math.max(0, fx.whiteFlash - rawDt * 4.5);
    fx.speedLines = Math.max(0, fx.speedLines - rawDt * 2.0);
    if (fx.impactFrames > 0) fx.impactFrames--;
    if (vis.blue.hitFlash > 0) vis.blue.hitFlash = Math.max(0, vis.blue.hitFlash - rawDt);
    if (vis.red.hitFlash > 0) vis.red.hitFlash = Math.max(0, vis.red.hitFlash - rawDt);

    for (const p of fx.puddles) p.scale += (p.targetScale - p.scale) * Math.min(1, dt * 10);
    for (const ws of fx.wallSplats) if (ws.curDrip < ws.drip) ws.curDrip += dt * 28;

    for (let i = fx.blood.length - 1; i >= 0; i--) {
      const b = fx.blood[i]; b.vy += 1280 * dt; b.vx *= Math.pow(0.985, dt * 30); b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt * 0.85;
      if (b.stickWall && b.y > 685 && b.y < 900 && b.x > 200 && b.x < 4080 && b.life < 0.72) {
        if (fx.wallSplats.length < 160) fx.wallSplats.push({ x: b.x, y: b.y, r: Math.min(11, b.r * (0.65 + Math.random() * 0.7)), drip: 14 + Math.random() * 42, curDrip: 0 });
        fx.blood.splice(i, 1); continue;
      }
      if (b.y >= GROUND_Y + 4) {
        if (fx.puddles.length < 180) fx.puddles.push({ x: b.x, y: GROUND_Y + 2 + (Math.random() - 0.5) * 14, rx: b.r * 2.1, ry: b.r * 0.45, scale: 0.4, targetScale: 1.0 });
        fx.blood.splice(i, 1); continue;
      }
      if (b.life <= 0) fx.blood.splice(i, 1);
    }
    for (let i = fx.dust.length - 1; i >= 0; i--) { const d = fx.dust[i]; d.x += d.vx * dt; d.y += d.vy * dt; d.r += dt * 16; d.life -= dt; if (d.life <= 0) fx.dust.splice(i, 1); }
    for (let i = fx.debris.length - 1; i >= 0; i--) { const d = fx.debris[i]; d.vy += 1550 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.rot += d.vrot * dt; d.life -= dt; if (d.y > GROUND_Y) { d.y = GROUND_Y; d.vy *= -0.35; d.vx *= 0.6; } if (d.life <= 0) fx.debris.splice(i, 1); }
    for (let i = fx.embers.length - 1; i >= 0; i--) { const e = fx.embers[i]; e.x += e.vx * dt; e.y += e.vy * dt; e.life -= dt; if (e.life <= 0) fx.embers.splice(i, 1); }
    for (let i = fx.boba.length - 1; i >= 0; i--) { const p = fx.boba[i]; p.vy += 1150 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; if (p.y > GROUND_Y) { p.y = GROUND_Y; p.vy *= -0.45; p.vx *= 0.7; } if (p.life <= 0) fx.boba.splice(i, 1); }
    for (let i = fx.healParts.length - 1; i >= 0; i--) { const h = fx.healParts[i]; h.y += h.vy * dt; h.life -= dt; if (h.life <= 0) fx.healParts.splice(i, 1); }
    for (let i = fx.sparks.length - 1; i >= 0; i--) { const s = fx.sparks[i]; s.vy += 900 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; if (s.life <= 0) fx.sparks.splice(i, 1); }
    for (let i = fx.shockwaves.length - 1; i >= 0; i--) { const s = fx.shockwaves[i]; s.life -= dt * 3.4; s.r = lerp(16, s.maxR, 1 - Math.max(0, s.life)); if (s.life <= 0) fx.shockwaves.splice(i, 1); }
    for (let i = fx.fireRings.length - 1; i >= 0; i--) { const s = fx.fireRings[i]; s.life -= dt; s.r = lerp(24, s.maxR, 1 - clamp(s.life / s.maxLife, 0, 1)); if (s.life <= 0) fx.fireRings.splice(i, 1); }
    for (let i = fx.slashArcs.length - 1; i >= 0; i--) { fx.slashArcs[i].life -= dt; if (fx.slashArcs[i].life <= 0) fx.slashArcs.splice(i, 1); }
    for (let i = fx.iaidoBeams.length - 1; i >= 0; i--) { fx.iaidoBeams[i].life -= dt; if (fx.iaidoBeams[i].life <= 0) fx.iaidoBeams.splice(i, 1); }
    for (let i = fx.impactStars.length - 1; i >= 0; i--) { fx.impactStars[i].life -= dt; if (fx.impactStars[i].life <= 0) fx.impactStars.splice(i, 1); }
    for (let i = fx.seismicPillars.length - 1; i >= 0; i--) { fx.seismicPillars[i].life -= dt; if (fx.seismicPillars[i].life <= 0) fx.seismicPillars.splice(i, 1); }
    for (let i = fx.judgmentCuts.length - 1; i >= 0; i--) { fx.judgmentCuts[i].life -= dt; if (fx.judgmentCuts[i].life <= 0) fx.judgmentCuts.splice(i, 1); }
    for (let i = fx.shadowLines.length - 1; i >= 0; i--) { fx.shadowLines[i].life -= dt; if (fx.shadowLines[i].life <= 0) fx.shadowLines.splice(i, 1); }
    for (let i = fx.teaGeysers.length - 1; i >= 0; i--) { fx.teaGeysers[i].life -= dt; if (fx.teaGeysers[i].life <= 0) fx.teaGeysers.splice(i, 1); }
    for (let i = fx.smoke.length - 1; i >= 0; i--) { const sm = fx.smoke[i]; sm.x += sm.vx * dt; sm.y += sm.vy * dt; sm.r += dt * 26; sm.life -= dt; if (sm.life <= 0) fx.smoke.splice(i, 1); }
    for (let i = fx.texts.length - 1; i >= 0; i--) { const ft = fx.texts[i]; ft.y += ft.vy * dt; ft.vy *= Math.pow(0.9, dt * 30); ft.life -= dt; if (ft.life <= 0) fx.texts.splice(i, 1); }
    for (let i = fx.afterimages.length - 1; i >= 0; i--) { fx.afterimages[i].alpha -= dt * 4.2; if (fx.afterimages[i].alpha <= 0) fx.afterimages.splice(i, 1); }
    for (const cup of fx.flyingCups) { if (!cup.landed) { cup.vy += 1200 * dt; cup.x += cup.vx * dt; cup.y += cup.vy * dt; cup.rot += cup.vrot * dt; if (cup.y >= GROUND_Y - 6) { cup.y = GROUND_Y - 6; cup.landed = true; cup.rot = Math.PI * 0.48; } } }

    renderWorld(now, dt);
  }

  function updateFighterVisualPositions(st, dt) {
    for (const side of ['blue', 'red']) {
      const f = st.fighters[side], vf = vis[side];
      const hs = CHARACTERS[f.hero] || CHARACTERS.blade;
      const isLocal = side === mySide && st.phase === 'fight';
      const freeMove = ['idle', 'move', 'jump'].includes(f.state);
      if (isLocal && freeMove) {
        let dir = 0; if (keys.left) dir -= 1; if (keys.right) dir += 1;
        const spd = MOVE_SPEED * hs.speedMult * (f.speedBuff ? 1.28 : 1.0) * (f.slowed ? 0.56 : 1.0);
        vf.x = clamp(vf.x + dir * spd * dt, ARENA_MIN_X, ARENA_MAX_X);
        if (keys.jump && vf.y >= GROUND_Y - 2) { vf.vy = (f.slowed ? JUMP_VY * 0.85 : JUMP_VY) * (f.hero === 'ninja' ? 1.03 : 1.0); vf.y = GROUND_Y - 3; }
        if (vf.y < GROUND_Y) { vf.vy += GRAVITY * dt; vf.y = Math.min(GROUND_Y, vf.y + vf.vy * dt); if (vf.y >= GROUND_Y) vf.vy = 0; }
        const errX = f.x - vf.x, errY = f.y - vf.y;
        if (Math.abs(errX) > 120) vf.x = f.x; else vf.x += errX * Math.min(1, dt * (dir !== 0 ? 11 : 19));
        if (Math.abs(errY) > 120) { vf.y = f.y; vf.vy = f.vy; } else vf.y += errY * Math.min(1, dt * 16);
      } else {
        vf.x += f.vx * dt * 0.35; vf.y += f.vy * dt * 0.35;
        const blend = Math.min(1, dt * 28);
        vf.x = lerp(vf.x, f.x, blend); vf.y = Math.min(GROUND_Y, lerp(vf.y, f.y, blend)); vf.vy = f.vy;
      }
      vf.hpLag += (f.hp - vf.hpLag) * Math.min(1, dt * 7);
      if (f.spin) vf.spinAngle += dt * 28; else vf.spinAngle = 0;
    }
  }

  function renderWorld(now, dt) {
    const bass = window.SoundFX.getBassEnergy();

    if (!serverState || !serverState.fighters) {
      ctx.save(); ctx.fillStyle = '#0e121a'; ctx.fillRect(0, 0, W, H);
      ctx.translate(W / 2, H / 2); ctx.scale(0.90, 0.90); ctx.translate(-2406, -592);
      ctx.drawImage(backdrop, 0, 0);
      window.drawMilkTeaStand(ctx, 1265, GROUND_Y, 0, false);
      ctx.restore();
      return;
    }

    const st = serverState;
    const bf = st.fighters.blue, rf = st.fighters.red;
    updateFighterVisualPositions(st, dt);

    for (const [side, f] of [['blue', bf], ['red', rf]]) {
      if (['dash', 'ultActive', 'shoulderCharge', 'uppercut', 'blinkSlash'].includes(f.state) || f.speedBuff) {
        if (!f.speedBuff || Math.floor(now * 24) % 2 === 0) {
          const hs = CHARACTERS[f.hero] || CHARACTERS.blade;
          fx.afterimages.push({ x: vis[side].x, y: vis[side].y, facing: f.facing, weapon: f.weapon, scale: hs.scale, pose: getFighterPose(f, now), color: f.state === 'ultActive' ? '#ffbe2e' : (f.speedBuff ? '#38bdf8' : hs.accent), alpha: f.speedBuff ? 0.25 : 0.48 });
        }
      }
    }

    if (st.phase === 'ko') {
      fx.koLocalTime += dt;
      if (fx.koLocalTime >= 1.2 && fx.koLocalTime < 6.8) {
        const step = Math.floor((fx.koLocalTime - 1.2) / 0.48);
        if (step !== fx.sirenStep) { fx.sirenStep = step; window.SoundFX.playSirenPulse(step % 2 === 0); }
      }
      if (fx.koLocalTime >= 5.6 && rematchBar.classList.contains('hidden') && !isTouchEditMode) {
        rematchBar.classList.remove('hidden');
        rematchInfo.textContent = `🏆 ${st.fighters[st.winner].name} 获胜！对手已由120拉走住院！`;
      }
      if (fx.koLocalTime >= 6.2 && !fx.stampPlayed) { fx.stampPlayed = true; fx.shake = 22; window.SoundFX.playStamp(); }
    }

    // Dynamic Wide-Street Camera (tracks 4320px smoothly from close duel zoom 1.25 down to wide 0.68!)
    let targetCamX = 2406, targetCamY = 592, targetZoom = 0.92;
    if (st.phase === 'fight') {
      const midX = (vis.blue.x + vis.red.x) * 0.5;
      const dist = Math.abs(vis.blue.x - vis.red.x);
      targetZoom = clamp(1.26 - (dist / 2200) * 0.56, 0.68, 1.24);
      if (bf.state === 'ultCharge' || rf.state === 'ultCharge') targetZoom = Math.max(targetZoom, 1.15);
      const halfVisW = (W / 2) / targetZoom;
      targetCamX = clamp(midX, halfVisW + 18, WORLD_W - halfVisW - 18);
      targetCamY = lerp(585, 725, clamp((targetZoom - 0.68) / 0.56, 0, 1));
    } else if (st.phase === 'ko') {
      const loserSide = st.winner === 'blue' ? 'red' : 'blue';
      targetZoom = fx.koLocalTime < 1.35 ? 1.16 : 0.88;
      const halfVisW = (W / 2) / targetZoom;
      targetCamX = clamp(vis[loserSide].x + (fx.koLocalTime >= 1.8 ? 220 : 0), halfVisW + 18, WORLD_W - halfVisW - 18);
      targetCamY = fx.koLocalTime < 1.35 ? 700 : 615;
    }

    fx.camX += (targetCamX - fx.camX) * Math.min(1, dt * 8.5);
    fx.camY += (targetCamY - fx.camY) * Math.min(1, dt * 8.5);
    fx.camZoom += (targetZoom - fx.camZoom) * Math.min(1, dt * 8.5);

    const sx = (Math.random() - 0.5) * 2 * fx.shake + fx.camPunchX;
    const sy = (Math.random() - 0.5) * 2 * fx.shake + fx.camPunchY;
    const zoom = fx.camZoom + bass * 0.020 + fx.hitZoomBoost;

    ctx.save();
    ctx.fillStyle = '#0f131b'; ctx.fillRect(0, 0, W, H);

    // ===== WORLD SPACE =====
    ctx.save();
    ctx.translate(W / 2 + sx, H / 2 + sy); ctx.scale(zoom, zoom); ctx.translate(-fx.camX, -fx.camY);

    ctx.drawImage(backdrop, 0, 0);

    // CINEMATIC ULTIMATE WORLD DOMAIN BACKDROP (5 Unique Domains!)
    if (fx.ultDomain && now < fx.ultDomain.end) {
      drawUltDomainWorld(ctx, fx.ultDomain, st, now);
    }

    for (const cr of fx.glassCracks) {
      ctx.save(); ctx.strokeStyle = 'rgba(235, 248, 255, 0.72)'; ctx.lineWidth = 2.5;
      for (const r of cr.rays) { ctx.beginPath(); ctx.moveTo(cr.x, cr.y); ctx.lineTo(cr.x + r.dx, cr.y + r.dy); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(cr.x, cr.y, 12, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }

    for (const ws of fx.wallSplats) {
      ctx.fillStyle = 'rgba(185, 8, 24, 0.85)'; ctx.beginPath(); ctx.arc(ws.x, ws.y, ws.r, 0, Math.PI * 2); ctx.fill();
      if (ws.curDrip > 1) { ctx.strokeStyle = 'rgba(185, 8, 24, 0.82)'; ctx.lineWidth = Math.max(1.8, ws.r * 0.38); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ws.x, ws.y); ctx.lineTo(ws.x, ws.y + ws.curDrip); ctx.stroke(); }
    }
    for (const p of fx.puddles) {
      ctx.fillStyle = 'rgba(175, 6, 20, 0.86)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.rx * p.scale, p.ry * p.scale, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(235, 22, 42, 0.52)'; ctx.beginPath(); ctx.ellipse(p.x - p.rx * 0.2 * p.scale, p.y - p.ry * 0.15 * p.scale, p.rx * 0.45 * p.scale, p.ry * 0.42 * p.scale, 0, 0, Math.PI * 2); ctx.fill();
    }

    window.drawMilkTeaStand(ctx, st.stand.x, st.stand.y, st.stand.rot, st.stand.hit);

    for (const cup of fx.flyingCups) {
      ctx.save(); ctx.translate(cup.x, cup.y); ctx.rotate(cup.rot);
      if (cup.landed) { ctx.fillStyle = 'rgba(232,184,118,0.72)'; ctx.beginPath(); ctx.ellipse(16, 4, 28, 7, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#fff9ea'; ctx.strokeStyle = '#0f7a57'; ctx.lineWidth = 2.5;
      ctx.fillRect(-8, -14, 16, 24); ctx.strokeRect(-8, -14, 16, 24);
      ctx.fillStyle = '#0f7a57'; ctx.fillRect(-7, -6, 14, 7); ctx.restore();
    }

    // All Active Street Supply Pickups (from any of the 5 shops!)
    for (const pk of st.pickups) {
      window.drawShopPickup(ctx, pk.kind, pk.x, pk.y, now);
    }

    // Tea Rain Geysers & Seismic Volcano Pillars
    for (const tg of fx.teaGeysers) {
      const a = clamp(tg.life / tg.maxLife, 0, 1);
      ctx.save(); ctx.globalAlpha = a * 0.85;
      const g = ctx.createLinearGradient(tg.x - tg.w / 2, tg.y, tg.x + tg.w / 2, tg.y);
      g.addColorStop(0, 'rgba(60,224,140,0)'); g.addColorStop(0.5, '#f2c166'); g.addColorStop(1, 'rgba(60,224,140,0)');
      ctx.fillStyle = g; ctx.fillRect(tg.x - tg.w / 2, tg.y - tg.h * (1.15 - a * 0.25), tg.w, tg.h);
      ctx.fillStyle = '#fff9e6'; ctx.fillRect(tg.x - tg.w * 0.18, tg.y - tg.h * 0.9, tg.w * 0.36, tg.h * 0.9);
      ctx.restore();
    }
    for (const sp of fx.seismicPillars) {
      const a = clamp(sp.life / sp.maxLife, 0, 1);
      ctx.save(); ctx.globalAlpha = a * 0.94;
      const g = ctx.createLinearGradient(sp.x - sp.w / 2, sp.y, sp.x + sp.w / 2, sp.y);
      g.addColorStop(0, 'rgba(255,20,35,0)'); g.addColorStop(0.5, sp.color); g.addColorStop(1, 'rgba(255,20,35,0)');
      ctx.fillStyle = g; ctx.fillRect(sp.x - sp.w / 2, sp.y - sp.h * (1.2 - a * 0.28), sp.w, sp.h);
      ctx.fillStyle = '#fff8cf'; ctx.fillRect(sp.x - sp.w * 0.20, sp.y - sp.h * 0.96, sp.w * 0.40, sp.h * 0.96);
      ctx.restore();
    }

    drawBystanders(ctx, st, now);

    for (const d of fx.dust) { const a = clamp(d.life / d.maxLife, 0, 1); ctx.fillStyle = `rgba(225,220,208,${a * 0.55})`; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill(); }
    for (const d of fx.debris) { ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.rot); ctx.fillStyle = d.color; ctx.fillRect(-d.sz / 2, -d.sz / 2, d.sz, d.sz * 0.75); ctx.restore(); }
    for (const e of fx.embers) { const a = clamp(e.life / e.maxLife, 0, 1); ctx.fillStyle = e.color; ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }

    for (const ai of fx.afterimages) {
      window.drawStickman(ctx, { x: ai.x, y: ai.y, facing: ai.facing, weapon: ai.weapon, scale: ai.scale || 1.08, ...ai.pose }, { color: ai.color, alpha: ai.alpha, isAfterimage: true });
    }

    // Fighters
    const loserSide = st.phase === 'ko' ? (st.winner === 'blue' ? 'red' : 'blue') : null;
    const winnerSide = st.phase === 'ko' ? st.winner : null;
    for (const side of ['red', 'blue']) {
      const f = st.fighters[side], vf = vis[side], isBlue = side === 'blue';
      const hs = CHARACTERS[f.hero] || CHARACTERS.blade;
      if (side === loserSide && fx.koLocalTime >= 3.55) continue;

      let drawX = vf.x, drawY = vf.y, drawFacing = f.facing;
      let pose = getFighterPose(f, now), bodyRot = 0;
      let face = f.state === 'stunned' ? 'dizzy' : (f.state === 'hitstun' ? 'shock' : 'angry');
      let bubble = f.taunt;

      if (side === loserSide) {
        bodyRot = -Math.PI * 0.49 * easeOutCubic(clamp(fx.koLocalTime / 0.35, 0, 1));
        pose = POSES.downed; face = 'dizzy'; drawY = Math.min(GROUND_Y + 4, vf.y);
      } else if (side === winnerSide) {
        if (fx.koLocalTime < 1.35) { pose = POSES.victoryFlick; bubble = '月半龙大厦门口，还有谁?'; }
        else {
          const rp = clamp((fx.koLocalTime - 1.35) / 0.95, 0, 1);
          drawX = lerp(fx.winnerFledX, Math.max(80, fx.winnerFledX - 880), rp); drawFacing = -1;
          pose = blendPose(POSES.panicA, POSES.panicB, (Math.sin(now * 28) + 1) * 0.5);
          face = 'shock'; bubble = rp < 0.8 ? '卧槽120来了! 溜了溜了!!' : '';
          if (rp >= 0.98) continue;
        }
      }

      // Buff / Rage / Low-HP Glowing Auras
      if (st.phase === 'fight' && (f.rage >= 100 || f.dmgBuff || f.speedBuff || f.hp <= f.maxHp * 0.30)) {
        const auraCol = f.dmgBuff ? 'rgba(255, 72, 30, 0.48)' : (f.speedBuff ? 'rgba(56, 195, 255, 0.44)' : (f.rage >= 100 ? 'rgba(255, 195, 40, 0.44)' : 'rgba(255, 30, 50, 0.35)'));
        const ag = ctx.createRadialGradient(drawX, drawY - 95, 10, drawX, drawY - 95, 98 + Math.sin(now * 16) * 14);
        ag.addColorStop(0, auraCol); ag.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(drawX, drawY - 95, 112, 0, Math.PI * 2); ctx.fill();
      }

      if (f.state === 'parry') {
        ctx.save(); ctx.strokeStyle = isBlue ? '#6ef2ff' : '#ffcf5c'; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.arc(drawX + drawFacing * 36, drawY - 102, 68, drawFacing > 0 ? -1.1 : Math.PI - 1.1, drawFacing > 0 ? 1.1 : Math.PI + 1.1); ctx.stroke(); ctx.restore();
      }

      window.drawStickman(ctx, {
        x: drawX, y: drawY, facing: drawFacing,
        weapon: f.state === 'dead' ? 'none' : f.weapon, weaponSpin: vf.spinAngle,
        bodyRot, scale: hs.scale, ...pose,
      }, {
        color: '#101218', heroId: f.hero, hitFlash: vf.hitFlash > 0, superArmor: f.armored,
        rimColor: f.dmgBuff ? 'rgba(255, 92, 42, 0.90)' : (f.speedBuff ? 'rgba(56, 195, 255, 0.88)' : (f.slowed ? 'rgba(245, 195, 85, 0.85)' : (isBlue ? 'rgba(60, 190, 255, 0.52)' : 'rgba(255, 65, 80, 0.52)'))),
        headbandColor: isBlue ? '#1fb6ff' : '#ff2438',
        bloodLevel: f.bloodLevel, face, eyeGlow: isBlue ? '#5ce6ff' : '#ff3b3b', tailPhase: isBlue ? 0 : 1.5, time: now,
      });

      if (st.phase === 'fight' || st.phase === 'countdown') {
        const tagY = drawY - 196 * (hs.scale / 1.08);
        ctx.save(); ctx.font = '900 20px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center';
        const buffs = [];
        if (f.dmgBuff) buffs.push('🍢爆辣+30%');
        if (f.armored) buffs.push('🛡️霸体');
        if (f.speedBuff) buffs.push('☕极速');
        if (f.slowed) buffs.push('🧋减速');
        if (buffs.length > 0) { ctx.fillStyle = '#ffe066'; ctx.fillText(buffs.join(' '), drawX, tagY - 46); }
        if (side === mySide) { ctx.fillStyle = '#ffe570'; ctx.fillText(`▼ 你 · ${hs.icon}${hs.name}`, drawX, tagY - 22); }
        ctx.fillStyle = isBlue ? '#6ed0ff' : '#ff7580'; ctx.strokeStyle = '#0c0f15'; ctx.lineWidth = 4;
        ctx.strokeText(f.name, drawX, tagY); ctx.fillText(f.name, drawX, tagY);
        const sw = 72, sh = 6;
        ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(drawX - sw / 2, tagY + 8, sw, sh);
        ctx.fillStyle = '#ffd166'; ctx.fillRect(drawX - sw / 2, tagY + 8, sw * (f.stamina / 100), sh);
        ctx.restore();
      }
      if (bubble) window.drawSpeechBubble(ctx, drawX, drawY - 228, bubble, { fontSize: 23, border: isBlue ? '#1473cc' : '#d91e2e' });
    }

    // Projectiles + Golden Ground Target Reticles under falling Tea Rain!
    for (const pr of st.projectiles) {
      if (pr.kind === 2) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 225, 95, 0.85)'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(pr.x, GROUND_Y + 2, 46, 11, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = 'rgba(255, 190, 40, 0.25)'; ctx.fill();
        ctx.restore();
      }
      ctx.save(); ctx.translate(pr.x, pr.y); ctx.rotate(pr.rot);
      if (pr.kind === 1) {
        ctx.fillStyle = '#e879f9'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; ctx.lineTo(Math.cos(a) * 24, Math.sin(a) * 24); ctx.lineTo(Math.cos(a + 0.45) * 7, Math.sin(a + 0.45) * 7); }
        ctx.closePath(); ctx.fill(); ctx.stroke();
      } else {
        const sc = pr.kind === 2 ? 1.6 : 1.0; ctx.scale(sc, sc);
        ctx.fillStyle = '#fff9ea'; ctx.strokeStyle = '#0f7a57'; ctx.lineWidth = 3;
        ctx.fillRect(-12, -18, 24, 34); ctx.strokeRect(-12, -18, 24, 34);
        ctx.fillStyle = '#0f7a57'; ctx.fillRect(-11, -8, 22, 10);
        ctx.fillStyle = '#241814'; ctx.beginPath(); ctx.arc(-5, 9, 3.2, 0, Math.PI * 2); ctx.arc(4, 10, 3.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // Shadow Prison Electric Magenta Slash Beams + Iaido Beams
    for (const sl of fx.shadowLines) {
      const a = clamp(sl.life / sl.maxLife, 0, 1);
      ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round';
      ctx.strokeStyle = sl.color; ctx.lineWidth = sl.width * a;
      ctx.beginPath(); ctx.moveTo(sl.x1, sl.y1); ctx.lineTo(sl.x2, sl.y2); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = sl.width * 0.34 * a;
      ctx.beginPath(); ctx.moveTo(sl.x1, sl.y1); ctx.lineTo(sl.x2, sl.y2); ctx.stroke();
      ctx.restore();
    }
    for (const bm of fx.iaidoBeams) {
      const a = clamp(bm.life / bm.maxLife, 0, 1);
      ctx.save(); ctx.globalAlpha = a;
      ctx.strokeStyle = bm.color; ctx.lineWidth = 34 * a; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bm.x1, bm.y); ctx.lineTo(bm.x2, bm.y); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 12 * a;
      ctx.beginPath(); ctx.moveTo(bm.x1, bm.y); ctx.lineTo(bm.x2, bm.y); ctx.stroke();
      ctx.strokeStyle = '#fff8b0'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(bm.x1, bm.y);
      for (let k = 1; k < 7; k++) ctx.lineTo(lerp(bm.x1, bm.x2, k / 7), bm.y + (Math.random() - 0.5) * 48);
      ctx.lineTo(bm.x2, bm.y); ctx.stroke(); ctx.restore();
    }

    // 120 AMBULANCE RESCUE FINALE (scales cleanly to full 4320px street!)
    if (st.phase === 'ko' && fx.koLocalTime >= 1.8) {
      const kt = fx.koLocalTime;
      const loserX = clamp(vis[loserSide].x, 420, WORLD_W - 680);
      const parkX = clamp(loserX + 520, 960, WORLD_W - 220);
      let ambX = parkX, ambDoor = 0, ambPitch = 0, ambWheel = 0;

      if (kt < 2.55) {
        const p = easeOutCubic((kt - 1.8) / 0.75);
        ambX = lerp(parkX - 1650, parkX, p); ambWheel = p * 22; ambPitch = Math.sin(p * Math.PI) * 0.045;
        if (p > 0.45 && now - fx.lastAmbSmoke > 0.06) { fx.lastAmbSmoke = now; spawnSmoke(ambX - 135, 1072, 4, -180); }
      } else if (kt < 4.55) {
        ambX = parkX; ambDoor = easeOutCubic((kt - 2.55) / 0.25);
        const doorX = parkX - 235;
        let sxPos, syPos, carrying = false, pFace = -1;
        if (kt < 3.55) { const p = easeOutCubic((kt - 2.55) / 1.0); sxPos = lerp(doorX, loserX, p); syPos = lerp(1035, GROUND_Y + 6, p); }
        else { const p = easeInOutQuad((kt - 3.55) / 1.0); sxPos = lerp(loserX, doorX + 20, p); syPos = lerp(GROUND_Y + 6, 1045, p); carrying = true; pFace = 1; }
        const walkP = blendPose(POSES.runA, POSES.runB, (Math.sin(now * 16) + 1) * 0.5);
        window.drawStickman(ctx, { x: sxPos - 90, y: syPos, facing: pFace, scale: 0.98, ...walkP }, { color: '#1b222c', isParamedic: true, time: now });
        if (carrying) {
          window.drawStretcherWithVictim(ctx, sxPos, syPos, { time: now });
          if (kt < 4.4) window.drawSpeechBubble(ctx, sxPos, syPos - 152, '兄弟挺住! 马上送去骨科!!', { fontSize: 24, bg: '#eef8ff', border: '#1462c4' });
        }
        window.drawStickman(ctx, { x: sxPos + 90, y: syPos, facing: pFace, scale: 0.98, ...walkP }, { color: '#1b222c', isParamedic: true, time: now });
      } else if (kt < 5.0) {
        ambX = parkX; ambDoor = Math.max(0, 1 - (kt - 4.55) / 0.16);
      } else if (kt < 5.35) {
        const p = (kt - 5.0) / 0.35; ambX = parkX - Math.sin(p * Math.PI) * 16; ambPitch = -0.055 * Math.sin(p * Math.PI);
        if (now - fx.lastAmbSmoke > 0.06) { fx.lastAmbSmoke = now; spawnSmoke(ambX - 220, 1060, 5, -280); }
      } else {
        const p = clamp((kt - 5.35) / 1.35, 0, 1); ambX = lerp(parkX, parkX + 1850, p * p); ambWheel = (kt - 5.35) * 32; ambPitch = -0.05 * (1 - p);
        if (now - fx.lastAmbSmoke > 0.05) { fx.lastAmbSmoke = now; spawnSmoke(ambX - 220, 1060, 5, -360); }
      }
      window.drawAmbulance120(ctx, ambX, 1085, { scale: 1.05, doorOpen: ambDoor, bounce: Math.sin(now * 28) * (kt >= 5.0 ? 3.5 : 1.5), pitch: ambPitch, wheelAngle: ambWheel, sirenPhase: Math.max(0, fx.sirenStep) });
    }

    // Arcs, Fire Rings, Impact Stars, Shockwaves, Blood, Boba, Heal, Sparks, Smoke, Floating Texts
    for (const sa of fx.slashArcs) {
      const a = clamp(sa.life / sa.maxLife, 0, 1);
      ctx.save(); ctx.translate(sa.x, sa.y); ctx.strokeStyle = sa.color; ctx.globalAlpha = a * 0.88; ctx.lineWidth = sa.width * a; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, 0, sa.r, sa.startA, sa.endA); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.globalAlpha = a; ctx.lineWidth = sa.width * 0.38 * a;
      ctx.beginPath(); ctx.arc(0, 0, sa.r + 3, sa.startA + 0.08, sa.endA - 0.08); ctx.stroke(); ctx.restore();
    }
    for (const fr of fx.fireRings) {
      const a = clamp(fr.life / fr.maxLife, 0, 1);
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = fr.color; ctx.lineWidth = 18 * a;
      ctx.beginPath(); ctx.arc(fr.x, fr.y, fr.r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#fff5b8'; ctx.lineWidth = 6 * a; ctx.beginPath(); ctx.arc(fr.x, fr.y, fr.r * 0.92, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    for (const is of fx.impactStars) {
      const a = clamp(is.life / is.maxLife, 0, 1), sz = is.size * (1.25 - a * 0.35);
      ctx.save(); ctx.translate(is.x, is.y); ctx.rotate(is.angle); ctx.globalAlpha = a; ctx.fillStyle = is.color;
      ctx.beginPath(); ctx.moveTo(-sz, 0); ctx.lineTo(-sz * 0.14, -sz * 0.14); ctx.lineTo(0, -sz * 0.85); ctx.lineTo(sz * 0.14, -sz * 0.14); ctx.lineTo(sz, 0); ctx.lineTo(sz * 0.14, sz * 0.14); ctx.lineTo(0, sz * 0.85); ctx.lineTo(-sz * 0.14, sz * 0.14); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    for (const sw of fx.shockwaves) { ctx.save(); ctx.globalAlpha = clamp(sw.life, 0, 1); ctx.strokeStyle = sw.color; ctx.lineWidth = sw.width * sw.life; ctx.beginPath(); ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
    for (const bp of fx.blood) { ctx.fillStyle = bp.bright ? '#ff1930' : '#b80618'; const ang = Math.atan2(bp.vy, bp.vx); const stt = Math.min(2.6, 1 + Math.hypot(bp.vx, bp.vy) / 520); ctx.beginPath(); ctx.ellipse(bp.x, bp.y, bp.r * stt, bp.r * 0.72, ang, 0, Math.PI * 2); ctx.fill(); }
    for (const bo of fx.boba) { ctx.fillStyle = bo.pearl ? '#211510' : '#f2c166'; ctx.beginPath(); ctx.arc(bo.x, bo.y, bo.r, 0, Math.PI * 2); ctx.fill(); }
    for (const hp of fx.healParts) { const a = clamp(hp.life / hp.maxLife, 0, 1); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#52ff94'; ctx.fillRect(hp.x - hp.size * 0.2, hp.y - hp.size * 0.6, hp.size * 0.4, hp.size * 1.2); ctx.fillRect(hp.x - hp.size * 0.6, hp.y - hp.size * 0.2, hp.size * 1.2, hp.size * 0.4); ctx.restore(); }
    for (const sp of fx.sparks) { const a = clamp(sp.life / sp.maxLife, 0, 1); const ang = Math.atan2(sp.vy, sp.vx); ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = sp.color; ctx.lineWidth = 4.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sp.x, sp.y); ctx.lineTo(sp.x - Math.cos(ang) * sp.len, sp.y - Math.sin(ang) * sp.len); ctx.stroke(); ctx.restore(); }
    for (const sm of fx.smoke) { const a = clamp(sm.life / sm.maxLife, 0, 1); ctx.fillStyle = `rgba(230,235,242,${a * 0.62})`; ctx.beginPath(); ctx.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2); ctx.fill(); }
    for (const ft of fx.texts) { const a = clamp(ft.life / ft.maxLife, 0, 1); ctx.save(); ctx.globalAlpha = a; ctx.font = `900 ${ft.size}px Impact, "Microsoft YaHei", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 8; ctx.strokeStyle = '#120305'; ctx.strokeText(ft.text, ft.x, ft.y); ctx.fillStyle = ft.color; ctx.fillText(ft.text, ft.x, ft.y); ctx.restore(); }

    ctx.restore(); // End world space

    // ===== SCREEN SPACE CINEMATIC FX =====
    if (fx.speedLines > 0.05) {
      ctx.save(); ctx.globalAlpha = fx.speedLines * 0.55; ctx.strokeStyle = fx.speedLinesColor; ctx.lineWidth = 3;
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * Math.PI * 2 + now * 3;
        ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(a) * 520, H / 2 + Math.sin(a) * 320);
        ctx.lineTo(W / 2 + Math.cos(a) * 1200, H / 2 + Math.sin(a) * 850); ctx.stroke();
      }
      ctx.restore();
    }

    // Screen-Wide Judgment Cut Laser Slits (月半剑圣!)
    for (const jc of fx.judgmentCuts) {
      const a = clamp(jc.life / jc.maxLife, 0, 1);
      ctx.save(); ctx.translate(jc.cx, jc.cy); ctx.rotate(jc.ang); ctx.globalAlpha = a;
      ctx.strokeStyle = jc.color; ctx.lineWidth = jc.width * a;
      ctx.beginPath(); ctx.moveTo(-1400, 0); ctx.lineTo(1400, 0); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = jc.width * 0.42 * a;
      ctx.beginPath(); ctx.moveTo(-1400, 0); ctx.lineTo(1400, 0); ctx.stroke();
      ctx.restore();
    }

    if (st.phase === 'ko' && fx.koLocalTime >= 1.2 && fx.koLocalTime < 6.8) {
      const isRed = fx.sirenStep % 2 === 0;
      const g = ctx.createRadialGradient(isRed ? W * 0.25 : W * 0.75, H * 0.25, 60, isRed ? W * 0.25 : W * 0.75, H * 0.35, W * 0.85);
      g.addColorStop(0, isRed ? 'rgba(255,30,45,0.28)' : 'rgba(25,130,255,0.28)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }

    if (fx.ultCutIn && now < fx.ultCutIn.end) drawUltCutIn(ctx, fx.ultCutIn, now);
    if (fx.kanjiFinale && now < fx.kanjiFinale.end) drawKanjiFinale(ctx, fx.kanjiFinale, now);

    if (fx.impactFrames > 0) {
      ctx.save(); ctx.fillStyle = fx.impactFrames % 2 === 1 ? 'rgba(255,22,38,0.72)' : 'rgba(8,6,12,0.82)'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = fx.impactFrames % 2 === 1 ? '#0a0a0e' : '#ffffff'; ctx.lineWidth = 42;
      ctx.beginPath(); ctx.moveTo(W * 0.14, H * 0.12); ctx.lineTo(W * 0.86, H * 0.88); ctx.moveTo(W * 0.86, H * 0.12); ctx.lineTo(W * 0.14, H * 0.88); ctx.stroke(); ctx.restore();
    }
    if (fx.whiteFlash > 0.01) { ctx.fillStyle = `rgba(255,250,240,${fx.whiteFlash * 0.7})`; ctx.fillRect(0, 0, W, H); }

    drawLiveCFHUD(ctx, st, now, bass, zoom);
    if (st.phase === 'ko' && fx.koLocalTime >= 5.55) drawSettlementCard(ctx, st, fx.koLocalTime - 5.55);

    ctx.restore();
  }

  // =========================================================================
  // 5 UNIQUE CINEMATIC ULTIMATE DOMAIN & CUT-IN RENDERERS
  // =========================================================================
  function drawUltDomainWorld(ctx, dom, st, now) {
    const dt = now - dom.start;
    const fade = Math.min(1, dt / 0.15) * clamp((dom.end - now) / 0.25, 0, 1);
    const caster = st.fighters[dom.side];
    const cx = vis[dom.side] ? vis[dom.side].x : dom.originX;
    const oppSide = dom.side === 'blue' ? 'red' : 'blue';
    const tx = vis[oppSide] ? vis[oppSide].x : dom.targetX;

    ctx.save();
    ctx.globalAlpha = fade;

    if (dom.hero === 'blade') {
      // 1. 月半万刃斩 — Indigo Sword Domain + 18 Floating Spectral Katana Blades!
      ctx.fillStyle = 'rgba(4, 12, 32, 0.72)'; ctx.fillRect(0, 0, WORLD_W, 1350);
      for (let i = 0; i < 18; i++) {
        const ang = -Math.PI * 0.92 + (i / 17) * Math.PI * 0.84;
        const rad = 320 + (i % 2) * 85;
        const sx = cx + Math.cos(ang) * rad;
        const sy = GROUND_Y - 140 + Math.sin(ang) * rad * 0.78 + Math.sin(now * 9 + i) * 14;
        const aim = Math.atan2((GROUND_Y - 95) - sy, tx - sx);
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(aim);
        ctx.shadowColor = '#4fc3ff'; ctx.shadowBlur = 18;
        ctx.fillStyle = i % 3 === 0 ? '#ffe066' : '#8ef0ff';
        ctx.beginPath(); ctx.moveTo(-48, -3); ctx.lineTo(54, -5); ctx.lineTo(74, 0); ctx.lineTo(54, 5); ctx.lineTo(-48, 3); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.fillRect(-56, -9, 8, 18);
        ctx.restore();
      }
    } else if (dom.hero === 'tea') {
      // 2. 珍珠暴雨斩 — Swirling Emerald-Gold Tea Clouds + Luminous God-Rays!
      ctx.fillStyle = 'rgba(6, 28, 20, 0.62)'; ctx.fillRect(0, 0, WORLD_W, 1350);
      for (let i = 0; i < 7; i++) {
        const rx = tx + (i - 3) * 165;
        const rayG = ctx.createLinearGradient(rx, 240, rx, GROUND_Y);
        rayG.addColorStop(0, 'rgba(110, 255, 180, 0.42)'); rayG.addColorStop(1, 'rgba(255, 225, 110, 0.04)');
        ctx.fillStyle = rayG;
        ctx.beginPath(); ctx.moveTo(rx - 30, 220); ctx.lineTo(rx + 30, 220); ctx.lineTo(rx + 85, GROUND_Y); ctx.lineTo(rx - 85, GROUND_Y); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = 'rgba(15, 122, 87, 0.85)';
      for (let i = 0; i < 9; i++) {
        const clx = tx + (i - 4) * 145 + Math.sin(now * 4 + i) * 20;
        ctx.beginPath(); ctx.arc(clx, 265, 95 + (i % 3) * 20, 0, Math.PI * 2); ctx.fill();
      }
    } else if (dom.hero === 'heavy') {
      // 3. 天崩地裂斩 — Volcanic Crimson Sky + Glowing Magma Fissures along Sidewalk!
      ctx.fillStyle = 'rgba(38, 6, 4, 0.72)'; ctx.fillRect(0, 0, WORLD_W, 1350);
      // Glowing magma floor cracks stretching 900px across sidewalk
      ctx.strokeStyle = '#ff6b1a'; ctx.lineWidth = 10; ctx.shadowColor = '#ff243c'; ctx.shadowBlur = 22;
      ctx.beginPath(); ctx.moveTo(cx - 460, GROUND_Y + 6);
      for (let k = 1; k <= 12; k++) ctx.lineTo(cx - 460 + k * 78, GROUND_Y + 6 + (k % 2 === 0 ? -12 : 14));
      ctx.stroke();
      ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = 3.5; ctx.stroke();
    } else if (dom.hero === 'ninja') {
      // 4. 瞬狱影杀阵 — Pitch-Black Shadow Domain + Rotating Violet Ninja Hexagram Seal + 5 Clones!
      ctx.fillStyle = 'rgba(8, 2, 18, 0.84)'; ctx.fillRect(0, 0, WORLD_W, 1350);
      const sealX = Math.abs(tx - cx) <= 620 ? tx : clamp(cx + (caster.facing || 1) * 260, ARENA_MIN_X + 80, ARENA_MAX_X - 80);
      ctx.save(); ctx.translate(sealX, GROUND_Y - 110); ctx.rotate(now * 2.8);
      ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 5; ctx.shadowColor = '#a855f7'; ctx.shadowBlur = 24;
      ctx.beginPath(); ctx.arc(0, 0, 215, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 175, 0, Math.PI * 2); ctx.stroke();
      // Rotating Hexagram Star
      for (let t = 0; t < 2; t++) {
        ctx.beginPath();
        for (let k = 0; k < 3; k++) {
          const a = t * (Math.PI / 3) + k * (Math.PI * 2 / 3);
          if (k === 0) ctx.moveTo(Math.cos(a) * 195, Math.sin(a) * 195);
          else ctx.lineTo(Math.cos(a) * 195, Math.sin(a) * 195);
        }
        ctx.closePath(); ctx.stroke();
      }
      ctx.restore();
      // 5 Violet Phantom Ninja Clones ringing the seal!
      for (let k = 0; k < 5; k++) {
        const a = now * 3.5 + k * (Math.PI * 2 / 5);
        const px = sealX + Math.cos(a) * 190, py = Math.min(GROUND_Y, GROUND_Y - 70 + Math.sin(a) * 90);
        window.drawStickman(ctx, { x: px, y: py, facing: sealX >= px ? 1 : -1, weapon: caster.weapon, scale: 0.96, ...POSES.dash }, { color: '#c084fc', alpha: 0.45, isAfterimage: true });
      }
    } else if (dom.hero === 'brawler') {
      // 5. 炎龙无双舞 — Roaring Solar-Orange Inferno + Colossal Coiling Flame Dragon!
      ctx.fillStyle = 'rgba(34, 12, 4, 0.68)'; ctx.fillRect(0, 0, WORLD_W, 1350);
      const dir = caster.facing || 1;
      const headX = cx + dir * 95, headY = GROUND_Y - 125 + Math.sin(now * 16) * 22;
      ctx.save();
      ctx.shadowColor = '#ff5e1a'; ctx.shadowBlur = 30;
      ctx.lineCap = 'round';
      // Undulating Flame Dragon Spine Body
      ctx.strokeStyle = '#ff4500'; ctx.lineWidth = 68;
      ctx.beginPath(); ctx.moveTo(headX, headY);
      for (let k = 1; k <= 10; k++) {
        ctx.lineTo(headX - dir * k * 58, headY - 35 + Math.sin(now * 18 - k * 0.75) * 62);
      }
      ctx.stroke();
      ctx.strokeStyle = '#ffbe2e'; ctx.lineWidth = 34; ctx.stroke();
      ctx.strokeStyle = '#fff7cc'; ctx.lineWidth = 12; ctx.stroke();
      // Fierce Dragon Head + Glowing Eyes + Horns!
      ctx.translate(headX, headY); if (dir < 0) ctx.scale(-1, 1);
      ctx.fillStyle = '#ff5e1a';
      ctx.beginPath(); ctx.moveTo(-25, -40); ctx.lineTo(68, -16); ctx.lineTo(54, 12); ctx.lineTo(74, 24); ctx.lineTo(-18, 36); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff5b8'; ctx.beginPath(); ctx.arc(22, -10, 9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(-10, -34); ctx.lineTo(-46, -74); ctx.moveTo(4, -30); ctx.lineTo(-22, -68); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawUltCutIn(ctx, cut, now) {
    const dt = now - cut.start;
    const isBlue = cut.side === 'blue';
    const slide = easeOutCubic(clamp(dt / 0.11, 0, 1));
    const fade = clamp((cut.end - now) / 0.16, 0, 1);
    const bandY = 300, bandH = 310;

    const themes = {
      blade:   ['#04132b', '#1058a8', '#5ce6ff'],
      tea:     ['#06261a', '#0f7a57', '#ffcb47'],
      heavy:   ['#290505', '#a8141e', '#ff8c24'],
      ninja:   ['#130526', '#6b1fa8', '#e879f9'],
      brawler: ['#2e0e04', '#cc4400', '#ffe047'],
    };
    const [c0, c1, c2] = themes[cut.hero] || themes.blade;

    ctx.save(); ctx.globalAlpha = fade;
    ctx.translate((1 - slide) * (isBlue ? -W : W), 0);
    ctx.beginPath(); ctx.moveTo(0, bandY + 24); ctx.lineTo(W, bandY - 24); ctx.lineTo(W, bandY + bandH - 24); ctx.lineTo(0, bandY + bandH + 24); ctx.closePath();
    ctx.save(); ctx.clip();

    const bg = ctx.createLinearGradient(0, bandY, W, bandY + bandH);
    bg.addColorStop(0, c0); bg.addColorStop(0.55, c1); bg.addColorStop(1, c2);
    ctx.fillStyle = bg; ctx.fillRect(0, bandY - 35, W, bandH + 70);

    // High-speed manga streaks
    ctx.strokeStyle = 'rgba(255,255,255,0.32)';
    for (let i = 0; i < 28; i++) {
      const sy = bandY + (i * 17 + Math.floor(dt * 850)) % bandH;
      ctx.lineWidth = i % 3 === 0 ? 5 : 2;
      ctx.beginPath(); ctx.moveTo(0, sy); ctx.lineTo(W, sy); ctx.stroke();
    }

    // Giant Dramatic Stickman Hero Portrait Close-Up on Left/Right of Cut-In!
    const px = isBlue ? 310 : W - 310;
    window.drawStickman(ctx, {
      x: px, y: bandY + bandH + 175, facing: isBlue ? 1 : -1, weapon: 'dragon', scale: 2.35, ...POSES.ultCharge,
    }, {
      color: '#0c0f16', heroId: cut.hero, rimColor: c2, headbandColor: isBlue ? '#1fb6ff' : '#ff2438',
      face: 'angry', eyeGlow: '#fff59d', time: now, noShadow: true,
    });

    // Stylized Super Title
    const tx = isBlue ? W * 0.56 : W * 0.44;
    ctx.font = '900 94px "Microsoft YaHei", "SimHei", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 14; ctx.strokeStyle = '#0d0306';
    const headline = `${cut.icon} 终极奥义 · ${cut.ultName}!`;
    ctx.strokeText(headline, tx, bandY + bandH / 2 - 22);
    ctx.fillStyle = '#fff7c2'; ctx.fillText(headline, tx, bandY + bandH / 2 - 22);

    ctx.font = '900 34px "Microsoft YaHei", sans-serif'; ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0d0306'; ctx.lineWidth = 6;
    const sub = `「${cut.name}」满怒觉醒 · 月半龙商业街震颤!!`;
    ctx.strokeText(sub, tx, bandY + bandH / 2 + 64); ctx.fillText(sub, tx, bandY + bandH / 2 + 64);
    ctx.restore();

    ctx.strokeStyle = '#fff0a0'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(0, bandY + 24); ctx.lineTo(W, bandY - 24); ctx.moveTo(0, bandY + bandH + 24); ctx.lineTo(W, bandY + bandH - 24); ctx.stroke();
    ctx.restore();
  }

  function drawKanjiFinale(ctx, kf, now) {
    const dt = now - kf.start;
    const fade = clamp((kf.end - now) / 0.22, 0, 1);
    const sc = dt < 0.08 ? lerp(2.2, 1.0, dt / 0.08) : 1.0 + dt * 0.12;
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.translate(W / 2, H / 2 - 30);
    ctx.scale(sc, sc);
    ctx.font = `900 ${kf.text.length === 1 ? 240 : 148}px "Microsoft YaHei", "SimHei", sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 18; ctx.strokeStyle = '#090306';
    ctx.strokeText(`『${kf.text}』`, 0, 0);
    ctx.fillStyle = kf.color; ctx.fillText(`『${kf.text}』`, 0, 0);
    ctx.restore();
  }

  function drawBystanders(ctx, st, now) {
    if (!st.bystandersFled) {
      // Bystanders outside 上海少妇 (left) AND 找一名零食店 (right)!
      const folks = [
        { x: 920, face: 1, talk: '上海少妇杨枝甘露真香' },
        { x: 1065, face: 1, talk: null },
        { x: 3205, face: -1, talk: '卧槽月半龙门口要PK了?!' },
        { x: 3340, face: -1, talk: null },
      ];
      for (const b of folks) {
        window.drawStickman(ctx, { x: b.x, y: GROUND_Y, facing: b.face, scale: 0.92, ...POSES.idle }, { color: '#202630', lineWidth: 10.5, holdingTea: b.x < 2000, time: now });
        if (b.talk) window.drawSpeechBubble(ctx, b.x, GROUND_Y - 178, b.talk, { fontSize: 20 });
      }
    } else if (fx.bystanderFleeTime > 0 && now - fx.bystanderFleeTime < 2.2) {
      const p = (now - fx.bystanderFleeTime) / 1.8;
      const runP = blendPose(POSES.panicA, POSES.panicB, (Math.sin(now * 26) + 1) * 0.5);
      [920 - p * 680, 1065 - p * 640].forEach((bx, idx) => {
        window.drawStickman(ctx, { x: bx, y: GROUND_Y, facing: -1, scale: 0.92, ...runP }, { color: '#202630', lineWidth: 10.5, face: 'shock', time: now });
        if (idx === 0 && p < 0.75) window.drawSpeechBubble(ctx, bx, GROUND_Y - 178, '救命啊有人砍人啦!!', { fontSize: 21, bg: '#fff4f4', border: '#c41e2e' });
      });
      [3205 + p * 680, 3340 + p * 640].forEach((bx, idx) => {
        window.drawStickman(ctx, { x: bx, y: GROUND_Y, facing: 1, scale: 0.92, ...runP }, { color: '#202630', lineWidth: 10.5, face: 'shock', time: now });
        if (idx === 0 && p < 0.75) window.drawSpeechBubble(ctx, bx, GROUND_Y - 178, '快躲进找一名零食店!!', { fontSize: 21, bg: '#fff4f4', border: '#c41e2e' });
      });
    } else if (st.phase === 'ko' && fx.koLocalTime >= 1.4) {
      const bx = 3190;
      window.drawStickman(ctx, { x: bx, y: GROUND_Y, facing: -1, scale: 0.92, ...POSES.idle }, { color: '#202630', lineWidth: 10.5, holdingTea: true, time: now });
      if (fx.koLocalTime < 2.8) window.drawSpeechBubble(ctx, bx - 20, GROUND_Y - 178, '120来啦!! 快让开!!', { fontSize: 21, bg: '#eef7ff', border: '#155eb5' });
      else if (fx.koLocalTime >= 4.9 && fx.koLocalTime < 6.4) window.drawSpeechBubble(ctx, bx - 20, GROUND_Y - 178, '好家伙真拉走了...', { fontSize: 21 });
    }
  }

  function drawLiveCFHUD(ctx, st, now, bass, zoom) {
    const bf = st.fighters.blue, rf = st.fighters.red;
    const useTopHP = touchEnabled || isMobileCompact;

    if (fx.redVignette > 0.01) {
      const rv = ctx.createRadialGradient(W / 2, H / 2, W * 0.28, W / 2, H / 2, W * 0.62);
      rv.addColorStop(0, 'rgba(200,0,20,0)'); rv.addColorStop(1, `rgba(235,0,20,${fx.redVignette * 0.78})`);
      ctx.fillStyle = rv; ctx.fillRect(0, 0, W, H);
    }

    // Scoreboard
    const sbW = 456, sbH = 58, sbX = (W - sbW) / 2, sbY = 8;
    ctx.fillStyle = 'rgba(14,18,26,0.88)';
    ctx.beginPath(); ctx.moveTo(sbX - 18, sbY); ctx.lineTo(sbX + sbW + 18, sbY); ctx.lineTo(sbX + sbW, sbY + sbH); ctx.lineTo(sbX, sbY + sbH); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,168,60,0.75)'; ctx.lineWidth = 2.5; ctx.stroke();

    ctx.fillStyle = '#1b6dc4'; ctx.fillRect(sbX + 12, sbY + 8, 122, 40);
    ctx.fillStyle = '#fff'; ctx.font = '900 19px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('保卫者', sbX + 20, sbY + 28);
    ctx.font = '900 29px Impact, sans-serif'; ctx.textAlign = 'right'; ctx.fillText(String(bf.wins), sbX + 126, sbY + 29);

    ctx.fillStyle = '#c4232c'; ctx.fillRect(sbX + sbW - 134, sbY + 8, 122, 40);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(String(rf.wins), sbX + sbW - 126, sbY + 29);
    ctx.font = '900 19px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'right'; ctx.fillText('潜伏者', sbX + sbW - 20, sbY + 28);

    const rem = Math.max(0, 720 - Math.floor(st.matchTime || 0));
    ctx.fillStyle = '#ffe599'; ctx.font = '900 27px Impact, Consolas, monospace'; ctx.textAlign = 'center';
    ctx.fillText(`${String(Math.floor(rem / 60)).padStart(2, '0')}:${String(rem % 60).padStart(2, '0')}`, W / 2, sbY + 22);
    ctx.fillStyle = '#cfd8e3'; ctx.font = 'bold 13px "Microsoft YaHei", sans-serif';
    ctx.fillText(`月半龙商业街 · 房号 ${myRoomCode || '----'}`, W / 2, sbY + 45);

    for (let i = 0; i < 6; i++) {
      const h = 6 + bass * 40 * (0.4 + 0.6 * Math.abs(Math.sin(now * 22 + i * 1.1)));
      ctx.fillStyle = i % 2 === 0 ? '#ff6b2b' : '#ffe066';
      ctx.fillRect(sbX - 36 - i * 11, sbY + sbH - h, 7, h);
      ctx.fillRect(sbX + sbW + 29 + i * 11, sbY + sbH - h, 7, h);
    }

    // SLEEK 6-SHOP STREET MINI-MAP RADAR right beneath Scoreboard!
    const mmW = 540, mmH = 26, mmX = (W - mmW) / 2, mmY = sbY + sbH + 5;
    ctx.save();
    ctx.fillStyle = 'rgba(10, 14, 22, 0.84)';
    ctx.beginPath(); ctx.roundRect(mmX, mmY, mmW, mmH, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 190, 90, 0.45)'; ctx.lineWidth = 1.5; ctx.stroke();
    const mapX = (wx) => mmX + 10 + ((wx - ARENA_MIN_X) / (ARENA_MAX_X - ARENA_MIN_X)) * (mmW - 20);
    // 6 shop landmark labels
    ctx.font = 'bold 11px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const sh of SHOP_ZONES) {
      const sx = mapX(sh.x);
      ctx.fillStyle = sh.color; ctx.fillRect(sx - 24, mmY + 2, 48, 3);
      ctx.fillStyle = 'rgba(225, 234, 245, 0.85)'; ctx.fillText(sh.short, sx, mmY + 15);
    }
    // Active supply pickup pulsing gold beacons on minimap!
    for (const pk of st.pickups) {
      const px = mapX(pk.x);
      ctx.fillStyle = '#52ff94';
      ctx.beginPath(); ctx.arc(px, mmY + mmH - 3, 5 + Math.sin(now * 10) * 1.8, 0, Math.PI * 2); ctx.fill();
    }
    // Blue & Red Fighter Dots on minimap!
    ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(mapX(vis.blue.x), mmY + mmH - 4, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff3b47';
    ctx.beginPath(); ctx.arc(mapX(vis.red.x), mmY + mmH - 4, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();

    // OFF-SCREEN SHOP SUPPLY DIRECTIONAL ARROWS!
    const halfVisW = (W / 2) / Math.max(0.5, zoom);
    const visLeft = fx.camX - halfVisW + 40;
    const visRight = fx.camX + halfVisW - 40;
    let leftArrowIdx = 0, rightArrowIdx = 0;
    for (const pk of st.pickups) {
      const sh = SHOP_ZONES.find((z) => z.id === pk.kind);
      if (!sh) continue;
      if (pk.x < visLeft) {
        const ay = 305 + leftArrowIdx++ * 52;
        ctx.save(); ctx.fillStyle = 'rgba(12, 22, 32, 0.90)'; ctx.strokeStyle = sh.color; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(18, ay, 225, 40, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '900 18px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(`◀ ${sh.icon} ${sh.short} 补给!`, 30, ay + 20); ctx.restore();
      } else if (pk.x > visRight) {
        const ay = 305 + rightArrowIdx++ * 52;
        ctx.save(); ctx.fillStyle = 'rgba(12, 22, 32, 0.90)'; ctx.strokeStyle = sh.color; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(W - 243, ay, 225, 40, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '900 18px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
        ctx.fillText(`${sh.icon} ${sh.short} 补给! ▶`, W - 30, ay + 20); ctx.restore();
      }
    }

    const comboY = useTopHP ? 242 : 220;
    const drawCombo = (isLeft, combo) => {
      if (combo < 2) return;
      ctx.save(); ctx.translate(isLeft ? 155 : W - 155, comboY); ctx.rotate(isLeft ? -0.08 : 0.08);
      ctx.font = '900 62px Impact, "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 10; ctx.strokeStyle = '#140305'; ctx.strokeText(`${combo} HIT!`, 0, 0);
      ctx.fillStyle = combo >= 4 ? '#ffbe2e' : '#ff525e'; ctx.fillText(`${combo} HIT!`, 0, 0);
      ctx.font = '900 22px "Microsoft YaHei", sans-serif'; ctx.fillStyle = '#fff';
      ctx.fillText(combo >= 5 ? '无双连斩!!' : '连击压制!', 0, 44); ctx.restore();
    };
    drawCombo(true, bf.combo); drawCombo(false, rf.combo);

    const drawHP = (isLeft, f, hpLag, accent) => {
      const hs = CHARACTERS[f.hero] || CHARACTERS.blade;
      const pw = useTopHP ? 430 : 372, ph = useTopHP ? 104 : 118;
      const px = isLeft ? 20 : W - 20 - pw, py = useTopHP ? 82 : (H - 16 - ph);
      ctx.save();
      ctx.fillStyle = 'rgba(12, 16, 24, 0.88)'; ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 10); ctx.fill();
      ctx.strokeStyle = f.rage >= 100 ? '#ffcf3b' : (f.hp <= 0 ? '#ff1c2e' : accent);
      ctx.lineWidth = f.rage >= 100 ? 4 : 3; ctx.stroke();

      ctx.fillStyle = '#fff'; ctx.font = '900 19px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(`${hs.icon}${hs.name} · ${f.name.slice(0, 6)}`, px + 12, py + 21);
      ctx.fillStyle = '#ffd666'; ctx.font = 'bold 16px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'right';
      ctx.fillText(`🔪 ${f.weaponName}`, px + pw - 12, py + 21);

      const hpPct = clamp(f.hp / f.maxHp, 0, 1), lagPct = clamp(hpLag / f.maxHp, 0, 1);
      ctx.font = '900 38px Impact, sans-serif'; ctx.textAlign = 'left';
      ctx.fillStyle = hpPct <= 0.30 ? '#ff2a3c' : '#fff';
      ctx.fillText(`+${Math.max(0, Math.round(f.hp))}`, px + 14, py + (useTopHP ? 62 : 66));

      const bx = px + 106, by = py + (useTopHP ? 40 : 46), bw = pw - 120, bh = useTopHP ? 21 : 23;
      ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillRect(bx, by, bw * lagPct, bh);
      ctx.fillStyle = hpPct > 0.5 ? accent : (hpPct > 0.25 ? '#ff9f1a' : '#ff1e30'); ctx.fillRect(bx, by, bw * hpPct, bh);

      ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(bx, by + bh + 4, bw, 5);
      ctx.fillStyle = '#7ce8ff'; ctx.fillRect(bx, by + bh + 4, bw * clamp(f.stamina / 100, 0, 1), 5);

      const rgY = by + bh + 13;
      ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(bx, rgY, bw, 16);
      const rgGrad = ctx.createLinearGradient(bx, 0, bx + bw, 0);
      rgGrad.addColorStop(0, '#ff6b1a'); rgGrad.addColorStop(1, '#ffe047');
      ctx.fillStyle = rgGrad; ctx.fillRect(bx, rgY, bw * clamp(f.rage / 100, 0, 1), 16);
      ctx.font = '900 12px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = f.rage >= 100 ? '#140500' : '#fff';
      const ultTip = touchEnabled ? `🔥 满怒！点【开大!】释放 ${hs.ult.name}` : `🔥 满怒！按 [${keyLabel('ult')}] 释放 ${hs.ult.name}!`;
      ctx.fillText(f.rage >= 100 ? ultTip : `怒气 RAGE ${f.rage}%`, bx + bw / 2, rgY + 8);
      ctx.restore();
    };
    drawHP(true, bf, vis.blue.hpLag, '#2ea8ff');
    drawHP(false, rf, vis.red.hpLag, '#ff3b47');

    if (fx.weaponToast && now < fx.weaponToast.end) {
      const fade = Math.min(1, (fx.weaponToast.end - now) / 0.3);
      ctx.save(); ctx.globalAlpha = fade; ctx.font = '900 26px "Microsoft YaHei", sans-serif';
      const tw = Math.max(540, ctx.measureText(fx.weaponToast.text).width + 64);
      const tx = (W - tw) / 2, ty = useTopHP ? 196 : 112;
      ctx.fillStyle = 'rgba(18,12,8,0.92)'; ctx.fillRect(tx, ty, tw, 50);
      ctx.strokeStyle = '#ffae2b'; ctx.lineWidth = 3; ctx.strokeRect(tx, ty, tw, 50);
      ctx.fillStyle = '#ffe066'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(fx.weaponToast.text, W / 2, ty + 26); ctx.restore();
    }

    if (st.phase === 'countdown') {
      const myH = getActiveHeroSpec();
      const label = st.phaseTimer > 0.9 ? '准 备 亮 刀 !' : '刀 战 开 始 !';
      ctx.save(); ctx.fillStyle = 'rgba(12,6,8,0.82)'; ctx.fillRect(0, H / 2 - 105, W, 210);
      ctx.fillStyle = '#ff2233'; ctx.fillRect(0, H / 2 - 109, W, 5); ctx.fillRect(0, H / 2 + 104, W, 5);
      ctx.font = '900 112px "Microsoft YaHei", "SimHei", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 12; ctx.strokeStyle = '#140004'; ctx.strokeText(label, W / 2, H / 2 - 8);
      ctx.fillStyle = '#ffcb47'; ctx.fillText(label, W / 2, H / 2 - 8);
      ctx.font = 'bold 25px "Microsoft YaHei", sans-serif'; ctx.fillStyle = '#fff';
      const tipText = touchEnabled
        ? `${myH.icon} ${myH.name}：轻刀3连 · ${myH.s1.name} · ${myH.s2.name} · 满怒【${myH.ult.name}】 · 抢5大商铺补给!`
        : `${myH.icon} ${myH.name}：${keyLabel('light')}3连 · ${keyLabel('iaido')}${myH.s1.name} · ${keyLabel('tea')}${myH.s2.name} · ${keyLabel('ult')}${myH.ult.name} · 左右5大商铺定时刷补给!`;
      ctx.fillText(tipText, W / 2, H / 2 + 66); ctx.restore();
    }

    if (fx.killfeed) {
      const kf = fx.killfeed;
      const kfW = 540, kfH = 50, kfX = W - 28 - kfW, kfY = useTopHP ? 196 : 72;
      ctx.save(); ctx.fillStyle = 'rgba(12,15,22,0.90)'; ctx.fillRect(kfX, kfY, kfW, kfH);
      ctx.strokeStyle = '#ff3845'; ctx.lineWidth = 2.5; ctx.strokeRect(kfX, kfY, kfW, kfH);
      ctx.font = '900 21px "Microsoft YaHei", sans-serif'; ctx.textBaseline = 'middle';
      ctx.textAlign = 'left'; ctx.fillStyle = kf.winnerSide === 'blue' ? '#4fc3ff' : '#ff525e'; ctx.fillText(kf.winnerName, kfX + 14, kfY + 25);
      ctx.textAlign = 'center'; ctx.fillStyle = '#ffbe3b'; ctx.fillText(`【${kf.weaponName}】`, kfX + kfW / 2, kfY + 25);
      ctx.textAlign = 'right'; ctx.fillStyle = kf.winnerSide === 'blue' ? '#ff525e' : '#4fc3ff'; ctx.fillText(kf.loserName, kfX + kfW - 14, kfY + 25); ctx.restore();

      if (st.phase === 'ko' && fx.koLocalTime < 3.4) {
        const pop = fx.koLocalTime < 0.18 ? 1.8 - (fx.koLocalTime / 0.18) * 0.8 : 1.0;
        const al = fx.koLocalTime > 2.9 ? Math.max(0, (3.4 - fx.koLocalTime) / 0.5) : 1.0;
        ctx.save(); ctx.globalAlpha = al; ctx.translate(W / 2, H - 175); ctx.scale(pop, pop);
        ctx.fillStyle = '#8f101a'; ctx.strokeStyle = '#ffd257'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(0, -62); ctx.lineTo(80, -24); ctx.lineTo(56, 46); ctx.lineTo(0, 66); ctx.lineTo(-56, 46); ctx.lineTo(-80, -24); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.font = '900 48px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = 8; ctx.strokeStyle = '#240508'; ctx.strokeText('刀 杀 !', 0, 2);
        ctx.fillStyle = '#ffea75'; ctx.fillText('刀 杀 !', 0, 2);
        ctx.font = '900 22px Impact, "Microsoft YaHei", sans-serif'; ctx.strokeStyle = '#111'; ctx.lineWidth = 5; ctx.strokeText('KNIFE KILL · 呼叫120中', 0, 84);
        ctx.fillStyle = '#ff4d5a'; ctx.fillText('KNIFE KILL · 呼叫120中', 0, 84); ctx.restore();
      }
    }
  }

  function drawSettlementCard(ctx, st, localT) {
    const p = easeOutCubic(clamp(localT / 0.35, 0, 1));
    const winSide = st.winner, loseSide = winSide === 'blue' ? 'red' : 'blue';
    const wf = st.fighters[winSide], lf = st.fighters[loseSide];
    const wh = CHARACTERS[wf.hero] || CHARACTERS.blade, lh = CHARACTERS[lf.hero] || CHARACTERS.blade;

    ctx.save(); ctx.fillStyle = `rgba(10,14,22,${0.58 * p})`; ctx.fillRect(0, 0, W, H);
    const cw = 1140, ch = 560, cx = (W - cw) / 2, cy = (H - ch) / 2 - 42 + (1 - p) * 60;
    ctx.globalAlpha = p; ctx.fillStyle = 'rgba(16,20,30,0.94)'; ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 14); ctx.fill();
    ctx.strokeStyle = '#ff9929'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = winSide === 'blue' ? '#195aa6' : '#a81e29'; ctx.fillRect(cx + 3, cy + 3, cw - 6, 92);
    ctx.fillStyle = '#ffe588'; ctx.font = '900 50px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`本局结束 · ${winSide === 'blue' ? '保卫者胜利' : '潜伏者胜利'} (VICTORY)`, W / 2, cy + 49);
    ctx.fillStyle = '#c5d2e3'; ctx.font = 'bold 24px "Microsoft YaHei", sans-serif';
    ctx.fillText(`交战地点：月半龙商业街（麻辣串 · 上海少妇 · 江东大炒 · 找一名零食 · 睿新咖啡）  |  ${st.fighters.blue.wins} : ${st.fighters.red.wins}`, W / 2, cy + 128);

    const ty = cy + 172;
    ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(cx + 36, ty, cw - 72, 44);
    ctx.fillStyle = '#ffbe4f'; ctx.font = '900 22px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('阵营 / 角色 / 玩家', cx + 56, ty + 22); ctx.fillText('最终武器', cx + 445, ty + 22); ctx.fillText('总胜场', cx + 665, ty + 22); ctx.fillText('当前状态', cx + 820, ty + 22);

    ctx.fillStyle = 'rgba(30,110,210,0.25)'; ctx.fillRect(cx + 36, ty + 54, cw - 72, 74); ctx.strokeStyle = '#38a3ff'; ctx.lineWidth = 2; ctx.strokeRect(cx + 36, ty + 54, cw - 72, 74);
    ctx.fillStyle = '#6ed0ff'; ctx.font = '900 26px "Microsoft YaHei", sans-serif'; ctx.fillText(`★ ${wh.icon}${wh.name} · ${wf.name}`, cx + 56, ty + 91);
    ctx.fillStyle = '#ffe066'; ctx.fillText(wf.weaponName, cx + 445, ty + 91);
    ctx.fillStyle = '#fff'; ctx.fillText(`${wf.wins} 胜`, cx + 665, ty + 91);
    ctx.fillStyle = '#6bff95'; ctx.fillText('见势不妙已溜走', cx + 820, ty + 91);

    ctx.fillStyle = 'rgba(210,30,45,0.28)'; ctx.fillRect(cx + 36, ty + 144, cw - 72, 74); ctx.strokeStyle = '#ff3845'; ctx.lineWidth = 2; ctx.strokeRect(cx + 36, ty + 144, cw - 72, 74);
    ctx.fillStyle = '#ff6b75'; ctx.font = '900 26px "Microsoft YaHei", sans-serif'; ctx.fillText(`✕ ${lh.icon}${lh.name} · ${lf.name}`, cx + 56, ty + 181);
    ctx.fillStyle = '#e0e6ed'; ctx.fillText(lf.weaponName, cx + 445, ty + 181);
    ctx.fillStyle = '#fff'; ctx.fillText(`${lf.wins} 胜`, cx + 665, ty + 181);
    ctx.fillStyle = '#ff4757'; ctx.fillText('浑身挂彩 · 120拉走', cx + 820, ty + 181);

    ctx.fillStyle = '#aeb9c9'; ctx.font = 'bold 23px "Microsoft YaHei", sans-serif';
    ctx.fillText('月半龙急救中心回执：已由120专车从月半龙商业街拉往骨科', cx + 52, cy + ch - 102);
    ctx.fillStyle = '#ffd666'; ctx.font = 'bold 22px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('点击下方「再来一局」立刻重开下一场月半龙商业街刀战！', W / 2, cy + ch - 36);

    if (localT >= 0.65) {
      const sp = clamp((localT - 0.65) / 0.14, 0, 1); const sc = 2.5 - 1.5 * sp;
      ctx.save(); ctx.translate(cx + cw - 235, cy + ch - 102); ctx.rotate(-0.10); ctx.scale(sc, sc);
      ctx.fillStyle = 'rgba(220,16,34,0.18)'; ctx.strokeStyle = '#ff2236'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.roundRect(-190, -38, 380, 76, 10); ctx.fill(); ctx.stroke();
      ctx.lineWidth = 2; ctx.strokeRect(-182, -31, 364, 62);
      ctx.fillStyle = '#ff2a3c'; ctx.font = '900 32px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('住院观察 · 医药费自理', 0, 2); ctx.restore();
    }
    ctx.restore();
  }

  // Initialize Everything
  syncViewportStage();
  refreshDynamicKeyLabels();
  applyTouchLayout();
  syncControlVisibility();
  connectWS();
  requestAnimationFrame(frameLoop);
})();
