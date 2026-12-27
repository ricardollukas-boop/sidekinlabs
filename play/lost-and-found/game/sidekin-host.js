/* Sidekin Labs · ponte do jogo com o app Android: anúncios, botões de idioma e Sair, tecla Voltar.
   No navegador (sem o app) nada disso aparece e o jogo funciona como antes. */
(function () {
  'use strict';
  /* ---------- anúncios AdMob ----------
     Premiado (opcional): +25 segundos quando o tempo acaba e +15 moedas no painel "Meu balcão".
     Tela cheia: nunca no primeiro turno concluído; depois, no máximo a cada 2 turnos e com
     pelo menos 2 minutos desde o último anúncio. Quem comprou "remover anúncios" não vê tela cheia. */
  var N = window.SidekinAdsNative, wait = {}, seq = 0, ends = 0, lastAd = 0;
  var EVERY = 2, FREE = 1, GAP = 120000;
  window.__sidekinAdDone = function (id, ok) { var f = wait[id]; delete wait[id]; if (f) f(!!ok); };
  function call(fn) {
    return new Promise(function (res) {
      var id = 'a' + (++seq); wait[id] = res;
      try { N[fn](id); } catch (e) { delete wait[id]; res(false); }
      setTimeout(function () { if (wait[id]) { delete wait[id]; res(false); } }, 120000);
    });
  }
  window.SidekinAds = Object.freeze({
    premiado: function () { try { return !!(N && N.rewardedReady()); } catch (e) { return false; } },
    verPremiado: function () {
      if (!N) return Promise.resolve(false);
      return call('showRewarded').then(function (ok) { lastAd = Date.now(); return ok; });
    },
    fimDeFase: function () {
      ends++;
      if (!N || ends <= FREE || (ends - FREE) % EVERY !== 0 || Date.now() - lastAd < GAP) return Promise.resolve(false);
      return call('showInterstitial').then(function (ok) { if (ok) lastAd = Date.now(); return ok; });
    }
  });

  /* ---------- botões no menu inicial: idioma e Sair ---------- */
  var GLOBE = '<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="none" stroke="#fff4d4" stroke-width="2.6" stroke-linecap="round"><circle cx="16" cy="16" r="11.5"/><path d="M4.5 16h23M16 4.5c4.6 4.4 4.6 18.600 0 23M16 4.500c-4.600 4.400-4.600 18.600 0 23"/></g></svg>';
  var DOOR = '<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="none" stroke="#fff4d4" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M13 5H7.500a2 2 0 0 0-2 2v18a2 2 0 0 0 2 2H13"/><path d="M13.500 16H27M21.500 10l5.500 6-5.500 6"/></g></svg>';
  function homeButtons() {
    var bar = document.querySelector('#home .homeBar'), gear = bar && bar.querySelector('[data-op="settings"]');
    if (!bar || !gear || document.getElementById('skLang')) return;
    var I = window.SK_I18N, X = window.SidekinExtras;
    var group = document.createElement('div'); group.id = 'skHome';
    if (I) {
      var lang = document.createElement('button');
      lang.type = 'button'; lang.id = 'skLang'; lang.className = 'round';
      lang.setAttribute('data-sk-lang-open', ''); lang.setAttribute('data-sk-keep', '');
      lang.setAttribute('aria-label', I.label + ': ' + I.name);
      lang.innerHTML = GLOBE + '<b>' + I.lang.toUpperCase() + '</b>';
      group.appendChild(lang);
    }
    if (X && N && X.canExit()) {
      var exit = document.createElement('button');
      exit.type = 'button'; exit.id = 'skExit'; exit.className = 'round'; exit.dataset.skExtra = 'exit';
      exit.setAttribute('aria-label', 'Sair'); exit.innerHTML = DOOR;
      group.appendChild(exit);
    }
    bar.insertBefore(group, gear);
    group.appendChild(gear);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', homeButtons); else homeButtons();

  /* ---------- tecla Voltar do Android ----------
     Fecha primeiro as janelas da Sidekin; no menu inicial, pergunta se quer sair. */
  window.addEventListener('load', function () {
    var jogo = window.counterBack;
    window.counterBack = function () {
      var I = window.SK_I18N, X = window.SidekinExtras;
      if (I && I.isOpen()) { I.close(); return true; }
      if (X && X.isOpen()) { X.close(); return true; }
      var r = jogo ? jogo() : false;
      if (r === false && X && N && X.canExit()) { X.exit(); return true; }
      return r;
    };
  });
})();
