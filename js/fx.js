'use strict';
/* =====================================================================
   EFECTOS — partículas, textos flotantes, ondas, temblor de pantalla
   ===================================================================== */
const FX = {
  parts: [], texts: [], rings: [], shake: 0, flashA: 0, flashC: '#ffffff',
  reset() { this.parts.length = 0; this.texts.length = 0; this.rings.length = 0; this.shake = 0; this.flashA = 0; },
  add(p) {
    if (this.parts.length > 420) this.parts.shift();
    p.max = p.life; p.vx = p.vx || 0; p.vy = p.vy || 0; p.grav = p.grav || 0; p.drag = p.drag == null ? 1 : p.drag;
    this.parts.push(p);
    return p;
  },
  burst(x, y, n, o) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), s = rand(o.smin || 20, o.smax || 80);
      this.add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s + (o.up || 0), life: rand(o.lmin || 0.3, o.lmax || 0.7), kind: o.kind || 'px', size: o.size || 1, color: Array.isArray(o.color) ? pick(o.color) : o.color, grav: o.grav || 0, drag: o.drag == null ? 0.9 : o.drag });
    }
  },
  smoke(x, y, big) {
    this.add({ x, y, vx: rand(4, 12), vy: rand(-22, -14), life: rand(0.9, 1.4) * (big ? 1.3 : 1), kind: 'smoke', size: big ? 2 : 1, size2: big ? 7 : 5, color: '#e9e2ff', a0: big ? 0.75 : 0.55, drag: 0.98 });
  },
  text(s, x, y, color, k, o) {
    this.texts.push(Object.assign({ s: String(s), x, y, color, k: k || 1, life: 1.1, max: 1.1, vy: -16, icon: null }, o || {}));
  },
  ring(x, y, max, color) { this.rings.push({ x, y, r: 2, max, color, life: 0.45, maxl: 0.45 }); },
  kick(a) { if (!REDUCED) this.shake = Math.max(this.shake, a); },
  flash(c, a) { this.flashC = c; this.flashA = Math.max(this.flashA, REDUCED ? a * 0.4 : a); },
  update(dt) {
    this.shake = Math.max(0, this.shake - dt * 18);
    this.flashA = Math.max(0, this.flashA - dt * 2.4);
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i];
      p.life -= dt;
      if (p.life <= 0) { this.parts.splice(i, 1); continue; }
      p.vy += p.grav * dt;
      const d = Math.pow(p.drag, dt * 60);
      p.vx *= d; p.vy *= d;
      p.x += p.vx * dt; p.y += p.vy * dt;
    }
    for (let i = this.texts.length - 1; i >= 0; i--) {
      const t = this.texts[i];
      t.life -= dt; t.y += t.vy * dt; t.vy *= Math.pow(0.9, dt * 60);
      if (t.life <= 0) this.texts.splice(i, 1);
    }
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= dt; r.r += (r.max - r.r) * Math.min(1, dt * 12);
      if (r.life <= 0) this.rings.splice(i, 1);
    }
  },
  offset() {
    if (this.shake <= 0.2) return [0, 0];
    const a = Math.ceil(this.shake);
    return [randi(-a, a), randi(-a, a)];
  },
  draw(g) {
    for (const r of this.rings) {
      g.globalAlpha = clamp(r.life / r.maxl, 0, 1);
      const rr = Math.round(r.r);
      ring(g, Math.round(r.x), Math.round(r.y), Math.max(0, rr - 1), rr, r.color);
    }
    g.globalAlpha = 1;
    for (const p of this.parts) {
      const k = 1 - p.life / p.max;
      const x = Math.round(p.x), y = Math.round(p.y);
      switch (p.kind) {
        case 'smoke': {
          g.globalAlpha = (p.a0 || 0.6) * (1 - k);
          disc(g, x, y, Math.round(lerp(p.size, p.size2, k)), p.color);
          break;
        }
        case 'ember': g.globalAlpha = 1 - k * 0.6; R(g, x, y, 1, 1, (Math.floor(p.life * 30) & 1) ? '#ffea00' : '#ff3d00'); break;
        case 'star': g.globalAlpha = 1 - k; R(g, x - 1, y, 3, 1, p.color); R(g, x, y - 1, 1, 3, p.color); break;
        case 'confetti': g.globalAlpha = 1 - k * 0.5; R(g, x, y, (Math.floor(p.life * 12) & 1) ? 2 : 1, (Math.floor(p.life * 12) & 1) ? 1 : 2, p.color); break;
        case 'drop': g.globalAlpha = 1 - k; R(g, x, y, 1, 2, p.color); P(g, x, y - 1, '#e0ffff'); break;
        case 'disc': g.globalAlpha = 1 - k; disc(g, x, y, Math.max(0, Math.round(p.size * (1 - k))), p.color); break;
        default: g.globalAlpha = 1 - k * 0.7; R(g, x, y, p.size, p.size, p.color);
      }
    }
    g.globalAlpha = 1;
  },
  drawTexts(g) {
    for (const t of this.texts) {
      const k = t.life / t.max;
      g.globalAlpha = k < 0.25 ? k / 0.25 : 1;
      const pop = t.max - t.life < 0.12 ? t.k + 1 : t.k;
      let x = t.x;
      if (t.icon) {
        const w = textW(t.s, pop) + 14;
        x = t.x - w / 2 + 14 + textW(t.s, pop) / 2;
        g.drawImage(icon(t.icon), Math.round(t.x - w / 2 - 1), Math.round(t.y - 4));
      }
      ptextOutlined(g, t.s, x, t.y, t.color, pop, 'center');
    }
    g.globalAlpha = 1;
  }
};
