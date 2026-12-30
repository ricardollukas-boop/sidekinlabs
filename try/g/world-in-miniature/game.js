import {lapsFor,setupFor,support} from './handling.js';
import {roomProbe} from './enamel.js';
import {bakeDaylight} from './daylight.js';
import {finishLane,finishKerb,satinLane} from './laneFinish.js';
import {gardenVerge} from './gardenVerge.js';
import {boostArt} from './boostArt.js';
import {boostReturn} from './boostReturn.js';
import {atmosphere} from './atmosphere.js';
import {shortcut} from './sprint.js';
import {flights} from './flight.js';
import {jumpSpecs,recoveryRoads,gap,profile} from './leaps.js';
import {returnRoad} from './returnRoad.js';
import {jumpFX} from './jumpFX.js';
import {flightHud} from './flightHud.js';
import {deck,spanAt,guards} from './heights.js';
import {createLife} from './life.js';
import {houseFloor,crossing,ride,cutaway} from './housePhysics.js';
import {floorPlan,bridges} from './roomMap.js';
import * as T from './three.module.min.js';
import {TRACKS,buildEnvironment} from './tracks.js';
import {fleet,order,specs} from './career.js';
import {buildCar} from './cars.js';
import {disposeTree,fmt} from './view.js';
import {createGrid} from './drivers.js';
import {decorateRace} from './raceday.js';
import {makeNitro} from './nitro.js';
import {createSpeedFX} from './speedFX.js';
import {deskEast} from './deskEast.js';
import {dressDesk} from './dressing.js';
import {paintRoomLane,roomKerb} from './lane.js';
import {routes} from './routes.js';
import {buildCourse,collectibles} from './raceKit.js';
// Vírgula ou ponto decimal conforme o idioma escolhido no jogo.
const decimalMark=()=>(globalThis.document?.documentElement?.lang||'pt').startsWith('en')?'.':',';
export function createRace({renderer,env,trackKey:routeId,carId,color,career,motor,input,onFinish,cup=null}){
const laps=lapsFor(routeId);
const route=routes[routeId],trackKey=route.env,variant=route.variant;
// The four opening loops grow eastwards. Keep the old grid and western fork.
const extraX=route.extended?68:0,centreX=extraX/2;
const config={...TRACKS[trackKey],...route},isDesk=trackKey==='desk',stage=order.indexOf(routeId);
const $=id=>document.getElementById(id), clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), mix=(a,b,t)=>a+(b-a)*t, mod=(x,n)=>((x%n)+n)%n, V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const scene=new T.Scene();scene.background=new T.Color(config.palette);scene.fog=new T.Fog(config.palette,125,245);
const camera=new T.PerspectiveCamera(52,innerWidth/innerHeight,.15,260);
const ambient=new T.HemisphereLight(0xe7f1ff,0x796352,1.25);scene.add(ambient);
const sun=new T.DirectionalLight(0xffe0a7,3.33);sun.position.set(-35,65,28);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-58,right:58,top:58,bottom:-58,near:2,far:150});sun.shadow.bias=-.00018;sun.shadow.normalBias=.065;sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true;scene.add(sun);
const fill=new T.DirectionalLight(0xd6ebff,.88);fill.position.set(55,28,-30);scene.add(fill);
if(trackKey==='kitchen'){sun.color.set(0xfff3df);sun.intensity=2.95;ambient.intensity=1.85;}
if(trackKey==='garage'){sun.color.set(0xffe3c2);sun.intensity=2.7;sun.position.set(-30,58,39);ambient.color.set(0xd8e9ef);ambient.intensity=1.8;}
if(trackKey==='garden'){sun.color.set(0xffefcb);sun.intensity=3.45;sun.position.set(-40,55,40);ambient.color.set(0xcde8ff);ambient.groundColor.set(0x687b44);ambient.intensity=1.5;fill.intensity=.82;}
// Distinct sunlight and fill for each circuit in the same room.
if(variant===1){
 sun.color.set(0xffd594);sun.position.set(34,48,-29);sun.intensity=3.44;fill.color.set(0xb0ccff);
 ambient.groundColor.set(0x84563d);ambient.intensity*=.91;scene.fog.color.set(0xf2d499)
}
if(variant===2){
 sun.position.set(-40,38,-28);sun.color.set(0xffc581);sun.intensity=3.13;
 ambient.color.set(0xb4cdff);ambient.intensity*=.92;fill.color.set(0x91c7ff);fill.intensity=1.6;
 scene.background.set(0x8192ae);scene.fog.color.set(0x9a9fb5)
}
const matCache=new Map();const mat=(c,rough=.65,metal=0)=>{let key=[c,rough,metal].join(":");if(!matCache.has(key))matCache.set(key,new T.MeshStandardMaterial({color:c,roughness:rough,metalness:metal}));return matCache.get(key)};
const materials={black:mat(0x16191b),rubber:mat(0x1c2020,.99),silver:mat(0xadb7b9,.25,.7),glass:mat(0x25353e,.19,.45),white:mat(0xf1f0e2),tape:mat(0x344047,.91),lime:mat(0xc5e640,.48),orange:mat(0xf5a631,.48)};
function mesh(geo,m,x=0,y=0,z=0,parent=scene,shadow=true){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;parent.add(o);return o}
function box(w,h,d,m,x,y,z,parent=scene,shadow=true){return mesh(new T.BoxGeometry(w,h,d),m,x,y,z,parent,shadow)}
function cyl(rt,rb,h,m,x,y,z,parent=scene,segments=32){return mesh(new T.CylinderGeometry(rt,rb,h,segments),m,x,y,z,parent)}
function pebble(r,m,x,y,z){
 const g=new T.SphereGeometry(r,10,7),pos=g.attributes.position;
 // Smooth, asymmetrical stones without consuming the course seed.
 for(let i=0;i<pos.count;i++){
  const a=pos.getX(i)/r,b=pos.getY(i)/r,c=pos.getZ(i)/r;
  const k=r*(1+.076*Math.sin(a*3+c*2+x)*Math.cos(3*b+z)+.055*a*c);
  pos.setXYZ(i,a*k+.085*b*r,b*k,c*k)
 }
 g.computeVertexNormals();return mesh(g,m,x,y,z)
}
function ball(r,m,x,y,z,parent=scene){return mesh(new T.SphereGeometry(r,24,16),m,x,y,z,parent)}
function group(x,y,z,parent=scene){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
function canvasTexture(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),8);return t}
scene.environment=env;scene.environmentIntensity=.71;
let seed=127;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
if(isDesk){const wood=canvasTexture(1536,1024,(c,w,h)=>{c.fillStyle='#99754f';c.fillRect(0,0,w,h);for(let k=0;k<6;k++){let y=k*h/6,g=c.createLinearGradient(0,y,0,y+h/6);g.addColorStop(0,['#966a44','#98714f','#ac7f57'][k%3]);g.addColorStop(.44,['#b58b61','#b68c61','#ba9268'][k%3]);g.addColorStop(1,['#98754c','#996c47','#a27a54'][k%3]);c.fillStyle=g;c.fillRect(0,y,w,h/6)}for(let j=0;j<2450;j++){let y=rnd()*h,alpha=.025+rnd()*.12,phase=rnd()*6; c.strokeStyle='rgba('+(rnd()<.54?'56,33,17':'236,196,151')+','+alpha+')';c.lineWidth=.25+rnd()*1.5;c.beginPath();c.moveTo(-20,y);for(let x=0;x<w+45;x+=32){let v=Math.sin(x*.006+y*.02+phase)*4.2+Math.sin(x*.003+y*.012)*7.5;c.lineTo(x,y+v)}c.stroke()}for(let k=0;k<7;k++){let x=rnd()*w,y=rnd()*h;for(let j=0;j<13;j++){c.strokeStyle='rgba(81,46,24,'+(0.03+(13-j)*.009)+')';c.lineWidth=.7;c.beginPath();c.ellipse(x,y,12+j*9,2+j*1.8,-.04,0,Math.PI*2);c.stroke()}}for(let k=1;k<6;k++){c.strokeStyle='#73533377';c.lineWidth=1.2;c.beginPath();c.moveTo(0,k*h/6);c.lineTo(w,k*h/6);c.stroke()} // Fine pores, pencil scratches and old coffee rings in the varnish.
 let speck=103413;
 function noise(){return (speck=Math.imul(speck,1664525)+1013904223>>>0)/4294967296}
 for(let i=0;i<12500;i++){
   const x=w*noise(),y=h*noise(),s=noise();
   c.fillStyle=i%2?'#42261129':'#ffecbc2b';c.fillRect(x,y,s*s*12+.3,.36+noise()*.91)
 }
 for(const [x,z,r] of [[11,5.6,3.56],[21,-2.2,4.12],[-31.2,-26,3.76],[-19,7.6,3.82]]){
   const X=(x+48)*16,Y=(z+34)*h/68;
   for(let i=0;i<24;i++){
     const a=noise()*6.28,R=r*16+i*.22;
     c.lineWidth=noise()*1.4+.6;c.strokeStyle='#51271119';c.beginPath();c.ellipse(X,Y,R,R*.94,0,a,a+.22+noise()*2.32);c.stroke()
   }
 }
 for(let i=0;i<72;i++){
   const x=w*noise(),y=h*noise(),l=7+noise()*75;
   c.strokeStyle='#fce2ab40';c.lineWidth=.73;c.beginPath();c.moveTo(x,y);c.lineTo(x+l,y-5+noise()*10);c.stroke()
 }
});
if(extraX){wood.wrapS=T.RepeatWrapping;wood.repeat.x=(96+extraX)/96}
const woodM=new T.MeshStandardMaterial({map:wood,bumpMap:wood,bumpScale:.135,roughness:.46,color:[0xf4ead9,0xc98a70,0xb9c4cc][variant],envMapIntensity:.48});
box(96+extraX,1.6,68,woodM,centreX,-.82,0);const edgeM=mat(0x714624,.63);box(96+extraX,.35,.3,edgeM,centreX,-.25,34);box(96+extraX,.35,.3,edgeM,centreX,-.25,-34);box(.3,.35,68,edgeM,48+extraX,-.25,0);box(.3,.35,68,edgeM,-48,-.25,0);
const floorTexture=canvasTexture(512,512,(c,w,h)=>{c.fillStyle='#b19c83';c.fillRect(0,0,w,h);for(let i=0;i<8;i++){let x=i*w/8;c.fillStyle=['#bca789','#9f8b76','#b4a18b','#a89780'][i%4];c.fillRect(x,0,w/8-2,h);c.fillStyle='#6d625452';c.fillRect(x+w/8-2,0,2,h);for(let k=0;k<24;k++){c.fillStyle='#5b504c15';c.fillRect(x+rnd()*w/8,rnd()*h,1,60+rnd()*230)}}});floorTexture.wrapS=floorTexture.wrapT=T.RepeatWrapping;floorTexture.repeat.set(12,12);
const floor=mesh(new T.PlaneGeometry(400,400),new T.MeshStandardMaterial({map:floorTexture,roughness:.88}),0,-20,0,scene,false);floor.rotation.x=-Math.PI/2;
const wall=mat(0xd4d9d3);box(200+extraX,100,2,wall,centreX,24,-66,scene,false);box(2,100,180,mat(0xbac5c1),-77,24,0,scene,false);box(2,100,180,mat(0xd7dbd3),88+extraX,24,0,scene,false);box(200+extraX,100,2,mat(0xbcc6c5),centreX,24,85,scene,false);
for(let z of [-65,84])box(165+extraX,2.7,.44,materials.white,4+centreX,-18.5,z,scene,false);
for(let x of [-76,87+extraX])box(.44,2.7,150,materials.white,x,-18.5,8,scene,false);for(const x of [-42,42+extraX])for(const z of [-28,28])box(4,19,4,mat(0x574137),x,-11,z);
const windowG=group(-22,31,-64.7);const outside=canvasTexture(768,512,(c,w,h)=>{let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#8eb7d0');g.addColorStop(.7,'#dbe7d8');g.addColorStop(1,'#789c75');c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<15;i++){let x=rnd()*w,y=h*.7+rnd()*150;c.fillStyle=['#617d75','#78958a','#8ea895'][i%3];c.fillRect(x,y,18+rnd()*35,h-y);for(let j=0;j<4;j++){c.fillStyle='#c6d9ca';c.fillRect(x+6+j*6,y+11,3,8)}}for(let i=0;i<30;i++){c.fillStyle=['#618b70','#87a881','#a5b69a'][i%3];c.beginPath();c.ellipse(rnd()*w,h*.77+rnd()*h*.3,45+rnd()*40,20+rnd()*26,0,0,Math.PI*2);c.fill()}});
box(51,40,.7,new T.MeshBasicMaterial({map:outside}),0,0,0,windowG,false);for(const x of [-26,0,26])box(1.3,42,1.4,materials.white,x,0,.8,windowG);for(const y of [-20,0,20])box(53,1.2,1.4,materials.white,0,y,.8,windowG);
box(57,2,5,materials.white,-22,10,-62);
}
const path=new T.CatmullRomCurve3(config.points.map(([x,z])=>V(x,0,z)),true,'centripetal');path.arcLengthDivisions=route.heights?3200:route.house?2100:1000;
const LEN=path.getLength(), W=9.0, N=route.heights?1320:route.house?840:route.extended?756:420, track=[];
for(let i=0;i<N;i++){let t=i/N,p=path.getPointAt(t),d=path.getTangentAt(t);track.push({x:p.x,z:p.z,dx:d.x,dz:d.z,rx:d.z,rz:-d.x,s:t*LEN})}
function sample(s){let q=mod(s,LEN)/LEN*N,i=Math.floor(q),a=track[i],b=track[(i+1)%N],f=q-i;return {x:mix(a.x,b.x,f),z:mix(a.z,b.z,f),dx:mix(a.dx,b.dx,f),dz:mix(a.dz,b.dz,f),rx:mix(a.rx,b.rx,f),rz:mix(a.rz,b.rz,f),s:mod(s,LEN)}}
const baseY=(x,z)=>route.heights?profile(x,z):route.house?houseFloor(x):0;
const {elevation,ramps,cut}=buildCourse({config,sample,LEN,N,W,mesh,canvasTexture,scene,mat});
function roadAt(x,z,wasCut=false){
 const base=nearest(x,z),branch=cut.locate(x,z,base,wasCut);
 if(!branch.short)return base;
 // Crossing the exit from the main route must not send the lap backwards.
 if(!wasCut && branch.t>.33 && base.dist<W/2+.3)return base;
 // Favor the lane the car is actually pointed down where both roads meet.
 if(base.dist<3.5&&!wasCut){
  const dx=Math.sin(player.angle),dz=Math.cos(player.angle);
  if(dx*branch.p.dx+dz*branch.p.dz<dx*base.p.dx+dz*base.p.dz+.012)return base
 }
 return branch
}
function nearest(x,z){let best=1e9,idx=0;for(let i=0;i<N;i++){let p=track[i];const d=(p.x-x)**2+(p.z-z)**2;if(d<best){best=d;idx=i}}const p=track[idx];let offs=(x-p.x)*p.rx+(z-p.z)*p.rz;let along=(x-p.x)*p.dx+(z-p.z)*p.dz;return {s:mod(p.s+along,LEN),dist:Math.sqrt(best),off:offs,p}}
function surfaceFor(roomKey){
 const roadTex=canvasTexture(256,1024,(c,w,h)=>{if(roomKey){paintRoomLane(c,w,h,roomKey,variant,rnd);finishLane(c,w,h,roomKey,variant);return}c.fillStyle=variant===0?config.road:({house:['#395261','#394854'],desk:['#414055','#283b56'],kitchen:['#866e60','#574659'],garage:['#485057','#2f3049'],garden:['#8c6743','#794f38']})[trackKey][variant-1];c.fillRect(0,0,w,h);for(let i=0;i<35000;i++){let x=rnd()*w,y=rnd()*h;c.fillStyle=rnd()<.5?(trackKey==='garden'?'#44382244':'#252b2b38'):(trackKey==='garden'?'#ecd3a12e':'#c6d0ce20');c.fillRect(x,y,rnd()*2+.4,rnd()*2+.4)}
for(const x of [64,112,145,193]){let band=c.createLinearGradient(x-7,0,x+7,0);band.addColorStop(0,'#17130b00');band.addColorStop(.5,'#17130b35');band.addColorStop(1,'#17130b00');c.fillStyle=band;c.fillRect(x-7,0,14,h)}
const shoulder=c.createLinearGradient(0,0,w,0);
 for(const [pos,alpha] of [[0,.35],[.08,.34],[.16,.04],[.48,0],[.84,.04],[.92,.34],[1,.35]])shoulder.addColorStop(pos,'rgba(21,15,17,'+alpha+')');
 c.fillStyle=shoulder;c.fillRect(0,0,w,h);
 for(let y=0;y<h;y+=256){
  c.fillStyle='#120e0d4c';c.fillRect(0,y,w,1.3);
  c.fillStyle='#fff2e42b';c.fillRect(0,y+1.3,w,.95);
 }
 finishLane(c,w,h,trackKey,variant);
});roadTex.wrapT=T.RepeatWrapping;roadTex.repeat.y=route.room||route.house||route.heights?Math.round(LEN/21):route.extended?Math.round(LEN/18):12;return satinLane(new T.MeshStandardMaterial({map:roadTex,roughness:trackKey==="bathroom"?.31:trackKey==="garden"?.92:trackKey==="living"?.52:.695,bumpMap:roadTex,bumpScale:roomKey?.029:.06}),roomKey||trackKey);
}
function ribbon(offset,width,m,h=.035,slab=0){let vertices=[],uv=[],indices=[];for(let i=0;i<=N;i++){let a=track[i%N],s=i/N*LEN,y=elevation(s)+h;for(let side of [-1,1]){const d=offset+side*width/2;vertices.push(a.x+a.rx*d,y,a.z+a.rz*d);uv.push((side+1)/2,i/N)}const mid=(a.x+track[(i+1)%N].x)*.5;
 if(i<N&&(!cut.jump||width>1||!cut.near(a.x+a.rx*offset,a.z+a.rz*offset,.07))&&(!route.heights||!gap(mid,a.z))&&(!route.house||(Math.abs(mid)>=13.84&&(!slab||slab*mid>0)))){let j=2*i;indices.push(j,j+2,j+1,j+1,j+2,j+3)}}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();m.side=T.DoubleSide;return mesh(g,m,0,0,0,scene,false)}
if(route.house){
 ribbon(0,W,surfaceFor(['bedroom','living','living'][variant]),.035,-1);
 ribbon(0,W,surfaceFor(['living','bathroom',null][variant]),.035,1)
}else if(route.heights)ribbon(0,W,surfaceFor(['living','bedroom','bathroom'][variant]));
else ribbon(0,W,surfaceFor(route.room?trackKey:null));
const boundaryMat=trackKey==='garden'?mat(0xd3b481):trackKey==='kitchen'?mat(0xf5e4c7):materials.white;ribbon(-W/2+.08,.15,boundaryMat,.052);ribbon(W/2-.08,.15,boundaryMat,.052);
if(trackKey==='garden'){for(let i=0;i<60;i++){let p=sample(i*LEN/60);for(let d of [-1,1]){if(cut.near(p.x+p.rx*(W/2+.2)*d,p.z+p.rz*(W/2+.2)*d))continue;let o=pebble(.24+rnd()*.19,mat([0xb3a08d,0x8c8274,0xc7b39a][i%3]),p.x+p.rx*(W/2+.20)*d,elevation(p.s)+.13,p.z+p.rz*(W/2+.20)*d);o.scale.set(1.35,.57,.9)}}}



const kerbTex=canvasTexture(64,256,(c,w,h)=>{
 c.fillStyle='#fff5dc';c.fillRect(0,0,w,h);c.fillStyle=roomKerb[trackKey]?.[variant]||'#dc3824';c.fillRect(0,0,w,h/2);
 for(let j=0;j<2;j++){c.fillStyle='#381910aa';c.fillRect(0,j*128,w,3);c.fillStyle='#ffffed88';c.fillRect(0,j*128+2,w,2)}
 const rim=c.createLinearGradient(0,0,w,0);
 for(const [q,k] of [[0,'#1b1b2499'],[.1,'#fff9d869'],[.23,'#fff9d822'],[.68,'#ffeee211'],[.86,'#4124233d'],[1,'#0c090b82']])rim.addColorStop(q,k);
 c.fillStyle=rim;c.fillRect(0,0,w,h);
 for(let j=0;j<390;j++){c.fillStyle='#4428181c';c.fillRect(rnd()*w,rnd()*h,1,3)}
 finishKerb(c,w,h);
});
kerbTex.wrapT=T.RepeatWrapping;kerbTex.repeat.y=Math.round(LEN/3.05);
const edge=new T.MeshStandardMaterial({map:kerbTex,roughness:.66});
for(let side of [-1,1]){
 ribbon(side*(W/2-.42),.56,edge,.071);
 ribbon(side*(W/2-.83),.099,materials.white,.061);
 ribbon(side*(W/2-.105),.09,mat(0x281e1b),.058);
}
const dashTex=canvasTexture(16,128,(c,w,h)=>{c.fillStyle='#ffefcc';c.fillRect(0,0,w,49)});
dashTex.wrapT=T.RepeatWrapping;dashTex.repeat.y=Math.round(LEN/4.35);
ribbon(0,.094,new T.MeshStandardMaterial({map:dashTex,alphaTest:.45,roughness:.9}),.051);
let lineP=sample(0);for(let i=0;i<12;i++)for(let j=0;j<2;j++){let a=(i-5.5)*.64,b=(j-.5)*.63;let p=box(.64,.025,.63,(i+j)%2?materials.black:materials.white,lineP.x+lineP.rx*a+lineP.dx*b,.066,lineP.z+lineP.rz*a+lineP.dz*b,scene,false);p.rotation.y=Math.atan2(lineP.dx,lineP.dz)}
const occluders=[],obstacles=[],solidRects=[],slippery=[],animated=[],dynamic=[],windZones=[];let tennis=null,rollingMarker=null,fanRotor=null,puddle=null;
function solid(x,z,w,d,angle=0){solidRects.push({x,z,w:w/2,d:d/2,angle})}
function circ(x,z,r){obstacles.push({o:{position:{x,z}},r})}
function register(o,r){obstacles.push({o,r})}
function cone(x,z,g=scene){const o=group(x,0,z,g);box(.95,.13,.95,materials.black,0,.065,0,o);cyl(0,.4,1.12,materials.orange,0,.67,0,o,16);cyl(.18,.25,.19,materials.white,0,.61,0,o,16);return o}
for(let i=0;i<12;i++){let p=sample((i+.5)*LEN/12);if(!route.house&&!route.heights&&elevation(p.s)<.04&&!cut.near(p.x+p.rx*(W/2+.8),p.z+p.rz*(W/2+.8),1))cone(p.x+p.rx*(W/2+.8),p.z+p.rz*(W/2+.8))}
function bevelBox(w,h,d,m,x,y,z,parent){let r=Math.min(.13,h*.25),shape=new T.Shape(),a=w/2-r,b=d/2-r;shape.moveTo(-a,-b);shape.lineTo(a,-b);shape.lineTo(a,b);shape.lineTo(-a,b);shape.closePath();let geo=new T.ExtrudeGeometry(shape,{depth:h-2*r,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:r,bevelThickness:r,curveSegments:1});geo.rotateX(-Math.PI/2);geo.translate(0,-(h-2*r)/2,0);return mesh(geo,m,x,y,z,parent)}

if(isDesk){
 // Screen prints share a single atlas. The art seed never affects placement.
 const deskInk=['#162f42','#263b3e','#202846'][variant],deskPaint=['#ed4a31','#0f9180','#f66c36'][variant],
       deskBand=['#30b0ab','#eaa53c','#86bce7'][variant],deskPaper='#fff1cf';
 let printSeed=38053+variant;
 function randomInk(){return (printSeed=Math.imul(printSeed,1664525)+1013904223>>>0)/4294967296}
 function deskRect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function deskCircle(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 function deskType(c,str,x,y,sz,color,max,style='italic 900'){
   c.fillStyle=color;c.font=style+' '+sz+'px sans-serif';c.textAlign='center';c.fillText(str,x,y,max)
 }
 function deskCheck(c,x,y,n,m,s,color){
   for(let i=0;i<n;i++)for(let j=0;j<m;j++)if((i+j)%2===0)deskRect(c,x+i*s,y+j*s,s,s,color)
 }
 function deskFibres(c,w,h,n){
   for(let i=0;i<n;i++)deskRect(c,randomInk()*w,randomInk()*h,.4+randomInk()*3,randomInk()+.28,i%2?'#fff4dc2e':'#482d241e')
 }
 function deskMap(c,x,y,w,h,fg,bg){
   const points=config.points;c.save();c.translate(x,y);c.scale(w/(88+extraX),h/58);c.translate(-centreX,0);
   const path=(i)=>points[(i+points.length)%points.length];
   c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(...path(0));
   for(let i=0;i<points.length;i++){
     const p=path(i),q=path(i+1),a=path(i-1),b=path(i+2);
     c.bezierCurveTo(p[0]+(q[0]-a[0])/6,p[1]+(q[1]-a[1])/6,q[0]-(b[0]-p[0])/6,q[1]-(b[1]-p[1])/6,...q)
   }
   c.strokeStyle=fg;c.lineWidth=6.6;c.stroke();c.strokeStyle=bg;c.lineWidth=4.4;c.stroke();
   deskCheck(c,points[0][0]-3,points[0][1]-4,4,5,1.5,deskPaint);
   c.restore()
 }
 // Original side profile of the open-wheel garage car.
 function deskRacer(c,x,y,scale){
   c.save();c.translate(x,y);c.scale(scale,scale);
   function shape(color,...p){
     c.fillStyle=color;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()
   }
   deskRect(c,-44,61,458,6,deskInk);deskRect(c,-24,70,330,3,deskInk);
   for(let i=0;i<3;i++)deskRect(c,-44+i*11,-12+i*11,105,5,deskPaper);
   shape(deskInk,3,-39,66,-39,49,14,391,34,420,58,40,58);
   shape(deskPaint,-4,-48,75,-48,69,-26,1,-26);
   shape(deskPaint,36,15,99,-31,148,-31,179,-1,222,5,247,-4,394,38,409,48,65,48);
   deskCircle(c,202,-11,19,'#ffca42');deskRect(c,199,-17,23,9,deskInk);
   shape(deskInk,181,-8,231,-4,214,11,188,5);
   shape(deskPaper,80,5,163,-9,235,15,333,27,231,29,144,12,90,23);
   shape(deskInk,96,38,111,17,166,12,173,34);
   deskRect(c,107,40,184,4,deskBand);
   deskType(c,['45','09','17'][variant],201,38,31,deskInk,51);
   for(const [a,r] of [[64,44],[326,37]]){
     deskCircle(c,a,61-r,r,'#131e2a');deskCircle(c,a,61-r,r*.67,deskPaper);
     deskCircle(c,a,61-r,r*.56,'#bc7438');deskCircle(c,a,61-r,r*.23,deskInk);
     for(let i=0;i<8;i++)deskCircle(c,a+r*.42*Math.cos(Math.PI*i/4),61-r+r*.42*Math.sin(Math.PI*i/4),3.8,deskInk)
   }
   c.restore()
 }
 const deskAtlas=canvasTexture(1024,512,c=>{
   // Espresso, crema and a poured rosette.
   const crema=c.createRadialGradient(196,193,4,192,192,192);
   for(const [t,k] of [[0,'#bf7842'],[.6,'#a55c29'],[.81,'#663419'],[.88,'#9b5423'],[.94,'#e5a762'],[.98,'#693416'],[1,'#341e14']])crema.addColorStop(t,k);
   deskRect(c,0,0,384,384,crema);
   for(let i=0;i<620;i++){
     const a=i*2.4,r=156+randomInk()*28;
     deskCircle(c,192+Math.cos(a)*r,192+Math.sin(a)*r,.5+randomInk()*2.25,i%3?'#ffdeb495':'#6c35197c')
   }
   c.save();c.translate(192,186);c.rotate(-.54);
   for(let j=0;j<8;j++)for(const s of [-1,1]){
     const x=105-j*10,y=85-j*23;
     c.fillStyle=j%2?'#ffedcb':'#f9deb9';c.beginPath();c.moveTo(0,y+19);
     c.bezierCurveTo(s*x*.46,y+27,s*x*1.37,y-4,s*x*.74,y-49);
     c.bezierCurveTo(s*x*.84,y-20,s*x*.53,y-5,0,y+6);c.fill()
   }
   c.fillStyle='#fff0d6';c.beginPath();c.moveTo(0,143);c.quadraticCurveTo(-12,50,0,-122);c.quadraticCurveTo(12,50,0,143);c.fill();c.restore();
   // Stacked paper edges with warm handling marks.
   deskRect(c,0,384,384,128,'#e4d6b4');
   for(let i=0;i<112;i++)deskRect(c,0,391+i,384,.7,i%3?'#82695166':'#fff5d1');
   for(let i=0;i<285;i++)deskRect(c,randomInk()*244,392+randomInk()*109,randomInk()*115,1,i%2?'#ffefbb88':'#654c353f');
   // Glazed enamel cup transfers.
   deskRect(c,384,0,320,320,deskInk);deskCircle(c,544,160,137,deskPaper);deskCircle(c,544,160,118,deskPaint);
   deskRect(c,385,157,318,36,deskBand);deskCircle(c,544,160,101,deskInk);
   deskCheck(c,499,84,10,3,9,deskPaper);deskType(c,['45','09','17'][variant],540,204,105,deskPaper,149);
   deskType(c,'OFICINA',544,232,18,deskPaper,106,'bold');
   deskRect(c,384,320,320,192,deskInk);deskRect(c,404,336,280,160,deskPaper);
   deskRect(c,411,345,266,39,deskPaint);deskType(c,'BORRACHA',544,377,28,deskPaper,247);
   deskType(c,'MACIA',544,449,62,deskInk,225);deskCheck(c,434,461,22,2,10,deskBand);
   c.save();c.translate(704,0);deskRect(c,0,0,320,320,'#ffe880');deskRect(c,0,0,320,47,'#f6cc5d');
   deskFibres(c,320,320,1000);deskType(c,'DIA DE CORRIDA',160,94,33,deskInk,273);
   deskMap(c,161,196,242,157,deskInk,'#fff3bf');deskRect(c,26,294,259,3,'#ce6843');c.restore();
   deskRect(c,704,320,320,192,deskPaint);deskRect(c,704,364,320,108,deskPaper);
   deskType(c,'Nº 2    •    HB',864,446,68,deskInk,267);
 });
 const deskPrint=new T.MeshStandardMaterial({map:deskAtlas,roughness:.61,envMapIntensity:.46});
 function deskPatch(g,geo,region,x,y,z,flat=false){
   const [u,v,w,h]=region,uv=geo.attributes.uv;
   for(let i=0;i<uv.count;i++)uv.setXY(i,(u+w*uv.getX(i))/1024,1-(v+h*(1-uv.getY(i)))/512);
   const o=mesh(geo,deskPrint,x,y,z,g,false);if(flat)o.rotation.x=-Math.PI/2;return o
 }
 function finishCup(g){
   deskPatch(g,new T.CircleGeometry(3.75,48),[1,1,382,382],0,6.197,0,true);
   for(const angle of [0,Math.PI]){
     const badge=new T.CylinderGeometry(4.224,4.070,3.95,16,1,true,angle-.494,.988);
     deskPatch(g,badge,[388,4,312,312],0,3.65,0,false)
   }
   for(const [height,radius] of [[.64,4.01],[.85,4.02],[6.69,4.25],[7.13,4.08]]){
     const ring=mesh(new T.TorusGeometry(radius,.069,5,38),mat(0x256572,.29),0,height,0,g,false);
     ring.rotation.x=-Math.PI*.5
   }
   cyl(4.23,4.18,.14,mat(0x955937,.8),0,.06,0,g,36)
 }
 function finishBook(g,w,d,h){
   deskPatch(g,new T.PlaneGeometry(w-.23,h-.32),[4,390,370,115],0,h*.5,d*.5+.012);
   deskPatch(g,new T.PlaneGeometry(d-.11,h-.32),[4,390,370,115],w*.5+.012,h*.5,0).rotation.y=Math.PI*.5;
   for(let s of [-1,1])for(let band of [.75,1.03]){
     box(.075,h+.012,.114,mat(0xd2aa63,.45,.24),-w*.5-.127,h*.5,s*(d*.5-band),g,false)
   }
   box(1.04,.044,1.7,mat(0xd9432c),w*.19,h*.55,d*.5+.6,g,false).rotation.y=.06
 }
function book(x,z,w,d,h,col,rot=0){let g=group(x,0,z);g.rotation.y=rot;box(w,h-.19,d,mat(0xede4cf),0,h/2,0,g);box(w+.38,.16,d+.25,mat(col),0,.08,0,g);box(w+.38,.16,d+.25,mat(col),0,h-.08,0,g);box(.23,h,d+.25,mat(col),-w/2, h/2,0,g);finishBook(g,w,d,h);return g}
let books=book(-15,-4,17,12,1.9,0x456c81,.12);let b2=book(-15.4,-4.2,15,10.3,1.4,0x884b39,-.09);b2.position.y=1.9;let b3=book(-14.9,-4.8,12,8.3,.9,0x928c48,.08);b3.position.y=3.3;
// A clear lane across the desk doubles as the floor-level route back.
if(variant===1)for(const volume of [books,b2,b3]){volume.position.x+=9;volume.position.z+=8}
const bookLabel=canvasTexture(512,320,(c,w,h)=>{
 deskRect(c,0,0,w,h,deskInk);deskRect(c,11,11,w-22,h-22,deskPaper);deskRect(c,16,16,w-32,h-32,deskBand);
 deskRect(c,16,140,w-32,138,deskInk);deskCheck(c,18,282,34,2,11,deskInk);
 deskCircle(c,391,112,74,'#feca53');deskType(c,['VELOCIDADE','TRAÇADOS','MOTORES'][variant],203,81,44,deskInk,327);
 deskRacer(c,71,190,.91);deskFibres(c,w,h,3400)
});
const label=mesh(new T.PlaneGeometry(10,6.7),new T.MeshStandardMaterial({map:bookLabel}),0,.91,0,b3,false);label.rotation.x=-Math.PI/2;
function mug(x,z,color){const g=group(x,0,z);const m=mat(color,.27);const pts=[];for(const [r,y] of [[0,.1],[3.6,.1],[4,.46],[4.25,7],[4.15,7.17],[3.8,7.17],[3.72,.58],[0,.58]])pts.push(new T.Vector2(r,y));mesh(new T.LatheGeometry(pts,48),m,0,0,0,g);cyl(3.77,3.77,.07,mat(0x472617,.21),0,6.15,0,g,48);let handle=mesh(new T.TorusGeometry(2.1,.47,12,40),m,4.28,4.35,0,g);handle.scale.x=.8;handle.rotation.y=0;finishCup(g);return g}
mug(15,-1,0xead6af);mug(-44,-24,0x436e70);circ(15,-1,4.25);circ(-44,-24,4.25);solid(books.position.x,books.position.z,17,12,.12);
function pencil(x,z,len,color,angle,y=.38){let g=group(x,y,z);g.rotation.y=angle;const p=cyl(.34,.34,len-2,mat(color,.56),0,0,0,g,6);p.rotation.x=Math.PI/2;let tip=cyl(0,.34,1.35,mat(0xd8af75),0,0,len/2-.33,g,6);tip.rotation.x=Math.PI/2;let lead=cyl(0,.11,.47,mat(0x383738),0,0,len/2+.46,g,8);lead.rotation.x=Math.PI/2;let metal=cyl(.37,.37,.65,materials.silver,0,0,-len/2+.55,g,12);metal.rotation.x=Math.PI/2;let er=cyl(.35,.35,.68,mat(0xd0867e),0,0,-len/2+.02,g,12);er.rotation.x=Math.PI/2;for(let j=0;j<3;j++)cyl(.385,.385,.054,materials.black,0,0,-len/2+.31+j*.23,g,12).rotation.x=Math.PI/2;
const stamp=deskPatch(g,new T.PlaneGeometry(2.1,.32),[708,363,312,112],0,.302,-len*.25,true);stamp.rotation.z=-Math.PI/2;
return g}
if(variant!==1){pencil(-8,12,24,0xf4bc35,1.36);const blueX=variant===2?8:13,blueLen=variant===2?12:20;pencil(blueX,10.5,blueLen,0x2d7597,1.53);const [px,pz,pl,pa]=extraX?[45,-30,16,1.4]:[42,-13,20,.15];pencil(px,pz,pl,0xb94032,pa);pencil(-4,-31,30,0xe6ba3c,1.57);solid(-8,12,.7,24,1.36);solid(blueX,10.5,.7,blueLen,1.53);solid(px,pz,.7,pl,pa);solid(-4,-31,.7,30,1.57);}
const keysX=variant===1?7:0;solid(keysX,-9.8,32,9,.03);const keyboard=group(keysX,0,-9.8);keyboard.rotation.y=.03;
bevelBox(34,1,9.1,mat(0xb5bcb8,.34,.2),0,.5,0,keyboard);
box(33,.085,8.75,materials.black,0,.995,0,keyboard);
const km=mat(0x273642,.54),accentKey=mat([0xe95433,0x319e91,0xef7036][variant],.52);
for(let row=0;row<5;row++)for(let col=0;col<15;col++){
 if(row===4&&col>3&&col<11&&col!==7)continue;
 const big=row===4&&col===7;
 const marked=(row===0&&col===0)||(row===1&&col===2)||(row===2&&col>0&&col<4);
 const key=new T.BoxGeometry(big?14.92:2.04,.407,1.59),pos=key.attributes.position;
 for(let i=0;i<pos.count;i++)if(pos.getY(i)>0){
   pos.setX(i,pos.getX(i)*(big?.986:.89));pos.setZ(i,pos.getZ(i)*.84)
 }
 key.computeVertexNormals();
 mesh(key,marked?accentKey:km,(col-7)*2.16,1.211,(row-2)*1.72,keyboard)
}
const keyboardLegend=canvasTexture(1080,360,(c,w,h)=>{
 const rows=['ESC 1 2 3 4 5 6 7 8 9 0 - = DEL F1','TAB Q W E R T Y U I O P [ ] | F2','CAP A S D F G H J K L ; : ENT F3 F4','SHIFT Z X C V B N M , . / ↑ SHIFT F5 F6','CTRL FN ALT WIN _ _ _ ESPAÇO _ _ _ ALT ← ↓ →'];
 rows.forEach((row,j)=>row.split(' ').forEach((word,i)=>{
   if(word==='_')return;
   const x=(i+.5)*72,y=(j+.5)*72;
   deskRect(c,x-29,y-27,58,1.7,'#ffffff38');deskRect(c,x-29,y-26,1.2,54,'#ffffff22');
   deskType(c,word,x,y+7,word.length>1?17:24,deskPaper,word==='ESPAÇO'?154:51,'bold')
 }))
});
const keyLegendPlane=mesh(new T.PlaneGeometry(32.4,8.6),new T.MeshBasicMaterial({map:keyboardLegend,transparent:true,depthWrite:false,opacity:.86}),0,1.42,0,keyboard,false);keyLegendPlane.rotation.x=-Math.PI/2;
for(const x of [14.8,15.4,16])box(.32,.098,.03,accentKey,x,.54,4.56,keyboard,false);
function pot(x,z){let g=group(x,0,z);cyl(4.3,3,6.5,mat(0x924d37,.85),0,3.25,0,g);cyl(4.5,4.5,.55,mat(0xbb7761),0,6.3,0,g);cyl(3.95,3.95,.14,mat(0x544332),0,6.62,0,g);const leafM=[mat(0x3c714d,.71),mat(0x497e42,.66),mat(0x71974d,.72)];for(let i=0;i<18;i++){let a=i*2.399+rnd()*.28,r=1+rnd()*2.6;const leafG=group(Math.cos(a)*r*.5,6.7,Math.sin(a)*r*.5,g);leafG.rotation.y=-a;leafG.rotation.z=-.18-rnd()*.76;let leaf=ball(1,leafM[i%3],0,3.6,0,leafG);leaf.scale.set(.93,3.3,.22);let ve=box(.055,4.8,.05,mat(0x91ac63),0,3.3,.205,leafG,false);cyl(.07,.12,3,mat(0x61863d),0,1.5,0,leafG)}return g}
function fadeProp(g,halfX,halfY,halfZ,y,z=0){
 g.userData={halfX,halfY,halfZ,center:V(g.position.x,y,g.position.z+z)};
 occluders.push(g);dynamic.push(g)
}
fadeProp(pot(40,30),5.35,7,5.35,7);circ(40,30,4.3);solid(26,-32,13,6);
let monitor=group(26,0,-32);fadeProp(monitor,15,11.8,1.3,11.8);box(13,.5,6,mat(0x303b40),0,.25,0,monitor);box(2.1,10,1.8,mat(0x424d52),0,5,0,monitor);box(30,18,1.3,mat(0x303b40),0,14.5,0,monitor);const displayTexture=canvasTexture(896,512,(c,w,h)=>{
 const gradient=c.createLinearGradient(0,0,w,h);gradient.addColorStop(0,deskInk);gradient.addColorStop(1,deskBand);
 deskRect(c,0,0,w,h,gradient);
 for(let j=0;j<36;j++)deskRect(c,0,j*15,w,.7,'#ffffff15');
 deskCircle(c,649,212,179,'#ffd368');deskCircle(c,649,212,156,'#fa9244');
 deskType(c,'OFICINA',218,132,80,deskPaper,382);deskType(c,['45','09','17'][variant],496,132,90,deskPaint,110);
 deskCheck(c,30,149,18,2,16,deskPaper);deskRacer(c,111,314,1.77);
 deskRect(c,0,458,w,54,deskInk);deskType(c,config.name.toUpperCase(),w*.5,495,26,deskPaper,556);
 for(let i=0;i<3;i++)deskCircle(c,26+i*27,483,7,[deskPaint,deskBand,deskPaper][i]);
});
box(28.8,16.7,.12,new T.MeshStandardMaterial({map:displayTexture,emissiveMap:displayTexture,emissive:0xffffff,emissiveIntensity:.35,roughness:.3}),0,14.5,.72,monitor);box(28.8,.1,.1,mat(0x7894a3),0,6.4,.8,monitor);
const paper=canvasTexture(512,512,(c,w,h)=>{
 deskRect(c,0,0,w,h,'#fff4d8');deskFibres(c,w,h,5400);
 for(let i=16;i<h;i+=25)deskRect(c,0,i,w,1.25,'#7aabc183');
 deskRect(c,47,0,2,h,'#ec706d');deskRect(c,52,0,1,h,'#ec706d');
 deskType(c,config.name,273,67,38,'#335779',399,'italic bold');
 deskMap(c,268,215,351,222,'#31578a','#c6dbda');
 deskType(c,laps+' voltas',278,233,25,'#b64631',151,'italic');
 deskRacer(c,136,391,.69);deskCheck(c,76,464,12,2,9,'#335879');
 deskType(c,'LARGADA',374,481,25,'#335879',163)
});
let page=mesh(new T.PlaneGeometry(12,15),new T.MeshStandardMaterial({map:paper,roughness:1}),-41,.023,20,scene,false);page.rotation.x=-Math.PI/2;page.rotation.z=-.18;
function eraser(s,offset){let p=sample(s);let g=group(p.x+p.rx*offset,.0,p.z+p.rz*offset);g.rotation.y=Math.atan2(p.dx,p.dz)+.45;bevelBox(2.35,.76,3.2,mat(0xc87e86),0,.38,0,g);box(2.39,.79,1.73,mat(0x396579),0,.39,-.28,g);deskPatch(g,new T.PlaneGeometry(2.33,1.66),[388,324,312,184],0,.797,-.28,true);register(g,1.65);return g}
eraser(LEN*(variant===2?.215:.17),-2.2);eraser(LEN*(extraX?.54:.70),2.15);
const tennisM=mat(0xcde85b,.95);tennis=ball(1.05,tennisM,0,1.05,0);const seam=mesh(new T.TorusGeometry(1.02,.028,6,40),materials.white,0,0,0,tennis);seam.rotation.x=1.15;register(tennis,1.1);
const puddleP=sample(LEN*(extraX?.901:.83));puddle=mesh(new T.CircleGeometry(1,50),new T.MeshStandardMaterial({color:0x5d3d28,roughness:.15,metalness:.15,transparent:true,opacity:.72,polygonOffset:true,polygonOffsetFactor:-1}),puddleP.x+puddleP.rx*1.6,.078,puddleP.z+puddleP.rz*1.6,scene,false);puddle.rotation.x=-Math.PI/2;puddle.scale.set(2.6,1.5,1);puddle.rotation.z=.55;
const coinM=mat(0xc3aa62,.32,.65);for(let i=0;i<5;i++){let coin=cyl(1,1,.13,coinM,6+i*.9,.08+i*.05,7.4+i*.55,scene,32)}
// A furnished room beyond the tabletop provides the giant-world scale.
const oak=mat(0x886445,.7), ivory=mat(0xe0d4be,.73), steel=mat(0x9ba8ad,.32,.63), darkSteel=mat(0x3b4246,.44,.5);
box(88+extraX,5,1.5,oak,centreX,-3.2,32.4);box(88+extraX,5,1.5,oak,centreX,-3.2,-32.4);
for(let x of [-26,26+extraX]){box(28,10,27,oak,x,-7.8,16);for(let j=0;j<3;j++){box(27,.4,25,ivory,x,-3.3-j*3.0,16);box(10,.31,1.1,darkSteel,x,-4.0-j*3.0,30.25)}}
const rugTex=canvasTexture(512,512,(c,w,h)=>{c.fillStyle='#728381';c.fillRect(0,0,w,h);for(let i=0;i<13000;i++){c.fillStyle=rnd()<.5?'#bdc8b622':'#3a555a22';c.fillRect(rnd()*w,rnd()*h,1.5,4.2)}c.strokeStyle='#d4d2b1';c.lineWidth=6;c.strokeRect(21,21,w-42,h-42)});
let rug=mesh(new T.PlaneGeometry(102,91),new T.MeshStandardMaterial({map:rugTex,roughness:1}),8,-19.92,10,scene,false);rug.rotation.x=-Math.PI/2;
const chair=group(9,-19,51);chair.rotation.y=-.23;cyl(1.4,1.4,12,darkSteel,0,6,0,chair);for(let i=0;i<5;i++){let a=i*Math.PI*2/5,foot=box(1.25,1,9,darkSteel,Math.sin(a)*4.5,.7,Math.cos(a)*4.5,chair);foot.rotation.y=a;let wheel=ball(.95,materials.rubber,Math.sin(a)*8.6,.8,Math.cos(a)*8.6,chair);wheel.scale.set(.7,.9,1.2)}const fabric=mat(0x32485a,.86),welt=mat(0xbd7540,.7);
let seat=ball(1,fabric,0,12,0,chair);seat.scale.set(11.5,1.91,10.95);
for(let side of [-1,1]){
 const rail=box(1,9,1,steel,side*7.6,16.3,7.8,chair);rail.rotation.x=.13;
 const bolster=ball(1,fabric,side*8.6,21.9,8.05,chair);bolster.scale.set(2.07,8.15,2.4);bolster.rotation.x=.12
}
let backrest=ball(1,fabric,0,21.6,9.56,chair);backrest.scale.set(11,10.2,2.28);backrest.rotation.x=.12;
for(let k=0;k<6;k++){
 const seam=ball(1,mat(0x233647),0,17.4+k*1.68,7.59+.13*k,chair);seam.scale.set(8,.10,.42)
}
const head=ball(1,welt,0,29.1,9.3,chair);head.scale.set(6.7,2.45,2.36);
for(let a of [-1,1]){box(1.4,6,1.8,darkSteel,a*10,15,0,chair);bevelBox(3,1.2,13,materials.black,a*10,18,0,chair)}

// Framed race posters, warm wainscoting and a houseplant along the far wall.
const trim=mat(0x674733,.5),bluewall=mat(0x3b525b,.88);
box(165+extraX,24,1,bluewall,4+centreX,-7.8,83.25,scene,false);
for(let j=0;j<(extraX?25:18);j++)box(.64,22,.48,bluewall,j*9.2-74,-7.8,82.55,scene,false);
box(165+extraX,1.12,1.41,trim,4+centreX,4.28,83,scene,false);
for(let k=0;k<3;k++){
 const frame=group(-23+k*32,21.4,83.1);
 const art=canvasTexture(352,376,(c,w,h)=>{
  const paint=['#ea5b33','#157282','#e89522'][k];
  c.fillStyle='#f4e2bd';c.fillRect(0,0,w,h);
  c.fillStyle=paint;c.fillRect(12,12,w-24,h-24);
  c.fillStyle='#ffdf98';c.beginPath();c.arc(195,113,71,0,Math.PI*2);c.fill();
  for(let j=0;j<3;j++){
   c.fillStyle=['#a24030','#395059','#152b33'][j];c.beginPath();c.moveTo(12,365);
   for(let x=12;x<=340;x+=4)c.lineTo(x,159+j*45-35*Math.cos(x/47+j+k*2)-13*Math.sin(x/29+j));
   c.lineTo(340,365);c.fill();
  }
  c.fillStyle='#f3d9a8';c.font='italic bold 46px sans-serif';c.fillText(['SPRINT','RALLY','TURBO'][k],27,339);
  for(let j=0;j<4;j++){c.fillRect(29+j*12,33,7,26);c.fillRect(29+j*12,68,7,6)}
 });
 box(26,27.6,1.3,trim,0,0,0,frame,false);let print=mesh(new T.PlaneGeometry(24.45,26.1),new T.MeshStandardMaterial({map:art,roughness:.84}),0,0,-.7,frame,false);print.rotation.y=Math.PI
}
const house=group(57,-20,62);
cyl(7,5.3,12,mat(0x985431),0,6,0,house);cyl(7.6,7.4,1.81,mat(0xb46939),0,11.25,0,house);
cyl(6.7,6.7,.32,mat(0x392616),0,12.22,0,house);
for(let j=0;j<17;j++){
 const a=j*2.4,r=2.2+j%6*1.32,h=22+j%4*3;
 const stalk=cyl(.19,.18,h-11,mat(0x526130),Math.sin(a)*r*.51,(h+11)/2,Math.cos(a)*r*.51,house,7);
 stalk.rotation.set(.35*Math.cos(a),0,-.35*Math.sin(a));
 const leaf=ball(1,mat([0x426339,0x657e3a,0x31583b][j%3]),Math.sin(a)*r,h+2,Math.cos(a)*r,house);leaf.scale.set(2.35,7.4,.91);leaf.rotation.set(.44+(j%4)*.26,a,.18,'YXZ')
}
const shade=canvasTexture(128,128,(c,w,h)=>{
 const a=c.createRadialGradient(64,64,4,64,64,64);a.addColorStop(0,'#23160ccc');a.addColorStop(.47,'#26140a74');a.addColorStop(1,'#26140a00');c.fillStyle=a;c.fillRect(0,0,w,h)
}),shadeMat=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,opacity:.68});
for(const [x,z,w,d] of [[books.position.x,books.position.z,29,22],[15,-1,13,12],[40,30,13,12],[25,-7,13,14],[24,6,11,11],[-26,8,11,15],[keysX,-10,50,15],[-38,-29,12,12],[-44,-24,12,12],[1,8,10,10],[26,-31,22,9]]){
 if(variant===2&&x>=24&&x<26)continue;const s=mesh(new T.PlaneGeometry(w,d),shadeMat,x,.006,z,scene,false);s.rotation.x=-Math.PI/2
}
const shelf=group(56,-20,-55);box(4,46,19,oak,-18,23,0,shelf);box(4,46,19,oak,18,23,0,shelf);for(let y of [1.5,15.1,29,44])box(38,1.6,19,oak,0,y,0,shelf);
for(let row=0;row<3;row++)for(let i=0;i<7;i++){const col=[0x677d85,0xc09b64,0x73845e,0xa67465,0x5f8199][(i+row)%5];let hh=8+rnd()*4;box(3.5,hh,11,mat(col),-13+i*4.3,2.35+row*13.65+hh/2,-1,shelf);box(3,.2,.08,mat(0xf1d7a4),-13+i*4.3,2.35+row*13.65+hh*.74,4.54,shelf,false)}
// Lamp, cord, and brushed-metal joints
const lamp=group(-38,0,-29);fadeProp(lamp,4.2,9.2,7.6,9.2,4.2);cyl(3.6,3.9,.52,mat(0x4d5e63,.36,.38),0,.26,0,lamp,40);cyl(.42,.42,10,steel,0,5,0,lamp);const joint=ball(.72,steel,0,10.2,0,lamp);let arm=box(.38,.38,10,steel,0,13.7,3.5,lamp);arm.rotation.x=-.65;ball(.65,steel,0,16.5,7.5,lamp);const lampShade=cyl(2.4,4.2,3.9,mat(0x607e87,.42,.48),0,15.6,7.5,lamp,40);lampShade.rotation.x=.2;cyl(3.75,3.75,.15,mat(0xe3d8b7,.72),0,13.7,7.2,lamp,40);let bulb=ball(1.15,new T.MeshStandardMaterial({color:0xffdf9d,emissive:0xffcf7a,emissiveIntensity:.55}),0,14.0,7.5,lamp);circ(-38,-29,3.8);
function cable(points,color,r=.12){const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)));mesh(new T.TubeGeometry(curve,32,r,8,false),mat(color,.9))}
cable([[-38,.3,-29],[-40,.12,-30],[-45,.1,-24],[-46,.1,-17],[-48,-2,-17]],0x292e2e,.17);
// Mouse with curved shell, fine seam, inset scroll wheel.
if(variant!==2){const mouseG=group(25,0,-7.5);mouseG.rotation.y=-.18;
let mouseBase=ball(1,materials.black,0,.39,0,mouseG);mouseBase.scale.set(3.0,.47,4.7);
let mouseShell=ball(1,mat(0x6f8088,.33,.15),0,.84,0,mouseG);mouseShell.scale.set(2.95,1.58,4.55);
let mouseLine=box(.065,.023,3.5,materials.black,0,2.13,1.25,mouseG);mouseLine.rotation.x=.2;
let scrollWheel=cyl(.42,.42,.38,materials.black,0,2.12,1.45,mouseG,24);scrollWheel.rotation.z=Math.PI/2;
let led=box(.12,.08,.49,mat(0x77e2d3,.3),0,.25,4.34,mouseG);solid(25,-7.5,5.7,8.3,-.18);
cable([[25,.27,-12],[26,.08,-15],[24,.08,-19],[26,.2,-25],[25,.3,-32]],0x2d3435,.13);}
// A notebook with wire binding, sticky notes, pen, and a coffee coaster.
let note=group(-39,0,25);note.rotation.y=.12;bevelBox(9,.38,12,mat(0x435d70),0,.19,0,note);box(8.65,.34,11.6,mat(0xf4efd9),0,.39,0,note);let pg=mesh(new T.PlaneGeometry(8.4,11.2),new T.MeshStandardMaterial({map:paper}),0,.566,0,note,false);pg.rotation.x=-Math.PI/2;for(let i=0;i<12;i++){let l=mesh(new T.TorusGeometry(.28,.065,7,16),steel,-4.25,.56,-5.3+i*.91,note);l.rotation.y=Math.PI/2;}solid(-39,25,9,12,.12);
let stick=group(1,0,8);stick.rotation.y=-.1;box(5.7,.7,5.7,mat(0xdcce76),0,.35,0,stick);for(let i=0;i<14;i++)box(5.73,.013,.022,mat(0xb9ac56),0,.06+i*.044,2.86,stick,false);deskPatch(stick,new T.PlaneGeometry(5.62,5.62),[707,3,314,314],0,.709,0,true);solid(1,8,5.7,5.7,-.1);
// Tape roll and dispenser
const tapeG=group(-26,0,8);tapeG.rotation.y=.55;bevelBox(4.9,1,7.5,mat(0x48636c,.40),0,.5,0,tapeG);let tapeRoll=mesh(new T.TorusGeometry(1.6,.58,12,40),mat(0xdec48d,.51),0,2.55,-.45,tapeG);tapeRoll.rotation.y=Math.PI/2;tapeRoll.scale.z=1.85;let holder=cyl(.65,.65,3.25,materials.silver,0,2.55,-.45,tapeG);holder.rotation.z=Math.PI/2;box(2.8,.3,.4,steel,0,1.55,3.45,tapeG);solid(-26,8,4.9,7.5,.55);
// Steel scissors, giant binder clips, coins and a small screwdriver.
if(variant!==1){const scissors=group(-3,0,15.1);scissors.rotation.y=.28;for(let side of [-1,1]){let grip=mesh(new T.TorusGeometry(1.07,.25,10,28),mat(0x446c79,.55),side*1.06,.23,-2,scissors);grip.rotation.x=-Math.PI/2;let blade=box(.44,.13,4.1,steel,side*.32,.24,1.15,scissors);blade.rotation.y=side*.18;}cyl(.24,.24,.25,materials.silver,0,.28,-.3,scissors);solid(-3,15.1,4.2,7.8,.28);}
function clip(x,z,angle){let g=group(x,0,z);g.rotation.y=angle;box(2.4,.34,1.3,materials.black,0,.18,0,g);for(let side of [-1,1]){let h=mesh(new T.TorusGeometry(.72,.075,6,22),steel,0,.78,side*.38,g);h.rotation.x=side*.6;}return g}
clip(-40,10,.2);clip(42,6,.8);if(variant!==1)clip(variant===2?7:13,16,-.3);clip(-21,-31,.65);
const rulerG=group(5,0,-30.2);rulerG.rotation.y=.04;box(22,.23,2.5,mat(0xc2b084,.64),0,.116,0,rulerG);for(let i=0;i<45;i++)box(.037,.014,i%5===0?.83:.48,mat(0x5f5849),-10.8+i*.49,.239,.78,rulerG,false);
let marks=canvasTexture(1024,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#584a37';c.font='bold 29px sans-serif';for(let i=0;i<=10;i++)c.fillText(String(i),i*94+18,57)});let rm=mesh(new T.PlaneGeometry(21,2.23),new T.MeshBasicMaterial({map:marks,transparent:true,depthWrite:false}),0,.252,0,rulerG,false);rm.rotation.x=-Math.PI/2;solid(5,-30.2,22,2.5,.04);
// A large desk fan: its blades really turn and the breeze pushes miniature cars.
if(variant!==2){const fanG=group(24.1,0,5.7);fanG.rotation.y=1.22;bevelBox(6,.65,5.2,mat(0x899da2,.4,.17),0,.325,0,fanG);cyl(.7,.7,5.8,darkSteel,0,3.1,0,fanG);let fanHead=group(0,6.4,0,fanG);cyl(1.28,1.28,2.1,mat(0x788d94,.42,.25),0,0,-.26,fanHead,32).rotation.x=Math.PI/2;
fanRotor=group(0,0,.42,fanHead);const fanBladeM=mat(0x97b1bc,.4,.14);for(let i=0;i<4;i++){let bladeG=group(0,0,0,fanRotor);bladeG.rotation.z=i*Math.PI/2;let blade=ball(1,fanBladeM,.55,1.88,0,bladeG);blade.scale.set(.80,2.05,.19);blade.rotation.z=-.24;}let fanHub=ball(.91,mat(0x526b76,.3,.35),0,0,.28,fanRotor);fanHub.scale.z=.52;
for(let zz of [-.42,.97]){let rim=mesh(new T.TorusGeometry(4.15,.115,8,52),steel,0,0,zz,fanHead);for(let r=1;r<=3;r++)mesh(new T.TorusGeometry(r*1.03,.045,6,42),steel,0,0,zz,fanHead)}for(let i=0;i<18;i++){let a=i*Math.PI*2/18;let sp=box(.074,4.1,.075,steel,Math.sin(a)*2.1,Math.cos(a)*2.1,.98,fanHead);sp.rotation.z=-a;}circ(24.1,5.7,3.1);}
// Real dimensional objects marking corners; miniature signage is readable when driving.
const signTex=canvasTexture(512,128,(c,w,h)=>{c.fillStyle='#f5c45a';c.fillRect(0,0,w,h);c.strokeStyle='#303b42';c.lineWidth=8;c.strokeRect(6,6,w-12,h-12);c.fillStyle='#29363d';c.font='bold 47px sans-serif';c.textAlign='center';c.fillText('CURVA',w/2,79)});
const signM=new T.MeshStandardMaterial({map:signTex});for(let q of (extraX?[.13,.34,.455,.555,.705]:[.19,.36,.66,.89])){let a=sample(LEN*q),off=-W/2-1.15;if(cut.near(a.x+a.rx*off,a.z+a.rz*off,1.7))continue;let ss=group(a.x+a.rx*off,0,a.z+a.rz*off);ss.rotation.y=Math.atan2(a.dx,a.dz);box(.1,2,.1,steel,0,1,0,ss);box(2.5,.66,.07,signM,0,1.95,0,ss);circ(ss.position.x,ss.position.z,.3)}
// A second animated obstacle: a loose marker rolling back and forth across the circuit.
rollingMarker=group(0,.49,0);let markerBody=cyl(.47,.47,3.2,mat(0x8767b0,.48),0,0,0,rollingMarker,20);markerBody.rotation.x=Math.PI/2;let markerCap=cyl(.50,.50,1.05,mat(0x454655,.47),0,0,1.75,rollingMarker,20);markerCap.rotation.x=Math.PI/2;box(.3,.11,.96,mat(0x4b5361),0,.49,1.83,rollingMarker);register(rollingMarker,1.35);
slippery.push({x:puddle.position.x,z:puddle.position.z,r:2.2,slip:.8});
dynamic.push(tennis,rollingMarker);if(fanRotor)dynamic.push(fanRotor);
animated.push(t=>{let p=sample(LEN*.35),off=Math.sin(t*.85)*4.3;tennis.position.set(p.x+p.rx*off,1.05+elevation(p.s),p.z+p.rz*off);tennis.rotation.z=-off;let m=sample(LEN*(variant===0?.673:variant===1?.565:.76)),o=Math.sin(t*.96+1.35)*3.45;rollingMarker.position.set(m.x+m.rx*o,.52+elevation(m.s),m.z+m.rz*o);rollingMarker.rotation.set(0,Math.atan2(m.dx,m.dz)+Math.PI/2,-o*.3);if(fanRotor)fanRotor.rotation.z=-t*14.0;});
if(route.extended)deskEast({T,scene,group,mesh,canvasTexture,solid,circ,fadeProp});
if(variant!==2){windZones.push({x:24.1,z:5.7,dx:.94,dz:.34,r:20});}
}else{
buildEnvironment({T,V,scene,mat,mesh,box,cyl,ball,pebble,group,canvasTexture,rnd,materials,bevelBox,circ,solid,register,trackKey,config,track:track.concat(cut.samples),elevation,sample,LEN,W,animated,dynamic,slippery,windZones,cut,sun,ambient,fill,occluders,ramps});
if(route.heights){
 sun.position.multiplyScalar(2.38);sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{left:-152,right:152,top:151,bottom:-151,far:440});
 sun.shadow.camera.updateProjectionMatrix();
 scene.fog.near=155;scene.fog.far=312;camera.far=327;camera.updateProjectionMatrix()
}
if(route.house){
 sun.position.multiplyScalar(1.96);sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{left:-110,right:110,top:103,bottom:-103,far:320});
 sun.shadow.camera.updateProjectionMatrix()
}
}

if(route.extended){
 sun.position.multiplyScalar(1.8);sun.position.x+=centreX;
 sun.target.position.x=centreX;scene.add(sun.target);
 sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{left:-94,right:94,top:94,bottom:-94,far:310});
 sun.shadow.camera.updateProjectionMatrix()
}
// Place course markers on the outside of the strongest bends, facing the
// incoming car. One material for both directions, with mirrored UVs.
function markBends(){
 const sites=[];
 for(let i=0;i<N;i++){
  const p=track[i],a=sample(p.s-5),b=sample(p.s+5);
  const curve=Math.atan2(a.dz*b.dx-a.dx*b.dz,a.dx*b.dx+a.dz*b.dz);
  if(Math.abs(curve)<.52||p.s<11||p.s>LEN-9||ramps.some(r=>Math.abs(r.s-p.s)<8.5))continue;
  const side=Math.sign(curve),off=-side*(W/2+1.72);
  const x=p.x+p.rx*off,z=p.z+p.rz*off;
  if((route.heights?(Math.abs(x)<73||Math.abs(x)>132||Math.abs(z)>51||(x<0&&z>15)):route.house?(Math.abs(x)>94||Math.abs(x)<16||Math.abs(z)>46):x< -46.1||x>46.1+extraX||Math.abs(z)>32.1)||cut.near(x,z,3.4)||nearest(x,z).dist<5.9)continue;
  if(obstacles.some(o=>Math.hypot(o.o.position.x-x,o.o.position.z-z)<o.r+2.3))continue;
  if(solidRects.some(o=>{let ca=Math.cos(o.angle),sa=Math.sin(o.angle),dx=x-o.x,dz=z-o.z;
   return Math.abs(dx*ca-dz*sa)<o.w+2.1&&Math.abs(dx*sa+dz*ca)<o.d+2.1
  }))continue;
  const incoming=sample(p.s-9);
  sites.push({s:p.s,x,z,side,curve,angle:Math.atan2(incoming.x-x,incoming.z-z)})
 }
 sites.sort((a,b)=>Math.abs(b.curve)-Math.abs(a.curve));
 const art=canvasTexture(384,128,(c,w,h)=>{
  c.fillStyle='#18212b';c.fillRect(0,0,w,h);c.fillStyle='#ffc333';c.fillRect(5,5,w-10,h-10);
  c.fillStyle='#1c2230';c.fillRect(10,10,w-20,h-20);
  for(let k=0;k<3;k++){
   const x=48+k*104;
   c.beginPath();c.moveTo(x,64);c.lineTo(x+47,18);c.lineTo(x+94,18);c.lineTo(x+48,64);
   c.lineTo(x+94,110);c.lineTo(x+47,110);c.closePath();c.fillStyle='#ffd531';c.fill()
  }
  c.fillStyle='#eee8d6';
  for(const x of [21,363])for(const y of [21,107]){c.beginPath();c.arc(x,y,4,0,Math.PI*2);c.fill()}
  c.fillStyle='#fff9df16';c.fillRect(7,6,w-14,h*.46);
 });
 const panel=new T.MeshStandardMaterial({map:art,emissiveMap:art,emissive:0xffffff,emissiveIntensity:.28,roughness:.5});
 const placed=[];
 for(const q of sites){
  if(placed.some(s=>Math.abs(s-q.s)<25))continue;
  placed.push(q.s);
  const g=group(q.x,baseY(q.x,q.z),q.z);g.rotation.y=q.angle;
  box(3.48,1.19,.18,materials.tape,0,1.56,0,g);
  for(const x of [-1.13,1.13]){
   box(.59,.16,.7,materials.rubber,x,.09,0,g);box(.13,1.12,.13,materials.silver,x,.61,0,g)
  }
  const face=new T.PlaneGeometry(3.4,1.12);
  if(q.side<0){const u=face.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,1-u.getX(i))}
  mesh(face,panel,0,1.56,.098,g,false);
  solid(q.x,q.z,3.48,.21,q.angle);
  if(placed.length>=(extraX?10:6))break
 }
}
markBends();
if(trackKey==='garden')gardenVerge({T,scene,track,LEN,W,cut,sample,variant,canvasTexture,mesh,mat});
const rampLights=boostArt({T,scene,mesh,mat,canvasTexture,config,cut,box,cyl,sample,LEN,dynamic});
const underpass=cut.jump?boostReturn({T,scene,canvasTexture,config,cut,dynamic}):null;

const probe=roomProbe(trackKey,variant,track,W);
const playerKit=career.outfit(carId);
const equippedStats=()=>setupFor(career.tuned(carId),playerKit,routeId);
function carModel(model,paint,name,num){
 const parts=buildCar(model,paint,num,probe,num===1?playerKit:undefined);scene.add(parts.g);parts.g.rotation.order='YXZ';
 const shadow=parts.g.children.find(o=>o.isMesh&&o.geometry.type==='PlaneGeometry');
 if(shadow){scene.add(shadow);dynamic.push(shadow)}
 return {...parts,model,number:num,shadow,name,marker:paint,stats:num===1?equippedStats():specs(model),speed:0,progress:0,angle:0,lastS:0,finish:null}
}
const player=carModel(carId,cup?.grid[0].color||color,'Você',1),racers=[player];
if(cup){
 for(const driver of cup.grid.slice(1)){
  racers.push(carModel(driver.car,driver.color,driver.name,driver.number))
 }
}else{
let others=fleet.filter(m=>m.id!==carId&&(route.heights||route.house||route.room||m.cup==null));
for(let j=0;j<3;j++){
 const v=others[(stage+j)%others.length];let c=['#ed4237','#f1bb13','#8f49d5'][j];
 if(new T.Color(c).getHexString()===color.slice(1)||new T.Color(c).r>.7&&new T.Color(color).r>.7&&new T.Color(color).b<.15)c=j===0?'#20966b':'#1a8be5';
 if(j===2&&new T.Color(color).b>.4&&new T.Color(color).r>.27)c='#22caaa';
 racers.push(carModel(v.id,c,v.name,j+2));
}
}
const dustMat=new T.MeshBasicMaterial({color:trackKey==='garden'?0xb99a69:0xbac4c4,transparent:true,opacity:.31,depthWrite:false});
const roadParticles=new T.InstancedMesh(new T.SphereGeometry(.20,6,4),dustMat,42),particleDummy=new T.Object3D();roadParticles.frustumCulled=false;scene.add(roadParticles);let particles=Array.from({length:42},()=>({life:0,max:0,x:0,y:0,z:0,vx:0,vz:0,vy:0,scale:0})),particleIndex=0,particleClock=0;
function animateDust(dt){const p=player.g.position,v=Math.abs(player.speed),ground=roadAt(p.x,p.z,player.inCut);particleClock+=dt;const wet=slip>0,onDirt=trackKey==='garden'||ground.dist>W/2;
if(state==='race'&&!player.sprint&&!player.flight&&!player.airborne&&v>5.5&&(wet||onDirt||input.brake&&v>11)&&particleClock>.034){particleClock=0;let angle=player.angle;for(let k=0;k<2;k++){let q=particles[particleIndex++%particles.length];q.life=q.max=wet?.24:.43;q.x=p.x-Math.sin(angle)*.96+(k?1:-1)*Math.cos(angle)*.82;q.z=p.z-Math.cos(angle)*.96-(k?1:-1)*Math.sin(angle)*.82;q.y=p.y+.25;q.vx=-Math.sin(angle)*1.7+(Math.random()-.5)*1.8;q.vz=-Math.cos(angle)*1.7+(Math.random()-.5)*1.8;q.vy=wet?2.2:1.1;q.scale=wet?.48:.66}}
for(let i=0;i<particles.length;i++){let q=particles[i];if(q.life>0){q.life-=dt;q.x+=q.vx*dt;q.z+=q.vz*dt;q.y+=q.vy*dt;q.vy-=dt*5;let f=Math.max(0,q.life/q.max);particleDummy.position.set(q.x,Math.max(baseY(q.x,q.z)+.1,q.y),q.z);let size=q.scale*(1.4-f*.25)*f;particleDummy.scale.setScalar(size)}else{particleDummy.position.set(0,-100,0);particleDummy.scale.setScalar(.001)}particleDummy.updateMatrix();roadParticles.setMatrixAt(i,particleDummy.matrix)}roadParticles.instanceMatrix.needsUpdate=true;
}
let state='menu',countdown=0,elapsed=0,lastFrame=performance.now(),cameraMode=career.camera,noticeTime=0,notice='',steerVisual=0,slip=0,collisionCooldown=0,fall=0,playerVelocity=V(),pausedState='race',safePoint=-7.7,wrongTime=0;

const power=makeNitro();
const meter=$('nitro'),bar=$('nitroFill'),gauge=$('nitroValue');
let lastValue=-1,lastReady=null,lastActive=null,lastDrift=null;
function nitroUI(){
 const value=power.value>0?Math.max(1,Math.floor(power.value+1e-6)):0,charged=player.sprint?.lit;
 if(value!==lastValue){
  lastValue=value;gauge.textContent=value+'%';bar.style.width=value+'%';
  meter.setAttribute('aria-label','Nitro, '+value+'%')
 }
 if(lastReady!==power.ready){lastReady=power.ready;meter.classList.toggle('ready',lastReady)}
 if(lastActive!==!!(power.active||charged)){
  lastActive=!!(power.active||charged);meter.classList.toggle('firing',lastActive);
  $('hud').classList.toggle('surge',lastActive)
 }
 if(lastDrift!==power.sliding){lastDrift=power.sliding;meter.classList.toggle('drifting',lastDrift)}
}
function useNitro(){
 if(state!=='race'||player.flight||power.active||fall>0)return;
 if(player.sprint&&(player.sprint.mode!=='ramp'||player.sprint.lit))return;
 if(cut.jump&&!input.brake&&sprint.ignite(player)){nitroUI();return}
 if(!power.ready){hint('DRIFT OU SALTO · MÍN. 10%',1.4);return}
 if(player.sprint)return;
 const n=roadAt(player.g.position.x,player.g.position.z,player.inCut);
 if(input.brake||player.speed<0||n.dist>W/2+.25){hint('VOLTE A ACELERAR NA PISTA');return}
 if(power.fire()){player.bursts++;motor.cue('boost',1);nitroUI()}
}
let hintEnd=0;
function hint(text,seconds=1.1){
 const h=$('raceHint');
 h.classList.toggle('energy',text.startsWith('DRIFT')||text.startsWith('SALTO'));
 h.classList.toggle('cut',text==='ATALHO');$('raceHint').textContent=text;$('raceHint').hidden=false;hintEnd=elapsed+seconds
}
const rewards=collectibles({config,laps,LEN,W,ramps,elevation,cut,sample,scene,canvasTexture,solidRects,obstacles,dynamic,motor,picked:n=>{
 $('collected').textContent=n;
 if(n)$('coinHud').animate?.([{transform:'scale(1.14)',color:'#ffd341'},{transform:'scale(1)',color:'white'}],{duration:195})
}});
function projectShadow(c,base,pitch){
 const shadow=c.shadow;if(!shadow)return;
 const y=Math.max(0,c.g.position.y-base-.075);
 shadow.position.copy(c.g.position);shadow.position.y=base+.132;
 shadow.rotation.set(-Math.PI/2+pitch,c.angle+(c===player?power.yaw:c.power.yaw),0,'YXZ');shadow.scale.setScalar(1+y*.075);
 shadow.material.opacity=.82/(1+y*.56)
}
function suspension(c,s,ds,dt,onRoad=true,short=false,distance=0){
 const p=c.g.position;
 if(route.heights&&gap(p.x,p.z)&&flight.launch(c))return;
 // A wheel still rests on the ramp when the centre of the body goes
 // outside the racing line. Transfer the weight across the axle width.
 const support=short?0:onRoad?1:clamp(1-(distance-W/2-.3)/1.5,0,1);
 const floor=baseY(p.x,p.z);
 let ground=short?cut.base+.08:onRoad?elevation(s):mix(floor,elevation(s),support);
 if(route.house)ground=ride(c,config,ground,dt);
 if(route.heights&&!c.airborne&&c.speed>3){
  const slope=(profile(p.x+1,p.z)-profile(p.x-1,p.z))*.5;
  c.speed-=slope*Math.sin(c.angle)*dt*(c.model==='trail'?4.2:6.6)
 }
 const dir=sample(s),along=Math.cos(c.angle)*dir.dz+Math.sin(c.angle)*dir.dx;
 let pitch=support?-Math.atan2(elevation(s+.45)-elevation(s-.45),.9)*along*support:0;
 let launch=null;
 if(!c.airborne&&ds>0&&ds<2&&onRoad&&!short&&along>.53&&c.speed>6){
  for(const r of ramps){
   if(s>=r.s&&s-ds<r.s){launch=r;break}
  }
 }
 if(launch){
  c.airborne=true;c.airTime=0;c.vy=2.9+Math.min(6.1,c.speed*.251);p.y=launch.base+launch.h+.09;
  c.jumpX=p.x;c.jumpZ=p.z;
  if(c===player){motor.cue('jump',c.speed/21);slip=0}
 }
 if(c.airborne){
  c.airTime+=dt;
  p.y+=c.vy*dt-19.5*dt*dt;c.vy-=39*dt;
  if(p.y<=ground+.075&&c.vy<0){
   c.airborne=false;c.compression=.16;
   const distance=Math.hypot(p.x-c.jumpX,p.z-c.jumpZ);
   if(c!==player&&c.finish===null)c.power.land(distance);
   if(c===player){
    jfx.impact('land');motor.cue('land',clamp(-c.vy/14,.4,1.2));
    const gain=power.land(distance);
    hint('SALTO · '+distance.toFixed(1).replace('.',decimalMark())+' m'+(gain?'  +'+gain+'%':''),1.12)
   }
  }
 }
 if(!c.airborne){
  c.compression=Math.max(0,c.compression-dt);
  const travel=Math.sin(c.compression/.16*Math.PI);
  p.y=ground+.075-.049*travel;
  c.g.scale.y=1-.048*travel
 }
 projectShadow(c,ground,pitch);
 if(c.airborne)pitch=clamp(-Math.atan2(c.vy,Math.max(10,c.speed))*.66,-.32,.28);
 c.g.rotation.x=mix(c.g.rotation.x,pitch,1-Math.exp(-dt*16))
}

const effect=(...a)=>motor.effect(...a);
function audioUpdate(){motor.update({state,player,racers,life:life.audio,slip,steer:steerVisual,input,trackKey,crossing:route.house?crossing(player.g.position,config):null,airborne:player.airborne,boost:power.boost,drift:player.airborne?0:power.drift})}
function placeCar(c,s,offset){c.flight=null;c.sprint=null;c.armed=false;if(c.shadow)c.shadow.visible=true;let p=sample(s);c.g.position.set(p.x+p.rx*offset,elevation(s)+.065,p.z+p.rz*offset);c.angle=Math.atan2(p.dx,p.dz);c.g.rotation.set(0,c.angle,0);c.progress=s;c.lastS=mod(s,LEN);c.airborne=false;c.compression=0;c.vy=0;c.inCut=false;c.cutUsed=false;
 c.g.scale.y=1;projectShadow(c,elevation(s),0);c.speed=0;c.finish=null;c.wheels.forEach(w=>{w.wheel.rotation.x=0;w.pivot.rotation.y=0;w.pivot.position.y=w.radius})}

function reset(){
 steeringHold=0;
 power.clear(true);effects.reset();flight.reset();sprint.reset();rampLights?.(3,false);
 elapsed=0;hintEnd=0;$('raceHint').hidden=true;rewards.reset();player.stats=equippedStats();slip=0;fall=0;wrongTime=0;safePoint=-7.7;collisionCooldown=0;playerVelocity.set(0,0,0);steerVisual=0;noticeTime=0;
 racers.forEach((c,i)=>{
 const off=i%2?1.76:-1.76;placeCar(c,[-7.7,-2.7,-3.1,-7.32][i],off);
 c.drifts=c.bursts=c.cutCount=0;c.scoredLap=-1;c.scoredFinal=false;
 c.lane=off;c.brakeLight.emissiveIntensity=.15
 });
 grid.reset();if(cut.jump)power.startCharge();nitroUI();
 for(const c of racers.slice(1)){c.fx.reset();c.g.visible=true;if(c.shadow)c.shadow.visible=true}
 particles.forEach(p=>p.life=0);updateHUD()
}
function notify(text){$('notification').classList.toggle('small',text.length>5);$('notification').textContent=text}
function start(){
 state='count';countdown=3;reset();updateTennis(0);animateDust(0);updateCamera(4,0);raceSignals(state,countdown,elapsed);resize();
 notify('3');audioUpdate();effect(440,.12,.16);lastFrame=performance.now()
}
function pause(){steeringHold=0;if(state==='race'||state==='count'){pausedState=state;state='pause';audioUpdate()}}
function resume(){if(state==='pause'){state=pausedState;lastFrame=performance.now();audioUpdate()}}
function msg(t,sec=1.2){notice=t;noticeTime=sec}
function finishRace(){
 if(state!=='race')return;
 player.finish=elapsed;state='finish';audioUpdate();
 // Resolve the rest of a championship field with its normal physics and
 // moving obstacles. No need to wait at the line or guess the lower places.
 if(cup){
  let t=elapsed;
  for(let j=0;j<6000&&racers.some(c=>c.finish===null);j++){
   t+=.02;updateTennis(t);
   for(let i=1;i<racers.length;i++)if(racers[i].finish===null)grid.drive(racers[i],.02,t)
  }
 }
 const sorted=[...racers].sort((a,b)=>a.finish!==null&&b.finish!==null?a.finish-b.finish:a.finish!==null?-1:b.finish!==null?1:b.progress-a.progress);
 const rank=sorted.indexOf(player)+1;
 notify('');if(!cup){if(rank===1)motor.cue('reward');else effect(530,.19,.35)}
 onFinish(rank,elapsed,sorted,rewards.amount)
}
function updateCarWheels(c,dt,st){for(const w of c.wheels){w.wheel.rotation.x+=c.speed*dt/w.radius;if(w.front)w.pivot.rotation.y=st*.42}}

const jumps=route.heights?jumpSpecs(config):[],roads=route.heights?recoveryRoads(config):[];
const roadMeshes=route.heights?returnRoad({T,scene,dynamic,canvasTexture},roads):[];
function advanceFlight(c,dt){flight.advance(c,dt,elapsed)}
const grid=createGrid({laps,runBranch:(c,dt,t)=>sprint.advance(c,dt,t),armBranch:c=>sprint.ignite(c),advanceFlight,sample,LEN,cut,trackKey,obstacles,solidRects,slippery,stage,variant,
 racers,player,suspension,updateCarWheels});
function aiUpdate(c,dt){
 if(c.finish!==null&&elapsed-c.finish>1.45){
  if(c.g.visible){c.g.visible=false;if(c.shadow)c.shadow.visible=false;c.fx.reset();c.speed=0}
  return
 }
 grid.drive(c,dt,elapsed)
}
function respawn(){
 steeringHold=0;
 if(state!=='race'||player.sprint||player.flight)return;
 power.clear();effects.reset();nitroUI();
 let s=Math.max(-7.7,Math.min(safePoint,player.progress)-1.65);
 if(route.heights){
  const q=sample(s);
  for(const j of jumps)if(Math.abs(q.z-j.z)<8&&q.x>j.x&&q.x<j.end)s+=j.end-q.x+.16
 }
 placeCar(player,s,0);safePoint=s;playerVelocity.set(0,0,0);fall=0;wrongTime=0;slip=0;steerVisual=0;msg('DE VOLTA À PISTA',1);effect(110,.11,.18);
 camDir.set(Math.sin(player.angle),0,Math.cos(player.angle));updateCamera(3,elapsed)
}
// The controls report screen-right as positive. In world coordinates
// positive yaw is a left turn, including on the guided jumps.
let steeringHold=0;
function steerCommand(dt){
 const raw=Number.isFinite(input.steer)?-clamp(input.steer,-1,1):Number(!!input.left)-Number(!!input.right);
 const response=Number.isFinite(input.response)?clamp(input.response,.6,1.5):1;
 // Analog input already has a response curve. With arrows, change how
 // much a short tap turns while keeping full lock on sustained presses.
 if(response===1||Math.abs(raw)!==1){steeringHold=0;return raw}
 const held=steeringHold*raw>0?Math.abs(steeringHold):0;
 steeringHold=raw*Math.min(.28,held+dt);
 return raw*(1+(response-1)*(1-smoothView(held/.28)))
}
function playerUpdate(dt){
const dir=steerCommand(dt);
if(player.sprint){sprint.advance(player,dt,elapsed,dir);return}
if(player.flight){flight.advance(player,dt,elapsed,dir);return}
const c=player,p=c.g.position,n=roadAt(p.x,p.z,c.inCut),onRoad=n.dist<W/2+.25;
if(cut.jump&&!fall&&sprint.manual(c,dt)){sprint.advance(c,dt,elapsed,dir);return}
if(fall>0){fall+=dt;p.y-=fall*dt*22;c.g.rotation.z+=dt*1.8;if(fall>.75)respawn();return}

const stats=c.stats,truck=c.model==='pickup'||c.model==='trail';
// More speed along open stretches. Read the tangent ahead so drivers can
// shed the extra pace before a hairpin while still steering at full lock.
const lookahead=sample(n.s+13),open=clamp((n.p.dx*lookahead.dx+n.p.dz*lookahead.dz-.56)/.425,0,1);
const flat=route.heights?.26:route.house?.23:trackKey==='garden'?.25:trackKey==='desk'?.22:.20;
const uphill=route.heights&&p.x>22&&p.x<43&&Math.abs(p.z-config.exit)<4.6;
const pace=1.085+(flat-.085)*(n.short?.38:open);
const downforce=support(stats,c.speed,c.airborne);
let max=stats.top*(onRoad?pace:stats.rough*1.07);
if(!c.airborne)for(const patch of slippery)if(Math.hypot(p.x-patch.x,p.z-patch.z)<patch.r&&Math.abs(c.speed)>5.3)slip=Math.max(slip,patch.slip*stats.mud);
slip=Math.max(0,slip-dt);
if(slip>0)max*=1-stats.mud*.14;
// The cross product is signed in the same convention as steering (+left).
const forward=n.p.dx*Math.sin(c.angle)+n.p.dz*Math.cos(c.angle);
let curve=0;
if((dir||power.sliding)&&!n.short&&onRoad){
 const back=sample(n.s-2.1),ahead=sample(n.s+4.7);
 curve=back.dz*ahead.dx-back.dx*ahead.dz
}
const wasSliding=power.sliding;
// A thumb or tilt angle varies throughout a corner. Feed the drift
// timer a stable sign and leave small line corrections below threshold.
const driftSide=Math.abs(dir)>=(wasSliding?.18:.27)?Math.sign(dir):0;
power.step(dt,{speed:c.speed,dir:driftSide,brake:input.brake,ground:!c.airborne&&slip<=0,
 road:onRoad,curve,forward,grip:stats.grip,collision:collisionCooldown>.17&&c.speed<6});
if(power.sliding&&!wasSliding)c.drifts++;
const thrust=power.active?power.boost:0;
max*=1+thrust*.32;
if(c.airborne){
 c.speed*=1-dt*.025;
 if(thrust)c.speed+=Math.min(Math.max(0,max-c.speed),stats.acc*thrust*dt*.75)
}else if(input.brake)c.speed=Math.max(-5.8,c.speed-(c.speed>0?stats.brake*1.19*(1+downforce*.23):8)*dt);
else if(input.gas||power.active)c.speed+=Math.min(Math.max(0,max-c.speed),stats.acc*(uphill?1.426:1.235)*(1+thrust*1.18)*dt*(1-.31*clamp(c.speed/max,0,1)));
else{c.speed*=Math.exp(-dt*(onRoad?.91:1.9));if(Math.abs(c.speed)<.15)c.speed=0}
if(c.speed>max)c.speed=mix(c.speed,max,dt*4.1);
let turn=dir*(stats.turn+.63*(1-clamp(Math.abs(c.speed)/max,0,1)))*clamp(Math.abs(c.speed)/3,0,1)*(c.speed<0?-1:1);
if(onRoad)turn*=1+clamp((Math.abs(c.speed)-12)/60,0,.225);
if(c.airborne)turn*=.87;else if(slip>0)turn*=1-.48*stats.mud;
else if(!dir&&onRoad&&c.speed>4){
 const aligned=n.p.dx*Math.cos(c.angle)-n.p.dz*Math.sin(c.angle);
 // Mild self-centering after a steering tap. The driver must steer into bends.
 if(Math.abs(aligned)<.41)turn=clamp(aligned*1.65*(1+downforce),-.28,.28)
}
// Yaw of the chassis tracks the steering sooner than the direction of travel.
if(!c.airborne&&onRoad)turn*=1+.08*power.drift;
c.angle+=turn*dt;steerVisual=mix(steerVisual,clamp(dir,-1,1),Math.min(1,dt*12));
let targetX=Math.sin(c.angle)*c.speed,targetZ=Math.cos(c.angle)*c.speed;
let grip=c.airborne?5.7:slip>0?stats.patchGrip*(1-.7*stats.mud):onRoad?stats.grip:stats.offGrip*stats.rough;
// Speed-dependent lateral damping keeps the rear planted. Preserve the
// deliberate slide while steering, then settle quickly on corner exit.
grip*=1+downforce*(1-.45*power.drift);
if(!c.airborne&&onRoad&&slip<=0)grip*=1.12-.37*power.drift;
playerVelocity.x=mix(playerVelocity.x,targetX,1-Math.exp(-dt*grip));playerVelocity.z=mix(playerVelocity.z,targetZ,1-Math.exp(-dt*grip));for(const w of windZones){const fanDX=p.x-w.x,fanDZ=p.z-w.z,fanDist=Math.hypot(fanDX,fanDZ),fanForward=fanDX*w.dx+fanDZ*w.dz,fanSide=Math.abs(-fanDX*w.dz+fanDZ*w.dx);if(fanForward>4&&fanDist<w.r&&fanSide<5.5+fanForward*.10){let push=(1-fanDist/(w.r+2))*(1-fanSide/9)*7.5;playerVelocity.x+=push*w.dx*dt;playerVelocity.z+=push*w.dz*dt;}}p.x+=playerVelocity.x*dt;p.z+=playerVelocity.z*dt;
const above=p.y-baseY(p.x,p.z);
collisionCooldown=Math.max(0,collisionCooldown-dt);for(let ob of obstacles){if(ob.active===false)continue;if(c.airborne&&above>Math.min(2.55,ob.r*1.52))continue;let dx=p.x-ob.o.position.x,dz=p.z-ob.o.position.z,d=Math.hypot(dx,dz),r=ob.r+.98;if(d<r&&d>.001){p.x+=dx/d*(r-d+.02);p.z+=dz/d*(r-d+.02);if(collisionCooldown<=0){const moving=ob.kind==='cat'||ob.kind==='vacuum'||ob.kind==='drop';if(moving)life.hit(ob);c.speed*=moving?(ob.kind==='cat'?.74:.61):truck?.64:.34;playerVelocity.multiplyScalar(moving?.55:.23);effect(moving?136:92,.16,moving?.09:.18);collisionCooldown=moving?.49:.25}}}
for(let ob of solidRects){if(c.airborne&&above>1.21&&Math.min(ob.w,ob.d)<1)continue;let ca=Math.cos(ob.angle),sa=Math.sin(ob.angle),xx=p.x-ob.x,zz=p.z-ob.z,lx=xx*ca-zz*sa,lz=xx*sa+zz*ca,ox=ob.w+1.02-Math.abs(lx),oz=ob.d+1.02-Math.abs(lz);if(ox>0&&oz>0){let px=0,pz=0;if(ox<oz)px=(lx>=0?1:-1)*(ox+.02);else pz=(lz>=0?1:-1)*(oz+.02);p.x+=px*ca+pz*sa;p.z+=-px*sa+pz*ca;if(collisionCooldown<=0){c.speed*=truck?.52:.2;playerVelocity.multiplyScalar(.15);effect(85,.13,.17);collisionCooldown=.22}}}
for(const other of racers){
 if(other===c||other.sprint||other.flight||other.finish!==null||Math.abs(p.y-other.g.position.y)>1.46)continue;
 const dx=p.x-other.g.position.x,dz=p.z-other.g.position.z,rx=Math.cos(other.angle),rz=-Math.sin(other.angle);
 const lateral=dx*rx+dz*rz,longitudinal=-dx*rz+dz*rx;
 if(Math.abs(lateral)>2.09||Math.abs(longitudinal)>3.56)continue;
 const side=lateral>=0?1:-1,overlap=2.09-Math.abs(lateral),dir=longitudinal<0?-1:1;
 const hit=clamp(Math.abs(c.speed-other.speed),0,19);
 if(3.56-Math.abs(longitudinal)<overlap*.77){
  const correction=(3.56-Math.abs(longitudinal))*.95;
  p.x-=rz*dir*correction;p.z+=rx*dir*correction;
  if(dir===-1){c.speed=Math.min(c.speed,other.speed+.35);playerVelocity.multiplyScalar(.92)}
  else other.speed=Math.min(other.speed,Math.max(3,c.speed*.92));
  const kick=dt*(1.8+hit*.16)*side;
  p.x+=rx*kick;p.z+=rz*kick;other.lane=clamp(other.lane-kick,-3.05,3.05);
 }else{
  const push=side*overlap*.56;
  p.x+=rx*push;p.z+=rz*push;other.lane=clamp(other.lane-push,-3.05,3.05);
 }
 if(collisionCooldown<=0&&hit>2.1){c.speed*=truck?.995:.955;effect(105,.06+hit*.005,.14);collisionCooldown=.45}
}
const span=route.heights?spanAt(p.x,p.z):0;
if(span||(route.house&&Math.abs(p.x)<14.32)){
 const stairs=!span&&Math.abs(p.z-config.down)<8;
 const center=span===1?28:span===2?config.exit:span===3?-39:stairs?config.down:config.up;
 const offset=p.z-center,limit=span?3.88:stairs?4.13:3.76;
 if(Math.abs(offset)>8){respawn();return}
 if(Math.abs(offset)>limit){
  const outward=Math.sign(offset);
  p.z=center+outward*limit;
  if(playerVelocity.z*outward>0){
   if(collisionCooldown<=0&&Math.abs(playerVelocity.z)>1.6){
    effect(119,.08,.13);collisionCooldown=.35;c.speed*=.84;playerVelocity.x*=.88
   }
   playerVelocity.z*=-.15
  }
 }
}
const boundX=route.heights?135:route.house?95.1:47.1,boundZ=route.heights?54:route.house?47.1:33;
if(p.x< -boundX||p.x>boundX+extraX||Math.abs(p.z)>boundZ){if(config.fall){fall=.01;power.clear();effects.reset();c.speed=0;effect(80,.1,.27);}else{p.x=clamp(p.x,.1-boundX,boundX+extraX-.1);p.z=clamp(p.z,.1-boundZ,boundZ-.1);player.speed*=.42;playerVelocity.multiplyScalar(.4);if(collisionCooldown<=0){effect(95,.12,.16);collisionCooldown=.35;}}return}

let now=roadAt(p.x,p.z,c.inCut);
if(route.heights&&!now.short&&now.dist>4.34){
 for(const [lo,hi,side] of guards[variant]){
  if(now.s<lo*LEN||now.s>hi*LEN||now.off*side<4.34)continue;
  const q=sample(now.s),dot=(playerVelocity.x*q.rx+playerVelocity.z*q.rz)*side;
  p.x=q.x+q.rx*side*4.33;p.z=q.z+q.rz*side*4.33;
  if(dot>0){
   playerVelocity.x-=q.rx*side*dot*1.09;playerVelocity.z-=q.rz*side*dot*1.09;
   const heading=Math.atan2(q.dx,q.dz),slipAngle=Math.atan2(Math.sin(heading-c.angle),Math.cos(heading-c.angle));
   if(Math.abs(slipAngle)<1.52)c.angle+=slipAngle*(1-Math.exp(-dt*8));
   if(dot>1.2&&collisionCooldown<=0){
    c.speed*=.87;effect(127,.1,.09);collisionCooldown=.34
   }
  }
  now=roadAt(p.x,p.z,c.inCut);break
 }
}
if(cut.jump&&now.short){
 if(sprint.manual(c,dt)){sprint.advance(c,dt,elapsed,dir);return}
 now=nearest(p.x,p.z)
}
const delta=mod(now.s-c.lastS+LEN/2,LEN)-LEN/2;
// The inside edge of a hairpin can project onto both arms of the bend.
const continuous=now.dist<W/2+.25&&Math.abs(delta)<LEN*((now.short||c.inCut)?.071:.057);
if(now.dist>W/2+3.4||(!continuous&&Math.abs(delta)>LEN*.053)){respawn();return}
if(route.heights&&delta>0){
 const prev=sample(c.lastS),x=p.x;

 if(prev.x>73&&x<=73&&p.z< -30)hint('PONTE · '+config.bridge.toUpperCase(),1.58);
 if(prev.x> -52&&x<=-52&&p.z< -30)hint('DE VOLTA À MESA',1.2)
}
if(route.house&&delta>0){
 const prev=sample(c.lastS),x=p.x;
 if(prev.x< -22&&x>=-22&&Math.abs(p.z-config.down)<5)hint('ESCADA · '+config.to.toUpperCase(),1.44);
 if(prev.x>23&&x<=23&&Math.abs(p.z-config.up)<5)hint('PONTE · '+config.bridge.toUpperCase(),1.44)
}
c.progress+=delta;c.lastS=now.s;
if(c.progress>=(laps-1)*LEN&&c.scoredFinal!==true){
 c.scoredFinal=true;msg('ÚLTIMA VOLTA',1.05)
}
if(now.short&&now.t>.40&&now.t<.65&&!c.cutUsed&&delta>0&&Math.cos(c.angle)*now.p.dz+Math.sin(c.angle)*now.p.dx>.82){
 const lap=Math.floor(c.progress/LEN);
 if(lap>c.scoredLap){hint('ATALHO');c.cutCount++;c.scoredLap=lap}
 c.cutUsed=true
}
 if(!now.short){if(now.s<cut.begin-4||now.s>cut.end+3)c.cutUsed=false;if(now.dist<=W/2&&!c.airborne&&(!route.heights||!gap(p.x,p.z)))safePoint=c.progress}
 c.inCut=!!now.short;
if(c.progress<-15){safePoint=-7.7;respawn();return}
if(delta<-.025)wrongTime+=dt;else wrongTime=0;
if(wrongTime>.7)msg('CONTRAMÃO',.6);
suspension(c,now.s,delta,dt,now.dist<W/2+.3,c.inCut,now.dist);rewards.collect(c,elapsed);
const body=c.angle+power.yaw;
const lateral=(Math.sin(body)*playerVelocity.z-Math.cos(body)*playerVelocity.x)/Math.max(1,c.speed);
const earned=power.score(dt,delta,lateral,now.dist<W/2&&!c.airborne&&!c.inCut&&collisionCooldown<=0);
if(earned)hint('DRIFT  +'+power.chain+'%',.76);
c.brakeLight.emissiveIntensity=input.brake&&Math.abs(c.speed)>1?1.1:.11;
c.g.rotation.y=body;
c.g.rotation.z=mix(c.g.rotation.z,(-steerVisual*.062-power.yaw*.09)*Math.min(1,Math.abs(c.speed)/12)*(1-.72*downforce),dt*7);
updateCarWheels(c,dt,steerVisual*(1-power.drift)-power.yaw*1.42);
if(c.progress>=LEN*laps){if(now.dist<=W/2+.9)finishRace();else respawn()}
}
function updateTennis(t){for(const fn of animated)fn(t);life.tick(t)}
const map=$('map'),ctx=map.getContext('2d');function updateHUD(){if(cut.jump)sprint.hud(state,elapsed);else flight.hud(state,elapsed);$("timer").textContent=fmt(elapsed);let rank=[...racers].sort((a,b)=>b.progress-a.progress).indexOf(player)+1;$('pos').innerHTML=rank+'<small>/4</small>';$('lap').innerHTML=clamp(Math.floor(player.progress/LEN)+1,1,laps)+'<small>/'+laps+'</small>';$('speed').innerHTML=Math.floor(Math.abs(player.speed)*3.6)+'<small> km/h</small>';ctx.clearRect(0,0,232,188);const sx=extraX?1.34:route.heights?.796:route.house?1.17:2.48,sz=extraX?2.19:route.heights?1.48:route.house?1.67:2.6,mx=x=>116+(x-centreX)*sx,mz=z=>94+z*sz;floorPlan(ctx,route,116,94,sx,sz,.56);ctx.beginPath();track.forEach((p,i)=>i?ctx.lineTo(mx(p.x),mz(p.z)):ctx.moveTo(mx(p.x),mz(p.z)));ctx.closePath();ctx.lineWidth=12;ctx.strokeStyle='#546167';ctx.stroke();ctx.lineWidth=2;ctx.strokeStyle='#9aa7aa';ctx.stroke();if(route.house||route.heights)bridges(ctx,route,116,94,sx,sz);
 const a=cut.point(0),b=cut.point(1);
 ctx.beginPath();ctx.moveTo(mx(a.x),mz(a.z));ctx.lineTo(mx(b.x),mz(b.z));ctx.lineWidth=6;ctx.strokeStyle=cut.jump?'#bc78ff':'#40ead0';ctx.stroke();
 if(cut.jump){
  const p=cut.point(.5);ctx.save();ctx.translate(mx(p.x),mz(p.z));
  ctx.fillStyle='#44207e';ctx.beginPath();ctx.arc(0,0,9.2,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#ffdb50';ctx.beginPath();ctx.moveTo(1,-7);ctx.lineTo(-5,1);ctx.lineTo(-.7,1);
  ctx.lineTo(-2,7);ctx.lineTo(5,-1.4);ctx.lineTo(1,-1.4);ctx.lineTo(3,-7);ctx.closePath();ctx.fill();ctx.restore()
 }
 for(const r of ramps){
  const p=sample(r.s);ctx.save();ctx.translate(mx(p.x),mz(p.z));ctx.rotate(-Math.atan2(p.dx,p.dz));
  ctx.fillStyle='#ffcc31';ctx.fillRect(-7,-3,14,6);ctx.restore()
 }
 for(const m of [life.cat,life.vacuum,...life.drops.hazards]){
  if(!m?.danger)continue;
  const p=m===life.vacuum||m.run>.03?m.root.position:m.anchor;
  ctx.beginPath();ctx.arc(mx(p.x),mz(p.z),5.1+.9*Math.cos(elapsed*10),0,Math.PI*2);
  ctx.fillStyle='#ff931f';ctx.fill();ctx.lineWidth=1.6;ctx.strokeStyle='#fff7ca';ctx.stroke()
 }
 for(let i=racers.length-1;i>=0;i--){
  const c=racers[i];if(c.finish!==null)continue;
  ctx.save();ctx.translate(mx(c.g.position.x),mz(c.g.position.z));ctx.rotate(-c.angle);
  if((i?c.boost:power.boost)>.16){
   ctx.beginPath();ctx.moveTo(-6,0);ctx.lineTo(0,-20);ctx.lineTo(6,0);ctx.fillStyle='#67f5ff';ctx.fill()
  }
  ctx.beginPath();
  if(i)ctx.arc(0,0,5.75,0,Math.PI*2);
  else{ctx.moveTo(0,10);ctx.lineTo(-8,-7);ctx.lineTo(0,-4);ctx.lineTo(8,-7);ctx.closePath()}
  ctx.lineWidth=4.4;ctx.strokeStyle='#111b2c';ctx.stroke();
  ctx.fillStyle=i?c.marker:'#ffcb1c';ctx.fill();
  ctx.lineWidth=1.6;ctx.strokeStyle=i?'#fff9ec':'#fff';ctx.stroke();
  ctx.restore()
 }
}
function mergeMeshes(parent,objects){let bins=new Map();parent.updateMatrixWorld(true);let inv=new T.Matrix4().copy(parent.matrixWorld).invert();for(let obj of objects){if(!obj.isMesh||obj.geometry.attributes.color||Array.isArray(obj.material))continue;let key=obj.material.uuid+":"+obj.castShadow+":"+obj.receiveShadow;let bin=bins.get(key);if(!bin){bin=[];bins.set(key,bin)}bin.push(obj)}
for(let bin of bins.values()){if(bin.length<2)continue;let positions=[],normals=[],uvs=[];for(let obj of bin){let geo=obj.geometry.index?obj.geometry.toNonIndexed():obj.geometry.clone();geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,obj.matrixWorld));positions.push(geo.attributes.position.array);normals.push(geo.attributes.normal.array);uvs.push(geo.attributes.uv?.array||new Float32Array(geo.attributes.position.count*2));geo.dispose()}function combine(arr){let out=new Float32Array(arr.reduce((a,b)=>a+b.length,0)),i=0;for(let a of arr){out.set(a,i);i+=a.length}return out}let g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(combine(positions),3));g.setAttribute("normal",new T.BufferAttribute(combine(normals),3));g.setAttribute("uv",new T.BufferAttribute(combine(uvs),2));let b=new T.Mesh(g,bin[0].material);b.castShadow=bin[0].castShadow;b.receiveShadow=bin[0].receiveShadow;for(let o of bin)o.removeFromParent();parent.add(b)}}
if(isDesk)dressDesk({scene,track,roadAt,variant});
const raceSignals=decorateRace({scene,track,sample,LEN,W,cut,elevation,trackKey,variant,obstacles,solidRects,camera,player,dynamic,cup});
scene.updateMatrixWorld(true);let dynamics=new Set([...dynamic,roadParticles,...racers.map(c=>c.g)]),staticMeshes=[];
// Cache sunlight for the stationary scenery. The cars carry their own contact shadows.
// Only furniture that stays in place contributes to the baked shadows.
for(const object of dynamics){
 const fixed=occluders.includes(object);
 object.traverse(o=>{if(o.isMesh)o.castShadow=fixed&&!o.material.transparent})
}
scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;let p=o;while(p&&p!==scene){if(dynamics.has(p))return;p=p.parent}staticMeshes.push(o)});
const daylight=bakeDaylight({T,scene,sun,trackKey,variant,extended:route.extended,baseY,staticMeshes,occluders});
mergeMeshes(scene,staticMeshes);for(let moving of dynamic){if(moving.isGroup){let parts=[];moving.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh)parts.push(o)});mergeMeshes(moving,parts)}}
const life=createLife({T,scene,sun,canvasTexture,config,ramps,cut,elevation,routeId,LEN,sample,racers,player,motor,obstacles,solidRects});

const jfx=jumpFX({T,scene,camera,player,canvasTexture});
const air=atmosphere({T,scene,player,camera,config,trackKey,variant,canvasTexture,sample,LEN,cut,sun});
const sprint=shortcut({racers,player,power,input,cut,LEN,sample,deck:underpass,motor,fx:jfx,projectShadow,
 updateCarWheels,meter:flightHud($),collect:()=>rewards.collect(player,elapsed),
 release(c){
  playerVelocity.set(c.speed*Math.sin(c.angle),0,c.speed*Math.cos(c.angle));
  safePoint=c.progress;slip=wrongTime=steerVisual=0;collisionCooldown=.27
 }});
const flight=flights({racers,player,power,input,jumps,roads,roadMeshes,nearest,projectShadow,
 updateCarWheels,motor,fx:jfx,meter:flightHud($),collect:()=>rewards.collect(player,elapsed),
 release(c){
  playerVelocity.set(c.speed,0,0);safePoint=c.progress;slip=wrongTime=steerVisual=0;
  collisionCooldown=.24
 }});
const effects=createSpeedFX({scene,player,trackKey,track,route,elevation,LEN,W,style:playerKit.wheels});
for(const c of racers.slice(1))c.fx=createSpeedFX({scene,player:c,isRival:true,trackKey,track,route,elevation,LEN,W});
daylight.attach();
const reduceMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
const reveal=cutaway(occluders);
const camPos=V(),look=V(),camDir=V(),desired=V(),aim=V();
// Ease shot changes independently of position tracking. A slow camera
// position filter alone would lag behind the car through the turn.
const smoothView=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
let viewFar=0,viewHigh=0,viewLead=0,recovery=0,branchMix=0,dropView=0,leaveView=0;
function updateCamera(dt,t){
 let p=player.g.position;
 camDir.lerp(V(Math.sin(player.angle),0,Math.cos(player.angle)),1-Math.exp(-dt*6.3));camDir.normalize();
 let far=cameraMode===0?21.3:cameraMode===1?29:14,high=cameraMode===0?15.5:cameraMode===1?23:40;
 const tilt=dt>1||!viewFar?1:1-Math.exp(-4.3*dt);
 far=viewFar=mix(viewFar,far,tilt);high=viewHigh=mix(viewHigh,high,tilt);
 viewLead=mix(viewLead,cameraMode===2?3:7.9,tilt);
 if(innerWidth<innerHeight){far*=1.14;high*=1.22}
 desired.copy(p).addScaledVector(camDir,-far);desired.y=high+clamp(p.y,0,2)*.21;
 desired.x=clamp(desired.x,-72,82+extraX);desired.z=clamp(desired.z,-60,78);
 if(route.extended&&trackKey==='garage')desired.z=clamp(desired.z,-51,58);
 aim.copy(p).addScaledVector(camDir,viewLead);aim.y=clamp(.49+p.y*.24,.49,1.13);
 if(route.heights){
  const base=profile(p.x,p.z),back=spanAt(p.x,p.z)===3||p.z< -29;
  const level=x=>profile(x,back?-39:28);
  desired.copy(p).addScaledVector(camDir,-far);
  desired.x=clamp(desired.x,-153,155);desired.z=clamp(desired.z,-78,78);
  const incline=level(aim.x)-base;
  desired.y=base+high+Math.max(0,level(desired.x)-base)*.77+.15*clamp(p.y-base,0,3);
  aim.y=base+.61+clamp(incline,-4.3,5)*.85;
  if(p.x>17&&p.x<43&&Math.abs(p.z-config.exit)<6){
   // Keep the car clear of the pedals on the steep refrigerator ramp.
   aim.y-=Math.min(2,(p.x-17)*.22,(43-p.x)*.4)
  }
 }
 if(route.house){
  // Smooth both ends of a change of grade, never tracking individual treads.
  const floor=x=>(houseFloor(x-4)+2*houseFloor(x)+houseFloor(x+4))*.25;
  const base=floor(p.x);
  if(cameraMode===0&&!reduceMotion){
   // Lower the chase view through the opening, then regain height
   // progressively before the next turn. No changes to steering yaw.
   const dist=Math.hypot((p.x-config.underX)*1.13,p.z-config.underZ);
   const a=clamp((27-dist)/21,0,1),u=a*a*(3-2*a);
   high=mix(high,6.8,u);far=mix(far,17.8,u)
  }
  desired.copy(p).addScaledVector(camDir,-far);
  desired.x=clamp(desired.x,-112,112);desired.z=clamp(desired.z,-64,64);
  desired.y=high+base+Math.max(0,floor(desired.x)-base)*.62+clamp(p.y-base,0,3)*.12;
  aim.y=.65+mix(base,floor(aim.x),.77)
 }
 const branch=player.sprint;
 const down=branch?.mode==='climb'||branch?.mode==='fall';
 let returning=down?1:0;
 if(branch?.mode==='climb'){
  const u=(branch.d-branch.first)/(cut.jump.end-branch.first);
  returning=1-smoothView((u-.28)/.72)
 }
 // The recovery view is still a chase shot. Start easing out partway
 // up the return lane, so the lens is settled before the merge.
 recovery=mix(recovery,returning,dt>1?1:1-Math.exp(-dt*4.8));
 const wanted=branch?smoothView((cut.distance+2.85-branch.d)/10):0;
 branchMix=mix(branchMix,wanted,dt>1?1:1-Math.exp(-dt*8));
 if(branch){
  const base=cut.base,up=Math.max(0,p.y-base);
  const rise=smoothView((branch.d+3)/13)*smoothView((cut.distance+2-branch.d)/13);
  const transition=smoothView(branchMix);
  const back=far*(1-recovery*(cameraMode===2?.12:reduceMotion?.22:.31));
  const lean=(reduceMotion||cameraMode===2?0:rise*2.4)*(1-recovery)*cut.jump.side;
  desired.x=mix(desired.x,p.x-camDir.x*back+camDir.z*lean,transition);
  desired.z=mix(desired.z,p.z-camDir.z*back-camDir.x*lean,transition);
  desired.y=mix(desired.y,base+high+up*.73+rise*1.5+recovery*2.65,transition);
  const front=mix(Math.min(viewLead,5.85),2.95,recovery);
  aim.x=mix(aim.x,p.x+camDir.x*front,transition);
  aim.z=mix(aim.z,p.z+camDir.z*front,transition);
  aim.y=mix(aim.y,base+.71+up*.68+clamp(player.vy*.042,-.62,.62),transition)
 }
 const flightState=player.flight,mode=flightState?.mode;
 // On the long furniture jumps, arc into the gap while there is still
 // room above the takeoff edge. Keep a nonzero horizontal offset so the
 // camera never points straight down or flips as the car starts climbing.
 const dropping=mode==='fall'||mode==='climb'||mode==='air'&&!flightState.ready;
 dropView=clamp(dropView+(dropping?1:-1)*dt/.76,0,1);
 if(dt>1)leaveView=dropView=0;
 if(mode==='air'||mode==='fall'){
  const f=flightState,j=f.jump,a=smoothView(dropView);
  const h=cameraMode===2?26:innerWidth<innerHeight?20:16;
  const swing=reduceMotion?0:Math.min(4.5,f.t*5);
  const x=clamp(p.x-4,j.x+2.3,j.end-2.3);
  desired.set(mix(p.x-far,x,a),p.y+mix(high,h,a),p.z+mix(swing,9,a));
  aim.set(p.x+mix(6,1,a),p.y+mix(clamp(player.vy*.1,-2.6,2.2),-1.45,a),p.z-a)
 }else if(mode==='climb'){
  const f=flightState,j=f.jump,h=cameraMode===2?26:innerWidth<innerHeight?20:16;
  const a=smoothView(f.s/11),u=smoothView(f.t/.82);
  desired.set(clamp(p.x-mix(4,6*camDir.x,a),j.x+2.3,j.end-2.3),p.y+h,p.z+mix(9,-8*camDir.z,a));
  aim.set(p.x+mix(1,camDir.x*3,a),p.y+mix(-1.45,1,u),p.z+mix(-1,camDir.z*3,a));
  leaveView=1
 }else if(leaveView){
  // As the back wheels clear the platform, pull back along the travel
  // direction over a short interval instead of snapping out of the gap.
  leaveView=Math.max(0,leaveView-dt/.78);
  const a=smoothView(leaveView),h=cameraMode===2?26:innerWidth<innerHeight?20:16;
  desired.lerp(V(p.x-6*camDir.x,p.y+h,p.z-8*camDir.z),a);
  aim.lerp(V(p.x+camDir.x*3,p.y+1,p.z+camDir.z*3),a)
 }
 const snap=mode==='fall'?8.8:mode==='climb'?7:mode?6:4.9+branchMix*1.1;
 let weight=1-Math.exp(-dt*snap);camPos.lerp(desired,weight);look.lerp(aim,1-Math.exp(-dt*(snap+.5)));
 camera.position.copy(camPos);camera.lookAt(look);if(occluders.length)reveal(p,camPos);life.render(camPos);
 const fov=mix(camera.fov,52+(reduceMotion?0:power.boost*5.6+3.9*clamp((player.speed-13)/14,0,1)),1-Math.exp(-dt*4.4));
 if(Math.abs(camera.fov-fov)>.0005){camera.fov=fov;camera.updateProjectionMatrix()}
}
let uiClock=0,clock=0,perf=0,perfN=0,renderScale=Math.min(devicePixelRatio,1.4,Math.max(.8,Math.sqrt(2160000/(innerWidth*innerHeight))));
function frame(t){
 if(state!=='race'&&state!=='count')return;
 const wallDT=Math.min(.5,Math.max(0,(t-lastFrame)/1000)),dt=Math.min(.15,wallDT);
 lastFrame=t;clock+=dt;
 if(state==='count'){
  let prev=Math.ceil(countdown);countdown-=wallDT;let n=Math.ceil(countdown);
  notify(n>0?String(n):'VAI!');
  if(n!==prev)effect(n>0?440:700,.12,.17);
  if(countdown<=0){state='race';msg('VAI!',.8)}
 }else{
  let steps=Math.max(1,Math.ceil(dt/.02)),step=dt/steps;
  for(let j=0;j<steps&&state==='race';j++){
   elapsed+=step;updateTennis(elapsed);
   for(let i=1;i<racers.length;i++)aiUpdate(racers[i],step);
   playerUpdate(step)
  }
  if(state!=='race')return;
  if(noticeTime>0){noticeTime-=dt;notify(notice)}else notify('');
  uiClock+=dt;if(uiClock>.075){uiClock=0;updateHUD()}
 }
 nitroUI();
 const airborne=player.airborne||fall>0;
 effects.update(dt,{brake:input.brake,wet:slip>0,offRoad:fall>0,drift:airborne?0:power.drift,boost:power.boost,airborne,groundY:player.shadow?player.shadow.position.y-.132:elevation(player.lastS)});
 for(let i=1;i<racers.length;i++){
  const c=racers[i];
  if(c.g.visible)c.fx.update(dt,{drift:c.drift,boost:c.boost,airborne:c.airborne,wet:c.wet>0,
    groundY:c.shadow?c.shadow.position.y-.132:elevation(c.lastS)})
 }
 rampLights?.(dt,!reduceMotion&&player.sprint?.lit);
 audioUpdate();updateCamera(dt,clock);jfx.update(dt,elapsed,power.boost);air(dt,elapsed);raceSignals(state,countdown,elapsed);animateDust(dt);rewards.render(elapsed);if(elapsed>=hintEnd)$('raceHint').hidden=true;
 perf+=wallDT;perfN++;if(perf>1.35){
  const fps=perfN/perf,minimum=fps<12?.56:.79;
  if(fps<27&&renderScale>minimum){renderScale=Math.max(minimum,renderScale-(fps<12?.34:.14));renderer.setPixelRatio(renderScale)}
  else if(fps>49&&renderScale<Math.min(1.16,devicePixelRatio)){renderScale=Math.min(renderScale+.09,1.16,devicePixelRatio);renderer.setPixelRatio(renderScale)}
  perf=0;perfN=0
 }
 renderer.render(scene,camera)
}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(renderScale);renderer.setSize(innerWidth,innerHeight);renderer.render(scene,camera)}
function dispose(){state='menu';audioUpdate();daylight.dispose();disposeTree(scene);renderer.renderLists.dispose()}
function switchCam(){cameraMode=(cameraMode+1)%3;career.setCamera(cameraMode);msg(['CÂMERA NORMAL','CÂMERA AMPLA','VISTA AÉREA'][cameraMode],1)}
return {start,pause,resume,frame,dispose,resize,switchCam,respawn,useNitro,get state(){return state}}
}
