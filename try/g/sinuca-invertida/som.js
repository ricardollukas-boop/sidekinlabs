// Sinuca Invertida • colisões gravadas, efeitos de pontuação sintetizados.
(() => {
  'use strict';
  const SR = 32000, TAU = 2 * Math.PI;
  let ac, bus, limiter, muted = false, unlocking = false;
  const cache = new Map(), active = new Set();
  const last = Object.create(null), index = Object.create(null);
  const clamp = (v,d=0) => Number.isFinite(v) ? Math.min(1, Math.max(0,v)) : d;
  const size = {victory:1.95,gold:1.03,bonus:.76,lose:1.12,tap:.14};

  function render(key, variant) {
    // A gravação de cada impacto já inclui sua resposta acústica natural.
    if(key==='hit')return Tacadas(variant);
    if(key==='rail')return Tacadas(9);
    if(key==='pocket')return Quedas(variant);
    let seed = 15245 + variant * 9871 + key.charCodeAt(0) * 637;
    function rand() {
      seed = (Math.imul(1664525,seed)+1013904223)>>>0;
      return seed/4294967296;
    }
    const r = () => rand() * 2 - 1;
    const n = Math.ceil(SR * size[key]);
    const dry = new Float32Array(n);
    const out = new Float32Array(n);

    // Osciladores amortecidos. O primeiro ciclo também sobe suavemente.
    function mode(t, hz, level, decay, rise=.00009) {
      const begin = Math.round(t*SR), end = Math.min(n, begin+Math.ceil(SR*decay*7.8));
      const w = TAU*hz/SR, c = Math.cos(w), s = Math.sin(w);
      const tail = Math.exp(-1/(decay*SR)), start = Math.exp(-1/(rise*SR));
      let a = 1, y = 0, x = level;
      for (let i=begin;i<end;i++) {
        dry[i] += y*(1-a);
        a *= start;
        const nx = x*c-y*s;
        y = (x*s+y*c)*tail;
        x = nx*tail;
      }
    }
    // Textura do contato: impulso de banda limitada, duração em milissegundos.
    function contact(t, amp, low, high, decay) {
      const begin=Math.round(t*SR), end=Math.min(n,begin+Math.ceil(7*SR*decay));
      let a=0,b=0,d=0,g=amp;
      const hi=1-Math.exp(-TAU*high/SR),lo=1-Math.exp(-TAU*low/SR);
      const f=Math.exp(-1/(SR*decay));
      for (let i=begin;i<end;i++) {
        a += hi*(r()-a);
        b += hi*(a-b);
        d += lo*(b-d);
        dry[i] += g*(b-d);
        g *= f;
      }
    }
    function slab(t,p,k) {
      mode(t,159*k,p*.3,.018,.001);
      mode(t,308*k,p*.29,.009,.0006);
      mode(t,532*k,-p*.23,.009,.00033);
      mode(t,734*k,p*.18,.0051);
      mode(t,1258*k,p*.11,.0027);
      contact(t,p*2.24,180,2000,.0075);
    }
    function chime(t,hz,amp,decay) {
      mode(t,hz,amp,decay,.0027);
      mode(t,hz*1.003,amp*.25,decay*.94,.002);
      mode(t,hz*2.014,amp*.18,decay*.33,.00095);
      mode(t,hz*3.982,amp*.094,decay*.14,.00034);
      mode(t,hz*5.33,amp*.035,decay*.093,.00042);
    }

    let peak = .8, room = 1.27;
    const k = 1+r()*.038;
    switch (key) {
      case 'victory':
        [293.66,440,587.33,739.99,880].forEach((f,i)=>{
          chime(i*.105+.01,f,.53,i===4?.32:.14);
          mode(.02+i*.105,f/2,.27,.21,.008);
        });
        chime(.61,1174.66,.39,.34);
        mode(.44,146.83,.31,.27,.025);
        peak=.27; room=.72;
        break;
      case 'gold':
        chime(.028,587.33,.7,.145);
        chime(.124,880,.64,.159);
        chime(.208,1174.66,.43,.134);
        mode(.028,293.665,.34,.129,.004);
        peak=.29; room=.55;
        break;
      case 'bonus':
        chime(.015,440,.72,.086);
        chime(.11,659.255,.55,.115);
        mode(.028,220,.35,.115,.005);
        peak=.25; room=.56;
        break;
      case 'lose':
        mode(.035,146.83,.8,.197,.008);
        mode(.033,293.665,.48,.15,.005);
        mode(.036,440.5,.22,.084,.002);
        mode(.225,110,.97,.205,.008);
        mode(.226,220,.68,.15,.006);
        mode(.228,330.38,.25,.111,.003);
        mode(.231,440.3,.17,.076,.002);
        slab(.222,.38,.68);
        peak=.39; room=.56;
        break;
      case 'tap':
        slab(0,.52,1.52);
        mode(.0001,952,.42,.004);
        peak=.24; room=.5;
    }
    out.set(dry);
    // Primeiras reflexões do salão e cauda difusa curta, sem ruído contínuo.
    const wall = [.0047,.0082,.0111,.0151,.0218,.0274];
    const damp = [.17,-.12,.09,-.072,.055,.042];
    const stop = n;
    for (let m=0;m<(n>19500?6:23);m++) {
      const sec=m<6?wall[m]:.032+(m-6+rand())*.0057;
      const off=Math.floor(sec*SR);
      const amp=room*(m<6?damp[m]:.083*r()*Math.exp(-sec*19));
      const a=.79/(1+sec*22);
      let lp=0;
      for (let i=0,end=Math.min(stop,n-off);i<end;i++) {
        lp+=a*(dry[i]-lp);
        out[i+off]+=lp*amp;
      }
    }
    let max=1e-6;
    for (let i=0;i<n;i++) max=Math.max(max,Math.abs(out[i]));
    const scale=peak/max;
    for (let i=0;i<n;i++) out[i]*=scale*Math.min(1,(n-i-1)/450,i/3);
    return out;
  }
  const prepared = new Map();
  // A preparação não abre o dispositivo de áudio nem precisa do primeiro toque.
  // Só prepara um timbre por folga do navegador.
  const queue = ['tap0', 'hit4', 'rail0', 'hit0', 'pocket0', 'gold0',
    'hit7', 'hit1', 'bonus0', 'lose0', 'pocket1', 'hit2', 'hit5', 'hit6',
    'hit3', 'hit8', 'pocket2', 'pocket3', 'victory0'];
  function warm() {
    const id = queue.shift();
    if (!id) return;
    if (!cache.has(id)) prepared.set(id,render(id.slice(0,-1),Number(id.slice(-1))));
    if (queue.length) defer();
  }
  function defer() {
    if (window.requestIdleCallback) window.requestIdleCallback(warm,{timeout:240});
    else setTimeout(warm,42);
  }
  defer();
  function sample(key,v) {
    const id=key+v;
    if (!cache.has(id)) {
      const data = prepared.get(id) || render(key,v);
      const buffer = ac.createBuffer(1,data.length,SR);
      buffer.getChannelData(0).set(data);
      prepared.delete(id);
      cache.set(id,buffer);
    }
    return cache.get(id);
  }
  function init() {
    if (muted || document.hidden) return;
    try {
      if (!ac || ac.state==='closed') {
        const Context=window.AudioContext || window.webkitAudioContext;
        if (!Context) return;
        ac=new Context({latencyHint:'interactive'});
        bus=ac.createGain();
        limiter=ac.createDynamicsCompressor();
        limiter.threshold.value=-7;
        limiter.knee.value=7;
        limiter.ratio.value=9;
        limiter.attack.value=.0018;
        limiter.release.value=.085;
        bus.gain.value=.91;
        bus.connect(limiter);
        limiter.connect(ac.destination);
        const unlock=ac.createBufferSource();
        unlock.buffer=ac.createBuffer(1,1,ac.sampleRate);
        unlock.connect(bus); unlock.start(0);
        Object.keys(last).forEach(k=>delete last[k]);
        cache.clear(); active.clear();
      }
      if (ac.state!=='running' && !unlocking) {
        unlocking=true;
        Promise.resolve(ac.resume()).catch(()=>{}).finally(()=>{unlocking=false;});
      }
    } catch {unlocking=false;}
  }
  function sleep(){
    if(!ac||ac.state==='closed')return;
    // Interrompa inclusive os sons agendados para depois da queda.
    for(const source of active)try{source.stop()}catch{}
    active.clear();
    for(const k of Object.keys(last))delete last[k];
    if(ac.state==='running')try{ac.suspend().catch(()=>{})}catch{}
  }
  function mute(value) {
    muted=!!value;
    if (!muted) init();
    if (!ac || !bus) return;
    try {
      const now=ac.currentTime;
      bus.gain.cancelScheduledValues(now);
      bus.gain.setTargetAtTime(muted?0:.91, now, .005);
      if (muted) for (const s of active) s.stop(now+.025);
    } catch {}
  }

  function play(key,x,p=1) {
    if (muted || document.hidden || !ac || (ac.state!=='running' && !unlocking)) return;
    try {
      const now=ac.currentTime;
      const hit=key==='hit', rail=key==='rail', impact=hit||rail;
      p=clamp(p);
      if(active.size>=16)return;
      let take=0,level=1,speed=1,offset=0;
      if(impact){
        // No celular, vários transientes juntos cobrem o ataque do próximo.
        const since=now-(last.impact??-1);
        if(active.size>=8 || p<(hit ? .18:.27))return;
        if(now-(last[key]??-1)<(hit ? .061:.105))return;
        if(since<(hit ? .027:.064) || (since<.111 && p<.42))return;
        last.impact=now;
        if(hit){
          const set=p<.46?0:p<.77?1:2;
          const group='impact'+set;
          const i=index[group]===undefined?Math.floor(Math.random()*3)
            :(index[group]+1+Math.floor(Math.random()*2))%3;
          index[group]=i;
          take=set*3+i;
          level=.16+1.10*Math.pow(p,1.08);
          speed=.974+.029*p+(Math.random()-.5)*.029;
        }else{
          level=.07+.365*Math.pow(p,1.27);
          speed=.96+.048*p+(Math.random()-.5)*.055;
        }
        if(since<.125)level*=hit ? .84:.71;
      }else{
        if(now-(last[key]??-1)<(key==='pocket' ? .04:.085))return;
        if(key==='pocket'){
          // O primeiro contato ocorre quando a bola cruza o aro, antes do fundo.
          const lastTake=index[key];
          const range=p<.44?[0,1]:p<.76?[0,1,2,3]:[1,2,3];
          const choices=range.filter(i=>i!==lastTake);
          take=choices[Math.floor(Math.random()*choices.length)];
          index[key]=take;
          speed=.984+Math.random()*.022+.008*p;
          level=.96+.20*p;
          offset=.084-.029*p;
        }else if(key==='gold'||key==='bonus'||key==='lose'){
          offset=key==='bonus' ? .195:.156;
          level=key==='lose' ? .75:.65;
        }
      }
      last[key]=now;
      const src=ac.createBufferSource();
      src.buffer=sample(key,take);
      const vol=ac.createGain();
      vol.gain.value=level;
      src.playbackRate.value=speed;
      src.connect(vol);
      let pan;
      if (ac.createStereoPanner && x!==undefined) {
        pan=ac.createStereoPanner();
        pan.pan.value=(clamp(x,.5)-.5)*.94;
        vol.connect(pan); pan.connect(bus);
      } else vol.connect(bus);
      src.onended=()=>{active.delete(src); src.disconnect(); vol.disconnect(); pan?.disconnect();};
      src.start(now+offset); active.add(src);
    } catch {}
  }
  window.Som={
    init, mute, sleep,
    hit:(p,x)=>play('hit',x,p),
    rail:(p,x)=>play('rail',x,p),
    pocket:(x,force=.65)=>play('pocket',x,force),
    victory:()=>play('victory'),
    gold:()=>play('gold'),
    bonus:()=>play('bonus'),
    lose:()=>play('lose'),
    tap:()=>play('tap')
  };
})();
