/* Maré de Sucos — efeitos, percussão e paisagem sonora em Web Audio. */
(() => {
  'use strict';
  const tau = Math.PI * 2, rnd = Math.random;
  let ctx, main, hits, on = true, paused = false, started = false, active = false;
  let surfTimer, birdTimer, stopTimer, lastHit = -10;
  const sounds = new Map(), voices = new Set(), last = Object.create(null);
  const interval = {slide:.13, glass:.060, wood:.079, pin:.073, splash:.110,
    pull:.105, release:.087, tap:.055, merge:.064, serve:.14, win:.55, fail:.5};
  const gainByType = {slide:.395,glass:.421,wood:.392,pin:.373,splash:.354,
    pull:.26,release:.41,tap:.295,merge:.459,serve:.429,win:.53,fail:.425};
  const scale = [0,2,4,5,7,9,11,12,14];
  const clamp = (x,a,b) => Math.max(a,Math.min(b,x));

  // Cada efeito é uma amostra mono curta, gerada só no primeiro uso.
  function synth(type, variant=0) {
    const sr = type==='surf'||type==='gust' ? 12000 : type==='rain' ? 16000 : type==='glass' ? 44100 : 24000;
    const seconds = {slide:.33,glass:.95,wood:.226,pin:.225,splash:.28,
      pull:.211,release:.236,tap:.2,merge:.61,tip:.32,serve:.96,
      win:1.94,fail:.73,surf:6.5,bird:1.8,rain:1.52,gust:2.92}[type];
    const b = ctx.createBuffer(1, Math.ceil(seconds*sr), sr);
    const a = b.getChannelData(0), n = a.length;
    // Modos de vibração com decaimentos distintos e ataque suavizado.
    function ring(at,freq,amp,decay,bend=0,attack=.0013) {
      const i0 = Math.round(sr*at), end = Math.min(n, i0+Math.ceil(7*decay*sr));
      let phase=0, env=amp, speed=tau*freq/sr, sweep=tau*bend/sr;
      const damping=Math.exp(-1/(decay*sr)), fall=Math.exp(-1/(sr*decay*.45)), rise=1/(sr*attack);
      for (let i=i0; i<end; i++) {
        a[i] += Math.sin(phase)*env*Math.min(1,(i-i0)*rise);
        phase+=speed+sweep;
        sweep*=fall;
        env*=damping;
      }
    }
    // Dos filtros de baixa frequência sai apenas a faixa de atrito útil.
    function band(at,len,lo,hi,amp,shape) {
      const i0=Math.floor(at*sr), count=Math.floor(len*sr), end=Math.min(n,i0+count);
      const c1=1-Math.exp(-tau*lo/sr), c2=1-Math.exp(-tau*hi/sr);
      let low=0, high=0, smooth=0, envelope=0, slope=0;
      const block=type==='surf'||type==='gust'?128:4;
      for(let i=i0;i<end;i++){
        if((i-i0)%block===0) {
          envelope=shape((i-i0)/count);
          slope=(shape(Math.min(1,(i+block-i0)/count))-envelope)/block;
        }
        const u=rnd()*2-1;
        low+=c1*(u-low);
        high+=c2*(u-high);
        smooth+=c2*(high-low-smooth);
        a[i]+=amp*smooth*envelope;
        envelope+=slope;
      }
    }
    function clink(at,f,v) {
      ring(at,f,v*.49,.073);
      ring(at,f*1.012,v*.29,.061);
      ring(at,f*1.84,v*.2,.051);
      ring(at,f*2.76,v*.09,.023);
      band(at,.033,600,3800,v*.55,x=>Math.min(1,x*22)*Math.exp(-7*x));
    }
    function panNote(t,f,v) {
      ring(t,f,v*.62,.125,f*.018,.004);
      ring(t,f*2.005,v*.24,.068,0,.002);
      ring(t,f*3.032,v*.12,.04);
      ring(t,f*4.58,v*.05,.021);
      ring(t,f*.5,v*.16,.047);
    }
    // A coluna de ar de cada gota vibra por alguns milissegundos.
    function drop(t,f,v,d) {
      ring(t,f,v,d,-f*.36,.0019);
      ring(t+.001,f*1.92,v*.172,d*.64,-f*.51,.001);
    }
    function ice(t,f,v) {
      ring(t,f,v,.013,11,.00076);
      ring(t+.0006,f*1.57,v*.54,.008,-32,.00062);
      ring(t+.0017,f*.63,v*.38,.014,8);
    }
    const hitShape=x=>Math.min(1,x*25)*Math.exp(-6*x);
    // Três intensidades mantêm o timbre proporcional à força do toque.
    const k=variant*.5;
    switch(type){
      case 'slide': {
        const friction=x=>Math.min(1,x*12)*(1-x)**1.3*(.88+.09*Math.sin(x*63-17*x*x)+.04*Math.sin(x*121));
        band(0,.31,160,1200,.8,friction);
        band(.005,.22,500,2400,.15,friction);
        ring(0,172,.14,.042,74,.005);
        ring(0,352,.053,.055,93,.007);
        clink(.019,1230,.068);
        break;
      }
      case 'glass': {
        // Copo contra copo: dois vidros finos que cantam cada um na sua nota, com um "tim" limpo e brilhante.
        // Os pares de parciais quase iguais dão o brilho trêmulo do cristal; nada de gelo ou líquido abafando.
        const f1=1880+150*k, f2=f1*1.187, v=.72+.28*k;
        const cup=(t,f,a)=>{
          ring(t,f,a*.46,.22,0,.0004);
          ring(t,f*1.0042,a*.2,.19,0,.0004);
          ring(t,f*2.71,a*.21,.085,0,.0003);
          ring(t,f*2.724,a*.09,.07,0,.0003);
          ring(t,f*5.07,a*.075,.034,0,.0002);
          ring(t,f*8.12,a*.03,.015,0,.0002);
        };
        cup(0,f1,v);
        cup(.0016,f2,v*.8);
        band(0,.006,2600,9500,.22+.14*k,hitShape);
        band(.014,.11,260,900,.045,x=>Math.sin(x*Math.PI)*(1-x));
        break;
      }
      case 'wood':
        ring(0,165,.38,.032,23,.001);
        ring(.00029,358,.268,.021,12,.00083);
        ring(.00047,733,.129+.061*k,.012);
        ring(0,987,.055+.045*k,.015);
        band(0,.045,215,1430+369*k,.71+.28*k,hitShape);
        ice(.026,982,.052+.062*k);
        drop(.046,406,.043+.071*k,.017);
        break;
      case 'pin':
        // Pino de madeira mais curto e oco que a borda da bancada.
        ring(.00025,438,.345,.029,29,.00083);
        ring(.00045,685,.217,.021,-20,.0007);
        ring(0,1134,.15+.042*k,.013,32,.00086);
        ring(.001,238,.158,.023,7,.0011);
        band(0,.023,392,1840+710*k,.58+.17*k,hitShape);
        ice(.017,1152,.082+.055*k);
        drop(.044,534,.058+.045*k,.015);
        break;
      case 'splash': {
        const crest=x=>Math.sin(x*Math.PI)**1.34;
        band(.001,.135,162,904,.74,crest);
        band(.021,.079,400,1690,.34+.103*k,crest);
        band(.075,.097,162,997,.29,crest);
        for(let i=0;i<5+variant*2;i++) {
          const at=.005+i*.016+rnd()*.013;
          const f=326+rnd()*430+i*58;
          drop(at,f,(.27-i*.017)*(.79+.18*rnd()),.008+rnd()*.009);
        }
        drop(.167+.02*k,967+254*k,.082,.013);
        break;
      }
      case 'pull':
        ring(.001,353,.32,.062,-176,.016);
        ring(.005,591,.129,.044,-224,.014);
        ring(.024,444,.119,.042,-162,.013);
        band(.004,.125,170,791,.31,x=>Math.sin(Math.PI*x)**2);
        break;
      case 'release':
        ring(0,171,.419,.044,235,.0012);
        ring(.0015,114,.28,.054,69,.0018);
        ring(.002,338,.218,.033,362,.0014);
        ring(.009,241,.117,.028,195,.0012);
        band(.002,.069,125,969,.49,x=>Math.sin(Math.PI*x)**1.6);
        break;
      case 'tap':
        ring(0,584,.44,.024,122);
        ring(0,1176,.105,.013);
        ring(.004,252,.24,.026,43);
        break;
      case 'merge':
        ice(.009,1125,.147);
        ring(.003,515,.306,.042,-249,.004);
        ring(.053,810,.22,.035,-397,.003);
        ring(.081,1120,.156,.029,-532,.002);
        band(0,.127,310,1580,.217,x=>Math.sin(x*Math.PI)*(1-x));
        panNote(.108,523.25,.426);
        drop(.174,1174,.105,.026);
        break;
      case 'tip': {
        // Dois toques metálicos na mesma amostra, mesmo para gorjetas maiores.
        const t=.058-.012*k, f=[1318.51,1567.98,1760][variant];
        ring(0,987.77,.177,.025,7);
        ring(0,2379,.063,.013);
        ring(t,f,.254,.051,3,.002);
        ring(t,f*2.36,.067+.016*k,.018);
        ring(t,f*.5,.108,.033);
        break;
      }
      case 'serve':
        [784,988,1174.66].forEach((f,j)=>{
          clink(.092*j,f*1.73,.297);
          panNote(.092*j+.012,f,.43);
        });
        ring(.2,587.33,.18,.12,3);
        break;
      case 'win':
        [523.25,659.26,783.99,1046.5,987.77,1174.66,1046.5].forEach((f,j)=>{
          const at=[0,.12,.24,.36,.594,.711,.863][j];
          panNote(at,f,j===6?.59:.43);
          if(j%2===0) panNote(at+.012,[261.63,392,293.66,261.63][j/2],.287);
        });
        panNote(.89,659.26,.24);
        panNote(.91,783.99,.22);
        break;
      case 'fail':
        panNote(0,392,.47);
        panNote(.182,293.66,.41);
        ring(.183,245,.22,.087,40);
        break;
      case 'surf': {
        // Uma onda com duas cristas de espuma e a água voltando à areia.
        const swell=(x,p,w)=>Math.exp(-(((x-p)/w)**2));
        const tide=x=>Math.min(1,x*8,(1-x)*7);
        band(0,6.5,48,407,1.42,x=>tide(x)*(.63*swell(x,.27,.17)+.82*swell(x,.55,.23)));
        band(.05,6.4,158,995,.43,x=>tide(x)*(.71*swell(x,.36,.11)+swell(x,.6,.15))*(.94+.06*Math.sin(65*x)));
        band(.1,6.35,552,1980,.127,x=>tide(x)*(.74*swell(x,.385,.072)+.86*swell(x,.65,.115)));
        break;
      }
      case 'rain': {
        // Gotas pequenas na cobertura, pingos maiores no balcão molhado.
        // Entre os impactos o fundo permanece aberto para o som da praia.
        const patter=x=>Math.min(1,x*25)*Math.exp(-5*x);
        for(let i=0;i<153;i++) {
          const t=.01+rnd()*(seconds-.094);
          const v=(.17+.48*rnd()**2)*Math.min(1,t*5,(seconds-t-.07)*5);
          const f=350+rnd()*535;
          band(t,.022+.027*rnd(),f*.57,f*3.3,v,patter);
          if(i%14===0) drop(t+.001,f*1.44,.31*v,.005+.004*rnd());
          else if(i%3===0) ring(t,f,.21*v,.005,43,.00065);
          if(i%7===0)band(t+.006+rnd()*.022,.019,f*.48,f*2.6,v*.46,patter);
        }
        break;
      }
      case 'gust': {
        // Rajadas graves no toldo e breves movimentos de folhas ao longe.
        const crest=.34+.25*rnd();
        const rise=x=>Math.sin(Math.PI*x)**2;
        const shape=x=>rise(x)*(.37+.63*Math.exp(-(((x-crest)*5)**2)));
        band(0,seconds,65,267+variant*22,1.36,shape);
        band(0,seconds,160,520+variant*49,.48,x=>shape(x)*(.75+.23*Math.sin(18*x+variant)));
        for(let i=0;i<19;i++){
          const t=.37+rnd()*1.92;
          band(t,.083+.18*rnd(),318,983+rnd()*632,.16*shape(t/seconds),rise);
        }
        break;
      }
      case 'bird': {
        for (const [at,dur,f,vol] of [[0,.295,1210,.275],[.37,.37,1050,.31],[.98,.33,1160,.093]]) {
          let ph=0;
          const i0=Math.floor(at*sr),len=Math.floor(dur*sr);
          for(let j=0;j<len;j++) {
            const x=j/len;
            ph+=tau/sr*(f+237*Math.sin(Math.PI*x)-374*x+19*Math.sin(43*x));
            a[i0+j]+=vol*Math.sin(x*Math.PI)**1.8*(Math.sin(ph)+.17*Math.sin(2*ph));
          }
        }
        break;
      }
    }
    for(let i=1;i<=160;i++) a[n-i]*=i/160;
    // Protege contra coincidências ocasionais de picos na síntese de impactos.
    if (type==='glass'||type==='wood'||type==='pin'||type==='splash') {
      let peak=0;
      for(let i=0;i<n;i++) peak=Math.max(peak,Math.abs(a[i]));
      const headroom=type==='splash' ? .58 : .79;
      if(peak>headroom) for(let i=0;i<n;i++) a[i]*=headroom/peak;
    }
    sounds.set(type+variant,b);
    return b;
  }

  function voice(type, volume, speed, pan, variant=0, impact=false, delay=0) {
    if (!active || !ctx || voices.size>=15) return;
    const src=ctx.createBufferSource(), g=ctx.createGain();
    src.buffer=sounds.get(type+variant)||synth(type,variant);
    src.playbackRate.value=speed;
    g.gain.value=volume;
    src.connect(g);
    const bus=impact ? hits : main;
    let stereo;
    if (ctx.createStereoPanner && Math.abs(pan)>.035) {
      stereo=ctx.createStereoPanner();
      stereo.pan.value=clamp(pan,-1,1)*.66;
      g.connect(stereo);
      stereo.connect(bus);
    } else g.connect(bus);
    voices.add(src);
    src.onended=()=>{
      voices.delete(src);
      src.disconnect(); g.disconnect();
      if (stereo) stereo.disconnect();
    };
    src.start(delay ? ctx.currentTime+delay : 0);
  }
  function wave() {
    if(!active) return;
    voice('surf',.084+.021*rnd(),.86+.24*rnd(),rnd()*1.2-.6);
    surfTimer=setTimeout(wave,4900+2200*rnd());
  }
  function birds() {
    if(!active) return;
    if(!quietSky&&!stormy)voice('bird',.03+.012*rnd(),.86+.17*rnd(),rnd()*1.8-.9);
    birdTimer=setTimeout(birds,16000+21000*rnd());
  }
  // Entradas de duração e posição variáveis. A trilha ambiente tem seu
  // próprio limite de vozes e nunca ocupa os canais de colisão dos copos.
  const skyVoices=new Set(), layers={};
  let nextSky=0, quietSky=false, stormy=false;
  function stopSky(t){
    for(const src of skyVoices) { try { src.stop(t+.047); } catch(_){} }
    skyVoices.clear();
    for(const layer of Object.values(layers)){
      layer.level.gain.cancelScheduledValues(t);
      layer.level.gain.setTargetAtTime(0,t,.009);
      layer.next=0;layer.volume=0;
    }
    nextSky=0;
  }
  function atmosphere(type,t,target,pan,quiet){
    let layer=layers[type];
    if(!layer){
      if(target===0)return;
      const level=ctx.createGain();
      level.gain.value=0;level.connect(main);
      layer=layers[type]={level,next:0,last:-1,volume:0};
    }
    if(target!==layer.volume){
      const gain=layer.level.gain;
      gain.cancelScheduledValues(t);
      gain.setTargetAtTime(target,t,quiet ? .024 : .19);
      layer.volume=target;
    }
    if(!target||t<layer.next||skyVoices.size>=6)return;
    const gust=type==='gust',src=ctx.createBufferSource();
    const variant=layer.last=(layer.last+1+Math.floor(2*rnd()))%4;
    src.buffer=sounds.get(type+variant)||synth(type,variant);
    const speed=src.playbackRate.value=(gust ? .89 : .81)+rnd()*(gust ? .19 : .32);
    const len=src.buffer.duration/speed;
    let stereo;
    if(ctx.createStereoPanner){
      stereo=ctx.createStereoPanner();
      stereo.pan.value=gust?-pan:rnd()*.9-.45;
      if(gust)stereo.pan.setTargetAtTime(pan,t+len*.2,len*.36);
      src.connect(stereo);stereo.connect(layer.level);
    }else src.connect(layer.level);
    skyVoices.add(src);
    src.onended=()=>{
      skyVoices.delete(src);src.disconnect();
      if(stereo)stereo.disconnect();
    };
    src.start();
    layer.next=t+len*((gust ? .46 : .52)+rnd()*.09);
  }
  function weather(wx,quiet=false){
    if(!active||!ctx||ctx.state!=='running')return;
    const t=ctx.currentTime;
    quiet=!!quiet;
    if(quiet===quietSky&&(quiet||t<nextSky))return;
    quietSky=quiet;nextSky=t+.09;
    const wind=quiet?0:clamp(+wx?.wind||0,-34,34);
    const rain=quiet?0:clamp(+wx?.rain||0,0,1);
    stormy=rain>.12||Math.abs(wind)>25;
    const breeze=Math.max(0,(Math.abs(wind)-9)/25);
    atmosphere('rain',t,rain>.015 ? .22*rain**.8 : 0,0,quiet);
    atmosphere('gust',t,.091*breeze,wind/82,quiet);
  }
  function update() {
    if(!ctx) return;
    const shouldPlay=on && !paused;
    if(shouldPlay && ctx.state!=='running') ctx.resume().catch(()=>{});
    if(active===shouldPlay) return;
    active=shouldPlay;
    clearTimeout(stopTimer);
    const t=ctx.currentTime, gain=main.gain;
    gain.cancelScheduledValues(t);
    gain.setTargetAtTime(active ? .86 : 0,t,.009);
    if(active) {
      hits.gain.cancelScheduledValues(t);
      hits.gain.setValueAtTime(1,t);
      lastHit=-10;
      for(const type in last) delete last[type];
      surfTimer=setTimeout(wave,260);
      birdTimer=setTimeout(birds,7800+6000*rnd());
    } else {
      clearTimeout(surfTimer);
      clearTimeout(birdTimer);
      stopSky(t);
      for(const v of voices) { try {v.stop(t+.047);} catch(_){} }
      voices.clear();
      stopTimer=setTimeout(()=>{
        if(!active && ctx.state==='running') ctx.suspend().catch(()=>{});
      },68);
    }
  }
  function start() {
    started=true;
    if(!on || paused) return;
    if(!ctx) {
      const AC=window.AudioContext || window.webkitAudioContext;
      if(!AC) return;
      try {
        // Sidekin Labs: área de som maior. Com 'interactive' o celular não preenchia o som a tempo
        // enquanto o jogo desenhava, e os buracos viravam estalos e chiado.
        ctx=new AC({latencyHint:'playback'});
        main=ctx.createGain();
        main.gain.value=0;
        // Alto-falante de celular não toca grave fundo: o corte tira o som abafado e distorcido.
        // A mistura era baixa: sobe o volume, com compressor suave e limitador final para não estourar.
        try {
          const lowCut=ctx.createBiquadFilter();
          lowCut.type='highpass'; lowCut.frequency.value=140; lowCut.Q.value=.6;
          const lift=ctx.createGain(); lift.gain.value=2.4;
          const comp=ctx.createDynamicsCompressor();
          comp.threshold.value=-16; comp.knee.value=10; comp.ratio.value=3;
          comp.attack.value=.004; comp.release.value=.18;
          const guard=ctx.createDynamicsCompressor();
          guard.threshold.value=-3; guard.knee.value=0; guard.ratio.value=20;
          guard.attack.value=.001; guard.release.value=.1;
          main.connect(lowCut); lowCut.connect(lift); lift.connect(comp); comp.connect(guard); guard.connect(ctx.destination);
        } catch (_) { main.connect(ctx.destination); }
        hits=ctx.createGain();
        hits.connect(main);
      } catch (_) { ctx=null; return; }
    }
    update();
  }
  function toggle() {
    if(!ctx && started && on && !paused) start();
    else update();
  }
  function play(type,force=.6,level=0,pan=0) {
    if(!active || !ctx || !Object.prototype.hasOwnProperty.call(interval,type)) return;
    const now=ctx.currentTime, f=clamp(+force||0,0,1), p=clamp(+pan||0,-1,1);
    const size=clamp(level|0,0,8), collision=type==='glass'||type==='wood'||type==='pin';
    const impact=collision || type==='splash';
    if(!f || now-(last[type]??-10)<interval[type]) return;
    if(collision) {
      if(f<.045 || now-lastHit<.037 || voices.size>=10) return;
      lastHit=now;
    }
    if(type==='splash' && (f<.18 || voices.size>=11)) return;
    if(type==='pull' && (f<.06 || now-(last.release??-10)<.125)) return;
    last[type]=now;
    let speed=1, vol=gainByType[type]*Math.sqrt(f), variant=0;
    if(impact) {
      variant=f<.35?0:f<.68?1:2;
      const depth=type==='glass' ? .023 : .012, jitter=type==='glass' ? .019 : .046;
      speed=(1.047-depth*size)*(.989+.038*f+jitter*(rnd()-.5));
      vol*=.73+.27*f;
    } else if(type==='merge') {
      // Diminui por instantes o impacto já em curso e deixa a nota sobressair.
      const a=hits.gain;
      a.cancelScheduledValues(now);
      a.setTargetAtTime(.39,now,.004);
      a.setTargetAtTime(1,now+.071,.039);
      speed=2**(scale[size]/12);
      vol*=1-size*.031;
    } else if(type==='slide') speed=.931+.088*rnd()+.049*f;
    else if(type==='pull') speed=.68+.66*f;
    else if(type==='release') speed=.87+.28*f;
    voice(type,vol,speed,p,variant,impact);
  }
  function tip(amount) {
    if(!active || !ctx || !Number.isFinite(amount) || amount<1 || voices.size>=9) return;
    const now=ctx.currentTime;
    if(now-(last.tip??-10)<.33) return;
    last.tip=now;
    const value=Math.min(amount,24);
    voice('tip',.214+.002*value,1,0,value<6?0:value<14?1:2,false,.52);
  }
  window.som={start,enabled(value){on=!!value;toggle();},suspend(value){paused=!!value;toggle();},play,tip,weather};
})();
