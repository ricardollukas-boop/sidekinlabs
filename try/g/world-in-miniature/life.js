import {pursuit} from './pursuit.js';
import {chases} from './chases.js';
import {createDrops} from './drops.js';
import {makeTabby} from './tabby.js';
import {makeVacuum} from './vacuum.js';
import {makeWalker} from './walkers.js';
import {walkPaths} from './walkPaths.js';
import {makeSignal} from './lifeSignals.js';
import {houseFloor} from './housePhysics.js';

// Arclength in percent and bank of the road (+1 on the driver's left).
// Each location has room behind the verge for a resting cat or parked cleaner.
const locations={
 house:[5.2,-1,39.76,1],house2:[50.12,-1,4.4,-1],house3:[15,-1,65.24,-1],
 living:[24.05,-1,51.43,-1],living2:[7.62,1,85.71,1],living3:[65,-1,41.19,-1],
 bedroom:[30.95,-1,90.95,1],bedroom2:[28.33,-1,58.81,1],bedroom3:[32.86,-1,81.67,-1],
 garage:[15.1,-1,75.85,1],garage2:[45.48,-1,6.67,-1],garage3:[46.67,-1,17.62,-1],
 garden:[75.25,-1],garden2:[75.95,-1],garden3:[56.9,-1]
};
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
const mix=(a,b,t)=>a+(b-a)*t;
const dist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z,(p.y||0)-(q.y||0));
export function createLife({T,scene,sun,canvasTexture,config,ramps,cut,elevation,routeId,LEN,sample,racers,player,motor,obstacles,solidRects}){
 const variant=config.variant,layout=config.heights?[4400/LEN,-1]:locations[routeId]||[];
 const chase=config.heights?[4400/LEN,-1,32]:chases[routeId];
 const floor=x=>config.house?houseFloor(x):0;
 const audio={cat:0,vacuum:0,walk:0,active:false};
 const ink=canvasTexture(96,96,c=>{
  const g=c.createRadialGradient(48,48,0,48,48,48);
  for(const [r,a] of [[0,1],[.38,.78],[.75,.2],[1,0]])g.addColorStop(r,'rgba(255,255,255,'+a+')');
  c.fillStyle=g;c.fillRect(0,0,96,96)
 });
 const disc=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
 function shadow(parent,w,d,alpha,y=.064,z=0){
  const o=new T.Mesh(disc,new T.MeshBasicMaterial({color:0x321f2b,transparent:true,depthWrite:false,opacity:alpha,map:ink}));
  o.scale.set(w,1,d);o.position.set(0,y,z);o.renderOrder=1;parent.add(o);return o
 }
 // A projected shadow for each moving figure. All soft patches share a
 // single instanced draw, so the static room shadow map stays cached.
 const projection=new T.Matrix4();
 const sunX=(sun.target.position.x-sun.position.x)/sun.position.y,sunZ=-sun.position.z/sun.position.y;
 function penumbra(root,n){
  const material=new T.MeshBasicMaterial({color:0x281c2a,transparent:true,depthWrite:false,opacity:.255,map:ink});
  const g=new T.InstancedMesh(disc,material,n);
  g.instanceMatrix.setUsage(T.DynamicDrawUsage);g.frustumCulled=false;g.renderOrder=1;
  root.add(g);
  let at=0,dx,dz;
  function begin(alpha=1){
   const s=Math.sin(root.rotation.y),c=Math.cos(root.rotation.y);
   dx=sunX*c-sunZ*s;dz=sunZ*c+sunX*s;at=0;material.opacity=.27*alpha
  }
  function span(x,y,z,u,v,w,width){
   const x0=x+dx*y,z0=z+dz*y,x1=u+dx*v,z1=w+dz*v;
   projection.makeRotationY(Math.atan2(x1-x0,z1-z0));
   projection.scale(scaler.set(width,1,width+Math.hypot(x1-x0,z1-z0)));
   projection.setPosition((x0+x1)/2,.089,(z0+z1)/2);
   g.setMatrixAt(at++,projection)
  }
  const scaler=new T.Vector3();
  function end(){g.count=at;g.instanceMatrix.needsUpdate=true}
  return {begin,span,end}
 }
 function actor(model,name){
  const g=model.root;g.name='Life · '+name;
  g.traverse(o=>{if(o.isMesh){o.receiveShadow=true;o.castShadow=false}});
  scene.add(g);return model
 }
 function crossing(kind,pct,side,model){
  const a=sample(LEN*pct/100),base=floor(a.x),signal=makeSignal(T,kind,canvasTexture);
  const m=actor(model,kind);
  Object.assign(m,{anchor:a,base,side,signal});
  let best=-1e5;
  for(const bank of [side,-side])for(const advance of [6.8,5.5,8.2,4.6]){
   const q=sample(a.s-advance),x=q.x+q.rx*bank*5.65,z=q.z+q.rz*bank*5.65;
   if(config.house&&Math.abs(x)<14.2)continue;
   let free=3;
   for(const {o,r} of obstacles)free=Math.min(free,Math.hypot(x-o.position.x,z-o.position.z)-r);
   for(const b of solidRects){
    const u=x-b.x,v=z-b.z,c=Math.cos(b.angle),s=Math.sin(b.angle);
    free=Math.min(free,Math.max(Math.abs(u*c-v*s)-b.w,Math.abs(u*s+v*c)-b.d))
   }
   const score=Math.min(free,1.65)+(bank===side?(kind==='cat'&&chase?-2:.36):0)-.04*Math.abs(advance-6.8);
   if(score<=best)continue;
   best=score;signal.root.position.set(x,floor(x)+.033,z);
   signal.root.rotation.y=signal.strip.rotation.y=Math.atan2(q.dx,q.dz);
   signal.strip.position.set(q.x,floor(q.x)+.103,q.z)
  }
  if(best>-1e5)scene.add(signal.root,signal.strip);
  return m
 }
 let cat=null,vacuum=null;
 if(layout.length){
  cat=crossing('cat',chase?.[0]??layout[0],chase?.[1]??layout[1],makeTabby(T,variant));
  const {anchor:a,root,side,base}=cat;
  root.position.set(a.x+7.43*side*a.rx,base+.042,a.z+7.43*side*a.rz);
  root.rotation.y=Math.atan2(-a.rx*side,-a.rz*side);
  shadow(root,10.3,13,.68,.044,-1.54);
  cat.cast=penumbra(root,4);
  cat.pad=shadow(root,3.1,3.15,.58,.077);
  cat.paw={kind:'cat',o:{position:new T.Vector3()},r:.91,active:false};
  obstacles.push(cat.paw);
  if(chase)cat.move=pursuit(cat,chase[2],sample,LEN,racers,cue)
 }
 if(layout[2]){
  vacuum=crossing('vacuum',layout[2],layout[3],makeVacuum(T,variant));
  vacuum.ob={kind:'vacuum',o:vacuum.root,r:2.3,vx:0,vz:0};
  obstacles.push(vacuum.ob);shadow(vacuum.root,7.3,7.3,.67,.082)
 }
 const people=(walkPaths[routeId]||[]).map(([x,z,endX,endZ,y,scale=1],i)=>{
  const w=actor(makeWalker(T,(variant+i)%3),'walker'),length=Math.hypot(endX-x,endZ-z);
  w.root.scale.setScalar(scale);
  const mat=new Set();w.root.traverse(o=>{if(o.isMesh)mat.add(o.material)});
  const shade=shadow(w.root,10,10,.37,.063);
  w.cast=penumbra(w.root,10);w.phase=w.offset;
  return Object.assign(w,{x,z,endX,endZ,y,length,scale,shade,mat,angle:Math.atan2(endX-x,endZ-z),
   timeOffset:i?2.8:1.45,speed:scale*(7.9-i*.7),look:0})
 });
 const drops=createDrops({T,scene,canvasTexture,config,routeId,LEN,sample,elevation,racers,player,motor,obstacles,solidRects,ramps,cut,cat,vacuum,people});
 let now=0;
 function cue(kind,gain){
  if(player.finish==null&&gain>.035)motor.cue(kind,gain)
 }
 // See the pack coming in along this stretch, not through the furniture
 // from the next straight. A rider already beyond the crossing can't trigger it.
 function incoming(m,seconds,max){
  const a=m.anchor;
  let best=Infinity,approach=null;
  for(const c of racers){
   if(c.finish!=null||c.speed<2.6||c.inCut)continue;
   const p=c.g.position,x=p.x-a.x,z=p.z-a.z,f=-(x*a.dx+z*a.dz);
   if(f<1||f>max||Math.abs(p.y-m.base)>6||Math.abs(x*a.rx+z*a.rz)>6+.18*f)continue;
   const eta=f/Math.max(c.speed,8.5);
   if(eta<best&&eta<seconds){approach=c;best=eta}
  }
  return approach
 }
 function stalk(t,dt){
  const {anchor:a,base,root,side,paw,pad}=cat;
  const p=player.g.position;
  audio.cat=clamp(1-dist(p,root.position)/44);
  if(t===0)Object.assign(cat,{start:-12,look:0,swiped:true});
  const canStrike=!cat.move||cat.move(t,dt,audio.cat);
  if(!cat.move&&t-cat.start>2.8&&incoming(cat,1.02,26)){
   cat.start=t;cat.swiped=false;cue('cat',audio.cat)
  }
  let close=31,target=.34*Math.sin(t*1.3);
  for(const c of racers){
   const q=c.g.position,d=dist(q,root.position);
   if(c.finish!=null||d>=close)continue;
   close=d;target=clamp(((q.x-root.position.x)*Math.cos(root.rotation.y)-(q.z-root.position.z)*Math.sin(root.rotation.y))/8,-1,1)
  }
  cat.look=mix(cat.look,target,1-Math.exp(-dt*8));
  const u=t-cat.start,ready=ease(u/.46),extend=ease((u-.47)/.44),back=ease((u-1.23)/.49);
  const reach=1.85+(5.75*extend+.38*ready*(1-extend))*(1-back);
  const lift=2.32*ready*(1-ease((u-.66)/.26))+.83*Math.sin(Math.PI*back);
  const sweep=mix(.95,side*(2*ease((u-.79)/.48)-1),ready*(1-back));
  const blink=u<1.7?0:clamp(1-Math.abs((t+variant*.7)%3.83-3.5)/.09);
  const contact=cat.pose(t,{run:cat.run,stride:cat.stride,look:cat.look,reach,lift,side:sweep,blink});
  paw.o.position.set(contact.x,contact.y,contact.z).applyQuaternion(root.quaternion).add(root.position);
  paw.active=canStrike&&lift<.75&&reach>3.33&&u<1.39;
  pad.position.set(contact.x,.076,contact.z);pad.material.opacity=.56-.18*lift;
  if(!cat.swiped&&u>=.72){cat.swiped=true;cue('swipe',audio.cat)}
  cat.danger=cat.chasing||u<1.44?1:0;
 }
 function clean(t){
  const v=vacuum,{root,anchor:a,base,ob}=v;
  const p=player.g.position;
  if(t===0)Object.assign(v,{start:-20,bank:v.side,from:v.side,hit:-20,reversed:false});
  audio.vacuum=clamp(1-Math.hypot(p.x-a.x,p.z-a.z,p.y-base)/51);
  if(t-v.start>5.6&&incoming(v,2.1,38)){
   v.start=t;v.from=v.bank;v.reversed=false;
   cue('vacuum',audio.vacuum)
  }
  let age=t-v.start,u=clamp((age-.52)/3.04);
  // Yield to a parked car, then return to the near shoulder. Mirroring
  // the traversal time preserves the cleaner's position at reversal.
  if(u>0&&u<1&&!v.reversed&&Math.abs(player.speed)<1.5&&dist(p,root.position)<3.65){
   v.reversed=true;v.from*=-1;u=1-u;age=.52+3.04*u;v.start=t-age
  }
  if(u===1&&age<6)v.bank=-v.from;
  const side=age>=6?v.bank:v.from,off=7.3*side*(age>=6?1:Math.cos(Math.PI*u));
  v.speed=age>=6?0:7.3*Math.PI*Math.sin(Math.PI*u)/3.04;
  ob.vx=-a.rx*side*v.speed;ob.vz=-a.rz*side*v.speed;
  root.position.set(a.x+a.rx*off,base+.052,a.z+a.rz*off);
  root.rotation.y=Math.atan2(-side*a.rx,-side*a.rz)+(age>=6?0:Math.PI*ease((age-3.56)/.8));
  v.mode=t-v.hit<.42?'hit':age<.52?'alert':age<4.36?'clean':'idle';
  v.danger=age<3.56?1:0;audio.active=v.mode==='clean'||v.mode==='hit'
 }
 function tick(t){
  const dt=clamp(t-now,0,.1);now=t;
  if(cat)stalk(t,dt);
  if(vacuum)clean(t);drops.tick(t);audio.drop=drops.audio
 }
 function walk(w,t,cam){
  const {x,z,endX,endZ,length,speed,scale,angle,timeOffset:offset,root}=w;
  const ramp=.44,duration=length/speed+ramp,cycle=duration+1.45;
  const leg=Math.floor((t+offset)/cycle),time=(t+offset)%cycle;
  const u=clamp(time,0,duration),moving=clamp(Math.min(u,duration-u)/ramp);
  const s=u<ramp?speed*u*u/(2*ramp):u>duration-ramp?length-speed*(duration-u)**2/(2*ramp):speed*(u-ramp/2);
  const k=leg%2?1-s/length:s/length;
  root.position.set(mix(x,endX,k),w.y,mix(z,endZ,k));
  root.rotation.y=angle+Math.PI*((leg%2)+(leg%2?-1:1)*ease((time-duration-.23)/.96));
  const p=player.g.position,q=root.position,dx=cam.x-p.x,dz=cam.z-p.z;
  const a=clamp(((q.x-p.x)*dx+(q.z-p.z)*dz)/(dx*dx+dz*dz+.001));
  const block=Math.hypot(p.x+dx*a-q.x,p.z+dz*a-q.z)/scale;
  const alpha=ease((block-3.9)/3);
  root.visible=alpha>.015;
  if(root.visible||w.toss.weight>0){
   if(w.alpha!==alpha){
    for(const m of w.mat){
     if(m.transparent!==(alpha<1)){m.transparent=alpha<1;m.needsUpdate=true}
     m.opacity=alpha
    }
    w.shade.material.opacity=alpha*.42;w.alpha=alpha
   }
   const across=(p.x-q.x)*Math.cos(root.rotation.y)-(p.z-q.z)*Math.sin(root.rotation.y);
   w.look=mix(w.look,clamp(across/16,-1,1)*clamp(1-dist(p,q)/50),.18);
   w.pose(t,(leg*length+s)/scale,speed*moving/scale,w.look);
   const cast=w.cast;
   cast.begin(alpha);
   for(const {hip,ank,knee} of w.legs){
    cast.span(ank.x,0,ank.z-.58,ank.x,0,ank.z+1.52,3.32);
    cast.span(ank.x,ank.y,ank.z,knee.x,knee.y,knee.z,3.85);
    cast.span(knee.x,knee.y,knee.z,hip.x,hip.y,hip.z,4.46)
   }
   const h=w.head.position,b=w.pelvis.position;
   cast.span(b.x,b.y,b.z,h.x,h.y,h.z,8);
   cast.span(h.x,h.y+1,h.z,h.x,h.y+4,h.z,6.6);
   cast.end()
  }
  const near=clamp(1-dist(q,p)/45);
  audio.walk=Math.max(audio.walk,near);
  const step=Math.floor(2*((leg*length+s)/scale/w.stride+w.phase));
  if(step!==w.step&&t>0&&moving>.35)cue('step',near*moving);
  w.step=step
 }
 function render(cam){
  audio.walk=0;
  for(const w of people)walk(w,now,cam);
  drops.render(cam);
  if(cat){
   cat.signal.update(now,cat.danger);
   const {cast,pad}=cat,z=pad.position.z,x=pad.position.x;
   cast.begin();
   cast.span(0,1.9,-5.1,0,2.4,-1,8.8);
   cast.span(0,3.4,-1,0,3.37,(z-2)*.3,7.3);
   cast.span(-1.4,.51,.2,-1.4,.44,1.84,2.75);
   cast.span(1.28,1.5,0,x,cat.paw.o.position.y-cat.base,z,2.87);
   cast.end()
  }
  if(vacuum){vacuum.pose(now,vacuum.speed,vacuum.mode);vacuum.signal.update(now,vacuum.danger)}
 }
 function hit(ob){if(ob===vacuum?.ob)vacuum.hit=now}
 return {tick,render,hit,cat,vacuum,audio,drops}
}
