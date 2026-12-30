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
const apply=(list,entries)=>list.forEach((obj,i)=>{if(entries[i])obj.name=entries[i]});
apply(levels,['First crumb','Garden shower','Single file','Anteater den','King Shell','Windblown berries','Rainy picnic','Flip-flop!','Zigzag','Shell at the table','Wings in the dark','Dance of lights','Anteater returns','Secret garden','Grand feast']);
Object.assign(dangers,{rain:'Rain',wind:'Wind',snow:'Snow',anteater:'Anteater',slap:'Flip-flop'});
apply(challenges,['Rain','Anteater','Wind','Snow','Flip-flop!']);
apply(scarves,['Lagoon','Raspberry','Lavender','Sky','Honey','Rainbow']);
places.splice(0,3,'Clover garden','Picnic table','Firefly party');
dishes.splice(0,15,'Cookie','Strawberry','Macaron','Chocolate','Cake slice','Cinnamon roll','Donut','Watermelon','Waffle','Cupcake','Lemon tart','Éclair','Pancakes','Berry tart','Party cake');
apply(skins,['Pipa','Cherry','Sapphire','Jade','Stella','Queen','Berry','Polar']);
['The colony’s original look.','Clear 5 different levels without losing ants or hearts.',
 'Beat both rain levels (2 and 7) with no losses.','Beat both anteater levels (4 and 13) with no losses.',
 'Stun a beetle and win. Repeat across 4 levels.','Earn 45 stars and win all 5 leaf challenges.',
 'Trap the flip-flop in both jam puddles and win in the same run.',
 'Beat the Wind and Snow challenges with no losses.'].forEach((task,i)=>skins[i].task=task);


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

function nice(x) {return x.toFixed(1)+' s'}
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
    case 'privacyError':notice('Could not open privacy options. Please try again.',4000);return true;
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
    ${mon.privacy&&!state.ios?button('privacyOptions','Ad privacy options','teal'):''}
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
  return `<canvas role="img" aria-label="${dishes[i]||'Honey'}" class="food" data-food="${i}" width="182" height="182"></canvas>`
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
  shade.innerHTML=`<section role="dialog" aria-modal="true" aria-labelledby="caption" class="paper ${cls}">${close?round(close,'Close','close','id="close"'):''}${contents}</section>`;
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
  scene('home',`<div class="tools">${scoreTag()}${round('sound','Audio settings',p.sound||p.music?'sound':'mute')}${fullButton()}</div>
    <div class="intro"><div class="wordmark">
      <h1><img src="img/logo.webp" alt="Formigada!"></h1>
      <h2>The Picnic Heist</h2>
    </div>
    <nav class="menu">
      <button class="button gold main destaque" data-do="levels">${icon('map')}<span>Levels<small>${n===levels.length?X.todas:X.faseDe(n+1,levels.length)}</small></span></button>
      <div class="pair">${button('dia',X.dia,'teal'+(venceuHoje(p)?'':' novo'),'sol')}${button('conq',X.conq,'teal','trofeu')}</div>
      <div class="pair">${button('skins','Ants','teal','ant')}${button('trial','Leaf challenges','teal','leaf')}</div>
      <div class="pair"><button class="leafRun corre ${n<15?'fechada':''}" data-do="race">${icon(n<15?'lock':'time')}<span>${X.correria}${n<15?`<small>${X.fase15}</small>`:''}</span></button><button class="leafRun jogos" data-do="jogos">${icon('mais')}<span>${X.maisJogos}</span></button></div>
    </nav></div>`);
}
function smallStars(mask){
  return `<span class="stars" aria-label="${count(mask)} stars">${[1,2,4].map(b=>`<span class="${(b&mask)?'filled':''}">${icon('star')}</span>`).join('')}</span>`
}
function map(k){
  batch++;waiting=false;mode=null;g=null;k=clamp(k,0,places.length-1);selectedChapter=k;
  const n=cleared(p);
  const html=levels.slice(5*k,5*k+5).map((l,idx)=>{
    const i=k*5+idx,locked=i>n,r=p.records[i];
    return `<button data-do="pick" data-value="${i}" aria-label="Level ${i+1}, ${l.name}${locked?', locked':''}" class="stage ${locked?'locked':n===i?'next':''}">
      <span class="plate">${food(i)}<strong>${i+1}</strong>${locked?icon('lock'):''}</span>
      <span class="detail"><b>${l.name}</b>${smallStars(r.mask)}${r.time?`<span class="record">${icon('time')}${nice(r.time)}</span>`:''}</span></button>`
  }).join('');
  scene('map',`<div id="chapter" class="place${k}"><div class="mapTop">${round('home','Home','home')}<h2>${places[k]}</h2>${scoreTag()}</div>
      <div class="stages">${html}</div>
      <nav aria-label="Levels" class="tabs">${places.map((_,j)=>button('chapter',(5*j+1)+'–'+(5*j+5),(j===k?'gold':'teal')+(5*j>n?' fechado':''),5*j>n?'lock':'',`data-value="${j}" aria-pressed="${k===j}" aria-label="${places[j]}"`)).join('')}</nav></div>`);
}
function trial(){
  if(view!=='home')home();
  const acts=['Dodge the drops','Run and hide','Dodge the gusts','Beat the storm','Set a jam trap'];
  modal('trial',`<h2 id="caption">Leaf challenges</h2>
    <p>Bring home the treat and <b>3 drops of honey</b>.</p>
    <div class="trailGrid">${challenges.map((l,j)=>`<button class="trail trail${j}" data-do="playTrial" data-value="${j}" aria-label="${l.name}">
      <img src="img/route-${routes[j]}.webp" alt="">
      ${p.runs[j]?`<span class="best">${icon('tick')} ${nice(p.runs[j])}</span>`:''}
      <span class="label"><b>${l.name}</b><span>${acts[j]}</span></span>
    </button>`).join('')}</div>
    <div class="stamp">${icon('leaf')} ${p.coverBest===5?'Golden Leaf earned!':p.runs.filter(Boolean).length+'/5 · Win all five to earn the Golden Leaf.'}</div>`,'home','challenge');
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
  const detail=k===5?Math.min(45,starTotal(p))+'/45 ★ · '+p.runs.filter(Boolean).length+'/5':(k===6?'Best · ':'')+p.awards[k]+' of '+s.need;
  const action=equip?button('closeSkins','Equipped','teal','tick'):
    has?button('wear','Equip','gold','ant'):
    canTry?button('quest',advance?'Go to level '+(cleared(p)+1):'Try now','gold','play'):button('noop','Locked','muted','lock','disabled');
  const repeat=dialog==='skins';
  modal('skins',`<h2 id="caption">My colony <span>${count} / ${skins.length}</span></h2>
    <div class="albumGrid">
      <div class="species" style="${skinTone(s)}">
        <div class="poseWrap"><canvas aria-hidden="true" id="hero" width="420" height="300"></canvas></div>
        <div class="specText"><h3>${s.name}</h3><div>${s.task}</div>
          <div class="badge">${has?icon('tick')+(equip?'Equipped':'Unlocked'):icon('lock')+detail}</div>
        </div>
      </div>
      <div class="thumbs">${skins.map((a,i)=>`<button data-do="preview" data-value="${i}" aria-label="${a.name}" aria-pressed="${k===i}" style="${skinTone(a)}">
        <canvas data-ant="${i}" width="180" height="122" aria-hidden="true"></canvas>
        <b>${a.name}</b>
        ${p.skin===i?'<i class="worn">'+icon('tick')+'</i>':!unlocked(p,i)?'<i>'+icon('lock')+'</i>':''}
        </button>`).join('')}</div>
      <div class="albumActions">${button('dress','Scarves','teal','scarf')}${action}</div>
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
      <span>${s.name} · ${value} of ${s.need}
        <i style="--filled:${Math.round(100*value/s.need)}%"></i>
      </span>${icon('lock')}
    </button>`;
  }
  const k=earnedSkins.at(-1),s=skins[k];
  return `<button class="reward" data-do="preview" data-value="${k}" style="${skinTone(s)}">
    <canvas width="128" height="90" data-ant="${k}"></canvas>
    <span>${earnedSkins.length>1?'New looks':'New look'} · ${earnedSkins.map(i=>skins[i].name).join(' & ')}</span>
  </button>`;
}
function wardrobe(){
  const total=starTotal(p);
  modal('dress',`<h2 id="caption">Pipa’s scarves</h2>
    <div class="fit"><canvas width="200" height="130" aria-label="Pipa wearing ${scarves[p.scarf].name}" id="model"></canvas>${scoreTag()}</div>
    <div class="scarves">${scarves.map((a,j)=>{
      const locked=total<a.need, sel=p.scarf===j;
      return `<button class="swatch ${locked?'lockscarf ':''}${sel?'on':''}" title="${a.name}" aria-pressed="${sel}" data-value="${j}" data-do="scarf">
        <svg viewBox="0 0 80 62" aria-hidden="true"><linearGradient id="fabric${j}" y2="1" x2=".32" gradientUnits="objectBoundingBox">${(j===5?['#ff486a','#ffe75b','#27daa3','#59bcff','#ac79ff']:a.colors).map((col,s,cs)=>`<stop offset="${s/(cs.length-1)}" stop-color="${col}"/>`).join('')}</linearGradient>
        <g fill="url(#fabric${j})" stroke="${a.colors[2]}" stroke-width="1.9"><path d="M58 16 Q65 4 78 4 Q73 17 59 17Q78 18 78 33Q62 29 57 18 M6 12 Q30 23 57 14 Q46 40 28 57Q10 38 6 12Z"/><circle cx="57" cy="17" r="6"/></g><path d="M10 18Q32 29 51 19" fill="none" stroke="white" stroke-width="2" opacity=".58"/></svg>
        <span>${a.name}</span>${sel?`<i>${icon('tick')}</i>`:locked?`<i>${icon('star')}${a.need}</i>`:''}</button>`
    }).join('')}</div>${button('skins','Ants','simple','ant')}`,'skins','wardrobe');
}
function settings(){
  modal('sound',`<h2 id="caption">Sound</h2>
    <div class="options">${button('music','Music '+(p.music?'on':'off'),p.music?'teal':'muted','music',`aria-pressed="${p.music}"`)}
    ${button('effects','Effects '+(p.sound?'on':'off'),p.sound?'teal':'muted',p.sound?'sound':'mute',`aria-pressed="${p.sound}"`)}
    </div>${button('back','Done','gold')}`);
}
function pause(){
  modal('pause',`<div class="over">${mode?'Sweet Rush':g.dia?X.dia:g.trial?'Leaf challenges':'Level '+(g.i+1)} · ${places[Math.floor(g.i/5)]}</div>
    <h2 id="caption">${g.l.name}</h2>
    <div class="progress">${food(g.i)} <span>${icon('time')}${nice(mode?mode.left:g.t)}${g.dia?' · '+X.regra[g.dia.regra][0]:''}${!mode&&!g.trial?' · ★ in '+par[g.i]+' s':''}</span></div>
    ${button('resume','Resume','gold big','play')}
    <div class="pair side">${button('restart','Restart','teal','replay')}${backButton('teal')}</div>
    <div class="row">${round('help','How to play','help')}${round('skins','Ants','ant')}${round('sound','Audio settings',p.sound||p.music?'sound':'mute')}${fullButton()}</div>`,'resume','pause');
}
function backButton(cls='simple'){
  return g.dia?button('home',X.inicio,cls,'home'):g.trial?button('trial','Challenges',cls,'leaf'):mode?button('home','Home',cls,'home'):button('toMap','Levels',cls,'map');
}
function help(){
  modal('help',`<h2 id="caption">How to play</h2><div class="helpText">
    <p>Drag to guide Pipa. Tap the ground to walk in a straight line, or use the arrow keys or WASD.</p>
    <p>Recruit ants marked <b>+</b>. Bring back <b>all 3 drops of honey and the treat</b> to open the nest. Collect them in any order. Take wide paths when carrying the treat.</p>
    ${g.rain?'<p>Big raindrops hit the red circle. A gold ring marks anyone in danger. A hit on Pipa or the treat costs a heart. If an ant gets hit, find the <b>orange +</b>. Drizzle is harmless. Puddles slow you down.</p><p><b>Dodge 3 waves in a row</b> to recharge Dash. Two drops together count as one wave, with at most one loss.</p>':''}
    ${g.hunter?'<p>Avoid the tongue. If it hits Pipa or the treat, you lose a heart. <b>Stop under a leaf with the treat</b> until the ring fills. The nest stays locked until the anteater loses your scent.</p>':''}
    ${g.hand?'<p>The red outline shows where the flip-flop will land. A hit on Pipa or the treat costs a heart. If it hits the line, find a new ant at the <b>orange +</b>.</p><p><b>Lure the hand to the jam.</b> When the mark appears, dash the whole line out of danger. The sole sticks and Dash recharges. Trap it in both puddles and finish that run to unlock Berry.</p>':''}
    ${!g.rain&&!g.hunter&&!g.hand&&!g.trial?'<p>If a bug touches the line, you lose an ant. Find the <b>orange +</b> and retrieve the dropped treat. When Pipa is alone, a hit costs a heart.</p><p>Beetles leave the trail to chase your line. Get out of the orange lane or dash head-on to stun them.</p>':''}
    ${g.mundo?X.ajuda[g.mundo.tipo]:''}
    ${g.dia?'<p><b>'+X.regra[g.dia.regra][0]+'.</b> '+X.regra[g.dia.regra][1]+'</p>':''}
    ${g.forecast.length?'<p>When wind or snow is coming, tap the leaf or run to the shield before time runs out.</p>':''}
    <p>${icon('bolt')} Tap <b>Dash</b> or press Space for a burst of speed. Each drop of honey recharges Dash.</p>
    <p>${g.dia?X.explica:g.trial?'Clear all five challenges to earn the Golden Leaf.':mode?'Each delivery adds time. A drop of honey gives you 2 more seconds.':'Earn a star for delivery, another for finishing within '+par[g.i]+' s and a third for keeping every ant and heart. Time only affects the speed star. Stars carry over between runs.'}</p>
    <p>${icon('minus')} Zoom out to see the entire level. Esc or P pauses the game.</p></div>${button('resume','Resume','gold','play')}`);
}
function race(){
  modal('race',`<h2 id="caption">Sweet Rush</h2>
    <div class="medal">${icon('time')}</div>
    <p>How many treats can you deliver? Start with 50 seconds and 3 hearts. Each new level is a surprise.</p>
    <p>Bring back the treat and <b>all 3 drops of honey</b>. Each delivery adds <b>18 s</b> and each drop adds <b>2 s</b>. Your remaining hearts carry over.</p>
    <div class="stamp">Best streak · ${p.bestRush} ${p.bestRush===1?'delivery':'deliveries'}</div>
    ${button('raceStart','Start','gold big','play')}`,'home','quick');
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
  if(g.hand)return 'Lure the flip-flop to the jam. Dash out of the red zone!';
  if(g.rain)return 'Get the whole line out. Three dodges recharge Dash!';
  if(g.hunter)return 'Dodge the tongue. Tap a leaf to hide.';
  if(g.trial)return 'Gather ants marked +. When warned, run to a leaf.';
  const more={0:'Drag to the ants marked +. Bring home the treat and 3 honey drops.',1:'Each honey drop recharges Dash.',2:'The treat needs a wide path home.',
    4:'Shell is charging. Avoid the red lane.',5:'Dodge the rolling blueberries.',
    6:'Dash to break free of the jam.',10:'Avoid the red circle when the wasp flies in.',
    14:'One last cake. Watch out for Shell and the wasp!'};
  return more[i]||'';
}
function hud(){
  return `<div id="bar">
    <div id="skyHud"><span id="seconds"></span><div><b id="warning" role="alert"></b><strong>Run to the leaf!</strong></div></div>
    <div id="mission"><img src="img/pipa.png" alt="Pipa" id="pipa"><canvas id="portrait" hidden width="96" height="96"></canvas><div><div class="placeName" id="phase"></div>
    <strong id="goal" aria-live="polite"></strong></div></div>
    <div id="stats"><div id="heartbar">${icon('heart').repeat(3)}</div><div class="drops">${food(MEL)}<b id="honey"></b></div>
      ${g.rain?'<span id="streak" role="img">'+icon('water').repeat(3)+'</span>':''}
      ${g.hand?'<span id="traps" role="img"><i></i><i></i></span>':''}
      ${mode||g.dia?.limite?'<span id="clock" aria-label="Seconds left"></span>':!g.trial?'<span id="speed" title="Time left for the speed star">'+icon('star')+'<span></span></span>':''}
    </div>
    <div class="actions">${round('zoom','Show the whole level','minus','id="zoom"')}${round('pause','Pause','pause')}</div>
  </div>
  <div id="stick"><div id="knob"></div></div>
  <div id="tip" role="status"></div>
  <button id="rush" aria-label="Dash" data-do="rush"><span>${icon('bolt')}</span><b>Dash</b></button>`
}
async function enter(i,quick=false){
  const dia=i===-100?doDia||desafio(p):null;
  if(!dia&&(!Number.isInteger(i)||i< -challenges.length||i>=levels.length||i>cleared(p)))return;
  if(!quick)mode=null;
  chosen=i;waiting=true;const token=++batch;
  stop();let done=false;
  const timer=setTimeout(()=>{
    if(!done&&batch===token)modal('load','<h2 id="caption">Getting ready…</h2>','home');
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
    say(quick?(mode.n===0?'Drag to start!':'Delivered! +18 seconds'):stageHint(i),quick?1.4:2.6);
    if(document.hidden)pause();
  }catch(err){
    if(batch!==token)return;
    modal('error',`<h2 id="caption">Level unavailable</h2>
      <p>Reopen the game or try again.</p>${button('reload','Try again','gold','replay')}`,'home');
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
  const mood=h?(h.leaf>=0?h.covered?'Safe':'Hiding…':h.attack?'Tongue!':h.lost?'Lost your scent':'Sniffing'):stuck?'Stuck!':danger?'Dodge!':'';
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
    $('speed').setAttribute('aria-label',left?'Speed star · '+left+' seconds':'Too late for the speed star');
  }
  const base=mode?'Sweet Rush · '+mode.n+' '+(mode.n===1?'delivery':'deliveries'):g.trial?g.l.name:'Level '+(g.i+1)+' · '+g.l.name;
  $('phase').textContent=aviso?(aviso==='salvo'?X.salvo:X.perigo[g.mundo.tipo]):mood?(g.trial?g.l.name:'Level '+(g.i+1))+' · '+mood:base;
  ui.dataset.pulse=h?.leaf>=0||stuck||aviso==='salvo'?'safe':h?.attack||danger||aviso?'danger':g.missing?'missing':g.rain?'wet':'';
  const article=[4,6,7,10,11,13].includes(g.i)?'a ':g.i===12?'as ':'o ';
  const name=g.i===4?dishes[4]:dishes[g.i].split(' ')[0];
  const action=g.needCover?(h.leaf>=0?'Wait under the leaf':'Stop under a leaf'):
    g.seekHoney?'Find honey · '+g.honey+'/3':
    g.gathered?(g.carry?'Back to the nest':g.dropped?'Retrieve the treat':'Get the '+dishes[g.i].toLowerCase()):
    (g.missing?'Find a new ant':'Gather ants')+' · '+g.mates.length+'/'+g.friends.length;
  if($('goal').textContent!==action)$('goal').textContent=action;
  $('honey').textContent=g.honey+'/3';
  if(g.hand){
    $('traps').setAttribute('aria-label',count(g.hand.trapped)+'/2 jam traps');
    [...$('traps').children].forEach((v,i)=>v.classList.toggle('done',!!(g.hand.trapped&(1<<i))));
  }
  if(g.rain){
    const n=g.rain.streak?1+(g.rain.streak-1)%3:0,el=$('streak');
    const detail=n+'/3 dodges';
    el.title=detail;el.setAttribute('aria-label',detail);
    [...el.children].forEach((node,i)=>node.classList.toggle('clean',i<n));
  }
  $('heartbar').setAttribute('aria-label',g.lives+' hearts');
  [...$('heartbar').children].forEach((node,i)=>node.classList.toggle('dim',i>=g.lives));
  const z=$('zoom'),title=p.wide?'Zoom in':'Show the whole level';
  if(z.title!==title){z.setAttribute('aria-label',title);z.title=title;z.innerHTML=icon(p.wide?'plus':'minus')}
}
const hits={berry:'berry',beetle:'beetle',boss:'King Shell',wasp:'wasp'};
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
        say('Nest open! Bring back the treat.',1.45);break;
      case 'sealed':
        say(g.carry?'Locked! Find all the honey.':g.fullPantry?'Bring back the treat!':'The nest needs 3 honey drops and the treat.',1.9);
        break;
      case 'glue':
        say('Stuck! '+count(e.data)+'/2 traps · Dash ready.',1.55);break;
      case 'slap':
        if(!e.data&&g.hand.n===1&&g.hand.attack.glue<0)say('Nice dodge! Aim for the pink jam.',1.55);
        break;
      case 'forecast':
        touchMark=null;say('');
        break;
      case 'hide':stop();say('Everyone is safe!',g.storm.duration);break;
      case 'exposed':stop();say('Out in the open!',g.storm.duration);break;
      case 'clear':
        if(e.data)say('Dash ready!',1.2);
        break;
      case 'separate':
        touchMark=null;say((g.rain?'Drop! ':g.hand?'Swat! ':g.hitType&&X.nome[g.hitType]&&g.mundo&&g.shield>1.66?X.nome[g.hitType]+'! ':'')+'−1 ant. '+(e.data?'Treat dropped. ':'')+'Find the orange +.',2.25);
        break;
      case 'dodge':
        if(e.data%3===0)say('3 dodges! Dash ready.',1.4);
        else if(!hint||g.t>hintEnd-.28)say('Dodge · '+e.data%3+'/3',.82);
        break;
      case 'chase':
        if(!g.charged){g.charged=true;say('Leave the lane or dash head-on!',1.73)}
        break;
      case 'scent':say('It smells the treat! Stop under a leaf.');break;
      case 'escape':
        say(g.carry&&!g.fullPantry?'All clear! Find the honey.':'It lost your scent!',1.55);
        break;
      case 'inhale':
        if(!g.warned){g.warned=true;say('Leave the red zone!',1.22)}
        break;
      case 'need':{
        const n=g.friends.length-g.mates.length;
        say(n===1?'Find one more ant marked +.':'Find '+n+' more ants marked +.');
        break;
      }
      case 'friend':
        if(g.gathered)say(g.dropped?'Go back to the dropped treat.':g.fullPantry?'Get the treat!':'Collect honey and the treat in either order.',1.7);
        else if(g.mates.at(-1)?.replace)say('New ant in line!',1);
        else if(g.i===0&&g.mates.length===1)say('Keep the last ant away from the beetle.',2.5);
        break;
      case 'honey':
        if(mode){mode.left+=2;say('Honey! +2 seconds',1)}
        else if(g.honey===3)say('All the honey collected!',1.2);
        else if(g.dashes>0)say('Dash ready!',1);
        break;
      case 'jam':say(g.hand?'Wait for the mark, then dash!':'Jam! Dash out.',1.35);break;
      case 'pickup':say(g.needCover?'Stop under a leaf to lose the anteater.':!g.fullPantry?'Missing honey! Follow the gold drop.':g.l.boss?g.i<15?'Watch out for King Shell!':L('Cuidado com ','Beware of ','¡Cuidado con ')+reis[Math.floor(g.i/5)]+'!':'Find a wide path.',2.05);break;
      case 'narrow':say('Too narrow. Take the treat around.');break;
      case 'hurt':
        say(X.nome[e.data]?X.nome[e.data]+L(' · −1 coração',' · −1 heart',' · −1 corazón'):dangers[e.data]?dangers[e.data]+' · −1 heart':'Watch out for '+(e.data==='boss'?'':'the ')+quem(e.data)+'!',1.72);
        break;
      case 'stun':
        if(e.data==='beetle'||e.data==='boss')say((g.i<15?'Beetle stunned!':L('Atordoado!','Stunned!','¡Aturdido!'))+(unlocked(p,4)||mode||p.tasks.beetles&(1<<g.i)?'':' Win to progress toward Stella.'),1.5);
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
      slap:'Lure the hand to the jam. When the mark appears, dash the whole line off to the side.',
      rain:'Get the whole line out of the red circle. Dash bunches up the ants to dodge the drop.',
      anteater:'Before the tongue strikes, leave the red zone or hide under a leaf. Wait for the ring to fill to lose the anteater.',
      berry:'The dotted trail shows where the blueberry will roll.',
      beetle:'Wait for the beetle to pass or dash across.',
      boss:'Leave the red lane before King Shell charges.',
      wasp:'Dodge the red circle before the wasp lands.',
      ...X.conselho,...(g.i>=15?X.perto:{}),
    }[g.hitType]||'Tap a leaf or dash to the shield before time runs out.';
    modal('lost',`<div class="over">${mode?'Sweet Rush':g.dia?X.dia:g.trial?g.l.name:'Level '+(g.i+1)}</div>
      <h2 id="caption">${g.hitType==='time'?'Time’s up!':'So close!'}</h2>
      <div class="medal loss">${icon(mode?'time':'heart')}</div>
      ${mode?`<p>${mode.n} ${mode.n===1?'delivery':'deliveries'} this run</p>
      <div class="stamp">${mode.n>mode.previous?'New best':'Best'} · ${p.bestRush}</div>`:`<p>${advice}</p>`}
      ${canRevive()?button('revive',mon.noAds?tr('Continuar com 1 vida','Continue with 1 life'):'▶ Watch an ad for 1 life','teal big','heart'):''}${availableReward()}${button('restart','Try again','gold big','replay')}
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
    modal('won',`<div class="over">Leaf challenges · ${g.l.name}</div>
      <h2 id="caption">${gold?'Golden Leaf!':'Delivered!'}</h2>
      <div class="medal ${gold?'golden':''}">${icon('leaf')}</div>
      <div class="stamp">${nice(g.t)} · Your best is ${nice(p.runs[-1-g.slot])}</div>
      <p>${gold?'You earned the Golden Leaf!':p.runs.filter(Boolean).length+'/5 · Win the remaining challenges to earn the Golden Leaf.'}</p>
      ${g.hand&&!unlocked(p,6)?'<p>Berry · '+count(g.hand.trapped)+'/2 traps. Escape both in one run.</p>':''}
      ${availableReward()}${button('trial','Choose a challenge','gold big','leaf')}${button('restart','Play again','simple','replay')}`,'','quick');
    return;
  }
  const earned=score(g),objectives=['Treat & honey','Within '+par[g.i]+' s','No losses'];
  const unlock=scarves.find(a=>a.need>starsBefore&&a.need<=starTotal(p));
  const best=p.records[g.i].time,final=g.i%15===14;
  modal('won',`<div class="over">Level ${g.i+1} · ${g.l.name}</div>
    <h2 id="caption">${final?'Feast complete!':earned===7?'Perfect delivery!':'Delivered!'}</h2>
    <div class="report"><div class="winTreat">${food(g.i)}</div>
      <div class="goals">${objectives.map((name,i)=>{
        const hit=earned&(1<<i);
        return `<div class="${hit?'filled':''}" style="--delay:${i*.12}s" aria-label="${name} · ${hit?'yes':'no'}">${icon('star')}${name}</div>`
      }).join('')}</div></div>
    <div class="times">${icon('time')}<b>${nice(g.t)}</b>${recordBefore.time?best<recordBefore.time?' · New best!':' · Best '+nice(best):' · First run'}</div>
    ${earned&4?'':'<small>Keep every heart and ant for the third star.</small>'}
    ${unlock?`<div class="prize">${icon('scarf')} New scarf · ${unlock.name}</div>`:''}
    ${availableReward()}${button(final?'feast':'next',final?'See the feast':'Next level','gold big',final?'star':'play')}
    <div class="pair side">${button('restart','Replay','simple','replay')}${button('toMap','Levels','simple','map')}</div>`,'','result');
}
function feast(){
  const meta=g&&g.i>=15?15:0;
  modal('feast',`<div class="over">Party at the nest</div>
    <h2 id="caption">Room for everyone!</h2>
    <div class="dinner">${levels.slice(meta,meta+15).map((l,i)=>food(meta+i)).join('')}</div>
    <p>${meta?X.banquete2:`Pipa and her crew brought home all 15 treats. <b>Sweet Rush</b> unlocked!<br>${X.viagem}`}</p>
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
    case 'pick':if(v>cleared(p))notice('Clear level '+v+' to unlock this one.');else enter(v);break;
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
        notice(gap===1?'Earn 1 more star for this scarf.':'Earn '+gap+' more stars for this scarf.');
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
