// Continuous encounters. Physics and rendering share the exact landing zone and sweep.
import {W,H} from './levels.js';
const {min,max,hypot,cos,sin,atan2,abs}=Math;
const clamp=(v,lo,hi)=>max(lo,min(v,hi));
const diff=a=>atan2(sin(a),cos(a));

export function newHunter(g){
  return {x:g.x+(g.x<W/2?4.85:-4.85),y:g.y+.8,
    move:0,wait:2.7,attack:null,turn:1,last:[g.x,g.y],
    leaf:-1,under:0,lost:0,covered:false,cleared:false};
}
export const SHELTER=1.5, HIDE_TIME=.62, SWEEP=.48;
export function tongue(a) {
  const t=a.age-a.delay;
  const phase=clamp((t-.085)/SWEEP,0,1);
  const f=phase*phase*(3-2*phase);
  const arc=a.dir+a.sign*(2*f-1)*a.half;
  const len=a.len*clamp(min(t/.085,(SWEEP+.205-t)/.12),0,1);
  return {x:a.x+len*cos(arc),y:a.y+len*sin(arc),arc,len};
}
export function pursuit(g,dt){
  const h=g.hunter, hard=g.l.hard;
  const k=g.l.leaves.findIndex(([x,y])=>hypot(x-g.x,y-g.y)<=SHELTER);
  if(h.leaf!==k){
    h.under=0;h.leaf=k;h.covered=false;
    if(k>=0)g.send('takeCover',...g.l.leaves[k]);
    else g.history=[{x:g.x,y:g.y}];
  }
  h.wait=max(0,h.wait-dt);
  if(k>=0){
    h.under+=dt;
    if(h.under>=HIDE_TIME){
      h.lost=hard?2.35:3.3;
      if(!h.covered){
        h.covered=true;g.hiddenCount++;g.cool=0;
        if(g.carry)h.cleared=true;
        g.send('escape',...g.l.leaves[k],h.cleared);
      }
    }
  }else h.lost=max(0,h.lost-dt);

  const a=h.attack;
  if(a) {
    a.age+=dt;
    if(a.age>=a.delay && !a.start){a.start=true;g.send('lick',a.x,a.y)}
    if(a.age>=a.delay && a.age<=a.delay+SWEEP+.205 && !a.hit && k<0) {
      const fx=g.x-a.x,fy=g.y-a.y,dis=hypot(fx,fy),theta=atan2(fy,fx);
      if(dis<=a.len && (dis<.28 || abs(diff(theta-a.dir))<=a.half)){
        const {len,arc}=tongue(a),proj=clamp(fx*cos(arc)+fy*sin(arc),0,len);
        if(len>.05&&hypot(fx-proj*cos(arc),fy-proj*sin(arc))<.64){
          a.hit=true;g.harm('anteater',a.x,a.y,true);
        }
      }
      // A língua também arranca qualquer formiga da fila.
      if(!a.hit&&g.shield<=0&&!g.outcome){
        const {len,arc}=tongue(a);
        const m=len>.05&&g.mates.find(b=>{const u=b.x-a.x,v=b.y-a.y,p=clamp(u*cos(arc)+v*sin(arc),0,len);return hypot(u-p*cos(arc),v-p*sin(arc))<.5});
        if(m){a.hit=true;g.separate(m,a.x,a.y)}
      }
    }
    if(a.age>a.delay+SWEEP+.31){
      h.attack=null;h.wait=hard?1.6:2.1;
    }
    return;
  }
  const seeking=k<0 && !h.lost;
  if(seeking){h.last[0]=g.x;h.last[1]=g.y}
  const scan=seeking?0:min(1,h.under*2+h.lost);
  const dx=h.last[0]+scan*3.2*sin(g.t*1.13)-h.x;
  const dy=h.last[1]+scan*2.5*cos(g.t*1.13)-h.y;
  const d=hypot(dx,dy);
  const speed=seeking?(hard?5.42:5.02)+min(1.3,max(0,d-6)*.24):3.3;
  const step=min(d,max(0,d-(seeking?1.3:0))*dt*4,dt*speed);
  if(d>0){h.x+=dx/d*step;h.y+=dy/d*step;h.move+=step}
  if(!seeking||h.wait>0||d>(hard?4:3.7))return;
  const lead=min(.58,2/(hypot(g.vx,g.vy)||1));
  h.turn*=-1;
  h.attack={x:h.x,y:h.y,dir:atan2(dy+g.vy*lead,dx+g.vx*lead),
    len:hard?6.9:6.3,half:hard?1.05:.93,sign:h.turn,
    age:0,delay:hard?1.04:1.28,hit:false,start:false};
  g.send('inhale',h.x,h.y);
}

// Test an ant's head AND abdomen by sweeping a disc between the two body centers.
// The drawn warning uses this same function, with the same positions as the sprites.
export function wetTarget(g,spot) {
  let best=null, dist=Infinity;
  function check(x,y,angle,half,thickness,mate=null){
    const dx=spot.x-x,dy=spot.y-y,c=cos(angle),s=sin(angle);
    const proj=clamp(dx*c+dy*s,-half,half);
    if(hypot(dx-proj*c,dy-proj*s)>spot.r+thickness)return;
    const d=hypot(dx,dy);
    if(d>=dist)return;
    best={x,y,mate};dist=d;
  }
  const lift=g.carry?clamp((g.t-g.carryAt)/.4,0,1):0;
  if(g.carry)check(g.x*lift+g.dish[0]*(1-lift),g.y*lift+g.dish[1]*(1-lift),0,0,.81);
  const size=g.carry?.296:.355;
  check(g.x+.94*lift*cos(g.a),g.y+.94*lift*sin(g.a),g.a,size,size);
  for(const m of g.mates)check(m.x,m.y,m.a,.25,.247,m);
  return best;
}

// An impact affects the nearest ant or the load. Two simultaneous drops form
// one wave. The second cannot remove another ant or give a spurious dodge.
function land(g,a){
  const r=g.rain,hit=wetTarget(g,a),wave=a.wave;
  g.send('splash',a.x,a.y,a.flank);
  if(hit){
    if(!wave.hit){
      wave.hit=true;
      r.streak=0;
      a.victim={x:hit.x,y:hit.y,ant:!!hit.mate};
      if(hit.mate)g.separate(hit.mate,a.x,a.y);
      else g.harm('rain',a.x,a.y,true);
      g.shield=.53;
      r.next=max(r.next,g.t+(hit.mate?2.25:1.31));
    }else a.saved=true;
  }
  if(!--wave.left&&!wave.hit){
    r.avoided++;r.streak++;
    if(r.streak%3===0)g.cool=0;
    g.send('dodge',g.x,g.y,r.streak);
  }
}
// Drops commit to a position, including the entire warning and fall. No homing.
export function downpour(g,dt) {
  const r=g.rain,hard=g.l.hard;
  for(let i=r.drops.length-1;i>=0;i--){
    const a=r.drops[i];a.age+=dt;
    if(!a.done && a.age>=a.delay){
      a.done=true;
      land(g,a);
      if(g.outcome)return;
    }
    if(a.age>a.delay+4.1)r.drops.splice(i,1);
  }
  if(g.t<r.next)return;
  const j=r.n++,flow=[.44,1.08,.94,.18,1.06,.86][j%6];
  const delay=hard?1.34:1.59;
  const lead=min(flow*delay,(g.carry?5.65:7.4)/(hypot(g.vx,g.vy)||1));
  const x=clamp(g.x+g.vx*lead,.6,W-.6),y=clamp(g.y+g.vy*lead,.6,H-.6);
  const wave={hit:false,left:0};
  function queue(x,y,wait,flank=false){
    wave.left++;
    r.drops.push({x,y,r:flank?1.14:1.48,delay:wait,age:0,done:false,flank,wave});
  }
  queue(x,y,delay);
  if(hard?j%2===1:j%4===3){
    // A second mark closes one side, always leaving the other side open.
    const a=g.a+(j%3?1:-1)*1.33;
    const xx=x+3.75*cos(a),yy=y+3.75*sin(a);
    if(xx>0&&xx<W&&yy>0&&yy<H)queue(xx,yy,delay+.26,true);
  }
  r.next=g.t+(hard?2.14:2.58)+sin(j*1.31)*.26;
  g.send('mark',x,y);
}
export const isWet=(g)=>g.rain?.drops.some(a=>a.done&&a.age<a.delay+3.65&&
  hypot(g.x-a.x,(g.y-a.y)*1.27)<a.r*.87);
