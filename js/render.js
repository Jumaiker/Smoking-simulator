'use strict';
/* =====================================================================
   RENDER — dibuja el mundo a media resolución (pixel art nítido)
   ===================================================================== */
const NEON = ['#ff00ff', '#00f0ff', '#ffea00', '#00ff88'];
function pixelArrow(g, cx, cy, ang, col) {
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const inside = (x, y, m) => { const u = x * ca + y * sa, v = -x * sa + y * ca; return u <= 3.2 + m && u >= -2.2 - m && Math.abs(v) <= (3.2 + m - u) * 0.62 + m; };
  for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) {
    if (inside(x, y, 0)) P(g, cx + x, cy + y, col);
    else if (inside(x, y, 1)) P(g, cx + x, cy + y, OUTLINE);
  }
}
const Render = {
  draw(g) {
    const L = G.L;
    if (!L) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = false;
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    const [ox, oy] = FX.offset();
    g.save(); g.translate(ox, oy);
    if (L.place === 'road') this.road(g, G.t); else this.room(g, G.t);
    g.restore();
    this.screenFx(g, L.W, L.H);
  },

  /* ---------- interiores ---------- */
  room(g, t) {
    const L = G.L;
    g.drawImage(L.bg, 0, 0);
    this.under(g, t);
    this.bossCone(g, t);
    const list = [];
    for (const pr of L.props) list.push({ y: pr.y, f: () => this.prop(g, pr, t) });
    L.stations.forEach((st, i) => list.push({ y: st.kind === 'person' ? (st.ko ? -1 : st.y) : st.y + st.h, f: () => this.station(g, st, i, t) }));
    if (L.kitchen) list.push({ y: L.kitchen.y + L.kitchen.h, f: () => this.kitchen(g, t) });
    if (L.booth) list.push({ y: L.booth.y + L.booth.h, f: () => this.booth(g, t) });
    if (G.item.active) list.push({ y: G.item.y, f: () => this.item(g, t) });
    if (G.p) list.push({ y: G.p.y + 0.5, f: () => this.player(g, t) });
    if (G.boss) list.push({ y: G.boss.y + 0.4, f: () => this.boss(g, t) });
    list.sort((a, b) => a.y - b.y);
    for (const d of list) d.f();
    this.over(g, t);
    FX.draw(g);
    if (G.ev === 'blackout') this.blackout(g, t);
    this.taskUI(g, t);
    if (G.boss) this.bossUI(g, t);
    if (G.mode === 'story') this.clockUI(g, L.W - 4, 3, 'right');
    FX.drawTexts(g);
  },

  blackout(g, t) {
    const L = G.L;
    if (!this.dark || this.dark.width !== L.W || this.dark.height !== L.H) this.dark = mkCanvas(L.W, L.H);
    const d = this.dark, dg = d.getContext('2d');
    const fade = clamp(Math.min(15 - G.evLeft, G.evLeft) / 0.6, 0, 1);
    dg.globalCompositeOperation = 'source-over'; dg.clearRect(0, 0, L.W, L.H);
    dg.fillStyle = 'rgba(2,0,10,' + (0.93 * fade) + ')'; dg.fillRect(0, 0, L.W, L.H);
    dg.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r) => { const gr = dg.createRadialGradient(x, y, r * 0.35, x, y, r); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); dg.fillStyle = gr; dg.fillRect(x - r, y - r, r * 2, r * 2); };
    const flick = Math.sin(t * 23) > -0.7 ? 1 : 0.8;
    if (G.p) hole(G.p.x, G.p.y - 12, 54 * flick);
    for (const l of L.lamps) hole(l.x, l.y + 18, 30);
    if (G.boss) hole(G.boss.x, G.boss.y - 12, 20);
    g.drawImage(d, 0, 0);
  },

  /* ---------- jefe ---------- */
  bossCone(g, t) {
    const b = G.boss;
    if (!b || G.state !== 'play') return;
    const [fx, fy] = Game.bossFacing(b), a = Math.atan2(fy, fx), len = (G.relieving ? 72 : 56) * (G.ev === 'inspect' ? 1.2 : 1) * G.mapK, spread = 0.98;
    const ox = b.x, oy = b.y - 8;
    const hot = b.alert > 0.02;
    g.fillStyle = hot ? 'rgba(255,23,68,0.16)' : 'rgba(255,234,0,0.07)';
    g.beginPath(); g.moveTo(ox, oy);
    for (let k = -4; k <= 4; k++) { const aa = a + spread * k / 4; g.lineTo(ox + Math.cos(aa) * len, oy + Math.sin(aa) * len); }
    g.closePath(); g.fill();
  },
  boss(g, t) {
    const b = G.boss;
    oval(g, b.x, b.y, 5, 2, 'rgba(0,0,0,0.38)');
    const angry = b.alert > 0.02 || G.fail === 'boss';
    const happy = G.state === 'clear';
    drawChar(g, BOSS_LOOK, { dir: b.dir, frame: b.frame, pose: G.fail === 'boss' ? 'up' : 'idle', expr: happy ? 'happy' : angry ? 'angry' : 'normal' }, b.x, b.y);
  },
  bossUI(g, t) {
    const b = G.boss;
    if (G.state !== 'play' && G.state !== 'dying') return;
    const top = b.y - 38, bob = Math.round(Math.sin(t * 8) * 1.5);
    if (b.alert > 0.02 || G.fail === 'boss') {
      // te está viendo: barra roja que se llena; al llenarse, despedido
      const w = 26, k = G.fail === 'boss' ? 1 : clamp(b.alert, 0, 1);
      disc(g, b.x, top - 2 + bob, 6, OUTLINE); disc(g, b.x, top - 2 + bob, 5, '#ff1744');
      ptext(g, '!', b.x, top - 5 + bob, '#ffffff', 1, 'center');
      R(g, b.x - w / 2, top + 6, w, 5, OUTLINE); R(g, b.x - w / 2 + 1, top + 7, Math.round((w - 2) * k), 3, k > 0.5 ? '#ff1744' : '#ff9100');
    } else if (b.suspect > 0) {
      // te ha oído: viene a por ti
      if (Math.floor(t * 5) % 2 === 0) ptextOutlined(g, '?', b.x, top - 4 + bob, '#ffea00', 1, 'center');
    }
  },
  clockUI(g, x, y, align) {
    const label = Game.clockText(), w = textW(label) + 6;
    const bx = align === 'right' ? x - w : x;
    const late = G.dayT / Math.max(1, G.shift) > 0.85 && G.state === 'play';
    R(g, bx, y, w, 11, 'rgba(4,0,12,0.8)'); frameRect(g, bx, y, w, 11, late ? '#ff1744' : '#00f0ff');
    ptext(g, label, bx + 3, y + 2, late && Math.floor(G.t * 4) % 2 ? '#ff1744' : '#ffffff', 1);
  },

  under(g, t) {
    const L = G.L;
    if (L.place === 'club') {
      const d = L.dance, b = Sound.beat(), bi = Math.floor(b);
      for (let y = d.y; y < d.y + d.h; y += 20) for (let x = d.x; x < d.x + d.w; x += 20) {
        const cx = (x - d.x) / 20, cy = (y - d.y) / 20;
        const v = (cx + cy + bi) & 3;
        if (v === 0 || v === 2) {
          g.globalAlpha = v === 0 ? 0.5 * (1 - (b - bi) * 0.6) : 0.16;
          R(g, x + 1, y + 1, 18, 18, NEON[(cx * 3 + cy + (bi >> 1)) & 3]);
        }
      }
      g.globalAlpha = 1;
    }
  },

  prop(g, pr, t) {
    const s = pr.spr;
    const x = pr.x - Math.floor(s.width / 2), y = pr.y - s.height;
    g.drawImage(s, x, y);
    if (pr.leds) for (let k = 0; k < 5; k++) { if (((Math.floor(t * 3) + k * 3 + pr.x) % 4) !== 0) P(g, x + 13, y + 4 + k * 5, k % 2 ? '#22c55e' : '#00f0ff'); P(g, x + 4, y + 4 + k * 5, '#64748b'); }
    if (pr.xmasTree) xmasTreeLights(g, x, y, t);
    if (pr.speaker) { const pulse = Math.max(0, 1 - (Sound.beat() % 1) * 3); if (pulse > 0.3) ring(g, x + 9, y + 20, 6, 7, '#ff00ff'); }
  },

  station(g, st, i, t) {
    const active = i === G.active, working = active && G.interacting;
    if (st.kind === 'desk') {
      g.drawImage(deskSprite(st.w, st.h), st.x - 1, st.y - 14);
      drawDeskScreen(g, st.x, st.y, t, active, working, G.progress);
    } else if (st.kind === 'machine') {
      g.drawImage(machineSprite(st.type, st.w, st.h), st.x - 1, st.y - 18);
      const top = MACHINES[st.type + 'Top'];
      if (top) {
        let k = 0;
        if (working) k = st.type === 'treadmill' ? st.anim * 6 : st.type === 'rowing' || st.type === 'bike' ? st.anim : (Math.sin(st.anim) + 1) / 2;
        else if (st.type === 'bag') k = Math.sin(t * 1.5) * 0.4;
        else if (st.type === 'rowing') k = -Math.PI / 2;
        g.save(); g.translate(st.x, st.y); top(g, st.w, st.h, k); g.restore();
      }
    } else if (st.kind === 'table') {
      st.diners.forEach((lk, k) => {
        const dx = st.x + Math.round(st.w * (k ? 0.73 : 0.27));
        let pose = 'idle', expr = 'normal', dir = 'down';
        if (st.happy > 0) { pose = 'up'; expr = 'happy'; }
        else if (active && k === 0) { pose = Math.floor(t * 2) % 2 ? 'upB' : 'idle'; }
        else if ((Math.floor(t * 0.5 + k * 1.7 + i) % 5) === 0) dir = k ? 'left' : 'right';
        drawChar(g, lk, { dir, frame: 0, pose, expr }, dx, st.y + 8);
      });
      g.drawImage(tableSprite(st.w, st.h), st.x - 1, st.y - 1);
      const py = Math.floor((st.h - 9) / 2) + 1, fx = st.x + Math.floor(st.w / 2), fy = st.y + py - 6;
      P(g, fx, fy + 1, '#ff9800'); P(g, fx, fy, (Math.floor(t * 9 + i) & 1) ? '#ffea00' : '#fff7c2');
      if (st.happy > 0) {
        const c = Math.floor(st.w * 0.27);
        g.drawImage(icon('choco'), st.x + c - 8, st.y + py - 10, 10, 10); g.drawImage(icon('choco'), st.x + st.w - c - 3, st.y + py - 10, 10, 10);
      }
    } else if (st.kind === 'person') {
      if (st.ko) {
        g.save(); g.globalAlpha = 0.8; g.translate(st.x, st.y - 5); g.rotate(Math.PI / 2);
        drawChar(g, st.look, { dir: 'down', frame: 0, pose: 'idle', expr: 'ko' }, 0, 9);
        g.restore();
        if (st.koT < 3) for (let k = 0; k < 3; k++) { const a = t * 5 + k * 2.1; R(g, Math.round(st.x - 2 + Math.cos(a) * 7), Math.round(st.y - 14 + Math.sin(a) * 2), 2, 2, '#ffea00'); }
        return;
      }
      oval(g, st.x, st.y, 5, 2, 'rgba(0,0,0,0.35)');
      let o;
      if (active) {
        const near = G.p && Math.abs(G.p.x - st.x) < 60 && Math.abs(G.p.y - st.y) < 60;
        o = { dir: near ? (G.p.x < st.x ? 'left' : 'right') : 'down', frame: 0, pose: 'guard', expr: 'angry' };
      } else {
        const b = Sound.beat() + st.off, ph = Math.floor(b) & 3;
        o = { dir: 'down', frame: ph === 1 ? 1 : ph === 3 ? 3 : 0, pose: ph === 2 ? 'up' : ph === 0 && (Math.floor(b / 4) & 1) ? 'upB' : 'idle', expr: 'happy' };
      }
      const fl = st.hitT > 0 ? (G.p && G.p.x < st.x ? 2 : -2) : 0;
      drawChar(g, st.look, o, st.x + fl, st.y);
    }
  },

  kitchen(g, t) {
    const k = G.L.kitchen;
    g.drawImage(kitchenSprite(k.w, k.h), k.x - 1, k.y - 22);
    drawKitchenFire(g, k.x, k.y, k.h, t, G.cooking);
  },

  booth(g, t) {
    const b = G.L.booth, beat = Sound.beat();
    const nod = (Math.floor(beat * 2) & 1);
    drawChar(g, G.L.dj, { dir: 'down', frame: nod ? 1 : 0, pose: (Math.floor(beat) % 4 === 3) ? 'upB' : 'work' }, b.x + b.w / 2, b.y + 10);
    R(g, b.x, b.y + 2, b.w, b.h - 2, '#1f1235'); R(g, b.x, b.y + 2, b.w, 1, '#3b2063');
    R(g, b.x, b.y + 10, b.w, b.h - 10, '#120a1f'); R(g, b.x + 2, b.y + 13, b.w - 4, 1, '#ff00ff');
    [b.x + 14, b.x + b.w - 14].forEach((cx, k) => {
      disc(g, cx, b.y + 6, 4, '#0a0a0f'); ring(g, cx, b.y + 6, 3, 3, '#27272a');
      const a = t * 8 + k; P(g, cx + Math.round(Math.cos(a) * 2), b.y + 6 + Math.round(Math.sin(a) * 2), '#e5e7eb');
    });
    for (let k = 0; k < 6; k++) P(g, b.x + 29 + k * 2, b.y + 5, ((Math.floor(beat * 4) + k) % 3) ? NEON[k % 4] : '#27272a');
    ptext(g, 'DJ', b.x + b.w / 2, b.y + 15, '#ff7cf5', 1, 'center');
  },

  item(g, t) {
    const it = G.item, bob = Math.round(Math.sin(it.t * 4) * 2);
    oval(g, it.x, it.y, 5, 2, 'rgba(0,0,0,0.35)');
    g.globalCompositeOperation = 'lighter'; glow(g, it.x, it.y - 8 + bob, 10, '#ffeb3b', 0.35); g.globalCompositeOperation = 'source-over';
    g.drawImage(icon(G.C.item), it.x - 8, it.y - 18 + bob);
    const a = it.t * 3;
    P(g, Math.round(it.x + Math.cos(a) * 10), Math.round(it.y - 10 + Math.sin(a) * 6), '#ffffff');
    P(g, Math.round(it.x - Math.cos(a) * 10), Math.round(it.y - 10 - Math.sin(a) * 6), '#fff59d');
  },

  player(g, t) {
    const p = G.p, C = G.C, chair = !!C.chair;
    oval(g, p.x, p.y, chair ? 8 : 5, 2, 'rgba(0,0,0,0.38)');
    let x = p.x;
    if (G.urge > 90 && G.state === 'play') x += (Math.floor(t * 30) & 1) ? 1 : -1;
    const o = { dir: p.dir, frame: p.frame, pose: p.pose, expr: p.expr, prop: p.prop };
    const tray = p.pose === 'tray';
    if (tray && p.dir === 'up') this.tray(g, x, p.y - 15);
    drawChar(g, C.look, o, x, p.y, chair);
    if (tray && p.dir !== 'up') this.tray(g, x + (p.dir === 'right' ? 7 : p.dir === 'left' ? -7 : 0), p.y - 13);
  },
  tray(g, x, y) {
    R(g, x - 7, y, 14, 2, '#cbd5e1'); R(g, x - 7, y + 1, 14, 1, '#64748b'); R(g, x - 8, y, 1, 1, OUTLINE); R(g, x + 7, y, 1, 1, OUTLINE);
    for (let k = 0; k < G.choco; k++) { const cx = x - 6 + k * 7; R(g, cx, y - 4, 5, 4, '#5d2e12'); R(g, cx, y - 4, 5, 1, '#8a4a22'); R(g, cx, y - 2, 5, 2, '#ffd23f'); R(g, cx - 1, y - 4, 1, 4, OUTLINE); R(g, cx + 5, y - 4, 1, 4, OUTLINE); R(g, cx, y - 5, 5, 1, OUTLINE); }
  },

  over(g, t) {
    const L = G.L, land = L.orient === 'land';
    g.globalCompositeOperation = 'lighter';
    for (const l of L.lamps) { glow(g, l.x, l.y + 24, 24, '#fde68a', 0.22); glow(g, l.x, l.y, 5, '#fff7c2', 0.6); }
    if (L.place === 'restaurant') for (const st of L.stations) glow(g, st.x + st.w / 2, st.y + 10, 26, '#ffb347', 0.13);
    if (L.place === 'factory') {
      for (const st of L.stations) glow(g, st.x + 15, st.y - 5, 12, '#00f0ff', st === L.stations[G.active] ? 0.22 : 0.08);
      g.globalAlpha = 0.1; R(g, L.indoor.x, WALL_H - 1, L.indoor.w, 2, '#00f0ff'); g.globalAlpha = 1;
    }
    if (L.place === 'gym' || L.place === 'factory') { const cx = Math.floor(L.indoor.w / 2); g.globalAlpha = 0.07; R(g, cx - 40, 2, 80, 15, '#00f0ff'); g.globalAlpha = 1; }
    if (L.zone) { for (const f of L.fireflies) { const x = f.x + Math.sin(t * 0.7 + f.p) * 8, y = f.y + Math.cos(t * 0.9 + f.p * 2) * 6; if (Math.sin(t * 2 + f.p * 3) > 0.2) { P(g, Math.round(x), Math.round(y), '#d9f99d'); glow(g, x, y, 3, '#bef264', 0.25); } } }
    g.globalCompositeOperation = 'source-over';
    if (L.place === 'club') this.clubLights(g, t);
    // cartel EXIT de neón
    const on = Math.sin(t * 15) > -0.85 || Math.floor(t * 3) % 7 !== 0;
    const col = on ? '#ff0055' : '#5a0020';
    if (land) {
      const ex = L.door.x - 4, ey = L.door.y - 39;
      R(g, ex, ey, 13, 37, '#1a0010'); frameRect(g, ex, ey, 13, 37, '#3a0a22');
      ['E', 'X', 'I', 'T'].forEach((ch, k) => ptext(g, ch, ex + 6, ey + 2 + k * 9, col, 1, 'center'));
    } else {
      const ex = L.door.x + 23, ey = L.door.y - 13;
      R(g, ex, ey, 34, 11, '#1a0010'); frameRect(g, ex, ey, 34, 11, '#3a0a22');
      ptext(g, 'EXIT', ex + 17, ey + 2, col, 1, 'center');
    }
    if (on) { g.globalCompositeOperation = 'lighter'; land ? glow(g, L.door.x + 2, L.door.y - 21, 14, '#ff0055', 0.18) : glow(g, L.door.x + 40, L.door.y - 8, 14, '#ff0055', 0.18); g.globalCompositeOperation = 'source-over'; }
    // noche en el exterior
    const z = L.zone; g.fillStyle = 'rgba(10,8,40,0.22)'; g.fillRect(z.x, z.y, z.w, z.h);
    if (XMAS) {
      snowfall(g, z.x, z.y, z.w, z.h, t, Math.round(z.w * z.h / 260), 0, 1, 5);
      xmasGarland(g, L.indoor.x, L.indoor.x + L.indoor.w, 1, t);
      { g.globalCompositeOperation = 'lighter'; for (const pr of L.props) if (pr.xmasTree) glow(g, pr.x, pr.y - XTREE.h + 3, 7, '#fde68a', 0.3); g.globalCompositeOperation = 'source-over'; }
    }
  },

  clubLights(g, t) {
    const L = G.L, I = L.indoor;
    g.fillStyle = 'rgba(10,0,26,0.32)'; g.fillRect(I.x, I.y, I.w, I.h);
    g.globalCompositeOperation = 'lighter';
    const srcs = [I.x + I.w * 0.15, I.x + I.w * 0.5, I.x + I.w * 0.85];
    srcs.forEach((sx, k) => {
      const a = Math.PI / 2 + Math.sin(t * 0.8 + k * 2.1) * 0.65, len = I.h * 0.95, spread = 0.16;
      g.fillStyle = rgba(NEON[k], 0.11);
      g.beginPath(); g.moveTo(sx, 4);
      g.lineTo(sx + Math.cos(a - spread) * len, 4 + Math.sin(a - spread) * len);
      g.lineTo(sx + Math.cos(a + spread) * len, 4 + Math.sin(a + spread) * len);
      g.closePath(); g.fill();
      glow(g, sx + Math.cos(a) * len * 0.8, 4 + Math.sin(a) * len * 0.8, 14, NEON[k], 0.16);
    });
    const d = L.dance, bx = d.x + d.w / 2, by = d.y - 18;
    const r = seeded(Math.floor(t * 6) + 1);
    for (let k = 0; k < 14; k++) P(g, Math.round(d.x + r() * d.w), Math.round(d.y + r() * d.h), '#ffffff');
    g.globalCompositeOperation = 'source-over';
    R(g, bx, I.y + WALL_H, 1, by - I.y - WALL_H - 3, '#3f3f46');
    disc(g, bx, by, 4, '#a1a1aa'); for (let k = 0; k < 5; k++) P(g, bx - 3 + ((k * 3 + Math.floor(t * 8)) % 7), by - 2 + (k % 4), '#ffffff');
    const flick = Math.sin(t * 13) > -0.9;
    const land = L.orient === 'land';
    ptext(g, 'CLUB NEON', land ? 70 : 54, land ? 4 : 7, flick ? '#ff4ff8' : '#7a1f78', land ? 2 : 1, 'center');
    if (flick) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.12; R(g, land ? 14 : 24, 2, land ? 112 : 60, land ? 18 : 11, '#ff00ff'); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  },

  taskUI(g, t) {
    const L = G.L;
    if (G.active >= 0 && G.state !== 'over') {
      const st = L.stations[G.active];
      const blink = Math.floor(t * 6) % 2 === 0, col = blink ? '#ff1744' : '#ffea00';
      let rx, ry, rw, rh, top;
      if (st.kind === 'person') { rx = st.x - 10; ry = st.y - 26; rw = 20; rh = 28; top = st.y - 36; }
      else { rx = st.x - 3; ry = st.y - 3; rw = st.w + 6; rh = st.h + 6; top = st.y - (st.kind === 'machine' ? 26 : st.kind === 'table' ? 26 : 22); }
      frameRect(g, rx, ry, rw, rh, col);
      const cx = Math.round(st.kind === 'person' ? st.x : st.x + st.w / 2);
      const bob = Math.round(Math.sin(t * 6) * 2);
      if (st.kind === 'table') {
        const bw = 34, by = top - 9 + bob;
        R(g, cx - bw / 2, by, bw, 15, OUTLINE); R(g, cx - bw / 2 + 1, by + 1, bw - 2, 13, '#ffffff'); R(g, cx - 3, by + 15, 3, 2, OUTLINE); R(g, cx - 2, by + 14, 2, 2, '#ffffff');
        g.drawImage(icon('choco'), cx - 15, by + 1, 13, 13);
        ptext(g, 'X' + st.orderQty, cx + 7, by + 4, '#111827', 1, 'center');
      } else {
        disc(g, cx, top + bob, 6, OUTLINE); disc(g, cx, top + bob, 5, col);
        ptext(g, '!', cx, top - 3 + bob, blink ? '#ffffff' : '#7a1020', 1, 'center');
      }
      const pct = clamp(G.taskLeft / G.taskMax, 0, 1);
      const bx = cx - 15, byy = top + 8 + bob;
      R(g, bx, byy, 30, 4, OUTLINE); R(g, bx + 1, byy + 1, Math.round(28 * pct), 2, pct > 0.3 ? '#00f0ff' : '#ff1744');
      if (G.progress > 0) {
        const py = st.kind === 'person' ? st.y + 3 : st.y + st.h + 4;
        R(g, cx - 15, py, 30, 4, OUTLINE); R(g, cx - 14, py + 1, Math.round(28 * G.progress / 100), 2, '#ffea00');
      }
      // flecha hacia la tarea cuando está lejos
      if (G.p && G.state === 'play') {
        const c = Game.stationCenter(st), dx = c.x - G.p.x, dy = c.y - (G.p.y - 12), d = Math.hypot(dx, dy);
        if (d > 70 && Math.floor(t * 3) % 3 !== 0) {
          const r = 17 + Math.round(Math.sin(t * 8)), ax = Math.round(G.p.x + dx / d * r), ay = Math.round(G.p.y - 12 + dy / d * r);
          pixelArrow(g, ax, ay, Math.atan2(dy, dx), '#ffea00');
        }
      }
    }
    const tt = G.tut && G.p && G.state === 'play' ? Tut.target() : null;
    if (tt) {
      const dx = tt.x - G.p.x, dy = tt.y - (G.p.y - 12), d = Math.hypot(dx, dy);
      if (d > 40 && Math.floor(t * 3) % 3 !== 0) {
        const r = 17 + Math.round(Math.sin(t * 8)), ax = Math.round(G.p.x + dx / d * r), ay = Math.round(G.p.y - 12 + dy / d * r);
        pixelArrow(g, ax, ay, Math.atan2(dy, dx), '#00ff88');
      }
    }
    if (L.kitchen && G.cook > 0) {
      const k = L.kitchen;
      R(g, k.x, k.y + k.h + 2, k.w, 4, OUTLINE); R(g, k.x + 1, k.y + k.h + 3, Math.round((k.w - 2) * G.cook / 100), 2, '#f59e0b');
    }
    if (G.p && G.canAct && !Input.action && G.tasksDone < 2 && !UI.touch && G.state === 'play' && Math.floor(t * 2.5) % 2 === 0) {
      ptextOutlined(g, tr('hold') + ' ' + tr('space'), G.p.x, G.p.y - 40, '#ffffff', 1, 'center');
    }
  },

  /* ---------- carretera (Kask) ---------- */
  road(g, t) {
    const L = G.L, K = G.K, H = L.H;
    const off = Math.floor(K.scroll % 64);
    for (let y = off - 64; y < H; y += 64) g.drawImage(L.strip, 0, y);
    const lo = Math.floor(K.scroll % 170);
    for (let y = lo - 170; y < H; y += 170) g.drawImage(L.shoulderLabel, L.shoulderL + 20, y + 30);
    const rail = DECOR.rail(), ro = Math.floor(K.scroll % 20);
    for (let y = ro - 20; y < H; y += 20) g.drawImage(rail, L.roadL - 10, y);
    const items = [];
    for (const s of K.scen) items.push(s);
    items.sort((a, b) => a.y - b.y);
    for (const s of items) {
      const spr = s.kind === 'tree' ? DECOR.tree() : s.kind === 'bush' ? DECOR.bush() : s.kind === 'lamp' ? DECOR.streetlight() : DECOR.kmPost();
      if (s.kind === 'lamp') { g.save(); g.translate(s.x + 1, 0); g.scale(-1, 1); g.drawImage(spr, -8, Math.round(s.y) - spr.height); g.restore(); }
      else g.drawImage(spr, s.x - Math.floor(spr.width / 2), Math.round(s.y) - spr.height);
    }
    const cars = K.cars.slice().sort((a, b) => a.y - b.y);
    for (const c of cars) { g.globalAlpha = 0.35; R(g, c.x + 3, Math.round(c.y) + 5, c.w, c.h, '#000000'); g.globalAlpha = 1; g.drawImage(carSprite(c.type, c.color), c.x - 2, Math.round(c.y) - 1); }
    // moto
    const my = L.motoY, f = Math.floor(K.scroll / 6) & 1;
    oval(g, K.x, my - 2, 7, 3, 'rgba(0,0,0,0.38)');
    const spr = motoSprite(K.crashed ? 0 : K.lean, G.relieving, K.factor > 0.05 ? f : 0);
    if (K.crashed) { g.save(); g.translate(K.x, my - 15); g.rotate(K.crashRot * Math.PI / 2); g.drawImage(spr, -10, -16); g.restore(); }
    else g.drawImage(spr, Math.round(K.x) - 10, my - 31);
    // noche y luces
    g.fillStyle = 'rgba(8,2,26,0.36)'; g.fillRect(0, 0, L.W, H);
    if (XMAS) snowfall(g, 0, 0, L.W, H, t, 110, K.scroll * 0.9, 1.4, 8);
    g.globalCompositeOperation = 'lighter';
    for (const s of K.scen) if (s.kind === 'lamp') { glow(g, s.x - 16, s.y - 30, 30, '#fde68a', 0.2); glow(g, s.x - 7, s.y - 36, 4, '#fff7c2', 0.7); }
    for (const c of cars) {
      const yb = Math.round(c.y) + c.h;
      g.fillStyle = 'rgba(255,247,194,0.10)';
      g.beginPath(); g.moveTo(c.x + 3, yb - 2); g.lineTo(c.x + c.w - 3, yb - 2); g.lineTo(c.x + c.w + 6, yb + 40); g.lineTo(c.x - 6, yb + 40); g.closePath(); g.fill();
      glow(g, c.x + 6, yb - 3, 4, '#fff7c2', 0.5); glow(g, c.x + c.w - 6, yb - 3, 4, '#fff7c2', 0.5);
      glow(g, c.x + 5, Math.round(c.y) + 2, 3, '#ff1744', 0.5); glow(g, c.x + c.w - 5, Math.round(c.y) + 2, 3, '#ff1744', 0.5);
    }
    if (!K.crashed) {
      g.fillStyle = 'rgba(255,240,150,0.12)';
      g.beginPath(); g.moveTo(K.x - 2, my - 30); g.lineTo(K.x + 2, my - 30); g.lineTo(K.x + 18, my - 100); g.lineTo(K.x - 18, my - 100); g.closePath(); g.fill();
      glow(g, K.x, my - 30, 4, '#fff7c2', 0.6); glow(g, K.x, my - 6, 3, '#ff0055', 0.6);
    }
    g.globalCompositeOperation = 'source-over';
    if (K.factor > 0.75 && !K.crashed) {
      g.globalAlpha = 0.35;
      for (let k = 0; k < 6; k++) { const x = (k * 53 + Math.floor(K.scroll * 0.7)) % L.W, y = (k * 97 + Math.floor(K.scroll * 3)) % H; R(g, x, y, 1, 10, '#e2e8f0'); }
      g.globalAlpha = 1;
    }
    FX.draw(g);
    FX.drawTexts(g);
    if (G.mode === 'story') this.clockUI(g, 3, 3, 'left');
    const kmh = Math.round((360 + Math.min(G.score * 0.5, 400)) * 0.08 * 3.6 * K.factor);
    const label = kmh + ' KM/H';
    R(g, 3, H - 14, textW(label) + 6, 11, 'rgba(4,0,12,0.75)'); frameRect(g, 3, H - 14, textW(label) + 6, 11, '#e11d48');
    ptext(g, label, 6, H - 12, kmh > 160 ? '#ffea00' : '#ffffff', 1);
  },

  screenFx(g, W, H) {
    if (G.urge > 75 && (G.state === 'play' || G.state === 'dying')) {
      const k = clamp((G.urge - 75) / 25, 0, 1), a = (0.12 + 0.1 * Math.sin(G.t * 9)) * (0.4 + k * 0.6);
      for (let i = 0; i < 4; i++) { g.fillStyle = rgba('#ff0033', a * (1 - i / 4)); const m = i * 3; g.fillRect(m, m, W - m * 2, 3); g.fillRect(m, H - m - 3, W - m * 2, 3); g.fillRect(m, m + 3, 3, H - m * 2 - 6); g.fillRect(W - m - 3, m + 3, 3, H - m * 2 - 6); }
    }
    if (FX.flashA > 0) { g.fillStyle = rgba(FX.flashC, FX.flashA); g.fillRect(0, 0, W, H); }
  }
};
