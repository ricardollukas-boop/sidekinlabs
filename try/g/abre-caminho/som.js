/* Som da rua. As camadas acompanham a velocidade e o clima de cada rota. */
const Paisagem=(()=>{
 const volumes={siren:64,ambient:84};
 function loops(s,p){
   const tone=s.unit?.siren||'siren',pitch=s.unit?.pitch||1;
   if(s.scene==='preview')return {[tone]:[.44*p.siren/100,pitch]};
   const motorPitch=[1,1.12,.82][s.unit?.group||0]*pitch;
   const speed=Math.min(1,s.v/525);
   const final=s.scene!=='go',slow=s.focus>0;
   const ground=p.ambient/100, motor=(s.boost||0)*.14+(s.burst||0)*.055;
   return {
     [tone]:[final?0:(.30+.05*speed)*(p.siren/100),pitch],
     motor:[(.21+speed*.13+motor)*ground,motorPitch*Math.max(.68,.76+.91*speed+motor-(slow?.094:0))],
     road:[(.197+speed*.395)*(slow?.56:1)*(s.sky===2?.87:1)*ground,.88+.28*speed],
     rain:[s.sky===1?(.28+speed*.22)*ground:0,1]
   }
 }
 // Som, nível, velocidade e deslocamento estéreo.
 const sounds={
   move:['tires',.34,1.06],tow:['tires',.52,.79],brake:['brake',.88,1],
   start:['surge',.70,1],rush:['surge',.67,1.1],motor:['lift',.56,1],
   lock:['clunk',.54,.86],fly:['pass',.76,1.21],roll:['pass',.65,1.04]
 };
 function action(which,side,p){
   const f=sounds[which];
   if(!f||!p.ambient)return null;
   const [name,amp,rate]=f;
   return [name,amp*p.ambient/100,rate*(side>0?1.04:1),side*.53];
 }
 return {volumes,loops,action}
})();

const Radio=(()=>{
 let ctx,bus,data,pending,encoded,active=false,scene=null,settings,sourceState=null,lastUpdate=-1;
 const tracks=new Map(),recent=new Map(),oneshots=new Set();
 function prepare(){
   if(!encoded)encoded=fetch('avenida.mp3?v=5').then(r=>{
     if(!r.ok)throw new Error('Áudio indisponível');
     return r.arrayBuffer()
   }).catch(()=>{encoded=null;return null});
   return encoded
 }
 function target(param,value,lag){
   param.setTargetAtTime(value,ctx.currentTime,lag)
 }
 function removeTracks(){
   if(!bus)return;
   const at=ctx.currentTime;
   for(const {node,gain} of [...tracks.values(),...oneshots]){
     try{
       gain.gain.cancelScheduledValues(at);
       gain.gain.setTargetAtTime(0,at,.012);
       node.stop(at+.065)
     }catch(_){}
   }
   tracks.clear();oneshots.clear();recent.clear();sourceState=null;lastUpdate=-1
 }
 function track(name,rate){
   const [start,duration]=Trechos[name],node=ctx.createBufferSource(),gain=ctx.createGain();
   node.buffer=data;node.loop=true;node.loopStart=start;node.loopEnd=start+duration;
   node.playbackRate.value=rate;gain.gain.value=0;node.connect(gain);gain.connect(bus);
   node.start(ctx.currentTime,start);
   const layer={node,gain};tracks.set(name,layer);
   return layer
 }
 function render(force=false){
   if(!active||!data||!scene)return;
   if(scene!==sourceState){removeTracks();sourceState=scene;force=true}
   if(!force&&Math.abs(scene.clock-lastUpdate)<.041)return;
   lastUpdate=scene.clock;
   const mix=Paisagem.loops(scene,settings);
   for(const name of Object.keys(mix)){
     const [amp,rate]=mix[name];
     if(!amp&&!tracks.has(name))continue;
     const {node,gain}=tracks.get(name)||track(name,rate);
     target(gain.gain,amp,['siren','fire','patrol'].includes(name)?.064:.045);
     if(name==='motor'||name==='road')target(node.playbackRate,rate,.105)
   }
 }
 function decode(){
   if(data||pending)return;
   pending=prepare().then(bytes=>{
     if(!bytes)throw new Error('Som indisponível');
     return ctx.decodeAudioData(bytes.slice(0))
   }).then(buffer=>{
     data=buffer;encoded=null;render(true);
     if(active&&scene?.scene==='go'&&scene.clock<.45)fx('start')
   }).catch(e=>{encoded=null;console.warn('Não foi possível abrir os sons da avenida.',e)})
     .finally(()=>{pending=null});
 }
 function update(on,p,s){
   settings=p;scene=s;
   active=!!(on&&s&&!document.hidden&&!p.mute&&(p.ambient||p.siren));
   if(!active){removeTracks();return}
   try{
     if(!ctx){
       const API=window.AudioContext||window.webkitAudioContext;
       if(!API)return;
       ctx=new API({latencyHint:'interactive'});
       bus=ctx.createGain();bus.gain.value=.94;
       const safe=ctx.createDynamicsCompressor();
       safe.threshold.value=-8;safe.knee.value=6;safe.ratio.value=5;safe.attack.value=.004;safe.release.value=.16;
       bus.connect(safe);safe.connect(ctx.destination)
     }
     if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{});
     if(!data)decode();else render(true)
   }catch(e){active=false;console.warn('Falha ao iniciar o áudio',e)}
 }
 function run(s){if(active&&s===scene)render()}
 function fx(which,side=0){
   if(!active||!data||!bus)return;
   const clip=Paisagem.action(which,side,settings);
   if(!clip)return;
   const [name,amp,rate,pan]=clip;
   const at=ctx.currentTime;
   if(at-(recent.get(name)??-10)<.051)return;
   recent.set(name,at);
   const [start,duration]=Trechos[name],node=ctx.createBufferSource(),gain=ctx.createGain();
   node.buffer=data;node.playbackRate.value=rate;
   gain.gain.value=amp;node.connect(gain);
   if(pan&&ctx.createStereoPanner){
     const pos=ctx.createStereoPanner();pos.pan.value=pan;gain.connect(pos);pos.connect(bus)
   }else gain.connect(bus);
   const temp={node,gain};oneshots.add(temp);
   node.onended=()=>oneshots.delete(temp);
   node.start(at,start,duration)
 }
 return {prepare,update,run,fx}
})();

