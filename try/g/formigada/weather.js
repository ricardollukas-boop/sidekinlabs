import {SHELTER,HIDE_TIME,SWEEP,tongue,wetTarget} from './hazards.js';
const T=Math.PI*2,{sin,cos}=Math;
const unit=x=>Math.max(0,Math.min(1,x)),ease=x=>{const f=unit(x);return f*f*(3-2*f)},frac=x=>x-Math.floor(x);
const shield=new Path2D('M -.41 -.32 Q -.2 -.34 0 -.44 Q .24 -.34 .41 -.32 C .39 .18 .31 .32 0 .47 C -.36 .28 -.39 .12 -.41 -.32 Z');
function dot(c,x,y,r,color){
  c.beginPath();c.arc(x,y,r,0,T);c.fillStyle=color;c.fill();
}
function oval(c,x,y,w,h,color,line){
  c.beginPath();c.ellipse(x,y,w,h,0,0,T);c.strokeStyle=color;c.lineWidth=line;c.stroke()
}
function badge(c,x,y,size){
  c.save();c.translate(x,y);c.scale(size,size);
  c.fillStyle='#00644d';c.fill(shield);c.strokeStyle='#fffbc0';c.lineWidth=.066;c.stroke(shield);
  c.beginPath();c.moveTo(-.175,.00);c.lineTo(-.048,.11);c.lineTo(.175,-.125);
  c.strokeStyle='#fcffcf';c.lineWidth=.084;c.stroke();c.restore()
}
function shadow(c,x,y,w,h){
  c.save();c.translate(x,y);c.scale(w,h);
  const grad=c.createRadialGradient(0,0,0,0,0,1);
  grad.addColorStop(0,'#061d25d9');grad.addColorStop(.60,'#14232aa9');grad.addColorStop(1,'#06172900');
  c.fillStyle=grad;c.fillRect(-1,-1,2,2);c.restore();
}
const ink={snow:['#7fabe385','#355d9099'],wind:['#79674343','#9353398c']};
function halo(c,x,y,r,center,edge){
  const grad=c.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,center);grad.addColorStop(1,edge);
  c.fillStyle=grad;c.fillRect(x-r,y-r,r*2,r*2);
}
// Reflections and footprints are painted once. The scene already has its own
// lighting before the first input, so there's no switch into a cutscene.
export function atmosphere(p,c,g,pad){
  if(!g.hunter&&!g.rain)return;
  const w=p.sx,h=p.sy,full=()=>c.fillRect(-pad,-pad,w+pad*2,h+pad*2);
  c.save();
  if(g.rain){
    c.globalCompositeOperation='multiply';c.fillStyle='#91c5dc';full();
    c.globalCompositeOperation='source-over';
    c.fillStyle='#1c578720';full();
    c.fillStyle='#609fc043';full();
    for(let i=0;i<23;i++)halo(c,w*frac(i*.753),h*frac(i*.384),2+i*.24,i%3?'#245d802b':'#c1fff551','#25899100');
    for(let i=0;i<210;i++){
      const x=frac(i*.3747)*w,y=frac(i*.70971)*h;
      c.strokeStyle=i%2?'#ffffe73b':'#bcf5ff48';c.lineWidth=.027+i%4*.007;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+.1+i%6*.043,y-.013);c.stroke();
    }
    for(const [a,b,r,v] of g.l.stones){
      const [x,y]=p.xy(a,b);
      for(let j=0;j<(v?10:5);j++){
        const z=a*31+j*.573,s=.057+r*.047*frac(z*113);
        c.globalAlpha=.72;
        drop(c,x+r*(frac(z)-.5),y+r*(frac(15*z)-.62),s);
      }
    }
  }else {
    c.globalCompositeOperation='multiply';c.fillStyle=g.l.hard?'#d3bbc9':'#f3c398';full();
    c.globalCompositeOperation='source-over';
    for(let i=0;i<26;i++){
      halo(c,w*frac(i*.727),h*frac(i*.583),3+i%5,i%3?'#783a2427':'#ffdb605d','#ac5f1c00');
    }
    for(let i=0;i<16;i++){
      const [x,y]=p.xy(1.9+i*1.94,6.3+(i%2)*2.45+.39*i+1.38*sin(i*.45));
      c.save();c.translate(x,y);c.rotate(p.angle(.13+.27*cos(i*.42)+(i%2-.5)*.3));
      c.beginPath();c.ellipse(0,0,.47,.42,0,0,T);
      for(let n=-1;n<=1;n++){
        c.moveTo(.58,.28*n);c.ellipse(.59-.06*n*n,.27*n,.15,.112,.35*n,0,T);
      }
      c.fillStyle='#5b261725';c.fill();c.restore();
    }
  }
  c.restore();
}

function ripples(p,g){
  const c=p.c,t=p.frame;
  c.save();
  for(let i=0;i<55;i++){
    const a=frac(t*1.5+i*.647);
    c.globalAlpha=.59*(1-a);
    oval(c,p.sx*frac(i*.7957),p.sy*frac(i*.373),.07+.47*a,.05+.29*a,'#c9faff',.032);
  }
  for(const a of g.rain.drops){
    const [x,y]=p.xy(a.x,a.y);
    if(a.done){
      const z=a.age-a.delay,r=a.r*.9*(.7+.3*ease(z/.13));
      c.save();c.translate(x,y);c.scale(p.portrait?.79:1,p.portrait?1:.79);
      c.globalAlpha=unit((4.1-z)*1.3);
      const f=c.createRadialGradient(-r*.32,-r*.2,0,0,0,r);
      f.addColorStop(0,'#84f8faaa');f.addColorStop(.86,'#21a3b79c');f.addColorStop(1,'#074e718e');
      dot(c,0,0,r,f);oval(c,0,0,r,r,'#9ffffe9d',.034);
      const q=frac(z*1.5),s=r*(.1+.88*q);
      c.globalAlpha*=1-q;
      oval(c,0,0,s,s,'#e1fffd',.035);
      c.restore();
    }else {
      const v=a.age/a.delay,r=a.r;
      c.globalAlpha=ease(a.age*12);
      dot(c,x,y,r,'#9a142f83');
      oval(c,x,y,r,r,'#8f1836',.16);
      oval(c,x,y,r,r,'#ffb15e',.054);
      c.beginPath();c.arc(x,y,r,-T/4,-T/4+v*T);
      c.strokeStyle='#fff7b5';c.lineWidth=.13;c.stroke();
      const size=.21+(r-.18)*(1-v);
      oval(c,x,y,size,size,'#fff4d797',.049);
      c.fillStyle='#fff4c1';c.beginPath();c.roundRect(x-.072,y-.52,.144,.49,.066);c.fill();dot(c,x,y+.16,.097,c.fillStyle);
    }
  }
  c.restore();
}
function rainfall(p,g) {
  const c=p.c,t=p.frame;
  // Small drops never hurt. Large blue drops always have a fixed danger ring.
  for(const a of g.rain.drops){
    const [x,y]=p.xy(a.x,a.y),d=a.age-a.delay;
    if(d<0){
      const f=1-unit((d+.56)/.56)**2;
      const u=x+f*.84,v=y-f*(4.3+.12*sin(t*8));
      c.save();c.globalAlpha=ease(a.age*7);
      c.beginPath();c.moveTo(u,v);c.lineTo(x,y);c.strokeStyle='#5aeaffba';c.lineWidth=.056;
      c.setLineDash([.18,.16]);c.stroke();c.setLineDash([]);
      c.translate(u,v);c.rotate(.19);c.scale(.95,1+.57*(1-f));
      drop(c,0,0,.44+.18*ease(a.age/.51));c.restore();
      const target=a.wave&&!a.wave.hit&&wetTarget(g,a);
      if(target){
        const [wx,wy]=p.xy(target.x,target.y),r=target.mate?.68:.89;
        c.save();c.globalAlpha=.81+.16*cos(t*13);
        oval(c,wx,wy,r,r,'#ae1633',.17);
        oval(c,wx,wy,r,r,'#ffeb88',.069);c.restore();
      }
    }else if(d<.64){
      c.save();c.globalAlpha=1-ease(d/.65);
      oval(c,x,y,.25+d*5,.22+d*4.3,'#b8ffff',.13);
      c.beginPath();for(let i=0;i<15;i++){
        const a=i*2.394,v=d*(2.75+(i%3)*2),dx=v*cos(a),dy=v*.74*sin(a)+d*(d*10.2-5.2);
        c.moveTo(x+dx,y+dy);c.lineTo(x+dx*.86,y+.86*dy);
      }
      c.strokeStyle='#65f8ff';c.lineWidth=.105;c.stroke();
      c.strokeStyle='#fff';c.lineWidth=.044;c.stroke();c.restore();
    }
    lossMarker(p,a,d);
    if(a.saved&&d>=0&&d<.56){
      const [fx,fy]=p.xy(g.x,g.y);
      c.save();c.globalAlpha=1-ease(d/.56);badge(c,fx,fy-1.2,1.32);c.restore();
    }
  }
}
function sector(p,a){
  const c=p.c,[x,y]=p.xy(a.x,a.y);
  const dt=a.age-a.delay,d0=p.angle(a.dir)-a.half,d1=d0+2*a.half,i=unit(a.age/a.delay);
  c.save();
  c.globalAlpha=ease(a.age*8)*ease((SWEEP+.28-dt)*8);
  c.beginPath();c.moveTo(x,y);c.arc(x,y,a.len,d0,d1);c.closePath();
  c.fillStyle=dt<0?'#c3204168':'#e1254372';c.fill();
  c.strokeStyle='#951032';c.lineWidth=.16;c.stroke();
  c.strokeStyle='#ff9754';c.lineWidth=.064;c.stroke();
  if(dt<0){
    c.beginPath();c.arc(x,y,.06+i*(a.len-.06),d0,d1);
    c.strokeStyle='#fff9b7';c.lineWidth=.093;c.stroke();
    const ang=a.sign>0?d0:d1;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+a.len*cos(ang),y+a.len*sin(ang));
    c.strokeStyle='#fff6d7d3';c.lineWidth=.074;c.stroke();
  }
  c.restore();
}

function nose(p,g,art) {
  const c=p.c,h=g.hunter,a=h.attack,t=p.frame,wide=!p.portrait;
  const [x,y]=p.xy(h.x,h.y);
  const lift=-(a?ease(a.age/a.delay)*ease((a.delay+SWEEP+.31-a.age)*5.6):0);
  // The animal stays attached to a point on the ground. His head never
  // teleports to the ants or flips sides when they run across the stage.
  const bob=p.reduce?0:(.12*cos(h.move*2.4)+.065*sin(t*4.26));
  const d=g.l.hard?-1:1, arrival=p.reduce?0:1-ease(t/1.88);
  const nx=x+.14*sin(t*2.94)+d*arrival*1.6;
  const ny=y-(wide?1.38:2)-lift*(wide?1.25:1.85)+bob-arrival*4;
  const w=p.w/p.u,screenX=nx+p.ox/p.u,screenY=ny+p.oy/p.u;
  const edgeX=Math.max(0,d>0?w-screenX:screenX),edgeY=Math.max(0,screenY);
  const aim=(wide?.04:.29)+ease((edgeX/Math.max(4,edgeY)-.78)*.82)*(wide?.87:.63);
  const rig=p.snout??={time:t,a:aim,size:0};
  const step=1-Math.exp(-(t-rig.time)*5.3);
  rig.a+=step*(aim-rig.a);rig.time=t;
  const angle=-rig.a,cs=cos(angle),sn=-sin(angle);
  // Extend the shoulder just beyond the nearest edge, even when the camera pans.
  const edge=(x,y)=>Math.min(edgeX/Math.max(.002,x*cs+y*sn),edgeY/Math.max(.002,x*sn-y*cs));
  const right=Math.min(edgeY/Math.max(.002,.967*sn-.024*cs),edgeX/Math.max(.002,.968*cs-.478*sn),
    (cs*edgeX+sn*edgeY)/.966);
  const desired=Math.max(wide?10.7:11.8,edge(.583,-.475),edge(.73,.024),right)+.12;
  const width=rig.size=Math.max(desired,rig.size+step*(desired-rig.size));

  const px=x+.30*width*cos(angle)*d,py=y+.30*width*sin(angle);
  c.save();c.globalAlpha=.78;
  shadow(c,px,py-.83,width*.55,width*.22);
  shadow(c,nx,y-arrival*2.8,.86+.16*lift,.47);c.restore();
  if(a)sector(p,a);
  const [ax,ay]=p.xy(g.x,g.y),xr=(ax-nx)*d,yr=ay-ny;
  const across=xr*cos(angle)+yr*sin(angle),up=yr*cos(angle)-xr*sin(angle);
  const behind=ease((across-.25)/.78)*ease((.98-up)/1.1)*ease((up+.46*width+.93)/.88);
  c.save();c.globalAlpha=(1-.2*behind)*(1-.31*ease((width-25)/9));
  c.translate(nx,ny);c.scale(d,1);c.rotate(angle);
  c.drawImage(art,-.031*width,-.477*width,width,width*.5);
  c.restore();
  if(a&&a.age>a.delay){
    const f=tongue(a),[endX,endY]=p.xy(f.x,f.y);
    if(f.len>0){
      const theta=p.angle(f.arc);
      const bend=.09*a.sign*f.len*sin(Math.PI*unit((a.age-a.delay)/.6));
      c.beginPath();c.moveTo(nx,ny+.08);
      c.quadraticCurveTo((x+endX)*.5+bend*sin(theta),(y+endY)*.5-bend*cos(theta),endX,endY);
      for(const [col,thick] of [['#642433',.34],['#ef4970',.24],['#ffb7c7',.085]]){
        c.strokeStyle=col;c.lineWidth=thick;c.stroke();
      }
    }
  }else if(!h.lost) {
    // Brief puffs of air at the snout make the sniff readable even in silence.
    const q=frac(t*(a?2.4:1.33));
    c.save();c.globalAlpha=sin(T*q*.5)*.74;
    for(const k of [-1,0,1]){
      const off=.12+.55*(1-q);
      c.beginPath();c.moveTo(nx+k*off,ny+.18+off*.67);
      c.lineTo(nx+(off+.15)*k,ny+.37+off*.67);c.strokeStyle='#fff0b8';c.lineWidth=.052;c.stroke();
    }c.restore();
  }
}
function shelter(p,g,art,k,roof){
  const c=p.c,[x,y]=p.xy(...g.l.leaves[k]),h=g.hunter,inside=h.leaf===k;
  if(!roof){
    shadow(c,x,y,2.32,1.73);
    dot(c,x,y,SHELTER,inside?'#20ab7995':'#18ae6666');
    oval(c,x,y,SHELTER,SHELTER,'#083f35ba',.115);oval(c,x,y,SHELTER,SHELTER,'#bcffd5db',.055);
    if(!inside)badge(c,x,y+.39,.88);
    return;
  }
  const duck=inside?ease(h.under*5):0;
  const [fx,fy]=p.xy(g.x,g.y);
  c.save();c.translate(x,y);
  c.rotate((k%3-1)*.09+.042*sin(p.frame*2+k));if(k%2)c.scale(-1,1);
  const size=3.86+.44*duck;
  // Let players see the ants through the canopy when crossing its high edge.
  c.globalAlpha=1-.59*ease((1.44-Math.hypot(fx-x,fy-y+1.45))/.75);
  c.drawImage(art,-size*.5,-1.99-.14*duck,size,size*262/512);c.restore();
  if(inside){
    c.beginPath();c.arc(x,y,SHELTER,-T/4,-T/4+T*unit(h.under/HIDE_TIME));
    c.strokeStyle=h.covered?'#63ffc3':'#ffe47c';c.lineWidth=.145;c.stroke();
    badge(c,x-1.19,y+.93,1.05);
  }
}
export function fieldGround(p,g,assets) {
  if(g.rain){
    p.c.save();p.c.globalAlpha=.56+.28*ease(p.frame/3.35)+.11*sin(p.frame*.93);
    gusts(p,{type:'rain',hit:true},null,0,0);p.c.restore();
    ripples(p,g);
  }
  if(!g.hunter)return;
  nose(p,g,assets.tamandua.image);
  g.l.leaves.forEach((v,k)=>shelter(p,g,assets.folha.image,k,false));
}
export function weatherGround(p,g){
  const s=g.storm,c=p.c,t=p.frame;
  if(!s)return;
  const [x,y]=p.xy(s.x,s.y),[px,py]=p.xy(g.x,g.y),k=ease(s.elapsed*3)*ease((s.duration-s.elapsed)*3);
  const ox=-p.ox/p.u,oy=-p.oy/p.u,w=p.w/p.u,h=p.h/p.u;
  c.save();
  const grad=c.createRadialGradient(x,y,1,x,y,Math.max(w,h)*.6),[inner,outer]=ink[s.type];
  grad.addColorStop(0,inner);grad.addColorStop(1,outer);
  c.save();c.globalAlpha=ease((g.t-s.start)*1.8)*ease((s.duration-s.elapsed)*3);c.fillStyle=grad;c.fillRect(ox,oy,w,h);c.restore();
  if(s.type==='snow'){
    c.fillStyle='#d6faff';c.globalAlpha=k*.29;c.fillRect(ox,oy,w,h);c.globalAlpha=1;
    for(let i=0;i<60;i++){
      const a=i*1.735,v=1.75+frac(i*.7623)*5;
      dot(c,x+v*cos(a),y+v*sin(a),(.035+frac(i*.573)*.05)*(.5+k*.8),'#f8ffffad');
    }
  }
  if(!s.hit){
    c.beginPath();c.moveTo(px,py);c.lineTo(x,y);c.lineWidth=.16;c.strokeStyle='#0a4e4689';c.stroke();
    c.lineWidth=.092;c.strokeStyle='#f4ffc4';c.setLineDash([.04,.31]);c.lineDashOffset=-t*.67;c.stroke();c.setLineDash([]);
  }
  shadow(c,x,y,2.40,1.77);dot(c,x,y,1.45,'#09e3a051');
  const r=s.hidden?1.42:1.34+.052*sin(4.3*t);
  oval(c,x,y,r,r,'#053e31d1',.16);oval(c,x,y,r,r,'#afffce',.084);
  if(!s.hit)badge(c,x,y+.33,.97);
  c.restore();
}
const crystal=new Path2D();
for(let i=0;i<6;i++){
  const a=i*T/6,x=cos(a),y=sin(a);
  crystal.moveTo(0,0);crystal.lineTo(x,y);
  crystal.moveTo(x*.76+y*.2,y*.76-x*.2);crystal.lineTo(x*.58,y*.58);crystal.lineTo(x*.76-y*.2,y*.76+x*.2);
}
function flake(c,x,y,size,a,col='#f8ffffce'){
  c.save();c.translate(x,y);c.scale(size,size);c.rotate(a);c.strokeStyle=col;c.lineWidth=.135;c.stroke(crystal);c.restore();
}
function drop(c,x,y,r){
  const b=c.createRadialGradient(x-r*.47,y-r*.43,0,x,y,r);
  for(const [j,v] of [[0,'#e5ffff'],[.19,'#71e9ff'],[.8,'#068bc3bf'],[1,'#99ffff']])b.addColorStop(j,v);
  dot(c,x,y,r,b);dot(c,x-.31*r,y-r*.46,r*.16,'#fff');
}
function gusts(p,s,art,x,y){
  const c=p.c,t=p.frame,w=p.w/p.u,h=p.h/p.u,a=-p.ox/p.u,b=-p.oy/p.u;
  const n=p.reduce?25:s.wind?33:107;
  c.save();
  if(s.type==='rain'){
    c.beginPath();
    for(let i=0;i<n;i++){
      const fy=frac(t*(.91+(i%6)*.1)+i*.478);
      const u=a+w*frac(i*.71-.303*fy),v=b+h*fy;
      if(s.hidden&&Math.hypot(x-u,y-v)<1.85)continue;
      c.moveTo(u,v);c.lineTo(u+.153,v-.53);
    }
    c.lineWidth=.029;c.strokeStyle=s.hit?'#d7fdff9e':'#eafdff72';c.stroke();
  }else if(s.type==='snow')for(let i=1;i<=n;i++){
    const u=a+w*frac(i*.9761+.08*sin(i+t))+.28*sin(t*1.9+i*3);
    const v=b+h*frac(.539*i+(.217+i%5*.024)*t);
    if(s.hidden&&Math.hypot(x-u,y-v)<1.86)continue;
    if(i%6===0)flake(c,u,v,.192+.05*cos(t+i),t+i);
    else dot(c,u,v,.031+.016*(i%4),'#ecffffbb');
  }
  if(s.wind){
    const turn=p.angle(s.wind>0?0:Math.PI),span=p.portrait?h:w,across=p.portrait?w:h;
    c.translate(a+w*.5,b+h*.5);c.rotate(turn);
    for(let i=0;i<n;i++){
      const u=(frac(i*.53+t*(.62+.075*(i%5)))-.5)*(span+3);
      const v=(frac(.711*i)-.5)*across+.22*sin(t*2.5+i*.871);
      c.beginPath();c.moveTo(u-1.4-.86*sin(i),v+.18);c.quadraticCurveTo(u-.63,v-.07,u-.04,v);
      c.strokeStyle='#fffed689';c.lineWidth=.046;c.stroke();
      if(i%4!==0)continue;
      c.save();c.translate(u,v);c.rotate(t*4+i*3);c.globalAlpha=.86;c.drawImage(art,-.28,-.145,.56,.29);c.restore();
    }
  }
  c.restore();
}
function shower(c,x,y,u,snow) {
  if(u<.62){
    const v=1-unit(u/.62)**2;
    if(snow){flake(c,x+v*.9,y-v*7,.64,u*4,'#c7ecff');flake(c,x+v*.9,y-v*7,.53,u*4,'#fff')}
    else drop(c,x+v*1.05,y-v*7,.48);
    return;
  }
  const dt=u-.62;
  if(dt>.71)return;
  c.save();c.globalAlpha=unit((.71-dt)*3.2);
  for(let n=0;n<19;n++){
    const a=n*2.406,v=dt*(1.8+(n%4)*.92),dx=v*cos(a),dy=v*.55*sin(a)+dt*(dt*8.2-5);
    if(snow)flake(c,x+dx,y+dy,.105+.033*(n%3),n+dt,'#e9fdff');
    else drop(c,x+dx,y+dy,.04+.031*(n%4));
  }
  c.restore();
}
export function weatherFront(p,g,assets){
  const s=g.storm,c=p.c,t=p.frame,[px,py]=p.xy(g.x,g.y);
  if(g.rain)rainfall(p,g);
  if(g.hunter)g.l.leaves.forEach((v,k)=>shelter(p,g,assets.folha.image,k,true));
  if(g.frost>0)for(let k=1;k<=3;k++){
    const a=t*.65+k*1.775;
    flake(c,px+1.33*cos(a),py+1.07*sin(a),.23,2*a,'#e4ffff');
  }
  if(!s)return;
  const [x,y]=p.xy(s.x,s.y),u=s.elapsed,dt=u-.62;
  const fade=ease((s.duration-u)*4.1),duck=s.hidden?ease(u*4.3):0;
  const bounce=s.landed?sin(17*dt)*Math.exp(-dt*4):0, roof=assets.folha.image;
  const tilt=(s.wind?.089:.025)*sin((s.wind?8.5:3.2)*t)+bounce*.12;
  c.save();c.globalAlpha=fade;
  c.translate(x,y+bounce*.23-(1-fade));c.rotate(tilt);
  const size=3.53+.75*duck;
  c.drawImage(roof,-size/2,-1.73-.13*duck+(s.hit?0:.11*sin(t*2.26)),size,size*262/512);
  if(s.type==='snow'&&s.hit)for(let n=0;n<25;n++){
    const x=(frac(.318*n)-.5)*size*.78;
    dot(c,x,-1.78+.22*x*x+.32*frac(n*.712),.027+.04*frac(n*.38),'#fffceab7');
  }
  c.restore();
  {
    gusts(p,s,roof,x,y);
    if(s.hit&&!s.wind)shower(c,s.hidden?x:px,s.hidden?y-1.32:py,u,s.type==='snow');
  }
  if(s.hidden){
    c.save();c.globalAlpha=ease(u*6)*fade;badge(c,x-1.28,y+.93,.79);
    if(dt>=0&&dt<.6){
      c.globalAlpha=(1-dt/.6)*.65;oval(c,x,y-.22,2.08+dt,1.88+dt,'#9bffc9',.072);
    }
    c.restore();
  }
}

export function lossMarker(p,a,d){
  const c=p.c;
  if(a.victim&&d>=0&&d<1.12) {
    const [x,y]=p.xy(a.victim.x,a.victim.y);
    const s=Math.max(1,27/p.u),bump=1+.35*(1-ease(d/.16));
    c.save();c.translate(x,y-.98-d*.92);c.scale(s*bump,s*bump);
    c.globalAlpha=unit((1.12-d)*4);
    c.beginPath();c.roundRect(-.88,-.48,1.76,.96,.43);
    c.fillStyle='#a01336';c.fill();c.lineWidth=.046;c.strokeStyle='#fff0ba';c.stroke();
    c.fillStyle='#fffee5';
    c.beginPath();c.moveTo(-.65,.015);c.lineTo(-.4,.015);c.moveTo(-.21,-.14);c.lineTo(-.08,-.24);c.lineTo(-.08,.21);
    c.strokeStyle=c.fillStyle;c.lineWidth=.093;c.stroke();
    c.translate(.42,0);
    if(a.victim.ant){
      dot(c,0,-.12,.119,'#fff');dot(c,0,.057,.075,'#fff');dot(c,0,.205,.108,'#fff');
      for(const sign of [-1,1]){c.beginPath();c.moveTo(0,-.12);c.lineTo(.13*sign,-.32);
        for(let i=-1;i<=1;i++){c.moveTo(0,.04);c.lineTo(.19*sign,.04+i*.13);c.lineTo(.24*sign,.09+i*.13)}
        c.lineWidth=.039;c.stroke()}
    }else{
      c.beginPath();c.moveTo(0,.25);
      c.bezierCurveTo(-.53,-.11,-.22,-.4,0,-.18);c.bezierCurveTo(.22,-.4,.53,-.11,0,.25);c.fill();
    }
    c.restore();
  }
}
