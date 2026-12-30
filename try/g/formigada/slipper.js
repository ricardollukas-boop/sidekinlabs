import {W,H} from './levels.js';
// Coordinates on the illustrated sole. The hand, fingers and sleeve are harmless.
// The SAME outline is used for the landing zone, victims and jam traps.
export const unit=1/148,origin=498,axis=444;
export const sole=[[15,448],[25,382],[52,320],[93,269],[143,231],[211,201],
  [291,182],[390,179],[492,190],[616,213],[818,275],[873,282],[1060,276],
  [1117,287],[1160,319],[1187,371],[1199,443],[1194,504],[1171,546],
  [1118,587],[1057,607],[879,612],[790,616],[615,659],[446,696],
  [327,705],[233,697],[158,675],[95,638],[48,581],[24,524]]
  .map(([x,y])=>[(x-origin)*unit,(y-axis)*unit]);
const {cos,sin,hypot,PI}=Math;
const clamp=(t,lo=0,hi=1)=>Math.max(lo,Math.min(hi,t));
const ease=t=>clamp(t)**2*(3-2*clamp(t));
// Squared distance to the silhouette, including its concave arch.
function gap(x,y){
  let [x1,y1]=sole[sole.length-1],inside=false,sq=Infinity;
  for(const [x2,y2] of sole){
    const u=x2-x1,v=y2-y1,a=x-x1,b=y-y1;
    if((y1>y)!==(y2>y)&&a<u*b/v)inside=!inside;
    const t=clamp((a*u+b*v)/(u*u+v*v));
    sq=Math.min(sq,(a-u*t)**2+(b-v*t)**2);x1=x2;y1=y2;
  }
  return inside?0:sq;
}
function touches(p,x,y,r){
  const a=x-p.x,b=y-p.y;
  if(a*a+b*b>(5+r)**2)return false;
  return gap(a*p.cx+b*p.cy,b*p.cx-a*p.cy)<=r*r;
}
export function slipperTarget(g,p){
  let nearest=null,dist=Infinity;
  function test(x,y,r,angle=null,mate=null){
    const d=hypot(x-p.x,y-p.y);
    if(d>=dist)return;
    const a=r*cos(angle),b=r*sin(angle);
    if(!touches(p,x,y,r)&&(angle===null||
       (!touches(p,x+a,y+b,r)&&!touches(p,x-a,y-b,r))))return;
    nearest={x,y,mate};dist=d;
  }
  const lift=g.carry?clamp((g.t-g.carryAt)*2.5):0;
  if(g.carry)test(g.x*lift+g.dish[0]*(1-lift),g.y*lift+g.dish[1]*(1-lift),.81);
  test(g.x+.94*lift*cos(g.a),g.y+.94*lift*sin(g.a),g.carry?.296:.355,g.a);
  for(const m of g.mates)test(m.x,m.y,.248,m.a,m);
  return nearest;
}
export function newSlipper(){
  return {next:1.68,n:0,attack:null,trapped:0,evaded:0};
}
export function aim(g,x,y,a){
  const b={x,y,a,cx:cos(a),cy:sin(a),age:0,done:false,glue:-1,
    delay:g.hand.n===1?1.83:g.carry?1.45:1.61};
  let best=Infinity;
  g.l.jam.forEach(([jx,jy,r],i)=>{
    const d=hypot(x-jx,y-jy);
    if(d<best&&touches(b,jx,jy,r*.91)){best=d;b.glue=i}
  });
  return b;
}
function target(g){
  const h=g.hand;
  const lead=Math.min([.59,1.04,.17,.84,.44][h.n%5],4.85/(hypot(g.vx,g.vy)||1));
  const x=clamp(g.x+g.vx*lead,.8,W-.8),y=clamp(g.y+g.vy*lead,.8,H-.8);
  const dir=(++h.n%2)?(y>H/2?PI*.5:-PI*.5):(x>W/2?0:PI);
  // Commit to one flank. Even with cargo and a long line the other side stays open.
  return aim(g,x,y,dir+.37*sin(x*.56+y+h.n));
}
export const stickTime=2.65;
export function swat(g,dt){
  const h=g.hand;
  if(!h.attack&&g.t>=h.next){
    h.attack=target(g);g.send('swish',h.attack.x,h.attack.y);
  }
  const b=h.attack;
  if(!b)return;
  b.age+=dt;
  if(!b.done&&b.age>=b.delay){
    b.done=true;
    const victim=slipperTarget(g,b);
    g.send('slap',b.x,b.y,!!victim);
    if(b.glue>=0){
      if(!victim)h.trapped|=1<<b.glue;
      g.cool=0;
      g.send('glue',...g.l.jam[b.glue].slice(0,2),h.trapped);
    }
    if(victim){
      b.victim={x:victim.x,y:victim.y,ant:!!victim.mate};
      if(victim.mate)g.separate(victim.mate,b.x,b.y);
      else g.harm('slap',b.x,b.y,true);
      g.shield=.61;
    }else h.evaded++;
    h.next=g.t+(victim?2.5:g.carry?1.27:1.75)+(b.glue>=0?stickTime:0);
  }
  if(b.age>b.delay+(b.glue>=0?stickTime:0)+.87)h.attack=null;
}

// Animated wrist hinge and foreshortening relative to the fixed contact pose.
// Values at impact are exactly the untransformed landing polygon.
export function swing(b){
  const t=b.age,rem=b.delay-t;
  if(rem>=0){
    const enter=ease(t/.44),lift=ease(rem/.31);
    const wind=ease((.68-rem)/.45);
    return {x:13*(1-enter)+(.43+.18*wind)*lift,y:-1.3*lift,
      tilt:lift*(.40+.32*wind),scale:1-lift*(.08+.21*wind),pull:0,alpha:enter};
  }
  const u=-rem,s=b.glue>=0?stickTime:0;
  const pull=s?ease((u-.42)/.45)*Math.abs(sin((u-.37)*4.72))**.76*ease((s+.1-u)/.4):0;
  const bounce=(1-ease(u/.38))*sin(u*22),out=ease((u-s-.2)/.61);
  return {x:15*out+pull*.4,y:-.5*out,tilt:.47*out-.026*bounce+pull*.065,
    scale:1+.018*bounce-.18*out-.058*pull,pull,alpha:1-out};
}
