// Perigos dos mundos novos: maré (Praia), lanterna (Cozinha à noite) e regador (Horta).
// Desenho e física usam as mesmas funções, para o aviso na tela ser sempre exato.
import {W,H} from './levels.js';
const {min,max,hypot,sin,abs,floor}=Math;
const clamp=(v,a,b)=>max(a,min(b,v)), ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
export const FOLHA=1.5, VISTO=.7, LAMA=5.2;

export function novoMundo(g){
  const c=g.l.climate;
  if(c==='tide')return {tipo:c,next:3.1,n:0,onda:null,monte:-1};
  if(c==='night')return {tipo:c,visto:0,sombra:-1,luzes:g.l.lamps.map(l=>{
    const pts=l.pts,seg=pts.map((a,i)=>{const b=pts[(i+1)%pts.length];return hypot(b[0]-a[0],b[1]-a[1])});
    return {l,seg,total:seg.reduce((a,b)=>a+b,0),at:(l.fase||0),off:0,x:pts[0][0],y:pts[0][1]};
  })};
  if(c==='garden')return {tipo:c,next:2.6,n:0,faixas:[],lama:[],folha:-1,
    folhas:g.l.folhas.map(([x,y])=>({x,y,dentadas:0,volta:0})),
    guloso:{x:W/2,y:-1.5,alvo:0,come:0,a:0,anda:0}};
  return null;
}
// Um acidente nunca tira duas formigas de uma vez.
// Quem foi atingida é quem se solta: vale para qualquer formiga da fila.
function castigo(g,tipo,x,y,quem=null){
  if(g.shield>0||g.outcome)return false;
  if(g.mates.length)g.separate(quem&&quem!==g?quem:g.mates.at(-1),x,y);
  else g.harm(tipo,x,y,true);
  g.shield=max(g.shield,1.7);g.hitType=tipo;
  g.send('mundo',x,y,tipo);
  return true;
}
// Pipa primeiro, depois a fila inteira.
export const turma=g=>[g,...g.mates];
const coberta=(o,lista,folga=0)=>lista.some(([x,y,r])=>hypot(x-o.x,y-o.y)<=r+folga);
const dentro=(g,lista,folga=0)=>lista.findIndex(([x,y,r])=>hypot(x-g.x,y-g.y)<=r+folga);

/* ---------- Praia ---------- */
export const SOBE=.62, FICA=.5, DESCE=1.25;
// Altura da água a partir da beira (y=H).
export function agua(o){
  const s=o.age-o.aviso;
  if(s<0)return 0;
  if(s<SOBE)return o.alcance*ease(s/SOBE);
  if(s<SOBE+FICA)return o.alcance;
  return o.alcance*(1-ease((s-SOBE-FICA)/DESCE));
}
export function mare(g,dt){
  const m=g.mundo,l=g.l;
  m.monte=dentro(g,l.montes,-.12);
  if(!m.onda){
    if(g.t>=m.next){
      const lista=l.mare;
      m.onda={alcance:lista[m.n++%lista.length],aviso:l.boss?2.8:l.hard?2.4:2.65,age:0,pegou:false,fugiu:false,
        dentro:false};
      g.send('mareAviso',g.x,H-m.onda.alcance,m.onda.alcance);
    }
    return;
  }
  const o=m.onda,antes=o.age;o.age+=dt;
  const linha=H-o.alcance;
  if(o.age<o.aviso){if(turma(g).some(a=>a.y+.2>linha))o.dentro=true}
  else{
    if(antes<o.aviso)g.send('mareSobe',g.x,linha);
    const s=o.age-o.aviso;
    if(s<SOBE+FICA&&!o.pegou){
      const nivel=H-agua(o),quem=turma(g).find(a=>a.y+(a===g?.3:.12)>nivel&&!coberta(a,l.montes,.25));
      if(quem){if(castigo(g,'tide',quem.x,quem.y+1,quem))o.pegou=true}
      else if(m.monte>=0&&g.y+.3>nivel&&!o.monte){o.monte=true;g.hiddenCount++}
    }
    if(s>=SOBE+FICA&&!o.fugiu){
      o.fugiu=true;
      if(!o.pegou&&(o.dentro||o.monte)){g.cool=0;g.desvios++;g.send('mareFugiu',g.x,g.y,!!o.monte)}
    }
    if(s>=SOBE+FICA+DESCE){m.onda=null;m.next=g.t+(l.hard?1.75:2.35)+(l.boss&&g.carry?1.1:0)}
  }
}

/* ---------- Cozinha à noite ---------- */
export function luzEm(z,at){
  at=((at%z.total)+z.total)%z.total;
  const p=z.l.pts;
  for(let i=0;i<z.seg.length;i++){
    if(at<=z.seg[i]){
      const a=p[i],b=p[(i+1)%p.length],f=z.seg[i]?at/z.seg[i]:0;
      return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];
    }
    at-=z.seg[i];
  }
  return p[0];
}
export function lanterna(g,dt){
  const m=g.mundo;
  m.sombra=dentro(g,g.l.sombras,-.1);
  let iluminado=null;
  for(const z of m.luzes){
    if(z.off>0){z.off=max(0,z.off-dt);z.dentro=false}
    else z.at+=dt*z.l.v;
    [z.x,z.y]=luzEm(z,z.at);
    if(z.off>0)continue;
    const vista=turma(g).find(a=>hypot(z.x-a.x,z.y-a.y)<z.l.r-(a===g?0:.2)&&!coberta(a,g.l.sombras,.3));
    if(vista&&(!iluminado||vista===g)){iluminado=vista;m.quem=z}
    if(hypot(z.x-g.x,z.y-g.y)<z.l.r&&m.sombra>=0){
       if(!z.dentro){z.dentro=true;g.hiddenCount++;g.desvios++;g.cool=0;g.send('luzPassou',g.x,g.y)}
    }else z.dentro=false;
  }
  if(iluminado&&g.shield<=0){
    if(m.visto===0)g.send('luzPegou',g.x,g.y);
    m.visto=min(1,m.visto+dt/VISTO*(iluminado===g?1:.62)*(g.dash>0?.45:1));
    if(m.visto>=1){
      if(castigo(g,'night',m.quem.x,m.quem.y,iluminado)){m.visto=0;m.quem.off=2.3}
    }
  }else m.visto=max(0,m.visto-dt*1.5);
  m.alvo=iluminado;
}

/* ---------- Horta ---------- */
export const CAI=.8;
export function regador(g,dt){
  const m=g.mundo,l=g.l;
  m.folha=m.folhas.findIndex(f=>f.dentadas<3&&hypot(f.x-g.x,f.y-g.y)<=FOLHA);
  // A lagarta comilona vai de folha em folha. Três dentadas acabam com o abrigo por um tempo.
  const q=m.guloso,f=m.folhas[q.alvo];
  const dx=f.x+1.15-q.x,dy=f.y-.75-q.y,d=hypot(dx,dy);
  if(d>.08){
    const p=min(d,dt*2.5);q.x+=dx/d*p;q.y+=dy/d*p;q.anda+=p;q.a=Math.atan2(dy,dx);q.come=0;
  }else{
    q.a=2.5;q.come+=dt;
    if(q.come>=(l.hard?1.15:1.5)){
      q.come=0;f.dentadas++;g.send('dentada',f.x,f.y,f.dentadas);
      if(f.dentadas>=3){
        f.volta=g.t+(l.hard?8.5:7);
        q.alvo=(q.alvo+1)%m.folhas.length;
      }
    }
  }
  for(const z of m.folhas)if(z.dentadas>=3&&g.t>=z.volta)z.dentadas=0;
  for(let i=m.lama.length-1;i>=0;i--)if(g.t-m.lama[i].t>LAMA)m.lama.splice(i,1);
  for(let i=m.faixas.length-1;i>=0;i--){
    const b=m.faixas[i],antes=b.age;b.age+=dt;
    if(b.age<b.aviso){if(turma(g).some(a=>naFaixa(a,b)))b.dentro=true;continue}
    if(antes<b.aviso)g.send('regaCai',b.eixo?g.x:b.pos,b.eixo?b.pos:g.y);
    if(!b.pegou&&b.age<b.aviso+CAI){
      const folhas=m.folhas.filter(f=>f.dentadas<3).map(f=>[f.x,f.y,FOLHA]);
      const quem=turma(g).find(a=>naFaixa(a,b)&&!coberta(a,folhas,a===g?0:.35));
      if(quem){if(castigo(g,'garden',b.eixo?quem.x:b.pos,b.eixo?b.pos:quem.y,quem))b.pegou=true}
      else if(m.folha>=0&&naFaixa(g,b)&&!b.salvo){b.salvo=true;g.hiddenCount++}
    }
    if(b.age>=b.aviso+CAI){
      m.lama.push({eixo:b.eixo,pos:b.pos,meio:b.meio,t:g.t});
      if(!b.pegou&&(b.dentro||b.salvo)){g.cool=0;g.desvios++;g.send('regaFugiu',g.x,g.y,!!b.salvo)}
      m.faixas.splice(i,1);
    }
  }
  if(m.faixas.length||g.t<m.next)return;
  const n=m.n++,eixo=n%3===2?1:0,lim=eixo?H:W;
  const aviso=l.hard?2.1:2.35,meio=l.hard?1.8:1.7;
  const vel=eixo?g.vy:g.vx,pos=clamp((eixo?g.y:g.x)+vel*[.3,.85,.1,.6][n%4],meio*.7,lim-meio*.7);
  const nova=(p,extra=0)=>m.faixas.push({eixo,pos:p,meio,aviso:aviso+extra,age:0,pegou:false,dentro:false,salvo:false});
  nova(pos);
  // Nas fases difíceis vem um segundo jato, sempre com um corredor seco entre os dois.
  if(l.dupla&&n%2){
    const lado=pos>lim/2?-1:1;nova(clamp(pos+lado*(meio*2+3.6),0,lim),.42);
  }
  m.next=g.t+(l.hard?4.3:4.7)+.5*sin(n*1.7)+(l.boss&&g.carry?.9:0);
  g.send('regaAviso',eixo?g.x:pos,eixo?pos:g.y);
}
export const naFaixa=(g,b)=>abs((b.eixo?g.y:g.x)-b.pos)<b.meio+.18;
export const naLama=g=>{
  const m=g.mundo;
  return m?.tipo==='garden'&&m.lama.some(b=>abs((b.eixo?g.y:g.x)-b.pos)<b.meio-.1);
};
export function mundo(g,dt){
  const m=g.mundo;
  if(m.tipo==='tide')mare(g,dt);
  else if(m.tipo==='night')lanterna(g,dt);
  else regador(g,dt);
}
// Ponto de abrigo onde a turma está agora, se houver.
export function abrigo(g){
  const m=g.mundo;
  if(!m)return null;
  if(m.monte>=0&&m.tipo==='tide'&&m.onda)return g.l.montes[m.monte];
  if(m.tipo==='night'&&m.sombra>=0)return g.l.sombras[m.sombra];
  if(m.tipo==='garden'&&m.folha>=0&&m.faixas.length){const f=m.folhas[m.folha];return [f.x,f.y]}
  return null;
}
// Quem está em risco agora, para o aviso na tela e o anel vermelho em volta da formiga.
export function emRisco(g){
  const m=g.mundo;
  if(!m||g.outcome||g.shield>0)return [];
  if(m.tipo==='tide'){
    const o=m.onda;if(!o||o.age>=o.aviso+SOBE+FICA)return [];
    return turma(g).filter(a=>a.y+(a===g?.3:.12)>H-o.alcance&&!coberta(a,g.l.montes,.25));
  }
  if(m.tipo==='night')return m.alvo?[m.alvo]:[];
  const folhas=m.folhas.filter(f=>f.dentadas<3).map(f=>[f.x,f.y,FOLHA]);
  return turma(g).filter(a=>m.faixas.some(b=>naFaixa(a,b))&&!coberta(a,folhas,a===g?0:.35));
}
export const perigo=g=>{
  const m=g.mundo;
  if(!m)return '';
  if(emRisco(g).length)return 'perigo';
  return abrigo(g)?'salvo':'';
};
