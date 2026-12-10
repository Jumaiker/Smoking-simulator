'use strict';
/* =====================================================================
   ESCENARIOS — geometría (mitad de tu versión), fondos y decoración
   Horizontal 400x300 (zona exterior a la derecha) · Vertical 300x350 (abajo)
   ===================================================================== */
const WALL_H = 22;

function tiles(g, x0, y0, x1, y1, s, a, b, line) {
  for (let y = y0; y < y1; y += s) for (let x = x0; x < x1; x += s) {
    g.fillStyle = (((x - x0) / s + (y - y0) / s) & 1) ? b : a;
    g.fillRect(x, y, Math.min(s, x1 - x), Math.min(s, y1 - y));
    if (line) { g.fillStyle = line; g.fillRect(x, y, Math.min(s, x1 - x), 1); g.fillRect(x, y, 1, Math.min(s, y1 - y)); }
  }
}
function speckle(g, x0, y0, w, h, cols, n, seed) {
  const r = seeded(seed);
  for (let i = 0; i < n; i++) { g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(x0 + Math.floor(r() * w), y0 + Math.floor(r() * h), 1, 1); }
}
function frameRect(g, x, y, w, h, c) { R(g, x, y, w, 1, c); R(g, x, y + h - 1, w, 1, c); R(g, x, y, 1, h, c); R(g, x + w - 1, y, 1, h, c); }

/* ---------- Pared del fondo de cada sitio ---------- */
function backWall(g, place, x0, x1) {
  const w = x1 - x0, H = WALL_H;
  if (place === 'factory') {
    R(g, x0, 0, w, H, '#111827');
    for (let x = x0; x < x1; x += 32) { R(g, x, 0, 1, H, '#0b1220'); R(g, x + 1, 0, 1, H, '#1f2937'); }
    const win = (wx, ww) => {
      R(g, wx, 3, ww, 13, '#475569'); R(g, wx + 1, 4, ww - 2, 11, '#0b1d3a');
      const r = seeded(wx + 3);
      for (let bx = wx + 1; bx < wx + ww - 1; bx += 5) { const bh = 3 + Math.floor(r() * 6); R(g, bx, 15 - bh, 4, bh, '#1e293b'); for (let k = 0; k < 3; k++) if (r() > 0.45) P(g, bx + 1 + Math.floor(r() * 2), 15 - bh + 1 + Math.floor(r() * (bh - 1)), r() > 0.5 ? '#fde68a' : '#67e8f9'); }
      P(g, wx + 4, 6, '#ffffff'); P(g, wx + ww - 7, 5, '#c7d2fe');
      R(g, wx + Math.floor(ww / 2), 4, 1, 11, '#475569');
    };
    win(x0 + 10, 58); win(x1 - 68, 58);
    const cx = Math.floor((x0 + x1) / 2);
    R(g, cx - 32, 4, 64, 11, '#020617'); frameRect(g, cx - 32, 4, 64, 11, '#155e75');
    ptext(g, 'CHIP FAB', cx, 6, '#00f0ff', 1, 'center');
    R(g, x0, H - 3, w, 3, '#334155'); R(g, x0, H - 3, w, 1, '#475569');
    for (let x = x0; x < x1; x += 8) { R(g, x, H, 4, 2, '#facc15'); R(g, x + 4, H, 4, 2, '#1e293b'); }
  } else if (place === 'gym') {
    R(g, x0, 0, w, H, '#1f2937'); speckle(g, x0, 0, w, H, ['#273244', '#18202c'], w * 2, 11);
    const mirror = (mx, mw) => {
      R(g, mx, 3, mw, 14, '#94a3b8'); R(g, mx + 1, 4, mw - 2, 12, '#4b6478');
      for (let k = 0; k < mw; k += 14) for (let i = 0; i < 9; i++) P(g, mx + 3 + k + i, 14 - i, '#9fb8cc');
      R(g, mx + 1, 4, mw - 2, 1, '#7d97ab');
    };
    const cx = Math.floor((x0 + x1) / 2);
    mirror(x0 + 6, cx - x0 - 46); mirror(cx + 40, x1 - cx - 46);
    R(g, cx - 36, 5, 72, 11, '#020617'); frameRect(g, cx - 36, 5, 72, 11, '#155e75');
    ptext(g, 'POWER GYM', cx, 7, '#00f0ff', 1, 'center');
    R(g, x0, H - 3, w, 3, '#ff9800'); R(g, x0, H - 3, w, 1, '#ffb74d');
  } else if (place === 'club') {
    R(g, x0, 0, w, H, '#0a0012');
    for (let x = x0; x < x1; x += 12) R(g, x, 0, 1, H, '#160626');
    R(g, x0, H - 2, w, 2, '#2e0854');
  } else if (place === 'restaurant') {
    R(g, x0, 0, w, H, '#5b1222');
    for (let x = x0; x < x1; x += 6) R(g, x, 0, 2, H - 8, '#4a0d1b');
    R(g, x0, H - 8, w, 8, '#3b1d0e'); R(g, x0, H - 8, w, 1, '#92400e'); for (let x = x0; x < x1; x += 10) R(g, x, H - 6, 1, 5, '#2a1409');
    const paint = (px, pw, sky, ground) => {
      R(g, px, 3, pw, 10, '#b45309'); R(g, px + 1, 4, pw - 2, 8, sky); R(g, px + 1, 9, pw - 2, 3, ground); disc(g, px + pw - 5, 6, 1, '#fde68a');
      R(g, px + 3, 7, 4, 2, '#14532d'); R(g, px + 1, 3, pw - 2, 1, '#f59e0b');
    };
    paint(x1 - 120, 22, '#1e3a8a', '#166534'); paint(x1 - 52, 22, '#7c2d12', '#a16207');
    R(g, x1 - 88, 3, 26, 13, '#3f2a1d'); R(g, x1 - 87, 4, 24, 11, '#1c2b22');
    ptext(g, 'MENU', x1 - 75, 5, '#f8fafc', 1, 'center'); R(g, x1 - 84, 13, 18, 1, '#fbbf24');
  }
}

/* ---------- Suelos ---------- */
function floor(g, place, x0, y0, x1, y1) {
  if (place === 'factory') {
    tiles(g, x0, y0, x1, y1, 20, '#0f172a', '#0c1324', '#1e293b');
    speckle(g, x0, y0, x1 - x0, y1 - y0, ['#16213a', '#0a0f1d'], 500, 3);
    for (let y = y0 + 10; y < y1; y += 20) for (let x = x0 + 10; x < x1; x += 40) P(g, x, y, '#1e3a5f');
  } else if (place === 'gym') {
    tiles(g, x0, y0, x1, y1, 20, '#111827', '#1a2130', '#0b0f19');
    speckle(g, x0, y0, x1 - x0, y1 - y0, ['#2a3446', '#0b0f19', '#334155'], 1400, 5);
  } else if (place === 'club') {
    tiles(g, x0, y0, x1, y1, 20, '#12052b', '#0a0218', '#1b0a33');
  } else if (place === 'restaurant') {
    tiles(g, x0, y0, x1, y1, 20, '#3b0712', '#27040a', '#4a1a10');
    speckle(g, x0, y0, x1 - x0, y1 - y0, ['#4c0b18', '#1d0307'], 600, 9);
  }
}

/* ---------- Exterior: parque o calle ---------- */
function outdoor(g, kind, z, orient, door) {
  const dc = door ? (orient === 'land' ? door.y + door.h / 2 : door.x + door.w / 2) : 150;
  if (kind === 'street') {
    R(g, z.x, z.y, z.w, z.h, '#1e293b'); speckle(g, z.x, z.y, z.w, z.h, ['#273449', '#141c2b', '#334155'], z.w * z.h / 7, 21);
    if (orient === 'land') {
      tiles(g, z.x, z.y, z.x + 28, z.y + z.h, 10, '#475569', '#4b5a6e', '#334155'); R(g, z.x + 28, z.y, 2, z.h, '#94a3b8');
      for (let y = z.y + 4; y < z.y + z.h; y += 22) R(g, z.x + 52, y, 2, 12, '#facc15');
    } else {
      tiles(g, z.x, z.y, z.x + z.w, z.y + 26, 10, '#475569', '#4b5a6e', '#334155'); R(g, z.x, z.y + 26, z.w, 2, '#94a3b8');
      for (let x = z.x + 4; x < z.x + z.w; x += 22) R(g, x, z.y + 50, 12, 2, '#facc15');
    }
    const r = seeded(77);
    for (let i = 0; i < 4; i++) { const px = z.x + 34 + Math.floor(r() * (z.w - 44)), py = z.y + 30 + Math.floor(r() * (z.h - 40)); oval(g, px, py, 5, 2, '#26364d'); P(g, px - 2, py, '#ff4fd8'); P(g, px + 1, py, '#00f0ff'); }
    return;
  }
  R(g, z.x, z.y, z.w, z.h, '#14532d');
  const r = seeded(31);
  for (let i = 0; i < z.w * z.h / 26; i++) {
    const x = z.x + Math.floor(r() * z.w), y = z.y + Math.floor(r() * z.h);
    g.fillStyle = r() > 0.5 ? '#166534' : '#0f3d22'; g.fillRect(x, y, 2, 1);
    if (r() > 0.94) { P(g, x, y - 1, '#22c55e'); P(g, x + 1, y - 2, '#22c55e'); }
    if (r() > 0.985) P(g, x, y, pick(['#facc15', '#f43f5e', '#c4b5fd', '#ffffff']));
  }
  const stone = (x, y, w, h) => { R(g, x, y, w, h, '#64748b'); R(g, x, y, w, 1, '#94a3b8'); R(g, x, y + h - 1, w, 1, '#475569'); };
  if (orient === 'land') { for (let x = z.x; x < z.x + 40; x += 9) { const o = (((x - z.x) / 9) & 1) * 2; stone(x, dc - 8 + o, 7, 6); stone(x + 2, dc + 2 - o, 6, 5); } }
  else { for (let y = z.y; y < z.y + 36; y += 9) { const o = (((y - z.y) / 9) & 1) * 2; stone(dc - 10 + o, y, 7, 6); stone(dc + 2 - o, y + 2, 6, 5); } }
}

/* ---------- Constructor ---------- */
/* El mapa se adapta a la pantalla: W x H es como mínimo el tamaño base
   (horizontal 400x300 · vertical 300x350) y todo se reparte en proporción. */
const BASE = { land: { W: 400, H: 300 }, port: { W: 300, H: 350 } };
function buildLevel(charId, orient, W, H) {
  const C = CHARS[charId];
  const land = orient === 'land', B = land ? BASE.land : BASE.port;
  W = Math.max(B.W, Math.round(W || B.W)); H = Math.max(B.H, Math.round(H || B.H));
  if (C.moto) return buildRoad(orient, W, H);
  let indoor, zone, walls, door, start;
  if (land) {
    const IW = 320 + Math.round((W - 400) * 0.72), dy = Math.round(H / 2 - 25);
    indoor = { x: 0, y: 0, w: IW, h: H };
    zone = { x: IW + 5, y: 0, w: W - IW - 5, h: H };
    walls = [{ x: IW, y: 0, w: 5, h: dy }, { x: IW, y: dy + 50, w: 5, h: H - dy - 50 }];
    door = { x: IW, y: dy, w: 5, h: 50 };
    start = { x: Math.round(IW * 0.47), y: H - 38 };
  } else {
    const IH = 275 + Math.round((H - 350) * 0.72), dx = Math.round(W / 2 - 40);
    indoor = { x: 0, y: 0, w: W, h: IH };
    zone = { x: 0, y: IH + 5, w: W, h: H - IH - 5 };
    walls = [{ x: 0, y: IH, w: dx, h: 5 }, { x: dx + 80, y: IH, w: W - dx - 80, h: 5 }];
    door = { x: dx, y: IH, w: 80, h: 5 };
    start = { x: Math.round(W / 2 - 10), y: IH - 23 };
  }
  const L = {
    char: charId, place: C.place, orient, W, H, props: [], stations: [], kitchen: null, booth: null,
    zone, walls, door, start, lamps: [], fireflies: []
  };
  L.indoor = indoor;
  L.floorTop = WALL_H + 2;
  // escalas respecto al mapa base (para repartir puestos y decoración)
  const IW = indoor.w, IH = indoor.h;
  const kx = land ? IW / 320 : W / 300, eH = land ? H - 300 : IH - 275;

  /* --- puestos --- */
  if (C.place === 'factory' || C.place === 'gym') {
    const gym = ['bench', 'treadmill', 'squat', 'dumbbells', 'pullup', 'legpress', 'bag', 'rowing', 'bike'];
    for (let i = 0; i < 9; i++) {
      const col = i % 3, row = Math.floor(i / 3);
      const st = land ? { x: Math.round(25 * kx + col * 95 * kx), y: Math.round(42 + row * (77 + eH * 0.3)), w: 50, h: 30 }
        : { x: Math.round(20 * kx + col * 100 * kx), y: Math.round(42 + row * (76 + eH * 0.3)), w: 45, h: 27 };
      st.kind = C.place === 'gym' ? 'machine' : 'desk';
      st.type = C.place === 'gym' ? gym[i] : 'desk';
      st.anim = 0;
      L.stations.push(st);
    }
  } else if (C.place === 'restaurant') {
    for (let i = 0; i < 6; i++) {
      const col = i % 3, row = Math.floor(i / 3);
      const st = land ? { x: Math.round(35 * kx + col * 92.5 * kx), y: Math.round(80 + eH * 0.15 + row * (100 + eH * 0.35)), w: 50, h: 37 }
        : { x: Math.round(25 * kx + col * 95 * kx), y: Math.round(80 + eH * 0.1 + row * (96 + eH * 0.3)), w: 45, h: 33 };
      st.kind = 'table'; st.orderQty = 1; st.happy = 0;
      st.diners = [randomLook(), randomLook()];
      st.solid = { x: st.x, y: st.y - 8, w: st.w, h: st.h + 8 };
      L.stations.push(st);
    }
    L.kitchen = land ? { x: 14, y: 22, w: 100, h: 30 } : { x: 10, y: 22, w: 90, h: 28 };
  } else if (C.place === 'club') {
    L.booth = { x: Math.round(IW / 2 - 35), y: 18, w: 70, h: 22 };
    L.dance = land ? { x: Math.round(IW * 0.25), y: 70, w: Math.round(IW * 0.5), h: Math.round(140 + eH * 0.6) }
      : { x: Math.round(W / 6), y: 70, w: Math.round(W * 2 / 3), h: Math.round(160 + eH * 0.6) };
    L.dj = randomLook({ style: 'cap', cap: '#111827', shirt: '#111827', phones: true });
  }
  L.spawn = land ? { x0: 20, x1: IW - 30, y0: 50, y1: H - 38 } : { x0: 18, x1: W - 20, y0: 50, y1: IH - 23 };

  /* --- obstáculos --- */
  L.solids = () => {
    const s = L.walls.slice();
    if (L.kitchen) s.push(L.kitchen);
    if (L.booth) s.push(L.booth);
    for (const st of L.stations) {
      if (st.kind === 'person') { if (!st.ko) s.push({ x: st.x - 6, y: st.y - 6, w: 12, h: 6 }); }
      else s.push(st.solid || st);
    }
    return s;
  };

  /* --- fondo estático --- */
  const bg = mkCanvas(W, H), g = bg.getContext('2d');
  floor(g, C.place, indoor.x, indoor.y, indoor.x + indoor.w, indoor.y + indoor.h);
  backWall(g, C.place, indoor.x, indoor.x + indoor.w);
  if (C.place === 'club') {
    const d = L.dance;
    R(g, d.x - 2, d.y - 2, d.w + 4, d.h + 4, '#d800ff'); R(g, d.x - 1, d.y - 1, d.w + 2, d.h + 2, '#2e0854'); R(g, d.x, d.y, d.w, d.h, '#1c073a');
  }
  if (C.place === 'gym') {
    for (const st of L.stations) { R(g, st.x - 3, st.y + st.h + 1, st.w + 6, 1, '#0b0f19'); }
  }
  for (const st of L.stations) { if (st.kind !== 'person') { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(st.x + 3, st.y + st.h - 1, st.w, 3); } }
  outdoor(g, C.zone, L.zone, orient, L.door);
  if (XMAS) snowGround(g, L.zone.x, L.zone.y, L.zone.w, L.zone.h, 13, C.zone === 'street' ? 110 : 65);
  // pared exterior y puerta
  for (const w of L.walls) {
    R(g, w.x, w.y, w.w, w.h, '#334155');
    if (land) { R(g, w.x, w.y, 1, w.h, '#64748b'); for (let y = w.y; y < w.y + w.h; y += 6) R(g, w.x + 1, y, w.w - 1, 1, '#1e293b'); }
    else { R(g, w.x, w.y, w.w, 1, '#64748b'); for (let x = w.x; x < w.x + w.w; x += 8) R(g, x, w.y + 1, 1, w.h - 1, '#1e293b'); }
  }
  const dr = L.door;
  R(g, dr.x, dr.y, dr.w, dr.h, '#3f4a5c');
  if (land) for (let y = dr.y; y < dr.y + dr.h; y += 4) R(g, dr.x, y, dr.w, 1, '#2b3442');
  else for (let x = dr.x; x < dr.x + dr.w; x += 4) R(g, x, dr.y, 1, dr.h, '#2b3442');
  if (land) {
    R(g, dr.x - 1, dr.y - 2, 7, 2, '#64748b'); R(g, dr.x - 1, dr.y + dr.h, 7, 2, '#64748b');
    R(g, dr.x + 5, dr.y, 14, 3, '#7c2d12'); R(g, dr.x + 5, dr.y, 14, 1, '#b45309'); P(g, dr.x + 16, dr.y + 2, '#fbbf24');
    R(g, dr.x - 18, dr.y + 6, 16, dr.h - 12, 'rgba(0,240,255,0.06)');
  } else {
    R(g, dr.x - 2, dr.y - 1, 2, 7, '#64748b'); R(g, dr.x + dr.w, dr.y - 1, 2, 7, '#64748b');
    R(g, dr.x, dr.y + 5, 3, 14, '#7c2d12'); R(g, dr.x, dr.y + 5, 1, 14, '#b45309'); P(g, dr.x + 2, dr.y + 16, '#fbbf24');
  }
  L.bg = bg;

  /* --- decoración ordenada por profundidad --- */
  const add = (spr, x, y, extra) => L.props.push(Object.assign({ spr, x: Math.round(x), y: Math.round(y) }, extra || {}));
  if (XMAS) {
    // árbol de Navidad en una esquina libre del local (no se puede atravesar)
    const tx = land ? 20 : W - 20, ty = land ? H - 6 : IH - 5;
    add(DECOR.xmasTree(), tx, ty, { xmasTree: true });
    L.walls.push({ x: tx - 14, y: ty - 14, w: 28, h: 14, deco: true });
  }
  const z = L.zone;
  // posición dentro de la zona exterior a partir de las coordenadas del mapa base
  const zx = x => land ? z.x + (x - 325) * z.w / 75 : x * W / 300;
  const zy = y => land ? y * H / 300 : z.y + (y - 280) * z.h / 70;
  const lamp = (x, y) => L.lamps.push({ x: Math.round(zx(x)), y: Math.round(zy(y)) });
  if (C.zone === 'park') {
    if (land) {
      add(DECOR.tree(), zx(370), zy(32)); add(DECOR.tree(), zx(372), zy(262)); add(DECOR.tree(), zx(392), zy(150));
      add(DECOR.benchV(), zx(337), zy(66)); add(DECOR.benchV(), zx(337), zy(255));
      add(DECOR.trash(), zx(375), zy(112)); add(DECOR.lamp(), zx(362), zy(96)); add(DECOR.lamp(), zx(362), zy(216));
      add(DECOR.flowers(), zx(352), zy(80)); add(DECOR.flowers(), zx(352), zy(196)); add(DECOR.bush(), zx(390), zy(100)); add(DECOR.bush(), zx(388), zy(205));
      L.lamps.push({ x: Math.round(zx(362)), y: Math.round(zy(96)) - 32 }, { x: Math.round(zx(362)), y: Math.round(zy(216)) - 32 });
      if (z.w > 110) { add(DECOR.tree(), zx(392), zy(50)); add(DECOR.bush(), zx(380), zy(285)); add(DECOR.flowers(), zx(395), zy(230)); }
      if (charId === 'jordi') { add(DECOR.benchH(), zx(360), zy(140)); }
    } else {
      add(DECOR.tree(), zx(22), zy(340)); add(DECOR.tree(), zx(278), zy(342));
      add(DECOR.benchH(), zx(50), zy(302)); add(DECOR.benchH(), zx(220), zy(302));
      add(DECOR.lamp(), zx(104), zy(318)); add(DECOR.lamp(), zx(196), zy(318)); add(DECOR.trash(), zx(250), zy(330));
      add(DECOR.flowers(), zx(90), zy(330)); add(DECOR.flowers(), zx(205), zy(330)); add(DECOR.bush(), zx(60), zy(344));
      L.lamps.push({ x: Math.round(zx(104)), y: Math.round(zy(318)) - 32 }, { x: Math.round(zx(196)), y: Math.round(zy(318)) - 32 });
      if (z.h > 100) { add(DECOR.tree(), zx(150), zy(348)); add(DECOR.bush(), zx(240), zy(348)); }
    }
    for (let i = 0; i < 6 + Math.round(z.w * z.h / 6000); i++) L.fireflies.push({ x: z.x + Math.random() * z.w, y: z.y + Math.random() * z.h, p: Math.random() * 10 });
  } else {
    if (land) {
      add(DECOR.benchV(), zx(335), zy(70)); add(DECOR.benchV(), zx(335), zy(250)); add(DECOR.trash(), zx(345), zy(112)); add(DECOR.hydrant(), zx(344), zy(196));
      add(DECOR.streetlight(), zx(351), zy(94)); add(DECOR.streetlight(), zx(351), zy(230));
      L.lamps.push({ x: Math.round(zx(351)) + 11, y: Math.round(zy(94)) - 36 }, { x: Math.round(zx(351)) + 11, y: Math.round(zy(230)) - 36 });
    } else {
      add(DECOR.benchH(), zx(26), zy(296)); add(DECOR.benchH(), zx(244), zy(296)); add(DECOR.trash(), zx(70), zy(300)); add(DECOR.hydrant(), zx(220), zy(300));
      add(DECOR.streetlight(), zx(96), zy(306)); add(DECOR.streetlight(), zx(196), zy(306));
      L.lamps.push({ x: Math.round(zx(96)) + 11, y: Math.round(zy(306)) - 36 }, { x: Math.round(zx(196)) + 11, y: Math.round(zy(306)) - 36 });
    }
  }
  if (C.place === 'factory') {
    add(DECOR.rack(), 2, 34, { leds: true }); add(DECOR.rack(), IW - 20, 34, { leds: true });
    add(DECOR.plant(), land ? IW - 16 : 6, land ? H - 28 : IH - 7);
  } else if (C.place === 'gym') {
    add(DECOR.plant(), 2, 34); add(DECOR.plant(), IW - 16, 34);
  } else if (C.place === 'restaurant') {
    add(DECOR.plant(), IW - 16, 36); add(DECOR.plant(), land ? IW - 16 : 4, land ? H - 28 : IH - 7);
  } else if (C.place === 'club') {
    const b = L.booth;
    add(DECOR.speaker(), b.x - 22, b.y + 18, { speaker: true }); add(DECOR.speaker(), b.x + b.w + 4, b.y + 18, { speaker: true });
  }
  return L;
}

/* ---------- Carretera de Kask ---------- */
function buildRoad(orient, W, H) {
  const land = orient === 'land', B = land ? BASE.land : BASE.port;
  W = W || B.W; H = H || B.H;
  const lanes = land ? 4 : 3, laneW = 48;
  // la carretera va centrada; si el mapa es más ancho, sobra hierba a los lados
  const roadL = (land ? 64 : 36) + Math.round((W - B.W) / 2), roadR = roadL + lanes * laneW;
  const L = {
    char: 'kask', place: 'road', orient, W, H, lanes, laneW, roadL, roadR,
    shoulderL: roadR, shoulderR: roadR + 48, motoY: Math.round(H * (land ? 0.8 : 0.82)),
    props: [], stations: [], scenery: [], start: { x: roadL + laneW * (land ? 1.5 : 1.5), y: 0 }
  };
  L.minX = roadL + 7; L.maxX = L.shoulderL + 24;
  // textura del asfalto (se repite en vertical cada 64 px)
  const tex = mkCanvas(W, 64), g = tex.getContext('2d');
  R(g, 0, 0, W, 64, '#0f3d22');
  speckle(g, 0, 0, W, 64, ['#14532d', '#0a2e18', '#166534'], W * 6, 4);
  R(g, roadL - 6, 0, 6, 64, '#475569'); R(g, roadL - 6, 0, 1, 64, '#94a3b8');
  R(g, roadL, 0, roadR - roadL, 64, '#1e293b'); speckle(g, roadL, 0, roadR - roadL, 64, ['#273449', '#162033', '#334155'], (roadR - roadL) * 10, 8);
  R(g, roadL + 1, 0, 2, 64, '#f8fafc');
  R(g, L.shoulderL, 0, 48, 64, '#334155'); speckle(g, L.shoulderL, 0, 48, 64, ['#3b4a60', '#2a3647'], 400, 12);
  for (let y = -48; y < 64; y += 16) for (let k = 0; k < 10; k++) P(g, L.shoulderL + 6 + k * 4, y + k * 4, '#3f5068');
  R(g, L.shoulderR, 0, 4, 64, '#64748b'); R(g, L.shoulderR + 1, 0, 1, 64, '#94a3b8');
  if (XMAS) {
    // hierba nevada a los lados (se dibuja también desplazada 64 px para que el patrón encaje)
    const grass = [[0, roadL - 6], [L.shoulderR + 4, W]];
    for (const [a, b] of grass) for (const dy of [-64, 0, 64]) snowGround(g, a, dy, b - a, 64, 21, 70, true);
    const r = seeded(17);
    for (let i = 0; i < 70; i++) P(g, L.shoulderL + Math.floor(r() * 48), Math.floor(r() * 64), r() > 0.5 ? '#94a3b8' : '#cbd5e1');
    R(g, roadL - 6, 0, 1, 64, '#f8fafc'); R(g, L.shoulderR, 0, 1, 64, '#f8fafc');
  }
  L.tex = tex;
  const pattern = mkCanvas(W, 64), pg = pattern.getContext('2d');
  pg.drawImage(tex, 0, 0);
  for (let l = 1; l < lanes; l++) { const x = roadL + l * laneW - 1; R(pg, x, 8, 2, 26, '#e2e8f0'); }
  for (let y = 0; y < 64; y += 16) { R(pg, L.shoulderL - 1, y, 2, 8, '#ff3d00'); }
  L.strip = pattern;
  // texto pintado del arcén (girado)
  const label = (Store.data.lang === 'en' ? 'SHOULDER' : 'ARCÉN');
  const tw = textW(label, 1) + 14;
  const lab = mkCanvas(tw, 9), lg = lab.getContext('2d');
  ptext(lg, label, 0, 1, 'rgba(255,235,59,0.45)', 1);
  lg.drawImage(tint(icon('cig'), 'rgba(255,235,59,0.45)'), tw - 12, -4, 12, 12);
  const rot = mkCanvas(9, tw), rg = rot.getContext('2d');
  rg.translate(9, 0); rg.rotate(Math.PI / 2); rg.drawImage(lab, 0, 0);
  L.shoulderLabel = rot;
  return L;
}
