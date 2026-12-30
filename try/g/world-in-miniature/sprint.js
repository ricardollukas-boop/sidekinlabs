// Optional jump lanes are independent of the mandatory furniture crossings.
// The approach and exit use normal track distance. Only the diagonal itself
// maps metres to the longer corner, and every driver uses the same mapping.
const clamp=(a,lo,hi)=>Math.max(lo,Math.min(hi,a));
const mix=(a,b,t)=>a+(b-a)*t;
const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
export function shortcut({racers,player,power,input,cut,LEN,sample,deck,motor,fx,projectShadow,updateCarWheels,meter,release,collect}){
 const j=cut.jump,b=cut.begin,e=cut.end,L=cut.distance,diagonal=cut.point(0),scale=(e-b)/L;
 const after=sample(e),exitTurn=Math.acos(clamp(after.dx*diagonal.dx+after.dz*diagonal.dz,-1,1));
 const mergeSpeed=clamp(26-exitTurn*5.6,15.4,24);
 const near=22,blend=2.85;
 let wonAt=-10;
 const battery=c=>c===player?power:c.power;
 const offset=c=>c.progress-Math.floor(Math.max(0,c.progress)/LEN)*LEN-b;
 const toS=d=>d<0?b+d:d>L?e+d-L:b+d*scale;
 function offer(c){
  if(!j||c.sprint||c.flight||c.airborne||c.finish!==null||c.speed<0)return false;
  const s=offset(c);
  if(s< -near||s>1.8)return false;
  const q=sample(b+s),p=c.g.position;
  return Math.hypot(p.x-q.x,p.z-q.z)<5.4&&Math.sin(c.angle)*q.dx+Math.cos(c.angle)*q.dz>.32
 }
 // Round both junctions. Large changes of direction are spread over the
 // merge, rather than changing the direction of a car in a single tick.
 function path(d){
  if(d< -blend)return sample(b+d);
  if(d>L+blend)return sample(e+d-L);
  if(d>=blend&&d<=L-blend)return cut.point(d/L);
  const enter=d<blend,at=enter?b:e;
  const x=enter?d:d-L,t=(x+blend)/(2*blend),u=1-t;
  const start=enter?sample(b-blend):cut.point(1-blend/L);
  const end=enter?cut.point(blend/L):sample(e+blend);
  const corner=sample(at);
  const k=(s)=>u*u*start[s]+2*u*t*corner[s]+t*t*end[s];
  const deriv=(s)=>u*(corner[s]-start[s])+t*(end[s]-corner[s]);
  const dx=deriv('x'),dz=deriv('z'),l=Math.hypot(dx,dz)||1;
  return {x:k('x'),z:k('z'),dx:dx/l,dz:dz/l,rx:dz/l,rz:-dx/l}
 }
 function enter(c,lit,manual=false){
  if(!j||c.flight||c.sprint)return false;
  const p=c.g.position,raw=offset(c);
  const d=manual?clamp(cut.projection(p.x,p.z).t*L,0,j.lip-.22):clamp(raw,-near,1.8);
  const start=path(d),lap=Math.max(0,Math.floor(c.progress/LEN));
  c.sprint={mode:'ramp',lit:!!lit,lap,d,init:d,off:0,ox:p.x-start.x,oz:p.z-start.z,oy:p.y-cut.base-.075,
   slack:Math.max(1.1,Math.min(7,j.lip-d)),t:0,sideVelocity:0,prev:raw+b,won:false};
  c.armed=!!lit;c.inCut=d>=0;c.airborne=false;c.vy=0;c.compression=0;c.g.scale.y=1;
  if(c===player)wonAt=-10;
  return true
 }
 function manual(c,dt){
  if(!j||c.airborne||c.sprint||c.speed<2||c.cutUsed)return false;
  const s=offset(c);
  if(s< -3||s>j.lip*scale+2)return false;
  const p=c.g.position,k=cut.projection(p.x,p.z),d=k.t*L;
  if(d<.5||d>=j.lip-.08||k.dist>2.72)return false;
  const q=sample(c.lastS),distance=Math.hypot(q.x-p.x,q.z-p.z);
  const direction=Math.sin(c.angle)*diagonal.dx+Math.cos(c.angle)*diagonal.dz;
  const straight=Math.sin(c.angle)*q.dx+Math.cos(c.angle)*q.dz;
  if(direction<.67||distance<1.35||k.dist+.23>=distance||direction<straight+.028)return false;
  // Only commit after the car has physically turned onto the branch.
  // Crossing the paint on the main road must never spend a charge.
  if(!enter(c,false,true))return false;
  c.sprint.auto=true;
  if(!input.brake)ignite(c);
  return true
 }
 // Steering into the lane and tapping the bolt share the same transaction.
 function ignite(c){
  const a=c.sprint,cell=battery(c);
  if(!j||(a?(a.mode!=='ramp'||a.lit):!offer(c)))return false;
  const running=cell.active;
  if(!cell.reserve())return false;
  if(a){a.lit=true;c.armed=true}else enter(c,true);
  if(!running){
   c.bursts++;
   if(c===player)motor.cue('boost',1)
  }
  return true
 }
 function impulse(c,a){
  const ok=a.lit&&c.speed*3.6>=j.goal;
  a.t=0;a.d=j.lip;a.mode='air';c.airborne=true;c.airTime=0;
  a.success=ok;a.startSpeed=c.speed;
  // Nitro extends the range. The main drive alone runs out of thrust
  // before the far lip, even for a fully tuned engine.
  a.T=clamp(j.reach/Math.max(12,c.speed),.49,.9);
  a.range=ok?j.reach:j.span*clamp(.30+.29*c.speed/(j.goal/3.6),.26,.64);
  a.peak=ok?j.apex:.62;c.vy=4*a.peak/a.T;
  if(c.shadow)c.shadow.visible=false;
  if(c===player)motor.cue('launch',ok?1:.57)
 }
 function success(c,a,time){
  a.d=j.lip+j.reach;a.mode='out';a.won=true;
  c.speed=a.startSpeed*.965;c.compression=.16;c.airborne=false;c.vy=0;c.armed=false;
  const cell=battery(c);cell.clear();
  if(c.scoredLap!==a.lap){
   cell.land(j.span);c.scoredLap=a.lap;c.cutCount++
  }
  if(c===player){motor.cue('touchdown',1);wonAt=time}
 }
 function fall(c,a){
  a.mode='fall';a.lit=false;c.armed=false;const cell=battery(c);cell.clear();
  a.holdD=a.d;a.oxFall=a.off;a.hitSpeed=c.speed;a.t=0;
  a.yFall=Math.max(.32,c.g.position.y-cut.base-.075);
  a.startV=clamp(c.vy,-10,0);
  a.limit=Math.min(a.d+.47,j.end-1.1);
  c.speed*=.22;c.boost=0
 }
 function finish(c,a,time){
  const q=sample(e+blend),s=e+blend;
  c.progress=a.lap*LEN+s;c.lastS=s;c.g.position.set(q.x,cut.base+.075,q.z);
  c.angle=Math.atan2(q.dx,q.dz);c.g.rotation.set(0,c.angle,0);
  c.speed=Math.min(c.speed,mergeSpeed);c.lane=0;c.sideSpeed=0;c.armed=false;
  c.inCut=false;c.sprint=null;c.airborne=false;c.cutUsed=true;c.boost=c.drift=0;
  if(c.shadow)c.shadow.visible=true;
  projectShadow(c,cut.base,0);
  if(c===player)release(c);
  else c.nextBoost=time+1.2
 }
 function place(c,a,dt,y,pitch,dir){
  const p=c.g.position,q=path(a.d),mine=c===player;
  const err=1-ease((a.d-a.init)/a.slack);
  const lane=a.off*(1-ease((a.d-j.flat)/(L-j.flat)));
  p.set(q.x+q.dz*lane+a.ox*err,y+.075+a.oy*err,q.z-q.dx*lane+a.oz*err);
  const wanted=Math.atan2(q.dx,q.dz)+Math.atan2(a.sideVelocity,Math.max(c.speed,10))*.45;
  c.angle+=turn(c.angle,wanted)*(1-Math.exp(-dt*21));
  const roll=a.mode==='fall'?.33*Math.sign(a.off||1):-dir*(c.airborne?.126:.048);
  c.g.rotation.set(mix(c.g.rotation.x,pitch,1-Math.exp(-dt*14)),c.angle,mix(c.g.rotation.z,roll,1-Math.exp(-dt*10)));
  c.brakeLight.emissiveIntensity=mine&&input.brake?1.15:.12;
  if(c.shadow){
   c.shadow.visible=true;
   if(a.mode==='air'){
    // Follow the car over the floor beneath the gap, then transfer the
    // shadow to the orange landing pad as the axles pass its edge.
    const pad=a.d>=j.end&&Math.abs(a.off)<2.75;
    projectShadow(c,pad?j.y(a.d):deck.visible?j.floor(a.d):cut.base,0);
    if(pad)c.shadow.material.opacity*=ease((a.d-j.end)/(j.reach-j.span))
   }else projectShadow(c,c.airborne?cut.base:y,c.airborne?0:pitch)
  }
  updateCarWheels(c,dt,dir*.64);
  c.inCut=a.d>=0&&a.d<=L;
  // Ease the equivalent progress onto the diagonal when turning in
  // manually. A corner with a tight return must never award a free jump.
  const s=Math.max(a.prev,mix(toS(a.d),a.prev+dt*c.speed,.82*err));
  c.lastS=a.prev=s;c.progress=a.lap*LEN+s;
  if(mine&&a.mode!=='climb'&&a.mode!=='fall')collect()
 }
 function advance(c,dt,time,dir=0){
  const a=c.sprint,cell=battery(c),mine=c===player;
  const brake=mine&&input.brake,gas=!mine||input.gas;
  if(deck.visible&&a.mode==='out'&&a.d>=j.end+1.74){
   deck.visible=racers.some(o=>o.sprint?.mode==='climb'||
    (o.sprint?.mode==='out'&&!o.sprint.won&&o.sprint.d<j.end+1.74))
  }
  // Delay activation if the driver is holding the brake on entry.
  if(a.auto&&!brake&&!a.lit&&a.mode==='ramp')ignite(c);
  if(a.lit||!cell.value)a.auto=false;
  a.t+=dt;c.drift=0;c.boost=cell.boost;
  if(a.mode==='ramp'||a.mode==='out'){
   const launch=a.mode==='ramp',push=launch&&a.lit;
   if(brake&&push){a.lit=false;c.armed=false;cell.clear()}
   const target=launch?c.stats.top*(push?1.42:1.08):mergeSpeed;
   const thrust=push?1.97:1.22;
   if(brake)c.speed=Math.max(0,c.speed-c.stats.brake*dt*1.35);
   else if(gas||push)c.speed+=clamp(target-c.speed,-dt*18,c.stats.acc*thrust*dt);
   else c.speed=Math.max(0,c.speed-dt*6);
   a.d+=c.speed*dt;
   if(a.d>L+blend){finish(c,a,time);return}
   if(launch){
    const factor=clamp((a.d+1)/4,0,1);
    a.off=clamp(a.off+dir*dt*2.9*factor,-1.32,1.32);
    if(a.d>=j.lip)impulse(c,a)
   }else a.off*=Math.exp(-dt*5.3);
   const pitch=-Math.atan2(j.y(a.d+.22)-j.y(a.d-.22),.44);
   place(c,a,dt,j.y(a.d),pitch,dir);return
  }
  if(a.mode==='air'){
   const u=clamp(a.t/a.T,0,1);
   c.airTime=a.t;c.vy=4*a.peak*(1-2*u)/a.T;
   a.sideVelocity=mix(a.sideVelocity,dir*6.8,1-Math.exp(-dt*7.6));
   a.off+=dt*a.sideVelocity;
   a.d=j.lip+a.range*u;
   const y=cut.base+j.height+4*a.peak*u*(1-u);
   const pitch=clamp(-Math.atan2(c.vy,Math.max(10,c.speed))*.77,-.54,.52);
   if(!a.success&&u>=.64||a.d>=j.end-1.15&&Math.abs(a.off)>2.57)fall(c,a);
   else if(u>=1)success(c,a,time);
   place(c,a,dt,y,pitch,dir);
   if(a.won&&mine)fx.impact('touchdown');
   return
  }
  if(a.mode==='fall'){
   a.d=mix(a.holdD,a.limit,ease(a.t/.45));
   a.sideVelocity=0;
   const h=a.yFall+a.startV*a.t-17*a.t*a.t;
   c.vy=a.startV-34*a.t;
   place(c,a,dt,cut.base+Math.max(0,h),.62,0);
   if(h<=0){
    a.mode='climb';a.t=0;a.impact=a.d;a.impactOff=a.off;
    a.first=j.lip+.315*j.span;
    c.airborne=false;c.vy=c.speed=0;
    if(c.shadow)c.shadow.visible=true;
    if(mine){motor.cue('floor',.92);fx.impact('floor')}
   }
   return
  }
  // Roll back to the foot of the folding recovery ramp before it deploys.
  // Waiting at the bottom never brings the driver back onto the course.
  if(a.mode==='climb'){
   const settle=.61;
   if(a.t<settle){
    const k=ease(a.t/settle);
    a.d=mix(a.impact,a.first,k);a.off=(1-k)*a.impactOff;
    place(c,a,dt,cut.base+.17*Math.sin(k*Math.PI),0,0);return
   }
   deck.visible=true;
   const force=brake?-21:gas?c.stats.acc*.52:-7.2;
   c.speed=clamp(c.speed+force*dt,0,7.75);
   const slope=(j.floor(a.d+.15)-j.floor(a.d-.15))/.30;
   a.d=Math.min(j.end,a.d+c.speed*dt/Math.sqrt(1+slope*slope));
   a.off=clamp(a.off+dir*dt*Math.min(2.4,c.speed*.47),-1.05,1.05);
   place(c,a,dt,j.floor(a.d),-Math.atan(slope),dir);
   if(a.d>=j.end){
    a.mode='out';
    c.speed=Math.min(c.speed,7.75)
   }
  }
 }
 function hud(state,time){
  if(state!=='race')return meter('off');
  const c=player,a=c.sprint;
  if(time-wonAt<.89)return meter('win');
  if(!a){
   if(!offer(c))return meter('off');
   return meter(power.value>0?'offer':'empty',0,0,0,clamp(1+offset(c)/near,0,1),j.side)
  }
  const v=3.6*c.speed;
  switch(a.mode){
   case 'ramp':return meter(a.lit?'armed':a.auto?'need':power.value>0?'resumeBoost':'depleted',v,j.goal,j.lip-a.d,v/j.goal,j.side);
   case 'air':return meter('air',v,j.goal,j.end-a.d,a.t/a.T);
   case 'fall':return meter('miss');
   case 'climb':return meter('recover',v,0,j.end-a.d,a.t<.61?0:(a.d-a.first)/(j.end-a.first));
   default:return meter('off')
  }
 }
 return {offer,manual,ignite,enter,advance,hud,reset(){wonAt=-10;if(deck)deck.visible=false}}
}
