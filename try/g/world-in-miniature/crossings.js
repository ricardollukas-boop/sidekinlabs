// A full flight of stairs on the outward leg, a household object on the way
// back. The car controller owns the boundaries and vertical motion.
export function crossings(e){
 const {T,scene,mat,mesh,box,cyl,group,canvasTexture,config}=e;
 const {down,up,variant=0}=config;
 const pick=(...choices)=>choices[variant];
 const pi=Math.PI,step=12/14,span=Math.hypot(28,12),angle=-Math.atan2(12,28);
 const ink=mat(0x212637,.48),brass=mat(0xeaa756,.29,.52),silver=mat(0xb2c4d1,.29,.69);
 const wood=mat(pick(0xad6133,0x854530,0x37465a),.46);
 const post=mat(pick(0xffe6bd,0xe6d4b2,0x53687a),.46);
 const rail=mat(pick(0x793c20,0x365c59,0xe28822),.36);
 const glint=new T.MeshBasicMaterial({color:pick(0xffec9d,0xffdf9c,0xffc347),toneMapped:false});
 const highlights=pick('#ffb535','#f38b4c','#ffb425');
 const metal=variant===2?silver:brass;
 const wall=mat(pick(0x59788b,0xb27b61,0x394b5f),.93);
 const seam=mat(pick(0x354c63,0x653c35,0x273341));
 const block=(w,h,d,m,x,y,z,g=scene)=>box(w,h,d,m,x,y,z,g,false);
 function rod(radius,len,m,x,y,z,g=scene,sides=12){
  const o=cyl(radius,radius,len,m,x,y,z,g,sides);
  o.castShadow=false;return o
 }
 function along(x,y,z,length,start,end,m,g=scene,sides=16){
  const o=cyl(end,start,length,m,x,y,z,g,sides);
  o.rotation.z=-pi/2;o.castShadow=false;return o
 }
 // Keep the decorative grain deterministic without advancing the race RNG.
 let state=4331+variant;
 function random(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
 const painted=(map,roughness=.57,metalness=.02)=>new T.MeshStandardMaterial({
  map,bumpMap:map,bumpScale:.035,roughness,metalness,envMapIntensity:.38
 });
 // Local +Y is the normal, so a top-facing texture reads upright from
 // the driver's viewpoint on each of the two opposite travel directions.
 function skin(width,len,material,x,y,z,parent,uphill=false){
  const o=mesh(new T.PlaneGeometry(width,len),material,x,y,z,parent,false);
  o.rotation.set(-pi/2,0,uphill?pi/2:-pi/2);return o
 }
 function poly(c,points,color){
  c.fillStyle=color;c.beginPath();c.moveTo(...points[0]);
  for(let j=1;j<points.length;j++)c.lineTo(...points[j]);
  c.closePath();c.fill()
 }
 function dot(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,pi*2);c.fill()
 }
 function chevron(c,x,y,w,h,color){
  poly(c,[[x-w/2,y+h*.17],[x,y-h/2],[x+w/2,y+h*.17],[x+w/2,y+h/2],[x,y-h*.17],[x-w/2,y+h/2]],color)
 }
 function grit(c,w,h,count){
  for(let j=0;j<count;j++){
   c.fillStyle=j%2?'#fff5d721':'#2412201c';
   c.fillRect(random()*w,random()*h,.56+random()*2.1,.58+random())
  }
 }
 function shade(c,w,h){
  const g=c.createLinearGradient(0,0,w,0);
  for(const [p,a] of [[0,.45],[.09,.11],[.18,0],[.82,0],[.91,.11],[1,.45]])g.addColorStop(p,'rgba(21,13,23,'+a+')');
  c.fillStyle=g;c.fillRect(0,0,w,h)
 }
 function grain(c,w,h,vertical=false){
  const len=vertical?h:w,breadth=vertical?w:h;
  for(let k=0;k<breadth*1.08;k++){
   const a=random()*breadth,b=random()*len*1.56-len*.56,offset=random()*32;
   c.strokeStyle=k%3?'#511c111e':'#fff1b832';c.lineWidth=.25+random()*1.55;
   c.beginPath();
   for(let j=0;j<16;j++){
    const travel=b+j*len*.045,across=a+Math.cos(1.6*offset+j*.36)*2+Math.sin(j*.72+offset)*1.5;
    c.lineTo(vertical?across:travel,vertical?travel:across)
   }
   c.stroke()
  }
 }
 function diamonds(c,w,h){
  for(let y=0;y<h;y+=19)for(let x=0;x<w;x+=19){
   let s=(x+y)%2?-1:1;
   for(let b=0;b<2;b++)poly(c,[[x-8*s,y-8+b*2],[x+3,y+b*2],[x+8*s,y+8+b*2],[x-3,y+b*2]],b?'#141a2466':'#cddcf555')
  }
 }
 function bolt(c,x,y){
  dot(c,x,y,7,'#322532ca');dot(c,x-1,y-1,5.7,'#e8dfd2');
  dot(c,x-1,y,4.65,'#b8ada7');c.fillStyle='#554e4b';
  c.fillRect(x-5,y-1,8,1.7);c.fillRect(x-2,y-4,1.8,8)
 }
 // A single texture contains fourteen separate treads. The UVs reference
 // a different strip on every step, preserving unique knots and wear.
 const treadWidth=11.4;
 const steps=painted(canvasTexture(768,14*136,(c,w,h)=>{
  c.fillStyle=pick('#d79456','#aa6943','#435369');c.fillRect(0,0,w,h);
  if(variant===2)diamonds(c,w,h);else grain(c,w,h);
  for(let j=0;j<14;j++){
   const y=j*136;
   const grad=c.createLinearGradient(0,y,0,y+136);
   grad.addColorStop(0,'#fceabc65');grad.addColorStop(.11,'#fffbe808');grad.addColorStop(.64,'#41191c02');
   grad.addColorStop(.9,'#3214123b');grad.addColorStop(1,'#140a11bc');
   c.fillStyle=grad;c.fillRect(0,y,w,136);
   // A non-slip strip and a pair of inset brass guides emphasize each drop.
   c.fillStyle=variant===2?'#19222d':'#341a1ba1';c.fillRect(15,y+12,w-30,10);
   for(let r=0;r<2;r++){
    c.fillStyle='#ffecbe69';c.fillRect(15,y+12+r*8,w-30,1)
   }
   for(const side of [-1,1]){
    const x=w/2+side*284;
    c.fillStyle='#130f23a9';c.fillRect(x-12,y+1,24,134);
    c.fillStyle=variant===2||j%2?highlights:'#fff5dc';c.fillRect(x-8,y+2,16,130);
    c.fillStyle='#fffaec77';c.fillRect(x-8,y+2,3,130);
    bolt(c,w/2+side*330,y+36);bolt(c,w/2+side*330,y+103)
   }
   if(j%3===1){
    chevron(c,w/2,y+82,174,55,'#30161ebf');
    chevron(c,w/2,y+76,174,55,variant===2?'#ffe462':'#fff3ce')
   }else{
    c.fillStyle='#fff1cfb9';c.fillRect(w/2-3,y+42,6,44)
   }
  }
  grit(c,w,h,32000);shade(c,w,h)
 }),.54,variant===2?.33:.02);
 const stair=group(0,0,down);
 for(let j=0;j<14;j++){
  const x=-13+j*2,y=-j*step;
  block(2,step+.18,treadWidth-.18,post,x,y-step*.5-.19,0,stair);
  block(2,.15,treadWidth,wood,x,y-.09,0,stair);
  const top=skin(treadWidth,2,steps,x,y,0,stair);
  const uv=top.geometry.getAttribute('uv');
  for(let k=0;k<uv.count;k++)uv.setY(k,1-(j*136+1.6+(1-uv.getY(k))*132.8)/(14*136));
  // Rounded nosing, dark return and a glint along the front edge.
  block(.096,.14,treadWidth+.025,rail,x+.976,y-.098,0,stair);
  block(.029,.031,treadWidth-.08,metal,x+1.033,y-.059,0,stair);
  block(.028,.095,treadWidth-.22,seam,x+1.01,y-.208,0,stair)
 }
 // Sloped stringers carry the steps. White spindles and drop-shaped
 // newels remain vertical, independent of the pitch of the flight.
 const spine=group(0,-6,down);spine.rotation.z=angle;
 block(span,.56,11.44,wood,0,-.87,0,spine);
 for(const side of [-1,1]){
  const z=side*5.43;
  block(span,1.32,.41,post,0,-.55,side*5.68,spine);
  block(span,.14,.44,rail,0,-.02,side*5.68,spine);
  block(span,.12,.17,metal,0,1.12,z,spine);
  box(span,.34,.48,rail,0,1.94,z,spine);
  block(span,.065,.49,metal,0,1.81,z,spine);
  for(let j=0;j<14;j++){
   const x=j*2-13,y=-j*step;
   if(variant===2)block(.16,1.69,.16,silver,x,y+.85,z,stair);
   else rod(.114,1.69,post,x,y+.85,z,stair,10);
   block(.39,.27,.39,rail,x,y+.14,z,stair);
   rod(.18,.14,metal,x,y+1.33,z,stair)
  }
  for(let end of [-1,1]){
   const x=end*13.96,y=end<0?0:-12;
   block(.58,2.64,.58,post,x,y+1.1,z,stair);
   block(.76,.23,.76,rail,x,y+2.42,z,stair);
   block(.63,.13,.63,metal,x,y+2.59,z,stair);
   block(.42,.15,.18,glint,x,y+1.85,z-side*.28,stair)
  }
 }

 // All three decks share exact end points. Their printing and relief use
 // a single material per deck to keep repeated markings in one draw.
 const surface=painted(canvasTexture(640,2048,(c,w,h)=>{
  if(variant===0){
   c.fillStyle='#f5bd4e';c.fillRect(0,0,w,h);grain(c,w,h,true);
   c.fillStyle='#fbd7798c';c.fillRect(163,0,315,h);
   // Millimetre subdivisions, geometric halfway markers and a maker's
   // imprint. The scales run in opposite directions like a real ruler.
   for(const side of [0,1]){
    c.save();
    if(side){c.translate(w,h);c.rotate(pi)}
    c.fillStyle='#40332b';c.fillRect(16,0,3,h);
    c.font='bold 32px sans-serif';c.textAlign='center';c.textBaseline='middle';
    for(let k=0;k<=300;k++){
     const y=49+k*6.5,n=k/10,major=k%10===0;
     c.fillStyle=k%50?'#332520':'#ad2a1d';
     c.fillRect(18,y-1,major?49:k%5===0?35:21,major?4:2);
     if(major){
      c.save();c.translate(96,y);c.rotate(-pi/2);c.fillText(String(n),0,0);c.restore()
     }
    }
    c.fillRect(129,0,3,h);c.fillStyle='#ffe8ab';c.fillRect(132,0,3,h);
    c.restore()
   }
   c.fillStyle='#633316';c.font='bold 31px sans-serif';c.textAlign='center';c.fillText('30 cm',w/2,1775);
   c.fillStyle='#fdf1c4';c.fillRect(241,1794,158,4);
   dot(c,w/2,165,42,'#fff1aa');dot(c,w/2,161,41,'#814c25');dot(c,w/2,165,34,'#3c2b26');dot(c,w/2,173,24,'#241f20')
  }else if(variant===1){
   // Glued strips, knife marks, routed juice groove, and a stamped
   // cherry emblem give the cutting board a recognisable use and scale.
   const woods=['#9b5435','#c2874f','#e5b578','#ce9154','#e6b476','#d69c65','#e9b878','#c68d50'];
   for(let j=0;j<13;j++){
    const x=j*w/13;
    c.fillStyle=woods[Math.min(j,12-j)];c.fillRect(x,0,w/13+1,h);
    c.fillStyle='#7c472344';c.fillRect(x,0,1.8,h)
   }
   grain(c,w,h,true);
   for(let k=0;k<250;k++){
    const x=random()*w,y=random()*h;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+random()*152-75,y+random()*245-100);
    c.strokeStyle=k%2?'#fff6cf3d':'#5b331b28';c.lineWidth=.5+random()*1.5;c.stroke()
   }
   for(const [d,color] of [[5,'#ffe4a9'],[0,'#69381f'],[-3,'#804322']]){
    c.strokeStyle=color;c.lineWidth=12;c.beginPath();
    c.moveTo(110,53+d);c.lineTo(530,53+d);c.quadraticCurveTo(580,53+d,580,105+d);
    c.lineTo(580,h-105+d);c.quadraticCurveTo(580,h-53+d,530,h-53+d);c.lineTo(110,h-53+d);
    c.quadraticCurveTo(60,h-53+d,60,h-105+d);c.lineTo(60,105+d);
    c.quadraticCurveTo(60,53+d,110,53+d);c.stroke()
   }
   c.strokeStyle='#773a27';c.lineWidth=9;c.beginPath();c.moveTo(273,243);
   c.quadraticCurveTo(307,193,346,119);c.quadraticCurveTo(375,163,361,241);c.stroke();
   for(const x of [277,366]){
    dot(c,x,244,40,'#8c3424');dot(c,x,242,34,'#c13e2d');dot(c,x-14,229,8,'#ffd9a0')
   }
   poly(c,[[342,120],[289,103],[242,120],[286,145],[310,137]],'#3e5a36')
  }else{
   c.fillStyle='#53606f';c.fillRect(0,0,w,h);diamonds(c,w,h);
   for(const x of [0,w-58]){
    c.fillStyle='#ffb72b';c.fillRect(x,0,58,h);
    for(let y=-82;y<h;y+=101)poly(c,[[x,y+38],[x+58,y],[x+58,y+50],[x,y+88]],'#222d35');
    c.fillStyle='#f3f7ff';c.fillRect(x===0?60:w-64,0,4,h)
   }
   for(let y=0;y<=h;y+=512){
    c.fillStyle='#0f171d';c.fillRect(0,y-4,w,8);
    c.fillStyle='#cedae3';c.fillRect(44,y+4,w-88,3);
    for(const x of [98,w-98])for(const d of [-23,23])bolt(c,x,y+d)
   }
  }
  for(const y of [464,988,1512]){
   const color=pick('#253954','#97312a','#ffcf44');
   for(const distance of [0,110]){
    chevron(c,w/2,y+distance+7,218,96,'#37251fb3');
    chevron(c,w/2,y+distance,218,96,'#fff4cd');
    chevron(c,w/2,y+distance,193,76,color)
   }
  }
  for(const x of [203,437]){
   const rubber=c.createLinearGradient(x-39,0,x+39,0);
   rubber.addColorStop(0,'#13131e00');rubber.addColorStop(.5,'#13131e29');rubber.addColorStop(1,'#13131e00');
   c.fillStyle=rubber;c.fillRect(x-39,0,78,h)
  }
  grit(c,w,h,43000);shade(c,w,h)
 }),variant===2?.4:.57,variant===2?.32:0);
 stair.traverse(o=>{if(o.isMesh&&!o.material.map)o.castShadow=true});
 const deck=group(0,-6,up);deck.rotation.z=angle;
 const thickness=pick(.44,.81,.15),width=pick(9.8,10.2,9.36);
 const core=pick(mat(0xcb8229,.47),mat(0xbf8151,.54),silver);
 box(span,thickness-.02,width,core,0,-thickness*.5-.01,0,deck);
 skin(width,span,surface,0,0,0,deck,true);
 const red=mat(0xcd3638,.36);
 if(variant===2){
  // Open rungs show through at both sides below the metal decking.
  for(let j=0;j<14;j++){
   const x=(j-6.5)*span/14;
   const rung=rod(.26,12,silver,x,-.42,0,deck);rung.rotation.x=pi/2;
   for(let side of [-1,1]){
    rod(.29,.13,ink,x,-.42,side*6.01,deck).rotation.x=pi/2;
    rod(.19,.16,silver,x,-.42,side*6.05,deck,6).rotation.x=pi/2
   }
  }
 }
 for(const side of [-1,1]){
  const z=side*(variant===1?5.09:4.99);
  if(variant===0){
   // Cedar pencils with sharpened graphite tips, rolled ferrules and erasers.
   const lacquer=side===1?red:mat(0x2282b3,.35);
   block(span,.22,.49,wood,0,.08,z,deck);
   along(-.22,.52,z,span-4.34,.38,.38,lacquer,deck,6);
   along(-span/2+1.26,.52,z,1.46,.085,.38,post,deck,12);
   along(-span/2+.305,.52,z,.55,.013,.092,ink,deck,12);
   along(span/2-1.79,.52,z,1.26,.41,.41,silver,deck);
   for(let n=0;n<4;n++)along(span/2-1.39-n*.25,.52,z,.064,.436,.436,ink,deck);
   along(span/2-.57,.52,z,1.15,.38,.38,mat(0xeb7777,.75),deck);
   for(let n=-1;n<=1;n++)along(n*8,.52,z,.28,.4,.4,brass,deck)
  }else if(variant===1){
   block(span,.18,.33,wood,0,.075,z,deck);
   along(0,.52,z,span-6.8,.46,.46,brass,deck,18);
   along(0,.52,z,span-7.5,.49,.49,core,deck,18);
   for(let end of [-1,1]){
    const cap=group(end*(span/2-3.4),.52,z,deck);
    cap.rotation.y=end<0?pi:0;
    along(.32,0,0,.69,.44,.19,wood,cap);
    along(1.01,0,0,.86,.2,.35,red,cap);
    along(2.24,0,0,1.67,.35,.31,red,cap);
    along(3.2,0,0,.31,.31,.15,brass,cap)
   }
  }else{
   for(const offset of [4.83,5.85]){
    block(span,1.17,.29,silver,0,-.18,side*offset,deck);
    block(span,.51,.31,ink,0,-.23,side*offset,deck);
    block(span,.16,.45,silver,0,.48,side*offset,deck);
    for(let end of [-1,1])block(.82,1.37,.47,rail,end*(span/2-.41),-.13,side*offset,deck)
   }
  }
 }

 deck.traverse(o=>{if(o.isMesh&&!o.material.map)o.castShadow=true});
 // Folded brass/silver transition plates overlap the short end of the
 // painted road. Their outer edge rises only 0.09 above the landing.
 for(const end of [-1,1]){
  const floor=end<0?0:-12;
  const profile=[[-.32,.09],[.12,.125],[.32,.125+Math.max(0,end*.32*12/28)],[.76,.022+end*.76*12/28]];
  for(let j=1;j<profile.length;j++){
   const [u,h]=profile[j-1],[u2,h2]=profile[j];
   const len=Math.hypot(u2-u,h2-h);
   const o=block(len,.03,8.98,metal,end*(14-(u+u2)/2),floor+(h+h2)/2,up);
   o.rotation.z=-end*Math.atan2(h2-h,u2-u)
  }
  for(const offset of [-4,-2,0,2,4]){
   rod(.089,.027,ink,end*14,floor+.143,up+offset,scene,6)
  }
 }
 // A lower tiled foyer, light fittings and wainscoting retain real scale
 // when the broad or overhead camera looks past the edges of a crossing.
 const tile=painted(canvasTexture(256,256,(c,w,h)=>{
  c.fillStyle='#202634';c.fillRect(0,0,w,h);
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
   c.fillStyle=(i+j)%2?'#47505b':'#56636a';c.fillRect(i*128+1,j*128+1,126,126);
   c.strokeStyle='#ced3c740';c.lineWidth=2;c.strokeRect(i*128+5,j*128+5,118,118)
  }
  grit(c,w,h,3700)
 }),.85);
 tile.map.wrapS=tile.map.wrapT=T.RepeatWrapping;tile.map.repeat.set(3.5,12);
 skin(96,28.2,tile,0,-32,0,scene);
 // Recessed light on the stairwell panels, shared by all eight sconces.
 const bloom=canvasTexture(96,96,(c,w,h)=>{
  const glow=c.createRadialGradient(48,48,0,48,48,48);
  glow.addColorStop(0,'#ffd885b3');glow.addColorStop(.38,'#ffb6544d');
  glow.addColorStop(1,'#fa9a4e00');c.fillStyle=glow;c.fillRect(0,0,w,h)
 });
 const brassLight=new T.MeshBasicMaterial({map:bloom,transparent:true,depthWrite:false,
  blending:T.AdditiveBlending,toneMapped:false});
 const trim=variant===2?ink:wood;
 for(const side of [-1,1]){
  const floor=side===1?-12:0,height=32+floor,x=side*14;
  block(.87,height-1.41,96,wall,side*14.36,-32+(height-1.41)/2,0);
  for(const [h,depth] of [[-31,.9],[floor-3,.7],[floor-8,.29]]){
   block(.49,depth,96,seam,side*13.79,h,0);
   block(.51,.13,96,trim,side*13.79,h+depth*.5,0)
  }
  for(let j=0;j<12;j++){
   const z=j*8-44;
   block(.34,11,.37,seam,side*13.78,-24,z);
   block(.35,.52,6.45,seam,side*13.78,-29.28,z+4)
  }
  // A dark backplate offsets each lamp against the panelled wall.
  for(const z of [-42,-6,6,42]){
   const y=floor-5.7;
   const reflection=mesh(new T.PlaneGeometry(9,11),brassLight,side*13.48,y,z,scene,false);
   reflection.rotation.y=-side*pi/2;
   block(.58,3,2.68,seam,side*13.59,y,z);
   block(.65,1.96,1.56,glint,side*13.18,y,z);
   for(const h of [-1.25,1.25])block(1.4,.42,2.77,metal,side*13.25,y+h,z);
   for(const dz of [-.82,.82])block(.29,2.31,.22,trim,side*12.91,y,z+dz)
  }
  // Low rails stop before each portal. There are no posts in either lane.
  for(const [lo,hi] of [[-48,up-5.78],[up+5.78,down-6.08],[down+6.08,48]]){
   const center=(lo+hi)*.5,len=hi-lo;
   block(.84,.22,len,post,x,floor+.095,center);
   block(.49,.27,len,rail,x,floor+1.33,center);
   block(.15,.16,len,metal,x,floor+.72,center);
   const n=Math.ceil(len/3.96);
   for(let j=0;j<=n;j++){
    const z=lo+j*len/n,end=j===0||j===n;
    block(end?.59:.25,end?1.62:1.18,end?.59:.25,post,x,floor+(end?.77:.69),z);
    if(end){
     block(.72,.16,.72,metal,x,floor+1.59,z);
     block(.56,.14,.56,glint,x,floor+1.73,z)
    }
   }
  }
  block(28,15,.51,wall,0,-24.5,side*48);
  block(28,.8,.87,seam,0,-17,side*48);
  // Enclose the recess beyond the ends of the well. The high camera can
  // see down to this landing on the outside of the bridge.
  block(28.3,1.18,33,seam,0,-17.66,side*64.4);
  for(let j=0;j<15;j++){
   block(28.12,.18,2.13,j%4?wood:trim,0,-17.02,side*(49.15+j*2.16))
  }
  block(1,22.2,32.5,wall,-14.45,-14.1,side*64.2);
  block(1,8,32.5,wall,14.45,-19,side*64.2);
  for(const xPos of [-13.82,13.82]){
   block(.32,.44,32.4,post,xPos,-16.7,side*64);
   block(.36,.12,32.4,metal,xPos,-16.43,side*64)
  }
  // The two floors meet at the same tall bay, behind the stairwell.
  block(22,86,1.1,wall,0,11,side*80);
  for(const x of [-8,0,8])block(.63,86,.63,post,x,11,side*79.3);
  for(const y of [-16,-4,8,20,32,44]){
   block(20,.68,.63,trim,0,y,side*79);
   for(const x of [-4,4]){
    block(6.5,10,.22,seam,x,y+6,side*79.36);
    block(5.86,9.36,.21,wall,x,y+6,side*79.19)
   }
  }
 }
}

