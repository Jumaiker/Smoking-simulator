'use strict';
/* =====================================================================
   CONTROLES — teclado, joystick táctil, botón de acción, giro (moto)
   y mando de consola
   ===================================================================== */
const Input = {
  keys: new Set(), x: 0, y: 0, action: false,
  stick: { id: null, x: 0, y: 0 }, touchAct: false, steerL: false, steerR: false,
  padStart: false,
  K_LEFT: ['ArrowLeft', 'KeyA'], K_RIGHT: ['ArrowRight', 'KeyD'], K_UP: ['ArrowUp', 'KeyW'], K_DOWN: ['ArrowDown', 'KeyS'],
  K_ACT: ['Space', 'KeyE', 'KeyJ', 'KeyZ', 'KeyX', 'Enter'],
  any(list) { for (const k of list) if (this.keys.has(k)) return true; return false; },
  reset() {
    this.keys.clear(); this.stick.id = null; this.stick.x = this.stick.y = 0; this.touchAct = this.steerL = this.steerR = false;
    const kn = $('stick-knob'); if (kn) { kn.style.setProperty('--kx', '0px'); kn.style.setProperty('--ky', '0px'); }
    const z = $('stick-zone'); if (z) z.classList.remove('on');
    ['act-btn', 'steer-l', 'steer-r'].forEach(id => { const b = $(id); if (b) b.classList.remove('pressed'); });
  },
  init() {
    const gameKeys = new Set([...this.K_LEFT, ...this.K_RIGHT, ...this.K_UP, ...this.K_DOWN, ...this.K_ACT]);
    window.addEventListener('keydown', e => {
      Sound.unlock();
      if (UI.optOpen) { if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); Sound.sfx.back(); UI.closeOptions(); } return; }
      if (UI.screen === 'title') { if (!e.repeat && !/^(Tab|F\d+|Alt|Control|Shift|Meta)/.test(e.code)) { e.preventDefault(); UI.leaveTitle(); } return; }
      if (UI.screen === 'game') {
        if (e.code === 'KeyP' || e.code === 'Escape') { e.preventDefault(); if (!e.repeat) UI.togglePause(); return; }
        if (e.code === 'KeyM' && !e.repeat) { UI.setMusic(!Store.data.music); return; }
        if ((e.code === 'KeyQ' || e.code === 'KeyF') && !e.repeat) { e.preventDefault(); Game.useItem(e.code === 'KeyQ' ? 'gum' : 'patch'); return; }
        if (gameKeys.has(e.code) && G.state !== 'paused' && G.state !== 'over') e.preventDefault();
        if (G.state === 'paused' || G.state === 'over') return;
      } else if (!e.repeat) UI.menuKey(e);
      this.keys.add(e.code);
    });
    window.addEventListener('keyup', e => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.reset());

    // joystick flotante: aparece donde pones el dedo
    const zone = $('stick-zone'), base = $('stick-base'), knob = $('stick-knob');
    const R0 = 44;
    const setKnob = (dx, dy) => { knob.style.setProperty('--kx', dx + 'px'); knob.style.setProperty('--ky', dy + 'px'); };
    zone.addEventListener('pointerdown', e => {
      e.preventDefault(); Sound.unlock();
      if (this.stick.id !== null) return;
      this.stick.id = e.pointerId; zone.setPointerCapture(e.pointerId); zone.classList.add('on');
      const r = zone.getBoundingClientRect();
      this.stick.ox = e.clientX; this.stick.oy = e.clientY;
      base.style.setProperty('--sx', (e.clientX - r.left) + 'px'); base.style.setProperty('--sy', (e.clientY - r.top) + 'px');
      setKnob(0, 0);
    });
    zone.addEventListener('pointermove', e => {
      if (e.pointerId !== this.stick.id) return;
      e.preventDefault();
      let dx = e.clientX - this.stick.ox, dy = e.clientY - this.stick.oy;
      const d = Math.hypot(dx, dy);
      if (d > R0) { dx = dx / d * R0; dy = dy / d * R0; }
      setKnob(dx, dy);
      const k = d < 6 ? 0 : 1;
      this.stick.x = k * dx / R0; this.stick.y = k * dy / R0;
    });
    const end = e => {
      if (e.pointerId !== this.stick.id) return;
      this.stick.id = null; this.stick.x = this.stick.y = 0; setKnob(0, 0); zone.classList.remove('on');
      base.style.removeProperty('--sx'); base.style.removeProperty('--sy');
    };
    zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end); zone.addEventListener('lostpointercapture', end);

    const hold = (id, on, off) => {
      const b = $(id);
      b.addEventListener('pointerdown', e => { e.preventDefault(); Sound.unlock(); b.setPointerCapture(e.pointerId); b.classList.add('pressed'); on(); vib(8) });
      const up = () => { b.classList.remove('pressed'); off(); };
      b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
      b.addEventListener('contextmenu', e => e.preventDefault());
    };
    hold('act-btn', () => { this.touchAct = true; }, () => { this.touchAct = false; });
    hold('steer-l', () => { this.steerL = true; }, () => { this.steerL = false; });
    hold('steer-r', () => { this.steerR = true; }, () => { this.steerR = false; });
  },
  poll() {
    let x = 0, y = 0, a = false;
    if (this.any(this.K_LEFT)) x -= 1;
    if (this.any(this.K_RIGHT)) x += 1;
    if (this.any(this.K_UP)) y -= 1;
    if (this.any(this.K_DOWN)) y += 1;
    if (this.any(this.K_ACT)) a = true;
    x += this.stick.x; y += this.stick.y;
    if (this.steerL) x -= 1;
    if (this.steerR) x += 1;
    if (this.touchAct) a = true;
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const gp of pads) {
      if (!gp || !gp.connected) continue;
      const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
      if (Math.abs(ax) > 0.25) x += ax;
      if (Math.abs(ay) > 0.25) y += ay;
      const b = i => gp.buttons[i] && gp.buttons[i].pressed;
      if (b(14)) x -= 1; if (b(15)) x += 1; if (b(12)) y -= 1; if (b(13)) y += 1;
      if (b(0) || b(1) || b(2)) a = true;
      const lb = b(4), rb = b(5);
      if (lb && !this.padLB) Game.useItem('gum');
      if (rb && !this.padRB) Game.useItem('patch');
      this.padLB = lb; this.padRB = rb;
      const st = b(9);
      const anyB = gp.buttons.some(x => x && x.pressed);
      if (anyB && !this.padAny && UI.screen === 'title') UI.leaveTitle();
      this.padAny = anyB;
      if (st && !this.padStart) { if (UI.optOpen) UI.closeOptions(); else if (UI.screen === 'game') UI.togglePause(); }
      this.padStart = st;
      break;
    }
    this.x = clamp(x, -1, 1); this.y = clamp(y, -1, 1); this.action = a;
  }
};
