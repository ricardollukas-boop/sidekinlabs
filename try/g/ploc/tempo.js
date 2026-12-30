'use strict';
const Tempo=(()=>{
  const base=typeof module!=='undefined'&&module.exports?require('./corridas.js'):Corridas;
  const nest=(id,name,world,seconds,seed,cols,rows)=>({
    id,name,world,timed:true,rescue:true,seconds,seed,cols,rows:rows.split(' '),
    moves:999999,targets:{baby:cols.length},
    tip:'Esvazie as colunas douradas para os filhotes chegarem aos ninhos. Leve um Mauzão até a coluna e toque nele.'
  });
  const list=[...base.list,
    nest('t4','Voo da dupla',2,35,53006,[1,5],'.1...3. 0213021 3130011 1212001 1251213 3332322 3131301'),
    nest('t10','Maré de asas',5,55,59004,[0,3,6],'3..0..4 3204033 3014422 2401L31 0154022 2410004 2212304')
  ].sort((a,b)=>Number(a.id.slice(1))-Number(b.id.slice(1)));
  const cuts=d=>d.sprint?d.cuts:[0,Math.ceil(d.seconds*.20),Math.ceil(d.seconds*.40)];
  const clockText=ms=>{
    const seconds=Math.ceil(Math.max(0,ms)/1000);
    return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
  };
  const elapsed=g=>Math.max(1,Math.round(g.clock.spent));
  const seconds=ms=>(Math.ceil(ms/100)/10).toLocaleString('pt-BR',{minimumFractionDigits:1})+' s';
  const scores=(d,g)=>cuts(d).filter(k=>(d.sprint?g.score:g.clock.left/1000)>=k).length;
  function valid(d,g){
    const a=g?.clock;
    return !!a&&Number.isFinite(a.left)&&a.left>0&&Number.isFinite(a.spent)&&a.spent>=0&&
      Number.isInteger(a.collected)&&a.collected>=0&&a.collected<=(d.sprint?0:3)&&
      Math.abs(a.left+a.spent-d.seconds*1000-a.collected*3000)<1;
  }
  function mark(g){
    const free=[];
    let remain=3-g.clock.collected;
    g.each((p,x,y)=>{
      if(p.clock)remain--;
      else if(!p.star&&!p.ice&&!p.big&&p.k!==5)free.push({p,x,y,rank:g.rng(p.id,879)});
    });
    free.sort((u,v)=>u.rank-v.rank);
    const used=new Set();
    while(free.length&&remain-->0){
      const index=free.findIndex(o=>!used.has(o.x)),[{p,x}]=free.splice(Math.max(index,0),1);
      p.clock=true;used.add(x)
    }
  }
  class Timer{
    constructor(d,g){
      this.d=d;this.g=g;this.at=Infinity;
      if(!g.clock){
        g.clock={left:d.seconds*1000,spent:0,collected:0};
        if(!d.sprint)mark(g)
      }
      this.data=g.clock
    }
    // Somente a duração em que o tabuleiro aceita comandos é cobrada.
    // Nenhuma marca do relógio do aparelho vai para o salvamento.
    tick(now){
      if(now>this.at){
        const change=Math.min(this.data.left,now-this.at);
        this.at=now;this.data.spent+=change;this.data.left-=change;
      }
      return this.data.left>0
    }
    pause(now){const ok=this.tick(now);this.at=Infinity;return ok}
    resume(now,until=0){
      if(this.g.turn>0&&this.data.left>0)this.at=Math.max(now,until)
    }
    afterMove(m){
      if(this.d.sprint)return 0;
      const n=Math.min(3-this.data.collected,m.items.filter(item=>item.p.clock).length);
      this.data.collected+=n;this.data.left+=n*3000;
      mark(this.g);
      return n*3
    }
    stars(complete){
      if(this.d.sprint)return this.g.ended||this.data.left===0?scores(this.d,this.g):0;
      return complete&&!this.g.ended&&this.data.left>0?scores(this.d,this.g):0
    }
  }
  return {list,Timer,valid,elapsed,clockText,cuts,seconds,scores}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Tempo;
