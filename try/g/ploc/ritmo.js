'use strict';
// Um único relógio para as peças, os sons e os comandos. Tudo em ms no ritmo Calmo.
const Ritmo=(()=>{
  const modes={lento:1.3,calmo:1,agil:.66};
  const cut=x=>Math.max(0,Math.min(1,x));
  const ease=x=>x*x*(3-2*x);
  const waveTime=d=>d?108+18*d:0;
  const front=86, fusionTime=275, rowTime=335, whirlTime=470;
  const offset=(m,d)=>m.sweep!=null?waveTime(d):Math.min(4,d)*(m.bombs.length?front:19);
  const popTime=(m,p)=>m.bombs.length&&p.k!==5?115:178;

  function plan(m,game,before,world,progress=0){
    // Só resta animar o trecho que o dedo ainda não percorreu.
    const delay=m.swap?(m.duo?365:235)-Math.round(134*cut(progress)):0;
    const paths=new Map(),fusion=new Map();
    const created=new Map([...m.created,...m.giants].map(o=>[o.p.id,o]));
    const special=m.impact?.special, order=m.impact?.order;
    if(m.giants.length){
      let i=0;
      for(const size of m.groups){
        if(size===4)for(let j=i;j<i+4;j++)fusion.set(m.items[j].p.id,m.items[i]);
        i+=size;
      }
    }
    // O último fragmento e o primeiro deslocamento se cruzam só no fim do estouro.
    let popEnd=delay,fallSpan=0,dropSpan=0;
    const lifts=[];
    for(const {p,d} of m.items){
      const end=fusion.has(p.id)?fusionTime:offset(m,d)+popTime(m,p);
      popEnd=Math.max(popEnd,delay+end);
    }
    const fallAt=Math.max(delay,popEnd-64);
    game.each((p,x,y)=>{
      const affected=special&&m.impact.affected.includes(p.id);
      const root=special&&world===2&&m.impact.affected.includes(game.at(x,0).id);
      const old=affected&&world===4?m.impact.previous:p;
      const spawn=created.get(old.id),origin=before[old.id];
      const top=(m.clear||m.dropStart!=null&&old.id>m.dropStart)&&!(affected&&root);
      // Desfazemos a raiz e a fileira para localizar a queda intermediária.
      const row=y-Number(!!root);
      const base=row-Number(m.rise);
      let from=spawn?.y??origin?.y??base;
      if(m.swap){
        if(old.id===m.swap.a.id)from=m.swap.ty;
        if(old.id===m.swap.b.id)from=m.swap.y;
      }
      const distance=top?0:from-base;
      const duration=distance?192+Math.sqrt(Math.abs(distance))*54:0;
      fallSpan=Math.max(fallSpan,duration?duration+86:0);
      const stagger=top&&m.cascade?Math.abs(x-3)*14:top?Math.abs((order?.[x]??x)-3)*34:0;
      const lift=top?(lifts[x]??=(m.cascade?8.23:9.15)-row):0;
      if(top)dropSpan=Math.max(dropSpan,stagger+465+85);
      paths.set(p.id,{old,origin,spawn,from,base,row,top,lift,stagger,root,affected,duration});
    });
    const settled=Math.max(popEnd,fallAt+fallSpan,delay+(m.giants.length?420:m.fresh?325:0));
    const rowAt=settled+35;
    const boardEnd=m.rise?rowAt+rowTime:settled;
    const waveAt=m.newWave?boardEnd+315:boardEnd;
    const dropAt=m.cascade?fallAt+54:waveAt+(m.newWave?125:50);
    const filled=dropSpan?Math.max(waveAt,dropAt+dropSpan):waveAt;
    const powerAt=filled+60;
    const end=special?powerAt+(order?whirlTime:world===2?rowTime:310):m.newWave?Math.max(filled,waveAt+300):filled;
    return {paths,fusion,order,rise:m.rise,delay,fallAt,rowAt,boardEnd,waveAt,dropAt,filled,powerAt,end};
  }
  // Coordenadas em células. A partida já guarda os destinos definitivos.
  function position(r,id,x,y,time){
    const p=r.paths.get(id);
    const smooth=(start,len)=>ease(cut((time-start)/len));
    let row,land=0;
    if(p.top){
      const u=cut((time-r.dropAt-p.stagger)/465);
      row=p.row+p.lift*(1-u*u);
      land=cut((time-r.dropAt-p.stagger-465)/85);
    }else{
      const a=p.duration?cut((time-r.fallAt)/p.duration):1;
      row=p.from+(p.base-p.from)*a*a;
      if(p.duration)land=cut((time-r.fallAt-p.duration)/86);
      if(r.rise)row+=smooth(r.rowAt,rowTime);
    }
    if(p.root)row+=smooth(r.powerAt,rowTime);
    const whirl=r.order?smooth(r.powerAt,whirlTime):1;
    const col=x+((r.order?.[x]??x)-x)*(1-whirl);
    return {x:col,y:row,land:Math.sin(land*Math.PI),arc:Math.sin(whirl*Math.PI)*(x%2?.1:-.1)};
  }
  return {modes,plan,position,waveTime,offset,popTime,front,fusionTime,rowTime,whirlTime,ease};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Ritmo;
