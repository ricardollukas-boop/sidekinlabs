// Cenário vivo dos mundos novos. As áreas de perigo vêm de mundos.js, sem cópia de medidas.
import {W,H} from './levels.js';
import {agua,luzEm,emRisco,SOBE,FICA,DESCE,CAI,FOLHA,LAMA,abrigo} from './mundos.js';
import {canvas,pose} from './critters.js';
import {reflexos} from './efeitos.js';
import {tex} from './paint.js';
const {PI,sin,cos,min,max,hypot}=Math,T=PI*2;
const lim=t=>max(0,min(1,t)),ease=t=>{t=lim(t);return t*t*(3-2*t)};
function disco(c,x,y,r,cor){c.beginPath();c.arc(x,y,r,0,T);c.fillStyle=cor;c.fill()}
function aro(c,x,y,r,cor,l,a=0,b=T){c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=cor;c.lineWidth=l;c.stroke()}
function brilho(c,x,y,r,a,b){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
// Trabalha sempre nas coordenadas do jogo, mesmo com o celular em pé.
function campo(p,desenha){const c=p.c;c.save();if(p.portrait){c.translate(0,W);c.rotate(-PI/2)}desenha(c);c.restore()}
function escudo(c,x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);
  c.beginPath();c.moveTo(-.41,-.32);c.quadraticCurveTo(-.2,-.34,0,-.44);c.quadraticCurveTo(.24,-.34,.41,-.32);
  c.bezierCurveTo(.39,.18,.31,.32,0,.47);c.bezierCurveTo(-.36,.28,-.39,.12,-.41,-.32);
  c.fillStyle='#00644d';c.fill();c.strokeStyle='#fffbc0';c.lineWidth=.066;c.stroke();
  c.beginPath();c.moveTo(-.175,0);c.lineTo(-.048,.11);c.lineTo(.175,-.125);c.strokeStyle='#fcffcf';c.lineWidth=.084;c.stroke();c.restore();
}
/* Partes fixas, pintadas uma vez só. */
export function assentar(p,c,g){
  for(const [a,b,r] of g.l.montes){
    const [x,y]=p.xy(a,b);
    brilho(c,x+.2,y+.35,r*1.75,'#7a4a1f88','#7a4a1f00');
    const m=c.createRadialGradient(x-r*.35,y-r*.45,r*.1,x,y,r*1.12);
    m.addColorStop(0,'#fffbe0');m.addColorStop(.55,'#f6d993');m.addColorStop(1,'#cf9a50');
    disco(c,x,y,r*1.1,m);aro(c,x,y,r*1.1,'#a9743380',.06);
    for(let i=0;i<3;i++)aro(c,x-r*.06*i,y-r*.08*i,r*(.88-.24*i),'#fff8d299',.05,PI*.95,PI*1.75);
    c.setLineDash([.2,.16]);aro(c,x,y,r*.97,'#1c8f6fc4',.075);c.setLineDash([]);
    escudo(c,x,y+.08,.85);
  }
  for(const [a,b,r] of g.l.sombras){
    const [x,y]=p.xy(a,b);
    brilho(c,x+.12,y+.2,r*1.6,'#0a1238aa','#0a123800');
    disco(c,x,y,r,'#141d4e9c');escudo(c,x,y+.05,.85);
  }
}
function espuma(c,y,t,cor,larg,fase=0,amp=.16){
  c.beginPath();
  for(let x=-4;x<=W+4;x+=.5){const v=y+amp*sin(x*1.25+t*2.1+fase)+amp*.6*sin(x*.53-t*1.3+fase);x===-4?c.moveTo(x,v):c.lineTo(x,v)}
  c.strokeStyle=cor;c.lineWidth=larg;c.stroke();
}
function agoraAgua(c,y,t,alfa){
  const g=c.createLinearGradient(0,y,0,H+3);
  g.addColorStop(0,'#c9fff4b0');g.addColorStop(.09,'#63dfe0c4');g.addColorStop(.5,'#22a9cddc');g.addColorStop(1,'#0c6fa8f0');
  c.globalAlpha=alfa;c.beginPath();c.moveTo(-4,H+5);
  for(let x=-4;x<=W+4;x+=.5)c.lineTo(x,y+.16*sin(x*1.25+t*2.1)+.1*sin(x*.53-t*1.3));
  c.lineTo(W+4,H+5);c.fillStyle=g;c.fill();
  if(tex.agua?.image)reflexos(c,tex.agua.image,t,-4,y+.25,W+8,H+5-y,alfa);
  c.globalAlpha=alfa*.4;
  for(let i=0;i<14;i++){
    const x=(i*5.37+t*.35)%(W+4)-2,v=y+1+((i*3.71)%1+i%7)*1.55;
    if(v>H+3)continue;
    c.beginPath();c.moveTo(x-.5,v);c.quadraticCurveTo(x,v-.16-.06*sin(t*2+i),x+.5,v);c.strokeStyle='#eafffb';c.lineWidth=.05;c.stroke();
  }
  c.globalAlpha=alfa;espuma(c,y,t,'#ffffff',.3);espuma(c,y+.42,t,'#e8fffc9c',.1,.7);
  // Espuma solta atrás da crista.
  for(let i=0;i<70;i++){const x=(i*.618%1)*(W+8)-4,q=(i*.377)%1;c.globalAlpha=alfa*(1-q)*.8;disco(c,x+.2*sin(t+i),y+.15+q*1.6+.12*sin(t*2+i),.05+.11*((i*.73)%1),'#ffffff')}
  c.globalAlpha=1;
}
function praia(p,g){
  const m=g.mundo,o=m.onda,t=p.frame;
  campo(p,c=>{
    const mar=H-.55-.25*sin(t*.9);
    if(o){
      const linha=H-o.alcance,s=o.age-o.aviso;
      if(s<SOBE+FICA){
        const a=ease(o.age*4);
        c.globalAlpha=a*(s<0?.30+.12*sin(o.age*9):.2);
        c.fillStyle='#e03a4e';c.fillRect(-4,linha,W+8,o.alcance+5);
        c.globalAlpha=a;c.setLineDash([.42,.3]);c.lineDashOffset=-t*1.2;
        espuma(c,linha,t,'#a31633',.2,0,.05);espuma(c,linha,t,'#fff2c0',.1,0,.05);c.setLineDash([]);
        if(s<0){
          // A barra clara mostra quanto falta para a onda subir.
          c.globalAlpha=a*.95;const f=lim(o.age/o.aviso);
          c.fillStyle='#7cf1ff';c.fillRect(W/2-W/2*f,linha-.07,W*f,.14);
          for(let i=0;i<5;i++){
            const x=W*(i+.5)/5,q=(t*.9+i*.2)%1,y=H-.8-(o.alcance-1.2)*q;
            c.globalAlpha=a*sin(q*PI)*.85;c.beginPath();c.moveTo(x-.42,y+.3);c.lineTo(x,y-.12);c.lineTo(x+.42,y+.3);c.strokeStyle='#fffbe0';c.lineWidth=.16;c.stroke();
          }
        }
        c.globalAlpha=1;
      }else{
        c.globalAlpha=.3*(1-ease((s-SOBE-FICA)/DESCE));c.fillStyle='#9b6a35';c.fillRect(-4,linha,W+8,o.alcance+5);c.globalAlpha=1;
      }
    }
    agoraAgua(c,min(mar,o?H-agua(o):mar),t,1);
  });
  // Os montes continuam acima da água.
  const ate=o?o.age<o.aviso+SOBE+FICA?H-o.alcance:H-agua(o):H;
  if(o)for(const [a,b,r] of g.l.montes){
    if(b<ate-r)continue;
    const [x,y]=p.xy(a,b);
    const n=p.c.createRadialGradient(x-r*.35,y-r*.45,r*.1,x,y,r*1.12);
    n.addColorStop(0,'#fffbe0');n.addColorStop(.55,'#f6d993');n.addColorStop(1,'#cf9a50');
    disco(p.c,x,y,r*1.06,n);aro(p.c,x,y,r*1.12,'#ffffffd9',.14);aro(p.c,x,y,r*(1.25+.05*sin(t*5)),'#e8fffc88',.07);escudo(p.c,x,y+.08,.85);
  }
  const s=abrigo(g);
  if(s){const [x,y]=p.xy(...s);aro(p.c,x,y,s[2],'#6bffc8',.12)}
}
function seta(c,x,y,a,s,cor){
  c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(-s,-s);c.lineTo(0,0);c.lineTo(-s,s);c.strokeStyle=cor;c.lineWidth=s*.45;c.stroke();c.restore();
}
function noiteChao(p,g){
  const c=p.c,m=g.mundo,t=p.frame;
  for(const z of m.luzes){
    const [x,y]=p.xy(z.x,z.y),r=z.l.r,on=z.off<=0;
    // Caminho dos próximos dois segundos.
    c.beginPath();
    for(let i=0;i<=12;i++){const q=p.xy(...luzEm(z,z.at+i*z.l.v*.2));i?c.lineTo(...q):c.moveTo(...q)}
    c.setLineDash([.06,.32]);c.lineDashOffset=-t*1.4;c.strokeStyle='#ffe9a0c0';c.lineWidth=.13;c.stroke();c.setLineDash([]);c.lineDashOffset=0;
    const e=p.xy(...luzEm(z,z.at+z.l.v*2.35)),f=p.xy(...luzEm(z,z.at+z.l.v*2.45));
    seta(c,...f,Math.atan2(f[1]-e[1],f[0]-e[0]),.26,'#ffe9a0');
    if(!on){aro(c,x,y,r*(.5+.1*sin(t*9)),'#ffe9a055',.07);continue}
    brilho(c,x,y,r*1.5,'#ffdc7a88','#ffdc7a00');
    const luz=c.createRadialGradient(x,y,0,x,y,r);
    luz.addColorStop(0,'#fffde6d0');luz.addColorStop(.7,'#ffeda08c');luz.addColorStop(1,'#ffd25f70');
    disco(c,x,y,r,luz);aro(c,x,y,r,'#b8433099',.14);aro(c,x,y,r,'#fff7c4',.07);
  }
}
let veu=null,toalha=null;
// O pano é pintado uma vez; depois é só uma figura pronta.
function toalhaArt(){
  if(toalha)return toalha;
  toalha=canvas(248);const c=toalha.getContext('2d');c.translate(124,124);c.scale(200,200);const s=1;
  c.shadowColor='#060a28';c.shadowBlur=20;c.shadowOffsetY=7;
  c.beginPath();c.roundRect(-s/2,-s/2,s,s,.06);c.fillStyle='#fff3df';c.fill();c.shadowColor='transparent';c.clip();
  c.fillStyle='#2f7fd6b8';for(let k=-2;k<=2;k++){c.fillRect(-s/2,k*s/5-s/20,s,s/10);c.fillRect(k*s/5-s/20,-s/2,s/10,s)}
  c.strokeStyle='#ffffffb0';c.lineWidth=.022;c.beginPath();c.moveTo(-s/2,-s*.12);c.quadraticCurveTo(0,s*.06,s/2,-s*.2);c.stroke();
  return toalha;
}
function noiteVeu(p,g){
  const c=p.c,m=g.mundo?.luzes?g.mundo:null,k=.22,w=Math.ceil(p.w*k),h=Math.ceil(p.h*k),t=p.frame;
  if(!veu||veu.width!==w||veu.height!==h)veu=canvas(w,h);
  const v=veu.getContext('2d');
  v.setTransform(1,0,0,1,0,0);v.globalCompositeOperation='source-over';v.clearRect(0,0,w,h);
  v.fillStyle='rgba(9,12,46,.66)';v.fillRect(0,0,w,h);
  v.globalCompositeOperation='destination-out';
  const furo=(x,y,r,a)=>{
    const [u,b]=p.xy(x,y),X=(u*p.u+p.ox)*k,Y=(b*p.u+p.oy)*k,R=r*p.u*k;
    const q=v.createRadialGradient(X,Y,R*.35,X,Y,R);q.addColorStop(0,`rgba(0,0,0,${a})`);q.addColorStop(1,'rgba(0,0,0,0)');
    v.fillStyle=q;v.fillRect(X-R,Y-R,2*R,2*R);
  };
  furo(g.x,g.y,6.2,.92);furo(...g.l.home,3.4,.7);
  if(!g.carry)furo(...g.dish,3,.7);
  for(const f of g.friends)if(!f.got)furo(f.x,f.y,2.3,.62);
  g.l.honey.forEach(([x,y],n)=>{if(!g.taken[n])furo(x,y,2,.6)});
  for(const [x,y,r] of g.l.sombras)furo(x,y,r*1.6,.35);
  if(g.boss)furo(g.boss.x,g.boss.y,3.2,.85);
  if(g.hunter)furo(g.hunter.x,g.hunter.y,4,.8);
  if(g.wasp)furo(g.wasp.x,g.wasp.y,3,.8);
  for(const b of g.patrols)furo(b.x,b.y,b.run?2.8:1.9,b.run?.8:.45);
  if(m)for(const z of m.luzes)if(z.off<=0)furo(z.x,z.y,z.l.r*1.45,1);
  c.save();c.setTransform(p.d,0,0,p.d,0,0);c.imageSmoothingEnabled=true;c.drawImage(veu,0,0,p.w,p.h);c.restore();
  if(!m)return;
  // Panos quadriculados: ficam transparentes quando a turma está embaixo.
  g.l.sombras.forEach(([a,b,r],i)=>{
    const [x,y]=p.xy(a,b),d=hypot(a-g.x,b-g.y),dentro=m.sombra===i,s=r*2.15;
    c.save();c.translate(x,y);c.rotate(.22*sin(i*2.7+1));c.globalAlpha=dentro?.42:d<r+1?.62:.93;
    c.drawImage(toalhaArt(),-s*.62,-s*.62,s*1.24,s*1.24);
    c.restore();
    if(dentro){aro(c,x,y,r+.12,'#6bffc8',.12);escudo(c,x-r,y+r*.85,.95)}
    else escudo(c,x,y,.95);
  });
  if(m.visto>0&&!g.outcome){
    const quem=m.alvo||g,[x,y]=p.xy(quem.x,quem.y),r=quem===g?1.25:.9;
    aro(c,x,y,r,'#3a0d1ecc',.3);aro(c,x,y,r,m.visto>.6?'#ff4a4a':'#ffd04a',.2,-PI/2,-PI/2+T*m.visto);
    c.save();c.translate(x,y-2);c.scale(1+.12*sin(t*20),1+.12*sin(t*20));
    c.beginPath();c.ellipse(0,0,.62,.36,0,0,T);c.fillStyle='#fffbe8';c.fill();c.strokeStyle='#5a1430';c.lineWidth=.1;c.stroke();disco(c,0,0,.2,'#5a1430');c.restore();
  }
}
function faixa(b,pad=4){return b.eixo?[-pad,b.pos-b.meio,W+2*pad,b.meio*2]:[b.pos-b.meio,-pad,b.meio*2,H+2*pad]}
function hortaChao(p,g,assets){
  const m=g.mundo,t=p.frame;
  campo(p,c=>{
    for(const b of m.lama){
      const s=g.t-b.t,a=min(1,s*4,(LAMA-s)*1.4),r=faixa(b);
      c.globalAlpha=max(0,a);
      c.fillStyle='#3a1f1096';c.fillRect(...r);
      for(let i=0;i<20;i++){
        const u=((i*.618)%1),v=((i*.377+.2)%1),x=r[0]+r[2]*u,y=r[1]+r[3]*v;
        c.beginPath();c.ellipse(x,y,.55+.35*sin(i*3),.3+.12*cos(i*5),0,0,T);c.fillStyle='#5b8fa35c';c.fill();
        c.beginPath();c.ellipse(x-.1,y-.07,.24,.08,0,0,T);c.fillStyle='#e8fbff66';c.fill();
      }
      c.globalAlpha=1;
    }
    for(const b of m.faixas){
      const r=faixa(b),f=lim(b.age/b.aviso),a=ease(b.age*6);
      if(b.age<b.aviso){
        c.globalAlpha=a*(.36+.1*sin(b.age*10));c.fillStyle='#c5203f';c.fillRect(...r);
        c.globalAlpha=a;
        // A faixa enche das bordas para o meio até a água cair.
        c.fillStyle='#4fc9ff66';
        if(b.eixo){const h=b.meio*f;c.fillRect(r[0],b.pos-h,r[2],h*2)}else{const h=b.meio*f;c.fillRect(b.pos-h,r[1],h*2,r[3])}
        c.setLineDash([.4,.28]);c.lineDashOffset=-t*1.5;
        for(const [cor,l] of [['#8d1230',.2],['#ffe9b0',.09]]){
          c.strokeStyle=cor;c.lineWidth=l;c.beginPath();
          if(b.eixo){c.moveTo(-4,r[1]);c.lineTo(W+4,r[1]);c.moveTo(-4,r[1]+r[3]);c.lineTo(W+4,r[1]+r[3])}
          else{c.moveTo(r[0],-4);c.lineTo(r[0],H+4);c.moveTo(r[0]+r[2],-4);c.lineTo(r[0]+r[2],H+4)}c.stroke();
        }
        c.setLineDash([]);c.globalAlpha=1;
      }else{c.fillStyle='#2f86b46e';c.fillRect(...r)}
    }
  });
  const c=p.c;
  m.folhas.forEach((f,i)=>{
    const [x,y]=p.xy(f.x,f.y),viva=f.dentadas<3,dentro=m.folha===i;
    brilho(c,x,y+.2,2.1,'#1c0d06a0','#1c0d0600');
    if(viva){disco(c,x,y,FOLHA,dentro?'#20ab7999':'#18ae6660');aro(c,x,y,FOLHA,'#083f35ba',.115);aro(c,x,y,FOLHA,'#bcffd5db',.055);if(!dentro)escudo(c,x,y+.39,.88)}
    else{const v=lim(1-(f.volta-g.t)/8);aro(c,x,y,FOLHA*.7,'#3c2413aa',.09);aro(c,x,y,FOLHA*.7,'#9be86a',.09,-PI/2,-PI/2+T*v);
      c.beginPath();c.moveTo(x,y+.3);c.quadraticCurveTo(x+.05,y,x,y-.35*v-.1);c.strokeStyle='#7fcf4a';c.lineWidth=.12;c.stroke()}
  });
}
function hortaFrente(p,g,assets){
  const c=p.c,m=g.mundo,t=p.frame,art=assets.folha.image;
  m.folhas.forEach((f,i)=>{
    if(f.dentadas>=3)return;
    const [x,y]=p.xy(f.x,f.y),d=hypot(f.x-g.x,f.y-g.y),dentro=m.folha===i,s=3.86;
    if(!folhas[f.dentadas])folhas[f.dentadas]=roida(art,f.dentadas);
    c.save();c.translate(x,y);c.rotate((i%3-1)*.09+.04*sin(2*t+i));if(i%2)c.scale(-1,1);
    c.globalAlpha=dentro?.5:d<2.4?.7:1;c.drawImage(folhas[f.dentadas],-s/2,-1.95,s,s*262/512);c.restore();
    if(dentro){aro(c,x,y,FOLHA,'#63ffc3',.13);escudo(c,x-1.19,y+.93,1.05)}
  });
  const q=m.guloso,[x,y]=p.xy(q.x,q.y),b=q.come>0?1+.05*sin(t*18):1;
  c.save();c.translate(x,y);c.rotate(p.angle(q.a));c.scale(b,b);c.globalAlpha=.97;
  c.drawImage(pose(-9,q.anda*.9+(q.come>0?t*.6:0)),-.92,-.92,1.84,1.84);c.restore();
  if(q.come>0)for(let i=0;i<4;i++){const k=(t*2.2+i*.25)%1;c.globalAlpha=1-k;disco(c,x-.7+cos(i*2)*k*.7,y+.2+k*.6-.5*sin(k*PI),.07,'#8fdc4a')}
  c.globalAlpha=1;
  for(const z of m.faixas){
    const cai=z.age-z.aviso;
    // Regador na beirada, inclinando conforme a hora de molhar.
    const px=z.eixo?-.4:z.pos,py=z.eixo?z.pos:.2,[u,v]=p.xy(px,py);
    const [mx,my]=[max(u,(1.6*p.u-p.ox)/p.u),max(v,((p.hudTop+34)-p.oy)/p.u)];
    regadorArt(c,min(mx,(p.w-p.ox)/p.u-1.8),min(my,(p.h-p.oy)/p.u-3),cai>=0?.62:.12+.3*lim(z.age/z.aviso),1.15);
    if(cai<0||cai>CAI+.15)continue;
    campo(p,c=>{
      const r=faixa(z),a=min(1,cai*8,(CAI+.15-cai)*6);c.globalAlpha=max(0,a);
      c.beginPath();
      for(let i=0;i<110;i++){
        const x=r[0]+r[2]*((i*.6180)%1),y=r[1]+r[3]*((i*.7549+t*(1.7+i%4*.3))%1);
        if(p.portrait){c.moveTo(x-.55,y+.12);c.lineTo(x,y)}else{c.moveTo(x+.12,y-.6);c.lineTo(x,y)}
      }
      c.strokeStyle='#d4f6ffdd';c.lineWidth=.07;c.stroke();
      for(let i=0;i<34;i++){const k=(t*3+i*.37)%1,x=r[0]+r[2]*((i*.414)%1),y=r[1]+r[3]*((i*.732)%1);c.globalAlpha=max(0,a)*(1-k);aro(c,x,y,.1+k*.45,'#eafcff',.05)}
      c.globalAlpha=1;
    });
  }
}
const folhas=[];
function roida(art,n){
  const e=canvas(512,262),c=e.getContext('2d');c.drawImage(art,0,0,512,262);
  c.globalCompositeOperation='destination-out';
  const b=n>=2?[[440,80,52],[395,30,34],[500,130,46],[90,170,54],[40,120,38],[250,20,36]]:n===1?[[450,70,46],[500,125,34]]:[];
  for(const [x,y,r] of b){disco(c,x,y,r,'#000');for(let i=0;i<7;i++)disco(c,x+r*cos(i),y+r*sin(i),r*.28,'#000')}
  return e;
}
function regadorArt(c,x,y,a,s){
  c.save();c.translate(x,y);c.rotate(-a);c.scale(s,s);c.lineCap=c.lineJoin='round';
  const esc='#0d4a3c';
  c.strokeStyle=esc;c.lineWidth=.3;c.beginPath();c.moveTo(.85,-.35);c.bezierCurveTo(1.7,-.9,1.7,.8,.85,.55);c.stroke();c.strokeStyle='#58d6b6';c.lineWidth=.15;c.stroke();
  c.strokeStyle=esc;c.lineWidth=.42;c.beginPath();c.moveTo(-.6,.35);c.lineTo(-1.45,-.45);c.stroke();c.strokeStyle='#38b598';c.lineWidth=.24;c.stroke();
  c.beginPath();c.ellipse(-1.52,-.52,.2,.42,.75,0,T);c.fillStyle='#e6fff6';c.fill();c.strokeStyle=esc;c.lineWidth=.09;c.stroke();
  const g=c.createLinearGradient(-.8,0,.9,0);g.addColorStop(0,'#b3f5df');g.addColorStop(.4,'#38b598');g.addColorStop(1,'#126552');
  c.beginPath();c.moveTo(-.75,-.6);c.lineTo(.85,-.6);c.lineTo(.75,.85);c.quadraticCurveTo(0,1.05,-.65,.85);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle=esc;c.lineWidth=.1;c.stroke();
  c.beginPath();c.ellipse(.05,-.6,.8,.24,0,0,T);c.fillStyle='#2690b5';c.fill();c.stroke();c.restore();
}
export function mundoChao(p,g,assets){
  if(!g.mundo)return;
  const k=g.mundo.tipo;
  if(k==='tide')praia(p,g);else if(k==='night')noiteChao(p,g);else hortaChao(p,g,assets);
}
// Anel piscando em cada formiga que está no caminho do perigo.
function riscos(p,g){
  const c=p.c,t=p.frame;
  for(const a of emRisco(g)){
    if(a===g&&g.mundo.tipo==='night')continue;
    const [x,y]=p.xy(a.x,a.y),r=(a===g?(g.carry?1.4:.95):.66)+.05*sin(t*14);
    aro(c,x,y,r,'#8d1230b0',.17);aro(c,x,y,r,'#ffe04a',.075);
  }
}
export function mundoFrente(p,g,assets){
  if(g.escuro)noiteVeu(p,g);
  if(!g.mundo)return;
  const k=g.mundo.tipo;
  if(k==='night')noiteVeu(p,g);else if(k==='garden')hortaFrente(p,g,assets);
  riscos(p,g);
}
