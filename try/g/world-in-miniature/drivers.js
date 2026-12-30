// Each driver plans in metres along its chosen line. Only the lap scorer
// maps the bridge back to the equivalent progress on the main course.
import {makeNitro} from './nitro.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const mod=(x,L)=>((x%L)+L)%L;
const turn=(a,b)=>Math.atan2(a.dz*b.dx-a.dx*b.dz,a.dx*b.dx+a.dz*b.dz);
const drivers=[
 // Standing-start sprinter, late-braking drifter, patient overtaker.
 {line:.45,pace:1.018,corner:.94,gas:1.035,drift:.26,save:18,wait:2.25,react:.04},
 {line:-.65,pace:.982,corner:1.09,gas:.99,drift:.16,save:27,wait:2.8,react:.095},
 {line:-.16,pace:1,corner:1,gas:1,drift:.215,save:41,wait:3.1,react:.075}
];

function racingLine(sample,LEN,cut,short){
 const bridge=cut.end-cut.begin,save=short?bridge-cut.distance:0;
 const length=LEN-save,exit=cut.begin+cut.distance;
 function raw(d){
  d=mod(d,length);
  if(!short||d<cut.begin)return sample(d);
  if(d>exit)return sample(d+save);
  return cut.point((d-cut.begin)/cut.distance)
 }
 function convert(s){
  if(!short||s<=cut.begin)return s;
  return s>=cut.end?s-save:cut.begin+(s-cut.begin)*cut.distance/bridge
 }
 function inverse(d){
  if(!short||d<=cut.begin)return d;
  return d>=exit?d+save:cut.begin+(d-cut.begin)*bridge/cut.distance
 }
 // Round the two junctions within the actual track width. Smooth tight
 // hairpins too, so a change of normal can't snap the car across a lane.
 const n=Math.ceil(length/.32),ds=length/n,points=[];
 for(let i=0;i<n;i++){
  let x=0,z=0;
  for(let k=-5;k<=5;k++){
   const q=raw(i*ds+k*.69),w=6-Math.abs(k);
   x+=q.x*w;z+=q.z*w
  }
  points.push({x:x/36,z:z/36})
 }
 for(let i=0;i<n;i++){
  const p=points[i],a=points[(i+n-1)%n],b=points[(i+1)%n];
  const dist=Math.max(.01,Math.hypot(b.x-a.x,b.z-a.z));
  p.dx=(b.x-a.x)/dist;p.dz=(b.z-a.z)/dist;p.scale=dist/(2*ds)
 }
 for(let i=0;i<n;i++){
  const p=points[i];
  p.bend=turn(points[(i+n-3)%n],points[(i+3)%n])/(6*ds*p.scale);
  p.curve=turn(points[(i+n-6)%n],points[(i+14)%n]);
  p.next=turn(points[(i+6)%n],points[(i+27)%n]);
  p.far=turn(points[(i+25)%n],points[(i+46)%n])
 }
 function get(d){
  const f=mod(d,length)/ds,i=Math.floor(f),a=points[i%n],b=points[(i+1)%n],t=f-i;
  return {x:mix(a.x,b.x,t),z:mix(a.z,b.z,t),dx:mix(a.dx,b.dx,t),dz:mix(a.dz,b.dz,t),
   bend:mix(a.bend,b.bend,t),scale:mix(a.scale,b.scale,t),curve:mix(a.curve,b.curve,t),
   next:mix(a.next,b.next,t),far:mix(a.far,b.far,t)}
 }
 return {convert,inverse,get,length,exit}
}

export function createGrid({laps,runBranch,armBranch,advanceFlight,sample,LEN,cut,trackKey,obstacles,solidRects,slippery,stage,variant,
 racers,player,suspension,updateCarWheels}){
 const normal=racingLine(sample,LEN,cut,false),bypass=racingLine(sample,LEN,cut,true);
 const savings=LEN-bypass.length;
 let round=-1;
 const rivals=racers.slice(1);
 rivals.forEach((c,i)=>{c.power=makeNitro();c.style=drivers[i];c.index=i});
 function reset(){
  round++;
  for(const c of rivals){
   c.power.clear(true);if(cut.jump)c.power.startCharge();
   c.drift=c.boost=c.wet=c.hit=c.sideSpeed=c.brakeTime=c.passTime=c.nextBoost=0;
   c.decision=-1;c.shortLap=-1;c.previousSide=c.lane>0?1:-1;
   const surface=trackKey==='garden'?.89+c.stats.rough*.13:1;
   const technical=variant===2&&trackKey==='garden'?.954:1;
   c.aiBase=((14.22+(stage%4)*.73+variant*1.36)*c.style.pace+
    (c.stats.top-21)*.12)*surface*technical;
  }
 }
 function decide(c,lap){
  // Always leave a rival on the regular circuit. Rotate first choice,
  // then consider traffic and the actual time the bridge could save.
  c.decision=lap;
  const order=mod(c.index-lap-stage-round,3);
  const gap=player.progress-c.progress;
  const queue=rivals.some(o=>o!==c&&o.shortLap===lap&&Math.abs(o.progress-c.progress)<6.2);
  const contested=gap>0&&gap<18;
  const priority=order===0;
  const behind=rivals.some(o=>o!==c&&o.progress>c.progress+3.6);
  const spare=order===1&&!queue&&(savings>14||savings>7&&contested||lap===laps-1&&behind);
  if(priority||spare)c.shortLap=lap
 }
 function plan(c,s,lap){
  if(c.finish!==null)return normal;
  if(c.decision!==lap&&s>=cut.begin-13&&s<cut.begin-4)decide(c,lap);
  if(!cut.jump&&c.shortLap===lap&&s<=cut.end+5)return bypass;
  return normal
 }
 function aheadOf(c,p,other){
  const dx=other.g.position.x-c.g.position.x,dz=other.g.position.z-c.g.position.z;
  const along=dx*p.dx+dz*p.dz;
  const lateral=dx*p.dz-dz*p.dx;
  return {along,lateral}
 }
 // Look for a clear lane in world space so racing side by side, approaching
 // the same shortcut from different lines and merging back all work alike.
 function traffic(c,p,path,d,limit,goal,dt){
  let cap=99,room=99,passing=false,challenged=false,threat=null,block=13;
  let lo=-limit,hi=limit;
  c.passTime=Math.max(0,c.passTime-dt);
  for(const other of racers){
   if(c===other||other.sprint||other.flight||other.finish!==null)continue;
   const {along,lateral}=aheadOf(c,p,other);
   if(along< -6||along>13||Math.abs(lateral)>6.9||Math.abs(c.g.position.y-other.g.position.y)>1.7)continue;
   // A car running along a different arm of a hairpin isn't a blocker.
   const align=Math.sin(other.angle)*p.dx+Math.cos(other.angle)*p.dz;
   if(align<-.12&&along>4.1)continue;
   const gap=mod(other.progress-c.progress+LEN/2,LEN)-LEN/2;
   if(Math.abs(gap)>18&&Math.abs(along)>4.7)continue;
   const near=path.get(d+Math.max(0,along));
   const offset=(other.g.position.x-near.x)*near.dz-(other.g.position.z-near.z)*near.dx;
   if(along>1.1&&along<12)passing=true;
   if(along<.9&&other.speed>c.speed-.5)challenged=true;
   if(Math.abs(along)<4.15&&Math.abs(lateral)<4.9){
    const side=lateral<0||(lateral===0&&c.index%2===0)?1:-1;
    if(side>0)lo=Math.max(lo,offset+2.38);
    else hi=Math.min(hi,offset-2.38)
   }
   if(along<=.01||along>=block)continue;
   if(Math.abs(offset-c.lane)<2.3||Math.abs(lateral)<2.2&&along<4.5){
    block=along;threat={other,offset};
    if(along<6.6&&Math.abs(lateral)<2.18){
     cap=Math.min(cap,Math.max(2.2,other.speed+2.6*(along-4.32)));
     if(other!==player&&Math.abs(lateral)<1.99&&align>.35)room=Math.min(room,Math.max(0,along-3.66))
    }
   }
  }
  if(threat&&block<10.8){
   const offset=threat.offset;
   if(!c.passTime||Math.abs(c.passLane-offset)<1.94){
    const side=Math.abs(c.lane-offset)>.55?Math.sign(c.lane-offset):
      Math.abs(offset)>.36?-Math.sign(offset):c.previousSide;
    const one=offset+side*2.82,other=offset-side*2.82;
    c.passLane=clamp(Math.abs(one)>limit+.33&&Math.abs(other)<Math.abs(one)?other:one,-limit,limit);
    c.previousSide=Math.sign(c.passLane)||side
   }
   c.passTime=.49
  }
  if(c.passTime>0)goal=c.passLane;
  let hazard=false,nearest=11.75;
  // Look ahead along the route before taking evasive action. Rolling
  // hazards can cross the verge from either side of the circuit.
  for(const ob of obstacles){
   if(ob.active===false)continue;
   const dx=ob.o.position.x-p.x,dz=ob.o.position.z-p.z;
   const a=dx*p.dx+dz*p.dz;
   if(a< -1.1||a>nearest||Math.abs(dx*p.dz-dz*p.dx)>8.8)continue;
   const q=path.get(d+a);
   const ahead=ob.kind==='vacuum'||ob.kind==='drop'?clamp(a/Math.max(6,c.speed),0,.56):0;
   const off=(ob.o.position.x-q.x)*q.dz-(ob.o.position.z-q.z)*q.dx+(ahead?ahead*(ob.vx*q.dz-ob.vz*q.dx):0);
   if(Math.abs(off)>4.6+ob.r||Math.abs(off-goal)>ob.r+1.54&&Math.abs(off-c.lane)>ob.r+1.54)continue;
   const want=ob.r+1.52;
   const side=Math.abs(off)>.45?-Math.sign(off):Math.sign(c.lane-off)||c.previousSide;
   goal=off+side*want;hazard=true;nearest=a
  }
  if(lo<=hi)goal=clamp(goal,lo,hi);
  return {lane:clamp(goal,-limit,limit),cap,room,hazard,passing,challenged}
 }
 function contact(c){
  if(c.hit>0||c.airborne)return;
  const p=c.g.position;
  let push=0;
  for(const obstacle of obstacles){
   if(obstacle.active===false)continue;
   const {o,r}=obstacle;
   const x=p.x-o.position.x,z=p.z-o.position.z;
   if(x*x+z*z>(r+.96)**2)continue;
   push=Math.sign(x*Math.cos(c.angle)-z*Math.sin(c.angle))||c.previousSide;break
  }
  if(!push)for(const ob of solidRects){
   const x=p.x-ob.x,z=p.z-ob.z;
   if(Math.abs(x)+Math.abs(z)>2*(ob.w+ob.d+2.2))continue;
   const ca=Math.cos(ob.angle),sa=Math.sin(ob.angle);
   if(Math.abs(x*ca-z*sa)<ob.w+1&&Math.abs(x*sa+z*ca)<ob.d+1){
    push=Math.sign(x*Math.cos(c.angle)-z*Math.sin(c.angle))||c.previousSide;break
   }
  }
  if(push){
   c.hit=.43;c.speed*=c.model==='pickup'?.76:.57;
   c.sideSpeed+=push*1.75;c.brakeTime=.2
  }
 }
 function drive(c,dt,elapsed){
  if(c.sprint){runBranch(c,dt,elapsed);return}
  if(c.flight){advanceFlight(c,dt);return}
  const lap=Math.max(0,Math.floor(c.progress/LEN)),s=c.progress-lap*LEN;
  const path=plan(c,s,lap),d=path.convert(s),p=path.get(d);
  if(cut.jump&&c.shortLap===lap&&s>cut.begin-10&&s<cut.begin+.4&&!c.airborne){
   if(armBranch(c)){runBranch(c,dt,elapsed);return}
  }
  const side=Math.sign(p.curve),bend=Math.abs(p.curve),next=Math.abs(p.next),far=Math.abs(p.far);
  const bridge=path===bypass&&s>=cut.begin&&s<cut.end;
  const pre=path===bypass&&d<cut.begin?clamp(1-(cut.begin-d)/8,0,1):0;
  const limit=bridge?1.32:mix(2.94,1.32,pre);
  const style=c.style,battery=c.power;
  c.hit=Math.max(0,c.hit-dt);c.wet=Math.max(0,c.wet-dt);c.brakeTime=Math.max(0,c.brakeTime-dt);
  if(!c.airborne)for(const patch of slippery){
   const x=c.g.position.x-patch.x,z=c.g.position.z-patch.z;
   if(x*x+z*z<patch.r*patch.r)c.wet=patch.slip*c.stats.mud
  }
  // Set up wide before a corner, clip the inside, then let the rear step
  // outward under power. Heading, lateral momentum and body yaw are separate.
  const setup=clamp((p.curve*.82-p.far*.99)*1.28,-1.23,1.23);
  let lane=style.line+setup+Math.sin(.069*c.progress+c.index*2.27+lap)*.56;
  if(bridge)lane=style.line*.75;
  if(c.progress<6)lane=c.lane;
  if(c.finish!==null)lane=c.index===1?-2.44:2.44;
  const flow=traffic(c,p,path,d,limit,lane,dt);
  const corner=Math.max(bend*.86,next,far*.68);
  const hard=clamp(corner/1.2,0,1);
  const sliding=side&&bend>style.drift&&c.speed>8.4&&!bridge&&c.finish===null;
  const braked=flow.cap<c.speed-1.2;
  const sprint=LEN*laps-c.progress<20;
  const open=next<.37&&far<.58&&bend<.69;
  const exit=bend>.24&&next<bend*.74&&next<.56&&far<.78;
  const attack=flow.passing||flow.challenged||sprint;
  const enough=battery.value>=(sprint?10:attack?Math.max(13,style.save*.58):style.save);
  const reserveJump=cut.jump&&s<cut.begin&&s>cut.begin-49&&
   (c.shortLap===lap||c.decision!==lap&&mod(c.index-lap-stage-round,3)<2);
  if(!reserveJump&&c.finish===null&&battery.ready&&enough&&elapsed>=c.nextBoost&&!c.airborne&&
     !c.hit&&!c.wet&&c.speed>7&&flow.cap>c.speed+1&&!flow.hazard&&
     (open||exit||sprint&&next<.48||bridge&&path.exit-d>14)){
   if(battery.fire()){c.bursts++;c.nextBoost=elapsed+style.wait*(attack?.77:1)}
  }
  const wasDrifting=battery.sliding;
  battery.step(dt,{speed:c.speed,dir:sliding?side:0,brake:braked||c.finish!==null,
    ground:!c.airborne&&!c.wet,road:true,curve:p.curve,forward:1,
    grip:c.stats.grip,collision:c.hit>0});
  if(!wasDrifting&&battery.sliding)c.drifts++;
  const drift=c.airborne?0:battery.drift,boost=battery.active?battery.boost:0;
  let target=c.aiBase*(1-hard*(.398/style.corner))+.43*Math.sin(c.progress*.109+c.index*2.65);
  if(flow.hazard)target*=.918;
  if(c.wet)target*=1-.18*c.stats.mud;
  if(bridge)target=c.aiBase*.986;
  // Spend more of the available engine power in pursuit on the beginner
  // courses. No changes to grip, checkpoints, fuel or vehicle limits.
  if(stage<2&&player.progress>c.progress){
   target*=1+clamp((player.progress-c.progress-4)/26,0,1)*.095*(1-hard*.62)
  }
  // The same boost budget and top speed multiplier as the human driver.
  const straight=1-clamp(hard,0,1),pace=1.07+.098*straight;
  target*=pace;
  const launchZone=trackKey==='heights'&&p.z> -20&&
    ((p.x> -86&&p.x< -51)||(p.x>9&&p.x<44));
  if(launchZone)target=Math.max(target,22.65+(c.index%3)*.45);
  target=Math.min(c.stats.top*(launchZone?1.26:pace),target+drift*.42)*(1+.32*boost);
  target=Math.min(target,flow.cap);
  if(elapsed<style.react||c.finish!==null)target=0;
  if(target<c.speed-1.5&&!c.airborne)c.brakeTime=.135;
  const accel=c.stats.acc*1.19*style.gas*(1+boost*1.18);
  const diff=(target-c.speed)*(1-Math.exp(-dt*(boost?6.9:3.6)));
  c.speed=clamp(c.speed+clamp(diff,-c.stats.brake*dt,accel*dt),0,c.stats.top*1.26*1.32);
  const rear=drift*side*.69;
  const radius=p.bend?Math.abs(1/p.bend):200;
  let desired=clamp(flow.lane-rear,-limit,limit);
  if(desired*p.bend>.53)desired=Math.sign(p.bend)*radius*.53;
  const speedLimit=Math.min(c.speed*.43,flow.hazard?6.5:5.2);
  const sideTarget=clamp((desired-c.lane)*3.25,-speedLimit,speedLimit);
  const response=c.airborne?2.75:c.wet?4.15:c.stats.grip*(1-.31*drift);
  c.sideSpeed=mix(c.sideSpeed,sideTarget,1-Math.exp(-dt*response));
  c.lane=clamp(c.lane+c.sideSpeed*dt,-3.04,3.04);
  // Offset lanes travel further on the outside. Limit how close the line
  // comes to the centre of a tight hairpin, preventing a folded trajectory.
  const lateral=c.lane;
  const scale=clamp(p.scale*(1-p.bend*lateral),.43,2.2);
  const forward=Math.sqrt(Math.max(0,c.speed*c.speed-c.sideSpeed*c.sideSpeed));
  const move=Math.min(flow.room,forward*dt);
  const d2=d+move/scale,q=path.get(d2);
  const delta=path.inverse(d2)-s;
  const n=mod(s+delta,LEN);
  const nowCut=path===bypass&&n>=cut.begin&&n<cut.end;
  if(nowCut&&n>(cut.begin+cut.end)*.5&&c.scoredLap!==lap){
   c.cutCount++;c.scoredLap=lap
  }
  c.inCut=nowCut;c.lastS=n;
  c.progress+=delta;
  const position=c.g.position,oldX=position.x,oldZ=position.z;
  position.x=q.x+q.dz*lateral;position.z=q.z-q.dx*lateral;
  const dx=position.x-oldX,dz=position.z-oldZ;
  const dist=Math.hypot(dx,dz);
  const heading=Math.atan2(q.dx,q.dz)+Math.atan2(c.sideSpeed,Math.max(7,c.speed))*.72;
  c.angle+=Math.atan2(Math.sin(heading-c.angle),Math.cos(heading-c.angle))*(1-Math.exp(-dt*18));
  c.g.rotation.y=c.angle+battery.yaw;
  c.g.rotation.z=mix(c.g.rotation.z,clamp(-p.curve*.083-battery.yaw*.11,-.12,.12),1-Math.exp(-dt*7));
  suspension(c,n,delta,dt,true,nowCut);
  if(c.flight)return;
  contact(c);
  const body=c.g.rotation.y,slip=(Math.sin(body)*dz-Math.cos(body)*dx)/Math.max(.0001,dist);
  battery.score(dt,dist,slip,!c.airborne&&!c.wet&&!c.hit&&!nowCut&&c.finish===null);
  c.brakeLight.emissiveIntensity=c.brakeTime>0?1.75:.14;
  c.drift=c.airborne?0:drift;c.boost=battery.boost;
  updateCarWheels(c,dt,clamp(p.curve*.89*(1-drift)-battery.yaw*1.38+c.sideSpeed*.04,-1,1));
  if(c.finish===null&&c.progress>=LEN*laps){
   c.finish=elapsed;c.power.clear();c.drift=c.boost=0
  }
 }
 return {reset,drive}
}
