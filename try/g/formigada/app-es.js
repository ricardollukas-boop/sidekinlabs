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
apply(levels,['Primera migaja','Lluvia en el jardín','Fila india','Guarida del oso hormiguero','Rey Caparazón','Arándanos al viento','Pícnic lluvioso','¡Chancla!','Zigzag','Caparazón en la mesa','Alas en la oscuridad','Danza de luces','Vuelve el oso hormiguero','Jardín secreto','Gran banquete']);
Object.assign(dangers,{rain:'Lluvia',wind:'Viento',snow:'Nieve',anteater:'Oso hormiguero',slap:'Chancla'});
apply(challenges,['Lluvia','Oso hormiguero','Viento','Nieve','¡Chancla!']);
apply(scarves,['Laguna','Frambuesa','Lavanda','Cielo','Miel','Arcoíris']);
places.splice(0,3,'Jardín de tréboles','Mesa de pícnic','Fiesta de luciérnagas');
dishes.splice(0,15,'Galleta','Fresa','Macarrón','Chocolate','Porción de pastel','Rollo de canela','Dona','Sandía','Waffle','Cupcake','Tarta de limón','Éclair','Panqueques','Tarta de frutos rojos','Pastel de fiesta');
apply(skins,['Pipa','Cereza','Zafiro','Jade','Stella','Reina','Mora','Polar']);
['El aspecto original de la colonia.','Supera 5 niveles distintos sin perder hormigas ni corazones.',
 'Supera los dos niveles de lluvia (2 y 7) sin pérdidas.','Supera los dos niveles del oso hormiguero (4 y 13) sin pérdidas.',
 'Aturde a un escarabajo y gana. Repítelo en 4 niveles.','Gana 45 estrellas y los 5 desafíos de hoja.',
 'Atrapa la chancla en los dos charcos de mermelada y gana en la misma partida.',
 'Supera los desafíos de Viento y Nieve sin pérdidas.'].forEach((task,i)=>skins[i].task=task);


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
const ES_TR={"Language, privacy & credits": "Idioma, privacidad y créditos", "Changing language…": "Cambiando el idioma…", "Save failed. Check free space on this device.": "No se pudo guardar. Revisa el espacio libre del dispositivo.", "Thanks! Ads have been removed.": "¡Gracias! Se quitaron los anuncios.", "Purchase pending. Ads will be removed once payment is confirmed.": "Compra pendiente. Los anuncios se quitarán cuando se confirme el pago.", "The purchase was not completed. Please try again later.": "La compra no se completó. Inténtalo de nuevo más tarde.", "Privacy policy": "Política de privacidad", "Settings": "Ajustes", "Ad-free ✓ Thanks for your support!": "Sin anuncios ✓ ¡Gracias por tu apoyo!", "Remove ads": "Quitar anuncios", "Restore purchases": "Restaurar compras", "Exit game": "Salir del juego", "Credits & licenses": "Créditos y licencias", "Back": "Volver", "Credits": "Créditos", "AI-assisted artwork.": "Arte creado con ayuda de IA.", "Font license": "Licencia de la fuente", "Continue with 1 life": "Continuar con 1 vida", "Checking your purchases…": "Revisando tus compras…", "No video available right now. Please try again in a moment.": "No hay ningún video disponible ahora. Inténtalo de nuevo en un momento.", "Watch the whole video to continue.": "Mira el video completo para continuar.", "Exit the game?": "¿Salir del juego?", "Do you really want to close Formigada!?": "¿De verdad quieres cerrar Formigada!?", "Cancel": "Cancelar", "Exit": "Salir"};
const tr=(a,b)=>ES_TR[b]??b;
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
    case 'privacyError':notice('No se pudieron abrir las opciones de privacidad. Inténtalo de nuevo.',4000);return true;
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
    ${mon.privacy&&!state.ios?button('privacyOptions','Opciones de privacidad de anuncios','teal'):''}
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
  return `<canvas role="img" aria-label="${dishes[i]||'Miel'}" class="food" data-food="${i}" width="182" height="182"></canvas>`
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
  shade.innerHTML=`<section role="dialog" aria-modal="true" aria-labelledby="caption" class="paper ${cls}">${close?round(close,'Cerrar','close','id="close"'):''}${contents}</section>`;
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
  scene('home',`<div class="tools">${scoreTag()}${round('sound','Ajustes de audio',p.sound||p.music?'sound':'mute')}${fullButton()}</div>
    <div class="intro"><div class="wordmark">
      <h1><img src="img/logo.webp" alt="Formigada!"></h1>
      <h2>El Robo del Pícnic</h2>
    </div>
    <nav class="menu">
      <button class="button gold main destaque" data-do="levels">${icon('map')}<span>Niveles<small>${n===levels.length?X.todas:X.faseDe(n+1,levels.length)}</small></span></button>
      <div class="pair">${button('dia',X.dia,'teal'+(venceuHoje(p)?'':' novo'),'sol')}${button('conq',X.conq,'teal','trofeu')}</div>
      <div class="pair">${button('skins','Hormigas','teal','ant')}${button('trial','Desafíos de hoja','teal','leaf')}</div>
      <div class="pair"><button class="leafRun corre ${n<15?'fechada':''}" data-do="race">${icon(n<15?'lock':'time')}<span>${X.correria}${n<15?`<small>${X.fase15}</small>`:''}</span></button><button class="leafRun jogos" data-do="jogos">${icon('mais')}<span>${X.maisJogos}</span></button></div>
    </nav></div>`);
}
function smallStars(mask){
  return `<span class="stars" aria-label="${count(mask)} estrellas">${[1,2,4].map(b=>`<span class="${(b&mask)?'filled':''}">${icon('star')}</span>`).join('')}</span>`
}
function map(k){
  batch++;waiting=false;mode=null;g=null;k=clamp(k,0,places.length-1);selectedChapter=k;
  const n=cleared(p);
  const html=levels.slice(5*k,5*k+5).map((l,idx)=>{
    const i=k*5+idx,locked=i>n,r=p.records[i];
    return `<button data-do="pick" data-value="${i}" aria-label="Nivel ${i+1}, ${l.name}${locked?', bloqueado':''}" class="stage ${locked?'locked':n===i?'next':''}">
      <span class="plate">${food(i)}<strong>${i+1}</strong>${locked?icon('lock'):''}</span>
      <span class="detail"><b>${l.name}</b>${smallStars(r.mask)}${r.time?`<span class="record">${icon('time')}${nice(r.time)}</span>`:''}</span></button>`
  }).join('');
  scene('map',`<div id="chapter" class="place${k}"><div class="mapTop">${round('home','Inicio','home')}<h2>${places[k]}</h2>${scoreTag()}</div>
      <div class="stages">${html}</div>
      <nav aria-label="Niveles" class="tabs">${places.map((_,j)=>button('chapter',(5*j+1)+'–'+(5*j+5),(j===k?'gold':'teal')+(5*j>n?' fechado':''),5*j>n?'lock':'',`data-value="${j}" aria-pressed="${k===j}" aria-label="${places[j]}"`)).join('')}</nav></div>`);
}
function trial(){
  if(view!=='home')home();
  const acts=['Esquiva las gotas','Corre y escóndete','Esquiva las ráfagas','Vence la tormenta','Pon una trampa de mermelada'];
  modal('trial',`<h2 id="caption">Desafíos de hoja</h2>
    <p>Lleva a casa el dulce y <b>3 gotas de miel</b>.</p>
    <div class="trailGrid">${challenges.map((l,j)=>`<button class="trail trail${j}" data-do="playTrial" data-value="${j}" aria-label="${l.name}">
      <img src="img/route-${routes[j]}.webp" alt="">
      ${p.runs[j]?`<span class="best">${icon('tick')} ${nice(p.runs[j])}</span>`:''}
      <span class="label"><b>${l.name}</b><span>${acts[j]}</span></span>
    </button>`).join('')}</div>
    <div class="stamp">${icon('leaf')} ${p.coverBest===5?'¡Hoja Dorada conseguida!':p.runs.filter(Boolean).length+'/5 · Gana los cinco para conseguir la Hoja Dorada.'}</div>`,'home','challenge');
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
  const detail=k===5?Math.min(45,starTotal(p))+'/45 ★ · '+p.runs.filter(Boolean).length+'/5':(k===6?'Mejor · ':'')+p.awards[k]+' de '+s.need;
  const action=equip?button('closeSkins','En uso','teal','tick'):
    has?button('wear','Usar','gold','ant'):
    canTry?button('quest',advance?'Ir al nivel '+(cleared(p)+1):'Probar ahora','gold','play'):button('noop','Bloqueada','muted','lock','disabled');
  const repeat=dialog==='skins';
  modal('skins',`<h2 id="caption">Mi colonia <span>${count} / ${skins.length}</span></h2>
    <div class="albumGrid">
      <div class="species" style="${skinTone(s)}">
        <div class="poseWrap"><canvas aria-hidden="true" id="hero" width="420" height="300"></canvas></div>
        <div class="specText"><h3>${s.name}</h3><div>${s.task}</div>
          <div class="badge">${has?icon('tick')+(equip?'En uso':'Desbloqueada'):icon('lock')+detail}</div>
        </div>
      </div>
      <div class="thumbs">${skins.map((a,i)=>`<button data-do="preview" data-value="${i}" aria-label="${a.name}" aria-pressed="${k===i}" style="${skinTone(a)}">
        <canvas data-ant="${i}" width="180" height="122" aria-hidden="true"></canvas>
        <b>${a.name}</b>
        ${p.skin===i?'<i class="worn">'+icon('tick')+'</i>':!unlocked(p,i)?'<i>'+icon('lock')+'</i>':''}
        </button>`).join('')}</div>
      <div class="albumActions">${button('dress','Bufandas','teal','scarf')}${action}</div>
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
    <span>${earnedSkins.length>1?'Nuevos aspectos':'Nuevo aspecto'} · ${earnedSkins.map(i=>skins[i].name).join(' & ')}</span>
  </button>`;
}
function wardrobe(){
  const total=starTotal(p);
  modal('dress',`<h2 id="caption">Bufandas de Pipa</h2>
    <div class="fit"><canvas width="200" height="130" aria-label="Pipa con la bufanda ${scarves[p.scarf].name}" id="model"></canvas>${scoreTag()}</div>
    <div class="scarves">${scarves.map((a,j)=>{
      const locked=total<a.need, sel=p.scarf===j;
      return `<button class="swatch ${locked?'lockscarf ':''}${sel?'on':''}" title="${a.name}" aria-pressed="${sel}" data-value="${j}" data-do="scarf">
        <svg viewBox="0 0 80 62" aria-hidden="true"><linearGradient id="fabric${j}" y2="1" x2=".32" gradientUnits="objectBoundingBox">${(j===5?['#ff486a','#ffe75b','#27daa3','#59bcff','#ac79ff']:a.colors).map((col,s,cs)=>`<stop offset="${s/(cs.length-1)}" stop-color="${col}"/>`).join('')}</linearGradient>
        <g fill="url(#fabric${j})" stroke="${a.colors[2]}" stroke-width="1.9"><path d="M58 16 Q65 4 78 4 Q73 17 59 17Q78 18 78 33Q62 29 57 18 M6 12 Q30 23 57 14 Q46 40 28 57Q10 38 6 12Z"/><circle cx="57" cy="17" r="6"/></g><path d="M10 18Q32 29 51 19" fill="none" stroke="white" stroke-width="2" opacity=".58"/></svg>
        <span>${a.name}</span>${sel?`<i>${icon('tick')}</i>`:locked?`<i>${icon('star')}${a.need}</i>`:''}</button>`
    }).join('')}</div>${button('skins','Hormigas','simple','ant')}`,'skins','wardrobe');
}
function settings(){
  modal('sound',`<h2 id="caption">Sonido</h2>
    <div class="options">${button('music','Música '+(p.music?'sí':'no'),p.music?'teal':'muted','music',`aria-pressed="${p.music}"`)}
    ${button('effects','Efectos '+(p.sound?'sí':'no'),p.sound?'teal':'muted',p.sound?'sound':'mute',`aria-pressed="${p.sound}"`)}
    </div>${button('back','Listo','gold')}`);
}
function pause(){
  modal('pause',`<div class="over">${mode?'Carrera Dulce':g.dia?X.dia:g.trial?'Desafíos de hoja':'Nivel '+(g.i+1)} · ${places[Math.floor(g.i/5)]}</div>
    <h2 id="caption">${g.l.name}</h2>
    <div class="progress">${food(g.i)} <span>${icon('time')}${nice(mode?mode.left:g.t)}${g.dia?' · '+X.regra[g.dia.regra][0]:''}${!mode&&!g.trial?' · ★ en '+par[g.i]+' s':''}</span></div>
    ${button('resume','Continuar','gold big','play')}
    <div class="pair side">${button('restart','Reiniciar','teal','replay')}${backButton('teal')}</div>
    <div class="row">${round('help','Cómo jugar','help')}${round('skins','Hormigas','ant')}${round('sound','Ajustes de audio',p.sound||p.music?'sound':'mute')}${fullButton()}</div>`,'resume','pause');
}
function backButton(cls='simple'){
  return g.dia?button('home',X.inicio,cls,'home'):g.trial?button('trial','Desafíos',cls,'leaf'):mode?button('home','Inicio',cls,'home'):button('toMap','Niveles',cls,'map');
}
function help(){
  modal('help',`<h2 id="caption">Cómo jugar</h2><div class="helpText">
    <p>Arrastra para guiar a Pipa. Toca el suelo para caminar en línea recta, o usa las flechas o WASD.</p>
    <p>Recluta hormigas marcadas con <b>+</b>. Trae <b>las 3 gotas de miel y el dulce</b> para abrir el nido. Recógelos en cualquier orden. Usa caminos anchos cuando lleves el dulce.</p>
    ${g.rain?'<p>Las gotas grandes caen en el círculo rojo. Un anillo dorado marca a quien está en peligro. Un golpe a Pipa o al dulce cuesta un corazón. Si le da a una hormiga, busca el <b>+ naranja</b>. La llovizna es inofensiva. Los charcos te frenan.</p><p><b>Esquiva 3 oleadas seguidas</b> para recargar el Impulso. Dos gotas juntas cuentan como una oleada, con una pérdida como máximo.</p>':''}
    ${g.hunter?'<p>Evita la lengua. Si golpea a Pipa o al dulce, pierdes un corazón. <b>Detente bajo una hoja con el dulce</b> hasta que el anillo se llene. El nido sigue cerrado hasta que el oso hormiguero pierda tu rastro.</p>':''}
    ${g.hand?'<p>El contorno rojo muestra dónde caerá la chancla. Un golpe a Pipa o al dulce cuesta un corazón. Si golpea la fila, busca una hormiga nueva en el <b>+ naranja</b>.</p><p><b>Atrae la mano a la mermelada.</b> Cuando aparezca la marca, usa el Impulso para sacar toda la fila del peligro. La suela se pega y el Impulso se recarga. Atrápala en los dos charcos y termina esa partida para desbloquear a Mora.</p>':''}
    ${!g.rain&&!g.hunter&&!g.hand&&!g.trial?'<p>Si un bicho toca la fila, pierdes una hormiga. Busca el <b>+ naranja</b> y recupera el dulce caído. Cuando Pipa está sola, un golpe cuesta un corazón.</p><p>Los escarabajos dejan su ruta para perseguir tu fila. Sal del carril naranja o embístelos de frente con el Impulso para aturdirlos.</p>':''}
    ${g.mundo?X.ajuda[g.mundo.tipo]:''}
    ${g.dia?'<p><b>'+X.regra[g.dia.regra][0]+'.</b> '+X.regra[g.dia.regra][1]+'</p>':''}
    ${g.forecast.length?'<p>Cuando venga viento o nieve, toca la hoja o corre al refugio antes de que se acabe el tiempo.</p>':''}
    <p>${icon('bolt')} Toca <b>Impulso</b> o presiona Espacio para un arranque de velocidad. Cada gota de miel recarga el Impulso.</p>
    <p>${g.dia?X.explica:g.trial?'Supera los cinco desafíos para conseguir la Hoja Dorada.':mode?'Cada entrega suma tiempo. Una gota de miel te da 2 segundos más.':'Gana una estrella por entregar, otra por terminar en menos de '+par[g.i]+' s y una tercera por conservar todas las hormigas y corazones. El tiempo solo afecta a la estrella de velocidad. Las estrellas se conservan entre partidas.'}</p>
    <p>${icon('minus')} Aleja la vista para ver todo el nivel. Esc o P pausa el juego.</p></div>${button('resume','Continuar','gold','play')}`);
}
function race(){
  modal('race',`<h2 id="caption">Carrera Dulce</h2>
    <div class="medal">${icon('time')}</div>
    <p>¿Cuántos dulces puedes entregar? Empiezas con 50 segundos y 3 corazones. Cada nivel nuevo es una sorpresa.</p>
    <p>Trae el dulce y <b>las 3 gotas de miel</b>. Cada entrega suma <b>18 s</b> y cada gota suma <b>2 s</b>. Los corazones que te queden se conservan.</p>
    <div class="stamp">Mejor racha · ${p.bestRush} ${p.bestRush===1?'entrega':'entregas'}</div>
    ${button('raceStart','Empezar','gold big','play')}`,'home','quick');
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
  if(g.hand)return 'Atrae la chancla a la mermelada. ¡Sal de la zona roja con el Impulso!';
  if(g.rain)return 'Saca a toda la fila. ¡Tres esquivadas recargan el Impulso!';
  if(g.hunter)return 'Esquiva la lengua. Toca una hoja para esconderte.';
  if(g.trial)return 'Reúne hormigas marcadas con +. Cuando avisen, corre a una hoja.';
  const more={0:'Arrastra hasta las hormigas marcadas con +. Lleva a casa el dulce y 3 gotas de miel.',1:'Cada gota de miel recarga el Impulso.',2:'El dulce necesita un camino ancho a casa.',
    4:'Caparazón está embistiendo. Evita el carril rojo.',5:'Esquiva los arándanos que ruedan.',
    6:'Usa el Impulso para soltarte de la mermelada.',10:'Evita el círculo rojo cuando llegue la avispa.',
    14:'Un último pastel. ¡Cuidado con Caparazón y la avispa!'};
  return more[i]||'';
}
function hud(){
  return `<div id="bar">
    <div id="skyHud"><span id="seconds"></span><div><b id="warning" role="alert"></b><strong>¡Corre a la hoja!</strong></div></div>
    <div id="mission"><img src="img/pipa.png" alt="Pipa" id="pipa"><canvas id="portrait" hidden width="96" height="96"></canvas><div><div class="placeName" id="phase"></div>
    <strong id="goal" aria-live="polite"></strong></div></div>
    <div id="stats"><div id="heartbar">${icon('heart').repeat(3)}</div><div class="drops">${food(MEL)}<b id="honey"></b></div>
      ${g.rain?'<span id="streak" role="img">'+icon('water').repeat(3)+'</span>':''}
      ${g.hand?'<span id="traps" role="img"><i></i><i></i></span>':''}
      ${mode||g.dia?.limite?'<span id="clock" aria-label="Segundos restantes"></span>':!g.trial?'<span id="speed" title="Tiempo restante para la estrella de velocidad">'+icon('star')+'<span></span></span>':''}
    </div>
    <div class="actions">${round('zoom','Ver todo el nivel','minus','id="zoom"')}${round('pause','Pausa','pause')}</div>
  </div>
  <div id="stick"><div id="knob"></div></div>
  <div id="tip" role="status"></div>
  <button id="rush" aria-label="Impulso" data-do="rush"><span>${icon('bolt')}</span><b>Impulso</b></button>`
}
async function enter(i,quick=false){
  const dia=i===-100?doDia||desafio(p):null;
  if(!dia&&(!Number.isInteger(i)||i< -challenges.length||i>=levels.length||i>cleared(p)))return;
  if(!quick)mode=null;
  chosen=i;waiting=true;const token=++batch;
  stop();let done=false;
  const timer=setTimeout(()=>{
    if(!done&&batch===token)modal('load','<h2 id="caption">Preparando…</h2>','home');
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
    say(quick?(mode.n===0?'¡Arrastra para empezar!':'¡Entregado! +18 segundos'):stageHint(i),quick?1.4:2.6);
    if(document.hidden)pause();
  }catch(err){
    if(batch!==token)return;
    modal('error',`<h2 id="caption">Nivel no disponible</h2>
      <p>Vuelve a abrir el juego o inténtalo de nuevo.</p>${button('reload','Intentar de nuevo','gold','replay')}`,'home');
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
  const mood=h?(h.leaf>=0?h.covered?'A salvo':'Escondiéndote…':h.attack?'¡Lengua!':h.lost?'Perdió tu rastro':'Olfateando'):stuck?'¡Atascado!':danger?'¡Esquiva!':'';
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
    $('speed').setAttribute('aria-label',left?'Estrella de velocidad · '+left+' segundos':'Tarde para la estrella de velocidad');
  }
  const base=mode?'Carrera Dulce · '+mode.n+' '+(mode.n===1?'entrega':'entregas'):g.trial?g.l.name:'Nivel '+(g.i+1)+' · '+g.l.name;
  $('phase').textContent=aviso?(aviso==='salvo'?X.salvo:X.perigo[g.mundo.tipo]):mood?(g.trial?g.l.name:'Nivel '+(g.i+1))+' · '+mood:base;
  ui.dataset.pulse=h?.leaf>=0||stuck||aviso==='salvo'?'safe':h?.attack||danger||aviso?'danger':g.missing?'missing':g.rain?'wet':'';
  const article=[4,6,7,10,11,13].includes(g.i)?'a ':g.i===12?'as ':'o ';
  const name=g.i===4?dishes[4]:dishes[g.i].split(' ')[0];
  const action=g.needCover?(h.leaf>=0?'Espera bajo la hoja':'Detente bajo una hoja'):
    g.seekHoney?'Busca miel · '+g.honey+'/3':
    g.gathered?(g.carry?'Vuelve al nido':g.dropped?'Recupera el dulce':'Ve por: '+dishes[g.i].toLowerCase()):
    (g.missing?'Busca una hormiga nueva':'Reúne hormigas')+' · '+g.mates.length+'/'+g.friends.length;
  if($('goal').textContent!==action)$('goal').textContent=action;
  $('honey').textContent=g.honey+'/3';
  if(g.hand){
    $('traps').setAttribute('aria-label',count(g.hand.trapped)+'/2 trampas de mermelada');
    [...$('traps').children].forEach((v,i)=>v.classList.toggle('done',!!(g.hand.trapped&(1<<i))));
  }
  if(g.rain){
    const n=g.rain.streak?1+(g.rain.streak-1)%3:0,el=$('streak');
    const detail=n+'/3 esquivadas';
    el.title=detail;el.setAttribute('aria-label',detail);
    [...el.children].forEach((node,i)=>node.classList.toggle('clean',i<n));
  }
  $('heartbar').setAttribute('aria-label',g.lives+' corazones');
  [...$('heartbar').children].forEach((node,i)=>node.classList.toggle('dim',i>=g.lives));
  const z=$('zoom'),title=p.wide?'Acercar':'Ver todo el nivel';
  if(z.title!==title){z.setAttribute('aria-label',title);z.title=title;z.innerHTML=icon(p.wide?'plus':'minus')}
}
const hits={berry:'el arándano',beetle:'el escarabajo',boss:'el Rey Caparazón',wasp:'la avispa'};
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
        say('¡Nido abierto! Trae el dulce.',1.45);break;
      case 'sealed':
        say(g.carry?'¡Cerrado! Busca toda la miel.':g.fullPantry?'¡Trae el dulce!':'El nido necesita 3 gotas de miel y el dulce.',1.9);
        break;
      case 'glue':
        say('¡Atascado! '+count(e.data)+'/2 trampas · Impulso listo.',1.55);break;
      case 'slap':
        if(!e.data&&g.hand.n===1&&g.hand.attack.glue<0)say('¡Buena esquivada! Apunta a la mermelada rosa.',1.55);
        break;
      case 'forecast':
        touchMark=null;say('');
        break;
      case 'hide':stop();say('¡Todos a salvo!',g.storm.duration);break;
      case 'exposed':stop();say('¡Al descubierto!',g.storm.duration);break;
      case 'clear':
        if(e.data)say('¡Impulso listo!',1.2);
        break;
      case 'separate':
        touchMark=null;say((g.rain?'¡Gota! ':g.hand?'¡Chanclazo! ':g.hitType&&X.nome[g.hitType]&&g.mundo&&g.shield>1.66?X.nome[g.hitType]+'! ':'')+'−1 hormiga. '+(e.data?'Se cayó el dulce. ':'')+'Busca el + naranja.',2.25);
        break;
      case 'dodge':
        if(e.data%3===0)say('¡3 esquivadas! Impulso listo.',1.4);
        else if(!hint||g.t>hintEnd-.28)say('Esquivada · '+e.data%3+'/3',.82);
        break;
      case 'chase':
        if(!g.charged){g.charged=true;say('¡Sal del carril o embiste de frente!',1.73)}
        break;
      case 'scent':say('¡Huele el dulce! Detente bajo una hoja.');break;
      case 'escape':
        say(g.carry&&!g.fullPantry?'¡Despejado! Busca la miel.':'¡Perdió tu rastro!',1.55);
        break;
      case 'inhale':
        if(!g.warned){g.warned=true;say('¡Sal de la zona roja!',1.22)}
        break;
      case 'need':{
        const n=g.friends.length-g.mates.length;
        say(n===1?'Busca una hormiga más marcada con +.':'Busca '+n+' hormigas más marcadas con +.');
        break;
      }
      case 'friend':
        if(g.gathered)say(g.dropped?'Vuelve por el dulce caído.':g.fullPantry?'¡Ve por el dulce!':'Recoge la miel y el dulce en cualquier orden.',1.7);
        else if(g.mates.at(-1)?.replace)say('¡Hormiga nueva en la fila!',1);
        else if(g.i===0&&g.mates.length===1)say('Mantén a la última hormiga lejos del escarabajo.',2.5);
        break;
      case 'honey':
        if(mode){mode.left+=2;say('¡Miel! +2 segundos',1)}
        else if(g.honey===3)say('¡Toda la miel recogida!',1.2);
        else if(g.dashes>0)say('¡Impulso listo!',1);
        break;
      case 'jam':say(g.hand?'Espera la marca y usa el Impulso.':'¡Mermelada! Sal con el Impulso.',1.35);break;
      case 'pickup':say(g.needCover?'Detente bajo una hoja para despistar al oso hormiguero.':!g.fullPantry?'¡Falta miel! Sigue la gota dorada.':g.l.boss?g.i<15?'¡Cuidado con el Rey Caparazón!':L('Cuidado com ','Beware of ','¡Cuidado con ')+reis[Math.floor(g.i/5)]+'!':'Busca un camino ancho.',2.05);break;
      case 'narrow':say('Muy estrecho. Rodea con el dulce.');break;
      case 'hurt':
        say(X.nome[e.data]?X.nome[e.data]+L(' · −1 coração',' · −1 heart',' · −1 corazón'):dangers[e.data]?dangers[e.data]+' · −1 corazón':'¡Cuidado con '+(e.data==='boss'?'':'')+quem(e.data)+'!',1.72);
        break;
      case 'stun':
        if(e.data==='beetle'||e.data==='boss')say((g.i<15?'¡Escarabajo aturdido!':L('Atordoado!','Stunned!','¡Aturdido!'))+(unlocked(p,4)||mode||p.tasks.beetles&(1<<g.i)?'':' Gana para avanzar hacia Stella.'),1.5);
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
      slap:'Atrae la mano a la mermelada. Cuando aparezca la marca, usa el Impulso para sacar toda la fila hacia un lado.',
      rain:'Saca toda la fila del círculo rojo. El Impulso junta a las hormigas para esquivar la gota.',
      anteater:'Antes de que ataque la lengua, sal de la zona roja o escóndete bajo una hoja. Espera a que el anillo se llene para despistar al oso hormiguero.',
      berry:'La línea punteada muestra por dónde rodará el arándano.',
      beetle:'Espera a que pase el escarabajo o cruza con el Impulso.',
      boss:'Sal del carril rojo antes de que embista el Rey Caparazón.',
      wasp:'Esquiva el círculo rojo antes de que aterrice la avispa.',
      ...X.conselho,...(g.i>=15?X.perto:{}),
    }[g.hitType]||'Toca una hoja o corre al refugio con el Impulso antes de que se acabe el tiempo.';
    modal('lost',`<div class="over">${mode?'Carrera Dulce':g.dia?X.dia:g.trial?g.l.name:'Nivel '+(g.i+1)}</div>
      <h2 id="caption">${g.hitType==='time'?'¡Se acabó el tiempo!':'¡Casi!'}</h2>
      <div class="medal loss">${icon(mode?'time':'heart')}</div>
      ${mode?`<p>${mode.n} ${mode.n===1?'entrega':'entregas'} this run</p>
      <div class="stamp">${mode.n>mode.previous?'Nuevo récord':'Récord'} · ${p.bestRush}</div>`:`<p>${advice}</p>`}
      ${canRevive()?button('revive',mon.noAds?tr('Continuar com 1 vida','Continue with 1 life'):'▶ Ver anuncio para ganar 1 vida','teal big','heart'):''}${availableReward()}${button('restart','Intentar de nuevo','gold big','replay')}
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
    modal('won',`<div class="over">Desafíos de hoja · ${g.l.name}</div>
      <h2 id="caption">${gold?'¡Hoja Dorada!':'¡Entregado!'}</h2>
      <div class="medal ${gold?'golden':''}">${icon('leaf')}</div>
      <div class="stamp">${nice(g.t)} · Tu mejor tiempo es ${nice(p.runs[-1-g.slot])}</div>
      <p>${gold?'¡Conseguiste la Hoja Dorada!':p.runs.filter(Boolean).length+'/5 · Gana los desafíos que faltan para conseguir la Hoja Dorada.'}</p>
      ${g.hand&&!unlocked(p,6)?'<p>Mora · '+count(g.hand.trapped)+'/2 trampas. Escapa de las dos en una partida.</p>':''}
      ${availableReward()}${button('trial','Elegir un desafío','gold big','leaf')}${button('restart','Jugar de nuevo','simple','replay')}`,'','quick');
    return;
  }
  const earned=score(g),objectives=['Dulce y miel','En menos de '+par[g.i]+' s','Sin pérdidas'];
  const unlock=scarves.find(a=>a.need>starsBefore&&a.need<=starTotal(p));
  const best=p.records[g.i].time,final=g.i%15===14;
  modal('won',`<div class="over">Nivel ${g.i+1} · ${g.l.name}</div>
    <h2 id="caption">${final?'¡Banquete completo!':earned===7?'¡Entrega perfecta!':'¡Entregado!'}</h2>
    <div class="report"><div class="winTreat">${food(g.i)}</div>
      <div class="goals">${objectives.map((name,i)=>{
        const hit=earned&(1<<i);
        return `<div class="${hit?'filled':''}" style="--delay:${i*.12}s" aria-label="${name} · ${hit?'sí':'no'}">${icon('star')}${name}</div>`
      }).join('')}</div></div>
    <div class="times">${icon('time')}<b>${nice(g.t)}</b>${recordBefore.time?best<recordBefore.time?' · ¡Nuevo récord!':' · Mejor '+nice(best):' · Primera partida'}</div>
    ${earned&4?'':'<small>Conserva todos los corazones y hormigas para la tercera estrella.</small>'}
    ${unlock?`<div class="prize">${icon('scarf')} New scarf · ${unlock.name}</div>`:''}
    ${availableReward()}${button(final?'feast':'next',final?'Ver el banquete':'Siguiente nivel','gold big',final?'star':'play')}
    <div class="pair side">${button('restart','Repetir','simple','replay')}${button('toMap','Niveles','simple','map')}</div>`,'','result');
}
function feast(){
  const meta=g&&g.i>=15?15:0;
  modal('feast',`<div class="over">Fiesta en el nido</div>
    <h2 id="caption">¡Hay lugar para todos!</h2>
    <div class="dinner">${levels.slice(meta,meta+15).map((l,i)=>food(meta+i)).join('')}</div>
    <p>${meta?X.banquete2:`Pipa y su equipo llevaron a casa los 15 dulces. ¡<b>Carrera Dulce</b> desbloqueada!<br>${X.viagem}`}</p>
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
    case 'pick':if(v>cleared(p))notice('Supera el nivel '+v+' para desbloquear este.');else enter(v);break;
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
        notice(gap===1?'Gana 1 estrella más para esta bufanda.':'Gana '+gap+' estrellas más para esta bufanda.');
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
