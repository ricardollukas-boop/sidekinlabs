'use strict';
const Rota=(()=>{
  const worlds=['Órbita Doce','Bosque Lunar','Polo de Cristal','Vulcão Estelar','Mar de Neon','Coroa Solar'];
  const pictures=['blue','yellow','pink','green','purple','bomb'];
  const icons={swaphit:'swap',sweep:'crown',hit:'fire',pop:'mix',make:'bomb',bombs:'bomb',chain:'bomb',group:'green',score:'cup',combo:'fire',clear:'classic'};
  const svg=k=>`<svg aria-hidden="true" class="ico"><use href="#${k}"/></svg>`;
  const pic=k=>pictures.includes(k)||['baby','mix','partners','eclipse','cometa','supernova'].includes(k)?`<canvas class="ico" aria-hidden="true" width="136" height="136" data-pic="${k}"></canvas>`:svg(k);
  function art(el){
    for(const tile of el.querySelectorAll('[data-pic]')){
      if(tile.dataset.pic==='baby'){
        const r=tile.width/2;
        Filhotes.baby(tile.getContext('2d'),r,r,r*2,Number(tile.dataset.variant)||0,Number(tile.dataset.happy)||0);
        continue;
      }
      if(['partners','eclipse','cometa','supernova'].includes(tile.dataset.pic)){
        Duplas.paint(tile);continue
      }
      if(tile.dataset.pic==='mix'){
        const c=tile.getContext('2d'),u=tile.width/100;
        c.drawImage(Arte.atlas[2][0],20*u,0,61*u,61*u);
        c.drawImage(Arte.atlas[1][0],0,37*u,61*u,61*u);
        c.drawImage(Arte.atlas[0][0],39*u,37*u,61*u,61*u);
        continue;
      }
      const i=pictures.indexOf(tile.dataset.pic);
      tile.getContext('2d').drawImage(Arte.atlas[i][tile.classList.contains('pal')?2:0],0,0,tile.width,tile.height);
    }
  }
  const number=v=>Number(v).toLocaleString('pt-BR');
  const date=()=>{
    const d=new Date(),pad=n=>String(n).padStart(2,'0');
    return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())
  };
  const attempts=(n)=>n===1?'1 jogada':n+' jogadas';
  const rating=(n,crystal=false)=>`<span class="rating" role="img" aria-label="${n} de 3 estrelas${crystal?' de cristal':''}">${[1,2,3].map(i=>`<svg class="${i<=n?'earned':'dim'}" aria-hidden="true"><use href="${crystal?'#crystal':'#star'}"/></svg>`).join('')}</span>`;
  const isStory=def=>typeof def.id==='number';
  const campaign=d=>!d.timed&&!!(isStory(d)||d.boss||d.rescue||d.proof);
  function mode(d){
    if(d.timed)return 'timed';
    if(d.rescue)return 'rescue';
    if(d.proof)return 'proof';
    return d.cascade?'cascade':d.boss?'boss':isStory(d)?'story':d.id[0]==='u'?'pair':d.id[0]==='e'?'extra':'daily'
  }
  const prefixes={timed:'Corrida',rescue:'Resgate',proof:'Desafio',cascade:'Cascata',boss:'Chefão',pair:'Dupla',extra:'Desafio'};
  function label(d){
    if(isStory(d))return 'Fase '+d.id;
    const prefix=prefixes[mode(d)];
    return prefix?prefix+' '+d.id.slice(1):'Diário'
  }
  function playLabel(d,resume=false){
    if(d.boss)return resume?'Retomar batalha':'Enfrentar chefão';
    return (resume?'Continuar ':'Jogar ')+label(d).toLowerCase()
  }
  // Mantemos os números das fases e as chaves já usadas nos salvamentos.
  const rescues=typeof Resgate==='undefined'?[]:Resgate.list;
  const challenges=typeof Provas==='undefined'?[]:Provas.list;
  const routes=worlds.map((_,w)=>{
    const [a,b,c,d,e,f]=Fases.list.slice(w*6,w*6+6);
    return [a,rescues[2*w],b,c,challenges[w],d,e,rescues[2*w+1],f,Chefes.list[w]].filter(Boolean)
  });
  const route=routes.flat();
  const index=new Map(route.map((d,i)=>[d.id,i]));
  const byId=id=>route[index.get(id)];
  const next=d=>route[index.get(d.id)+1];
  function available(career,id){
    const i=index.get(id);
    if(i===undefined)return false;
    if(!i||career.stars[id]||career.unlocked?.includes(id)||career.unlocked?.includes(String(id)))return true;
    if(typeof id==='number'&&id<=career.legacy)return true;
    return !!career.stars[route[i-1].id]
  }
  function current(career,world){
    const stages=world?routes[world-1]:route;
    // Quem já avançou continua do ponto alcançado. As novidades anteriores
    // permanecem no mapa e entram na fila ao chegar ao fim da rota.
    let passed=-1;
    for(let i=0;i<stages.length;i++)if(career.stars[stages[i].id])passed=i;
    const pending=stages[passed+1]||stages.find(d=>!career.stars[d.id]&&available(career,d.id));
    return (pending||stages[stages.length-1]).id
  }
  function requirement(d){
    const previous=route[index.get(d.id)-1];
    if(previous.boss)return 'Derrote '+previous.name+' primeiro';
    const article=isStory(previous)?'a ':'o ';
    return 'Conclua '+article+label(previous).toLowerCase()+' para liberar'
  }
  const progress=(now,max)=>`<span class="bar"><i style="width:${Math.min(100,100*now/max)}%"></i></span>`;
  const tally=(career,list)=>list.reduce((s,d)=>s+(career.stars[d.id]||0),0);
  function goals(def,game,mini=false){
    const keys=Object.keys(Fases.waveOf(def,game).targets);
    return Fases.goals(def,game).map(({key,label,now,target})=>{
      const done=now>=target;
      if(mini&&key==='baby')return '<span class="goal">'+pic('baby')+'Resgate '+target+(target===1?' filhote':' filhotes')+'</span>';
      if(mini&&key==='pop'&&keys.length>1)return '<span class="goal">'+pic('mix')+target+' no total</span>';
      if(mini&&key==='pop')return '<span class="goal">'+pic('mix')+'Estoure '+target+' monstrinhos</span>';
      if(mini&&['blue','yellow','pink','green','purple'].includes(key)&&keys.length===1)
        return '<span class="goal">'+pic(key)+'Estoure '+target+' '+label.toLowerCase()+'</span>';
      if(mini&&key==='sweep')label='Monstrões';
      const meter=mini?number(target):number(Math.min(now,target))+'/'+number(target);
      return `<span class="goal ${done?'met':''}">${pic(icons[key]||key)}<span>${label} <strong>${meter}${done?' ✓':''}</strong>${mini?'':progress(now,target)}</span></span>`
    }).join('');
  }
  function waveTrack(def,game,won=false){
    if(!def.waves)return '';
    const wave=game?.wave||0;
    const parts=def.waves.map((_,i)=>{
      const past=won||wave>i;
      return '<span class="'+(past?'past':wave===i?'here':'later')+'">'+(past?'✓ ':'')+'Onda '+(i+1)+'</span>'
    });
    return '<div class="waveTrack" role="img" aria-label="'+(won?'Três ondas concluídas':'Onda '+(wave+1)+' de 3')+'">'+parts.join('')+'</div>';
  }
  function scores(def){
    return `<div class="limits">${[3,2,1].map((n,i)=>`<div>${rating(n)}<small>${attempts([def.gold,def.silver,def.moves][i])}</small></div>`).join('')}</div>`;
  }
  function map(career,id,pending,classic,hasDaily,musicOn,pairSaved=false,rainSaved=false){
    const def=byId(id),world=def.world,b=Chefes.list[world-1],currentId=current(career);
    const bossReady=available(career,b.id),beat=career.stars[b.id],choose=def.boss;
    const trophies=Conquistas.all(career),stages=routes[world-1];
    const locked=!available(career,id),earned=tally(career,stages);
    const place=[[20,59],[9,43],[12,24],[29,11],[50,7],[71,11],[88,24],[91,43],[80,59]];
    const nodes=stages.slice(0,-1).map((d,i)=>{
      const n=d.id,blocked=!available(career,n),stars=career.stars[n]||0;
      const type=d.rescue?'rescue':d.proof?'proof':'normal';
      const mark=d.rescue?`<canvas class="chick" width="168" height="168" data-pic="baby" data-variant="${(Number(n.slice(1))-1)%3}" aria-hidden="true"></canvas>`:
        d.proof?'<svg class="challenge" aria-hidden="true"><use href="#bolt"/></svg>':'<span>'+n+'</span>';
      const status=blocked?(isStory(d)?'bloqueada':'bloqueado'):stars+' de 3 estrelas';
      return `<button type="button" class="node ${type} ${blocked?'locked':stars?'won':'ready'}" style="left:${place[i][0]}%;top:${place[i][1]/.72}%" data-pick="${n}" aria-pressed="${n===id}" aria-label="${label(d)} · ${d.name} · ${status}">${mark}${blocked?svg('lock'):rating(stars,career.crystals?.[n])}</button>`
    }).join('');
    const total=tally(career,route);
    const playing=!locked&&pending;
    const target=byId(currentId);
    const redirect=target.boss?'Ir ao chefão':(isStory(target)?'Ir para a ':'Ir para o ')+label(target).toLowerCase();
    const buttonText=locked?redirect:playLabel(def,playing);
    const descriptor=locked&&(def.rescue||def.proof)?label(def):def.waves&&!locked?(playing?'Onda '+((playing.wave||0)+1)+'/3':'3 ondas'):'';
    const tag=descriptor?'<span class="waveTag">'+descriptor+'</span>':'';
    const hint=locked?svg('lock')+requirement(def):choose?svg('fire')+(playing?(b.hp-playing.mission.hit)+' de vida':b.power):goals(def,playing||null,!playing);
    const portrait=`<button class="bossPin ${beat?'defeated':bossReady?'fight':''}" data-pick="${b.id}" aria-pressed="${!!choose}" aria-label="Chefão · ${b.name} · ${beat?'vencido':bossReady?'liberado':'bloqueado'}"><img alt="" src="chefe${world}.svg"><span>${beat?svg(career.crystals?.[b.id]?'crystal':'crown'):bossReady?svg('bolt'):svg('lock')}Chefão</span></button>`;
    return `<div class="mapHead">
      <button class="voltarInicio" data-nav="inicio" aria-label="Menu inicial">
        <span class="casa"><svg aria-hidden="true" viewBox="0 0 32 32"><path fill="#fff" d="M2 15L14 4Q16 2 18 4L30 15Q32 18 27 18V27Q27 29 25 29H19V20H13V29H7Q5 29 5 27V18Q0 18 2 15"/></svg></span>
        <img class="brand" src="ploc.svg" alt="PLOC!" draggable="false"></button>
      <div class="metrics"><button type="button" data-nav="soundtrack" class="songToggle" aria-pressed="${musicOn}" aria-label="${musicOn?'Desligar música':'Ativar música'}">${svg('notes')}</button><div class="starCount" aria-label="${total} de ${route.length*3} estrelas da campanha">${svg('star')}<strong>${total}</strong><span>/${route.length*3}</span></div>
      <button type="button" data-nav="badges" class="badgeCount" aria-label="Conquistas">${svg('cup')}<span>Conquistas<small>${trophies.filter(a=>a.done).length} / ${trophies.length}</small></span></button></div>
    </div>
    <div class="galaxy">
      <div class="worldHead"><button class="goWorld prev" type="button" data-nav="prev" aria-label="Mundo anterior">${svg('arr')}</button>
      <div><div class="worldNum">Mundo ${world} de 6 <span>${svg('star')}${earned}/${stages.length*3}</span></div><h2>${worlds[world-1]}</h2></div>
      <button class="goWorld" type="button" data-nav="next" aria-label="Próximo mundo">${svg('arr')}</button></div>
      <div class="orbit ${choose?'chosen':''}">
        <svg class="trail" viewBox="0 0 100 72" aria-hidden="true"><path d="M20 59 Q12 53 9 43 C7 36 8 29 12 24 Q18 15 29 11 Q39 7 50 7 T71 11 Q82 15 88 24 C92 29 93 36 91 43 Q88 53 80 59 Q74 64 64 66" fill="none" stroke="#1f0e5a" stroke-width="2.7" stroke-linecap="round"/><path d="M20 59 Q12 53 9 43 C7 36 8 29 12 24 Q18 15 29 11 Q39 7 50 7 T71 11 Q82 15 88 24 C92 29 93 36 91 43 Q88 53 80 59 Q74 64 64 66" fill="none" stroke="#e2ceff" stroke-width="1.28" stroke-linecap="round" stroke-dasharray="1.6 3.5"/></svg>
        <div class="globe"><img alt="" src="${choose?'chefe':'mundo'}${world}.svg" draggable="false">
        <canvas class="pal p1" width="220" height="220" data-pic="${def.rescue?'baby':['blue','green','pink','yellow','purple','blue'][world-1]}"></canvas>
        <canvas class="pal p2" width="220" height="220" data-pic="${['yellow','purple','blue','pink','green','pink'][world-1]}"></canvas></div>
        ${nodes}${portrait}
      </div>
      <div class="pages">${worlds.map((w,i)=>`<button data-world="${i+1}" type="button" aria-label="Mundo ${i+1} · ${w}" aria-pressed="${i+1===world}"><i></i></button>`).join('')}</div>
    </div>
    <div class="launch">
      <div class="stage"><div class="stageName">${def.name} ${career.stars[id]?rating(career.stars[id],career.crystals?.[id]):''}${tag}</div>
        <div class="goalLine">${hint}</div>
      </div>
      <button type="button" data-nav="${locked?'current':'play'}" class="play solar">${buttonText} ${svg('arr')}</button>
    </div>
    <nav aria-label="Modos de jogo" class="more">
      <button type="button" data-nav="rain" class="rainEntry" aria-label="Cascatas">${svg('falls')}Cascatas${rainSaved?'<i class="saved"></i>':''}</button>
      <button type="button" data-nav="pairs" class="pairEntry" aria-label="Duplas">${pic('partners')}Duplas${pairSaved?'<i class="saved"></i>':Fases.pairs.some(p=>!career.stars[p.id])?'<i></i>':''}</button>
      <button type="button" data-nav="extras">${svg('bolt')}Desafios${hasDaily?'':'<i></i>'}</button>
      <button type="button" data-nav="classic" aria-label="${classic?'Continuar Clássico':'Clássico'}">${svg('classic')}Clássico${classic?'<i class="saved"></i>':''}</button>
      <button type="button" data-nav="duel" aria-label="Duelo local">${svg('duo')}Duelo</button>
    </nav>`;
  }
  const close=`<button data-act="toMap" class="quit" type="button" aria-label="Fechar">${svg('xbtn')}</button>`;
  function collection(career){
    const list=Conquistas.all(career);
    const done=list.filter(a=>a.done).length;
    return close+`<div class="totals">${svg('cup')} ${done} de ${list.length} conquistadas</div>
    <div class="shelf">${list.map(a=>`<article class="medal ${a.done?'earned':''}"><div class="emblem">${pic(a.icon)}</div><div><strong>${a.name}</strong><p>${a.desc}</p><div class="track">${progress(a.now,a.target)}<small>${a.done?'Concluída ✓':number(a.now)+' / '+number(a.target)}</small></div></div></article>`).join('')}</div>`;
  }
  function extras(career,daily,saved){
    const entries=[daily,...Fases.challenges];
    return close+`<div class="totals">${svg('star')} ${tally(career,Fases.challenges)} de 18 estrelas nos extras</div>
      <div class="tasks">${entries.map((d,i)=>{
        const stars=career.stars[d.id]||0;
        return `<button class="task" data-mission="${d.id}" type="button">
          ${i?'<img alt="" src="mundo'+i+'.svg">':svg('daily')}
          <span><small>${i?'Extra '+i:'Diário · '+daily.id.slice(9)+'/'+daily.id.slice(6,8)}${saved[d.id]?' · Em jogo':''}</small>${d.name}</span>
          ${stars?rating(stars,career.crystals?.[d.id]):'<small>'+attempts(d.moves)+'</small>'}${svg('arr')}</button>`
      }).join('')}</div>`;
  }
  return {svg,pic,waveTrack,worlds,byId,campaign,next,mode,label,playLabel,attempts,rating,date,goals,scores,map,collection,extras,art,current,available};
})();
