'use strict';
const Missoes=(()=>{
  const colors=['','amarela','azul','vermelha','roxa','laranja','verde'];
  const fmt=n=>n.toLocaleString('pt-BR');
  const countBits=v=>{let k=0;while(v){k+=v&1;v>>>=1}return k};
  const rooms=[
    ['Jade','#36cfb7',[5,90,94],15],
    ['Safira','#64acff',[14,66,126],14],
    ['Rubi','#fa6478',[113,26,49],12],
    ['Esmeralda','#61da8e',[9,89,63],11],
    ['Ametista','#bf8afe',[68,40,111],9],
    ['Ônix','#dbbd84',[40,48,62],8]
  ].map(([name,jewel,cloth,black],id)=>({name,jewel,cloth,black,id}));
  const group=6, length=group*rooms.length;
  const number=n=>n>8?n-8:n;
  const guide={
    stripe:'Pegue uma listrada',solid:'Pegue uma lisa',odd:'Número ímpar',even:'Número par',
    bank:'Após bater na borda',hit:'Após bater em outra bola',
    left:'Metade esquerda',right:'Metade direita',center:'No centro da caçapa',
    west:'Trecho esquerdo',middle:'Trecho central',east:'Trecho direito',
    double:'Com o dobro ativo'
  };
  const hint=k=>typeof k==='number'?'Pegue a '+colors[k]:guide[k];
  const aims=['left','right','west','middle','east'];
  function roteiro(round){
    const rot=n=>(n-1+round%6)%6+1, a=rot(2),b=rot(6),solo=rot(3);
    const pair=(1<<a)|(1<<b);
    const seq=(label,prize,help,...steps)=>['sequence',label,steps.length,prize,help,0,steps];
    const race=(n,seconds,prize)=>['race','Pegue '+n+' em '+seconds+' s',n,prize,'A primeira colorida inicia o relógio. Se o tempo acabar, tente de novo na mesma partida.',0,null,seconds];
    return [
      ['alternate','3 em lados alternados',3,200,'Pegue uma colorida em qualquer metade da mesa. A cada acerto, troque de lado.'],
      ['color','Pegue 1 '+colors[solo],1,250,'Pegue a cor pedida. Vale lisa ou listrada.',1<<solo],
      ['stripe','Pegue 2 listradas',2,300,'Pegue as bolas com uma faixa colorida.'],
      ['gold','Pegue a dourada',1,300,'A dourada dobra as próximas três coloridas.'],
      ['unique','Pegue 3 cores diferentes',3,350,'Cada cor só conta uma vez nesta missão.',126],
      ['sides','Pegue 1 de cada lado',2,400,'Pegue uma colorida em cada metade do trilho.'],
      ['solid','Pegue 3 lisas',3,400,'Pegue as coloridas sem a faixa branca.'],
      ['pair','Pegue 1 '+colors[a]+' e 1 '+colors[b],2,450,'Uma de cada cor, em qualquer ordem.',pair],
      ['double','Pegue 3 com 2× ativo',3,500,'Pegue a dourada e depois três coloridas.'],
      ['points','Some 1.200 pontos',1200,500,'Some os pontos das coloridas. O dobro conta, mas o bônus de combo não.'],
      ['center','Acerte 2 no centro',2,600,'Alinhe a colorida com a marca no meio da caçapa.'],
      ['all','Pegue as 6 cores',6,1000,'Pegue uma de cada cor. Veja as que faltam na faixa verde.',126],
      seq('Lisa, listrada, lisa',650,'Pegue uma lisa, uma listrada e outra lisa.','solid','stripe','solid'),
      ['bank','Pegue 2 de tabela',2,700,'Pegue a bola após bater numa borda e antes de tocar em outra bola.'],
      race(3,14,750),
      seq('Siga as 3 cores',750,'Pegue as cores na ordem indicada na faixa verde.',rot(2),rot(3),rot(6)),
      seq('Alterne os lados',800,'Comece à esquerda. Troque de metade a cada acerto.','left','right','left','right'),
      ['doubleCenter','2 no centro com 2×',2,1100,'Com o dobro ativo, alinhe duas coloridas à marca da caçapa. Vale pegar outra dourada.'],
      ['odd','Pegue 3 ímpares',3,850,'Pegue amarelas, vermelhas ou laranjas. Vale lisa ou listrada.'],
      ['stripeCenter','2 listradas no centro',2,900,'Alinhe o centro de uma listrada à marca central da caçapa.'],
      seq('Cruze o trilho',900,'Pegue uma em cada trecho do trilho, da esquerda para a direita.','west','middle','east'),
      ['hit','Pegue 3 após colisões',3,950,'Pegue a bola depois de tocar em outra, antes de bater numa borda.'],
      seq('Alterne par e ímpar',950,'Pegue quatro bolas na ordem par, ímpar, par, ímpar.','even','odd','even','odd'),
      race(4,15,1200),
      ['palette','Pegue as 3 cores quentes',3,1000,'Uma amarela, uma vermelha e uma laranja, em qualquer ordem.',42],
      ['doubleBank','2 de tabela com 2×',2,1000,'Com o dobro ativo, pegue a bola após bater na borda e antes de tocar em outra bola.'],
      seq('Ida e volta no trilho',1050,'Comece à direita, passe pelo meio, vá à esquerda e volte pelo meio até a direita.','east','middle','west','middle','east'),
      seq('Alterne com o centro',1100,'Pegue uma lisa, uma no centro, uma listrada e outra no centro.','solid','center','stripe','center'),
      seq('Siga as 4 cores',1150,'Pegue as quatro cores na ordem indicada na faixa verde.',rot(5),rot(1),rot(4),rot(2)),
      race(3,9,1500),
      ['palette','Pegue as 3 cores frias',3,1250,'Uma azul, uma roxa e uma verde, em qualquer ordem.',84],
      seq('Tabela e colisão',1300,'Alterne bolas que tocaram na borda com as que bateram em outra bola.','bank','hit','bank','hit'),
      ['zones','3 trechos com precisão',3,1400,'Alinhe a colorida ao centro da caçapa em cada trecho iluminado, da esquerda para a direita.'],
      race(5,16,1500),
      seq('6 cores em ordem',1750,'Siga a faixa verde. Outras cores dão pontos sem desfazer a sequência.',...[1,2,3,4,5,6].map(rot)),
      seq('Desafio final',2500,'Pegue uma listrada, uma de tabela, uma à esquerda, uma no centro e uma com 2×.','stripe','bank','left','center','double')
    ].map(([kind,label,total,prize,help,mask=0,steps,seconds=0],i)=>({kind,label,total,prize,help,mask,steps,seconds,id:i+1}));
  }
  function profile(done){
    const rank=Math.min(length,Math.max(0,done));
    const tier=Math.min(rooms.length-1,Math.floor(rank/group));
    return {rank,tier,black:rooms[tier].black,speed:370+4.5*rank,cap:575+3*rank,assist:.47-.003*rank};
  }
  class Campaign{
    constructor(saved,training=false){
      this.training=training;this.completed=false;
      const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<1e9?n:0;
      const done=valid(saved?.finished);
      // A versão anterior tinha 12 missões por circuito. Mantém cor, meta e histórico.
      this.history=saved?.v===4?valid(saved.history):Math.floor(done/12);
      this.finished=saved?.v===4?done:done%12;
      this.track=roteiro(this.round);
      const m=this.current;
      // Na abertura, seen guarda só o último lado válido. Saves anteriores
      // continuam com seus acertos e podem recomeçar em qualquer metade.
      this.seen=(saved?.seen|0)&(m.kind==='sides'||m.kind==='alternate'?3:m.mask);
      this.progress=m.mask||m.kind==='sides'?countBits(this.seen):Math.max(0,saved?.progress|0);
      if(m.kind==='alternate'&&(!this.progress||this.seen===3))this.seen=0;
      this.remaining=0;
      if(this.progress>=m.total||m.seconds)this.progress=this.seen=0;
      this.tuning=profile(this.finished);
    }
    serialize(){return {v:4,history:this.history,finished:this.finished,seen:this.seen,progress:this.current.seconds?0:this.progress}}
    get round(){return this.history+Math.floor(this.finished/length)}
    get current(){return this.track[this.finished%length]}
    get room(){return rooms[Math.floor((this.current.id-1)/group)]}
    get left(){return this.current.mask & ~this.seen}
    get counter(){return fmt(this.progress)+'/'+fmt(this.current.total)}
    get step(){
      const m=this.current;
      const index=Math.min(m.total-1,this.progress);
      return m.steps?m.steps[index]:m.kind==='zones'?['west','middle','east'][index]:m.kind;
    }
    get zone(){
      const k=this.step;
      if(k==='alternate')return this.seen===1?'right':this.seen===2?'left':'sides';
      return aims.includes(k)?k:k==='sides'?'sides':'';
    }
    get requiresDouble(){
      const k=this.step;
      return k==='double'||k==='doubleCenter'||k==='doubleBank';
    }
    get focus(){return ['center','stripeCenter','doubleCenter','zones'].includes(this.step)||this.current.kind==='zones'}
    get tip(){
      const m=this.current;
      if(m.steps||m.kind==='zones')return m.help+' Agora • '+hint(this.step)+'.';
      if(m.kind==='alternate'&&this.seen)return 'Pegue a próxima colorida '+(this.seen===1?'à direita.':'à esquerda.');
      if(m.kind==='sides')return this.seen===1?'Falta o lado direito':this.seen===2?'Falta o lado esquerdo':'Uma colorida em cada metade';
      if(m.kind==='pair'&&this.progress&&this.left)return 'Falta a '+colors[Math.log2(this.left)];
      if(m.kind==='center')return 'Alinhe com a marca da caçapa';
      if(m.kind==='gold')return 'Procure a bola de ouro';
      if(m.kind==='unique'||m.kind==='all')return 'Escolha uma das cores na faixa verde.';
      return m.help;
    }
    marked(n,ball){
      if(n===0||n===8)return false;
      const k=this.step;
      if(this.current.mask)return !!((1<<number(n))&this.left);
      if(typeof k==='number')return number(n)===k;
      if(k==='odd'||k==='even')return n%2===(k==='odd'?1:0);
      if(k==='bank'||k==='doubleBank')return ball?.last==='bank';
      if(k==='hit')return ball?.last==='hit';
      return ((k==='stripe'||k==='stripeCenter')&&n>8)||(k==='solid'&&n<8);
    }
    resetClock(){
      if(!this.remaining)return false;
      this.progress=this.remaining=0;
      return true;
    }
    tick(dt){
      if(this.remaining<=0)return false;
      if(this.remaining<=dt+1e-8)return this.resetClock();
      this.remaining-=dt;
      return false;
    }
    advance(a,table,points,doubled,marked){
      const m=this.current,p=this.progress,isGold=a.n===0;
      let bit=0,delta=0,hint='';
      if(isGold){if(m.kind==='gold')delta=1}
      else if(a.n!==8){
        const aligned=Math.abs(a.x-table.x)<=32;
        const section=table.x<360?'west':table.x>581?'east':'middle';
        const side=table.x<470.5?1:2;
        const k=this.step;
        switch(k){
          case 'any':delta=1;break;
          case 'alternate':
            if(side!==this.seen){this.seen=side;delta=1}
            break;
          case 'color':case 'unique':case 'pair':case 'all':case 'palette':
            if(marked)bit=1<<number(a.n);break;
          case 'sides':bit=side;break;
          case 'left':case 'right':delta=+((side===1)===(k==='left'));break;
          case 'west':case 'east':case 'middle':delta=+(k===section&&(m.kind!=='zones'||aligned));break;
          case 'double':delta=+doubled;break;
          case 'points':delta=points;break;
          case 'center':delta=+aligned;break;
          case 'stripeCenter':delta=+(marked&&aligned);break;
          case 'doubleCenter':delta=+(doubled&&aligned);break;
          case 'doubleBank':delta=+(doubled&&marked);break;
          case 'race':if(!p)this.remaining=m.seconds;delta=1;break;
          default:delta=+marked;
        }
        if(bit&&!(bit&this.seen)){delta=1;this.seen|=bit}
        if(!delta){
          if(this.requiresDouble&&!doubled)hint='Faltou o dobro';
          else if(k==='sides'||k==='alternate'||k==='left'||k==='right')hint=side===1?'Tente à direita':'Tente à esquerda';
          else if((k==='west'||k==='middle'||k==='east')&&section!==k)hint='Use o trecho iluminado';
          else if(k==='stripeCenter'&&!marked)hint='Faltou a listrada';
          else if(this.focus&&!aligned)hint='Fora do centro';
          else if((k==='doubleBank'||k==='bank')&&!marked)hint='Faltou a tabela';
          else if(k==='hit'&&!marked)hint='Faltou bater em outra bola';
        }
      }
      if(!delta)return {advanced:false,prize:0,hint};
      this.progress=p+delta;
      if(this.progress<m.total)return {advanced:true,prize:0};
      if(this.training){
        this.progress=m.total;this.remaining=0;this.completed=true;
        return {advanced:true,prize:m.prize,id:m.id,training:true};
      }
      this.finished++;this.progress=this.seen=this.remaining=0;
      this.tuning=profile(this.finished);
      if(this.finished%length===0)this.track=roteiro(this.round);
      return {advanced:true,prize:m.prize,id:m.id,round:m.id===length,level:m.id%group===0};
    }
  }
  return {Campaign,rooms,group,length,profile,hint};
})();
if(typeof module!=='undefined')module.exports=Missoes;
