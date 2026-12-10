'use strict';
/* =====================================================================
   OBJETOS — iconos, objetos de ayuda, puestos de trabajo, decoración,
   coches y la moto de Kask. Todo pixel art generado por código.
   ===================================================================== */

/* ---------- Iconos 16x16 (HUD, instrucciones y objetos del mundo) ---------- */
const ICONS = {
  chip(g) {
    for (const i of [4, 7, 10]) { R(g, i, 1, 2, 2, '#cbd5e1'); R(g, i, 13, 2, 2, '#cbd5e1'); R(g, 1, i, 2, 2, '#cbd5e1'); R(g, 13, i, 2, 2, '#cbd5e1'); }
    R(g, 3, 3, 10, 10, '#334155'); R(g, 4, 4, 8, 8, '#1e293b'); R(g, 6, 6, 4, 4, '#00f0ff'); P(g, 6, 6, '#c9fdff'); P(g, 11, 4, '#ffd23f');
  },
  onion(g) {
    disc(g, 8, 10, 5, '#7e22ce'); disc(g, 8, 10, 4, '#a855f7'); R(g, 6, 7, 1, 5, '#e9d5ff'); R(g, 9, 8, 1, 5, '#c084fc');
    R(g, 7, 2, 2, 4, '#22c55e'); P(g, 6, 3, '#16a34a'); P(g, 9, 2, '#4ade80'); R(g, 7, 15, 2, 1, '#e9d5ff');
  },
  cig(g) {
    R(g, 1, 8, 4, 3, '#ff9800'); P(g, 2, 9, '#e65100'); P(g, 4, 8, '#ffb74d');
    R(g, 5, 8, 8, 3, '#f8fafc'); R(g, 5, 10, 8, 1, '#cbd5e1'); R(g, 13, 8, 2, 3, '#ff3d00'); P(g, 14, 8, '#ffea00');
    P(g, 13, 5, '#e0aaff'); P(g, 14, 4, '#e0aaff'); P(g, 13, 3, '#e0aaff'); P(g, 14, 1, '#e0aaff');
  },
  wheel(g) {
    ring(g, 8, 8, 6, 7, '#1c1c24'); ring(g, 8, 8, 5, 5, '#e2e8f0');
    for (let k = 1; k <= 4; k++) { P(g, 8 + k, 8, '#7f8c95'); P(g, 8 - k, 8, '#7f8c95'); P(g, 8, 8 + k, '#7f8c95'); P(g, 8, 8 - k, '#7f8c95'); }
    R(g, 7, 7, 2, 2, '#ff9800');
  },
  dumbbell(g) {
    R(g, 1, 5, 2, 6, '#ff0055'); R(g, 3, 3, 3, 10, '#0f172a'); R(g, 4, 4, 1, 3, '#475569');
    R(g, 6, 7, 4, 2, '#cbd5e1'); R(g, 10, 3, 3, 10, '#0f172a'); R(g, 11, 4, 1, 3, '#475569'); R(g, 13, 5, 2, 6, '#ff0055');
  },
  pill(g) {
    R(g, 3, 5, 5, 6, '#ef4444'); R(g, 2, 6, 1, 4, '#ef4444'); R(g, 8, 5, 5, 6, '#f8fafc'); R(g, 13, 6, 1, 4, '#f8fafc');
    R(g, 3, 6, 3, 1, '#fca5a5'); R(g, 3, 10, 5, 1, '#b91c1c'); R(g, 8, 10, 5, 1, '#cbd5e1'); R(g, 9, 6, 2, 1, '#ffffff');
  },
  fist(g) {
    const s = '#f7c6a3', sh = '#d08f73';
    R(g, 3, 4, 10, 8, s); R(g, 4, 3, 8, 1, s); P(g, 6, 4, sh); P(g, 8, 4, sh); P(g, 10, 4, sh); R(g, 6, 5, 1, 2, sh); R(g, 8, 5, 1, 2, sh); R(g, 10, 5, 1, 2, sh);
    R(g, 2, 7, 6, 3, s); R(g, 2, 9, 6, 1, sh); R(g, 3, 12, 9, 1, sh); R(g, 4, 13, 8, 2, '#06b6d4'); R(g, 4, 13, 8, 1, '#22d3ee');
  },
  none(g) { ring(g, 8, 8, 5, 6, '#ff1744'); for (let k = -4; k <= 4; k++) { P(g, 8 + k, 8 + k, '#ff1744'); P(g, 9 + k, 8 + k, '#ff1744'); } },
  beer(g) {
    R(g, 3, 5, 8, 10, '#ffb300'); R(g, 4, 6, 1, 7, '#ffe082'); R(g, 3, 14, 8, 1, '#e65100'); R(g, 9, 6, 1, 8, '#ff8f00');
    R(g, 2, 2, 10, 4, '#ffffff'); P(g, 4, 1, '#ffffff'); P(g, 8, 1, '#ffffff'); P(g, 3, 5, '#ffffff'); P(g, 6, 6, '#ffffff');
    R(g, 11, 7, 3, 1, '#e2e8f0'); R(g, 13, 7, 1, 5, '#e2e8f0'); R(g, 11, 11, 3, 1, '#e2e8f0'); P(g, 6, 10, '#fff3c4'); P(g, 7, 12, '#fff3c4');
  },
  choco(g) {
    R(g, 2, 3, 12, 10, '#5d2e12'); for (let x = 2; x < 14; x += 4) R(g, x + 3, 3, 1, 10, '#3d1e0d'); R(g, 2, 8, 12, 1, '#3d1e0d');
    R(g, 2, 3, 12, 1, '#8a4a22'); R(g, 2, 10, 12, 3, '#ffd23f'); R(g, 2, 10, 12, 1, '#fff3a0'); R(g, 6, 11, 4, 1, '#c98a00');
  },
  order(g) {
    R(g, 1, 2, 14, 10, '#ffffff'); R(g, 2, 1, 12, 12, '#ffffff'); R(g, 3, 13, 3, 1, '#ffffff'); R(g, 3, 14, 1, 1, '#ffffff');
    R(g, 4, 4, 8, 6, '#5d2e12'); R(g, 7, 4, 1, 6, '#3d1e0d'); R(g, 4, 7, 8, 1, '#3d1e0d'); R(g, 4, 9, 8, 1, '#ffd23f');
  },
  pot(g) {
    R(g, 2, 7, 12, 7, '#64748b'); R(g, 2, 7, 12, 1, '#94a3b8'); R(g, 3, 8, 1, 5, '#94a3b8'); R(g, 12, 8, 1, 5, '#475569');
    R(g, 3, 5, 10, 2, '#6e3415'); P(g, 6, 5, '#8a4a22'); P(g, 10, 6, '#3d1e0d'); R(g, 0, 8, 2, 2, '#334155'); R(g, 14, 8, 2, 2, '#334155');
    R(g, 3, 14, 10, 1, '#ff6d00'); P(g, 5, 15, '#ffea00'); P(g, 9, 15, '#ffea00'); P(g, 6, 2, '#e0e0e0'); P(g, 9, 1, '#e0e0e0'); P(g, 7, 3, '#e0e0e0');
  },
  tray(g) {
    R(g, 1, 9, 14, 2, '#cbd5e1'); R(g, 1, 11, 14, 1, '#64748b'); R(g, 3, 5, 4, 4, '#5d2e12'); R(g, 9, 5, 4, 4, '#5d2e12');
    R(g, 3, 7, 4, 2, '#ffd23f'); R(g, 9, 7, 4, 2, '#ffd23f'); R(g, 7, 12, 2, 3, '#f7c6a3');
  },
  strawberry(g) {
    disc(g, 8, 9, 5, '#dc2626'); P(g, 6, 6, '#ff8a80'); P(g, 7, 7, '#ffcdd2');
    g.fillStyle = '#3d1e0d'; for (let y = 10; y <= 14; y++) { const w = Math.round(Math.sqrt(25 - (y - 9) * (y - 9))); g.fillRect(8 - w, y, w * 2 + 1, 1); }
    R(g, 3, 10, 11, 1, '#5d2e12'); P(g, 5, 11, '#8a4a22'); P(g, 9, 7, '#ffea00'); P(g, 11, 9, '#ffea00');
    R(g, 6, 3, 5, 2, '#22c55e'); P(g, 5, 4, '#16a34a'); P(g, 11, 4, '#16a34a'); R(g, 8, 1, 1, 2, '#15803d');
  },
  arrows(g) {
    const c = '#00f0ff';
    R(g, 1, 7, 6, 2, c); R(g, 2, 6, 1, 4, c); R(g, 3, 5, 1, 6, c); R(g, 4, 4, 1, 8, c);
    R(g, 9, 7, 6, 2, c); R(g, 13, 6, 1, 4, c); R(g, 12, 5, 1, 6, c); R(g, 11, 4, 1, 8, c);
  },
  car(g) {
    R(g, 3, 1, 10, 14, '#dc2626'); R(g, 4, 0, 8, 1, '#dc2626'); R(g, 4, 15, 8, 1, '#dc2626'); R(g, 4, 3, 8, 3, '#1e3a5f'); R(g, 4, 10, 8, 3, '#1e3a5f');
    R(g, 5, 6, 6, 4, '#991b1b'); P(g, 4, 14, '#fff7c2'); P(g, 11, 14, '#fff7c2'); P(g, 4, 1, '#ff1744'); P(g, 11, 1, '#ff1744');
    R(g, 2, 3, 1, 3, '#111'); R(g, 13, 3, 1, 3, '#111'); R(g, 2, 10, 1, 3, '#111'); R(g, 13, 10, 1, 3, '#111');
  },
  road(g) {
    R(g, 3, 0, 10, 16, '#334155'); R(g, 3, 0, 1, 16, '#f8fafc'); R(g, 12, 0, 1, 16, '#f8fafc'); R(g, 7, 1, 2, 4, '#ffea00'); R(g, 7, 9, 2, 4, '#ffea00');
    R(g, 0, 0, 3, 16, '#166534'); R(g, 13, 0, 3, 16, '#166534');
  },
  clock(g) {
    disc(g, 8, 8, 7, '#1e293b'); disc(g, 8, 8, 6, '#f8fafc'); R(g, 7, 3, 2, 6, '#1e293b'); R(g, 8, 8, 4, 2, '#e11d48');
    P(g, 8, 2, '#64748b'); P(g, 14, 8, '#64748b'); P(g, 8, 14, '#64748b'); P(g, 2, 8, '#64748b'); R(g, 6, 0, 4, 1, '#ffea00');
  },
  shoe(g) {
    R(g, 3, 6, 6, 4, '#ff0055'); R(g, 2, 9, 12, 3, '#ff0055'); R(g, 9, 8, 4, 2, '#ff0055'); R(g, 1, 12, 14, 2, '#f8fafc'); R(g, 1, 13, 14, 1, '#cbd5e1');
    R(g, 4, 7, 4, 1, '#ffffff'); P(g, 5, 9, '#ffffff'); P(g, 7, 9, '#ffffff'); R(g, 10, 10, 3, 1, '#00f0ff'); R(g, 3, 5, 3, 1, '#b8003f');
  },
  lungs(g) {
    R(g, 7, 1, 2, 6, '#f8fafc'); R(g, 2, 5, 5, 8, '#ff6b9d'); R(g, 9, 5, 5, 8, '#ff6b9d'); R(g, 3, 4, 3, 1, '#ff6b9d'); R(g, 10, 4, 3, 1, '#ff6b9d');
    R(g, 3, 13, 3, 1, '#ff6b9d'); R(g, 10, 13, 3, 1, '#ff6b9d'); R(g, 3, 6, 1, 5, '#ffb3cf'); R(g, 10, 6, 1, 5, '#ffb3cf'); P(g, 6, 7, '#f8fafc'); P(g, 9, 7, '#f8fafc');
  },
  gum(g) {
    R(g, 2, 4, 12, 8, '#22c55e'); R(g, 2, 4, 12, 1, '#86efac'); R(g, 2, 11, 12, 1, '#15803d'); R(g, 5, 4, 2, 8, '#f8fafc'); R(g, 9, 4, 2, 8, '#f8fafc');
    R(g, 12, 1, 3, 3, '#ff4fd8'); P(g, 13, 2, '#ffb3f0');
  },
  patch(g) {
    R(g, 2, 3, 12, 10, '#e7c8a0'); R(g, 3, 2, 10, 12, '#e7c8a0'); R(g, 5, 5, 6, 6, '#f8fafc'); R(g, 7, 6, 2, 4, '#00b8c8'); R(g, 6, 7, 4, 2, '#00b8c8');
    P(g, 3, 4, '#c9a77c'); P(g, 12, 4, '#c9a77c'); P(g, 3, 11, '#c9a77c'); P(g, 12, 11, '#c9a77c');
  },
  coin(g) {
    disc(g, 8, 8, 7, '#8a5a00'); disc(g, 8, 8, 6, '#ffb300'); disc(g, 8, 8, 4, '#ffd54f'); R(g, 7, 5, 2, 6, '#b97800'); R(g, 6, 5, 1, 1, '#b97800'); P(g, 5, 4, '#fff7c2');
  },
  boss(g) {
    R(g, 4, 1, 8, 2, '#9ca3af'); R(g, 4, 3, 8, 6, '#f7c6a3'); P(g, 6, 5, '#1a0f1f'); P(g, 9, 5, '#1a0f1f'); R(g, 5, 4, 2, 1, '#4b5563'); R(g, 9, 4, 2, 1, '#4b5563');
    R(g, 5, 7, 6, 1, '#6b7280'); R(g, 2, 10, 12, 6, '#1f2937'); R(g, 6, 10, 4, 6, '#f8fafc'); R(g, 7, 10, 2, 5, '#dc2626'); P(g, 7, 15, '#991b1b');
  }
};
function icon(name) { return sprite('ico|' + name, 16, 16, g => (ICONS[name] || ICONS.none)(g)); }

/* ---------- Puesto de Alpes: mesa azul de semiconductores ---------- */
function deskSprite(w, h) {
  return sprite('desk|' + w + 'x' + h, w + 2, h + 16, g => {
    g.translate(1, 14);
    const top = h - 7;
    R(g, 0, 0, w, top, '#2563eb'); R(g, 0, 0, w, 1, '#60a5fa'); R(g, 0, top - 1, w, 1, '#1e40af');
    R(g, 0, top, w, 7, '#1e3a8a'); R(g, 0, top, w, 1, '#172554'); R(g, 2, top + 2, w - 4, 1, '#1e40af');
    R(g, 2, h - 2, 3, 2, '#0f172a'); R(g, w - 5, h - 2, 3, 2, '#0f172a');
    R(g, 4, top + 3, 6, 2, '#0f172a'); R(g, 5, top + 3, 4, 1, '#94a3b8');
    // monitor
    R(g, 4, -12, 22, 14, '#0f172a'); R(g, 13, 1, 4, 3, '#334155'); R(g, 10, 3, 10, 1, '#334155');
    // teclado
    R(g, 5, 6, 18, 4, '#cbd5e1'); for (let x = 6; x < 22; x += 2) P(g, x, 7, '#64748b'); R(g, 7, 8, 12, 1, '#94a3b8');
    // oblea y microscopio
    disc(g, w - 9, 6, 4, '#94a3b8'); disc(g, w - 9, 6, 3, '#e2e8f0'); P(g, w - 10, 5, '#a5f3fc'); P(g, w - 8, 7, '#f0abfc'); P(g, w - 9, 4, '#c4b5fd');
    R(g, w - 18, -6, 3, 9, '#475569'); R(g, w - 20, -8, 7, 3, '#64748b'); R(g, w - 19, 3, 5, 2, '#334155'); P(g, w - 17, -9, '#00f0ff');
    R(g, 27, 2, 4, 3, '#0f172a'); P(g, 28, 3, '#22c55e');
  });
}
function drawDeskScreen(g, x, y, t, active, working, progress) {
  const sx = x + 6, sy = y - 10;
  R(g, sx, sy, 18, 10, working ? '#064e3b' : '#047857');
  g.fillStyle = working ? '#34d399' : '#10b981';
  for (let i = 0; i < 4; i++) { const yy = sy + 2 + i * 2; const wv = 4 + ((i * 7 + Math.floor(t * (working ? 12 : 2))) % 10); g.fillRect(sx + 2, yy, wv, 1); }
  if (working) { R(g, sx + 2, sy + 8, Math.round(14 * progress / 100), 1, '#fef08a'); }
  if (active && !working && Math.floor(t * 4) % 2 === 0) { R(g, sx + 12, sy + 2, 4, 4, '#ff1744'); P(g, sx + 13, sy + 3, '#ffe0e6'); }
  P(g, sx + 17, sy, '#a7f3d0');
}

/* ---------- Máquinas del gimnasio ---------- */
function machineBase(g, w, h) {
  R(g, 0, 0, w, h, '#ff9800'); R(g, 1, 1, w - 2, h - 2, '#13111c'); R(g, 1, h - 4, w - 2, 3, '#0b0a12');
  for (let x = 4; x < w - 3; x += 6) P(g, x, 3, '#1f1c2b');
}
const MACHINES = {
  bench(g, w, h) {
    const cy = Math.floor(h / 2) - 1;
    R(g, 10, -8, 3, cy + 8, '#64748b'); R(g, w - 13, -8, 3, cy + 8, '#64748b');
    R(g, 14, cy - 3, w - 28, 7, '#dc2626'); R(g, 14, cy - 3, w - 28, 1, '#f87171'); R(g, 14, cy + 3, w - 28, 1, '#7f1d1d');
  },
  benchTop(g, w, h, k) {
    const yb = -8 + Math.round(k * 4);
    R(g, 3, yb + 1, w - 6, 2, '#e2e8f0'); R(g, 4, yb - 3, 4, 10, '#0f172a'); R(g, w - 8, yb - 3, 4, 10, '#0f172a'); P(g, 5, yb - 2, '#f59e0b'); P(g, w - 7, yb - 2, '#f59e0b');
  },
  treadmill(g, w, h) {
    R(g, 6, 4, w - 18, h - 9, '#1e293b'); R(g, 8, 6, w - 22, h - 13, '#020617');
    R(g, w - 12, -10, 6, h - 2, '#475569'); R(g, w - 11, -9, 4, 6, '#00f0ff'); P(g, w - 10, -8, '#e0ffff'); R(g, 6, 2, 3, 3, '#475569');
  },
  treadmillTop(g, w, h, k) { for (let i = 0; i < 4; i++) { const xx = 9 + ((Math.floor(k) + i * 8) % (w - 24)); R(g, xx, 6, 2, h - 13, '#334155'); } },
  squat(g, w, h) {
    R(g, 8, -12, 4, h + 8, '#334155'); R(g, w - 12, -12, 4, h + 8, '#334155'); R(g, 8, -12, w - 16, 3, '#475569');
    R(g, 9, -11, 2, h + 6, '#475569');
  },
  squatTop(g, w, h, k) {
    const yb = -4 + Math.round(k * 4);
    R(g, 3, yb, w - 6, 2, '#cbd5e1'); R(g, 4, yb - 5, 4, 12, '#dc2626'); R(g, w - 8, yb - 5, 4, 12, '#dc2626'); R(g, 5, yb - 3, 2, 8, '#0f172a'); R(g, w - 7, yb - 3, 2, 8, '#0f172a');
  },
  dumbbells(g, w, h) {
    R(g, 4, -2, w - 8, h - 3, '#475569'); R(g, 6, 0, w - 12, h - 7, '#0f172a');
    const n = 4, sp = Math.floor((w - 16) / n);
    for (let i = 0; i < n; i++) {
      const x = 8 + i * sp;
      R(g, x + 1, 3, 5, 2, '#94a3b8'); R(g, x, 2, 2, 4, '#00f0ff'); R(g, x + 5, 2, 2, 4, '#00f0ff');
      R(g, x + 1, h - 11, 5, 2, '#94a3b8'); R(g, x, h - 12, 2, 4, '#ff0055'); R(g, x + 5, h - 12, 2, 4, '#ff0055');
    }
  },
  pullup(g, w, h) {
    R(g, 7, -14, 4, h + 10, '#1e293b'); R(g, w - 11, -14, 4, h + 10, '#1e293b'); R(g, 4, -14, w - 8, 3, '#f59e0b'); R(g, 4, -14, w - 8, 1, '#fcd34d');
    R(g, Math.floor(w / 2) - 6, -6, 12, 10, '#dc2626'); R(g, Math.floor(w / 2) - 6, -6, 12, 1, '#f87171');
    R(g, 11, Math.floor(h / 2) - 2, 8, 3, '#dc2626'); R(g, w - 19, Math.floor(h / 2) - 2, 8, 3, '#dc2626');
  },
  legpress(g, w, h) {
    R(g, 5, 4, w - 10, h - 9, '#334155'); R(g, 7, 6, w - 14, 2, '#475569'); R(g, 7, h - 9, w - 14, 2, '#475569');
    R(g, 8, h - 15, 11, 9, '#2563eb'); R(g, 8, h - 15, 11, 1, '#60a5fa'); R(g, 6, h - 20, 4, 8, '#1d4ed8');
  },
  legpressTop(g, w, h, k) { const s = Math.round(k * 5); R(g, w - 18 - s, 5, 10, h - 11, '#0f172a'); R(g, w - 12 - s, 3, 4, h - 7, '#e11d48'); R(g, w - 12 - s, 3, 4, 1, '#fb7185'); },
  bag(g, w, h) {
    const cx = Math.floor(w / 2);
    R(g, cx - 1, -16, 3, 8, '#64748b'); R(g, cx - 8, -17, 17, 2, '#64748b'); oval(g, cx, h - 6, 9, 3, '#0b0a12');
  },
  bagTop(g, w, h, k) {
    const cx = Math.floor(w / 2) + Math.round(k * 3);
    P(g, cx - 3, -8, '#cbd5e1'); P(g, cx + 3, -8, '#cbd5e1'); P(g, cx - 2, -7, '#cbd5e1'); P(g, cx + 2, -7, '#cbd5e1');
    R(g, cx - 6, -6, 13, h - 2, '#dc2626'); R(g, cx - 6, -6, 3, h - 2, '#7f1d1d'); R(g, cx + 4, -6, 2, h - 2, '#ef4444'); R(g, cx - 6, -6, 13, 1, '#b91c1c');
    R(g, cx - 6, 2, 13, 3, '#0f172a'); R(g, cx - 6, h - 9, 13, 1, '#7f1d1d');
  },
  rowing(g, w, h) {
    const cy = Math.floor(h / 2) - 1;
    R(g, 5, cy - 1, w - 18, 3, '#64748b'); R(g, 5, cy - 1, w - 18, 1, '#94a3b8');
    disc(g, w - 10, cy, 7, '#0f172a'); ring(g, w - 10, cy, 6, 7, '#00f0ff'); R(g, w - 12, cy - 1, 4, 2, '#334155');
  },
  rowingTop(g, w, h, k) { const cy = Math.floor(h / 2) - 1, x = 7 + Math.round((Math.sin(k) + 1) * (w - 34) / 2); R(g, x, cy - 4, 7, 7, '#38bdf8'); R(g, x, cy - 4, 7, 1, '#bae6fd'); },
  bike(g, w, h) {
    const cy = Math.floor(h / 2) - 1;
    R(g, 6, h - 8, w - 18, 3, '#334155'); R(g, 8, -6, 3, cy + 8, '#38bdf8'); R(g, 8, cy, w - 22, 2, '#38bdf8');
    R(g, 5, -8, 9, 3, '#dc2626'); R(g, w - 18, -7, 8, 2, '#94a3b8'); R(g, w - 15, -5, 2, cy + 5, '#38bdf8');
  },
  bikeTop(g, w, h, k) {
    const cy = Math.floor(h / 2) - 1, cx = w - 12;
    disc(g, cx, cy, 7, '#020617'); ring(g, cx, cy, 6, 7, '#f59e0b');
    const a = k * 2; P(g, cx + Math.round(Math.cos(a) * 4), cy + Math.round(Math.sin(a) * 4), '#fef3c7'); P(g, cx - Math.round(Math.cos(a) * 4), cy - Math.round(Math.sin(a) * 4), '#fef3c7');
  }
};
function machineSprite(type, w, h) {
  return sprite('mach|' + type + '|' + w + 'x' + h, w + 2, h + 20, g => {
    g.translate(1, 18);
    machineBase(g, w, h);
    (MACHINES[type] || (() => {}))(g, w, h);
  });
}

/* ---------- Mesa del restaurante (Jordi) ---------- */
function tableSprite(w, h) {
  return sprite('table|' + w + 'x' + h, w + 2, h + 4, g => {
    g.translate(1, 1);
    const top = h - 9;
    R(g, 0, 2, w, top, '#f8fafc'); R(g, 1, 2, w - 2, 1, '#ffffff'); R(g, 0, top + 1, w, 1, '#e2e8f0');
    for (let x = 3; x < w - 3; x += 6) { P(g, x, 4, '#fee2e2'); P(g, x + 3, top - 1, '#fee2e2'); }
    R(g, 0, top + 2, w, 6, '#e2e8f0'); for (let x = 0; x < w; x += 4) R(g, x, top + 2, 2, 6, '#f1f5f9');
    R(g, 0, top + 7, w, 1, '#b91c1c'); R(g, 3, h - 1, 3, 2, '#5d2e12'); R(g, w - 6, h - 1, 3, 2, '#5d2e12');
    const py = Math.floor(top / 2) + 1;
    [[Math.floor(w * 0.27), py], [Math.floor(w * 0.73), py]].forEach(([px, yy]) => {
      oval(g, px, yy, 5, 3, '#cbd5e1'); oval(g, px, yy, 4, 2, '#ffffff'); R(g, px - 8, yy - 2, 1, 5, '#94a3b8'); R(g, px + 7, yy - 2, 1, 5, '#94a3b8');
    });
    R(g, Math.floor(w / 2) - 1, py - 4, 3, 5, '#fef3c7'); R(g, Math.floor(w / 2) - 2, py + 1, 5, 1, '#b45309');
  });
}

/* ---------- Cocina de Jordi ---------- */
function kitchenSprite(w, h) {
  return sprite('kitchen|' + w + 'x' + h, w + 2, h + 24, g => {
    g.translate(1, 22);
    // estantería y utensilios en la pared
    R(g, 2, -20, w - 4, 2, '#78350f'); R(g, 2, -18, w - 4, 1, '#451a03');
    [[6, '#ef4444'], [12, '#facc15'], [18, '#22c55e'], [24, '#a855f7']].forEach(([x, c]) => { R(g, x, -26 + 0, 4, 6, c); R(g, x, -27, 4, 1, '#e2e8f0'); P(g, x + 1, -24, '#ffffff'); });
    R(g, w - 30, -16, 1, 8, '#94a3b8'); disc(g, w - 30, -7, 2, '#94a3b8'); R(g, w - 22, -16, 1, 9, '#94a3b8'); R(g, w - 23, -8, 3, 3, '#94a3b8');
    R(g, w - 14, -16, 1, 6, '#94a3b8'); R(g, w - 16, -10, 5, 5, '#475569');
    // encimera
    R(g, 0, 0, w, h - 10, '#94a3b8'); R(g, 0, 0, w, 1, '#e2e8f0'); R(g, 0, h - 11, w, 1, '#64748b');
    R(g, 0, h - 10, w, 10, '#475569'); R(g, 0, h - 10, w, 1, '#334155');
    for (let x = 4; x < w - 8; x += 16) { R(g, x, h - 8, 14, 7, '#526175'); R(g, x + 6, h - 6, 2, 1, '#cbd5e1'); }
    // fogón
    R(g, 4, 2, 30, h - 15, '#0f172a'); ring(g, 12, Math.floor((h - 13) / 2) + 2, 4, 5, '#334155'); ring(g, 26, Math.floor((h - 13) / 2) + 2, 4, 5, '#334155');
    // tabla de cortar con fresas
    R(g, 40, 4, 16, 10, '#b45309'); R(g, 40, 4, 16, 1, '#d97706'); disc(g, 45, 9, 2, '#dc2626'); disc(g, 51, 8, 2, '#dc2626'); P(g, 45, 7, '#22c55e'); P(g, 51, 6, '#22c55e');
    // fregadero
    R(g, w - 26, 3, 20, 10, '#cbd5e1'); R(g, w - 24, 5, 16, 6, '#64748b'); R(g, w - 17, 1, 2, 4, '#e2e8f0');
  });
}
function drawKitchenFire(g, kx, ky, kh, t, hot) {
  const cy = ky + Math.floor((kh - 13) / 2) + 2;
  [kx + 13, kx + 27].forEach((cx, i) => {
    const n = hot ? 7 : 4;
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2 + t * 3 + i;
      const r = 3 + ((Math.floor(t * 20) + k) % 2);
      P(g, cx + Math.round(Math.cos(a) * r), cy + Math.round(Math.sin(a) * r * 0.8), k % 2 ? '#ffea00' : '#ff6d00');
    }
    P(g, cx, cy, '#ff3d00');
  });
  // olla de chocolate sobre el fuego derecho
  const px = kx + 27, py = cy - 1;
  oval(g, px, py, 7, 4, '#334155'); oval(g, px, py - 1, 6, 3, '#64748b'); oval(g, px, py - 1, 5, 2, '#6e3415');
  const b = Math.floor(t * (hot ? 10 : 4)) % 3;
  P(g, px - 2 + b, py - 2, '#8a4a22'); P(g, px + 2 - b, py, '#3d1e0d'); R(g, px - 9, py - 1, 2, 1, '#1e293b'); R(g, px + 8, py - 1, 2, 1, '#1e293b');
}

/* ---------- Decoración ---------- */
const DECOR = {
  tree: () => sprite('tree', 30, 40, g => {
    oval(g, 15, 37, 11, 2, 'rgba(0,0,0,0.35)');
    R(g, 13, 22, 5, 15, '#4a2c17'); R(g, 13, 22, 2, 15, '#6b4226'); P(g, 12, 35, '#4a2c17'); P(g, 18, 35, '#4a2c17');
    disc(g, 15, 15, 11, '#064e3b'); disc(g, 9, 19, 7, '#065f46'); disc(g, 21, 19, 7, '#047857'); disc(g, 15, 11, 9, '#047857');
    disc(g, 11, 9, 5, '#059669'); disc(g, 18, 8, 5, '#10b981'); disc(g, 14, 5, 4, '#34d399'); P(g, 13, 3, '#a7f3d0'); P(g, 19, 6, '#6ee7b7');
    const r = seeded(7); for (let i = 0; i < 18; i++) P(g, 5 + Math.floor(r() * 20), 4 + Math.floor(r() * 20), r() > 0.5 ? '#022c22' : '#6ee7b7');
  }),
  bush: () => sprite('bush', 16, 11, g => { disc(g, 5, 6, 4, '#065f46'); disc(g, 10, 6, 5, '#047857'); disc(g, 8, 4, 3, '#10b981'); P(g, 7, 2, '#6ee7b7'); P(g, 11, 4, '#f43f5e'); }),
  benchV: () => sprite('benchV', 12, 30, g => {
    R(g, 1, 3, 2, 24, '#1e293b'); R(g, 9, 3, 2, 24, '#1e293b');
    for (let i = 0; i < 4; i++) { R(g, 2 + i * 2, 1, 2, 27, i % 2 ? '#92400e' : '#b45309'); }
    R(g, 2, 1, 8, 1, '#d97706'); R(g, 0, 26, 3, 3, '#0f172a'); R(g, 9, 26, 3, 3, '#0f172a');
  }),
  benchH: () => sprite('benchH', 30, 13, g => {
    R(g, 1, 1, 28, 3, '#92400e'); R(g, 1, 1, 28, 1, '#d97706'); R(g, 1, 5, 28, 4, '#b45309'); R(g, 1, 5, 28, 1, '#f59e0b');
    R(g, 2, 9, 2, 3, '#1e293b'); R(g, 26, 9, 2, 3, '#1e293b'); R(g, 1, 4, 28, 1, '#451a03');
  }),
  lamp: () => sprite('lamp', 10, 34, g => {
    R(g, 4, 6, 2, 26, '#334155'); R(g, 4, 6, 1, 26, '#64748b'); R(g, 2, 31, 6, 2, '#0f172a');
    R(g, 2, 2, 6, 4, '#1e293b'); R(g, 3, 3, 4, 3, '#ffea00'); P(g, 4, 3, '#ffffff');
  }),
  trash: () => sprite('trash', 10, 13, g => { R(g, 1, 2, 8, 10, '#334155'); R(g, 2, 3, 6, 8, '#475569'); R(g, 0, 1, 10, 2, '#94a3b8'); R(g, 3, 5, 1, 5, '#334155'); R(g, 6, 5, 1, 5, '#334155'); P(g, 5, 0, '#ff3d00'); }),
  flowers: () => sprite('flowers', 12, 8, g => {
    const c = ['#facc15', '#f43f5e', '#38bdf8', '#a855f7', '#fb923c'];
    [[2, 3], [6, 2], [10, 4], [4, 6], [8, 6]].forEach(([x, y], i) => { P(g, x, y + 1, '#16a34a'); P(g, x, y, c[i]); });
  }, null),
  plant: () => sprite('plant', 14, 22, g => {
    R(g, 3, 14, 8, 7, '#b45309'); R(g, 3, 14, 8, 1, '#d97706'); R(g, 4, 20, 6, 1, '#78350f');
    [[7, 4], [3, 7], [11, 7], [5, 10], [9, 10]].forEach(([x, y]) => { R(g, x - 1, y, 3, 5, '#16a34a'); P(g, x, y - 1, '#4ade80'); });
    R(g, 6, 9, 2, 6, '#15803d');
  }),
  rack: () => sprite('rack', 18, 30, g => {
    R(g, 0, 0, 18, 30, '#1e293b'); R(g, 1, 1, 16, 28, '#0f172a'); for (let y = 3; y < 28; y += 5) { R(g, 2, y, 14, 3, '#334155'); R(g, 2, y, 14, 1, '#475569'); }
  }),
  speaker: () => sprite('speaker', 18, 30, g => {
    R(g, 0, 0, 18, 30, '#18181b'); R(g, 1, 1, 16, 28, '#27272a'); disc(g, 9, 8, 4, '#09090b'); ring(g, 9, 8, 4, 4, '#3f3f46');
    disc(g, 9, 20, 6, '#09090b'); ring(g, 9, 20, 6, 6, '#3f3f46'); R(g, 1, 28, 16, 1, '#3f3f46');
  }),
  hydrant: () => sprite('hydrant', 8, 11, g => { R(g, 2, 2, 4, 8, '#dc2626'); R(g, 1, 4, 6, 2, '#b91c1c'); R(g, 2, 1, 4, 1, '#f87171'); R(g, 1, 10, 6, 1, '#7f1d1d'); P(g, 3, 3, '#fca5a5'); }),
  streetlight: () => sprite('streetlight', 16, 40, g => {
    R(g, 3, 5, 2, 33, '#334155'); R(g, 3, 5, 1, 33, '#64748b'); R(g, 1, 37, 6, 2, '#0f172a'); R(g, 4, 3, 10, 2, '#334155'); R(g, 10, 4, 5, 3, '#1e293b'); R(g, 11, 6, 3, 1, '#ffea00');
  }),
  kmPost: () => sprite('kmpost', 6, 12, g => { R(g, 1, 1, 4, 10, '#f8fafc'); R(g, 1, 1, 4, 3, '#dc2626'); R(g, 1, 10, 4, 1, '#94a3b8'); }),
  rail: () => sprite('rail', 6, 20, g => { R(g, 1, 0, 3, 20, '#94a3b8'); R(g, 1, 0, 1, 20, '#e2e8f0'); R(g, 0, 3, 5, 3, '#64748b'); R(g, 0, 14, 5, 3, '#64748b'); }, null),
  sign: () => sprite('roadsign', 18, 30, g => { R(g, 8, 12, 2, 17, '#94a3b8'); R(g, 1, 1, 16, 12, '#1d4ed8'); R(g, 2, 2, 14, 10, '#2563eb'); R(g, 4, 5, 10, 1, '#ffffff'); R(g, 4, 8, 7, 1, '#ffffff'); })
};

/* ---------- Navidad: nieve encima de las cosas, árbol, guirnaldas y copos ---------- */
// pinta de blanco la parte de arriba de un sprite (como si le hubiera nevado encima)
function snowCap(cv, depth) {
  const g = cv.getContext('2d'), w = cv.width, h = cv.height;
  const id = g.getImageData(0, 0, w, h), d = id.data;
  for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) {
    const i = (y * w + x) * 4;
    if (d[i + 3] < 200) continue;
    for (let k = 0; k < depth && y + k < h; k++) {
      const j = ((y + k) * w + x) * 4;
      if (d[j + 3] < 200) break;
      const c = k === 0 ? [248, 250, 252] : (x * 7 + y) % 3 ? [226, 232, 240] : [203, 213, 225];
      d[j] = c[0]; d[j + 1] = c[1]; d[j + 2] = c[2];
    }
    break;
  }
  g.putImageData(id, 0, 0);
  return cv;
}
if (XMAS) {
  const depth = { tree: 2, bush: 2 };
  ['tree', 'bush', 'benchH', 'benchV', 'trash', 'hydrant', 'lamp', 'streetlight', 'kmPost', 'sign'].forEach(k => {
    const f = DECOR[k]; let done = null;
    DECOR[k] = () => done || (done = snowCap(f(), depth[k] || 1));
  });
}
// árbol de Navidad con regalos (las luces se pintan aparte para que parpadeen)
const XTREE = { w: 34, h: 44, star: [17, 3], lights: [[15, 10], [19, 13], [13, 17], [21, 19], [11, 23], [17, 22], [23, 26], [9, 29], [15, 28], [20, 31], [26, 33], [12, 34]] };
DECOR.xmasTree = () => sprite('xmasTree', XTREE.w, XTREE.h, g => {
  oval(g, 17, 41, 15, 2, 'rgba(0,0,0,0.35)');
  R(g, 15, 34, 5, 5, '#78350f'); R(g, 15, 34, 2, 5, '#92400e');
  const tier = (top, h, w0, w1) => {
    for (let y = 0; y < h; y++) {
      const hw = Math.round(w0 + (w1 - w0) * y / (h - 1));
      R(g, 17 - hw, top + y, hw * 2 + 1, 1, '#15803d');
      R(g, 17 - hw, top + y, Math.max(1, Math.floor(hw * 0.6)), 1, '#16a34a');
      R(g, 17 + Math.ceil(hw * 0.4), top + y, Math.max(1, Math.ceil(hw * 0.6)), 1, '#166534');
    }
    for (let x = 17 - w1; x <= 17 + w1; x += 2) P(g, x, top + h - 1, '#14532d');
  };
  tier(6, 10, 1, 6); tier(13, 11, 3, 10); tier(21, 14, 5, 14);
  // espumillón dorado en diagonal
  [[12, 12, 8], [9, 20, 12], [6, 29, 16]].forEach(([x, y, n]) => { for (let k = 0; k < n; k++) P(g, x + k, y + Math.floor(k / 3), k % 2 ? '#fbbf24' : '#fde68a'); });
  // bolas fijas
  [[18, 9, '#dc2626'], [14, 15, '#2563eb'], [20, 18, '#dc2626'], [10, 26, '#fbbf24'], [24, 24, '#2563eb'], [16, 32, '#dc2626'], [27, 30, '#fbbf24'], [7, 32, '#dc2626']].forEach(([x, y, c]) => { P(g, x, y, c); P(g, x + 1, y, c); P(g, x, y + 1, c); P(g, x + 1, y + 1, mix(c, '#000000', 0.35)); P(g, x, y, mix(c, '#ffffff', 0.5)); });
  // estrella
  R(g, 16, 1, 3, 5, '#facc15'); R(g, 14, 3, 7, 1, '#facc15'); P(g, 17, 0, '#facc15'); P(g, 17, 2, '#fff7c2'); P(g, 15, 5, '#facc15'); P(g, 19, 5, '#facc15');
  // regalos
  const gift = (x, y, w, h, c, rib) => { R(g, x, y, w, h, c); R(g, x, y, w, 1, mix(c, '#ffffff', 0.3)); R(g, x + (w >> 1), y, 1, h, rib); R(g, x, y + 2, w, 1, rib); P(g, x + (w >> 1) - 1, y - 1, rib); P(g, x + (w >> 1) + 1, y - 1, rib); };
  gift(1, 34, 10, 8, '#dc2626', '#fde047');
  gift(23, 32, 10, 10, '#2563eb', '#f8fafc');
  gift(11, 37, 7, 5, '#16a34a', '#ef4444');
  gift(18, 38, 5, 4, '#a855f7', '#fde047');
});
function xmasTreeLights(g, x, y, t) {
  const b = Math.floor(t * 2.5);
  XTREE.lights.forEach(([lx, ly], k) => { if ((b + k) % 3 !== 0) P(g, x + lx, y + ly, XMAS_COLS[(k + (b >> 1)) % XMAS_COLS.length]); });
  const tw = 0.5 + 0.5 * Math.sin(t * 4);
  if (tw > 0.6) { P(g, x + 17, y + 1, '#ffffff'); P(g, x + 13, y + 3, '#fff7c2'); P(g, x + 21, y + 3, '#fff7c2'); }
}
// guirnalda con bombillas colgando de una pared (de x0 a x1, a la altura y)
function xmasGarland(g, x0, x1, y, t) {
  const n = Math.max(1, Math.round((x1 - x0) / 34)), sw = (x1 - x0) / n, b = Math.floor(t * 2);
  const bulbs = [];
  for (let s = 0; s < n; s++) {
    for (let k = 0; k <= Math.ceil(sw); k++) {
      const x = Math.round(x0 + s * sw + k), yy = y + Math.round(Math.sin(k / sw * Math.PI) * 4);
      if (x >= x1) break;
      P(g, x, yy, '#166534'); P(g, x, yy + 1, '#14532d');
      if ((x * 7) % 5 === 0) P(g, x, yy - 1, '#22c55e'); else if ((x * 3) % 7 === 0) P(g, x, yy + 2, '#15803d');
    }
    [0.25, 0.5, 0.75].forEach((f, j) => {
      const k = f * sw, x = Math.round(x0 + s * sw + k), yy = y + Math.round(Math.sin(f * Math.PI) * 4) + 2;
      const col = XMAS_COLS[(s * 3 + j) % XMAS_COLS.length], on = (b + s + j) % 3 !== 0;
      P(g, x, yy, '#334155'); R(g, x, yy + 1, 1, 2, on ? col : mix(col, '#000000', 0.55));
      if (on) bulbs.push([x, yy + 2, col]);
    });
  }
  g.globalCompositeOperation = 'lighter';
  for (const [x, yy, col] of bulbs) glow(g, x + 0.5, yy, 4, col, 0.35);
  g.globalCompositeOperation = 'source-over';
}
// copos cayendo (sin estado: la posición sale del tiempo); off = desplazamiento extra hacia abajo
function snowfall(g, x, y, w, h, t, n, off, speed, seed) {
  if (REDUCED) t = 0;
  const r = seeded(seed || 99), k = speed || 1;
  for (let i = 0; i < n; i++) {
    const sp = (9 + r() * 14) * k, ph = r() * 10, bx = r() * w, by = r() * h, big = r() > 0.82;
    const fy = (((by + t * sp + (off || 0)) % h) + h) % h;
    const fx = (((bx + Math.sin(t * 0.9 + ph) * 4 * k + t * 3 * k) % w) + w) % w;
    g.fillStyle = big ? '#ffffff' : 'rgba(226,232,240,0.75)';
    g.fillRect(Math.round(x + fx), Math.round(y + fy), big ? 2 : 1, big ? 2 : 1);
  }
}
// montoncitos de nieve en el suelo
function snowGround(g, x, y, w, h, seed, amount, clipX) {
  const r = seeded(seed);
  g.save(); g.beginPath(); if (clipX) g.rect(x, -1e4, w, 2e4); else g.rect(x, y, w, h); g.clip();
  for (let i = 0; i < w * h / (amount || 55); i++) {
    const px = x + Math.floor(r() * w), py = y + Math.floor(r() * h), rw = 2 + Math.floor(r() * 5);
    R(g, px - rw, py, rw * 2, 1, '#dbe4ef'); R(g, px - rw + 1, py - 1, rw * 2 - 2, 1, '#f8fafc'); R(g, px - rw + 1, py + 1, rw * 2 - 2, 1, '#94a3b8');
  }
  for (let i = 0; i < w * h / 45; i++) P(g, x + Math.floor(r() * w), y + Math.floor(r() * h), r() > 0.5 ? '#e2e8f0' : '#cbd5e1');
  g.restore();
}

/* ---------- Coches (vistos desde arriba, de frente hacia abajo) ---------- */
const CAR_TYPES = [
  { type: 'sedan', w: 38, h: 62 }, { type: 'compact', w: 37, h: 54 }, { type: 'taxi', w: 38, h: 62 },
  { type: 'sport', w: 38, h: 58 }, { type: 'van', w: 40, h: 72 }, { type: 'truck', w: 40, h: 88 }
];
const CAR_COLORS = ['#dc2626', '#2563eb', '#ca8a04', '#16a34a', '#9333ea', '#ea580c', '#e2e8f0', '#0891b2'];
function carSprite(type, color) {
  const T = CAR_TYPES.find(c => c.type === type) || CAR_TYPES[0];
  const w = T.w, h = T.h;
  return sprite('car|' + type + '|' + color, w + 4, h + 2, g => {
    g.translate(2, 1);
    const c = type === 'taxi' ? '#facc15' : color, cs = dark(c, 0.35), cl = light(c, 0.3), glass = '#13294b', glassL = '#4f86c6';
    const wheel = (x, y, hh) => { R(g, x, y, 3, hh, '#0b0b10'); };
    if (type === 'truck') {
      const cab = 26, box = h - cab - 2;
      wheel(-1, 6, 10); wheel(w - 2, 6, 10); wheel(-1, box - 16, 10); wheel(w - 2, box - 16, 10); wheel(-1, h - 20, 9); wheel(w - 2, h - 20, 9);
      R(g, 1, 0, w - 2, box, '#e2e8f0'); R(g, 1, 0, w - 2, 1, '#ffffff'); R(g, 1, 0, 2, box, '#cbd5e1'); R(g, w - 3, 0, 2, box, '#94a3b8');
      R(g, 4, 10, w - 8, 18, color); R(g, 6, 12, w - 12, 2, light(color, 0.4)); R(g, 6, 24, w - 12, 2, dark(color, 0.3));
      R(g, 4, box - 6, w - 8, 1, '#cbd5e1'); P(g, 3, 1, '#ff1744'); P(g, w - 4, 1, '#ff1744');
      R(g, 4, box, w - 8, 3, '#334155');
      R(g, 2, box + 2, w - 4, cab, c); R(g, 2, box + 2, w - 4, 1, cl); R(g, 2, box + 2, 2, cab, cs); R(g, w - 4, box + 2, 2, cab, cs);
      R(g, 5, box + 6, w - 10, 7, glass); R(g, 6, box + 7, 6, 1, glassL);
      R(g, 4, h - 3, w - 8, 2, '#334155'); R(g, 4, h - 6, 6, 3, '#fff7c2'); R(g, w - 10, h - 6, 6, 3, '#fff7c2');
      R(g, -1, box + 8, 2, 3, cs); R(g, w - 1, box + 8, 2, 3, cs);
      return;
    }
    wheel(-1, 9, 10); wheel(w - 2, 9, 10); wheel(-1, h - 20, 10); wheel(w - 2, h - 20, 10);
    R(g, 2, 1, w - 4, h - 2, c); R(g, 1, 3, w - 2, h - 6, c); R(g, 3, 0, w - 6, 1, c); R(g, 3, h - 1, w - 6, 1, c);
    R(g, 1, 3, 2, h - 6, cs); R(g, w - 3, 3, 2, h - 6, cs); R(g, Math.floor(w / 2) - 1, 2, 2, h - 4, cl);
    const winF = type === 'van' ? h - 22 : h - 26, roofTop = type === 'van' ? 6 : (type === 'compact' ? 14 : 16);
    R(g, 4, roofTop, w - 8, winF - roofTop, type === 'van' ? cl : dark(c, 0.15));
    if (type !== 'van') { R(g, 5, roofTop - 6, w - 10, 6, glass); R(g, 6, roofTop - 5, 5, 1, glassL); }
    else { R(g, 2, 14, 2, 12, glass); R(g, w - 4, 14, 2, 12, glass); R(g, 2, 30, 2, 12, glass); R(g, w - 4, 30, 2, 12, glass); }
    R(g, 4, winF, w - 8, 8, glass); R(g, 5, winF + 1, 7, 1, glassL); R(g, 5, winF + 2, 4, 1, glassL);
    R(g, 3, 1, 6, 2, '#ff1744'); R(g, w - 9, 1, 6, 2, '#ff1744');
    R(g, 3, h - 5, 7, 3, '#fff7c2'); R(g, w - 10, h - 5, 7, 3, '#fff7c2'); R(g, 10, h - 2, w - 20, 1, '#1e293b');
    R(g, -1, winF + 1, 2, 3, cs); R(g, w - 1, winF + 1, 2, 3, cs);
    if (type === 'taxi') { R(g, Math.floor(w / 2) - 6, roofTop + 8, 12, 5, '#111827'); R(g, Math.floor(w / 2) - 5, roofTop + 9, 10, 3, '#fde047'); R(g, 1, 24, 2, 14, '#111827'); R(g, w - 3, 24, 2, 14, '#111827'); for (let y = 24; y < 38; y += 4) { R(g, 1, y, 2, 2, '#ffffff'); R(g, w - 3, y + 2, 2, 2, '#ffffff'); } }
    if (type === 'sport') { R(g, Math.floor(w / 2) - 5, 1, 3, h - 2, '#f8fafc'); R(g, Math.floor(w / 2) + 2, 1, 3, h - 2, '#f8fafc'); R(g, 2, 2, w - 4, 3, cs); }
  });
}

/* ---------- La moto de Kask (vista desde arriba, mirando hacia arriba) ---------- */
function motoSprite(lean, smoking, f) {
  return sprite('moto|' + lean + '|' + (smoking ? 1 : 0) + '|' + f, 20, 32, g => {
    g.translate(2, 1);
    const L = lean;
    R(g, 6, 0, 4, 7, '#111827'); R(g, 7, f ? 1 : 3, 2, 2, '#4b5563');
    R(g, 6, 22, 4, 8, '#111827'); R(g, 7, f ? 23 : 26, 2, 2, '#4b5563');
    R(g, 7, 5, 2, 4, '#94a3b8');
    R(g, 5, 9, 6, 14, '#be123c'); R(g, 5, 9, 6, 1, '#fb7185'); R(g, 6, 10, 1, 9, '#fb7185'); R(g, 10, 10, 1, 12, '#881337');
    R(g, 11, 17, 2, 7, '#cbd5e1'); R(g, 11, 23, 2, 1, '#64748b');
    R(g, 6, 21, 4, 2, '#0f172a'); R(g, 7, 24, 2, 1, '#ff0055');
    R(g, 1 + L, 8, 14, 2, '#94a3b8'); R(g, 1 + L, 8, 2, 2, '#111827'); R(g, 13 + L, 8, 2, 2, '#111827'); R(g, 7 + L, 7, 2, 1, '#fff7c2');
    R(g, 3 + L, 13, 10, 7, '#0f172a'); R(g, 4 + L, 13, 3, 6, '#334155'); R(g, 2 + L, 10, 2, 5, '#0f172a'); R(g, 12 + L, 10, 2, 5, '#0f172a');
    disc(g, 8 + L, 14, 3, '#e11d48'); P(g, 7 + L, 13, '#fb7185');
    if (smoking) { R(g, 6 + L, 11, 4, 1, '#f7c6a3'); R(g, 9 + L, 9, 1, 3, '#f8fafc'); P(g, 9 + L, 8, '#ff3d00'); }
    else R(g, 6 + L, 11, 4, 1, '#00f0ff');
  });
}
