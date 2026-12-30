// Rear-wheel traces and twin exhaust jets, in the car's physical coordinates.
// All cars in one scene share a mask atlas. All ages, lengths and velocities are
// measured in seconds and world units, including on low-refresh touchscreens.
import {skidTrails,printMasks} from './skidTrails.js';
import * as THREE from './three.module.min.js';

const vec=()=>new THREE.Vector3();
const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(x,max));
const SMOKE=1,LIGHT=2,STREAK=3;
const rgb=hex=>new THREE.Color(hex);
const dust=rgb(0xd9b582), cloud=rgb(0xeff5ff), amber=rgb(0xff9b2e), gold=rgb(0xffec97);
const blue=rgb(0x127cff), aqua=rgb(0x00dfff), ice=rgb(0xc5fbff);
function masks(){
 const n=96,pixels=new Uint8Array(n*n*32).fill(255);
 printMasks(pixels,n);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=(i+.5)*2/n-1,y=(j+.5)*2/n-1,r=Math.sqrt(x*x+y*y),a=(j*n+i)*4+3;
  const curls=.09*Math.sin(x*8.3+y*2.15)+.07*Math.cos(y*11-x*4.7)+.055*Math.cos(20*x+8*y)*Math.sin(17*y-4*x);
  pixels[a+n*n*4]=255*clamp((.95-r+curls)*1.25)*clamp((1-r)*2.8);
  pixels[a+n*n*8]=255*clamp(Math.exp(-5*r*r)-.007);
  pixels[a+n*n*12]=255*clamp(Math.exp(-5.2*x*x)-.006);
 }
 const tex=new THREE.DataTexture(pixels,n,n*8,THREE.RGBAFormat);
 tex.wrapS=THREE.RepeatWrapping;
 tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;
 tex.needsUpdate=true;return tex
}
// Each race owns the atlas and two immutable materials. Geometry, timers
// and history belong to each car, so restarting one car leaves the rest intact.
const perScene=new WeakMap();
function materials(scene){
 const cached=perScene.get(scene);
 if(cached)return cached;
 const map=masks();
 function material(blending){
  const mat=new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,vertexColors:true,
   side:THREE.DoubleSide,toneMapped:false,blending});
  mat.forceSinglePass=true;return mat
 }
 const pair={ink:material(THREE.NormalBlending),glow:material(THREE.AdditiveBlending)};
 perScene.set(scene,pair);
 map.addEventListener('dispose',()=>perScene.delete(scene));
 return pair
}
function batch(scene,mat,capacity,rival=null){
 const geom=new THREE.BufferGeometry(),indices=new Uint16Array(6*capacity);
 for(let i=0;i<capacity;i++){const j=i*4;indices.set([j,j+1,j+2,j+2,j+1,j+3],6*i)}
 geom.setIndex(new THREE.BufferAttribute(indices,1));geom.setDrawRange(0,0);
 function attr(name,stride){
  const a=new THREE.BufferAttribute(new Float32Array(capacity*4*stride),stride);
  a.setUsage(THREE.DynamicDrawUsage);geom.setAttribute(name,a);return a
 }
 const pos=attr('position',3),color=attr('color',4),uv=attr('uv',2);
 const mesh=new THREE.Mesh(geom,mat),additive=mat.blending===THREE.AdditiveBlending;
 mesh.name=rival?'Rastros do rival':additive?'Luz do nitro':'Fumaça e rastros';
 mesh.frustumCulled=!!rival;mesh.visible=false;mesh.renderOrder=rival?5:additive?7:6;scene.add(mesh);
 // Vertex buffers are reused. Only live vertices count towards the bounds.
 geom.boundingSphere=new THREE.Sphere();
 let cursor=0,radiusSq=0;
 function vertex(p,u,v,tint,alpha){
  if(rival)radiusSq=Math.max(radiusSq,p.distanceToSquared(rival.position));
  pos.setXYZ(cursor,p.x,p.y,p.z);uv.setXY(cursor,u,v);
  color.setXYZW(cursor++,tint.r,tint.g,tint.b,alpha)
 }
 function quad(a,b,c,d,mask,tint,before,after=before){
  const v0=(mask+.016)*.125,v1=(mask+.984)*.125;
  vertex(a,.006,v0,tint,before);vertex(b,.994,v0,tint,before);
  vertex(c,.006,v1,tint,after);vertex(d,.994,v1,tint,after)
 }
 function print(a,b,c,d,mask,tint,before,after,u0,u1){
  const v0=(mask+.016)*.125,v1=(mask+.984)*.125;
  vertex(a,u0,v0,tint,before);vertex(b,u0,v1,tint,before);
  vertex(c,u1,v0,tint,after);vertex(d,u1,v1,tint,after)
 }
 function flush(){
  mesh.visible=cursor>0;geom.setDrawRange(0,cursor*1.5);
  if(cursor>0)for(const a of [pos,color,uv]){
   a.clearUpdateRanges();a.addUpdateRange(0,cursor*a.itemSize);a.needsUpdate=true
  }
  if(rival)geom.boundingSphere.set(rival.position,Math.sqrt(radiusSq)+.02);
  cursor=0;radiusSq=0
 }
 return {quad,print,flush}
}
// The original six body volumes are fallbacks for models without nozzle data.
const tips={
 formula:[.27,.53,-1.82],rally:[.49,.35,-1.901],pickup:[.53,.49,-2.05],
 buggy:[.29,.51,-1.963],gt:[.51,.306,-1.996],prototype:[.246,.485,-2]
};
export function createSpeedFX(options){
 const {scene,player,isRival=false,trackKey}=options;
 const car=player.g,[x,y,z]=tips[player.model]||tips.rally;
 const shared=materials(scene);
 const streakCount=isRival?42:195,particleCount=isRival?18:72,jetSteps=isRival?4:7;
 const wakeCount=isRival?9:23;
 // Rivals draw the light and ink together, for one call per active car.
 const ink=batch(scene,shared.ink,2*streakCount+particleCount+4*jetSteps+2*wakeCount+4,isRival?car:null);
 const glow=isRival?ink:batch(scene,shared.glow,particleCount*2+2*(wakeCount+jetSteps)+4);
 const flush=()=>{ink.flush();if(!isRival)glow.flush()};
 const nozzles=(car.userData.exhaust||[[-x,y,z],[x,y,z]]).slice(0,2).map(v=>vec().fromArray(v));
 const rear=player.wheels.filter(w=>!w.front).map(w=>w.pivot.position);
 const back=vec(),right=vec(),up=vec(),sight=vec(),trackRight=vec(),groundDir=vec();
 const ground=vec(),last=vec(),leftTire=vec(),rightTire=vec();
 const a=vec(),b=vec(),c=vec(),d=vec(),axis=vec(),tangent=vec();
 const particle=()=>({pos:vec(),velocity:vec(),age:0,duration:0,kind:0,alpha:0,radius:0,spin:0});
 const particles=Array.from({length:particleCount},particle);
 const trails=skidTrails({...options,ink,capacity:streakCount});
 const wake=Array.from({length:wakeCount},()=>({position:vec(),width:vec()}));
 const center=vec(),side=vec(),origin=vec(),prevL=vec(),prevR=vec(),nextL=vec(),nextR=vec();
 const historyPoint=vec(),sparkHead=vec(),sparkTail=vec();
 let time=0,dormant=true,liveUntil=0,placed=false,particleHead=0;
 let puffTimer=0,sparkTimer=0,glintTimer=0,wakeHead=0,wakeLength=0;
 function reset(){
  time=liveUntil=0;dormant=true;placed=false;trails.reset();wakeHead=wakeLength=0;
  puffTimer=sparkTimer=glintTimer=particleHead=0;
  for(const p of particles)p.duration=0;
  flush()
 }
 function emit(where,kind,strength,sign){
  const p=particles[particleHead];particleHead=(particleHead+1)%particleCount;
  const random=Math.random;
  p.kind=kind;p.pos.copy(where);p.age=0;p.alpha=strength;
  p.spin=random()*6.28;
  if(kind===SMOKE){
   p.duration=.52+random()*.31;p.radius=.42+random()*.26;
   if(isRival){p.duration*=.68;p.radius*=.8;p.alpha*=.64}
   p.pos.y+=.16;p.velocity.copy(back).multiplyScalar(.59+random()*.77)
     .addScaledVector(right,sign*(.68+random()*.71));
   p.velocity.y=1.29+random()*.85
  }else{
   const cold=kind===LIGHT;
   p.duration=cold?.12+random()*.16:.16+random()*.21;p.radius=.052+random()*.044;
   p.pos.y+=.06;p.velocity.copy(back).multiplyScalar((cold?6:1.6)+random()*3.6)
    .addScaledVector(right,sign*(.85+random()*2.5));
   p.velocity.y+=cold?random()*1.8-.26:2.12+random()*1.86
  }
  liveUntil=Math.max(liveUntil,time+p.duration)
 }
 function disk(buffer,p,r,rotation,mask,tint,opacity){
  const cs=Math.cos(rotation)*r,sn=Math.sin(rotation)*r;
  axis.copy(trackRight).multiplyScalar(cs).addScaledVector(up,sn);
  tangent.copy(up).multiplyScalar(cs).addScaledVector(trackRight,-sn);
  a.copy(p).sub(axis).sub(tangent);b.copy(p).add(axis).sub(tangent);
  c.copy(p).sub(axis).add(tangent);d.copy(p).add(axis).add(tangent);
  buffer.quad(a,b,c,d,mask,tint,opacity)
 }
 function updateParticles(dt){
  for(const p of particles){
   if(!p.duration)continue;
   p.age+=dt;
   if(p.age>=p.duration){p.duration=0;continue}
   const life=p.age/p.duration,opacity=(1-life)*p.alpha;
   p.pos.addScaledVector(p.velocity,dt);
   if(p.kind===SMOKE){
    p.velocity.multiplyScalar(Math.exp(-dt*.85));
    disk(ink,p.pos,p.radius*(.66+life*2.45),p.spin+life*.77,SMOKE,trackKey==='garden'?dust:cloud,.55*opacity)
   }else{
    const cold=p.kind===LIGHT;
    if(!cold)p.velocity.y-=12*dt;
    sparkHead.copy(p.pos);
    sparkTail.copy(p.pos).addScaledVector(p.velocity,.048+life*.01).addScaledVector(back,.22*(1-life));
    axis.subVectors(sparkTail,sparkHead).cross(sight).normalize().multiplyScalar(p.radius);
    a.copy(sparkHead).sub(axis);b.copy(sparkHead).add(axis);
    c.copy(sparkTail).sub(axis);d.copy(sparkTail).add(axis);
    glow.quad(a,b,c,d,STREAK,cold?ice:gold,opacity,.05*opacity);
    if(!isRival)disk(glow,sparkHead,p.radius*2.8,0,LIGHT,cold?aqua:amber,opacity*.74)
   }
  }
 }
 // Past nozzle positions remain fixed in world space so the boost follows
 // the car through turns and jumps, even with a banked or sliding body.
 function traceExhaust(){
  const n=wake.length,prev=wake[(wakeHead+n-1)%n];
  center.copy(nozzles[0]).lerp(nozzles[nozzles.length-1],.5).applyMatrix4(car.matrixWorld);
  if(wakeLength&&prev.position.distanceToSquared(center)<(isRival?.19:.096))return;
  const frame=wake[wakeHead];
  frame.position.copy(center);frame.width.copy(right);
  wakeHead=(wakeHead+1)%n;wakeLength=Math.min(n,wakeLength+1)
 }
 function jet(tip,power,emitGlints){
  const sign=Math.sign(tip.x)||1,wave=2.1*sign+time*32;
  origin.copy(tip).applyMatrix4(car.matrixWorld);
  const flicker=1+.068*Math.sin(wave)+.03*Math.sin(time*55-sign);
  const length=(1.53+.91*power)*flicker*power*(isRival?.8:1);
  disk(glow,origin,(isRival?.39:.54)*power,0,LIGHT,aqua,(isRival?.29:.82)*power);
  if(emitGlints)emit(origin,LIGHT,power,sign);
  // Blue edge, hot white centre, and a wider additive halo for the player.
  for(let layer=0;layer<(isRival?2:3);layer++){
   const scale=layer===0?1:layer===1?.46:2.52;
   const tint=layer===0?blue:layer===1?ice:aqua;
   const len=length*(layer===1?.78:1);
   const opacity=power*(isRival?.84:layer===2?.47:.97);
   const target=layer===2?glow:ink;
   for(let i=0;i<=jetSteps;i++){
    const t=i/jetSteps,travel=len*t,r=(.109+.184*Math.sin(Math.pow(t,.7)*Math.PI))*(1-t*.98)*scale*power;
    historyPoint.copy(origin).addScaledVector(back,travel)
      .addScaledVector(right,sign*travel*.09+.044*t*Math.sin(wave-t*7));
    historyPoint.y+=.055*travel+.049*t*t*Math.sin(wave*.92-12*t);
    side.copy(right).multiplyScalar(r);
    nextL.copy(historyPoint).sub(side);nextR.copy(historyPoint).add(side);
    if(i)target.quad(prevL,prevR,nextL,nextR,STREAK,tint,opacity*(1-(t-1/jetSteps)**3),opacity*(1-t*t*t));
    prevL.copy(nextL);prevR.copy(nextR)
   }
  }
  // A short ribbon follows actual distance travelled rather than frame count.
  let lengthSoFar=0,prevStrength=0;
  historyPoint.copy(origin);side.copy(right).multiplyScalar(.25*power);
  prevL.copy(origin).sub(side);prevR.copy(origin).add(side);
  const reach=power*(isRival?.65:1)*(4.15+Math.min(2.35,Math.abs(player.speed)*.077));
  for(let i=1;i<=wakeLength;i++){
   const w=wake[(wakeHead+wake.length-i)%wake.length];
   tangent.copy(w.position).addScaledVector(w.width,tip.x);
   const step=tangent.distanceTo(historyPoint);
   if(step<.05)continue;
   lengthSoFar+=step;
   if(lengthSoFar>reach)tangent.lerp(historyPoint,(lengthSoFar-reach)/step);
   historyPoint.copy(tangent);
   const u=clamp(lengthSoFar/reach),strength=power*(1-u)*(1-u*.37);
   tangent.addScaledVector(w.width,sign*.38*u);tangent.y+=.067*u;
   side.copy(w.width).multiplyScalar((.31-.25*u)*power);
   nextL.copy(tangent).sub(side);nextR.copy(tangent).add(side);
   ink.quad(prevL,prevR,nextL,nextR,STREAK,aqua,prevStrength*.72,strength*.72);
   if(!isRival)glow.quad(prevL,prevR,nextL,nextR,STREAK,aqua,prevStrength*.65,strength*.65);
   prevL.copy(nextL);prevR.copy(nextR);prevStrength=strength;
   if(u>=1)break
  }
 }
 function update(dt,{drift=0,boost=0,groundY=0,airborne=false,brake=false,wet=false,offRoad=false}={}){
  dt=clamp(dt,0,.16);time+=dt;
  const pos=car.position;
  if(placed&&pos.distanceToSquared(last)>55)reset();
  last.copy(pos);placed=true;
  const speed=Math.abs(player.speed);
  const skid=airborne||offRoad||player.sprint||player.flight||pos.y<groundY-.16?0:clamp(drift)*clamp((speed-2)*.2);
  const friction=airborne||offRoad||player.sprint||player.flight?0:Math.max(
    skid,brake?.84*clamp((player.speed-9)/9):0,wet?.65*clamp((speed-5)/6):0);
  const power=clamp(boost);
  if(friction<=.045&&power<=.02&&!trails.count&&time>=liveUntil){
   if(!dormant)reset();
   return
  }
  dormant=false;
  car.updateWorldMatrix(true,false);
  back.set(0,0,-1).transformDirection(car.matrixWorld);
  right.set(1,0,0).transformDirection(car.matrixWorld);
  trackRight.set(right.x,0,right.z).normalize();
  groundDir.set(-trackRight.z,0,trackRight.x);
  sight.copy(groundDir).multiplyScalar(-.78);sight.y=.626;
  up.copy(groundDir).multiplyScalar(.626);up.y=.78;
  if(friction>.045&&rear.length>=2){
   const pitch=player.shadow?player.shadow.rotation.x+Math.PI*.5:car.rotation.x;
   ground.copy(pos);ground.y=groundY+.109;
   for(let i=0;i<2;i++){
    const pivot=rear[i],point=i?rightTire:leftTire;
    point.copy(ground).addScaledVector(trackRight,pivot.x).addScaledVector(groundDir,pivot.z);
    point.y-=pivot.z*clamp(Math.tan(pitch),-.46,.46)
   }
   trails.mark(time,leftTire,rightTire,trackRight,groundY,friction,wet);
  }else trails.stop();
  // Braking mist and puddle spray are already emitted by the ground pass.
  if(skid>.045&&rear.length>=2&&!wet){
   puffTimer+=dt*(isRival?7+6*skid:13+14*skid);
   const pairs=Math.floor(puffTimer);puffTimer-=pairs;
   for(let i=0;i<pairs;i++){
    const shift=dt*speed*(i+.1)/pairs;
    emit(a.copy(leftTire).addScaledVector(back,shift),SMOKE,skid,-1);
    emit(a.copy(rightTire).addScaledVector(back,shift),SMOKE,skid,1)
   }
   sparkTimer+=trackKey==='garden'?0:dt*clamp((skid-.47)*2)*(isRival?5:14);
   while(sparkTimer>=1){
    sparkTimer--;const left=Math.random()<.5;
    emit(left?leftTire:rightTire,STREAK,skid,left?-1:1)
   }
  }else{puffTimer=sparkTimer=0}
  trails.draw(time);updateParticles(dt);
  if(power>.02&&nozzles.length){
   traceExhaust();glintTimer+=dt*power*(isRival?5:13);const flash=glintTimer>=1;glintTimer%=1;
   for(const nozzle of nozzles)jet(nozzle,power,flash);
   // A pool of cyan light under the jets on the flat. Fold it into the
   // existing additive pass instead of adding real-time lights per nozzle.
   if(!isRival&&!airborne){
    const pitch=player.shadow?player.shadow.rotation.x+Math.PI*.5:car.rotation.x;
    const brightness=clamp(1-Math.abs(pitch)*18);
    if(brightness>0){
     historyPoint.copy(center).addScaledVector(groundDir,-.87);historyPoint.y=groundY+.103;
     axis.copy(trackRight).multiplyScalar(1.46*power);
     tangent.copy(groundDir).multiplyScalar(2.1*power);
     a.copy(historyPoint).sub(axis).sub(tangent);b.copy(historyPoint).add(axis).sub(tangent);
     c.copy(historyPoint).sub(axis).add(tangent);d.copy(historyPoint).add(axis).add(tangent);
     glow.quad(a,b,c,d,LIGHT,aqua,brightness*power*(.39+.032*Math.sin(time*34)))
    }
   }
  }else{wakeLength=0;glintTimer=0}
  flush()
 }
 return {update,reset}
}
