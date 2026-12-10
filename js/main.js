'use strict';
/* ---------- arranque y bucle principal ---------- */
(function boot() {
  UI.init();
  Input.init();
  watchPixelText();
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now; NOW = now / 1000;
    Input.poll();
    if (UI.screen === 'game' && G.L) {
      if (G.state !== 'paused') {
        Game.update(dt);
        UI.countdownTick(dt);
        Render.draw(UI.ctx);
      }
      UI.hud();
    } else UI.menuTick(dt);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
    // si llega una versión nueva del juego, se recarga una vez para mostrarla
    const hadSW = !!navigator.serviceWorker.controller;
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadSW || reloaded || UI.screen === 'game') return;
      reloaded = true; location.reload();
    });
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(r => r.update()).catch(() => {});
    });
    // al volver a la app (p. ej. abierta desde la pantalla de inicio), comprobar si hay versión nueva
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {});
    });
  }
})();
