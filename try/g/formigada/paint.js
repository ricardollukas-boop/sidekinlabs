import {W,H,MEL} from './levels.js';
import {assentar,mundoChao,mundoFrente} from './mundos-art.js';
import {skins} from './skins.js';
import {clamp,TAU} from './core.js';
import {canvas,pose,sombra} from './critters.js';
import {chaoRico,sombrasVivas,ambiente,Efeitos} from './efeitos.js';
import {atmosphere,fieldGround,weatherGround,weatherFront} from './weather.js';
import {traps,swatting} from './slap-art.js';
export const tex={};
export const floors=['parque','mesa','festa','praia','cozinha','horta'];
// Folhas de figuras de cada mundo.
export const figuras=i=>[...(i>=15?['doce','doce2','objetos','objetos2']:['doce','objetos']),'grao',...(i>=15&&i<20?['agua']:[])];
const BICHO=[-2,-2,-2,-5,-7,-9],REI=[-3,-3,-3,-6,-8,-10];
export function load(key) {
  if(!tex[key]){
    const image=new Image();
    tex[key]={image,ready:new Promise((resolve,reject)=>{
      image.onload=()=>resolve(image);
      image.onerror=()=>{delete tex[key];reject(new Error(key))};
    })};
    image.src='img/'+key+'.webp';
  }
  return tex[key].ready;
}
// Tight sprite rectangles ignore transparent margins and preserve each item’s aspect ratio.
const dishBox=[
 [20,42,278,251],[360,18,239,286],[651,47,258,237],[961,52,269,238],
 [31,320,264,300],[324,336,286,270],[636,339,294,260],[961,329,271,278],
 [8,651,303,265],[349,626,238,310],[632,644,295,280],[941,660,311,242],
 [13,961,293,274],[319,965,298,259],[623,941,313,304],[1009,963,185,271]
], obBox=[
 [42,40,353,350],[429,30,379,350],[838,23,379,367],
 [73,414,282,379],[445,429,347,361],[856,439,350,339],
 [25,822,385,379],[425,828,384,374],[827,815,415,396]
];
function sprite(c,atlas,box,x,y,s){
  const m=s/Math.max(box[2],box[3]),w=m*box[2],h=m*box[3];
  c.drawImage(tex[atlas].image,...box,x-w*.5,y-h*.5,w,h);
}
const DC=313,OC=640;
export const dish=(c,i,x,y,s)=>{
  if(i===MEL)return sprite(c,'doce',dishBox[15],x,y,s);
  if(i<15)return sprite(c,'doce',dishBox[i],x,y,s);
  const k=i-15;c.drawImage(tex.doce2.image,k%4*DC,Math.floor(k/4)*DC,DC,DC,x-s*.57,y-s*.57,s*1.14,s*1.14);
};
// 0 castelo, 1 concha, 2 bola, 3 caneca, 4 pote, 5 tomate, 6 repolho, 7 abóbora, 8 rabanete
const prop2=(c,k,x,y,s)=>c.drawImage(tex.objetos2.image,k%3*OC,Math.floor(k/3)*OC,OC,OC,x-s*.55,y-s*.55,s*1.1,s*1.1);
const ROLA=[-1,-1,-1,2,5,5];
const prop=(c,i,x,y,s)=>{const k=tex.objetos.image.width/1254;sprite(c,'objetos',obBox[i].map(v=>v*k),x,y,s)};
const PI=Math.PI,sin=Math.sin,cos=Math.cos;
function disc(c,x,y,r,fill){
  c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=fill;c.fill();
}
function ring(c,x,y,r,line,w=.055,start=0,end=TAU){
  c.beginPath();c.arc(x,y,r,start,end);c.strokeStyle=line;c.lineWidth=w;c.stroke();
}
function stroke(c,pts,color,w) {
  c.beginPath();c.moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
  c.strokeStyle=color;c.lineWidth=w;c.stroke()
}
const glows={};
function glow(c,col,x,y,r,h=r){
  let tex=glows[col];
  if(!tex) {
    tex=canvas(92);const ctx=tex.getContext('2d');
    const g=ctx.createRadialGradient(46,46,0,46,46,46);
    for(const [p,a] of [[0,'de'],[.42,'9c'],[.72,'4c'],[1,'00']])g.addColorStop(p,col+a);
    ctx.fillStyle=g;ctx.fillRect(0,0,92,92);glows[col]=tex;
  }
  c.drawImage(tex,x-r,y-h,2*r,2*h);
}
const starPath=new Path2D('M 0 -1 Q .1 -.12 .75 0 Q .1 .12 0 1 Q -.1 .12 -.75 0 Q -.1 -.12 0 -1Z');
function shine(c,x,y,r,color='#fffee5'){
  c.save();c.translate(x,y);c.scale(r,r);c.fillStyle=color;c.fill(starPath);c.restore()
}
function glints(c,x,y,r,t){
  for(let i=0;i<5;i++) {
    const w=sin(t*4+i*1.27);
    if(w<=0)continue;
    const a=i*2.514+.16*t;
    shine(c,x+r*cos(a),y+r*sin(a),w*.18);
  }
}
function pin(c,x,y,r,kind,color,spin,skin=0){
  c.save();c.translate(x,y); c.scale(r,r);
  const edge='#fff7d9';
  const balloon=spin===undefined;
  {
    c.save();if(!balloon)c.rotate(spin-PI/2);
    c.beginPath();c.arc(0,0,1,.63*PI,.37*PI);
    c.lineTo(0,1.53); c.closePath(); c.strokeStyle='#54281e67';c.lineWidth=.35;c.stroke();
    c.fillStyle=color;c.fill();c.lineWidth=.11;c.strokeStyle=edge;c.stroke();
    c.restore();
  }
  if(kind==='plus'){
    stroke(c,[0,-.42,0,.42],edge,.24);stroke(c,[-.42,0,.42,0],edge,.24);
  }else if(kind==='home'){
    stroke(c,[-.57,-.02,0,-.51,.57,-.02],edge,.18);
    c.fillStyle=edge;c.fillRect(-.4,-.04,.8,.49);c.fillStyle=color;c.fillRect(-.11,.12,.22,.36);
  }else if(kind==='ant')c.drawImage(pose(-1,0,skin),-.98,-.98,1.96,1.96);
  else if(kind==='!') {stroke(c,[0,-.45,0,.1],edge,.22);disc(c,0,.42,.115,edge)}
  else if(kind==='lock') {
    c.lineWidth=.13;c.strokeStyle=edge;c.beginPath();c.arc(0,-.05,.29,PI,TAU);c.stroke();c.fillStyle=edge;c.fillRect(-.4,-.07,.8,.52);
  }else if(kind==='leaf')c.drawImage(tex.folha.image,-.92,-.47,1.84,.94);
  else dish(c,kind,0,0,1.62);
  c.restore();
}
// Duas vezes mais pontos quando a tela pede.
let nitido=1;
function insect(c,x,y,dir,size,key,phase,opacity=1,lift=0,skin=0) {
  c.save();c.globalAlpha*=opacity;
  c.translate(x,y);
  c.save();c.globalAlpha*=.38/(1+lift*.7);c.translate(.09+lift*.25,.15+lift*.1);c.rotate(dir);
  c.drawImage(sombra(key,phase,skin),-.5*size,-.5*size,size,size);c.restore();
  c.translate(0,-lift);c.rotate(dir);c.drawImage(pose(key,phase,skin,nitido),-.5*size,-.5*size,size,size);c.restore();
}
function sugar(c,x,y,r,tint) {
  c.save();c.translate(x,y);c.scale(r,r);
  const puddle=new Path2D('M -1 0 Q -1.11 -.37 -.7 -.75 T .14 -.92 C .4 -1 .95 -.91 .91 -.39 Q 1.32 .25 .77 .54 Q .6 1.14 .05 .95 Q -.88 1.13 -1 0 Z');
  const grad=c.createRadialGradient(-.35,-.54,.1,0,0,1.1);
  grad.addColorStop(0,'#ff75adbb');grad.addColorStop(.67,'#b12d79bd');grad.addColorStop(.95,'#8d2259e6');grad.addColorStop(1,'#ed4c8edb');
  c.fillStyle=grad;c.fill(puddle);
  stroke(c,[-.88,-.29,-.76,-.51,-.63,-.65,-.4,-.79],'#fff8f6be',.05);
  disc(c,-.19,-.85,.035,'#fffcf6');
  for(let j=1;j<9;j++) {
    const x=.71*sin(j*7+tint),y=.47*cos(j*9+tint);
    disc(c,x,y,.033,'#ffc8e16f');disc(c,x-.011,y-.01,.014,'#fff7d1a1');
  }
  c.restore();
}
function hatch(c,g,x,y,t){
  const amt=clamp((g.t-g.gateSince)*2.9,0,1);
  const f=g.homeOpen?1-amt:amt;
  if(f<.01)return;
  c.save();c.translate(x,y-.82+.8*f);c.scale(1,f);
  const grad=c.createLinearGradient(0,-.92,0,.92);
  grad.addColorStop(0,'#f7c074');grad.addColorStop(.44,'#b66a29');grad.addColorStop(1,'#5b2814');
  disc(c,0,.05,.98,'#412116b9');disc(c,0,0,.9,grad);
  ring(c,0,0,.85,'#522512',.085);ring(c,0,0,.91,'#f5cf85',.045);
  for(const a of [-.39,0,.39])stroke(c,[a,-.71,a,.71],'#79361185',.046);
  // One lamp per honey drop and a lock on the lid until the last requirement.
  disc(c,0,-.13,.37,'#672718');ring(c,0,-.13,.37,'#efb649',.048);
  ring(c,0,-.2,.13,'#fff3ba',.058,PI,TAU);
  c.fillStyle='#ffd25a';c.beginPath();c.roundRect(-.194,-.205,.388,.245,.05);c.fill();
  disc(c,0,-.105,.048,'#532518');
  for(let i=0;i<3;i++){
    const px=.4*(i-1),py=i===1?.48:.36;
    if(i<g.honey)glow(c,'#ffe37a',px,py,.3);
    disc(c,px,py,.15,i<g.honey?'#ffb82a':'#532918');ring(c,px,py,.151,'#ffe19f',.039);
    if(i<g.honey)disc(c,px-.03,py-.038,.056,'#fffcc1');
  }
  c.restore();
}
function tint(c,alpha,draw){
  c.save();c.globalAlpha*=clamp(alpha,0,1);draw();c.restore();
}
const pad=3.3;
export class Paint{
  constructor(surface) {
    this.surface=surface;this.c=surface.getContext('2d',{alpha:false});
    this.static=canvas(1);this.ef=new Efeitos();this.nivel=2;this.lento=0;this.quadros=0; this.frame=0;this.dust=[];this.waves=[];this.marks=[];
    this.reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  xy(x,y){return this.portrait?[y,W-x]:[x,y]}
  angle(a){return this.portrait?a-PI/2:a}
  dir(dx,dy){return this.portrait?[-dy,dx]:[dx,dy]}
  pick(x,y) {
    const a=(x-this.ox)/this.u,b=(y-this.oy)/this.u;
    return this.portrait?[W-b,a]:[a,b];
  }
  layout(w,h){
    // Começa na nitidez da tela e só reduz se o aparelho não acompanhar.
    const d=Math.min([1.5,2,2.8][this.nivel],window.devicePixelRatio||1, Math.sqrt([1500000,2600000,5000000][this.nivel]/(w*h)));
    this.surface.width=Math.round(w*d); this.surface.height=Math.round(h*d);
    this.d=this.surface.width/w;this.w=w;this.h=h;
    this.portrait=w/h<1;this.sx=this.portrait?H:W;this.sy=this.portrait?W:H;
    this.baked=false;this.camReady=false;this.snout=null;
    this.hudTop=w<=595?97:74;
    this.hudBottom=this.portrait?100:55;
  }
  init(g) {
    this.baked=false; this.camReady=false; this.dust.length=this.waves.length=this.marks.length=0;
    this.frame=0;this.ef.limpa();this.snout=null;this.markDist=0;this.scene=Math.floor(g.i/5);
  }
  bake(g) {
    const scene=this.scene,c=this.static.getContext('2d'),u=this.assado=Math.round(clamp((this.u||50)*this.d,44,[46,60,74][this.nivel])),floor=tex[floors[scene]].image;
    this.static.width=Math.round((this.sx+2*pad)*u);this.static.height=Math.round((this.sy+2*pad)*u);
    c.scale(u,u);c.translate(pad,pad);c.lineCap=c.lineJoin='round';c.imageSmoothingQuality='high';
    const cai=(r,cor)=>{c.shadowColor=cor;c.shadowBlur=u*r*.28;c.shadowOffsetX=u*r*.16;c.shadowOffsetY=u*r*.24},some=()=>{c.shadowColor='transparent';c.shadowBlur=0};
    c.save();
    if(this.portrait){c.translate(0,W);c.rotate(-PI/2)}
    c.drawImage(floor,-pad,-pad,W+2*pad,H+2*pad);
    c.restore();chaoRico(this,c,g,tex,pad);c.save();
    if(this.portrait){c.translate(0,W);c.rotate(-PI/2)}
    // A stitched line defines the edge of the playable ground.
    c.strokeStyle=['#a263213b','#ad6e394e','#39257254','#a8743a4e','#dfe8ff40','#f3c58a40'][scene];c.lineWidth=.055;
    c.setLineDash([.12,.19]);c.beginPath();c.roundRect(0,0,W,H,.58);c.stroke();c.setLineDash([]);
    c.restore();
    for(const [x,y,r] of g.l.jam)sugar(c,...this.xy(x,y),r,x);
    for(const {path:[a,b,x,y],isBerry} of g.patrols) {
      const p=[...this.xy(a,b),...this.xy(x,y)];
      // Small dotted tracks make mobile hazards predictable from either end.
      stroke(c,p,'#b75c5518',.5);c.setLineDash([.07,.25]);
      stroke(c,p,isBerry?'#65365c63':'#613d366c',.065);c.setLineDash([]);
    }
    const [hx,hy]=this.xy(...g.l.home);
    glow(c,'#602f1c',hx+.1,hy+.18,1.94,1.76);
    // A woven basket entrance on the cloth has the same leaf-framed hatch as the nest.
    if(scene===1||scene===4) {
      disc(c,hx,hy,1.5,'#935428');ring(c,hx,hy,1.45,'#eebf72',.14);
      c.setLineDash([.2,.13]);ring(c,hx,hy,1.41,'#8d511c',.065);c.setLineDash([]);
    }
    cai(1.5,'#2a1008b0');prop(c,2,hx,hy,2.94);some();
    for(const [wx,wy,r,v=0] of g.l.stones) {
      const [x,y]=this.xy(wx,wy);
      if(scene>2){
        const k=scene===3?v:scene===4?3+v:6+v;
        glow(c,['#6b3f17','#0b1238','#1f0e06'][scene-3],x+r*.2,y+r*.26,r*1.4,r*1.3);
        disc(c,x,y,r*.84,['#8a5a2a66','#141d4e80','#2b140a80'][scene-3]);
        c.save();c.translate(x,y);c.rotate(sin(wx*9+wy)*(k===1||k===6||k===5?.5:.1));cai(r,['#4a2508b0','#050a2ad0','#140500d0'][scene-3]);prop2(c,k,0,-r*(k===0?.16:.05),r*(k===0?2.5:2.32));some();c.restore();
        continue;
      }
      let id=(scene===2?6:scene===1?3:0)+v;
      if(scene===0&&v&&wx%4<1)id=8;
      if(scene===2&&v)glow(c,'#74fff3',x,y,r*1.65);
      glow(c,scene===2?'#231337':'#5c2e16',x+r*.19,y+r*.21,r*1.36,r*1.26);
      disc(c,x,y,r*.86,scene===2?'#48336772':'#87401c76');
      c.save();c.translate(x,y);c.rotate(sin(wx*9+wy)*[.43,.12,.19][scene]);
      cai(r,['#4a2008b0','#5a1a10a8','#0a0430d0'][scene]);prop(c,id,0,-r*(id===3?.25:.09),r*(id===3?2.72:2.24));some();c.restore();
    }
    assentar(this,c,g);
    atmosphere(this,c,g,pad);
    this.baked=true;
  }
  // Se os quadros atrasarem por alguns segundos seguidos, baixa um nível de nitidez.
  medir(dt){
    if(!dt||document.hidden)return;
    this.quadros++;if(this.quadros<40)return;
    this.lento+=((dt>.026?1:0)-this.lento)*.02;
    if(this.lento>.55&&this.nivel>0){this.nivel--;this.lento=0;this.quadros=0;this.layout(this.w,this.h)}
  }
  burst(e) {
    this.ef.evento(e,null,this.scene);
    const tone={mareFugiu:['#9ffff0','#fff'],regaFugiu:['#9ffff0','#fff'],luzPassou:['#f7ff95','#afffc4'],mundo:['#7fe3ff','#fff'],dentada:['#8fdc4a','#d8ff9a'],conquista:['#ffd94a','#fff'],open:['#48f7be','#ffdf54'],glue:['#d9288a','#ffa9dc'],slap:['#ffee98','#ffeac0'],dodge:e.data%3===0?['#48ffff','#ccfffc']:null,separate:['#fb4773','#fff'],escape:['#f7ff95','#afffc4'],hide:['#f7ff95','#afffc4'],friend:['#00b7a3','#cefff8'],dash:['#fff193','#fff'],
      honey:['#ffae00','#fff9a6'],hurt:['#ff2345','#fffce8'],pickup:['#ff981e','#fff491'],
      stun:['#fffbe9','#ffe41f'],won:['#ff3273','#ffed56','#3beccd','#ff9630'],land:['#af664e','#ffe1ad']}[e.kind];
    if(!tone)return;
    const n=e.kind==='won'?66:e.kind==='land'?8:19;
    for(let i=0;i<n;i++){
      const a=Math.random()*TAU,v=1.3+Math.random()*(n>50?9:5.7);
      this.dust.push({x:e.x,y:e.y,vx:cos(a)*v,vy:sin(a)*v,
        life:Math.random()*.48+(n>50?.68:.34),color:tone[i%tone.length],sz:i%3===0?.07:.125,age:0});
    }
    this.waves.push({x:e.x,y:e.y,age:0,color:tone[0]});
  }
  camera(g,dt,wide,end){
    const w=this.w,h=this.h;
    const s=g.storm, close=s?.hit && !this.reduce;
    const target=close?Math.min(h/8.5,w/8.6):wide?Math.min((w-10)/(this.sx+.6),(h-this.hudTop-this.hudBottom)/(this.sy+.45)):
      Math.max(w/(this.portrait?14.4:31.2),h/(this.portrait?31.2:15.2),Math.min(w,h)/14.8)*(g.hand?.87:1);
    const [px,py]=this.xy(g.x,g.y);
    const f=(!this.camReady||this.reduce)?1:1-Math.exp(-dt*11);
    if(this.volta){this.u=this.volta;this.volta=0}
    this.u=this.camReady?this.u+(target-this.u)*f:target;
    const u=this.u, midY=(h+this.hudTop-this.hudBottom)*.5;
    const ax=Math.min((w*.5)/u-2.45,this.sx*.5);
    const ay=Math.max(.65,Math.min((midY-this.hudTop)/u-1.9,this.sy*.5));
    let cx=wide?this.sx*.5:clamp(px,ax,this.sx-ax), cy=wide?this.sy*.5:clamp(py,ay,this.sy-ay);
    if(g.hunter&&!wide) {
      // Keep both the moving snout and the runner in frame during a close chase.
      const [a,b]=this.xy(g.hunter.x,g.hunter.y);
      const close=clamp((11-Math.hypot(a-px,b-py))/4,0,1);
      cy+=clamp((b-py)*.33-.83,-h/u*.17,h/u*.115)*close;
      cx+=clamp((a-px)*.17,-w/u*.09,w/u*.09)*close;
    }
    if(s){
      const [x,y]=this.xy(s.x,s.y);
      this.side=x<this.sx/2?1:-1;
      if(close){
        cx=px;cy=py-.05*h/target;
      }else if(!wide){
        cx=px+clamp(.46*(x-px),-3,3);cy=py+clamp(.46*(y-py)-.57,-3.4,2.8);
      }
    }
    this.cx=this.camReady?this.cx+(cx-this.cx)*f:cx;this.cy=this.camReady?this.cy+(cy-this.cy)*f:cy;
    if(!this.reduce&&this.ef.soco>0)this.u*=1+.028*this.ef.soco**2;
    const uu=this.u;this.ox=w/2-this.cx*uu;this.oy=midY-this.cy*uu;if(uu!==u)this.volta=u;
    if(!this.reduce && g.lives<3 && g.sinceHit+end<.23)this.oy+=sin(95*(g.sinceHit+end))*u*.06;
    const b=g.hand?.attack;
    if(!this.reduce&&b?.done){
      const v=b.age-b.delay+end;
      if(v<.22)this.oy+=.13*u*sin(65*v)*(1-v/.22);
    }
    this.camReady=true;
  }
  draw(g,p,dt,wide,end,tap) {
    this.medir(dt);this.frame+=dt;const t=this.frame, c=this.c;
    const k=p.skin||0;
    this.skin=k;
    this.camera(g,dt,wide,end);
    if(!this.baked)this.bake(g);
    nitido=this.u*this.d>62&&this.nivel?2:1;
    this.ef.anda(g,this.scene,dt);
    const u=this.u,d=this.d,ox=this.ox,oy=this.oy;
    c.lineJoin=c.lineCap='round';
    c.setTransform(u*d,0,0,u*d,ox*d,oy*d);
    const a=this.sx+pad*2,b=this.sy+pad*2;
    // Outside the field, reflect the leafy / woven edges for unusual viewport ratios.
    const repeatX=ox>pad*u||ox+(this.sx+pad)*u<this.w;
    const repeatY=oy>pad*u||oy+(this.sy+pad)*u<this.h;
    if(repeatX||repeatY) {
      c.fillStyle=['#143522','#713733','#1b173b','#8a6a3a','#141c48','#24341a'][this.scene];
      c.fillRect(-ox/u,-oy/u,this.w/u,this.h/u);
      for(let i=repeatX?-1:0;i<=(repeatX?1:0);i++)for(let j=repeatY?-1:0;j<=(repeatY?1:0);j++) {
        if(!i&&!j)continue;
        c.save();c.translate(-pad+(i>0?2*a:0),-pad+(j>0?2*b:0));
        c.scale(i?-1:1,j?-1:1);c.globalAlpha=.5;
        const img=tex[floors[this.scene]].image;
        if(this.portrait){c.translate(0,b);c.rotate(-PI/2);c.drawImage(img,0,0,b,a)}
        else c.drawImage(img,0,0,a,b);
        c.restore();
      }
    }
    c.drawImage(this.static,-pad,-pad,a,b);
    const xy=(x,y)=>this.xy(x,y),[hx,hy]=xy(...g.l.home),[px,py]=xy(g.x,g.y),[fx,fy]=xy(...g.dish);
    sombrasVivas(this);
    fieldGround(this,g,tex);
    if(g.hand)traps(this,g);
    mundoChao(this,g,tex);
    if(tap) {
      const [x,y]=xy(...tap);ring(c,x,y,.31,'#fff',.07);disc(c,x,y,.09,'#009983');
    }
    if(g.dist-this.markDist>.21) {
      this.marks.push({x:g.x,y:g.y,t,fire:g.dash>0});this.markDist=g.dist;
    }
    while(this.marks.length&&t-this.marks[0].t>1.4)this.marks.shift();
    for(const m of this.marks){
      const a=t-m.t;
      if(m.fire&&a<.45)glow(c,k?skins[k].tint:'#ffffb9',...xy(m.x,m.y),(.45-a)*1.8);
      if(k&&a<.68&&!this.reduce&&Math.floor(m.t*30)%3===0){
        const [tx,ty]=xy(m.x,m.y);
        const x=tx+sin(m.t*53)*1.1,y=ty+cos(m.t*53)*1.1;
        shine(c,x,y,.22*(.68-a),skins[k].tint);
        shine(c,x,y,.14*(.68-a));
      }
      c.globalAlpha=(1-a/1.4)*.42;disc(c,...xy(m.x,m.y),.048,'#713e35');c.globalAlpha=1;
    }
    const bounce=.06*sin(t*3.6);
    const rPin=clamp(9/u,.27,.55);
    hatch(c,g,hx,hy,t);
    if(!g.homeOpen&&g.leftHome)pin(c,hx,hy-1.18,rPin*1.15,'lock','#703a25');
    if(g.homeOpen&&!g.outcome){
      ring(c,hx,hy,1.53+bounce,'#097860',.15);
      ring(c,hx,hy,1.55+bounce,'#7dffe3',.055);
      tint(c,.85,()=>glow(c,'#f4dc65',hx,hy,.44));
      pin(c,hx,hy-1.2+bounce,rPin*1.45,'home','#007a65');
      glints(c,hx,hy,1.28,t);
    }
    if(!g.carry){
      glow(c,'#63321c',fx+.03,fy+.21,1.46,1.31);
      if(g.gathered){
        glow(c,'#ffff9e',fx,fy,2.33+bounce);
        ring(c,fx,fy,1.35+bounce,'#fff39f',.1);
      }
      const size=g.i%15===14?2.75:2.48;
      dish(c,g.i,fx,fy-.08+bounce,size);
      pin(c,fx,fy-1.35+bounce,rPin*1.24,g.gathered?'!':'lock',g.gathered?'#e37705':'#694837');
      if(g.gathered)glints(c,fx,fy,1.16,t);
    }
    g.l.honey.forEach(([xx,yy],n)=>{
      if(g.taken[n])return; const [x,y]=xy(xx,yy);
      glow(c,'#a9590f',x,y+.25,.46,.24);
      glow(c,'#fff571',x,y,.79);
      if(g.seekHoney){
        ring(c,x,y,.76+bounce,'#9e470c',.11);
        ring(c,x,y,.76+bounce,'#ffe686',.068);
        glints(c,x,y,.72,t+n*.65);
      }
      dish(c,MEL,x,y-.1+sin(t*3.7+n*2)*.09,1.04);
      shine(c,x-.26,y-.42,.09+sin(t*5+n)*.08);
    });
    if(!g.storm)this.encounters(g);
    for(const m of g.friends)if(!m.got) {
      const [x,y]=xy(m.x,m.y);
      glow(c,m.replace?'#ffe27d':'#a2ffce',x,y,m.replace?1.49:.99);
      if(m.replace) {
        const a=(g.t-m.born)%1.4/1.4;
        tint(c,1-a,()=>ring(c,x,y,.77+.86*a,'#fff498',.075));
      }
      ring(c,x,y,.74+bounce,m.replace?'#bc5514':'#24806a',.061);
      ring(c,x,y,.68+bounce,'#e8ffe2',.043);
      const aim=(Math.hypot(m.x-g.x,m.y-g.y)<3.6?Math.atan2(py-y,px-x):m.n*2+.28*sin(t*1.4+m.n));
      insect(c,x,y,aim,1.42,-1,t*.31+m.n,1,0,p.skin);
      if(!g.storm)pin(c,x,y-.76-bounce,m.replace?rPin*1.22:rPin,'plus',m.replace?'#bf5417':'#057b69');
    }
    if(g.stray){
      const ant=g.stray,s=g.t-ant.t,[x,y]=xy(ant.x,ant.y);
      const fresh=g.friends[ant.n];
      if(!fresh.got){
        const [tx,ty]=xy(fresh.x,fresh.y);
        c.save();c.setLineDash([.07,.24]);c.lineDashOffset=-s*1.3;
        c.globalAlpha=clamp((1.12-s)*3.8,0,1);
        stroke(c,[px,py,tx,ty],'#9d440eaa',.145);
        stroke(c,[px,py,tx,ty],'#fff696',.092);c.restore();
      }
      const a=this.angle(ant.a),v=s*(s+1)*1.27;
      insect(c,x+v*cos(a),y+v*sin(a),a,1.4,-1,ant.walk+s*6,clamp(1.17-s,0,.84),0,p.skin);
      const k=clamp(17/u,.48,1.2);
      c.save();c.translate(x,y-1-s*1.35);c.scale(k,k);c.globalAlpha=g.rain||g.hand?0:clamp((1.1-s)*3.2,0,1);
      disc(c,0,0,1,'#b11d45');ring(c,0,0,1,'#fff6c0',.07);
      stroke(c,[-.61,0,-.18,0],'white',.13);stroke(c,[.12,-.26,.33,-.46,.33,.41],'white',.17);
      c.restore();
    }
    this.ef.pinta(this,false);
    if(g.outcome==='won')this.ef.vitoria(this,hx,hy,t,end);
    weatherGround(this,g);
    const rad=g.carry?1.34: .85;
    const protectedNow = !g.outcome && (g.shield>0||g.dash>0&&!g.rain&&!g.hand&&!g.mundo);
    if(protectedNow)glow(c,'#baffff',px,py,rad*1.32);
    if(!g.outcome&&!g.storm?.hidden) {
      ring(c,px,py,rad,'#87431a66',.10);
      ring(c,px,py,rad,protectedNow?'#5efffa':'#fffce3dc',protectedNow?.099:.051);
    }
    const facing=this.angle(g.a), lifting=clamp((g.t-g.carryAt)*2.5,0,1);
    const off=g.carry?.94*lifting:0, win=g.outcome==='won';
    const visible=(g.stray||g.lives<3)&&g.shield>.12&&sin(g.sinceHit*23)>0?.57:1;
    for(const m of g.mates) {
      let [x,y]=xy(m.x,m.y);
      insect(c,x,y,this.angle(m.a),1.36,-1,m.walk*1.37+t*.09,visible,win?.18*Math.abs(sin(9*t+m.n)):0,k);
    }
    const lx=px+off*cos(facing),ly=py+off*sin(facing);
    insect(c,lx,ly,facing,g.carry?1.61:1.96,p.scarf,g.dist*1.18+t*.09,visible,win?.27*Math.abs(sin(9*t)):0,k);
    if(g.carry){
      const ease=clamp(end*1.42,0,1), slide=ease*ease*(3-2*ease);
      let x=fx*(1-lifting)+px*lifting, y=fy*(1-lifting)+py*lifting;
      let size=(2.48-.55*lifting)*(g.i%15===14?1.15:1);
      y-=.12+.05*sin(g.dist*9)+sin(PI*lifting)*.79;
      if(win) {
        x+=(hx-x)*slide;y+=(hy-y)*slide-.8*sin(PI*ease);
        size*=1-slide;
      }
      if(size>.01){
        glow(c,'#54291b',x+.02,y+.16,size*.58,size*.52);
        c.save(); c.translate(x,y); c.rotate(.036*sin(g.dist*7)+(win?.53*ease:0));
        dish(c,g.i,0,0,size);c.restore();
      }
    }else if(!g.playing) {
      // Footprints leading to the first helper are only a hint on the first level.
      if(g.i===0)for(let j=0;j<11;j++){
        const [x,y]=xy(g.x+1.24+j*.33,g.y+(j%2?.05:-.05));
        tint(c,.57+.43*sin(t*4-j*.7),()=>disc(c,x,y,.082,'#fffef5'));
      }
    }
    if(g.wasp&&!g.outcome)this.wasp(g);
    ambiente(this,g);
    weatherFront(this,g,tex);
    mundoFrente(this,g,tex);
    if(g.hand)swatting(this,g,tex.chinelo.image);
    this.fx(g,dt);this.ef.pinta(this,true);this.ef.moldura(this);
    if(!wide&&!g.outcome&&!g.storm?.hit)this.beacon(g);
  }
  encounters(g){
    const c=this.c,t=this.frame;
    const dizzy=(x,y)=>{
      for(let i=0;i<3;i++)shine(c,x+.33*cos(8*t+i*TAU/3),y-.85+.1*sin(8*t+i*TAU/3),.11,'#fff955');
    };
    for(let p of g.patrols){
      let [x,y]=this.xy(p.x,p.y),size=p.isBerry?1.42:2.5;
      if(p.run && !g.outcome && p.stun<=0){
        const b=p.run,span=b.back?0:b.len,[ex,ey]=this.xy(b.x+span*b.u,b.y+span*b.v);
        if(!b.back){
          stroke(c,[x,y,ex,ey],'#87271ac1',1.42);
          stroke(c,[x,y,ex,ey],'#ffad33c9',1.3);
          const f=1-clamp(b.delay/b.warn,0,1);
          stroke(c,[x,y,x+(ex-x)*f,y+(ey-y)*f],'#f44138b8',1.29);
        }
        c.setLineDash([.08,.31]);c.lineDashOffset=-t*.86;
        stroke(c,[x,y,ex,ey],b.back?'#b9242aa7':'#ffffc5',.105);c.setLineDash([]);c.lineDashOffset=0;
        if(!b.back&&b.delay>0)pin(c,x,y-1.13,.42,'!','#ae3118');
      }
      if(p.stun>0)dizzy(x,y);
      else {
        disc(c,x,y,p.r+.28,'#da194934');
        ring(c,x,y,p.r+.28,'#d731526e',.044);
      }
      let alpha=p.stun>0?.7:1;
      if(p.isBerry) {
        glow(c,'#401628',x+.09,y+.25,.92,.85);
        c.save();c.translate(x,y);
        c.rotate(this.angle(p.roll*1.52)); c.globalAlpha=alpha;
        if(ROLA[this.scene]<0)prop(c,5,0,0,size);else prop2(c,ROLA[this.scene],0,0,size*(this.scene===3?1.12:1));c.restore();
      }else insect(c,x,y,this.angle(p.a),size,BICHO[this.scene],p.walk*3.9,alpha);
    }
    const b=g.boss;
    if(b&&!g.outcome) {
      const [x,y]=this.xy(b.x,b.y),[ex,ey]=this.xy(b.x+b.dx*b.left,b.y+b.dy*b.left);
      if(!b.stun) {
        stroke(c,[x,y,ex,ey],'#cf00433b',1.64);
        c.setLineDash([.23,.26]);c.lineDashOffset=-t*1.4;
        stroke(c,[x,y,ex,ey],'#d81945',.095);c.setLineDash([]);c.lineDashOffset=0;
        if(b.age<1.13)pin(c,x,y-1.38,.35,'!','#c52048');
      }else dizzy(x,y-.42);
      const landing=Math.max(0,1-b.age*4)+Math.max(0,(b.stun-.6)*3.95);
      insect(c,x,y,this.angle(b.a),2.96,REI[this.scene],t*(b.age<1.13?1.65:6),1-landing,landing*3.2);
    }
    const w=g.wasp;
    if(w&&!w.done&&!g.outcome) {
      const [x,y]=this.xy(w.x,w.y);
      disc(c,x,y,1.55,'#ff205962');ring(c,x,y,1.55,'#ba1338',.1);
      ring(c,x,y,1.48,'#fff3a6',.065,-PI/2,-PI/2+TAU*w.age/1.25);
      ring(c,x,y,1.45*(1-w.age/1.25)+.05,'#fff5c3',.045);
    }
  }
  wasp(g){
    const w=g.wasp,t=w.age,[x,y]=this.xy(w.x,w.y);
    const lift=clamp((1.25-t)*2.75,0,1)+clamp((t-1.38)*2.2,0,1);
    const from=lift*(3+(t<.4?(.4-t)*11:t>1.6?(t-1.6)*11:0));
    insect(this.c,x+w.sign*(t>1.25?-1:1)*from,y-.61*lift,Math.atan2(t>1.25?-.69:.69,-w.sign),
      2.44+.48*lift,-4,t*13,clamp(Math.min(t,2.06-t)*6,0,1),lift*(1.68+.23*sin(t*12)));
  }
  fx(g,dt){
    const c=this.c,t=this.frame;
    for(let i=this.dust.length-1;i>=0;i--){
      const p=this.dust[i];p.age+=dt;
      if(p.age>=p.life){this.dust.splice(i,1);continue}
      p.x+=p.vx*dt; p.y+=p.vy*dt;
      const v=Math.exp(-dt*2.8);p.vx*=v;p.vy*=v;
      const [x,y]=this.xy(p.x,p.y),a=p.age/p.life;
      shine(c,x,y-sin(a*Math.PI)*p.life*1.45,p.sz*(1-a*a),p.color);
    }
    for(let i=this.waves.length-1;i>=0;i--){
      const w=this.waves[i];w.age+=dt;
      if(w.age>.44){this.waves.splice(i,1);continue}
      const f=w.age/.44;
      tint(c,1-f,()=>ring(c,...this.xy(w.x,w.y),.25+(.8+.7*f)*f,w.color,.13-.1*f));
    }
    if(this.reduce)return;
    for(let i=0;i<22;i++){
      const x=(i*3.716+.25*sin(t+i)+.22*t)%this.sx,y=(i*7.32+.26*sin(.75*t+i)+.14*t)%this.sy;
      const a=clamp(sin(.7*t+i*39.2),0,1);
      if(!a)continue;
      if(this.scene===2)glow(c,'#ffe761',x,y,.32*a);
      disc(c,x,y,.039*a,'#fffad9');
    }
  }
  beacon(g) {
    const {u,ox,oy,c,w,h,d}=this;
    const point=(x,y)=>{const [a,b]=this.xy(x,y);return [a*u+ox,b*u+oy]};
    const [cx,cy]=point(g.x,g.y);
    let [x,y]=g.carry?g.l.home:g.dish,kind=g.carry?'home':g.i,replacement=false;
    if(g.storm){x=g.storm.x;y=g.storm.y;kind='leaf'}
    else if(g.needCover){
      kind='leaf';let best=Infinity;
      for(const [a,b] of g.l.leaves){
        const ds=Math.hypot(a-g.x,b-g.y);if(ds<best){best=ds;x=a;y=b}
      }
    }
    else if(g.seekHoney){
      kind=MEL;let best=Infinity;
      g.l.honey.forEach(([u,v],k)=>{
        const ds=Math.hypot(u-g.x,v-g.y);
        if(!g.taken[k]&&ds<best){best=ds;x=u;y=v}
      });
    }
    else if(!g.gathered){
      kind='ant';let best=1e3;
      for(const m of g.friends)if(!m.got){
        const ds=Math.hypot(m.x-g.x,m.y-g.y)-(m.replace?48:0);
        if(ds<best){best=ds;x=m.x;y=m.y;replacement=m.replace}
      }
    }
    const [tx,ty]=point(x,y);
    if(tx>14&&tx<w-14&&ty>this.hudTop&&ty<h-32)return;
    const radius=clamp(u*.51,16,26);
    const ax=radius*1.8,minY=this.hudTop+ax,maxY=h-ax;
    const dx=tx-cx,dy=ty-cy;
    const dist=Math.min(1,Math.max(0,Math.min(dx?(dx>0?w-ax-cx:ax-cx)/dx:99,dy?(dy>0?maxY-cy:minY-cy)/dy:99)));
    let sx=clamp(cx+dx*dist,ax,w-ax),sy=clamp(cy+dy*dist,minY,maxY);
    if(sy>h-112&&(sx>w-115||sx<103))sy=h-112;
    c.save();c.setTransform(d,0,0,d,0,0);
    pin(c,sx,sy,radius,kind,replacement?'#b34e13':kind===MEL||g.gathered&&!g.carry?'#8e4018':'#007763',Math.atan2(ty-sy,tx-sx),this.skin);
    c.restore();
  }
}
