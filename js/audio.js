'use strict';
/* =====================================================================
   AUDIO — sintetizador 8-bit (efectos) + secuenciador de música
   ===================================================================== */
const Sound = (() => {
  let ac = null, master = null, sfxBus = null, musBus = null, noiseBuf = null, ducked = false;
  const mtof = n => 440 * Math.pow(2, (n - 69) / 12);

  function init() {
    if (ac) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try { ac = new AC(); } catch (e) { return false; }
    master = ac.createGain(); master.gain.value = 0.9;
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
    master.connect(comp); comp.connect(ac.destination);
    sfxBus = ac.createGain(); sfxBus.connect(master);
    musBus = ac.createGain(); musBus.connect(master);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    applyVolumes();
    return true;
  }
  function applyVolumes() {
    if (!ac) return;
    const t = ac.currentTime;
    // volumen 0-10 (por defecto música 7 y efectos 8, que suenan igual que antes)
    sfxBus.gain.setTargetAtTime(Store.data.sfx ? 0.9 * Store.data.sfxVol / 8 : 0, t, 0.02);
    musBus.gain.setTargetAtTime(Store.data.music ? (ducked ? 0.1 : 0.34) * Store.data.musicVol / 7 : 0, t, 0.05);
  }
  function unlock() { if (init() && ac.state === 'suspended') ac.resume().catch(() => {}); }

  function tone(o) {
    if (!ac) return;
    const bus = o.bus || sfxBus;
    if (bus === sfxBus && !Store.data.sfx) return;
    if (bus === musBus && !Store.data.music) return;
    const t0 = o.at != null ? o.at : ac.currentTime + (o.t || 0);
    const dur = o.dur || 0.1;
    const osc = ac.createOscillator();
    osc.type = o.type || 'square';
    osc.frequency.setValueAtTime(o.f, t0);
    if (o.f2) {
      if (o.lin) osc.frequency.linearRampToValueAtTime(o.f2, t0 + dur);
      else osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t0 + dur);
    }
    if (o.vib) {
      const l = ac.createOscillator(), lg = ac.createGain();
      l.frequency.value = o.vib; lg.gain.value = o.vibAmt || 8;
      l.connect(lg); lg.connect(osc.frequency); l.start(t0); l.stop(t0 + dur + 0.05);
    }
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(o.vol || 0.15, t0 + (o.a || 0.004));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    let node = osc;
    if (o.lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(o.lp, t0); osc.connect(f); node = f; }
    node.connect(g); g.connect(bus);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }
  function noise(o) {
    if (!ac) return;
    const bus = o.bus || sfxBus;
    if (bus === sfxBus && !Store.data.sfx) return;
    if (bus === musBus && !Store.data.music) return;
    const t0 = o.at != null ? o.at : ac.currentTime + (o.t || 0);
    const dur = o.dur || 0.1;
    const src = ac.createBufferSource(); src.buffer = noiseBuf;
    const f = ac.createBiquadFilter(); f.type = o.ft || 'bandpass';
    f.frequency.setValueAtTime(o.ff || 1000, t0);
    if (o.ff2) f.frequency.exponentialRampToValueAtTime(o.ff2, t0 + dur);
    f.Q.value = o.q || 1;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(o.vol || 0.1, t0 + (o.a || 0.003));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(bus);
    src.start(t0, Math.random() * 0.5); src.stop(t0 + dur + 0.05);
  }

  /* ---------- Efectos ---------- */
  const sfx = {
    click() { tone({ type: 'square', f: 480, f2: 960, dur: 0.06, vol: 0.09 }); },
    select() { tone({ type: 'square', f: 760, dur: 0.035, vol: 0.06 }); tone({ type: 'square', f: 1140, dur: 0.035, vol: 0.05, t: 0.035 }); },
    back() { tone({ type: 'square', f: 600, f2: 300, dur: 0.07, vol: 0.07 }); },
    step() { noise({ ft: 'lowpass', ff: 650, dur: 0.04, vol: 0.05 }); },
    roll() { noise({ ft: 'bandpass', ff: 260, q: 2, dur: 0.07, vol: 0.035 }); },
    type() { tone({ type: 'square', f: rand(1700, 2500), dur: 0.018, vol: 0.035 }); },
    zap() { noise({ ft: 'highpass', ff: 5000, dur: 0.06, vol: 0.035 }); tone({ type: 'sawtooth', f: rand(900, 1300), dur: 0.04, vol: 0.02 }); },
    clank() { tone({ type: 'triangle', f: 170, f2: 80, dur: 0.14, vol: 0.2 }); noise({ ft: 'bandpass', ff: 2600, q: 7, dur: 0.12, vol: 0.09 }); tone({ type: 'square', f: 1320, dur: 0.06, vol: 0.025 }); },
    punch() { tone({ type: 'sine', f: 170, f2: 45, dur: 0.15, vol: 0.4 }); noise({ ft: 'lowpass', ff: 1800, dur: 0.07, vol: 0.22 }); },
    item() { [523.25, 659.25, 783.99, 1046.5].forEach((f, k) => tone({ type: 'square', f, dur: 0.11, vol: 0.07, t: k * 0.055 })); tone({ type: 'triangle', f: 2093, dur: 0.2, vol: 0.05, t: 0.22 }); },
    inhale() { noise({ ft: 'bandpass', ff: 700, ff2: 2000, q: 2.5, dur: 0.5, vol: 0.06, a: 0.2 }); },
    exhale() { noise({ ft: 'bandpass', ff: 1500, ff2: 400, q: 1.2, dur: 0.7, vol: 0.06, a: 0.04 }); },
    canOpen() { noise({ ft: 'highpass', ff: 2500, dur: 0.22, vol: 0.12, a: 0.002 }); tone({ type: 'square', f: 1500, f2: 800, dur: 0.03, vol: 0.05 }); },
    glug() { const f = rand(170, 240); tone({ type: 'sine', f, f2: f * 0.5, dur: 0.1, vol: 0.22 }); tone({ type: 'sine', f: f * 1.3, f2: f * 0.6, dur: 0.08, vol: 0.12, t: 0.06 }); },
    complete() { [659.25, 783.99, 1046.5, 1318.5].forEach((f, k) => tone({ type: 'square', f, dur: 0.1, vol: 0.075, t: k * 0.06 })); tone({ type: 'triangle', f: 261.6, dur: 0.3, vol: 0.12 }); },
    ko() {
      tone({ type: 'square', f: 1000, f2: 180, dur: 0.38, vol: 0.06, lin: true });
      tone({ type: 'sine', f: 120, f2: 40, dur: 0.25, vol: 0.45, t: 0.05 });
      [0.18, 0.42].forEach(t0 => { tone({ type: 'sine', f: 1760, dur: 0.5, vol: 0.09, t: t0 }); tone({ type: 'sine', f: 2637, dur: 0.4, vol: 0.05, t: t0 }); });
    },
    warn() { tone({ type: 'sawtooth', f: 620, dur: 0.07, vol: 0.06, lp: 2500 }); tone({ type: 'sawtooth', f: 500, dur: 0.08, vol: 0.06, t: 0.08, lp: 2500 }); },
    newTask() { tone({ type: 'square', f: 880, dur: 0.06, vol: 0.06 }); tone({ type: 'square', f: 1175, dur: 0.08, vol: 0.06, t: 0.07 }); },
    heart() { tone({ type: 'sine', f: 70, f2: 42, dur: 0.12, vol: 0.4 }); tone({ type: 'sine', f: 62, f2: 40, dur: 0.12, vol: 0.28, t: 0.17 }); },
    fired() {
      [392, 370, 349.2, 329.6].forEach((f, k) => tone({ type: 'sawtooth', f, f2: k === 3 ? f * 0.94 : 0, dur: k === 3 ? 0.9 : 0.32, vol: 0.09, t: k * 0.34, lp: 1200, vib: k === 3 ? 6 : 0, vibAmt: 7 }));
    },
    explode() { noise({ ft: 'lowpass', ff: 3500, ff2: 120, dur: 1.1, vol: 0.5, a: 0.003 }); tone({ type: 'sine', f: 110, f2: 28, dur: 0.9, vol: 0.55 }); },
    fuse() { tone({ type: 'sawtooth', f: 200, f2: 900, dur: 0.6, vol: 0.05, lin: true, lp: 1800 }); },
    count() { tone({ type: 'square', f: 440, dur: 0.12, vol: 0.09 }); },
    go() { tone({ type: 'square', f: 880, dur: 0.3, vol: 0.09 }); tone({ type: 'square', f: 1320, dur: 0.3, vol: 0.05 }); },
    record() { [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5].forEach((f, k) => tone({ type: 'square', f, dur: k === 6 ? 0.5 : 0.12, vol: 0.07, t: k * 0.1 })); },
    honk() { tone({ type: 'square', f: 415, dur: 0.22, vol: 0.05, lp: 1400 }); tone({ type: 'square', f: 523, dur: 0.22, vol: 0.04, lp: 1400 }); },
    pause() { tone({ type: 'square', f: 660, dur: 0.05, vol: 0.06 }); tone({ type: 'square', f: 440, dur: 0.07, vol: 0.06, t: 0.06 }); },
    cook() { noise({ ft: 'highpass', ff: rand(3000, 6000), dur: 0.08, vol: 0.035 }); if (Math.random() < 0.3) tone({ type: 'sine', f: rand(500, 900), f2: 200, dur: 0.06, vol: 0.03 }); },
    caught() { tone({ type: 'square', f: 300, f2: 150, dur: 0.18, vol: 0.09 }); tone({ type: 'square', f: 220, f2: 110, dur: 0.25, vol: 0.09, t: 0.18 }); noise({ ft: 'bandpass', ff: 900, q: 3, dur: 0.12, vol: 0.06 }); },
    crash() { noise({ ft: 'lowpass', ff: 2500, ff2: 200, dur: 0.6, vol: 0.5 }); tone({ type: 'square', f: 140, f2: 40, dur: 0.4, vol: 0.2 }); }
  };

  /* ---------- Motor de la moto ---------- */
  let eng = null;
  function engine(level) {
    if (!ac) return;
    const t = ac.currentTime;
    if (!eng && level > 0) {
      const o1 = ac.createOscillator(), o2 = ac.createOscillator(), f = ac.createBiquadFilter(), gn = ac.createGain();
      o1.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.value = 420; gn.gain.value = 0;
      o1.connect(f); o2.connect(f); f.connect(gn); gn.connect(sfxBus); o1.start(); o2.start();
      eng = { o1, o2, f, gn };
    }
    if (!eng) return;
    const on = level > 0 && Store.data.sfx;
    eng.gn.gain.setTargetAtTime(on ? 0.035 + 0.02 * level : 0, t, 0.08);
    const fr = 38 + 62 * level;
    eng.o1.frequency.setTargetAtTime(fr, t, 0.1); eng.o2.frequency.setTargetAtTime(fr * 0.5, t, 0.1);
    eng.f.frequency.setTargetAtTime(260 + 700 * level, t, 0.1);
  }

  /* ---------- Música ---------- */
  const M = (at, o) => Object.assign(o, { at, bus: musBus });
  const kick = (at, v) => tone(M(at, { type: 'sine', f: 150, f2: 42, dur: 0.22, vol: v }));
  const snare = (at, v) => { noise(M(at, { ft: 'bandpass', ff: 1900, q: 0.8, dur: 0.14, vol: v })); tone(M(at, { type: 'triangle', f: 210, f2: 120, dur: 0.08, vol: v * 0.5 })); };
  const clap = (at, v) => { noise(M(at, { ft: 'bandpass', ff: 1400, q: 1.2, dur: 0.12, vol: v })); noise(M(at + 0.012, { ft: 'bandpass', ff: 1400, q: 1.2, dur: 0.1, vol: v * 0.7 })); };
  const hat = (at, v, open) => noise(M(at, { ft: 'highpass', ff: 7000, dur: open ? 0.16 : 0.035, vol: v }));

  const ALPES_MEL = new Array(64).fill(0);
  Object.entries({ 0: 76, 2: 79, 4: 84, 6: 79, 8: 76, 10: 74, 12: 72, 16: 74, 18: 79, 20: 83, 22: 79, 24: 74, 28: 71,
    32: 72, 34: 76, 36: 81, 38: 76, 40: 72, 42: 71, 44: 69, 48: 69, 50: 72, 52: 77, 54: 76, 56: 74, 58: 72 })
    .forEach(([k, v]) => { ALPES_MEL[k] = v; });

  const TRACKS = {
    menu: { bpm: 100, step(s, at, sp) {
      const bar = (s >> 4) & 3, i = s & 15;
      const ch = [[57, 60, 64], [57, 60, 65], [55, 60, 64], [55, 59, 62]][bar];
      const root = [45, 41, 48, 43][bar];
      const n = ch[[0, 1, 2, 1][i & 3]] + (((i >> 2) & 1) ? 12 : 0);
      tone(M(at, { type: 'square', f: mtof(n), dur: sp * 0.9, vol: 0.03, lp: 2400 }));
      if ((i & 1) === 0) tone(M(at, { type: 'triangle', f: mtof(root), dur: sp * 1.9, vol: 0.13 }));
      if (i === 0 || i === 10) kick(at, 0.3);
      if (i === 4 || i === 12) snare(at, 0.07);
      if (i & 1) hat(at, 0.018);
    } },
    factory: { bpm: 126, step(s, at, sp) {
      const bar = (s >> 4) & 3, i = s & 15;
      const root = [36, 43, 45, 41][bar];
      const mel = ALPES_MEL[s & 63];
      if (mel) tone(M(at, { type: 'square', f: mtof(mel), dur: sp * 1.7, vol: 0.042, lp: 3200 }));
      if ([0, 3, 6, 8, 11, 14].includes(i)) tone(M(at, { type: 'triangle', f: mtof(root + (i === 6 || i === 14 ? 12 : 0)), dur: sp * 1.4, vol: 0.15 }));
      if (i % 8 === 0) kick(at, 0.32);
      if (i === 4 || i === 12) snare(at, 0.08);
      if ((i & 1) === 0) hat(at, 0.02);
    } },
    gym: { bpm: 136, step(s, at, sp) {
      const bar = (s >> 4) & 3, i = s & 15;
      const root = [40, 36, 43, 38][bar];
      if ((i & 1) === 0) tone(M(at, { type: 'sawtooth', f: mtof(root), dur: sp * 1.6, vol: 0.07, lp: 700 }));
      if ([0, 3, 6, 10, 12].includes(i)) {
        tone(M(at, { type: 'square', f: mtof(root + 24), dur: sp * 1.2, vol: 0.03, lp: 2000 }));
        tone(M(at, { type: 'square', f: mtof(root + 31), dur: sp * 1.2, vol: 0.024, lp: 2000 }));
      }
      if (i === 0 || i === 8 || i === 10) kick(at, 0.38);
      if (i === 4 || i === 12) snare(at, 0.11);
      if ((i & 1) === 0) hat(at, 0.025);
    } },
    kitchen: { bpm: 112, step(s, at, sp) {
      const bar = (s >> 4) & 3, i = s & 15;
      const ch = [[62, 65, 69, 72], [60, 64, 67, 71], [57, 60, 64, 67], [59, 62, 65, 69]][bar];
      const root = [38, 36, 33, 35][bar];
      if ([0, 3, 8, 11].includes(i)) tone(M(at, { type: 'triangle', f: mtof(root + (i >= 8 ? 7 : 0)), dur: sp * 2.2, vol: 0.16 }));
      if ([2, 6, 10, 13].includes(i)) ch.forEach((n, k) => tone(M(at, { type: 'square', f: mtof(n), dur: sp * 1.3, vol: 0.016 + (k === 3 ? 0.004 : 0), lp: 1700 })));
      if (i % 4 === 0) kick(at, 0.18);
      if (i % 2 === 1) noise(M(at, { ft: 'bandpass', ff: 5200, q: 3, dur: 0.05, vol: 0.03 }));
      if (i === 6 || i === 14) tone(M(at, { type: 'sine', f: 880, f2: 700, dur: 0.05, vol: 0.05 }));
    } },
    road: { bpm: 140, step(s, at, sp) {
      const bar = (s >> 4) & 3, i = s & 15;
      const root = [45, 41, 43, 40][bar];
      const arp = [57, 60, 64, 69, 64, 60][i % 6] + [0, -4, -2, -5][bar];
      tone(M(at, { type: 'sawtooth', f: mtof(root + ((i & 1) ? 12 : 0)), dur: sp * 0.9, vol: 0.06, lp: 900 }));
      tone(M(at, { type: 'square', f: mtof(arp + 12), dur: sp * 0.8, vol: 0.022, lp: 2600 }));
      if (i % 4 === 0) kick(at, 0.4);
      if (i === 4 || i === 12) snare(at, 0.12);
      if (i % 2 === 0) hat(at, 0.022);
    } },
    club: { bpm: 124, step(s, at, sp) {
      const bar = (s >> 4) & 3, i = s & 15;
      const root = [41, 37, 44, 39][bar];
      const ch = [[65, 68, 72], [65, 68, 73], [63, 68, 72], [63, 67, 70]][bar];
      if ((i & 3) === 0) kick(at, 0.45);
      if (i === 4 || i === 12) clap(at, 0.12);
      if ((i & 3) === 2) { hat(at, 0.05, true); tone(M(at, { type: 'sawtooth', f: mtof(root), dur: sp * 1.5, vol: 0.09, lp: 600 })); }
      if (i & 1) hat(at, 0.015);
      if (i === 3 || i === 6 || i === 11 || i === 14) ch.forEach(n => tone(M(at, { type: 'sawtooth', f: mtof(n), dur: sp * 0.9, vol: 0.022, lp: 2200 })));
    } }
  };

  const music = {
    track: null, name: '', next: 0, step: 0, start: 0, timer: null,
    play(name) {
      if (!ac || !TRACKS[name]) return;
      if (this.name === name && this.timer) return;
      this.stop();
      this.name = name; this.track = TRACKS[name]; this.step = 0;
      this.next = ac.currentTime + 0.08; this.start = this.next;
      this.timer = setInterval(() => this.tick(), 25);
    },
    stop() { if (this.timer) clearInterval(this.timer); this.timer = null; this.track = null; this.name = ''; },
    tick() {
      if (!this.track || !ac || ac.state !== 'running') return;
      const sp = 60 / this.track.bpm / 4;
      if (this.next < ac.currentTime - 0.25) this.next = ac.currentTime + 0.02;
      while (this.next < ac.currentTime + 0.12) {
        this.track.step(this.step, this.next, sp);
        this.next += sp; this.step++;
      }
    }
  };

  return {
    unlock, sfx, music, engine,
    ready: () => !!ac,
    setMusic(on) { Store.data.music = on; Store.save(); applyVolumes(); },
    setSfx(on) { Store.data.sfx = on; Store.save(); applyVolumes(); },
    duck(on) { ducked = on; applyVolumes(); },
    volumes() { applyVolumes(); },
    suspend() { engine(0); if (ac && ac.state === 'running') ac.suspend().catch(() => {}); },
    resume() { if (ac && ac.state === 'suspended') ac.resume().catch(() => {}); },
    /** Pulsos desde que empezó la canción (para sincronizar luces) */
    beat() {
      if (music.track && ac) return Math.max(0, (ac.currentTime - music.start) * music.track.bpm / 60);
      return NOW * 124 / 60;
    }
  };
})();
