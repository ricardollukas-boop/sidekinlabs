'use strict';
// Uma instrução por jogada. A campanha continua responsável pela pontuação.
const Objetivo=(()=>{
  const cores=['dourada','amarela','azul','vermelha','roxa','laranja','verde'];
  const partes={left:'À esquerda',right:'À direita',west:'À esquerda',middle:'No meio da mesa',east:'À direita'};
  const fmt=n=>n.toLocaleString('pt-BR');
  const faixa=(main,sub,icon,marks=[],gold=false)=>({main,sub,icon,marks,gold});
  const faltam=n=>n===1?'Falta 1 colorida':'Faltam '+n+' coloridas';
  function guia(c,w){
    const m=c.current,k=c.step,rest=m.total-c.progress,bonus=w.bonus;
    if(c.completed)return faixa('Missão concluída','+'+fmt(m.prize)+' pontos','check');
    if(w.lost)return faixa('A bola 8 caiu','Fim da partida','eight');
    const precisaDobro=c.requiresDouble;
    if(k==='gold'&&bonus){
      return faixa(bonus===1?'Pegue 1 colorida':'Pegue '+bonus+' coloridas','A dourada volta depois','any');
    }
    if(k==='gold'||(precisaDobro&&!bonus)){
      return faixa('Pegue a dourada',precisaDobro?'Ative o dobro primeiro':'Dobra as 3 próximas','gold',[],true);
    }
    if(k==='race'){
      if(!c.remaining)return faixa('Pegue uma colorida','Ela inicia os '+m.seconds+' s','clock');
      return faixa(faltam(rest),c.remaining<=1?'Resta 1 s':'Restam '+Math.ceil(c.remaining)+' s','clock');
    }
    if(m.mask){
      const marks=[];
      for(let i=1;i<=6;i++)if(c.left&(1<<i))marks.push(i);
      if(marks.length===1)return faixa('Pegue a '+cores[marks[0]],'Vale lisa ou listrada','color',marks);
      if(k==='pair')return faixa(cores[marks[0]][0].toUpperCase()+cores[marks[0]].slice(1)+' e '+cores[marks[1]],'Uma de cada cor','pair',marks);
      if(k==='palette')return faixa('Pegue estas cores',marks.map(n=>cores[n]).join(' · '),'palette',marks);
      return faixa(rest===1?'Mais uma cor nova':'Cores diferentes','Escolha','colors',marks);
    }
    if(typeof k==='number')return faixa('Pegue a '+cores[k],'Vale lisa ou listrada','color',[k]);
    if(k==='any'&&m.total>=9999)return faixa('Pegue as coloridas','Evite a bola 8','any');
    if(k==='sides'||k==='alternate'){
      if(!c.seen)return faixa(k==='alternate'?'Pegue uma colorida':'Uma de cada lado','Escolha um dos lados','sides');
      const dir=c.seen===1?'right':'left';
      return faixa(dir==='right'?'Agora à direita':'Agora à esquerda','Pegue uma colorida',dir);
    }
    if(partes[k]){
      return faixa(partes[k],m.kind==='zones'?'No centro da caçapa':'Na área iluminada',k);
    }
    switch(k){
      case 'stripe':return faixa('Pegue uma listrada','Procure a faixa colorida','stripe');
      case 'solid':return faixa('Pegue uma lisa','Bola sem faixa','solid');
      case 'stripeCenter':return faixa('Listrada no centro','Alinhe com a mira','stripeCenter');
      case 'center':case 'doubleCenter':return faixa('Centro da caçapa',k==='center'?'Alinhe com a mira':'Com o dobro ativo','center');
      case 'odd':case 'even':return faixa(k==='odd'?'Número ímpar':'Número par',k==='odd'?'Amarela · vermelha · laranja':'Azul · roxa · verde',k);
      case 'bank':case 'doubleBank':return faixa('Bola de tabela',k==='doubleBank'?'Borda com 2× ativo':'Após bater na borda','bank');
      case 'hit':return faixa('Após a colisão','Bola que bateu em outra','hit');
      case 'double':return faixa('Pegue coloridas','Aproveite o dobro ativo','double');
      case 'points':return faixa('Some '+fmt(rest)+' pts','Pegue qualquer colorida','points');
      default:return faixa(c.progress?faltam(rest):'Qualquer colorida','Evite a bola 8','any');
    }
  }
  function titulo(m){
    if(m.kind==='pair')return m.label.replace('Pegue 1 ','').replace(' e 1 ',' + ').replace(/^./,letra=>letra.toUpperCase());
    if(m.kind==='alternate')return '3 bolas, trocando de lado';
    if(m.kind==='sequence'&&m.id===36)return 'Complete os 5 alvos';
    if(m.kind==='race')return m.total+' coloridas em '+m.seconds+' s';
    if(m.kind==='any'&&m.total>=9999)return 'Some o máximo de pontos';
    if(m.kind==='doubleBank')return '2 de tabela com 2×';
    if(m.kind==='zones')return 'Acerte nos 3 trechos';
    if(m.kind==='unique')return 'Pegue 3 cores diferentes';
    return m.label;
  }
  return {guia,titulo};
})();
if(typeof module!=='undefined')module.exports=Objetivo;
