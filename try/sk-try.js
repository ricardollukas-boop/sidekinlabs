/* Sidekin Labs · modo "try" dos jogos em /try/g/<jogo>/ (comercial + 20 s de jogo + tela de baixar).
   Entra antes dos scripts do jogo. Configuração em window.SK_TRY_CFG:
   start: passos para sair do menu e cair no jogo (seletor = clicar quando aparecer, número = esperar ms, função = executar)
   auto:  seletores clicados sozinhos quando aparecem (ex.: "De novo"), para o jogador não ficar preso em telas
   langKey: chave do localStorage que o jogo usa para o idioma (recebe ?lang=pt|en|es)  */
(function () {
  'use strict';
  var C = window.SK_TRY_CFG || {}, W = window, done = false, playing = false, frozen = false, acs = [], medias = [], autoT = 0, last = {};
  W.__sidekinLabOpening = true; W.SK_TRY_ON = true;
  try { var lang = new URLSearchParams(location.search).get('lang'); if (lang && C.langKey && /^(pt|en|es)$/.test(lang)) localStorage.setItem(C.langKey, C.langMap ? C.langMap[lang] : lang); } catch (e) {}
  if (C.pre) { try { C.pre(new URLSearchParams(location.search).get('lang')); } catch (e) {} }
  if (C.storage) { try { for (var k in C.storage) if (localStorage.getItem(k) == null) localStorage.setItem(k, C.storage[k]); } catch (e) {} }
  ['AudioContext', 'webkitAudioContext'].forEach(function (n) {
    var A = W[n]; if (!A) return;
    var X = function (o) { var c = o ? new A(o) : new A(); acs.push(c); return c; };
    X.prototype = A.prototype; try { Object.setPrototypeOf(X, A); } catch (e) {} W[n] = X;
  });
  var mplay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { if (medias.indexOf(this) < 0) medias.push(this); if (done) return Promise.resolve(); return mplay.apply(this, arguments); };
  var raf = W.requestAnimationFrame.bind(W);
  W.requestAnimationFrame = function (f) { return frozen ? 0 : raf(f); };
  function q(s) { try { return document.querySelector(s); } catch (e) { return null; } }
  function vis(el) { return !!el && !el.disabled && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden'; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  async function run(steps) {
    for (var i = 0; i < steps.length && !done; i++) {
      var s = steps[i];
      if (typeof s === 'number') { await wait(s); continue; }
      if (typeof s === 'function') { try { await s(); } catch (e) {} continue; }
      var el = null; for (var t = 0; t < 40 && !done; t++) { el = q(s); if (vis(el)) break; el = null; await wait(100); }
      if (el) el.click();
    }
  }
  function auto() {
    if (done || !C.auto) return; var now = Date.now();
    C.auto.forEach(function (s) { if (typeof s === 'function') { try { s(); } catch (e) {} return; } var el = q(s); if (vis(el) && now - (last[s] || 0) > (C.autoGap || 900)) { last[s] = now; el.click(); } });
  }
  W.SK_TRY = {
    unlock: function () { acs.forEach(function (c) { try { c.resume(); } catch (e) {} }); },
    start: function () {
      done = false; frozen = false; this.unlock();
      run(C.start || []).then(function () { playing = true; if (C.onStart) try { C.onStart(); } catch (e) {} });
      clearInterval(autoT); autoT = setInterval(auto, 300);
    },
    stop: function () {
      done = true; playing = false; clearInterval(autoT);
      if (C.onStop) try { C.onStop(); } catch (e) {}
      frozen = true;
      acs.forEach(function (c) { try { c.suspend(); } catch (e) {} });
      medias.forEach(function (m) { try { m.pause(); } catch (e) {} });
    },
    playing: function () { return playing && !done; },
    audio: function () { return acs.length ? acs.map(function (c) { return c.state; }).join(',') : (medias.length ? 'media' : 'none'); }
  };
  if (C.css) { var st = document.createElement('style'); st.textContent = C.css; document.documentElement.appendChild(st); }
  function ready() { try { if (parent !== W) parent.postMessage({ sk: 'try-ready' }, location.origin); } catch (e) {} }
  if (document.readyState === 'complete') setTimeout(ready, C.readyDelay || 300); else W.addEventListener('load', function () { setTimeout(ready, C.readyDelay || 300); });
})();
