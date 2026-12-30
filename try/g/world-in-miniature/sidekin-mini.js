/* Sidekin Labs · Mundo em Miniatura no Android
   - Menu inicial, botão Opções: Idioma, Como jogar, Mais jogos, Remover anúncios, privacidade e Sair do jogo (Sair só no Android).
   - Anúncios AdMob (window.SidekinAdsNative), sempre depois de um resultado, nunca durante a corrida:
       vídeo com prêmio (opcional): "Ver vídeo: +100 moedas", uma vez por resultado;
       tela cheia: nunca nos dois primeiros resultados; depois, no máximo a cada 3 resultados e com 2 minutos
       de corrida de intervalo, só quando o jogador toca para seguir (próxima pista, repetir, próxima etapa).
       No resultado em que a tela cheia está prevista o vídeo não é oferecido. Quem comprou "Remover anúncios" não vê tela cheia.
   - Avaliação da Play Store: SidekinPromo.good() a cada vitória (o módulo decide quando pedir).
   - Tecla Voltar: fecha as janelas da Sidekin; no menu inicial pergunta se quer sair.
   O jogo avisa cada tela com o evento 'mini-tela', informa o estado em window.miniTela() e credita o vídeo com window.miniBonus(moedas, n). */
(function () {
  'use strict';
  var N = window.SidekinAdsNative || null, S = window.SidekinStoreNative || null;
  var android = !!(N || S);
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- anúncios ---------- */
  const page = 'a' + Math.random().toString(36).slice(2, 9);
  const EVERY = 3, GAP = 120000, BONUS = 100, MAX_WAIT = 120000;
  const now = () => performance.now();
  let seq = 0, ends = 0, due = null, offer = null, active = null;
  let sleeping = false, pageHidden = false, poll = 0, review = 0, refresh = null;
  const visible = () => !sleeping && !pageHidden && !document.hidden;
  const screen = () => { try { return window.miniTela ? window.miniTela() : null; } catch (_) { return null; } };
  const same = (result, state) => !!result && !!state && !!state.pronto && !!state.resultado && state.resultado.n === result.n;
  function flag(name) {
    try { return !!N && N[name]() === true; } catch (_) { return false; }
  }
  function owns() {
    try { return !!((window.SidekinExtras && SidekinExtras.noAds()) || (S && S.noAdsOwned())); }
    catch (_) { return true; }
  }
  function blocked() {
    try {
      return !!((window.SidekinExtras && SidekinExtras.isOpen()) || $('skLangDlg') || !$('skOptions').hidden || !$('skHow').hidden);
    } catch (_) { return true; }
  }
  const lastLap = text => { const m = /^(\d+)\s*\/\s*(\d+)$/.exec(String(text || '').trim()); return !!m && m[1] === m[2]; };

  // A corrida sinaliza oportunidades. Um carregamento nunca abre um anúncio.
  const adWindow = (() => {
    let mask = 0, played = 0, lastAd = 0, started = false, previous = 0;
    function issue(value) {
      if (!N || mask === value) return;
      const old = mask;
      mask = value;
      try { N.prepare(value === 1, value === 2); } catch (_) { mask = old; }
    }
    function stop() { started = false; issue(0); }
    const rested = margin => played - lastAd >= GAP - margin;
    // O próximo resultado terá tela cheia? Então o vídeo com prêmio não é oferecido nele.
    function nextIsBreak(count, margin) { return count > 0 && count % EVERY === 0 && rested(margin) && !owns(); }
    function sync() {
      if (!N || !visible() || active || blocked()) { stop(); return; }
      const s = screen();
      if (!s || !s.pronto) { stop(); return; }
      const t = now(), playing = !!s.correndo;
      // Tempo no menu, em pausa ou fora da tela não reduz o intervalo.
      if (playing && started) played += Math.max(0, Math.min(750, t - previous));
      started = playing;
      previous = t;
      const r = s.resultado;
      if (r) {
        if (due && due.n === r.n) issue(rested(12000) && !owns() ? 2 : 0);
        else if (offer && offer.n === r.n && s.salvo && !r.bonus) issue(1);
        else issue(0);
        return;
      }
      // Só na última volta: o pedido sai perto do resultado que pode usar o anúncio.
      if (playing && lastLap(s.volta)) { issue(nextIsBreak(ends + 1, 12000) ? 2 : s.salvo ? 1 : 0); return; }
      issue(0);
    }
    function reward() { sync(); return mask === 1 && visible() && !active && flag('rewardedReady'); }
    function automatic() {
      return mask === 2 && visible() && !active && rested(0) && !blocked() && !owns() && flag('interstitialReady');
    }
    function shown() { lastAd = played; stop(); }
    if (N) {
      setInterval(sync, 500);
      window.addEventListener('sidekin-noads', () => { if (mask === 2 && owns()) stop(); sync(); });
      window.addEventListener('pagehide', stop);
      document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
    }
    return {sync, stop, reward, automatic, shown, nextIsBreak};
  })();
  function update() { if (refresh) refresh(); }
  function watch(fn) {
    clearInterval(poll);
    refresh = fn;
    update();
    poll = setInterval(update, 1500);
  }
  function resume(job) {
    if (active !== job || !job.done || !visible()) return;
    active = null;
    update();
    if (job.button && same(job.screen, screen()) && document.body.contains(job.button)) job.button.click();
  }
  function finish(id, ok, shown) {
    const job = active;
    if (!job || job.id !== id || job.done) return;
    job.done = true;
    clearTimeout(job.timer);
    if (job.fn !== 'showPrivacyOptions' && (shown === true || ok === true)) adWindow.shown();
    else adWindow.stop();
    try {
      if (job.fn === 'showRewarded' && ok === true && same(job.screen, screen())) window.miniBonus(BONUS, job.screen.n);
    } finally { resume(job); }
  }
  window.__sidekinAdDone = finish;
  function arm(job) {
    job.since = now();
    job.timer = setTimeout(() => {
      if (active !== job || job.done) return;
      if (job.fn !== 'showPrivacyOptions') adWindow.shown();
      finish(job.id, false, false);
    }, job.left);
  }
  // O temporizador protege contra falha da ponte, sem contar tempo fora do jogo.
  function visibility() {
    if (!visible()) adWindow.stop(); else adWindow.sync();
    const job = active;
    if (job && job.done) resume(job);
    else if (job && !visible() && job.timer != null) {
      clearTimeout(job.timer);
      job.timer = null;
      job.left = Math.max(0, job.left - (now() - job.since));
    } else if (job && visible() && job.timer == null) arm(job);
    update();
  }
  window.miniAdForeground = value => { sleeping = !value; visibility(); };
  window.addEventListener('sidekin-adchange', update);
  document.addEventListener('visibilitychange', visibility);
  window.addEventListener('pagehide', () => { pageHidden = true; visibility(); });
  window.addEventListener('pageshow', () => { pageHidden = false; visibility(); });
  function call(fn, result, button) {
    if (!N || active || !visible()) return;
    if (fn !== 'showPrivacyOptions' && !same(result, screen())) return;
    clearTimeout(review);
    const job = active = {id: page + (++seq).toString(36), fn, screen: result, button, left: MAX_WAIT};
    arm(job);
    update();
    try { N[fn](job.id); } catch (_) { finish(job.id, false, false); }
  }

  /* ---------- vídeo com prêmio no resultado ---------- */
  var VIDEO = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 9v6l5-3z" fill="currentColor" stroke="none"/></svg>';
  function decorate(result) {
    const old = $('skBonus');
    if (old) old.remove();
    if (!N || !result || typeof window.miniBonus !== 'function') return;
    const state = screen();
    if (!same(result, state)) return;
    let anchor = null;
    if (state.tela === 'finished') anchor = $('rewards');
    else if (state.tela === 'cupPanel') anchor = document.querySelector('#cupArea .cpPay');
    if (!anchor || !anchor.parentNode) return;
    const b = document.createElement('button');
    b.id = 'skBonus'; b.type = 'button'; b.className = 'plain';
    const label = VIDEO + '<span>Ver vídeo: +' + BONUS + ' moedas</span>';
    const done = '<span>+' + BONUS + ' moedas recebidas ✓</span>';
    const offline = '<span>Vídeo indisponível</span>';
    function available(s) {
      return visible() && !active && same(result, s) && s.salvo && !s.resultado.bonus && adWindow.reward();
    }
    let previous;
    watch(function () {
      if (!document.body.contains(b)) return;
      const current = screen(), got = same(result, current) && current.resultado.bonus;
      b.disabled = got || !available(current);
      const html = got ? done : b.disabled && !active ? offline : label;
      if (html !== previous) { b.innerHTML = previous = html; b.classList.toggle('done', !!got); }
    });
    b.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      if (b.disabled || !document.body.contains(b) || !available(screen())) { update(); return; }
      call('showRewarded', result);
    });
    anchor.parentNode.insertBefore(b, anchor.nextSibling);
  }

  // A oportunidade termina neste resultado. Voltar ao menu ou abrir a loja nunca mostra anúncio.
  const NEXT = '#finished #nextTrack, #finished #again, #cupArea button[data-go="go"], #cupArea button[data-go="replay"], #cupArea button[data-go="next"]';
  window.addEventListener('click', function (e) {
    if (active || (N && !visible())) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (!due || !same(due, screen())) return;
    const btn = e.target.closest && e.target.closest(NEXT);
    if (!btn || btn.disabled) return;
    const result = due;
    due = null;
    if (!adWindow.automatic()) return;
    e.preventDefault(); e.stopImmediatePropagation();
    call('showInterstitial', result, btn);
  }, true);

  window.addEventListener('mini-tela', function (e) {
    const d = e.detail || {}, state = screen(), r = state && state.resultado;
    if (!r) {
      clearInterval(poll); clearTimeout(review);
      refresh = null; due = null; offer = null;
      const old = $('skBonus'); if (old) old.remove();
    } else if (d.novo === true) {
      clearTimeout(review);
      ends++;
      const breakNow = adWindow.nextIsBreak(ends, 0);
      due = breakNow ? r : null;
      offer = breakNow ? null : r;
      if (r.venceu && !breakNow && window.SidekinPromo) review = setTimeout(function () {
        if (!active && visible() && same(r, screen())) SidekinPromo.good();
      }, 2500);
      decorate(offer);
    } else if (offer && offer.n === r.n && !$('skBonus')) decorate(offer);
    adWindow.sync();
  });

  /* ---------- Opções e Como jogar ---------- */
  var options = $('skOptions'), how = $('skHow');
  function label() {
    var I = window.SK_I18N, b = $('skLang');
    if (!I || !b) return;
    var text = 'Idioma · ' + I.names[I.lang];
    if (b.dataset.skText === text) return;
    b.dataset.skText = text;
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z"/></svg><span translate="no"></span>';
    b.lastChild.textContent = (I.tr ? I.tr('Idioma') : 'Idioma') + ' · ' + I.names[I.lang];
    b.setAttribute('aria-label', b.lastChild.textContent);
  }
  function openOptions() {
    label();
    $('skMoreGames').hidden = !android;
    $('skNoAds').hidden = !(android && window.SidekinExtras && SidekinExtras.canBuy());
    $('skExit').hidden = !(android && window.SidekinExtras && SidekinExtras.canExit());
    $('skAdPrivacy').hidden = !flag('privacyRequired');
    options.hidden = false;
    adWindow.sync();
    try { $('skOptionsClose').focus({preventScroll: true}); } catch (_) {}
  }
  function closeOptions() { options.hidden = true; adWindow.sync(); }
  function openHow() { how.hidden = false; try { $('skHowClose').focus({preventScroll: true}); } catch (_) {} }
  function closeHow() {
    how.hidden = true;
    try { localStorage.setItem('mini_como_jogar', '1'); } catch (_) {}
  }
  $('optionsOpen').addEventListener('click', openOptions);
  $('skOptionsClose').addEventListener('click', closeOptions);
  options.addEventListener('click', function (e) { if (e.target === options) closeOptions(); });
  $('skHowOpen').addEventListener('click', function () { closeOptions(); openHow(); });
  $('skHowClose').addEventListener('click', closeHow);
  $('skMoreGames').addEventListener('click', function () { if (window.SidekinPromo) SidekinPromo.moreGames(); });
  $('skAdPrivacy').addEventListener('click', function () {
    if (!flag('privacyRequired')) { $('skAdPrivacy').hidden = true; return; }
    closeOptions();
    call('showPrivacyOptions', null);
  });
  // As janelas de compra e de saída abrem por cima do menu inicial, não por cima das Opções.
  window.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('#skOptions [data-sk-extra]')) closeOptions();
  }, true);
  // Primeira abertura: mostra "Como jogar" uma vez, depois da abertura da Sidekin Labs.
  function firstRun() {
    var seen = false;
    try { seen = localStorage.getItem('mini_como_jogar') === '1'; } catch (_) { seen = true; }
    if (seen || !how.hidden) return;
    var s = screen();
    if (s && s.tela === 'home' && options.hidden && !$('skLangDlg')) openHow();
  }
  function whenReady() {
    if (document.querySelector('[data-sidekin-splash]')) window.addEventListener('sidekin:done', function () { setTimeout(firstRun, 350); }, {once: true});
    else setTimeout(firstRun, 350);
  }
  var tries = 0, waiting = setInterval(function () {
    if (window.miniTela || ++tries > 80) { clearInterval(waiting); if (window.miniTela) whenReady(); }
  }, 250);

  /* ---------- tecla Voltar ---------- */
  window.onAndroidBack = function () {
    if (active) return true;
    var X = window.SidekinExtras;
    if (X && X.isOpen()) { X.close(); return true; }
    var dlg = $('skLangDlg');
    if (dlg && dlg.open) { try { dlg.close(); } catch (_) { dlg.remove(); } return true; }
    var policy = $('privacy');
    if (policy && policy.open) return false;
    if (!how.hidden) { closeHow(); return true; }
    if (!options.hidden) { closeOptions(); return true; }
    var s = screen();
    if (s && s.pronto && s.tela === 'home' && android && X && X.canExit()) { X.exit(); return true; }
    return false;
  };
})();
