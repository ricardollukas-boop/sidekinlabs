// The camera and deck follow the mean slope. The suspension also samples
// each individual tread, blending the two axle contacts near a nosing.
const unit=x=>Math.min(1,Math.max(0,x));
export const houseFloor=x=>-12*unit((x+14)/28);
export function crossing(p,route){
 const stairs=Math.abs(p.z-route.down)<6,inside=Math.abs(p.x)<14;
 return {kind:inside?(stairs?'stairs':'bridge'):'floor',step:inside&&stairs?Math.floor((p.x+14)/2):-1,variant:route.variant}
}
function tread(x){
 const a=(x+14)/2,i=Math.floor(a);
 // An axle rolls past the lip before it moves down to the next tread.
 const u=unit((a-i-.045)/.575);
 return -(12/14)*Math.min(14,Math.max(0,i-1+u*u*(3-2*u)))
}
export function ride(c,config,ground,dt){
 const {x,z}=c.g.position,stairs=Math.abs(z-config.down)<6;
 const dx=Math.sin(c.angle),slope=unit((15.4-Math.abs(x))/2.8),inStep=stairs&&x>-15.6&&x<16.6;
 if(!c.airborne&&c.speed>4)c.speed+=slope*dt*dx*(dx>0?3.1:c.model==='trail'?1.05:2.35);
 if(!inStep&&!c.onSteps)return ground;
 c.onSteps=inStep;
 if(!inStep){for(const w of c.wheels)w.pivot.position.y=w.radius;return ground}
 const pitch=c.g.rotation?.x??Math.atan(12/28)*dx*slope,sn=Math.sin(pitch),cs=Math.cos(pitch),side=Math.cos(c.angle);
 // The extremal loaded wheel constrains the chassis. The remaining travel
 // is taken up by the four springs, so the body never follows the sawtooth.
 let load=-Infinity;
 for(const w of c.wheels){
  const v=w.pivot.position;
  const axle=x+dx*(v.z*cs+w.radius*sn)+side*v.x;
  w.contact=tread(axle)+v.z*sn+w.radius*(1-cs);
  load=Math.max(load,w.contact)
 }
 const line=houseFloor(x-1.32);
 const y=Math.min(ground+.646,Math.max(load-.205,Math.min(0,line*.74+load*.26)));
 for(const w of c.wheels){
  const delta=(w.contact-y-.058)/cs;
  w.pivot.position.y=w.radius+Math.max(-.155,Math.min(.155,delta))
 }
 return y
}
// Fade only the furniture between the lens and the chassis. Clone shared
// finishes locally so that another piece with the same paint stays opaque.
export function cutaway(objects){
 const entries=objects.map(g=>{
  const cache=new Map();
  function owned(m){
   if(!cache.has(m))cache.set(m,m.clone());
   return cache.get(m)
  }
  g.traverse(o=>{if(o.isMesh)o.material=Array.isArray(o.material)?o.material.map(owned):owned(o.material)});
  return {g,parts:[...cache.values()].map(m=>[m,m.opacity,m.transparent,m.depthWrite]),last:1}
 });
 return (p,cam)=>{
  for(const group of entries){
   const {g,parts}=group,q=g.userData.center||g.position,{halfX,halfY,halfZ}=g.userData;
   let d=4;
   for(let j=0;j<=18;j++){
    const a=j/18;
    const x=p.x+(cam.x-p.x)*a,z=p.z+(cam.z-p.z)*a,y=p.y+.87+(cam.y-p.y-.87)*a;
    d=Math.min(d,Math.max(Math.abs(x-q.x)-halfX,Math.abs(z-q.z)-halfZ,Math.abs(y-q.y)-(halfY||2)))
   }
   const f=unit((d-1.45)/2.5);
   if(group.last===f)continue;
   g.visible=f>0;
   if(f>0)for(const [m,o,transparent,depth] of parts){
    const t=transparent||f<1;
    if(m.transparent!==t){m.transparent=t;m.needsUpdate=true}
    m.opacity=o*f*f*(3-2*f);m.depthWrite=depth&&f===1
   }
   group.last=f
  }
 }
}
