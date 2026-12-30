'use strict';
const Conquistas=(()=>{
  // Cada chave guarda só o melhor resultado. Repetir uma fase não conta como outra vitória.
  const journey=typeof module!=='undefined'&&module.exports?require('./jornada.js'):Jornada;
  const story=/^(?:[1-9]|[12]\d|3[0-6])$/,extra=/^e[1-6]$/,daily=/^d\d{4}-\d{2}-\d{2}$/;
  const boss=/^b[1-6]$/;
  const pair=/^u[1-3]$/;
  const cascade=/^c(?:[1-9]|1[0-2])$/;
  const rescue=/^r(?:[1-9]|1[0-2])$/,proof=/^p[1-6]$/;
  const timed=/^t(?:[1-9]|1[0-2])$/;
  const valid={timed,story,extra,daily,boss,pair,cascade,rescue,proof};
  const count=v=>Number.isSafeInteger(v)&&v>0?v:0;
  function create(saved,classicBest=0){
    const stars={},stats={},records={},crystals={},times={};
    for(const [key,n] of Object.entries(saved?.stars||{})){
      if(Object.values(valid).some(type=>type.test(key))&&count(n)&&n<=3)stars[key]=n;
    }
    for(const key of ['deepest','eclipse','cometa','supernova','group','combo','chain','made','swaps','monsters','rescued','ice','classic','duel','clear']){
      stats[key]=count(saved?.stats?.[key]);
    }
    for(const key of Object.keys(stars))if(count(saved?.records?.[key]))records[key]=saved.records[key];
    for(const [key,n] of Object.entries(saved?.records||{}))if(timed.test(key)&&count(n))records[key]=n;
    for(const [key,n] of Object.entries(saved?.times||{}))if(stars[key]&&timed.test(key)&&count(n))times[key]=n;
    stats.classic=Math.max(stats.classic,count(classicBest));
    // Nas versões sem guardiões, vencer a sexta fase já liberava o mundo seguinte.
    const legacy=saved?.legacy==null?Math.min(36,1+Math.max(0,...Object.keys(stars).filter(k=>story.test(k)).map(Number))):Math.min(36,count(saved.legacy));
    for(const key of Object.keys(stars))if(stars[key]===3&&saved?.crystals?.[key]===true)crystals[key]=true;
    // Migração única. Preserva os destinos que já podiam ser escolhidos no
    // mapa anterior sem atribuir nenhuma vitória nas etapas intercaladas.
    let unlocked=[];
    if(Array.isArray(saved?.unlocked)){
      unlocked=[...new Set(saved.unlocked.filter(k=>story.test(k)||boss.test(k)))];
    }else if(saved){
      for(let i=1;i<=36;i++){
        const prev=i%6===1?'b'+Math.floor(i/6):i-1;
        if(i===1||i<=legacy||stars[i]||stars[prev])unlocked.push(i);
        if(i%6===0&&(stars[i]||stars['b'+i/6]))unlocked.push('b'+i/6);
      }
    }
    return {stars,stats,legacy,records,crystals,unlocked,times,club:journey.restore(saved?.club)};
  }
  function all({stars,stats,crystals={},club={}}){
    const path=journey.progress(stars);
    const worlds=[0,0,0,0,0,0];
    let won=0,total=0,perfect=0,extras=0,days=0,nests=0,tests=0;
    for(const [key,n] of Object.entries(stars)){
      if(story.test(key)){
        worlds[Math.floor((Number(key)-1)/6)]++;
        won++;total+=n;
        if(n===3)perfect++;
      }else if(extra.test(key))extras++;
      else if(rescue.test(key))nests++;
      else if(proof.test(key))tests++;
      else if(pair.test(key))continue;
      else if(daily.test(key))days++;
    }
    function badge(id,name,desc,icon,value,target){
      return {id,name,desc,icon,now:Math.min(value,target),target,done:value>=target};
    }
    return [
      badge('first','Decolagem','Vença uma fase da campanha.','rocket',won,1),
      badge('reuniao','De volta para casa','Conclua as 60 etapas da campanha.','baby',path.done,60),
      badge('estelar','Galáxia perfeita','Conquiste as 180 estrelas da campanha.','crystal',path.total,180),
      badge('festival','Convidado de honra','Complete as 3 missões de uma festa semanal.','cup',club.won||0,1),
      badge('tic','Na hora certa','Ganhe uma estrela no modo Contra o tempo.','bolt',Object.keys(stars).filter(k=>timed.test(k)).length,1),
      badge('tac','Dono do tempo','Conclua os 12 desafios Contra o tempo.','cup',Object.keys(stars).filter(k=>timed.test(k)).length,12),
      badge('pipo','Pouso perfeito','Leve os filhotes ao ninho em um resgate.','baby',nests,1),
      badge('flock','Família reunida','Conclua os 12 resgates dos seis mundos.','baby',nests,12),
      badge('trials','Seis surpresas','Vença o desafio especial de cada mundo.','bolt',tests,6),
      badge('perfect','Céu perfeito','Ganhe 3 estrelas em 3 fases diferentes.','star',perfect,3),
      badge('world','Mundo novo','Complete as 6 fases normais de um mundo.','green',Math.max(...worlds),6),
      badge('group','Megagrupo','Estoure um grupo de 10 da mesma cor.','yellow',stats.group,10),
      badge('combo','No embalo','Estoure 3 ou mais peças por vez em 5 jogadas seguidas.','fire',stats.combo,5),
      badge('cascade','Chuva de cores','Faça três cascatas numa só jogada.','falls',stats.deepest,3),
      badge('ascent','Doze órbitas','Vença as 12 fases de Cascatas.','mix',Object.keys(stars).filter(id=>cascade.test(id)).length,12),
      badge('crystal','Brilho de cristal','Bata seu recorde com 3 estrelas numa fase já vencida com 3.','crystal',Object.keys(crystals).length,1),
      badge('pairs','Mestre das duplas','Ative Eclipse, Cometa e Supernova.','partners',['eclipse','cometa','supernova'].filter(k=>stats[k]).length,3),
      badge('chain','Triplo bum!','Faça 3 Mauzões explodirem na mesma jogada.','bomb',stats.chain,3),
      badge('clear','Tudo limpo','Esvazie o tabuleiro uma vez.','blue',stats.clear,1),
      badge('made','Turma do pavio','Crie 30 Mauzões com grupos de 5 ou mais.','bomb',stats.made,30),
      badge('swaps','Troca-troca','Troque peças de lugar 30 vezes.','swap',stats.swaps,30),
      badge('rescued','Super-resgate','Resgate 20 monstrinhos com estrela.','pink',stats.rescued,20),
      badge('ice','Quebra-gelo','Quebre 25 blocos de gelo.','ice',stats.ice,25),
      badge('monsters','Festa PLOC!','Estoure 1.000 monstrinhos.','purple',stats.monsters,1000),
      badge('classic','Craque clássico','Faça 2.000 pontos em uma partida no Clássico.','cup',stats.classic,2000),
      badge('duel','Até o fim','Faça 20 jogadas na mesma rodada do duelo.','duo',stats.duel,20),
      badge('days','Dia após dia','Vença o desafio diário em 3 dias diferentes.','daily',days,3),
      badge('extras','Sem limites','Vença os 6 desafios extras.','cup',extras,6),
      badge('worlds','Além das órbitas','Vença as 36 fases normais dos seis mundos.','rocket',worlds.filter(n=>n===6).length,6),
      badge('stars','Coroa de estrelas','Ganhe as 108 estrelas das 36 fases regulares.','crown',total,108)
    ];
  }
  function update(career,game,m,mode,id,stars=0){
    if(!m)return [];
    const before=new Set(all(career).filter(a=>a.done).map(a=>a.id));
    journey.add(career,m);
    const s=career.stats;
    if(m.swap)s.swaps++;
    if(mode==='cascade'||mode==='proof'&&m.depth!=null)s.deepest=Math.max(s.deepest,m.depth||0);
    if(m.duo)s[m.duo]=(s[m.duo]||0)+1;
    s.made+=m.created?.length??Number(!!m.fresh);
    if(m.clear)s.clear++;
    for(const {p} of m.items){
      if(p.k!==5)s.monsters++;
      if(p.star)s.rescued++;
      if(p.ice)s.ice++;
    }
    if(!m.bombs.length)s.group=Math.max(s.group,...(m.groups||[m.items.length]));
    s.chain=Math.max(s.chain,m.bombs.length);
    s.combo=Math.max(s.combo,game.combo);
    if(mode==='classic')s.classic=Math.max(s.classic,game.score);
    if(mode==='duel')s.duel=Math.max(s.duel,game.turn);
    register(career,game,mode,id,stars);
    return all(career).filter(a=>a.done&&!before.has(a.id));
  }
  function register(career,game,mode,id,stars,beatRecord=count(career.records[id])&&game.score>career.records[id]){
    if(count(stars)&&stars<=3&&valid[mode]?.test(id)){
      if(stars===3&&career.stars[id]===3&&beatRecord)career.crystals[id]=true;
      career.stars[id]=Math.max(stars,career.stars[id]||0);
      career.records[id]=Math.max(count(game.score),career.records[id]||0);
    }
  }
  // A rodada por pontos também pode terminar sem uma última jogada.
  function finishTimed(career,game,d,stars){
    if(!timed.test(d.id))return [];
    const before=new Set(all(career).filter(a=>a.done).map(a=>a.id));
    const ms=d.sprint?0:Math.max(1,Math.round(game.clock.spent));
    const faster=career.times[d.id]&&ms<career.times[d.id];
    register(career,game,'timed',d.id,stars,d.sprint?undefined:!!faster);
    if(d.sprint&&game.score>0)career.records[d.id]=Math.max(game.score,career.records[d.id]||0);
    if(!d.sprint&&stars){
      career.times[d.id]=Math.min(career.times[d.id]||Infinity,ms)
    }
    return all(career).filter(a=>a.done&&!before.has(a.id));
  }
  return {create,all,update,finishTimed};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Conquistas;
