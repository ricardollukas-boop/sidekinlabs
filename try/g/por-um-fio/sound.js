'use strict';
// Sons gravados offline pela Sidekin Labs (sounds.js). Motor e vento são loops suaves
// que acompanham o guindaste; a música de fundo fica bem baixa, atrás dos efeitos.
function Motor(){
 let ctx,out,sfx,music,bufs={},motor,wind,song,enabled=false,loading=null;
 function decode(name){
   const b64=(window.FIO_SFX||{})[name];if(!b64)return Promise.resolve(null);
   const bin=atob(b64),u=new Uint8Array(bin.length);
   for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
   return new Promise(res=>{try{ctx.decodeAudioData(u.buffer,b=>res(b),()=>res(null))}catch{res(null)}})
 }
 function loop(name,bus){
   const b=bufs[name];if(!b)return null;
   const s=ctx.createBufferSource(),g=ctx.createGain();
   s.buffer=b;s.loop=true;g.gain.value=0;s.connect(g);g.connect(bus);s.start();
   return {s,g}
 }
 function init(){
   ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'playback'});
   // Alto-falante de celular não toca grave: cortar abaixo de 150 Hz tira o som abafado e distorcido.
   const lowCut=ctx.createBiquadFilter();lowCut.type='highpass';lowCut.frequency.value=150;lowCut.Q.value=.6;
   // Só os efeitos passam pelo compressor; a música fica separada e não "bombeia".
   const comp=ctx.createDynamicsCompressor();
   comp.threshold.value=-12;comp.knee.value=10;comp.ratio.value=3;comp.attack.value=.004;comp.release.value=.18;
   const guard=ctx.createDynamicsCompressor();
   guard.threshold.value=-3;guard.knee.value=0;guard.ratio.value=20;guard.attack.value=.001;guard.release.value=.1;
   out=ctx.createGain();out.gain.value=.0001;
   comp.connect(lowCut);lowCut.connect(guard);guard.connect(out);out.connect(ctx.destination);
   sfx=ctx.createGain();sfx.gain.value=.9;sfx.connect(comp);
   const soft=ctx.createBiquadFilter();soft.type='lowpass';soft.frequency.value=5200;soft.Q.value=.5;
   music=ctx.createGain();music.gain.value=.1;music.connect(soft);soft.connect(lowCut);
   const names=Object.keys(window.FIO_SFX||{});
   loading=Promise.all(names.map(n=>decode(n).then(b=>{if(b)bufs[n]=b}))).then(()=>{
     motor=loop('motor',sfx);wind=loop('wind',sfx);song=loop('music',music);
     if(song)song.g.gain.value=1;
   })
 }
 function enable(on){
   if(!ctx&&on){try{init()}catch{return}}
   if(!ctx||!out)return;
   if(on&&ctx.state==='suspended')ctx.resume().catch(()=>{});
   if(enabled===on)return;
   enabled=on;out.gain.setTargetAtTime(on?1:.0001,ctx.currentTime,.06)
 }
 function drive(a,b,wd=null){
   if(!ctx)return;
   const t=ctx.currentTime,v=Math.min(1,Math.max(a,b)),w=Math.min(1,Math.abs(wd||0)/20);
   if(motor){
     motor.g.gain.setTargetAtTime(v<.04?0:v*.24,t,.12);
     motor.s.playbackRate.setTargetAtTime(1.15+v*.35,t,.2)
   }
   if(wind)wind.g.gain.setTargetAtTime(wd===null||w<.25?0:(w-.25)*.32,t,.6)
 }
 function play(name,vol=1){
   const b=bufs[name];if(!b||!ctx)return;
   const s=ctx.createBufferSource(),g=ctx.createGain();
   s.buffer=b;g.gain.value=vol;s.connect(g);g.connect(sfx);s.start();
   s.onended=()=>{s.disconnect();g.disconnect()}
 }
 const level={tap:.55,on:.7,off:.7,start:.8,couple:.85,time:.75,crash:.9,glass:.8,success:.85};
 function fx(n){
   if(!enabled||!out)return;
   if(loading&&!bufs[n]){loading.then(()=>{if(enabled)play(n,level[n]??.8)});return}
   play(n,level[n]??.8)
 }
 return {enable,drive,fx}
}
