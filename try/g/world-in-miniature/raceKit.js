import {boostCourse} from './boostCourse.js';
import {gap,jumpSpecs,profile} from './leaps.js';
import {houseFloor} from './housePhysics.js';
// Shared geometry, rendering and physical measurements for each course.
import * as T from './three.module.min.js';
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),mix=(a,b,t)=>a+(b-a)*t;
export function buildCourse({config,sample,LEN,N,W,mesh,canvasTexture,scene,mat}){
 const step=LEN/N;
 const ramps=[config.ramp,config.ramp2,config.ramp3].filter(Number.isFinite).map((t,i)=>({
  s:Math.round(t*N)*step,rise:Math.round(7/step)*step,
  back:Math.max(3,Math.round(2.2/step))*step,h:(i?1.6:1.85)+config.variant*.13
 }));
 const baseAt=s=>{
  if(config.heights){const p=sample(s);return profile(p.x,p.z)}
  return config.house?houseFloor(sample(s).x):0
 };
 for(const r of ramps)r.base=baseAt(r.s);
 function elevation(s){
  s=(s%LEN+LEN)%LEN;
  for(const r of ramps){
   const d=s-r.s;
   if(d>=-r.rise&&d<=r.back)return r.base+r.h*(1+(d<=0?d/r.rise:-d/r.back))
  }
  return baseAt(s)
 }
 const [begin,end]=config.cut.map(n=>n*LEN),start=sample(begin),finish=sample(end);
 const distance=Math.hypot(finish.x-start.x,finish.z-start.z);
 const dx=(finish.x-start.x)/distance,dz=(finish.z-start.z)/distance;
 function point(t){
  return {x:start.x+t*dx*distance,z:start.z+t*dz*distance,dx,dz,rx:dz,rz:-dx,s:mix(begin,end,t)}
 }
 const samples=Array.from({length:45},(_,i)=>point(i/44));
 function projection(x,z){
  const ax=x-start.x,az=z-start.z;
  const t=(ax*dx+az*dz)/distance,off=ax*dz-az*dx;
  return {t,off,dist:Math.abs(off)}
 }
 function near(x,z,pad=0){
  const q=projection(x,z);return q.t>=0&&q.t<=1&&q.dist<2.74+pad
 }
 function locate(x,z,n,wasCut=false){
  const q=projection(x,z);
  if(q.t<=0||q.t>=1||q.dist>(wasCut?5.2:3.1)||q.dist+(wasCut?-.63:.35)>=n.dist)return n;
  const p=point(q.t);return {...q,s:p.s,p,short:true}
 }
 const cut={base:baseAt(begin),begin,end,point,distance,samples,near,locate,projection};
 if(!config.heights)cut.jump=boostCourse(cut,config,sample);
 const surface=(m,segments,make,shadow=false)=>{
  const pos=[],uv=[],index=[];
  for(let i=0;i<=segments;i++){
   let f=i/segments;
   for(let j=0;j<2;j++){pos.push(...make(f,j*2-1));uv.push(j,f)}
   if(i<segments){let a=i*2;index.push(a,a+2,a+1,a+1,a+2,a+3)}
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(index);g.computeVertexNormals();m.side=T.DoubleSide;
  return mesh(g,m,0,0,0,scene,shadow)
 };
 function arrow(c,x,y,w,h,fill){
  c.fillStyle=fill;c.beginPath();
  c.moveTo(x-w*.5,y+h*.2);c.lineTo(x,y-h*.5);c.lineTo(x+w*.5,y+h*.2);
  c.lineTo(x+w*.5,y+h*.5);c.lineTo(x,y-h*.2);c.lineTo(x-w*.5,y+h*.5);c.closePath();c.fill()
 }
 function paint(tex){return new T.MeshStandardMaterial({map:tex,roughness:.58,metalness:.12,side:T.DoubleSide})}
 // Book covers and exposed pages in the living room, toy construction
 // blocks in the bedroom, perforated anti-slip strips on the sink counter.
 const book=config.heights||config.env==='living'||(config.house&&config.variant===0);
 const theme={
  heights:['#263d69','#edb655','#f0ad30','#9ed1da'],
  house:[['#762a29','#f4bd64','#962e37','#ffe3ae'],['#dc5821','#ffdd80','#dfa662','#ffe7b2'],['#274158','#ffba32','#8e211a','#d3372a']][config.variant],
  living:['#76302c','#f3c275','#9a4534','#f5deb1'],
  bedroom:['#323685','#ffb3df','#7c47d1','#ea6189'],
  bathroom:['#114c67','#75e6ff','#379ec0','#dafffe']
 }[config.env];
 const jumpPaint=paint(canvasTexture(384,384,(c,w,h)=>{
  c.fillStyle='#252934';c.fillRect(0,0,w,h);
  for(let y=8;y<h;y+=9){c.fillStyle='#131923';c.fillRect(0,y,w,3);c.fillStyle='#4b505d';c.fillRect(0,y+3,w,1)}
  if(theme){
   c.fillStyle=theme[0];c.fillRect(0,0,w,h);
   if(book){
    for(const dx of [47,52]){
     c.strokeStyle='#dd9949';c.lineWidth=1.5;c.strokeRect(dx,10+dx-47,w-2*dx,h-20-2*(dx-47))
    }
    for(let k=0;k<1300;k++){c.fillStyle=k%2?'#ffc76420':'#18070835';c.fillRect((k*37.289)%w,(k*43.173)%h,1.6,1.6)}
   }else if(config.house){
    if(config.variant===1){
     for(let y=0;y<h;y+=4){c.fillStyle=y%8?'#fca95355':'#a2352077';c.fillRect(0,y,w,1)}
     for(let i=0;i<9;i++){
      c.strokeStyle=['#faecbd','#893931','#8bc867'][i%3];c.lineWidth=8;
      c.beginPath();c.arc(i%2?70:316,24+i*43,18,0,Math.PI*2);c.stroke()
     }
     c.fillStyle='#ffcc8755';c.fillRect(0,122,w,7);c.fillRect(0,251,w,7);
    }else{
     for(let y=0;y<h;y+=20)for(let x=45;x<w-40;x+=22){
      c.save();c.translate(x,y);c.rotate((x%44===1?1:-1)*.78);
      c.fillStyle='#122031';c.fillRect(-3,-8,7,19);
      c.fillStyle='#758497';c.fillRect(-4,-9,6,17);c.fillStyle='#dbe6f4';c.fillRect(-4,-9,2,17);c.restore()
     }
    }
   }else if(config.env==='bedroom'){
    for(let x=18;x<w;x+=36)for(let y=13;y<h;y+=32){
     c.fillStyle='#191948';c.beginPath();c.arc(x,y+3,10,0,2*Math.PI);c.fill();
     c.fillStyle='#5752b5';c.beginPath();c.arc(x,y,9,0,2*Math.PI);c.fill()
    }
   }else{
    for(let x=24;x<w;x+=20)for(let y=14;y<h;y+=18){
     c.fillStyle='#83ebf780';c.beginPath();c.arc(x,y+2,5,0,2*Math.PI);c.fill();
     c.fillStyle='#0c2937';c.beginPath();c.arc(x,y,5,0,2*Math.PI);c.fill()
    }
   }
  }
  for(const x of [0,w-39]){
   c.fillStyle=theme?.[1]||'#ffbb0e';c.fillRect(x,0,39,h);
   for(let y=0;y<h;y+=52){c.fillStyle='#373232';c.beginPath();c.moveTo(x,y);c.lineTo(x+39,y-20);c.lineTo(x+39,y+6);c.lineTo(x,y+26);c.fill()}
  }
  for(let j=0;j<3;j++){
   arrow(c,192,88+j*105,222,103,'#c4510a');arrow(c,192,80+j*105,222,103,'#ffca21')
  }
  c.fillStyle='#fff1b5';c.fillRect(0,0,w,8);c.fillRect(0,h-7,w,7)
 }));
 const jumpEdge=paint(canvasTexture(448,96,(c,w,h)=>{
  if(theme){
   c.fillStyle=theme[2];c.fillRect(0,0,w,h);
   if(book){
    c.fillStyle=theme[3];c.fillRect(0,8,w,80);c.fillStyle='#7f5b44aa';
    for(let y=10;y<88;y+=4)c.fillRect(0,y,w,1)
   }else{
    for(let j=0;j<4;j++){
     c.fillStyle=j%2?theme[3]:theme[2];c.fillRect(112*j,4,111,h-8);
     c.fillStyle='#10223966';c.fillRect(j*112,0,3,h)
    }
   }
   return
  }
  c.fillStyle='#b95214';c.fillRect(0,0,w,h);
  for(let j=0;j<w;j+=13){c.fillStyle='#84310f';c.fillRect(j,0,5,h)}
  c.fillStyle='#ffc125';c.fillRect(0,0,w,8)
 }));
 if(config.house){
  jumpPaint.bumpMap=jumpPaint.map;jumpPaint.bumpScale=.035;
  jumpPaint.metalness=config.variant===2?.54:.025;
  jumpPaint.roughness=[.53,.74,.38][config.variant]
 }
 for(const r of ramps){
  const count=Math.round(r.rise/step);
  surface(jumpPaint,count,(t,d)=>{
   const s=r.s+(t-1)*r.rise,p=sample(s),o=d*(W/2-.74);
   return [p.x+p.rx*o,r.base+r.h*t+.081,p.z+p.rz*o]
  });
  for(const side of [-1,1]){
   surface(jumpEdge,count+Math.round(r.back/step),(t,d)=>{
    const s=r.s-r.rise+t*(r.rise+r.back),p=sample(s),o=side*(W/2+.006);
    return [p.x+p.rx*o,d===1?elevation(s)+.047:r.base,p.z+p.rz*o]
   },true)
  }
 }
 if(config.heights){
  const touchdown=paint(canvasTexture(256,384,(c,w,h)=>{
   c.fillStyle='#d95726';c.fillRect(0,0,w,h);
   c.fillStyle='#ee7736';c.fillRect(17,0,w-34,h);
   c.fillStyle='#ffdea5';
   for(let k=-1;k<8;k++){
    c.beginPath();c.moveTo(14,65*k+51);c.lineTo(w-14,65*k-9);
    c.lineTo(w-14,65*k+6);c.lineTo(14,65*k+66);c.fill()
   }
   c.fillStyle='#342234';
   for(const x of [3,w-10])c.fillRect(x,0,7,h)
  }));
  for(const r of ramps)surface(touchdown,18,(t,d)=>{
   const s=r.s+5+t*8,p=sample(s);
   return [p.x+p.rx*3.54*d,elevation(s)+.083,p.z+p.rz*3.54*d]
  })
 }
 if(cut.jump)return {ramps,elevation,cut};
 const cutPaint=paint(canvasTexture(256,1024,(c,w,h)=>{
  c.fillStyle='#1a3842';c.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=48){
   c.fillStyle='#17545c';c.fillRect(0,y,w,44);c.fillStyle='#19505b';c.fillRect(0,y,64,44);
   c.fillStyle='#1c6265';c.fillRect(w-64,y,64,44)
  }
  if(theme){
   if(book){
    for(let y=0;y<h;y+=64){
     c.fillStyle=y%128?'#6b5244':'#876247';c.fillRect(0,y,w,60);
     c.fillStyle='#eba65b77';c.fillRect(0,y,w,3)
    }
   }else if(config.env==='bedroom'){
    for(let y=0;y<h;y+=64){
     c.fillStyle=y%128?'#46317b':'#403985';c.fillRect(0,y,w,60)
    }
   }else{
    c.fillStyle='#23465b';c.fillRect(0,0,w,h);
    for(const x of [31,185])for(let y=0;y<h;y+=25){
     c.fillStyle='#90afc1';c.fillRect(x,y+3,40,12);c.fillStyle='#0e2028';c.fillRect(x,y,40,12)
    }
   }
  }
  for(let x of [3,w-16]){
   c.fillStyle='#52ffde';c.fillRect(x,0,13,h);c.fillStyle='#ecffe0';
   for(let y=0;y<h;y+=96)c.fillRect(x,y,13,28)
  }
  for(let i=0;i<6;i++)arrow(c,128,95+i*156,108,72,'#70ffe1')
 }));
 surface(cutPaint,44,(t,d)=>{
  const p=point(t),o=d*(2.63+.55*Math.pow(2*t-1,4));
  return [p.x+p.rx*o,cut.base+.101,p.z+p.rz*o]
 });
 const sign=paint(canvasTexture(384,110,(c,w,h)=>{
  c.fillStyle='#0e3038';c.fillRect(0,0,w,h);c.strokeStyle='#5dffe6';c.lineWidth=7;c.strokeRect(5,5,w-10,h-10);
  c.fillStyle='#baffea';c.font='italic 900 71px sans-serif';c.textAlign='center';c.fillText('ATALHO',w/2,81)
 }));
 const side=(start.rx*dx+start.rz*dz)>0?1:-1,p=sample(begin-3);
 const signG=new T.Group();scene.add(signG);
 signG.position.set(p.x+side*5.62*p.rx,cut.base+.015,p.z+side*5.62*p.rz);signG.rotation.y=Math.atan2(p.dx,p.dz)+Math.PI;
 mesh(new T.CylinderGeometry(.072,.096,2.7,8),mat(0x303942,.42,.32),0,1.34,0,signG);
 mesh(new T.BoxGeometry(3.55,1.05,.105),sign,0,2.59,0,signG);
 return {ramps,elevation,cut}
}
export function collectibles({config,laps,LEN,W,ramps,elevation,cut,sample,scene,canvasTexture,solidRects,obstacles,dynamic,motor,picked}){
 const coins=[],jumps=config?.heights?jumpSpecs(config):[];
 function clear(x,z){
  if(obstacles.some(({o,r})=>!dynamic.includes(o)&&Math.hypot(o.position.x-x,o.position.z-z)<r+.99))return false;
  return !solidRects.some(o=>{
   const ca=Math.cos(o.angle),sa=Math.sin(o.angle),a=x-o.x,b=z-o.z;
   return Math.abs(a*ca-b*sa)<o.w+1&&Math.abs(a*sa+b*ca)<o.d+1
  })
 }
 function add(p,lane,base,air=false){
  const x=p.x+p.rx*lane,z=p.z+p.rz*lane;
  if(jumps.length&&gap(x,z))return false;
  if(!clear(x,z)||coins.some(q=>Math.hypot(x-q.x,z-q.z)<2.75))return false;
  coins.push({x,z,base:base+1.06,s:p.s,air,angle:Math.atan2(p.dx,p.dz),taken:0});return true
 }
 // The coins trace a reference flight, independent of the solid surfaces
 // on the recovery route below. Each jump starts on a straight +X lane.
 for(const j of jumps){
  const speed=23,D=j.end-j.x,reach=D+Math.min(4,(speed-j.kmh/3.6)*.55);
  const T=Math.max(1.12,reach/speed),vy=(j.to-j.from)/T+16*T;
  let nearest=Infinity,start=0;
  for(let s=0;s<LEN;s+=2){
   const p=sample(s),d=(p.x-j.x)**2+(p.z-j.z)**2;
   if(d<nearest){nearest=d;start=s+j.x-p.x}
  }
  const count=Math.round(D/5)-1;
  for(let i=1;i<=count;i++){
   const d=i*D/(count+1),t=d/speed;
   coins.push({x:j.x+d,z:j.z,base:j.from+vy*t-16*t*t+1.06,s:start+d,air:true,angle:Math.PI/2,taken:0})
  }
 }
 if(cut.jump){
  const j=cut.jump,n=Math.max(3,Math.round(j.span/3.55));
  add(cut.point((j.lip-2.7)/cut.distance),0,j.y(j.lip-2.7));
  for(let i=0;i<n;i++){
   const d=j.lip+j.reach*(i+.5)/n;
   add(cut.point(d/cut.distance),0,j.arc(d),true)
  }
  add(cut.point(j.flat/cut.distance),0,j.y(j.flat))
 }else for(let i=1;i<=5;i++)add(cut.point(i/6),0,cut.base+.11);
 for(const r of ramps){
  add(sample(r.s-4.4),0,elevation(r.s-4.4));
  add(sample(r.s-.7),0,elevation(r.s-.7));
  for(let d of [3.1,6.7])add(sample(r.s+d),0,r.base+Math.max(1.32,r.h+.40-(d/10)**2),true)
 }
 // Leave room within the 60-coin budget per lap for both aerial lines.
 const spacing=Math.min(jumps.length?41:Infinity,Math.max(21,Math.round(LEN/14.8)));
 for(let i=0;i<spacing;i++){
  const s=(i+.82)*LEN/spacing;
  if(ramps.some(r=>s>r.s-8&&s<r.s+9)||s>LEN-6)continue;
  const p=sample(s),off=[0,1.8,1.8,0,-1.7,-1.7][i%6];
  for(const lane of [off,0,-1.88,1.88])if(add(p,lane,elevation(s)))break
 }
 const disc=canvasTexture(128,128,(c,w,h)=>{
  const g=c.createLinearGradient(18,0,108,126);g.addColorStop(0,'#fffabd');g.addColorStop(.42,'#ffdf46');g.addColorStop(.9,'#ed9304');
  c.fillStyle=g;c.fillRect(0,0,w,h);c.lineWidth=7;c.strokeStyle='#b86804';c.beginPath();c.arc(64,64,49,0,Math.PI*2);c.stroke();
  c.strokeStyle='#fff69a';c.lineWidth=4;c.beginPath();c.arc(64,64,57,0,Math.PI*2);c.stroke();c.beginPath();
  for(let j=0;j<10;j++){const a=j*Math.PI/5-Math.PI/2,r=j%2?18:37;c.lineTo(64+r*Math.cos(a),64+r*Math.sin(a))}
  c.closePath();c.fillStyle='#be5f00';c.fill();c.stroke()
 });
 const geo=new T.CylinderGeometry(.64,.64,.18,22);geo.rotateX(Math.PI/2);
 const edge=new T.MeshStandardMaterial({color:0xe89a07,emissive:0x8f4402,metalness:.45,roughness:.3});
 const face=new T.MeshStandardMaterial({map:disc,roughness:.37,metalness:.18,emissiveMap:disc,emissive:0xffb429,emissiveIntensity:.53});
 const tokens=new T.InstancedMesh(geo,[edge,face,face],coins.length);
 const sparkle=new T.InstancedMesh(new T.OctahedronGeometry(.105),new T.MeshBasicMaterial({color:0xffea80}),40);
 for(const obj of [tokens,sparkle]){obj.frustumCulled=false;scene.add(obj);obj.instanceMatrix.setUsage(T.DynamicDrawUsage)}
 const dummy=new T.Object3D(),bursts=[];
 let amount=0,lap=0;
 function reset(){amount=0;lap=0;coins.forEach(q=>q.taken=0);bursts.length=0;picked(0);render(0)}
 function collect(player,t){
  lap=clamp(Math.floor(Math.max(0,player.progress)/LEN+1e-6),0,laps-1);
  const car=player.g.position;
  for(const c of coins){
   if(c.taken&(1<<lap)||Math.abs(car.y+.87-c.base)>(c.air?1.48:2.25))continue;
   if((car.x-c.x)**2+(car.z-c.z)**2>1.92**2)continue;
   if(player.progress<0||Math.abs(c.s-(player.progress%LEN))>LEN*.14)continue;
   c.taken|=1<<lap;amount++;picked(amount);motor.cue('coin');
   bursts.push({x:c.x,y:c.base,z:c.z,t})
  }
 }
 function render(t){
  let i=0;
  for(const c of coins){
   if(c.taken&(1<<lap))continue;
   dummy.position.set(c.x,c.base+.085*Math.sin(3.8*t+c.s),c.z);
   dummy.rotation.set(-.12,c.angle+t*2.6+c.s*.095,0,'YXZ');dummy.scale.setScalar(1);
   dummy.updateMatrix();tokens.setMatrixAt(i++,dummy.matrix)
  }
  tokens.count=i;tokens.instanceMatrix.needsUpdate=true;
  while(bursts.length&&t-bursts[0].t>.42)bursts.shift();
  i=0;for(const b of bursts){
   const f=(t-b.t)/.42;
   for(let j=0;j<9&&i<40;j++){
    const a=2.4*j;dummy.position.set(b.x+Math.sin(a)*f*1.65,b.y+f*(2.2+j%3)-f*f*2.13,b.z+Math.cos(a)*f*1.65);
    dummy.rotation.set(a,f*6,a);dummy.scale.set(1-f,2.22*(1-f),1-f);dummy.updateMatrix();sparkle.setMatrixAt(i++,dummy.matrix)
   }
  }
  sparkle.count=i;sparkle.instanceMatrix.needsUpdate=true
 }
 return {reset,collect,render,get amount(){return amount}}
}
