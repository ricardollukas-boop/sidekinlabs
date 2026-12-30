// Acabamento visual: chão com relevo e miudezas, luz, sombras vivas, poeira, gotas e confete.
import {W,H} from './levels.js';
import {canvas} from './critters.js';
const {PI,sin,cos,min,max,hypot,random,floor}=Math,T=PI*2;
const lim=t=>max(0,min(1,t)),suave=t=>{t=lim(t);return t*t*(3-2*t)},frac=x=>x-floor(x);
function semente(n){let a=(n*2654435761+7)>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function elipse(c,x,y,a,b,r,cor){c.beginPath();c.ellipse(x,y,a,b,r,0,T);c.fillStyle=cor;c.fill()}

/* ---------- Chão: pintado uma vez por fase ---------- */
function pedrinha(c,r,cores){
  c.beginPath();c.moveTo(-r,0);c.bezierCurveTo(-r,-r*.8,-r*.2,-r,r*.35,-r*.75);c.bezierCurveTo(r*1.1,-r*.4,r*1.05,r*.45,r*.4,r*.65);c.bezierCurveTo(-r*.3,r*.9,-r,r*.6,-r,0);
  const g=c.createLinearGradient(-r,-r,r,r);cores.forEach((k,i)=>g.addColorStop(i/(cores.length-1),k));c.fillStyle=g;c.fill();
  elipse(c,-r*.3,-r*.38,r*.3,r*.15,-.5,'#ffffff80');
}
function folhinha(c,r,a,b){
  c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(0,-r*.75,r,0);c.quadraticCurveTo(0,r*.75,-r,0);
  const g=c.createLinearGradient(0,-r*.5,0,r*.5);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fill();
  c.beginPath();c.moveTo(-r*.9,0);c.lineTo(r*.9,0);c.strokeStyle='#ffffff66';c.lineWidth=r*.08;c.stroke();
}
function petala(c,r,a,b){c.beginPath();c.moveTo(-r,0);c.bezierCurveTo(-r*.6,-r,r,-r*.8,r,0);c.bezierCurveTo(r,r*.8,-r*.6,r,-r,0);const g=c.createLinearGradient(-r,0,r,0);g.addColorStop(0,b);g.addColorStop(1,a);c.fillStyle=g;c.fill()}
function capim(c,r,a,b,z){for(let i=0;i<5;i++){const k=(i-2)*.32+z()*.12;c.beginPath();c.moveTo(-.04*r,0);c.quadraticCurveTo(k*r*.4,-r*.6,k*r*1.3,-r*(.8+z()*.4));c.quadraticCurveTo(k*r*.6,-r*.5,.08*r,0);c.fillStyle=i%2?a:b;c.fill()}}
function migalha(c,r,z,a,b){for(let i=0;i<4;i++){const x=(z()-.5)*r*2.4,y=(z()-.5)*r*2,q=r*(.25+z()*.4);elipse(c,x+.02,y+.03,q,q*.8,z()*3,'#3a1d0e55');elipse(c,x,y,q,q*.8,z()*3,i%2?a:b);elipse(c,x-q*.25,y-q*.3,q*.35,q*.22,0,'#fff3d090')}}
function gotinha(c,r){const g=c.createRadialGradient(-r*.3,-r*.35,r*.05,0,0,r);g.addColorStop(0,'#ffffffd8');g.addColorStop(.35,'#cfe9ff50');g.addColorStop(.8,'#7fb2ff38');g.addColorStop(1,'#1b2f7a88');elipse(c,0,0,r,r*.86,0,g);elipse(c,-r*.32,-r*.36,r*.2,r*.13,-.6,'#fff')}
function conchinha(c,r,a,b){c.beginPath();c.moveTo(0,r*.8);c.bezierCurveTo(-r*1.3,r*.2,-r*.9,-r,0,-r*.9);c.bezierCurveTo(r*.9,-r,r*1.3,r*.2,0,r*.8);const g=c.createLinearGradient(0,-r,0,r);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fill();c.strokeStyle='#ffffff90';c.lineWidth=r*.07;for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(0,r*.7);c.lineTo(i*r*.36,-r*.7);c.stroke()}}
function broto(c,r,z){c.strokeStyle='#4f9a35';c.lineWidth=r*.16;c.lineCap='round';c.beginPath();c.moveTo(0,r*.4);c.quadraticCurveTo(r*.05,0,0,-r*.3);c.stroke();for(const s of [-1,1]){c.save();c.translate(0,-r*.3);c.rotate(s>0?-.5:PI+.5);c.translate(r*.5,0);folhinha(c,r*.5,'#b6ee6a','#3f9a34');c.restore()}}
const pedra=[['#fff1cf','#d9a866','#a26a34'],['#fff','#e0cdb6','#b0906c'],['#d9c9ff','#7f6cc4','#40307a'],['#ffffff','#d9cbb6','#a08a70'],['#e9f0ff','#a9bcea','#6478b8'],['#d9b48c','#8d6038','#4c2d18']];
function miudeza(c,cena,z){
  const k=z(),r=.1+z()*.13;
  if(cena===0)k<.34?pedrinha(c,r,pedra[0]):k<.52?folhinha(c,r*1.8,'#b9e25a','#4c9430'):k<.72?petala(c,r*1.1,'#ffffff','#ffd1e4'):k<.88?capim(c,r*3.2,'#6fbf3f','#3f8f2f',z):migalha(c,r,z,'#e9b565','#c4823a');
  else if(cena===1)k<.6?migalha(c,r,z,'#f0c27a','#c98b45'):k<.8?petala(c,r*1.2,'#fff','#ff9db8'):folhinha(c,r*1.5,'#a8da5a','#4f9434');
  else if(cena===2)k<.4?pedrinha(c,r,pedra[2]):k<.7?petala(c,r*1.2,'#ffe9ff','#b98cff'):folhinha(c,r*1.8,'#7fe0d0','#2f6f9a');
  else if(cena===3)k<.3?pedrinha(c,r*.8,pedra[3]):k<.55?conchinha(c,r*1.15,['#ffd9d0','#ffe9b8','#e6d4ff'][floor(z()*3)],['#f08c86','#e2a34a','#9d7fd0'][floor(z()*3)]):k<.75?(c.strokeStyle='#5f8f4acc',c.lineWidth=.05,c.lineCap='round',c.beginPath(),c.moveTo(-r*2,0),c.bezierCurveTo(-r,-r*1.6,r,r*1.6,r*2,0),c.stroke()):migalha(c,r*.7,z,'#fff6dc','#d8b27a');
  else if(cena===4)k<.45?gotinha(c,r*1.1):migalha(c,r*.8,z,'#ffdf9a','#b98a50');
  else k<.36?pedrinha(c,r,pedra[5]):k<.62?broto(c,r*2.2,z):k<.8?folhinha(c,r*1.8,'#c9d95a','#7a7a24'):(c.strokeStyle='#e8c47a',c.lineWidth=.045,c.lineCap='round',c.beginPath(),c.moveTo(-r*2.2,0),c.quadraticCurveTo(0,-r*.7,r*2.2,r*.3),c.stroke());
}
export function chaoRico(p,c,g,tex,pad){
  const cena=p.scene,z=semente(g.i*31+cena+3),w=p.sx,h=p.sy;
  // Relevo fino na nitidez da tela.
  c.save();
  const u=p.assado,pt=c.createPattern(tex.grao.image,'repeat');
  if(pt){pt.setTransform(new DOMMatrix().scale(1/u*1.15));c.fillStyle=pt;
    // Só no chão livre, sumindo aos poucos antes da moldura pintada.
    for(const b of [.5,1.1,1.8,2.5]){c.globalAlpha=[.055,.02,.045,.055,.013,.085][cena];c.beginPath();c.roundRect(b,b,w-2*b,h-2*b,3.5);c.fill()}}
  c.globalAlpha=1;
  // Manchas largas de luz e sombra tiram o aspecto chapado.
  const [luz,escuro]=[['#fff2b0','#a8541c'],['#ffffff','#b0503a'],['#d9b8ff','#1d1450'],['#fffdf0','#b98645'],['#a9c8ff','#0d1550'],['#ffcf8a','#1f0b04']][cena];
  for(let i=0;i<26;i++){
    const x=w*(.12+.76*z()),y=h*(.1+.8*z()),r=2.2+z()*3.6,claro=i%2,q=c.createRadialGradient(x,y,0,x,y,r),cor=claro?luz:escuro;
    q.addColorStop(0,cor+(claro?'26':'20'));q.addColorStop(1,cor+'00');c.fillStyle=q;c.fillRect(x-r,y-r,2*r,2*r);
  }
  // Miudezas decorativas, pequenas para não parecer obstáculo.
  const livre=(x,y)=>[g.l.home,g.dish,...g.l.stones,...g.l.montes,...g.l.sombras,...g.l.jam].every(o=>{const [a,b]=p.xy(o[0],o[1]);return hypot(a-x,b-y)>(o[2]||1.4)+.25});
  for(let i=0,n=0;i<520&&n<(cena===4?90:cena===1?100:170);i++){
    const x=z()*w,y=z()*h;if(!livre(x,y)){z();continue}
    n++;c.save();c.translate(x,y);
    elipse(c,.03,.05,.17,.1,0,cena===4?'#0a12382e':'#3a1a0a2e');
    const giro=cena===0||cena===5?(z()-.5)*.8:z()*T;c.rotate(giro);c.globalAlpha=.8;miudeza(c,cena,z);c.restore();
  }
  c.restore();
}

/* ---------- Clima do mundo, a cada quadro ---------- */
let bolha=null;
function mancha(){if(bolha)return bolha;bolha=canvas(128);const c=bolha.getContext('2d'),g=c.createRadialGradient(64,64,8,64,64,64);g.addColorStop(0,'rgba(0,0,0,.9)');g.addColorStop(.55,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,128,128);return bolha}
// Sombras de galhos balançando e pássaros passando por cima.
export function sombrasVivas(p){
  if(p.reduce)return;
  const c=p.c,t=p.frame,w=p.sx,h=p.sy,m=mancha();
  if(p.scene===0||p.scene===5||p.scene===1){
    c.save();c.globalAlpha=p.scene===1?.06:.12;
    for(let i=0;i<22;i++){
      const lado=i%2,x=lado?w*(.74+.3*frac(i*.37)):w*(.02+.3*frac(i*.53)),y=h*frac(i*.271),r=1.2+1.5*frac(i*.61);
      c.drawImage(m,x+.5*sin(t*.55+i*.9)-r,y+.35*cos(t*.47+i)-r*.75,2*r,1.5*r);
    }
    c.restore();
  }
  if(p.scene===3||p.scene===0){
    const q=frac(t/17+.3);if(q<.42){
      const f=q/.42,x=-6+(w+12)*f,y=h*(.25+.4*sin(floor(t/17+.3)*2.1)**2)+2*sin(f*3),b=.55+.45*sin(t*5.2);
      c.save();c.translate(x,y);c.rotate(.12);c.globalAlpha=.17;c.fillStyle='#1c1230';c.beginPath();c.ellipse(0,0,.95,.24,0,0,T);c.fill();
      for(const s of [-1,1]){c.beginPath();c.moveTo(.35,0);c.quadraticCurveTo(.25,s*1.15*b,-.5,s*2.05*b);c.quadraticCurveTo(-.25,s*.8*b,-.4,0);c.fill()}c.restore();
    }
  }
}
function borboleta(c,x,y,a,b,cor,s){
  c.save();c.translate(x+.25,y+.75);c.rotate(a);c.globalAlpha=.16;c.fillStyle='#201008';for(const k of [-1,1]){c.beginPath();c.ellipse(-.02,k*.2*b*s,.24*s,.22*b*s,0,0,T);c.fill()}c.restore();
  c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
  for(const k of [-1,1]){c.save();c.scale(1,k*b);
    c.beginPath();c.moveTo(.02,.02);c.bezierCurveTo(.12,.55,.52,.6,.44,.24);c.bezierCurveTo(.4,.1,.2,.04,.02,.02);c.fillStyle=cor[0];c.fill();c.strokeStyle=cor[2];c.lineWidth=.035;c.stroke();
    c.beginPath();c.moveTo(0,.02);c.bezierCurveTo(-.08,.42,-.42,.44,-.34,.14);c.bezierCurveTo(-.26,.04,-.1,.03,0,.02);c.fillStyle=cor[1];c.fill();c.stroke();
    elipse(c,.33,.34,.06,.07,0,'#fff');c.restore()}
  elipse(c,.02,0,.27,.045,0,'#3a1d18');c.restore();
}
const asas=[['#ffb52e','#ff7a2a','#6b2410'],['#8fd0ff','#4f86f0','#1c2f7a'],['#ffc6e6','#ff6fb0','#7a1c52'],['#fff6b0','#ffd23a','#8a5a10']];
export function ambiente(p,g){
  if(p.reduce)return;
  const c=p.c,t=p.frame,w=p.sx,h=p.sy;
  if(p.scene!==3&&p.scene!==4&&!g.rain&&!g.storm)for(let i=0;i<(p.scene===2?2:3);i++){
    const f=t*.16+i*2.3,x=w*(.5+.47*sin(f*1.1+i)),y=h*(.5+.46*sin(f*.83+i*1.7)),
      a=Math.atan2(h*.46*.83*cos(f*.83+i*1.7),w*.47*1.1*cos(f*1.1+i));
    borboleta(c,x,y+.25*sin(t*3+i),a,.35+.65*Math.abs(sin(t*9+i*2)),asas[(i+p.scene)%4],.95);
  }
  if(p.scene===4&&g.mundo?.luzes){
    // Poeira brilhando dentro do facho.
    for(const z of g.mundo.luzes)if(z.off<=0){const [x,y]=p.xy(z.x,z.y);for(let i=0;i<16;i++){const a=i*2.4+t*.13*(i%3-1),r=z.l.r*frac(i*.37+t*.03);c.globalAlpha=.75*sin(PI*frac(i*.37+t*.03));elipse(c,x+r*cos(a),y+r*sin(a)*.95,.035+.03*frac(i*.7),.035+.03*frac(i*.7),0,'#fffbe0')}}
    c.globalAlpha=1;
  }
  if(p.scene===4)for(const [a,b,r,v=0] of g.l.stones){
    if(v)continue;const [x,y]=p.xy(a,b);
    // Vapor do café.
    for(let i=0;i<3;i++){const q=frac(t*.28+i/3+a);c.globalAlpha=.2*sin(q*PI);c.beginPath();const yy=y-r*.35-q*1.7,xx=x-r*.1+(i-1)*r*.22;c.moveTo(xx,yy+.6);c.bezierCurveTo(xx+.28*sin(t+i),yy+.3,xx-.28*sin(t+i),yy,xx+.16*sin(t*1.3+i),yy-.4);c.strokeStyle='#e8f0ff';c.lineWidth=.17+.14*q;c.lineCap='round';c.stroke()}
    c.globalAlpha=1;
  }
}
// Água com reflexos de verdade: duas camadas de cáusticas andando em sentidos diferentes.
export function reflexos(c,img,t,x,y,w,h,alfa){
  const pt=c.createPattern(img,'repeat');if(!pt)return;
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  for(const [s,a,vx,vy] of [[.0145,.55,.22,.1],[.0225,.34,-.16,.13]]){pt.setTransform(new DOMMatrix().translate(t*vx,t*vy+.2*sin(t*.8)).scale(s));c.globalAlpha=alfa*a;c.fillStyle=pt;c.fillRect(x,y,w,h)}
  c.restore();
}

/* ---------- Partículas ---------- */
const TONS={0:['#e8b468','#c98a45'],1:['#ffe9cf','#e6b089'],2:['#a48cd8','#6a549a'],3:['#fff0cc','#e2bd84'],4:['#c9d8ff','#8fa4dc'],5:['#a8713f','#6d4324']};
export class Efeitos{
  constructor(){this.l=[];this.raios=0;this.golpe=0;this.soco=0;this.passo=0;this.ultimo=0}
  limpa(){this.l.length=0;this.raios=this.golpe=this.soco=0;this.ultimo=0}
  poe(o){if(this.l.length<260)this.l.push({age:0,vx:0,vy:0,g:0,r:.1,gira:0,a:random()*T,...o})}
  poeira(x,y,cena,n=1,f=1){for(let i=0;i<n;i++){const a=random()*T;this.poe({k:'po',x:x+(random()-.5)*.3,y:y+(random()-.5)*.3,vx:cos(a)*f*random(),vy:sin(a)*f*random(),r:.16+random()*.22,life:.45+random()*.4,cor:TONS[cena][random()<.6?0:1]})}}
  pingos(x,y,n,f,cor='#bff3ff'){for(let i=0;i<n;i++){const a=random()*T,v=f*(.35+random());this.poe({k:'pingo',x,y,vx:cos(a)*v,vy:sin(a)*v,z:0,vz:2.5+random()*4*f*.35,r:.05+random()*.08,life:.8,cor})}}
  evento(e,g,cena){
    const {x,y}=e;
    switch(e.kind){
      case 'dash':this.poeira(x,y,cena,9,2.6);this.soco=max(this.soco,.35);break;
      case 'honey':this.brilhos(x,y,'#ffd23a','#fff6c0',12);this.pingos(x,y,8,2.2,'#ffc22e');break;
      case 'friend':this.brilhos(x,y,'#6ff0c8','#f0fff8',10);this.poeira(x,y,cena,4,1.3);break;
      case 'pickup':this.brilhos(x,y,'#ffb52e','#fff6d0',16);this.poeira(x,y,cena,10,2);this.soco=.8;break;
      case 'hurt':case 'separate':this.golpe=1;this.soco=1;this.poeira(x,y,cena,8,2.4);break;
      case 'stun':for(let i=0;i<9;i++){const a=i*T/9;this.poe({k:'estrela',x,y,vx:cos(a)*4.2,vy:sin(a)*4.2,r:.2,life:.55,gira:8,cor:'#ffe14a'})}this.soco=.7;break;
      case 'land':case 'chase':this.poeira(x,y,cena,12,2.8);break;
      case 'slap':this.poeira(x,y,cena,22,5);this.soco=.6;break;
      case 'mundo':if(e.data==='tide'||e.data==='garden')this.pingos(x,y,24,4);break;
      case 'mareSobe':this.espuma=1;break;
      case 'splash':this.pingos(x,y,16,3.4);break;
      case 'dentada':for(let i=0;i<7;i++){const a=random()*T;this.poe({k:'folha',x:x+.8,y:y-.7,vx:cos(a)*2,vy:sin(a)*2-1,g:5,r:.13,life:.8,gira:6,cor:'#8fdc4a'})}break;
      case 'open':this.brilhos(x,y,'#7dffe3','#fffbd0',18);break;
      case 'won':this.raios=1;for(let i=0;i<74;i++){const a=random()*T,v=2.5+random()*8;this.poe({k:'papel',x,y,vx:cos(a)*v,vy:sin(a)*v-3,g:4.5,r:.13+random()*.12,life:1.3+random()*.8,gira:(random()-.5)*16,cor:['#ff4f7b','#ffd23a','#3fd6b4','#5aa8ff','#ff9630','#b77bff'][i%6]})}break;
    }
  }
  brilhos(x,y,a,b,n){for(let i=0;i<n;i++){const q=i*T/n+random()*.3,v=2+random()*3;this.poe({k:'luz',x,y,vx:cos(q)*v,vy:sin(q)*v,r:.09+random()*.1,life:.45+random()*.35,cor:i%3?a:b})}}
  anda(g,cena,dt){
    // Poeirinha dos passos e rastro da arrancada.
    if(g.dist-this.ultimo>(g.dash>0?.32:.8)){
      this.ultimo=g.dist;const molhado=g.mundo?.tipo==='garden'&&g.slowLama;
      if(molhado)this.pingos(g.x,g.y+.2,2,1,'#8a6a4a');
      else this.poe({k:'po',x:g.x-cos(g.a)*.5,y:g.y-sin(g.a)*.5+.1,vx:-cos(g.a)*.5,vy:-sin(g.a)*.5,r:g.dash>0?.32:.13,life:g.dash>0?.5:.4,cor:TONS[cena][0]});
    }
    this.golpe=max(0,this.golpe-dt*2.6);this.soco=max(0,this.soco-dt*4.5);
    for(let i=this.l.length-1;i>=0;i--){
      const o=this.l[i];o.age+=dt;if(o.age>=o.life){this.l.splice(i,1);continue}
      const f=Math.exp(-dt*(o.k==='papel'?1.7:3));o.vx*=f;o.vy=o.vy*f+o.g*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.a+=o.gira*dt;
      if(o.k==='pingo'){o.z+=o.vz*dt;o.vz-=17*dt;if(o.z<0){o.z=0;o.vz=0;o.vx=o.vy=0;o.life=min(o.life,o.age+.16);o.caiu=true}}
    }
  }
  pinta(p,frente){
    const c=p.c;
    for(const o of this.l){
      if((o.k==='po')===frente)continue;
      const q=o.age/o.life,[x,y]=p.xy(o.x,o.y);
      if(o.k==='po'){c.globalAlpha=.42*(1-q);const r=o.r*(1+1.7*q);elipse(c,x,y,r,r*.85,0,o.cor);c.globalAlpha=.22*(1-q);elipse(c,x-r*.25,y-r*.3,r*.55,r*.42,0,'#ffffff')}
      else if(o.k==='pingo'){c.globalAlpha=1-q*.5;if(o.caiu){c.beginPath();c.ellipse(x,y,.2,.11,0,0,T);c.strokeStyle=o.cor;c.lineWidth=.045;c.stroke()}else{elipse(c,x,y-o.z*.5,o.r,o.r*1.25,0,o.cor);elipse(c,x-o.r*.3,y-o.z*.5-o.r*.4,o.r*.35,o.r*.3,0,'#fff')}}
      else if(o.k==='luz'){const r=o.r*(1-q);c.globalAlpha=.35*(1-q);elipse(c,x,y,r*3.2,r*3.2,0,o.cor);c.globalAlpha=1;elipse(c,x,y,r,r,0,'#fffdf0')}
      else if(o.k==='papel'){c.save();c.translate(x,y);c.rotate(o.a);c.scale(1,cos(o.a*1.7));c.globalAlpha=lim((1-q)*4);c.fillStyle=o.cor;c.fillRect(-o.r,-o.r*.6,o.r*2,o.r*1.2);c.fillStyle='#ffffff55';c.fillRect(-o.r,-o.r*.6,o.r*2,o.r*.35);c.restore()}
      else if(o.k==='folha'){c.save();c.translate(x,y);c.rotate(o.a);c.globalAlpha=1-q;folhinha(c,o.r*1.4,'#c8f27a','#4f9a35');c.restore()}
      else{c.save();c.translate(x,y);c.rotate(o.a);c.globalAlpha=1-q*q;c.beginPath();for(let i=0;i<10;i++){const r=o.r*(i%2?.45:1),a=i*PI/5-PI/2;i?c.lineTo(r*cos(a),r*sin(a)):c.moveTo(r*cos(a),r*sin(a))}c.closePath();c.fillStyle=o.cor;c.fill();c.strokeStyle='#a85a0c';c.lineWidth=.03;c.stroke();c.restore()}
    }
    c.globalAlpha=1;
  }
  // Raios de luz girando atrás do formigueiro na vitória.
  vitoria(p,x,y,t,fim){
    const c=p.c,a=suave(fim*2.4)*.55;if(a<=0)return;
    c.save();c.translate(x,y);c.rotate(t*.5);
    const g=c.createRadialGradient(0,0,.6,0,0,7);g.addColorStop(0,`rgba(255,246,176,${a})`);g.addColorStop(1,'rgba(255,214,90,0)');c.fillStyle=g;
    c.beginPath();for(let i=0;i<12;i++){const q=i*T/12;c.moveTo(0,0);c.lineTo(7*cos(q),7*sin(q));c.lineTo(7*cos(q+.26),7*sin(q+.26))}c.fill();c.restore();
  }
  // Luz de cada mundo nas bordas e clarão vermelho quando alguém se machuca.
  moldura(p){
    const c=p.c,cores=[['255,226,140','60,34,4'],['255,240,214','84,24,20'],['190,150,255','14,6,44'],['255,250,220','94,58,16'],['120,160,255','4,6,34'],['255,206,130','30,12,2']][p.scene],chave=p.w+'x'+p.h+'-'+p.scene;
    if(this.chave!==chave){
      this.chave=chave;const w=Math.ceil(p.w/4),h=Math.ceil(p.h/4),m=this.arte=canvas(w,h),v=m.getContext('2d');
      let g=v.createRadialGradient(w*.5,h*.48,min(w,h)*.36,w*.5,h*.5,hypot(w,h)*.56);g.addColorStop(0,`rgba(${cores[1]},0)`);g.addColorStop(1,`rgba(${cores[1]},.42)`);v.fillStyle=g;v.fillRect(0,0,w,h);
      g=v.createRadialGradient(w*.06,0,0,w*.06,0,hypot(w,h)*.62);g.addColorStop(0,`rgba(${cores[0]},.16)`);g.addColorStop(1,`rgba(${cores[0]},0)`);v.fillStyle=g;v.fillRect(0,0,w,h);
      const r=this.vermelho=canvas(w,h),q=r.getContext('2d');g=q.createRadialGradient(w/2,h/2,min(w,h)*.3,w/2,h/2,hypot(w,h)*.52);g.addColorStop(0,'rgba(220,20,50,0)');g.addColorStop(1,'rgba(220,20,50,.75)');q.fillStyle=g;q.fillRect(0,0,w,h);
    }
    c.save();c.setTransform(p.d,0,0,p.d,0,0);c.drawImage(this.arte,0,0,p.w,p.h);
    if(this.golpe>0&&!p.reduce){c.globalAlpha=suave(this.golpe)*.8;c.drawImage(this.vermelho,0,0,p.w,p.h)}c.restore();
  }
}
