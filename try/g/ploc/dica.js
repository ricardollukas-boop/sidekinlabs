'use strict';
// A dica nunca executa um lance na partida. O id de uma peça continua o mesmo após uma troca.
const Dica=(()=>{
  const fases=typeof module!=='undefined'&&module.exports?require('./fases.js'):Fases;
  const colors=['blue','yellow','pink','green','purple'];
  const duos={eclipse:'Arraste e forme o Eclipse',cometa:'Arraste e forme o Cometa',supernova:'Arraste e crie a Supernova'};
  // Penaliza perder uma peça necessária mais do que afastar as duas.
  function distance(g,goal){
    const slots=[[],[]];
    g.each((p,x,y)=>{if(p.big||p.k===5)slots[+!!p.big].push({x,y})});
    const a=slots[+(goal!=='supernova')],b=slots[+(goal==='eclipse')];
    let steps=a.length||b.length?25:50;
    for(const p of a)for(const q of b)if(p!==q)
      steps=Math.min(steps,Math.abs(p.x-q.x)+Math.abs(p.y-q.y));
    return steps;
  }
  function choose(g,def){
    if(g.ended||g.turn>=def?.moves)return null;
    const goals=def?fases.goals(def,g).filter(t=>t.now<t.target):[];
    const need=Object.fromEntries(goals.map(t=>[t.key,t.target]));
    if(def&&!goals.length)return null;
    const goal=Object.keys(duos).find(key=>need[key]);
    const initial=goal?distance(g,goal):0;
    const heights=g.cols.map(c=>c.length),size=heights.reduce((a,b)=>a+b);
    const frozen=def?.boss&&def.world===3&&g.cols.some(c=>c.some(p=>p.ice));
    let best=null,value=-Infinity;
    function consider(m,x,y,tx,ty){
      if(!m)return;
      const swap=tx!=null, {items,bombs,sweep,duo}=m,n=items.length,b=bombs.length;
      const special=b>0||sweep!=null;
      if(!swap&&!special&&n<2)return;
      const groups=m.groups||(special?[]:[n]);
      const gains={pop:n-b,swap:+swap,swaphit:+(swap&&n>0),sweep:duo==='eclipse'?2:+(sweep!=null),bombs:b,chain:b,
        group:Math.max(0,...groups),make:0,combo:n>=3?Math.min(5,g.combo+1,g.turn+1-(g.waveStart?.turn||0)):0};
      if(duo)gains[duo]=1;
      const left=heights.slice();
      for(const {x:i,p} of items){
        left[i]--;
        if(p.ice)gains.ice=(gains.ice||0)+1;
        if(p.star)gains.star=(gains.star||0)+1;
        const k=colors[p.k];if(k)gains[k]=(gains[k]||0)+1;
      }
      const points=sweep!=null?20*n+50:b?15*n:0;
      gains.score=points+100*Math.max(0,b-1)+(duo?150:0);
      let offset=0,crowns=0;
      for(const length of groups){
        gains.score+=5*length*(length+1);
        if(length>=4){
          left[items[offset].x]++;
          if(length===4)crowns++;else gains.make++;
        }
        offset+=length;
      }
      const high=Math.max(...left);
      if(g.left===1&&high>=9)return;
      if(!high){gains.clear=1;gains.score+=500}
      gains.hit=g.shield&&!b?0:Math.floor((n+4*b)/(frozen&&!gains.ice?2:1));
      // É melhor aliviar a coluna mais alta antes da próxima fila.
      let score=n+(swap?0:.4)+5*crowns+6*gains.make+(duo?18:0)+gains.score/100;
      if(high>=8)score-=left.filter(h=>h>=8).length*(high===9?15:3);
      if(g.shield)score+=b?250:gains.make*50;
      let done=goals.length>0;
      for(const {key,now,target} of goals){
        const amount=gains[key]||0;
        const peak=['group','chain','combo'].includes(key);
        const missing=peak?target:target-now;
        if(amount<missing)done=false;
        if(key==='chain'&&b<target)score+=gains.make*32-b*48;
        else if(key==='group'&&amount<target)score-=amount*3;
        else score+=Math.min(1,amount/missing)*(key==='pop'?40:key==='hit'?360:110);
        if(key==='sweep')score+=crowns*43;
        if(key==='bombs')score+=gains.make*27;
        if(key==='combo'&&g.combo&&n<3)score-=48;
      }
      if(need.combo&&g.turn<def.moves-1&&!need.pop){
        // Preserve pequenos grupos para a sequência, sem gastar todos de uma vez.
        if(n>=3&&n<=5)score+=18;
        if(n>=7)score-=n*2;
      }

      if(done)score+=1000;

      const start=g.at(x,y),end=g.at(tx,ty),move=swap?'Arraste':'Toque';
      const shift=swap&&(start.k===5||end.k===5);
      const align=(need.chain||need.clear)&&shift&&!n;
      const pair=goal&&goal!==duo;
      if(!n&&!need.swap&&!align&&!(pair&&swap&&(shift||start.big||end.big)))return;
      const rescue=need.star&&need.ice&&def.moves-g.turn<=10&&!done&&(gains.ice||gains.star);
      if(pair&&initial===1&&g.left!==1)return;
      if(align||pair||rescue){
        // Só avaliamos o passo seguinte para alinhar poderes. Toda a simulação usa cópias.
        const trial=Object.assign(Object.create(Object.getPrototypeOf(g)),g,{cols:g.cols.map(c=>c.map(p=>({...p})))});
        if(swap)trial.swap(x,y,tx,ty);else trial.play(x,y);
        if(rescue){
          let reach=0;
          trial.each((p,i,j)=>{
            if(p.k!==5&&!p.big)return;
            const cells=trial.find(i,j).items;
            const extra=goals.reduce((s,t)=>s+Math.min(Math.max(0,t.target-t.now-(gains[t.key]||0)),
              cells.filter(c=>c.p[t.key]).length),0);
            reach=Math.max(reach,extra);
          });
          score+=reach*25;
        }
        if(pair){
          const remaining=distance(trial,goal);
          if(!n&&remaining>=initial)return;
          score+=30*(initial-remaining);
        }
        if(align&&trial.cols.some((c,i)=>c.some((p,j)=>{
          if(p.k!==5)return false;
          const a=trial.find(i,j);
          return need.chain&&a.bombs.length>=need.chain||need.clear&&a.items.length===size;
        })))score+=75;
      }
      if(def&&!g.turn&&g.seed===def.seed){
        // As dicas de abertura seguem o gesto ensinado na tela.
        const startMove={1:'35',2:'04',3:'25',15:'14',31:'33'}[def.id];
        if(!swap&&startMove===''+x+y)score+=500;
      }
      if(score<=value)return;
      const text=duos[duo]||(g.shield&&b?'Toque e quebre o escudo':
        gains.ice&&(frozen||need.ice)?move+' e quebre o gelo':
        gains.star&&need.star?move+' e resgate a estrela':
        !n&&goal?'Arraste e aproxime a dupla':
        !n&&shift?'Arraste e mova o Mauzão':
        !n?'Arraste para trocar':
        gains.make?move+' e crie um Mauzão':
        crowns?move+' e faça uma coroa':
        b>1?'Toque e detone em cadeia':b?'Toque no Mauzão':
        sweep!=null?'Toque e limpe a cor':move+' e estoure '+n);
      if(swap&&(end.k===5||end.big)&&!(start.k===5||start.big))[x,y,tx,ty]=[tx,ty,x,y];
      const ids=swap?[g.at(x,y).id,g.at(tx,ty).id]:special?[start.id]:items.map(i=>i.p.id);
      best=swap?{x,y,tx,ty,text,ids}:{x,y,text,ids};value=score;
    }
    g.each((p,x,y)=>{
      consider(g.find(x,y),x,y);
      for(const [u,v] of [[x+1,y],[x,y+1]])consider(g.previewSwap(x,y,u,v),x,y,u,v);
    });
    return best;
  }
  return {choose};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Dica;
