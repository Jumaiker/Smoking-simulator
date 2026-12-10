'use strict';
/* =====================================================================
   PERSONAJES — sprites generados por código (pixel art con contorno)
   Persona: lienzo 18x27 (origen 1,3) · Silla: lienzo 22x30 (origen 1,4)
   ===================================================================== */
const LOOK_CACHE = new Map();
function lookColors(L) {
  let C = LOOK_CACHE.get(L.id);
  if (C) return C;
  C = Object.assign({}, L, {
    skinS: mix(L.skin, '#8a3f3f', 0.28), skinL: light(L.skin, 0.3), blush: mix(L.skin, '#ff5a6e', 0.35),
    hairS: dark(L.hair, 0.35), hairL: light(L.hair, 0.22),
    shirtS: dark(L.shirt, 0.3), shirtL: light(L.shirt, 0.3),
    pantsS: dark(L.pants, 0.35), pantsL: light(L.pants, 0.18),
    shoesS: dark(L.shoes, 0.3),
    style: L.style || 'short', eye: '#1a0f1f', mouth: '#7a2a2a'
  });
  if (C.shirt === '#f8fafc') C.shirtS = '#cbd5e1';
  // en Navidad los protagonistas llevan gorro de Papá Noel (el chef se queda con el suyo)
  C.santa = XMAS && !!CHARS[L.id] && C.style !== 'chef';
  LOOK_CACHE.set(L.id, C);
  return C;
}

/* ---------- Cabeza (caja 10x10 en hx,hy) ---------- */
function paintHead(g, C, hx, hy, dir, expr, prop) {
  R(g, hx + 1, hy, 8, 10, C.skin); R(g, hx, hy + 1, 10, 8, C.skin);
  if (dir === 'down') {
    R(g, hx + 9, hy + 2, 1, 6, C.skinS); R(g, hx + 2, hy + 9, 6, 1, C.skinS);
    R(g, hx - 1, hy + 4, 1, 2, C.skin); R(g, hx + 10, hy + 4, 1, 2, C.skinS);
    faceFront(g, C, hx, hy, expr, prop);
    hairFront(g, C, hx, hy);
  } else if (dir === 'up') {
    R(g, hx - 1, hy + 4, 1, 2, C.skinS); R(g, hx + 10, hy + 4, 1, 2, C.skinS);
    hairBack(g, C, hx, hy);
  } else {
    R(g, hx, hy + 2, 1, 6, C.skinS);
    P(g, hx + 10, hy + 5, C.skin);
    R(g, hx + 4, hy + 4, 1, 2, C.skinS);
    faceSide(g, C, hx, hy, expr, prop);
    hairSide(g, C, hx, hy);
  }
}

function brows(g, C, pts) { pts.forEach(([x, y]) => P(g, x, y, C.hairS)); }

function faceFront(g, C, hx, hy, expr, prop) {
  const e1 = hx + 2, e2 = hx + 7, ey = hy + 5, my = hy + 8;
  if (C.beard) {
    R(g, hx, hy + 5, 1, 4, C.beard); R(g, hx + 9, hy + 5, 1, 4, C.beard);
    R(g, hx + 1, hy + 7, 8, 3, C.beard); R(g, hx + 2, hy + 9, 6, 1, C.beard);
  } else if (expr !== 'ko') { P(g, hx + 1, hy + 7, C.blush); P(g, hx + 8, hy + 7, C.blush); }
  // ojos
  if (expr === 'ko') {
    [e1, e2].forEach(x => { P(g, x - 1, ey - 1, C.eye); P(g, x + 1, ey - 1, C.eye); P(g, x, ey, C.eye); P(g, x - 1, ey + 1, C.eye); P(g, x + 1, ey + 1, C.eye); });
  } else if (expr === 'relief' || expr === 'happy') {
    R(g, e1 - 1, ey + 1, 2, 1, C.eye); R(g, e2, ey + 1, 2, 1, C.eye);
  } else {
    const ec = expr === 'stress' ? '#ff2020' : C.eye;
    R(g, e1, ey, 1, 2, ec); R(g, e2, ey, 1, 2, ec);
    if (expr === 'stress') { P(g, e1 + 1, ey, '#ffffff'); P(g, e2 - 1, ey, '#ffffff'); }
  }
  if (expr === 'angry') brows(g, C, [[e1 - 1, ey - 2], [e1, ey - 2], [e1 + 1, ey - 1], [e2 + 1, ey - 2], [e2, ey - 2], [e2 - 1, ey - 1]]);
  if (expr === 'stress' || expr === 'sad') brows(g, C, [[e1 - 1, ey - 1], [e1, ey - 2], [e2 + 1, ey - 1], [e2, ey - 2]]);
  if (C.glasses && expr !== 'ko') {
    const gc = C.glasses;
    [hx + 1, hx + 6].forEach(x => { R(g, x, ey - 1, 3, 1, gc); R(g, x, ey + 2, 3, 1, gc); P(g, x, ey, gc); P(g, x, ey + 1, gc); P(g, x + 2, ey, gc); P(g, x + 2, ey + 1, gc); });
    R(g, hx + 4, ey, 2, 1, gc); P(g, hx, ey, gc); P(g, hx + 9, ey, gc);
    P(g, hx + 2, ey - 1, '#9fd4ff'); P(g, hx + 7, ey - 1, '#9fd4ff');
  }
  // boca
  const mc = C.mouth;
  if (expr === 'ko') R(g, hx + 4, my - 1, 2, 2, mc);
  else if (expr === 'stress' || expr === 'sad') { R(g, hx + 4, my - 1, 2, 1, mc); P(g, hx + 3, my, mc); P(g, hx + 6, my, mc); }
  else if (expr === 'angry') { R(g, hx + 3, my, 4, 1, mc); P(g, hx + 4, my, '#ffffff'); P(g, hx + 5, my, '#ffffff'); }
  else if (expr === 'relief' && prop === 'beer') R(g, hx + 4, my - 1, 2, 2, mc);
  else if (expr === 'happy') { R(g, hx + 3, my - 1, 4, 1, mc); R(g, hx + 4, my, 2, 1, '#ff8a80'); }
  else { R(g, hx + 4, my, 2, 1, mc); P(g, hx + 3, my - 1, mc); P(g, hx + 6, my - 1, mc); }
  if (C.mustache) { R(g, hx + 2, my - 2, 6, 1, C.mustache); P(g, hx + 2, my - 1, C.mustache); P(g, hx + 7, my - 1, C.mustache); }
  if (prop === 'cig' && expr === 'relief') { P(g, hx + 5, my, '#ff9f43'); R(g, hx + 6, my, 3, 1, '#f5f5f5'); P(g, hx + 9, my, '#ff3d00'); }
}

function faceSide(g, C, hx, hy, expr, prop) {
  const ex = hx + 7, ey = hy + 5, my = hy + 8;
  if (C.beard) { R(g, hx + 4, hy + 6, 6, 4, C.beard); P(g, hx + 10, hy + 7, C.beard); }
  else P(g, hx + 8, hy + 7, C.blush);
  if (expr === 'ko') { P(g, ex - 1, ey - 1, C.eye); P(g, ex + 1, ey - 1, C.eye); P(g, ex, ey, C.eye); P(g, ex - 1, ey + 1, C.eye); P(g, ex + 1, ey + 1, C.eye); }
  else if (expr === 'relief' || expr === 'happy') R(g, ex - 1, ey + 1, 2, 1, C.eye);
  else R(g, ex, ey, 1, 2, expr === 'stress' ? '#ff2020' : C.eye);
  if (expr === 'angry') brows(g, C, [[ex - 1, ey - 2], [ex, ey - 2], [ex + 1, ey - 1]]);
  if (expr === 'stress' || expr === 'sad') brows(g, C, [[ex - 1, ey - 1], [ex, ey - 2], [ex + 1, ey - 2]]);
  if (C.glasses && expr !== 'ko') {
    const gc = C.glasses;
    R(g, ex - 1, ey - 1, 3, 1, gc); R(g, ex - 1, ey + 2, 3, 1, gc); P(g, ex + 1, ey, gc); P(g, ex + 1, ey + 1, gc); P(g, ex - 1, ey, gc); P(g, ex - 1, ey + 1, gc);
    R(g, hx + 3, ey, 3, 1, gc); P(g, ex, ey - 1, '#9fd4ff');
  }
  const mc = C.mouth;
  if (expr === 'ko' || (expr === 'relief' && prop === 'beer')) R(g, hx + 8, my - 1, 2, 2, mc);
  else if (expr === 'stress' || expr === 'sad') { P(g, hx + 8, my, mc); P(g, hx + 9, my - 1, mc); }
  else if (expr === 'angry') { R(g, hx + 7, my, 3, 1, mc); P(g, hx + 8, my, '#ffffff'); }
  else R(g, hx + 8, my, 2, 1, mc);
  if (C.mustache) { R(g, hx + 7, my - 2, 4, 1, C.mustache); P(g, hx + 7, my - 1, C.mustache); }
  if (prop === 'cig' && expr === 'relief') { P(g, hx + 9, my, '#ff9f43'); R(g, hx + 10, my, 3, 1, '#f5f5f5'); P(g, hx + 13, my, '#ff3d00'); }
}

function chefHat(g, hx, hy, view) {
  const w = '#ffffff', s = '#d6dde6';
  R(g, hx, hy - 1, 10, 2, '#e2e8f0'); R(g, hx, hy, 10, 1, s);
  R(g, hx + 1, hy - 6, 8, 5, w); R(g, hx, hy - 5, 10, 3, w);
  R(g, hx + 1, hy - 7, 3, 1, w); R(g, hx + 6, hy - 7, 3, 1, w); R(g, hx + 3, hy - 8, 4, 2, w);
  P(g, hx + 4, hy - 4, s); P(g, hx + 7, hy - 5, s); R(g, hx + 1, hy - 2, 8, 1, s);
  if (view === 'side') P(g, hx + 9, hy - 4, s);
}
function headband(g, C, hx, hy, view) {
  if (!C.band) return;
  const b = C.band, bs = dark(b, 0.3);
  if (view === 'side') { R(g, hx, hy + 1, 10, 2, b); R(g, hx - 2, hy + 2, 2, 1, bs); P(g, hx - 3, hy + 3, bs); return; }
  R(g, hx, hy + 1, 10, 2, b); R(g, hx, hy + 2, 10, 1, bs);
  if (view === 'up') { R(g, hx + 3, hy + 3, 1, 3, bs); R(g, hx + 6, hy + 3, 1, 2, bs); }
}

/* gorro de Papá Noel (Navidad) */
function santaHat(g, C, hx, hy, view) {
  if (!C.santa) return;
  const y = hy - (C.style === 'big' || C.style === 'afro' ? 2 : 0);
  const r = '#e11d48', rs = '#9f1239', w = '#f8fafc', ws = '#cbd5e1';
  if (view === 'side') {
    R(g, hx + 1, y - 3, 9, 2, r); R(g, hx + 1, y - 5, 7, 2, r); R(g, hx, y - 6, 5, 1, r); R(g, hx - 2, y - 6, 3, 1, rs);
    R(g, hx + 1, y - 3, 2, 2, rs); P(g, hx + 4, y - 5, '#fb7185');
    R(g, hx - 4, y - 6, 2, 2, w); P(g, hx - 4, y - 5, ws);
    R(g, hx, y - 1, 10, 2, w); R(g, hx, y, 10, 1, ws);
    return;
  }
  R(g, hx, y - 3, 10, 2, r); R(g, hx + 1, y - 5, 8, 2, r); R(g, hx + 3, y - 6, 6, 1, r); R(g, hx + 6, y - 7, 4, 1, r);
  R(g, hx, y - 3, 2, 2, rs); P(g, hx + 1, y - 5, rs); P(g, hx + 6, y - 5, '#fb7185'); P(g, hx + 7, y - 4, '#fb7185');
  R(g, hx + 10, y - 8, 2, 2, w); P(g, hx + 11, y - 7, ws);
  R(g, hx - 1, y - 1, 12, 2, w); R(g, hx - 1, y, 12, 1, ws);
}

function hairFront(g, C, hx, hy) {
  const h = C.hair, hl = C.hairL, hs = C.hairS;
  switch (C.style) {
    case 'short':
      R(g, hx + 1, hy - 1, 8, 1, h); R(g, hx, hy, 10, 3, h); R(g, hx, hy + 3, 1, 2, h); R(g, hx + 9, hy + 3, 1, 2, h);
      R(g, hx + 1, hy + 3, 3, 1, h); P(g, hx + 4, hy + 3, hs); R(g, hx + 2, hy, 3, 1, hl); break;
    case 'messy':
      R(g, hx, hy, 10, 3, h); [1, 3, 5, 6, 8].forEach(x => P(g, hx + x, hy - 1, h)); P(g, hx + 4, hy - 2, h);
      R(g, hx, hy + 3, 1, 2, h); R(g, hx + 9, hy + 3, 1, 2, h); [1, 2, 4, 7, 8].forEach(x => P(g, hx + x, hy + 3, h));
      R(g, hx + 2, hy, 2, 1, hl); P(g, hx + 6, hy, hl); break;
    case 'big':
      R(g, hx - 1, hy - 3, 12, 6, h); R(g, hx + 1, hy - 4, 8, 1, h); R(g, hx - 2, hy - 1, 1, 7, h); R(g, hx + 11, hy - 1, 1, 7, h);
      R(g, hx - 1, hy + 3, 1, 4, h); R(g, hx + 10, hy + 3, 1, 4, h); R(g, hx + 1, hy + 3, 2, 1, h); R(g, hx + 7, hy + 3, 2, 1, h);
      R(g, hx + 1, hy - 3, 4, 1, '#3b4a6b'); R(g, hx, hy - 2, 2, 1, '#2a3550'); break;
    case 'chef':
      R(g, hx, hy + 1, 1, 4, h); R(g, hx + 9, hy + 1, 1, 4, h); chefHat(g, hx, hy, 'front'); break;
    case 'buzz':
      R(g, hx + 1, hy, 8, 1, h); R(g, hx, hy + 1, 10, 2, h); R(g, hx, hy + 3, 1, 3, h); R(g, hx + 9, hy + 3, 1, 3, h);
      R(g, hx + 2, hy + 1, 3, 1, hl); break;
    case 'long':
      R(g, hx + 1, hy - 1, 8, 1, h); R(g, hx, hy, 10, 3, h); R(g, hx - 1, hy + 2, 2, 10, h); R(g, hx + 9, hy + 2, 2, 10, h);
      R(g, hx + 1, hy + 3, 2, 1, h); R(g, hx + 7, hy + 3, 2, 1, h); R(g, hx + 2, hy, 3, 1, hl); R(g, hx - 1, hy + 4, 1, 6, hs); break;
    case 'bun':
      R(g, hx + 3, hy - 3, 4, 2, h); P(g, hx + 4, hy - 3, hl); R(g, hx + 1, hy - 1, 8, 1, h); R(g, hx, hy, 10, 3, h);
      R(g, hx, hy + 3, 1, 3, h); R(g, hx + 9, hy + 3, 1, 3, h); R(g, hx + 2, hy, 3, 1, hl); break;
    case 'afro':
      R(g, hx - 1, hy - 2, 12, 5, h); R(g, hx, hy - 3, 10, 1, h); R(g, hx - 2, hy - 1, 1, 6, h); R(g, hx + 11, hy - 1, 1, 6, h);
      R(g, hx - 1, hy + 3, 1, 3, h); R(g, hx + 10, hy + 3, 1, 3, h); R(g, hx + 1, hy - 2, 3, 1, hl); P(g, hx + 5, hy - 2, hl); break;
    case 'mohawk':
      R(g, hx + 4, hy - 3, 2, 5, h); P(g, hx + 4, hy - 3, hl); R(g, hx + 1, hy + 1, 3, 1, hs); R(g, hx + 6, hy + 1, 3, 1, hs); break;
    case 'cap':
      R(g, hx, hy - 1, 10, 4, C.cap); R(g, hx + 1, hy - 2, 8, 1, C.cap); R(g, hx + 2, hy - 1, 3, 1, light(C.cap, 0.3));
      R(g, hx - 1, hy + 3, 12, 1, dark(C.cap, 0.35)); P(g, hx, hy + 4, h); P(g, hx + 9, hy + 4, h); break;
    default: P(g, hx + 3, hy + 1, C.skinL); P(g, hx + 4, hy + 1, C.skinL);
  }
  headband(g, C, hx, hy, 'front');
  if (C.phones) phones(g, hx, hy, false);
  santaHat(g, C, hx, hy, 'front');
}
function hairBack(g, C, hx, hy) {
  const h = C.hair, hs = C.hairS, hl = C.hairL;
  if (C.style === 'bald') { P(g, hx + 4, hy + 1, C.skinL); }
  else if (C.style === 'mohawk') R(g, hx + 4, hy - 3, 2, 10, h);
  else if (C.style === 'cap') { R(g, hx, hy - 1, 10, 4, C.cap); R(g, hx + 1, hy - 2, 8, 1, C.cap); R(g, hx, hy + 3, 10, 4, h); R(g, hx + 3, hy + 2, 4, 1, dark(C.cap, 0.3)); }
  else if (C.style === 'afro' || C.style === 'big') { R(g, hx - 1, hy - 3, 12, 11, h); R(g, hx, hy - 4, 10, 1, h); R(g, hx - 2, hy - 1, 1, 7, h); R(g, hx + 11, hy - 1, 1, 7, h); R(g, hx + 1, hy - 3, 4, 1, C.style === 'big' ? '#3b4a6b' : hl); }
  else if (C.style === 'chef') { R(g, hx, hy + 1, 10, 7, h); R(g, hx + 1, hy + 7, 8, 1, hs); chefHat(g, hx, hy, 'back'); }
  else {
    R(g, hx + 1, hy - 1, 8, 1, h); R(g, hx, hy, 10, 8, h); R(g, hx + 2, hy, 4, 1, hl); R(g, hx + 1, hy + 7, 8, 1, hs);
    if (C.style === 'long') { R(g, hx - 1, hy + 2, 12, 10, h); R(g, hx, hy + 11, 10, 1, hs); }
    if (C.style === 'bun') R(g, hx + 3, hy - 3, 4, 2, h);
    if (C.style === 'messy') { [1, 3, 5, 6, 8].forEach(x => P(g, hx + x, hy - 1, h)); P(g, hx + 4, hy - 2, h); }
  }
  headband(g, C, hx, hy, 'up');
  if (C.phones) phones(g, hx, hy, false);
  santaHat(g, C, hx, hy, 'up');
}
function hairSide(g, C, hx, hy) {
  const h = C.hair, hl = C.hairL;
  if (C.style === 'bald') P(g, hx + 4, hy + 1, C.skinL);
  else if (C.style === 'mohawk') R(g, hx + 2, hy - 3, 6, 3, h);
  else if (C.style === 'cap') { R(g, hx, hy - 1, 10, 4, C.cap); R(g, hx + 1, hy - 2, 8, 1, C.cap); R(g, hx + 9, hy + 2, 3, 1, dark(C.cap, 0.35)); R(g, hx, hy + 3, 3, 3, h); }
  else if (C.style === 'afro') { R(g, hx - 2, hy - 3, 12, 8, h); R(g, hx - 2, hy + 5, 6, 2, h); }
  else if (C.style === 'big') { R(g, hx - 2, hy - 3, 12, 6, h); R(g, hx - 2, hy + 3, 6, 4, h); R(g, hx, hy - 4, 8, 1, h); R(g, hx + 9, hy - 2, 2, 3, h); R(g, hx + 1, hy - 3, 4, 1, '#3b4a6b'); }
  else if (C.style === 'chef') { R(g, hx, hy + 1, 4, 5, h); chefHat(g, hx, hy, 'side'); }
  else {
    R(g, hx + 1, hy - 1, 8, 1, h); R(g, hx, hy, 10, 3, h); R(g, hx, hy + 3, 4, 3, h); P(g, hx + 9, hy + 3, h); R(g, hx + 3, hy, 4, 1, hl);
    if (C.style === 'long') R(g, hx - 1, hy + 3, 4, 9, h);
    if (C.style === 'bun') R(g, hx - 2, hy, 3, 3, h);
    if (C.style === 'messy') { [2, 4, 7].forEach(x => P(g, hx + x, hy - 2, h)); P(g, hx + 9, hy + 4, h); }
  }
  headband(g, C, hx, hy, 'side');
  if (C.phones) phones(g, hx, hy, true);
  santaHat(g, C, hx, hy, 'side');
}
function phones(g, hx, hy, side) {
  if (side) { R(g, hx + 3, hy - 2, 1, 6, '#3a3a44'); R(g, hx + 2, hy + 3, 3, 4, '#222'); P(g, hx + 3, hy + 4, '#ff2fd0'); return; }
  R(g, hx, hy - 2, 10, 1, '#3a3a44'); R(g, hx - 1, hy - 1, 1, 3, '#3a3a44'); R(g, hx + 10, hy - 1, 1, 3, '#3a3a44');
  R(g, hx - 2, hy + 3, 2, 4, '#222'); R(g, hx + 10, hy + 3, 2, 4, '#222'); P(g, hx - 2, hy + 4, '#ff2fd0'); P(g, hx + 11, hy + 4, '#ff2fd0');
}

/* ---------- Cuerpo de pie ---------- */
const LATE_ARMS = { up: 1, upB: 1, guard: 1, hold: 1, tray: 1 };
function paintPerson(g, C, o) {
  const f = o.frame | 0, pose = o.pose || 'idle';
  const dy = (f === 1 || f === 3) ? 1 : 0;
  const hx = 3, hy = 1 + dy;
  if (o.dir === 'right') {
    sideBody(g, C, f, dy);
    if (!LATE_ARMS[pose] && pose !== 'punch') sideArm(g, C, f, dy, pose, o);
    paintHead(g, C, hx, hy, 'right', o.expr, o.prop);
    if (LATE_ARMS[pose] || pose === 'punch') sideArm(g, C, f, dy, pose, o);
    return;
  }
  legsFront(g, C, f, dy);
  torsoFront(g, C, dy, o.dir);
  if (!LATE_ARMS[pose]) armsFront(g, C, f, dy, pose, o);
  paintHead(g, C, hx, hy, o.dir, o.expr, o.prop);
  if (LATE_ARMS[pose]) armsFront(g, C, f, dy, pose, o);
}
function legsFront(g, C, f, dy) {
  const top = 19 + dy, lb = f === 1 ? 20 : 21, rb = f === 3 ? 20 : 21;
  R(g, 4, top, 3, lb - top + 1, C.pants); R(g, 9, top, 3, rb - top + 1, C.pants);
  R(g, 6, top, 1, lb - top + 1, C.pantsS); R(g, 9, top, 1, rb - top + 1, C.pantsS);
  R(g, 4, lb + 1, 3, 1, C.shoes); R(g, 9, rb + 1, 3, 1, C.shoes);
}
function torsoFront(g, C, dy, dir) {
  const y = 11 + dy;
  R(g, 4, 17 + dy, 8, 2, C.pants); R(g, 4, 17 + dy, 8, 1, C.pantsS);
  R(g, 4, y, 8, 6, C.shirt); R(g, 11, y, 1, 6, C.shirtS); R(g, 4, y + 5, 8, 1, C.shirtS); R(g, 5, y + 1, 1, 3, C.shirtL);
  if (dir === 'down') {
    R(g, 6, y, 4, 1, C.skinS); R(g, 7, y + 1, 2, 1, C.skinS);
    if (C.zip) { R(g, 8, y + 1, 1, 5, C.zip); }
    if (C.badge) { R(g, 5, y + 2, 2, 2, C.badge); P(g, 5, y + 2, '#fff7c2'); }
    if (C.vest) { R(g, 4, y, 2, 6, C.vest); R(g, 10, y, 2, 6, C.vest); P(g, 6, y + 5, C.vest); P(g, 9, y + 5, C.vest); }
    if (C.chain) { P(g, 6, y + 1, C.chain); P(g, 7, y + 2, C.chain); P(g, 8, y + 2, C.chain); P(g, 9, y + 1, C.chain); R(g, 7, y + 3, 2, 1, '#ffb300'); }
    if (C.scarf) { R(g, 6, y, 4, 1, C.scarf); R(g, 7, y + 1, 2, 1, C.scarf); P(g, 7, y + 2, dark(C.scarf, 0.3)); }
    if (C.buttons) { P(g, 6, y + 3, C.buttons); P(g, 9, y + 3, C.buttons); P(g, 6, y + 5, C.buttons); P(g, 9, y + 5, C.buttons); }
  } else if (C.vest) { R(g, 4, y, 8, 6, C.vest); R(g, 5, y + 1, 1, 3, light(C.vest, 0.2)); }
}
function armsFront(g, C, f, dy, pose, o) {
  const y0 = 11 + dy, sl = C.vest && o.dir === 'up' ? C.shirt : C.shirt, ss = C.shirtS, sk = C.skin;
  const arm = (x, len, inner) => { R(g, x, y0, 2, 3, sl); P(g, inner, y0 + 1, ss); P(g, inner, y0 + 2, ss); R(g, x, y0 + 3, 2, len, sk); };
  switch (pose) {
    case 'work': case 'workB': {
      const u = pose === 'work' ? 0 : 1;
      R(g, 2, y0, 2, 2, sl); R(g, 12, y0, 2, 2, sl); R(g, 3, y0 + 2, 2, 1, sk); R(g, 11, y0 + 2, 2, 1, sk);
      R(g, 4, y0 + 2 + u, 2, 2, sk); R(g, 10, y0 + 3 - u, 2, 2, sk); break;
    }
    case 'tray':
      R(g, 2, y0, 2, 2, sl); R(g, 12, y0, 2, 2, sl); R(g, 2, y0 + 2, 2, 1, sk); R(g, 12, y0 + 2, 2, 1, sk);
      R(g, 3, y0 + 3, 2, 1, sk); R(g, 11, y0 + 3, 2, 1, sk); break;
    case 'guard':
      R(g, 2, y0, 2, 3, sl); R(g, 12, y0, 2, 3, sl); R(g, 4, y0, 2, 2, sk); R(g, 10, y0, 2, 2, sk);
      P(g, 3, y0 + 2, sk); P(g, 12, y0 + 2, sk); break;
    case 'up': case 'upB':
      R(g, 1, y0 - 3, 2, 4, sl); R(g, 1, y0 - 6, 2, 3, sk);
      if (pose === 'up') { R(g, 13, y0 - 3, 2, 4, sl); R(g, 13, y0 - 6, 2, 3, sk); } else arm(12, 3, 12);
      break;
    case 'hold':
      arm(2, 3, 3);
      R(g, 12, y0, 2, 2, sl); R(g, 11, y0 - 2, 2, 2, sk); P(g, 12, y0, sk);
      if (o.prop === 'beer') { R(g, 9, y0 - 6, 3, 5, '#cfd8dc'); R(g, 9, y0 - 5, 3, 2, '#ffca28'); R(g, 9, y0 - 6, 3, 1, '#90a4ae'); }
      break;
    case 'sad':
      arm(3, 3, 4); arm(11, 3, 11); break;
    default: {
      const l = f === 1 ? 2 : 3, r = f === 3 ? 2 : 3;
      arm(2, l, 3); arm(12, r, 12);
    }
  }
}
function sideBody(g, C, f, dy) {
  const top = 19 + dy;
  if (f === 1 || f === 3) {
    R(g, 5, top, 2, 22 - top, C.pantsS); R(g, 4, 22, 3, 1, C.shoesS);
    R(g, 8, top, 2, 22 - top, C.pants); R(g, 8, 22, 4, 1, C.shoes);
  } else { R(g, 6, top, 3, 22 - top, C.pants); R(g, 6, 22, 5, 1, C.shoes); }
  R(g, 5, 17 + dy, 6, 2, C.pants); R(g, 5, 17 + dy, 6, 1, C.pantsS);
  R(g, 5, 11 + dy, 6, 6, C.shirt); R(g, 5, 11 + dy, 1, 6, C.shirtS); R(g, 5, 16 + dy, 6, 1, C.shirtS); P(g, 9, 12 + dy, C.shirtL);
  if (C.vest) R(g, 5, 11 + dy, 3, 6, C.vest);
  if (C.scarf) { R(g, 8, 11 + dy, 3, 1, C.scarf); P(g, 10, 12 + dy, C.scarf); }
  if (C.badge) P(g, 9, 13 + dy, C.badge);
  if (C.chain) P(g, 10, 12 + dy, C.chain);
  if (C.buttons) { P(g, 10, 14 + dy, C.buttons); }
}
function sideArm(g, C, f, dy, pose, o) {
  const y0 = 11 + dy, sl = C.shirtS, sk = C.skin;
  switch (pose) {
    case 'work': case 'workB': { const u = pose === 'work' ? 0 : 1; R(g, 7, y0, 2, 2, sl); R(g, 8, y0 + 2, 2, 1, sk); R(g, 10, y0 + 1 + u, 3, 1, sk); break; }
    case 'tray': R(g, 7, y0, 2, 2, sl); R(g, 8, y0 + 2, 2, 1, sk); R(g, 10, y0 + 2, 3, 1, sk); break;
    case 'punch': R(g, 7, y0, 3, 2, sl); R(g, 10, y0, 3, 2, sk); R(g, 13, y0 - 1, 3, 3, sk); break;
    case 'guard': R(g, 7, y0, 2, 2, sl); P(g, 9, y0, sk); R(g, 10, y0 - 3, 2, 3, sk); break;
    case 'hold':
      R(g, 7, y0, 2, 2, sl); P(g, 9, y0 - 1, sk); R(g, 10, y0 - 3, 2, 2, sk);
      if (o.prop === 'beer') { R(g, 11, y0 - 6, 3, 5, '#cfd8dc'); R(g, 11, y0 - 5, 3, 2, '#ffca28'); R(g, 11, y0 - 6, 3, 1, '#90a4ae'); }
      break;
    case 'up': R(g, 7, y0 - 3, 2, 4, sl); R(g, 7, y0 - 6, 2, 3, sk); break;
    default:
      R(g, 7, y0, 2, 3, sl);
      if (f === 1) { R(g, 8, y0 + 3, 2, 2, sk); P(g, 10, y0 + 4, sk); }
      else if (f === 3) { R(g, 6, y0 + 3, 2, 2, sk); P(g, 5, y0 + 4, sk); }
      else R(g, 7, y0 + 3, 2, 3, sk);
  }
}

/* ---------- Silla de ruedas (Lentxo) ---------- */
const CH = { tire: '#1c1c24', tireL: '#4a4a56', rim: '#e2e8f0', rimS: '#7f8c95', frame: '#00b8c8', frameL: '#00f0ff', accent: '#ff9800' };
function wheelSide(g, cx, cy, f) {
  ring(g, cx, cy, 5, 6, CH.tire); ring(g, cx, cy, 4, 4, CH.rim);
  const sp = (f & 1) ? [[1, 1], [-1, -1], [1, -1], [-1, 1]] : [[1, 0], [-1, 0], [0, 1], [0, -1]];
  sp.forEach(([dx, dy]) => { for (let k = 1; k <= 3; k++) P(g, cx + dx * k, cy + dy * k, CH.rimS); });
  P(g, cx, cy, CH.accent); P(g, cx - 4, cy - 4, CH.tireL);
}
function paintChair(g, C, o) {
  const f = o.frame | 0, pose = o.pose || 'idle';
  if (o.dir === 'right') {
    R(g, 3, 5, 2, 10, CH.frame); P(g, 2, 5, CH.frameL); P(g, 3, 4, CH.frameL);
    R(g, 6, 9, 5, 5, C.shirt); R(g, 6, 9, 1, 5, C.shirtS);
    R(g, 7, 14, 7, 2, C.pants); R(g, 7, 14, 7, 1, C.pantsL);
    R(g, 12, 16, 2, 4, C.pants); R(g, 12, 20, 4, 1, C.shoes); R(g, 12, 21, 5, 1, CH.rimS);
    R(g, 15, 22, 2, 2, CH.tire);
    paintHead(g, C, 4, -1, 'right', o.expr, o.prop);
    wheelSide(g, 8, 17, f);
    if (pose === 'work' || pose === 'workB') { const u = pose === 'work' ? 0 : 2; R(g, 7, 9, 2, 2, C.shirtS); R(g, 9, 5 + u, 2, 4, C.skin); }
    else if (pose === 'hold') { R(g, 7, 9, 2, 2, C.shirtS); P(g, 9, 8, C.skin); R(g, 10, 6, 2, 2, C.skin); }
    else { const p = [0, 1, 0, -1][f]; R(g, 7, 9, 2, 3, C.shirtS); R(g, 8 + p, 12, 2, 2, C.skin); }
    return;
  }
  const back = o.dir === 'up';
  R(g, 1, 11, 2, 12, CH.tire); R(g, 0, 13, 1, 8, CH.tire); R(g, 17, 11, 2, 12, CH.tire); R(g, 19, 13, 1, 8, CH.tire);
  P(g, 1, 12, CH.tireL); P(g, 17, 12, CH.tireL);
  R(g, 3, 12, 1, 10, CH.rim); R(g, 16, 12, 1, 10, CH.rim); P(g, 3, 16, CH.accent); P(g, 16, 16, CH.accent);
  if (f & 1) { P(g, 3, 14, CH.rimS); P(g, 16, 18, CH.rimS); } else { P(g, 3, 19, CH.rimS); P(g, 16, 14, CH.rimS); }
  R(g, 5, 22, 2, 2, CH.tire); R(g, 13, 22, 2, 2, CH.tire);
  R(g, 4, 14, 12, 2, CH.frame);
  if (!back) {
    R(g, 6, 14, 8, 2, C.pants); R(g, 6, 14, 8, 1, C.pantsL);
    R(g, 6, 16, 3, 4, C.pants); R(g, 11, 16, 3, 4, C.pants); R(g, 8, 16, 1, 4, C.pantsS); R(g, 11, 16, 1, 4, C.pantsS);
    R(g, 6, 20, 3, 1, C.shoes); R(g, 11, 20, 3, 1, C.shoes);
  }
  R(g, 5, 21, 10, 1, CH.frame);
  R(g, 4, 7, 1, 4, CH.frameL); R(g, 15, 7, 1, 4, CH.frameL);
  R(g, 6, 9, 8, 5, C.shirt); R(g, 13, 9, 1, 5, C.shirtS); R(g, 7, 10, 1, 2, C.shirtL);
  if (!back) { R(g, 8, 9, 4, 1, C.skinS); }
  paintHead(g, C, 5, -1, back ? 'up' : 'down', o.expr, o.prop);
  if (back) { R(g, 5, 8, 10, 6, '#1f2937'); R(g, 5, 8, 10, 1, CH.frameL); R(g, 4, 6, 2, 2, CH.frameL); R(g, 14, 6, 2, 2, CH.frameL); }
  if (pose === 'work' || pose === 'workB') {
    const u = pose === 'work' ? 0 : 3;
    R(g, 4, 9, 2, 2, C.shirt); R(g, 14, 9, 2, 2, C.shirt); R(g, 3, 4 + u, 2, 5 - u, C.skin); R(g, 15, 4 + u, 2, 5 - u, C.skin);
  } else if (pose === 'hold') {
    R(g, 4, 9, 2, 3, C.shirt); R(g, 3, 12, 2, 2, C.skin);
    R(g, 14, 9, 2, 2, C.shirt); R(g, 13, 7, 2, 2, C.skin);
  } else {
    const p = (f === 1 || f === 3) ? 2 : 0;
    R(g, 4, 9, 2, 3, C.shirt); R(g, 14, 9, 2, 3, C.shirt); R(g, 3, 12 + p, 2, 2, C.skin); R(g, 15, 12 + p, 2, 2, C.skin);
  }
}

/* ---------- Acceso a sprites con caché ---------- */
const PERSON = { w: 18, h: 27, ox: 9, oy: 26 };
const CHAIR = { w: 22, h: 30, ox: 11, oy: 28 };
function charSprite(look, o, chair) {
  const key = (chair ? 'c|' : 'p|') + look.id + '|' + o.dir + '|' + (o.frame | 0) + '|' + (o.pose || 'idle') + '|' + (o.expr || 'normal') + '|' + (o.prop || '');
  let s = SPR.get(key);
  if (s) return s;
  if (o.dir === 'left') {
    s = flipX(charSprite(look, Object.assign({}, o, { dir: 'right' }), chair));
  } else {
    const D = chair ? CHAIR : PERSON;
    s = mkCanvas(D.w, D.h + 6);
    const g = s.getContext('2d');
    g.translate(1, (chair ? 4 : 3) + 6);
    (chair ? paintChair : paintPerson)(g, lookColors(look), o);
    g.setTransform(1, 0, 0, 1, 0, 0);
    addOutline(s, OUTLINE);
  }
  SPR.set(key, s);
  return s;
}
function drawChar(g, look, o, fx, fy, chair) {
  const s = charSprite(look, o, chair), D = chair ? CHAIR : PERSON;
  g.drawImage(s, Math.round(fx - D.ox), Math.round(fy - D.oy - 6));
}

/* ---------- Gente aleatoria ---------- */
const NPC_SHIRTS = ['#ff00ff', '#00ffff', '#ffff00', '#ff5252', '#69f0ae', '#ff9800', '#b388ff', '#ffffff', '#ea580c'];
const NPC_SKINS = ['#f7c6a3', '#e8b083', '#c98e62', '#a8714a', '#7b4f33', '#ffd9b8'];
const NPC_HAIR = ['#1e1410', '#3b2416', '#6d4330', '#c9a24a', '#e6e0d0', '#8e2b1f', '#2d2d6b', '#ff4fa3'];
const NPC_STYLES = ['short', 'long', 'bun', 'afro', 'mohawk', 'cap', 'bald', 'messy', 'long', 'short'];
const NPC_PANTS = ['#26232e', '#1c2541', '#3e2723', '#37474f', '#4a148c', '#212121'];
let npcSeq = 0;
function randomLook(extra) {
  const style = pick(NPC_STYLES);
  return Object.assign({
    id: 'npc' + (npcSeq++), skin: pick(NPC_SKINS), hair: pick(NPC_HAIR), style,
    cap: style === 'cap' ? pick(['#e53935', '#1e88e5', '#212121', '#fdd835']) : null,
    shirt: pick(NPC_SHIRTS), pants: pick(NPC_PANTS), shoes: pick(['#22202c', '#f2f2f2', '#6d4c41']),
    beard: Math.random() < 0.15 ? '#2a1a12' : null
  }, extra || {});
}
