'use strict';
/* =====================================================================
   SMOKING SIMULATOR — núcleo: utilidades, guardado, idiomas y datos
   ===================================================================== */
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, k) => a + (b - a) * k;
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const grow = (r, m) => ({ x: r.x - m, y: r.y - m, w: r.w + m * 2, h: r.h + m * 2 });
function vib(p) { if (Store.data.vib && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) { } } }
const REDUCED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
let NOW = performance.now() / 1000;

/* ---------- Navidad ----------
   La decoración navideña se activa sola del 20 de noviembre al 7 de enero.
   Para forzarla: añade ?xmas=1 a la dirección (o ?xmas=0 para quitarla). */
const XMAS = (() => {
  try {
    const q = new URLSearchParams(location.search).get('xmas');
    if (q === '1' || q === '0') return q === '1';
  } catch (e) { /* sin parámetros */ }
  const d = new Date(), m = d.getMonth(), day = d.getDate();
  return (m === 10 && day >= 20) || m === 11 || (m === 0 && day <= 7);
})();
const XMAS_COLS = ['#ff1744', '#ffea00', '#00e5ff', '#76ff03', '#ff4fd8'];

/* ---------- Guardado (si el navegador no deja, el juego sigue sin guardar) ---------- */
const Store = {
  KEY: 'smokingSimulator.save.v2',
  data: { lang: 'es', char: 'alpes', diff: 'easy', mode: 'story', day: 1, music: true, sfx: true, crt: true, musicVol: 7, sfxVol: 8, vib: true, best: {}, stars: {}, coins: 0, up: {}, inv: {}, cigs: {}, quit: {} },
  load() {
    try {
      const raw = localStorage.getItem(this.KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d && typeof d === 'object') {
        const best = Object.assign({}, d.best || {}), stars = Object.assign({}, d.stars || {});
        Object.assign(this.data, d);
        this.data.best = best; this.data.stars = stars;
        ['up', 'inv', 'cigs', 'quit'].forEach(k => { this.data[k] = Object.assign({}, d[k] || {}); });
        this.data.coins = Math.max(0, d.coins | 0);
      }
    } catch (e) { /* sin almacenamiento */ }
  },
  save() { try { localStorage.setItem(this.KEY, JSON.stringify(this.data)); } catch (e) { /* sin almacenamiento */ } },
  best(c, d) { return this.data.best[c + '_' + d] || 0; },
  setBest(c, d, v) { this.data.best[c + '_' + d] = v; this.save(); },
  stars(c, day) { return this.data.stars[c + '_' + day] || 0; },
  setStars(c, day, v) { if (v > this.stars(c, day)) { this.data.stars[c + '_' + day] = v; this.save(); } },
  unlocked(c, day) { return day <= 1 || this.stars(c, day - 1) > 0; },
  lvl(k) { return this.data.up[k] | 0; },
  inv(k) { return this.data.inv[k] | 0; },
  weekCigs(c) { let n = 0; for (let d = 1; d <= 7; d++) n += this.data.cigs[c + '_' + d] | 0; return n; }
};
Store.load();
