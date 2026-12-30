// Items thrown from the edge of a room. The road target stays fixed from
// the first warning until the toy has bounced and rolled off the racing line.
const unit=x=>Math.min(1,Math.max(0,x));
const ease=x=>unit(x)**2*(3-2*unit(x));
const dist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
const prepare=.47,flight=.92,land=prepare+flight,travel=1.82;
function landing(w,env,others){
 const {LEN,config,sample,elevation,ramps,cut,cat,vacuum,solidRects,obstacles}=env;
 const mx=(w.x+w.endX)*.5,mz=(w.z+w.endZ)*.5;
 let best=-Infinity,pick;
 for(let s=15;s<LEN-13;s+=1.15){
  const q=sample(s);
  if(config.house&&(Math.abs(q.x)<21||w.y!==(q.x>0?-12:0)))continue;
  const base=elevation?elevation(s):config.house?w.y:0;
  if(Math.abs(base-(config.house?w.y:0))>.1)continue;
  if(ramps?.some(r=>s>r.s-r.rise-5&&s<r.s+11))continue;
  if(others.some(h=>dist(q,h.anchor)<32))continue;
  const x=mx-q.x,z=mz-q.z,cross=x*q.rx+z*q.rz,side=Math.sign(cross)||1;
  const sideDist=Math.abs(cross),d=Math.hypot(x,z);
  if(d>42*w.scale||sideDist<5.5)continue;
  let score=-d-.55*Math.abs(x*q.dx+z*q.dz);
  if(cut?.near(q.x,q.z,3))score-=20;
  for(const m of [cat,vacuum])if(m)score-=Math.max(0,24-dist(m.anchor,q))*4;
  let clear=6;
  // Test the full roll corridor across the track, including the far curb.
  for(const b of obstacles){
   if(b.kind)continue;
   const p=b.o.position,u=p.x-q.x,v=p.z-q.z,lateral=(u*q.rx+v*q.rz)*side;
   const f=Math.hypot(u*q.dx+v*q.dz,Math.max(lateral-2,-4.5-lateral,0))-b.r;
   clear=Math.min(clear,f)
  }
  for(const b of solidRects){
   const c=Math.cos(b.angle),sn=Math.sin(b.angle);
   for(let offset=-4.5;offset<=2;offset+=1){
    const u=q.x+q.rx*offset*side-b.x,v=q.z+q.rz*offset*side-b.z;
    clear=Math.min(clear,Math.max(Math.abs(u*c-v*sn)-b.w,Math.abs(u*sn+v*c)-b.d))
   }
  }
  if(clear<1.9)continue;
  score+=1.6*clear;
  if(score>best){
   best=score;
   pick={...q,x:q.x+q.rx*1.45*side,z:q.z+q.rz*1.45*side,y:base,side}
  }
 }
 return pick
}
function makeItem(T,type,texture){
 const root=new T.Group();
 function mesh(g,c,roughness,map=null){
  const o=new T.Mesh(g,new T.MeshStandardMaterial({color:c,map,roughness,envMapIntensity:.63}));
  o.receiveShadow=true;root.add(o);return o
 }
 if(type==='apple'){
  const profile=[[0,-.84],[.33,-.94],[.61,-.87],[.78,-.63],[.97,-.14],[1,.26],[.92,.56],[.71,.78],[.42,.88],[.2,.82],[0,.62]];
  const g=new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),24);
  const a=g.attributes.position,colors=[],red=new T.Color(0xd8171b),gold=new T.Color(0xff9927);
  for(let i=0;i<a.count;i++){
   const k=.16+.15*Math.sin(a.getX(i)*18)+.59*unit(a.getY(i))**3;
   colors.push(...red.clone().lerp(gold,k*k).toArray())
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  mesh(g,0xffffff,.28).material.vertexColors=true;
  const stem=mesh(new T.CylinderGeometry(.055,.074,.61,8),0x69402a,.68);
  stem.position.set(.08,.96,0);stem.rotation.z=-.23;
  const leaf=mesh(new T.SphereGeometry(1,12,7),0x69b12c,.48);
  leaf.position.set(-.27,1.12,0);leaf.scale.set(.46,.09,.22);leaf.rotation.z=-.35
 }else if(type==='block'){
  // A padded wooden die with rounded edges and indigo inlays.
  const g=new T.BoxGeometry(2,2,2,8,8,8),a=g.attributes.position,n=g.attributes.normal;
  const p=new T.Vector3(),inside=new T.Vector3();
  for(let i=0;i<a.count;i++){
   p.fromBufferAttribute(a,i);inside.copy(p).clampScalar(-.77,.77);
   p.sub(inside).normalize();n.setXYZ(i,p.x,p.y,p.z);
   p.multiplyScalar(.23).add(inside);a.setXYZ(i,p.x,p.y,p.z)
  }
  const uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setX(i,(uv.getX(i)+Math.floor(i/81))/6);
  g.clearGroups();
  mesh(g,0xffffff,.48,texture(1152,192,c=>{
   for(let k=0;k<6;k++){
    const x=k*192;c.fillStyle=['#e74424','#1171cf','#04a384','#953b9b','#ffad21','#e94253'][k];c.fillRect(x,0,192,192);
    c.fillStyle='#fff1cf';c.beginPath();if(c.roundRect)c.roundRect(x+20,20,152,152,20);else c.rect(x+20,20,152,152);c.fill();
    c.fillStyle='#281d45';c.textAlign='center';c.font='900 123px sans-serif';c.fillText('ABC123'[k],x+96,140)
   }
  }))
 }else{
  mesh(new T.SphereGeometry(1,32,20),0xffffff,.3,texture(768,384,c=>{
   const palette=['#037fd9','#fff3d2','#fc4235','#ffe432','#09bfa1','#fff3d2'];
   for(let i=0;i<6;i++){
    c.fillStyle=palette[i];c.fillRect(i*128,0,128,384);
    c.fillStyle='#20365d35';c.fillRect(i*128,0,3,384)
   }
   for(let y of [0,384]){
    c.fillStyle='#fff6de';c.fillRect(0,y-61,768,122);
    c.fillStyle='#1454bd';c.fillRect(0,y-51,768,102)
   }
  }))
 }
 return root
}
export function createDrops(env){
 const {T,scene,canvasTexture,config,routeId,LEN,racers,player,motor,obstacles,people}=env;
 const hazards=[],v=new T.Vector3();
 const ring=canvasTexture(256,256,c=>{
  c.translate(128,128);
  const circle=(r,w,col)=>{c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.strokeStyle=col;c.lineWidth=w;c.stroke()};
  circle(98,28,'#361021d0');circle(98,20,'#ff4824');circle(96,7,'#ffec91');
  c.fillStyle='#f6362055';c.beginPath();c.arc(0,0,86,0,2*Math.PI);c.fill();
  for(let i=0;i<8;i++){
   c.fillStyle='#561b23';c.fillRect(-9,79,18,48);
   c.fillStyle='#fff1bf';c.fillRect(-5,82,10,41);c.rotate(Math.PI/4)
  }
  circle(23,8,'#ffcc32');circle(10,18,'#602030')
 });
 const shade=canvasTexture(64,64,c=>{
  const g=c.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'#201126');g.addColorStop(.6,'#260e2288');g.addColorStop(1,'#32172c00');
  c.fillStyle=g;c.fillRect(0,0,64,64)
 });
 const plane=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
 function decal(map){
  const o=new T.Mesh(plane,new T.MeshBasicMaterial({transparent:true,depthWrite:false,map}));
  o.visible=false;o.renderOrder=3;scene.add(o);return o
 }
 const types=['ball','apple','block'];
 const first=({kitchen:1,desk:2,bedroom:2,garden:1,house:config.variant,heights:config.variant})[config.env]??0;
 const high=routeId.startsWith('heights');
 for(const [index,w] of people.entries()){
  if(high&&w.z>0)continue;
  const anchor=landing(w,env,hazards);
  if(!anchor)continue;
  const type=types[(first+index)%3],r=type==='block'?.87:type==='apple'?1.04:1.15;
  const root=makeItem(T,type,canvasTexture);
  root.name='Life · '+type;scene.add(root);root.visible=false;
  const ob={kind:'drop',o:root,vx:0,vz:0,r,active:false};
  obstacles.push(ob);
  const target=decal(ring),shadow=decal(shade);
  target.position.set(anchor.x,anchor.y+.128,anchor.z);
  const axis=new T.Vector3(-anchor.rz*anchor.side,0,anchor.rx*anchor.side).normalize();
  hazards.push({root,anchor,danger:0,ob,w,type,shadow,target,axis,base:anchor.y,start:-100,
   origin:new T.Vector3(),sound:0})
 }
 const drops={tick,render,hazards,audio:0};
 let now=0,level=0,lastCue=-100;
 function cue(h,kind,gain){
  if(player.finish!=null)return;
  const p=player.g.position,a=h.anchor;
  const loud=gain*unit(1-Math.hypot(p.x-a.x,p.y-a.y,p.z-a.z)/62);
  if(loud<.025)return;
  level=loud;lastCue=now;motor.cue(kind,loud)
 }
 function incoming(a){
  for(const c of racers){
   if(c.finish!=null||c.inCut||c.speed<3)continue;
   const ds=(a.s-c.lastS+LEN)%LEN;
   if(ds<11||ds>Math.min(56,Math.max(12,c.speed)*(c===player?1.95:1.72)))continue;
   if(dist(c.g.position,a)<Math.min(58,Math.max(24,2.2*c.speed)))return true
  }
  return false
 }
 function stop(h){
  h.w.toss.weight=0;h.ob.active=false;h.ob.vx=h.ob.vz=0;
  h.danger=0;h.root.visible=h.target.visible=h.shadow.visible=false
 }
 function tick(t){
  now=t;
  if(!t){lastCue=-100;level=0}
  for(const h of hazards){
   const {anchor:a,w,root,origin,ob,type,axis,target,shadow}=h;
   const {r}=ob,toss=w.toss;
   if(!t){stop(h);h.start=-100;continue}
   if(t-h.start>5.7&&incoming(a)){
    h.start=t;h.sound=0;
    const dx=a.x-w.root.position.x,dz=a.z-w.root.position.z;
    const heading=Math.atan2(dx,dz)-w.root.rotation.y;
    toss.yaw=Math.atan2(Math.sin(heading),Math.cos(heading));
    toss.side=Math.sign(toss.yaw)||1;
    toss.target=a;
    // An analytical fallback is sufficient for headless championship
    // simulation, which can run many seconds without a rendered frame.
    origin.set((w.x+w.endX)*.5,w.y+18*w.scale,(w.z+w.endZ)*.5)
   }
   const age=t-h.start,u=age-land;
   if(u>=travel){if(h.danger)stop(h);continue}
   h.danger=1;
   toss.weight=ease(age/.23)*(1-ease((age-prepare-.055)/.4));
   toss.swing=ease((age-.23)/.31);
   target.visible=u<.16;target.material.opacity=(1-ease(u/.16))*(.85+.15*Math.cos(age*18));
   const b=unit(age/land);
   target.scale.set(6.5-3.91*b,1,6.5-3.91*b);target.rotation.y=age*1.8;
   ob.active=false;
   if(age<prepare){
    root.scale.setScalar(r*ease(age/.14));root.visible=w.root.visible;
    root.quaternion.identity();root.position.copy(origin);continue
   }
   if(h.sound===0){cue(h,'drop',1);h.sound=1}
   const f=unit((age-prepare)/flight);
   let bounce=0,roll=0,speed=0;
   if(u>=0){
    const q=unit(u/travel);
    roll=6.15*q*(1.48-.48*q);speed=6.15*(1.48-.96*q)/travel;
    let start=0;
    for(const [i,duration] of [.43,.235,.135].entries()){
     if(u<start+duration){
      if(h.sound<=i+1){cue(h,'bounce',[1,.63,.38][i]);h.sound=i+2}
      const z=(u-start)/duration;
      bounce=(type==='ball'?25:17)*duration**2*z*(1-z);
      break
     }
     start+=duration
    }
    ob.vx=-a.rx*a.side*speed;ob.vz=-a.rz*a.side*speed;
    ob.active=bounce<.27&&u<travel-.19
   }
   root.visible=true;
   root.scale.setScalar(r*(1-ease((u-travel+.22)/.22)));
   const spin=f*Math.PI*2+roll/r;
   root.quaternion.setFromAxisAngle(axis,spin);
   const lift=type==='block'?(Math.abs(Math.sin(spin))+Math.abs(Math.cos(spin))-1)*.72:0;
   const y=a.y+.09+r*(1+lift);
   root.position.lerpVectors(origin,v.set(a.x,y,a.z),f);
   root.position.y+=bounce+f*(1-f)*(23+Math.max(0,origin.y-y)*.59);
   root.position.x-=a.rx*a.side*roll;root.position.z-=a.rz*a.side*roll;
   shadow.visible=f>.62;
   shadow.position.set(root.position.x,a.y+.109,root.position.z);
   const sy=Math.max(0,root.position.y-y),size=(3.5+.19*sy)*root.scale.x;
   shadow.scale.set(size,1,size);shadow.material.opacity=.78*ease((f-.62)/.28)/(1+.28*sy)
  }
  drops.audio=level*(1-ease((now-lastCue-.3)/.16))
 }
 function render(cam){
  for(const h of hazards){
   if(!h.danger)continue;
   const {w,origin,root,anchor:a}=h;
   if(now-h.start<prepare){
    w.grip(origin,h.ob.r);
    root.position.copy(origin);root.visible=w.root.visible;
   }
   // Never fill the screen if a chase camera meets the prop in mid-air.
   if(cam){
    root.visible=root.visible&&cam.y>a.y+.06&&v.copy(cam).distanceToSquared(root.position)>(root.scale.x+2.2)**2;
    if(cam.y<=a.y){h.shadow.visible=h.target.visible=false}
   }
  }
 }
 return drops
}
