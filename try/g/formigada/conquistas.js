// Contadores da colônia, desafio do dia e conquistas. Tudo fica no aparelho, junto com o progresso.
import {levels,challenges,par,W,H} from './levels.js';
const inteiro=(v,m=1e6)=>Number.isSafeInteger(v)&&v>=0?Math.min(v,m):0;
const bits=n=>{let k=0;for(;n;n&=n-1)k++;return k};
export const CAMPOS=['entregas','mel','atordoados','escapes'];
export const METAS=[[10,50,150],[30,150,500],[20,50,90],[5,15,30],[2,4,6],[5,40,120],[20,100,300],[1,7,30],[3,7,21],[3,8,15]];
export const chefes=levels.map((l,i)=>l.boss?i:-1).filter(i=>i>=0);
export const REGRAS=['relogio','escuro','umavida','pressa','semarrancada'];

export const diaDe=(d=new Date())=>d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate();
const ordem=n=>Math.round(Date.UTC(Math.floor(n/1e4),Math.floor(n/100)%100-1,n%100)/864e5);

export function carregar(p,o){
  const s=o.stats||{},d=o.daily||{};
  p.stats={};for(const k of CAMPOS)p.stats[k]=inteiro(s[k]);
  // Quem já jogava não começa do zero: conta o que o progresso antigo comprova.
  const feitas=p.records.filter(r=>r.mask).length+p.runs.filter(Boolean).length;
  p.stats.entregas=Math.max(p.stats.entregas,feitas,p.bestRush);
  p.stats.mel=Math.max(p.stats.mel,3*feitas);
  p.daily={ultimo:inteiro(d.ultimo,99999999),seq:inteiro(d.seq,99999),melhor:inteiro(d.melhor,99999),total:inteiro(d.total,99999),
    tempo:Number.isFinite(d.tempo)&&d.tempo>0?d.tempo:0};
  p.daily.melhor=Math.max(p.daily.melhor,p.daily.seq);p.daily.total=Math.max(p.daily.total,p.daily.melhor);
  p.conq=inteiro(o.conq,2**30-1);
}
export function valores(p){
  const estrelas=p.records.reduce((n,r)=>n+bits(r.mask),0);
  return [p.stats.entregas,p.stats.mel,estrelas,bits(p.tasks.clean),chefes.filter(i=>p.records[i].mask).length,
    p.stats.atordoados,p.stats.escapes,p.daily.total,p.daily.melhor,p.bestRush];
}
export const liberadas=p=>{const v=valores(p);let m=0;METAS.forEach((t,k)=>t.forEach((x,j)=>{if(v[k]>=x)m|=1<<(k*3+j)}));return m};
export const quantas=p=>bits(liberadas(p));
// Devolve as conquistas ainda não anunciadas e marca todas como vistas.
export function novas(p){
  const agora=liberadas(p),lista=[];
  for(let i=0;i<30;i++)if(agora&(1<<i)&&!(p.conq&(1<<i)))lista.push(i);
  p.conq|=agora;return lista;
}
export function sequencia(p,hoje=diaDe()){
  const d=p.daily;
  return d.ultimo&&ordem(hoje)-ordem(d.ultimo)<=1&&ordem(hoje)>=ordem(d.ultimo)?d.seq:0;
}
export const venceuHoje=(p,hoje=diaDe())=>p.daily.ultimo===hoje;

/* A mesma data dá sempre a mesma fase para quem está no mesmo ponto do jogo. */
function sorte(n){let a=(n*2654435761)>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
export function espelhar(l,mx,my){
  const X=v=>mx?W-v:v,Y=v=>my?H-v:v,P=([x,y,...r])=>[X(x),Y(y),...r];
  return {...l,home:P(l.home),dish:P(l.dish),friends:l.friends.map(P),honey:l.honey.map(P),stones:l.stones.map(P),
    jam:l.jam.map(P),montes:l.montes.map(P),sombras:l.sombras.map(P),folhas:l.folhas.map(P),leaves:l.leaves.map(P),
    lamps:l.lamps.map(z=>({...z,pts:z.pts.map(P)})),patrols:l.patrols.map(([a,b,c,d,s])=>[X(a),Y(b),X(c),Y(d),s])};
}
export function desafio(p,hoje=diaDe()){
  const r=sorte(hoje);r();
  const abertas=(()=>{const i=p.records.findIndex(x=>!x.mask);return i<0?levels.length:i})();
  const mundos=Math.max(1,Math.min(6,Math.ceil(Math.max(abertas,1)/5)));
  const limite=Math.max(3,Math.min(levels.length,Math.min(mundos*5,abertas+1)));
  const i=Math.floor(r()*limite),base=levels[i];
  const boas=REGRAS.filter(k=>k==='escuro'?base.climate!=='night':k==='semarrancada'?base.climate!=='slap'&&base.climate!=='rain':k!=='pressa'||base.patrols.length);
  const regra=boas[Math.floor(r()*boas.length)];
  let l=espelhar(base,true,base.climate!=='tide'&&r()<.5);
  if(regra==='pressa')l={...l,patrols:l.patrols.map(q=>[...q.slice(0,4),q[4]*1.32])};
  return {dia:hoje,i,l,regra,limite:regra==='relogio'?Math.ceil(par[i]*1.35):0};
}
export function venceuDia(p,g){
  const d=p.daily,hoje=g.dia.dia;
  if(d.ultimo===hoje){d.tempo=Math.min(d.tempo||Infinity,g.t);return false}
  // Relógio do aparelho voltou no tempo: não mexe na sequência.
  if(d.ultimo&&ordem(hoje)<ordem(d.ultimo))return false;
  d.seq=d.ultimo&&ordem(hoje)-ordem(d.ultimo)===1?d.seq+1:1;
  d.ultimo=hoje;d.total++;d.melhor=Math.max(d.melhor,d.seq);d.tempo=g.t;
  return true;
}
// Soma o que aconteceu na partida. Depois de "continuar", conta só o que veio a mais.
export function somar(p,g){
  const agora={entregas:g.outcome==='won'?1:0,mel:g.honey,atordoados:g.beetleStuns,
    escapes:g.desvios+g.hiddenCount*(g.mundo?0:1)+(g.rain?.avoided||0)+(g.hand?.evaded||0)};
  const antes=g.somado||{};
  for(const k of CAMPOS)p.stats[k]=inteiro(p.stats[k]+Math.max(0,agora[k]-(antes[k]||0)));
  g.somado=agora;
}
