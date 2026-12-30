// The device axes stay in their natural orientation when the screen turns.
// Project gravity along the display's right edge so a clockwise roll always
// steers right, even across the Euler angle wrap on an upright phone.
const rad=Math.PI/180;
function roll(beta,gamma,angle){
 const b=beta*rad,g=gamma*rad,a=angle*rad;
 const x=Math.cos(b)*Math.sin(g),y=Math.sin(b);
 const right=x*Math.cos(a)+y*Math.sin(a);
 // Keep a usable range with the device nearly flat.
 return Math.asin(right/Math.max(.78,Math.hypot(x,y),Math.abs(right)))/rad
}
export function createTilt({onSample,onStatus}){
 let generation=0,granted=false,watchdog,state;
 let last=null,zero=0,value=0,stamp,axis,settle;
 function center(){
  zero=last??0;value=0;onSample(0)
 }
 function stop(){
  generation++;clearTimeout(watchdog);
  window.removeEventListener('deviceorientation',read);
  last=null;axis=null;state=null;settle=0;center()
 }
 function report(s){
  if(s!==state){state=s;onStatus(s)}
 }
 function stale(){
  // Some browsers go quiet when stationary. Keep listening for recovery.
  if(state!=='pending'&&state!=='ready')return;
  value=0;onSample(0);
  if(!granted&&typeof window.DeviceOrientationEvent?.requestPermission==='function')report('permission');
  else report('unavailable')
 }
 function read({beta,gamma}){
  if(!Number.isFinite(beta)||!Number.isFinite(gamma)||!state)return;
  clearTimeout(watchdog);watchdog=setTimeout(stale,2200);
  const now=performance.now(),angle=window.screen?.orientation?.angle??window.orientation??0;
  const dt=Math.max(8,now-stamp);stamp=now;
  const first=last===null;
  last=roll(beta,gamma,angle);
  if(!first&&angle!==axis)settle=now+300;
  axis=angle;granted=true;
  if(first||now<settle){center();report('ready');return}
  const delta=last-zero,aim=Math.sign(delta)*Math.min(1,Math.max(0,(Math.abs(delta)-2.3)/22));
  value+=(aim-value)*(1-Math.exp(-dt/48));
  if(Math.abs(value)<.008)value=0;
  report('ready');
  onSample(value)
 }
 async function start(ask=false){
  stop();
  const token=generation,api=window.DeviceOrientationEvent;
  if(!api||window.isSecureContext===false){report('unavailable');return}
  report('pending');
  if(ask&&!granted&&typeof api.requestPermission==='function'){
   try{
    const permission=await api.requestPermission();
    if(token!==generation)return;
    if(permission!=='granted'){report('denied');return}
    granted=true
   }catch{
    if(token===generation)report('denied');
    return
   }
  }
  if(token!==generation)return;
  // Listen first on resume. A previously authorised page can start receiving
  // values without showing another prompt.
  window.addEventListener('deviceorientation',read);
  watchdog=setTimeout(stale,1800)
 }
 return {start,stop,center}
}
