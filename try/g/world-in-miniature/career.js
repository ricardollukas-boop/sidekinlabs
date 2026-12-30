import {recordKey,lapsFor} from './handling.js';
import {collection} from './catalog.js';
import {cups,standings,gridFor,validGrid} from './cups.js';
// Display ratings use the same parameters as the race physics.
export const fleet = [
 {id:'formula', name:'Fórmula 45', type:'Monoposto', paint:'#1164c6', top:21, acc:14.8, grip:11.4, turn:1.73, brake:18, rough:.49, mud:.84, note:'Preciso nas curvas rápidas, perde tração na terra.'},
 {id:'rally', name:'Rali R4', type:'Hatch de rali', paint:'#ee4833', top:19.8, acc:17.8, grip:13.2, turn:1.98, brake:21, rough:.72, mud:.63, note:'Arrancada forte e controle nas curvas fechadas.'},
 {id:'pickup', name:'Bruto V8', type:'Picape', paint:'#f5a017', top:20.8, acc:14.2, grip:10.8, turn:1.60, brake:16, rough:.81, mud:.52, note:'Resiste a impactos e mantém a velocidade fora da pista.'},
 {id:'buggy', name:'Duna XR', type:'Buggy', paint:'#5cbb69', top:20.2, acc:16.9, grip:12.3, turn:1.84, brake:19, rough:.91, mud:.34, note:'Suspensão alta e tração para lama e grama.'},
 {id:'gt', name:'Veloz GT', type:'Gran turismo', paint:'#ad62dd', top:23.5, acc:16.8, grip:12.7, turn:1.69, brake:21, rough:.50, mud:.98, note:'Frenagem forte e velocidade nas retas de asfalto.'},
 {id:'prototype', name:'Apex X1', type:'Protótipo', paint:'#f0f4ff', top:25.4, acc:18.6, grip:13.6, turn:1.83, brake:22.5, rough:.54, mud:.86, note:'Motor de alta rotação e aderência em curvas velozes.'},
 {id:'comet',cup:3,name:'Cometa RS',type:'Clássico V8',paint:'#ff771a',top:24.4,acc:20.1,grip:12.1,turn:1.77,brake:23.6,rough:.71,mud:.72,note:'Arrancada forte e traseira solta para drifts longos.'},
 {id:'rocket',cup:4,name:'Foguete Z',type:'Cupê turbo',paint:'#e53992',top:26.2,acc:19.3,grip:13.4,turn:1.69,brake:21.7,rough:.57,mud:.88,note:'Velocidade de ponta para atacar nas retas e nos saltos.'},
 {id:'manta',cup:5,name:'Manta S',type:'Speedster',paint:'#06c6d3',top:24.2,acc:18.7,grip:14.5,turn:1.96,brake:24.8,rough:.76,mud:.29,note:'Curvas fechadas e ótima aderência até em piso molhado.'},
 {id:'trail',cup:6,name:'Trilha 4x4',type:'Fora de estrada',paint:'#9dd525',top:23.8,acc:19.4,grip:14,turn:1.90,brake:24,rough:.94,mud:.41,note:'Suspensão alta e tração nas subidas e fora da pista.'}
];
export const order=['desk','kitchen','garage','garden','desk2','kitchen2','garage2','garden2','desk3','kitchen3','garage3','garden3','living','living2','living3','bedroom','bedroom2','bedroom3','bathroom','bathroom2','bathroom3','house','house2','house3','heights','heights2','heights3'];
const environments=['Escrivaninha','Cozinha','Garagem','Jardim','Sala','Quarto','Banheiro','Casa','Alturas'];
export function previous(id){
 const i=order.indexOf(id);
 if(i<=0)return null;
 if(i>=12)return (i-12)%3?order[i-1]:null;
 return order[i-(i<4?1:4)]
}
export const trackLabels=order.map((_,i)=>i>=12?environments[4+Math.floor((i-12)/3)]+((i-12)%3?' '+(1+(i-12)%3):''):environments[i%4]+(i<4?'':' '+(1+Math.floor(i/4))));
export const colors=['#1164c6','#e83632','#f5a017','#66cb65','#aa58d4','#f2f4fa'];
export const specs=id=>fleet.find(v=>v.id===id)||fleet[0];
export const upgrades=[
 {id:'motor',name:'Motor',desc:'+4% de velocidade máxima'},
 {id:'turbo',name:'Turbo',desc:'+5% de aceleração'},
 {id:'pneus',name:'Pneus',desc:'Mais aderência nas curvas e na terra'},
 {id:'freios',name:'Freios',desc:'+6% de força de frenagem'}
];
const prices={motor:[105,185,300],turbo:[95,170,280],pneus:[90,160,260],freios:[85,145,235]};
const prizes=[90,60,40,25];
function count(value,max){
 return Number.isFinite(value)?Math.max(0,Math.min(max,Math.floor(value))):0
}
export function createCareer(store){
 const key='mini-career-5'; let saved=true,unread=false;
 function read(k){try{return store.getItem(k)}catch{unread=true;saved=false;return null}}
 function write(k,v){if(unread)return;try{store.setItem(k,v)}catch{saved=false}}
 function load(k){
  try{const v=JSON.parse(read(k));if(Array.isArray(v?.wins))return v}catch{}
 }
 // V4 keeps its own save. Only the per-track best times are shared between versions.
 const data=load(key)||load('mini-career-4')||{};
 const wins=order.map((_,i)=>count(data.wins?.[i],999999));
 // Preserve historical three-lap records separately when a race grows.
 const storedTime=k=>{const n=Number(read(k));return n>0&&Number.isFinite(n)?n:0};
 const best=order.map(k=>storedTime(recordKey(k)));
 const archived=order.map(k=>lapsFor(k)===3?0:storedTime('mini-best-'+k+'-5laps')||storedTime(recordKey(k,3)));
 const total=()=>wins.reduce((a,b)=>a+b,0);
 // Only a championship victory can grant an exclusive. Read bests first
 // so a save loaded while driving a prize car restores its selection.
 const bests=cups.map((_,i)=>count(data.seasons?.[i]?.best,4));
 const openCar=id=>fleet.some((v,i)=>v.id===id&&(v.cup==null?total()>=i:bests[v.cup]===1));
 // The first four races form the original route. Each environment has two more layouts.
 function available(i){
  if(i<0)return false;
  let prev;
  while((prev=previous(order[i]))){
   i=order.indexOf(prev);
   if(!wins[i])return false
  }
  return true
 }
 const openTrack=id=>available(order.indexOf(id));
 const stage=()=>wins.findIndex((n,i)=>!n&&available(i));
 const paint=Object.create(null),levels=Object.create(null);
 for(const {id,paint:base} of fleet){
  const c=data.paint?.[id];
  paint[id]=typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)?c:base;
  levels[id]=Object.create(null);
  for(const u of upgrades)levels[id][u.id]=count(data.levels?.[id]?.[u.id],prices[u.id].length)
 }
 let track=openTrack(data.track)?data.track:'desk',car=openCar(data.car)?data.car:'formula';
 let coins=count(data.coins,Number.MAX_SAFE_INTEGER),muted=data.muted===true,camera=[0,1,2].includes(data.camera)?data.camera:0;
 // Keep a complete event journal per cup in the same transaction as the wallet.
 const seasons=cups.map((cup,i)=>{
  const old=data.seasons?.[i];
  const best=bests[i],times=count(old?.times,999999);
  const empty={best,times,serial:count(old?.serial,Number.MAX_SAFE_INTEGER),results:[]};
  if(!old||!openCar(old.car)||!Array.isArray(old.results)||
     old.results.length>cup.tracks.length||!old.results.every(validGrid))return empty;
  const color=typeof old.color==='string'&&/^#[0-9a-f]{6}$/i.test(old.color)?old.color:paint[old.car];
  return {...empty,car:old.car,color,results:old.results}
 });
 let currentCup=Number.isInteger(data.currentCup)&&cups[data.currentCup]?data.currentCup:cups.length-1;
 const kits=collection(fleet,data.kits);
 const persist=()=>write(key,JSON.stringify({wins,track,car,paint,muted,camera,coins,levels,seasons,currentCup,kits:kits.save}));
 // Review and commit are separate. A stale quote cannot spend coins.
 function equip(id,slot,n,quote=0){
  if(!openCar(id))return false;
  const cost=kits.price(slot,n);
  if(cost===null||cost!==quote||cost>coins||kits.outfit(id)[slot]===n)return false;
  kits.install(id,slot,n);
  coins-=cost;
  persist();return true
 }
 function select(t,v){
  if(!openTrack(t)||!openCar(v))return false;
  track=t;car=v;persist();return true
 }
 const level=(id,u)=>typeof id==='string'&&typeof u==='string'?levels[id]?.[u]??0:0;
 function price(id,u){
  if(typeof id!=='string'||typeof u!=='string'||levels[id]?.[u]===undefined)return null;
  return prices[u][levels[id][u]]??null
 }
 function buy(id,u){
  const cost=price(id,u);
  if(cost===null||!openCar(id)||coins<cost)return false;
  levels[id][u]++;coins-=cost;persist();return true
 }
 function tuned(id){
  const m=specs(id),tires=level(id,'pneus');
  return {...m,
   top:m.top*(1+.04*level(id,'motor')),
   acc:m.acc*(1+.05*level(id,'turbo')),
   grip:m.grip*(1+.04*tires),turn:m.turn*(1+.03*tires),
   rough:Math.min(.99,m.rough*(1+.03*tires)),mud:m.mud*(1-.06*tires),
   brake:m.brake*(1+.06*level(id,'freios'))
  }
 }
 function credit(course,rank,seconds,picked){
  if(!Number.isFinite(seconds)||seconds<=0||![1,2,3,4].includes(rank))throw Error('Resultado inválido');
  const index=order.indexOf(course),won=rank===1,first=won&&!wins[index];
  const record=!best[index]||seconds<best[index];
  if(record){best[index]=seconds;write(recordKey(course),String(seconds))}
  const locked=first?order.filter(k=>!openTrack(k)):[];
  if(won)wins[index]=Math.min(wins[index]+1,999999);
  const newTracks=locked.filter(openTrack),opened=newTracks[0]??null;
  const completed=first&&wins.every(n=>n>0),unlocked=won&&fleet[total()]?.cup==null?fleet[total()]||null:null;
  const placement=prizes[rank-1],firstBonus=first?50:0;
  const payout=Math.min(Number.MAX_SAFE_INTEGER-coins,placement+firstBonus+count(picked,60*lapsFor(course)));
  coins+=payout;
  return {record,opened,completed,unlocked,won,rank,seconds,newTracks,payout,placement,firstBonus}
 }
 function award(rank,seconds,picked=0){
  const result=credit(track,rank,seconds,picked);persist();return result
 }
 function cupOpen(i){return Number.isInteger(i)&&i>=0&&i<cups.length&&
  (i===0||cups[i].standalone||cups[i].reward!=null||(seasons[i-1].best>=1&&seasons[i-1].best<=2&&cupOpen(i-1)))}
 function cupInfo(index){
  if(!Number.isInteger(index)||!cups[index])return null;
  const def=cups[index],s=seasons[index],done=s.results.length;
  const total=def.tracks.length,complete=done===total;
  const grid=gridFor(index,s.car||car,s.color||paint[car],fleet);
  const rows=standings(grid,s.results);
  const rank=done?rows.findIndex(c=>c.number===1)+1:0;
  return {...def,index,open:cupOpen(index),best:s.best,times:s.times,rank,grid,rows,
    done,total,stage:done+1,complete,started:!!s.car,serial:s.serial,
    track:def.tracks[done]||null,car:grid[0].car,prize:complete?def.prizes[rank-1]:0}
 }
 function enterCup(index,replay=false){
  if(!cupOpen(index))return null;
  const info=cupInfo(index);
  if(info.complete&&!replay)return null;
  currentCup=index;
  if(!info.started||info.complete){
   const s=seasons[index];s.serial++;s.car=car;s.color=paint[car];s.results=[]
  }
  persist();return cupInfo(index)
 }
 function finishStage(ticket,order,seconds,picked=0){
  if(!ticket||!cupOpen(ticket.index)||!validGrid(order))return null;
  const s=seasons[ticket.index],next=cupInfo(ticket.index);
  if(!s.car||next.complete||next.serial!==ticket.serial||
     next.stage!==ticket.stage||next.track!==ticket.track)return null;
  const rank=order.indexOf(1)+1;
  const result=credit(next.track,rank,seconds,picked);
  s.results.push(order.slice());
  const now=cupInfo(ticket.index);
  let unlock=null,exclusive=null;
  if(now.complete){
   const wasOpen=cupOpen(ticket.index+1);
   if(now.rank===1&&now.reward&&s.best!==1)exclusive=specs(now.reward);
   s.best=bests[ticket.index]=s.best?Math.min(s.best,now.rank):now.rank;
   s.times=Math.min(999999,s.times+1);
   coins=Math.min(Number.MAX_SAFE_INTEGER,coins+now.prize);
   if(!wasOpen&&cupOpen(ticket.index+1))unlock=cups[ticket.index+1].name
  }
  persist();
  return {...result,unlock,exclusive,cup:cupInfo(ticket.index)}
 }
 return {
  get currentCup(){return currentCup},get track(){return track},get car(){return car},get muted(){return muted},get camera(){return camera},
  get saved(){return saved},get total(){return total()},get stage(){return stage()},get wins(){return wins.slice()},
  get coins(){return coins},best:t=>best[order.indexOf(t)],previousBest:t=>archived[order.indexOf(t)],
  setCamera(v){if([0,1,2].includes(v)){camera=v;persist()}},mute(v){muted=!!v;persist()},
  outfit:kits.outfit,owns:kits.owns,partPrice:kits.price,equip,
  cupInfo,enterCup,finishStage,openCar,openTrack,select,award,level,price,buy,tuned,color:id=>paint[id],
  repaint(id,c){if(openCar(id)&&(colors.includes(c)||specs(id).paint===c)){paint[id]=c;persist()}},
  // Prêmio do vídeo opcional: moedas extras, gravadas na mesma transação da carteira.
  bonus(n){
   const extra=count(n,500);
   if(!extra)return false;
   coins=Math.min(Number.MAX_SAFE_INTEGER,coins+extra);persist();return true
  }
 }
}
