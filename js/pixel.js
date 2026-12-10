'use strict';
/* =====================================================================
   PIXEL ART — utilidades de dibujo, contorno automático y fuente 5x7
   ===================================================================== */
const OUTLINE = '#160a24';

function mkCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  c.getContext('2d').imageSmoothingEnabled = false;
  return c;
}
function R(g, x, y, w, h, c) { if (c) g.fillStyle = c; g.fillRect(x, y, w, h); }
function P(g, x, y, c) { if (c) g.fillStyle = c; g.fillRect(x, y, 1, 1); }

function hexRgb(h) {
  h = h.replace('#', '');
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbHex(r, g, b) { return '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join(''); }
function mix(a, b, k) { const A = hexRgb(a), B = hexRgb(b); return rgbHex(A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k); }
const dark = (c, k) => mix(c, '#1b0a2e', k);
const light = (c, k) => mix(c, '#fff7e8', k);
function rgba(hex, a) { const [r, g, b] = hexRgb(hex); return `rgba(${r},${g},${b},${a})`; }

/** Círculo relleno nítido (sin antialias) */
function disc(g, cx, cy, r, c) {
  if (c) g.fillStyle = c;
  cx = Math.round(cx); cy = Math.round(cy);
  if (r <= 0) { g.fillRect(cx, cy, 1, 1); return; }
  for (let y = -r; y <= r; y++) {
    const w = Math.round(Math.sqrt(r * r - y * y));
    g.fillRect(cx - w, cy + y, w * 2 + 1, 1);
  }
}
/** Elipse rellena nítida */
function oval(g, cx, cy, rx, ry, c) {
  if (c) g.fillStyle = c;
  cx = Math.round(cx); cy = Math.round(cy);
  for (let y = -ry; y <= ry; y++) {
    const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))));
    g.fillRect(cx - w, cy + y, w * 2 + 1, 1);
  }
}
/** Anillo (para ruedas) */
function ring(g, cx, cy, r0, r1, c) {
  g.fillStyle = c;
  for (let y = -r1; y <= r1; y++) for (let x = -r1; x <= r1; x++) {
    const d = Math.sqrt(x * x + y * y);
    if (d >= r0 - 0.5 && d < r1 + 0.5) g.fillRect(cx + x, cy + y, 1, 1);
  }
}
/** Luz escalonada (4 pasos) para un look retro */
function glow(g, cx, cy, r, color, alpha) {
  const old = g.globalAlpha;
  for (let k = 0; k < 4; k++) {
    g.globalAlpha = old * alpha * (k + 1) / 4 * 0.5;
    disc(g, cx, cy, Math.max(1, Math.round(r * (1 - k * 0.22))), color);
  }
  g.globalAlpha = old;
}

/** Añade un contorno de 1 px alrededor de la silueta (look pixel art) */
function addOutline(cv, col) {
  const g = cv.getContext('2d'), w = cv.width, h = cv.height;
  const id = g.getImageData(0, 0, w, h), d = id.data, out = new Uint8ClampedArray(d);
  const [r, gg, b] = hexRgb(col);
  const A = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : d[(y * w + x) * 4 + 3];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (A(x, y) > 0) continue;
    if (A(x - 1, y) > 40 || A(x + 1, y) > 40 || A(x, y - 1) > 40 || A(x, y + 1) > 40) {
      const i = (y * w + x) * 4; out[i] = r; out[i + 1] = gg; out[i + 2] = b; out[i + 3] = 255;
    }
  }
  g.putImageData(new ImageData(out, w, h), 0, 0);
}
function flipX(cv) {
  const c = mkCanvas(cv.width, cv.height), g = c.getContext('2d');
  g.translate(cv.width, 0); g.scale(-1, 1); g.drawImage(cv, 0, 0);
  return c;
}
function tint(cv, col) {
  const c = mkCanvas(cv.width, cv.height), g = c.getContext('2d');
  g.drawImage(cv, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height);
  return c;
}

/* ---------- Caché de sprites ---------- */
const SPR = new Map();
function sprite(key, w, h, paint, ol = OUTLINE) {
  let c = SPR.get(key);
  if (!c) {
    c = mkCanvas(w, h);
    paint(c.getContext('2d'), c);
    if (ol) addOutline(c, ol);
    SPR.set(key, c);
  }
  return c;
}

/* ---------- Ruido determinista (texturas estables) ---------- */
function seeded(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

/* ---------- Fuente pixelada 5x7 ---------- */
const FONT_SRC = {
  A: '.###.|#...#|#...#|#####|#...#|#...#|#...#', B: '####.|#...#|#...#|####.|#...#|#...#|####.',
  C: '.###.|#...#|#....|#....|#....|#...#|.###.', D: '####.|#...#|#...#|#...#|#...#|#...#|####.',
  E: '#####|#....|#....|####.|#....|#....|#####', F: '#####|#....|#....|####.|#....|#....|#....',
  G: '.###.|#...#|#....|#.###|#...#|#...#|.####', H: '#...#|#...#|#...#|#####|#...#|#...#|#...#',
  I: '.###.|..#..|..#..|..#..|..#..|..#..|.###.', J: '..###|...#.|...#.|...#.|#..#.|#..#.|.##..',
  K: '#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#', L: '#....|#....|#....|#....|#....|#....|#####',
  M: '#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#', N: '#...#|#...#|##..#|#.#.#|#..##|#...#|#...#',
  O: '.###.|#...#|#...#|#...#|#...#|#...#|.###.', P: '####.|#...#|#...#|####.|#....|#....|#....',
  Q: '.###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#', R: '####.|#...#|#...#|####.|#.#..|#..#.|#...#',
  S: '.####|#....|#....|.###.|....#|....#|####.', T: '#####|..#..|..#..|..#..|..#..|..#..|..#..',
  U: '#...#|#...#|#...#|#...#|#...#|#...#|.###.', V: '#...#|#...#|#...#|#...#|#...#|.#.#.|..#..',
  W: '#...#|#...#|#...#|#.#.#|#.#.#|#.#.#|.#.#.', X: '#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#',
  Y: '#...#|#...#|.#.#.|..#..|..#..|..#..|..#..', Z: '#####|....#|...#.|..#..|.#...|#....|#####',
  0: '.###.|#...#|#..##|#.#.#|##..#|#...#|.###.', 1: '..#..|.##..|..#..|..#..|..#..|..#..|.###.',
  2: '.###.|#...#|....#|...#.|..#..|.#...|#####', 3: '####.|....#|....#|.###.|....#|....#|####.',
  4: '...#.|..##.|.#.#.|#..#.|#####|...#.|...#.', 5: '#####|#....|####.|....#|....#|#...#|.###.',
  6: '..##.|.#...|#....|####.|#...#|#...#|.###.', 7: '#####|....#|...#.|..#..|.#...|.#...|.#...',
  8: '.###.|#...#|#...#|.###.|#...#|#...#|.###.', 9: '.###.|#...#|#...#|.####|....#|...#.|.##..',
  '!': '..#..|..#..|..#..|..#..|..#..|.....|..#..', '¡': '..#..|.....|..#..|..#..|..#..|..#..|..#..',
  '?': '.###.|#...#|....#|...#.|..#..|.....|..#..', '¿': '..#..|.....|..#..|.#...|#....|#...#|.###.',
  '.': '.....|.....|.....|.....|.....|.....|..#..', ',': '.....|.....|.....|.....|.....|..#..|.#...',
  ':': '.....|..#..|.....|.....|.....|..#..|.....', '-': '.....|.....|.....|.###.|.....|.....|.....',
  '+': '.....|..#..|..#..|#####|..#..|..#..|.....', '/': '....#|....#|...#.|..#..|.#...|#....|#....',
  "'": '..#..|..#..|.....|.....|.....|.....|.....', '%': '##..#|##..#|...#.|..#..|.#...|#..##|#..##',
  'Á': '...#.|.###.|#...#|#...#|#####|#...#|#...#', 'É': '...#.|#####|#....|####.|#....|#....|#####',
  'Í': '...#.|.###.|..#..|..#..|..#..|..#..|.###.', 'Ó': '...#.|.###.|#...#|#...#|#...#|#...#|.###.',
  'Ú': '...#.|#...#|#...#|#...#|#...#|#...#|.###.', 'Ñ': '.##.#|#.##.|#...#|##..#|#.#.#|#..##|#...#',
  'Ü': '.#.#.|.....|#...#|#...#|#...#|#...#|.###.'
};
const FONT = {};
for (const ch in FONT_SRC) {
  const rows = FONT_SRC[ch].split('|');
  let min = 5, max = -1;
  rows.forEach(r => { for (let c = 0; c < 5; c++) if (r[c] === '#') { min = Math.min(min, c); max = Math.max(max, c); } });
  if (ch >= '0' && ch <= '9') { min = 0; max = 4; }
  FONT[ch] = { rows, min, w: max - min + 1 };
}
function textW(s, k = 1) {
  s = String(s).toUpperCase();
  let w = 0;
  for (const ch of s) w += (ch === ' ' ? 3 : ((FONT[ch] || FONT['?']).w + 1)) * k;
  return Math.max(0, w - k);
}
function drawStr(g, s, x, y, k) {
  for (const ch of s) {
    if (ch === ' ') { x += 3 * k; continue; }
    const gl = FONT[ch] || FONT['?'];
    for (let r = 0; r < 7; r++) {
      const row = gl.rows[r];
      for (let c = 0; c < 5; c++) if (row[c] === '#') g.fillRect(x + (c - gl.min) * k, y + r * k, k, k);
    }
    x += (gl.w + 1) * k;
  }
}
/** Texto pixelado. align: left | center | right. shadow: color de sombra (opcional) */
function ptext(g, s, x, y, col, k = 1, align = 'left', shadow = null) {
  s = String(s).toUpperCase();
  const w = textW(s, k);
  const x0 = Math.round(align === 'center' ? x - w / 2 : align === 'right' ? x - w : x);
  const y0 = Math.round(y);
  if (shadow) { g.fillStyle = shadow; drawStr(g, s, x0 + k, y0 + k, k); }
  g.fillStyle = col; drawStr(g, s, x0, y0, k);
}
/** Texto con contorno completo (legible sobre cualquier fondo) */
function ptextOutlined(g, s, x, y, col, k = 1, align = 'center', ol = OUTLINE) {
  s = String(s).toUpperCase();
  const w = textW(s, k);
  const x0 = Math.round(align === 'center' ? x - w / 2 : align === 'right' ? x - w : x);
  const y0 = Math.round(y);
  g.fillStyle = ol;
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [1, -1], [-1, 1]]) drawStr(g, s, x0 + dx, y0 + dy, k);
  g.fillStyle = col; drawStr(g, s, x0, y0, k);
}
