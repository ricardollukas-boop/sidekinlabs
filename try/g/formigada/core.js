import {levels, W, H, scarves, forecasts, challenges,par} from './levels.js';
import {newHunter, pursuit, downpour, isWet} from './hazards.js';
import {newSlipper,swat} from './slipper.js';
import {novoMundo,mundo,abrigo,naLama} from './mundos.js';
import {cosmeticProfile,finishTasks,premiar} from './skins.js';
import {carregar,somar,venceuDia} from './conquistas.js';
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), TAU=Math.PI*2;
export const angleDiff=(start,end)=>Math.atan2(Math.sin(end-start),Math.cos(end-start));
const length=Math.hypot, near=(o,p,r)=>length(o.x-p[0],o.y-p[1])<=r;
export const SOLO=.36, GROUP=.94, CHARGE=2.65;
export function fits(l,x,y,r) {
  return x>=r && x<=W-r && y>=r && y<=H-r && l.stones.every(([a,b,s])=>length(a-x,b-y)>=s+r-1e-6);
}
function resolve(l,p,r) {
  let blocked=false;
  // Iterate to handle walls that meet the rim of the board.
  for(let k=0;k<7;k++){
    p.x=clamp(p.x,r,W-r); p.y=clamp(p.y,r,H-r);
    let again=false;
    for(const [a,b,s] of l.stones){
      const dx=p.x-a,dy=p.y-b,d2=dx*dx+dy*dy,m=s+r;
      if(d2>=m*m) continue;
      const f=(m+.0001)/(Math.sqrt(d2)||.0001);
      p.x=a+(d2?dx*f:m+.0001);p.y=b+dy*f;
      blocked=again=true;
    }
    if(!again)break;
  }
  return blocked;
}
export function patrolAt(p,t) {
  const [x,y,u,v,s]=p.path, len=length(u-x,v-y);
  const t1=(t*Math.abs(s)/len+p.phase)%2;
  let q=t1<=1?t1:2-t1;
  const round=.08;
  // A smooth turnaround; constant speed through the middle.
  q=(q<round?q*q/(2*round):q>1-round?1-round-(1-q)**2/(2*round):q-round/2)/(1-round);
  p.x=x+(u-x)*q;p.y=y+(v-y)*q;
  p.dir=Math.atan2(v-y,u-x)+(t1>1?Math.PI:0);
  p.roll=q*len;
}
function clearLine(l,x,y,u,v,cap){
  let len=0;
  while(len+.13<cap&&fits(l,x+(len+.13)*u,y+(len+.13)*v,.74))len+=.13;
  return len;
}
function extendPatrol(l,[x,y,ex,ey,s]){
  const len=length(x-ex,y-ey),u=(ex-x)/len,v=(ey-y)/len;
  const front=clearLine(l,ex,ey,u,v,3.5),back=clearLine(l,x,y,-u,-v,3.5);
  return [x-u*back,y-v*back,ex+u*front,ey+v*front,s*1.08];
}
// A beetle leaves its ordinary track only if it can see the queue. The amber
// lane is committed once, and the beetle walks back from wherever it was stunned.
function roam(p,g,dt){
  p.walk+=dt;
  const b=p.run;
  if(b){
    b.delay-=dt;
    if(b.delay>0)return;
    b.at=clamp(b.at+dt*(b.back?-3.6:b.speed),0,b.len);
    p.x=b.x+b.at*b.u;p.y=b.y+b.at*b.v;
    p.dir=Math.atan2(b.v,b.u)+(b.back?Math.PI:0);
    if(b.back&&b.at===0){p.run=null;p.next=g.t+(g.i<5?4.05:3.65)}
    if(!b.back&&b.at===b.len){b.back=true;b.delay=.28;p.dir+=Math.PI}
    return;
  }
  p.t+=dt;patrolAt(p,p.t);
  if(g.t<p.next||g.wasp||g.boss||g.l.boss&&g.carry||g.patrols.some(v=>v.run&&!v.run.back))return;
  p.next=g.t+.19;
  const reach=g.i?6.65:5.5;
  const prey=g.carry?[g]:[...g.mates].reverse().concat(g);
  for(const pt of prey){
    const d=length(p.x-pt.x,p.y-pt.y);
    if(d<1.45||d>reach)continue;
    const u=(pt.x-p.x)/d,v=(pt.y-p.y)/d;
    const len=clearLine(g.l,p.x,p.y,u,v,d+1.45);
    if(len<d-.18)continue;
    const warn=g.i===0?1.22:g.i<10?1.02:.92;
    p.run={x:p.x,y:p.y,u,v,len,at:0,delay:warn,warn,back:false,speed:g.i?7.65:6.68};
    p.dir=Math.atan2(v,u);
    g.send('chase',p.x,p.y);break;
  }
}
// Each leaf is reachable in a straight line with the current load.
function findLeaf(g,replace=false){
  const l=g.l;
  let best=-Infinity,spot=[g.x,g.y];
  function check(x,y){
    const dx=x-g.x,dy=y-g.y,d=length(dx,dy);
    let room=Math.min(x,y,W-x,H-y);
    if(d<1.8||d>7.5||room<g.r)return;
    for(const [a,b,s] of l.stones){
      const q=clamp(((a-g.x)*dx+(b-g.y)*dy)/(d*d),0,1);
      if(length(g.x+q*dx-a,g.y+q*dy-b)<s+g.r-1e-4)return;
      room=Math.min(room,length(x-a,y-b)-s);
    }
    let val=-Math.abs(d-(replace?6.8:g.carry?6.13:6.8))-Math.max(0,2.05-room)*8;
    val+=.45*Math.sin((x+y)*1.345+g.i+g.losses);
    if(replace)for(const {path:[a,b,ex,ey]} of g.patrols){
      const q=clamp(((x-a)*(ex-a)+(y-b)*(ey-b))/((ex-a)**2+(ey-b)**2),0,1);
      val-=Math.max(0,2.3-length(x-a-q*(ex-a),y-b-q*(ey-b)))*3.1;
    }
    for(const [a,b] of [l.home,g.dish])val-=Math.max(0,2.8-length(x-a,y-b))*1.4;
    for(const m of g.friends)if(!m.got)val-=Math.max(0,2.15-length(x-m.x,y-m.y))*1.5;
    l.honey.forEach(([a,b],n)=>{if(!g.taken[n])val-=Math.max(0,1.95-length(x-a,y-b))});
    if(val>best){best=val;spot=[x,y]}
  }
  for(let j=0;j<60;j++){
    const a=j*TAU/60,ux=Math.cos(a),uy=Math.sin(a);
    for(const size of [6.8,5.1,6.13,4.1,3.1,2.25])check(g.x+size*ux,g.y+size*uy);
  }
  return spot;
}
export class Game{
  constructor(i,dia=null) {
    // Negative slots are short independent challenges. They never advance the campaign.
    this.slot=i;this.dia=dia;this.trial=i<0||!!dia;
    this.l=dia?dia.l:i<0?challenges[-1-i]:levels[i];const l=this.l;
    this.i=dia?dia.i:l.pastry??i;this.dish=l.dish;this.dropped=false;
    this.forecast=l.forecast||forecasts[dia?dia.i:i]||[];
    this.storm=null;this.passed=0;this.hiddenCount=0;this.frost=0;
    this.losses=0;this.stray=null;this.beetleStuns=0;
    this.leftHome=false;this.wasOpen=false;this.gateSince=-10;
    this.x=l.home[0];this.y=l.home[1];
    this.a=Math.atan2(l.friends[0][1]-this.y,l.friends[0][0]-this.x);
    this.friends=l.friends.map(([x,y],n)=>({x,y,n,a:n*1.9,got:false,walk:0}));
    this.patrols=l.patrols.map((path,n)=>{
      const isBerry=path[4]<0;
      const p={path:isBerry?path:extendPatrol(l,path),phase:.23+n*.69,t:0,stun:0,
        isBerry,r:isBerry?.56:.65,next:1.82+n,run:null,walk:0};
      patrolAt(p,0);p.a=p.dir;return p;
    });
    this.history=[{x:this.x,y:this.y}];
    this.mates=[];this.taken=[false,false,false];this.events=[];this.hot=false;
    this.playing=false;this.outcome='';this.lives=dia?.regra==='umavida'?1:3;this.escuro=dia?.regra==='escuro';this.carry=false;this.slow=false;
    this.t=this.dist=this.shield=this.dash=this.cool=this.stageTime=this.honey=this.blockTime=0;
    this.vx=this.vy=this.dx=this.dy=this.sinceDash=0;this.sinceHit=9;this.needWait=0;
    this.boss=null;this.wasp=null;this.nextWasp=4;this.nextBoss=0;this.nRush=0;this.nDive=0;
    this.foundJam=false;this.lastBlock=-5;this.dashes=0;this.hitType='';this.carryAt=0;
    this.tight=0;
    this.rain=l.climate==='rain'?{next:1.45,n:0,avoided:0,streak:0,drops:[]}:null;
    this.hunter=l.climate==='anteater'?newHunter(this):null;
    this.hand=l.climate==='slap'?newSlipper():null;
    this.desvios=0;this.abrigo=null;this.mundo=novoMundo(this);
  }
  get gathered(){return this.mates.length===this.friends.length}
  get needCover(){return this.carry && this.hunter && !this.hunter.cleared}
  get fullPantry(){return this.honey===this.l.honey.length}
  get homeOpen(){return this.fullPantry&&this.gathered&&this.carry&&!this.storm&&!this.needCover&&this.passed===this.forecast.length}
  get seekHoney(){return this.gathered&&!this.fullPantry&&!this.needCover&&!this.dropped}
  get missing(){return this.friends.some(m=>m.replace&&!m.got)}
  get r(){return this.carry?GROUP:SOLO}
  send(kind,x=this.x,y=this.y,data=0){this.events.push({kind,x,y,data})}
  action(ux,uy){
    if(this.dia?.regra==='semarrancada')return false;
    if(this.storm?.hit)return false;
    if(this.outcome || this.cool>0 || this.dash>0 || (this.carry && this.t-this.carryAt<.42))return false;
    this.playing=true; const h=length(ux,uy);
    this.dx=h>.05?ux/h:Math.cos(this.a);
    this.dy=h>.05?uy/h:Math.sin(this.a);
    this.dashes++;this.dash=this.carry?.29:.26;
    this.cool=CHARGE;this.sinceDash=0;
    this.send('dash');return true;
  }
  harm(type,x,y,pierce=false){
    if(this.outcome||(!pierce&&this.dash>0)||(this.shield>0&&type!=='rain'&&type!=='slap'))return;
    this.dash=0;
    this.lives--;this.shield=1.7;this.sinceHit=0;this.hitType=type;
    const a=Math.atan2(this.y-y,this.x-x);
    this.vx=Math.cos(a)*5;this.vy=Math.sin(a)*5;
    this.send('hurt',x,y,type);
    if(!this.lives){this.outcome='lost';this.send('lost')}
  }
  // Test actual animated ant centers, including the one at the front of the load.
  // Only the first contact in a grace period counts, even against multiple insects.
  contact(kind,x,y,r) {
    if(this.outcome)return false;
    const off=this.carry?.94*clamp((this.t-this.carryAt)*2.5,0,1):0;
    const head=length(this.x+off*Math.cos(this.a)-x,this.y+off*Math.sin(this.a)-y)<r+SOLO;
    const body=this.carry&&length(this.x-x,this.y-y)<r+.69;
    let m=null,d=r+.34;
    for(const ant of this.mates){
      const distance=length(ant.x-x,ant.y-y);
      if(distance<d){d=distance;m=ant}
    }
    if(!head&&!body&&!m)return false;
    if((head||this.carry)&&this.dash>0){
      if(kind==='beetle'||kind==='boss')this.beetleStuns++;
      this.send('stun',x,y,kind);return true;
    }
    if(this.shield>0)return false;
    if(!this.mates.length){this.harm(kind,x,y);return false}
    this.separate(m||this.mates[0],x,y);
    return false;
  }
  separate(leaving,x,y){
    const n=leaving.n;
    this.mates.splice(this.mates.indexOf(leaving),1);
    this.stray={...leaving,t:this.t,a:Math.atan2(leaving.y-y,leaving.x-x)};
    const load=this.carry;
    if(load){
      this.dropped=true;this.carry=false;this.dish=[this.x,this.y];
      this.boss=null;this.history=[{x:this.x,y:this.y}];
      this.needWait=2.4;
    }
    this.dash=0;this.cool=0;this.vx*=.32;this.vy*=.32;
    this.shield=1.65;this.sinceHit=0;this.losses++;
    let [rx,ry]=findLeaf(this,true);
    if(length(rx-this.x,ry-this.y)<1.8){
      // A narrow corner can exclude every straight path. The entrance and original
      // dish have already been validated as reachable from every stage.
      [rx,ry]=near(this,this.l.home,4)?this.l.dish:this.l.home;
    }
    this.friends[n]={x:rx,y:ry,n,a:0,got:false,walk:0,replace:true,born:this.t};
    this.send('separate',leaving.x,leaving.y,load);
  }
  // The player controls the leader on the way out and the center of the load on return.
  update(dt,ux=0,uy=0) {
    if(this.outcome)return;
    const il=length(ux,uy);
    if(il>.01)this.playing=true;
    if(!this.playing)return;
    if(il>1){ux/=il;uy/=il}
    this.t+=dt;this.stageTime+=dt;this.sinceHit+=dt;this.sinceDash+=dt;
    this.cool=Math.max(0,this.cool-dt);
    this.shield=Math.max(0,this.shield-dt);
    this.frost=Math.max(0,this.frost-dt);
    if(this.stray&&this.t-this.stray.t>1.12)this.stray=null;
    if(this.storm?.hit){this.strike(dt);this.follow(dt,0);return}
    this.needWait-=dt;
    const l=this.l, x=this.x, y=this.y;
    this.slow=l.jam.some(j=>near(this,j,j[2]));
    if(this.slow&&!this.foundJam){this.foundJam=true;this.send('jam')}
    const loading=this.carry&&this.t-this.carryAt<.4;
    if(loading){this.vx=this.vy=0}
    else if(this.dash>0) {
      this.vx=this.dx*(this.carry?11.4:14.7);
      this.vy=this.dy*(this.carry?11.4:14.7);
    } else if(!(this.lives<3 && this.sinceHit<.095)){
      const v=(this.carry?3.85:5.35)*(this.slow?.46:isWet(this)?.69:this.frost?.65:naLama(this)?.6:1);
      const f=1-Math.exp(-dt*(this.frost?5:il<.01?25:this.carry?15:23));
      this.vx+=(ux*v-this.vx)*f; this.vy+=(uy*v-this.vy)*f;
    }
    this.x+=dt*this.vx;this.y+=dt*this.vy;
    if(this.hunter?.leaf>=0&&!il&&!this.dash){
      const [lx,ly]=l.leaves[this.hunter.leaf],ease=1-Math.exp(-dt*8.8);
      this.x+=(lx-this.x)*ease;this.y+=(ly-this.y)*ease;
    }
    this.abrigo=abrigo(this);
    if(this.abrigo&&!il&&!this.dash){
      const f=1-Math.exp(-dt*7);this.x+=(this.abrigo[0]-this.x)*f;this.y+=(this.abrigo[1]-this.y)*f;
    }
    const blocked=resolve(l,this,this.r),d=length(this.x-x,this.y-y);
    if(blocked&&this.carry&&d<dt*.9&&il>.3) this.blockTime+=dt; else this.blockTime=0;
    if(this.blockTime>.32 && this.t-this.lastBlock>4){this.send('narrow');this.lastBlock=this.t}
    if(d>.0003)this.a+=angleDiff(this.a,Math.atan2(this.y-y,this.x-x))*(1-Math.exp(-dt*(this.dash?38:this.carry?13:24)));
    this.dist+=d;
    if(!this.carry) {
      const prev=this.history.at(-1);
      if(length(prev.x-this.x,prev.y-this.y)>=.075){
        this.history.push({x:this.x,y:this.y});
        if(this.history.length>120)this.history.shift();
      }
      for(const p of this.friends)if(!p.got&&length(p.x-this.x,p.y-this.y)<=1.16) {
        this.mates.push(p);p.got=true; this.stageTime=0;
        this.send('friend',p.x,p.y,this.mates.length);
      }
    }
    l.honey.forEach(([hx,hy],n)=>{
      if(!this.taken[n]&&length(hx-this.x,hy-this.y)<(this.carry?1.26:.94)){
        this.taken[n]=true;this.honey++;this.cool=0;this.send('honey',hx,hy,this.honey);
      }
    });
    if(!this.storm&&!this.carry&&near(this,this.dish,1.32)){
      if(this.gathered){
        this.carry=true;this.stageTime=0;this.carryAt=this.t;
        this.dash=this.vx=this.vy=this.cool=0;
        if(!this.rain&&!this.hand)this.shield=Math.max(.92,this.shield);
        this.nextBoss=this.t+(this.dropped?2.05:.82);this.wasp=null;this.nextWasp=this.t+(l.boss?3:1.25);
        this.dropped=false;
        resolve(l,this,GROUP);this.send('pickup');
      }else if(this.needWait<=0){this.send('need');this.needWait=3}
    }
    if(this.hunter)pursuit(this,dt);
    if(this.outcome)return;
    this.follow(dt,d);
    if(this.rain)downpour(this,dt);
    if(this.hand)swat(this,dt);
    if(this.mundo)mundo(this,dt);
    if(this.outcome)return;
    if(this.storm)this.checkCover();
    else {
      const target=this.forecast[this.passed]?.[1];
      if(target!==undefined && (target==='load'?this.carry&&this.t-this.carryAt>=.66:this.mates.length>=target))this.warn();
    }
    if(!this.storm)for(const p of this.patrols){
      if(p.stun>0){p.stun-=dt;continue;}
      if(p.isBerry){p.t+=dt;patrolAt(p,p.t)}
      else roam(p,this,dt);
      p.a+=angleDiff(p.a,p.dir)*(1-Math.exp(-dt*14));
      if(!p.isBerry) {
        if(this.contact('beetle',p.x,p.y,p.r)){
          p.stun=1.65;p.next=this.t+4.3;
          if(p.run){p.run.back=true;p.run.delay=0}
        }
      } else if(length(this.x-p.x,this.y-p.y)<(this.carry?.77:.36)+p.r) {
        if(this.dash>0) {
          p.stun=1.35;this.send('stun',p.x,p.y);
        } else this.harm('berry',p.x,p.y);
      } else if(this.shield<=0){
        // O que rola também derruba quem estiver no meio da fila.
        const m=this.mates.find(a=>length(a.x-p.x,a.y-p.y)<p.r+.3);
        if(m)this.separate(m,p.x,p.y);
      }
    }
    if(!this.storm&&l.wasp)this.dive(dt);
    if(!this.storm&&l.boss && this.carry)this.rush(dt);
    if(!this.outcome)this.gate();
    if(this.dash>0){
      this.dash=Math.max(0,this.dash-dt);
      if(!this.dash){
        this.vx*=.25;this.vy*=.25;
        if(!this.hunter&&!this.rain&&!this.hand)this.shield=Math.max(.12,this.shield);
      }
    }
  }
  gate(){
    const open=this.homeOpen;
    if(open!==this.wasOpen){
      this.wasOpen=open;this.gateSince=this.t;
      if(open)this.send('open',...this.l.home);
    }
    if(!near(this,this.l.home,1.65)){this.leftHome=true;return}
    if(open&&near(this,this.l.home,1.36)){this.outcome='won';this.send('won');return}
    if(!open&&this.leftHome&&!this.storm){
      this.send(this.needCover?'scent':'sealed');
      this.leftHome=false;
    }
  }
  warn(){
    const type=this.forecast[this.passed][0];
    const [x,y]=findLeaf(this);
    const wind=type==='wind'?(this.l.home[0]<W/2?1:-1):0;
    const len=this.trial&&!this.dia?[4.3,3.65,3.25][this.passed]:
      (this.i<7?4.35:this.i<12?3.85:3.5)+(this.slow?.75:0);
    this.storm={type,x,y,wind,start:this.t,len,hit:false,hidden:false,elapsed:0,
      duration:1.61,landed:false};
    this.wasp=this.boss=null;
    this.cool=this.dash=0;this.vx*=.24;this.vy*=.24;
    this.send('forecast',x,y,type);
  }
  checkCover(){
    const s=this.storm;
    s.hidden=length(this.x-s.x,this.y-s.y)<=1.29;
    if(!s.hidden&&this.t-s.start<s.len)return;
    s.hit=true;
    this.vx=this.vy=this.dash=0;
    if(s.hidden){
      this.hiddenCount++;this.cool=0;this.send('hide',s.x,s.y,s.type);
    }else this.send('exposed',this.x,this.y,s.type);
  }
  strike(dt){
    const s=this.storm;
    s.elapsed+=dt;
    const u=s.elapsed,hit=.62;
    if(s.hidden){
      const f=1-Math.exp(-dt*11);
      this.x+=f*(s.x-this.x);this.y+=f*(s.y-this.y);
    }else if(s.wind&&u>hit&&u<hit+.64)this.x+=dt*6.7*s.wind*Math.sin(Math.PI*(u-hit)/.64);
    resolve(this.l,this,this.r);
    if(!s.landed&&u>=hit){
      s.landed=true;this.send('impact',this.x,this.y,s.type);
      if(!s.hidden){
        // Dash gets you to the leaf. It cannot replace cover.
        this.shield=0;this.harm(s.type,this.x,this.y);this.vx=this.vy=0;
        if(s.type==='snow')this.frost=3.2;
      }
    }
    if(u>=s.duration){
      this.storm=null;this.passed++;this.shield=1.34;
      this.nextWasp=this.t+(this.l.boss?3.4:2);this.nextBoss=this.t+1.32;
      this.history=[{x:this.x,y:this.y}];this.send('clear',this.x,this.y,s.hidden);
    }
  }
  follow(dt,d){
    // Walk backward through the real polyline, so the party rounds the same obstacles.
    const rush=this.dash>0||this.dashes>0&&this.sinceDash<.55;
    this.tight+=((rush?1:0)-this.tight)*(1-Math.exp(-dt*(rush?17:5.3)));
    let j=this.history.length-1, arc=0, sx=this.x,sy=this.y;
    for(let i=0;i<this.mates.length;i++){
      const m=this.mates[i];let tx,ty,aim;
      if(!this.carry&&(this.storm?.hidden||this.hunter?.leaf>=0||this.abrigo)) {
        const b=this.a+(i+1)*TAU/(this.mates.length+1);
        tx=this.x+.88*Math.cos(b);ty=this.y+.88*Math.sin(b);aim=this.a+.21*Math.sin(i);
      }else if(this.carry) {
        const a=this.a+TAU*(i+1)/(this.mates.length+1);
        tx=this.x+Math.cos(a)*.94;ty=this.y+Math.sin(a)*.94;aim=this.a;
      }else{
        const back=(i+1)*(.99-this.tight*.26)+.14;
        tx=sx;ty=sy;aim=m.a;
        while(j>=0){
          const pt=this.history[j],dl=length(pt.x-sx,pt.y-sy);
          if(arc+dl>=back && dl>0) {
            tx=sx+(pt.x-sx)*(back-arc)/dl;ty=sy+(pt.y-sy)*(back-arc)/dl;
            aim=Math.atan2(sy-pt.y,sx-pt.x); break;
          }
          tx=sx=pt.x;ty=sy=pt.y;arc+=dl;j--;
        }
        if(j<0&&(this.passed>0||this.dropped||this.hunter||this.mundo)){
          const a=(i+1)*TAU/(this.mates.length+1)+this.a, r=.88*clamp(back-arc,0,1);
          tx+=r*Math.cos(a);ty+=r*Math.sin(a);aim=this.a;
        }
      }
      const f=this.carry? (this.t-this.carryAt>.41?1:1-Math.exp(-dt*14)):1-Math.exp(-dt*23);
      const d2=length(tx-m.x,ty-m.y)*f;
      m.x+=(tx-m.x)*f;m.y+=(ty-m.y)*f;m.walk+=Math.min(.28,this.carry?d:d2);
      m.a+=angleDiff(m.a,aim)*(1-Math.exp(-dt*26));
    }
  }
  dive(dt){
    // The telegraph remains at a fixed landing spot for 1.25 s.
    if(!this.wasp&&!this.boss&&this.t>=this.nextWasp&&!this.patrols.some(b=>b.run&&!b.run.back)) {
      this.wasp={x:this.x,y:this.y,age:0,done:false,sign:++this.nDive%2?-1:1};
      this.send('buzz');
    }
    const w=this.wasp;if(!w)return;
    w.age+=dt;
    if(w.age>=1.25&&!w.done){
      w.done=true;this.send('land',w.x,w.y);
      this.contact('wasp',w.x,w.y,1.18);
    }
    if(w.age>2.06){this.wasp=null;this.nextWasp=this.t+this.l.wasp-2.06}
  }
  rush(dt){
    if(!this.boss&&!this.wasp&&this.t>=this.nextBoss) {
      const aim=Math.atan2(this.l.home[1]-this.y,this.l.home[0]-this.x)+((this.nRush++%2)?1.16:-1.04);
      let best=0,dir=aim;
      for(let n=0;n<24;n++){
        const a=aim+(n%2?-1:1)*Math.ceil(n/2)*TAU/24;
        let space=.14;
        while(space<6.1&&fits(this.l,this.x+space*Math.cos(a),this.y+space*Math.sin(a),.6))space+=.14;
        if(space>best){best=space;dir=a}
        if(space>6)break;
      }
      const dx=-Math.cos(dir),dy=-Math.sin(dir), dist=best-.14;
      const x=this.x-dx*dist,y=this.y-dy*dist;
      let beyond=.14;
      while(beyond<5&&fits(this.l,this.x+beyond*dx,this.y+beyond*dy,.58))beyond+=.14;
      this.boss={x,y,dx,dy,left:dist+beyond-.14,a:dir+Math.PI,age:0,stun:0};
      this.send('warning',x,y);
    }
    const b=this.boss;
    if(!b)return;
    b.age+=dt;
    if(b.stun){
      b.stun+=dt;
      if(b.stun>.85){this.boss=null;this.nextBoss=this.t+.7}
    }else if(b.age>=1.13){
      const step=Math.min(dt*12,b.left);b.x+=b.dx*step;b.y+=b.dy*step;b.left-=step;
      if(this.contact('boss',b.x,b.y,.75))b.stun=dt;
      if(b.left<=0){b.stun=dt;this.send('land',b.x,b.y)}
    }
  }
}

export function score(g){
  if(g.outcome!=='won'||!g.homeOpen)return 0;
  return 1|(g.trial||g.t<=par[g.i]+1e-6?2:0)|(g.lives===3&&!g.losses?4:0);
}
export function count(mask){return (mask&1)+((mask>>1)&1)+((mask>>2)&1)}
export const starTotal=p=>p.records.reduce((s,r)=>s+count(r.mask),0);
export const cleared=p=>{const i=p.records.findIndex(r=>r.mask===0);return i<0?levels.length:i};
export function profile(o={}){
  o=o||{};
  let p={bestRush:Number.isSafeInteger(o.bestRush)&&o.bestRush>=0?o.bestRush:0,sound:o.sound!==false,music:o.music!==false,wide:o.wide===true,scarf:0,records:levels.map((l,i)=>{
    const r=o.records?.[i],m=r?.mask;
    if(!Number.isInteger(m)||m<1||m>7||!(m&1))return {mask:0,time:0};
    return {mask:m,time:Number.isFinite(r.time)&&r.time>0?r.time:0};
  })};
  if(Number.isInteger(o.scarf)&&scarves[o.scarf]?.need<=starTotal(p))p.scarf=o.scarf;
  p.coverBest=Number.isInteger(o.coverBest)?clamp(o.coverBest,0,5):0;
  p.runs=challenges.map((l,k)=>{
    const t=o.runs?.[k];
    return Number.isFinite(t)&&t>0?t:0;
  });
  carregar(p,o);
  cosmeticProfile(p,o,starTotal(p));
  return p;
}
// Contadores das conquistas. Vale para qualquer partida que terminou, com vitória ou não.
export function contar(g,p){somar(p,g);premiar(p,starTotal(p))}
export function record(g,p) {
  const earned=score(g);
  if(!earned)return;
  if(g.dia){venceuDia(p,g);premiar(p,starTotal(p));return}
  if(g.trial){
    const k=-1-g.slot;
    p.runs[k]=Math.min(p.runs[k]||Infinity,g.t);
    p.coverBest=Math.max(p.coverBest,p.runs.filter(Boolean).length);
  }else{
    if(g.i>cleared(p))return;
    const r=p.records[g.i];
    r.mask|=earned;
    if(!r.time||g.t<r.time)r.time=g.t;
  }
  finishTasks(p,g,earned,starTotal(p));
}
