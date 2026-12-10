'use strict';
/* ---------- Dificultad (mismos valores que tu juego) ---------- */
const DIFFS = {
  easy: { urge: 2.1, task: 30, cut: 1.0, level: 1, kask: 0 },
  mod:  { urge: 3.6, task: 20, cut: 1.3, level: 2, kask: 0.2 },
  ext:  { urge: 6.0, task: 20, cut: 1.3, level: 3, kask: 0.4 }
};
const MIN_TASK_TIME = 3;
/* ---------- Modo Jornada: 7 días por personaje ----------
   shift = duración del turno en segundos (de 09:00 a 18:00).
   goal = objetivo de cada día; para Kask son metros.
   boss = velocidad del jefe (0 = no hay jefe ese día).
   min = tiempo mínimo por tarea: cada tarea hecha quita `cut` segundos a la
   siguiente, pero nunca baja de aquí (si no, jugar bien te acababa despidiendo). */
const DAYS = [
  { shift: 75,  urge: 1.9, task: 30, cut: 0.5, min: 14, kask: 0.00, boss: 0 },
  { shift: 85,  urge: 2.3, task: 28, cut: 0.7, min: 13, kask: 0.05, boss: 22 },
  { shift: 90,  urge: 2.8, task: 25, cut: 0.9, min: 12, kask: 0.10, boss: 25 },
  { shift: 95,  urge: 3.3, task: 23, cut: 1.0, min: 11, kask: 0.15, boss: 28 },
  { shift: 100, urge: 3.9, task: 21, cut: 1.1, min: 10, kask: 0.22, boss: 31 },
  { shift: 105, urge: 4.6, task: 20, cut: 1.2, min: 9,  kask: 0.30, boss: 34 },
  { shift: 115, urge: 5.4, task: 19, cut: 1.3, min: 8,  kask: 0.38, boss: 38 }
];
const GOALS = {
  alpes:  [6, 8, 10, 12, 13, 15, 17],
  lentxo: [7, 9, 11, 13, 14, 16, 18],
  mane:   [7, 9, 11, 13, 15, 16, 17],   // días 6–7 bajados (17→16, 19→17): pedían ~82–91 % de lo máximo posible
  jordi:  [6, 8, 10, 11, 13, 14, 16],
  kask:   [1400, 1800, 2100, 2400, 2700, 3000, 3300]
};
/* Estrellas: 1★ = objetivo, 2★ y 3★ = objetivo × estos multiplicadores (uno por día).
   Bajan en los días altos porque el turno apenas crece y hay que fumar más: con 1,3 y 1,6
   fijos, desde el día 5–6 las 3★ (y en el 6–7 hasta las 2★) eran imposibles jugando perfecto.
   Calculado para que las 3★ pidan ~85 % del máximo posible con las mejoras de la tienda.
   Kask (metros) mantiene 1,3 / 1,6: su máximo crece con la velocidad y ahí sí se pueden. */
const STAR_K = [
  [1.3, 1.6], [1.3, 1.6], [1.3, 1.6], [1.25, 1.5], [1.2, 1.4], [1.15, 1.3], [1.12, 1.25]
];
const STAR_K_MOTO = [1.3, 1.6];
/* ---------- Tienda: mejoras permanentes (solo en Jornada) y kit para dejarlo ---------- */
const UPGRADES = [
  { id: 'shoes', icon: 'shoe', price: [30, 60, 100] },
  { id: 'lighter', icon: 'cig', price: [30, 60, 100] },
  { id: 'calm', icon: 'lungs', price: [40, 80, 130] },
  { id: 'clock', icon: 'clock', price: [40, 80, 130] }
];
const KIT = [{ id: 'gum', icon: 'gum', price: 15 }, { id: 'patch', icon: 'patch', price: 25 }];
const KIT_MAX = 5;
const QUIT_LIMIT = 15;   // menos de esto en toda la semana = lo has dejado
const CIG_SECONDS = 3;   // segundos fumando/bebiendo que cuentan como 1 cigarro/cerveza
function starsFor(score, goal, day, moto) {
  const ks = [1].concat(moto ? STAR_K_MOTO : STAR_K[clamp(day | 0, 1, 7) - 1]);
  let n = 0; ks.forEach(k => { if (score >= Math.ceil(goal * k)) n++; }); return n;
}
function starSvg(on) {
  return '<svg viewBox="0 0 10 10" class="' + (on ? 'on' : 'off') + '" aria-hidden="true" shape-rendering="crispEdges"><path fill="' + (on ? '#ffea00' : '#3b1d5e') + '" d="M4 0h2v3h4v2H8v1h1v4H8V9H6V8H4v1H2v1H1V6h1V5H0V3h4z"/></svg>';
}
function starsHtml(n) { return starSvg(n >= 1) + starSvg(n >= 2) + starSvg(n >= 3); }
const RATE = { work: 75, relief: 32, reliefMoto: 35, cook: 80 };

/* ---------- Personajes ----------
   Velocidades en píxeles del mundo (la mitad que en tu versión, porque
   el mundo se dibuja a media resolución para el look pixel art). */
const CHARS = {
  alpes: {
    accent: '#00f0ff', speed: 142, place: 'factory', zone: 'park', vice: 'smoke', item: 'onion', icon: 'chip', act: 'act_work',
    look: { id: 'alpes', skin: '#f7c6a3', hair: '#4a1d08', style: 'short', shirt: '#1d4ed8', pants: '#1e293b', shoes: '#0f172a', glasses: '#14101c', zip: '#60a5fa', badge: '#ffeb3b' }
  },
  lentxo: {
    accent: '#ff9800', speed: 197, chair: true, place: 'gym', zone: 'park', vice: 'smoke', item: 'pill', icon: 'dumbbell', act: 'act_train',
    look: { id: 'lentxo', skin: '#f7c6a3', hair: '#78350f', style: 'messy', shirt: '#ff9800', pants: '#1e3a8a', shoes: '#0f172a', band: '#dc2626' }
  },
  mane: {
    accent: '#ff00ff', speed: 142, place: 'club', zone: 'street', vice: 'drink', item: null, icon: 'fist', act: 'act_fight',
    look: { id: 'mane', skin: '#f7c6a3', hair: '#0f172a', style: 'big', shirt: '#06b6d4', pants: '#1e293b', shoes: '#f1f5f9', vest: '#0f172a', chain: '#ffea00' }
  },
  jordi: {
    accent: '#f59e0b', speed: 142, place: 'restaurant', zone: 'park', vice: 'smoke', item: 'strawberry', icon: 'choco', act: 'act_serve',
    look: { id: 'jordi', skin: '#f7c6a3', hair: '#4a1d08', style: 'chef', shirt: '#f8fafc', pants: '#1e293b', shoes: '#0f172a', mustache: '#4a1d08', scarf: '#dc2626', buttons: '#1e293b' }
  },
  kask: {
    accent: '#e11d48', speed: 170, moto: true, place: 'road', zone: 'shoulder', vice: 'smoke', item: null, icon: 'road', act: 'act_smoke',
    look: { id: 'kask', skin: '#f7c6a3', hair: '#1e1410', style: 'short', shirt: '#0f172a', pants: '#1e293b', shoes: '#0f172a' }
  }
};
const CHAR_IDS = Object.keys(CHARS);
if (!DICT[Store.data.lang]) Store.data.lang = 'es';
if (!CHARS[Store.data.char]) Store.data.char = 'alpes';
if (!DIFFS[Store.data.diff]) Store.data.diff = 'easy';
if (Store.data.mode !== 'arcade') Store.data.mode = 'story';
Store.data.day = clamp(Store.data.day | 0, 1, 7);
