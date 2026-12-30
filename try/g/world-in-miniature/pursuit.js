// A chase follows the outside of the real racing line, with a separate
// odometer for the paws. A pass on the shortcut cannot trigger a sprint.
const unit=x=>Math.max(0,Math.min(1,x));
const ease=x=>unit(x)**2*(3-2*unit(x));
const lerp=(a,b,u)=>a+(b-a)*u;
const turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
export function pursuit(cat,range,sample,LEN,racers,cue){
 const {root,anchor,side,base}=cat,begin=anchor.s-range;
 const along=c=>((c.lastS-begin+1.5*LEN)%LEN)-.5*LEN;
 const target=root.position.clone(),prev=target.clone();
 let mode,phase,s,speed,prey,foot;
 function set(next,t){mode=next;phase=t}
 function reset(t){
  set('watch',t);s=0;speed=0;prey=null;foot=-5;
  Object.assign(cat,{stride:0,run:0,chasing:false,start:-12,swiped:true,look:0})
 }
 function nearest(){
  let best=-Infinity,chosen=null;
  for(const c of racers){
   if(c.finish!=null||c.speed<2.5||c.inCut)continue;
   const d=along(c);
   if(d< -7.5||d>range*.7||d<=best)continue;
   best=d;chosen=c
  }
  return chosen
 }
 return (t,dt,volume)=>{
  if(!t||!mode)reset(t);
  if(mode==='watch'&&t>0&&(prey=nearest())){
   set('run',t);cue('cat',volume)
  }
  let u=t-phase;
  if(mode==='run'){
   const ahead=along(prey)-s;
   // Ease into the sprint, pace the selected car and cut towards its lane.
   const pace=Math.max(8,Math.min(24,prey.speed+.96*ahead+2.3));
   speed=lerp(speed,Math.min(pace,Math.sqrt(2*65*Math.max(.01,range-s))),1-Math.exp(-dt*9));
   s=Math.min(range,s+dt*speed);
   if(s>=range-.015){
    s=range;speed=0;set('swat',t);u=0;
    cat.start=t-.34;cat.swiped=false
   }
  }else if(mode==='swat'&&u>2.06){
   set('home',t);u=0
  }else if(mode==='home'){
   speed=ease((u-.33)/.39)*Math.min(9,Math.sqrt(70*Math.max(s,.01)));
   s=Math.max(0,s-speed*dt);
   if(!s){speed=0;set('turn',t);u=0}
  }else if(mode==='turn'&&u>.85){set('watch',t);u=0}
  const q=sample(begin+s);
  // Interpolating the bank's tangent over the length of the shoulders
  // damps the heading on the shorter, tighter living room turns.
  const a=sample(begin+s-2),b=sample(begin+s+2);
  const yaw=Math.atan2(a.dx+b.dx,a.dz+b.dz);
  const inward=Math.atan2(-q.rx*side,-q.rz*side);
  let facing=0;
  if(mode==='run')facing=.82*ease(1-(range-s)/4.6);
  if(mode==='swat')facing=.82+.18*ease(u/.17);
  if(mode==='home')facing=1+ease(u/.51)*(.42+.58*ease((range-s)/5.1));
  if(mode==='turn')facing=2*(1-ease(u/.79));
  const angle=yaw+turn(yaw,inward)*facing;
  root.rotation.y=angle;
  prev.copy(root.position);
  target.set(q.x+side*q.rx*7.43,base+.042,q.z+side*q.rz*7.43);
  root.position.copy(target);
  const delta=t?target.distanceTo(prev):0;
  cat.stride+=delta;
  cat.run=mode==='run'||mode==='home'?ease(speed/8.5):0;
  cat.chasing=mode==='run';
  if(cat.run>.6&&t-foot>.31){
   cue('paws',volume*(mode==='home'?.39:1));foot=t
  }
  return mode==='swat'
 }
}
