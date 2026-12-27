// Manually placed eyelid outlines in each 248-pixel-tall portrait's own space.
// Entries give the eye center, radii, rotation and optional inner rim of glasses.
const Faces=(()=>{
 const portraits=[
  [[97,95,20,13.5,-.17],[154,86,15.5,13.5,-.21],'#ce693d','#f9a878','#f78f63',1.04],
  [[100,84.5,13.4,10,-.12],[143,78.8,11,9.8,-.20],'#b5542b','#f89f66','#ed8651',.93],
  [[88,102.5,16,12,.20,90,105.3,19],[141,110,15,12.5,.16,144,115,18],'#84371f','#d0723c','#be552f',1],
  [[102.6,112,15,10.8,-.16,102.7,119.2,19],[154.2,100.4,13,10.5,-.26,160.5,106.3,18],'#c3754b','#ffb782','#ee966c',.86],
  [[86.4,107.6,18,13.6,-.15],[141.3,97.6,15,13.8,-.21],'#cd6733','#fca968','#f99559',1.12],
  [[106.3,108,21.4,10.9,.27],[171,98,17.3,12.1,-.49],'#c46742','#ffc08c','#f89965',.99],
  [[104.7,94.8,15,9.7,-.18],[152.3,84.6,11.7,8.8,-.24],'#713317','#b45d33','#9b4a25',.81],
  [[112,115.4,19.6,13.9,-.19],[169,100.7,14.8,14.3,-.22],'#a64c22','#ef9152','#df7144',1.08],
  [[91.9,106,15.2,10.1,-.19],[136,99,11.75,9.7,-.19],'#bd623e','#ffb781','#fba470',.9]
 ];
 // Eye apertures in portrait coordinates. Each cubic runs under the actual
 // eyelashes. The lower return follows the cheek, including behind glasses.
 // Last three values give the neutral iris and its radius.
 const eyes=[
  [[85.2,100.9,85,86.5,110.4,78,114.6,104.2,104,106.4,87.5,111.6,100.4,98.4,9.4],
   [140.2,92.6,139.4,72.5,162.8,74.2,165.8,90.5,163.3,95,142,105.6,152.3,90.2,9.1]],
  [[88.4,92.1,88.1,76,107,72.7,111.3,90.3,107.9,92.7,95.3,93.9,99.1,87.2,6.9],
   [133.2,84,132,70.1,149,67.8,152.7,81.8,148,84.3,135.8,90.9,142.1,81.6,6.7]],
  [[76.3,104.7,74.3,90.3,103.2,90.3,102.3,113.2,93.8,111.5,77.2,109,90,103.9,8.5],
   [128.5,118.2,128.9,99,151.7,101,150.3,116,149.9,122,141,121.5,138.5,114,7.9]],
  [[92.4,119.8,91,102.2,113.6,96.4,116.9,116.6,109.3,119,97.7,122.3,104.3,114.6,8.0],
   [143.1,108.8,141.5,90.8,160.5,87.9,164.4,104.3,154.4,107.4,147.9,113.4,152.8,104,7.7]],
  [[72.4,114.9,70,96.5,97.3,91.1,102.6,115.8,91.6,119.3,75.4,124.2,88.4,111.2,9.9],
   [128.7,106.2,127,81.1,157,83.7,153.4,104.3,150,107.7,131,113.5,140.8,101.9,9.1]],
  [[95.7,110.8,99.2,99.1,120,95.8,126.4,116.2,117.2,116,97.7,119.8,111.1,110.4,8.6],
   [155.5,111.5,156,93.8,166,87.1,178.9,93.5,181.2,104.2,167.6,106.1,165.7,101.8,8.4]],
  [[93,103,94.3,88.4,112,83.8,118,98.9,111.8,100.9,98.5,102.3,105,97.2,7.6],
   [142.1,92.8,141.9,77.7,158.5,75.8,162.8,87.5,156.3,89.7,145.1,95,151.6,87.6,6.9]],
  [[99.3,121.1,98.5,105.4,123.6,98.7,129.7,122.8,119,123.4,100.7,134.1,115.3,118.5,9.9],
   [155.9,108.9,154.8,87.6,181.5,88.2,181.3,109.1,173.8,109.6,157.9,120.6,167,106.6,9.3]],
  [[79.1,114.2,77.9,100.9,97.4,92.8,104.1,110.2,94.9,112.4,82.3,116.1,91.5,107.5,7.6],
   [125.9,103.9,125.4,90.7,143.2,88,145.6,103.2,138,104.9,127.8,108.4,135.4,101.5,6.8]]
 ];
 const irisColors=[['#24301a','#7b9329'],['#321510','#95513a'],['#0d1e34','#417697']];
 function look(c,i,x,y,amount){
  const colors=irisColors[i===0?0:i===8?2:1];
  for(const [sx,sy,ax,ay,bx,by,ex,ey,cx,cy,dx,dy,ix,iy,r] of eyes[i]){
   c.save();
   c.globalAlpha=amount;
   c.beginPath();c.moveTo(sx,sy);
   c.bezierCurveTo(ax,ay,bx,by,ex,ey);
   c.bezierCurveTo(cx,cy,dx,dy,sx,sy);
   c.clip();
   c.translate(ix,iy);c.scale(r,r);
   const sclera=c.createRadialGradient(0,.3,.2,0,.21,1.92);
   sclera.addColorStop(0,'#fffcef');sclera.addColorStop(.64,'#fff1e2');sclera.addColorStop(1,'#a46950');
   c.fillStyle=sclera;c.fillRect(-2.3,-2.1,4.6,4.2);
   c.save();
   c.translate(.42*x,.235*y);c.scale(.98-.027*x*x,1-.034*y*y);
   const iris=c.createLinearGradient(0,-.9,0,.95);
   iris.addColorStop(0,'#130c12');iris.addColorStop(.38,colors[0]);iris.addColorStop(1,colors[1]);
   const disk=(x,y,r,color)=>{c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=color;c.fill()};
   disk(0,0,1,'#251211');disk(0,0,.92,iris);
   disk(0,-.02,.59,'#0f090b');
   disk(.32-.14*x,-.43-.08*y,.2,'#ffffff40');
   disk(.32-.14*x,-.43-.08*y,.145,'#fffefa');
   disk(-.49-.08*x,.41-.06*y,.056,'#fffacfbe');
   c.restore();
   const shadow=c.createLinearGradient(0,-1.38,0,-.22);
   shadow.addColorStop(0,'#4a1916bf');shadow.addColorStop(.58,'#54211d29');shadow.addColorStop(1,'#54211d00');
   c.fillStyle=shadow;c.fillRect(-2.3,-2.1,4.6,4.2);
   c.restore();
  }
 }
 const less=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=t=>Math.min(1,Math.max(0,t));
 const ease=t=>t*t*(3-2*t);
 let actor=null,ctx=null,bust=null,layer=null,frame=0,alarm=0;
 function lid(c,who,side,fraction,smile){
  const [x,y,rx,ry,tilt,gx,gy,r]=who[side];
  c.save();
  if(r){c.beginPath();c.arc(gx,gy,r,0,Math.PI*2);c.clip()}
  c.translate(x,y);c.rotate(tilt);c.scale(side?-rx:rx,ry);
  c.globalAlpha=clamp(fraction*3.5);
  // Sweep from lash line to lash line. Smiling makes the cheeks lift the lower lid.
  const corner=smile?.37:.15,middle=smile?-.88:.77;
  const tip=corner*fraction;
  const upper=-1.32+(1.32+middle)*fraction,lower=1.49+(middle-1.49)*fraction;
  c.save();
  c.beginPath();c.rect(-1.43,-1.43,2.86,2.86);
  if(fraction<.998){
   c.moveTo(-.87,tip);
   c.bezierCurveTo(-.71,upper,.72,upper,.84,tip);
   c.bezierCurveTo(.73,lower,-.72,lower,-.87,tip)
  }
  c.clip('evenodd');
  const flesh=c.createRadialGradient(0,-.08,.06,0,0,1.39);
  flesh.addColorStop(0,who[3]);flesh.addColorStop(.68,who[3]);
  flesh.addColorStop(.81,who[4]);flesh.addColorStop(1,who[4]+'00');
  c.fillStyle=flesh;c.fillRect(-1.4,-1.4,2.8,2.8);
  const shade=c.createLinearGradient(0,-1.2,0,.15);
  shade.addColorStop(0,who[2]+'00');shade.addColorStop(.27,who[2]+'80');
  shade.addColorStop(1,who[2]+'00');
  c.beginPath();c.ellipse(0,-.12,1,.94,0,0,Math.PI*2);c.fillStyle=shade;c.fill();
  c.restore();
  // Taper both ends of the curved lash. A narrow highlight softens the top edge.
  c.beginPath();c.moveTo(-.96,tip-.11);
  c.bezierCurveTo(-.64,upper-.18,.59,upper-.18,.85,tip);
  c.bezierCurveTo(.51,upper+.1,-.62,upper+.14,-.96,tip-.11);
  c.fillStyle='#3d1c19';c.fill();
  c.restore()
 }
 function draw(c,who,closed,smile,blush){
  if(blush>0){
   for(let side=0;side<2;side++){
    const [x,y,rx,ry,a,,,rim]=who[side];
    c.save();c.translate(x+(side?1:-1)*rx*.45,y+(rim?rim+7:ry+5));c.rotate(a);c.scale(rx*.94,ry*.63);
    const glow=c.createRadialGradient(0,0,0,0,0,1);
    glow.addColorStop(0,'#f54852');glow.addColorStop(1,'#ff4d5600');
    c.globalAlpha=.49*blush;c.fillStyle=glow;c.fillRect(-1,-1,2,2);
    c.restore()
   }
  }
  if(closed>0){lid(c,who,0,closed,smile);lid(c,who,1,closed,smile)}
 }
 // One short-lived loop handles pursuit, blinking and the delivery smile.
 // It stops once the eyes settle, even if a finger is resting on the board.
 let index=-1,face=null,play=null,hold=0;
 let targetX=0,targetY=0,gazeX=0,gazeY=0,following=false;
 let last=0,blinkAt=null,thanksAt=null;
 function clear(){
  if(ctx)ctx.clearRect(0,0,layer.width,layer.height)
 }
 function cancel(){
  clearTimeout(alarm);clearTimeout(hold);cancelAnimationFrame(frame);
  frame=alarm=hold=last=0;blinkAt=thanksAt=null;clear()
 }
 function stop(){
  cancel();actor=null;index=-1;following=false;
  targetX=targetY=gazeX=gazeY=0;
  if(bust)bust.classList.remove('faces-wait','faces-seeking','faces-thanks')
 }
 function next(first=false){
  if(!actor||less.matches||thanksAt!==null)return;
  alarm=setTimeout(()=>{
   if(!document.hidden&&!play?.inert){
    blinkAt=performance.now();wake()
   }else next()
  },(first?1300:2700)/actor[5]+Math.random()*(first?1000:2800))
 }
 function wake(){
  if(!frame)frame=requestAnimationFrame(paint)
 }
 function paint(now){
  frame=0;
  if(!actor||less.matches){stop();return}
  const dt=last?Math.max(0,now-last):16;
  // No high-frequency canvas work on 90 / 120 Hz devices.
  if(last&&dt<21){wake();return}
  last=now;clear();
  if(!face.complete||face.naturalWidth!==layer.width/2||face.naturalHeight!==248){
   if(blinkAt!==null){blinkAt=null;next()}
   return
  }
  const response=1-Math.exp(-Math.min(dt,45)/(thanksAt===null?62:82));
  gazeX+=(targetX-gazeX)*response;gazeY+=(targetY-gazeY)*response;
  const moving=Math.abs(targetX-gazeX)+Math.abs(targetY-gazeY)>.018;
  if(!moving){gazeX=targetX;gazeY=targetY}
  const smiling=thanksAt!==null;
  const time=smiling?now-thanksAt:0;
  let closed=0,blush=0;
  if(smiling){
   const blink=clamp((time-182)/488);
   closed=ease(clamp(blink/.21))*ease(clamp((1-blink)/.29));
   blush=ease(clamp(time/225))*ease(clamp((810-time)/294))
  }else if(blinkAt!==null){
   const t=clamp((now-blinkAt)*actor[5]/182);
   closed=ease(clamp(t/.37))*ease(clamp((1-t)/.5));
   if(t===1){blinkAt=null;next()}
  }
  if(following&&closed<.98)look(ctx,index,gazeX,gazeY,1);
  draw(ctx,actor,closed,smiling,blush);
  if(moving||blinkAt!==null||smiling&&time<810)wake();
  else last=0
 }
 function show(i){
  stop();
  face=document.querySelector('#face');play=document.querySelector('#play');
  if(!face?.parentElement||!portraits[i]||less.matches)return;
  bust=face.parentElement;
  if(!layer){
   layer=document.createElement('canvas');layer.className='portraitLids';
   layer.setAttribute('aria-hidden','true');bust.appendChild(layer)
  }
  const width=[234,231,197,217,210,244,221,240,207][i];
  layer.width=width*2;layer.height=496;
  ctx=layer.getContext('2d');if(!ctx)return;
  ctx.scale(2,2);actor=portraits[i];index=i;
  bust.style.setProperty('--breath-time',(5.6/actor[5]).toFixed(2)+'s');
  bust.classList.add('faces-wait');next(true)
 }
 function track(x,y,active){
  if(!actor||thanksAt!==null||less.matches)return;
  clearTimeout(hold);hold=0;
  if(!active){
   if(following)hold=setTimeout(()=>{
    targetX=targetY=0;
    bust.classList.remove('faces-seeking');wake()
   },420);
   return
  }
  if(!Number.isFinite(x)||!Number.isFinite(y))return;
  following=true;
  targetX=clamp(x)*1.86-.86;targetY=.08+.92*clamp(y);
  bust.classList.add('faces-seeking');
  // Quantize head motion, while pupils follow smooth sub-pixel coordinates.
  const turn=Math.round(6*targetX+1)*.36+'deg';
  if(bust.style.getPropertyValue('--look-turn')!==turn)bust.style.setProperty('--look-turn',turn);
  wake()
 }
 function happy(){
  if(!actor||less.matches)return;
  cancel();bust.classList.remove('faces-wait','faces-seeking');bust.classList.add('faces-thanks');
  targetX=0;targetY=-.12;thanksAt=performance.now();wake()
 }
 less.addEventListener?.('change',()=>{if(less.matches)stop()});
 return {show,happy,stop,track}
})();
