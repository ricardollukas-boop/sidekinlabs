'use strict';
// A chuva de peças se resolve por inteiro antes de atualizar os dois objetivos.
// Uma troca e todas as suas quedas juntas custam uma só jogada.
const Chuva=(()=>{
  const colors=['blue','yellow','pink','green','purple'];
  const powers={eclipse:'Arraste e forme o Eclipse',cometa:'Arraste e forme o Cometa',supernova:'Arraste e crie a Supernova'};
  function level(n,name,seed,gold,moves,targets,tip){
    return {id:'c'+n,cascade:true,name,world:Math.ceil(n/2),palette:5,
      seed,gold,silver:Math.floor((gold+moves)/2),moves,targets,tip,
      ice:targets.ice?targets.ice+3:0,star:targets.star?targets.star+3:0};
  }
  const list=[
    level(1,'Primeira chuva',142,19,38,{pop:180,falls:9},
      'Arraste para alinhar 3 ou mais. Cada nova queda que forma outra combinação conta como uma cascata.'),
    level(2,'Coroa de açúcar',231,22,40,{yellow:51,sweep:3},
      'Alinhe quatro para fazer um monstrão. Toque na coroa para limpar todos da mesma cor.'),
    level(3,'Vagalumes',322,24,42,{star:12,green:63},
      'Estoure os monstrinhos com estrela. Guarde uma coroa verde para quando houver muitos verdes.'),
    level(4,'Chuva de folhas',406,26,44,{falls:26,star:14},
      'Combine na parte de baixo para movimentar mais peças. Resgate as estrelas durante a queda.'),
    level(5,'Vidro azul',510,27,46,{ice:13,blue:70},
      'Combine os congelados ou acerte o gelo com o Mauzão. Uma coroa azul ajuda na segunda meta.'),
    level(6,'Granizo',611,28,48,{ice:17,falls:32},
      'Mova um Mauzão até uma linha com gelo para abrir espaço e provocar novas quedas.'),
    level(7,'Cinzas no céu',730,30,50,{bombs:4,pop:345},
      'Alinhe cinco ou faça um T ou L para criar um Mauzão. Toque ou arraste para escolher o ponto da explosão.'),
    level(8,'Chuva de brasas',825,31,52,{bombs:5,pink:81},
      'Use o encontro de duas linhas da mesma cor para formar um Mauzão. Uma explosão pode acender outro pavio.'),
    level(9,'Maré violeta',940,32,54,{purple:82,star:18},
      'Busque o roxo nas fileiras de baixo. Coroas e Mauzões também resgatam estrelas.'),
    level(10,'Constelação',1015,34,56,{falls:37,sweep:6},
      'Alinhe quatro para criar coroas. Trocar duas coroas vizinhas ativa as duas ao mesmo tempo.'),
    level(11,'Sol de cristal',1138,36,58,{ice:20,yellow:99},
      'Use o Mauzão para atravessar o gelo. A coroa amarela limpa até os amarelos que ficaram isolados.'),
    level(12,'Chuva solar',1214,38,62,{pop:520,falls:46},
      'Faça combinações na base e junte especiais. Cada etapa automática soma uma cascata, sem gastar jogadas.')
  ];
  const extra=i=>25*Math.min(i,5);
  function addStep(a,m,i){
    if(i)a.falls++;
    a.bombs+=m.bombs.length;
    if(m.sweep!=null)a.sweep+=m.duo==='eclipse'?2:1;
    a.crowns+=m.giants.length;
    a.make+=m.created.length;
    a.score+=m.points+extra(i);
    for(const {p} of m.items){
      if(p.k===5)continue;
      const color=colors[p.k];
      a[color]=(a[color]||0)+1;
      a.pop++;
      if(p.ice)a.ice++;
      if(p.star)a.star++;
    }
  }
  function empty(){
    return {pop:0,star:0,ice:0,make:0,bombs:0,sweep:0,falls:0,score:0,crowns:0};
  }
  function update(d,g,steps){
    if(!steps?.length)return;
    const a={...empty(),...g.mission,score:g.score-steps.reduce((s,m)=>s+m.points,0)};
    steps.forEach((m,i)=>{
      addStep(a,m,i);
      m.bonus=extra(i);
      m.points+=m.bonus;
      m.score=a.score;
      m.mission={...a};
    });
    g.mission=a;
    g.score=a.score;
  }
  function choose(g,d){
    if(g.ended||g.turn>=d.moves)return null;
    const left={};
    for(const [key,n] of Object.entries(d.targets)){
      const missing=n-(g.mission[key]||0);
      if(missing>0)left[key]=missing;
    }
    if(!Object.keys(left).length)return null;
    let best=null,high=-Infinity;
    function consider(x,y,tx,ty){
      const swap=tx!=null;
      const first=swap?g.previewSwap(x,y,tx,ty):g.find(x,y);
      if(!first?.items.length)return;
      const gains=empty();
      // A dica prioriza os alvos visíveis. Não precisa adivinhar as cores da reposição.
      const giants=first.groups.filter(n=>n===4),created=first.groups.filter(n=>n>=5);
      addStep(gains,{...first,giants,created,points:0},0);
      const low=7-Math.min(y,ty??y);
      let value=gains.pop+gains.crowns*6+gains.make*7+(swap?0:.25)+low*.22;
      if(left.sweep)value+=gains.crowns*13;
      if(left.bombs)value+=gains.make*18;
      if(left.falls)value+=low*.37;
      const opener=d.id==='c1'&&!g.turn;
      let done=true;
      for(const [key,needed] of Object.entries(left)){
        const amount=gains[key]||0;
        if(amount<needed)done=false;
        value+=Math.min(1,amount/needed)*(key==='pop'?60:160);
      }
      if(done)value+=10000;
      if(value<=high)return;
      const verb=swap?'Arraste':'Toque';
      const text=powers[first.duo]||(opener?verb+' e veja a cascata':
        left.ice&&gains.ice?verb+' e quebre o gelo':
        left.star&&gains.star?verb+' e resgate a estrela':
        created.length?verb+' e crie um Mauzão':
        giants.length?verb+' e faça uma coroa':
        first.bombs.length?verb+' e detone o Mauzão':
        first.sweep!=null?verb+' e limpe a cor':
        left.falls&&low>4?'Arraste perto da base':'Arraste e combine as peças');
      const p=g.at(x,y),q=g.at(tx,ty);
      // Ao ativar um especial com o ponteiro, a seta deve sair dele.
      if(swap&&(q.k===5||q.big)&&!(p.k===5||p.big))[x,y,tx,ty]=[tx,ty,x,y];
      best=swap?{x,y,tx,ty,ids:[g.at(x,y).id,g.at(tx,ty).id],text}:{x,y,ids:[p.id],text};
      high=value;
    }
    g.each((p,x,y)=>{
      if(p.k===5||p.big)consider(x,y);
      if(x<6)consider(x,y,x+1,y);
      if(y<7)consider(x,y,x,y+1);
    });
    return best;
  }
  return {list,choose,update};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Chuva;
