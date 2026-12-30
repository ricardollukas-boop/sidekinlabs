import {levels,places,scarves,dishes,W,H,dangers,challenges,routes,par,MEL} from './levels.js';
import {X,L,reis,bichos,rolam} from './textos.js';
import {perigo} from './mundos.js';
import {desafio,venceuHoje,sequencia,valores,liberadas,quantas,novas,METAS} from './conquistas.js';
import {Game, profile, starTotal, cleared, count, score, record, contar, CHARGE,clamp} from './core.js';
import {AudioStage} from './audio.js';
import {load,Paint,tex,dish,floors,figuras} from './paint.js';
import {pose} from './critters.js';
import {icon} from './icons.js';
import {skins,unlocked,questTarget} from './skins.js';
import {policy,license} from './legal.js';
// LOCALE
const $=id=>document.getElementById(id);
const surface=$('arena'), ui=$('interface'),shade=$('shade'), game=$('game');
let p=profile(window.Formigada.state.save);
const paint=new Paint(surface),audio=new AudioStage(p);
const keys=new Set(),stick={id:-1,dx:0,dy:0,drag:false};
let view='home',dialog='',g,noticeTimer,chosen=0,touchMark=null,stuck=0,settle=0,ending=0,batch=0;
let recordBefore,starsBefore,mode=null, lastUI='',hint='',hintEnd=0,lastCharge=-1;
let selectedChapter=0,returnFocus=null,firstKey=false;
let previewSkin=0, earnedSkins=[], towards=null;
const size=()=>paint.layout(game.clientWidth,game.clientHeight);

function nice(x) {return x.toFixed(1).replace('.',',')+' s'}
const scoreTag=()=>`<span class="tag">${icon('star')}${starTotal(p)}<i>/${3*levels.length}</i></span>`;
function button(action,title,style='teal',i='',more=''){
  return `<button class="button ${style}" data-do="${action}" ${more}>${i?icon(i):''}${title}</button>`
}
function round(action,name,i,more=''){
  return `<button data-do="${action}" aria-label="${name}" title="${name}" class="round" ${more}>${icon(i)}</button>`
}
const fullButton=()=>view==='play'&&g?'':'<button data-do="prefs" class="round gear" aria-label="'+tr('Idioma, privacidade e créditos','Language, privacy & credits')+'"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.3" ry="9.5"/><path d="M3 9h18M3 15h18"/></svg></button>';
const {state,port}=window.Formigada;
const tr=(a,b)=>state.lang==='pt'?a:b;
let switching=false;
function save(next=state.lang){
  if(switching)return;
  switching=next!==state.lang;
  if(switching){shade.inert=true;notice(tr('Trocando o idioma…','Changing language…'))}
  port.postMessage(JSON.stringify({save:p,lang:next,switchLanguage:switching}));
}
port.onmessage=e=>{
  if(monMsg(e.data))return;
  if(e.data==='save-error'){
    switching=false;shade.inert=false;
    notice(tr('Erro ao salvar. Verifique o espaço livre no aparelho.','Save failed. Check free space on this device.'),5500);
  }
};

/* ---- Anúncios (AdMob) e compra "Remover anúncios" (Google Play), via Java ---- */
const mon={privacy:false,noAds:false,price:'',waitR:null,waitI:null,buying:false,results:0,lastInter:Date.now()};
function monMsg(d){
  if(typeof d!=='string')return false;
  const i=d.indexOf(':');if(i<0)return false;
  const k=d.slice(0,i),v=d.slice(i+1);
  switch(k){
    case 'privacy':mon.privacy=v==='1';if(dialog==='prefs')prefs();return true;
    case 'privacyError':notice('Não foi possível abrir as opções de privacidade. Tente de novo.',4000);return true;
    case 'noads':{
      const changed=mon.noAds!==(v==='1');
      mon.noAds=v==='1';
      if(dialog==='prefs')prefs();
      if(changed&&dialog==='lost'&&canRevive()&&!mon.waitR)result();
      return true;
    }
    case 'price':mon.price=v;if(dialog==='prefs')prefs();return true;
    case 'rewarded':{const f=mon.waitR;mon.waitR=null;f&&f(v);return true}
    case 'inter':{const f=mon.waitI;mon.waitI=null;f&&f(v);return true}
    case 'buy':
      mon.buying=false;
      if(v==='ok')notice(tr('Obrigado! Os anúncios foram removidos.','Thanks! Ads have been removed.'),4500);
      else if(v==='pending')notice(tr('Compra pendente. Os anúncios saem quando o pagamento for confirmado.','Purchase pending. Ads will be removed once payment is confirmed.'),5500);
      else if(v==='fail')notice(tr('A compra não foi concluída. Tente de novo mais tarde.','The purchase was not completed. Please try again later.'),4500);
      if(dialog==='prefs')prefs();
      return true;
    case 'ads':return true;
  }
  return false;
}
function interDue(){
  if(mon.noAds||mode||!g||g.trial||g.i<3)return false;
  mon.results++;
  if(mon.results<3||Date.now()-mon.lastInter<90000)return false;
  return true;
}
function revive(){
  if(!g||g.outcome!=='lost')return;
  g.revived=true;g.outcome='';g.lives=1;g.shield=2.5;ending=0;settle=0;
  dismiss();audio.play('reward');
}
function canRevive(){return !!g&&!mode&&!g.trial&&g.hitType!=='time'&&!g.revived}
port.postMessage('m:hello');
const legalTitle=tr('Política de privacidade','Privacy policy');
function prefs(){
  modal('prefs',`<h2 id="caption">${tr('Ajustes','Settings')}</h2>
    <p>Idioma · Language</p>
    <div class="pair">${['pt','en','es'].map((l,i)=>button(l,['Português','English','Español'][i],state.lang===l?'gold':'teal')).join('')}</div>
    ${mon.noAds?`<p class="noads">${tr('Sem anúncios ✓ Obrigado pelo apoio!','Ad-free ✓ Thanks for your support!')}</p>`:button('noads',tr('Remover anúncios','Remove ads')+(mon.price?' · '+mon.price:''),'gold','',mon.buying?'disabled':'')}
    ${state.ios?button('restore',tr('Restaurar compras','Restore purchases'),'teal'):''}
    ${state.ios?'':button('exitAsk',tr('Sair do jogo','Exit game'),'teal')}
    ${mon.privacy&&!state.ios?button('privacyOptions','Opções de privacidade dos anúncios','teal'):''}
    <div class="options">${button('privacy',legalTitle,'teal')}
    ${button('credits',tr('Créditos e licenças','Credits & licenses'),'simple')}</div>
    <small>Sidekin Labs · Formigada! 1.2.0</small>`,'home','prefs');
}
function privacy(){
  modal('privacy','<h2 id="caption">'+legalTitle+'</h2><div class="helpText">'+policy[state.lang]+'</div>'+button('prefs',tr('Voltar','Back'),'gold'),'prefs','legal');
}
function credits(){
  modal('credits',`<h2 id="caption">${tr('Créditos','Credits')}</h2>
    <p>Formigada! · Sidekin Labs<br>${tr('Arte criada com auxílio de IA.','AI-assisted artwork.')}</p>
    <p>Open Sans · Google Corporation<br>Apache License 2.0</p>
    <details><summary>${tr('Licença da fonte','Font license')}</summary><pre id="license"></pre></details>`,'prefs','legal');
  $('license').textContent=license;
}
window.navBack=()=>{
  if(switching)return true;
  if(document.getElementById('skJogos')){escape();return true}
  if(!dialog&&view==='home')return false;
  escape();return true;
};
window.pauseGame=()=>{interrupt();audio.ctx?.suspend().catch(()=>{})};
let awake=false;
function light(on){
  if(on===awake)return;awake=on;port.postMessage(on?'awake':'idle');
}

function food(i){
  return `<canvas role="img" aria-label="${dishes[i]||'Mel'}" class="food" data-food="${i}" width="182" height="182"></canvas>`
}
async function paintFood(){
  try{
    await load('doce');
    const todos=[...document.querySelectorAll('[data-food]')];
    if(todos.some(el=>+el.dataset.food>=15&&+el.dataset.food<MEL))await load('doce2');
    for(const el of todos){
      if(el.dataset.done)continue;
      dish(el.getContext('2d'),Number(el.dataset.food),91,91,179);
      el.dataset.done='yes';
    }
  }catch{}
}
function notice(text='',dur=2250){
  const box=$('callout');box.textContent=text;
  clearTimeout(noticeTimer);
  if(text)noticeTimer=setTimeout(()=>box.textContent='',dur)
}
function dismiss(){
  const old=returnFocus;
  dialog='';shade.hidden=true;shade.innerHTML='';
  ui.inert=false;notice();
  returnFocus=null;
  if(old&&document.contains(old)&&firstKey)old.focus();
}
function modal(id,contents,close='back',cls=''){
  if(!dialog)returnFocus=document.activeElement;
  dialog=id; stop(); ui.inert=true;shade.hidden=false;
  shade.innerHTML=`<section role="dialog" aria-modal="true" aria-labelledby="caption" class="paper ${cls}">${close?round(close,'Fechar','close','id="close"'):''}${contents}</section>`;
  if(firstKey)(shade.querySelector('.gold')||shade.querySelector('button'))?.focus();
  for(const node of shade.querySelectorAll('canvas[data-ant]'))paintAnt(node,+node.dataset.ant,.12);
  paintFood();
}
function scene(scene,html){
  if(scene!=='play'&&!state.ios)port.postMessage('m:idleAds');
  stop();dismiss();view=game.dataset.scene=scene;surface.hidden=scene!=='play';
  delete ui.dataset.alert;delete ui.dataset.pulse;ui.innerHTML=html;paintFood();
}
function home(){
  batch++;waiting=false;g=null;mode=null;
  const n=cleared(p);
  scene('home',`<div class="tools">${scoreTag()}${round('sound','Ajustar o som',p.sound||p.music?'sound':'mute')}${fullButton()}</div>
    <div class="intro"><div class="wordmark">
      <h1><img src="img/logo.webp" alt="Formigada!"></h1>
      <h2>O assalto ao piquenique</h2>
    </div>
    <nav class="menu">
      <button class="button gold main destaque" data-do="levels">${icon('map')}<span>Fases<small>${n===levels.length?X.todas:X.faseDe(n+1,levels.length)}</small></span></button>
      <div class="pair">${button('dia',X.dia,'teal'+(venceuHoje(p)?'':' novo'),'sol')}${button('conq',X.conq,'teal','trofeu')}</div>
      <div class="pair">${button('skins','Formigas','teal','ant')}${button('trial','Desafios da folha','teal','leaf')}</div>
      <div class="pair"><button class="leafRun corre ${n<15?'fechada':''}" data-do="race">${icon(n<15?'lock':'time')}<span>${X.correria}${n<15?`<small>${X.fase15}</small>`:''}</span></button><button class="leafRun jogos" data-do="jogos">${icon('mais')}<span>${X.maisJogos}</span></button></div>
    </nav></div>`);
}
function smallStars(mask){
  return `<span class="stars" aria-label="${count(mask)} estrelas">${[1,2,4].map(b=>`<span class="${(b&mask)?'filled':''}">${icon('star')}</span>`).join('')}</span>`
}
function map(k){
  batch++;waiting=false;mode=null;g=null;k=clamp(k,0,places.length-1);selectedChapter=k;
  const n=cleared(p);
  const html=levels.slice(5*k,5*k+5).map((l,idx)=>{
    const i=k*5+idx,locked=i>n,r=p.records[i];
    return `<button data-do="pick" data-value="${i}" aria-label="Fase ${i+1}, ${l.name}${locked?', bloqueada':''}" class="stage ${locked?'locked':n===i?'next':''}">
      <span class="plate">${food(i)}<strong>${i+1}</strong>${locked?icon('lock'):''}</span>
      <span class="detail"><b>${l.name}</b>${smallStars(r.mask)}${r.time?`<span class="record">${icon('time')}${nice(r.time)}</span>`:''}</span></button>`
  }).join('');
  scene('map',`<div id="chapter" class="place${k}"><div class="mapTop">${round('home','Início','home')}<h2>${places[k]}</h2>${scoreTag()}</div>
      <div class="stages">${html}</div>
      <nav aria-label="Fases" class="tabs">${places.map((_,j)=>button('chapter',(5*j+1)+'–'+(5*j+5),(j===k?'gold':'teal')+(5*j>n?' fechado':''),5*j>n?'lock':'',`data-value="${j}" aria-pressed="${k===j}" aria-label="${places[j]}"`)).join('')}</nav></div>`);
}
function trial(){
  if(view!=='home')home();
  const acts=['Desvie das gotas','Corra e se esconda','Escape das rajadas','Fuja da nevasca','Prenda na geleia'];
  modal('trial',`<h2 id="caption">Desafios da folha</h2>
    <p>Traga o doce e <b>3 gotas de mel</b> para casa.</p>
    <div class="trailGrid">${challenges.map((l,j)=>`<button class="trail trail${j}" data-do="playTrial" data-value="${j}" aria-label="${l.name}">
      <img src="img/route-${routes[j]}.webp" alt="">
      ${p.runs[j]?`<span class="best">${icon('tick')} ${nice(p.runs[j])}</span>`:''}
      <span class="label"><b>${l.name}</b><span>${acts[j]}</span></span>
    </button>`).join('')}</div>
    <div class="stamp">${icon('leaf')} ${p.coverBest===5?'Folha de Ouro conquistada!':p.runs.filter(Boolean).length+'/5 · Vença os cinco e ganhe a Folha de Ouro.'}</div>`,'home','challenge');
}
function paintAnt(el,k,t,scale=1){
  const c=el.getContext('2d'),w=el.width,h=el.height;
  const r=Math.min(w*.554,h*.765);
  c.clearRect(0,0,w,h);
  c.save();c.translate(w*.476,h*.52);c.rotate(-.042);
  c.drawImage(pose(p.scarf,t,k,scale),-r,-r,2*r,2*r);c.restore();
}
function skinTone(s){return `--tint:${s.tint};--deep:${s.shade}`}
function collection(k=p.skin){
  if(!Number.isInteger(k)||!skins[k])return;
  previewSkin=k;
  const s=skins[k],has=unlocked(p,k),equip=k===p.skin;
  const count=skins.filter((s,j)=>unlocked(p,j)).length;
  const canTry=!g||!!g.outcome;
  const advance=k<11&&questTarget(p,k)>cleared(p);
  const detail=k===5?Math.min(45,starTotal(p))+'/45 ★ · '+p.runs.filter(Boolean).length+'/5':(k===6?'Melhor · ':'')+p.awards[k]+' de '+s.need;
  const action=equip?button('closeSkins','Em uso','teal','tick'):
    has?button('wear','Usar na turma','gold','ant'):
    canTry?button('quest',advance?'Avançar · fase '+(cleared(p)+1):'Tentar agora','gold','play'):button('noop','Bloqueada','muted','lock','disabled');
  const repeat=dialog==='skins';
  modal('skins',`<h2 id="caption">Minha colônia <span>${count} / ${skins.length}</span></h2>
    <div class="albumGrid">
      <div class="species" style="${skinTone(s)}">
        <div class="poseWrap"><canvas aria-hidden="true" id="hero" width="420" height="300"></canvas></div>
        <div class="specText"><h3>${s.name}</h3><div>${s.task}</div>
          <div class="badge">${has?icon('tick')+(equip?'Em uso':'Liberada'):icon('lock')+detail}</div>
        </div>
      </div>
      <div class="thumbs">${skins.map((a,i)=>`<button data-do="preview" data-value="${i}" aria-label="${a.name}" aria-pressed="${k===i}" style="${skinTone(a)}">
        <canvas data-ant="${i}" width="180" height="122" aria-hidden="true"></canvas>
        <b>${a.name}</b>
        ${p.skin===i?'<i class="worn">'+icon('tick')+'</i>':!unlocked(p,i)?'<i>'+icon('lock')+'</i>':''}
        </button>`).join('')}</div>
      <div class="albumActions">${button('dress','Lenços','teal','scarf')}${action}</div>
    </div>`,'closeSkins', 'album'+(repeat?' repeat':''));
  paintAnt($('hero'),k,.15,2);
}
function avatar(){
  if(!g||!$('portrait'))return;
  const el=$('portrait');
  el.hidden=!p.skin;$('pipa').hidden=!!p.skin;
  if(!p.skin)return;
  const s=skins[p.skin],c=el.getContext('2d');
  el.setAttribute('aria-label','Pipa · '+s.name);
  c.fillStyle=s.shade;c.fillRect(0,0,96,96);
  c.drawImage(pose(p.scarf,0,p.skin,2),-64,-38,175,175);
}
function availableReward(){
  if(!earnedSkins.length){
    if(towards==null)return '';
    const k=towards,s=skins[k],value=p.awards[k];
    return `<button class="reward progressReward" data-do="preview" data-value="${k}" style="${skinTone(s)}">
      <canvas width="128" height="90" data-ant="${k}"></canvas>
      <span>${s.name} · ${value} de ${s.need}
        <i style="--filled:${Math.round(100*value/s.need)}%"></i>
      </span>${icon('lock')}
    </button>`;
  }
  const k=earnedSkins.at(-1),s=skins[k];
  return `<button class="reward" data-do="preview" data-value="${k}" style="${skinTone(s)}">
    <canvas width="128" height="90" data-ant="${k}"></canvas>
    <span>${earnedSkins.length>1?'Novos visuais':'Novo visual'} · ${earnedSkins.map(i=>skins[i].name).join(' e ')}</span>
  </button>`;
}
function wardrobe(){
  const total=starTotal(p);
  modal('dress',`<h2 id="caption">Lenços da Pipa</h2>
    <div class="fit"><canvas width="200" height="130" aria-label="Pipa com o lenço ${scarves[p.scarf].name}" id="model"></canvas>${scoreTag()}</div>
    <div class="scarves">${scarves.map((a,j)=>{
      const locked=total<a.need, sel=p.scarf===j;
      return `<button class="swatch ${locked?'lockscarf ':''}${sel?'on':''}" title="${a.name}" aria-pressed="${sel}" data-value="${j}" data-do="scarf">
        <svg viewBox="0 0 80 62" aria-hidden="true"><linearGradient id="fabric${j}" y2="1" x2=".32" gradientUnits="objectBoundingBox">${(j===5?['#ff486a','#ffe75b','#27daa3','#59bcff','#ac79ff']:a.colors).map((col,s,cs)=>`<stop offset="${s/(cs.length-1)}" stop-color="${col}"/>`).join('')}</linearGradient>
        <g fill="url(#fabric${j})" stroke="${a.colors[2]}" stroke-width="1.9"><path d="M58 16 Q65 4 78 4 Q73 17 59 17Q78 18 78 33Q62 29 57 18 M6 12 Q30 23 57 14 Q46 40 28 57Q10 38 6 12Z"/><circle cx="57" cy="17" r="6"/></g><path d="M10 18Q32 29 51 19" fill="none" stroke="white" stroke-width="2" opacity=".58"/></svg>
        <span>${a.name}</span>${sel?`<i>${icon('tick')}</i>`:locked?`<i>${icon('star')}${a.need}</i>`:''}</button>`
    }).join('')}</div>${button('skins','Formigas','simple','ant')}`,'skins','wardrobe');
}
function settings(){
  modal('sound',`<h2 id="caption">Som do jogo</h2>
    <div class="options">${button('music','Música '+(p.music?'ligada':'desligada'),p.music?'teal':'muted','music',`aria-pressed="${p.music}"`)}
    ${button('effects','Efeitos '+(p.sound?'ligados':'desligados'),p.sound?'teal':'muted',p.sound?'sound':'mute',`aria-pressed="${p.sound}"`)}
    </div>${button('back','Pronto','gold')}`);
}
function pause(){
  modal('pause',`<div class="over">${mode?'Correria':g.dia?X.dia:g.trial?'Desafios da folha':'Fase '+(g.i+1)} · ${places[Math.floor(g.i/5)]}</div>
    <h2 id="caption">${g.l.name}</h2>
    <div class="progress">${food(g.i)} <span>${icon('time')}${nice(mode?mode.left:g.t)}${g.dia?' · '+X.regra[g.dia.regra][0]:''}${!mode&&!g.trial?' · ★ até '+par[g.i]+' s':''}</span></div>
    ${button('resume','Continuar','gold big','play')}
    <div class="pair side">${button('restart','Reiniciar','teal','replay')}${backButton('teal')}</div>
    <div class="row">${round('help','Como jogar','help')}${round('skins','Formigas','ant')}${round('sound','Ajustar o som',p.sound||p.music?'sound':'mute')}${fullButton()}</div>`,'resume','pause');
}
function backButton(cls='simple'){
  return g.dia?button('home',X.inicio,cls,'home'):g.trial?button('trial','Desafios',cls,'leaf'):mode?button('home','Início',cls,'home'):button('toMap','Fases',cls,'map');
}
function help(){
  modal('help',`<h2 id="caption">Como jogar</h2><div class="helpText">
    <p>Arraste para guiar Pipa. Toque no chão para andar em linha reta ou use as setas e WASD.</p>
    <p>Junte as formigas com <b>+</b>. O formigueiro só abre com <b>3 gotas de mel e o doce</b>. Escolha a ordem. Com o doce, procure passagens largas.</p>
    ${g.rain?'<p>O círculo vermelho mostra onde a gota grande vai cair. O anel dourado indica quem está em risco. Se for Pipa ou o doce, você perde um coração. Se for uma companheira, busque outra com <b>+ laranja</b>. A garoa é inofensiva e as poças deixam a fila lenta.</p><p><b>Três esquivas seguidas</b> recarregam a Arrancada. Duas gotas juntas contam como uma onda, com no máximo uma perda.</p>':''}
    ${g.hunter?'<p>Fuja da língua. Se ela atingir Pipa ou o doce, você perde um coração. <b>Com o doce, pare sob uma folha</b> até o anel fechar. O formigueiro fica trancado até o tamanduá perder seu rastro.</p>':''}
    ${g.hand?'<p>A sola vermelha avisa onde vem a chinelada. Se atingir Pipa ou o doce, você perde um coração. Se atingir a fila, busque outra formiga no <b>+ laranja</b>.</p><p><b>Atraia a mão para a geleia</b>, espere a marca aparecer e use a Arrancada para tirar a fila toda do vermelho. A sola gruda e a Arrancada recarrega. Escape nas duas poças e conclua a entrega para ganhar Amora.</p>':''}
    ${!g.rain&&!g.hunter&&!g.hand&&!g.trial?'<p>Se um inseto tocar a fila, sai uma formiga. Busque o <b>+ laranja</b> e retome o doce onde caiu. Se Pipa estiver sozinha, ela perde um coração.</p><p>O besouro sai da trilha para perseguir a fila. Saia da faixa laranja ou use a Arrancada de frente para atordoá-lo.</p>':''}
    ${g.mundo?X.ajuda[g.mundo.tipo]:''}
    ${g.dia?'<p><b>'+X.regra[g.dia.regra][0]+'.</b> '+X.regra[g.dia.regra][1]+'</p>':''}
    ${g.forecast.length?'<p>Se vier vento ou neve, toque na folha ou corra até o escudo antes que o tempo acabe.</p>':''}
    <p>${icon('bolt')} Toque em <b>Arrancada</b> ou aperte espaço para correr. Cada gota de mel recarrega a Arrancada.</p>
    <p>${g.dia?X.explica:g.trial?'Complete os cinco desafios para ganhar a Folha de Ouro.':mode?'Cada entrega dá tempo extra. Uma gota de mel vale mais 2 segundos.':'Ganhe uma estrela pela entrega, outra por terminar em até '+par[g.i]+' s e a terceira por manter todos os corações e formigas. O tempo só vale para a estrela extra. As estrelas ficam guardadas.'}</p>
    <p>${icon('minus')} A lupa mostra a fase inteira. Esc ou P pausa o jogo.</p></div>${button('resume','Continuar','gold','play')}`);
}
function race(){
  modal('race',`<h2 id="caption">Correria</h2>
    <div class="medal">${icon('time')}</div>
    <p>Quantos doces você consegue entregar? Comece com 50 segundos e três corações. A próxima fase vem de surpresa.</p>
    <p>Traga o doce e as <b>3 gotas de mel</b>. Uma entrega rende <b>+18 s</b> e cada gota, <b>+2 s</b>. Os corações que sobraram seguem com você.</p>
    <div class="stamp">Melhor sequência · ${p.bestRush} ${p.bestRush===1?'entrega':'entregas'}</div>
    ${button('raceStart','Começar','gold big','play')}`,'home','quick');
}
function raceStart(){
  if(cleared(p)<15)return;
  mode={left:50,lives:3,n:0,bag:[],previous:p.bestRush};
  advanceRace();
}
function advanceRace(){
  if(!mode.bag.length)mode.bag=levels.map((_,j)=>j).filter(j=>j<Math.max(15,cleared(p)));
  const i=mode.bag.splice(Math.floor(Math.random()*mode.bag.length),1)[0];
  enter(i,true);
}
function stageHint(i){
  if(g.dia)return X.regra[g.dia.regra][1];
  if(X.dica[i])return X.dica[i];
  if(g.hand)return 'Atraia o chinelo para a geleia. Saia da marca vermelha com a Arrancada!';
  if(g.rain)return 'Tire a fila toda do vermelho. Três esquivas recarregam a Arrancada!';
  if(g.hunter)return 'Fuja da língua. Toque na folha para se esconder.';
  if(g.trial)return 'Busque as formigas com +. Ao sinal, corra para a folha.';
  const more={0:'Arraste até as formigas com +. Traga o doce e as 3 gotas de mel.',1:'Cada gota de mel recarrega a Arrancada.',2:'Na volta, o doce precisa de mais espaço.',
    4:'Cascudo vai atacar. Saia da faixa vermelha.',5:'Desvie dos mirtilos que rolam pela mesa.',
    6:'Use a Arrancada para sair da geleia.',10:'Quando a vespa vier, saia do círculo vermelho.',
    14:'Só falta o bolo. Cascudo e a vespa estão de olho!'};
  return more[i]||'';
}
function hud(){
  return `<div id="bar">
    <div id="skyHud"><span id="seconds"></span><div><b id="warning" role="alert"></b><strong>Corra até a folha!</strong></div></div>
    <div id="mission"><img src="img/pipa.png" alt="Pipa" id="pipa"><canvas id="portrait" hidden width="96" height="96"></canvas><div><div class="placeName" id="phase"></div>
    <strong id="goal" aria-live="polite"></strong></div></div>
    <div id="stats"><div id="heartbar">${icon('heart').repeat(3)}</div><div class="drops">${food(MEL)}<b id="honey"></b></div>
      ${g.rain?'<span id="streak" role="img">'+icon('water').repeat(3)+'</span>':''}
      ${g.hand?'<span id="traps" role="img"><i></i><i></i></span>':''}
      ${mode||g.dia?.limite?'<span id="clock" aria-label="Segundos restantes"></span>':!g.trial?'<span id="speed" title="Tempo para a estrela extra">'+icon('star')+'<span></span></span>':''}
    </div>
    <div class="actions">${round('zoom','Mostrar a fase inteira','minus','id="zoom"')}${round('pause','Pausar','pause')}</div>
  </div>
  <div id="stick"><div id="knob"></div></div>
  <div id="tip" role="status"></div>
  <button id="rush" aria-label="Arrancada" data-do="rush"><span>${icon('bolt')}</span><b>Arrancada</b></button>`
}
async function enter(i,quick=false){
  const dia=i===-100?doDia||desafio(p):null;
  if(!dia&&(!Number.isInteger(i)||i< -challenges.length||i>=levels.length||i>cleared(p)))return;
  if(!quick)mode=null;
  chosen=i;waiting=true;const token=++batch;
  stop();let done=false;
  const timer=setTimeout(()=>{
    if(!done&&batch===token)modal('load','<h2 id="caption">Preparando a fase…</h2>','home');
  },280);
  try {
    const next=new Game(i,dia);
    const art=next.hand?['chinelo']:next.hunter?['folha','tamandua']:next.forecast.length||next.mundo?.tipo==='garden'?['folha']:[];
    await Promise.all([...figuras(next.i),floors[Math.floor(next.i/5)],...art].map(load));
    if(batch!==token)return;
    g=next;if(mode)g.lives=mode.lives;
    if(!state.ios){
      port.postMessage('m:idleAds');
      if(!mode&&!g.trial&&!mon.noAds){
        port.postMessage('m:prepR');
        if(g.i>=3&&mon.results>=2)port.postMessage('m:prepI');
      }
    }
    ending=settle=0;lastUI='';hint='';hintEnd=0;lastCharge=-1;
    starsBefore=starTotal(p);recordBefore={...p.records[i]};
    if(!mode||!mode.n){earnedSkins=[];towards=null}
    scene('play',hud());size();paint.init(g);refresh();avatar();game.classList.toggle('semCorrida',g.dia?.regra==='semarrancada');
    paint.draw(g,p,0,p.wide,0,null);
    say(quick?(mode.n===0?'Arraste para começar!':'Entrega feita! +18 segundos'):stageHint(i),quick?1.4:2.6);
    if(document.hidden)pause();
  }catch(err){
    if(batch!==token)return;
    modal('error',`<h2 id="caption">A fase não abriu</h2>
      <p>Feche e abra o jogo ou tente de novo.</p>${button('reload','Tentar de novo','gold','replay')}`,'home');
  }finally{if(batch===token)waiting=false;done=true;clearTimeout(timer)}
}
function say(text,span=1.75){
  hint=text; hintEnd=g.t+span;
  $('tip').textContent=text;
}
 
function refresh(){
  if(hint&&g.t>hintEnd)say('');
  const ready=g.cool===0&&g.dash===0;
  const pct=ready?100:Math.round((1-g.cool/CHARGE)*98);
  if(pct!==lastCharge){
    lastCharge=pct;$('rush').style.setProperty('--pct',pct+'%');
    $('rush').classList.toggle('waiting',!ready);
  }
  const s=g.storm, alert=s?(s.hit?s.hidden?'under':'exposed':'seek'):'';
  if(s&&!s.hit){
    const left=s.len+ s.start-g.t, timer=$('seconds');
    const amt=Math.round(100*left/s.len);
    if(timer.dataset.amt!==''+amt){
      timer.style.setProperty('--left',amt+'%');
      timer.textContent=Math.ceil(left);timer.dataset.amt=amt;
    }
  }
  const h=g.hunter,b=g.hand?.attack, danger=g.rain?.drops.some(d=>!d.done)||b&&!b.done;
  const stuck=b?.done&&b.glue>=0&&b.age-b.delay<2.66;
  const mood=h?(h.leaf>=0?h.covered?'A salvo':'Escondendo…':h.attack?'Língua!':h.lost?'Despistado':'Farejando'):stuck?'Grudou!':danger?'Desvie!':'';
  const aviso=perigo(g);
  const left=mode?Math.ceil(mode.left):g.dia?.limite?Math.max(0,Math.ceil(g.dia.limite-g.t)):g.trial?'':Math.max(0,Math.ceil(par[g.i]-g.t)),key=[g.carry,g.lives,g.mates.length,g.honey,p.wide,left,alert,g.passed,g.needCover,mood,g.dropped,g.losses,g.missing,g.rain?.streak,g.hand?.trapped,aviso].join();
  if(key===lastUI)return; lastUI=key;
  ui.dataset.alert=alert;
  if(alert==='seek')$('warning').textContent=dangers[s.type]+'!';
  if(mode||g.dia?.limite){
    $('clock').textContent=left+'s';$('clock').classList.toggle('urgent',left<10);
  }else if(!g.trial){
    $('speed').lastChild.textContent=left?left+'s':'';
    $('speed').classList.toggle('dim',!left);
    $('speed').setAttribute('aria-label',left?'Estrela extra · '+left+' segundos':'Estrela extra fora do prazo');
  }
  const base=mode?'Correria · '+mode.n+' '+(mode.n===1?'entrega':'entregas'):g.trial?g.l.name:'Fase '+(g.i+1)+' · '+g.l.name;
  $('phase').textContent=aviso?(aviso==='salvo'?X.salvo:X.perigo[g.mundo.tipo]):mood?(g.trial?g.l.name:'Fase '+(g.i+1))+' · '+mood:base;
  ui.dataset.pulse=h?.leaf>=0||stuck||aviso==='salvo'?'safe':h?.attack||danger||aviso?'danger':g.missing?'missing':g.rain?'wet':'';
  const article=[4,6,7,10,11,13,22,27,28,29].includes(g.i)?'a ':g.i===12||g.i===26?'as ':'o ';
  const name=g.i===4||g.i===16?dishes[g.i]:dishes[g.i].split(' ')[0];
  const action=g.needCover?(h.leaf>=0?'Espere sob a folha':'Pare sob a folha'):
    g.seekHoney?'Busque o mel · '+g.honey+'/3':
    g.gathered?(g.carry?'Volte ao formigueiro':g.dropped?'Retome o doce':'Pegue '+article+name.toLowerCase()):
    (g.missing?'Resgate a formiga':'Reúna a turma')+' · '+g.mates.length+'/'+g.friends.length;
  if($('goal').textContent!==action)$('goal').textContent=action;
  $('honey').textContent=g.honey+'/3';
  if(g.hand){
    $('traps').setAttribute('aria-label',count(g.hand.trapped)+'/2 armadilhas de geleia');
    [...$('traps').children].forEach((v,i)=>v.classList.toggle('done',!!(g.hand.trapped&(1<<i))));
  }
  if(g.rain){
    const n=g.rain.streak?1+(g.rain.streak-1)%3:0,el=$('streak');
    const detail=n+'/3 esquivas';
    el.title=detail;el.setAttribute('aria-label',detail);
    [...el.children].forEach((node,i)=>node.classList.toggle('clean',i<n));
  }
  $('heartbar').setAttribute('aria-label',g.lives+' corações');
  [...$('heartbar').children].forEach((node,i)=>node.classList.toggle('dim',i>=g.lives));
  const z=$('zoom'),title=p.wide?'Aproximar a câmera':'Mostrar a fase inteira';
  if(z.title!==title){z.setAttribute('aria-label',title);z.title=title;z.innerHTML=icon(p.wide?'plus':'minus')}
}
const hits={berry:'mirtilo',beetle:'besouro',boss:'rei Cascudo',wasp:'vespa'};
const quem=k=>{const m=Math.floor(g.i/5);return k==='boss'?reis[m]:k==='beetle'&&bichos[m]||k==='berry'&&rolam[m]||hits[k]};
function react(){
  while(g.events.length){
    const e=g.events.shift();
    paint.burst(e);audio.play(e.kind,e.data);
    const before=p.awards.slice();
    switch(e.kind) {
      case 'mareAviso':if(!g.viuMare){g.viuMare=true;say(X.sobe,2.4)}break;
      case 'mareFugiu':case 'regaFugiu':if(!hint||g.t>hintEnd-.3)say(X.fugiu,1.1);break;
      case 'luzPegou':if(!g.viuLuz){g.viuLuz=true;say(X.luz,1.6)}break;
      case 'luzPassou':if(!hint||g.t>hintEnd-.3)say(X.passou,1.1);break;
      case 'dentada':if(!g.viuLagarta){g.viuLagarta=true;say(X.aCaixa,2)}else if(e.data>=3&&(!hint||g.t>hintEnd-.3))say(X.sumiu,1.3);break;
      case 'open':
        say('Formigueiro aberto! Volte com o doce.',1.45);break;
      case 'sealed':
        say(g.carry?'Trancado! Busque todo o mel.':g.fullPantry?'Falta trazer o doce!':'A entrada pede 3 gotas de mel e o doce.',1.9);
        break;
      case 'glue':
        say('Grudou! '+count(e.data)+'/2 geleias · Arrancada pronta.',1.55);break;
      case 'slap':
        if(!e.data&&g.hand.n===1&&g.hand.attack.glue<0)say('Boa esquiva! Mire na geleia rosa.',1.55);
        break;
      case 'forecast':
        touchMark=null;say('');
        break;
      case 'hide':stop();say('Turma protegida!',g.storm.duration);break;
      case 'exposed':stop();say('Fora do abrigo!',g.storm.duration);break;
      case 'clear':
        if(e.data)say('Arrancada pronta!',1.2);
        break;
      case 'separate':
        touchMark=null;say((g.rain?'Gota! ':g.hand?'Chinelada! ':g.hitType&&X.nome[g.hitType]&&g.mundo&&g.shield>1.66?X.nome[g.hitType]+'! ':'')+'−1 formiga. '+(e.data?'O doce caiu. ':'')+'Busque o + laranja.',2.25);
        break;
      case 'dodge':
        if(e.data%3===0)say('3 esquivas! Arrancada pronta.',1.4);
        else if(!hint||g.t>hintEnd-.28)say('Esquiva · '+e.data%3+'/3',.82);
        break;
      case 'chase':
        if(!g.charged){g.charged=true;say('Saia da faixa ou ataque de frente com a Arrancada!',1.73)}
        break;
      case 'scent':say('Ele segue o doce! Pare sob uma folha.');break;
      case 'escape':
        say(g.carry&&!g.fullPantry?'Despistado! Busque o mel.':'Ele perdeu seu rastro!',1.55);
        break;
      case 'inhale':
        if(!g.warned){g.warned=true;say('Saia da área vermelha!',1.22)}
        break;
      case 'need':{
        const n=g.friends.length-g.mates.length;
        say(n===1?'Falta uma formiga com +.':'Faltam '+n+' formigas com +.');
        break;
      }
      case 'friend':
        if(g.gathered)say(g.dropped?'Volte ao doce que caiu.':g.fullPantry?'Pegue o doce!':'Pegue o mel e o doce na ordem que quiser.',1.7);
        else if(g.mates.at(-1)?.replace)say('De volta à fila!',1);
        else if(g.i===0&&g.mates.length===1)say('Proteja o fim da fila do besouro.',2.5);
        break;
      case 'honey':
        if(mode){mode.left+=2;say('Mel! +2 segundos',1)}
        else if(g.honey===3)say('Todo o mel foi recolhido!',1.2);
        else if(g.dashes>0)say('Arrancada pronta!',1);
        break;
      case 'jam':say(g.hand?'Espere a marca e use a Arrancada!':'Geleia! Use a Arrancada.',1.35);break;
      case 'pickup':say(g.needCover?'Pare sob uma folha para despistar o tamanduá.':!g.fullPantry?'Falta mel! Siga a gotinha dourada.':g.l.boss?g.i<15?'Cuidado com o rei Cascudo!':L('Cuidado com ','Beware of ','¡Cuidado con ')+reis[Math.floor(g.i/5)]+'!':'Procure uma passagem larga.',2.05);break;
      case 'narrow':say('O doce não passa. Contorne o obstáculo.');break;
      case 'hurt':
        say(X.nome[e.data]?X.nome[e.data]+L(' · −1 coração',' · −1 heart',' · −1 corazón'):dangers[e.data]?dangers[e.data]+' · −1 coração':'Cuidado com '+(e.data==='wasp'?'a ':'o ')+quem(e.data)+'!',1.72);
        break;
      case 'stun':
        if(e.data==='beetle'||e.data==='boss')say((g.i<15?'Besouro atordoado!':L('Atordoado!','Stunned!','¡Aturdido!'))+(unlocked(p,4)||mode||p.tasks.beetles&(1<<g.i)?'':' Conclua para pontuar em Estelar.'),1.5);
        break;
      case 'won':
        contar(g,p);
        if(mode){mode.n++;mode.left+=18;mode.lives=g.lives;p.bestRush=Math.max(p.bestRush,mode.n)}
        else record(g,p);
        // Fall through and stop input during the delivery animation.
      case 'lost':if(e.kind==='lost')contar(g,p);say('');stop();break;
    }
    const changed=p.awards.some((v,k)=>v!==before[k]);
    if(e.kind==='won'||e.kind==='lost'||changed)save();
    if(e.kind==='won'||e.kind==='lost')anunciar();
    if(changed){
      skins.forEach((s,k)=>{
        if(before[k]<s.need&&unlocked(p,k))earnedSkins.push(k);
      });
      // Show the most relevant new progress in the results, even on a replay.
      towards=[8,9,10,11,2,3,7,4,1].find(k=>p.awards[k]>before[k]&&!unlocked(p,k))??null;
    }
  }
}
function result(){
  const won=g.outcome==='won';
  if(won&&mode){advanceRace();return}
  if(!won){
    const advice={
      slap:'Atraia a mão até a geleia. Assim que a marca aparecer, use a Arrancada para tirar a fila inteira pela lateral da sola.',
      rain:'Tire a fila inteira do círculo vermelho. A Arrancada junta a turma e ajuda a escapar da gota.',
      anteater:'Antes de a língua avançar, saia da área vermelha ou se esconda sob uma folha. Espere o anel fechar para despistar o tamanduá.',
      berry:'O rastro pontilhado mostra por onde o mirtilo vai rolar.',
      beetle:'Espere o besouro passar ou atravesse com a Arrancada.',
      boss:'Saia da faixa vermelha antes da investida do rei Cascudo.',
      wasp:'Saia do círculo vermelho antes do pouso da vespa.',
      ...X.conselho,...(g.i>=15?X.perto:{}),
    }[g.hitType]||'Toque na folha ou use a Arrancada para chegar ao escudo antes que o tempo acabe.';
    modal('lost',`<div class="over">${mode?'Correria':g.dia?X.dia:g.trial?g.l.name:'Fase '+(g.i+1)}</div>
      <h2 id="caption">${g.hitType==='time'?'Tempo esgotado!':'Por um triz!'}</h2>
      <div class="medal loss">${icon(mode?'time':'heart')}</div>
      ${mode?`<p>${mode.n} ${mode.n===1?'entrega':'entregas'} nesta corrida</p>
      <div class="stamp">${mode.n>mode.previous?'Novo recorde':'Recorde'} · ${p.bestRush}</div>`:`<p>${advice}</p>`}
      ${canRevive()?button('revive',mon.noAds?tr('Continuar com 1 vida','Continue with 1 life'):'▶ Ver anúncio para ganhar 1 vida','teal big','heart'):''}${availableReward()}${button('restart','Tentar de novo','gold big','replay')}
      ${backButton()}`,'','quick');
    return;
  }
  if(g.dia){
    modal('won',`<div class="over">${X.dia} · ${X.regra[g.dia.regra][0]}</div>
      <h2 id="caption">${X.ganhou}</h2>
      <div class="chama acesa grande">${icon('fogo')}<b>${p.daily.seq}</b><span>${X.seguidos(p.daily.seq)}<small>${X.melhor} · ${p.daily.melhor}</small></span></div>
      <div class="times">${icon('time')}<b>${nice(g.t)}</b></div><p>${X.feito}</p>
      ${availableReward()}${button('home',X.inicio,'gold big','home')}${button('restart',X.denovo,'simple','replay')}`,'','quick');
    return;
  }
  if(g.trial){
    const gold=p.coverBest===5;
    modal('won',`<div class="over">Desafios da folha · ${g.l.name}</div>
      <h2 id="caption">${gold?'Folha de Ouro!':'Entrega feita!'}</h2>
      <div class="medal ${gold?'golden':''}">${icon('leaf')}</div>
      <div class="stamp">${nice(g.t)} · Seu recorde é ${nice(p.runs[-1-g.slot])}</div>
      <p>${gold?'A Folha de Ouro é sua!':p.runs.filter(Boolean).length+'/5 · Vença os desafios que faltam para ganhar a Folha de Ouro.'}</p>
      ${g.hand&&!unlocked(p,6)?'<p>Amora · '+count(g.hand.trapped)+'/2 geleias. Escape nas duas na mesma partida.</p>':''}
      ${availableReward()}${button('trial','Escolher desafio','gold big','leaf')}${button('restart','Jogar de novo','simple','replay')}`,'','quick');
    return;
  }
  const earned=score(g),objectives=['Doce e todo o mel','Em até '+par[g.i]+' s','Sem perdas'];
  const unlock=scarves.find(a=>a.need>starsBefore&&a.need<=starTotal(p));
  const best=p.records[g.i].time,final=g.i%15===14;
  modal('won',`<div class="over">Fase ${g.i+1} · ${g.l.name}</div>
    <h2 id="caption">${final?'Banquete completo!':earned===7?'Entrega perfeita!':'Entrega feita!'}</h2>
    <div class="report"><div class="winTreat">${food(g.i)}</div>
      <div class="goals">${objectives.map((name,i)=>{
        const hit=earned&(1<<i);
        return `<div class="${hit?'filled':''}" style="--delay:${i*.12}s" aria-label="${name} · ${hit?'sim':'não'}">${icon('star')}${name}</div>`
      }).join('')}</div></div>
    <div class="times">${icon('time')}<b>${nice(g.t)}</b>${recordBefore.time?best<recordBefore.time?' · Novo recorde!':' · Melhor '+nice(best):' · Primeiro tempo'}</div>
    ${earned&4?'':'<small>Para a última estrela, mantenha os corações e a fila intactos.</small>'}
    ${unlock?`<div class="prize">${icon('scarf')} Novo lenço · ${unlock.name}</div>`:''}
    ${availableReward()}${button(final?'feast':'next',final?'Ver o banquete':'Próxima fase','gold big',final?'star':'play')}
    <div class="pair side">${button('restart','Repetir','simple','replay')}${button('toMap','Fases','simple','map')}</div>`,'','result');
}
function feast(){
  const meta=g&&g.i>=15?15:0;
  modal('feast',`<div class="over">Festa no formigueiro</div>
    <h2 id="caption">Mesa para todos!</h2>
    <div class="dinner">${levels.slice(meta,meta+15).map((l,i)=>food(meta+i)).join('')}</div>
    <p>${meta?X.banquete2:`Pipa e a turma trouxeram os 15 doces. O modo <b>Correria</b> está liberado!<br>${X.viagem}`}</p>
    <div class="pair">${meta?button('home',X.inicio,'teal','home'):button('race',X.correria,'teal','time')}${meta?button('race',X.correria,'gold','time'):button('next',X.irPraia,'gold','play')}</div>`,'home','feast');
}
/* ---- Desafio do dia e conquistas ---- */
let doDia=null;
function diario(){
  if(view!=='home')home();
  const d=doDia=desafio(p),r=X.regra[d.regra],feito=venceuHoje(p),seq=sequencia(p);
  modal('dia',`<h2 id="caption">${X.dia}</h2>
    <div class="dia"><div class="winTreat">${food(d.i)}</div><div><b>${levels[d.i].name}</b><span>${icon(d.regra==='relogio'?'time':d.regra==='escuro'?'lock':d.regra==='umavida'?'heart':'bolt')} ${r[0]}${d.limite?' · '+d.limite+' s':''}</span><small>${r[1]}</small></div></div>
    <div class="chama ${seq?'acesa':''}">${icon('fogo')}<b>${seq}</b><span>${X.seguidos(seq)}<small>${X.melhor} · ${p.daily.melhor} &nbsp; ${X.total} · ${p.daily.total}</small></span></div>
    <p>${feito?X.feito:X.explica}</p>
    ${button('diaJogar',feito?X.denovo:X.jogar,'gold big','play')}`,'home','quick diario');
}
function quadro(){
  if(view!=='home')home();
  const v=valores(p),tem=liberadas(p);
  modal('conq',`<h2 id="caption">${X.conq} <span>${quantas(p)} / 30</span></h2>
    <div class="conquistas">${X.conquistas.map(([nome,texto],k)=>{
      const m=METAS[k],n=m.findIndex(x=>v[k]<x),meta=n<0?m[2]:m[n],pct=Math.min(100,Math.round(100*v[k]/meta));
      return `<div class="conquista ${n<0?'cheia':''}"><div class="medalhas" aria-hidden="true">${[0,1,2].map(j=>`<i class="m${j} ${tem&(1<<(k*3+j))?'tem':''}">${icon('trofeu')}</i>`).join('')}</div>
        <div><b>${nome}</b><small>${texto(meta)}</small><span class="barra"><u style="width:${pct}%"></u><em>${n<0?X.completa:Math.min(v[k],meta)+' / '+meta}</em></span></div></div>`}).join('')}</div>`,'home','conq');
}
let filaConq=[],mostrando=false;
function anunciar(){
  const lista=novas(p);
  if(lista.length>4&&view==='home'){filaConq=[X.jaTem(lista.length)];save()}
  else for(const i of lista){filaConq.push([X.conquistas[Math.floor(i/3)][0],i%3]);}
  if(lista.length&&view!=='home')save();
  proximaConq();
}
function proximaConq(){
  if(mostrando||!filaConq.length)return;
  mostrando=true;const x=filaConq.shift(),el=document.createElement('div');
  el.className='selo';el.setAttribute('role','status');
  el.innerHTML=typeof x==='string'?`<i class="m2 tem">${icon('trofeu')}</i><span>${x}</span>`:`<i class="m${x[1]} tem">${icon('trofeu')}</i><span><small>${X.novaConq}</small>${x[0]} ${['I','II','III'][x[1]]}</span>`;
  game.append(el);audio.play('conquista');
  setTimeout(()=>{el.remove();mostrando=false;proximaConq()},2900);
}
const running=()=>view==='play'&&!g?.outcome&&!dialog&&!waiting;
function act(action,v,afterAd=false){
  if(switching||mon.waitI||mon.waitR)return;
  if((dialog==='won'||dialog==='lost')&&['next','restart','toMap','trial','feast','home'].includes(action)&&!afterAd&&interDue()){
    const round=g;
    mon.waitI=status=>{
      if(status!=='skip'){mon.results=0;mon.lastInter=Date.now()}
      if(g===round)act(action,v,true);
    };
    port.postMessage('m:inter');return;
  }
  switch(action){
    case 'restore':port.postMessage('m:restore');notice(tr('Verificando suas compras…','Checking your purchases…'));break;
    case 'noads':if(!mon.noAds&&!mon.buying){mon.buying=true;port.postMessage('m:buy');prefs()}break;
    case 'revive':
      if(!canRevive()||g.outcome!=='lost')break;
      if(mon.noAds){revive();break}
      const lostRound=g;
      mon.waitR=r=>{
        if(g!==lostRound||dialog!=='lost')return;
        // No follow-up interstitial immediately after a rewarded video.
        if(r==='ok'||r==='no'){mon.lastInter=Date.now();mon.results=0}
        if(r==='ok')revive();else notice(r==='na'?tr('Nenhum vídeo disponível agora. Tente de novo em instantes.','No video available right now. Please try again in a moment.'):tr('Assista ao vídeo até o fim para continuar.','Watch the whole video to continue.'),4000)};
      port.postMessage('m:rewarded');break;
    case 'prefs':prefs();break;
    case 'exitAsk':modal('exit',`<h2 id="caption">${tr('Sair do jogo?','Exit the game?')}</h2><p>${tr('Quer mesmo fechar o Formigada!?','Do you really want to close Formigada!?')}</p><div class="pair">${button('prefs',tr('Cancelar','Cancel'),'teal')}${button('exitNow',tr('Sair','Exit'),'gold')}</div>`,'prefs','prefs');break;
    case 'exitNow':port.postMessage('exit');break;
    case 'privacyOptions':if(mon.privacy&&!state.ios)port.postMessage('m:privacyOptions');break;
    case 'privacy':privacy();break;
    case 'credits':credits();break;
    case 'pt':case 'en':case 'es':if(state.lang!==action)save(action);else home();break;
    case 'home':home();break;
    case 'dia':diario();break;
    case 'diaJogar':enter(-100);break;
    case 'conq':quadro();break;
    case 'jogos':window.SidekinPromo?.moreGames();break;
    case 'levels':map(Math.min(places.length-1,Math.floor(cleared(p)/5)));break;
    case 'toMap':map(Math.floor(g.i/5));break;
    case 'chapter':map(v);break;
    case 'begin':enter(Math.min(levels.length-1,cleared(p)));break;
    case 'pick':if(v>cleared(p))notice('Complete a fase '+v+' para liberar esta.');else enter(v);break;
    case 'next':enter(g.i+1);break;
    case 'reload':enter(chosen,Boolean(mode));break;
    case 'trial':trial();break;
    case 'playTrial':enter(-1-v);break;
    case 'restart':if(mode)raceStart();else enter(g.slot);break;
    case 'feast':feast();break;
    case 'race':if(cleared(p)<15)notice(X.abreCorreria);else race();break;
    case 'raceStart':raceStart();break;
    case 'dress':wardrobe();break;
    case 'skins':collection();break;
    case 'preview':collection(v);break;
    case 'wear':
      if(unlocked(p,previewSkin)){
        p.skin=previewSkin;save();audio.play('reward');avatar();collection();
        if(g)paint.draw(g,p,0,p.wide,ending,null);
      }
      break;
    case 'closeSkins':
      if(!g)home();else if(g.outcome)result();else pause();
      break;
    case 'quest':
      if(g&&!g.outcome)break;
      if(previewSkin===11){home();diario();break}
      if(previewSkin===12){home();quadro();break}
      enter(Math.min(cleared(p),questTarget(p,previewSkin)));
      break;
    case 'scarf':
      if(scarves[v].need>starTotal(p)){
        const gap=scarves[v].need-starTotal(p);
        notice(gap===1?'Falta 1 estrela para este lenço.':'Faltam '+gap+' estrelas para este lenço.');
      }else {p.scarf=v;save();avatar();wardrobe()}
      break;
    case 'sound':settings();break;
    case 'music':case 'effects': {
      const k=action==='music'?'music':'sound';
      p[k]=!p[k];audio.volume();settings();save();break;
    }
    case 'zoom':p.wide=!p.wide;save();refresh();break;
    case 'pause':if(running())pause();break;
    case 'resume':dismiss();break;
    case 'help':help();break;
    case 'back':if(view==='play'&&!g.outcome)pause();else home();break;
    case 'rush':if(running())g.action(...readInput());break;
  }
}
let waiting=false;
game.addEventListener('click',e=>{
  const btn=e.target.closest('[data-do]');
  if(!btn||btn.disabled||waiting&&btn.dataset.do!=='home'||(btn.id==='rush'&&e.detail>0))return;
  audio.start();audio.play('tap');
  act(btn.dataset.do,Number(btn.dataset.value));
});
function escape(){
  if(window.SidekinPromo?.closeGames?.())return;
  if(switching||mon.waitR||mon.waitI)return;
  if(dialog==='credits'||dialog==='privacy'){prefs();return}
  if(dialog==='pause')act('resume');
  else if(dialog==='dress')collection();
  else if(dialog==='skins')act('closeSkins');
  else if(dialog==='won'||dialog==='lost')act(mode||g.dia?'home':g.trial?'trial':'toMap');
  else if(dialog==='help'||dialog==='sound')act('back');
  else if(dialog||view==='map')home();
  else if(running())pause();
}
function clearStick(){
  stick.id=-1;stick.dx=stick.dy=0;stick.drag=false;
  const el=$('stick');if(el){el.style.cssText='';el.classList.remove('active');$('knob').style.cssText=''}
}
function stop(){
  keys.clear();clearStick();touchMark=null;stuck=0;
}
game.addEventListener('pointerdown',e=>{
  firstKey=false;
  if(!running()||e.button!==0)return;
  if(e.target.closest('#rush')){
    e.preventDefault();audio.start();act('rush');return;
  }
  if(e.target!==surface||stick.id!==-1||g.storm?.hit)return;
  e.preventDefault();audio.start();
  surface.setPointerCapture(e.pointerId);touchMark=null;
  const joy=$('stick').getBoundingClientRect();
  const onStick=Math.hypot(e.clientX-joy.left-joy.width*.5,e.clientY-joy.top-joy.height*.5)<joy.width/2;
  Object.assign(stick,{id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),span:joy.width*.39,onStick});
  $('stick').style.cssText='left:'+e.clientX+'px;top:'+e.clientY+'px;transform:translate(-50%,-50%)';
  $('stick').classList.add('active');
});
surface.addEventListener('pointermove',e=>{
  if(e.pointerId!==stick.id)return;
  let dx=e.clientX-stick.x, dy=e.clientY-stick.y, l=Math.hypot(dx,dy);
  if(l>6)stick.drag=true;
  if(!stick.drag)return;
  const reach=stick.span;
  if(l>reach*1.55){
    stick.x=e.clientX-dx/l*reach*1.55;stick.y=e.clientY-dy/l*reach*1.55;
    $('stick').style.left=stick.x+'px';$('stick').style.top=stick.y+'px';
  }
  const f=Math.min(1,Math.max(0,l-3)/(reach-3))/(l||1);
  stick.dx=dx*f;stick.dy=dy*f;
  $('knob').style.transform='translate('+stick.dx*reach+'px,'+stick.dy*reach+'px)';
});
function release(e){
  if(e.pointerId!==stick.id)return;
  if(e.type==='pointerup'&&!stick.drag&&performance.now()-stick.t<530){
    const [x,y]=paint.pick(e.clientX,e.clientY);
    // A tap directs the leader along a straight line, never through obstacles.
    const s=g.storm,[rx,ry]=paint.xy(x,y);
    if(s&&!s.hit&&Math.hypot(x-s.x,y-s.y)<=2.36)touchMark=[s.x,s.y];
    else {
      // The colored +, the shelter rim and the canopy itself are tap targets.
      let best=1;
      const consider=(point,w,h,offset)=>{
        const [u,v]=paint.xy(...point),d=Math.hypot((rx-u)/w,(ry-v+offset)/h);
        if(d<=best){touchMark=point;best=d}
      };
      for(const m of g.friends)if(!m.got)consider([m.x,m.y],.85,1.15,.34);
      g.l.honey.forEach((point,k)=>{if(!g.taken[k])consider(point,.78,.82,.12)});
      if(g.hunter)for(const point of g.l.leaves)consider(point,2.1,1.88,.34);
      if(g.mundo?.tipo==='garden')for(const f of g.mundo.folhas)if(f.dentadas<3)consider([f.x,f.y],1.9,1.7,.3);
      for(const [a,b,r] of [...g.l.montes,...g.l.sombras])consider([a,b],r,r,0);
      if(g.gathered&&!g.carry)consider(g.dish,1.36,1.68,.35);
      if(g.homeOpen)consider(g.l.home,1.5,1.65,.22);
      if(!touchMark&&x>=0&&x<=W&&y>=0&&y<=H)touchMark=[x,y];
    }
    stuck=0;
  }
  clearStick();
}
for(const ev of ['pointerup','lostpointercapture','pointercancel'])surface.addEventListener(ev,release);
game.oncontextmenu=e=>e.preventDefault();
function readInput(){
  const has=(a,b)=>keys.has(a)||keys.has(b)?1:0;
  let x=has('KeyD','ArrowRight')-has('KeyA','ArrowLeft'),y=has('KeyS','ArrowDown')-has('KeyW','ArrowUp');
  if(x||y)touchMark=null;
  if(stick.drag)return paint.dir(stick.dx,stick.dy);
  if(touchMark) {
    const dx=touchMark[0]-g.x,dy=touchMark[1]-g.y,d=Math.hypot(dx,dy);
    if(d<.19||stuck>.48){touchMark=null;return [0,0]}
    const step=Math.max(.51,d);
    return [dx/step,dy/step];
  }
  return paint.dir(x,y);
}
const motion=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown']);
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  firstKey=true;audio.start();
  if(e.code==='Escape'||e.code==='KeyP'&&view==='play'){
    if(!e.repeat){e.preventDefault();escape()}return;
  }
  if(!running()){
    if(e.key==='Enter'&&!e.repeat&&document.activeElement?.tagName!=='BUTTON'){
      (dialog?shade.querySelector('.gold'):view==='home'?ui.querySelector('.main'):null)?.click();
    }
    return;
  }
  if(motion.has(e.code)){e.preventDefault();keys.add(e.code)}
  if(e.code==='Space'||e.code==='ShiftLeft'||e.code==='KeyE'){e.preventDefault();if(!e.repeat)act('rush')}
  if(e.code==='KeyM'&&!e.repeat)act('zoom');
});
window.addEventListener('keyup',e=>keys.delete(e.code));
function interrupt(){
  stop();if(running())pause();
}
window.addEventListener('blur',interrupt);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){interrupt();audio.ctx?.suspend().catch(()=>{})}
  else if(audio.ctx)audio.start();
});
document.addEventListener('fullscreenchange',()=>{
  document.querySelectorAll('[data-do=full]').forEach(b=>b.outerHTML=fullButton());
});
function onResize(){
  if(game.clientWidth===paint.w&&game.clientHeight===paint.h)return;
  stop();size();
  if(view==='play'&&g)paint.draw(g,p,0,p.wide,ending,null);
}
if(window.ResizeObserver)new ResizeObserver(onResize).observe(game);
else window.addEventListener('resize',onResize);
const STEP=1/90;
let time=0;
function tick(ms){
  requestAnimationFrame(tick);
  if(document.hidden || ms-time<1000/67)return;
  const dt=clamp((ms-time)*.001,0,.072);time=ms;
  audio.tick(view==='play'?Math.floor(g.i/5):view==='map'?selectedChapter:0,!!mode&&view==='play'&&!dialog);
  light(running());audio.ambience(running()&&!!g.rain);
  if(dialog==='dress'||dialog==='skins'){
    const skin=dialog==='skins',node=$(skin?'hero':'model'),step=paint.reduce?0:Math.floor(ms/65)%14;
    if(node.dataset.frame!==''+step){
      node.dataset.frame=step;paintAnt(node,skin?previewSkin:p.skin,(step+.1)/14,skin?2:1);
    }
  }
  if(view!=='play'||dialog||waiting)return;
  if(g.outcome) {
    ending+=dt;
    paint.draw(g,p,dt,p.wide,ending,null);
    if(ending>(g.outcome==='won'?.93:.38))result();
    return;
  }
  settle+=dt;
  while(settle>=STEP&&!g.outcome) {
    const dist=g.dist, active=g.playing;
    g.update(STEP,...readInput());
    if(mode&&active&&!g.storm?.hit)mode.left-=STEP;
    if(touchMark)stuck=g.dist-dist<STEP*.34?stuck+STEP:0;
    settle-=STEP;
    react();
    if(!g.outcome&&(mode&&mode.left<=0||g.dia?.limite&&g.t>=g.dia.limite)){
      if(mode)mode.left=0;g.hitType='time';g.outcome='lost';g.send('lost');react();
    }
  }
  refresh();paint.draw(g,p,dt,p.wide,ending,touchMark);
}
size();home();setTimeout(()=>{if(view==='home')anunciar()},900);
for(const key of ['doce','objetos',floors[Math.min(floors.length-1,Math.floor(cleared(p)/5))]])load(key).catch(()=>{});
requestAnimationFrame(tick);

window.SK_GAME={start:function(){mon.noAds=true;enter(0)}};
