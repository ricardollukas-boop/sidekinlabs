/* Sidekin Labs · /try/
   Fluxo de cada jogo: comercial real com som (~20 s) -> 20 s do jogo de verdade -> tela com o botão de baixar.
   Jogos em games.js (window.SK_TRY_GAMES). Idiomas: pt, en, es. */
(function () {
  'use strict';
  var PLAY_SECONDS = 20, GAMES = window.SK_TRY_GAMES || [], MORE = window.SK_TRY_MORE || [];
  var $ = function (id) { return document.getElementById(id); };
  var qs = new URLSearchParams(location.search);

  var T = {
    en: { moreH: 'More games on Google Play', getShort: 'Get', h1: 'Watch. Play 20 seconds. Download free.', lead: 'Every game here is the real one: a short trailer with sound, then you play it right in your browser.',
      foot: 'Games by Sidekin Labs. Free on Google Play for Android.', start: 'Watch and play', startNote: 'Sound on. 20-second trailer, then 20 seconds to play.',
      skip: 'Skip', sound: 'Tap for sound', turn: 'Your turn!', loading: 'Loading the game…', get: 'Download free on Google Play',
      ios: 'This game is for Android phones.', again: 'Play again', moreGames: 'More games', title: 'Sidekin Labs · Watch, play, download', sec: 's' },
    pt: { moreH: 'Mais jogos na Google Play', getShort: 'Baixar', h1: 'Assista. Jogue 20 segundos. Baixe grátis.', lead: 'Aqui é o jogo de verdade: um comercial curto com som e depois você joga direto no navegador.',
      foot: 'Jogos da Sidekin Labs. Grátis na Google Play, para Android.', start: 'Assistir e jogar', startNote: 'Com som. 20 segundos de comercial e 20 segundos para jogar.',
      skip: 'Pular', sound: 'Toque para ligar o som', turn: 'Sua vez!', loading: 'Carregando o jogo…', get: 'Baixar grátis na Google Play',
      ios: 'Este jogo é para celulares Android.', again: 'Jogar de novo', moreGames: 'Mais jogos', title: 'Sidekin Labs · Assista, jogue, baixe', sec: 's' },
    es: { moreH: 'Más juegos en Google Play', getShort: 'Descargar', h1: 'Mira. Juega 20 segundos. Descarga gratis.', lead: 'Aquí está el juego real: un tráiler corto con sonido y luego juegas directo en el navegador.',
      foot: 'Juegos de Sidekin Labs. Gratis en Google Play, para Android.', start: 'Ver y jugar', startNote: 'Con sonido. 20 segundos de tráiler y 20 segundos para jugar.',
      skip: 'Saltar', sound: 'Toca para activar el sonido', turn: '¡Tu turno!', loading: 'Cargando el juego…', get: 'Descargar gratis en Google Play',
      ios: 'Este juego es para teléfonos Android.', again: 'Jugar otra vez', moreGames: 'Más juegos', title: 'Sidekin Labs · Mira, juega, descarga', sec: 's' }
  };

  /* ---------- idioma ---------- */
  function pickLang() {
    var l = qs.get('lang');
    if (!l) { try { l = localStorage.getItem('sk_try_lang'); } catch (e) {} }
    if (!l) l = (navigator.languages && navigator.languages[0]) || navigator.language || 'en';
    l = String(l).slice(0, 2).toLowerCase();
    return l === 'pt' || l === 'es' ? l : 'en';
  }
  var lang = pickLang();
  function setLang(l, keep) {
    lang = l; document.documentElement.lang = l; document.title = T[l].title;
    if (keep) { try { localStorage.setItem('sk_try_lang', l); } catch (e) {} }
    document.querySelectorAll('[data-t]').forEach(function (e) { e.textContent = T[l][e.getAttribute('data-t')]; });
    document.querySelectorAll('.langs button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === l)); });
    renderGrid();
  }

  /* ---------- vitrine ---------- */
  function renderGrid() {
    var grid = $('grid'); grid.textContent = '';
    GAMES.forEach(function (g) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'game-card';
      var shot = new Image(); shot.className = 'shot'; shot.src = g.poster; shot.alt = ''; shot.loading = 'lazy';
      var play = document.createElement('i'); play.className = 'play';
      var meta = document.createElement('div'); meta.className = 'meta';
      var ic = new Image(40, 40); ic.src = g.icon; ic.alt = '';
      var tx = document.createElement('div'), nm = document.createElement('b'), tg = document.createElement('span');
      nm.textContent = g.name[lang]; tg.textContent = g.tag[lang]; tx.appendChild(nm); tx.appendChild(tg);
      meta.appendChild(ic); meta.appendChild(tx); b.appendChild(shot); b.appendChild(play); b.appendChild(meta);
      b.addEventListener('click', function () { openGame(g, true); });
      grid.appendChild(b);
    });
    var more = $('more'); more.textContent = ''; $('moreH').hidden = !MORE.length;
    MORE.forEach(function (g) {
      var a = document.createElement('a'); a.className = 'store-card'; a.target = '_blank'; a.rel = 'noopener'; a.href = storeUrl(g);
      var ic = new Image(52, 52); ic.src = g.icon; ic.alt = ''; ic.loading = 'lazy';
      var tx = document.createElement('div'), nm = document.createElement('b'), tg = document.createElement('span'), go = document.createElement('i');
      nm.textContent = g.name[lang]; tg.textContent = g.tag[lang]; go.textContent = T[lang].getShort; tx.appendChild(nm); tx.appendChild(tg);
      a.appendChild(ic); a.appendChild(tx); a.appendChild(go); more.appendChild(a);
    });
  }

  /* ---------- player ---------- */
  var cur = null, phase = 'hub', capIdx = -1, ready = false, wantStart = false;
  var timer = { left: 0, last: 0, on: false, raf: 0, armT: 0 };
  var ad = $('ad'), frame = $('game');

  function show(id, on) { $(id).hidden = !on; }
  function storeUrl(g) {
    var src = (qs.get('utm_source') || 'sidekinlabs').replace(/[^a-z0-9_-]/gi, '').slice(0, 24) || 'sidekinlabs';
    return 'https://play.google.com/store/apps/details?id=' + g.pkg + '&referrer=' + encodeURIComponent('utm_source=' + src + '&utm_medium=try');
  }
  function gameWin() { try { return frame.contentWindow && frame.contentWindow.SK_TRY ? frame.contentWindow : null; } catch (e) { return null; } }

  function openGame(g, fromTap) {
    cur = g; phase = 'start'; ready = false; wantStart = false; capIdx = -1;
    $('pIcon').src = $('sIcon').src = $('eIcon').src = g.icon;
    $('pName').textContent = $('sName').textContent = $('eName').textContent = g.name[lang];
    $('sTag').textContent = g.tag[lang]; $('tHow').textContent = (g.how && g.how[lang]) || ''; show('tHow', !!(g.how && g.how[lang])); $('eMore').textContent = g.more[lang];
    $('sGo').innerHTML = '<i class="tri"></i>'; $('sGo').appendChild(document.createTextNode(T[lang].start));
    $('skip').textContent = T[lang].skip + ' ›'; $('sound').textContent = '🔊 ' + T[lang].sound;
    $('eGet').textContent = T[lang].get; $('eGet').href = storeUrl(g);
    show('eIos', /iPhone|iPad|iPod/i.test(navigator.userAgent));
    $('start').style.setProperty('--poster', 'url("' + g.poster + '")'); $('stage').style.setProperty('--poster', 'url("' + g.poster + '")');
    frame.title = g.name[lang];
    ['ad', 'game', 'prog', 'cap', 'skip', 'sound', 'turn', 'load', 'end', 'pill'].forEach(function (id) { show(id, false); });
    ad.src = g.video.replace('{lang}', lang); ad.poster = g.poster; ad.load();
    show('start', !fromTap);
    document.body.style.overflow = 'hidden';
    $('hub').setAttribute('inert', ''); show('player', true);
    if (qs.get('g') !== g.id) { var u = new URL(location.href); u.searchParams.set('g', g.id); history.pushState({ g: g.id }, '', u); qs = u.searchParams; }
    if (fromTap) startAd(); else $('sGo').focus();
  }

  function closePlayer(fromPop) {
    stopTimer(); phase = 'hub';
    try { ad.pause(); } catch (e) {} ad.removeAttribute('src'); ad.load();
    var w = gameWin(); if (w) { try { w.SK_TRY.stop(); } catch (e) {} }
    frame.removeAttribute('src'); show('game', false); ready = false;
    show('player', false); $('hub').removeAttribute('inert'); document.body.style.overflow = '';
    if (!fromPop) { var u = new URL(location.href); u.searchParams.delete('g'); history.replaceState({}, '', u); qs = u.searchParams; }
    cur = null;
  }

  /* --- comercial --- */
  function startAd() {
    phase = 'ad'; show('start', false); show('end', false); show('ad', true); show('prog', true); show('cap', true); show('skip', true);
    $('prog').firstElementChild.style.width = '0'; fitAd();
    ad.muted = false; ad.currentTime = 0;
    var p = ad.play();
    if (p && p.catch) p.catch(function () {
      /* o navegador não deixou tocar com som sem um toque: toca mudo e mostra o botão de som */
      ad.muted = true; show('sound', true);
      var q = ad.play(); if (q && q.catch) q.catch(function () { show('start', true); show('ad', false); phase = 'start'; });
    });
  }
  function loadGame() {
    if (!cur || frame.getAttribute('src')) return;
    show('game', true);
    frame.src = cur.game + '?try=1&lang=' + lang;
  }
  ad.addEventListener('timeupdate', function () {
    if (phase !== 'ad' || !cur) return;
    var d = ad.duration || 20, t = ad.currentTime;
    $('prog').firstElementChild.style.width = Math.min(100, t / d * 100) + '%';
    var caps = cur.caps[lang], i = -1;
    for (var k = 0; k < caps.length; k++) if (t >= caps[k][0]) i = k;
    if (i !== capIdx && i >= 0) { capIdx = i; var c = $('cap'); c.textContent = caps[i][1]; c.classList.remove('in'); void c.offsetWidth; c.classList.add('in'); }
    if (t > d - 6) loadGame(); /* o jogo começa a carregar no fim do comercial, para não pesar o vídeo */
  });
  function fitAd() {
    var r = $('stage').getBoundingClientRect(); if (!r.height || !ad.videoWidth) return;
    var k = (r.width / r.height) / (ad.videoWidth / ad.videoHeight);
    ad.classList.toggle('fill', k > 0.93 && k < 1.08);
  }
  ad.addEventListener('loadedmetadata', fitAd); window.addEventListener('resize', fitAd);
  ad.addEventListener('ended', function () { if (phase === 'ad') startPlay(); });
  ad.addEventListener('error', function () { if (phase === 'ad') startPlay(); });
  $('skip').addEventListener('click', function () { if (phase === 'ad') startPlay(); });
  $('sound').addEventListener('click', function () { ad.muted = false; show('sound', false); var p = ad.play(); if (p && p.catch) p.catch(function () {}); });
  $('sGo').addEventListener('click', startAd);

  /* --- 20 s de jogo --- */
  function startPlay() {
    phase = 'play';
    try { ad.pause(); } catch (e) {}
    ['ad', 'prog', 'cap', 'skip', 'sound', 'end'].forEach(function (id) { show(id, false); });
    loadGame();
    timer.left = PLAY_SECONDS; paintPill(); show('pill', true);
    if (ready && gameWin()) beginGame(); else { wantStart = true; show('load', true); }
  }
  function beginGame() {
    var w = gameWin(); if (!w) return;
    wantStart = false; show('load', false);
    var t = $('turn'); show('turn', false); void t.offsetWidth; show('turn', true);
    setTimeout(function () { show('turn', false); }, 1950);
    try { w.SK_TRY.start(); } catch (e) {}
    try { frame.focus(); w.focus(); } catch (e) {}
    /* o relógio começa no primeiro toque (ou depois de 3 s) */
    var go = function () { if (phase === 'play' && !timer.on) runTimer(); };
    try { w.addEventListener('pointerdown', go, { capture: true, once: true }); w.addEventListener('keydown', go, { capture: true, once: true }); } catch (e) {}
    clearTimeout(timer.armT); timer.armT = setTimeout(go, 3000);
  }
  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin || !e.data || e.data.sk !== 'try-ready') return;
    ready = true;
    if (wantStart && phase === 'play') beginGame();
  });
  function paintPill() { var s = Math.max(0, Math.ceil(timer.left)); var p = $('pill'); p.textContent = '⏱ ' + s + T[lang].sec; p.classList.toggle('hot', s <= 5); }
  function runTimer() {
    timer.on = true; timer.last = performance.now();
    var tick = function (now) {
      if (!timer.on) return;
      if (!document.hidden) timer.left -= Math.min(0.25, (now - timer.last) / 1000);
      timer.last = now; paintPill();
      if (timer.left <= 0) { endPlay(); return; }
      timer.raf = requestAnimationFrame(tick);
    };
    timer.raf = requestAnimationFrame(tick);
  }
  function stopTimer() { timer.on = false; cancelAnimationFrame(timer.raf); clearTimeout(timer.armT); }

  /* --- tela final --- */
  function endPlay() {
    stopTimer(); phase = 'end';
    var w = gameWin(); if (w) { try { w.SK_TRY.stop(); } catch (e) {} }
    show('pill', false); show('turn', false); show('end', true);
    $('eGet').focus({ preventScroll: true });
  }
  $('eAgain').addEventListener('click', function () {
    /* jogar de novo: recarrega o jogo do zero */
    if (phase !== 'end' || !cur) return;
    show('end', false); phase = 'play'; timer.left = PLAY_SECONDS; paintPill(); show('pill', true);
    ready = false; wantStart = true; show('load', true);
    frame.src = cur.game + '?try=1&lang=' + lang + '&r=' + Date.now();
  });
  $('eMoreGames').addEventListener('click', function () { closePlayer(false); });
  $('back').addEventListener('click', function () { closePlayer(false); });
  window.addEventListener('popstate', function () {
    var id = new URLSearchParams(location.search).get('g'); qs = new URLSearchParams(location.search);
    if (!id && cur) closePlayer(true);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cur && phase !== 'play') closePlayer(false); });

  /* ---------- início ---------- */
  document.querySelectorAll('.langs button').forEach(function (b) { b.addEventListener('click', function () { setLang(b.getAttribute('data-lang'), true); }); });
  setLang(lang, false);
  var first = qs.get('g') && GAMES.filter(function (g) { return g.id === qs.get('g'); })[0];
  if (first) openGame(first, false);
})();
