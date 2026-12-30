// Furniture jumps use the same world coordinates and race clock as the track.
// The measured take-off speed determines range before any in-air steering.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), mix=(a,b,t)=>a+(b-a)*t;
const halfPi=Math.PI*.5, floor=-32,clearance=.075,gravity=32;
export function flights({racers,player,power,input,jumps,roads,roadMeshes,nearest,projectShadow,
 updateCarWheels,motor,fx,release,collect,meter}){
 let landed=-2;
 function reset(){
  for(const mesh of roadMeshes)mesh.visible=false;
  landed=-2;meter('off')
 }
 function launch(c){
  const p=c.g.position,j=jumps.find(q=>p.x>q.x&&p.x<q.end&&Math.abs(p.z-q.z)<=8);
  if(!j||c.flight)return false;
  if(p.x>j.end-2.8){p.x=j.end+.01;c.speed=0;return false}
  const mine=c===player, speed=Math.max(0,c.speed),minimum=j.kmh/3.6;
  const width=j.end-j.x,ready=speed>=minimum&&Math.sin(c.angle)>.45;
  const extra=clamp((speed-minimum)*.55,0,4);
  const range=width+extra,T=Math.max(1.12,range/Math.max(minimum,speed));
  // The jump pad directs part of the velocity upwards. At the rated
  // speed the descending arc intersects the lip of the far platform.
  const vy=((j.to-j.from)/T+gravity*T/2)*(ready?1:Math.min(.99,speed/minimum));
  const vx=ready?range/T:clamp(speed,2.9,minimum-.02);
  const z=clamp(p.z-j.z,-3.88,3.88);
  c.flight={jump:j,mode:'air',s:0,t:0,vx,vy,vz:clamp(Math.cos(c.angle)*speed*.28,-1.7,1.7),
   z,range,T,ready,startS:c.lastS,startProgress:c.progress,
   total:nearest(j.end+extra,j.z+z).s-c.lastS,speed};
  c.airborne=true;c.airTime=0;c.vy=vy;c.g.scale.y=1;
  c.jumpX=j.x;c.jumpZ=j.z+z;c.boost=c.drift=0;
  (mine?power:c.power).clear();c.brakeLight.emissiveIntensity=.12;
  if(c.shadow)c.shadow.visible=false;
  p.set(j.x,j.from+clearance,j.z+z);
  if(mine){motor.cue('launch',clamp(speed/23,.4,1));landed=-2}
  return true
 }
 function finish(c,time,land){
  const f=c.flight,j=f.jump,p=c.g.position,mine=c===player;
  const dx=land?f.range:j.end-j.x+.12;
  p.set(j.x+dx,j.to+clearance,j.z+clamp(p.z-j.z,-3.8,3.8));
  c.angle=halfPi;c.sideSpeed=0;c.lane=j.z-p.z;c.airborne=false;c.vy=0;c.compression=land?.16:0;
  c.g.rotation.set(land?.105:0,halfPi,0);
  if(c.shadow)c.shadow.visible=true;
  projectShadow(c,j.to,0);
  const s=nearest(p.x,p.z).s;
  c.progress=f.startProgress+s-f.startS;c.lastS=s;c.flight=null;
  if(land){
   c.speed=f.speed*.975;
   (mine?power:c.power).land(dx);
   if(mine){landed=time;motor.cue('touchdown',1);fx.impact('touchdown')}
  }
  roadMeshes[j.id].visible=racers.some(other=>other.flight?.jump===j&&other.flight.mode!=='air');
  if(mine)release(c)
 }
 function hitFloor(c){
  const f=c.flight,p=c.g.position,j=f.jump,first=roads[j.id].get(0);
  f.mode='climb';f.t=0;f.ox=p.x;f.oz=p.z;f.align=.58+Math.hypot(first.x-p.x,first.z-p.z)*.056;
  f.lane=0;c.speed=c.vy=0;c.airborne=false;p.y=floor+clearance;
  c.g.rotation.set(0,halfPi,0);c.angle=halfPi;
  if(c.shadow)c.shadow.visible=true;
  projectShadow(c,floor,0);
  if(c===player){motor.cue('floor',1);fx.impact('floor')}
 }
 function climb(c,dt,time,dir){
  const f=c.flight,p=c.g.position,road=roads[f.jump.id],mine=c===player;
  const brake=mine&&input.brake,gas=!mine||input.gas;
  const ease=clamp(f.t/f.align,0,1),u=ease*ease*(3-2*ease);
  if(ease<1){
   const a=road.get(0);
   p.set(mix(f.ox,a.x,u),floor+clearance+.35*Math.sin(ease*Math.PI)*(1-ease),mix(f.oz,a.z,u));
   c.angle=halfPi*(1+u);c.g.rotation.set(0,c.angle,.095*Math.sin(ease*Math.PI*3)*(1-ease));
   projectShadow(c,floor,0);return
  }
  // Rider supplies the throttle and can move across the narrow lane.
  // The guide rails handle the U turn even when the camera swings round.
  const grade=(road.get(f.s+.5).y-road.get(f.s-.5).y);
  const drive=brake?-27:gas?c.stats.acc*(1-.24*grade)-.42*c.speed:-6-6*grade;
  c.speed=clamp(c.speed+drive*dt,0,15.8);
  f.s=Math.min(road.length,f.s+dt*c.speed/Math.sqrt(1+grade*grade));
  const q=road.get(f.s),fade=Math.min(1,(road.length-f.s)/6);
  f.lane=clamp(f.lane+dir*dt*Math.min(3,c.speed*.38),-1.06,1.06);
  const off=f.lane*fade;
  p.set(q.x+q.dz*off,q.y+clearance,q.z-q.dx*off);
  c.angle=Math.atan2(q.dx,q.dz);const pitch=-Math.atan(grade);
  c.g.rotation.set(pitch,c.angle,-dir*.04*fade);
  c.brakeLight.emissiveIntensity=brake?1.5:.12;
  projectShadow(c,q.y,pitch);
  // The long detour uses only the remaining progress up to the landing.
  const step=mix(f.hold,f.total,f.s/road.length);
  c.progress=f.startProgress+step;c.lastS=f.startS+step;
  if(f.s>=road.length)finish(c,time,false)
 }
 function advance(c,dt,time,dir=0){
  const f=c.flight,j=f.jump,p=c.g.position,mine=c===player;
  f.t+=dt;updateCarWheels(c,dt,dir);
  if(f.mode==='climb'){climb(c,dt,time,dir);return}
  const dur=f.ready?Math.min(f.T,f.t):f.t;
  c.airTime=f.t;c.vy=f.vy-gravity*f.t;
  if(f.mode==='air'){
   f.vz=mix(f.vz,-dir*3.7,1-Math.exp(-dt*4.6));
   f.z+=dt*f.vz;
   p.x=j.x+f.vx*dur;p.z=j.z+f.z;
   if(f.ready&&p.x>=j.end-1.6&&Math.abs(f.z)>4.69)f.ready=false;
   if(!f.ready&&(c.vy<0||p.x>=j.end-1.8)){
    f.mode='fall';f.total=nearest(j.end+.12,j.z).s-f.startS;f.x=Math.min(j.end-1.8,p.x);
    roadMeshes[j.id].visible=true
   }
  }
  if(f.mode==='fall'){
   f.x+=f.vx*dt;
   if(f.x>j.end-1.8){f.x=j.end-1.8;f.vx=-Math.abs(f.vx)*.22}
   p.x=f.x;c.speed=Math.abs(f.vx)
  }
  p.y=j.from+clearance+f.vy*dur-gravity*dur*dur*.5;
  const pitch=clamp(-Math.atan2(c.vy,Math.max(6,f.vx))*.61,-.59,.7);
  c.angle=halfPi-Math.atan2(f.vz,Math.max(10,f.vx))*.56;
  c.g.rotation.set(mix(c.g.rotation.x,pitch,1-Math.exp(-dt*9)),c.angle,
    mix(c.g.rotation.z,f.mode==='fall'?.24:-dir*.12,1-Math.exp(-dt*5)));
  // Reattach the contact shadow to the actual receiving surface. It
  // tightens as the tyres approach, including the tile-floor landing.
  if(c.shadow){
   const plane=f.mode==='fall'?floor:j.to;
   c.shadow.visible=f.mode==='fall'||p.x>=j.end+.18;
   if(c.shadow.visible){
    projectShadow(c,plane,0);
    if(f.mode==='air')c.shadow.material.opacity*=clamp((p.x-j.end)*.74,0,1)
   }
  }
  f.hold=f.ready?f.total*dur/f.T:
   Math.max(f.hold||0,Math.min(f.total-.6,(p.x-j.x)*.66));
  c.progress=f.startProgress+f.hold;c.lastS=f.startS+f.hold;
  if(mine&&f.mode==='air')collect();
  if(f.ready&&dur>=f.T)finish(c,time,true);
  else if(p.y<=floor+clearance)hitFloor(c)
 }
 function hud(state,time){
  if(state!=='race'||!jumps.length)return meter('off');
  const p=player.g.position,f=player.flight;
  if(f){
   const id=f.jump.id;
   return meter(f.mode,0,0,Math.max(0,f.jump.end-p.x),f.mode==='climb'?f.s/roads[id].length:f.t/f.T)
  }
  if(time-landed<.86)return meter('land');
  const j=jumps.find(j=>p.x<=j.x&&p.x>=j.x-45&&Math.abs(p.z-j.z)<10);
  if(j&&Math.sin(player.angle)>.35)return meter('approach',player.speed*3.6,j.kmh,j.x-p.x,0);
  meter('off')
 }
 return {advance,launch,reset,hud}
}
