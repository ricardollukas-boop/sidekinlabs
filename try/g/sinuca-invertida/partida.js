'use strict';
(() => {
  const {W,H,P,r,limit,cor,nome,tone}=Mesa;

  const ui={};document.querySelectorAll('[id]').forEach(el=>ui[el.id]=el);
  const g=ui.motion.getContext('2d',{alpha:false,desynchronized:true,willReadFrequently:true});
  const base=document.createElement('canvas');
  const format=n=>n.toLocaleString('pt-BR');
  // Uma aba antiga não deve gravar sua cópia sobre um progresso mais novo.
  const prefix='sinuca.1.', saveKeys=['circuito','recorde','clube'], saved=new Map();
  let issue='';
  function saveAlert(reason){
    if(issue==='stale'||issue==='blocked'||issue===reason)return;
    issue=reason;
    ui.saveWarning.hidden=false;
    ui.saveReload.hidden=reason!=='stale';
    ui.saveMessage.textContent=reason==='stale'?
      'O progresso mudou em outra aba. Esta partida não será salva.':
      'Não foi possível salvar neste dispositivo. Você pode perder o progresso ao sair.';
  }
  const read=k=>{
    try{
      const key=prefix+k, value=localStorage.getItem(key);
      if(saveKeys.includes(k)&&!saved.has(key))saved.set(key,value);
      return value;
    }catch{saveAlert('blocked');return null}
  };
  function currentSave(){
    if(issue==='stale'||issue==='blocked')return false;
    try{
      for(const [key,value] of saved){
        if(localStorage.getItem(key)!==value){saveAlert('stale');return false}
      }
    }catch{saveAlert('blocked');return false}
    return true;
  }
  const write=(k,value)=>{
    const key=prefix+k,s=String(value);
    if((saveKeys.includes(k)||k==='novidade')&&!currentSave())return;
    try{
      localStorage.setItem(key,s);
      if(saveKeys.includes(k))saved.set(key,s);
    }catch{saveAlert('space')}
  };
  ui.saveReload.onclick=()=>location.reload();
  let best=Number(read('recorde'))||0, muted=read('mudo')==='1', oldBest=best;
  let state='menu',previous='menu',world, frameReq=0, last=0, debt=0, elapse=0;
  let keyL=false,keyR=false, pointer=-1, grab=0, delay=0, warn=0, intro=0;
  let matches=0,mode='career',daily=null,opening=true,downAt=0,live=false;
  let earned=[],stageWin='',outcome='',clockLeft=60,clockSec=-1;
  let chosenExtra='',sessionDay=null;
  let data={};try{data=JSON.parse(read('circuito'))||{}}catch{}
  const career=new Missoes.Campaign(data);
  let campaign=career;
  function practice(id){
    const checkpoint=career.serialize();
    checkpoint.finished+=id-career.current.id;
    checkpoint.progress=checkpoint.seen=0;
    return new Missoes.Campaign(checkpoint,true);
  }
  const pad=n=>String(n).padStart(2,'0');
  const icon=id=>'<svg class="ic"><use href="#'+id+'"/></svg>';
  const {group,rooms,profile}=Missoes;
  const club=Clube.open({read,write},career,best),sala=Sala(ui,club,career,icon,sfx);
  best=club.stats.records.career;
  const highScore=()=>mode==='training'?0:mode==='daily'?club.bestOn(sessionDay.key):club.stats.records[mode];
  function collect(list){
    if(!list.length)return;
    earned.push(...list);
    write('novidade','1');
  }
  function startRun(){
    if(!opening)return;
    opening=false;ui.prompt.hidden=true;ui.guide.hidden=ui.game.offsetHeight-ui.table.offsetHeight<79;
    if(!live&&mode!=='training'){
      live=true;collect(club.start(mode,sessionDay?.key));
    }
    last=performance.now();debt=0;
    if(!frameReq)frameReq=requestAnimationFrame(run);
  }
  function finishRun(success){
    if(live){collect(club.finish(mode,world,success));live=false}
  }
  function trophies(){
    ui.earned.hidden=!earned.length;
    ui.earned.innerHTML=earned.map(a=>'<div>'+icon('medalIcon')+'<span>'+a.title+(a.reward?'<small>Em Estilo · '+a.reward+'</small>':'')+'</span></div>').join('');
  }
  const feltColor=room=>'rgb('+room.cloth.join(',')+')';
  function helpNow(){
    const m=campaign.current;
    if(world&&state!=='menu'&&m.kind==='gold'&&world.bonus)
      return 'A dourada volta após mais '+world.bonus+(world.bonus===1?' colorida.':' coloridas.');
    return campaign.tip;
  }
  function detail(){
    const m=campaign.current;
    ui.nowName.textContent=mode==='daily'?'Desafio diário':mode==='clock'?'Contra o tempo':(mode==='training'?'Treino ':'Missão ')+pad(m.id)+'/36';
    ui.nowValue.textContent=mode==='clock'?Math.ceil(clockLeft-1e-8)+' s':campaign.counter+' · +'+format(m.prize);
    ui.nowTitle.textContent=m.label;
    ui.nowHelp.textContent=helpNow();
    ui.pace.textContent='Combo '+world.combo+'  ·  '+(world.second?'Duas bolas 8':'2ª bola 8 após '+campaign.tuning.black+' coloridas');
  }
  function list(){
    ui.round.textContent='Circuito '+(campaign.round+1)+' · '+(campaign.current.id-1)+' de 36 concluídas';
    ui.tables.replaceChildren();
    for(const room of rooms){
      const btn=document.createElement('button');
      const done=room.id<campaign.room.id;
      btn.innerHTML=done?icon('check'):String(room.id+1);
      btn.classList.toggle('here',room===campaign.room);
      btn.setAttribute('aria-label','Mesa '+(room.id+1)+' · '+room.name+(done?', concluída':room===campaign.room?', atual':''));
      btn.style.setProperty('--felt',feltColor(room));
      btn.onclick=()=>{sfx();selectRoom(room)};
      ui.tables.appendChild(btn);
    }
    selectRoom(campaign.room);
  }
  function selectRoom(room,selection){
    const n=room.id,first=n*group,activeRoom=campaign.room.id;
    const settings=profile(campaign.finished-(campaign.current.id-1)+first);
    for(const [i,b] of Array.from(ui.tables.children).entries())b.setAttribute('aria-pressed',String(i===n));
    ui.steps.style.setProperty('--felt',feltColor(room));
    ui.steps.style.setProperty('--accent',room.jewel);
    ui.selName.textContent=(n+1)+' · '+room.name;
    ui.selDetail.textContent=n<activeRoom?'Concluída':n===activeRoom?'Mesa atual':'Após a missão '+pad(first);
    ui.tableTip.textContent='2ª bola 8 após '+settings.black+' coloridas · '+(settings.rank>=36?'Ritmo máximo':'Ritmo '+(n+1)+'/6');
    const preview=previous==='menu';
    const chosen=selection||(activeRoom===n?campaign.current.id:first+1);
    ui.train.hidden=!preview;
    ui.train.innerHTML=icon('alvo')+'Treinar missão '+pad(chosen);
    ui.train.onclick=()=>{sfx();startMode('training',chosen)};
    ui.routeNote.textContent=preview?'Toque na missão que quer treinar. O treino não muda seu recorde nem o progresso.':n===5?'Ao vencer a última mesa, o próximo circuito começa com novas cores e ritmo máximo.':'A velocidade sobe a cada missão. Toque na meta para ver os detalhes.';
    ui.steps.replaceChildren();
    for(const m of campaign.track.slice(first,first+group)){
      const el=document.createElement('li'),btn=document.createElement('button');
      const done=m.id<campaign.current.id,current=m.id===campaign.current.id;
      const expanded=preview?chosen===m.id:current;
      el.className=(expanded?'active ':'')+(done?'done':'');
      btn.innerHTML='<span class="num">'+(done?icon('check'):pad(m.id))+'</span><span class="details">'+m.label+
        '<small></small></span><span class="reward">+'+format(m.prize)+'</span>';
      const desc=btn.querySelector('small');
      desc.textContent=current?campaign.counter+' · '+(previous==='menu'?campaign.tip:helpNow()):m.help;
      desc.hidden=!expanded;
      btn.setAttribute('aria-expanded',String(expanded));
      btn.onclick=()=>{
        sfx();if(preview){if(!expanded)selectRoom(room,m.id);return}
        desc.hidden=!desc.hidden;btn.setAttribute('aria-expanded',String(!desc.hidden));
        if(!desc.hidden){
          if(el.offsetTop+el.offsetHeight>ui.steps.scrollTop+ui.steps.clientHeight)ui.steps.scrollTop=el.offsetTop+el.offsetHeight-ui.steps.clientHeight+4;
          if(el.offsetTop<ui.steps.scrollTop)ui.steps.scrollTop=el.offsetTop;
        }
      };
      el.appendChild(btn);
      ui.steps.appendChild(el);
    }
    const active=ui.steps.querySelector('.active');
    ui.steps.scrollTop=active?Math.max(0,active.offsetTop+active.offsetHeight-ui.steps.clientHeight+6):0;
  }
  let flying=[],bits=[],texts=[], flash=0, failure=0, ready=false, loading=null, failed=false;
  const fxLow=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dt=1/120;
  function initSounds(){
    for(const button of [ui.sound,ui.pauseSound]){
      button.querySelector('use').setAttribute('href',muted?'#mudo':'#som');
      button.setAttribute('aria-label',muted?'Ligar som':'Desligar som');
    }
  }
  initSounds();if(muted)Som.mute(true);
  function sfx(){Som.init();Som.tap()}
  ui.sound.onclick=ui.pauseSound.onclick=()=>{muted=!muted;write('mudo',muted?'1':'0');Som.mute(muted);initSounds();if(!muted)sfx()};
  for(let i=0;i<24;i++){
    const particle=document.createElement('i');
    particle.style.cssText='left:'+(52+Math.random()*38)+'%;top:'+(36+Math.random()*22)+'%;animation-delay:-'+(Math.random()*4)+'s;animation-duration:'+(2.4+Math.random()*2.8)+'s';
    ui.sparks.appendChild(particle);
  }
  function cancelLoad(){
    if(!loading)return;
    loading=null;ui.actionName.textContent='JOGAR';ui.start.disabled=false;
  }
  Arte.init(ui.felt).then(()=>{
    ready=true;sala.ready();
    if(loading){
      const {next,id}=loading;cancelLoad();startMode(next,id);
    }
  }).catch(e=>{
    console.error(e);cancelLoad();failed=true;ui.actionName.textContent='RECARREGAR';ui.start.disabled=false;
    ui.start.setAttribute('aria-label','Recarregar o jogo');
  });
  function record(){
    ui.record.hidden=!best&&!issue;
    ui.awardsBtn.classList.toggle('fresh',read('novidade')==='1');
    ui.dailyMark.hidden=!club.daily().done;
    ui.careerTag.textContent='Campeonato · '+(career.current.id===36?'Final':pad(career.current.id)+'/36');
    ui.start.setAttribute('aria-label',failed?'Recarregar o jogo':'Jogar campeonato · Missão '+career.current.id+' de 36');
    ui.record.querySelector('span').textContent=issue==='stale'?'Outra aba em uso':issue?'Falha ao salvar':'Recorde  '+format(best);
    if(issue==='stale'){
      ui.actionName.textContent='ATUALIZAR';ui.careerTag.hidden=true;
      ui.start.setAttribute('aria-label','Recarregar o progresso da outra aba');
    }
  }
  record();
  window.SidekinGame?.menu(true);
  // O painel do trilho sempre indica o próximo acerto possível. Recados de
  // pontuação e avisos têm espaço independente junto ao placar.
  let cue=null,clockTag=-1,themeId=-1,fade=0;
  const prior=document.createElement('canvas');
  const swatches=['#ffb72d','#ffce18','#216eef','#f61926','#b033e0','#ff7416','#00b66c'];
  function chip(n,extra=''){
    return '<i class="mini '+extra+'" style="--ink:'+swatches[n]+'"></i>';
  }
  function pictogram(v){
    const k=v.icon;
    if(k==='color')return chip(v.marks[0]);
    if(k==='gold')return chip(0,'gold');
    if(k==='eight')return '<i class="mini dark"><b>8</b></i>';
    if(k==='solid')return chip(2);
    if(k==='stripe'||k==='stripeCenter')return chip(3,'striped');
    if(k==='double')return '<b>2×</b>';
    if(k==='even'||k==='odd')return '<i class="mini" style="--ink:'+swatches[k==='odd'?3:2]+'"><b>'+(k==='odd'?3:2)+'</b></i>';
    if(k==='pair'||k==='palette'||k==='colors'||k==='any'){
      const ns=k==='any'?[3,2,1]:v.marks.slice(0,3);
      return '<span class="set count'+ns.length+'">'+ns.map(n=>chip(n)).join('')+'</span>';
    }
    return icon(({clock:'clock',check:'check',center:'alvo',middle:'alvo',points:'crown',hit:'hitMark',bank:'bankMark',sides:'drag'})[k]||'sideMark');
  }
  function clockHUD(){
    const sec=Math.max(0,Math.ceil(campaign.remaining-1e-8));
    if(sec===clockTag||sec===0)return;
    clockTag=sec;
    ui.reward.textContent=sec+' s';
    ui.reward.setAttribute('aria-label',sec===1?'1 segundo restante':sec+' segundos restantes');
    ui.reward.className='timer'+(sec<=4?' urgent':'');
    ui.instruction.textContent=sec===1?'Resta 1 s':'Restam '+sec+' s';
    ui.info.classList.toggle('urgent',sec<=4);
    describeGoal();
  }
  function sprintHUD(){
    const sec=Math.max(0,Math.ceil(clockLeft-1e-8));
    if(sec===clockSec)return;
    clockSec=sec;
    ui.progress.textContent=sec+' s';
    ui.fill.style.width=(100*clockLeft/60)+'%';
    ui.info.classList.toggle('urgent',sec<=10);
    ui.challenge.setAttribute('aria-label','Contra o tempo. Restam '+sec+' segundos. Pausar');
  }
  function describeGoal(){
    if(mode==='clock')return;
    const m=campaign.current, action=campaign.training?'Pausar':'Pausar e ver missões';
    ui.challenge.setAttribute('aria-label',(mode==='daily'?'Desafio diário. ':'Missão '+m.id+' de 36. ')+m.label+'. '+campaign.counter+'. '+cue.main+'. '+cue.sub+'. '+action);
  }
  function aimHUD(change){
    const m=campaign.current,was=cue;
    cue=Objetivo.guia(campaign,world);
    ui.info.dataset.kind=cue.icon;
    ui.info.classList.toggle('fullText',SidekinIdioma.t(cue.main).length>16);
    ui.info.classList.toggle('fineText',SidekinIdioma.t(cue.sub).length>22);
    if(was?.main!==cue.main&&!fxLow&&change){
      ui.objective.animate?.([{transform:'translateY(-3px)'},{transform:'translateY(0)'}],{duration:220});
    }
    ui.medal.innerHTML=pictogram(cue);
    if(ui.objective.textContent!==SidekinIdioma.t(cue.main))ui.objective.textContent=cue.main;
    ui.instruction.textContent=cue.sub;
    ui.dot.hidden=cue.icon!=='colors';
    ui.dot.innerHTML=ui.dot.hidden?'':cue.marks.map(n=>chip(n)).join('');
    ui.progress.classList.toggle('wide',m.kind==='points');
    if(mode!=='clock'&&ui.progress.textContent!==campaign.counter.split('/').map(SidekinIdioma.t).join('/')){
      const [value,total]=campaign.counter.split('/');
      ui.progress.innerHTML='<strong>'+value+'</strong><span>/'+total+'</span>';
    }
    ui.reward.className=world.bonus?'double':'';
    ui.reward.textContent=world.bonus?'2× · '+world.bonus:'+'+format(m.prize)+' pts';
    ui.reward.setAttribute('aria-label',world.bonus?'Dobro por mais '+world.bonus+' jogadas':format(m.prize)+' pontos de bônus');
    ui.info.classList.remove('urgent');
    clockTag=-1;
    if(mode==='clock'){
      if(!world.bonus){
        const caught=world.count+world.goldCount;
        ui.reward.textContent=caught+' '+(caught===1?'bola':'bolas');
        ui.reward.setAttribute('aria-label',caught+' '+(caught===1?'bola':'bolas'));
      }
      clockSec=-1;sprintHUD();
    }else if(campaign.remaining)clockHUD();
    else describeGoal();
    if((change?.advanced||was?.main!==cue.main)&&!fxLow){
      const target=change?.prize?ui.info:ui.medal;
      if(target.animate){
        if(change?.prize)target.animate([{boxShadow:'inset 0 0 0 2px #ffdc8a,inset 0 0 50px #ffbc3555'},{boxShadow:'inset 0 0 0 1px #ffdc8900,inset 0 0 16px #ffbc3500'}],{duration:800});
        else target.animate([{transform:'scale(.87)'},{transform:'scale(1.08)'},{transform:'scale(1)'}],{duration:260});
      }
    }
  }
  function drawSurface(){
    const ctx=base.getContext('2d',{alpha:false,willReadFrequently:true});ctx.imageSmoothingQuality='high';
    ctx.drawImage(ui.felt,0,0,base.width,base.height);
  }
  function styleRoom(room){
    const stop=room.id;
    if(themeId===stop)return;
    const now=themeId>=0&&elapse>0&&base.width===ui.motion.width&&!fxLow;
    if(now){
      prior.width=base.width;prior.height=base.height;
      prior.getContext('2d',{alpha:false}).drawImage(base,0,0);
    }
    themeId=stop;
    document.documentElement.style.setProperty('--gem',room.jewel);
    document.documentElement.style.setProperty('--deep',feltColor(room));
    Arte.dress(ui.felt,room);
    drawSurface();fade=now?1:0;
    ui.tableNo.textContent='MESA '+(stop+1);
    ui.tableName.textContent=room.name;
    ui.tableBtn.setAttribute('aria-label','Mesa '+(stop+1)+' · '+room.name+'. Pausar e ver missões');
  }
  function hud(change){
    const m=campaign.current;
    styleRoom(campaign.room);
    ui.stars.innerHTML=Array.from({length:group},(_,i)=>'<i class="'+(i<(m.id-1)%group?'on':i===(m.id-1)%group?'current':'')+'"></i>').join('');
    ui.score.textContent=format(world.score);
    ui.best.textContent=mode==='training'?'Treino':format(highScore());
    ui.best.setAttribute('aria-label',mode==='training'?'Treino':'Recorde '+format(highScore()));
    ui.best.parentElement.querySelector('use').setAttribute('href',mode==='training'?'#alvo':'#crown');
    ui.score.classList.toggle('big',world.score>=100000);
    ui.best.classList.toggle('big',mode==='training'||highScore()>=100000);
    ui.missionTag.textContent=mode==='daily'?'Hoje':mode==='clock'?'60 s':m.id===36?'Final':pad(m.id)+'/36';
    ui.tableNo.textContent=mode==='daily'?'DIÁRIO':mode==='clock'?'TEMPO':mode==='training'?'TREINO':'MESA '+(campaign.room.id+1);
    ui.stars.hidden=mode==='clock'||mode==='daily';
    ui.tableBtn.setAttribute('aria-label',campaign.room.name+' · '+(mode==='career'?'Pausar e ver missões':'Pausar'));
    ui.streak.hidden=world.combo<2;
    ui.streak.innerHTML=icon('bolt')+'Combo '+world.combo;
    if(change?.comboBonus&&!fxLow)ui.streak.animate?.([{transform:'scale(1.12)'},{transform:'scale(1)'}],{duration:240});
    const title=Objetivo.titulo(m);
    if(ui.missionTitle.textContent!==SidekinIdioma.t(title)){
      ui.missionTitle.textContent=title;
      ui.missionTitle.classList.toggle('long',SidekinIdioma.t(title).length>22);
      if(change?.prize&&!fxLow){
        ui.challenge.animate?.([{filter:'brightness(1.24)'},{filter:'brightness(1)'}],{duration:650});
        ui.missionTitle.animate?.([{transform:'translateX(10px)'},{transform:'translateX(0)'}],{duration:290});
      }
    }
    ui.fill.style.width=(100*campaign.progress/m.total)+'%';
    aimHUD(change);
  }
  function fit(){
    if(!world||ui.game.hidden)return;
    const room=ui.game.offsetHeight-ui.table.offsetHeight;
    const w=Math.round(limit(ui.stage.clientWidth*Math.max(window.devicePixelRatio||1,1.25),480,W));
    if(ui.motion.width!==w||base.width!==w){
      ui.motion.width=w;ui.motion.height=Math.round(H*w/W);
      base.width=w;base.height=ui.motion.height;
      drawSurface();fade=0;
      g.setTransform(w/W,0,0,ui.motion.height/H,0,0);
      g.imageSmoothingQuality='low';
      if(state!=='play'||opening)paint(0);
    }
    ui.guide.hidden=room<79||opening;
    ui.table.style.transform=room<79?'':'translateY(-14px)';
  }
  window.addEventListener('resize',fit);
  function home(){
    finishRun(false);campaign.resetClock();campaign=career;mode='career';sessionDay=null;
    cancelLoad();
    ui.lounge.hidden=true;ui.lounge.replaceChildren();
    if(frameReq)cancelAnimationFrame(frameReq);
    frameReq=0;release();state='menu';ui.game.inert=ui.home.inert=false;ui.veil.hidden=true;ui.home.hidden=false;ui.game.hidden=true;
    ui.sound.hidden=false;record();window.SidekinGame?.menu(true);
  }
  function startMode(next,id){
    if(!currentSave()&&issue==='stale'){home();return}
    if(!ready){
      if(failed){location.reload();return}
      loading={next,id};ui.actionName.textContent='PREPARANDO…';ui.start.disabled=true;
      return;
    }
    mode=next;
    sessionDay=mode==='daily'?daily:null;
    campaign=mode==='career'?career:mode==='training'?practice(id):sala.extra(mode,sessionDay);
    begin();
  }
  function begin(){
    if(frameReq)cancelAnimationFrame(frameReq);
    frameReq=0;
    opening=true;live=false;outcome=stageWin='';clockLeft=60;clockSec=-1;earned=[];
    oldBest=highScore();
    ui.lounge.hidden=true;ui.lounge.replaceChildren();
    ui.game.dataset.mode=mode;
    ui.prompt.hidden=false;
    Arte.style(club.styles);themeId=-1;
    world=new Mesa.Game(event,Math.random,campaign);
    world.x=world.goal=Mesa.minX+44;
    if(matches++>0&&mode!=='daily'){
      for(const a of world.balls){
        if(!a.n)continue;
        const t=(Math.random()-.5)*.53;
        const vx=a.vx,vy=a.vy;
        a.vx=vx*Math.cos(t)-vy*Math.sin(t);
        a.vy=vx*Math.sin(t)+vy*Math.cos(t);
      }
    }
    ui.home.hidden=true;ui.game.inert=ui.home.inert=false;ui.veil.hidden=true;ui.sound.hidden=true;ui.game.hidden=false;
    release();flying=[];bits=[];texts=[];fade=0;flash=0;failure=0;debt=0;elapse=0;intro=0;warn=0;delay=.32;
    state='play';window.SidekinGame?.menu(false);
    ui.notice.hidden=true;ui.warning.hidden=true;
    ui.notice.classList.remove('win');hud();fit();paint(0);last=performance.now();
    if(document.hidden)pause();
  }
  const panels={daily:'DESAFIO DIÁRIO',clock:'CONTRA O TEMPO',looks:'SEU ESTILO',awards:'SALA DE TROFÉUS',stats:'ESTATÍSTICAS',lang:'IDIOMA'};
  const siglaIdioma=()=>{ui.idioma.firstChild.textContent=SidekinIdioma.codigo.toUpperCase()};
  function linguas(){
    ui.lounge.innerHTML='<div class="linguas">'+SidekinIdioma.linguas.map(k=>'<button translate="no" lang="'+k+'" aria-pressed="'+(k===SidekinIdioma.codigo)+'">'+SidekinIdioma.nomes[k]+'</button>').join('')+'</div>';
    for(const b of ui.lounge.querySelectorAll('button'))b.onclick=()=>{sfx();SidekinIdioma.escolher(b.lang);siglaIdioma();home()};
  }
  siglaIdioma();ui.idioma.onclick=()=>{sfx();showModal('lang')};
  function showModal(which){
    cancelLoad();
    window.SidekinGame?.menu(false);
    previous=state;state=which;ui.game.inert=ui.home.inert=true;
    ui.veil.hidden=false;
    const extra=!!panels[which],training=mode==='training';
    const reading=which==='rules'||which==='missions';
    const ending=which==='done',podium=which==='podium',paused=which==='pause';
    const winner=ending&&(outcome==='champion'||outcome==='daily');
    ui.modal.dataset.view=which;
    ui.modal.classList.toggle('victory',winner||podium);
    ui.lounge.hidden=!extra;ui.rules.hidden=which!=='rules';ui.circuit.hidden=which!=='missions';
    ui.result.hidden=!ending;ui.nowQuest.hidden=!(paused||(ending&&mode==='career'&&!winner));
    ui.listBtn.hidden=!(paused||ending)||winner||['daily','clock'].includes(mode);
    ui.infoBtn.hidden=!paused;ui.back.hidden=extra||reading;ui.closeBtn.hidden=ending||podium;
    ui.sound.hidden=true;ui.pauseSound.hidden=!paused;
    ui.ceremony.hidden=!(winner||podium);
    ui.earned.hidden=true;
    if(!ui.nowQuest.hidden)detail();
    ui.listBtn.innerHTML=icon('alvo')+(training?'Escolher outro treino':'Ver missões');
    if(extra){
      chosenExtra=which;
      ui.caption.textContent=panels[which];
      if(which==='looks')sala.looks(ready);
      else if(which==='stats')sala.stats(!issue);
      else if(which==='lang')linguas();
      else if(which==='awards'){sala.awards();write('novidade','0')}
      else{daily=club.daily();sala.shortGame(which,daily)}
      ui.primary.innerHTML=which==='daily'?icon('play')+(daily.done?'JOGAR DE NOVO':'JOGAR DESAFIO'):which==='clock'?icon('play')+'JOGAR 60 S':'VOLTAR AO MENU';
    }else if(paused){
      ui.caption.textContent=training?'TREINO EM PAUSA':'PAUSA';ui.primary.innerHTML=icon('play')+'CONTINUAR';
    }else if(reading){
      if(which==='missions')list();
      ui.caption.textContent=which==='rules'?'COMO JOGAR':'MISSÕES';
      ui.primary.innerHTML=previous==='menu'?icon('play')+(which==='missions'?'JOGAR CAMPEONATO':'JOGAR'):'ENTENDI';
    }else if(podium){
      const lastTable=stageWin==='final';
      ui.caption.textContent=lastTable?'GRANDE FINAL':'MESA VENCIDA';
      sala.ceremony(stageWin,career.room.id-(lastTable?0:1));
      trophies();
      ui.primary.innerHTML=icon('play')+(lastTable?'JOGAR A FINAL':'PRÓXIMA MESA');
    }else if(ending){
      ui.caption.textContent=({champion:'CAMPEÃO!',daily:'VITÓRIA!',clock:'TEMPO ESGOTADO',training:'TREINO CONCLUÍDO',lost:'A BOLA 8 CAIU'})[outcome];
      if(winner)sala.ceremony(outcome,5,career.round);
      ui.tally.textContent=format(world.score);
      ui.high.querySelector('use').setAttribute('href',training?'#alvo':'#crown');
      const label=training?'Treino · Missão '+pad(campaign.current.id):world.score>oldBest?(mode==='daily'?'Melhor do dia!':'Novo recorde!'):(mode==='daily'?'Melhor do dia  ':'Recorde  ')+format(highScore());
      ui.high.querySelector('span').textContent=training?label:sala.modeLabel[mode]+' · '+label;
      ui.total.textContent=world.count+world.goldCount;
      ui.targets.textContent=training?campaign.counter:world.maxCombo;
      ui.goalCount.textContent=training?'Progresso':'Maior combo';
      ui.primary.innerHTML=outcome==='champion'?icon('play')+'NOVO CIRCUITO':icon('repeat')+'JOGAR DE NOVO';
      trophies();
    }
    ui.modal.scrollTop=0;
    // A lista de missões também pode reabrir o placar da rodada já contada.
    if(previous==='play' && (ending||podium)){
      if(!document.hidden)requestAnimationFrame(()=>requestAnimationFrame(()=>{
        if(!document.hidden && (state===which))window.SidekinGame?.breakPoint('result');
      }));
    }
  }
  function resume(){
    Som.init();
    ui.game.inert=ui.home.inert=false;ui.veil.hidden=true;ui.sound.hidden=true;last=performance.now();state='play';
    if(opening)delay=.32;
    if(!opening&&!frameReq)frameReq=requestAnimationFrame(run);
  }
  function release(){keyL=keyR=false;pointer=-1;grab=0}
  function pause(){
    if(state!=='play'||world.lost||campaign.completed||world.intermission)return;
    cancelAnimationFrame(frameReq);frameReq=0;release();showModal('pause');
  }
  function close(){
    if(state==='rules'||state==='missions'){
      if(previous==='menu')home();else showModal(previous);
    }else if(state==='pause')resume();else if(state!=='podium')home();
  }
  ui.primary.onclick=()=>{
    sfx();
    if(panels[state]){
      if(chosenExtra==='daily'&&daily.key!==club.daily().key){showModal('daily');return}
      if(chosenExtra==='daily'||chosenExtra==='clock')startMode(chosenExtra);else home();
    }else if(state==='podium'){
      stageWin='';world.intermission=false;opening=true;ui.prompt.hidden=false;
      earned=[];intro=warn=0;ui.guide.hidden=true;world.goal=world.x;
      ui.notice.classList.remove('win');hud();resume();paint(0);
    }else if(state==='pause')resume();
    else if((state==='rules'||state==='missions')&&previous!=='menu')close();
    else if(state==='done'){
      if(mode==='daily'&&daily.key!==club.daily().key){home();showModal('daily');return}
      startMode(mode,campaign.current.id);
    }else startMode('career');
  };
  ui.back.onclick=()=>{sfx();home()};
  ui.closeBtn.onclick=()=>{sfx();close()};
  ui.start.onclick=()=>{sfx();if(issue==='stale')location.reload();else startMode('career')};
  for(const [id,panel] of Object.entries({dailyBtn:'daily',timeBtn:'clock',looksBtn:'looks',awardsBtn:'awards',statsBtn:'stats'})){
    ui[id].onclick=()=>{sfx();showModal(panel)};
  }
  ui.pauseBtn.onclick=()=>{sfx();pause()};
  for(const btn of [ui.infoBtn,ui.how])btn.onclick=()=>{sfx();showModal('rules')};
  for(const btn of [ui.missionsBtn,ui.listBtn])btn.onclick=()=>{
    sfx();
    if(mode==='training'){
      const {room,current}=campaign;
      home();showModal('missions');selectRoom(room,current.id);
    }else showModal('missions');
  };
  ui.tableBtn.onclick=ui.challenge.onclick=()=>{if(state==='play'&&!world.lost&&!campaign.completed&&!world.intermission){
    sfx();pause();if(mode==='career')showModal('missions')
  }};
  function hidePage(){Som.sleep();pause()}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hidePage();else if(state==='menu')record()});
  function checkOtherTab(){
    if(issue==='stale')return;
    if(currentSave()||issue!=='stale')return;
    if(state==='play')pause();
    if(state==='menu')record();
  }
  window.addEventListener('storage',e=>{if(e.key===null||saved.has(e.key))checkOtherTab()});
  window.addEventListener('pageshow',checkOtherTab);
  window.addEventListener('pagehide',hidePage);
  window.addEventListener('blur',()=>{release();pause()});
  function position(e,start){
    const rect=ui.stage.getBoundingClientRect();
    const x=(e.clientX-rect.left)*W/rect.width;
    if(start){
      // Na lateral da mesa (tela deitada ou aberta), use o deslocamento do dedo.
      const relative=x<0||x>W||(Math.abs(x-world.x)<95&&e.clientY>rect.bottom-.16*rect.height);
      grab=relative?world.x-x:0;
    }
    world.move(x+grab);
  }
  ui.game.addEventListener('pointerdown',e=>{
    if(state!=='play'||world.intermission||world.lost||campaign.completed||pointer!==-1||e.target.closest('button')||e.button>0)return;
    e.preventDefault();pointer=e.pointerId;
    try{ui.game.setPointerCapture(pointer)}catch{}
    Som.init();downAt=e.clientX;position(e,true);
  });
  ui.game.addEventListener('pointermove',e=>{
    if(state!=='play'||world.intermission||world.lost||campaign.completed||pointer!==e.pointerId)return;
    e.preventDefault();position(e,false);
    if(opening&&Math.abs(e.clientX-downAt)>=3)startRun();
  });
  for(const evt of ['pointerup','pointercancel','lostpointercapture'])ui.game.addEventListener(evt,e=>{
    if(pointer!==e.pointerId)return;
    release();
    if(evt==='pointercancel')pause();
  });
  window.addEventListener('keydown',e=>{
    if(e.repeat&&!['ArrowLeft','ArrowRight'].includes(e.key))return;
    if(e.key==='Escape'||e.key==='p'||e.key==='P'){
      e.preventDefault();if(state==='play')pause();else if(state==='rules'||state==='missions'||state==='pause'||panels[state])close();return;
    }
    if(state!=='play')return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();if(world.intermission)return;startRun();if(e.key==='ArrowLeft')keyL=true;else keyR=true;
    }
    if(e.key===' '){e.preventDefault();pause()}
  });
  window.addEventListener('keyup',e=>{if(e.key==='ArrowLeft')keyL=false;if(e.key==='ArrowRight')keyR=false});
  function event(type,b,pts,matched,change){
    if(type==='bank'){Som.rail(b,pts);return}
    if(type==='hit'){Som.hit(b,pts);return}
    if(type==='timeout'){
      hud();intro=1.55;
      ui.notice.classList.remove('win');ui.notice.textContent='Tempo esgotado! Tente de novo.';
      return;
    }
    if(type==='near'){if(navigator.vibrate&&!muted)try{navigator.vibrate(13)}catch{}return}
    const x=world.x;
    const force=limit((b.vy+.16*Math.abs(b.vx))/690,.1,1);
    flying.push({b,x:b.x,y:b.y,age:0,force,entry:x});
    flash=1;
    const special=type==='gold'||matched,bad=type==='lost';
    Som.pocket(x/W,force);
    if(bad){Som.lose();failure=.87}
    if(type==='gold')Som.gold();
    else if(matched||change?.prize)Som.bonus();
    if(change?.training)failure=1.12;
    if(!campaign.training&&change?.advanced)write('circuito',JSON.stringify(campaign.serialize()));
    if(!bad&&live)collect(club.catch(mode,world,change));
    if(!campaign.training&&world.score>best){best=world.score;write('recorde',best)}
    if(campaign.remaining&&!change?.prize)intro=0;
    if(change?.second){warn=2.3;ui.warning.hidden=false}
    if(change?.hint&&!bad){
      intro=1.18;ui.notice.classList.remove('win');ui.notice.textContent=change.hint;
    }
    if(change?.prize){
      if(mode==='career'&&(change.level||change.id===35)){
        stageWin=change.round?'champion':change.id===35?'final':'table';
        world.intermission=true;failure=.78;
      }
      intro=1.75;
      ui.notice.classList.add('win');
      const message=mode==='daily'?'Desafio diário concluído!':change.round?'Circuito completo!':
        change.level?'Mesa vencida!':'Missão '+pad(change.id)+' concluída!';
      ui.notice.textContent=message+'  +'+format(change.prize);
      if(change.level)intro=2.4;
    }
    if(!bad){
      const combo=change?.comboBonus||0;
      const caption=(type==='gold'?'2×':(matched&&change?.advanced?'ALVO  +':'+')+change.basePoints)+(combo?'  +'+combo:'');
      texts.push({x:limit(x,160,W-160),y:P-166,age:0,caption,special});
    }
    if(!fxLow)for(let i=0;i<(special?25:12);i++){
      const a=Math.random()*Math.PI, v=135+Math.random()*353;
      bits.push({c:bad?'#ff5943':special?'#ffdc7a':tone[cor(b.n)],x:x+Math.random()*80-40,y:P-30,
        vx:Math.cos(a)*v,vy:-Math.sin(a)*v-130,age:0,dur:.3+Math.random()*.46,r:2+Math.random()*4});
    }
    if(stageWin){ui.score.textContent=format(world.score);ui.fill.style.width='100%'}
    else hud(change);
  }
  function drawExtras(d){
    for(let i=flying.length-1;i>=0;i--){
      const item=flying[i];item.age+=d;
      const s=limit(item.age/(.37-.075*item.force),0,1);
      Arte.drop(g,item,world.x,s);
      if(s>=1)flying.splice(i,1);
    }
    for(let i=bits.length-1;i>=0;i--){
      const b=bits[i];b.age+=d;
      b.x+=b.vx*d;b.y+=b.vy*d;b.vy+=835*d;b.vx*=Math.exp(-d*3);
      if(b.age>=b.dur){bits.splice(i,1);continue}
      g.globalAlpha=1-b.age/b.dur;g.fillStyle=b.c;
      g.fillRect(b.x,b.y,b.r,b.r*1.38);
    }
    g.save();g.textAlign='center';g.lineWidth=10;g.lineJoin='round';g.strokeStyle='#031112bf';
    for(let i=texts.length-1;i>=0;i--){
      const t=texts[i];t.age+=d;
      if(t.age>=.87){texts.splice(i,1);continue}
      g.globalAlpha=limit((.87-t.age)*3,0,1);
      g.fillStyle=t.special?'#ffe19a':'#fff9e8';g.font='700 '+(t.special?55:50)+'px Mont, sans-serif';
      const y=t.y-t.age*149;
      g.strokeText(t.caption,t.x,y);g.fillText(t.caption,t.x,y);
    }
    g.restore();g.globalAlpha=1;
  }
  // As luzes ficam sob as bolas. As divisões seguem os mesmos limites
  // usados na contagem da posição da caçapa em Campaign.advance.
  function zoneLights(w){
    const zone=campaign.zone, focus=campaign.focus&&!cue.gold;
    if(!zone&&!focus||w.lost||campaign.completed||w.intermission)return;
    const both=zone==='sides'&&!campaign.seen;
    const halves=zone==='sides'||zone==='left'||zone==='right';
    const edges=halves?[67,470.5,874]:[67,360,581,874];
    const chosen=zone==='sides'?(campaign.seen===1?1:0):
      zone==='left'||zone==='west'?0:zone==='right'||zone==='middle'?1:2;
    const actual=halves?(w.x<470.5?0:1):(w.x<360?0:w.x>581?2:1);
    const ready=both||!zone||chosen===actual;
    const pulse=fxLow?0:Math.sin(elapse*4.2);
    g.save();g.textAlign='center';g.textBaseline='middle';g.lineCap='round';g.lineJoin='round';
    if(zone){
      const names=halves?['ESQUERDA','DIREITA']:['ESQUERDA','MEIO','DIREITA'];
      for(let i=0;i<names.length;i++){
        if(!both&&i!==chosen)continue;
        const a=edges[i],b=edges[i+1],middle=(a+b)/2;
        const active=actual===i,accent=active?'#62ffe0':'#ffcf55',color=active?'#0a342b':'#392006';
        const glow=g.createLinearGradient(0,965,0,1386);
        glow.addColorStop(0,accent+'00');glow.addColorStop(.67,accent+'36');glow.addColorStop(1,accent+'8f');
        g.fillStyle=glow;g.fillRect(a,965,b-a,430);
        g.strokeStyle=accent;g.lineWidth=11;g.beginPath();g.moveTo(a+15,1373);g.lineTo(b-15,1373);g.stroke();
        const letters=names[i];
        const direction=i===0?-1:i===names.length-1?1:0;
        const bw=halves?274:Math.min(b-a-22,244),bh=64,cy=1260+2*pulse;
        g.save();g.translate(middle,cy);
        g.fillStyle=accent;g.strokeStyle='#08110f';g.lineWidth=7;
        g.beginPath();g.roundRect(-bw/2,-bh/2,bw,bh,bh/2);g.stroke();g.fill();
        g.strokeStyle='#ffffff9e';g.lineWidth=2;g.stroke();
        g.fillStyle=color;g.font='700 '+(halves?46:41)+'px Barlow, sans-serif';
        g.fillText(letters,-direction*20,1,bw-(direction?71:24));
        if(direction){
          g.strokeStyle=color;g.scale(direction,1);g.translate(bw/2-36,0);g.lineWidth=7;
          g.beginPath();g.moveTo(-16,0);g.lineTo(14,0);g.moveTo(1,-13);g.lineTo(14,0);g.lineTo(1,13);g.stroke();
        }
        g.restore();
      }
      for(let i=1;i<edges.length-1;i++){
        g.lineWidth=6;g.strokeStyle='#fffbe3c9';g.setLineDash([12,17]);
        g.beginPath();g.moveTo(edges[i],1100);g.lineTo(edges[i],1375);g.stroke();g.setLineDash([]);
      }
    }
    if(focus){
      const accent=ready?'#78ffe4':'#ffdb7c',x=w.x;
      const top=zone?1298:1070;
      const beam=g.createLinearGradient(0,top,0,1365);
      beam.addColorStop(0,accent+'09');beam.addColorStop(1,accent+'a0');
      g.fillStyle=beam;g.fillRect(x-32,top,64,1353-top);
      g.strokeStyle=accent;g.lineWidth=6;g.setLineDash([16,14]);
      for(const dx of [-32,32]){
        g.beginPath();g.moveTo(x+dx,top);g.lineTo(x+dx,1340);g.stroke();
      }
      g.setLineDash([]);
      if(!zone){
        g.save();g.translate(x,1226+3*pulse);
        const marker=()=>{
          g.beginPath();g.arc(0,0,40,0,Math.PI*2);g.moveTo(16,0);g.arc(0,0,16,0,Math.PI*2);
          for(let i=0;i<4;i++){g.moveTo(33,0);g.lineTo(54,0);g.rotate(Math.PI/2)}
          g.stroke();
        };
        g.lineWidth=14;g.strokeStyle='#021711';marker();
        g.lineWidth=7;g.strokeStyle=accent;marker();g.restore();
      }
    }
    g.restore();
  }
  function paint(d){
    const w=world;
    g.drawImage(base,0,0,W,H);
    if(fade>0){g.globalAlpha=fade*fade*(3-2*fade);g.drawImage(prior,0,0,W,H);g.globalAlpha=1;fade=Math.max(0,fade-d*.94)}
    if(campaign.remaining)clockHUD();
    g.save();g.beginPath();g.roundRect(66,78,809,1309,57);g.clip();
    zoneLights(w);
    for(const b of w.balls){
      if(!fxLow)Arte.trail(g,b,elapse);
      Arte.shadow(g,b.x,b.y,r*limit(b.age*5,0,1));
    }
    g.restore();
    if(w.danger>.08){
      Arte.spot(g,w.x,1370,213,'#ef382e',w.danger*.46);
    }
    Arte.pocket(g,w.x,w.lost?1:w.danger,w.bonus,elapse,flash,campaign.focus&&!cue.gold);
    Arte.aim(g,w.x,campaign.zone,campaign.seen);
    for(const b of w.balls){
      const scale=b.age<.2?Math.sin(Math.PI*.5*b.age/.2):1;
      Arte.paintBall(g,b,b.x,b.y,r*scale,w.balls);
    }
    drawExtras(d);flash=Math.max(0,flash-d*3.3);
    if(warn<=0)intro=Math.max(0,intro-d);warn=Math.max(0,warn-d);
    const hideNotice=intro<=0||warn>0;
    if(ui.notice.hidden!==hideNotice)ui.notice.hidden=hideNotice;
    if(ui.warning.hidden!==(warn<=0))ui.warning.hidden=warn<=0;
  }
  // Fluidez: em telas de 60, 90 e 120 Hz cada quadro recebe sempre o mesmo número de passos; em outros ritmos vale o acumulador.
  const cadencia=d=>{const a=d*120,r=Math.round(a),b=d*90,s=Math.round(b);return r&&Math.abs(a-r)<.13?[r,1/120]:s&&Math.abs(b-s)<.1?[s,1/90]:null};
  function run(now){
    frameReq=0;if(state!=='play'||opening)return;
    const elapsed=limit((now-last)/1000,0,.085);last=now;
    const ritmo=cadencia(elapsed),passo=ritmo?ritmo[1]:dt;
    elapse+=elapsed;
    if(ritmo)debt=ritmo[0]*passo;else debt+=elapsed;
    while(debt>=passo-1e-7){
      if(keyL||keyR)world.move(world.goal+(Number(keyR)-Number(keyL))*1150*passo);
      if(delay>0){
        delay-=passo;
        world.x+=limit((world.goal-world.x)*.44,-4800*passo,4800*passo);
      }else if(!world.intermission&&!world.lost&&!campaign.completed){
        // Conte apenas o tempo jogável, no mesmo passo das missões com relógio.
        world.step(passo);
        if(mode==='clock'&&!world.lost){
          clockLeft=clockLeft<=passo+1e-8?0:clockLeft-passo;
          if(clockLeft===0){world.intermission=true;failure=.35;outcome='clock'}
        }
      }
      debt-=passo;
    }
    if(ritmo)debt=0;
    if(mode==='clock')sprintHUD();
    paint(elapsed);
    if(world.lost||campaign.completed||world.intermission){
      failure-=elapsed;
      if(failure<=0){
        release();
        if(stageWin==='table'||stageWin==='final'){
          Som.victory();showModal('podium');return;
        }
        outcome=stageWin==='champion'?'champion':world.lost?'lost':outcome||mode;
        finishRun(outcome!=='lost');
        if(outcome!=='lost')Som.victory();
        showModal('done');return;
      }
    }
    frameReq=requestAnimationFrame(run);
  }
})();
