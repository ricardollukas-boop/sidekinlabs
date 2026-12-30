// All music and effects are generated locally after the first user gesture.
// Cada acontecimento tem um som gravado. Música e efeitos estão no mesmo tom.
const SONS={
  tap:['tap',.6],hide:['ufa',.8],honey:['mel',.8],open:['abriu',.85],swish:['vento',.6],dash:['corre',.75],
  slap:['tapa',1],glue:['grude',.9],sealed:['tranca',.7],pickup:['pega',.9],splash:['pingo',.85],
  inhale:['lingua',.7],lick:['lingua',.8],chase:['alerta',.5],escape:['ufa',.9],separate:['solta',.9],
  reward:['trofeu',.8],hurt:['dor',.95],stun:['tonto',.8],land:['queda',.8],buzz:['zumbe',.6],warning:['alerta',.8],
  won:['ganhou',.95],lost:['perdeu',.8],forecast:['alerta',.45],mareSobe:['onda',.85],regaCai:['rega',.85],
  luzPegou:['visto',.8],dentada:['mordida',.6],mareFugiu:['ufa',.8],regaFugiu:['ufa',.8],luzPassou:['ufa',.7],
  conquista:['trofeu',.85],clear:['ufa',.6]
};
const IMPACTO={snow:'neve',wind:'vento',rain:'pingo',anteater:'lingua'};

export class AudioStage {
  constructor(p){
    this.p=p;
    this.ctx=null;
    this.next=0;
    this.step=0;
    this.last={};
    this.active=0;
    this.wet=false;
  }

  start(){
    try{
      if(!this.ctx){
        const a=this.ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'playback'});
        this.music=a.createGain();
        this.sfx=a.createGain();
        this.master=a.createGain();
        this.master.gain.value=.9;
        // Phone speakers cannot play deep bass; cutting it removes the muddy, distorted sound.
        const lowCut=a.createBiquadFilter();
        lowCut.type='highpass';lowCut.frequency.value=150;lowCut.Q.value=.6;
        // Effects get a gentle compressor of their own, so the music never pumps under them.
        const limiter=a.createDynamicsCompressor();
        limiter.threshold.value=-12;
        limiter.knee.value=10;
        limiter.ratio.value=3;
        limiter.attack.value=.003;
        limiter.release.value=.15;
        this.sfx.connect(limiter);
        limiter.connect(lowCut);
        // The music stays soft and slightly darker, behind the effects.
        const soft=a.createBiquadFilter();
        soft.type='lowpass';soft.frequency.value=5200;soft.Q.value=.5;
        this.music.connect(soft);
        soft.connect(lowCut);
        // Last safety net against clipping only.
        const guard=a.createDynamicsCompressor();
        guard.threshold.value=-3;guard.knee.value=0;guard.ratio.value=20;guard.attack.value=.001;guard.release.value=.1;
        lowCut.connect(guard);
        guard.connect(this.master);
        this.master.connect(a.destination);
        this.samples={};
        this.recorded={};
        this.volume(true);
        this.decodeAll();
      }
      if(this.ctx.state==='suspended') this.ctx.resume().catch(()=>{});
    }catch{
      this.ctx?.close().catch(()=>{});
      this.ctx=null;
    }
  }

  decodificar(nome,pronto){
    try{
      const bin=atob((window.FORMIGADA_SFX||{})[nome]),u=new Uint8Array(bin.length);
      for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
      this.ctx.decodeAudioData(u.buffer,pronto,()=>{});
    }catch{}
  }
  // As músicas são grandes: só a do mundo atual fica na memória.
  decodeAll(){
    for(const nome of Object.keys(window.FORMIGADA_SFX||{}))
      if(!nome.startsWith('music'))this.decodificar(nome,b=>{this.recorded[nome]=b});
  }

  volume(initial=false){
    if(!this.ctx) return;
    const set=(channel,level)=>{
      if(initial) channel.gain.value=level;
      else channel.gain.setTargetAtTime(level,this.ctx.currentTime,.04);
    };
    set(this.music,this.p.music ? .09 : 0);
    set(this.sfx,this.p.sound ? .52 : 0);
  }

  // Cache damped wooden notes so a repeated note only needs a new source.
  tone(n,at,len,v,music=false){
    const a=this.ctx;
    if(!a||!Number.isFinite(n)||this.active>=32) return;
    const key='note'+n;
    let b=this.samples[key];
    if(!b){
      b=a.createBuffer(1,Math.ceil(a.sampleRate*.65),a.sampleRate);
      const d=b.getChannelData(0), f=440*2**((n-69)/12);
      for(let i=0;i<d.length;i++){
        const t=i/a.sampleRate, attack=Math.min(1,t/.012);
        const phase=2*Math.PI*f*t;
        d[i]=attack*(.8*Math.sin(phase)*Math.exp(-5*t)
          +.16*Math.sin(phase*4)*Math.exp(-13*t)
          +.04*Math.sin(phase*10)*Math.exp(-26*t));
      }
      this.samples[key]=b;
    }
    this.sample(b,at,v,music?this.music:this.sfx,Math.min(.64,len));
  }

  sample(buffer,at,vol,bus,len=buffer.duration){
    if(this.active>=32) return;
    const a=this.ctx, source=a.createBufferSource(), g=a.createGain();
    source.buffer=buffer;
    source.connect(g);
    g.connect(bus);
    const duration=Math.min(buffer.duration,len);
    at=Math.max(a.currentTime,at);
    g.gain.setValueAtTime(0,at);
    g.gain.linearRampToValueAtTime(vol,at+.004);
    g.gain.setValueAtTime(vol,Math.max(at+.004,at+duration-.035));
    g.gain.linearRampToValueAtTime(0,at+duration);
    // Use one end time. A second stop near the buffer end can double-count a voice.
    source.addEventListener('ended',()=>{
      this.active--;
      source.disconnect();
      g.disconnect();
    },{once:true});
    source.start(at,0,duration);
    this.active++;
  }

  texture(kind,at,vol=.3){
    const rec=this.recorded?.[kind];
    if(this.ctx&&rec)this.sample(rec,at,Math.min(1,vol),this.sfx);
  }

  ambience(wet){
    const a=this.ctx;
    if(!a||this.wet===wet) return;
    this.wet=wet;
    if(!this.stream){
      if(!this.recorded?.garoa){this.wet=!wet;return}
      this.noise=a.createBufferSource();this.noise.buffer=this.recorded.garoa;this.noise.loop=true;
      this.stream=a.createGain();this.stream.gain.value=0;
      this.noise.connect(this.stream);this.stream.connect(this.sfx);this.noise.start();
    }
    this.stream.gain.setTargetAtTime(wet?.3:0,a.currentTime,.25);
  }

  play(event,n=0){
    const a=this.ctx;
    if(!this.p.sound||!a||a.state!=='running'||document.hidden) return;
    const at=a.currentTime+.008;
    const key=event+':'+(event==='impact'?n:'');
    if(at-(this.last[key]??-99)<.09) return;
    this.last[key]=at;
    const notes=(ns,len=.3,gap=.09)=>ns.forEach((note,j)=>this.tone(note,at+j*gap,len,.16));
    if(event==='friend'){
      // A fila cresce e a escala sobe junto, sempre dentro do tom da música.
      const k=Math.max(0,Math.min(6,Math.floor(Number(n)||0))),r=[72,74,76,79,81,84,86][k];
      notes([r-12,r,r+[7,5,8,5,7,7,5][k]],.4,.055);return;
    }
    if(event==='dodge'){notes([76,79],.2,.06);return}
    if(event==='mark'){notes([79],.16);return}
    if(event==='mareAviso'){notes([67,72],.24,.12);return}
    if(event==='regaAviso'){notes([79,76],.2,.1);return}
    if(event==='impact'){this.texture(IMPACTO[n]||'queda',at,.8);return}
    const som=SONS[event];
    if(som)this.texture(som[0],at,som[1]);
  }

  // Uma música por vez, sempre na velocidade original (acelerar mudava o tom).
  tick(world=0) {
    const a=this.ctx;
    if(!this.p.music||!a||a.state!=='running'||document.hidden)return;
    const w=Math.max(0,Math.min(5,Math.floor(world)||0));
    if(this.songWorld===w)return;
    this.songWorld=w;
    const velha=this.song;this.song=null;
    if(velha){
      velha.g.gain.cancelScheduledValues(a.currentTime);
      velha.g.gain.setValueAtTime(velha.g.gain.value,a.currentTime);
      velha.g.gain.linearRampToValueAtTime(0,a.currentTime+.35);velha.s.stop(a.currentTime+.4);
    }
    const livre=a.currentTime+(velha?.45:0);
    this.decodificar('music'+w,b=>{
      if(this.songWorld!==w||this.song)return;
      const s=a.createBufferSource(),g=a.createGain(),t=Math.max(a.currentTime,livre)+.02;
      s.buffer=b;s.loop=true;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+.6);
      s.connect(g);g.connect(this.music);s.start(t);this.song={s,g};
    });
  }
}
