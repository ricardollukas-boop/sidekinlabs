/* Achados & Perdidos — "Valsinha da Estação", a small original 3/4 score. */
(() => {
  'use strict';
  let ac, out, band, room, waves, clock, sleep, next, step = 0;
  let enabled = true, score = true, started = false;
  let hostHidden = false, unavailable = false;
  const hidden = () => hostHidden || document.hidden;
  let lastLand = -Infinity, lastSpark = -Infinity, landing = 0;
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  const tempo = 60 / 100;
  let lastTouch = -Infinity, turn = 0;
  const touches = new Map();
  const effects = new Map();
  let lastRing = -Infinity, lastCloth = -Infinity, rewardUntil = 0;
  let isPaused = false, location = -1, ambience, soundTimer, ambientBeat = 0, lastPass = -Infinity;
  // Keep gameplay independent of an unsupported or torn-down Web Audio context.
  function optional(fn) {
    return (...args) => {
      if (unavailable) return;
      try { return fn(...args); }
      catch (err) {
        unavailable = true;
        clearTimeout(soundTimer);
        clearTimeout(sleep);
        clearInterval(clock);
        try { out?.disconnect(); ac?.close()?.catch(() => {}); } catch (_) {}
        ac = ambience = null;
        console.warn('Som indisponível nesta sessão.', err);
      }
    };
  }
  // Short felt-covered taps. Pre-render each variation once, with a rounded
  // onset and damped resonances, and play it dry, outside the music's echo.
  function softTap(t, low, level) {
    const gap = t - lastTouch;
    if (gap < 0.105) return;
    lastTouch = t;
    const index = (turn++ % 4) + (low ? 4 : 0);
    if (!touches.has(index)) {
      const f = [351, 323, 361, 339, 263, 246, 274, 255][index];
      const rate = ac.sampleRate;
      const b = ac.createBuffer(1, Math.ceil(rate * 0.111), rate);
      const x = b.getChannelData(0);
      const tau = Math.PI * 2;
      for (let j = 0; j < x.length; j++) {
        const u = j / rate;
        const rise = Math.sin(Math.min(1, u / 0.0048) * Math.PI / 2);
        const tail = Math.min(1, (x.length - 1 - j) / (rate * 0.016));
        const p = tau * f * u;
        const body = Math.sin(p) * Math.exp(-u * 68);
        const pad = Math.sin(p * 1.57) * Math.exp(-u * 108);
        const rim = Math.sin(p * 2.32) * Math.exp(-u * 165);
        const base = Math.sin(p * 0.61) * Math.exp(-u * 84);
        x[j] = rise * rise * tail * (body * 0.71 + pad * 0.32 + rim * 0.15 + base * 0.38);
      }
      touches.set(index, b);
    }
    const source = ac.createBufferSource(), gain = ac.createGain();
    source.buffer = touches.get(index);
    gain.gain.value = level * (gap < 0.22 ? 0.62 : 1);
    source.connect(gain);
    gain.connect(out);
    source.onended = () => { source.disconnect(); gain.disconnect(); };
    source.start(t);
  }

  function init() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    // A larger output buffer: no crackles or dropouts while the 3D scene renders.
    ac = new Audio({latencyHint: 'playback'});
    lastTouch = -Infinity;
    touches.clear();
    effects.clear();
    out = ac.createGain();
    out.gain.value = enabled ? 0.87 : 0;
    // Phone speakers cannot play deep bass; cutting it removes the muddy, distorted sound.
    const lowCut = ac.createBiquadFilter();
    lowCut.type = 'highpass';
    lowCut.frequency.value = 150;
    lowCut.Q.value = 0.6;
    // The mix was very quiet. Raise it, then a gentle compressor and a final limiter
    // keep it clean, so the phone volume does not have to be pushed to the top.
    const lift = ac.createGain();
    lift.gain.value = 2.6;
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 10; comp.ratio.value = 3;
    comp.attack.value = 0.004; comp.release.value = 0.18;
    const guard = ac.createDynamicsCompressor();
    guard.threshold.value = -3; guard.knee.value = 0; guard.ratio.value = 20;
    guard.attack.value = 0.001; guard.release.value = 0.1;
    out.connect(lowCut);
    lowCut.connect(lift);
    lift.connect(comp);
    comp.connect(guard);
    guard.connect(ac.destination);
    band = ac.createGain();
    band.gain.value = score ? 0.52 : 0;
    band.connect(out);
    // Small, soft early reflection. No noise generator or sustaining audio source.
    const wall = ac.createBiquadFilter(), delay = ac.createDelay(0.2);
    wall.type = 'lowpass';
    wall.frequency.value = 2200;
    room = ac.createGain();
    room.gain.value = 0.14;
    delay.delayTime.value = 0.102;
    band.connect(delay);
    delay.connect(wall);
    wall.connect(room);
    room.connect(out);
    waves = {};
    for (const [name, harmonics] of Object.entries({
      bass: [0, 1, 0.32, 0.15, 0.038],
      pluck: [0, 1, 0.33, 0.13, 0.09, 0.028, 0.014],
      felt: [0, 1, 0.19, 0.085, 0.016, 0.011],
      bell: [0, 1, 0.09, 0, 0.18, 0, 0, 0.03],
      chime: [0, 1, 0.185, 0.018, 0.05, 0.01],
      wind: [0, 1, 0.064, 0.12, 0, 0.024],
      engine: [0, 0.73, 1, 0.52, 0.19, 0.06, 0.17, 0.045],
      brass: [0, 1, 0.58, 0.36, 0.12, 0.053, 0.045, 0.018]
    })) {
      waves[name] = ac.createPeriodicWave(new Float32Array(harmonics.length), new Float32Array(harmonics));
    }
    next = ac.currentTime + 0.24;
  }

  // A separate envelope and finite lifetime for every note. Pitch slides are in semitones.
  function note(bus, time, pitch, length, level, instrument, slide = 0, attack = 0.006, hold = 0) {
    const osc = ac.createOscillator(), env = ac.createGain();
    const startAt = Math.max(time, ac.currentTime);
    const end = startAt + length;
    osc.setPeriodicWave(waves[instrument]);
    osc.frequency.setValueAtTime(hz(pitch), startAt);
    if (slide) osc.frequency.exponentialRampToValueAtTime(hz(pitch + slide), startAt + length * 0.68);
    env.gain.setValueAtTime(0, startAt);
    env.gain.linearRampToValueAtTime(level, startAt + attack);
    if (hold) env.gain.linearRampToValueAtTime(level * 0.76, startAt + attack + hold);
    env.gain.exponentialRampToValueAtTime(0.00008, end);
    env.gain.linearRampToValueAtTime(0, end + 0.01);
    osc.connect(env);
    env.connect(bus);
    osc.onended = () => { osc.disconnect(); env.disconnect(); };
    osc.start(startAt);
    osc.stop(end + 0.015);
  }

  // A distant PA behind the glass. Excite two shifting vowel resonances
  // with breaths of voiced pulses, then add short reflections in the hall.
  // Deliberately indistinct, with no speech engine, mic or background noise.
  function terminalVoice(data, rate) {
    // Start, duration, pitch contour, formants and stress of each syllable.
    const phrase = [
      [0,.11,176,189,670,1390,.6], [.13,.15,185,211,462,1850,.69], [.33,.27,216,184,590,1000,.97],
      [.79,.12,185,192,490,1380,.52], [.93,.18,193,207,753,1342,.82], [1.13,.11,182,174,375,1861,.58],
      [1.27,.12,186,178,395,940,.52], [1.47,.17,165,187,508,1220,.73], [1.64,.1,186,191,370,2160,.59],
      [1.77,.24,182,141,643,1380,.95], [2.02,.14,147,132,403,918,.47]
    ];
    for (const [start, duration, from, to, f1, f2, stress] of phrase) {
      for (let time = 0; time < duration;) {
        const x = time / duration, p = from + (to - from) * x + 2.3 * Math.sin(36 * time);
        const a = Math.round((start + time) * rate);
        const level = stress * Math.sin(Math.PI * x) ** .6;
        for (let j = 0; j < rate * .014; j++) {
          const dt = j / rate, angle = 6.283185 * dt * (.88 + .12 * Math.sin(Math.PI * x));
          data[a + j] += level * Math.min(1, dt * 940) * Math.exp(-390 * dt) *
            (Math.sin(angle * f1) + .37 * Math.sin(angle * f2));
        }
        time += 1 / p;
      }
    }
    const near = Math.floor(rate * .056), far = Math.floor(rate * .091);
    for (let j = 1; j < data.length; j++) {
      const echo = j > far ? (.34 * data[j - near] + .32 * data[j - far]) : 0;
      data[j] = (.55 * (data[j] + echo) + .45 * data[j - 1]) * Math.min(1, (data.length - 1 - j) / (rate * .03));
    }
  }

  // Short, dry physical sounds. Each impulse excites a few damped resonances.
  // Only cache the shapes actually heard, with no sustained hiss or audio loop.
  function foley(bus, t, kind, volume, speed = 1) {
    if (!effects.has(kind)) {
      const seconds = {zip: .32, wheels: .92, rails: .39, clap: 1.28, splash: 1.42, ball: .23,
        keys: .29, flask: .26, bottle: .18, case: .18, plush: .14, shell: .14, pa: 2.73,
        belt: .77, drawer: .46, trolley: .66, clasp: .21, pad: .145}[kind];
      const rate = Math.min(kind === 'pa' ? 12000 : 24000, ac.sampleRate);
      const sample = ac.createBuffer(1, Math.ceil(rate * seconds), rate);
      const data = sample.getChannelData(0);
      function hit(when, pitch, strength, decay, bend = 0, overtones = 1) {
        const a = Math.round(rate * when);
        const stop = Math.min(data.length, a + Math.ceil(6 * decay * rate));
        for (let i = a; i < stop; i++) {
          const dt = (i - a) / rate, x = dt / decay;
          const p = 2 * Math.PI * pitch * dt * (1 + bend * Math.min(x, 5));
          const edge = Math.min(1, dt * 750, (stop - 1 - i) / (rate * .004));
          data[i] += strength * edge * Math.exp(-x) * (Math.sin(p) + (overtones ?
            overtones * (.5 * Math.sin(1.62 * p) + .27 * Math.sin(2.78 * p) + .1 * Math.sin(4.13 * p)) : 0));
        }
      }
      switch (kind) {
        case 'pa':
          terminalVoice(data, rate);
          break;
        case 'keys':
          // Three staggered contacts with the ring. The high modes fade first.
          hit(0, 517, .49, .009);
          for (const [at, pitch, strength] of [[.002, 1437, .65], [.017, 1810, .48], [.059, 1219, .33]]) {
            hit(at, pitch, strength, .032, 0, 0);
            hit(at, pitch * 1.76, strength * .56, .013, 0, 0);
            hit(at + .004, pitch * .64, strength * .72, .041, 0, 0);
          }
          break;
        case 'flask':
          // Hollow insulated steel and a loose cap.
          hit(0, 355, .74, .018);
          hit(.001, 987, .40, .045, 0, 0);
          hit(.002, 1581, .21, .024, 0, 0);
          hit(.024, 648, .27, .012);
          break;
        case 'bottle':
          hit(0, 312, .8, .027, -.032);
          hit(.003, 612, .32, .014, -.026);
          hit(.026, 227, .34, .022, .021);
          break;
        case 'case':
          // Low padded body, followed by the latch coming to rest.
          hit(0, 143, .87, .029, -.014);
          hit(.004, 243, .63, .016);
          hit(.011, 115, .49, .019);
          hit(.039, 448, .19, .009);
          hit(.041, 861, .09, .008);
          break;
        case 'plush':
          hit(0, 162, .64, .023, -.02, .22);
          hit(.005, 211, .53, .021, -.014, .18);
          hit(.009, 271, .38, .013, -.027, .21);
          break;
        case 'shell':
          hit(0, 315, .81, .015, -.017);
          hit(.002, 523, .33, .018);
          hit(.013, 749, .16, .01);
          break;
        case 'belt':
          // Paired contacts of the rubber rollers slow down as the case settles.
          for (let k = 0; k < 8; k++) {
            const at = .056 * k + .0042 * k * k, u = k / 7;
            hit(at, 166 - 34 * u, .22 + .28 * Math.sin(u * Math.PI), .022);
            hit(at + .015, 291 - 55 * u, .15, .012);
          }
          hit(.641, 148, .83, .028, -.018);
          hit(.665, 361, .19, .013);
          break;
        case 'drawer':
          hit(0, 271, .58, .019);
          hit(.018, 513, .22, .01);
          for (let k = 0; k < 12; k++) {
            const v = k / 11;
            hit(.05 + .257 * v, 185 + 24 * Math.cos(k * 1.82),
              .072 + .09 * Math.sin(v * Math.PI), .017, -.014);
          }
          hit(.321, 176, .93, .024, -.01);
          hit(.325, 386, .38, .023);
          hit(.373, 221, .21, .014);
          break;
        case 'trolley':
          for (const [dt, level] of [[0, .3], [.092, .47], [.213, .64], [.372, .83]]) {
            hit(dt, 194, level, .02);
            hit(dt + .035, 285, level * .7, .012);
            hit(dt + .04, 682, level * .16, .014);
          }
          hit(.525, 143, .9, .023, -.012);
          hit(.531, 411, .31, .021);
          break;
        case 'clasp':
          hit(0, 492, .57, .013);
          hit(.012, 982, .25, .011);
          hit(.082, 286, .89, .018);
          hit(.087, 739, .45, .019);
          hit(.095, 1182, .15, .017);
          break;
        case 'pad':
          hit(0, 185, .94, .022, -.027);
          hit(.003, 329, .46, .014, -.022);
          hit(.052, 227, .17, .013);
          break;
        case 'zip':
          for (let k = 0; k < 27; k++) {
            const x = k / 27;
            hit(.012 + .26 * (1 - (1 - x) ** 1.45), 315 + 386 * x + 43 * Math.sin(k * 2.13),
              .25 + .44 * Math.sin(Math.PI * x), .004);
          }
          hit(.26, 219, .7, .012);
          hit(.277, 717, .26, .013);
          break;
        case 'wheels':
          for (let k = 0; k < 5; k++) {
            hit(k * .183, 189, .76 - k * .13, .023);
            hit(k * .183 + .045, 261, .48 - k * .074, .016);
          }
          break;
        case 'rails':
          for (const offset of [0, .132]) {
            hit(offset, 142, .95, .042);
            hit(offset + .008, 310, .32, .022);
          }
          break;
        case 'clap':
          for (let k = 0; k < 55; k++) {
            const x = k / 55;
            hit(x * 1.13 + .017 * (1 + Math.cos(9.57 * k)), 495 + 201 * Math.cos(k * 2),
              .29 * Math.sin(Math.PI * x), .009, -.022);
          }
          break;
        case 'splash':
          for (let k = 0; k < 18; k++) {
            const x = k / 18;
            hit(.92 * x + .069 * (1 + Math.sin(2.8 * k)), 377 + 171 * Math.cos(7.42 * k),
              .42 * Math.sin(Math.PI * x), .042, .06);
          }
          break;
        case 'ball':
          hit(0, 149, .86, .035, -.045);
          hit(.002, 428, .3, .012, -.036);
          break;
      }
      let peak = .01;
      for (let i = 0; i < data.length; i++) peak = Math.max(peak, Math.abs(data[i]));
      for (let i = 0; i < data.length; i++) data[i] /= peak;
      effects.set(kind, sample);
    }
    const source = ac.createBufferSource(), gain = ac.createGain();
    source.buffer = effects.get(kind);
    if (speed !== 1) source.playbackRate.value = speed;
    gain.gain.value = volume;
    source.connect(gain);
    gain.connect(bus);
    source.onended = () => { source.disconnect(); gain.disconnect(); };
    source.start(t);
  }

  // Body and accent have separate limits so a whole pile settling together
  // stays quiet, but a key ring can still be heard against a suitcase.
  const levels = {keys:.048, flask:.06, bottle:.065, ball:.08, case:.09, plush:.012, shell:.055, pad:.044};
  function material(u) {
    const id = u.id;
    if (id === 23 || id === 39) return 'keys';
    if (id === 37 || id === 69 || id === 114) return 'flask';
    if (id === 113 || id === 116) return 'bottle';
    if (u.sphere) return 'ball';
    if (u.soft) return 'plush';
    if (u.heavy) return 'case';
    if (u.wheels || [20, 29, 41, 43, 44, 60, 65, 66, 67, 91, 109, 110, 118, 120].includes(id)) return 'shell';
    return 'pad';
  }
  function impact(u, speed, other = null) {
    if (!enabled || hidden() || !ac || ac.state !== 'running' || !u || !(speed > .35)) return;
    const t = ac.currentTime + .004;
    const a = material(u), b = other && material(other);
    const kind = b === 'keys' || ((a === 'pad' || a === 'shell') &&
      (b === 'flask' || b === 'bottle' || b === 'ball')) ? b : a;
    const ring = kind === 'keys' || kind === 'flask';
    const gap = t - (ring ? lastRing : kind === 'plush' ? lastCloth : lastLand);
    if (gap < (ring ? .195 : kind === 'plush' ? .24 : kind === 'ball' ? .085 : .127)) return;
    if (ring) lastRing = t;
    else if (kind === 'plush') lastCloth = t;
    else lastLand = t;
    const body = kind === a ? u : other;
    const strength = Math.min(1, Math.pow(speed / 3.9, .61));
    const cushion = other && (u.soft || other.soft) && kind !== 'plush';
    const gain = levels[kind] * strength * (cushion ? .32 : 1) *
      (gap < .31 ? .72 : 1) * (t < rewardUntil ? .42 : 1);
    const jitter = ((++landing * .618034) % 1 - .5) * .10;
    const tune = 1 + jitter + .11 * (1 - (body.sz || 1)) + .06 * strength;
    foley(out, t, kind, gain, tune);
    // Only two rigid containers striking each other excite a second cavity.
    if ((a === 'bottle' || a === 'flask') && (b === 'bottle' || b === 'flask'))
      foley(out, t + .009, b, gain * .57, tune * .87);
  }

  // The scenery calls pass when the vehicle enters. The motor swells as it
  // gets closer and falls in pitch as it exits. Never free-run this effect.
  function pass(index, movement) {
    if (location !== index || index < 0 || index > 2 || !ambience || !enabled ||
        hidden() || !ac || ac.state !== 'running' || ac.currentTime - lastPass < 8) return;
    const t = ac.currentTime + .012;
    lastPass = t;
    const motor = (dt, pitch, duration, volume, slide, voice = 'engine') =>
      note(ambience, t + dt, pitch, duration, volume, voice, slide, duration * .405, duration * .137);
    if (index === 0 && movement === 'landing') {
      motor(0, 46.2, 5.67, .018, -7.1);
      motor(.18, 56.6, 5.12, .009, -6, 'wind');
      foley(ambience, t + 3.45, 'wheels', .012, .91);
    } else if (index === 0) {
      motor(0, 40.4, 5.6, .017, 4.3);
      motor(.32, 51.2, 5.1, .013, 5.1, 'wind');
      motor(.68, 72.6, 3.8, .0037, -3.7, 'wind');
    } else if (index === 1) {
      motor(0, 40.3, 3.3, .019, -4.5);
      motor(2.1, 35.8, 3.68, .011, -.3);
      foley(ambience, t + 2.68, 'wheels', .009, .84);
      motor(4.7, 36.2, 3.35, .018, 5.5);
      motor(4.94, 48, 3, .007, 3.5, 'wind');
    } else {
      // Rail joints spread out until the stop, then resume in reverse order.
      motor(0, 43.3, 4.05, .016, -4.9);
      motor(2.33, 72.2, 1.6, .005, -2.6, 'wind');
      motor(6.34, 39.1, 4.64, .017, 4.2);
      for (let k = 0; k < 6; k++) {
        const dt = .18 + .34 * k + .058 * k * k;
        const level = .006 + .016 * Math.sin(Math.PI * k / 5);
        foley(ambience, t + dt, 'rails', level, 1.11 - .06 * k);
        foley(ambience, t + 10.8 - dt * 1.11, 'rails', level, 1.14 - .06 * k);
      }
    }
  }

  function surroundings() {
    if (!ambience || !ac || !enabled || hidden()) return;
    if (ac.state !== 'running') { soundTimer = setTimeout(optional(surroundings), 1300); return; }
    const t = ac.currentTime + .012, second = ambientBeat++ % 2;
    const cue = (dt, pitch, len, volume, voice = 'wind', slide = 0, rise = .045, hold = .04) =>
      note(ambience, t + dt, pitch, len, volume, voice, slide, rise, hold);
    const strike = (dt, pitch, vol) => cue(dt, pitch, 1.06, vol, 'chime', 0, .011, .024);
    const gull = dt => {
      cue(dt, 81.2, .58, .009, 'wind', -5.8, .045, .118);
      cue(dt + .4, 79.6, .46, .006, 'wind', -3.7, .06, .1);
    };
    switch (location) {
      case 0: // Terminal announcement chime
        if (second) foley(ambience, t, 'wheels', .017);
        else { strike(0, 74, .015); strike(.32, 67, .018); }
        break;
      case 1: // A suitcase on the paving and the coach's boarding bell
        if (second) { strike(0, 71, .014); strike(.163, 71, .012); }
        else { foley(ambience, t, 'wheels', .022); foley(ambience, t + .91, 'wheels', .011); }
        break;
      case 2: // Distant platform whistle and station clock
        if (second) { strike(0, 59, .021); strike(.92, 59, .015); }
        else {
          cue(0, 66.9, .97, .012, 'wind', -.61, .081, .31);
          cue(.02, 71.9, .95, .006, 'wind', -.58, .081, .31);
        }
        break;
      case 3: // Cruise ship
        if (second) gull(.04);
        else {
          cue(0, 43, 2.13, .018, 'brass', -.36, .15, .59);
          cue(.02, 50.1, 2.02, .01, 'brass', -.38, .17, .53);
        }
        break;
      case 4: // Shop door and a distant cash register
        if (second) {
          foley(ambience, t, 'ball', .009);
          strike(.089, 83, .011);
        } else { strike(0, 79, .011); strike(.138, 74, .016); strike(.32, 71, .009); }
        break;
      case 5: // Fairground organ and bouncing balls
        if (second) [0, .4, .66, .83].forEach((x, i) => foley(ambience, t + x, 'ball', .023 - i * .005));
        else [67, 74, 71, 67].forEach((p, i) => cue(.3 * i, p, .5, .012, 'wind', 0, .055, .111));
        break;
      case 6: // Hotel reception
        if (second) foley(ambience, t, 'wheels', .017);
        else { strike(0, 82.9, .012); strike(.012, 83.1, .008); }
        break;
      case 7: // A kick, followed by applause in the stands
        foley(ambience, t, 'ball', .032);
        if (!second) foley(ambience, t + .58, 'clap', .023);
        else foley(ambience, t + .47, 'ball', .018);
        break;
      case 8: // Water lapping at the shore
        foley(ambience, t, 'splash', .019);
        if (second) gull(1.8);
        else foley(ambience, t + 1.52, 'splash', .012);
        break;
    }
    if (location <= 2 && second === +(location === 1)) {
      foley(ambience, t + .93, 'pa', .018, [1, .94, 1.04][location]);
    }
    soundTimer = setTimeout(optional(surroundings), location <= 2 ? 26000 : 15500 + 7100 * Math.random());
  }

  function updateScene() {
    if (!ac || !enabled || hidden() || isPaused || location < 0) {
      clearTimeout(soundTimer);
      if (ambience) { fade(ambience, 0); ambience = null; }
      return;
    }
    if (ambience) return;
    ambience = ac.createGain();
    ambience.connect(out);
    soundTimer = setTimeout(optional(surroundings), [8510, 10500, 13350][location] || 3850);
  }
  function pauseScene(paused) {
    if (isPaused === paused) return;
    isPaused = paused;
    updateScene();
  }
  function scene(index) {
    location = -1;
    updateScene();
    if (!Number.isInteger(index) || index < 0 || index > 8) return;
    location = index;
    ambientBeat = index === 1 ? 1 : 0;
    lastPass = -Infinity;
    updateScene();
  }

  // Bass, close voicing, melody in six slightly swung eighths per bar.
  const chords = {
    G: [43, 59, 62, 66], E: [40, 55, 59, 62], A: [45, 55, 60, 64], D: [38, 54, 60, 64],
    B: [47, 57, 63, 66], C: [36, 55, 59, 64], F: [42, 55, 59, 62], X: [45, 55, 61, 64],
    M: [36, 55, 60, 63], Y: [43, 53, 59, 62], H: [43, 55, 59, 64], Z: [38, 57, 60, 66]
  };
  const bars = [
    ['G', 71, 0, 0, 69, 67, 0], ['E', 66, 0, 67, 0, 0, 71],
    ['A', 72, 0, 71, 69, 0, 67], ['D', 66, 0, 0, 0, 62, 0],
    ['G', 67, 0, 0, 71, 74, 0], ['B', 75, 0, 0, 71, 69, 0],
    ['E', 67, 0, 64, 0, 0, 0], ['Y', 0, 0, 62, 0, 65, 0],
    ['C', 67, 0, 0, 64, 67, 0], ['M', 72, 0, 0, 70, 67, 0],
    ['G', 71, 0, 69, 67, 0, 64], ['E', 62, 0, 0, 0, 0, 0],
    ['X', 64, 0, 67, 0, 69, 0], ['D', 72, 0, 0, 69, 66, 0],
    ['H', 67, 0, 0, 0, 0, 0], ['Z', 0, 0, 0, 62, 66, 69],
    ['G', 71, 0, 74, 0, 69, 0], ['F', 67, 0, 0, 66, 62, 0],
    ['E', 64, 0, 0, 67, 71, 0], ['E', 0, 0, 0, 0, 0, 0],
    ['C', 72, 0, 71, 0, 67, 0], ['B', 66, 0, 69, 0, 63, 0],
    ['E', 64, 0, 0, 0, 0, 0], ['Y', 0, 0, 65, 0, 67, 71],
    ['C', 72, 0, 0, 0, 76, 0], ['M', 75, 0, 0, 72, 67, 0],
    ['G', 74, 0, 71, 0, 67, 0], ['E', 66, 0, 0, 64, 0, 0],
    ['A', 0, 64, 67, 0, 72, 0], ['D', 71, 0, 69, 0, 66, 0],
    ['H', 67, 0, 0, 0, 0, 0], ['D', 0, 0, 0, 0, 0, 69]
  ];
  function playStep(t) {
    const bar = bars[Math.floor(step / 6) % bars.length], beat = step % 6;
    const chord = chords[bar[0]], ending = (step / 6 | 0) % 8 === 7;
    if (beat === 0) {
      note(band, t, chord[0], 0.94, 0.134, 'bass', -0.08, 0.011);
    } else if (beat % 2 === 0 && !(ending && beat === 4)) {
      for (let i = 1; i <= 3; i++) {
        note(band, t + (i - 1) * 0.021, chord[i], beat === 2 ? 0.51 : 0.37,
          beat === 2 ? 0.041 : 0.031, 'pluck', 0, 0.009);
      }
    }
    const n = bar[beat + 1];
    if (n) {
      const short = beat < 5 && bar[beat + 2];
      note(band, t + 0.008, n, short ? 0.54 : 1.04, beat % 2 ? 0.075 : 0.096, 'felt', 0, 0.013, 0.027);
      if (beat === 0 && step % 24 === 0) note(band, t, n + 12, 0.84, 0.018, 'bell');
    }
    next = t + tempo * (beat % 2 ? 0.429 : 0.571);
    step = (step + 1) % (6 * bars.length);
  }
  function tick() {
    if (!ac || !enabled || !score || hidden() || ac.state !== 'running') return;
    const now = ac.currentTime;
    // Schedule well ahead, so a busy frame on the phone never leaves a gap in the music.
    if (next < now - 0.04) next = now + 0.04;
    while (next < now + 0.6) playStep(next);
  }
  function fade(g, value) {
    g.gain.cancelScheduledValues(ac.currentTime);
    g.gain.setTargetAtTime(value, ac.currentTime, 0.018);
  }
  function sync() {
    clearTimeout(sleep);
    clearInterval(clock);
    if (!ac) return;
    updateScene();
    const live = enabled && !hidden();
    fade(band, score ? 0.52 : 0);
    fade(out, live ? 0.87 : 0);
    if (!live) {
      sleep = setTimeout(optional(() => {
        if ((!enabled || hidden()) && ac.state === 'running') ac.suspend().catch(() => {});
      }), 105);
      return;
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
    if (score) {
      tick();
      clock = setInterval(optional(tick), 105);
    }
  }
  function start() {
    started = true;
    if (!enabled || hidden() || (ac && ac.state === 'running')) return;
    if (!ac) init();
    sync();
  }
  function set(on) {
    enabled = !!on;
    if (!ac && enabled && started) start();
    else sync();
  }
  function music(on) {
    if (score === !!on) return;
    score = !!on;
    sync();
  }
  function fx(name, combo = 1) {
    if (!enabled || hidden()) return;
    if (!ac || ac.state !== 'running') start();
    if (!ac) return;
    const t = ac.currentTime + 0.006;
    function n(pitch, dt, duration, volume, voice = 'felt', slide = 0, rise, sustain) {
      note(out, t + dt, pitch, duration, volume, voice, slide, rise, sustain);
    }
    function roll(ns, gap, vol, voice = 'bell', dt = 0) {
      ns.forEach((p, i) => n(p, dt + i * gap, 0.38 + 0.047 * i, vol * (1 - 0.045 * i), voice));
    }
    switch (name) {
      case 'belt':
        foley(out, t, 'belt', .054);
        break;
      case 'drawer':
        foley(out, t, 'drawer', .067);
        break;
      case 'wheels':
        foley(out, t, 'trolley', .056);
        break;
      case 'clasp':
        foley(out, t, 'clasp', .062);
        break;
      case 'settle': {
        // Only a faint contact from a cluster, below the reward and room tone.
        if(t-lastLand<.155)return;
        lastLand=t;
        foley(out,t,'pad',.037*combo,1.22-.53*combo);
        break;
      }
      case 'land': {
        // Group rapid collisions into a few quiet, irregular thuds.
        const gap = t - lastLand;
        if (gap < .119) return;
        lastLand = t;
        const speed = [1, .84, 1.13, .92, 1.04][landing++ % 5];
        foley(out, t, 'pad', gap < .23 ? .032 : .051, speed);
        break;
      }
      case 'auto':
        // A soft lift from the reserve, below the main reward melody.
        n(55, 0, .21, .065, 'felt', 3, .014);
        n(62, .056, .245, .056, 'pluck', 0, .011);
        break;
      case 'sparkle':
        // Complete the G chord at the moment the piece reaches the customer.
        if (t - lastSpark < .29) return;
        lastSpark = t;
        n(83, 0, .50, .046, 'chime', 0, .012, .016);
        n(86, .051, .54, .032, 'bell', 0, .016, .009);
        break;
      case 'zip':
        foley(out, t, 'zip', .067);
        break;
      case 'medal':
        n(74, 0, .34, .072, 'felt');
        n(79, .084, .49, .075, 'chime');
        n(86, .16, .74, .077, 'chime', 0, .014, .025);
        n(74, .17, .58, .049, 'wind');
        break;
      case 'promotion':
        roll([62, 67, 71, 74], .115, .082, 'pluck');
        n(55, .53, .95, .073, 'bass');
        n(71, .54, .77, .05, 'wind', 0, .032, .085);
        n(79, .54, .94, .093, 'chime', 0, .016, .083);
        n(86, .67, .72, .04, 'bell');
        break;
      case 'click': n(73, 0, 0.094, 0.14, 'pluck', -6); break;
      case 'found':
        // Accentuate the handover. The top note lands with the 240 ms sparkle.
        rewardUntil = t + .56;
        if (score) {
          band.gain.cancelScheduledValues(t);
          band.gain.setTargetAtTime(0.205, t, 0.014);
          band.gain.setTargetAtTime(0.52, t + 0.35, 0.103);
        }
        n(71, 0,     0.29,  0.119, 'chime', 0, 0.007, 0.014);
        n(74, 0.101, 0.32,  0.115, 'chime', 0, 0.007, 0.014);
        n(79, 0.234, 0.50,  0.130, 'chime', 0, 0.008, 0.023);
        n(67, 0.234, 0.385, 0.064, 'felt',  0, 0.008, 0.013);
        n(91, 0.253, 0.25,  0.016, 'felt',  0, 0.009);
        if (combo >= 2) n([81,83,86][Math.min(combo-2,2)], 0.352, 0.39, 0.070, 'chime', 0, 0.01, 0.019);
        break;
      case 'inspect': softTap(t, false, 0.047); break;
      case 'pick':
      case 'undo': softTap(t, false, 0.065); break;
      case 'full':
      case 'miss': softTap(t, true, 0.054); break;
      case 'hint': roll([71, 78, 81, 86], 0.097, 0.096); break;
      case 'key': roll([71, 74], 0.069, 0.064, 'felt'); break;
      case 'unlock': softTap(t, true, 0.068);
        roll([62, 67, 71], 0.075, 0.067, 'felt', 0.074); break;
      case 'star': roll([79, 86], 0.07, 0.12); break;
      case 'depart':
        // Two tuned steam whistle calls at the platform.
        [0, 0.38].forEach((dt, i) => {
          n(66.8, dt, i ? 1.06 : 0.4, 0.091, 'wind', i ? -0.6 : 0.62, 0.064, i ? 0.41 : 0.08);
          n(71.9, dt, i ? 1.02 : 0.37, 0.052, 'wind', i ? -0.5 : 0.6, 0.07, i ? 0.36 : 0.07);
        });
        break;
      case 'win':
        roll([67, 71, 74, 79, 83, 86], 0.112, 0.139, 'felt');
        roll([71, 74, 79], 0.042, 0.095, 'bell', 0.94);
        n(55, 0.94, 1.29, 0.123, 'bass'); break;
      case 'page': n(60, 0, 0.1, 0.125, 'felt', 5); n(72, 0.06, 0.18, 0.121, 'pluck', 2); break;
    }
  }
  function background(value) {
    hostHidden = !!value;
    sync();
  }
  document.addEventListener('visibilitychange', optional(sync));
  window.Som = Object.freeze({
    start: optional(start), set: optional(set), music: optional(music), fx: optional(fx),
    pauseScene: optional(pauseScene), scene: optional(scene), pass: optional(pass), impact: optional(impact), background: optional(background)
  });
})();
