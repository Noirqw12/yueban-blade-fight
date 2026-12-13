// sfx.js - Fixed Master-Gain Audio System (Independent BGM & SFX Mute + Zero Audio Leak + New Skill SFX)
'use strict';

window.SoundFX = (function () {
  let ctx = null;
  let bgmEl = null;
  let bgmSource = null;
  let bgmGain = null;
  let sfxMasterGain = null;
  let analyser = null;
  let freqData = null;

  let bgmMuted = false;
  let sfxMuted = false;
  let bgmPlaying = false;

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();

      // Master SFX GainNode — setting to 0 instantaneously silences ALL SFX (including active hits/sirens!)
      sfxMasterGain = ctx.createGain();
      sfxMasterGain.gain.value = sfxMuted ? 0 : 1.0;
      sfxMasterGain.connect(ctx.destination);

      // Cache-busted v3 URL ensures browsers immediately load the new BGM!
      bgmEl = new Audio('/assets/bgm.mp3?v=3');
      bgmEl.loop = true;
      bgmEl.crossOrigin = 'anonymous';
      bgmEl.preload = 'auto';
      bgmEl.playsInline = true;
      bgmEl.setAttribute('playsinline', '');
      bgmEl.muted = bgmMuted;

      bgmGain = ctx.createGain();
      bgmGain.gain.value = bgmMuted ? 0 : 0.44;

      analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      freqData = new Uint8Array(analyser.frequencyBinCount);

      try {
        bgmSource = ctx.createMediaElementSource(bgmEl);
        bgmSource.connect(analyser);
        analyser.connect(bgmGain);
        bgmGain.connect(ctx.destination);
      } catch (_) {
        bgmEl.volume = bgmMuted ? 0 : 0.44;
      }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (bgmPlaying && !bgmMuted && bgmEl && bgmEl.paused) {
      bgmEl.play().catch(() => {});
    }
    return ctx;
  }

  // Mobile iOS/Android WebAudio + HTMLAudio reliable unlock on first gesture
  function unlockOnGesture() {
    ensureContext();
  }
  window.addEventListener('touchstart', unlockOnGesture, { passive: true });
  window.addEventListener('pointerdown', unlockOnGesture, { passive: true });
  window.addEventListener('keydown', unlockOnGesture, { passive: true });

  function startBGM(fromChorus) {
    ensureContext();
    if (!bgmEl) return;
    bgmEl.muted = bgmMuted;
    if (bgmGain && ctx) bgmGain.gain.setValueAtTime(bgmMuted ? 0 : 0.44, ctx.currentTime);
    else bgmEl.volume = bgmMuted ? 0 : 0.44;

    try {
      // New v3 BGM has a 2.0s intro that drops right at t=2.0s (syncing cleanly with 2.0s countdown!)
      if (fromChorus) {
        if (!bgmPlaying || bgmEl.currentTime < 1.4) bgmEl.currentTime = 2.0;
      } else if (!bgmPlaying) {
        bgmEl.currentTime = 0;
      }
      if (!bgmMuted) bgmEl.play().catch(() => {});
      bgmPlaying = true;
    } catch (_) {}
  }

  function stopBGM() {
    if (bgmEl) {
      try { bgmEl.pause(); } catch (_) {}
    }
    bgmPlaying = false;
  }

  function toggleBgmMute() {
    bgmMuted = !bgmMuted;
    if (bgmEl) {
      bgmEl.muted = bgmMuted;
      if (!bgmMuted && bgmPlaying) bgmEl.play().catch(() => {});
    }
    if (bgmGain && ctx) {
      bgmGain.gain.cancelScheduledValues(ctx.currentTime);
      bgmGain.gain.setValueAtTime(bgmMuted ? 0 : 0.44, ctx.currentTime);
    }
    return bgmMuted;
  }

  function toggleSfxMute() {
    sfxMuted = !sfxMuted;
    if (sfxMasterGain && ctx) {
      sfxMasterGain.gain.cancelScheduledValues(ctx.currentTime);
      sfxMasterGain.gain.setValueAtTime(sfxMuted ? 0 : 1.0, ctx.currentTime);
    }
    return sfxMuted;
  }

  function isBgmMuted() { return bgmMuted; }
  function isSfxMuted() { return sfxMuted; }

  function getBassEnergy() {
    if (!analyser || !freqData || !bgmPlaying || bgmMuted) return 0;
    analyser.getByteFrequencyData(freqData);
    let sum = 0;
    for (let i = 1; i <= 7; i++) sum += freqData[i];
    return Math.min(1, sum / (7 * 235));
  }

  function noiseBuffer(ac, dur) {
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  function playSlash(weapon, heavy, comboStep) {
    if (sfxMuted) return;
    const ac = ensureContext(); if (!ac || !sfxMasterGain) return;
    const t = ac.currentTime;
    const dur = heavy ? 0.23 : 0.13;
    const pitchJitter = 0.94 + Math.random() * 0.12;
    const stepBoost = comboStep === 3 ? 1.25 : (comboStep === 2 ? 1.12 : 1.0);
    const src = ac.createBufferSource();
    src.buffer = noiseBuffer(ac, dur);
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    const baseF = (weapon === 'dragon' ? 980 : (weapon === 'machete' ? 820 : 1480)) * pitchJitter * stepBoost;
    filter.frequency.setValueAtTime(baseF * (heavy ? 1.65 : 2.0), t);
    filter.frequency.exponentialRampToValueAtTime(baseF * 0.30, t + dur);
    filter.Q.value = heavy ? 2.8 : 2.2;
    const g = ac.createGain();
    g.gain.setValueAtTime(heavy ? 0.38 : 0.22, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter); filter.connect(g); g.connect(sfxMasterGain);
    src.start(t);

    // Subtle metallic blade draw ring on heavy or 3rd combo hit!
    if (heavy || comboStep === 3) {
      const ring = ac.createOscillator();
      ring.type = 'sine';
      ring.frequency.setValueAtTime(2400 * pitchJitter, t);
      ring.frequency.exponentialRampToValueAtTime(1150, t + 0.14);
      const rg = ac.createGain();
      rg.gain.setValueAtTime(0.09, t);
      rg.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      ring.connect(rg); rg.connect(sfxMasterGain);
      ring.start(t); ring.stop(t + 0.16);
    }
  }

  function playHit(heavy, crit) {
    if (sfxMuted) return;
    const ac = ensureContext(); if (!ac || !sfxMasterGain) return;
    const t = ac.currentTime;
    const j = 0.92 + Math.random() * 0.16;

    // 1. Sub-bass chest thump (meaty arcade punch!)
    const osc = ac.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime((crit ? 260 : (heavy ? 205 : 162)) * j, t);
    osc.frequency.exponentialRampToValueAtTime(32, t + (heavy ? 0.26 : 0.15));
    const g = ac.createGain();
    g.gain.setValueAtTime(crit ? 0.62 : (heavy ? 0.50 : 0.34), t);
    g.gain.exponentialRampToValueAtTime(0.001, t + (heavy ? 0.27 : 0.16));
    osc.connect(g); g.connect(sfxMasterGain);
    osc.start(t); osc.stop(t + 0.28);

    // 2. Crunchy high-mid blade-bite snap!
    const nSrc = ac.createBufferSource();
    nSrc.buffer = noiseBuffer(ac, heavy ? 0.18 : 0.12);
    const nf = ac.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = (crit ? 2400 : 1750) * j; nf.Q.value = 1.1;
    const ng = ac.createGain();
    ng.gain.setValueAtTime(crit ? 0.42 : (heavy ? 0.34 : 0.22), t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + (heavy ? 0.17 : 0.11));
    nSrc.connect(nf); nf.connect(ng); ng.connect(sfxMasterGain);
    nSrc.start(t);

    // 3. Sharp metallic crit chime on heavy/crit hits!
    if (crit || heavy) {
      const m = ac.createOscillator();
      m.type = 'sawtooth';
      m.frequency.setValueAtTime((crit ? 1480 : 980) * j, t);
      m.frequency.exponentialRampToValueAtTime(220, t + 0.13);
      const mf = ac.createBiquadFilter(); mf.type = 'lowpass'; mf.frequency.value = 2800;
      const mg = ac.createGain();
      mg.gain.setValueAtTime(crit ? 0.22 : 0.12, t);
      mg.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      m.connect(mf); mf.connect(mg); mg.connect(sfxMasterGain);
      m.start(t); m.stop(t + 0.15);
    }
  }

  function playParry(perfect) {
    if (sfxMuted) return;
    const ac = ensureContext(); if (!ac || !sfxMasterGain) return;
    const t = ac.currentTime;
    const freqs = perfect ? [1680, 2540, 3820] : [1320, 2080];
    freqs.forEach((f, idx) => {
      const osc = ac.createOscillator();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 0.96, t + 0.35);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.22 / (idx + 1), t);
      g.gain.exponentialRampToValueAtTime(0.001, t + (perfect ? 0.42 : 0.22));
      osc.connect(g); g.connect(sfxMasterGain);
      osc.start(t); osc.stop(t + 0.44);
    });
  }

  function playIaidoCharge() {
    if (sfxMuted) return;
    const ac = ensureContext(); if (!ac || !sfxMasterGain) return;
    const t = ac.currentTime;
    const osc = ac.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1200, t);
    osc.frequency.exponentialRampToValueAtTime(3400, t + 0.14);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(g); g.connect(sfxMasterGain);
    osc.start(t); osc.stop(t + 0.17);
  }

  function playIaidoDash() {
    if (sfxMuted) return;
    const ac = ensureContext(); if (!ac || !sfxMasterGain) return;
    const t = ac.currentTime;
    // Thunderous sonic dash snap!
    const src = ac.createBufferSource();
    src.buffer = noiseBuffer(ac, 0.25);
    const flt = ac.createBiquadFilter(); flt.type = 'bandpass';
    flt.frequency.setValueAtTime(3200, t); flt.frequency.exponentialRampToValueAtTime(320, t + 0.24);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.42, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    src.connect(flt); flt.connect(g); g.connect(sfxMasterGain);
    src.start(t);
  }

  function playTeaSplash() {
    if (sfxMuted) return;
    const ac = ensureContext(); if (!ac || !sfxMasterGain) return;
    const t = ac.currentTime;
    const src = ac.createBufferSource();
    src.buffer = noiseBuffer(ac, 0.20);
    const flt = ac.createBiquadFilter(); flt.type = 'bandpass'; flt.Q.value = 1.6;
    flt.frequency.setValueAtTime(900, t); flt.frequency.exponentialRampToValueAtTime(2200, t + 0.08);
    flt.frequency.exponentialRampToValueAtTime(450, t + 0.19);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.32, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.20);
    src.connect(flt); flt.connect(g); g.connect(sfxMasterGain);
    src.start(t);
  }

  function playUltRoar(hero) {
    if (sfxMuted) return;
    const ac = ensureContext(); if (!ac || !sfxMasterGain) return;
    const t = ac.currentTime;
    // Dramatic anime time-freeze bass drop + hero signature chime!
    const sub = ac.createOscillator(); sub.type = 'sine';
    sub.frequency.setValueAtTime(160, t); sub.frequency.exponentialRampToValueAtTime(36, t + 0.52);
    const sg = ac.createGain(); sg.gain.setValueAtTime(0.55, t); sg.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
    sub.connect(sg); sg.connect(sfxMasterGain); sub.start(t); sub.stop(t + 0.56);

    const osc = ac.createOscillator();
    osc.type = hero === 'ninja' ? 'triangle' : 'sawtooth';
    const startF = hero === 'heavy' ? 75 : (hero === 'ninja' ? 320 : 120);
    const endF = hero === 'heavy' ? 280 : (hero === 'ninja' ? 1480 : 640);
    osc.frequency.setValueAtTime(startF, t);
    osc.frequency.exponentialRampToValueAtTime(endF, t + 0.42);
    const flt = ac.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = 2100;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.32, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
    osc.connect(flt); flt.connect(g); g.connect(sfxMasterGain);
    osc.start(t); osc.stop(t + 0.50);

    // Metallic katana unsheathe / gong shimmer
    const ring = ac.createOscillator(); ring.type = 'sine';
    ring.frequency.setValueAtTime(hero === 'tea' ? 880 : 2200, t + 0.05);
    ring.frequency.exponentialRampToValueAtTime(hero === 'tea' ? 1320 : 3400, t + 0.35);
    const rg = ac.createGain(); rg.gain.setValueAtTime(0.14, t + 0.05); rg.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
    ring.connect(rg); rg.connect(sfxMasterGain); ring.start(t + 0.05); ring.stop(t + 0.44);
  }

  function playUltFinale() {
    if (sfxMuted) return;
    const ac = ensureContext(); if (!ac || !sfxMasterGain) return;
    const t = ac.currentTime;
    // Massive anime impact explosion + glass-shatter shimmer!
    const boom = ac.createOscillator(); boom.type = 'sine';
    boom.frequency.setValueAtTime(190, t); boom.frequency.exponentialRampToValueAtTime(24, t + 0.65);
    const bg = ac.createGain(); bg.gain.setValueAtTime(0.72, t); bg.gain.exponentialRampToValueAtTime(0.001, t + 0.68);
    boom.connect(bg); bg.connect(sfxMasterGain); boom.start(t); boom.stop(t + 0.70);

    const n = ac.createBufferSource(); n.buffer = noiseBuffer(ac, 0.42);
    const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(1800, t); f.frequency.exponentialRampToValueAtTime(280, t + 0.40);
    const ng = ac.createGain(); ng.gain.setValueAtTime(0.45, t); ng.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
    n.connect(f); f.connect(ng); ng.connect(sfxMasterGain); n.start(t);
  }

  function playPickup() {
    if (sfxMuted) return;
    const ac = ensureContext(); if (!ac || !sfxMasterGain) return;
    const t = ac.currentTime;
    [523, 659, 784, 1046].forEach((f, i) => {
      const osc = ac.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t + i * 0.055);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.18, t + i * 0.055);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.055 + 0.16);
      osc.connect(g); g.connect(sfxMasterGain);
      osc.start(t + i * 0.055); osc.stop(t + i * 0.055 + 0.18);
    });
  }

  function playWeaponSwap() {
    if (sfxMuted) return;
    const ac = ensureContext(); if (!ac || !sfxMasterGain) return;
    const t = ac.currentTime;
    const osc = ac.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(620, t);
    osc.frequency.exponentialRampToValueAtTime(1640, t + 0.08);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.14, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.10);
    osc.connect(g); g.connect(sfxMasterGain);
    osc.start(t); osc.stop(t + 0.11);
  }

  function playKO() {
    if (sfxMuted) return;
    const ac = ensureContext(); if (!ac || !sfxMasterGain) return;
    const t = ac.currentTime;
    const osc = ac.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(135, t);
    osc.frequency.exponentialRampToValueAtTime(26, t + 0.65);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.60, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.68);
    osc.connect(g); g.connect(sfxMasterGain);
    osc.start(t); osc.stop(t + 0.70);

    const g2 = ac.createOscillator();
    g2.type = 'triangle';
    g2.frequency.setValueAtTime(880, t);
    g2.frequency.exponentialRampToValueAtTime(440, t + 0.5);
    const gg = ac.createGain();
    gg.gain.setValueAtTime(0.22, t); gg.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
    g2.connect(gg); gg.connect(sfxMasterGain);
    g2.start(t); g2.stop(t + 0.56);
  }

  function playSirenPulse(high) {
    if (sfxMuted) return;
    const ac = ensureContext(); if (!ac || !sfxMasterGain) return;
    const t = ac.currentTime;
    const osc = ac.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(high ? 920 : 680, t);
    osc.frequency.linearRampToValueAtTime(high ? 980 : 640, t + 0.34);
    const filter = ac.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 1800;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.04);
    g.gain.linearRampToValueAtTime(0.09, t + 0.30);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
    osc.connect(filter); filter.connect(g); g.connect(sfxMasterGain);
    osc.start(t); osc.stop(t + 0.39);
  }

  function playStamp() {
    if (sfxMuted) return;
    const ac = ensureContext(); if (!ac || !sfxMasterGain) return;
    const t = ac.currentTime;
    const osc = ac.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(160, t);
    osc.frequency.exponentialRampToValueAtTime(40, t + 0.14);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.30, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(g); g.connect(sfxMasterGain);
    osc.start(t); osc.stop(t + 0.17);
  }

  function playWhirlwind() {
    if (sfxMuted) return;
    const ac = ensureContext(); if (!ac || !sfxMasterGain) return;
    const t = ac.currentTime;
    const src = ac.createBufferSource(); src.buffer = noiseBuffer(ac, 0.36);
    const flt = ac.createBiquadFilter(); flt.type = 'bandpass'; flt.Q.value = 3.2;
    flt.frequency.setValueAtTime(600, t); flt.frequency.exponentialRampToValueAtTime(2400, t + 0.18);
    flt.frequency.exponentialRampToValueAtTime(520, t + 0.35);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.36, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
    src.connect(flt); flt.connect(g); g.connect(sfxMasterGain); src.start(t);
  }

  function playEarthquake() {
    if (sfxMuted) return;
    const ac = ensureContext(); if (!ac || !sfxMasterGain) return;
    const t = ac.currentTime;
    const osc = ac.createOscillator(); osc.type = 'sine';
    osc.frequency.setValueAtTime(140, t); osc.frequency.exponentialRampToValueAtTime(28, t + 0.45);
    const g = ac.createGain(); g.gain.setValueAtTime(0.65, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
    osc.connect(g); g.connect(sfxMasterGain); osc.start(t); osc.stop(t + 0.50);
    const src = ac.createBufferSource(); src.buffer = noiseBuffer(ac, 0.35);
    const flt = ac.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = 520;
    const ng = ac.createGain(); ng.gain.setValueAtTime(0.42, t); ng.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    src.connect(flt); flt.connect(ng); ng.connect(sfxMasterGain); src.start(t);
  }

  function playBlink() {
    if (sfxMuted) return;
    const ac = ensureContext(); if (!ac || !sfxMasterGain) return;
    const t = ac.currentTime;
    const osc = ac.createOscillator(); osc.type = 'sine';
    osc.frequency.setValueAtTime(2800, t); osc.frequency.exponentialRampToValueAtTime(420, t + 0.11);
    const g = ac.createGain(); g.gain.setValueAtTime(0.28, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    osc.connect(g); g.connect(sfxMasterGain); osc.start(t); osc.stop(t + 0.13);
  }

  function playShuriken() {
    if (sfxMuted) return;
    const ac = ensureContext(); if (!ac || !sfxMasterGain) return;
    const t = ac.currentTime;
    for (let i = 0; i < 3; i++) {
      const osc = ac.createOscillator(); osc.type = 'triangle';
      osc.frequency.setValueAtTime(2600 + i * 240, t + i * 0.045);
      osc.frequency.exponentialRampToValueAtTime(900, t + i * 0.045 + 0.07);
      const g = ac.createGain(); g.gain.setValueAtTime(0.16, t + i * 0.045); g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.045 + 0.08);
      osc.connect(g); g.connect(sfxMasterGain); osc.start(t + i * 0.045); osc.stop(t + i * 0.045 + 0.09);
    }
  }

  function playRoar() {
    if (sfxMuted) return;
    const ac = ensureContext(); if (!ac || !sfxMasterGain) return;
    const t = ac.currentTime;
    [190, 380, 570].forEach((f, idx) => {
      const osc = ac.createOscillator(); osc.type = idx === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(f * 1.4, t); osc.frequency.exponentialRampToValueAtTime(f * 0.6, t + 0.34);
      const g = ac.createGain(); g.gain.setValueAtTime(0.20 / (idx + 1), t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      osc.connect(g); g.connect(sfxMasterGain); osc.start(t); osc.stop(t + 0.38);
    });
  }

  function playUppercut() {
    if (sfxMuted) return;
    const ac = ensureContext(); if (!ac || !sfxMasterGain) return;
    const t = ac.currentTime;
    const osc = ac.createOscillator(); osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, t); osc.frequency.exponentialRampToValueAtTime(1120, t + 0.22);
    const flt = ac.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = 2200;
    const g = ac.createGain(); g.gain.setValueAtTime(0.24, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    osc.connect(flt); flt.connect(g); g.connect(sfxMasterGain); osc.start(t); osc.stop(t + 0.26);
  }

  function playLand() {
    if (sfxMuted) return;
    const ac = ensureContext(); if (!ac || !sfxMasterGain) return;
    const t = ac.currentTime;
    const osc = ac.createOscillator(); osc.type = 'sine';
    osc.frequency.setValueAtTime(105, t); osc.frequency.exponentialRampToValueAtTime(38, t + 0.07);
    const g = ac.createGain(); g.gain.setValueAtTime(0.14, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    osc.connect(g); g.connect(sfxMasterGain); osc.start(t); osc.stop(t + 0.09);
  }

  function playClick() {
    if (sfxMuted) return;
    const ac = ensureContext(); if (!ac || !sfxMasterGain) return;
    const t = ac.currentTime;
    const osc = ac.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1100, t);
    osc.frequency.exponentialRampToValueAtTime(600, t + 0.045);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    osc.connect(g); g.connect(sfxMasterGain);
    osc.start(t); osc.stop(t + 0.055);
  }

  return {
    ensureContext, startBGM, stopBGM,
    toggleBgmMute, toggleSfxMute, isBgmMuted, isSfxMuted, getBassEnergy,
    playSlash, playHit, playParry, playIaidoCharge, playIaidoDash,
    playTeaSplash, playUltRoar, playUltFinale, playPickup, playWeaponSwap,
    playWhirlwind, playEarthquake, playBlink, playShuriken, playRoar, playUppercut, playLand,
    playKO, playSirenPulse, playStamp, playClick,
  };
})();
