'use strict';
/* =====================================================================
   LÓGICA DEL JUEGO
   Mantiene las reglas y números de tu versión (velocidad de tareas,
   ganas, dificultad, tiempos) y corrige los fallos encontrados.
   ===================================================================== */
const G = {
  state: 'idle', prev: null, char: 'alpes', diff: 'easy', C: null, D: null, L: null,
  t: 0, score: 0, urge: 0, fail: '', dieT: 0, tasksDone: 0, newBest: false,
  p: null, active: -1, taskLeft: 0, taskMax: 1, maxTask: 30, progress: 0, delay: 1, bonus: 0,
  item: { active: false, x: 0, y: 0, t: 0 }, interacting: false, relieving: false, cooking: false,
  canAct: false, actKey: '', hintT: 0, cook: 0, choco: 0, K: null,
  stepT: 0, warnT: 0, heartT: 0, smokeT: 0, fxT: 0, viceOn: false,
  mode: 'arcade', day: 1, goal: 0, shift: 0, dayT: 0, goalHit: false, boss: null, caught: 0, idleT: 0, stars: 0,
  spd: 1, rel: 1, patchT: 0, smokeTime: 0, combo: 0, lastDone: -99, coinsRun: 0, ev: null, evType: null, evAt: 0, evLeft: 0, evDone: false, earned: 0
};
/* ---------- TUTORIAL: el día 1 de cada personaje, la primera vez ----------
   Mientras dura, el reloj del turno y el tiempo de las tareas no corren,
   y las ganas solo suben en el paso de fumar. */
const Tut = {
  steps(C) {
    if (C.moto) return ['steer', 'dodge', 'park', 'done'];
    if (C.place === 'restaurant') return ['move', 'cook', 'work', 'smoke', 'done'];
    return ['move', 'work', 'smoke', 'done'];
  },
  start() {
    this.end();
    if (G.mode !== 'story' || G.day !== 1 || Store.stars(G.char, 1) > 0) return;
    G.tut = { list: this.steps(G.C), i: 0, t: 0, n: 0, lx: null, ly: null };
    this.show();
  },
  get step() { return G.tut ? G.tut.list[G.tut.i] : null; },
  urgeOn() { const s = this.step; return !s || s === 'smoke' || s === 'park' || s === 'done'; },
  next() {
    const T = G.tut; T.i++; T.t = 0; T.n = 0;
    Sound.sfx.item(); FX.kick(1);
    if (this.step === 'smoke' || this.step === 'park') G.urge = Math.max(G.urge, 60);
    this.show();
  },
  end() { G.tut = null; $('tut').hidden = true; },
  // el cartel va arriba o abajo: al lado contrario de donde está la acción
  place() {
    const L = G.L, H = L.H, pts = [];
    if (G.p) pts.push([G.p.y - 12, 1]); else if (G.K) pts.push([L.motoY - 14, 1]);
    if (G.active >= 0) pts.push([Game.stationCenter(L.stations[G.active]).y, 2]);
    const tt = this.target(); if (tt) pts.push([tt.y, 2]);
    // parte del escenario que tapa el cartel (en píxeles del mundo), con margen
    const box = $('tut'), cv = $('game');
    const band = (box.offsetHeight + 10) / Math.max(1, cv.clientHeight) * H + 14;
    let top = 0, bot = 0;
    for (const [y, w] of pts) { if (y < band) top += w; if (y > H - band) bot += w; }
    box.classList.toggle('bot', top > bot);
  },
  update(dt) {
    const T = G.tut; if (!T) return;
    T.t += dt;
    this.place();
    const st = this.step;
    if (st === 'move') {
      const p = G.p;
      if (T.lx != null) T.n += Math.hypot(p.x - T.lx, p.y - T.ly);
      T.lx = p.x; T.ly = p.y;
      if (T.n > 45 && T.t > 1) this.next();
    } else if (st === 'cook') { if (G.choco >= 1) this.next(); }
    else if (st === 'work') { if (G.tasksDone >= 1) this.next(); }
    else if (st === 'smoke' || st === 'park') { if (G.relieving) T.n += dt; if (G.urge < 20 && T.n > 1.2) this.next(); }
    else if (st === 'steer') { if (Math.abs(Input.x) > 0.3) T.n += dt; if (T.n > 0.8) this.next(); }
    else if (st === 'dodge') { if (T.t > 7) this.next(); }
    else if (st === 'done') { if (T.t > 3.2) this.end(); }
  },
  text() {
    const st = this.step, k = UI.touch ? 1 : 0, C = G.C;
    let s;
    if (st === 'done') s = tr('tut_done').replace('{n}', G.goal).replace('{u}', tr(G.char + '_score').toLowerCase());
    else s = tr('tut_' + st)[k];
    return s.replace('{t}', tr('tut_t_' + G.char)).replace('{z}', tr('tut_z_' + C.zone)).replace('{v}', tr('tut_v_' + C.vice));
  },
  show() {
    const box = $('tut'), T = G.tut;
    box.hidden = false; box.classList.toggle('ok', this.step === 'done');
    box.querySelector('.tut-tag').textContent = tr('tutTag') + ' ' + Math.min(T.i + 1, T.list.length - 1) + '/' + (T.list.length - 1);
    box.querySelector('.tut-txt').innerHTML = this.text().replace(/\*([^*]+)\*/g, '<em>$1</em>');
    $('tut-skip').textContent = tr('tutSkip'); $('tut-skip').hidden = this.step === 'done';
    box.style.animation = 'none'; void box.offsetWidth; box.style.animation = '';
    $('sr-live').textContent = box.querySelector('.tut-txt').textContent;
  },
  // flecha hacia la cocina o la zona de fumar
  target() {
    const st = this.step, L = G.L;
    if (st === 'cook' && L.kitchen) return { x: L.kitchen.x + L.kitchen.w / 2, y: L.kitchen.y + L.kitchen.h / 2 };
    if (st === 'smoke' && L.zone) return { x: L.zone.x + L.zone.w / 2, y: L.zone.y + L.zone.h / 2 };
    return null;
  }
};

const BOSS_LOOK = { id: 'boss', skin: '#f2c19c', hair: '#9ca3af', style: 'bald', shirt: '#f8fafc', vest: '#1f2937', scarf: '#dc2626', pants: '#1f2937', shoes: '#0f172a', mustache: '#6b7280', glasses: '#111827' };

const Game = {
  start(char, diff, orient, mode, day, size) {
    G.char = char; G.diff = diff; G.C = CHARS[char]; G.D = DIFFS[diff];
    G.mode = mode === 'story' ? 'story' : 'arcade'; G.day = day || 1;
    G.dayT = 0; G.goalHit = false; G.boss = null; G.caught = 0; G.idleT = 0; G.stars = 0;
    G.spd = 1; G.rel = 1; G.patchT = 0; G.smokeTime = 0; G.combo = 0; G.lastDone = -99; G.coinsRun = 0; G.earned = 0;
    G.ev = null; G.evType = null; G.evAt = 0; G.evLeft = 0; G.evDone = false;
    if (G.mode === 'story') {
      const d = DAYS[G.day - 1];
      G.D = { urge: d.urge * (1 - 0.08 * Store.lvl('calm')), task: d.task + 2 * Store.lvl('clock'), cut: d.cut, min: d.min + Store.lvl('clock') + (G.C.place === 'restaurant' ? 3 : 0), level: G.day, kask: d.kask, boss: d.boss };
      G.goal = GOALS[char][G.day - 1]; G.shift = d.shift;
      G.spd = 1 + 0.08 * Store.lvl('shoes'); G.rel = 1 + 0.2 * Store.lvl('lighter');
      // evento sorpresa a mitad del turno desde el día 3 (no en la carretera)
      if (G.day >= 3 && !G.C.moto) {
        const pool = ['rush', 'blackout']; if (d.boss) pool.push('inspect');
        G.evType = pick(pool); G.evAt = d.shift * rand(0.3, 0.6);
      }
    }
    G.L = buildLevel(char, orient, size && size.W, size && size.H);
    // en mapas más grandes se camina más rápido en proporción: cruzar la sala cuesta lo mismo
    G.mapK = 1;
    if (!G.C.moto) { const L0 = G.L, land0 = L0.orient === 'land'; G.mapK = (L0.indoor.w / (land0 ? 320 : 300) + L0.indoor.h / (land0 ? 300 : 275)) / 2; }
    G.t = 0; G.playT = 0; G.score = 0; G.urge = 0; G.fail = ''; G.dieT = 0; G.tasksDone = 0; G.newBest = false;
    G.active = -1; G.taskLeft = 0; G.taskMax = 1; G.maxTask = G.D.task; G.progress = 0; G.delay = 1.0; G.bonus = 0;
    G.item = { active: false, x: 0, y: 0, t: 0 };
    G.interacting = G.relieving = G.cooking = G.canAct = false; G.actKey = '';
    G.hintT = 0; G.cook = 0; G.choco = 0; G.stepT = 0; G.warnT = 0; G.heartT = 0; G.smokeT = 0; G.fxT = 0; G.viceOn = false;
    FX.reset();
    const L = G.L;
    if (G.C.moto) {
      G.K = { x: L.start.x, parked: false, factor: 1, dist: 0, spawnT: 1.4, cars: [], scroll: 0, lean: 0, scen: [], treeT: 0, lampT: 40, kmT: 90, crashed: false, crashRot: 0 };
      for (let y = -40; y < L.H + 40; y += 34) this.scenery(y, true);
      G.p = null;
    } else {
      G.K = null;
      G.p = { x: L.start.x, y: L.start.y, dir: 'up', moving: false, walkT: 0, frame: 0, pose: 'idle', expr: 'normal', prop: '', jit: 0 };
      if (L.place === 'club') for (let i = 0; i < 6; i++) this.spawnPerson();
      if (G.mode === 'story' && G.D.boss) this.spawnBoss();
    }
    Tut.start();
    G.state = 'countdown';
  },

  /* ---------- utilidades ---------- */
  box() {
    const p = G.p, ch = G.C.chair;
    const w = ch ? 18 : 12, h = ch ? 8 : 6;
    return { x: p.x - w / 2, y: p.y - h, w, h };
  },
  actRect(st) {
    if (st.kind === 'person') return grow({ x: st.x - 8, y: st.y - 20, w: 16, h: 20 }, 10);
    return grow(st, 12);
  },
  hint(key, color, ico) {
    if (G.hintT > 0) return;
    G.hintT = 0.8;
    FX.text(tr(key), G.p.x, G.p.y - 34, color, 1, ico ? { icon: ico } : null);
  },
  spawnPerson() {
    const L = G.L, A = L.spawn;
    for (let n = 0; n < 100; n++) {
      const x = rand(A.x0, A.x1), y = rand(A.y0, A.y1);
      const body = { x: x - 10, y: y - 26, w: 20, h: 28 };
      let ok = !hit(body, L.zone) && !(L.booth && hit(body, grow(L.booth, 8)));
      for (const w of L.walls) if (hit(body, grow(w, 10))) ok = false;
      for (const s of L.stations) if (s.kind === 'person' && hit(body, { x: s.x - 12, y: s.y - 26, w: 24, h: 30 })) ok = false;
      if (G.p && hit(body, { x: G.p.x - 25, y: G.p.y - 40, w: 50, h: 60 })) ok = false;
      if (ok) {
        L.stations.push({ kind: 'person', x: Math.round(x), y: Math.round(y), look: randomLook(), ko: false, koT: 0, off: Math.random() * 4, hitT: 0, dir: 'down' });
        return true;
      }
    }
    return false;
  },
  trySpawnItem() {
    const L = G.L, A = L.spawn;
    const x = Math.round(rand(A.x0 + 6, A.x1 - 6)), y = Math.round(rand(A.y0 + 8, A.y1));
    const r = { x: x - 8, y: y - 12, w: 16, h: 14 };
    for (const s of L.solids()) if (hit(r, grow(s, 3))) return;
    for (const st of L.stations) if (st.kind === 'table' && hit(r, grow(st.solid, 4))) return;
    if (hit(r, L.zone)) return;
    G.item = { active: true, x, y, t: 0 };
  },
  pickTask() {
    const L = G.L;
    const avail = [];
    L.stations.forEach((s, i) => { if (!s.ko) avail.push(i); });
    if (!avail.length) return;
    G.active = pick(avail);
    // con +5 s de un objeto la barra parte de ese tiempo total (antes se quedaba llena y parecía congelada)
    G.taskLeft = Math.max(MIN_TASK_TIME, G.maxTask + G.bonus); G.taskMax = Math.max(G.maxTask, G.taskLeft); G.bonus = 0; G.progress = 0;
    const st = L.stations[G.active];
    if (st.kind === 'table') st.orderQty = G.tut || Math.random() < 0.5 ? 1 : 2;
    Sound.sfx.newTask();
    const c = this.stationCenter(st);
    FX.ring(c.x, c.y, 18, '#ffea00');
  },
  stationCenter(st) {
    if (st.kind === 'person') return { x: st.x, y: st.y - 12 };
    return { x: st.x + st.w / 2, y: st.y + st.h / 2 };
  },
  faceTo(r) {
    const p = G.p, cx = r.x + r.w / 2;
    if (p.y - 2 > r.y + r.h) p.dir = 'up';
    else if (p.y < r.y) p.dir = 'down';
    else p.dir = cx < p.x ? 'left' : 'right';
  },
  complete() {
    const L = G.L, st = L.stations[G.active], C = G.C;
    let pts = 1;
    if (st.kind === 'table') { pts = st.orderQty; G.choco -= st.orderQty; st.happy = 1.6; }
    G.score += pts; G.tasksDone++;
    Sound.sfx.complete();
    if (G.mode === 'story') {
      G.combo = G.t - G.lastDone < 7 ? G.combo + 1 : 1; G.lastDone = G.t;
      G.coinsRun += pts * (G.ev === 'rush' ? 2 : 1) + (G.combo >= 3 ? 1 : 0);
      if (G.combo >= 2) {
        FX.text(tr('combo') + G.combo, G.p.x, G.p.y - 48, G.combo >= 4 ? '#ff4fd8' : '#00f0ff', 1, { life: 1.1, max: 1.1, vy: -14 });
        if (G.combo >= 3) Sound.sfx.select();
      }
    }
    FX.kick(3);
    const c = this.stationCenter(st);
    FX.ring(G.p.x, G.p.y - 10, 26, '#00ff88');
    FX.burst(c.x, c.y - 6, 16, { kind: 'confetti', color: ['#00ff88', '#ffea00', '#00f0ff', '#ff00ff'], smin: 30, smax: 90, up: -40, grav: 160, lmin: 0.5, lmax: 0.9 });
    const label = st.kind === 'table' ? tr('jordi_done') + ' +' + pts : tr(G.char + '_done');
    FX.text(label, G.p.x, G.p.y - 36, '#00ff88', 1);
    if (st.kind === 'person') {
      st.ko = true; st.koT = 0;
      Sound.sfx.ko(); FX.kick(5);
      FX.burst(st.x, st.y - 14, 10, { kind: 'star', color: ['#ffea00', '#ffffff'], smin: 30, smax: 70, lmin: 0.4, lmax: 0.8 });
      this.spawnPerson();
      const bodies = L.stations.filter(s => s.ko);
      if (bodies.length > 12) L.stations.splice(L.stations.indexOf(bodies[0]), 1);
    }
    G.active = -1; G.delay = Math.random() * 1.0 + 1.0;
    G.maxTask = Math.max(G.D.min || MIN_TASK_TIME, G.maxTask - G.D.cut);
    G.progress = 0;
  },
  failGame(reason) {
    if (G.state !== 'play') return;
    G.state = 'dying'; G.fail = reason; G.dieT = 1.7; Tut.end();
    // en Jornada, si ya habías cumplido el objetivo el día cuenta como superado
    if (G.mode === 'story' && G.goalHit && reason !== 'boss') G.stars = starsFor(G.score, G.goal, G.day, G.C.moto);
    if (G.p) { G.interacting = G.relieving = false; this.poseFor(G.p); if ((reason === 'fired' || reason === 'time' || reason === 'boss') && !G.C.chair) G.p.pose = 'sad'; }
    Sound.music.stop(); Sound.engine(0);
    const x = G.p ? G.p.x : G.K.x, y = G.p ? G.p.y - 12 : G.L.motoY - 14;
    if (reason === 'fired' || reason === 'time' || reason === 'boss') {
      Sound.sfx.fired();
      FX.text(tr(reason === 'time' ? 'timeUp' : 'fired'), x, y - 26, '#ff1744', reason === 'time' ? 1 : 2, { life: 1.7, max: 1.7, vy: -6 });
      FX.kick(4);
    } else {
      Sound.sfx.explode(); FX.kick(10); FX.flash(reason === 'crash' ? '#ff1744' : '#ffffff', 0.85);
      FX.ring(x, y, 48, '#ff0055'); FX.ring(x, y, 30, '#ffea00');
      FX.burst(x, y, 40, { kind: 'ember', smin: 40, smax: 160, lmin: 0.5, lmax: 1.1, drag: 0.92 });
      FX.burst(x, y, 24, { kind: 'disc', size: 4, color: ['#ff6d00', '#ffea00', '#ff1744'], smin: 20, smax: 90, lmin: 0.3, lmax: 0.6 });
      for (let i = 0; i < 10; i++) FX.add({ x: x + rand(-8, 8), y: y + rand(-8, 8), vx: rand(-20, 20), vy: rand(-40, -10), life: rand(1, 1.8), kind: 'smoke', size: 3, size2: 10, color: '#4b4458', a0: 0.85, drag: 0.97 });
      FX.text(tr(reason === 'crash' ? 'crash' : 'boom'), x, y - 30, '#ffea00', 2, { life: 1.6, max: 1.6, vy: -8 });
      if (G.K) { G.K.crashed = reason === 'crash'; }
    }
    vib(reason === 'fired' || reason === 'boss' ? [80, 60, 80] : 260)
  },

  /* ---------- bucle ---------- */
  update(dt) {
    G.t += dt;
    FX.update(dt);
    if (G.hintT > 0) G.hintT -= dt;
    const L = G.L;
    if (L && L.stations) for (const s of L.stations) {
      if (s.kind === 'person') { if (s.ko) s.koT += dt; if (s.hitT > 0) s.hitT -= dt; }
      if (s.happy > 0) s.happy -= dt;
    }
    if (G.item.active) G.item.t += dt;
    if (G.boss) this.bossAnim(dt);
    if (G.state === 'play') {
      G.playT = (G.playT || 0) + dt;
      if (G.C.moto) this.updateRoad(dt); else this.updateRoom(dt);
      if (G.tut && G.state === 'play') Tut.update(dt);
      if (G.mode === 'story' && G.state === 'play') this.updateShift(dt);
    } else if (G.state === 'clear') {
      G.dieT -= dt;
      if (G.C.moto) this.roadVisuals(dt, Math.max(0, G.dieT / 2));
      if (G.dieT > 0.6 && Math.random() < dt * 14) {
        const W = G.L.W;
        FX.burst(rand(20, W - 20), rand(20, G.L.H * 0.5), 10, { kind: 'confetti', color: ['#00ff88', '#ffea00', '#00f0ff', '#ff00ff'], smin: 30, smax: 90, up: -40, grav: 160, lmin: 0.6, lmax: 1.1 });
      }
      if (G.dieT <= 0) { G.state = 'over'; UI.showOver(); }
    } else if (G.state === 'countdown') {
      if (G.C.moto) this.roadVisuals(dt, 0.35);
    } else if (G.state === 'dying') {
      G.dieT -= dt;
      if (G.K && !G.K.crashed) this.roadVisuals(dt, 0);
      if (G.K && G.K.crashed) G.K.crashRot = Math.min(1, G.K.crashRot + dt * 3);
      if (G.dieT <= 0) { G.state = 'over'; UI.showOver(); }
    }
  },

  updateRoom(dt) {
    const L = G.L, C = G.C, D = G.D, p = G.p;
    // --- movimiento (diagonal normalizada, joystick analógico) ---
    let ix = Input.x, iy = Input.y;
    const m = Math.hypot(ix, iy);
    if (m > 1) { ix /= m; iy /= m; }
    const dx = ix * C.speed * G.spd * G.mapK * dt, dy = iy * C.speed * G.spd * G.mapK * dt;
    p.moving = m > 0.12;
    const solids = L.solids();
    const blocked = () => { const b = this.box(); for (const s of solids) if (hit(b, s)) return true; return false; };
    const hw = C.chair ? 9 : 6;
    p.x += dx; if (blocked()) p.x -= dx;
    p.x = clamp(p.x, hw, L.W - hw);
    p.y += dy; if (blocked()) p.y -= dy;
    const minY = (L.orient === 'land' && p.x > L.indoor.w + 2) ? 12 : L.floorTop + 6;
    p.y = clamp(p.y, minY, L.H - 1);
    if (p.moving) {
      if (Math.abs(ix) > Math.abs(iy) + 0.08) p.dir = ix < 0 ? 'left' : 'right';
      else if (Math.abs(iy) > 0.1) p.dir = iy < 0 ? 'up' : 'down';
      p.walkT += dt * (C.chair ? 11 : 9) * Math.min(1, m);
      p.frame = Math.floor(p.walkT) % 4;
      G.stepT -= dt;
      if (G.stepT <= 0) { G.stepT = C.chair ? 0.2 : 0.27; C.chair ? Sound.sfx.roll() : Sound.sfx.step(); }
      if (Math.random() < 0.18) FX.add({ x: p.x + rand(-4, 4), y: p.y - 1, vx: rand(-8, 8), vy: rand(-10, -2), life: 0.35, kind: 'px', color: 'rgba(0,240,255,0.45)' });
    } else { p.frame = 0; p.walkT = 0; }

    // --- objetos de ayuda (misma probabilidad que tu versión) ---
    if (C.item && !G.item.active && Math.random() < 0.003 * dt * 60) this.trySpawnItem();
    const fb = this.box();
    if (G.item.active && hit(grow(fb, 3), { x: G.item.x - 7, y: G.item.y - 12, w: 14, h: 13 })) {
      G.item.active = false;
      if (G.active >= 0) { G.taskLeft += 5; G.taskMax = Math.max(G.taskMax, G.taskLeft); } else G.bonus += 5;
      Sound.sfx.item(); FX.kick(2);
      FX.ring(G.item.x, G.item.y - 6, 20, '#ffeb3b');
      FX.burst(G.item.x, G.item.y - 6, 12, { kind: 'ember', smin: 20, smax: 70, lmin: 0.3, lmax: 0.6 });
      FX.text(tr('plus5'), p.x, p.y - 34, '#ffea00', 1, { icon: C.item });
    }

    // --- tareas ---
    if (G.active < 0) {
      G.delay -= dt;
      if (G.delay <= 0) this.pickTask();
    } else {
      if (!G.tut) G.taskLeft -= dt * (G.ev === 'rush' ? 1.4 : 1);
      if (!G.tut && G.taskLeft < G.maxTask * 0.25) { G.warnT -= dt; if (G.warnT <= 0) { Sound.sfx.warn(); G.warnT = 0.34; } }
      if (G.taskLeft <= 0) { G.taskLeft = 0; this.failGame('fired'); return; }
    }

    // --- acción ---
    const st = G.active >= 0 ? L.stations[G.active] : null;
    const atActive = st ? hit(fb, this.actRect(st)) : false;
    const atKitchen = L.kitchen ? hit(fb, grow(L.kitchen, 10)) : false;
    const inZone = hit(fb, L.zone);
    const act = Input.action;
    G.interacting = G.relieving = G.cooking = false; G.canAct = false; G.actKey = '';
    if (atKitchen) {
      G.canAct = G.choco < 2; G.actKey = 'act_cook';
      if (act) {
        if (G.choco < 2) {
          G.cook += RATE.cook * dt; G.interacting = G.cooking = true;
          this.faceTo(L.kitchen);
          this.fxTick(dt, 0.09, () => {
            Sound.sfx.cook();
            const k = L.kitchen;
            FX.add({ x: k.x + 28 + rand(-3, 3), y: k.y + 4, vx: rand(-4, 4), vy: rand(-26, -14), life: 0.7, kind: 'smoke', size: 1, size2: 3, color: '#f5e6d8', a0: 0.5 });
            if (Math.random() < 0.5) FX.add({ x: k.x + 14 + rand(-4, 4), y: k.y + 10, vx: rand(-6, 6), vy: rand(-30, -14), life: 0.4, kind: 'ember' });
          });
          if (G.cook >= 100) {
            G.choco++; G.cook = 0;
            Sound.sfx.item(); FX.kick(2);
            FX.ring(L.kitchen.x + 28, L.kitchen.y + 10, 20, '#f59e0b');
            FX.text('+1', p.x, p.y - 34, '#ffb703', 1, { icon: 'choco' });
          }
        } else this.hint('max2', '#ffeb3b', 'choco');
      }
    } else if (atActive) {
      G.canAct = true; G.actKey = C.act;
      if (act) {
        if (st.kind === 'table' && G.choco < st.orderQty) this.hint('cookFirst', '#ff3d6e', 'choco');
        else {
          G.progress += RATE.work * dt; G.interacting = true;
          if (st.kind === 'person') {
            p.dir = st.x < p.x ? 'left' : 'right'; st.dir = st.x < p.x ? 'right' : 'left';
          } else this.faceTo(st);
          this.workFx(dt, st);
          if (G.progress >= 100) this.complete();
        }
      }
    } else if (inZone) {
      G.canAct = true; G.actKey = C.vice === 'drink' ? 'act_drink' : 'act_smoke';
      if (act) {
        G.urge = Math.max(0, G.urge - RATE.relief * G.rel * dt); G.relieving = true; G.smokeTime += dt;
        if (p.dir === 'up') p.dir = 'down';
        this.viceFx(dt, p.x, p.y);
      }
    }
    if (!G.relieving) { G.viceOn = false; G.smokeT = 0; }
    if (!G.relieving && Tut.urgeOn()) G.urge += D.urge * (G.patchT > 0 ? 0.35 : 1) * dt;
    this.stressFx(dt, p.x, p.y - 22);
    if (G.boss) this.updateBoss(dt);
    if (G.urge >= 100) { G.urge = 100; this.failGame('boom'); return; }
    this.poseFor(p);
  },

  /* ---------- KIT PARA DEJARLO ---------- */
  useItem(kind) {
    if (G.mode !== 'story' || G.state !== 'play' || Store.inv(kind) <= 0) return;
    const x = G.p ? G.p.x : G.K.x, y = G.p ? G.p.y - 36 : G.L.motoY - 44;
    if (kind === 'patch') {
      if (G.patchT > 0) { FX.text(tr('patchOn'), x, y, '#ffea00', 1); Sound.sfx.back(); return; }
      G.patchT = 20;
    } else G.urge = Math.max(0, G.urge - 30);
    Store.data.inv[kind] = Store.inv(kind) - 1; Store.save();
    Sound.sfx.item(); FX.kick(2);
    FX.ring(x, y + 20, 24, '#00ff88');
    FX.text(tr(kind === 'gum' ? 'gumUsed' : 'patchUsed'), x, y, '#00ff88', 1, { icon: kind });
    UI.hudItems();
  },
  cigCount() { return Math.ceil(G.smokeTime / CIG_SECONDS - 0.15); },

  /* ---------- MODO JORNADA ---------- */
  clockText() {
    const m = Math.floor(9 * 60 + clamp(G.dayT / Math.max(1, G.shift), 0, 1) * 9 * 60);
    return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  },
  updateShift(dt) {
    if (G.tut) return;
    G.dayT += dt;
    if (G.patchT > 0) G.patchT = Math.max(0, G.patchT - dt);
    if (G.evType && !G.evDone && !G.ev && G.dayT >= G.evAt) {
      G.ev = G.evType; G.evLeft = 15;
      UI.banner(tr('ev_' + G.ev), tr('ev_' + G.ev + '_d'));
      Sound.sfx.warn(); FX.kick(3);
      if (G.ev === 'blackout') Sound.sfx.zap();
    }
    if (G.ev) { G.evLeft -= dt; if (G.evLeft <= 0) { G.ev = null; G.evDone = true; } }
    if (!G.goalHit && G.score >= G.goal) {
      G.goalHit = true;
      Sound.sfx.record(); FX.kick(3);
      const x = G.p ? G.p.x : G.K.x, y = G.p ? G.p.y - 50 : G.L.motoY - 60;
      FX.text(tr('goalDone'), x, y, '#00ff88', 2, { life: 1.4, max: 1.4, vy: -10 });
    }
    if (G.dayT >= G.shift) {
      G.dayT = G.shift;
      if (G.score >= G.goal) this.clearDay(); else this.failGame('time');
    }
  },
  clearDay() {
    G.state = 'clear'; G.dieT = 2.2;
    G.stars = starsFor(G.score, G.goal, G.day, G.C.moto);
    G.interacting = G.relieving = false; G.viceOn = false;
    if (G.p) { this.poseFor(G.p); G.p.pose = 'up'; G.p.expr = 'happy'; G.p.prop = ''; }
    Sound.music.stop(); Sound.engine(0); Sound.sfx.complete();
    const x = G.p ? G.p.x : G.K.x, y = G.p ? G.p.y - 40 : G.L.motoY - 50;
    FX.text(tr('timeUp'), x, y, '#ffea00', 2, { life: 2, max: 2, vy: -6 });
    FX.ring(x, y + 20, 40, '#00ff88');
  },
  /* ---------- JEFE ----------
     Camina por una rejilla con búsqueda de caminos (no se atasca), patrulla
     cerca de ti y, si te oye escaquearte, va a por ti. Si te VE fumando o
     parado con una tarea pendiente, se llena su barra y te despide. */
  bossFree(x, y) {
    const L = G.L, b = { x: x - 6, y: y - 6, w: 12, h: 6 };
    for (const s of L.solids()) if (hit(b, grow(s, 3))) return false;
    if (L.zone && hit(b, grow(L.zone, 6))) return false;
    return x > 10 && x < L.indoor.x + L.indoor.w - 10 && y > L.floorTop + 10 && y < L.indoor.y + L.indoor.h - 6;
  },
  bossGrid() {
    const L = G.L, c = 6, cols = Math.ceil(L.W / c), rows = Math.ceil(L.H / c), walk = new Uint8Array(cols * rows);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) walk[x + y * cols] = this.bossFree(x * c, y * c) ? 1 : 0;
    return { c, cols, rows, walk };
  },
  // camino (lista de puntos) desde el jefe hasta la casilla libre más cercana a (tx, ty)
  bossPath(tx, ty) {
    const b = G.boss, gr = b.grid, { c, cols, rows, walk } = gr;
    const cell = (x, y) => clamp(Math.round(x / c), 0, cols - 1) + clamp(Math.round(y / c), 0, rows - 1) * cols;
    let start = cell(b.x, b.y);
    if (!walk[start]) {
      // si está en una casilla ocupada (borde de una mesa, alguien en medio…) sale a la libre más cercana
      const sx = start % cols, sy = (start / cols) | 0;
      let best = -1, bd = 1e9;
      for (let dy = -10; dy <= 10; dy++) for (let dx = -10; dx <= 10; dx++) {
        const x = sx + dx, y = sy + dy; if (x < 0 || y < 0 || x >= cols || y >= rows) continue;
        const k = x + y * cols; if (walk[k] && dx * dx + dy * dy < bd) { bd = dx * dx + dy * dy; best = k; }
      }
      if (best < 0) return null;
      start = best;
      if (bd > 4) { b.x = (best % cols) * c; b.y = ((best / cols) | 0) * c; }
    }
    const prev = new Int32Array(walk.length).fill(-2), q = [start]; prev[start] = -1;
    let goal = start, gd = 1e9;
    for (let qi = 0; qi < q.length; qi++) {
      const k = q[qi], x = k % cols, y = (k / cols) | 0;
      const d = Math.hypot(x * c - tx, y * c - ty);
      if (d < gd) { gd = d; goal = k; if (d < c) break; }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
        const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
        const nk = nx + ny * cols; if (prev[nk] !== -2 || !walk[nk]) continue;
        if (dx && dy && (!walk[x + dx + y * cols] || !walk[x + (y + dy) * cols])) continue;
        prev[nk] = k; q.push(nk);
      }
    }
    const path = []; for (let k = goal; k >= 0; k = prev[k]) path.push({ x: (k % cols) * c, y: ((k / cols) | 0) * c });
    path.reverse(); path.shift();
    return path;
  },
  // ¿hay una pared entre el jefe y tú? (las mesas no tapan, las paredes sí)
  bossSees(bx, by, px, py) {
    const walls = G.L.walls.filter(w => !w.deco);
    for (let k = 1; k < 12; k++) {
      const x = bx + (px - bx) * k / 12, y = by + (py - by) * k / 12;
      for (const w of walls) if (x > w.x && x < w.x + w.w && y > w.y && y < w.y + w.h) return false;
    }
    return true;
  },
  spawnBoss() {
    const L = G.L, land = L.orient === 'land';
    // empieza en el lado contrario a la puerta
    const st = land ? { x: 40, y: Math.round(L.H * 0.55) } : { x: Math.round(L.W / 2), y: L.floorTop + 34 };
    G.boss = { x: st.x, y: st.y, dir: land ? 'left' : 'up', frame: 0, walkT: 0, moving: false, wait: 2, look: 0, alert: 0, suspect: 0, seen: false, path: null, replan: 0, chase: false };
    G.boss.grid = this.bossGrid();
    const free = this.bossPath(st.x, st.y);
    if (free === null) { G.boss.x = L.start.x; G.boss.y = L.start.y - 40; }
  },
  bossAnim(dt) {
    const b = G.boss;
    if (G.state !== 'play') { b.moving = false; b.frame = 0; }
  },
  bossFacing(b) {
    return b.dir === 'left' ? [-1, 0] : b.dir === 'right' ? [1, 0] : b.dir === 'up' ? [0, -1] : [0, 1];
  },
  bossPatrolPoint() {
    const A = G.L.spawn, p = G.p;
    for (let n = 0; n < 40; n++) {
      // la mitad de las veces se acerca a donde estás tú
      const near = Math.random() < 0.3;
      const x = near ? p.x + rand(-110, 110) : rand(A.x0, A.x1), y = near ? p.y + rand(-80, 80) : rand(A.y0 + 8, A.y1);
      if (this.bossFree(x, y)) return { x, y };
    }
    return { x: rand(A.x0, A.x1), y: rand(A.y0 + 8, A.y1) };
  },
  updateBoss(dt) {
    const b = G.boss, p = G.p, insp = G.ev === 'inspect';
    // la rejilla se rehace de vez en cuando (en la discoteca la gente cae K.O.)
    b.gridT = (b.gridT || 0) - dt;
    if (b.gridT <= 0) { b.gridT = 1.5; b.grid = this.bossGrid(); }
    // ¿te estás escaqueando?
    if (G.active >= 0 && !G.interacting && !p.moving && !G.relieving) G.idleT += dt; else G.idleT = 0;
    const slacking = G.relieving || (G.active >= 0 && G.idleT > 1.2);
    const ex = p.x - b.x, ey = (p.y - 10) - (b.y - 10), dist = Math.hypot(ex, ey);
    const [fx, fy] = this.bossFacing(b);
    const facing = dist > 0 ? (ex * fx + ey * fy) / dist : 1;
    const range = (G.relieving ? 72 : 56) * (insp ? 1.2 : 1) * G.mapK;
    const los = this.bossSees(b.x, b.y - 8, p.x, p.y - 8);
    b.seen = slacking && los && dist < range && (facing > 0.55 || dist < 18);
    // te oye escaquearte cerca → va a por ti un rato
    if (slacking && dist < (insp ? 120 : 90) * G.mapK) b.suspect = 1.5; else b.suspect = Math.max(0, b.suspect - dt);
    const sp = G.D.boss * G.mapK * (insp ? 1.4 : 1);
    if (b.seen) {
      // se queda mirándote y se llena la barra
      b.moving = false; b.frame = 0;
      b.dir = Math.abs(ex) > Math.abs(ey) ? (ex < 0 ? 'left' : 'right') : (ey < 0 ? 'up' : 'down');
      b.alert += dt * (dist < 30 ? 1.0 : 0.75);
      if (b.alertSfx == null || b.alert - b.alertSfx > 0.25) { b.alertSfx = b.alert; Sound.sfx.warn(); }
    } else {
      b.alert = Math.max(0, b.alert - dt * 0.9); b.alertSfx = null;
      b.replan -= dt; b.moving = false;
      const chase = b.suspect > 0;
      if (chase && (b.replan <= 0 || !b.path || !b.path.length || !b.chase)) { b.path = this.bossPath(p.x, p.y); b.replan = 1.1; b.wait = 0; }
      b.chase = chase;
      if (!chase && (!b.path || !b.path.length)) {
        if (b.wait > 0) {
          b.wait -= dt; b.moving = false; b.frame = 0; b.look -= dt;
          if (b.look <= 0) { b.look = rand(0.5, 1.1); b.dir = pick(['left', 'right', 'down', 'up']); }
        } else { const t = this.bossPatrolPoint(); b.path = this.bossPath(t.x, t.y); b.wait = rand(1.4, 2.6); }
      }
      if (b.path && b.path.length) {
        let step = sp * dt;
        while (step > 0 && b.path.length) {
          const w = b.path[0], dx = w.x - b.x, dy = w.y - b.y, d = Math.hypot(dx, dy);
          if (d <= step) { b.x = w.x; b.y = w.y; b.path.shift(); step -= d; }
          else { b.x += dx / d * step; b.y += dy / d * step; step = 0; b.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down'); }
        }
        b.moving = true; b.walkT += dt * 7 * (sp / 40); b.frame = Math.floor(b.walkT) % 4;
        // al acercarse cuando va a por ti, mira hacia ti
        if (chase && dist < 70) b.dir = Math.abs(ex) > Math.abs(ey) ? (ex < 0 ? 'left' : 'right') : (ey < 0 ? 'up' : 'down');
      } else if (chase) {
        // no puede acercarse más (estás fuera): se queda quieto mirando hacia ti
        b.frame = 0; b.dir = Math.abs(ex) > Math.abs(ey) ? (ex < 0 ? 'left' : 'right') : (ey < 0 ? 'up' : 'down');
      }
      if (!b.moving) b.frame = 0;
    }
    if (b.alert >= 1) {
      b.alert = 1; G.caught++;
      b.dir = Math.abs(ex) > Math.abs(ey) ? (ex < 0 ? 'left' : 'right') : (ey < 0 ? 'up' : 'down');
      Sound.sfx.caught(); FX.flash('#ff1744', 0.35);
      FX.text(tr('youreFired'), b.x, b.y - 40, '#ff1744', 1, { life: 1.7, max: 1.7 });
      this.failGame('boss');
    }
  },

  fxTick(dt, every, fn) { G.fxT -= dt; if (G.fxT <= 0) { G.fxT = every; fn(); } },

  workFx(dt, st) {
    const c = this.stationCenter(st);
    const pl = G.place = G.L.place;
    if (pl === 'factory') this.fxTick(dt, 0.07, () => {
      Sound.sfx.type();
      if (Math.random() < 0.25) Sound.sfx.zap();
      FX.add({ x: st.x + st.w - 12 + rand(-2, 2), y: st.y + 2, vx: rand(-30, 30), vy: rand(-50, -10), life: 0.3, kind: 'px', color: pick(['#00f0ff', '#e0ffff', '#ffea00']), grav: 120 });
    });
    else if (pl === 'gym') {
      st.anim += dt * 6;
      this.fxTick(dt, 0.45, () => { Sound.sfx.clank(); FX.add({ x: G.p.x + rand(-5, 5), y: G.p.y - 22, vx: rand(-15, 15), vy: rand(-20, -5), life: 0.5, kind: 'drop', color: '#7dd3fc', grav: 120 }); });
    } else if (pl === 'club') this.fxTick(dt, 0.17, () => {
      Sound.sfx.punch(); FX.kick(1.5); st.hitT = 0.09;
      FX.burst(st.x + (st.x < G.p.x ? 4 : -4), st.y - 14, 5, { kind: 'star', color: ['#ffffff', '#ffea00', '#ff0055'], smin: 20, smax: 60, lmin: 0.15, lmax: 0.3 });
    });
    else if (pl === 'restaurant') this.fxTick(dt, 0.14, () => {
      Sound.sfx.type();
      FX.add({ x: c.x + rand(-8, 8), y: st.y + 4, vx: rand(-15, 15), vy: rand(-40, -15), life: 0.4, kind: 'px', color: pick(['#5d2e12', '#8a4a22', '#ffd23f']), grav: 140 });
    });
  },

  viceFx(dt, x, y) {
    const C = G.C, first = !G.viceOn;
    G.viceOn = true;
    if (C.vice === 'drink') {
      if (first) Sound.sfx.canOpen();
      this.fxTick(dt, 0.36, () => {
        Sound.sfx.glug();
        FX.add({ x: x + rand(-2, 4), y: y - 22, vx: rand(-10, 10), vy: rand(-25, -10), life: 0.5, kind: 'px', color: pick(['#ffffff', '#ffe082']), grav: 60 });
      });
      return;
    }
    let tipX, tipY;
    if (G.K) { tipX = G.K.x + 1 + G.K.lean; tipY = G.L.motoY - 23; }
    else { tipX = x + (G.p.dir === 'left' ? -5 : G.p.dir === 'right' ? 6 : 3); tipY = y - (G.C.chair ? 21 : 17); }
    G.smokeT -= dt;
    if (G.smokeT <= 0) { G.smokeT = 1.7; Sound.sfx.inhale(); G.exhaleAt = 0.65; }
    if (G.exhaleAt != null) { G.exhaleAt -= dt; if (G.exhaleAt <= 0) { G.exhaleAt = null; Sound.sfx.exhale(); for (let i = 0; i < 3; i++) FX.smoke(tipX - 3 + rand(-2, 2), tipY - 1, true); } }
    this.fxTick(dt, 0.13, () => {
      FX.smoke(tipX, tipY, false);
      if (Math.random() < 0.35) FX.add({ x: tipX, y: tipY, vx: rand(-6, 6), vy: rand(-22, -8), life: 0.45, kind: 'ember' });
    });
  },

  stressFx(dt, x, y) {
    if (G.urge > 75) {
      G.heartT -= dt;
      if (G.heartT <= 0) {
        G.heartT = G.urge > 90 ? 0.55 : 0.8;
        Sound.sfx.heart();
        FX.add({ x: x + rand(-6, 6), y: y - rand(0, 4), vx: rand(-12, 12), vy: rand(-20, -6), life: 0.6, kind: 'drop', color: '#00f0ff', grav: 120 });
      }
    } else G.heartT = 0;
  },

  poseFor(p) {
    const C = G.C;
    p.prop = ''; p.expr = G.urge > 75 ? 'stress' : 'normal'; p.pose = 'idle';
    if (G.interacting) {
      const ph = Math.floor(G.t * (G.L.place === 'club' ? 8 : 7)) % 2;
      if (G.L.place === 'club') { p.pose = ph ? 'punch' : 'guard'; p.expr = 'angry'; }
      else p.pose = ph ? 'workB' : 'work';
    } else if (G.relieving) {
      p.expr = 'relief';
      if (C.vice === 'drink') { p.pose = 'hold'; p.prop = 'beer'; }
      else p.prop = 'cig';
    } else if (G.choco > 0 && !C.chair) p.pose = 'tray';
    if (G.state === 'dying') p.expr = G.fail === 'fired' ? 'sad' : 'stress';
  },

  /* ---------- KASK: carretera ---------- */
  scenery(y, init) {
    const L = G.L, K = G.K;
    const side = Math.random() < 0.5 ? 'L' : 'R';
    const x = side === 'L' ? rand(8, L.roadL - 16) : rand(L.shoulderR + 14, L.W - 8);
    if (side === 'R' && L.W - L.shoulderR < 24) return;
    K.scen.push({ kind: Math.random() < 0.6 ? 'tree' : 'bush', x: Math.round(x), y: Math.round(y) });
  },
  roadVisuals(dt, factor) {
    const L = G.L, K = G.K;
    const v = (360 + Math.min(G.score * 0.5, 400)) / 2 * factor;
    K.scroll += v * dt;
    for (const s of K.scen) s.y += v * dt;
    K.scen = K.scen.filter(s => s.y < L.H + 50);
    K.treeT -= v * dt; if (K.treeT <= 0) { K.treeT = rand(16, 40); this.scenery(-10); }
    K.lampT -= v * dt; if (K.lampT <= 0) { K.lampT = 120; K.scen.push({ kind: 'lamp', x: L.shoulderR + 7, y: -10 }); }
    K.kmT -= v * dt; if (K.kmT <= 0) { K.kmT = 210; K.scen.push({ kind: 'km', x: L.shoulderR - 2, y: -10 }); }
    return v;
  },
  laneOf(x) { const L = G.L; return clamp(Math.floor((x - L.roadL) / L.laneW), 0, L.lanes - 1); },
  spawnCar() {
    const L = G.L, K = G.K;
    const busy = new Set();
    for (const c of K.cars) if (c.y < 30) busy.add(c.lane);
    const free = [];
    for (let l = 0; l < L.lanes; l++) if (!busy.has(l)) free.push(l);
    if (free.length <= 1) return false;
    let lane = pick(free);
    const mine = this.laneOf(K.x);
    if (!K.parked && G.playT > 4 && free.includes(mine) && Math.random() < 0.22) lane = mine;
    const bag = ['sedan', 'sedan', 'sedan', 'compact', 'compact', 'compact', 'taxi', 'taxi', 'sport', 'sport', 'van', 'van', 'truck'];
    const tname = pick(bag);
    const T = CAR_TYPES.find(c => c.type === tname) || CAR_TYPES[0];
    const cx = L.roadL + lane * L.laneW + L.laneW / 2;
    K.cars.push({ lane, type: T.type, color: pick(CAR_COLORS), w: T.w, h: T.h, x: Math.round(cx - T.w / 2), y: -T.h - 6, speed: (160 + Math.random() * 120 + Math.min(G.score * 0.2, 200)) / 2, nm: false });
    return true;
  },
  updateRoad(dt) {
    const L = G.L, K = G.K, D = G.D;
    const ix = clamp(Input.x, -1, 1);
    K.x = clamp(K.x + ix * G.C.speed * G.spd * dt, L.minX, L.maxX);
    K.lean = ix < -0.2 ? -1 : ix > 0.2 ? 1 : 0;
    // Aparcado = el centro de la moto ha cruzado la línea del arcén. No hay franja libre entre el
    // último carril y el arcén: hasta ese punto la moto siempre toca la columna del último carril.
    const parked = K.x >= L.shoulderL - 2;
    if (parked !== K.parked) {
      K.parked = parked;
      if (parked) { FX.text(tr('parked'), K.x - 30, L.motoY - 44, '#00ff88', 1, { life: 1.4, max: 1.4 }); Sound.sfx.select(); }
    }
    const target = parked ? 0 : 1;
    K.factor = target > K.factor ? Math.min(1, K.factor + dt * 1.4) : Math.max(0, K.factor - dt * 2.4);
    const roadFull = 360 + Math.min(G.score * 0.5, 400);
    this.roadVisuals(dt, K.factor);
    Sound.engine(0.3 + 0.7 * K.factor * (roadFull / 760));
    G.relieving = false;
    if (parked) {
      G.urge = Math.max(0, G.urge - RATE.reliefMoto * G.rel * dt); G.relieving = true; G.smokeTime += dt;
      this.viceFx(dt, K.x, L.motoY - 6);
    } else {
      G.viceOn = false;
      if (Tut.urgeOn()) G.urge += D.urge * (G.patchT > 0 ? 0.35 : 1) * dt;
      K.dist += roadFull * 0.08 * K.factor * dt;
      G.score = Math.floor(K.dist);
    }
    // coches
    K.spawnT -= dt;
    const interval = Math.max(0.40, 1.8 - G.score * 0.002 - D.kask);
    if (Tut.step === 'steer') K.spawnT = Math.max(K.spawnT, 0.5);
    if (K.spawnT <= 0) K.spawnT = this.spawnCar() ? interval * (G.tut ? 1.6 : 1) : 0.12;
    const extra = roadFull / 2 * 0.4 * K.factor;
    for (const c of K.cars) c.y += (c.speed + extra) * dt;
    for (let l = 0; l < L.lanes; l++) {
      const lane = K.cars.filter(c => c.lane === l).sort((a, b) => b.y - a.y);
      for (let i = 1; i < lane.length; i++) {
        const lead = lane[i - 1], c = lane[i];
        if (c.y + c.h > lead.y - 6) { c.y = lead.y - 6 - c.h; c.speed = Math.min(c.speed, lead.speed); }
      }
    }
    const mb = { x: K.x - 6, y: L.motoY - 26, w: 12, h: 24 };
    for (const c of K.cars) {
      const cb = { x: c.x, y: c.y + 2, w: c.w, h: c.h - 4 };
      if (hit(mb, cb)) { this.failGame('crash'); return; }
      if (!c.nm && c.y + c.h > mb.y && c.y < mb.y + mb.h) {
        const gap = Math.max(cb.x - (mb.x + mb.w), mb.x - (cb.x + cb.w));
        if (gap >= 0 && gap < 7) { c.nm = true; Sound.sfx.honk(); FX.text(tr('phew'), K.x, L.motoY - 40, '#00f0ff', 1); FX.kick(1); }
      }
    }
    K.cars = K.cars.filter(c => c.y < L.H + 20);
    this.stressFx(dt, K.x, L.motoY - 24);
    if (G.urge >= 100) { G.urge = 100; this.failGame('boom'); }
  }
};
