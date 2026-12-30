'use strict';
// Conteúdo das telas do clube. A simulação e o placar são controlados em partida.js.
function Sala(ui,club,career,icon,sfx){
  const fmt=n=>n.toLocaleString('pt-BR');
  const page=ui.lounge;
  const art='<svg class="trophy" viewBox="0 0 164 151" aria-hidden="true"><use href="#trophy"/></svg>';
  const modeLabel={daily:'Desafio diário',career:'Campeonato',clock:'Contra o tempo'};
  const shortDate=t=>new Date(t).toLocaleDateString(document.documentElement.lang||'pt-BR',{day:'2-digit',month:'short'});
  const today=d=>'<span translate="no">'+new Date(d.key+'T12:00:00').toLocaleDateString(document.documentElement.lang||'pt-BR',{day:'numeric',month:'long'})+'</span>';
  function extra(mode,d){
    if(mode==='daily')return new Missoes.Campaign({v:4,history:d.round,finished:d.mission-1},true);
    const clock=new Missoes.Campaign({v:4,finished:12},true);
    clock.track[12]={kind:'any',id:13,label:'Faça o máximo de pontos',total:9999,prize:0,help:'Encaçape coloridas por 60 segundos. A bola 8 encerra a partida.'};
    return clock;
  }
  function shortGame(mode,d){
    const day=mode==='daily',c=extra(mode,d),m=c.current;
    const theme=day?c.room.jewel:'#ffce77';
    page.innerHTML='<div class="feature" style="--theme:'+theme+'"><div class="insignia">'+icon(day?d.done?'check':'day':'clock')+'</div>'+
      '<div class="kicker">'+(day?today(d)+(d.done?' · Concluído':''):'60 segundos')+'</div><h3>'+(day?d.title:'Corrida de pontos')+'</h3></div>'+
      '<div class="brief"><b>'+(day?m.label:'Faça o máximo de pontos')+'</b><div>'+(day?m.help:'O relógio começa ao arrastar. Faça combos e pegue a dourada para dobrar os pontos das próximas três coloridas.')+'</div>'+
      '<div class="subrule">Evite a bola 8. '+(day?'O desafio muda à meia-noite.':'Se ela cair, a corrida acaba antes dos 60 segundos.')+'</div></div>'+
      '<div class="bestLine">'+icon('crown')+(day?'Melhor de hoje':'Seu recorde')+' <strong>'+fmt(day?d.best:club.stats.records.clock)+'</strong></div>';
  }
  function awards(){
    const list=club.achievements(),unlocked=list.filter(a=>a.open).length;
    page.innerHTML='<div class="cabinet"><div class="kicker">'+club.stats.tables+' '+(club.stats.tables===1?'mesa vencida':'mesas vencidas')+' · '+club.stats.cups+' '+(club.stats.cups===1?'circuito':'circuitos')+'</div>'+
      '<div class="shelf">'+Missoes.rooms.map((r,i)=>'<div class="'+(club.stats.tables>i?'shiny':'ghost')+'" style="--shine:'+r.jewel+'">'+art+'<span>'+r.name+'</span></div>').join('')+'</div></div>'+
      '<div class="sectionTitle">Conquistas <span>'+unlocked+' / '+list.length+'</span></div><div class="collection">'+
      list.map(a=>'<article class="award '+(a.open?'won':'')+'"><div class="seal">'+icon(a.open?'medalIcon':'lock')+'</div><div class="body"><b>'+a.title+'</b><div>'+a.desc+'</div>'+
        (a.reward?'<small>'+icon('star')+a.reward+'</small>':'')+'</div><span class="meter">'+(a.open?icon('check'):fmt(a.progress)+'/'+fmt(a.total))+'</span></article>').join('')+'</div>';
  }
  function stats(persistent=true){
    const s=club.stats;
    const pairs=[['Partidas',s.games],['Encaçapadas',s.balls],['Douradas',s.gold],['Maior combo',s.maxCombo],['Missões',s.missions],['Diários vencidos',s.dailies]];
    page.innerHTML='<div class="scores">'+Object.keys(modeLabel).map(k=>'<div class="personal">'+icon(k==='clock'?'clock':k==='daily'?'day':'cup')+modeLabel[k]+' <strong>'+fmt(s.records[k])+'</strong></div>').join('')+'</div>'+
      '<div class="numbers">'+pairs.map(([l,n])=>'<div><strong>'+fmt(n)+'</strong>'+l+'</div>').join('')+'</div>'+
      '<div class="sectionTitle">Histórico de recordes</div>'+
      (s.history.length?s.history.map(h=>'<div class="scoreEntry"><time translate="no">'+shortDate(h.at)+'</time><span>'+modeLabel[h.mode]+'</span><b>'+fmt(h.score)+'</b></div>').join(''):'<p class="empty">Seus próximos recordes vão aparecer aqui.</p>')+
      '<p class="fine">'+(persistent?'Dados salvos neste dispositivo. ':'')+'Treinos não entram nos totais.</p>';
  }
  const cats={felt:'Pano',balls:'Bolas',pocket:'Caçapa'};
  let dressing=null;
  function preview(){
    if(!dressing||page.hidden||!dressing.canvas.isConnected)return;
    if(dressing.ready)Arte.preview(dressing.canvas,career.room,dressing.preview);
  }
  function looks(ready){
    page.innerHTML='<canvas width="760" height="310" aria-label="Prévia da mesa com os itens escolhidos"></canvas>'+
    '<div class="segments"></div><div class="variants"></div><div class="styleTip" role="status"></div>';
    const canvas=page.querySelector('canvas'),tabs=page.querySelector('.segments'),variants=page.querySelector('.variants'),tip=page.querySelector('.styleTip');
    dressing={canvas,ready,preview:{...club.styles}};
    function select(cat,choice=null){
      const items=club.items(cat),chosen=items.find(t=>choice?t.id===choice:t.selected);
      tabs.replaceChildren();
      for(const [k,title] of Object.entries(cats)){
        const t=document.createElement('button');
        t.textContent=title;t.setAttribute('aria-pressed',k===cat);t.onclick=()=>{sfx();select(k)};
        tabs.append(t);
      }
      variants.replaceChildren();
      for(const item of items){
        const btn=document.createElement('button');
        btn.innerHTML='<i class="sample '+cat+' '+item.id+'"></i>'+item.name+(item.open?item.selected?icon('check'):'':icon('lock'));
        btn.setAttribute('aria-pressed',item.id===chosen.id);
        btn.setAttribute('aria-label',item.name+(item.selected?', em uso':item.open?'':', ver bloqueado'));
        btn.onclick=()=>{sfx();if(item.open)club.equip(cat,item.id);select(cat,item.id)};
        variants.append(btn);
      }
      tip.innerHTML=chosen.selected?icon('check')+'Em uso · '+chosen.name:icon('lock')+'<span>Prévia · '+chosen.hint+'</span>';
      dressing.preview={...club.styles,[cat]:chosen.id};preview();
    }
    select('felt');
  }
  function ceremony(type,id,circuit){
    const final=type==='champion', pre=type==='final', daily=type==='daily';
    const room=Missoes.rooms[id]||career.room;
    const headline=pre?'A última missão':final?'Campeão do circuito '+circuit:daily?'Desafio cumprido':'Troféu '+room.name;
    const desc=pre?'Pegue, nesta ordem, uma listrada, uma de tabela, uma à esquerda, uma no centro e uma com o dobro ativo.':
      final?'36 missões e 6 mesas vencidas. O próximo circuito traz novas cores no ritmo máximo.':
      daily?'Volte amanhã para uma nova missão.':'6 de 6 missões. Próxima mesa · '+career.room.name;
    ui.ceremony.innerHTML='<div class="awardArt '+(pre?'pre':'')+'" style="--shine:'+room.jewel+'">'+art+'</div>'+
      '<div class="kicker">'+headline+'</div><p>'+desc+'</p>';
  }
  return {shortGame,awards,stats,looks,extra,ceremony,modeLabel,ready:()=>{if(dressing){dressing.ready=true;preview()}}};
}
