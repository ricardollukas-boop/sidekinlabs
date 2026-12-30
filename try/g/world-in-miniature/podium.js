import * as T from './three.module.min.js';
import {buildCar} from './cars.js';
import {disposeTree} from './view.js';

const gold='#ffca49',silver='#d6ecff',bronze='#eb925b';
const ranks=[
 {x:0,top:2.24,z:.23,yaw:-.51,color:gold},
 {x:-4.81,top:1.58,z:0,yaw:.85,color:silver},
 {x:4.81,top:1.24,z:0,yaw:-.85,color:bronze}
];
const clamp=T.MathUtils.clamp;

function artwork(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 draw(c.getContext('2d'),w,h);
 const map=new T.CanvasTexture(c);
 map.colorSpace=T.SRGBColorSpace;
 map.anisotropy=2;
 return new T.MeshBasicMaterial({map,toneMapped:false})
}

function halo(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(1,color+'00');
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}

// Printed checkers, studio lamps and their bloom share one distant backdrop.
function gallery(c,w,h,accent){
 const gradient=c.createLinearGradient(0,0,0,h);
 gradient.addColorStop(0,'#050a14');gradient.addColorStop(.5,'#1d2c47');gradient.addColorStop(1,'#07101c');
 c.fillStyle=gradient;c.fillRect(0,0,w,h);
 c.save();c.globalAlpha=.33;
 halo(c,w*.5,h*.42,298,accent);
 for(const x of [132,w-132])halo(c,x,h*.47,229,'#427dcd');
 c.restore();
 for(const sign of [1,-1]){
  c.save();
  if(sign===-1){c.translate(w,0);c.scale(-1,1)}
  c.save();c.translate(240,242);c.transform(1,.16,-.32,1,0,0);
  for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
   c.globalAlpha=(.03+.38*(1-Math.abs(i)/7))*(1-Math.abs(j)/7);
   c.fillStyle=(i+j)%2?'#e3efff':'#051121';
   c.fillRect(i*34,j*34,34,34)
  }
  c.globalAlpha=.68;
  for(const x of [233,248,263]){
   c.fillStyle=x===233?accent:'#e6f1ff';
   c.fillRect(x,-208,x===233?11:5,440)
  }
  c.restore();
  c.save();c.globalCompositeOperation='lighter';
  for(let i=0;i<6;i++){
   const x=132+i*28,y=76+i*4;
   c.globalAlpha=.29;halo(c,x,y,75,'#7ea7ff');
   c.globalAlpha=.65;halo(c,x,y,19,'#c5eaff');
   c.globalAlpha=1;c.fillStyle='#fff';c.fillRect(x-7,y-3,14,6)
  }
  c.globalAlpha=.24;
  const beam=c.createLinearGradient(203,80,381,437);
  beam.addColorStop(0,'#abcfff');beam.addColorStop(1,'#badbff00');c.fillStyle=beam;
  c.beginPath();c.moveTo(159,80);c.lineTo(222,89);c.lineTo(510,430);c.lineTo(285,452);c.fill();
  c.restore();c.restore()
 }
 // Warm and cool spill on the cyc wall just above the deck.
 c.globalAlpha=.52;
 halo(c,w*.5,343,155,'#faaf48');
 c.globalAlpha=1;
 const fade=c.createLinearGradient(0,350,0,444);
 fade.addColorStop(0,'#0b152400');fade.addColorStop(1,'#0b1524');
 c.fillStyle=fade;c.fillRect(0,350,w,h-350)
}

function face(c,w,h,rank,color){
 const g=c.createLinearGradient(0,0,w,h);
 g.addColorStop(0,'#101826');g.addColorStop(.48,'#27364a');g.addColorStop(1,'#101826');
 c.fillStyle=g;c.fillRect(0,0,w,h);
 c.save();c.globalAlpha=.23;halo(c,w/2,h*.36,w*.36,color);c.restore();
 // Opposing brushed-metal ribbons frame each custom-cut racing digit.
 for(const sign of [1,-1]){
  c.save();if(sign===-1){c.translate(w,0);c.scale(-1,1)}
  c.fillStyle=color;
  for(let i=0;i<3;i++){
   const dx=17+i*22;
   c.globalAlpha=.89-.2*i;
   c.beginPath();c.moveTo(dx,0);c.lineTo(dx+14,0);c.lineTo(dx+66,h);c.lineTo(dx+52,h);c.closePath();c.fill()
  }
  c.globalAlpha=.46;c.fillRect(113,h*.48,50,4);c.restore()
 }
 const digits=[
  [7,16,35,0,64,0,64,100,35,100,35,26,7,40],
  [0,13,13,0,59,0,72,13,72,46,60,58,26,69,26,78,72,78,72,100,0,100,0,61,13,49,46,38,46,22,26,22,26,33,0,33],
  [0,12,12,0,59,0,72,13,72,41,62,50,72,59,72,87,59,100,12,100,0,88,0,68,25,68,25,78,46,78,46,61,19,61,19,39,46,39,46,22,25,22,25,32,0,32]
 ];
 const digit=digits[rank];
 c.save();c.translate(w*.5,h*.5);c.scale([1.66,1.2,.97][rank],1.48);c.transform(1,0,-.15,1,-28.5,-50);
 c.beginPath();c.moveTo(digit[0],digit[1]);
 for(let i=2;i<digit.length;i+=2)c.lineTo(digit[i],digit[i+1]);
 c.closePath();c.shadowColor='#020616';c.shadowOffsetY=5;c.shadowBlur=6;c.fillStyle=color;c.fill();c.restore()
}

// All levels and their bright bevels use a single instanced hard-surface mesh.
function plinths(scene){
 const s=new T.Shape();
 const points=[[-.47,-.5],[.47,-.5],[.5,-.47],[.5,.47],[.47,.5],[-.47,.5],[-.5,.47],[-.5,-.47]];
 points.forEach(([x,z],i)=>i?s.lineTo(x,z):s.moveTo(x,z));s.closePath();
 const geo=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,steps:1});
 geo.rotateX(-Math.PI/2);
 const bodies=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:.35,metalness:.46}),15);
 const part=new T.Object3D();let index=0;
 for(const [rank,{x,top,z,color}] of ranks.entries()){
  function slab(y,h,w,d,tint){
   part.position.set(x,y,z);part.scale.set(w,h,d);part.updateMatrix();
   bodies.setMatrixAt(index,part.matrix);bodies.setColorAt(index++,new T.Color(tint))
  }
  slab(0,.09,4.77,4.78,0x0b101a);
  slab(.09,.051,4.69,4.67,color);
  slab(.141,top-.31,4.63,4.6,0x1c283b);
  slab(top-.169,.11,4.76,4.74,color);
  slab(top-.059,.059,4.69,4.68,0x314257);
  const plate=new T.Mesh(new T.PlaneGeometry(4.345,top-.313),artwork(512,192,(c,w,h)=>face(c,w,h,rank,color)));
  plate.position.set(x,(top-.028)*.5,z+2.304);scene.add(plate)
 }
 scene.add(bodies)
}

function confetti(scene,accent){
 const count=100,palette=[gold,silver,accent,'#fff5b1','#ff684d'];
 const stream=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
  side:T.DoubleSide,toneMapped:false
 }),count);
 const bit=new T.Object3D();
 // A local sequence keeps the distribution stable without seeding the game.
 let seed=3817;
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const flakes=Array.from({length:count},(_,i)=>{
  stream.setColorAt(i,new T.Color(palette[i%palette.length]));
  const x=(random()-.5)*18.5;
  return {x,z:Math.abs(x)>6.5?random()*6.2-3.8:-2.7-random()*2.9,
   phase:random()*10,speed:.91+random()*1.62,twist:random()*6+1.2,size:.081+random()*.089}
 });
 stream.instanceMatrix.setUsage(T.DynamicDrawUsage);stream.frustumCulled=false;scene.add(stream);
 return time=>{
  for(let i=0;i<count;i++){
   const {x,z,phase,speed,twist,size}=flakes[i];
   bit.position.set(x+.47*Math.sin(time*1.2+phase),7.5-(phase+time*speed)%10,z);
   bit.rotation.set(time*twist+phase,phase*.66,phase+time*1.55);
   bit.scale.set(size,size*1.85,1);bit.updateMatrix();stream.setMatrixAt(i,bit.matrix)
  }
  stream.instanceMatrix.needsUpdate=true
 }
}

export function createPodium({renderer,env,host,rows,outfit,accent='#ffcb30'}){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,2,.1,55);
 scene.environment=env;scene.environmentIntensity=.96;
 const key=new T.DirectionalLight(0xffefd8,3.16),rim=new T.DirectionalLight(0xb5d6ff,3.4);
 key.position.set(-4,7,5);rim.position.set(3,5,-6);
 scene.add(camera,key,rim,new T.HemisphereLight(0xd6edff,0x574b47,1.38));
 const tint='#'+new T.Color(accent).getHexString();
 const wall=new T.Mesh(new T.PlaneGeometry(1,1),artwork(1024,512,(c,w,h)=>gallery(c,w,h,tint)));
 wall.position.z=-40;camera.add(wall);
 const floor=new T.Mesh(new T.PlaneGeometry(32,16),artwork(1024,512,(c,w,h)=>{
  c.fillStyle='#0b1524';c.fillRect(0,0,w,h);
  c.globalAlpha=.25;halo(c,512,310,251,tint);c.globalAlpha=1;
  for(const r of ranks){
   const x=512+r.x*32;
   c.save();c.translate(x,277+r.z*32);c.scale(1,.59);
   c.globalAlpha=.25;halo(c,0,0,109,r.color);c.restore();
   c.shadowColor='#02050d';c.shadowBlur=17;c.fillStyle='#040711';c.fillRect(x-75,142+r.z*32,150,153)
  }
 }));
 floor.rotation.x=-Math.PI/2;floor.position.set(0,-.01,1.1);scene.add(floor);
 plinths(scene);
 for(const [i,row] of rows.slice(0,3).entries()){
  const {x,top,z,yaw}=ranks[i],{g}=buildCar(row.car,row.color,row.number,undefined,row.number===1?outfit:undefined);
  g.name=row.name;g.position.set(x,top+.008,z);g.rotation.y=yaw;
  const contact=g.children.find(m=>m.geometry?.type==='PlaneGeometry');
  if(contact){contact.position.y=.014;contact.scale.set(.91,.97,1)}
  scene.add(g)
 }
 const animate=confetti(scene,tint);
 const canvas=renderer.domElement;
 const old={parent:canvas.parentNode,next:canvas.nextSibling,id:canvas.id,hidden:canvas.hidden,
  width:canvas.style.width,height:canvas.style.height,ratio:renderer.getPixelRatio(),
  size:renderer.getSize(new T.Vector2())};
 canvas.id='podiumCanvas';canvas.style.width='100%';canvas.style.height='100%';canvas.hidden=false;host.append(canvas);
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 let start=null,last=-Infinity,width=0,height=0,ratio=0,target=1.82,elevation=.29,done=false;
 function frame(t){
  if(done)return;
  const w=host.clientWidth,h=host.clientHeight;
  if(!w||!h)return;
  const dpr=Math.min(globalThis.devicePixelRatio||1,2,Math.sqrt(900000/(w*h)));
  const resized=w!==width||h!==height||ratio!==dpr;
  if(!resized&&(reduced||t-last<1000/30-1))return;
  if(start===null)start=t;
  const seconds=reduced?0:(t-start)*.001;
  last=t;
  if(resized){
   width=w;height=h;ratio=dpr;
   if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
   renderer.setSize(w,h,false);
   const aspect=w/h,vertical=Math.max(16.42/aspect,5.95);
   const narrow=clamp(2.78-aspect,0,1);
   elevation=.276+.126*narrow;target=1.76+.52*narrow;
   camera.aspect=aspect;
   camera.fov=2*Math.atan(vertical/50)*180/Math.PI;camera.updateProjectionMatrix();
   wall.scale.set(vertical*aspect*1.606,vertical*1.606,1)
  }
  // Keep the three cars on their marks. A short slow dolly shifts reflections
  // in the bodywork while preserving a clear view of every position.
  const pan=.04*Math.sin(seconds*.51),dist=25+1.04*Math.exp(-seconds*1.6);
  camera.position.set(dist*Math.cos(elevation)*Math.sin(pan),target+dist*Math.sin(elevation),dist*Math.cos(elevation)*Math.cos(pan));
  camera.lookAt(0,target,0);animate(seconds);renderer.render(scene,camera)
 }
 function dispose(){
  if(done)return;
  done=true;scene.environment=null;disposeTree(scene);
  if(canvas.parentNode!==host)return;
  canvas.id=old.id;canvas.hidden=old.hidden;canvas.style.width=old.width;canvas.style.height=old.height;
  if(old.parent)old.parent.insertBefore(canvas,old.next?.parentNode===old.parent?old.next:null);
  else canvas.remove();
  if(renderer.getPixelRatio()!==old.ratio)renderer.setPixelRatio(old.ratio);
  renderer.setSize(old.size.x,old.size.y,false)
 }
 return {frame,dispose}
}
