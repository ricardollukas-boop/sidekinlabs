'use strict';
// Coleção e placares locais. Nenhum destes campos substitui o save da campanha.
const Clube=(()=>{
  const modes=['career','clock','daily'];
  const categories=['felt','balls','pocket'];
  const defaults={felt:'Por mesa',balls:'Clássicas',pocket:'Original'};
  const number=n=>Number.isSafeInteger(n)&&n>=0?n:0;
  const mod=(n,m)=>(n%m+m)%m;
  const isDay=k=>typeof k==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(k);
  const pad=n=>String(n).padStart(2,'0');
  const calendar=[
    [8,'Dupla de cores'],[14,'Na tabela'],[25,'Cores quentes'],[15,'Corrida de 14 s'],
    [13,'Entre listras'],[21,'Travessia'],[9,'Dose dupla'],[22,'Choque perfeito'],
    [16,'Trio em ordem'],[11,'Na mosca'],[23,'Par ou ímpar'],[31,'Cores frias'],
    [17,'De lado a lado'],[12,'Arco-íris'],[20,'Listra no centro'],[24,'Corrida de 15 s'],
    [19,'Clube dos ímpares'],[29,'Quarteto em ordem'],[27,'Ida e volta'],[18,'Centro em dobro'],
    [5,'Três tons'],[32,'Tabela e colisão'],[10,'Mil e duzentos'],[28,'Centro alternado']
  ];
  // Cada prêmio aponta para uma só condição. O armário usa a mesma condição da conquista.
  const goals=[
    ['ocean','Primeira vitória','Conclua 1 missão da campanha.','missions',1,'felt','Oceano','Pano Oceano'],
    ['pearl','Mão firme','Faça um combo de 3 acertos.','maxCombo',3,'balls','Pérola','Bolas Pérola'],
    ['chrome','Toque de ouro','Pegue 3 bolas douradas.','gold',3,'pocket','Cromada','Caçapa Cromada'],
    ['wine','Mesa conquistada','Conclua 1 mesa da campanha.','tables',1,'felt','Bordô','Pano Bordô'],
    ['royal','Desafio aceito','Vença 1 desafio diário.','dailies',1,'balls','Realeza','Bolas Realeza'],
    ['midnight','Contra o relógio','Faça 1.500 pontos contra o tempo.','clock',1500,'felt','Meia-noite','Pano Meia-noite'],
    ['crown','Campeão','Vença 1 circuito da campanha.','cups',1,'pocket','Coroa','Caçapa Coroa'],
    ['century','Centenário','Encaçape 100 bolas.','balls',100],
    ['streak','Embalado','Faça um combo de 8 acertos.','maxCombo',8],
    ['high','Craque da mesa','Faça 5.000 pontos na campanha.','career',5000],
    ['week','Fiel ao clube','Vença o desafio em 7 dias diferentes.','dailies',7]
  ].map(([id,title,desc,stat,total,category,name,reward=''])=>({id,title,desc,stat,total,category,name,reward}));

  function open(storage,career,best){
    let data={};
    try{data=JSON.parse(storage.read('clube'))||{}}catch{}
    const prev=data.stats||{},stats={records:{},history:[]},styles={},days=Object.create(null);
    for(const key of ['games','balls','gold','missions','tables','cups','maxCombo','dailies'])
      stats[key]=number(prev[key]);
    for(const mode of modes)stats.records[mode]=number(prev.records?.[mode]);
    stats.records.career=Math.max(number(best),stats.records.career);
    if(Array.isArray(prev.history)){
      stats.history=prev.history.filter(h=>modes.includes(h?.mode)&&number(h.score)&&number(h.at))
        .slice(0,20).map(({mode,score,at})=>({mode,score,at}));
    }
    // Circuitos das versões antigas tinham 12 missões. Não inventar partidas nem datas.
    const old=number(career?.history),finished=number(career?.finished);
    stats.missions=Math.max(stats.missions,old*12+finished);
    stats.tables=Math.max(stats.tables,old*2+Math.floor(finished/6));
    stats.cups=Math.max(stats.cups,old+Math.floor(finished/36));
    for(const [key,value] of Object.entries(data.days||{})){
      if(isDay(key)&&value)days[key]={best:number(value.best),done:value.done===true};
    }
    stats.dailies=Math.max(stats.dailies,Object.values(days).filter(d=>d.done).length);
    const progress=g=>Math.min(g.total,stats[g.stat]??stats.records[g.stat]);
    const unlocked=g=>progress(g)>=g.total;
    const earned=new Set(goals.filter(unlocked).map(g=>g.id));
    function achievements(){
      return goals.map(g=>({id:g.id,title:g.title,desc:g.desc,reward:g.reward,
        open:unlocked(g),progress:progress(g),total:g.total}));
    }
    function save(){
      try{storage.write('clube',JSON.stringify({v:1,stats,styles,days}))}catch{}
    }
    function commit(){
      save();
      const newly=goals.filter(g=>!earned.has(g.id)&&unlocked(g));
      if(!newly.length)return [];
      for(const g of newly)earned.add(g.id);
      return achievements().filter(a=>newly.some(g=>g.id===a.id));
    }
    function items(category){
      if(!categories.includes(category))return [];
      const option=(id,name,open,hint)=>({id,name,open,hint,selected:styles[category]===id});
      return [option('classic',defaults[category],true,''),...goals.filter(g=>g.category===category)
        .map(g=>option(g.id,g.name,unlocked(g),g.desc))];
    }
    for(const category of categories){
      const id=data.styles?.[category];
      styles[category]=items(category).some(o=>o.id===id&&o.open)?id:'classic';
    }
    function equip(category,id){
      if(!items(category).some(o=>o.id===id&&o.open))return false;
      styles[category]=id;save();return true;
    }
    // Usa a data civil local, inclusive em dias de 23 ou 25 horas. Cada volta muda as cores.
    const bestOn=key=>days[key]?.best||0;
    function daily(date=new Date()){
      const y=date.getFullYear(),m=date.getMonth(),d=date.getDate();
      const key=y+'-'+pad(m+1)+'-'+pad(d);
      const day=Math.floor(Date.UTC(y,m,d)/86400000);
      const [mission,title]=calendar[mod(day,calendar.length)];
      const round=mod(day+Math.floor(day/calendar.length),6);
      return {key,title,mission,round,done:days[key]?.done||false,best:bestOn(key)};
    }
    let run=null;
    function start(mode,dailyKey){
      if(!modes.includes(mode))return [];
      const key=mode==='daily'?(isDay(dailyKey)?dailyKey:daily().key):'';
      run={mode,key,balls:0,gold:0,cleared:0,record:null};
      stats.games++;
      return commit();
    }
    function update(mode,world,change,success){
      if(!run||run.mode!==mode||!world)return [];
      // Só importa deltas do placar cumulativo. A última bola pode disparar catch e finish.
      const gold=number(world.goldCount),balls=number(world.count)+gold;
      const cleared=number(world.cleared),score=number(world.score);
      stats.balls+=Math.max(0,balls-run.balls);
      stats.gold+=Math.max(0,gold-run.gold);
      run.balls=Math.max(run.balls,balls);run.gold=Math.max(run.gold,gold);
      stats.maxCombo=Math.max(stats.maxCombo,number(world.maxCombo),number(world.combo));
      if(mode==='career'&&cleared>run.cleared){
        stats.missions+=cleared-run.cleared;run.cleared=cleared;
        if(change?.level||change?.round)stats.tables++;
        if(change?.round)stats.cups++;
      }
      if(mode==='daily'){
        const day=days[run.key]||(days[run.key]={done:false,best:0});
        day.best=Math.max(day.best,score);
        if(!day.done&&(success||world.missions?.completed||change?.training&&change.prize)){
          day.done=true;stats.dailies++;
        }
      }
      if(score>stats.records[mode]){
        stats.records[mode]=score;
        // Salva o recorde no momento do acerto, mesmo que o aplicativo seja fechado em seguida.
        if(!run.record){
          run.record={mode};stats.history.unshift(run.record);
          if(stats.history.length>20)stats.history.pop();
        }
        run.record.score=score;run.record.at=Date.now();
      }
      return commit();
    }
    function finish(mode,world,success=false){
      if(!run||run.mode!==mode)return [];
      const rewards=update(mode,world,null,success);
      run=null;
      return rewards;
    }
    return {stats,styles,items,equip,achievements,daily,bestOn,start,catch:update,finish};
  }
  return {open};
})();
if(typeof module!=='undefined')module.exports=Clube;
