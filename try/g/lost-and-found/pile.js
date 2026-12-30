'use strict';
// Items are drawn back to front. Heights model the drop when the support underneath slips away.
const cap=(x,a,b)=>Math.min(b,Math.max(a,x));
const hypot=Math.hypot;
function rng(seed){return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)}
function shuffled(array,random){const a=array.slice();for(let i=a.length-1;i>0;i--){let n=Math.floor(random()*(i+1));[a[i],a[n]]=[a[n],a[i]]}return a}
const itemsCount=[84,90,96,92,99,106,104,112,119];
function scaleOf(id){return [5,6,7,8,9,24,40,61,62,75,76,94].includes(id)?1.22:[0,1,2,3,4,25,26,27,28,11,46,53,55,68,71,73,74,77,84,86,90,96,97,98,101,108,122].includes(id)?1.10:[19,23,39,41,42,43,44,57,58,59,60,63,64,69,70,104,107,111,112,116,118,119,120].includes(id)?.86:1}
// Contact probes use the same projected silhouettes as pointer picking. A handle,
// an open umbrella or the hole in a cushion need not support what appears above it.
function onMaterial(u,x,y){
 const t=u.projection;
 if(!t)return x*x+y*y<u.d*u.d*.18;
 const n=t.side,px=Math.floor(n*.5+u.cs*x+u.sn*y),py=Math.floor(n*.5+u.cs*y-u.sn*x);
 return px>=0&&px<n&&py>=0&&py<n&&t.mask[(py*n+px)*4+3]>100
}
class Pile{
 constructor(el,api){
 const hw=globalThis.navigator;
 this.economy=!!(hw?.deviceMemory&&hw.deviceMemory<=3||hw?.hardwareConcurrency&&hw.hardwareConcurrency<=4);
 this.slow=0;
 this.holes=[];this.c=el;this.ctx=el.getContext('2d');this.api=api;this.units=[];this.pointers=new Map();this.zoom=1;this.panX=0;this.panY=0;this.raf=0;this.focus=-1;
 this.resizeObserver=new ResizeObserver(()=>this.resize());this.resizeObserver.observe(el);
 for(const [ev,method] of [['pointerdown','down'],['pointermove','move'],['pointercancel','cancel'],['pointerup','up'],['lostpointercapture','lost']])el.addEventListener(ev,e=>this[method](e));
 el.oncontextmenu=e=>e.preventDefault();
 }
 start(level,ids,priority,seed,saved,defer=false){
 this.cancel();this.active=0;this.rolling=false;this.carry=0;this.slidingOut=null;this.seed=seed;this.level=level;this.units=[];this.focus=-1;this.zoom=1;this.panX=0;this.panY=0;
 this.count=this.inner?ids.length:itemsCount[level];this.silentMotion=!!globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;this.resize();
 let r=rng(seed),first=!level?priority[0]:-1;
 if(saved){
 this.units=saved.map(([id,x,y,a,sz,rx,ry])=>this.unit(id,x*this.w,y*this.h,a,sz,rx,ry));this.units.forEach(u=>this.limit(u));
 // On the first visit from an older turn, weave the additional belongings
 // through the lower layers. Keep the existing objects in their saved order.
 const present=new Set(saved.map(row=>row[0]));
 const newcomers=ids.filter(id=>!present.has(id));
 if(newcomers.length){
  const cols=Math.max(1,Math.round(Math.sqrt(newcomers.length*this.w/this.h)));
  const rows=Math.ceil(newcomers.length/cols);
  for(const [i,id] of shuffled(newcomers,r).entries()){
   const x=(i%cols+.23+.54*r())/cols,
    row=(Math.floor(i/cols)+.23+.54*r())/rows,
    y=this.blocks.length?.47+.43*row:row;
   const u=this.unit(id,x*this.w,y*this.h,(r()-.5)*1.6,scaleOf(id)*(.89+.2*r()));
   if(this.blocks.length&&this.blocked(u.x,u.y,u.d)){u.x=this.w*(.3+.43*r());u.y=this.h*(.52+.35*r())}
   this.limit(u);this.units.splice(Math.max(0,Math.floor(r()*(this.units.length-5))),0,u)
  }
 }
 }else{
 const n=ids.length,seq=shuffled(ids.filter(id=>id!==first),r);
 if(first!==-1)seq.splice(n-3,0,first);
 const buried=priority.filter((id,i)=>id!==first&&i%4!==0&&seq.includes(id));
 for(let k=0;k<buried.length;k++){let j=seq.indexOf(buried[k]),i=k*2+1;[seq[i],seq[j]]=[seq[j],seq[i]]}
 const w=this.w,h=this.h;
 for(let i=0;i<n;i++){
 let id=seq[i],weight=scaleOf(id)*(.88+.22*r()),diam=weight*this.unitSize;
 let x,y,best=-Infinity;
 // Poisson-like local spacing for objects close in depth. Layers are allowed to overlap freely.
 for(let t=0;t<24;t++){
 let tx=diam*.39+r()*(w-diam*.78),ty=diam*.39+r()*(h-diam*.78),d=40;
 if(this.blocks.length){
  // Heavy lower layers spread over the floor. The crown is pulled
  // towards the centre and small groups lean against the same base.
  const pile=i/n,shrink=1-.15*pile;
  tx=.5*w+(tx-.50*w)*.98*shrink;
  ty=.645*h+(ty-.50*h)*.65*shrink;
  if(i>9&&t%3===0){
   const anchor=this.units[Math.floor(r()*(i-4))];
   const angle=r()*6.283,reach=(anchor.d+diam)*(.11+.14*r());
   tx=anchor.x+reach*Math.cos(angle);ty=anchor.y+reach*Math.sin(angle);
   if(tx<diam*.48||ty<diam*.48||tx>w-diam*.48||ty>h-diam*.48)continue
  }
  if(this.blocked(tx,ty,diam))continue
 }
 if(id===first){tx=w*.59;ty=h*(this.blocks.length?.57:.55)}
 for(let j=i-1;j>=Math.max(0,i-24);j--){
 const a=this.units[j],d2=hypot(a.x-tx,a.y-ty)/((diam+a.d)*.5);
 d=Math.min(d,d2*(1+.019*(i-j)))
 }
 let val=d+r()*.11;
 if(this.blocks.length){
  const edge=hypot((tx/w-.5)*2.3,(ty/h-.663)*3.1);
  val=Math.min(d,.96)+r()*.17-(.095+.19*i/n)*edge;
  if(i>9&&t%3===0)val+=.07
 }
 if(first!==-1&&i>n-3&&hypot(tx-.59*w,ty-.55*h)<.85*this.unitSize)val-=10;
 if(val>best){best=val;x=tx;y=ty}
 }
 const a=(r()-.5)*(i<n*.65?2.04:1.38)*(this.blocks.length?1.38:1);
 const u=this.unit(id,x??w*.52,y??h*.69,id===first?-.16:a,weight);this.limit(u);this.units.push(u)
 }
 for(let k=0;k<buried.length;k+=level>=4?2:3){
 const base=this.get(buried[k]),hat=this.units[n-5-k];
 if(!hat||priority.includes(hat.id))continue;
 const f=r()*6.28;
 hat.x=base.x+Math.cos(f)*base.d*.23;hat.y=base.y+Math.sin(f)*base.d*.24;
 this.limit(hat);
 }
 if(level===0&&first!=null&&first!==-1){
 const base=this.get(first),top=this.units[n-1];
 top.x=base.x+base.d*.50;top.y=base.y-base.d*.35;top.a=.28;this.limit(top);
 }
 if(this.blocks.length&&level===0)this.firstStack(priority);
 }
 this.animating=true;this.prepareTiles=defer;if(!defer)this.paint();
 }
 // A reachable suitcase edge under two loose items makes the mechanic
 // discoverable right away. These are ordinary bodies from this shift.
 firstStack(priority){
  if([75,72,10].some(id=>priority.includes(id)||!this.get(id)))return;
  const D=this.unitSize,side=this.seed===8187||this.seed%2?1:-1;
  const cx=this.w*(side===1?.285:.715),cy=this.h*.773;
  for(const [id,x,y,angle,size] of [[75,0,0,-.16,1.36],[10,-.31,-.5,-.33,1.02],[72,.38,-.29,.15,.94]]){
   const u=this.get(id);
   this.units.splice(this.units.indexOf(u),1);
   u.x=cx+side*D*x;u.y=cy+y*D;u.a=side*angle;
   this.sizeBody(u,size);u.rx=u.restX=-.24;u.ry=u.restY=side*.18;
   this.limit(u);this.units.push(u)
  }
 }
 // Place the first customers' belongings among the top layer. Keep the heap
 // dense, with small overlaps in the second shift, and vary the spots on replay.
 welcome(requests){
  const r=rng(this.seed+3551),front=[];
  for(const id of requests){
   let u=this.get(id);if(!u)continue;
   this.units.splice(this.units.indexOf(u),1);
   u.a=(r()-.5)*.68;u.rx=u.restX=-.23;u.ry=u.restY=(r()-.5)*.5;
   this.sizeBody(u,Math.max(scaleOf(id),1.03));
   let best=-Infinity;
   for(let n=0;n<48;n++){
    const x=n?u.d*.61+r()*Math.max(1,this.w-1.22*u.d):u.x;
    const y=n?u.d*.61+r()*Math.max(1,this.h-1.22*u.d):u.y;
    if(this.blocked(x,y,u.d))continue;
    if(!this.level&&this.blocks.length&&this.get(75)&&hypot(x-this.get(75).x,y-this.get(75).y)<u.d*1.25)continue;
    const gap=Math.min(1.38,...front.map(a=>2*hypot(a.x-x,a.y-y)/(a.d+u.d)));
    const score=gap+r()*.18+(n?0:.14);
    if(score>best){best=score;u.x=x;u.y=y}
   }
   this.limit(u);front.push(u)
  }
  // Keep most of the second shift searchable by silhouette.
  if(this.level===1){
   const edges=this.units.filter(v=>front.every(u=>hypot(u.x-v.x,u.y-v.y)>.37*(u.d+v.d)));
   for(const v of edges.slice(-6)){this.units.splice(this.units.indexOf(v),1);front.push(v)}
  }
  this.units.push(...front)
 }
 unit(id,x,y,a,sz,rx,ry){
 const r=rng(Math.imul(id+7,0x9e3779b1)^(this.seed||0));
 const heavy=[5,6,7,8,9,24,40,75,76,108,122].includes(id);
 const soft=[10,11,12,13,14,36,45,46,47,48,61,62,78,80,81,94,96,97,98,99,100,101,102].includes(id);
 const round=[56,72,104].includes(id),cylinder=[37,69,70,113,116].includes(id);
 const flat=[19,21,23,30,32,39,43,44,57,58,59,63,95,119,121].includes(id);
 const wheels=[53,54,55,90].includes(id),sphere=id===56||id===72;
 const metal=[20,29,41,60,65,67,91,109,118].includes(id);
 const density=heavy?1.66:metal?1.28:round?.6:soft?.54:flat?.64:wheels?.82:1;
 const thickness=flat?.142:heavy?.51:round?.64:cylinder?.4:soft?.36:wheels?.34:.31;
 const grip=round?2.27:soft?11.8:wheels?3.76:cylinder?4.55:heavy?8.4:metal?5.8:6.65;
 const bounce=round?.49:soft?.064:heavy?.105:metal?.19:flat?.085:.225;
 const extra=!flat&&id!==0&&r()<.16;
 if(!Number.isFinite(rx))rx=-.3+(r()-.5)*.37-(extra?.18:0);
 if(!Number.isFinite(ry))ry=(r()<.5?-1:1)*(.1+r()*.45+(extra?.12:0))*(flat?.69:1);
 const rim=round?.442:soft?.387:cylinder?.312:flat?.335:.405;
 return this.sizeBody({id,x,y,a,density,rim,glide:null,thickness,cylinder,fall:null,avalanche:false,freeTime:0,vx:0,vy:0,spin:0,z:0,vz:0,grip,bounce,round,flat,soft,sphere,wheels,heavy,
  rx,ry,restX:rx,restY:ry,ox:0,oy:0,links:[],lag:0,age:0,waiting:false,launch:false,land:-1},sz)
 }
 sizeBody(u,sz){
  u.sz=sz;u.d=this.unitSize*sz;u.radius=u.rim*u.d;
  u.mass=cap(sz*sz*u.density,.4,2.6);return u
 }
 resize(){
 let w=this.c.clientWidth,h=this.c.clientHeight;if(!w||!h)return;
 const oldW=this.w||w,oldH=this.h||h;
 if(this.mix&&(w!==oldW||h!==oldH))this.endMix();
 this.w=w;this.h=h;
 const blocks=this.inner?[]:this.api.obstacles?.(this)||[];
 this.blocks=blocks.map(b=>({l:b.x*w,t:b.y*h,r:(b.x+b.w)*w,b:(b.y+b.h)*h}));
 this.dpr=Math.min(this.lite?1.5:this.economy?1.98:2.65,Math.max(devicePixelRatio||1,1.75),Math.sqrt(2060000/(w*h)),2.65);
 this.c.width=Math.round(w*this.dpr);this.c.height=Math.round(h*this.dpr);
 // Wider default view. All placement and touch calculations share this scale.
 this.unitSize=.89*Math.min(Math.sqrt(w*h*(2.66+.067*(this.level||0))/(this.count||84)),Math.min(w,h)*(this.inner?.46:w>h*1.72?.395:.253));
 if(this.blocks.length)this.unitSize=cap(this.unitSize*.969,Math.min(.166*w,.199*h),Math.min(.182*w,.227*h));
 for(const u of this.units){u.x*=w/oldW;u.y*=h/oldH;u.vx*=w/oldW;u.vy*=h/oldH;u.z*=h/oldH;u.vz*=h/oldH;this.sizeBody(u,u.sz);this.limit(u)}
 if(w!==oldW||h!==oldH){
  this.panX*=w/oldW;this.panY*=h/oldH;
  this.cancel();
  for(const u of this.units)if(u.glide?.slope){
   // Distances and supports belonged to the previous room proportions.
   u.glide.slope=null
  }
 }
 this.frameCamera();this.paint()
 }
 save(){
 const pouring=this.mix?.pour;
 return this.units.map((u,i)=>{
 const p=this.mix?this.mix.seats[i]:u;
 return [u.id,+(p.x/this.w).toFixed(6),+(p.y/this.h).toFixed(6),+(pouring?p.a:u.a).toFixed(4),+u.sz.toFixed(4),+(pouring?u.restX:u.rx).toFixed(4),+(pouring?u.restY:u.ry).toFixed(4)]
 })
 }
 isMixing(){return !!this.mix}
 // Stage the whole payload at once. A save taken mid-flight must contain
 // the same items and landing poses as one taken after the last bounce.
 spill(ids,sourceX,sourceY,featuredId,onDone){
  if(this.mix||!this.w||!this.h||!ids?.length)return false;
  const list=[...new Set(ids)].filter(id=>Number.isInteger(id)&&id>=0&&(typeof LABELS==='undefined'||LABELS[id])&&!this.get(id));
  if(!list.length)return false;
  if(list.includes(featuredId))list.push(list.splice(list.indexOf(featuredId),1)[0]);
  this.cancel();this.focus=-1;
  if(this.zoom!==1)this.camera(1);
  const rect=this.c.getBoundingClientRect();
  const src={x:Number.isFinite(sourceX)?(sourceX-rect.left)*this.w/(rect.width||this.w):this.w*.5,
             y:Number.isFinite(sourceY)?(sourceY-rect.top)*this.h/(rect.height||this.h):0};
  const r=rng(this.seed^Math.imul(list[0]+1,673)^this.units.length);
  // Integrate a short, fixed-step burst once. This also predicts the exact
  // final poses for a save/resize while any of the objects are still airborne.
  const startAt=this.units.length,D=this.unitSize;
  const easy=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rate=90,interval=Math.min(.103,.68/Math.max(1,list.length-1));
  const bodies=this.units.map(u=>{this.still(u);return this.unit(u.id,u.x,u.y,u.a,u.sz,u.rx,u.ry)});
  const dx=this.w*.49-src.x,dy=this.h*.645-src.y,angle=Math.atan2(dy,dx);
  const speed=cap(hypot(dx,dy)/D*2.13,2.65,5.65),phase=r();
  let last=0;
  for(let i=0;i<list.length;i++){
   const id=list[i],goal=id===featuredId,sz=scaleOf(id)*(goal?1.07:.89+.18*r());
   const u=this.unit(id,0,0,(r()-.5)*(goal?.34:1.67),sz,goal?-.23:undefined,goal?-.18:undefined);
   // Each piece clears the lip at its own angle, speed and weight. The first
   // projected center coincides with the aperture, even on the raised side.
   const fan=((i*.618034+phase)%1-.5)*(goal?.83:1.8);
   const dir=angle+fan,force=D*speed*(.78+.45*r())/Math.pow(u.mass,.13);
   u.z=D*(.47+.29*r());
   u.x=src.x+D*(r()-.5)*.29;u.y=src.y+.65*u.z;
   u.vx=Math.cos(dir)*force;u.vy=Math.sin(dir)*force;
   u.vz=D*(1.95+1.53*r())/Math.pow(u.mass,.13);
   u.spin=(r()-.5)*(goal?1.96:7.6)/Math.sqrt(u.mass);
   u.ox=(r()-.5)*3.2;u.oy=(r()-.5)*3.2;
   u.rx-=u.ox*.24;u.ry-=u.oy*.24;
   last=Math.round((i*interval+.014*r())*rate);
   u.lag=last;u.launch=true;bodies.push(u);
   const sprite=this.unit(id,u.x,u.y,u.a,u.sz,u.restX,u.restY);
   sprite.waiting=true;this.units.push(sprite)
  }
  const steps=last+Math.round(1.15*rate),stride=6*bodies.length;
  const poses=easy?null:new Float32Array((steps+1)*stride);
  for(let k=0;k<=steps;k++){
   let at=k*stride;
   for(let i=0;i<bodies.length;i++){
    const p=bodies[i];p.waiting=k<p.lag;
    if(!p.waiting&&!p.launch&&p.land<0&&i>=startAt)p.land=k;
    if(!poses)continue;
    poses[at++]=p.x;poses[at++]=p.y;poses[at++]=p.z;
    poses[at++]=p.a;poses[at++]=p.rx;poses[at++]=p.ry
   }
   if(k<steps)this.integrate(1/rate,bodies,true)
  }
  const seats=bodies.map((p,i)=>{
   this.limit(p);
   const u=this.units[i];u.restX=p.restX;u.restY=p.restY;
   return {x:p.x,y:p.y,a:p.a,lag:p.lag,land:p.land,impact:p.impact,under:p.under}
  });
  this.mix={pour:true,seats,startAt,rate,stride,poses,duration:easy?0:steps/rate,start:performance.now(),onDone,lastSound:-1};
  this.active=0;this.wake();this.api.dirty();return true
 }
 pourFrame(m,t){
  if(t>=m.duration){this.endMix();this.api.dirty();return}
  const k=t*m.rate,j=Math.floor(k),f=k-j,b=m.poses;
  const read=i=>b[i]+(b[i+m.stride]-b[i])*f;
  for(let i=0;i<this.units.length;i++){
   const u=this.units[i],p=m.seats[i],at=j*m.stride+i*6;
   if(k<p.lag)continue;
   u.waiting=false;
   u.x=read(at);u.y=read(at+1);u.z=read(at+2);
   u.a=read(at+3);u.rx=read(at+4);u.ry=read(at+5);
   u.flying=u.z>.02*u.d||Math.abs(u.rx-u.restX)+Math.abs(u.ry-u.restY)>.04;
   u.emerge=i<m.startAt?1:.47+.53*Math.min(1,(k-p.lag)/(.091*m.rate));
   if(p.land>=0&&k>=p.land&&!p.landed){
    p.landed=true;
    if(t-m.lastSound>.104){m.lastSound=t;this.api.spillSound?.(i-m.startAt,u,p.impact,p.under)}
   }
  }
 }
 // A hit on a rounded shoulder redirects part of the vertical velocity
 // sideways. The topmost contacts absorb it first; remaining energy passes
 // through the pile in integrate() as a sequence of glancing collisions.
 strike(u,i,impact,a){
  u.impact=impact/u.d;
  let budget=impact*(u.soft?.33:u.heavy?.68:.57),hits=0;
  for(let j=i-1;j>=0&&hits<2;j--){
   const v=a[j];if(v.waiting||v.launch||v.z>.17*v.d)continue;
   const dx=v.x-u.x,dy=v.y-u.y,q=(u.d+v.d)*.405,dd=dx*dx+dy*dy;
   if(dd>=q*q||dd<.0001)continue;
   const d=Math.sqrt(dd),nx=dx/d,ny=dy/d;
   if(!hits)u.under=v;
   const shove=budget*(v.soft?.64:1)*(1-.54*d/q)/(u.mass+v.mass),kick=shove*u.mass;
   v.vx+=nx*kick;v.vy+=ny*kick;
   u.vx-=nx*shove*v.mass;u.vy-=ny*shove*v.mass;
   v.spin+=cap((nx*u.vy-ny*u.vx)*.32/v.d,-2,2);
   v.vz=Math.max(v.vz,Math.min(v.d*1.05,kick*(v.soft?.09:.34)));
   this.tip(v,nx,ny,Math.min(.86,kick/v.d*.57));
   budget*=v.soft?.19:.44;hits++
  }
  return u.under
 }
 shuffle(){
 if(this.mix||this.units.length<2)return false;
 this.cancel();this.focus=-1;if(this.zoom!==1)this.camera(1);
 const r=Math.random,prev=this.units;this.units=shuffled(prev,r);
 if(prev[prev.length-1]===this.units[prev.length-1])this.units.unshift(this.units.pop());
 const seats=[];
 for(const u of this.units){
 this.still(u);
 let x=u.x,y=u.y,best=-1;
 const x0=u.x,y0=u.y;
 // Spread the new positions within each layer, even if the player
 // had piled everything up in a corner before shuffling.
 for(let j=0;j<16;j++){
 const tx=u.d*.445+(this.w-u.d*.89)*r(),ty=u.d*.445+(this.h-u.d*.89)*r();
 if(this.blocked(tx,ty,u.d))continue;
 let score=Math.min(3,hypot(tx-x0,ty-y0)/u.d);
 for(let k=Math.max(0,seats.length-24);k<seats.length;k++){
 const p=seats[k];score=Math.min(score,hypot(tx-p.x,ty-p.y)/((u.d+p.d)*.5))
 }
 if(score>best){x=tx;y=ty;best=score}
 }
 seats.push({x,y,x0,y0,d:u.d,arc:u.d*(.12+.17*r()),lag:r()*.078})
 }
 this.mix={seats,start:performance.now()};
 this.active=0;this.wake();this.api.dirty();return true
 }
 endMix(){
 if(!this.mix)return;
 const mix=this.mix;
 this.units.forEach((u,i)=>{
  const p=mix.seats[i];u.x=p.x;u.y=p.y;
  if(mix.pour){u.a=p.a;u.waiting=u.flying=false;u.emerge=1}
  this.still(u);this.limit(u)
 });
 this.mix=null;this.active=0;
 if(mix.pour){this.paint();mix.onDone?.()}
 }
 mixFrame(t){
 const elapsed=Math.max(0,(t-this.mix.start)*.001);
  if(this.mix.pour)return this.pourFrame(this.mix,elapsed);
 if(elapsed>=.54){this.endMix();this.api.dirty();return}
 for(let i=0;i<this.units.length;i++){
 const u=this.units[i],p=this.mix.seats[i],f=cap((elapsed-p.lag)/.46,0,1),v=f*f*(3-2*f);
 u.x=p.x0+(p.x-p.x0)*v;u.y=p.y0+(p.y-p.y0)*v;u.z=p.arc*4*f*(1-f);
 }
 }
 still(u){u.glide=null;u.fall=null;u.avalanche=false;u.freeTime=0;u.vz=u.z=u.vx=u.vy=u.spin=u.ox=u.oy=0;u.rx=u.restX;u.ry=u.restY}
 get(id){return this.units.find(u=>u.id===id)}
 // Resolve the union of solids, including corners where two cabinets meet.
 // Test full edges and intersections only when the center is actually inside.
 blocked(x,y,d){
  const q=.23*d;
  for(const b of this.blocks)if(x>b.l-q&&x<b.r+q&&y>b.t-q&&y<b.b+q)return true;
  return false
 }
 limit(u,clearing=false){
 const a=u.d*.445,b=u.d*.445;
 const response=u.round?.57:u.soft?.13:u.heavy?.18:.31;
 if(u.glide){
  const wallX=u.x<a?-u.vx:u.x>this.w-a?u.vx:0;
  const wallY=u.y<b?-u.vy:u.y>this.h-b?u.vy:0;
  const wall=Math.max(wallX,wallY)/u.d;
  if(wall>.82)this.api.settleSound?.(u,wall)
 }
 // Small normal velocities stop against a wall instead of vibrating there.
 if((u.x<a&&u.vx<0)||(u.x>this.w-a&&u.vx>0)){
  u.vx=Math.abs(u.vx)>.13*u.d?-u.vx*response:0;u.vy*=.87;u.spin*=-.37
 }
 if((u.y<b&&u.vy<0)||(u.y>this.h-b&&u.vy>0)){
  u.vy=Math.abs(u.vy)>.13*u.d?-u.vy*response:0;u.vx*=.87;u.spin*=-.37
 }
 u.x=cap(u.x,a,this.w-a);u.y=cap(u.y,b,this.h-b);
 if(!this.blocks.length||!this.blocked(u.x,u.y,u.d))return;
 const q=.23*u.d+.0001,xs=[u.x],ys=[u.y];
 for(const s of this.blocks){xs.push(s.l-q,s.r+q);ys.push(s.t-q,s.b+q)}
 let x=u.x,y=u.y,best=Infinity;
 for(const tx of xs)for(const ty of ys){
  if(tx<a||tx>this.w-a||ty<b||ty>this.h-b)continue;
  const dist=(tx-u.x)**2+(ty-u.y)**2;
  if(dist>=best||this.blocked(tx,ty,u.d))continue;
  x=tx;y=ty;best=dist
 }
 // A piece still passing over a fixture can clear its side gradually.
 if(clearing){
  const f=Math.min(.22,.055*this.unitSize/(hypot(x-u.x,y-u.y)||1));
  u.x+=(x-u.x)*f;u.y+=(y-u.y)*f;return
 }
 if((x-u.x)*u.vx<0){u.vx*=-response;u.vy*=.87;u.spin*=-.37}
 if((y-u.y)*u.vy<0){u.vy*=-response;u.vx*=.87;u.spin*=-.37}
 u.x=x;u.y=y
 }
 renew(from){
  // Integrate the load over the actual alpha silhouettes. A contact near
  // the centre of the footprint carries more weight than a strap or handle.
  const a=this.units,origin=a[from],near=[];
  for(const u of a){
   const k=u.projection?u.projection.side/(u.d*Volume.spread):1;
   u.cs=Math.cos(u.a)*k;u.sn=Math.sin(u.a)*k;
   u.links.length=0;u.loss=0;u.wait=0;u.unseat=0;u.cx=0;u.cy=0;
  }
  for(let i=from+1;i<a.length;i++){
   const u=a[i],d=u.d;
   if((u.x-origin.x)**2+(u.y-origin.y)**2>(3.1*this.unitSize)**2)continue;
   near.length=0;
   let touches=false;
   for(let j=i-1;j>=0;j--){
    const v=a[j],q=(d+v.d)*.61,x=v.x-u.x,y=v.y-u.y;
    if(x*x+y*y>q*q||v.z>.2*d)continue;
    if(v===origin||v.links.length)touches=true;
    near.push({v,x,y,weight:0,mx:0,my:0})
   }
   if(!touches)continue;
   let total=0;
   for(let row=-6;row<=6;row++)for(let col=-6;col<=6;col++){
    const x=col*d*.088,y=row*d*.088;
    if(!onMaterial(u,x,y))continue;
    const w=1.35-.95*Math.min(1,(row*row+col*col)/32);
    total+=w;u.cx+=w*x;u.cy+=w*y;
    for(const link of near){
     if(!onMaterial(link.v,x-link.x,y-link.y))continue;
     link.weight+=w;link.mx+=w*x;link.my+=w*y;break
    }
   }
   if(!total)continue;
   u.cx/=total;u.cy/=total;
   for(const link of near)if(link.weight){
    link.mx/=link.weight;link.my/=link.weight;link.weight/=total;
    u.links.push(link)
   }
  }
 }

 frameCamera(){
 const a=(this.zoom-1)/2;
 this.panX=cap(this.panX,-a*this.w,a*this.w);this.panY=cap(this.panY,-a*this.h,a*this.h);
 if(!this.inner)this.api.camera?.(this)
 }
 camera(z,fx=this.w/2,fy=this.h/2,dx=0,dy=0){
 z=cap(z,1,3);const ratio=z/this.zoom;
 this.panX+=(fx-this.w/2-this.panX)*(1-ratio)+dx;this.panY+=(fy-this.h/2-this.panY)*(1-ratio)+dy;
 this.zoom=z;this.frameCamera();this.api.scale(z);this.refineAt=performance.now()+105;
 this.paint();
 if(this.dirtyTiles&&!this.raf)this.raf=requestAnimationFrame(t=>this.frame(t))
 }
 screen(u){return {x:(u.x-this.w*.5)*this.zoom+this.w*.5+this.panX,y:(u.y-this.h*.5)*this.zoom+this.h*.5+this.panY}}
 world(p){return {x:(p.x-this.w*.5-this.panX)/this.zoom+this.w*.5,y:(p.y-this.h*.5-this.panY)/this.zoom+this.h*.5}}
 global(u){let p=this.screen(u),r=this.c.getBoundingClientRect();return{x:p.x+r.left,y:p.y+r.top-u.z*.65*this.zoom,w:u.d*this.zoom}}
 position(e){const b=this.c.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top}}
 hit(point){
 const opening=this.api.openCentre?.();
 for(let i=this.units.length-1;i>=0;i--){
 const u=this.units[i],dx=point.x-u.x,dy=point.y-u.y+u.z*.65;
 if(!u.projection||Math.abs(dx)>u.d*.87||Math.abs(dy)>u.d*.87)continue;
 // When a hint is active, a tap inside the glow should also work for
 // hollow models such as glasses, headphones and travel pillows.
 if(u.id===this.focus&&dx*dx+dy*dy<=u.d*u.d*.30)return u;
 // In the first two shifts a tap through the opening in the requested
 // headphones or neck pillow counts. An object on top still wins the hit.
 if(u.id===opening&&dx*dx+dy*dy<=u.d*u.d*.049)return u;
 const co=Math.cos(u.a),si=Math.sin(u.a);
 const lx=co*dx+si*dy,ly=co*dy-si*dx;
 if(this.caseId===u.id&&hypot(lx-.29*u.d,ly+.18*u.d)<.16*u.d)return u;
 if(Volume.contains(u.projection,lx,ly,u.d+u.z*.12))return u
 }
 return null
 }
 // Check the alpha mask of a new customer's item. A previous drawer can
 // have covered almost all of it. Let the pieces resting on it slip a little
 // instead of changing the order or taking the player straight to the answer.
 easeBuried(id){
  const u=this.get(id);
  if(!u?.projection||!u.projection.mask||this.focus!==-1||this.grab||this.mix)return;
  let total=0,free=0;
  const c=Math.cos(u.a),s=Math.sin(u.a),top=new Set();
  for(let x=-3;x<=3;x++)for(let y=-3;y<=3;y++){
   const ax=x*.125*u.d,ay=y*.125*u.d;
   if(!Volume.contains(u.projection,ax,ay,u.d))continue;
   total++;
   const v=this.hit({x:u.x+c*ax-s*ay,y:u.y+s*ax+c*ay});
   if(!v||v===u)free++;else top.add(v)
  }
  if(!total||free>=.21*total)return;
  const i=this.units.indexOf(u);
  for(let j=i+1;j<this.units.length;j++){
   const v=this.units[j];
   if(v.z||v.fall||v.waiting||v.glide||v.launch)continue;
   let x=v.x-u.x,y=v.y-u.y;
   if(!top.has(v)&&x*x+y*y>(.45*u.d)**2)continue;
   if(!x&&!y)x=(v.id%2?1:-1);
   if(v.x<.72*v.d)x=Math.abs(x);
   if(v.x>this.w-.72*v.d)x=-Math.abs(x);
   if(v.y>this.h-.72*v.d)y=-Math.abs(y);
   const force=Math.min(3.8,v.grip*.44)*v.d*(this.silentMotion?.42:1)/(hypot(x,y)||1);
   v.vx+=x*force;v.vy+=y*force;
   this.tip(v,v.vx/v.d,v.vy/v.d,.09)
  }
  this.wake()
 }
 // Angular impulse around the local tipping axes. A little of the
 // change is permanent as the item finds a new resting face.
 tip(u,x,y,force){
 if(force<.0001)return;
 const co=Math.cos(u.a),si=Math.sin(u.a);
 const tx=(si*x-co*y)*force,ty=(co*x+si*y)*force;
 const m=u.flat?.67:u.soft?.82:u.heavy?.78:1;
 u.ox=cap(u.ox+tx*11.5*m,-12,12);u.oy=cap(u.oy+ty*11.5*m,-12,12);
 if(!u.sphere){
  u.restX=cap(u.restX+tx*.15*m,-.67,.1);u.restY=u.cylinder?u.restY+ty*.16*m:cap(u.restY+ty*.16*m,-.68,.68)
 }
 }
 loosen(u,dx,dy){
  const idx=this.units.indexOf(u);
  if(idx<0||idx===this.units.length-1)return;
  this.renew(idx);
  u.loss=1;u.unseat=u.d*u.thickness;
  const held=this.grab?.u===u&&this.grab.drag;
  for(let i=idx+1;i<this.units.length;i++){
   const v=this.units[i];
   if(!v.links.length)continue;
   let weight=0,mx=0,my=0,depth=0,delay=0,heldBy=0;
   for(const link of v.links){
    const support=link.v;
    const part=link.weight*support.loss;
    heldBy+=link.weight-part;
    if(part===0)continue;
    weight+=part;
    mx+=(link.mx-v.cx)*part;my+=(link.my-v.cy)*part;
    delay+=part*(support===u?0:support.wait+.041);
    depth+=support.unseat*part;
   }
   if(weight<.029)continue;
   delay/=weight;depth/=weight;mx/=weight;my/=weight;
   // An alternative support breaks the chain. A high stack supported by a
   // single item falls in a short wave, starting with its lowest layer.
   const loss=cap(Math.pow(weight,.61)*1.18/(1+heldBy*.64),.06,1);
   v.loss=loss;v.wait=delay;
   v.unseat=Math.min(.68*v.d,depth*(.21+.79*loss));
   if(v.z>.16*v.d)continue;
   const arm=hypot(mx,my),lever=cap(arm*3.9/v.d,.15,1);
   let nx=mx,ny=my;
   if(arm<.035*v.d){nx=u.x-v.x;ny=u.y-v.y}
   if(hypot(nx,ny)<.001){nx=0;ny=1}
   const len=hypot(nx,ny);nx/=len;ny/=len;
   // Weak, off-centre contacts tip into the gap. A ball overhanging a
   // broad support instead rolls off its exposed side as the support slides.
   const ax=v.x-u.x,ay=v.y-u.y;
   const edge=hypot(ax,ay);
   const downhill=v.round&&edge>.11*v.d&&loss>.36;
   if(downhill){
    nx=ax/edge;ny=ay/edge;
   }
   const carry=held?cap((.12+.32*loss)*(v.soft?1.3:v.round?.42:1),.04,.53):0;
   const fall={origin:u,sx:u.x,sy:u.y,wait:Math.min(.16,delay),held,loss,
    height:v.unseat,lever,nx,ny,dx,dy,carry,
    clear:v.d*(.115+.115*weight),startX:v.x,startY:v.y};
   if(!v.fall||v.fall.loss<loss)v.fall=fall
  }
  this.wake()
 }
 releaseSupport(u,dt){
  const f=u.fall;
  const dragged=f.held&&this.grab?.u===f.origin&&this.grab.drag;
  if(dragged){
   const ax=f.origin.x-f.sx,ay=f.origin.y-f.sy,len=hypot(ax,ay);
   // Load follows a slow tug for a few pixels before the lower object
   // clears the footprint. It must not leap at the first pointer event.
   const amount=f.carry*Math.min(1,f.clear/(len||1));
   u.x=f.startX+ax*amount;u.y=f.startY+ay*amount;
   this.limit(u);
   if(len<f.clear)return false
  }
  if(f.wait>0){f.wait-=dt;return false}
  u.fall=null;
  const {loss,lever,nx,ny,dx,dy}=f;
  const reduced=this.silentMotion?.46:1;
  let h=f.height*reduced;
  const travel=Math.min(1,hypot(f.origin.x-f.sx,f.origin.y-f.sy)/(f.clear||1));
  const pull=f.held?Math.max(travel,.26):1;
  h*=pull;
  const force=cap(Math.sqrt(2*13.9*this.unitSize*h)/u.d,.12,4.3);
  const mass=cap(Math.sqrt(f.origin.mass/u.mass),.72,1.29);
  // Move the local rest plane down by the thickness of the missing
  // support. The projected centre stays fixed until gravity acts.
  const change=Math.max(0,h-u.z);
  u.y+=change*.65;u.z+=change;u.vz=Math.min(0,u.vz)*.25;
  u.glide=null;u.avalanche=true;u.freeTime=0;
  const glide=u.round?.71:u.cylinder?.48:u.wheels?.46:u.soft?.20:u.heavy?.26:u.flat?.29:.34;
  const run=glide*(.58+.46*lever)*force*mass;
  const transfer=f.carry*force*.34;
  u.vx+=u.d*(nx*run+dx*transfer);
  u.vy+=u.d*(ny*run*(u.round?.59:.66)+dy*transfer+force*(u.round?.19:.057));
  const twist=nx*dy-ny*dx;
  u.spin+=cap((twist*.94-nx*.75)*force*lever*(u.heavy?.62:u.round?.38:1),-3.7,3.7);
  this.tip(u,nx+.08*dx,ny+.08*dy,Math.min(1.23,.48*force)*lever*loss**.36);
  this.limit(u);
  return true
 }
 // A low landing transfers momentum at the actual contact, including a
 // sideways impulse to a nearby ball or wheeled toy. Exclude the hand and
 // anything that is still in the air or falling in the same column.
 landOnPile(u,i,a,impact){
  if(impact<u.d*.62)return;
  let best=0,under=null,ax=0,ay=0;
  for(let j=i-1;j>=0;j--){
   const v=a[j];if(v===this.grab?.u||v.fall||v.z>.08*v.d||v.waiting)continue;
   const x=v.x-u.x,y=v.y-u.y,r=(v.d+u.d)*.415,dd=x*x+y*y;
   if(dd>=r*r||dd<.01)continue;
   const d=Math.sqrt(dd),overlap=1-d/r;
   // At a glancing edge the drop becomes a roll. On a flat centred
   // surface the load is absorbed with little lateral movement.
   const score=(.33+.67*overlap)/(1+.035*(i-j-1));
   if(score>best){best=score;under=v;ax=x/d;ay=y/d}
  }
  const v=under;
  if(v){
   const k=(u.soft?.15:u.heavy?.48:.33)*(v.soft?.55:1);
   const speed=impact*k*(.45+best*.71)/(u.mass+v.mass);
   const hit=cap(speed*u.mass,0,v.d*1.85);
   v.vx+=ax*hit;v.vy+=ay*hit;
   v.spin+=cap((ax*u.vy-ay*u.vx)*hit/(v.d*u.d)*.53,-1.6,1.6);
   if(hit>.16*v.d)this.tip(v,ax,ay,cap(hit/v.d*.62,.07,.58));
   const rebound=speed*v.mass*(u.round?1.5:u.soft?.25:.48);
   u.vx-=ax*rebound;u.vy-=ay*rebound
  }
  return v
 }

 extract(id){
 if(this.mix)this.endMix();
 let u=this.get(id);if(!u)return;
 this.loosen(u,0,.12);this.units.splice(this.units.indexOf(u),1);if(this.focus===id)this.focus=-1;this.wake();return u
 }
 add(id,nx=.5,ny=.75){
 if(this.mix)this.endMix();
 let u=this.unit(id,this.w*nx,this.h*ny,(Math.random()-.5)*.7,scaleOf(id));this.limit(u);u.z=u.d*.33;this.tip(u,-.55,.85,.84);u.vx=u.d*(.25-Math.random()*.5);this.units.push(u);this.wake();return u
 }
 pin(id){
 if(this.mix)this.endMix();
 let u=this.get(id);if(!u)return;
 if(u.avalanche){u.y-=u.z*.65;this.still(u);this.limit(u)}
 if(this.zoom>1)this.camera(1);
 this.loosen(u,0,.12);this.units.splice(this.units.indexOf(u),1);this.units.push(u);this.focus=id;u.z=u.d*.18;
 this.wake()
 }
 pausePaint(on){
  this.paused=!!on;
  if(this.paused){
   if(this.raf)cancelAnimationFrame(this.raf);
   this.raf=0;
  }else if(!this.raf&&this.w&&(this.active||this.mix||this.dirtyTiles||this.focus!==-1)){
   this.last=performance.now();
   this.raf=requestAnimationFrame(t=>this.frame(t))
  }
 }
 wake(){
 this.active=this.holes.length?3.1:this.rolling?2.75:1.96;
 if(this.raf||this.paused)return;
 this.last=performance.now();this.raf=requestAnimationFrame(t=>this.frame(t))
 }
 frame(t){
 this.raf=0;if(this.paused)return;const dt=cap((t-this.last)*.001,.001,.067);this.last=t;
 if(this.active&&dt>.003){
  this.slow=cap(this.slow+(dt>.029?1:dt<.021?-.25:0),0,12)
 }
 if(this.mix)this.mixFrame(t);
 else if(this.active>0){
  // Substeps keep impulses and gravity consistent on 30–120 Hz panels.
  const n=Math.ceil(dt*85);let awake=false;
  for(let i=0;i<n;i++)awake=this.step(dt/n);
  this.active=awake?Math.max(0,this.active-dt):0;
  if(!this.active){
   for(const u of this.units){
    if(this.grab?.drag&&(u===this.grab.u||u.fall?.held&&u.fall.origin===this.grab.u))continue;
    this.still(u)
   }
   if(!this.grab)this.api.dirty()
  }
 }
 // Resting hints use a lower frame rate than free motion.
 if(this.mix||this.active>0||this.dirtyTiles||this.focus===-1||t-(this.lastPulse||0)>46){
  this.lastPulse=t;this.paint()
 }
 if(!this.raf&&(this.mix||this.active>0||this.focus!==-1&&!this.silentMotion||this.dirtyTiles))this.raf=requestAnimationFrame(t=>this.frame(t))
 }
 step(dt){
  if(this.holes.length)this.relax(dt);
  if(!this.rolling)return this.integrate(dt,this.units,false)||this.holes.length>0;
  // Fixed substeps keep high-speed contacts in the same order on 30–120 Hz screens.
  this.carry=(this.carry||0)+dt;
  let awake=true;
  const tick=1/180;
  while(this.carry>=tick-1e-9){
   this.carry-=tick;
   awake=this.integrate(tick,this.units,false);
   this.contacts(this.units);
   if(!this.rolling){this.carry=0;break}
  }
  return awake||this.holes.length>0
 }
 integrate(dt,a,raining){
 let awake=false;
 for(let i=0;i<a.length;i++){
  const u=a[i];if(u.waiting||this.grab?.drag&&this.grab.u===u)continue;
  if(!raining&&u.fall){
   awake=true;
   if(!this.releaseSupport(u,dt))continue
  }
  if(u.avalanche)u.freeTime+=dt;
  if(u.glide?.slope)this.slide(u,u.glide.slope,dt);
  if(!(u.z||u.vz||u.vx||u.vy||u.spin||u.ox||u.oy))continue;
  const speed=u.glide?this.unitSize*16:u.launch?this.unitSize*7.5:(u.round?4.25:3.1)*u.d;
  u.vx=cap(u.vx,-speed,speed);u.vy=cap(u.vy,-speed,speed);u.spin=cap(u.spin,-5,5);
  const airborne=u.z>0||u.vz!==0;
  if(airborne){
   const acceleration=this.unitSize*(raining?22.6:u.avalanche?13.9:11.4);
   u.z+=dt*(u.vz-.5*acceleration*dt);u.vz-=acceleration*dt;
   if(u.z<=0){
    const impact=Math.sqrt(Math.max(0,u.vz*u.vz+2*acceleration*u.z));
    let under=null;
    if(u.launch){this.limit(u);under=this.strike(u,i,impact,a);u.launch=false}
    else if(!raining&&(u.avalanche||u.glide)){
     under=this.landOnPile(u,i,a,impact);
     if(impact>u.d*.68)this.api.settleSound?.(u,impact/u.d,under)
    }
    // A ball keeps its energy on a rigid suitcase. A stuffed toy below
    // absorbs much of the drop and arrests rotation at contact.
    const spring=u.bounce*(under?.soft?.31:under?.heavy&&u.sphere?1.13:1);
    u.z=0;u.vz=impact*spring>u.d*.24?impact*spring:0;
    u.ox*=-spring;u.oy*=-spring;
    if(under?.soft){u.vx*=.76;u.vy*=.76;u.spin*=.57}
    const loss=u.glide?(u.round?.98:u.soft?.60:u.heavy?.78:u.wheels?.94:.86):
     u.round?.95:u.soft?.39:u.heavy?.63:u.wheels?.89:.77;
    u.vx*=loss;u.vy*=loss;u.spin*=loss;
    if(!u.round&&impact>u.d*.72)this.tip(u,cap(u.vx/u.d,-2,2),cap(u.vy/u.d,-2,2),.29)
   }
  }
  if(u.launch){
   u.age+=dt;u.rx+=u.ox*dt;u.ry+=u.oy*dt
  }else if(u.ox||u.oy||Math.abs(u.restX-u.rx)>.002||Math.abs(u.restY-u.ry)>.002){
   // Damped tilt relaxes to the new face without frame-rate-dependent overshoot.
   const damping=u.soft?14.4:u.heavy?10.2:8.7,omega=u.soft?11:u.heavy?14:16;
   const cc=Math.cos(omega*dt),sn=Math.sin(omega*dt)/omega,decay=Math.exp(-damping*dt),k=damping*damping+omega*omega;
   const x=u.rx-u.restX,y=u.ry-u.restY;
   u.rx=u.restX+decay*(x*(cc+damping*sn)+u.ox*sn);
   u.ry=u.restY+decay*(y*(cc+damping*sn)+u.oy*sn);
   if(!u.sphere){u.rx=cap(u.rx,-.98,.65);if(!u.cylinder)u.ry=cap(u.ry,-1,1)}
   u.ox=decay*(u.ox*(cc-damping*sn)-x*k*sn);
   u.oy=decay*(u.oy*(cc-damping*sn)-y*k*sn);
   if(Math.abs(x)+Math.abs(y)+Math.abs(u.ox)*.05+Math.abs(u.oy)*.05<.005){u.rx=u.restX;u.ry=u.restY;u.ox=u.oy=0}
  }
  // Cylinders and wheels have much less rolling resistance across the
  // axle than along it. Resolve their speed in local coordinates.
  if(!airborne&&(u.cylinder||u.wheels)){
   const co=Math.cos(u.a),si=Math.sin(u.a);
   const cross=(u.vy*co-u.vx*si)*(1-Math.exp(-dt*(u.wheels?11:5.8)));
   u.vx+=si*cross;u.vy-=co*cross
  }
  const drag=u.glide?(airborne?.55:u.grip*(u.round?.80:u.soft?.91:.78)):
   u.launch?.31:airborne?(u.avalanche?.57:1.9):u.grip;
  const decay=Math.exp(-drag*dt),dist=(1-decay)/drag;
  const dx=u.vx*dist,dy=u.vy*dist;
  this.rollBy(u,dx,dy,airborne);
  u.x+=dx;u.y+=dy;u.a+=u.spin*dt;
  u.vx*=decay;u.vy*=decay;u.spin*=decay*Math.exp(-.82*dt);if(!u.launch||u.age>.08)this.limit(u,u.launch);
  if(u.glide&&!airborne){
   // Rolling resistance has a dry component too. It ends the final slow creep.
   const resistance=(u.round?.68:u.wheels?.83:u.cylinder?.95:u.soft?2.45:1.65)*this.unitSize;
   const scale=Math.max(0,1-resistance*dt/(hypot(u.vx,u.vy)||1));
   u.vx*=scale;u.vy*=scale
  }
  if(!u.glide?.slope&&!u.z&&!u.vz&&!u.ox&&!u.oy&&Math.abs(u.vx)+Math.abs(u.vy)<u.d*.024&&Math.abs(u.spin)<.04){
   this.still(u);continue
  }
  awake=true;
  if(u.launch){
   // Only pieces that have cleared the opening can collide mid-air.
   if(u.age>.105)for(let j=i-1;j>=0;j--){
    const v=a[j];if(!v.launch||v.waiting)continue;
    const dx=v.x-u.x,dy=v.y-u.y,dz=v.z-u.z,q=.33*(u.d+v.d);
    const d2=dx*dx+dy*dy+dz*dz;if(d2>=q*q||d2<.01)continue;
    const d=Math.sqrt(d2),x=dx/d,y=dy/d,z=dz/d;
    const into=x*(u.vx-v.vx)+y*(u.vy-v.vy)+z*(u.vz-v.vz);
    if(into<=0)continue;
    const jn=into*(1+Math.min(u.bounce,v.bounce))/(u.mass+v.mass);
    v.vx+=x*jn*u.mass;v.vy+=y*jn*u.mass;v.vz+=z*jn*u.mass;
    u.vx-=x*jn*v.mass;u.vy-=y*jn*v.mass;u.vz-=z*jn*v.mass;
    u.spin+=cap((x*v.vy-y*v.vx)*.32/u.d,-1.25,1.25)
   }
   continue
  }
  if(u.glide||Math.abs(u.vx)+Math.abs(u.vy)<u.d*.125)continue;
  const range=u.avalanche||u.round||u.wheels?28:18;
  for(let j=Math.max(0,i-range);j<Math.min(a.length,i+range+1);j++){
   const v=a[j];if(i===j||v.waiting||v.launch||v.glide||v===this.grab?.u||v.fall)continue;
   const rx=v.x-u.x,ry=v.y-u.y,q=(u.d+v.d)*.385;
   if(rx*rx+ry*ry>=q*q||Math.abs(u.z-v.z)>.23*q)continue;
   const d=Math.sqrt(rx*rx+ry*ry);if(d<.01)continue;
   // A piece rolling off a support can pass over its projected back
   // face. Only approach the rim of an obstacle at comparable height.
   if(u.avalanche&&d<q*(j<i?.74:.34))continue;
   const x=rx/d,y=ry/d;
   const into=(u.vx-v.vx)*x+(u.vy-v.vy)*y;if(into<=u.d*.042)continue;
   // A glancing collision transfers linear and angular momentum. Projected
   // overlap alone is not a collision when one piece is resting on another.
   const impulse=into*(1+Math.min(u.bounce,v.bounce))*(1-Math.abs(i-j)*.019)*Math.min(1,d/q*1.3)*(u.avalanche&&j<i?.52:1)/(u.mass+v.mass);
   const f=impulse*u.mass;
   v.vx+=f*x;v.vy+=f*y;v.spin+=cap((x*u.vy-y*u.vx)*.16/v.d,-.6,.6);
   u.vx-=x*impulse*v.mass;u.vy-=y*impulse*v.mass;
   if(f>v.d*.20)this.tip(v,x,y,Math.min(.49,f/v.d*.49))
  }
 }
 return awake
 }
 async prepare(progress){
 let start=performance.now();
 for(let i=0;i<this.units.length;i++){
  let u=this.units[i];u.projection=this.project(u,true);
  if(performance.now()-start>(this.economy?13:20)){
   progress((i+1)/this.units.length);
   await new Promise(r=>setTimeout(r,0));start=performance.now()
  }
 }
 this.prepareTiles=false;this.paint();
 }
 project(u,detail){
 // Keep crisp resting meshes. On slower displays only take detail
 // out of moving projections and spend less time on off-centre pieces.
 const side=this.lite?(detail?132:96):detail?(this.economy?176:208):(this.economy?100:this.slow>5?112:134);
 const airborne=u.z>.14*u.d;
 const tile=Volume.tile(u.id,u.rx,u.ry,u.a,side,detail,!airborne,u.projection);
 tile.airborne=airborne;return tile
 }
 paint(){
 const c=this.ctx,sz=this.dpr;if(!sz||this.prepareTiles)return;
 // Nearer (topmost) pieces get first use of this frame's projection budget.
 // Off-camera pieces retain their last projection until brought back into view.
 const cx=this.w*.5-this.panX/this.zoom,cy=this.h*.5-this.panY/this.zoom;
 const bx=this.w*.5/this.zoom,by=this.h*.5/this.zoom;
 const quota=this.economy||this.slow>5?2:3;
 let budget=quota,later=false,started=performance.now();
 for(let i=this.units.length-1;i>=0;i--){
  const u=this.units[i];
  u.skip=u.waiting||(this.grab?.drag&&u===this.grab.u&&(!this.blocks.length||this.grab.outside))||Math.abs(u.x-cx)>bx+u.d*1.07||Math.abs(u.y-cy)>by+u.d*1.32;
  if(u.skip)continue;
  let tile=u.projection;
  if(!tile){u.projection=this.project(u,!u.flying);continue}
  if(this.mix&&!this.mix.pour)continue;
  const moving=!!(u===this.grab?.u||u.z||u.flying||u.ox||u.oy||Math.abs(u.spin)>.18||((u.round||u.cylinder)&&Math.abs(u.vx)+Math.abs(u.vy)>u.d*.1));
  const dirty=tile.airborne!==(u.z>.14*u.d)||Math.abs(tile.x-u.rx)+Math.abs(tile.y-u.ry)>(moving?(u.round?.039:.064):.018)||Math.abs(tile.a-u.a)>.151;
  if(!dirty&&(moving||tile.detail))continue;
  if(u!==this.grab?.u&&(budget<=0||(budget<quota&&performance.now()-started>(this.economy?4.7:6.5)))){later=true;continue}
  u.projection=this.project(u,!moving);budget--
 }
 // Magnify the frontmost visible meshes from the geometry itself. Restrict
 // refinement to one per frame, and keep picking on the standard mask.
 let slots=!this.lite&&this.zoom>1.43?(this.economy?9:24):0;
 let refine=!later&&!this.mix&&!this.grab&&!this.pointers.size&&performance.now()>=(this.refineAt||0);
 for(let j=this.units.length-1;j>=0;j--){
  const u=this.units[j],tile=u.projection;
  if(!tile)continue;
  if(!slots||u.skip||!tile.detail){tile.hd=null;continue}
  slots--;
  if(tile.hd)continue;
  if(!refine){later=!this.grab&&!this.pointers.size||later;continue}
  const hi=Volume.tile(u.id,tile.x,tile.y,tile.a,324,true,true);
  tile.hd=hi.canvas;refine=false
 }
 c.setTransform(sz,0,0,sz,0,0);c.clearRect(0,0,this.w,this.h);
 c.translate(this.panX+this.w*.5,this.panY+this.h*.5);c.scale(this.zoom,this.zoom);c.translate(-this.w*.5,-this.h*.5);
 for(const u of this.units){
  if(u.skip)continue;
  const tile=u.projection;
  // Fade the contact shadow out from under the lip as support gives way.
  const slope=u.glide?.slope;
  const visibleHeight=slope?u.z*cap((slope.t/slope.time-.46)*2.75,0,1):u.z;
  let size=u.d*Volume.spread+visibleHeight*.17;
  if(u.flying)size*=u.emerge;
  c.save();c.translate(u.x,u.y);
  if(u.z>0){
   const height=cap(visibleHeight/u.d,0,1.25);
   const fade=Math.min(1,height*9)/(1+.86*height);
   c.fillStyle='#3e2540';
   for(let j=0;j<3;j++){
    c.globalAlpha=fade*(.128-.03*j);
    const penumbra=(.28+.058*j+.1*height)*u.d;
    c.beginPath();c.ellipse(height*.16*u.d,(.09+.08*height)*u.d,penumbra,.72*penumbra,0,0,Math.PI*2);c.fill()
   }
   c.globalAlpha=1;c.translate(0,-u.z*.65)
  }
 if(u.id===this.focus){
 let phase=this.silentMotion?.5:.5+.5*Math.sin(performance.now()*.007);
 c.strokeStyle='rgba(255,251,182,.98)';c.shadowColor='#f9ae10';c.shadowBlur=15;c.lineWidth=3;
 c.beginPath();c.arc(0,0,(.56+.055*phase)*u.d,0,Math.PI*2);c.stroke();size*=1+.075*phase;c.shadowColor='#fff993';c.shadowBlur=18
 }
 c.rotate(u.a);c.drawImage(tile.hd||tile.canvas,-size/2,-size/2,size,size);
 if(this.caseId===u.id){
  const q=u.d*.13;
  c.translate(.29*u.d,-.18*u.d);c.rotate(-.18);
  c.beginPath();c.arc(0,0,q*1.12,0,2*Math.PI);
  c.fillStyle='#ffcf5c';c.fill();c.strokeStyle='#723910';c.lineWidth=q*.16;c.stroke();
  c.lineCap='round';c.lineWidth=q*.25;c.beginPath();
  c.moveTo(-q*.45,q*.21);c.lineTo(0,-q*.28);c.lineTo(q*.45,q*.21);c.stroke()
 }
 c.restore()
 }
 // Two short highlights trace the sides of the fingertip. The exposed
 // centre stays clear, even on the narrow cover display.
 const palm=this.grab?.palm;
 if(palm&&!this.silentMotion){
  c.save();c.translate(palm.x,palm.y);c.rotate(palm.angle);
  c.lineCap='round';c.strokeStyle='rgba(255,251,203,.78)';
  c.lineWidth=1.75/this.zoom;c.shadowBlur=3;c.shadowColor='#753918';
  for(const dir of [-1,1]){
   c.beginPath();c.arc(0,0,palm.r*.75,dir*1.55-.44,dir*1.55+.44);c.stroke()
  }
  c.restore()
 }
 this.dirtyTiles=later
 }
 // Sample browser timestamps rather than frame times. On mobile, one pointermove
 // can include a frame's worth of input, and the last position can arrive on up.
 trace(g,e){
  const samples=g.trace;
  const add=p=>{
   const t=Number.isFinite(p.timeStamp)?p.timeStamp:performance.now();
   const a=samples[samples.length-1];
   if(a&&t<a.t)return;
   if(a&&a.x===p.clientX&&a.y===p.clientY)return;
   if(a&&a.t===t)samples.pop();
   samples.push({t,x:p.clientX,y:p.clientY});
   while(samples.length>2&&samples[1].t<t-82)samples.shift()
  };
  for(const p of e.getCoalescedEvents?.()||[])add(p);
  add(e)
 }
 releaseSpeed(g,e){
  const a=g.trace,b=a[a.length-1];
  if(a.length<2)return [0,0];
  const now=Number.isFinite(e.timeStamp)?e.timeStamp:performance.now();
  // A deliberate stop followed by a lift means "place it here".
  const idle=Math.max(0,now-b.t);
  if(idle>=82)return [0,0];
  const fade=1-cap((idle-22)/60,0,1);
  // A deliberate hook at the end of a stroke should leave in the new
  // direction. Require several pixels before treating a reversal as a turn.
  let first=0;
  for(let i=a.length-2;i>0&&b.t-a[i].t<55;i--){
   const x=b.x-a[i].x,y=b.y-a[i].y,len=hypot(x,y);
   if(len<9)continue;
   const dx=a[i].x-a[i-1].x,dy=a[i].y-a[i-1].y;
   if(x*dx+y*dy<-.44*len*hypot(dx,dy)){first=i;break}
  }
  let vx=0,vy=0;
  // Two trailing windows keep the last turn responsive without amplifying
  // the one-pixel jitter common just before a touch contact disappears.
  for(const [span,k] of [[56,.46],[26,.54]]){
   let i=a.length-2;
   while(i>first&&a[i].t>b.t-span)i--;
   const p=a[i],q=a[i+1];
   const f=cap((b.t-span-p.t)/Math.max(.01,q.t-p.t),0,1);
   const dt=Math.max(10,Math.min(span,b.t-p.t));
   const factor=1000*k/dt;
   vx+=(b.x-p.x-f*(q.x-p.x))*factor;
   vy+=(b.y-p.y-f*(q.y-p.y))*factor
  }
  return [vx*fade/this.zoom,vy*fade/this.zoom]
 }
 // World-space fingertip velocity in CSS pixels/second. The soft knee keeps
 // long, fast strokes useful while bounding the travel of a one-frame flick.
 toss(u,vx,vy,dx=0,dy=0){
  const D=this.unitSize,speed=hypot(vx,vy),rate=speed/D;
  if(rate<=1.25)return false;
  const roll=u.round||u.wheels||u.cylinder;
  const power=cap((rate-1.25)/10,0,1);
  const transfer=(u.round?1.06:u.soft?.89:.96)/Math.pow(u.mass,.21);
  const launch=12*D*Math.tanh((rate-1.25)/12)*transfer*(this.silentMotion?.5:1);
  const x=vx/speed,y=vy/speed;
  u.vx=x*launch;u.vy=y*launch;
  u.glide={contacts:new Set(),hand:true};
  u.avalanche=false;u.freeTime=0;
  // Hard flicks briefly skim the pile, while a careful placement sinks
  // straight onto it. Never add a jump when sliding a bottom piece out.
  u.vz=u.z>0?D*(.72*power-.23):0;
  const eccentric=cap((x*dy-y*dx)/u.d,-.52,.52);
  u.spin=cap((eccentric*1.32+x*(u.sphere?.06:.20))*launch/u.d,-5.2,5.2);
  this.tip(u,x,y,(roll?.17:.38)*power);
  this.rolling=true;
  return true
 }
 // A shallow, projected pile is not a solid wall. Strike the leading visible
 // rim of a neighbour once, then allow the bodies to slide past one another.
 // A new collision needs separation first. Sweeping in small steps also lets
 // a second and third toy inherit the impulse in the same display frame.
 shielded(a,j,u,v,x,y){
  const px=v.x-x*v.radius*.62,py=v.y-y*v.radius*.62;
  for(let k=a.length-1;k>j;k--){
   const top=a[k];
   if(top===u||top===this.grab?.u||top.waiting||top.z>top.d*.25)continue;
   const dx=top.x-px,dy=top.y-py;
   if(dx*dx+dy*dy<top.radius*top.radius*.84)return true
  }
  return false
 }
 contacts(a){
  let active=false;
  const D=this.unitSize;
  for(let i=a.length-1;i>=0;i--){
   const u=a[i],g=u.glide;
   if(!g)continue;
   active=true;
   if(u===this.grab?.u||u.fall)continue;
   const speed=hypot(u.vx,u.vy);
   if(speed<.16*D)continue;
   let best=0,other=null,nx=0,ny=0,closing=0,engage=0;
   for(let j=a.length-1;j>=0;j--){
    const v=a[j];
    if(u===v||v.waiting||v.launch||v.fall||v===this.grab?.u)continue;
    const rx=v.x-u.x,ry=v.y-u.y;
    const r=u.radius+v.radius,dd=rx*rx+ry*ry;
    if(dd>r*r){
     if(dd>r*r*1.13&&g.contacts.size&&g.contacts.delete(v))v.glide?.contacts.delete(u);
     continue
    }
    if(g.contacts.has(v)||v.glide?.contacts.has(u)||dd<.001)continue;
    // A top piece clears the support under it before colliding with its rim.
    if(g.slope&&j<i&&g.slope.t<.12)continue;
    const dz=Math.abs(u.z-v.z);
    if(dz>r*.42)continue;
    const d=Math.sqrt(dd),frac=d/r;
    // Objects under the centre already carried the load before the flick.
    if(frac<.55)continue;
    const x=rx/d,y=ry/d;
    const toward=x*u.vx+y*u.vy,into=toward-x*v.vx-y*v.vy;
    if(into<D*.11||toward<=0)continue;
    // A toy sliding along the top cannot hit a watch under a suitcase.
    // Check the contact point against the higher layers before the impulse.
    if(g.hand&&this.shielded(a,j,u,v,x,y))continue;
    const strength=cap((frac-.5)*2.35,.16,1)*(1-(g.hand?1.76:.97)*dz/r);
    const score=into*strength/(1+.019*(a.length-1-j));
    if(score>best){best=score;other=v;nx=x;ny=y;closing=into;engage=strength}
   }
   if(!other)continue;
   const v=other;
   g.contacts.add(v);
   const sideways=nx*(u.vy-v.vy)-ny*(u.vx-v.vx);
   const restitution=Math.sqrt(u.bounce*v.bounce);
   // A rigid case ploughs through light clutter. A soft contact
   // dissipates energy instead of sending the next piece ricocheting.
   const drive=u.heavy&&v.mass<u.mass*.6?Math.min(1,engage*1.25):engage;
   const J=closing*(1+restitution)*drive/(1/u.mass+1/v.mass);
   const tangent=cap(sideways*.095/(1/u.mass+1/v.mass),-.20*J,.20*J);
   const fx=nx*J-ny*tangent,fy=ny*J+nx*tangent;
   v.vx+=fx/v.mass;v.vy+=fy/v.mass;
   u.vx-=fx/u.mass;u.vy-=fy/u.mass;
   const hit=J/v.mass;
   if(hit>.12*D){
    if(!v.glide)v.glide={contacts:new Set()};
    v.glide.contacts.add(u);
    const turn=cap(sideways/(speed+.01),-1,1);
    v.spin+=cap((-.72*turn+.12*nx)*hit/v.d,-3.6,3.6);
    u.spin-=cap(.58*turn*J/(u.d*u.mass),-2.6,2.6);
    this.tip(v,nx,ny,cap(.18*hit/v.d,.04,.78));
    if(hit>.49*D)this.api.settleSound?.(u,Math.min(closing/D*drive,5),v)
   }
  }
  // A short flick can leave a lower object still partly buried on release.
  // Change its drawing layer only once it clears the stack, between steps.
  const base=this.slidingOut;
  if(base){
   const v=base.u;
   if(!v.glide||!a.includes(v))this.slidingOut=null;
   else if(hypot(v.x-base.x,v.y-base.y)>.75*v.d){
    a.splice(a.indexOf(v),1);a.push(v);this.slidingOut=null
   }
  }
  this.rolling=active
 }
 rollBy(u,dx,dy,airborne){
  if(u.cylinder&&!airborne){
   const turn=(Math.cos(u.a)*dx+Math.sin(u.a)*dy)*3.45/u.d;
   u.restY+=turn;u.ry+=turn
  }
  if(u.round){
   // Rolling arc length equals the distance traveled on the counter.
   const co=Math.cos(u.a),si=Math.sin(u.a),r=(airborne?.85:2)/u.d;
   const x=(si*dx-co*dy)*r,y=(co*dx+si*dy)*r;
   if(u.sphere){u.restX+=x;u.rx+=x;u.restY+=y;u.ry+=y}
   else{u.restX=cap(u.restX+x,-.75,.31);u.restY=cap(u.restY+y,-.82,.82);u.rx+=x;u.ry+=y}
  }
 }
 // The hand can expose a lower layer anywhere along a curved stroke. Keep
 // a short-lived sample of the disturbed surface, not a target for each toy.
 leaveGap(g,x,y,work){
  const D=this.unitSize;
  g.work=(g.work||0)+work;
  if(g.work<.26*D)return;
  const last=g.lastGap;
  if(last&&(last.x-x)**2+(last.y-y)**2<(.41*D)**2)return;
  const holes=this.holes;
  // Don't stack up multiple releases when rubbing the same spot.
  for(let j=holes.length-1;j>=0;j--){
   const h=holes[j];
   if((h.x-x)**2+(h.y-y)**2<(.34*D)**2)holes.splice(j,1)
  }
  const order=g.order=(g.order||0)+1;
  const phase=(order*.618+this.seed*.0163)%1;
  const gap={x,y,delay:.282+.225*phase,work:Math.min(1,g.work/D)};
  holes.push(gap);if(holes.length>40)holes.shift();
  g.work=0;g.lastGap=gap
 }
 // Compare support on the rim with the actual height in the opening.
 // Recheck only when the finger has cleared the area. A second pass,
 // a returning ball or a fresh delivery may already have filled it.
 shed(h){
  const a=this.units,D=this.unitSize;
  const x=h.x,y=h.y;
  let best=0,chosen=null;
  if(this.blocked(x,y,.55*D))return false;
  for(const u of a){
   if(u.waiting)continue;
   const dx=x-u.x,dy=y-(u.y-.65*u.z);
   if(dx*dx+dy*dy<(u.radius*.78)**2)return false;
   const s=u.glide?.slope;
   if(s&&(s.x-x)**2+(s.y-y)**2<(.72*D)**2)return false
  }
  for(let i=a.length-1;i>0;i--){
   const u=a[i];
   if(u.waiting||u.launch||u.fall||u.z||u.vz||u.avalanche||u.id===this.focus||u===this.grab?.u)continue;
   const dx=x-u.x,dy=y-u.y,dist=hypot(dx,dy);
   const roll=u.round||u.cylinder||u.wheels;
   if(dist<u.radius*.75||dist>u.radius+D*(roll?1.12:.96))continue;
   const nx=dx/dist,ny=dy/dist;
   if(ny<-.47&&!roll)continue;
   const away=-(nx*u.vx+ny*u.vy);
   if(away>D*.86)continue;
   // Measure the load below the centre and its bias toward the uphill
   // side. A buried item cannot roll through the visible layer above it.
   let height=0,arm=0,side=0,weight=0,exposed=1;
   for(let j=a.length-1;j>=0;j--){
    if(j===i)continue;
    const v=a[j];if(v.waiting||v.launch||v.z>.16*D)continue;
    const rx=u.x-v.x,ry=u.y-v.y,r=u.radius+v.radius;
    const dd=rx*rx+ry*ry;
    if(dd>=r*r)continue;
    if(j>i){
     if(dd<(v.radius*.95)**2)exposed*=.21;
     else if(dd<(r*.78)**2)exposed*=.77;
     continue
    }
    const w=1-Math.sqrt(dd)/r;
    height+=v.thickness*v.d*w;
    weight+=w;arm+=(rx*nx+ry*ny)*w/r;side+=(rx*ny-ry*nx)*w/r
   }
   if(height<.08*D||exposed<.18)continue;
   const bank=cap(arm/(weight||1),-.52,.52);
   const slope=cap(height/D,.08,.68);
   const mobility=u.round?1.86:roll?1.37:u.heavy?.77:u.soft?.84:1;
   const drive=(.52+slope+bank*.72)*(.82+.46*ny)*exposed*mobility;
   const score=drive/(.61+dist/D);
   if(score<.31||score<=best)continue;
   // A centred support gives no yaw. A corner catching on one side
   // starts the turn in the direction of the overhang.
   const torque=cap(2.3*side/weight+.30*(nx*u.vy-ny*u.vx)/D,-1,1);
   best=score;chosen={u,nx,ny,dist,slope,bank,torque}
  }
  if(!chosen)return false;
  const {u,nx,ny,dist,slope,bank,torque}=chosen;
  const roll=u.round||u.wheels||u.cylinder;
  // The same slope yields a roll, a skid, or a short soft landing.
  // Resolve the vertical fall separately from the downhill acceleration.
  const depth=Math.min(.64*u.d,slope*D,.71*dist,Math.max(0,(this.h-.45*u.d-u.y)*1.5));
  const reduced=this.silentMotion?.49:1;
  const drop=depth*cap(.52+.48*ny,.12,1)*reduced;
  const speed=Math.sqrt(2*13.9*D*depth)*cap(.86+.35*bank,.65,1);
  const run=Math.min(speed,dist*3.05)*(u.round?.92:roll?.86:u.soft?.61:u.heavy?.65:.75);
  const time=.152+.041*Math.sqrt(u.mass)+.04*(1-h.work);
  // Wider bases briefly rock on the remaining edge. With most of the
  // load behind the centre, or existing downhill velocity, release sooner.
  const support=cap(.64-bank-.32*slope-.22*run/D,0,1);
  const rock=this.silentMotion?0:(roll?.02:u.flat?.125:u.heavy?.108:.073)+support*.079;
  u.glide={contacts:new Set(),hand:true,slope:{x,y,nx,ny,drop,time,t:0,rock,force:run*reduced/time,torque}};
  u.avalanche=true;u.freeTime=0;
  this.tip(u,nx,ny,(roll?.18:.44)*reduced);
  this.rolling=true;
  return true
 }
 relax(dt){
  const palm=this.grab?.palm;
  for(let i=this.holes.length-1;i>=0;i--){
   const h=this.holes[i];
   if(palm&&hypot(palm.x-h.x,palm.y-h.y)<palm.r+this.unitSize*.54){
    h.delay=Math.max(h.delay,.19);continue
   }
   h.delay-=dt;
   if(h.delay>0)continue;
   this.holes.splice(i,1);
   if(!this.shed(h))continue;
   // Neighbours lose their footing in succession, never as a solid row.
   for(const v of this.holes){
    const d=hypot(v.x-h.x,v.y-h.y);
    if(d<this.unitSize*1.47)v.delay=Math.max(v.delay,.115)
   }
  }
 }
 slide(u,s,dt){
  // While the centre is tipping over the lip the item accelerates.
  // After losing contact it travels with its own momentum and gravity.
  if(s.rock>0){
   s.rock-=dt;
   if(s.rock>0)return;
   // Another rolling object may have filled this gap while we were
   // balancing. Settle back on the rim if that happened.
   const full=this.units.some(v=>v!==u&&!v.waiting&&v.z<v.d*.15&&
    (v.x-s.x)**2+(v.y-s.y)**2<(v.radius*.78)**2);
   if(full){u.glide.slope=null;u.avalanche=false;return}
   this.tip(u,s.nx,s.ny,u.round?.09:.27)
  }
  const t=s.t/s.time;s.t+=dt;
  const dv=dt*s.force*(.58+.84*t);
  u.vx+=s.nx*dv;u.vy+=s.ny*dv;
  u.spin+=dv/u.d*s.torque*(u.heavy?.4:u.round?.17:.82);
  if(t>=.46&&s.drop>0){
   // Lowering the plane preserves the projected centre on this frame.
   u.y+=s.drop*.65;u.z+=s.drop;s.drop=0
  }
  if(s.t>=s.time)u.glide.slope=null
 }
 // Move a rounded fingertip along the actual path, including intermediate
 // samples that the browser batched together on a fast stroke.
 sweep(g,e,p){
  const rect=this.c.getBoundingClientRect();
  const follow=(x,y,time)=>{
   const dt=cap(time-g.sampleTime,2,95);
   const last=this.world({x:g.x,y:g.y}),next=this.world({x,y});
   const dx=next.x-last.x,dy=next.y-last.y,length=hypot(dx,dy);
   if(length<.08)return;
   const D=this.unitSize;
   const speed=Math.min(18,length*1000/(dt*D));
   const gain=1-Math.exp(-dt/24);
   g.rate+=(speed-g.rate)*gain;
   const nx=dx/length,ny=dy/length;
   const n=Math.min(85,Math.max(1,Math.ceil(length/(D*.107))));
   const step=length/n;
   const radius=D*(this.inner?.48:.59)/Math.pow(this.zoom,.62);
   for(let k=1;k<=n;k++){
    const x=last.x+k*dx/n,y=last.y+k*dy/n;
    if(x<0||x>this.w||y<0||y>this.h||this.blocked(x,y,0))continue;
    g.travel+=step;
    const pressure=cap(.34+g.travel/(D*.89),.34,1);
    const work=this.rake(x,y,nx,ny,step,radius,pressure,g.rate);
    this.leaveGap(g,x,y,work)
   }
   g.x=x;g.y=y;g.sampleTime=time;
   g.palm={x:next.x,y:next.y,r:radius,angle:Math.atan2(dy,dx)}
  };
  for(const ev of e.getCoalescedEvents?.()||[]){
   if(ev.timeStamp>g.sampleTime)follow(ev.clientX-rect.left,ev.clientY-rect.top,ev.timeStamp)
  }
  follow(p.x,p.y,Number.isFinite(e.timeStamp)?e.timeStamp:performance.now());
  this.wake()
 }
 // Keep the displacement in world space. Pressure separates the two banks
 // of the path while friction carries a smaller part of the stroke forward.
 rake(x,y,nx,ny,step,radius,pressure,rate){
  const a=this.units,D=this.unitSize;
  const quick=cap(rate/13,0,1);let work=0;
  for(let i=a.length-1;i>=0;i--){
   const v=a[i];
   if(v.waiting||v.launch||v.fall||v.z>.27*v.d)continue;
   const rx=v.x-x,ry=v.y-y;
   const reach=v.radius+radius*(.79+.21*pressure+.10*quick);
   const sq=rx*rx+ry*ry;
   if(sq>reach*reach)continue;
   const ahead=nx*rx+ny*ry,lateral=nx*ry-ny*rx;
   if(ahead<-.64*reach)continue;
   // Lower layers resist the first pass. Test a point on the near side of
   // each piece so a visible edge is enough to move a partially buried one.
   const d=Math.sqrt(sq),edge=Math.min(.46,.52*v.radius/(d||1));
   const px=v.x-rx*edge,py=v.y-ry*edge;
   let exposure=1;
   for(let j=a.length-1;j>i;j--){
    const other=a[j];if(other.waiting||other.z>other.d*.28)continue;
    const ox=other.x-px,oy=other.y-py,r=other.radius;
    if(ox*ox+oy*oy>r*r)continue;
    exposure*=.32;
    if(exposure<.11)break
   }
   if(exposure<.11)continue;
   const weight=cap(1/Math.sqrt(v.mass),.62,1.19);
   const ride=cap(.78+ahead/reach,.12,1);
   const depth=reach-d;
   const force=pressure*weight*exposure*ride;
   const travel=Math.min(depth*1.15,step*1.32)*force;
   if(travel<.006)continue;
   let side=Math.sign(lateral);
   if(Math.abs(lateral)<.04*D)side=((v.id&1)?1:-1);
   const forward=cap(.28+.51*ahead/reach,.07,.72);
   const sideways=side*Math.sqrt(1-forward*forward);
   const ux=nx*forward-ny*sideways,uy=ny*forward+nx*sideways;
   const ox=v.x,oy=v.y;
   v.x+=travel*ux;v.y+=travel*uy;
   const reduced=this.silentMotion?.42:1;
   const impulse=travel*(1.05+quick*6.15)*reduced;
   const capSpeed=D*(.57+3.8*quick)*weight*reduced;
   const kick=Math.max(0,Math.min(impulse,capSpeed-v.vx*ux-v.vy*uy));
   v.vx+=kick*ux;v.vy+=kick*uy;
   v.spin=cap(v.spin-side*kick*(v.soft?.42:.8)/v.d,-3.5,3.5);
   if(v.glide?.slope){v.glide.slope=null;v.avalanche=false}
   if(!v.glide)v.glide={contacts:new Set(),hand:true};
   this.rolling=true;
   this.limit(v);
   const mx=v.x-ox,my=v.y-oy;
   const shift=hypot(mx,my)/v.d;
   if(!shift)continue;
   work+=shift*v.d;
   v.a-=side*shift*(v.sphere?.07:v.heavy?.23:.39);
   this.rollBy(v,mx,my,false);
   this.tip(v,ux,uy,Math.min(.18,shift*(.68+.88*quick)*reduced))
  }
  return work
 }
 down(e){
 if(this.mix||!this.api.canPlay()||e.button>0)return;
 e.preventDefault();this.c.setPointerCapture(e.pointerId);
 const raw=this.position(e);this.pointers.set(e.pointerId,raw);
 if(this.pointers.size>1){this.clearGrab();this.lastPinch=this.pinch();return}
 this.api.track?.(raw.x/this.w,raw.y/this.h,true);
 const pos=this.world(raw);
 let u=this.hit(pos);
 const fixture=!u&&!!this.api.fixture?.(this,pos);
 const byHand=!!this.api.hand?.();
 const canSweep=!fixture&&(byHand||(!u&&this.zoom<=1.01));
 // Make narrow straps easier to grab in empty gaps, never through another object.
 if(!u&&!fixture)for(let r=2;r<=6&&!u;r+=2){
  for(let i=0;i<8&&!u;i++){
   const a=i*Math.PI/4;
   u=this.hit({x:pos.x+r*Math.cos(a)/this.zoom,y:pos.y+r*Math.sin(a)/this.zoom})
  }
 }
 this.grab={p:e.pointerId,raw,point:pos,trace:[],canSweep,rate:0,travel:0,
  sampleTime:Number.isFinite(e.timeStamp)?e.timeStamp:performance.now(),u,x:raw.x,y:raw.y,t:performance.now(),dx:0,dy:0,drag:false,vx:0,vy:0};
 if(u){
 this.trace(this.grab,e);
 // Catch a toy in motion so the next movement starts under this finger.
 if(u.glide||u.avalanche||u.fall||u.vx||u.vy||u.z||u.vz||u.spin||u.ox||u.oy){
  u.y-=u.z*.65;this.still(u);this.limit(u)
 }
 if(this.slidingOut?.u===u)this.slidingOut=null
 this.api.select(u,this.global(u));
 this.hold=setTimeout(()=>{if(this.grab&&!this.grab.drag){this.api.inspect(u,this.global(u));this.grab.long=true}},430)
 }
 }
 pinch(){
 let [a,b]=this.pointers.values();if(!a||!b)return null;
 return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(2,hypot(a.x-b.x,a.y-b.y))}
 }
 move(e){
 if(!this.pointers.has(e.pointerId))return;
 const p=this.position(e);this.pointers.set(e.pointerId,p);
 if(this.pointers.size>1){let last=this.lastPinch,n=this.pinch();if(last)this.camera(this.zoom*n.d/last.d,last.x,last.y,n.x-last.x,n.y-last.y);this.lastPinch=n;return}
 let g=this.grab;if(!g||g.p!==e.pointerId)return;
 this.api.track?.(p.x/this.w,p.y/this.h,true);
 if(g.sweeping){this.sweep(g,e,p);return}
 if(g.u)this.trace(g,e);
 const u=g.u,dx=p.x-g.raw.x,dy=p.y-g.raw.y,len=hypot(dx,dy);
 if(!g.drag&&len<(e.pointerType==='touch'?8:6))return;
 if(!g.drag){
 clearTimeout(this.hold);g.drag=true;this.api.clear();
 if(g.canSweep&&!g.long){
  // Once the stroke is recognized, never carry an item to a drop target.
  g.u=null;g.sweeping=true;
  this.sweep(g,e,p);return
 }
 if(u){
 this.loosen(u,dx/len,dy/len);this.focus=-1;
 // Keep the selected object underneath the things it is supporting until
 // the pull clears their edge. The hand only takes the top layer afterwards.
 g.startX=u.x;g.startY=u.y;g.under=this.blocks.length&&this.units.some(v=>v.fall?.origin===u);
 if(!g.under){this.units.splice(this.units.indexOf(u),1);this.units.push(u)}
 g.dx=u.x-g.point.x;g.dy=u.y-u.z*.65-g.point.y;
 this.still(u);this.api.lift(u,this.global(u),g.long);
 }
 }
 const t=performance.now(),dt=cap(t-g.t,4,66);
 if(u){
 const local=this.world(p);
 const ox=u.x,oy=u.y;
 u.x=local.x+g.dx;u.y=local.y+g.dy;this.limit(u);
 if(this.blocks.length){
  const reach=hypot(u.x-g.startX,u.y-g.startY)/u.d;
  g.outside=p.y<0||p.y>this.h||p.x<0||p.x>this.w;
  if(g.under&&(reach>.75||g.outside)){
   this.units.splice(this.units.indexOf(u),1);this.units.push(u);g.under=false
  }
  const elevation=g.under?0:.21*u.d;
  u.z+=(elevation-u.z)*(1-Math.exp(-dt*.024))
 }
 const follow=1-Math.exp(-dt*.049);
 g.vx+=((u.x-ox)*1000/dt-g.vx)*follow;
 g.vy+=((u.y-oy)*1000/dt-g.vy)*follow;
 // A handle grabbed off-center induces torque about the center of mass.
 const torque=((u.x-ox)*g.dy-(u.y-oy)*g.dx)/(u.d*u.d);
 u.a+=cap(((u.x-ox)*.0015+.31*torque)/Math.sqrt(u.mass),-.13,.13);
 const sx=cap(g.vx/u.d*.051,-.36,.36),sy=cap(g.vy/u.d*.051,-.36,.36);
 const co=Math.cos(u.a),si=Math.sin(u.a),f=1-Math.exp(-dt*.033);
 if(!u.sphere){
  u.rx+=(-.24+.29*u.restX+sy*co-sx*si-u.rx)*f;
  u.ry+=(u.restY*(u.cylinder?1:.44)-sx*co-sy*si-u.ry)*f
 }else{
  u.rx+=((u.x-ox)*si-(u.y-oy)*co)*.32/u.d;
  u.ry+=((u.x-ox)*co+(u.y-oy)*si)*.32/u.d;
  u.restX=u.rx;u.restY=u.ry
 }
 this.api.drag(u,this.global(u),e.clientX,e.clientY);
 // Sweep along the pointer path so fast swipes cannot skip an entire row.
 // The picked piece rides above most of the pile and brushes its top layer.
 const dist=hypot(u.x-ox,u.y-oy);
 if(dist>.05){
  const swipe=cap((hypot(g.vx,g.vy)/this.unitSize-2)*.084,0,1);
  const steps=Math.min(32,Math.ceil(dist/(u.d*.25)));
  const dx=(u.x-ox)/steps,dy=(u.y-oy)/steps,travel=dist/steps;
  for(let j=1;j<=steps;j++){
   const x=ox+j*dx,y=oy+j*dy;
   let pushed=0;
   for(let i=this.units.length-1;i>=Math.max(0,this.units.length-38);i--){
    const v=this.units[i];
    if(v===u||v.fall||v.z>v.d*.075||(v.avalanche&&v.freeTime<.45))continue;
    const rx=v.x-x,ry=v.y-y,q=(u.d+v.d)*.397;
    const d2=rx*rx+ry*ry;
    if(d2>q*q||d2<.001||rx*dx+ry*dy<=0)continue;
    const d=Math.sqrt(d2),nx=rx/d,ny=ry/d;
    const contact=cap((nx*dx+ny*dy)/travel,.08,1);
    const drift=Math.min(q-d,travel)*contact*cap(u.mass/(u.mass+v.mass),.22,.74)*(g.under?.45:1);
    const kick=drift/v.d;
    v.x+=nx*drift;v.y+=ny*drift;
    const push=drift*(2.6+swipe*6.1);
    v.vx+=nx*push;v.vy+=ny*push;
    v.spin+=kick*2.85*(nx*dy-ny*dx)/travel;
    this.tip(v,nx,ny,Math.min(.42,kick*2.4));this.limit(v);
    if(++pushed===3)break
   }
  }
 }
 this.wake()
 }else if(this.zoom>1)this.camera(this.zoom,p.x,p.y,p.x-g.x,p.y-g.y);
 else if(!this.inner)this.api.pull?.(this,g.point,dy);
 g.t=t;g.x=p.x;g.y=p.y
 }
 up(e){
 // Some touchscreens report the last part of a short swipe only on release.
 const last=this.pointers.get(e.pointerId),at=this.position(e);
 if(last&&this.grab&&(this.grab.u||this.grab.canSweep)&&this.grab.p===e.pointerId&&
    hypot(at.x-last.x,at.y-last.y)>.01)this.move(e);
 this.pointers.delete(e.pointerId);this.lastPinch=null;
 if(!this.pointers.size&&this.zoom>1.43&&!this.raf){this.dirtyTiles=true;this.raf=requestAnimationFrame(t=>this.frame(t))}
 let g=this.grab;if(!g||g.p!==e.pointerId)return;
 this.grab=null;clearTimeout(this.hold);this.api.track?.(0,0,false);this.api.clear();
 if(g.sweeping){this.wake();return}
 if(!g.u){
  if(!this.inner&&this.api.canPlay()){
   const p=this.position(e);
   if(g.drag)this.api.emptyDrag?.(this,g.point,p.x-g.raw.x,p.y-g.raw.y);
   else this.api.emptyTap?.(this,g.point)
  }
  if(!this.inner)this.api.endPull?.();
  return
 }
 const u=g.u;
 if(g.drag){
 const [vx,vy]=this.releaseSpeed(g,e);
 const inside=!this.api.destination?.(e.clientX,e.clientY);
 if(!this.blocks.length)u.z=u.d*.135;
 if(inside&&this.toss(u,vx,vy,g.dx,g.dy)){
  if(g.under)this.slidingOut={u,x:g.startX,y:g.startY};
  this.api.thrown?.()
 }else{
  u.vx=u.vy=u.spin=0;u.vz=g.under?0:u.d*.12;
  u.avalanche=!!this.blocks.length;u.freeTime=0
 }
 u.ox+=2.3*(u.restX-u.rx);u.oy+=2.3*(u.restY-u.ry);
 this.wake();this.api.drop(u,e.clientX,e.clientY,this.global(u))
 }else if(!g.long)this.api.tap(u,this.global(u))
 }
 lost(e){if(this.pointers.has(e.pointerId))this.cancel()}
 clearGrab(){if(this.grab){this.api.track?.(0,0,false);if(!this.grab.u&&!this.inner)this.api.endPull?.();if(this.grab.drag&&this.grab.u)this.still(this.grab.u);this.api.clear();this.grab=null;this.wake()}clearTimeout(this.hold)}
 cancel(){this.holes.length=0;if(this.mix){this.endMix();this.paint()}this.clearGrab();this.pointers.clear();this.lastPinch=null}
}
