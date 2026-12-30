'use strict';
// Regra de campanha independente de datas, eventos e recordes opcionais.
const Jornada=(()=>{
  const stages=Array.from({length:6},(_,i)=>{
    const n=6*i;
    return [n+1,'r'+(2*i+1),n+2,n+3,'p'+(i+1),n+4,n+5,'r'+(2*i+2),n+6,'b'+(i+1)]
  }).flat();
  const value=n=>Number.isSafeInteger(n)&&n>0?n:0;
  function progress(stars){
    let done=0,total=0,missing,improve;
    for(const id of stages){
      const n=stars[id]||0;
      done+=Number(!!n);total+=n;
      if(!n&&!missing)missing=id;
      if(n&&n<3&&!improve)improve=id
    }
    return {done,total,full:done===60,perfect:total===180,goal:missing||improve}
  }
  const choices=[
    ['Festival das cores',[['blue',45,'Estoure 45 azuis'],['yellow',45,'Estoure 45 amarelos'],['sweep',5,'Ative 5 coroas']]],
    ['Chuva de cometas',[['pop',180,'Estoure 180 monstrinhos'],['bomb',6,'Detone 6 Mauzões'],['swap',8,'Faça 8 trocas com estouro']]],
    ['Baile das coroas',[['pink',44,'Estoure 44 rosas'],['sweep',6,'Ative 6 coroas'],['big',12,'Estoure 4 ou mais de uma vez', '12 vezes']]],
    ['Piquenique lunar',[['green',50,'Estoure 50 verdes'],['pop',200,'Estoure 200 monstrinhos'],['swap',10,'Faça 10 trocas com estouro']]],
    ['Festa do pavio',[['yellow',54,'Estoure 54 amarelos'],['bomb',8,'Detone 8 Mauzões'],['big',15,'Estoure 4 ou mais de uma vez','15 vezes']]],
    ['Aquarela do céu',[['blue',60,'Estoure 60 azuis'],['pink',40,'Estoure 40 rosas'],['green',50,'Estoure 50 verdes']]]
  ];
  // Contamos os dias do calendário local. Nenhuma semana muda no horário de verão.
  function period(now=new Date()){
    const d=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate());
    const index=Math.floor((d-Date.UTC(2020,0,6))/604800000);
    const end=new Date(Date.UTC(2020,0,12)+index*604800000);
    const [name,items]=choices[(index%choices.length+choices.length)%choices.length];
    return {index,name,end:end.toLocaleDateString('pt-BR',{timeZone:'UTC',day:'2-digit',month:'2-digit'}),
      tasks:items.map(([key,need,title,detail])=>({key,need,title:title+(detail?' · '+detail:'')}))}
  }
  function restore(old,now){
    const {index,tasks}=period(now);
    const same=old?.index===index;
    const record={index,counts:{},won:value(old?.won),highest:Number.isSafeInteger(old?.highest)?old.highest:null,
      sawWeek:value(old?.sawWeek),selected:Math.min(9,value(old?.selected)),seen:Math.min(2,value(old?.seen)),loss:{}};
    for(const t of tasks)record.counts[t.key]=same?Math.min(t.need,value(old.counts?.[t.key])):0;
    for(const id of stages)if(old?.loss?.[id])record.loss[id]=Math.min(5,value(old.loss[id]));
    return record
  }
  let today,theme;
  function week(c,now=new Date()){
    const day=now.toDateString();
    if(day!==today){today=day;theme=period(now)}
    if(!c.club||c.club.index!==theme.index)c.club=restore(c.club,now);
    const tasks=theme.tasks.map(t=>({...t,got:c.club.counts[t.key]}));
    return {...theme,tasks,done:tasks.filter(t=>t.got>=t.need).length}
  }
  function add(c,m,now){
    const {index,tasks,done}=week(c,now);
    if(done===3||!m)return false;
    let pop=0;
    const delta={blue:0,yellow:0,pink:0,green:0};
    for(const {p} of m.items||[]){
      if(p.k<5)pop++;
      const key=['blue','yellow','pink','green'][p.k];
      if(key)delta[key]++
    }
    delta.pop=pop;delta.big=Number(pop>=4);delta.swap=Number(!!m.swap&&!!m.items?.length);
    delta.sweep=m.duo==='eclipse'?2:Number(m.sweep!=null);delta.bomb=m.bombs?.length||0;
    const a=c.club;
    let all=true;
    for(const {key,need} of tasks){
      a.counts[key]=Math.min(need,a.counts[key]+delta[key]);if(a.counts[key]<need)all=false
    }
    if(!all||a.highest!=null&&a.highest>=index)return false;
    a.won++;a.highest=index;return true
  }
  function open(c,i,p=progress(c.stars)){
    return i===0||i>0&&i<=6&&!!c.stars['b'+i]||i===7&&!!c.club.won||i===8&&p.full||i===9&&p.perfect
  }
  function trained(d){
    return !d||d.timed||d.id===1||d.id==='r1'||d.id==='p2'||!stages.includes(d.id)
  }
  function step(d,g,c){
    if(trained(d))return 1;
    const gap=d.world<=2?2:d.world<=4?3:4;
    return Math.max(2,gap-Math.floor((c.club.loss[d.id]||0)/2))
  }
  function wait(d,g,c){
    if(trained(d)||!Number.isInteger(g.hintTurn)||g.hintTurn>=g.turn||
        g.hintWave!==(g.wave||0)||g.height>=9||d.moves-g.turn<=2)return 0;
    return Math.max(0,step(d,g,c)-(g.turn-g.hintTurn))
  }
  function guided(g){g.hintTurn=g.turn;g.hintWave=g.wave||0}
  function outcome(c,d,won){
    if(!d||d.timed||!stages.includes(d.id))return;
    const loss=c.club.loss;
    if(won)delete loss[d.id];else loss[d.id]=Math.min(5,(loss[d.id]||0)+1)
  }
  function clue(d,g,Fases){
    if(d.rescue)return 'Abra espaço sob o filhote';
    if(d.boss)return g.shield?'Quebre o escudo com um Mauzão':'Grupos grandes causam mais dano';
    const goal=Fases.goals(d,g).filter(t=>t.now<t.target).at(-1);
    if(['blue','green','purple','pink','yellow'].includes(goal?.key)){
      const color={blue:'azul',green:'verde',purple:'roxa',pink:'rosa',yellow:'amarela'}[goal.key];
      return 'Tente criar uma coroa '+color
    }
    return ({sweep:'Junte 4 iguais e toque na coroa',ice:'Estoure o gelo com um Mauzão',star:'Use coroas da cor das estrelas',
      chain:'Alinhe Mauzões na mesma fila',group:'Guarde uma cor e remova as outras',combo:'Estoure trios em turnos seguidos',
      swaphit:'Troque para formar um trio',make:'Junte 5 para criar um Mauzão',bombs:'Junte 5 e toque no Mauzão',
      supernova:'Troque dois Mauzões',cometa:'Troque uma coroa com um Mauzão',eclipse:'Troque duas coroas',
      score:'Grupos grandes valem mais',pop:'Use uma coroa para limpar uma cor'})[goal?.key]||
      (goal?'Procure mais '+goal.label.toLowerCase():'Junte peças da mesma cor')
  }
  return {stages,progress,period,week,restore,add,open,step,wait,guided,outcome,clue}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Jornada;
