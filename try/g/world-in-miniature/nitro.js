// A power slide is initiated with an ordinary sustained steering input. The
// course tangent is only used to recognise bends, never to drive for the player.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const ease=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const segment=100/3,minimum=10;
export function makeNitro(){
 let charge=0,budget=0,boost=0,yaw=0,hold=0,side=0,sliding=false,chain=0;
 function clear(restart=false){
  if(restart)charge=0;
  budget=boost=yaw=hold=side=chain=0;sliding=false
 }
 function add(amount){
  const before=Math.floor(charge);
  charge=Math.min(100,charge+amount);
  return Math.floor(charge)-before
 }
 function startCharge(){clear(true);charge=segment}
 // Hand a running burst to the ramp instead of charging the player twice.
 // On a fresh approach even a partially filled first bar powers the jump.
 function reserve(){
  if(charge<=0)return false;
  charge=Math.max(0,charge-(budget||segment));
  if(charge<1e-6)charge=0;
  clear();boost=1;return true
 }
 function fire(){
  if(budget>0||charge<minimum)return false;
  // Budget is reserved rather than prepaid. A brake tap saves the balance.
  budget=Math.min(segment,charge);return true
 }
 function step(dt,{speed,dir,brake,ground,road,curve,forward,grip,collision}){
  if(brake||!road||collision||speed<0)budget=0;
  const used=Math.min(charge,budget,dt*segment);
  budget=Math.max(0,budget-used);
  charge=Math.max(0,charge-used);
  if(budget<1e-6)budget=0;
  if(charge<1e-6)charge=0;
  boost=ease(boost,used>0?1:0,used>0?22:10,dt);
  const valid=ground&&road&&!brake&&!collision&&speed>=8.32&&forward>.55;
  // Brief gaps between thumb taps preserve the slide. Reversal cancels it.
  if(!valid||(dir&&dir!==side)){hold=0;side=dir}
  if(valid&&dir)hold=Math.min(.21,hold+dt);
  else hold=Math.max(0,hold-dt*.89);
  // Hysteresis keeps a varying radius from repeatedly disengaging the slide.
  const inTurn=valid&&(dir||sliding)&&curve*side>(sliding?.043:.090);
  const wasSliding=sliding;
  sliding=!!inTurn&&hold>=.115;
  if(sliding&&!wasSliding)chain=0;
  const demand=clamp((speed-7)/14,.25,1)*.15+clamp(Math.abs(curve)*.28,.06,.17)+.116;
  yaw=ease(yaw,sliding?side*demand:0,sliding?10.5:grip*.82,dt);
  if(Math.abs(yaw)<.0005)yaw=0
 }
 function score(dt,distance,lateral,canScore){
  if(!sliding||distance<=0||lateral*side<.08||!canScore)return 0;
  // Both time and actual forward travel limit the reward at hairpins.
  const earned=add(Math.min(dt*44,distance*3.1)*clamp(Math.abs(lateral)*2.7,.52,1));
  chain+=earned;
  return earned
 }
 return {
  clear,startCharge,reserve,fire,step,score,land:meters=>add(clamp(Math.round(10+meters*1.48),12,34)),
  get ready(){return charge>=minimum&&!budget},get active(){return budget>0},
  get value(){return charge},get boost(){return boost},get yaw(){return yaw},
  get sliding(){return sliding},get chain(){return chain},
  get drift(){return Math.min(1,Math.abs(yaw)*2.9)}
 }
}
