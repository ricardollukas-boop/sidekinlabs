/* Ninhos da campanha. As colunas e os índices salvos começam no zero.
   K, L, M, N, O representam monstrões de coroa. 5 é um Mauzão. */
'use strict';
const Resgate=(()=>{
  const Motor=typeof module!=='undefined'&&module.exports?require('./motor.js'):Partida;
  function nest(n,name,cols,gold,moves,seed,rows,tip){
    return {id:'r'+n,rescue:true,name,world:Math.ceil(n/2),cols,gold,moves,
      silver:Math.floor((gold+moves)/2),targets:{baby:cols.length},seed,rows:rows.split(' '),tip};
  }
  const list=[
    nest(1,'Pipo no ninho',[3],5,14,5707,
      '.1.0.1. 0210312 0330220 3221203 3201301 3130031',
      'Toque nos três azuis embaixo de Pipo. Depois, procure os amarelos que ficaram juntos.'),
    nest(2,'Torre de suspiro',[1],7,16,204,
      '.0..... 03..... 212...1 030.1.2 1002023 2212012 3131220',
      'Junte cinco ou mais para criar um Mauzão. Arraste-o até a coluna dourada e toque nele.'),
    nest(3,'Dois irmãos',[1,5],8,18,1707,
      '30.1.00 0210303 1213220 0112032 0252213 3300303 0222010',
      'Arraste o Mauzão até ficar sob um filhote e toque nele.'),
    nest(4,'Entre os galhos',[2,4],9,18,404,
      '..2.1.. .32.02. 021.121 133.233 210L303 1212322 3002202',
      'Toque na coroa para tirar todas as peças da cor dela. Um ninho ocupado continua seguro.'),
    nest(5,'Ponte de gelo',[0,6],10,20,505,
      '2.....0 02...31 323.202 100.013 1321201 1231201 0023333',
      'Cuide dos dois lados da ponte. Cada coluna só precisa ficar vazia uma vez.'),
    nest(6,'Picos gêmeos',[1,4],11,21,606,
      '.0..2.. .01311. 210113. 00M1323 1252301 2103001 3301232',
      'Troque a coroa rosa com o Mauzão logo abaixo dela. A explosão também vai limpar todos os rosas.'),
    nest(7,'Rio de lava',[2,5],12,21,707,
      '..4..3. ..4..0. .22.13. 5204112 0232344 1232130 2032133',
      'A fila sobe a cada três jogadas. Mova o Mauzão da esquerda até a primeira coluna dourada.'),
    nest(8,'Revoada',[0,3,6],13,22,1172,
      '0401004 4203223 3424112 4420034 4553123 1422012 2323134',
      'Troque os dois Mauzões para criar uma Supernova ou separe-os para alcançar os filhotes nas pontas.'),
    nest(9,'Ilhas de coral',[1,3,5],14,23,909,
      '.4.1.2. .3.0.0. K31321L 0202223 0244003 0310013 3421001',
      'Use uma coroa para abrir espaço sob vários filhotes de uma vez.'),
    nest(10,'Maré de neon',[0,2,5],15,24,1010,
      '1.4.... 4.2.24. 443.003 344.022 213N401 1423412 1404012',
      'Leve um filhote ao ninho antes de passar ao próximo. A coluna pode voltar a encher depois.'),
    nest(11,'Chuva de cometas',[1,4,6],16,25,1111,
      '.4..3.1 .1.30.0 2002421 11O5101 0202401 3123212 4244414',
      'Troque a coroa roxa com o Mauzão para criar um Cometa. Ele estoura uma cruz e limpa todos os roxos.'),
    nest(12,'Último voo',[0,3,6],17,26,1212,
      '2..2..1 00.1.34 2340203 4300320 20N0M01 2311444 1020113',
      'Escolha onde criar os poderes. Leve os três filhotes aos ninhos antes que a pilha chegue ao topo.')
  ];
  class Mission extends Motor{
    constructor(def){
      super(def.seed,true);
      this.round=Number(def.id.slice(1))-1;
      if(def.timed)Object.defineProperty(this,'roundSpec',{value:def});
      this.palette=def.world>=5?5:4;
      this.serial=0;
      this.cols=Array.from({length:7},()=>[]);
      for(const row of def.rows.slice().reverse())for(let x=0;x<7;x++){
        const ch=row[x];
        if(ch==='.')continue;
        const crown='KLMNO'.indexOf(ch),p=this.piece(crown>=0?crown:Number(ch));
        if(crown>=0)p.big=true;
        this.cols[x].push(p);
      }
      this.home=[];this.left=this.interval;this.mission={baby:0};
      this.ensureMove();
    }
    get interval(){return 3}
    get def(){return this.roundSpec||list[this.round]}
    get win(){return this.home.length===this.def.cols.length}
    get away(){return this.def.cols.filter(x=>!this.home.includes(x))}
    advance(clear,skip){
      // O filhote chega ao ninho antes de subir uma fila. Não é preciso
      // deixar vazia a coluna dos que já chegaram.
      const saved=this.away.filter(x=>!this.cols[x].length);
      this.home.push(...saved);this.mission.baby=this.home.length;
      if(this.win||this.turn+1>=this.def.moves){
        this.turn++;
        return {saved,clear,rise:false}
      }
      return {...super.advance(clear,skip),saved};
    }
  }
  function create(def){return new Mission(def)}
  function valid(def,g){
    return !!g&&g.seed===def.seed&&Number.isInteger(g.round)&&(def.timed?def.id==="t"+(g.round+1):list[g.round]?.id===def.id)&&Array.isArray(g.home)&&
      g.home.length===g.mission?.baby&&g.home.length<def.cols.length&&
      new Set(g.home).size===g.home.length&&g.home.every(x=>def.cols.includes(x))&&
      def.cols.every(x=>g.home.includes(x)||g.cols?.[x]?.length>0);
  }
  // Projeção em casas, sem simular efeitos nem alterar as peças do jogador.
  function forecast(g,m){
    const h=g.cols.map(c=>c.length);
    for(const cell of m.items)h[cell.x]--;
    let i=0;
    const groups=m.groups||(m.bombs.length||m.sweep!=null?[]:[m.items.length]);
    for(const n of groups){
      if(n>=4)h[m.items[i].x]++;
      i+=n;
    }
    const away=g.away,home=away.filter(x=>h[x]===0),win=home.length===away.length;
    const high=Math.max(...h),rise=!win&&g.left===1&&g.turn+1<g.def.moves;
    const loss=!win&&(rise&&high>=9||g.turn+1>=g.def.moves);
    const delta=away.map(x=>g.cols[x].length-h[x]-(h[x]&&rise&&!loss?1:0));
    return {h,home,win,high,rise,loss,delta};
  }
  function options(g,fn){
    g.each((p,x,y)=>{
      const m=g.find(x,y);
      if(m.items.length>=2||m.bombs.length||m.sweep!=null)fn(m,[x,y]);
      for(const a of [[x,y,x+1,y],[x,y,x,y+1]]){
        const m=g.previewSwap(...a);if(m)fn(m,a);
      }
    });
  }
  function hint(g){
    if(g.ended||g.win||g.turn>=g.def.moves)return null;
    let best,top=-Infinity;
    const away=g.away;
    options(g,(m,a)=>{
      const f=forecast(g,m),n=m.items.length,groups=m.groups||[n];
      let value=f.win?1e5:f.loss?-1e5:0;
      value+=f.home.length*160+f.delta.reduce((s,z)=>s+z*13,0)+n*.95+(a.length===2?1:0);
      for(const s of f.h)if(s>=8)value-=(s===9?26:4);
      if(m.bombs.length===0&&m.sweep==null){
        let i=0;
        for(const size of groups){
          const x=m.items[i].x;
          if(size>=5)value+=away.includes(x)?35:13;
          if(size===4)value+=10;
          i+=size;
        }
      }
      if(a.length===4&&!m.duo){
        const [x,y,u,v]=a;
        for(const [p,from,to] of [[g.at(x,y),x,u],[g.at(u,v),u,x]]){
          if(p.k!==5||from===to)continue;
          const distance=k=>Math.min(...away.map(col=>Math.abs(k-col)));
          value+=distance(from)>distance(to)?(away.includes(to)?43:12):-16;
        }
      }
      if(value>top){top=value;best={a,m,f}}
    });
    if(!best)return null;
    const {m,f}=best;
    let [x,y,tx,ty]=best.a;
    const swap=tx!=null,p=g.at(x,y),q=g.at(tx,ty);
    if(swap&&(q.k===5||q.big)&&p.k!==5&&!p.big)[x,y,tx,ty]=[tx,ty,x,y];
    const ids=swap?[p.id,q.id]:p.k===5||p.big?[p.id]:m.items.map(i=>i.p.id);
    const verb=swap?'Arraste':'Toque';
    const text=f.home.length?verb+(f.home.length>1?' e resgate '+f.home.length+' filhotes':' e resgate o filhote'):
      m.duo?'Arraste e combine os poderes':
      m.bombs.length?'Toque no Mauzão':m.sweep!=null?'Toque na coroa':
      m.groups?.some(n=>n>=5)||(!swap&&m.items.length>=5)?verb+' e crie um Mauzão':
      m.groups?.includes(4)||(!swap&&m.items.length===4)?verb+' e crie uma coroa':
      !m.items.length&&(p.k===5||q?.k===5)?'Arraste e reposicione o Mauzão':
      !m.items.length?'Arraste para aproximar as peças':verb+' e abra caminho para o ninho';
    return swap?{x,y,tx,ty,text,ids}:{x,y,text,ids};
  }
  // Cada ninho concluído conta uma vez, mesmo ao melhorar o recorde.
  const total=list.reduce((n,d)=>n+d.cols.length,0);
  const count=stars=>list.reduce((n,d)=>n+(stars[d.id]?d.cols.length:0),0);
  return {list,create,valid,hint,forecast,options,total,count};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Resgate;
