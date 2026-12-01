/* ==========================================================================
   app/boot.js — 시작 · 해시 라우팅 연결
   ========================================================================== */
(function (global) {
  'use strict';

  var MY = global.MY;

  function start() {
    MY.load();
    if (!global.location.hash) {
      global.history.replaceState(null, '', '#/home');
    }
    global.addEventListener('hashchange', MY.render);
    MY.render();

    /* 폰트가 늦게 도착해도 레이아웃이 흔들리지 않도록, 준비되면 부팅 화면을 내린다 */
    var fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
    Promise.race([fontsReady, new Promise(function (r) { setTimeout(r, 1200); })]).then(function () {
      document.getElementById('boot').classList.add('is-gone');
    });
    setTimeout(function () { document.getElementById('boot').classList.add('is-gone'); }, 2400);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})(typeof window !== 'undefined' ? window : globalThis);
