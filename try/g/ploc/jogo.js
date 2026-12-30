'use strict';
(()=>{
  const $=s=>document.querySelector(s);
  const field=$('#field'), canvas=$('#board'), c=canvas.getContext('2d');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const classicHint=$('#hint span').innerHTML;
  const LABELS=['azul','amarelo','rosa','verde','roxo','Mauzão de pavio aceso'];
  const get=(key,def)=>{try{return JSON.parse(localStorage.getItem('ploc1-'+key))??def}catch{return def}};
  let warned=false;
  $('#storageWarn button').onclick=()=>{$('#storageWarn').hidden=true};
  const save=(key,v)=>{
    try{localStorage.setItem('ploc1-'+key,JSON.stringify(v))}
    catch{if(!warned){warned=true;$('#storageWarn').hidden=false}}
  };

  const paceNames={lento:'Lento',calmo:'Calmo',agil:'Ágil'};
  let pace=get('ritmo','calmo');
  if(!Object.hasOwn(Ritmo.modes,pace))pace='calmo';
  const speed=()=>Ritmo.modes[pace];
  const fmt=v=>v.toLocaleString('pt-BR');
  const seed=()=>Math.floor(Math.random()*4294967296);
  const cut=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
  const solo=()=>{
    const prev=get('game',null);
    let p=new Partida(seed(),true);
    if(prev&&prev.turn>0&&!prev.ended&&prev.cols?.length===7&&prev.cols.every(col=>Array.isArray(col)&&col.length<=9&&col.every(piece=>piece&&Number.isInteger(piece.k)&&piece.k>=0&&piece.k<=5))){
      p=Object.assign(p,prev);
    }
    return p;
  };
  const DUEL=20;
  let game=solo(),best=get('best',0),startBest=get('start',best);
  const mix={music:38,sound:78,echo:72,musicOff:!!get('mute',false),soundOff:!!get('mute',false),...get('mix',{})};
  let bombSound=get('bombToneV6','boom')==='thunder'?'thunder':'boom', bombTake=0;
  function applyMix(store=false){
    for(const k of ['music','sound']){
      const off=mix[k+'Off'], el=$('#'+k);
      el.title=k==='music'?(off?'Ativar música':'Desligar música'):(off?'Ativar efeitos':'Silenciar efeitos');
      el.setAttribute('aria-label',el.title);el.setAttribute('aria-pressed',String(!off));
    }
    $('#sound use').setAttribute('href',mix.soundOff?'#mute':'#volume');
    Som.mix(mix.musicOff?0:mix.music/100,mix.soundOff?0:mix.sound/100,mix.echo/100);
    if(store)save('mix',mix);
  }
  function mixer(){
    const tempo=reduced?'':'<div class="bombTone pace" role="group" aria-label="Ritmo das animações"><span>Ritmo</span>'+
      Object.entries(paceNames).map(([id,label])=>'<button type="button" data-pace="'+id+'" aria-pressed="'+(id===pace)+'">'+label+'</button>').join('')+'</div>';
    return '<div class="mixer">'+tempo+['music','sound'].map(k=>{
      const val=mix[k+'Off']?0:mix[k], title=k==='music'?'Música':'Efeitos';
      const icon=k==='music'?'notes':'volume';
      return '<div class="mixRow"><label for="vol-'+k+'"><svg aria-hidden="true"><use href="#'+icon+'"/></svg>'+title+'</label><output for="vol-'+k+'">'+val+'%</output><input id="vol-'+k+'" type="range" min="0" max="100" step="1" value="'+val+'" data-channel="'+k+'"></div>'
    }).join('')+'<div class="bombTone" role="group" aria-label="Som da explosão"><span>Som da explosão</span>'+
      [['boom','Desenho'],['thunder','Trovão']].map(([id,label])=>
        '<button type="button" data-tone="'+id+'" aria-pressed="'+(bombSound===id)+'">'+label+'</button>').join('')+
      '</div><div class="mixRow echoRow"><label for="vol-echo">Eco da explosão</label>'+
      '<output for="vol-echo">'+mix.echo+'%</output><input id="vol-echo" type="range" min="0" max="100" step="1" value="'+mix.echo+'" data-channel="echo"'+(mix.soundOff?' disabled':'')+'></div>'+
      '<div class="listen" role="group" aria-label="Ouvir efeitos">'+
      [['swap','Troca'],['boom','Mauzão'],['victory','Vitória']].map(([id,label])=>'<button type="button" data-listen="'+id+'" aria-label="Ouvir '+label.toLowerCase()+'"'+(mix.soundOff?' disabled':'')+'><svg aria-hidden="true" viewBox="0 0 16 16"><path fill="currentColor" d="M2 2Q2 0 4 1L15 7Q16 8 15 9L4 15Q2 16 2 14Z"/></svg>'+label+'</button>').join('')+'</div></div>'
  }
  if(!game.turn)startBest=best;
  let duel=null,screen='',focusBack=null,duelBest=get('duelBest',0);
  let demo=!game.turn,hover=null,keys=false,cursor=[3,5];
  let motion=null,particles=[],floating=[],beams=[],pulses=[],bad=null,lock=0,toastTimer=0,finishTimer=0,moveTimer=0;
  let hintSet=new Set(),lastActive=performance.now(),lastFrame=0,waitingForBomb=false;
  let busy=false,firstBomb=false,drag=null,recoil=null,tapSwap=null;
  let formed=new Set(),formedFrom=0;
  let suggestion=null,priorRecord=0,bonus=null,finale=null,newCrystal=false;
  let cloud=null,cloudTimer=0,anchor=null,forging=false,skyText='';
  const normalLabel=canvas.getAttribute('aria-label');
  const rainLabel='Cascatas. 7 colunas e 8 fileiras. Alinhe três ou mais na horizontal ou vertical. Arraste ou toque em dois vizinhos. Toque nos especiais para usar. No teclado, use as setas e espaço ou Shift com seta. D mostra uma dica.';
  const training=()=>active&&Rota.mode(active)==='pair'&&game.wave===0;
  const read=s=>{$('#live').textContent=s};
  // O mapa tem seus próprios salvamentos. O Clássico usa a chave original.
  const hub=$('#hub'), career=Conquistas.create(get('career',null),best);
  const slots=get('journeys',{}), byId={};
  for(const d of [...Tempo.list,...Fases.list,...Resgate.list,...Provas.list,...Fases.pairs,...Fases.challenges,...Chefes.list,...Chuva.list])byId[d.id]=d;
  let active=null, pending=null, selected=Rota.current(career), stageStars=0;
  let medals=[],noticeTimer,noticeOff,swipe,classicGame=game,classicDemo=demo;
  let race=null,lastDigit=-1;
  let stopFilm=null,firstBoss=false,weeklyPrize=false,homeEnd=false;
  function clearFilm(){stopFilm?.();stopFilm=null}
  function choosePet(i){
    if(!Jornada.open(career,i))return;
    career.club.selected=i;save('career',career);Album.home(career);Som.level()
  }
  function showAlbum(i=Album.equipped(career)){
    if(active)mapScreen();
    const w=Jornada.week(career);
    if(w.done===3){career.club.sawWeek=w.index;save('career',career)}
    dialog('album','Minha coleção',Album.deck(career,i));
    $('#modal [data-pet="'+i+'"]')?.focus({preventScroll:true})
  }
  function showWeek(){
    dialog('week','Festa semanal',Album.tasks(career))
  }
  function showParty(fromPlay=false){
    const path=Jornada.progress(career.stars),preview=!path.full;
    const rank=preview?0:path.perfect?2:1;
    const body=Album.party(career,preview,fromPlay?rank:0);
    dialog(fromPlay?'ending':'theater',preview?'Prévia do final':path.perfect?'Galáxia perfeita!':'Todos em casa!',body);
    if(!preview&&career.club.seen<rank){
      career.club.seen=rank;save('career',career)
    }
    stopFilm=Reencontro.start($('.familyFilm'),{reduced,preview,perfect:path.perfect});
    Som.reuniao();if(!preview&&!reduced)celebrate()
  }
  function seekStars(){
    const id=Jornada.progress(career.stars).goal;
    if(id&&Rota.available(career,id)){mapScreen(id);brief(byId[id])}else mapScreen()
  }
  function updateHint(){
    const n=Jornada.wait(active,game,career);
    const tag=$('#restHint'),el=$('#suggest');
    tag.hidden=!n;tag.textContent=n||'';
    el.title=n?'Pista de estratégia. Próxima jogada marcada em '+Rota.attempts(n):'Dica de jogada';
    el.setAttribute('aria-label',el.title)
  }
  const dial=$('#score'),sand=$('#sand'),fill=sand.firstElementChild;
  function drawClock(force=false){
    if(!race)return;
    const left=race.data.left;
    const digit=Math.ceil(left/1000);
    if(force||digit!==lastDigit){
      dial.textContent=Tempo.clockText(left);
      dial.classList.toggle('low',digit<=10&&!race.over);
      sand.classList.toggle('short',digit<=10);
      if(!force&&digit>0&&digit<=3&&lastDigit>digit&&!race.over)Som.clock(digit);
      lastDigit=digit
    }
    fill.style.transform='scaleX('+Math.min(1,left/(1000*active.seconds))+')'
  }
  function settleRace(){
    if(race.over)return [];
    race.over=true;race.at=Infinity;
    const prizes=Conquistas.finishTimed(career,game,active,stageStars);
    delete slots[active.id];storeRuns();save('career',career);
    return prizes
  }
  function tickClock(now=performance.now()){
    if(!race||race.over)return true;
    if(race.tick(now)){drawClock();return true}
    cancelDrag();clearTapSwap();clearTimeout(moveTimer);
    stageStars=race.stars(false);
    medals.push(...settleRace());
    drawClock(true);
    stageEnd();
    return false
  }
  function holdClock(){
    if(!race||race.over)return true;
    const t=performance.now();
    if(!tickClock(t))return false;
    race.pause(t);
    if(game.turn){slots[active.id]=game;storeRuns()}
    return true
  }
  const today=()=>Fases.daily(Rota.date());
  const toMapButton=()=>btn('Voltar ao mapa','toMap');
  function storeRuns(){
    const day='d'+Rota.date();
    for(const id in slots)if(id.startsWith('d')&&id!==day)delete slots[id];
    save('journeys',slots);
  }
  function theme(w){
    document.body.dataset.world=w||0;Palco.landscape(w||0);
    const file=w?'mundo'+w+'.svg':'planet.svg';
    if($('.planet').getAttribute('src')!==file)$('.planet').setAttribute('src',file)
  }
  function checkpoint(d){
    const g=slots[d.id];
    d=Fases.forRun(d,g);
    if(d.timed&&!Tempo.valid(d,g))return null;
    if(d.rescue&&!Resgate.valid(d,g))return null;
    if(d.cascade&&g&&!g.cols?.every(col=>col.length===8))return null;
    if(!g?.mission||g.turn<=0||g.turn>=d.moves||g.ended||g.seed!==d.seed||!Array.isArray(g.cols)||g.cols.length!==7||
      !g.cols.every(col=>Array.isArray(col)&&col.length<=9&&col.every(p=>p&&Number.isInteger(p.k)&&p.k>=0&&p.k<=5)))return null;
    return g;
  }
  function centerOn(n,focus=''){
    selected=n;
    const def=byId[n],day=today();
    Som.scene('map',def.world);Som.pause(false);
    theme(def.world);
    const change=hub.dataset.world!==String(def.world);
    hub.dataset.world=def.world;
    hub.innerHTML=Rota.map(career,n,checkpoint(def),classicGame.turn&&!classicGame.ended,career.stars[day.id],!mix.musicOff,Fases.pairs.some(checkpoint),Chuva.list.some(checkpoint));
    if(!change)hub.classList.add('still');else hub.classList.remove('still');
    Rota.art(hub);Luzes.map();
    if(focus)hub.querySelector(focus)?.focus({preventScroll:true});
  }
  // Use the actual board as the round identity, including rematches.
  const completedBoards=new WeakSet();
  function reportResult(type){
    if(!['recap','raceEnd','winner','over'].includes(type)||completedBoards.has(game))return;
    const board=game;
    completedBoards.add(board);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(!document.hidden&&board===game&&screen===type&&!$('#scrim').hidden)
        window.SidekinGame?.breakPoint('result');
    }));
  }
  function mapScreen(n=selected){
    if(busy||!holdClock())return;
    race=null;clearFilm();
    Palco.hide();
    if(!active&&!duel){classicGame=game;classicDemo=demo}
    active=pending=duel=focusBack=null;
    game=classicGame;demo=classicDemo;
    read('');cancelDrag();clearTimeout(moveTimer);clearTimeout(finishTimer);clearNotice();toast();
    Luzes.reset();screen='map';$('#game').inert=true;$('#game').hidden=true;
    $('#scrim').hidden=true;hub.hidden=false;hub.inert=false;document.body.classList.add('onMap');
    centerOn(n);
    window.SidekinGame?.menu(false);
  }
  function world(w){
    centerOn(Rota.current(career,1+(w+5)%6));
  }
  function resetPlay(){
    window.SidekinGame?.menu(false);
    Palco.hide();
    hub.hidden=true;hub.inert=true;document.body.classList.remove('onMap');
    firstBoss=weeklyPrize=false;
    $('#game').hidden=false;focusBack=null;medals=[];clearNotice();stageStars=0;
    theme(active?.world||0);
    Som.scene(active?Rota.mode(active):duel?'duel':'classic',active?.world||0,active?.id);
    closeDialog();resetVisuals();resize();
    if(race){
      race.resume(performance.now(),lock);
      if(!game.turn)toast('O tempo começa na primeira jogada',1950)
    }
  }
  function classic(){
    game=classicGame;demo=classicDemo;active=duel=null;
    if(game.ended){game=new Partida(seed());demo=false;startBest=best}
    if(!game.turn)startBest=best;
    resetPlay()
  }
  function showExtras(){
    const d=today();
    dialog('extras','Desafios',Album.weekLink(career)+Pista.link(career)+Rota.extras(career,d,slots))
  }
  function showRaces(){
    if(active||duel||!$('#game').hidden)mapScreen();
    pending=null;
    dialog('races','Contra o tempo',Pista.gallery(career,checkpoint))
  }
  function showRain(){
    dialog('rain','Cascatas',Festa.gallery(Chuva.list,career,checkpoint))
  }
  function showPairs(){
    dialog('pairs','Duplas',Duplas.gallery(career,slots))
  }
  function showBadges(){
    dialog('badges','Conquistas',Album.link(career)+Rota.collection(career)+toMapButton())
  }
  function family(d,happy=false){
    const i=Number(d.id.slice(1))-1;
    return '<div class="family" aria-hidden="true">'+d.cols.map((x,j)=>
      '<canvas width="180" height="180" data-pic="baby" data-happy="'+Number(happy)+'" data-variant="'+((i+j)%3)+'"></canvas>').join('')+'</div>'
  }
  function nestRule(d){
    return d.cols.length===1?'Esvazie a coluna dourada para o filhote cair no ninho.':
      'Esvazie as colunas douradas. Os filhotes que já chegaram ao ninho ficam a salvo.'
  }
  function missionInfo(d,g){
    d=Fases.forRun(d,g);
    if(d.timed)return Pista.brief(d,g,career);
    const left=d.moves-(g?.turn||0);
    const step=Fases.waveOf(d,g);
    const bestMark=career.records[d.id];
    const crystal=career.crystals[d.id],seek=!crystal&&career.stars[d.id]===3;
    const bestLine=bestMark?'<p class="pairNote">'+(crystal?'Cristal conquistado · ':seek?'Para o cristal, faça 3 estrelas e supere ':'Recorde · ')+'<b>'+fmt(bestMark)+' pontos</b></p>':'';
    const remaining=(g?.turn?(left===1?'Resta ':'Restam '):'')+Rota.attempts(left);
    if(d.boss)return `<div class="enemyIntro"><img alt="" src="chefe${d.world}.svg"><div>${Rota.label(d)} · ${remaining}<strong>${d.hp-(g?.mission.hit||0)} de vida</strong></div></div>
      <div class="enemyPower"><b>${d.power}</b><p>${d.tip}</p></div>
      <p class="advice">Cada peça estourada tira <b>1 de vida</b>. Cada Mauzão que explode tira <b>mais 4</b>.</p>
      <div class="criteria">Limite de jogadas</div>${Rota.scores(d)}${bestLine}`;
    if(d.rescue)return family(d)+'<p class="recap">'+Rota.label(d)+' · '+remaining+'</p>'+
      '<div class="checks">'+Rota.goals(d,g)+'</div><p class="nestRule">'+nestRule(d)+'</p>'+
      '<p class="advice">'+d.tip+'</p><div class="criteria">Limite de jogadas</div>'+Rota.scores(d)+bestLine;
    return '<div class="briefLine"><img alt="" src="mundo'+d.world+'.svg"><span>'+Rota.label(d)+' · '+remaining+'</span></div>'+
      '<div class="checks">'+Rota.waveTrack(d,g)+Rota.goals(d,g)+'</div><p class="advice">'+step.tip+'</p>'+
      '<div class="criteria">'+(d.waves?'Limite de jogadas para as 3 ondas':'Limite total para cada estrela')+'</div>'+Rota.scores(d)+bestLine
  }
  function brief(d,inGame=false){
    if(!d||busy||Rota.campaign(d)&&!Rota.available(career,d.id))return;
    pending=d;
    const g=inGame?game:checkpoint(d);
    dialog(inGame?'objectives':'brief',d.name,missionInfo(d,g)+
      btn(inGame?'Continuar':g?'Retomar':'Começar',inGame?'go':'launch',true)+
      (inGame?btn('Como jogar','rules'):d.timed?btn('Outras corridas','races'):Rota.campaign(d)?toMapButton():d.cascade?btn('Ver cascatas','rain'):Rota.mode(d)==='pair'?btn('Ver duplas','pairs'):btn('Ver desafios','extras')))
  }
  function startMission(d,restart=false){
    if(!d||Rota.campaign(d)&&!Rota.available(career,d.id))return;
    if(Rota.mode(d)==='daily'&&d.id!==today().id){mapScreen();showExtras();return}
    if(Rota.campaign(d)){selected=d.id;save('lastStage',selected)}
    if(restart){delete slots[d.id];storeRuns()}
    d=Fases.forRun(d,checkpoint(d));
    priorRecord=(d.timed&&!d.sprint?career.times[d.id]:career.records[d.id])||0;
    active=d;duel=pending=null;
    game=Object.assign(d.cascade?Cascata.create(d):Fases.create(d),checkpoint(d)||{});demo=false;
    race=d.timed?new Tempo.Timer(d,game):null;
    resetPlay();
    read(Rota.label(d)+'. '+d.name+'. '+(d.waves?'Onda '+(game.wave+1)+' de 3. ':'')+Fases.waveOf(d,game).tip)
  }
  function clearNotice(){
    clearTimeout(noticeTimer);clearTimeout(noticeOff);$('#unlocked').hidden=true;
  }
  function award(list,wait){
    if(!list.length)return;
    medals.push(...list);
    clearNotice();
    noticeTimer=setTimeout(()=>{
      if(screen||busy)return;
      const el=$('#unlocked');
      el.innerHTML=Rota.svg('cup')+'<span><small>Conquista desbloqueada</small>'+list[0].name+(list.length>1?' +'+(list.length-1):'')+'</span>';
      el.hidden=false;
      noticeOff=setTimeout(()=>el.hidden=true,3050)
    },wait)
  }
  function medalText(){
    if(!medals.length)return '';
    return '<div class="prize">'+Rota.svg('cup')+'<span><small>'+(medals.length>1?'Novas conquistas':'Nova conquista')+'</small>'+medals.map(m=>m.name).join(' · ')+'</span></div>';
  }
  function recordMove(m,steps=[m]){
    if(active){
      if(active.cascade)Chuva.update(active,game,steps);
      else Fases.update(active,game,m);
      if(race){
        m.gain=race.afterMove(m);
        stageStars=race.stars(Fases.goals(active,game).every(v=>v.now>=v.target))
      }else stageStars=Fases.stars(active,game);
      if(stageStars&&!race){
        bonus=Festa.tally(active,game);
        game.score+=bonus.total;
      }
    }
    const won=[],wasCrystal=active&&career.crystals[active.id],beforeWeeks=career.club.won;
    if(stageStars&&active?.boss&&!career.stars[active.id])firstBoss=true;
    if(active&&!race&&(stageStars||game.turn>=active.moves||game.ended))Jornada.outcome(career,active,stageStars);
    steps.forEach((event,i)=>{
      if(active?.cascade)event.depth=i;
      won.push(...Conquistas.update(career,game,event,active?Rota.mode(active):duel?'duel':'classic',active?.id,!race&&i===steps.length-1?stageStars:0));
    });
    if(race&&(game.ended||stageStars))won.push(...settleRace());
    if(career.club.won>beforeWeeks){
      weeklyPrize=true;
      if(!won.some(a=>a.id==='festival'))won.push({name:'Festa semanal completa!'})
    }
    newCrystal=active&&!wasCrystal&&career.crystals[active.id];
    save('career',career);
    if(active){
      if(stageStars||game.turn>=active.moves||game.ended)delete slots[active.id];
      else slots[active.id]=game;
      storeRuns()
    }
    return won;
  }
  function raceEnd(){
    const d=active,won=!!stageStars,idx=Tempo.list.indexOf(d),next=Tempo.list[idx+1];
    const title=d.sprint?(game.ended?'Chegou ao topo!':'Fim da corrida!'):won?d.rescue?'Todos no ninho!':'Missão cumprida!':game.ended?'Fim da corrida!':'Fim do tempo!';
    const main=won&&next?btn('Próxima corrida','nextRace',true):won?btn('Ver corridas','races',true):btn('Tentar de novo','retry',true);
    Som.gameover(won);
    dialog('raceEnd',title,Pista.summary(d,game,stageStars,career,priorRecord)+medalText()+main+
      (won?'<div class="againRow">'+btn('Repetir','retry')+btn('Compartilhar','share')+'</div>':'')+
      (won&&!next?'':btn('Outras corridas','races'))+toMapButton());
    if(won&&!reduced)celebrate()
  }
  function stageEnd(recapOnly=false){
    if(active.timed){raceEnd();return}
    const d=active, story=Rota.campaign(d), won=!!stageStars;
    const next=story?Rota.next(d):d.cascade?Chuva.list[Number(d.id.slice(1))]:null,final=story&&!next;
    const path=Jornada.progress(career.stars);
    const rank=path.perfect?2:path.full?1:0;
    if(won&&story&&!recapOnly&&rank>career.club.seen){showParty(true);return}
    const newWorld=next&&next.world!==d.world;
    const pair=Rota.mode(d)==='pair';
    const title=won?(d.rescue?(d.cols.length===1?'Filhote a salvo!':'Todos no ninho!'):d.proof?'Desafio vencido!':final&&path.full?'Galáxia completa!':story?d.boss?'Chefão vencido!':'Fase concluída!':'Desafio vencido!'):(game.ended?'Chegou ao topo!':'Fim das jogadas');
    const tally=d.rescue&&won?'<p class="atHome">'+Resgate.count(career.stars)+' de '+Resgate.total+' filhotes em casa</p>':'';
    const lead=(d.rescue&&won?family(d,true)+tally:'')+'<p class="recap">'+Rota.label(d)+' · '+d.name+'</p>'+(d.boss&&!firstBoss?'<img class="enemyResult" alt="" src="chefe'+d.world+'.svg">':'');
    const more=won&&stageStars<3?'<p class="better">Para 3 estrelas, termine em até <b>'+Rota.attempts(d.gold)+'</b>.</p>':'';
    const outro=won&&story&&newWorld&&!career.stars[next.id]?'<div class="nextWorld"><img src="mundo'+next.world+'.svg" alt="">'+Rota.worlds[next.world-1]+' · Novo mundo!</div>':'';
    const restart=won?'Jogar de novo':'Tentar de novo';
    const mark=won&&priorRecord?'<p class="bestMark">'+(game.score>priorRecord?'Novo recorde! Antes, '+fmt(priorRecord):'Recorde da missão · '+fmt(priorRecord))+' pontos</p>':'';
    const main=won&&story&&path.full&&path.goal?btn('Buscar estrelas','improve',true):
      won&&final&&!path.full?btn('Completar campanha','improve',true):!story&&d.cascade&&won?(next?btn('Jogar Cascata '+next.id.slice(1),'nextRain',true):btn('Ver cascatas','rainHome',true)):won&&pair?btn('Ver duplas','pairsHome',true):won&&next?btn(next.boss?'Enfrentar '+next.name:Rota.playLabel(next),'nextStage',true):
      won&&final?btn('Ver conquistas','achieved',true):won&&!story?btn('Mais desafios','extrasHome',true):btn(restart,'retry',true);
    Som.gameover(won);
    const unlocked=(firstBoss?Album.reward(d.world,'Novo amigo'):'')+(weeklyPrize&&career.club.won===1?Album.reward(7,'Festa semanal'):'');
    dialog('recap',title,lead+
      (won?'<div class="celebrate">'+Rota.rating(stageStars,stageStars===3&&career.crystals[d.id])+'</div>':'')+
      '<div class="checks">'+Rota.waveTrack(d,game,won)+
        (won&&d.waves?'<div class="waveTotal">'+Rota.pic('mix')+game.mission.pop+' monstrinhos nas 3 ondas</div>':Rota.goals(d,game))+'</div>'+
      '<div class="earnedPoints"><p>'+Rota.attempts(game.turn)+' · <b>'+fmt(game.score)+' pontos</b></p>'+
      (won?Festa.summary(bonus):'')+mark+
      (newCrystal?'<p class="bestMark">Estrelas de cristal conquistadas!</p>':stageStars===3&&!career.crystals[d.id]?'<p class="crystalTip">Repita com 3 estrelas e bata o recorde para ganhar estrelas de cristal.</p>':'')+'</div>'+(unlocked?main+unlocked:'')+
      (won?more+outro:'<p class="advice">'+Fases.waveOf(d,game).tip+'</p>')+medalText()+(unlocked?'':main)+
      '<div class="againRow">'+(won?btn(restart,'retry'):!story&&d.cascade?btn('Ver cascatas','rainHome'):pair?btn('Ver duplas','pairsHome'):!story?btn('Desafios','extrasHome'):'')+
      (won?btn('Compartilhar','share'):'')+'</div>'+toMapButton());
    if(won&&!reduced)celebrate();
  }
  function celebrate(){
    const petals=document.createElement('div');
    petals.className='petals';petals.setAttribute('aria-hidden','true');
    for(let i=0;i<74;i++){
      const p=document.createElement('i');
      p.style.cssText='left:'+Math.random()*100+'%;background:'+Arte.fair[i%6]+';animation-delay:'+Math.random()*.75+'s;animation-duration:'+(2.12+Math.random()*.96)+'s';
      petals.append(p)
    }
    $('#scrim .petals')?.remove();$('#scrim').append(petals);setTimeout(()=>petals.remove(),3950)
  }
  function preferred(){
    const last=get('lastStage',0);
    return byId[last]&&Rota.campaign(byId[last])&&checkpoint(byId[last])&&Rota.available(career,last)?last:Rota.current(career);
  }
  function inicio(){
    clearFilm();
    const path=Jornada.progress(career.stars);
    let id=preferred();
    if(path.full&&path.goal&&!checkpoint(byId[id]))id=path.goal;
    const d=byId[id];
    if(active||duel||!$('#game').hidden)mapScreen(id);
    selected=id;pending=null;screen='inicio';
    hub.inert=true;hub.hidden=true;$('#scrim').hidden=true;
    theme(d.world);Som.scene('inicio',d.world);Som.pause(false);
    Palco.show(d,checkpoint(d),mix);Album.home(career);
    window.SidekinGame?.menu(true);
    homeEnd=path.full&&!checkpoint(d);
    if(homeEnd){
      $('#partir span').textContent=path.perfect||!career.club.seen?'Ver final':'Buscar estrelas';
      $('#partir').classList.add('long');
      $('.subfase').innerHTML='<b>Campanha concluída</b> · '+path.total+'/180 ★'
    }
  }
  $('#privacy').onclick=()=>{
    soundUI();
    dialog('privacy','Privacidade','<button type="button" class="quit" data-act="go" aria-label="Fechar">'+Rota.svg('xbtn')+'</button><article class="policy" translate="no">'+(PlocLegalIdiomas[SidekinIdioma.codigo]||PlocLegal)+'</article>'+btn('Voltar','go',true));
    $('#modal article').scrollTop=0;
  };
  const mostraIdioma=()=>{$('#idioma span').textContent=SidekinIdioma.nomes[SidekinIdioma.codigo]};
  mostraIdioma();
  $('#idioma').onclick=()=>{
    soundUI();
    dialog('lang','Idioma','<button type="button" class="quit" data-act="go" aria-label="Fechar">'+Rota.svg('xbtn')+'</button>'+
      SidekinIdioma.linguas.map(k=>'<button class="btn '+(k===SidekinIdioma.codigo?'main':'')+'" type="button" translate="no" lang="'+k+'" data-act="lang-'+k+'">'+SidekinIdioma.nomes[k]+'</button>').join(''))
  };
  $('#colecao').onclick=()=>{soundUI();showAlbum()};
  $('#relogio').onclick=()=>{soundUI();showRaces()};
  $('#explorar').onclick=()=>{soundUI();mapScreen()};
  $('#partir').onclick=()=>{
    soundUI();const d=byId[selected];
    if(homeEnd){if(career.club.seen&&!Jornada.progress(career.stars).perfect)seekStars();else showParty();return}
    if(checkpoint(d)||d.id===1)startMission(d);
    else{mapScreen();brief(d)}
  };
  $('#trofeus').onclick=()=>{soundUI();showBadges()};
  $('#tema').onclick=()=>{
    const start=$('#tema').classList.contains('espera');
    mix.musicOff=start?false:!mix.musicOff;applyMix(true);
    soundUI();Palco.sound(mix)
  };
  $('#efeito').onclick=()=>{
    mix.soundOff=!mix.soundOff;applyMix(true);soundUI();Palco.sound(mix)
  };
  Som.onStateChange=()=>{if(!$('#inicio').hidden)Palco.sound(mix)};
  function letMusicPlay(event){
    if(document.hidden||event?.target?.closest?.('#tema'))return;
    if(!Som.liberado()&&(!mix.musicOff||!mix.soundOff))Som.unlock();
  }
  for(const name of ['pointerdown','pointerup','touchend','keydown','click']){
    window.addEventListener(name,letMusicPlay,{passive:true,capture:true});
  }
  function changeWorld(delta){world(byId[selected].world+delta)}
  hub.addEventListener('click',e=>{
    if(screen!=='map')return;
    const el=e.target.closest('button');if(!el)return;
    soundUI();const {pick,world:w,nav}=el.dataset;
    if(w){world(Number(w));return}
    if(pick){
      const id=byId[pick].id;
      if(id===selected&&Rota.available(career,selected)){brief(byId[id]);return}
      centerOn(id,'[data-pick="'+pick+'"]');return
    }
    switch(nav){
      case 'inicio':inicio();break;
      case 'soundtrack':
        mix.musicOff=!mix.musicOff;applyMix(true);
        el.setAttribute('aria-pressed',String(!mix.musicOff));
        el.setAttribute('aria-label',mix.musicOff?'Ativar música':'Desligar música');break;
      case 'prev':changeWorld(-1);break;
      case 'next':changeWorld(1);break;
      case 'current':centerOn(Rota.current(career));break;
      case 'badges':showBadges();break;
      case 'play':{
        const d=byId[selected];
        if(checkpoint(d)||d.id===1)startMission(d);
        else brief(d);
        break
      }
      case 'extras':showExtras();break;
      case 'pairs':showPairs();break;
      case 'rain':showRain();break;
      case 'classic':classic();break;
      case 'duel':offer(true);break;
    }
  });
  hub.addEventListener('touchstart',e=>{
    swipe=e.touches.length===1&&e.target.closest('.galaxy')?e.touches[0]:null;
  },{passive:true});
  hub.addEventListener('touchend',e=>{
    if(!swipe||screen!=='map')return;
    const t=e.changedTouches[0],x=t.clientX-swipe.clientX,y=t.clientY-swipe.clientY;swipe=null;
    if(Math.abs(x)>50&&Math.abs(x)>Math.abs(y)*1.5){soundUI();changeWorld(x<0?1:-1)}
  },{passive:true});
  hub.addEventListener('touchcancel',()=>swipe=null);
  $('#map').onclick=()=>{if(cloud)settleCloud();if(!busy&&!screen){soundUI();mapScreen()}};
  $('#targets').onclick=()=>{if(active&&!busy&&!screen){soundUI();brief(active,true)}};

  function resize(){
    Luzes.resize();
    const r=canvas.getBoundingClientRect();
    const unit=Math.max(1,Math.min(225,Math.ceil(r.width/7*(devicePixelRatio||1))));
    if(active?.rescue)Ninhos.resize(unit);
    canvas.width=unit*7;canvas.height=unit*9;c.setTransform(unit/100,0,0,unit/100,0,0);
    const bg=$('#stars'),ctx=bg.getContext('2d');
    const w=innerWidth,h=innerHeight, d=Math.min(2,devicePixelRatio||1);
    bg.width=w*d;bg.height=h*d;ctx.scale(d,d);
    let st=33215;function rdm(){st=(Math.imul(st,1664525)+1013904223)>>>0;return st/4294967296}
    for(let i=0;i<Math.max(90,w*h/4400);i++){
      let x=rdm()*w,y=rdm()*h*.94,sz=rdm()*1.5+.55;
      ctx.globalAlpha=rdm()*.56+.16;ctx.fillStyle=rdm()>.52?'#fee7ff':'#a7d4ff';
      ctx.beginPath();ctx.arc(x,y,sz,0,Math.PI*2);ctx.fill();
    }
    for(let [x,y,s] of [[.038,.389,10],[.143,.065,8],[.105,.334,6],[.14,.65,11],[.053,.768,5],[.32,.08,6],[.524,.943,9],[.94,.72,11],[.91,.32,7],[.978,.161,11],[.873,.86,5],[.617,.045,7],[.37,.9,6],[.086,.856,9],[.89,.22,5],[.976,.613,5]]){
      ctx.globalAlpha=.9;ctx.fillStyle=s%2?'#ffe69f':'#efeaff';ctx.save();ctx.translate(x*w,y*h);ctx.scale(s*.83,s);
      ctx.beginPath();ctx.moveTo(0,-1.2);for(let j=0;j<4;j++){ctx.quadraticCurveTo(.13,-.15,1.2,0);ctx.rotate(Math.PI/2)}ctx.fill();ctx.restore()
    }
    if(!$('#game').hidden)draw(performance.now());
  }
  function updateQueue(arriving=false){
    const rain=!!active?.cascade;
    $('.next').hidden=rain;$('#forge').hidden=!rain;$('#skyLine').hidden=!rain;
    if(rain){updateForge();return}
    const left=arriving?0:game.left;
    const queue=active?.waves||active?.rescue||active?.proof||race?'Fila em ':'Nova fila em ';
    $('.next').classList.toggle('last',left===1);
    $('#nextText').textContent=stageStars&&active?.rescue?'Resgate concluído!':game.ended?'Chegou ao topo!':arriving?'Nova fila a caminho':queue+Rota.attempts(left);
    [...$('#pips').children].forEach((i,j)=>{i.hidden=j>=game.interval;i.classList.toggle('on',j<left)});
  }
  function refresh(visible=game,move=null){
    updateHint();
    if(!$('#game').hidden)Cenarios.paint($('.horizonte'),active?.world,visible.cols||game.cols);
    $('#score').textContent=fmt(game.score);$('#score').classList.toggle('long',game.score>=10000);
    $('#scoreLabel').textContent=duel?'Jogador '+duel.player:'Pontos';
    $('#record').textContent=fmt(duel?(duel.player===1?duelBest:duel.first):best);
    $('#recLabel').textContent=duel?(duel.player===1?'Recorde':'Jogador 1'):'Recorde';
    $('.record use').setAttribute('href',duel?.player===2?'#duo':'#cup');
    $('.record').setAttribute('aria-label',$('#recLabel').textContent+' '+$('#record').textContent);
    $('#level').textContent=duel?(game.turn===DUEL-1?'Resta 1':'Restam '+(DUEL-game.turn)):'Nível '+game.level;
    $('#duel').innerHTML=duel?'<svg viewBox="0 0 32 32"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="4" d="M8 8L24 24 M8 24L24 8"/></svg>Sair do duelo':'<svg><use href="#duo"/></svg>Duelo local';
    $('#map').hidden=!!duel;$('#duel').hidden=!duel;
    $('#game').classList.toggle('battle',!!active?.boss);
    $('#targets').hidden=!active;$('#game').classList.toggle('mission',!!active);
    $('#waveLabel').hidden=!active?.waves;
    if(active?.waves)$('#waveLabel').textContent='Onda '+(visible.wave+1)+'/3'+(visible!==game?' ✓':'');
    if(active){
      const remaining=Math.max(0,active.moves-game.turn);
      $('#level').textContent=Rota.label(active);
      $('#scoreLabel').textContent='Jogadas';
      $('#score').textContent=remaining;
      $('#score').classList.toggle('low',remaining<=2&&!stageStars);
      $('#recLabel').textContent='Pontos';
      const points=visible.score??bonus?.base??game.score;
      const displayed=visible===game&&bonus?bonus.base:points;
      $('#record').textContent=fmt(displayed);
      $('.record').setAttribute('aria-label','Pontos '+displayed);
      const bars=move&&!reduced?Array.from(document.querySelectorAll('#targets .bar i'),b=>b.style.width):[];
      $('#targets').innerHTML=active.sprint?Pista.targets(active,visible):Rota.goals(active,visible);
      if(race){
        $('#scoreLabel').textContent='Tempo';
        dial.classList.remove('long');drawClock(true)
      }
      if(active.rescue){
        const badge=$('#targets');
        const bird=badge.querySelector('[data-pic="baby"]');
        if(bird)bird.dataset.variant=(game.round+Math.max(0,active.cols.indexOf(game.away[0])))%3;
        const note=stageStars?(active.cols.length===1?'Filhote a salvo!':'Todos a salvo!'):game.away.length>1?'Esvazie as colunas douradas':'Esvazie a coluna dourada';
        badge.insertAdjacentHTML('beforeend','<span class="nestGoal">'+note+'</span>')
      }
      $('#targets').setAttribute('aria-label',(active.waves?'Onda '+(visible.wave+1)+' de 3. ':'')+'Objetivos. '+Fases.goals(active,visible).map(g=>g.label+' '+g.now+' de '+g.target).join('. ')+'. Ver dica');
      if(active.sprint)$('#targets').setAttribute('aria-label','Some pontos até o apito. '+game.score+' pontos. '+Tempo.scores(active,game)+' estrelas. Ver metas.');
      if(active.rescue)$('#targets').setAttribute('aria-label',nestRule(active)+' '+$('#targets').getAttribute('aria-label'));
      if(active.boss)enemyHud();else Rota.art($('#targets'));
      if(bars.length)document.querySelectorAll('#targets .bar i').forEach((bar,i)=>{
        if(!bars[i]||bars[i]===bar.style.width)return;
        bar.animate([{width:bars[i]},{width:bar.style.width}],{
          delay:move.delay*move.rate,duration:360*move.rate,fill:'backwards',easing:'ease-out'
        })
      });
    }else $('#score').classList.remove('low');
    Luzes.placar(active?(visible===game&&bonus?bonus.base:visible.score??bonus?.base??game.score):game.score,!!active);
    field.classList.toggle('danger',game.height>=9);
    updateQueue(move?.pendingRow);
    const crownIntro=active?.id===1&&!game.turn;
    const fuseIntro=active?.id===3&&!game.turn;
    const showHint=demo||crownIntro||fuseIntro;
    if(training()&&visible===game){
      suggestion=Duplas.guidance(game);
      if(suggestion){
        hintSet=new Set(suggestion.ids);
        $('#hint').hidden=false;$('#finger').setAttribute('hidden','');
        $('#hint span').innerHTML='<b>'+suggestion.text+'</b><small>Arraste ou toque em cada uma das peças</small>';
        return;
      }
    }
    $('#hint').hidden=!showHint;$('#finger').toggleAttribute('hidden',!showHint);
    if(showHint){
      $('#finger').style.left=fuseIntro?'32.7%':'';
      $('#hint span').innerHTML=crownIntro?
        'Toque nos <b>4 azuis juntos</b><small>Crie um monstrão de coroa!</small>':fuseIntro?
        'Toque nos <b>5 rosas juntos</b><small>Crie um Mauzão de pavio aceso!</small>':classicHint;
      hintSet=new Set(game.find(fuseIntro?2:3,5).items.map(t=>t.p.id));
    }
  }
  function enemyHud(){
    const d=active,remaining=d.hp-game.mission.hit;
    const badge=$('#targets'),label=Chefes.status(d,game);
    badge.innerHTML=`<span class="enemyPic"><img src="chefe${d.world}.svg" alt=""><i></i></span><span class="vitals">
      <span class="enemyName">${d.name} <b>${remaining}/${d.hp}</b></span>
      <span class="bar enemyHp"><i style="width:${remaining*100/d.hp}%"></i></span>
      <small>${label}</small></span>`;
    badge.classList.toggle('shield',!!game.shield);
    badge.setAttribute('aria-label',d.name+'. '+remaining+' de '+d.hp+' de vida. '+label+'. Ver poder');
  }
  function enemyReaction(m,t,delay,power,rate){
    const impact=m.impact;
    if(!impact)return;
    const badge=$('#targets');
    const face=badge.querySelector('img'),hit=badge.querySelector('.enemyPic i');
    if(impact.damage){
      hit.textContent='−'+impact.damage;
      if(!reduced){
        face.animate([{transform:'none'},{transform:'translateX(-5%) rotate(-7deg) scale(.89)',filter:'brightness(1.38)'},{transform:'rotate(6deg) scale(1.07)'},{transform:'none'}],{delay:delay+70*rate,duration:470*rate});
        hit.animate([{opacity:0,transform:'translateY(20%)'},{opacity:1,transform:'scale(1.25)',offset:.18},{opacity:1,transform:'translateY(-36%)',offset:.76},{opacity:0,transform:'translateY(-65%)'}],{delay:delay+70*rate,duration:995*rate});
      }
    }
    if(impact.special){
      const c0=['#ff7cce','#98ff33','#a8fdff','#ff7c26','#4efaff','#ffe147'][active.world-1];
      if(!reduced){
        face.animate([{scale:1},{scale:1.15,filter:'brightness(1.35)'},{scale:1}],{delay:power,duration:530*rate});
        badge.animate([{boxShadow:'0 0 0 transparent'},{boxShadow:'0 0 1em '+c0},{boxShadow:'0 0 0 transparent'}],{delay:power,duration:585*rate});
        game.each((p,x,y)=>{
          if(!impact.affected.includes(p.id))return;
          pulses.push({px:x*100+50,py:850-y*100,start:t+power+170*rate,color:c0,rate})
        });
      }
      Som.power(active.world,0,{delay:power/1000,pace:rate})
    }
    if(impact.notice)toast(impact.notice,1900,impact.special?power:delay)
  }
  function toast(message='',length=1400,wait=0){
    clearTimeout(toastTimer);
    const e=$('#toast');
    if(!message||wait)e.classList.remove('show');
    if(!message)return;
    function display(){
      if(screen)return;
      e.textContent=message;e.classList.add('show');
      const hold=Math.max(length*1.35,1850,message.length*75);
      toastTimer=setTimeout(()=>e.classList.remove('show'),hold);
    }
    if(wait)toastTimer=setTimeout(display,wait);
    else display();
  }
  function resetVisuals(){
    Luzes.reset();
    tapSwap=cloud=anchor=bonus=finale=null;forging=newCrystal=false;clearTimeout(cloudTimer);
    $('#game').classList.toggle('rain',!!active?.cascade);
    $('#game').classList.toggle('timed',!!race);
    $('#game').classList.toggle('rescue',!!active?.rescue);
    $('#skyLine').classList.remove('rush');
    canvas.setAttribute('aria-label',active?.cascade?rainLabel:(active?.rescue?nestRule(active)+' ':'')+normalLabel);
    sky(active?.cascade?'Alinhe 3 ou mais na horizontal ou vertical':'');
    motion=hover=bad=suggestion=null;particles=[];floating=[];beams=[];pulses=[];
    cancelDrag();formed.clear();keys=waitingForBomb=busy=false;hintSet.clear();read('');cursor=[3,5];lock=0;
    firstBomb=!!game.turn;
    clearTimeout(finishTimer);clearTimeout(moveTimer);toast();
    lastActive=performance.now();refresh();
    if(active?.id==='r1'&&!game.turn){
      suggestion=Resgate.hint(game);
      if(suggestion)hintSet=new Set(suggestion.ids)
    }
    if((active?.id==='c1'||active?.proof&&active.cascade)&&!game.turn){
      suggestion=Chuva.choose(game,active);
      if(suggestion){hintSet=new Set(suggestion.ids);sky('Arraste ou toque nos dois marcados')}
    }
    draw(lastActive);
  }
  function mark(x,y){
    if(!game.at(x,y)){hover=null;return}
    let m=game.find(x,y);
    hover={x,y,m,ok:m.sweep!=null||m.items.length>=2||!!m.bombs.length,ids:new Set(m.items.map(t=>t.p.id))};
  }
  function clearTapSwap(){
    if(!tapSwap)return;
    tapSwap=null;toast();
  }
  function select(x,y,exchange=null){
    if(screen||busy||game.ended||performance.now()<lock)return;
    Som.unlock();
    recoil=null;
    const t=performance.now(),piece=game.at(x,y);
    if(race&&!tickClock(t))return;
    if(!piece)return;
    if(active?.cascade){playRain(x,y,exchange);return}
    if(training()){
      const guide=Duplas.guidance(game);
      if(guide){
        const other=exchange&&game.at(exchange.tx,exchange.ty);
        if(!guide.ids.includes(piece.id)||(exchange&&!guide.ids.includes(other?.id))){
          read(guide.text);return;
        }
        if(!exchange){
          if(!suggestion?.anchor||suggestion.anchor.id===piece.id){
            suggestion={...guide,anchor:piece};
            $('#hint span').innerHTML='<b>Agora toque no outro especial</b>';
            read('Agora toque no outro especial.');Som.ui();return;
          }
          exchange={tx:x===2?3:2,ty:3};
        }
      }
    }
    if(tapSwap){
      const from=tapSwap;
      clearTapSwap();
      if(!exchange&&t<from.expires&&game.at(from.x,from.y)===from.p){
        if(piece===from.p){read('Seleção cancelada');return}
        if(from.targets.some(target=>target.p===piece)){
          exchange={tx:x,ty:y};
          x=from.x;y=from.y;
        }
      }
    }
    let before={};
    game.each((p,x,y)=>{before[p.id]={...p,y}});
    const kids=active?.rescue?Ninhos.birds(game):null;
    const previousWave=active?.waves?{wave:game.wave,waveStart:game.waveStart,waveBest:game.waveBest,mission:game.mission}:null;
    const m=exchange?game.swap(x,y,exchange.tx,exchange.ty):game.play(x,y);
    hover=null;lastActive=t;
    if(!m){
      const targets=exchange?[]:Deslize.tapTargets(game,x,y);
      if(targets.length){
        tapSwap={x,y,p:piece,targets,expires:t+6500};
        suggestion=bad=null;hintSet.clear();formed.clear();
        $('#hint').hidden=true;$('#finger').setAttribute('hidden','');
        const message=targets.length===1?'Toque no vizinho marcado':'Toque em um vizinho marcado';
        toast(message,2200);Som.ui();read(message+'. Toque de novo no mesmo para cancelar.');
        draw(t);return;
      }
      bad={id:piece.id,time:t};Som.invalid();lock=t+75;
      if(!demo)toast('Arraste para trocar com um vizinho',1250);
      return;
    }
    demo=false;bad=suggestion=null;hintSet.clear();formed.clear();
    const n=m.items.length,bomb=m.bombs.length;
    toast();
    clearTimeout(moveTimer);
    const won=recordMove(m);
    const timing=Ritmo.plan(m,game,before,active?.world,exchange?.path?.q);
    if(kids)Ninhos.flight(timing,game,m,kids);
    const rate=speed(),ms=value=>reduced?0:Math.round(value*rate);
    const delay=ms(timing.delay);
    lock=t+(reduced?80:ms(timing.end));
    if(race&&!race.over)race.resume(t,lock);
    motion={...timing,t,rate,duo:m.duo,colors:m.colors,pendingRow:m.rise&&!reduced,newWave:m.newWave,sweep:m.sweep,bombs:m.bombs,items:m.items,swap:m.swap,grip:exchange?.path?exchange:null};
    award(won,ms(timing.end)+390);
    if(m.swap&&!n){
      const a=m.swap;
      for(let [xx,yy] of [[a.x,a.y],[a.tx,a.ty]]){
        let row=yy+(m.rise?1:0);
        const nearby=game.at(xx,row);
        if(!nearby||nearby.big||nearby.k===5)continue;
        const neighbors=game.find(xx,row).items;
        if(neighbors.length>=2)neighbors.forEach(({p})=>formed.add(p.id))
      }
      formedFrom=t+ms(timing.end);
    }
    const comboGoal=active&&Fases.waveOf(active,game).targets.combo;
    const lastMove=game.ended||(duel&&game.turn>=DUEL)||(active&&(stageStars>0||game.turn>=active.moves));
    const dir=m.swap&&(m.swap.tx>x?'right':m.swap.tx<x?'left':m.swap.ty>y?'up':'down');
    if(m.duo||bomb){
      const fronts=[...new Set(m.bombs.map(b=>Math.min(4,b.d)))];
      const steps=fronts.length>3?[0,fronts[1],fronts.at(-1)]:fronts;
      const tune=[0,-.48,.39,-.16][bombTake++%4];
      const fx={steps,size:n,tune,front:rate*Ritmo.front/1000};
      if(m.duo)Som.duo(m.duo,bombSound,{...fx,amount:bomb,pace:rate,dir,delay:delay/1000});
      else Som.explode(bomb,bombSound,fx);
    }
    else if(m.swap){
      if(n)Som.switchPop(n,game.combo,{dir,made:!!m.fresh,double:m.groups.length>1,delay:delay/1000});
      else Som.swap(formed.size>=2,dir,{delay:delay/1000})
    }
    else if(m.sweep!=null)Som.sweep(m.sweep,n,{pace:rate});
    else{Som.pop(n,game.combo);if(m.fresh)Som.makeBomb()}
    if(m.giants.length)Som.giant(1,1,{delay:delay/1000,pace:rate});
    if(m.rise&&!m.newWave)moveTimer=setTimeout(()=>{if(!screen)Som.rise(1,1,{pace:rate})},ms(timing.rowAt));
    if(best<game.score&&!duel&&!active){best=game.score;save('best',best)}
    if(!duel&&!active){
      save('game',game.ended?null:game);save('start',startBest);
    }
    if(m.duo)toast(Duplas.kinds[m.duo].name+'!  ·  +150 de bônus',2000,delay);
    if(m.newWave){
      const next=Fases.goals(active,game).at(-1);
      const intro=m.newWave===2?'Última onda':'Onda 2 de 3';
      const count=fmt(next.target);
      const hint={
        star:'Resgate '+count+' estrelas',ice:'Quebre '+count+' gelos',
        sweep:next.target===1?'Ative 1 monstrão':'Ative '+count+' monstrões',
        bombs:'Detone '+count+' Mauzões',make:next.target===1?'Crie 1 Mauzão':'Crie '+count+' Mauzões',
        swaphit:count+' trocas certeiras',group:'Junte '+count+' iguais',
        combo:'Faça um combo de '+count,score:'Some '+count+' pontos'
      };
      const stage=active;
      moveTimer=setTimeout(()=>{
        if(stage!==active)return;
        refresh();
        if(screen)return;
        Som.level();
        toast(intro+'  ·  '+(hint[next.key]||'Estoure '+count+' '+next.label.toLowerCase()),2700);
        read($('#targets').getAttribute('aria-label'));
        if(!reduced){
          $('#waveLabel').animate([{transform:'scale(.92)'},{transform:'scale(1.08)',offset:.44},{transform:'none'}],{duration:710*rate});
          $('#targets').animate([{borderColor:'#ffdf61',boxShadow:'0 0 .8em #ffca4899'},{borderColor:'#7bfddd'},{borderColor:'#b496ff'}],{duration:1300*rate})
        }
      },ms(timing.waveAt));
    }
    else if(m.duo){if(m.clear&&!lastMove)Som.clear()}
    else if(m.clear){if(!lastMove)Som.clear();toast('Tudo limpo!  +500')}
    else if(m.rescue)toast('Sem pares? Mauzão extra!');
    else if(m.giants.length)toast('Toque na coroa para limpar a cor!',2100);
    else if(m.sweep!=null)toast('Cor limpa!  '+n+(n===1?' peça':' peças'),1150);
    else if(bomb>=2)toast(bomb+' Mauzões em cadeia!');
    else if(m.level&&!duel&&!active&&!lastMove){
      toast('Nível '+game.level+(game.level===4?'  ·  Fila a cada 2 jogadas':game.level===8?'  ·  Nova cor!':''));
      Som.level();
    }else if(m.groups.length===2)toast('Dois grupos! '+m.groups[0]+' + '+m.groups[1]+' monstrinhos');
    else if(comboGoal&&!lastMove&&game.combo>1){
      const combo=Math.min(game.combo,game.turn-(game.waveStart?.turn||0));
      if(combo>1)toast('Combo '+Math.min(combo,comboGoal)+' de '+comboGoal,1050);
    }
    else if(m.fresh&&!firstBomb&&!lastMove&&!active?.boss){toast('Toque no Mauzão para explodir!',2400);firstBomb=true}
    else if(m.swap&&n)toast('Troca! '+n+' de uma vez!',1050);
    else if(!bomb&&n>=9)toast('Que grupo!  '+n+' de uma vez!');
    else if(game.height===9&&game.left===1)toast('Libere o topo agora!',1100);
    else if(m.swap&&game.turn===1)toast(formed.size?'Par formado! Toque para estourar':'Troca feita!  ·  1 jogada',1250);
    else if(game.turn===1&&!m.fresh&&!duel&&!active)toast('Junte 5 e crie um Mauzão!',2100);
    else if(game.turn===3&&!duel&&!active)toast('Não deixe a pilha passar do topo!',1900);
    waitingForBomb=!!m.fresh&&game.turn<=3&&(!active||active.id<4);
    if(n)effects(m,m.items[0].x,m.items[0].y,t+delay,rate);
    refresh(m.newWave?previousWave:game,motion);
    if(active?.rescue){
      if(m.saved.length){
        const wait=ms(timing.flight.land);
        Som.power(1,0,{delay:wait/1000,pace:rate});
        if(!lastMove)toast(m.saved.length===1?'Filhote a salvo!':m.saved.length+' filhotes a salvo!',1650,wait)
      }else if(!lastMove&&game.away.some(x=>game.cols[x].some(p=>p.k===5))){
        toast('Toque no Mauzão sob o filhote!',1800,delay)
      }
    }
    if(m.gain){
      Som.bonusTime(1,1,{delay:delay/1000});
      toast('+'+m.gain+' s de bônus!',1250,delay);
      if(!reduced)dial.animate([{scale:1},{scale:1.11,color:'#64ffda'},{scale:1}],{duration:600,delay});
    }
    if(active?.boss)enemyReaction(m,t,delay,ms(timing.powerAt),rate);
    if(!race&&n&&!reduced)$('#score').animate([{transform:'scale(1)'},{transform:'scale(1.08)',color:'#fff281'},{transform:'scale(1)'}],{delay,duration:425*rate});
    read((m.swap?'Peças trocadas. ':'')+(m.duo?Duplas.kinds[m.duo].name+'! Bônus de 150 pontos. ':m.giants.length?'Monstrão criado! Toque na coroa para limpar a cor. ':m.sweep!=null?'Cor '+LABELS[m.sweep]+' limpa. ':'')+(m.fresh?'Mauzão criado. Toque nele para explodir a linha e a coluna. ':'')+(n?'Mais '+m.points+' pontos. ':'')+'Total '+game.score+'. '+(active?.boss||active?.rescue||m.newWave?$('#targets').getAttribute('aria-label')+'. ':'')+$('#nextText').textContent);
    if(lastMove){
      busy=true;
      finishTimer=setTimeout(finishMoves,reduced?480:Math.max(ms(timing.end)+415,delay+(bomb?1590:1180)*rate));
    }
    draw(t);
  }
  // O resultado da jogada inteira já está salvo. A exibição percorre cada
  // queda sem adiantar o placar ou exigir outro comando no meio do lance.
  function sky(text){
    skyText=text;$('#skyLine').textContent=text;
  }
  function updateForge(){
    const el=$('#forge'),state=cloud?.view||game,used=game.crowned,ready=Festa.ready(state);
    el.classList.toggle('lit',ready&&!busy);
    el.setAttribute('aria-pressed',String(forging));
    el.disabled=!!used||busy;
    const count=state.mission?.falls||0;
    el.querySelector('span').textContent=used?'Coroa usada':forging?'Cancelar':ready?'Dar coroa':'Coroa  '+count+'/2';
    el.setAttribute('aria-label',used?'Coroa já usada':forging?'Cancelar coroa':ready?'Dar coroa':'Carregar coroa com duas cascatas. '+count+' de 2');
  }
  function toggleCrown(){
    if(busy||screen||drag||!active?.cascade||game.crowned)return;
    if(!Festa.ready(game)){
      const s=game.mission.falls?'Falta 1 cascata para ganhar a coroa':'Faça 2 cascatas para ganhar a coroa';
      sky(s);read(s);soundUI();return
    }
    anchor=suggestion=hover=null;hintSet.clear();soundUI();forging=!forging;
    updateForge();
    const candidate=forging&&Festa.suggest(game);
    if(candidate){
      suggestion=candidate;hintSet.add(game.at(candidate.x,candidate.y).id);
      sky('Toque no '+LABELS[candidate.k]+' marcado para o '+candidate.duo);
    }else sky(forging?'Escolha um monstrinho sem marca':'Alinhe 3 ou mais para estourar');
    read(skyText);
  }
  $('#forge').onclick=toggleCrown;
  function playRain(x,y,exchange){
    const p=game.at(x,y);
    if(forging){
      if(!Festa.crown(game,x,y)){
        Som.invalid();sky('Escolha um comum, sem gelo ou estrela');read(skyText);return
      }
      slots[active.id]=game;storeRuns();
      forging=false;hover=null;hintSet.clear();
      const t=performance.now(),rate=speed();
      if(!reduced)pulses.push({px:x*100+50,py:850-y*100,start:t,color:'#ffe760',rate});
      formed=new Set([p.id]);formedFrom=t;
      Luzes.punch({},x,y,t,rate,0,true,true);
      lock=t+220;Som.giant(1,1,{pace:rate});updateForge();
      suggestion=Festa.partner(game,x,y);
      if(suggestion){
        hintSet=new Set(suggestion.ids);suggestion.expires=t+8650;
        sky('Arraste para ativar o '+suggestion.duo+'!');
      }else sky('Toque na coroa para limpar a cor');
      read(skyText);return;
    }
    if(!exchange&&anchor&&Math.abs(x-anchor.x)+Math.abs(y-anchor.y)===1){
      exchange={tx:x,ty:y};x=anchor.x;y=anchor.y;
    }
    if(!exchange&&!p.big&&p.k!==5){
      const drop=anchor?.x===x&&anchor?.y===y;
      anchor=drop?null:{x,y};suggestion=hover=null;
      hintSet=new Set(drop?[]:[p.id]);Som.ui();
      sky(drop?'Alinhe 3 ou mais para estourar':'Toque no vizinho para trocar');
      read(skyText);return
    }
    const steps=exchange?game.swap(x,y,exchange.tx,exchange.ty):game.play(x,y);
    hover=anchor=null;hintSet.clear();formed.clear();bad=suggestion=null;
    if(!steps?.length){
      bad={id:p.id,time:performance.now()};Som.invalid();
      sky('Alinhe 3 iguais · Jogada preservada');read(skyText);return;
    }
    const had=Festa.ready(game);
    const badges=recordMove(steps[0],steps);
    const rate=speed();
    cloud={steps,rate,badges,grip:exchange?.path?exchange:null,acquired:!had&&Festa.ready(game)};
    busy=true;lastActive=performance.now();
    advanceCloud(0)
  }
  function advanceCloud(i){
    const {steps,rate}=cloud;
    if(i===steps.length){settleCloud();return}
    const m=steps[i],t=performance.now(),before={};
    const view=cloud.view=Object.assign(Object.create(game),{cols:m.afterCols,mission:m.mission,score:m.score});
    m.beforeCols.forEach(col=>col.forEach((p,y)=>before[p.id]={...p,y}));
    m.cascade=true;
    const grip=i===0?cloud.grip:null;
    const timing=Ritmo.plan(m,view,before,active.world,grip?.path?.q);
    const delay=reduced?0:rate*timing.delay;
    motion={...timing,t,rate,duo:m.duo,colors:m.colors,sweep:m.sweep,bombs:m.bombs,items:m.items,swap:m.swap,grip};
    const made=m.created.length?'bomb':m.giants.length?'crown':'';
    const n=m.items.length,b=m.bombs.length;
    const dir=m.swap&&(m.swap.tx>m.swap.x?'right':m.swap.tx<m.swap.x?'left':m.swap.ty>m.swap.y?'up':'down');
    if(i)Som.fall(i,n,{pace:rate,made,delay:0});
    else if(m.duo||b){
      const steps=[...new Set(m.bombs.map(p=>Math.min(4,p.d)))];
      const fx={size:n,tune:[0,-.48,.39,-.16][bombTake++%4],front:rate*Ritmo.front/1000,steps,pace:rate,dir,delay:delay/1000,amount:b};
      if(m.duo)Som.duo(m.duo,bombSound,fx);
      else Som.explode(b,bombSound,fx)
    }else if(m.sweep!=null)Som.sweep(m.sweep,n,{pace:rate,dir,delay:delay/1000});
    else{
      Som.switchPop(n,game.combo,{dir,made:!!m.fresh,double:m.groups.length>1,delay:delay/1000});
      if(m.giants.length)Som.giant(1,1,{delay:delay/1000,pace:rate})
    }
    $('#skyLine').classList.toggle('rush',i>0);
    sky(i?'Cascata '+i+'   ·   +'+m.bonus+' de bônus':
      m.duo?Duplas.kinds[m.duo].name+'   ·   +150 de bônus':
      made==='crown'?'Você criou um monstrão!':made==='bomb'?'Mauzão criado!':
      b?'Explosão em cruz!':m.sweep!=null?'Cor limpa!':
      m.groups.length>1?'Combinação dupla!':n+' monstrinhos juntos!');
    if(!reduced&&i)$('#skyLine').animate([{scale:.91},{scale:1.03,offset:.42},{scale:1}],{duration:450*rate});
    if(n)effects(m,m.items[0].x,m.items[0].y,t+delay,rate);
    refresh(view,motion);draw(t);
    cloudTimer=setTimeout(()=>advanceCloud(i+1),reduced?285:Math.ceil((timing.end+(steps.length>1?95:0))*rate));
  }
  function settleCloud(){
    if(!cloud)return;
    clearTimeout(cloudTimer);
    const {badges,steps,acquired}=cloud;
    const depth=steps.length-1,done=stageStars>0||game.turn>=active.moves;
    cloud=motion=null;busy=!!done;
    $('#skyLine').classList.remove('rush');
    if(!done){
      sky(acquired?'Coroa pronta! Toque em Dar coroa':
        steps.at(-1).rescue?'Mauzão extra para abrir caminho':
        depth?'+'+fmt(steps.reduce((sum,m)=>sum+m.points,0))+' pontos  ·  '+depth+(depth===1?' cascata':' cascatas'):
        steps[0].giants.length?'Toque na coroa para limpar a cor':
        steps[0].created.length?'Toque no Mauzão para explodir':
        'Alinhe 3 ou mais para estourar');
    }else sky(stageStars?'Objetivos concluídos!':'Fim das jogadas');
    refresh();draw(performance.now());
    read(skyText+'. '+$('#targets').getAttribute('aria-label')+'. '+Rota.attempts(active.moves-game.turn)+' restantes.');
    award(badges,270);
    if(done)finishTimer=setTimeout(finishMoves,430)
  }
  function finishMoves(){
    if(!bonus?.total||reduced){busy=false;endRound();return}
    clearNotice();toast();motion=null;floating=[];
    finale={t:performance.now(),rate:speed()};
    Som.finale(bonus.left,bonus.loot.length,{pace:finale.rate});
    finishTimer=setTimeout(finishFinale,1520*finale.rate)
  }
  function finishFinale(){
    if(!finale)return;
    clearTimeout(finishTimer);finale=null;busy=false;
    Luzes.placar(game.score,true);draw(performance.now());
    endRound()
  }
  function rainHelp(){
    const rule=(icon,text)=>'<div class="rule">'+Rota.pic(icon)+'<p>'+text+'</p></div>';
    dialog('help','Cascatas',
      rule('switch','<b>Alinhe 3 ou mais</b> na horizontal ou vertical. Arraste ou toque em dois vizinhos. Uma troca sem combinação não gasta jogada.')+
      rule('falls','Cada nova combinação que surge na queda é uma <b>cascata</b>. Ela estoura sozinha e soma de 25 a 125 pontos extras.')+
      rule('crown','Alinhe <b>4</b> para criar uma coroa. Com <b>2 cascatas</b>, você também pode dar uma coroa a um monstrinho comum uma vez por fase.')+
      rule('bomb','Alinhe <b>5 ou mais</b> ou cruze duas linhas para criar um Mauzão. Toque para explodir ou arraste para escolher o centro da explosão.')+
      rule('partners','Toque na coroa para limpar a cor. Troque dois especiais para ativar uma <b>dupla</b>.')+
      rule('bulb','A lâmpada sugere uma troca ou um poder sem gastar jogada.')+
      btn('Entendi','go',true))
  }
  function effects(m,x,y,t,rate){
    Luzes.punch(m,x,y,t,rate,game.combo,!!active);
    if(!reduced){
      for(let cell of m.items){
        const center=motion.fusion.get(cell.p.id);
        if(center&&center!==cell)continue;
        let start=t+rate*(center?222:Ritmo.offset(m,cell.d));
        let px=cell.x*100+50,py=850-cell.y*100;
        let color=center?'#ffe357':cell.p.ice?'#c5ffff':cell.p.star?'#ffdc33':Arte.fair[cell.p.k];
        pulses.push({px,py,start,color,rate});
        const crack=m.bombs.length&&cell.p.k!==5;
        const count=center?12:crack?6:m.items.length>7?4:6;
        for(let i=0;i<count;i++){
          let a=Math.PI*2*(i+Math.random()*.7)/count,v=(center?120:66)+Math.random()*113;
          if(crack&&i%2===0){
            const life=(495+Math.random()*125)*rate;
            particles.push({chip:true,px,py,start:start+23*rate,vx:Math.cos(a)*(68+Math.random()*60),vy:Math.sin(a)*74-95,
              life,r:12+Math.random()*6,color,roll:a,spin:(Math.random()-.5)*13,land:.49+Math.random()*.16});
            continue;
          }
          particles.push({px,py,start,vx:Math.cos(a)*v,vy:Math.sin(a)*v-52,life:(430+Math.random()*240)*rate,r:4+Math.random()*8,color:i%3?color:'#fffbd1',star:i%4===0})
        }
        if(cell.p.k===5)beams.push({px,py,start,rate,diagonal:m.duo==='supernova'&&cell.d===0})
      }
    }
    floating.push({tag:m.depth?'Cascata '+m.depth:m.duo?Duplas.kinds[m.duo].name:game.combo>=3?'Combo '+game.combo:null,x:cut(x*100+50,166,534),y:cut(832-y*100,218,820),t:t+rate*(m.sweep!=null?225:90),rate,text:'+'+fmt(m.points),size:m.bombs.length||m.fresh||m.sweep!=null?55:42});
  }
  function star(x,y,r,a){
    c.beginPath();
    for(let i=0;i<8;i++){let b=a+i*Math.PI/4,f=(i%2?.34:1)*r;c.lineTo(x+f*Math.cos(b),y+f*Math.sin(b))}c.closePath();c.fill();
  }
  function monster(p,pose,x=0,y=0,size=100){
    const sprites=p.big?Arte.giants:Arte.atlas;
    size*=p.big?1.19:p.k===5?1:.955;
    c.drawImage(sprites[p.k][pose],x-size/2,y-size/2,size,size)
  }
  // A luz sai da coroa e alcança cada alvo no instante do estouro.
  function colorWave(m,time){
    if(time<0||time>450)return;
    const first=m.items[0];
    c.save();c.lineCap='round';
    for(const {x,y,d,p} of m.items){
      if(!d||m.duo==='cometa'&&p.k!==m.sweep)continue;
      const origin=m.duo==='eclipse'&&p.k!==m.sweep?m.items[1]:first;
      const ox=origin.x*100+50,oy=850-origin.y*100;
      const u=time/Ritmo.waveTime(d);
      if(u>=1.23)continue;
      const dx=(x-origin.x)*100,dy=(origin.y-y)*100;
      const bend=27*(x%2?-1:1)/Math.hypot(dx,dy);
      const point=a=>[ox+a*dx+Math.sin(a*Math.PI)*dy*bend,oy+a*dy-Math.sin(a*Math.PI)*dx*bend];
      const end=point(cut(u)),middle=point(cut(u-.135)),tail=point(cut(u-.27));
      c.globalAlpha=cut((1.23-u)*4);
      c.beginPath();c.moveTo(...tail);c.quadraticCurveTo(...middle,...end);
      c.strokeStyle=Arte.fair[p.k];c.lineWidth=10;c.stroke();
      c.strokeStyle='#fffbe8';c.lineWidth=4;c.stroke();
      c.fillStyle='#fff';star(...end,13,u*3);
    }
    c.restore();
  }
  // O pavio permanece aceso até o toque. Não há contagem regressiva.
  function fuseSparks(t,hot){
    const flicker=.55+.25*Math.sin(t/69)+.2*Math.sin(t/37);
    c.fillStyle='rgba(255,106,9,'+(.12+.23*flicker)+')';
    c.beginPath();c.arc(15,-39,(hot?16:10)+4*flicker,0,Math.PI*2);c.fill();
    c.fillStyle='#ffe35e';star(15,-39,(hot?12:6)+6*flicker,t/135);
    c.fillStyle='#fffce0';star(15,-39,4+4*flicker,-t/183);
    for(let i=0;i<3;i++){
      const f=((t+137*i)%411)/411;
      const dx=i===0?-17:i===1?8:21;
      const x=15+f*dx,y=-39-(i===1?23:12)*f+6*f*f;
      c.fillStyle=i===2?'#ff9b32':'#ffea6a';
      star(x,y,3.6*(1-f),f*3);
    }
  }
  function marked(p){
    if(p.ice){
      c.save();
      c.beginPath();c.roundRect(-46,-46,92,92,17);
      c.fillStyle='#80e9ff35';c.fill();c.strokeStyle='#216aca';c.lineWidth=8;c.stroke();
      c.strokeStyle='#c0fdff';c.lineWidth=5;c.stroke();
      c.lineJoin='round';c.lineCap='round';c.fillStyle='#74eaffb8';
      c.beginPath();c.moveTo(-43,32);c.lineTo(-32,19);c.lineTo(-17,35);c.lineTo(5,23);c.lineTo(17,33);c.lineTo(42,16);
      c.lineTo(38,42);c.lineTo(-38,42);c.closePath();c.fill();
      c.beginPath();c.moveTo(-35,-18);c.lineTo(-18,-36);c.moveTo(-23,-18);c.lineTo(-14,-27);
      c.strokeStyle='#fff';c.lineWidth=4;c.stroke();
      c.translate(29,-27);c.fillStyle='#268cde';c.beginPath();c.arc(0,0,17,0,7);c.fill();c.lineWidth=3.5;
      for(let j=0;j<6;j++){c.rotate(Math.PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,-13);c.stroke()}c.restore()
    }
    if(p.star){
      c.save();c.translate(27,-27);c.rotate(.2);c.lineJoin='round';
      c.beginPath();
      for(let i=0;i<10;i++){
        const a=i*Math.PI/5-Math.PI/2, r=i%2?11:22;
        c.lineTo(Math.cos(a)*r,Math.sin(a)*r)
      }
      c.closePath();c.strokeStyle='#6f2c40';c.lineWidth=8;c.stroke();
      c.strokeStyle='#fff5da';c.lineWidth=3;c.stroke();c.fillStyle='#ffdc26';c.fill();
      c.fillStyle='#fff';star(-4,-5,5,.1);c.restore()
    }
  }
  // A dica aponta uma jogada e nunca a executa.
  function drawGuide(s,t){
    const pulse=reduced?.5:.5+.5*Math.sin(t/385);
    c.save();c.lineCap='round';c.lineJoin='round';
    const stroke=(outer,inner)=>{
      c.lineWidth=outer;c.strokeStyle='#331456';c.stroke();
      c.lineWidth=inner;c.strokeStyle='#ffe765';c.stroke();
    };
    const box=(x,y,active)=>{
      c.beginPath();c.roundRect(100*x+2,802-100*y,96,96,22);
      stroke(10,active?7:4);
    };
    box(s.x,s.y,s.anchor?.id!==game.at(s.x,s.y)?.id);
    const x=s.x*100+50,y=850-s.y*100;
    if(s.tx!=null){
      box(s.tx,s.ty,s.anchor?.id!==game.at(s.tx,s.ty)?.id);
      const reverse=s.anchor?.id===game.at(s.tx,s.ty)?.id;
      c.translate(x+50*(s.tx-s.x),y+50*(s.y-s.ty));
      c.rotate(Math.atan2(s.y-s.ty,s.tx-s.x)+(reverse?Math.PI:0));
      c.translate(pulse*13-6,0);
      c.beginPath();c.moveTo(-26,0);c.lineTo(24,0);
      c.moveTo(6,-17);c.lineTo(24,0);c.lineTo(6,17);stroke(20,11);
    }else{
      c.beginPath();c.arc(x,y,45+pulse*9,0,Math.PI*2);stroke(9,5)
    }
    c.restore();
  }
  function draw(t){
    c.clearRect(0,0,700,900);
    const boardView=cloud?.view||game;
    if(motion&&!reduced)Luzes.wave(c,motion,(t-motion.t)/motion.rate-motion.delay);
    let mt=motion?(t-motion.t)/motion.rate:Infinity,rest=t-lastActive;
    if(motion?.pendingRow&&mt>=motion.boardEnd){
      motion.pendingRow=false;
      updateQueue();
    }
    if(motion&&(mt>=motion.end||reduced))motion=null;
    if(tapSwap&&t>=tapSwap.expires)clearTapSwap();
    if(suggestion?.expires&&t>=suggestion.expires){
      suggestion=null;hintSet.clear();
      if(active?.cascade)sky('Alinhe 3 ou mais para estourar');
    }
    if(!active&&!demo&&!hover&&!drag&&!busy&&!screen&&rest>8500&&!hintSet.size){
      let best;
      game.each((p,x,y)=>{
        let a=game.find(x,y);
        if((a.sweep!=null||a.bombs.length||a.items.length>=2)&&(!best||a.items.length>best.items.length))best=a;
      });
      if(best)hintSet=new Set(best.items.map(t=>t.p.id));
    }
    if(game.height===9){
      game.cols.forEach((col,x)=>{if(col.length===9){
        c.fillStyle='rgba(255,60,106,'+(reduced?.23:.16+.075*Math.sin(t/382))+')';
        c.fillRect(x*100,0,100,102);
      }});
    }
    if(active?.rescue)Ninhos.paint(c,game,motion,t,mt,drag?.moved?drag.preview:hover?.m,reduced);
    // Os grupos ganham um contorno contínuo de luz.
    const showPick=suggestion&&!motion&&!drag&&!recoil;
    const glow=anchor&&!drag?.moved?hintSet:drag?.moved?(drag.previewIds||new Set()):showPick?hintSet:hover?.ok?hover.ids:!demo&&t>=formedFrom&&t-formedFrom<2100?formed:hintSet;
    let slide=null;
    if(drag?.moved&&!forging){
      Deslize.follow(drag,t,reduced);
      slide=Deslize.layout(drag,null,0,reduced);
    }else if(motion?.swap&&!reduced&&mt<motion.delay){
      const u=cut(mt/motion.delay);
      // Saída direta ao soltar, ou aceleração gradual para dois toques.
      const q=motion.grip?.lift?1-(1-u)**2:Ritmo.ease(u);
      slide=Deslize.layout(motion.grip,motion.swap,q,false);
    }else if(recoil){
      const u=cut((t-recoil.t)/recoil.duration);
      if(u===1)recoil=null;
      else slide=Deslize.layout(recoil.grip,null,1-(1-u)**3,false);
    }
    if(tapSwap||drag?.moved&&!forging){
      const frame=(x,y,color)=>{
        c.strokeStyle=color;c.lineWidth=6;c.beginPath();c.roundRect(x*100+4,804-y*100,92,92,18);c.stroke();
      };
      if(tapSwap){
        frame(tapSwap.x,tapSwap.y,'#ffeb65');
        for(const target of tapSwap.targets)frame(target.x,target.y,'#78ffe6');
      }else{
        frame(drag.x,drag.y,drag.valid?'#ffeb65':'#c3a4ff');
        if(drag.valid)frame(drag.tx,drag.ty,'#78ffe6');
      }
    }
    const flash=reduced?.72:.56+.18*Math.sin(t/402);
    boardView.each((p,x,y)=>{
      let selected=glow.has(p.id),h=hover?.ok&&selected;
      if(selected){
        c.fillStyle=drag?.moved?'#ffdc6bbd':h?'rgba(255,251,196,.96)':'rgba(98,229,255,'+flash+')';
        c.beginPath();c.roundRect(x*100,800-y*100,100,100,19);c.fill();
      }
    });
    function drawPiece(p,x,y){
      if(slide?.ids.has(p.id))return;
      let u=x*100+50,v=850-y*100;
      let selected=glow.has(p.id),hot=selected&&hover?.ok;
      let life=(t*.74+p.id*913.8)%5480;
      let blink=!reduced&&life<118;
      const idle=!reduced&&!motion&&!hot&&life>2060&&life<2560;
      let sx=1,sy=1,angle=0,wink=false;
      if(!reduced){
        if(motion){
          const path=motion.paths.get(p.id);
          const pos=Ritmo.position(motion,p.id,x,y,mt);
          u=50+100*pos.x;v=850-100*(pos.y-pos.arc);
          if(pos.y>9.1||pos.y<=-1)return;
          if(path.spawn){
            wink=p.k===5&&mt-motion.delay>245&&mt-motion.delay<608;
            const a=Math.max(0,mt-motion.delay-(path.spawn.p.big?166:38));
            sx=sy=Math.max(.01,1-Math.exp(-a/132)*Math.cos(a/75));
          }
          if(path.affected&&mt<motion.powerAt){
            if(path.old!==p)p=path.old;
            else if(path.root&&y===0)return;
            else if(p.ice)p={...p,ice:false};
          }
          if(motion.newWave&&mt<motion.waveAt&&(p.star||p.ice)){
            p={...p,ice:path.origin?.ice,star:path.origin?.star};
          }
          sy*=1-.056*pos.land;sx*=1+.042*pos.land;v+=2.7*pos.land;
        }
        if(p.id===bad?.id&&t-bad.time<245){u+=Math.sin((t-bad.time)/24)*5*(1-(t-bad.time)/245)}
        if(selected){
          let swell=hot?.045:.026*flash;
          sy+=swell;sx+=swell;
          if(!hot)v-=2.5*flash;
        }else if(!motion){
          let rise=.011*Math.sin(t/506+p.id*1.83);
          sy+=rise;sx-=rise*.32;v-=rise*38
        }
        if(idle){
          const wave=Math.sin((life-2060)*Math.PI/500);
          if(p.k===0)v-=6*wave*wave;
          if(p.k===1){angle=-.074*wave;sy-=.033*wave}
          if(p.k===2){sx+=.032*wave;sy+=.024*wave}
          if(p.k===3)u+=1.24*wave*Math.sin(life/43);
          if(p.k===4)angle=.117*wave;
        }
        if(p.k===5){
          const tick=t*.67+p.id*271;
          angle=.054*Math.sin(tick/263);v-=1.6*Math.sin(tick/208);
          if(waitingForBomb){
            const pulse=1.025+.04*Math.sin(tick/152);
            sx*=pulse;sy*=pulse;
          }
          if(idle){
            // Duas risadinhas, sem interromper o controle da peça.
            const chuckle=Math.sin((life-2060)*Math.PI/250)**2;
            sx*=1-.035*chuckle;sy*=1+.062*chuckle;v-=3*chuckle
          }
          if(y===8)v+=4;
        }
      }
      if(p.big){
        if(x===0)u+=6;if(x===6)u-=6;
        if(y===8||active?.cascade&&y===7)v+=10;if(y===0)v-=7;
        // Coroas lado a lado ficam legíveis sem cobrir a gema da vizinha.
        if(boardView.at(x-1,y)?.big||boardView.at(x+1,y)?.big)sx*=.89;
        if(boardView.at(x,y-1)?.big||boardView.at(x,y+1)?.big)sy*=.88;
      }
      c.save();c.translate(u,v);c.rotate(angle);c.scale(sx,sy);
      if(p.big){
        Luzes.crown(c,t,p.id);
        c.fillStyle='rgba(255,207,57,'+(.21+.21*flash)+')';
        c.beginPath();c.roundRect(-51,-45,102,98,27);c.fill();
      }
      monster(p,(hot&&hover.x===x&&hover.y===y)?2:wink?3:blink?1:idle?3:0);
      if(p.big){
        c.fillStyle='#fff5a3';star(-39,-25,6+flash*6,.2);
        c.fillStyle='#fff';star(36,21,11-flash*6,-.13)
      }
      if(p.star||p.ice)marked(p);
      if(p.clock)Pista.seal(c);
      if(p.k===5&&!reduced)fuseSparks(t*.67+p.id*271,hot);
      c.restore();
    }
    const giants=[];
    boardView.each((p,x,y)=>{if(p.big)giants.push([p,x,y]);else drawPiece(p,x,y)});
    for(const piece of giants)drawPiece(...piece);
    if(drag?.preview?.items.length){
      c.save();
      c.strokeStyle='#ffeb8d';c.lineWidth=5;
      for(const {x,y} of drag.preview.items){
        c.beginPath();c.roundRect(100*x+3,803-100*y,94,94,21);c.stroke();
      }
      c.restore();
    }
    if(!motion&&!drag&&!recoil&&!busy){
      if(showPick)drawGuide(suggestion,t);
      else game.each((p,x,y)=>{
        if(p.k!==5&&!p.big)return;
        for(const [dx,dy] of [[1,0],[0,1]]){
          const q=game.at(x+dx,y+dy);
          if(!q||!q.big&&q.k!==5)continue;
          const px=50+x*100+50*dx,py=850-y*100-50*dy;
          c.fillStyle='#783877';star(px,py,16,0);
          c.fillStyle='#fff1a3';star(px,py,10+flash*4,0);
          c.fillStyle='#fff';star(px,py,6,0);
        }
      });
    }
    if(slide){
      const paint=({p,x,y,size,lift=0})=>{
        c.save();c.translate(x*100+50,850-y*100);
        if(p.big){
          // Mesmas margens da coroa em repouso, inclusive nas bordas.
          const ceiling=active?.cascade?7:8;
          c.translate(6*(cut(1-x)-cut(x-5)),10*cut(y-ceiling+1)-7*cut(1-y));
          Luzes.crown(c,t,p.id);
        }
        if(lift&&!reduced){
          c.shadowColor='rgba(14,4,40,'+.5*lift+')';c.shadowBlur=9;c.shadowOffsetY=5*lift;
        }
        monster(p,lift>.4?2:0,0,0,size);
        if(p.star||p.ice){c.scale(size/100,size/100);marked(p)}
        if(p.clock){c.scale(size/100,size/100);Pista.seal(c)}
        c.restore();
      };
      for(const p of slide.under)paint(p);
      paint(slide.top);
    }
    if(motion&&!reduced){
      for(let {p,x,y,d} of motion.items){
        if(slide?.ids.has(p.id))continue;
        const dest=motion.fusion.get(p.id);
        if(dest){
          const u=cut((mt-motion.delay)/Ritmo.fusionTime);
          if(u===1)continue;
          const a=u*u*(3-2*u);
          c.globalAlpha=1-u*u;
          monster(p,u>.08?2:0,50+100*(x+(dest.x-x)*a),850-100*(y+(dest.y-y)*a),100-48*a);
          c.globalAlpha=1;
          continue;
        }
        const offset=Ritmo.offset(motion,d);
        const k=cut((mt-motion.delay-offset)/Ritmo.popTime(motion,p));
        if(k===1)continue;
        const size=100*(1+.275*Math.sin(k*Math.PI)-k*k);
        c.globalAlpha=1-k*k;
        if(k===0&&(p.ice||p.star||p.clock)){
          c.save();c.translate(x*100+50,850-y*100);
          monster(p,0);if(p.clock)Pista.seal(c);else marked(p);c.restore();
        }else monster(p,mt<motion.delay+offset?0:2,50+x*100,850-y*100,size)
      }c.globalAlpha=1;
      if(motion.sweep!=null)colorWave(motion,mt-motion.delay)
    }
    beams=beams.filter(b=>{
      let k=(t-b.start)/(360*b.rate);if(k>1)return false;if(k<0)return true;
      c.globalAlpha=1-k;
      for(let [v,f] of [[75,'#ff7159'],[51,'#ffda3c'],[30,'#fffde6']]){
        c.fillStyle=f;let w=v*(1-k);c.fillRect(0,b.py-w/2,700,w);c.fillRect(b.px-w/2,0,w,900);
        if(b.diagonal){
          c.save();c.translate(b.px,b.py);c.rotate(Math.PI/4);
          c.fillRect(-1200,-w*.32,2400,w*.64);c.fillRect(-w*.32,-1200,w*.64,2400);c.restore()
        }
      }c.globalAlpha=1;return true
    });
    pulses=pulses.filter(b=>{
      let k=(t-b.start)/(380*b.rate);if(k>1)return false;if(k<0)return true;
      c.globalAlpha=(1-k)*.81;
      c.strokeStyle=b.color;c.lineWidth=(1-k)*9;c.beginPath();c.arc(b.px,b.py,30+49*k,0,Math.PI*2);c.stroke();c.globalAlpha=1;return true
    });
    particles=particles.filter(a=>{
      let k=(t-a.start)/a.life;if(k>1)return false;if(k<0)return true;
      if(a.chip){
        const u=k/a.land, v=(k-a.land)/(1-a.land);
        const x=a.px+a.vx*k*(1.67-.72*k);
        const y=a.py+(k<a.land ? a.vy*u+(54-a.vy)*u*u : 54-68*v*(1-v));
        const r=a.r*(1-.55*k)*cut((1-k)*4);
        c.save();
        c.translate(x,y);c.rotate(a.roll+a.spin*k);
        c.scale(r,r*(.56+.44*Math.abs(Math.cos(k*7+a.roll))));
        c.globalAlpha=cut((1-k)*3.8);c.lineJoin='round';
        c.beginPath();c.moveTo(-.96,-.34);c.lineTo(-.44,-.96);c.lineTo(.89,-.52);
        c.lineTo(.45,.71);c.lineTo(-.57,.86);c.closePath();
        c.strokeStyle='#271046';c.lineWidth=.29;c.stroke();c.fillStyle=a.color;c.fill();
        c.beginPath();c.moveTo(-.56,.85);c.lineTo(-.19,.37);c.lineTo(.89,-.52);c.lineTo(.45,.71);c.closePath();
        c.fillStyle='#36145f59';c.fill();
        c.beginPath();c.moveTo(-.72,-.31);c.lineTo(-.4,-.7);c.lineTo(.32,-.48);c.closePath();
        c.fillStyle='#fffec8';c.fill();c.restore();return true
      }
      let x=a.px+a.vx*(k-k*k*.38),y=a.py+a.vy*k+86*k*k,r=a.r*(1-k*k);
      c.globalAlpha=1-k**3;c.fillStyle=a.color;
      if(a.star)star(x,y,r*1.55,k*2);
      else{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
      return true
    });c.globalAlpha=1;
    floating=floating.filter(f=>{
      let k=(t-f.t)/(1130*f.rate);if(k>=1)return false;if(k<0)return true;
      c.save();c.translate(f.x,f.y-(reduced?0:85*(1-(1-k)**2)));
      c.font='900 '+f.size+'px Nunito, sans-serif';c.lineJoin='round';c.textAlign='center';c.lineWidth=11;
      let s=reduced?1:1+.13*Math.sin(cut(k*4)*Math.PI);c.scale(s,s);
      c.globalAlpha=cut((1-k)*4);c.strokeStyle='#2d104d';c.fillStyle=f.size>50?'#ffe74c':'#fff';
      if(f.size>50||f.tag){
        const paint=c.createLinearGradient(0,-f.size,0,2);
        paint.addColorStop(0,'#fff');paint.addColorStop(.44,'#fffaa0');paint.addColorStop(.54,'#ffed45');paint.addColorStop(1,'#ffae17');
        c.fillStyle=paint;c.lineWidth=14;c.strokeStyle='#3a0a51';c.strokeText(f.text,0,4);
        c.lineWidth=7;c.strokeStyle='#c64520';c.strokeText(f.text,0,4);
        c.lineWidth=3;c.strokeStyle='#fffcb4';
      }
      c.strokeText(f.text,0,0);c.fillText(f.text,0,0);
      if(f.tag){
        c.font='900 39px Nunito, sans-serif';c.fillStyle='#8afff1';c.strokeStyle='#2d104d';c.lineWidth=9;
        c.strokeText(f.tag,0,-f.size-3);c.fillText(f.tag,0,-f.size-3)
      }
      c.restore();return true
    });
    Luzes.paint(t);
    if(finale)Festa.show(c,bonus,(t-finale.t)/finale.rate,star);
    if(keys&&!busy){c.lineWidth=6;c.strokeStyle='#fff';c.beginPath();c.roundRect(cursor[0]*100+4,804-cursor[1]*100,92,92,20);c.stroke()}
  }
  function loop(t){
    if(race&&!race.over&&!screen&&!busy&&!document.hidden)tickClock(t);
    const sliding=drag||recoil||(motion?.swap&&t-motion.t<motion.delay*motion.rate);
    const interval=motion||finale||particles.length||bad&&t-bad.time<250?11:reduced?120:31;
    if(!screen&&!document.hidden&&(sliding||t-lastFrame>=interval)){
      lastFrame=t;draw(t)
    }
    requestAnimationFrame(loop)
  }
  // Pausa e duelo separam a partida individual sem apagar seu progresso.
  const btn=(label,action,primary=false)=>'<button class="btn '+(primary?'main':'')+'" type="button" data-act="'+action+'">'+label+'</button>';
  function dialog(type,title,body){
    if(!holdClock())return;
    clearFilm();clearTapSwap();cancelDrag();
    if(!screen)focusBack=document.activeElement;
    Luzes.reset();toast();screen=type;
    window.SidekinGame?.menu(false);
    $('#inicio').inert=true;
    if(['extras','badges','pairs','rain','races','album','week'].includes(type))Som.scene(type);
    Som.pause(type==='theater'||type==='ending'||hub.hidden&&$('#inicio').hidden);clearNotice();hub.inert=true;
    $('#modal').dataset.view=type;
    $('#modal').innerHTML='<h2 id="heading">'+title+'</h2>'+body;
    Rota.art($('#modal'));Album.paint();
    $('#scrim').hidden=false;$('#game').inert=true;
    $('#modal').scrollTop=0;
    $('#modal button')?.focus({preventScroll:true});
    reportResult(type);
  }
  function closeDialog(){
    clearFilm();
    if(!$('#inicio').hidden){inicio();return}
    if(!hub.hidden){mapScreen();return}
    screen='';if(race&&!race.over)race.resume(performance.now(),lock);Som.pause(false);$('#game').inert=false;$('#scrim').hidden=true;
    if(focusBack)focusBack.focus({preventScroll:true});
    focusBack=null;lastActive=performance.now();
  }
  function help(){
    if(busy||screen)return;
    if(active?.cascade){rainHelp();return}
    dialog('help','Como jogar',
      (race?'<p class="nestRule">O tempo só corre enquanto você pode jogar. '+(active.sprint?'Some pontos até o fim.':'Cada relógio estourado dá 3 segundos a mais.')+'</p>':'')+
      (active?.rescue?'<p class="nestRule">'+nestRule(active)+'</p>':'')+
      '<div class="rule"><canvas width="205" height="180"></canvas><p>Toque em <b>2 ou mais</b> vizinhos da mesma cor para estourar.</p></div>'+
      '<div class="rule"><svg><use href="#switch"/></svg><p><b>Arraste</b> para trocar com um vizinho. Com <b>3 ou mais</b> iguais, o grupo estoura sozinho. Para trocar dois isolados, toque em um e depois no vizinho marcado.</p></div>'+
      '<div class="rule"><canvas width="180" height="180"></canvas><p>Junte <b>exatamente 4</b> e toque no <b>monstrão</b> de coroa para limpar a cor inteira.</p></div>'+
      '<div class="rule"><canvas width="180" height="180"></canvas><p>Junte <b>5 ou mais</b> e surge o <b>Mauzão</b>. Toque nele para explodir a linha e a coluna.</p></div>'+
      '<div class="rule"><svg><use href="#bulb"/></svg><p>A <b>lâmpada</b> marca uma jogada. Se aparecer um número, ela dá pistas até você jogar essa quantidade de vezes. Cada nova onda libera a marcação.</p></div>'+
      '<div class="rule"><canvas class="pairHelp" data-pic="partners" width="180" height="180"></canvas><p><b>Troque dois especiais</b> para ganhar 150 pontos extras. Duas coroas limpam duas cores. Se forem iguais, a segunda é a outra cor mais comum.</p></div>'+
      '<div class="rule"><canvas data-pic="supernova" width="180" height="180"></canvas><p>Coroa com Mauzão limpa uma cor e explode em cruz. Dois Mauzões também acertam as diagonais.</p></div>'+
      '<div class="rule"><svg><use href="#up"/></svg><p>Novas filas sobem. Se uma peça <b>passar da linha rosa</b>, a partida acaba.</p></div>'+
      '<p><b>+100</b> por Mauzão extra na explosão!</p>'+
      '<div class="humores">'+Arte.moods.map(mood=>'<div><canvas width="148" height="148"></canvas>'+mood+'</div>').join('')+'</div>'+btn('Entendi','go',true));
    let el=document.querySelectorAll('.rule canvas');
    const ex=el[0].getContext('2d');ex.drawImage(Arte.atlas[0][0],0,36,101,101);ex.drawImage(Arte.atlas[0][2],102,36,101,101);
    el[1].getContext('2d').drawImage(Arte.giants[0][0],0,0,180,180);
    el[2].getContext('2d').drawImage(Arte.atlas[5][0],0,0,180,180);
    document.querySelectorAll('.humores canvas').forEach((el,i)=>el.getContext('2d').drawImage(Arte.atlas[i][0],0,0,148,148));
  }
  function pause(){
    if(cloud)settleCloud();
    if(screen||busy)return;
    if(race){
      if(!tickClock())return;
      dialog('pause','Corrida pausada','<p>'+active.name+' · <b>'+Tempo.clockText(game.clock.left)+'</b></p>'+
        mixer()+btn('Continuar','go',true)+btn('Recomeçar','restartStage')+btn('Outras corridas','races')+toMapButton());return
    }
    if(active){
      dialog('pause',Rota.label(active)+(active.waves?' · Onda '+(game.wave+1)+'/3':''),'<p>'+active.name+' · <b>'+Rota.attempts(active.moves-game.turn)+'</b></p>'+
        mixer()+btn('Continuar','go',true)+btn('Recomeçar','restartStage')+toMapButton());return
    }
    dialog('pause',duel?'Duelo pausado':'Pausa',
      '<p>'+(duel?'Jogador '+duel.player:'Nível '+game.level)+' · <b>'+fmt(game.score)+' pontos</b></p>'+
      mixer()+btn('Continuar','go',true)+(duel?btn('Sair do duelo','exitCheck'):(game.turn?btn('Compartilhar placar','share'):'')+btn('Recomeçar','restartCheck')));
  }
  function offer(fromMap=false){
    if(screen&&!fromMap||busy)return;
    if(duel){exitCheck();return}
    dialog('offer','Duelo local',
      '<p>Dois jogadores, um celular. Cada um tem <b>20 jogadas</b> no mesmo tabuleiro inicial.</p>'+
      '<p>Jogue primeiro e passe o celular. Quem fizer mais pontos vence!</p>'+
      (game.turn?'<p>Sua partida individual fica pausada.</p>':'')+btn('Começar duelo','begin',true)+btn('Voltar','go'));
  }
  function exitCheck(){
    const from=screen;
    dialog('confirm','Sair do duelo?','<p>O duelo atual será encerrado.</p>'+btn('Continuar duelo',from==='pass'?'backPass':'go',true)+btn('Sair','exit'));
  }
  function beginDuel(){
    duel={seed:seed(),player:1};game=new Partida(duel.seed);demo=false;
    resetPlay();toast('Jogador 1  ·  Sua vez!',1200)
  }
  function newGame(){
    save('game',null);
    startBest=best;save('start',startBest);
    game=new Partida(seed());duel=null;demo=false;
    medals=[];Som.scene('classic');closeDialog();resetVisuals();
  }
  function endRound(){
    if(active){stageEnd();return}
    if(duel){
      const over=game.ended?'<p>A pilha passou do topo.</p>':'';
      if(duel.player===1){
        duel.first=game.score;
        Som.level();
        dialog('pass','Passe o celular',over+'<p>O jogador 1 fez <b>'+fmt(game.score)+' pontos</b>.</p><p>Agora é a vez do <b>jogador 2</b> no mesmo tabuleiro.</p>'+btn('Jogar como jogador 2','second',true)+btn('Sair do duelo','exitCheck'))
      }else{
        const a=duel.first,b=game.score;
        duelBest=Math.max(duelBest,a,b);save('duelBest',duelBest);if(a===b)Som.level();else Som.gameover(true);
        dialog('winner',a===b?'Empate!':'Jogador '+(a>b?'1':'2')+' venceu!',over+
          '<div class="scores"><div>Jogador 1<strong>'+fmt(a)+'</strong></div><div>Jogador 2<strong>'+fmt(b)+'</strong></div></div>'+
          medalText()+btn('Revanche','begin',true)+btn('Compartilhar placar','share')+btn('Voltar ao mapa','exit'));
      }
    }else{
      const won=game.score>startBest;
      Som.gameover(won);
      dialog('over',won?'Novo recorde!':'Fim de jogo',
        '<p>A pilha passou do topo.</p><div class="result">'+fmt(game.score)+'</div>'+
        '<p><b>Recorde '+fmt(best)+'</b> · Nível '+game.level+'</p>'+
        '<p>'+game.turn+' jogadas · '+game.removed+' monstrinhos<br>'+game.bombs+' '+(game.bombs===1?'Mauzão ativado':'Mauzões ativados')+'</p>'+
        medalText()+btn('Jogar de novo','again',true)+btn('Compartilhar placar','share')+toMapButton());
    }
  }
  function soundUI(){Som.unlock();Som.ui()}
  let card=null;
  function resultsCard(){
    const board=document.createElement('canvas');board.width=board.height=960;
    const pen=board.getContext('2d');
    let gradient=pen.createLinearGradient(0,0,120,960);
    gradient.addColorStop(0,'#170c55');gradient.addColorStop(.7,'#6136cc');gradient.addColorStop(1,'#9853ec');
    pen.fillStyle=gradient;pen.fillRect(0,0,960,960);
    for(let i=0;i<126;i++){
      pen.globalAlpha=.2+(i%6)*.09;pen.fillStyle=i%2?'#f6e3ff':'#b7cdff';
      pen.beginPath();pen.arc(7+(i*577)%950,9+(i*i*587)%942,i%5+1,0,Math.PI*2);pen.fill()
    }
    pen.globalAlpha=1;
    const logo=$('h1 img');
    if(logo.naturalWidth)pen.drawImage(logo,202,36,556,260);
    function line(str,y,size,color){
      pen.font='900 '+size+'px Nunito, sans-serif';pen.textAlign='center';pen.lineJoin='round';
      pen.lineWidth=size*.08;pen.strokeStyle='#291055';pen.strokeText(str,480,y,892);
      pen.fillStyle=color;pen.fillText(str,480,y,892);
    }
    let title=duel?(duel.first===game.score?'EMPATE':duel.first>game.score?'JOGADOR 1 VENCEU':'JOGADOR 2 VENCEU'):'FIZ  '+fmt(game.score)+'  PONTOS';
    if(active)title=Rota.label(active).toUpperCase()+' · '+active.name;
    line(title,408,88,'#ffe64e');
    line(race?(active.sprint?fmt(game.score)+' pontos em '+active.seconds+' s':'Concluí em '+Tempo.seconds(Tempo.elapsed(game))):active?stageStars+' '+(stageStars===1?'estrela':'estrelas')+' · '+Rota.attempts(game.turn):duel?fmt(duel.first)+'  ×  '+fmt(game.score):'Nível '+game.level+'   ·   '+game.turn+' jogadas',497,58,'#fff');
    const row=[1,2,5,0,3];
    for(let i=0;i<5;i++){
      pen.save();pen.translate(145+167*i,650+Math.abs(i-2)*12);pen.rotate(.11*(i-2));pen.drawImage(Arte.atlas[row[i]][i===1||i===3?2:0],-82,-82,164,164);pen.restore()
    }
    line(race?'Consegue bater meu recorde?':active?'Consegue tirar 3 estrelas?':duel?'Bora pra revanche?':'Consegue fazer mais?',853,68,'#fff');
    line('SIDEKIN LABS',920,28,'#ffea96');
    return board;
  }
  function sharePanel(){
    const previous=screen;
    let text=duel?'💥 Duelo no PLOC! '+fmt(duel.first)+' × '+fmt(game.score)+'. Bora pra revanche?':'💥 Fiz '+fmt(game.score)+' pontos no PLOC! em '+game.turn+' jogadas. Consegue fazer mais?';
    if(active)text='💥 '+Rota.label(active)+' · '+active.name+' no PLOC! Consegui '+stageStars+' '+(stageStars===1?'estrela':'estrelas')+' em '+Rota.attempts(game.turn)+'. Consegue tirar 3 estrelas?';
    if(race)text='⏱️ '+active.name+' no PLOC! '+(active.sprint?'Fiz '+fmt(game.score)+' pontos em '+active.seconds+' s.':'Completei em '+Tempo.seconds(Tempo.elapsed(game))+'.')+' Consegue superar?';
    text=SidekinIdioma.t(text);
    const current={previous,text,dom:$('#modal').innerHTML,url:'',file:null};
    card=current;
    dialog('share','Seu placar','<div id="card"></div>'+btn(navigator.share?'Compartilhar':'Copiar mensagem','send',true)+btn('Salvar imagem','download')+btn('Voltar','backScore'));
    const picture=resultsCard();
    $('#card').append(picture);
    current.url=picture.toDataURL('image/png');
    picture.toBlob(blob=>{
      if(blob&&card===current&&typeof File!=='undefined')current.file=new File([blob],'Ploc-Placar.png',{type:'image/png'});
    },'image/png');
  }
  function backScore(){
    if(!card)return;
    screen=card.previous;$('#modal').dataset.view=screen;$('#modal').innerHTML=card.dom;Rota.art($('#modal'));Album.paint();card=null;$('#modal').scrollTop=0;
    if(screen==='pause')$('.mixer').outerHTML=mixer();
    $('#modal button')?.focus({preventScroll:true});
  }
  async function share(){
    if(!card)return;
    const {file,text}=card;
    if(navigator.share){
      try{
        const data={title:'PLOC!',text};
        if(file&&navigator.canShare?.({files:[file]}))data.files=[file];
        await navigator.share(data);return
      }catch(e){if(e.name==='AbortError')return}
    }
    if(screen!=='share')return;
    try{
      await navigator.clipboard.writeText(text);
      const b=$('[data-act="send"]');
      if(b)b.textContent='Mensagem copiada!';
    }catch{
      if(screen==='share'&&!$('#copy')){
        const el=document.createElement('textarea');el.id='copy';el.className='fit';el.rows=4;el.readOnly=true;el.value=text;el.setAttribute('aria-label','Copie seu placar');
        $('#modal').append(el);el.focus();el.select();
      }
    }
  }
  $('#modal').addEventListener('click',e=>{
    const selectedPace=e.target.closest('button')?.dataset.pace;
    if(selectedPace&&Object.hasOwn(Ritmo.modes,selectedPace)){
      pace=selectedPace;save('ritmo',pace);
      for(const b of document.querySelectorAll('[data-pace]'))b.setAttribute('aria-pressed',String(b.dataset.pace===pace));
      soundUI();return;
    }
    const tone=e.target.closest('button')?.dataset.tone;
    if(tone){
      bombSound=tone;save('bombToneV6',tone);
      for(const b of document.querySelectorAll('[data-tone]'))b.setAttribute('aria-pressed',String(b.dataset.tone===tone));
      if(!mix.soundOff){Som.unlock();Som.preview(tone)}
      return;
    }
    const sample=e.target.closest('button')?.dataset.listen;
    if(sample){
      Som.unlock();
      Som.preview(sample==='boom'?bombSound:sample);
      return;
    }
    const pet=e.target.closest('button')?.dataset.pet;
    if(pet!=null){soundUI();showAlbum(Number(pet));return}
    const raceId=e.target.closest('button')?.dataset.race;
    if(raceId){soundUI();brief(byId[raceId]);return}
    const rain=e.target.closest('button')?.dataset.rain;
    if(rain){
      soundUI();
      const d=byId[rain];
      if(checkpoint(d)||rain==='c1')startMission(d);else brief(d);
      return
    }
    const pair=e.target.closest('button')?.dataset.pair;
    if(pair){
      soundUI();startMission(byId[pair]);return
    }
    const key=e.target.closest('button')?.dataset.mission;
    if(key){
      soundUI();
      const d=key.startsWith('d')?today():byId[key];
      if(d)brief(d);return;
    }
    const action=e.target.closest('button')?.dataset.act;
    if(!action)return;
    soundUI();
    if(/^wear[0-9]$/.test(action)){
      const i=Number(action.slice(4));choosePet(i);
      if(screen==='album')showAlbum(i);
      else{const button=e.target.closest('button');button.disabled=true;button.textContent='Em uso'}
      return
    }
    if(/^lang-(pt|en|es)$/.test(action)){SidekinIdioma.escolher(action.slice(5));mostraIdioma();closeDialog();return}
    switch(action){
      case'go':closeDialog();break;
      case'album':showAlbum(screen==='ending'?(Jornada.progress(career.stars).perfect?9:8):undefined);break;
      case'watch':showParty();break;
      case'lastResult':stageEnd(true);break;
      case'week':showWeek();break;
      case'playWeek':{const d=byId[preferred()];if(checkpoint(d)||d.id===1)startMission(d);else{mapScreen(d.id);brief(d)}break}
      case'improve':seekStars();break;
      case'launch':startMission(pending);break;
      case'races':showRaces();break;
      case'nextRace':{const d=Tempo.list[Tempo.list.indexOf(active)+1];if(d){mapScreen();brief(d)}break}
      case'restartStage':
        if(!game.turn){startMission(active,true);break}
        dialog('confirm','Recomeçar?','<p>Você volta ao início desta missão. Estrelas e conquistas ficam salvas.</p>'+btn('Continuar','go',true)+btn('Recomeçar','retry'));break;
      case'retry':startMission(active,true);break;
      case'nextStage':{const next=Rota.next(active);if(!next)return;mapScreen(next.id);brief(next);break}
      case'toMap':if(!$('#inicio').hidden){inicio();break}mapScreen(active&&stageStars&&Rota.campaign(active)?Rota.next(active)?.id||active.id:selected);break;
      case'extrasHome':mapScreen();showExtras();break;
      case'pairs':showPairs();break;
      case'rain':showRain();break;
      case'rainHome':mapScreen();showRain();break;
      case'nextRain':{const next=Chuva.list[Number(active.id.slice(1))];if(next){mapScreen();brief(next)}break}
      case'pairsHome':mapScreen();showPairs();break;
      case'achieved':mapScreen();showBadges();break;
      case'extras':showExtras();break;
      case'rules':closeDialog();help();break;
      case'again':newGame();break;
      case'restartCheck':
        if(!game.turn){newGame();break}
        dialog('confirm','Recomeçar?','<p>Você perde a partida atual. Seu recorde fica salvo.</p>'+btn('Continuar partida','go',true)+btn('Recomeçar','again'));break;
      case'begin':beginDuel();break;
      case'second':duel.player=2;game=new Partida(duel.seed);closeDialog();resetVisuals();toast('Jogador 2  ·  Sua vez!',1200);break;
      case'exitCheck':exitCheck();break;
      case'backPass':endRound();break;
      case'exit':mapScreen();break;
      case'share':sharePanel();break;
      case'send':share();break;
      case'backScore':backScore();break;
      case'download':{
        const link=document.createElement('a');
        link.download='Ploc-Placar.png';link.href=card.url;link.click();break
      }
    }
  });
  $('#scrim').addEventListener('click',e=>{if(e.target===$('#scrim')&&['help','offer','pause'].includes(screen))closeDialog()});
  function suggest(){
    if(screen||busy||game.ended||drag)return;
    if(training()){
      refresh();Som.ui();return;
    }
    clearTapSwap();
    const delay=Jornada.wait(active,game,career);
    if(delay){
      const tip=Jornada.clue(active,game,Fases);
      soundUI();toast(tip,2800);read(tip+'. Marcação em '+Rota.attempts(delay));return
    }
    const pick=active?.rescue?Resgate.hint(game):active?.cascade?Chuva.choose(game,active):Dica.choose(game,active?.sprint?{...active,targets:{score:1e7}}:active);
    anchor=null;forging=false;if(active?.cascade)updateForge();
    if(!pick)return;
    if(active&&Jornada.step(active,game,career)>1){
      Jornada.guided(game);
      if(game.turn&&slots[active.id]){slots[active.id]=game;storeRuns()}
    }
    soundUI();lastActive=performance.now();hover=null;formed.clear();
    suggestion={...pick,expires:Math.max(lastActive,lock)+7400};
    hintSet=new Set(pick.ids);
    $('#hint').hidden=true;$('#finger').setAttribute('hidden','');
    if(active?.cascade)sky(pick.text);else toast(pick.text,4150);
    const place=(x,y)=>'coluna '+(x+1)+', fila '+(y+1);
    read(pick.text+'. '+place(pick.x,pick.y)+(pick.tx!=null?' até '+place(pick.tx,pick.ty):''));
  }
  $('#suggest').onclick=suggest;
  $('#how').onclick=()=>{soundUI();help()};
  $('#stop').onclick=()=>{soundUI();pause()};
  $('#duel').onclick=()=>{soundUI();offer()};
  for(const k of ['music','sound']){
    $('#'+k).onclick=()=>{
      mix[k+'Off']=!mix[k+'Off'];applyMix(true);Som.unlock();
      if(k==='sound'&&!mix.soundOff)Som.ui()
    }
  }
  $('#modal').addEventListener('input',e=>{
    const input=e.target,k=input.dataset.channel;
    if(k==='echo'){
      mix.echo=Number(input.value);
      input.previousElementSibling.textContent=mix.echo+'%';
      applyMix(true);Som.unlock();return;
    }
    if(k!=='music'&&k!=='sound')return;
    const v=Number(input.value);
    if(v>0)mix[k]=v;
    mix[k+'Off']=v===0;
    input.previousElementSibling.textContent=v+'%';
    applyMix(true);Som.unlock();
    if(k==='music')Som.pause(false);
    if(k==='sound')document.querySelectorAll('[data-listen],#vol-echo').forEach(b=>b.disabled=!v);
  });
  $('#modal').addEventListener('change',e=>{
    if(e.target.dataset.channel==='sound')Som.preview('swap');
    if(e.target.dataset.channel==='echo'&&!mix.soundOff)Som.preview(bombSound)
  });
  function cell(e,r=canvas.getBoundingClientRect()){
    return [Math.floor((e.clientX-r.left)*7/r.width),8-Math.floor((e.clientY-r.top)*9/r.height)];
  }
  function cancelDrag(restore=false){
    const g=drag;
    recoil=restore&&g?.lift&&!reduced?
      {grip:g,t:performance.now(),duration:Math.round(150*speed())}:null;
    drag=null;hover=null;field.classList.remove('dragging','showOutcome');$('#outcome').hidden=true;
    if(g&&canvas.hasPointerCapture(g.pointer))canvas.releasePointerCapture(g.pointer);
    canvas.style.cursor='';
  }
  function track(e){
    const g=drag,started=g.moved;
    // Em telas rápidas o navegador pode juntar várias amostras num evento.
    for(const point of e.getCoalescedEvents?.()||[])Deslize.track(g,point,game);
    Deslize.track(g,e,game);
    if(!g.moved||g.forging)return;
    if(!started){clearTapSwap();field.classList.add('dragging');hover=null}
    const preview=g.valid?g.path.match:null;
    if(g.preview===preview)return;
    g.preview=preview;
    g.previewIds=preview?new Set(preview.items.map(item=>item.p.id)):null;
    const caption=$('#outcome');
    const safe=active?.rescue&&preview?Resgate.forecast(game,preview).home.length:0;
    caption.textContent=safe?(safe===1?'1 filhote a salvo!':safe+' filhotes a salvo!'):Duplas.preview(g);
    caption.hidden=!preview;
    caption.classList.toggle('power',!!preview?.duo);
    caption.classList.toggle('below',Math.max(g.y,g.ty)>=7);
    field.classList.toggle('showOutcome',!!preview);
  }
  canvas.addEventListener('pointerdown',e=>{
    if(finale&&e.isPrimary){finishFinale();return}
    if(e.button!==0||!e.isPrimary||screen||drag||busy||game.ended||performance.now()<lock)return;
    e.preventDefault();keys=false;document.activeElement?.blur();Som.unlock();
    const box=canvas.getBoundingClientRect(),[x,y]=cell(e,box);
    if(!game.at(x,y)){clearTapSwap();return}
    recoil=bad=null;
    drag=Deslize.start(game,x,y,e,box,training()?Duplas.guidance(game):null,forging);
    canvas.setPointerCapture(e.pointerId);mark(x,y);lastActive=performance.now();
  });
  canvas.addEventListener('pointermove',e=>{
    if(drag){
      if(e.pointerId===drag.pointer)track(e);
      return;
    }
    if(e.pointerType!=='mouse'||screen||busy||performance.now()<lock)return;
    keys=false;let [x,y]=cell(e);
    if(hover?.x!==x||hover?.y!==y)mark(x,y);
    canvas.style.cursor=hover?.ok?'pointer':hover?'grab':'default';
  });
  canvas.addEventListener('pointerup',e=>{
    if(!drag||e.pointerId!==drag.pointer)return;
    track(e);const g=drag;
    cancelDrag(!g.valid);
    if(screen||busy||game.at(g.x,g.y)!==g.a)return;
    if(!g.inside&&!g.valid)return;
    if(!g.moved){select(g.x,g.y);return}
    if(g.forging){sky('Toque em um monstrinho sem marca');return}
    if(g.valid){select(g.x,g.y,g);return}
    if(!g.attempt)return;
    if(g.guide){read(g.guide.text);return}
    Som.invalid();
    if(active?.cascade){anchor=suggestion=null;hintSet.clear();sky('Alinhe 3 iguais · Jogada preservada');read(skyText);return}
    if(!demo)toast(g.path.b?.k===g.a.k?'Escolha cores diferentes':'Arraste só até o vizinho',1000);
  });
  ['pointercancel','lostpointercapture'].forEach(evt=>canvas.addEventListener(evt,e=>{
    if(drag?.pointer===e.pointerId)cancelDrag(true);
  }));
  window.addEventListener('blur',()=>{
    cancelDrag();
    if(race&&game.turn&&!screen&&!busy)pause()
  });
  window.addEventListener('pagehide',()=>{if(race&&!screen&&!busy)pause()});
  canvas.addEventListener('pointerleave',()=>{if(!keys&&!drag)hover=null});
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('blur',()=>{keys=false;hover=null});
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(screen==='inicio'){
      if(e.key==='Enter'&&document.activeElement?.tagName!=='BUTTON'&&!e.repeat){e.preventDefault();$('#partir').click()}
      return;
    }
    if(screen==='map'){
      if(e.key==='Escape'){inicio();return}
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();changeWorld(e.key==='ArrowRight'?1:-1)
      }
      return
    }
    if(screen){
      if(e.key==='Escape'&&screen==='ending')stageEnd(true);
      else if(e.key==='Escape'&&screen==='theater')showAlbum();
      else if(e.key==='Escape'&&['album','week','privacy','lang'].includes(screen))closeDialog();
      else if(e.key==='Escape'&&screen==='share')backScore();
      else if(e.key==='Escape'&&screen==='brief'&&pending?.timed)showRaces();
      else if(e.key==='Escape'&&screen==='brief'&&pending&&!Rota.campaign(pending))pending.cascade?showRain():Rota.mode(pending)==='pair'?showPairs():showExtras();
      else if(e.key==='Escape'&&['help','pause','offer','objectives','badges','extras','brief','pairs','rain','races'].includes(screen))closeDialog();
      if(e.key==='Tab'){
        const tabs=[...$('#modal').querySelectorAll('button:not(:disabled),input:not(:disabled),textarea')];
        if(e.shiftKey&&document.activeElement===tabs[0]){tabs[tabs.length-1].focus();e.preventDefault()}
        else if(!e.shiftKey&&document.activeElement===tabs[tabs.length-1]){tabs[0].focus();e.preventDefault()}
      }
      return
    }
    if(finale){if(['Enter','Escape',' '].includes(e.key)){e.preventDefault();finishFinale()}return}
    if(e.key==='Escape'&&tapSwap){clearTapSwap();return}
    if(e.key==='Escape'&&forging){toggleCrown();return}
    if(e.key==='Escape'||e.key==='p'||e.key==='P'){pause();return}
    if(e.key.toLowerCase()==='d'&&!e.repeat){suggest();return}
    if(e.key==='?'||e.key==='h'){help();return}
    const point={ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
    if(point){
      e.preventDefault();canvas.focus({preventScroll:true});keys=true;
      if(drag||busy)return;
      if(e.shiftKey&&!forging){
        const [x,y]=cursor,tx=x+point[0],ty=y+point[1];
        if(performance.now()<lock)return;
        if(game.canSwap(x,y,tx,ty)){
          select(x,y,{tx,ty});cursor=[tx,Math.min(8,ty+Number(motion?.rise))];
        }else{Som.unlock();Som.invalid();read('Escolha um vizinho de outra cor.')}
        return;
      }
      cursor[0]=cut(cursor[0]+point[0],0,6);cursor[1]=cut(cursor[1]+point[1],0,active?.cascade?7:8);
      mark(...cursor);
      const p=game.at(...cursor);
      read((p?.clock?'Relógio, mais três segundos. ':'')+'Coluna '+(cursor[0]+1)+', fila '+(cursor[1]+1)+', '+(p?LABELS[p.k]+(p.k===5?'':' '+Arte.moods[p.k])+(p.big?', monstrão, limpa a cor':'')+(p.star?', com estrela':p.ice?', com gelo':'')+(hover?.ok?', grupo de '+hover.ids.size:''):'vazio'));
    }
    if((e.key===' '||e.key==='Enter')&&document.activeElement?.tagName!=='BUTTON'&&!e.repeat&&!drag){
      e.preventDefault();keys=true;select(...cursor)
    }
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelDrag();if(cloud)settleCloud();if(game.turn&&!busy&&!screen)pause();if(screen)Som.pause(true)}
    else if(!hub.hidden||!$('#inicio').hidden){Som.pause(false);letMusicPlay()}
  });
  window.addEventListener('resize',()=>{cancelDrag();resize()});
  if('ResizeObserver' in window)new ResizeObserver(resize).observe(canvas);
  applyMix();refresh();resize();inicio();
  if(!mix.musicOff)letMusicPlay();
  requestAnimationFrame(loop);
})();
