import {quantas} from './conquistas.js';
// Cosmetics share movement and collision geometry. Unlocks live in the old
// local profile and are independent of the scarf and the current attempt.
export const skins=[
  {name:'Pipa',need:1,task:'O visual original da turma.',tint:'#ff8244',shade:'#81252a'},
  {name:'Cereja',need:5,task:'Vença 5 fases diferentes sem perdas.',tint:'#ff87ac',shade:'#902041',
    face:['#fff7dc','#ff9ec7','#ed4084','#a61c56','#ff6599'],
    back:['#ffd1c3','#f9688f','#aa1c59','#660c40','#d83b66'],ink:'#68143e'},
  {name:'Safira',need:2,task:'Vença as fases 2 e 7 de chuva sem perdas.',tint:'#54ecff',shade:'#124884',
    face:['#e5ffff','#56e5fd','#1092ec','#1945a0','#57bffe'],
    back:['#93f9ff','#2fb6ff','#3459df','#171888','#3286f8'],ink:'#122f72'},
  {name:'Jade',need:2,task:'Vença as fases 4 e 13 do tamanduá sem perdas.',tint:'#b9ef46',shade:'#07654d',
    face:['#ffffc0','#a9ee58','#17b55a','#0c6941','#43db80'],
    back:['#ebfd7d','#47e794','#077358','#0d393b','#10936e'],ink:'#08443e'},
  {name:'Estelar',need:4,task:'Atordoe um besouro e vença. Repita em 4 fases diferentes.',tint:'#da94ff',shade:'#49257d',
    face:['#ffd9fa','#df95ff','#8852ec','#421290','#976aff'],
    back:['#7de4ff','#6353cf','#432180','#23103f','#7437a4'],ink:'#321549'},
  {name:'Rainha',need:50,task:'Ganhe 45 estrelas e vença os 5 desafios.',tint:'#ffdc48',shade:'#9d4f06',
    face:['#fffbda','#ffe467','#faa814','#914008','#fed636'],
    back:['#fffbd9','#ffce54','#ce6c07','#713216','#e9a728'],ink:'#74200f'},
  {name:'Amora',need:2,task:'Desvie e prenda o chinelo nas duas geleias. Vença essa partida.',tint:'#ff75ce',shade:'#581352',
    face:['#fbb6f7','#ac477b','#530f4e','#290b34','#b93479'],
    back:['#ff9ae4','#84225f','#4d1348','#1b0c23','#71225d'],ink:'#34102d'},
  {name:'Polar',need:2,task:'Vença os desafios Vento e Neve sem perdas.',tint:'#dbf9ff',shade:'#225778',
    face:['#fffefa','#fff','#b4e2f0','#5894ce','#add5e9'],
    back:['#e2faff','#94dfff','#45aabe','#3565b9','#9fcafa'],ink:'#174e6b'},
  {name:'Coral',need:5,task:'Vença as 5 fases da Praia.',tint:'#ffb08a',shade:'#0c5f7c',
    face:['#fff3dc','#ffc48a','#ff7f5c','#b83a3a','#ff9a6e'],
    back:['#d6fff6','#5fe0d2','#1799a8','#0b4b6a','#33bcc0'],ink:'#5a1f2c'},
  {name:'Luar',need:5,task:'Vença as 5 fases da Cozinha à noite.',tint:'#b9c8ff',shade:'#1b2160',
    face:['#ffffff','#d9e2ff','#8fa3ee','#3c4aa0','#b2c0fb'],
    back:['#9fb0ff','#4c5bc8','#262f86','#10143f','#3b49ab'],ink:'#171b4d'},
  {name:'Hortelã',need:5,task:'Vença as 5 fases da Horta.',tint:'#a8ffd0',shade:'#22582a',
    face:['#f6fff0','#b8f7c6','#4fd391','#1b7a56','#86e8ae'],
    back:['#ffe0a8','#f29a3e','#c9601a','#6e2c0c','#e07f2a'],ink:'#17452f'},
  {name:'Brasa',need:7,task:'Vença o desafio do dia 7 dias seguidos.',tint:'#ffb03a',shade:'#6e1408',
    face:['#fff6b0','#ffc23c','#ff6a1a','#b51f12','#ff9130'],
    back:['#8a5a5a','#4a2b33','#2a151d','#12070c','#5e2a26'],ink:'#2c0c10'},
  {name:'Lendária',need:20,task:'Libere 20 conquistas.',tint:'#ffe9a0',shade:'#3b1670',
    face:['#ffffff','#f3e2ff','#c79bff','#6b3bc4','#e0c4ff'],
    back:['#fff3b8','#ffd052','#e08f14','#7c3f08','#ffbe3a'],ink:'#3a1668'}
];
export const unlocked=(p,k)=>!!skins[k]&&p.awards[k]>=skins[k].need;
const TODAS=2**30-1;
const bits=(n,max)=>Number.isSafeInteger(n)&&n>=0?n&max:0;
const pop=n=>{let k=0;for(;n;n&=n-1)k++;return k};
const rain=(1<<1)|(1<<6),hunter=(1<<3)|(1<<12),snow=(1<<2)|(1<<3);
const mundoFeito=(p,k)=>p.records.slice(5*k,5*k+5).filter(r=>r.mask).length;
function syncAwards(p,stars){
  const q=p.tasks;
  const progress=[1,pop(q.clean),pop(q.clean&rain),pop(q.clean&hunter),pop(q.beetles),
    Math.min(45,stars)+p.runs.filter(Boolean).length,q.glue,pop(q.cover&snow),
    mundoFeito(p,3),mundoFeito(p,4),mundoFeito(p,5),p.daily.melhor,quantas(p)];
  p.awards=skins.map((s,k)=>q.kept&(1<<k)?s.need:Math.min(progress[k],s.need));
}
export const premiar=syncAwards;
export function cosmeticProfile(p,o,stars){
  const q=o.tasks??{};
  p.tasks={clean:bits(q.clean,TODAS),beetles:bits(q.beetles,TODAS),
    cover:bits(q.cover,31),glue:Math.min(2,bits(q.glue,3)),kept:bits(q.kept,63)};
  if(!o.tasks){
    // Preserve completed pre-v5 rewards, including skins already being worn.
    // Never reinterpret an incomplete old counter as wins under the new rules.
    const old=[1,1,3,1,3,4];
    for(let k=1;k<old.length;k++)
      if(Number.isInteger(o.awards?.[k])&&o.awards[k]>=old[k])p.tasks.kept|=1<<k;
    if(stars||p.runs.some(Boolean)||p.coverBest||p.bestRush)p.tasks.kept|=1<<1;
    if(p.records[3].mask||p.records[12].mask||p.runs[1])p.tasks.kept|=1<<3;
    if(p.coverBest>=4||p.runs.slice(0,4).every(Boolean)){p.tasks.kept|=1<<5;p.coverBest=5}
  }
  syncAwards(p,stars);
  p.skin=Number.isInteger(o.skin)&&unlocked(p,o.skin)?o.skin:0;
}
export function finishTasks(p,g,earned,stars){
  const q=p.tasks;
  if(earned&4){
    if(g.trial)q.cover|=1<<(-1-g.slot);
    else q.clean|=1<<g.i;
  }
  if(!g.trial&&g.beetleStuns)q.beetles|=1<<g.i;
  if(g.hand)q.glue=Math.max(q.glue,pop(g.hand.trapped));
  syncAwards(p,stars);
}
// Send players to the next missing objective or the first prerequisite.
export function questTarget(p,k){
  const q=p.tasks;
  if(k===6)return -5;
  if(k>=8&&k<=10){const i=p.records.findIndex((r,j)=>j>=5*(k-5)&&j<5*(k-4)&&!r.mask);return i<0?0:i}
  if(k>10)return 0;
  if(k===7)return q.cover&4?-4:-3;
  if(k===5){
    const challenge=p.runs.findIndex(t=>!t);
    return challenge>=0?-1-challenge:p.records.findIndex(r=>r.mask!==7);
  }
  const candidates=k===2?[1,6]:k===3?[3,12]:k===4?[0,2,4,8,9,10,11,13,14,17,19,21,22,24,26,27,28,29]:p.records.map((r,i)=>i);
  return candidates.find(i=>!((k===4?q.beetles:q.clean)&(1<<i)))??0;
}
