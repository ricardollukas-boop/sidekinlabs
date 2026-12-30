'use strict';
/* Faro Fino · música de fundo (musica.ogg, composição da Sidekin Labs, ver musica/compor.py).
   Usa a mesma saída de áudio dos efeitos, em um canal próprio e baixinho. O laço não tem emenda.
   Toca só com o som ligado, com o jogo na tela e fora dos anúncios. */
const GameMusic=(()=>{
 const LEVEL=.34;let gain=null,source=null,loading=null,held=false,intro=!!document.querySelector('[data-sidekin-splash]');
 const wanted=()=>state.sound&&state.music!==false;
 const allowed=()=>wanted()&&!held&&!intro&&!document.hidden;
 function load(){
  return loading=loading||fetch('musica.ogg').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).catch(()=>{loading=null;return null})
 }
 function fade(to,seconds){
  if(!gain)return;const t=ctx.currentTime,g=gain.gain;
  g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(to,t+seconds)
 }
 async function sync(){
  try{
   if(!allowed()){fade(0,.25);return}
   ctx=ctx||openSound();if(ctx.state!=='running')ctx.resume().catch(()=>{});
   if(!source){
    const buffer=await load();if(!buffer||source)return;
    gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination);
    source=ctx.createBufferSource();source.buffer=buffer;source.loop=true;source.connect(gain);source.start();
    if(!allowed())return
   }
   fade(LEVEL,1.2)
  }catch(e){}
 }
 // Se o aparelho pedir um toque antes de liberar o som, a música entra no primeiro toque.
 for(const n of ['pointerup','keydown'])addEventListener(n,()=>{if(allowed()&&(!ctx||ctx.state!=='running'||!source))sync()},true);
 addEventListener('sidekin:done',()=>{intro=false;sync()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
 return {
  sync,on:wanted,
  // Anúncio ou aplicativo em segundo plano: silêncio na hora, efeitos incluídos.
  hold(v){held=v;if(v){try{ctx?.suspend?.()}catch(e){}}else sync()},
  toggle(){
   if(wanted())state.music=false;else{state.music=true;state.sound=true;sound()}
   saved();sync()
  },
  info:()=>({tocando:!!source&&allowed()&&ctx.state==='running',nivel:gain?gain.gain.value:0,segundos:source?source.buffer.duration:0})
 }
})();
window.onAppPause=()=>GameMusic.hold(true);
window.onAppResume=()=>GameMusic.hold(false);
