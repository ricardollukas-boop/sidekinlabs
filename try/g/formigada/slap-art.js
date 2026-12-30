import {sole,axis,origin,unit,swing,slipperTarget,stickTime} from './slipper.js';
import {lossMarker} from './weather.js';
const {sin,cos,PI}=Math,clamp=n=>Math.max(0,Math.min(1,n));
const path=new Path2D();
sole.forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));
path.closePath();
function stroke(c,line,color,width){c.strokeStyle=color;c.lineWidth=width;c.stroke(line)}
function place(p,b){
  p.c.save();p.c.translate(...p.xy(b.x,b.y));p.c.rotate(p.angle(b.a));
}
export function traps(p,g){
  const h=g.hand,c=p.c,b=h.attack;
  g.l.jam.forEach(([x,y,r],j)=>{
    const lit=h.trapped&(1<<j),ready=b?.glue===j;
    c.save();c.translate(...p.xy(x,y));
    c.beginPath();c.arc(0,0,r*.91,0,2*PI);
    c.setLineDash([.15,.2]);c.lineWidth=ready?.114:.071;
    c.strokeStyle=lit?'#a4ffbf':ready?'#fff8ad':'#ffe1f9';c.stroke();c.setLineDash([]);
    // A concentric candy-coloured target, replaced by a check after a clean trap.
    c.beginPath();c.arc(0,0,.57,0,2*PI);
    c.fillStyle=lit?'#116f4d':'#78104dd0';c.fill();c.strokeStyle='#fffbe9';c.lineWidth=.063;c.stroke();
    c.beginPath();
    if(lit){c.moveTo(-.29,-.01);c.lineTo(-.07,.21);c.lineTo(.32,-.21);c.lineWidth=.12;c.stroke()}
    else{
      c.arc(0,0,.3,0,2*PI);c.stroke();
      c.beginPath();c.arc(0,0,.13,0,2*PI);c.fillStyle='#fff4cc';c.fill();
    }
    c.restore();
  });
  if(!b||g.outcome)return;
  place(p,b);
  if(!b.done){
    const q=clamp(b.age/b.delay);
    c.fillStyle='#8918469a';c.fill(path);
    c.save();c.clip(path);
    // Elapsed time visibly fills towards the toe. The outline never moves.
    c.fillStyle='#ef2146c3';c.fillRect(4.82-8.15*q,-2.1,8.15*q,4.2);
    c.restore();stroke(c,path,'#5e1537',.21);
    stroke(c,path,'#fff3ac',.106);
    c.setLineDash([.37,.22]);c.lineDashOffset=-q*.91;
    stroke(c,path,'#ff6039',.065);c.setLineDash([]);
    const lines=new Path2D('M1.9 -1 Q.2 -1.05 -1.48 0 Q0 1.05 1.9 .99 M-2.1 0 L-1.48 0');
    stroke(c,lines,'#fff1c985',.16);
  }else{
    const t=b.age-b.delay;
    c.globalAlpha=1-clamp((t-(b.glue>=0?stickTime:0))/.57);
    c.fillStyle='#60204899';c.fill(path);
    if(t<.39){
      c.save();c.scale(1+t*.7,1+t*1.46);c.globalAlpha=1-t/.39;
      stroke(c,path,b.glue<0?'#fff9c8':'#ff9ede',.17);c.restore();
    }
  }
  c.restore();
}
// Pivot at the wrist. The flip-flop and thumb remain aligned, the extended
// sleeve joins under the cuff, and the sole returns to its ground pose on contact.
function hand(p,g,img,b,s){
  if(!s.alpha)return;
  const c=p.c,pivot=6.32;
  // Fade when the lifted shoe or forearm would occlude the active party.
  let overlap=0;
  for(const ant of [g,...g.mates]){
    const x=ant.x-b.x,y=ant.y-b.y,dx=x*cos(b.a)+y*sin(b.a)-s.x-pivot,dy=y*cos(b.a)-x*sin(b.a)-s.y;
    const ax=(dx*cos(s.tilt)+dy*sin(s.tilt))/s.scale+pivot,ay=dy*cos(s.tilt)-dx*sin(s.tilt);
    overlap=Math.max(overlap,clamp((ax+4.6)*1.2)*clamp((2.55-Math.abs(ay))*1.4));
  }
  const impact=b.done&&b.age-b.delay<.15;
  place(p,b);c.translate(s.x+pivot,s.y);c.rotate(s.tilt);c.scale(s.scale,1);c.translate(-pivot,0);
  c.globalAlpha=s.alpha*(impact?1:1-.69*overlap);
  const r=1774*unit,edge=(1774-origin)*unit,top=-axis*unit;
  // Attached shirt with taper, seam and painted highlights extending off the field.
  const cloth=c.createLinearGradient(0,-1.33,0,1.29);
  for(const [a,k] of [[0,'#275184'],[.07,'#4777ae'],[.34,'#759cbe'],[.69,'#416ca0'],[.91,'#264b7d'],[1,'#153864']])cloth.addColorStop(a,k);
  c.save();c.translate(edge,0);
  const sleeve=new Path2D('M-.07 -1.30 Q1 -1.5 2.9 -1.56 Q4 -1.9 4.7 -1.75 Q7.2 -1.9 9 -1.9 Q10 -2.18 11.2 -2.05 Q17 -2.34 26 -1.97 L80 -3 L80 3 L28 2 Q16 2.36 12.1 2.01 Q11.6 2.23 10 1.89 L5 1.6 Q3 1.78 2.65 1.49 Q1 1.46 -.07 1.26Z');
  c.fillStyle=cloth;c.fill(sleeve);c.clip(sleeve);
  // Continue the fabric weave and break up the silhouette with denim folds.
  c.save();c.globalAlpha*=.34;
  for(let j=0;j<6;j++){
    c.save();c.translate(j*3.5,0);if(j%2){c.translate(3.5,0);c.scale(-1,1)}
    c.drawImage(img,img.width*.964,img.height*.326,img.width*.034,img.height*.332,0,-2.32,3.52,4.62);c.restore();
  }
  c.restore();
  for(const [x,y,dx] of [[3,-1.56,.67],[2.7,1.48,-1],[9,-1.9,1.36],[11.7,2.05,-.55]]){
    c.beginPath();c.moveTo(x-.12,y);c.quadraticCurveTo(x-.1,y*.62,x+dx,.08*y);
    c.quadraticCurveTo(x+.18,y*.67,x+.29,y);c.fillStyle='#142c525a';c.fill();
    c.beginPath();c.moveTo(x+.23,y);c.quadraticCurveTo(x+.18,y*.67,x+dx,.08*y);
    c.strokeStyle='#95bfe547';c.lineWidth=.055;c.stroke();
  }
  c.restore();
  c.beginPath();c.moveTo(edge,.7);c.quadraticCurveTo(edge+4,1.12,edge+30,1.23);
  c.strokeStyle='#15305f';c.lineWidth=.098;c.stroke();
  c.lineWidth=.029;c.setLineDash([.094,.08]);c.strokeStyle='#ffc683';c.stroke();c.setLineDash([]);
  // Layered contact shadow instead of a per-frame blur or another large texture.
  c.save();c.translate(.08,.11);c.fillStyle='#44163142';c.fill(path);stroke(c,path,'#2a142121',.17);c.restore();
  c.drawImage(img,-origin*unit,top,r,r*.5);
  c.restore();
}
export function swatting(p,g,img){
  const h=g.hand,c=p.c,t=p.frame,b=h.attack;
  if(!b){
    if(!h.n&&g.t<1.08){
      const u=clamp(g.t/1.08);
      hand(p,g,img,{x:23.95,y:7.93,a:.015},
        {x:15*u*u,y:0,scale:1,tilt:.012+(p.reduce?0:.039*sin(3*t)),alpha:1-u*u});
    }
    return;
  }
  if(g.outcome==='won')return;
  const s=swing(b),elapsed=b.age-b.delay;
  if(b.done&&b.glue>=0&&s.alpha>0){
    const [x,y,r]=g.l.jam[b.glue];
    c.save();c.translate(...p.xy(x,y));c.rotate(p.angle(b.a));c.globalAlpha=s.alpha;
    const offset=(b.y-y)*b.cx-(b.x-x)*b.cy,dy=offset<0?1:-1;
    for(let j=-1;j<=1;++j){
      const a=j*.47;
      const line=new Path2D();line.moveTo(a,r*.71*dy);
      line.quadraticCurveTo(a+.04,offset+dy*1.12,a+.55*s.pull,offset-.39*s.pull);
      stroke(c,line,'#901653',.25);stroke(c,line,'#f14c9b',.185);stroke(c,line,'#ffaad4',.036);
    }
    c.restore();
  }
  hand(p,g,img,b,s);
  if(!b.done){
    const mark=slipperTarget(g,b);
    if(mark){
      c.save();c.translate(...p.xy(mark.x,mark.y));
      c.beginPath();c.arc(0,0,mark.mate?.68:.95,0,2*PI);
      c.lineWidth=.17;c.strokeStyle='#972035';c.stroke();
      c.lineWidth=.072;c.strokeStyle='#fff295';c.stroke();c.restore();
    }
  }else if(elapsed<.61){
    place(p,b);c.globalAlpha=1-clamp((elapsed-.15)/.46);
    for(let n=0;n<7;n++){
      const a=(n+1)*PI/4,r=1+elapsed;
      const x=r*3.44*cos(a)-.36,y=2.01*r*sin(a),f=new Path2D();
      f.moveTo(x,y);f.lineTo(x+cos(a)*.88,y+sin(a)*.76);
      stroke(c,f,'#7f341976',.26);stroke(c,f,'#fff797',.14);
    }
    c.restore();
  }
  lossMarker(p,b,elapsed);
}
