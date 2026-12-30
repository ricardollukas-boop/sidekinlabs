'use strict';
const Pista=(()=>{
  const icon='<img class="stopwatch" src="cronometro.svg" alt="">';
  const fmt=n=>n.toLocaleString('pt-BR');
  const kind=d=>d.sprint?'Pontos':d.rescue?'Resgate':'Missão';
  function best(d,career){
    const value=d.sprint?career.records[d.id]:career.times[d.id];
    return value?(d.sprint?fmt(value)+' pts':Tempo.seconds(value)):''
  }
  function link(career){
    const stars=Tempo.list.reduce((n,d)=>n+(career.stars[d.id]||0),0);
    return '<button class="clockLink" data-act="races">'+icon+
      '<span>Contra o tempo<small>12 desafios · '+stars+' de 36 estrelas</small></span>'+Rota.svg('arr')+'</button>'
  }
  function gallery(career,checkpoint){
    const total=Tempo.list.reduce((n,d)=>n+(career.stars[d.id]||0),0);
    const items=Tempo.list.map((d,i)=>{
      const save=checkpoint(d),stars=career.stars[d.id]||0,record=best(d,career);
      const glyph=d.rescue?Rota.pic('baby'):d.sprint?Rota.svg('cup'):'<img src="mundo'+d.world+'.svg" alt="">';
      const time=save?Tempo.clockText(save.clock.left):d.seconds+' s';
      return '<button class="raceTile '+(save?'returning':'')+'" data-race="'+d.id+'">'+
        '<span class="raceTop">'+glyph+'<b>'+(save?'Retomar':kind(d))+'</b><strong>'+time+'</strong></span>'+
        '<span class="raceName">'+d.name+'</span><span class="raceStars">'+Rota.rating(stars,career.crystals[d.id])+
        (record?'<small>'+record+'</small>':'<small>Nº '+(i+1)+'</small>')+'</span></button>'
    });
    return '<button class="quit" data-act="go" aria-label="Fechar">'+Rota.svg('xbtn')+'</button>'+
      '<div class="raceLead">'+icon+'<span>Escolha um desafio<small>'+total+' de 36 estrelas</small></span></div>'+
      '<div class="raceGrid">'+items.join('')+'</div>'
  }
  function targets(d,g){
    if(!d.sprint)return Rota.goals(d,g);
    const score=g?.score||0,stars=d.cuts.filter(n=>score>=n).length,next=d.cuts[Math.min(stars,2)];
    return '<span class="sprintLine">'+Rota.rating(stars)+'<strong>'+(stars===3?'Meta batida!':fmt(next)+' pts')+'</strong></span>'+
      '<span class="bar"><i style="width:'+Math.min(100,100*score/next)+'%"></i></span>'
  }
  function brief(d,g,career){
    const record=best(d,career),sprint=d.sprint;
    const clock=g?Tempo.clockText(g.clock.left):Tempo.clockText(d.seconds*1000);
    const values=Tempo.cuts(d);
    return '<div class="raceIntro">'+icon+'<span>'+Rota.worlds[d.world-1]+'<strong>'+clock+' · '+kind(d)+'</strong></span></div>'+
      (sprint?'':'<div class="checks">'+targets(d,g)+'</div>')+
      '<p class="advice">'+d.tip+'</p>'+
      (sprint?'':'<div class="extraInfo"><i class="miniWatch"></i> <span>Cada relógio que estourar vale <b>+3 s</b>.</span></div>')+
      '<div class="criteria">'+(sprint?'Pontuação para cada estrela':'Tempo mínimo restante')+'</div>'+
      '<div class="limits">'+[3,2,1].map(n=>'<div>'+Rota.rating(n)+'<small>'+(sprint?fmt(values[n-1])+' pts':n===1?'Concluir':values[n-1]+' s')+'</small></div>').join('')+'</div>'+
      (record?'<p class="bestMark">Recorde · '+record+'</p>':'')+
      '<p class="readyNote">'+(g?.turn?'O relógio volta a correr ao continuar.':'O tempo começa na primeira jogada.')+'</p>'
  }
  function summary(d,g,stars,career,oldBest){
    const a=g.clock,record=best(d,career),isBest=record&&(d.sprint?g.score>oldBest:stars&&(!oldBest||Tempo.elapsed(g)<oldBest));
    const stat=d.sprint?fmt(g.score)+' pontos':stars?Tempo.seconds(Tempo.elapsed(g)):fmt(g.score)+(g.score===1?' ponto':' pontos');
    let message;
    if(d.sprint){
      const gap=d.cuts[stars]-g.score;
      message=stars===3?'Três estrelas! Tente bater seu recorde.':'Faltaram '+fmt(gap)+(gap===1?' ponto':' pontos')+' para '+(stars?'a próxima':'a primeira')+' estrela.'
    }else if(!stars){
      message=Fases.goals(d,g).filter(a=>a.target>a.now).map(a=>a.label+' · '+a.now+'/'+a.target).join('   •   ');
    }else message='Tempo restante · '+Tempo.seconds(a.left)+(a.collected?' (bônus de '+a.collected*3+' s)':'');
    return '<p class="recap">'+d.name+' · '+d.seconds+' s</p>'+
      '<div class="raceFinish">'+icon+'<strong>'+(g.ended&&!d.sprint?'Chegou ao topo':stat)+'</strong></div>'+
      '<div class="celebrate">'+Rota.rating(stars,stars===3&&career.crystals[d.id])+'</div>'+
      '<p class="advice">'+message+'</p>'+
      (record?'<p class="bestMark">'+(isBest?'Novo recorde! ':'Recorde · ')+record+'</p>':'')
  }
  // O mostrador ocupa o canto da peça para manter os olhos e a cor visíveis.
  function seal(c){
    c.save();c.translate(-29,-29);c.rotate(-.21);
    c.lineJoin=c.lineCap='round';
    c.fillStyle='#37184e';c.beginPath();c.roundRect(-7,-21,14,9,3);c.fill();
    c.fillStyle='#ffca30';c.fillRect(-4,-19,8,6);
    for(const [r,col] of [[18.2,'#391750'],[15.5,'#ffcd20'],[12,'#006386']]){
      c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill()
    }
    c.strokeStyle='#fff';c.lineWidth=4;c.beginPath();c.moveTo(0,-7);c.lineTo(0,0);c.lineTo(6,2);c.stroke();
    c.restore()
  }
  return {gallery,brief,targets,link,summary,seal}
})();
