/* Sidekin Labs · Maré de Sucos no Android
   - Menu inicial (ao abrir o jogo) e tela de Pausa: Idioma, Mais jogos, Remover anúncios e Sair do jogo (Sair só no Android).
   - Anúncios AdMob (window.SidekinAdsNative):
       premiado (opcional): no fim do dia concluído, "Ver vídeo: +25 moedas", uma vez por dia;
       tela cheia: nunca no primeiro fim de dia; depois, no máximo a cada 2 fins de dia e com 2 minutos de intervalo,
       só quando o jogador toca em "Jogar o dia..." ou "Tentar o dia novamente". Quem comprou "remover anúncios" não vê.
   - Avaliação da Play Store: SidekinPromo.good() a cada dia concluído (o módulo decide quando pedir).
   - Tecla Voltar: fecha as janelas da Sidekin; na Pausa pergunta se quer sair.
   O jogo avisa cada tela com o evento 'mare-tela' e credita o vídeo com window.mareBonus(n). */
(function () {
  'use strict';
  var N = window.SidekinAdsNative || null, S = window.SidekinStoreNative || null;
  var android = !!(N || S);
  var lang = window.SK_LANG || 'pt';
  var tr = function (pt, en, es) { return lang === 'en' ? en : lang === 'es' ? es : pt; };

  /* ---------- anúncios ---------- */
  var wait = {}, seq = 0, ends = 0, lastAd = 0, EVERY = 2, FREE = 1, GAP = 120000, BONUS = 25;
  window.__sidekinAdDone = function (id, ok) { var f = wait[id]; delete wait[id]; if (f) f(!!ok); };
  function call(fn) {
    return new Promise(function (res) {
      var id = 'a' + (++seq); wait[id] = res;
      try { N[fn](id); } catch (e) { delete wait[id]; res(false); }
      setTimeout(function () { if (wait[id]) { delete wait[id]; res(false); } }, 120000);
    });
  }
  function noAds() { try { return !!(window.SidekinExtras && SidekinExtras.noAds()); } catch (e) { return false; } }
  function rewardedReady() { try { return !!(N && N.rewardedReady()); } catch (e) { return false; } }
  var adDue = false, prev = '', paidDay = -1;

  var VIDEO = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 9v6l5-3z" fill="currentColor"/></svg>';
  function decorateWin(day) {
    var box = document.getElementById('modal');
    if (!box || !N || typeof window.mareBonus !== 'function' || box.querySelector('#skBonus')) return;
    var next = box.querySelector('[data-do="next"]');
    var b = document.createElement('button');
    b.id = 'skBonus'; b.type = 'button'; b.className = 'action warm'; b.setAttribute('translate', 'no');
    var label = function () { return VIDEO + '<span>' + tr('Ver vídeo: +' + BONUS + ' moedas', 'Watch a video: +' + BONUS + ' coins', 'Ver un video: +' + BONUS + ' monedas') + '</span>'; };
    var doneLabel = '<span>' + tr('+' + BONUS + ' moedas recebidas ✓', '+' + BONUS + ' coins received ✓', '+' + BONUS + ' monedas recibidas ✓') + '</span>';
    if (paidDay === day) { b.innerHTML = doneLabel; b.disabled = true; b.classList.add('done'); }
    else {
      b.innerHTML = label();
      var refresh = function () { if (paidDay !== day) b.disabled = !rewardedReady(); };
      refresh();
      var timer = setInterval(function () { if (!document.body.contains(b)) clearInterval(timer); else refresh(); }, 1500);
      b.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        if (paidDay === day || b.disabled) return;
        b.disabled = true;
        call('showRewarded').then(function (ok) {
          lastAd = Date.now();
          var total = ok && window.mareBonus(BONUS);
          if (total) { paidDay = day; b.classList.add('done'); b.innerHTML = doneLabel; }
          else { b.innerHTML = label(); refresh(); }
        });
      });
    }
    if (next && next.parentNode) next.parentNode.insertBefore(b, next.nextSibling); else box.appendChild(b);
  }

  // "Jogar o dia..." / "Tentar o dia novamente": se um anúncio de tela cheia está devido, ele aparece primeiro.
  var passing = false;
  document.addEventListener('click', function (e) {
    if (passing || !adDue) return;
    var btn = e.target.closest && e.target.closest('#modal [data-do="next"],#modal [data-do="again"]');
    if (!btn) return;
    adDue = false;
    if (!N || noAds() || Date.now() - lastAd < GAP) return;
    e.preventDefault(); e.stopImmediatePropagation();
    call('showInterstitial').then(function (ok) {
      if (ok) lastAd = Date.now();
      passing = true;
      try { if (document.body.contains(btn)) btn.click(); } finally { passing = false; }
    });
  }, true);

  /* ---------- tela de Pausa: idioma, Mais jogos, remover anúncios, sair ---------- */
  var ICON = {
    lang: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z"/></svg>',
    more: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><path d="M17.25 13.5a1 1 0 0 1 1 1v1.75H20a1 1 0 1 1 0 2h-1.75V20a1 1 0 1 1-2 0v-1.75H14.5a1 1 0 1 1 0-2h1.75V14.5a1 1 0 0 1 1-1z"/></svg>'
  };
  function pauseExtras() {
    var box = document.getElementById('modal');
    if (!box || box.querySelector('.skExtras')) return;
    var wrap = document.createElement('div'); wrap.className = 'skExtras'; wrap.setAttribute('translate', 'no');
    function add(html, cls, fn, extra) {
      var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.innerHTML = html;
      if (extra) b.dataset.skExtra = extra;
      if (fn) b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); try { som.play('tap', .37); } catch (x) {} fn(); });
      wrap.appendChild(b); return b;
    }
    var I = window.SK_I18N;
    if (I && I.choose) add(ICON.lang + '<span>' + tr('Idioma', 'Language', 'Idioma') + ' · ' + I.names[I.lang] + '</span>', 'action', function () { I.choose(); });
    if (android) {
      add(ICON.more + '<span>' + tr('Mais jogos', 'More games', 'Más juegos') + '</span>', 'action', function () { window.SidekinPromo && SidekinPromo.moreGames(); });
      if (window.SidekinExtras && SidekinExtras.canBuy()) add('<span data-sk-label>' + tr('Remover anúncios', 'Remove ads', 'Quitar anuncios') + '</span>', 'action', null, 'ads');
      if (window.SidekinExtras && SidekinExtras.canExit()) add(tr('Sair do jogo', 'Exit game', 'Salir del juego'), 'plain', null, 'exit');
    }
    var quiet = box.querySelector('p.quiet') || box.querySelector('.policyLink');
    if (quiet) box.insertBefore(wrap, quiet); else box.appendChild(wrap);
  }

  window.addEventListener('mare-tela', function (e) {
    var d = e.detail || {}, t = d.tela || '';
    var isEnd = t === 'win' || t === 'lost';
    if (isEnd && prev !== 'win' && prev !== 'lost' && prev !== 'privacy') {
      ends++;
      adDue = ends > FREE && (ends - FREE) % EVERY === 0;
      if (t === 'win' && window.SidekinPromo) setTimeout(function () { SidekinPromo.good(); }, 2500);
    }
    if (t === 'win') decorateWin(d.dia);
    if (t === 'pause' || t === 'home') pauseExtras();
    prev = t;
  });

  /* ---------- tecla Voltar ---------- */
  window.onAndroidBack = function () {
    var X = window.SidekinExtras;
    if (X && X.isOpen()) { X.close(); return true; }
    var dlg = document.getElementById('skLangDlg');
    if (dlg && dlg.open) { try { dlg.close(); } catch (e) { dlg.remove(); } return true; }
    var st = typeof window.mareTela === 'function' ? window.mareTela() : null;
    if (st && st.pronto && (st.janela === 'pause' || st.janela === 'home') && android && X && X.canExit()) { X.exit(); return true; }
    return false;
  };
})();
