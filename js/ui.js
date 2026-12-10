'use strict';
/* =====================================================================
   INTERFAZ — pantallas, menú, HUD, pausa, récords y bucle principal
   ===================================================================== */
const NAMES = { alpes: 'ALPES', lentxo: 'LENTXO', mane: 'MAÑE', jordi: 'JORDI', kask: 'KASK' };
const TRACK = { factory: 'factory', gym: 'gym', club: 'club', restaurant: 'kitchen', road: 'road' };

function drawPortrait(g, id, t, live) {
  const C = CHARS[id];
  g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 32, 32);
  switch (C.place) {
    case 'factory': tiles(g, 0, 0, 32, 32, 8, '#0f172a', '#0c1324', '#1e293b'); R(g, 0, 0, 32, 7, '#111827'); R(g, 0, 6, 32, 1, '#00f0ff'); R(g, 3, 1, 9, 4, '#0b1d3a'); P(g, 5, 3, '#fde68a'); P(g, 9, 2, '#67e8f9'); break;
    case 'gym': tiles(g, 0, 0, 32, 32, 8, '#111827', '#1a2130', '#0b0f19'); R(g, 0, 0, 32, 7, '#1f2937'); R(g, 0, 6, 32, 1, '#ff9800'); R(g, 20, 1, 10, 5, '#4b6478'); break;
    case 'club': {
      tiles(g, 0, 0, 32, 32, 8, '#12052b', '#0a0218', '#1b0a33');
      const b = Math.floor(t * 2);
      for (let k = 0; k < 4; k++) { g.globalAlpha = 0.45; R(g, ((k * 3 + b) % 4) * 8, 8 + ((k + b) % 3) * 8, 8, 8, NEON[k]); }
      g.globalAlpha = 1; R(g, 0, 0, 32, 7, '#0a0012'); ptext(g, 'NEON', 16, 0, (Math.floor(t * 7) % 9) ? '#ff4ff8' : '#7a1f78', 1, 'center');
      break;
    }
    case 'restaurant': tiles(g, 0, 0, 32, 32, 8, '#3b0712', '#27040a', '#4a1a10'); R(g, 0, 0, 32, 7, '#5b1222'); R(g, 0, 6, 32, 1, '#92400e'); R(g, 22, 1, 7, 4, '#b45309'); R(g, 23, 2, 5, 2, '#1e3a8a'); break;
    case 'road': {
      R(g, 0, 0, 32, 32, '#0f3d22'); R(g, 4, 0, 24, 32, '#1e293b'); R(g, 4, 0, 1, 32, '#f8fafc'); R(g, 27, 0, 1, 32, '#ff3d00');
      const o = Math.floor(t * 40) % 12;
      for (let y = o - 12; y < 32; y += 12) R(g, 15, y, 2, 6, '#e2e8f0');
      break;
    }
  }
  if (C.moto) { g.drawImage(motoSprite(0, false, live ? Math.floor(t * 10) & 1 : 0), 6, 0); return; }
  const fr = live ? (Math.floor(t * 2.5) % 2 ? 1 : 0) : 0;
  let pose = 'idle';
  if (live && Math.floor(t / 2.4) % 3 === 2) pose = id === 'mane' ? 'guard' : id === 'jordi' ? 'tray' : 'work';
  drawChar(g, C.look, { dir: 'down', frame: fr, pose, expr: live && pose !== 'idle' && id === 'mane' ? 'angry' : 'normal' }, 16, C.chair ? 31 : 30, !!C.chair);
  if (pose === 'tray') { R(g, 9, 17, 14, 2, '#cbd5e1'); R(g, 11, 13, 5, 4, '#5d2e12'); R(g, 11, 15, 5, 2, '#ffd23f'); R(g, 17, 13, 5, 4, '#5d2e12'); R(g, 17, 15, 5, 2, '#ffd23f'); }
}

const UI = {
  touch: false, screen: 'title', cd: null, hc: {}, bgT: 0, portT: 0, cigT: 0, cigParts: [],

  init() {
    if (XMAS) {
      document.body.classList.add('xmas');
      document.querySelectorAll('.xmas-hat').forEach(el => el.removeAttribute('hidden'));
      document.querySelectorAll('.cabinet').forEach(p => {
        const l = document.createElement('div'); l.className = 'xmas-lights'; l.setAttribute('aria-hidden', 'true');
        for (let i = 0; i < 16; i++) l.appendChild(document.createElement('i'));
        p.prepend(l);
      });
    }
    this.touch = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || ('ontouchstart' in window && Math.min(innerWidth, innerHeight) < 900);
    // tarjetas de personaje
    const grid = $('char-grid');
    for (const id of CHAR_IDS) {
      const b = document.createElement('button');
      b.className = 'char-card'; b.dataset.char = id; b.setAttribute('role', 'radio');
      b.style.setProperty('--c', CHARS[id].accent);
      b.innerHTML = '<canvas class="char-port" width="32" height="32" aria-hidden="true"></canvas><span class="char-name"></span><span class="char-place"></span><span class="char-best"><span class="lbl"></span> <b></b></span>';
      b.querySelector('.char-name').textContent = NAMES[id];
      b.addEventListener('click', () => { Sound.unlock(); Sound.sfx.select(); this.setChar(id); });
      grid.appendChild(b);
    }
    document.querySelectorAll('.cigs').forEach(el => { for (let i = 0; i < +el.dataset.cigs; i++) el.appendChild(document.createElement('i')); });
    document.querySelectorAll('.diff-btn').forEach(b => b.addEventListener('click', () => { Sound.unlock(); Sound.sfx.select(); this.setDiff(b.dataset.diff); }));
    document.querySelectorAll('.mode-btn').forEach(b => b.addEventListener('click', () => { Sound.unlock(); Sound.sfx.select(); this.setMode(b.dataset.mode); }));
    const dg = $('day-grid');
    for (let d = 1; d <= 7; d++) {
      const b = document.createElement('button');
      b.className = 'day-btn'; b.dataset.day = d; b.setAttribute('role', 'radio');
      b.innerHTML = '<span class="dn"><span class="dl"></span><span class="dd"></span></span><span class="stars"></span>';
      b.addEventListener('click', () => { Sound.unlock(); Sound.sfx.select(); this.setDay(d); });
      dg.appendChild(b);
    }
    $('btn-shop').addEventListener('click', () => { Sound.sfx.click(); this.showShop(); });
    $('btn-shop-o').addEventListener('click', () => { Sound.sfx.click(); $('over').classList.remove('show'); G.state = 'idle'; this.showShop(); });
    $('shop-back').addEventListener('click', () => { Sound.sfx.back(); this.show('menu'); this.refreshMenu(); });
    $('shop-play').addEventListener('click', () => { Sound.sfx.click(); this.showHowto(); });
    const ico = (cv, name) => { const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 16, 16); g.drawImage(icon(name), 0, 0); };
    ico($('shop-coin'), 'coin'); document.querySelectorAll('.coin-ico').forEach(c => ico(c, 'coin'));
    ico($('btn-gum').querySelector('canvas'), 'gum'); ico($('btn-patch').querySelector('canvas'), 'patch');
    $('btn-gum').addEventListener('click', () => Game.useItem('gum'));
    $('btn-patch').addEventListener('click', () => Game.useItem('patch'));
    ['btn-gum', 'btn-patch'].forEach(id => $(id).addEventListener('pointerdown', e => e.stopPropagation()));
    $('btn-next').addEventListener('click', () => { Sound.sfx.click(); G.day = Math.min(7, G.day + 1); this.restart(); });
    $('btn-lang').addEventListener('click', () => { Sound.unlock(); Sound.sfx.click(); this.setLang(Store.data.lang === 'es' ? 'en' : 'es'); });
    $('btn-continue').addEventListener('click', () => { Sound.unlock(); Sound.sfx.click(); this.showHowto(); });
    $('btn-back').addEventListener('click', () => { Sound.sfx.back(); this.show('menu'); });
    $('btn-accept').addEventListener('click', () => { Sound.unlock(); Sound.sfx.click(); this.startGame(); });
    $('scr-title').addEventListener('click', () => this.leaveTitle());
    $('tut-skip').addEventListener('click', () => { if (!G.tut) return; Sound.sfx.click(); G.tut.i = G.tut.list.length - 1; G.tut.t = 0; Tut.show(); });
    $('btn-opt').addEventListener('click', () => { Sound.unlock(); Sound.sfx.click(); this.openOptions(); });
    $('btn-opt-p').addEventListener('click', () => { Sound.sfx.click(); this.openOptions(); });
    this.initOptions();
    const fs = $('btn-fs');
    if (!document.fullscreenEnabled) fs.hidden = true;
    fs.addEventListener('click', () => {
      Sound.sfx.click();
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      else document.documentElement.requestFullscreen().catch(() => {});
    });
    const standalone = window.matchMedia && (matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches);
    if (standalone) fs.hidden = true;
    let installEvt = null;
    const inst = $('btn-install');
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; inst.hidden = false; });
    window.addEventListener('appinstalled', () => { installEvt = null; inst.hidden = true; });
    inst.addEventListener('click', async () => {
      Sound.sfx.click();
      if (!installEvt) return;
      installEvt.prompt();
      try { await installEvt.userChoice; } catch (e) { }
      installEvt = null; inst.hidden = true;
    });
    $('btn-pause').addEventListener('click', () => this.togglePause());
    $('btn-resume').addEventListener('click', () => { Sound.sfx.click(); this.resume(); });
    $('btn-restart').addEventListener('click', () => { Sound.sfx.click(); this.restart(); });
    $('btn-menu-p').addEventListener('click', () => { Sound.sfx.back(); this.toMenu(); });
    $('btn-retry').addEventListener('click', () => { Sound.sfx.click(); this.restart(); });
    $('btn-menu-o').addEventListener('click', () => { Sound.sfx.back(); this.toMenu(); });
    $('tgl-music').addEventListener('click', () => this.setMusic(!Store.data.music));
    $('tgl-sfx').addEventListener('click', () => this.setSfx(!Store.data.sfx));
    $('tgl-crt').addEventListener('click', () => { Store.data.crt = !Store.data.crt; Store.save(); this.syncToggles(); Sound.sfx.click(); });

    const first = () => { Sound.unlock(); if (this.screen !== 'game') Sound.music.play('menu'); };
    window.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !this.touch) { this.touch = true; this.layout(); } first(); }, { passive: true });
    window.addEventListener('keydown', first);
    document.addEventListener('visibilitychange', () => { if (document.hidden) { this.pause(); Sound.suspend(); } else Sound.resume(); });
    window.addEventListener('blur', () => this.pause());
    let rz = 0;
    window.addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { this.layout(); this.sizeBg(); }); });

    this.sizeBg();
    this.setLang(Store.data.lang, true);
    this.setChar(Store.data.char, true);
    this.setDiff(Store.data.diff, true);
    this.syncToggles();
  },

  /* ---------- menú ---------- */
  show(name) {
    this.screen = name;
    ['title', 'menu', 'howto', 'game', 'shop'].forEach(n => $('scr-' + n).classList.toggle('active', n === name));
    document.body.classList.toggle('playing', name === 'game');
  },
  applyI18n() {
    document.documentElement.lang = Store.data.lang;
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = tr(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-label]').forEach(el => { const s = tr(el.dataset.i18nLabel); el.setAttribute('aria-label', s); el.title = s; });
    document.querySelectorAll('.char-card').forEach(b => { b.querySelector('.char-place').textContent = tr(b.dataset.char + '_place'); });
    this.refreshMenu();
    this.syncToggles();
  },
  setLang(l, quiet) {
    Store.data.lang = DICT[l] ? l : 'es'; Store.save();
    document.querySelectorAll('#btn-lang .lf').forEach(f => f.classList.toggle('on', f.dataset.lang === Store.data.lang));
    this.applyI18n();
  },
  setChar(id, quiet) {
    Store.data.char = id; Store.save();
    document.querySelectorAll('.char-card').forEach(b => b.setAttribute('aria-checked', b.dataset.char === id));
    document.documentElement.style.setProperty('--accent', CHARS[id].accent);
    if (!Store.unlocked(id, Store.data.day)) { let d = 1; while (d < 7 && Store.unlocked(id, d + 1)) d++; Store.data.day = d; Store.save(); }
    this.refreshMenu();
  },
  setMode(m) {
    Store.data.mode = m === 'arcade' ? 'arcade' : 'story'; Store.save();
    this.refreshMenu();
  },
  setDay(d) {
    if (!Store.unlocked(Store.data.char, d)) return;
    Store.data.day = d; Store.save();
    this.refreshMenu();
  },
  setDiff(d, quiet) {
    Store.data.diff = d; Store.save();
    document.querySelectorAll('.diff-btn').forEach(b => b.setAttribute('aria-checked', b.dataset.diff === d));
    this.refreshMenu();
  },
  refreshMenu() {
    const story = Store.data.mode === 'story';
    document.querySelectorAll('.char-card').forEach(b => {
      const id = b.dataset.char;
      if (story) {
        let done = 0; for (let d = 1; d <= 7; d++) if (Store.stars(id, d) > 0) done++;
        b.querySelector('.lbl').textContent = tr('day');
        b.querySelector('b').textContent = done + '/7' + (Store.data.quit[id] ? tr('quitTag') : '');
      } else {
        const v = Store.best(id, Store.data.diff);
        b.querySelector('.lbl').textContent = tr('best');
        b.querySelector('b').textContent = CHARS[id].moto ? v + ' M' : v;
      }
    });
    document.querySelectorAll('.mode-btn').forEach(b => b.setAttribute('aria-checked', b.dataset.mode === Store.data.mode));
    $('t-choose-diff').textContent = tr(story ? 'chooseDay' : 'chooseDiff');
    $('day-grid').hidden = !story; $('diff-grid').hidden = story;
    $('btn-shop').hidden = !story; $('menu-coins').textContent = Store.data.coins;
    const c = Store.data.char;
    document.querySelectorAll('.day-btn').forEach(b => {
      const d = +b.dataset.day, open = Store.unlocked(c, d);
      b.disabled = !open;
      b.classList.toggle('has-boss', !!DAYS[d - 1].boss && !CHARS[c].moto);
      b.setAttribute('aria-checked', d === Store.data.day);
      b.querySelector('.dl').textContent = open ? tr('dayN') : '';
      b.querySelector('.dd').textContent = open ? d : '🔒';
      b.querySelector('.stars').innerHTML = starsHtml(Store.stars(c, d));
      b.setAttribute('aria-label', tr('dayN') + d + (open ? ' · ' + Store.stars(c, d) + '/3' : ''));
    });
  },
  menuKey(e) {
    if (this.screen === 'menu') {
      const i = CHAR_IDS.indexOf(Store.data.char);
      if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') {
        e.preventDefault();
        const n = (i + (e.code === 'ArrowRight' ? 1 : -1) + CHAR_IDS.length) % CHAR_IDS.length;
        Sound.sfx.select(); this.setChar(CHAR_IDS[n]);
      } else if (e.code === 'Enter' && document.activeElement === document.body) { e.preventDefault(); Sound.sfx.click(); this.showHowto(); }
    } else if (this.screen === 'shop') {
      if (e.code === 'Escape') { Sound.sfx.back(); this.show('menu'); this.refreshMenu(); }
    } else if (this.screen === 'howto') {
      if (e.code === 'Escape') { Sound.sfx.back(); this.show('menu'); }
      else if (e.code === 'Enter' && document.activeElement === document.body) { e.preventDefault(); this.startGame(); }
    }
  },
  setMusic(on) { Sound.setMusic(on); if (on && this.screen !== 'game') Sound.music.play('menu'); this.syncToggles(); },
  setSfx(on) { Sound.setSfx(on); if (on) Sound.sfx.click(); this.syncToggles(); },
  syncToggles() {
    const fsOn = !!document.fullscreenElement;
    [['tgl-music', Store.data.music], ['tgl-sfx', Store.data.sfx], ['tgl-crt', Store.data.crt], ['opt-crt', Store.data.crt], ['opt-vib', Store.data.vib], ['opt-fs', fsOn]].forEach(([id, v]) => {
      const b = $(id); b.setAttribute('aria-pressed', v); b.querySelector('b').textContent = tr(v ? 'on' : 'off');
    });
    document.querySelectorAll('#options .vol').forEach(el => {
      const k = el.dataset.vol, v = Store.data[k] ? Store.data[k + 'Vol'] : 0;
      el.querySelectorAll('.vol-bar i').forEach((p, i) => { p.classList.toggle('on', i < v); p.classList.toggle('hi', i >= 7); });
    });
    document.body.classList.toggle('no-crt', !Store.data.crt);
  },

  /* ---------- PANTALLA DE TÍTULO ---------- */
  leaveTitle() {
    if (this.screen !== 'title') return;
    Sound.unlock(); Sound.sfx.go();
    this.show('menu'); this.refreshMenu();
    Sound.music.play('menu');
    setTimeout(() => $('btn-continue').focus({ preventScroll: true }), 60);
  },
  drawTitle(t, dt) {
    // frase que se escribe letra a letra
    const full = tr('tagline'), el = $('ts-tag');
    this.tagT = (this.tagT || 0) + dt;
    const n = REDUCED ? full.length : Math.max(0, Math.min(full.length, Math.floor((this.tagT - 0.8) * 28)));
    const txt = full.slice(0, n);
    if (el.textContent !== txt) el.textContent = txt;
    el.setAttribute('aria-label', full);
    // los 5 personajes en fila; de vez en cuando uno lo celebra
    const g = $('ts-chars').getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 150, 46);
    g.fillStyle = 'rgba(0,0,0,0.35)';
    const cheer = Math.floor(t / 1.6) % CHAR_IDS.length, cheerOn = (t % 1.6) < 0.8;
    CHAR_IDS.forEach((id, k) => {
      const C = CHARS[id], x = 15 + k * 30, y = 42;
      oval(g, x, y, 9, 2, 'rgba(0,0,0,0.35)');
      const up = k === cheer && cheerOn && !C.chair;
      const fr = REDUCED ? 0 : (Math.floor(t * 4 + k) % 2 ? 1 : 0);
      drawChar(g, C.look, { dir: 'down', frame: up ? 0 : fr, pose: up ? 'up' : 'idle', expr: up ? 'happy' : 'normal' }, x, y, !!C.chair);
    });
  },

  /* ---------- OPCIONES ---------- */
  initOptions() {
    document.querySelectorAll('#options .vol').forEach(el => {
      const k = el.dataset.vol, bar = el.querySelector('.vol-bar');
      for (let i = 0; i < 10; i++) { const p = document.createElement('i'); p.addEventListener('click', () => this.setVol(k, i + 1)); bar.appendChild(p); }
      el.querySelectorAll('.vol-b').forEach(b => b.addEventListener('click', () => this.setVol(k, (Store.data[k] ? Store.data[k + 'Vol'] : 0) + +b.dataset.d)));
    });
    $('opt-crt').addEventListener('click', () => { Store.data.crt = !Store.data.crt; Store.save(); this.syncToggles(); Sound.sfx.click(); });
    $('opt-vib').addEventListener('click', () => { Store.data.vib = !Store.data.vib; Store.save(); this.syncToggles(); Sound.sfx.click(); vib(40); });
    const fsb = $('opt-fs');
    if (!document.fullscreenEnabled) fsb.hidden = true;
    fsb.addEventListener('click', () => {
      Sound.sfx.click();
      const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
      Promise.resolve(p).catch(() => {}).then(() => this.syncToggles());
    });
    document.addEventListener('fullscreenchange', () => this.syncToggles());
    $('opt-lang').addEventListener('click', () => { Sound.sfx.click(); this.setLang(Store.data.lang === 'es' ? 'en' : 'es'); this.renderControls(); });
    $('opt-back').addEventListener('click', () => { Sound.sfx.back(); this.closeOptions(); });
    const rs = $('opt-reset');
    rs.addEventListener('click', () => {
      if (!rs.classList.contains('sure')) {
        rs.classList.add('sure'); rs.textContent = tr('resetSure'); Sound.sfx.warn();
        clearTimeout(this.resetT); this.resetT = setTimeout(() => { rs.classList.remove('sure'); rs.textContent = tr('reset'); }, 3000);
        return;
      }
      clearTimeout(this.resetT);
      Object.assign(Store.data, { best: {}, stars: {}, coins: 0, up: {}, inv: {}, cigs: {}, quit: {}, day: 1 });
      Store.save();
      rs.classList.remove('sure'); rs.textContent = tr('resetDone'); Sound.sfx.back();
      setTimeout(() => { rs.textContent = tr('reset'); }, 1800);
      this.refreshMenu();
    });
    $('options').addEventListener('click', e => { if (e.target === $('options')) this.closeOptions(); });
  },
  setVol(k, v) {
    v = clamp(v, 0, 10);
    Store.data[k + 'Vol'] = v || Store.data[k + 'Vol'];
    Store.data[k] = v > 0;
    if (v > 0) Store.data[k + 'Vol'] = v;
    Store.save(); Sound.volumes();
    if (k === 'music' && v > 0 && this.screen !== 'game') Sound.music.play('menu');
    if (k === 'sfx' && v > 0) Sound.sfx.click();
    this.syncToggles();
  },
  renderControls() {
    const rows = [tr('ctrlHead')].concat(tr('ctrl'));
    $('opt-ctrl').innerHTML = rows.map((r, i) => r.map((c, j) => '<span class="' + (i === 0 ? 'h' : j === 0 ? 'k' : '') + (j === 3 ? ' c3' : '') + '">' + c + '</span>').join('')).join('');
  },
  openOptions() {
    this.optOpen = true; this.renderControls(); this.syncToggles();
    $('options').classList.add('show');
    setTimeout(() => $('opt-back').focus({ preventScroll: true }), 40);
  },
  closeOptions() {
    if (!this.optOpen) return;
    this.optOpen = false; $('options').classList.remove('show');
    const back = this.screen === 'game' ? $('btn-resume') : $('btn-opt');
    if (back) back.focus({ preventScroll: true });
  },

  showHowto() {
    const id = Store.data.char, C = CHARS[id];
    $('howto-name').textContent = NAMES[id];
    $('howto-sub').textContent = tr(id + '_title');
    $('howto-port').style.borderColor = C.accent; $('howto-port').style.boxShadow = '0 0 18px ' + C.accent;
    const ul = $('howto-list'); ul.textContent = '';
    const rows = tr(id + '_inst').slice();
    if (Store.data.mode === 'story') {
      const day = Store.data.day, goal = GOALS[id][day - 1];
      const g = (C.moto ? tr('instRoad') : tr('instGoal')).slice();
      g[1] = tr('dayN') + day; g[2] = g[2].replace('{n}', goal).replace('{u}', tr(id + '_score').toLowerCase());
      rows.unshift(g);
      if (DAYS[day - 1].boss && !C.moto) rows.splice(2, 0, tr('instBoss'));
      const w = tr(C.vice === 'drink' ? 'cigsDrink' : 'cigsSmoke').toLowerCase();
      const kit = tr('instKit').slice(); if (this.touch) kit[2] = kit[2].replace(/ \([QF]\)/g, '');
      rows.push(kit);
      const q = tr('instQuit').slice(); q[2] = q[2].replace('{w}', w).replace('{m}', QUIT_LIMIT); rows.push(q);
    }
    for (const [ico, badge, txt] of rows) {
      const li = document.createElement('li');
      if (ico === 'boss') li.className = 'danger';
      const cv = document.createElement('canvas'); cv.width = 16; cv.height = 16; cv.setAttribute('aria-hidden', 'true');
      cv.getContext('2d').drawImage(icon(ico), 0, 0);
      const b = document.createElement('span'); b.className = 'badge'; b.textContent = badge;
      const s = document.createElement('span'); s.className = 'txt';
      txt.split(/(\*[^*]+\*|_[^_]+_)/).forEach(part => {
        if (!part) return;
        if (part[0] === '*' || part[0] === '_') { const e = document.createElement('span'); e.className = part[0] === '*' ? 'hl' : 'hl-g'; e.textContent = part.slice(1, -1); s.appendChild(e); }
        else s.appendChild(document.createTextNode(part));
      });
      li.append(cv, b, s); ul.appendChild(li);
    }
    $('howto-ctrl').textContent = tr((this.touch ? 'ctrlTouch' : 'ctrlKeys') + (C.moto ? 'Moto' : ''));
    this.show('howto');
    $('scr-howto').querySelector('.panel').scrollTop = 0;
  },

  /* ---------- partida ---------- */
  startGame() {
    Sound.unlock();
    $('pause').classList.remove('show'); $('over').classList.remove('show');
    clearTimeout(this.bannerT); $('countdown').className = ''; $('countdown').textContent = '';
    this.show('game');
    const id = Store.data.char, C = CHARS[id], sg = $('scr-game');
    sg.classList.toggle('touch', this.touch); sg.classList.toggle('moto', !!C.moto);
    document.documentElement.style.setProperty('--accent', C.accent);
    const portrait = innerHeight >= innerWidth;
    sg.classList.toggle('portrait', portrait); sg.classList.toggle('landscape', !portrait);
    const r = $('stage').getBoundingClientRect();
    let aw = r.width - this.edge() * 2, ah = r.height - this.edge() * 2;
    if (this.touch && !portrait) aw = r.width - 2 * this.sidePanel(r.width);
    const orient = aw / Math.max(1, ah) < 1.0 ? 'port' : 'land';
    Game.start(id, Store.data.diff, orient, Store.data.mode, Store.data.day, this.worldSize(orient, aw, ah));
    const cv = $('game'); cv.width = G.L.W; cv.height = G.L.H;
    this.ctx = cv.getContext('2d');
    this.layout(); this.setupHud();
    this.cd = { t: 0, step: -1 };
    Input.reset();
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    Sound.music.stop(); Sound.duck(false);
  },
  setupHud() {
    const id = G.char, C = G.C;
    $('hud-score-label').textContent = tr(id + '_score');
    $('hud-urge-label').textContent = tr(id + '_urge');
    const draw = (cid, name) => { const g = $(cid).getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 16, 16); g.drawImage(icon(name), 0, 0); };
    draw('hud-ico', C.icon); draw('hud-urge-ico', C.vice === 'drink' ? 'beer' : 'cig');
    $('hud-inv').hidden = id !== 'jordi';
    $('hud-items').hidden = G.mode !== 'story';
    this.hudItems();
    this.best = Store.best(id, Store.data.diff);
    $('hud-best-label').textContent = tr(G.mode === 'story' ? 'day' : 'best');
    $('hud-best').textContent = G.mode === 'story' ? G.day + '/7' : this.best;
    $('act-label').innerHTML = tr(id + '_btn');
    this.hc = { score: -1, urge: -1, choco: -1, act: '' };
    $('hud-score').textContent = '0';
    $('hud-best').parentElement.classList.remove('beaten');
  },
  hud() {
    const hc = this.hc;
    if (G.score !== hc.score) {
      const el = $('hud-score');
      el.textContent = G.mode === 'story' ? G.score + '/' + G.goal : G.score;
      if (hc.score >= 0 && !G.C.moto) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
      hc.score = G.score;
      if (G.mode === 'story') {
        el.style.color = G.score >= G.goal ? 'var(--green)' : '';
      } else {
        el.style.color = '';
        const beat = G.score > this.best && this.best > 0;
        $('hud-best').textContent = Math.max(this.best, G.score);
        $('hud-best').parentElement.classList.toggle('beaten', beat);
      }
    }
    const u = Math.round(G.urge * 2) / 2;
    if (u !== hc.urge) {
      hc.urge = u;
      const f = $('meter-fill');
      f.style.width = u + '%';
      f.style.background = u > 75 ? '' : u > 50 ? 'linear-gradient(90deg, #ffea00, #ff9100)' : 'linear-gradient(90deg, #00ff88, #76ff03)';
      $('meter').classList.toggle('danger', u > 75);
    }
    const pOn = G.patchT > 0;
    if (pOn !== hc.patch) { hc.patch = pOn; $('btn-patch').classList.toggle('on', pOn); }
    if (G.char === 'jordi' && G.choco !== hc.choco) {
      hc.choco = G.choco;
      const g = $('hud-inv').getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 36, 16);
      for (let k = 0; k < 2; k++) {
        if (k < G.choco) g.drawImage(icon('choco'), k * 18, 0);
        else { g.globalAlpha = 0.25; g.drawImage(tint(icon('choco'), '#9d4edd'), k * 18, 0); g.globalAlpha = 1; }
      }
    }
    if (this.touch && !G.C.moto) {
      const key = G.canAct ? G.actKey : '';
      if (key !== hc.act) {
        hc.act = key;
        $('act-label').innerHTML = key ? tr(key) : tr(G.char + '_btn');
        $('act-btn').classList.toggle('ready', !!key);
      }
    }
  },
  countdownTick(dt) {
    const cd = this.cd;
    if (!cd || G.state === 'paused') return;
    cd.t += dt;
    const step = Math.min(4, Math.floor(cd.t / 0.75));
    if (step !== cd.step) {
      cd.step = step;
      const box = $('countdown');
      if (step <= 3) {
        box.classList.add('show'); box.textContent = '';
        const s = document.createElement('span');
        s.textContent = step < 3 ? String(3 - step) : tr(G.char + '_go');
        if (step === 3) s.className = 'go';
        box.appendChild(s);
        if (G.mode === 'story') {
          const sub = document.createElement('div'); sub.className = 'sub';
          sub.textContent = tr('dayN') + G.day + ' · ' + tr('goalTxt') + G.goal + ' ' + tr(G.char + '_score');
          box.appendChild(sub);
          if (G.boss) { const w = document.createElement('div'); w.className = 'sub boss-warn'; w.textContent = tr('bossWarn'); box.appendChild(w); }
        }
        if (step < 3) Sound.sfx.count();
        else { Sound.sfx.go(); if (G.state === 'countdown') G.state = 'play'; Sound.music.play(TRACK[G.L.place]); }
      } else { box.classList.remove('show'); box.textContent = ''; this.cd = null; }
    }
  },
  // margen alrededor del escenario y ancho de los paneles laterales (móvil en horizontal)
  edge() { return 3; },
  sidePanel(w) { return Math.round(Math.min(170, Math.max(124, w * 0.19))); },
  pixelScale(s) { return (window.devicePixelRatio || 1) < 1.5 && s >= 1 ? Math.floor(s) : s; },
  // tamaño del mapa para que llene la pantalla (como mucho un 45 % más grande que el base)
  worldSize(orient, aw, ah) {
    const B = BASE[orient], s = this.pixelScale(Math.min(aw / B.W, ah / B.H));
    return {
      W: clamp(Math.floor(aw / s), B.W, Math.round(B.W * 1.45)),
      H: clamp(Math.floor(ah / s), B.H, Math.round(B.H * 1.45))
    };
  },
  layout() {
    if (this.screen !== 'game' || !G.L) return;
    const sg = $('scr-game'), portrait = innerHeight >= innerWidth;
    sg.classList.toggle('portrait', portrait); sg.classList.toggle('landscape', !portrait);
    sg.classList.toggle('touch', this.touch);
    const r = $('stage').getBoundingClientRect(), L = G.L;
    let aw = r.width - this.edge() * 2, ah = r.height - this.edge() * 2;
    if (this.touch && !portrait) aw = r.width - 2 * this.sidePanel(r.width);
    let s = this.pixelScale(Math.min(aw / L.W, ah / L.H));
    s = Math.max(0.4, s);
    const cw = Math.floor(L.W * s), ch = Math.floor(L.H * s), c = $('game');
    c.style.width = cw + 'px'; c.style.height = ch + 'px';
    document.documentElement.style.setProperty('--px', s + 'px');
    sg.style.setProperty('--gutter', Math.max(0, (r.width - cw - 6) / 2) + 'px');
  },
  togglePause() { if (G.state === 'paused') this.resume(); else this.pause(); },
  pause() {
    if (this.screen !== 'game' || (G.state !== 'play' && G.state !== 'countdown')) return;
    G.prev = G.state; G.state = 'paused';
    $('pause').classList.add('show'); this.syncToggles();
    Sound.duck(true); Sound.engine(0); Input.reset(); Sound.sfx.pause();
    setTimeout(() => $('btn-resume').focus({ preventScroll: true }), 40);
  },
  resume() {
    if (G.state !== 'paused') return;
    $('pause').classList.remove('show');
    G.state = G.prev || 'play'; Sound.duck(false); Input.reset();
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  },
  restart() { if (G.mode === 'story' && G.day) { Store.data.day = G.day; Store.save(); } $('pause').classList.remove('show'); $('over').classList.remove('show'); this.startGame(); },
  toMenu() {
    $('pause').classList.remove('show'); $('over').classList.remove('show');
    Sound.duck(false); Sound.engine(0); G.state = 'idle'; this.cd = null; $('countdown').classList.remove('show'); Tut.end();
    this.show('menu'); this.refreshMenu(); Sound.music.play('menu');
  },
  hudItems() {
    [['btn-gum', 'gum'], ['btn-patch', 'patch']].forEach(([id, k]) => { const b = $(id), n = Store.inv(k); b.querySelector('b').textContent = n; b.disabled = n <= 0; });
  },
  banner(main, sub) {
    const box = $('countdown');
    if (this.cd) return;
    clearTimeout(this.bannerT);
    box.className = 'show banner'; box.textContent = '';
    const s1 = document.createElement('span'); s1.textContent = main; box.appendChild(s1);
    const s2 = document.createElement('div'); s2.className = 'sub'; s2.textContent = sub; box.appendChild(s2);
    this.bannerT = setTimeout(() => { if (!this.cd) { box.className = ''; box.textContent = ''; } }, 2300);
  },
  showShop() {
    this.show('shop');
    this.renderShop();
    const d = Store.data.day;
    $('shop-play').textContent = tr('play') + tr('dayN') + d;
    $('scr-shop').querySelector('.panel').scrollTop = 0;
    if (Sound.music.name !== 'menu') Sound.music.play('menu');
  },
  renderShop() {
    $('shop-coins').textContent = Store.data.coins + ' ' + tr('coins');
    const row = (iconName, name, desc, right, price, can, onBuy) => {
      const r = document.createElement('div'); r.className = 'shop-row';
      const cv = document.createElement('canvas'); cv.width = 16; cv.height = 16; cv.setAttribute('aria-hidden', 'true');
      const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(icon(iconName), 0, 0);
      const txt = document.createElement('div');
      const n = document.createElement('div'); n.className = 'shop-name'; n.textContent = name;
      const ds = document.createElement('div'); ds.className = 'shop-desc'; ds.textContent = desc;
      txt.append(n, ds);
      const b = document.createElement('button'); b.className = 'buy-btn';
      b.textContent = price == null ? tr('max') : price + ' ' + tr('coins').slice(0, 3) + '.';
      b.disabled = !can;
      b.addEventListener('click', () => { if (!can) return; onBuy(); Store.save(); Sound.sfx.item(); this.renderShop(); });
      r.append(cv, txt, right, b);
      return r;
    };
    const up = $('shop-up'); up.textContent = '';
    for (const u of UPGRADES) {
      const lv = Store.lvl(u.id), price = lv < 3 ? u.price[lv] : null;
      const pips = document.createElement('div'); pips.className = 'pips';
      for (let k = 0; k < 3; k++) { const i = document.createElement('i'); if (k < lv) i.className = 'on'; pips.appendChild(i); }
      up.appendChild(row(u.icon, tr('up_' + u.id), tr('up_' + u.id + '_d'), pips, price, price != null && Store.data.coins >= price,
        () => { Store.data.coins -= price; Store.data.up[u.id] = lv + 1; }));
    }
    const kit = $('shop-kit'); kit.textContent = '';
    for (const k of KIT) {
      const n = Store.inv(k.id), own = document.createElement('div'); own.className = 'shop-own'; own.textContent = n + '/' + KIT_MAX;
      kit.appendChild(row(k.icon, tr(k.id), tr(k.id + '_d'), own, n < KIT_MAX ? k.price : null, n < KIT_MAX && Store.data.coins >= k.price,
        () => { Store.data.coins -= k.price; Store.data.inv[k.id] = n + 1; }));
    }
  },
  showOver() {
    const ov = $('over'), next = $('btn-next'), retry = $('btn-retry');
    $('btn-shop-o').hidden = true; $('over-extra').textContent = '';
    ov.classList.remove('win'); next.hidden = true; retry.className = 'btn-primary'; retry.textContent = tr('tryAgain');
    if (G.mode === 'story') { this.showDayEnd(); return; }
    const id = G.char, d = Store.data.diff, best = Store.best(id, d);
    const isNew = G.score > best && G.score > 0;
    if (isNew) Store.setBest(id, d, G.score);
    $('over-title').textContent = tr('gameOver');
    $('over-reason').textContent = tr(G.fail === 'boom' ? 'estallado' : G.fail === 'crash' ? 'accidente' : G.fail === 'boss' ? 'bossFired' : 'despedido');
    $('over-score').textContent = tr('scoreIs') + G.score + ' ' + tr(id + '_score');
    const ob = $('over-best');
    ob.classList.toggle('new-best', isNew);
    ob.textContent = isNew ? tr('newBest') : tr('best') + ': ' + best;
    $('over').classList.add('show');
    if (isNew) setTimeout(() => Sound.sfx.record(), 300);
    $('sr-live').textContent = $('over-reason').textContent + ' ' + $('over-score').textContent;
    setTimeout(() => $('btn-retry').focus({ preventScroll: true }), 60);
  },
  showDayEnd() {
    const id = G.char, win = G.state === 'over' && (!G.fail || (G.goalHit && G.fail !== 'boss')), early = win && !!G.fail, ov = $('over');
    const title = $('over-title'), reason = $('over-reason'), score = $('over-score'), ob = $('over-best');
    const next = $('btn-next'), retry = $('btn-retry');
    retry.textContent = tr('retryDay');
    score.textContent = tr('scoreIs') + G.score + ' / ' + G.goal + ' ' + tr(id + '_score');
    ob.classList.remove('new-best');
    const w = tr(G.C.vice === 'drink' ? 'cigsDrink' : 'cigsSmoke'), cigs = Game.cigCount();
    if (win) {
      const prev = Store.stars(id, G.day);
      Store.setStars(id, G.day, G.stars);
      // monedas: tareas + combos (o metros), estrellas y bonus salud por fumar poco
      const health = Math.max(0, 4 - cigs) * 3;
      const base = G.C.moto ? Math.floor(G.score / 120) : G.coinsRun;
      G.earned = base + 5 * G.stars + health;
      Store.data.coins += G.earned;
      const key = id + '_' + G.day, old = Store.data.cigs[key];
      Store.data.cigs[key] = old == null ? cigs : Math.min(old, cigs);
      const extra = tr('earned').replace('{n}', G.earned) + ' · ' + tr('dayCigs').replace('{w}', w).replace('{n}', cigs) + (health ? tr('healthy') : '');
      let ending = null;
      if (G.day === 7) {
        const week = Store.weekCigs(id), quit = week < QUIT_LIMIT;
        if (quit) Store.data.quit[id] = true;
        ending = { quit, txt: tr(quit ? 'quitYes' : 'quitNo').replace('{n}', week).replace('{w}', w).replace('{m}', QUIT_LIMIT) };
      }
      this.ending = ending;
      Store.save();
      $('over-extra').textContent = extra;
      $('btn-shop-o').hidden = false;
      if (G.day < 7) Store.data.day = G.day + 1;
      ov.classList.add('win');
      title.textContent = tr(G.day === 7 ? 'weekClear' : 'dayClear');
      reason.innerHTML = '<span class="stars big-stars">' + starsHtml(G.stars) + '</span>';
      let line = G.boss ? tr('perfect') : '';
      if (G.stars > prev && prev > 0) { line = tr('newStars'); ob.classList.add('new-best'); }
      if (early && !this.ending) line = tr('earlyEnd');
      if (this.ending) { line = this.ending.txt; if (this.ending.quit) ob.classList.add('new-best'); }
      ob.textContent = line;
      if (G.day < 7) { next.hidden = false; retry.className = 'btn'; }
      setTimeout(() => Sound.sfx.record(), 300);
    } else {
      title.textContent = tr('gameOver');
      reason.textContent = tr(G.fail === 'boom' ? 'estallado' : G.fail === 'crash' ? 'accidente' : G.fail === 'time' ? 'noGoal' : G.fail === 'boss' ? 'bossFired' : 'despedido');
      ob.textContent = G.fail === 'boss' ? tr('bossTip') : '';
    }
    ov.classList.add('show');
    $('sr-live').textContent = title.textContent + ' ' + score.textContent;
    setTimeout(() => (win && G.day < 7 ? next : retry).focus({ preventScroll: true }), 60);
  },

  /* ---------- fondo synthwave y animaciones del menú ---------- */
  sizeBg() {
    const c = $('bg');
    c.width = Math.max(120, Math.ceil(innerWidth / 3)); c.height = Math.max(90, Math.ceil(innerHeight / 3));
    this.bgT = 0;
  },
  drawBg(t) {
    const c = $('bg'), g = c.getContext('2d'), w = c.width, h = c.height, hz = Math.round(h * 0.58);
    const sky = g.createLinearGradient(0, 0, 0, hz);
    sky.addColorStop(0, '#04000a'); sky.addColorStop(0.6, '#16032e'); sky.addColorStop(1, '#4a0a5e');
    g.fillStyle = sky; g.fillRect(0, 0, w, hz);
    const r = seeded(42);
    for (let i = 0; i < w * hz / 90; i++) {
      const x = Math.floor(r() * w), y = Math.floor(r() * (hz - 10)), tw = Math.sin(t * (1 + r() * 2) + i) > 0.6;
      g.fillStyle = tw ? '#ffffff' : (r() > 0.5 ? '#8b7bbf' : '#4c3a7a'); g.fillRect(x, y, 1, 1);
    }
    const ridge = (seed, col, amp, base) => {
      const rr = seeded(seed); g.fillStyle = col; g.beginPath(); g.moveTo(0, hz);
      let y = hz - base;
      for (let x = 0; x <= w; x += 6) { y = clamp(y + (rr() - 0.5) * amp, hz - base - amp, hz - 2); g.lineTo(x, Math.round(y)); }
      g.lineTo(w, hz); g.closePath(); g.fill();
    };
    ridge(5, '#2a0848', 9, h * 0.08); ridge(9, '#1b0533', 7, h * 0.04);
    g.fillStyle = '#0a0016'; g.fillRect(0, hz, w, h - hz);
    g.fillStyle = '#ff00ff'; g.fillRect(0, hz, w, 1);
    const cx = w / 2, sp = (t * 0.45) % 1;
    for (let k = 0; k < 14; k++) {
      const p = (k + sp) / 14, y = hz + Math.round((h - hz) * p * p);
      g.fillStyle = rgba('#00f0ff', 0.12 + p * 0.45); g.fillRect(0, y, w, 1);
    }
    g.strokeStyle = 'rgba(216,0,255,0.45)'; g.lineWidth = 1;
    for (let j = -12; j <= 12; j++) { g.beginPath(); g.moveTo(cx + j * 3, hz); g.lineTo(cx + j * w / 7, h); g.stroke(); }
    if (XMAS) {
      // montañas nevadas y copos
      const rr = seeded(5); g.fillStyle = 'rgba(241,245,249,0.55)';
      let y = hz - h * 0.08;
      for (let x = 0; x <= w; x += 6) { y = clamp(y + (rr() - 0.5) * 9, hz - h * 0.08 - 9, hz - 2); if (y < hz - h * 0.08 + 2) g.fillRect(x, Math.round(y), 6, 1); }
      snowfall(g, 0, 0, w, h, t, Math.round(w * h / 140), 0, h / 120, 3);
    }
  },
  drawCig(t, dt) {
    const g = $('title-cig').getContext('2d');
    g.imageSmoothingEnabled = false; g.clearRect(0, 0, 80, 24);
    R(g, 5, 13, 16, 6, '#ff9800'); for (let x = 7; x < 21; x += 4) P(g, x, 15, '#e65100'); R(g, 5, 13, 16, 1, '#ffb74d');
    R(g, 21, 13, 40, 6, '#f8fafc'); R(g, 21, 18, 40, 1, '#cbd5e1'); R(g, 21, 13, 40, 1, '#ffffff');
    if (XMAS) this.xmasCig(g, t);
    R(g, 61, 13, 3, 6, '#9ca3af'); R(g, 64, 13, 4, 6, Math.floor(t * 6) % 2 ? '#ff3d00' : '#ff6d00'); P(g, 66, 14, '#ffea00'); P(g, 67, 16, '#ffea00');
    g.globalCompositeOperation = 'lighter'; glow(g, 66, 16, 6, '#ff3d00', 0.35); g.globalCompositeOperation = 'source-over';
    this.cigT -= dt;
    if (this.cigT <= 0) { this.cigT = 0.18; this.cigParts.push({ x: 67, y: 12, vx: rand(2, 7), vy: rand(-9, -6), life: 1.5, max: 1.5 }); }
    for (let i = this.cigParts.length - 1; i >= 0; i--) {
      const p = this.cigParts[i];
      p.life -= dt; if (p.life <= 0) { this.cigParts.splice(i, 1); continue; }
      p.x += p.vx * dt + Math.sin(t * 3 + i) * 0.08; p.y += p.vy * dt;
      const k = 1 - p.life / p.max;
      g.globalAlpha = (1 - k) * 0.85; disc(g, p.x, p.y, Math.round(1 + k * 2), '#f0abfc');
    }
    g.globalAlpha = 1;
    addOutline($('title-cig'), '#2b0050');
  },
  /* cigarro navideño: rayas de bastón de caramelo, lazo, nieve y destellos */
  xmasCig(g, t) {
    if (REDUCED) t = 0;
    // rayas rojas en diagonal sobre el papel
    const stripe = ['#fb7185', '#e11d48', '#e11d48', '#e11d48', '#be123c', '#9f1239'];
    for (let r = 0; r < 6; r++) for (let x = 23; x < 61; x++) if (((x + r) % 7) < 3) P(g, x, 13 + r, stripe[r]);
    // nieve encima del cigarro
    [[27, 4], [38, 5], [50, 3], [7, 4], [56, 2]].forEach(([x, w]) => { R(g, x, 12, w, 1, '#f8fafc'); R(g, x + 1, 11, w - 2, 1, '#ffffff'); P(g, x + 1, 13, '#e2e8f0'); });
    // lazo de regalo verde con borde dorado en la unión con el filtro
    const BOW = ['..ggg.....ggg..', '.gLLgg...ggLLg.', 'gL..dgg.ggd..Lg', 'gL...dgkgd...Lg', '.gL..dkkkd..Lg.', '..gggggkggggg..'];
    const BC = { g: '#16a34a', L: '#4ade80', d: '#14532d', k: '#22c55e' };
    BOW.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (BC[row[x]]) P(g, 14 + x, 7 + y, BC[row[x]]); });
    R(g, 20, 13, 3, 6, '#16a34a'); R(g, 20, 13, 1, 6, '#fbbf24'); R(g, 22, 13, 1, 6, '#b45309'); P(g, 21, 13, '#4ade80');
    [[19, 19], [18, 20], [17, 21]].forEach(([x, y]) => R(g, x, y, 2, 1, '#16a34a'));
    [[22, 19], [23, 20], [24, 21]].forEach(([x, y]) => R(g, x, y, 2, 1, '#16a34a'));
    P(g, 17, 22, '#14532d'); P(g, 25, 22, '#14532d');
    // destellos
    [[4, 6], [35, 4], [46, 21], [76, 19]].forEach(([x, y], k) => {
      const ph = (Math.sin(t * 2.4 + k * 2.1) + 1) / 2, col = k % 2 ? '#fde68a' : '#ffffff';
      if (ph < 0.4) return;
      P(g, x, y, col);
      if (ph > 0.75) { P(g, x - 1, y, col); P(g, x + 1, y, col); P(g, x, y - 1, col); P(g, x, y + 1, col); }
    });
  },
  menuTick(dt) {
    const t = NOW;
    this.bgT -= dt;
    if (this.bgT <= 0) { this.bgT = 1 / 30; this.drawBg(t); }
    if (this.screen === 'title') { this.titleT = (this.titleT || 0) - dt; if (this.titleT <= 0) { this.titleT = 1 / 20; this.drawTitle(t, 1 / 20); } }
    if (this.screen === 'menu') this.drawCig(t, dt);
    this.portT -= dt;
    if (this.portT <= 0) {
      this.portT = 1 / 12;
      if (this.screen === 'menu') document.querySelectorAll('.char-card').forEach(b => drawPortrait(b.querySelector('canvas').getContext('2d'), b.dataset.char, t, b.dataset.char === Store.data.char));
      else if (this.screen === 'howto') drawPortrait($('howto-port').getContext('2d'), Store.data.char, t, true);
    }
  }
};

/* ---------- Tildes en la fuente pixel ----------
   'Press Start 2P' dibuja las mayúsculas con tilde (Í, Ú…) como minúsculas
   ("DíA", "MENú"). En los textos con esa fuente se quitan las tildes
   (la Ñ se ve bien y se mantiene). */
const PIXEL_ACC = /[ÁÉÍÓÚÜáéíóúü]/g;
const PIXEL_MAP = { Á: 'A', É: 'E', Í: 'I', Ó: 'O', Ú: 'U', Ü: 'U', á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', ü: 'u' };
function fixPixelText(node) {
  if (node.nodeType === 3) {
    const el = node.parentElement;
    if (!el || !PIXEL_ACC.test(node.nodeValue)) return;
    PIXEL_ACC.lastIndex = 0;
    if (/Press Start/i.test(getComputedStyle(el).fontFamily)) node.nodeValue = node.nodeValue.replace(PIXEL_ACC, c => PIXEL_MAP[c]);
    return;
  }
  if (node.nodeType === 1 && node.tagName !== 'SCRIPT' && node.tagName !== 'STYLE') node.childNodes.forEach(fixPixelText);
}
function watchPixelText() {
  fixPixelText(document.body);
  new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'characterData') fixPixelText(m.target);
      else m.addedNodes.forEach(fixPixelText);
    }
  }).observe(document.body, { subtree: true, childList: true, characterData: true });
}
