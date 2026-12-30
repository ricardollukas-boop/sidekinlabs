// Screen coordinates are shared by the touch controls and phone sensor.
// The race converts this axis into world yaw at the point of use.
export const defaults=Object.freeze({mode:'buttons',sensitivity:100,automatic:false,swap:false});
const modes=['buttons','wheel','slide','tilt'];
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
export function readControls(data){
 return {
  mode:modes.includes(data?.mode)?data.mode:defaults.mode,
  sensitivity:Number.isFinite(data?.sensitivity)?clamp(Math.round(data.sensitivity/5)*5,60,150):100,
  automatic:data?.automatic===true,swap:data?.swap===true
 }
}
export function driveInput(settings,held,axis=0,active=true){
 const digital=active&&!!(held.left||held.right);
 const sensitivity=settings.sensitivity/100;
 let steer=0;
 if(digital)steer=Number(!!held.right)-Number(!!held.left);
 else if(active&&settings.mode!=='buttons'&&Number.isFinite(axis)){
  // Vary the near-centre response without sacrificing full steering lock.
  steer=Math.sign(axis)*Math.pow(Math.min(1,Math.abs(axis)),1/sensitivity);
 }
 const brake=active&&!!held.brake;
 const gas=active&&!brake&&!held.coast&&(settings.automatic||!!held.gas);
 return {steer,response:digital?sensitivity:1,left:steer<0,right:steer>0,gas,brake}
}
// Capture a gesture relative to the exact spot the thumb touches. A drag
// on the rim follows the angle. The hub accepts a straight horizontal drag.
export function startGesture(mode,x,y,rect){
 const cx=rect.left+rect.width*.5,cy=rect.top+rect.height*.5;
 const radius=Math.min(rect.width,rect.height)*.5;
 const rim=mode==='wheel'&&Math.hypot(x-cx,y-cy)>radius*.46;
 let angle=Math.atan2(y-cy,x-cx),value=0;
 const reach=mode==='slide'?clamp(rect.width*.32,48,110):Math.max(36,radius*.85);
 return (px,py)=>{
  if(!rim)return clamp((px-x)/reach,-1,1);
  if(Math.hypot(px-cx,py-cy)<radius*.22)return value;
  const now=Math.atan2(py-cy,px-cx),delta=now-angle;angle=now;
  value=clamp(value+Math.atan2(Math.sin(delta),Math.cos(delta))/(Math.PI*.47),-1,1);
  return value
 }
}
