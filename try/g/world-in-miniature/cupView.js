import {lapsFor,tyres,terrain} from './handling.js';
import {cups,points} from './cups.js';
import {routes} from './routes.js';
import {TRACKS} from './tracks.js';
import {specs} from './career.js';
import {fmt} from './view.js';
import {trophy} from './trophy.js';
const icon=s=>'<svg aria-hidden="true"><use href="#'+s+'"/></svg>';
// Separador de milhar conforme o idioma escolhido (pt-BR quando não há página, como nos testes).
const locale=()=>globalThis.document?.documentElement?.lang||'pt-BR';
const cash=n=>icon('coin')+n.toLocaleString(locale());
const names=['Estreante','Desafio','Mestres','Sala','Quarto','Banheiro','Casa','Alturas'];
const places=['Ouro','Prata','Bronze','4º lugar'];
const who=c=>c.rows.find(r=>r.number===1);
const environment=key=>TRACKS[routes[key].env].label;
function tabs(c,all){
 return '<nav class="cupTabs" aria-label="Copas">'+all.map((v,i)=>
  '<button style="--ink:'+v.accent+'" data-tab="'+i+'" aria-pressed="'+(c.index===i)+'">'+
  (v.open?'<b>0'+(i+1)+'</b>':icon('lock'))+names[i]+
  (v.best&&v.best<4?'<i class="medal m'+v.best+'">'+icon('trophy')+'</i>':'')+'</button>').join('')+'</nav>'
}
function legs(c){
 const me=who(c);
 return '<ol class="cupLegs">'+c.tracks.map((k,i)=>{
  const place=me.places[i];
  const active=c.open&&!c.complete&&i===c.done;
  const detail=active?tyres[terrain(k).tyre].name+' · '+lapsFor(k)+' voltas':'';
  return '<li class="'+(active?'legOn':place?'legDone':'')+'">'+
   '<b>0'+(i+1)+'</b><canvas data-route="'+k+'" aria-hidden="true"></canvas>'+
   '<span>'+(c.reward||c.standalone?routes[k].name+'<small class="cpDesc">'+(detail|| (routes[k].heights?routes[k].bridge:routes[k].desc))+'</small>':'<small>'+environment(k)+(detail?' · '+detail:'')+'</small>'+routes[k].name)+'</span>'+
   (place?'<strong>'+place+'º <small>+'+points[place-1]+'</small></strong>':active?icon('flag'):'')+'</li>'
 }).join('')+'</ol>'
}
function schedule(c){
 return '<table class="prizeTable"><thead><tr><th>Posição</th><th>Por etapa</th><th>Prêmio final</th></tr></thead><tbody>'+
  c.prizes.map((p,i)=>'<tr><th scope="row">'+(i+1)+'º</th><td>'+points[i]+' pts</td><td><b>'+cash(p)+'</b></td></tr>').join('')+
  '</tbody></table>'
}
function standings(c){
 const rows=c.rows.map((d,i)=>'<tr class="'+(d.number===1?'mine':'')+'">'+
  '<th scope="row"><b>'+(i+1)+'º</b><i style="--car:'+d.color+'"></i>'+d.name+'</th>'+
  c.tracks.map((_,j)=>'<td class="'+(j===c.done-1?'recent':'')+'">'+(d.scores[j]??'–')+'</td>').join('')+
  '<td><strong>'+d.total+'</strong></td></tr>');
 return '<div class="cpCaption"><h3>Classificação</h3><b>'+c.done+' / '+c.total+' etapas</b></div>'+
 '<table class="totals"><thead><tr><th>Piloto</th>'+c.tracks.map((_,i)=>'<th>E'+(i+1)+'</th>').join('')+
 '<th>Pts</th></tr></thead><tbody>'+rows.join('')+'</tbody></table>'
}
function summary(c){
 const best=c.best?'Melhor resultado · '+c.best+'º lugar':c.total+' etapas · '+lapsFor(c.tracks[0])+' voltas por pista';
 return '<div class="cpHero"><div class="cpStand">'+trophy(c.index,c.best&&c.best<4?c.best-1:0)+'</div>'+
 '<div><small class="cpKicker">Campeonato 0'+(c.index+1)+'</small><h3>'+c.name+'</h3><p>'+best+'</p></div></div>'
}
function prizeCard(c,won,final){
 const model=specs(c.reward);
 const line=won?'Carro exclusivo liberado':c.best===1?'Na sua garagem':'Vença a copa e ganhe';
 return '<button class="cpPrize" data-go="prize" aria-label="'+line+' · '+model.name+' · Ver na garagem">'+
  (final?icon('trophy'):'<canvas width="360" height="165" aria-hidden="true"></canvas>')+
  '<span><small>'+line+'</small><b>'+model.name+'</b></span>'+
  icon('right')+'</button>'
}
function flightCard(){
 return `<div class="cpPrize cpFlight">
 <svg viewBox="0 0 168 76" aria-hidden="true">
  <defs><linearGradient id="jump" x2="0" y2="1"><stop stop-color="#fff799"/><stop offset=".36" stop-color="#ffc62f"/><stop offset="1" stop-color="#e84e13"/></linearGradient></defs>
  <path d="M5 64L48 42M117 41L150 59" stroke="#ffbd6f" stroke-width="3" stroke-dasharray="5 6"/>
  <path d="M6 71L53 46V71ZM111 47L163 71H111Z" fill="#162635"/>
  <path d="M6 71L53 46M111 47L163 71" stroke="#fff4b2" stroke-width="4"/>
  <path d="M111 47L163 71" stroke="#ff773b" stroke-width="5" stroke-dasharray="6 5"/>
  <path d="M30 42L52 32M33 34L46 28M42 42L57 35" stroke="#ff9640" stroke-width="2"/>
  <g transform="translate(80 24) rotate(-18)">
   <path d="M-30 0H-22L-11 -10H6L18 0L32 4V13H-31Z" fill="url(#jump)" stroke="#271925" stroke-width="1.8"/>
   <path d="M-25 8H27V11H-25ZM-17 0L-9 -8H-4V0ZM-1 -8H5L15 0H-1Z" fill="#142335"/>
   <path d="M-30 0L-34 -10H-23L-22 -8H-29L-26 0Z" fill="#ffb31c"/>
   <path d="M-14 -4L-9 -9H5L11 -4" stroke="#fffbd1" stroke-width="1.8"/>
   <path d="M28 4H32V8H28Z" fill="#fff"/>
   <circle cx="-19" cy="11" r="8" fill="#0d1422"/><circle cx="19" cy="11" r="8" fill="#0d1422"/>
   <circle cx="-19" cy="11" r="4" fill="#d8e7fa"/><circle cx="19" cy="11" r="4" fill="#d8e7fa"/>
  </g>
  <path d="M72 68L84 57L96 68M72 59L84 48L96 59" stroke="#ffa340" stroke-width="4"/>
 </svg>
 <span><small>Mesa → Cadeira → Geladeira</small><b>Salte com a barra verde</b></span></div>`
}
function legLabel(k){return routes[k].heights?environment(k):routes[k].to||environment(k)}
function nav(c,hasNext){
 if(!c.open)return '<button class="yellow cpRun" data-go="prev">'+icon('left')+names[c.index-1]+'</button>';
 const run=c.complete?'Correr de novo':c.started?'Etapa '+c.stage+' · '+legLabel(c.track):'Começar copa';
 return '<div class="cpActions">'+
 (hasNext?'<button class="plain" data-go="replay">Jogar de novo</button>':
  '<button class="plain" data-go="parts" aria-label="Melhorar carro">'+icon('wrench')+'<span>Melhorias</span></button>')+
 '<button class="yellow cpRun" data-go="'+(hasNext?'next':c.complete?'replay':'go')+'">'+
 (hasNext?icon('right')+'Próxima copa':icon('flag')+run)+'</button></div>'
}
function medal(c){
 const award=c.rank===4?'4º lugar':places[c.rank-1];
 return '<div class="cpMedal">'+(c.rank===4?'':trophy(c.index,c.rank-1))+
  '<div><small class="cpKicker">'+c.name+'</small><h3>'+(c.rank===1?'Campeão!':award)+'</h3></div>'+
  '<div class="prizePay"><small>Prêmio final</small><b>+'+cash(c.prize)+'</b></div></div>'
}
function stagePay(c,a){
 const label=legLabel(c.tracks[c.done-1]);
 return '<div class="cpPay"><div><small>Etapa '+c.done+' · '+label+'</small><strong>'+a.rank+'º lugar · '+fmt(a.seconds)+'</strong></div>'+
 '<b>+'+points[a.rank-1]+' pts</b><b>+'+cash(a.payout)+'</b></div>'
}
function notices(c,award,saved){
 const lines=[];
 if(!saved)lines.push('O navegador bloqueou o salvamento. O progresso vale só nesta sessão.');
 if(award?.unlocked)lines.push('Novo carro · '+award.unlocked.name);
 if(award?.newTracks.length)lines.push('Pistas liberadas · '+award.newTracks.map(k=>routes[k].name).join(' · '));
 if(award?.unlock)lines.unshift(award.unlock+' liberada!');
 return lines.length?'<p class="cpNotice">'+lines.join(' &nbsp;•&nbsp; ')+'</p>':''
}
const rules='<details class="cpRules"><summary>Pontos e desempate</summary><p>Mantenha o mesmo carro do início ao fim da copa. Entre as etapas, use Ajustar para trocar as rodas e o aerofólio. Do 1º ao 4º lugar, cada corrida vale 10, 7, 4 ou 2 pontos. Em caso de empate, vence quem tiver mais vitórias, depois mais segundos e terceiros lugares. Se persistir, vale a última etapa.</p></details>';
export function renderCup(c,all,award,saved,recap,car){
 const showFinal=c.complete&&recap;
 const hero=showFinal?'<div class="cpFinal"><div id="podium" role="img" aria-label="Pódio da copa"></div>'+medal(c)+'</div>':summary(c);
 const switchCar=c.open&&(!c.started||c.complete);
 const slot='<div class="cpCar">'+icon('car')+'<span>'+specs(switchCar?car:c.car).name+'</span>'+
  (switchCar?'<button data-go="car">Trocar '+icon('right')+'</button>':
   '<button data-go="setup">Ajustar</button>')+'</div>';
 const standingsOn=c.done>0&&recap;
 const unlock=c.index<2?'Termine entre os dois primeiros para liberar a próxima copa.':'A copa final reúne as pistas mais difíceis.';
 const badge=c.complete?'<button class="cpRecord" data-go="review">'+icon('trophy')+'Ver último resultado · '+c.rank+'º</button>':
  c.done?'<button class="cpRecord" data-go="review">'+icon('trophy')+c.rank+'º na classificação · '+who(c).total+' pts</button>':'';
 const header=standingsOn?'<button class="cpReturn" data-go="overview">'+icon('left')+'Copas</button>':tabs(c,all);
 const text=c.standalone?(standingsOn?'':flightCard()):c.reward?(showFinal||!standingsOn?prizeCard(c,award?.exclusive,showFinal):''):!c.open?'<p class="cpLocked">'+icon('lock')+'Fique em 1º ou 2º na '+cups[c.index-1].name+'.</p>':
 (showFinal?'<p class="cpMessage">'+(c.rank<3?(c.index===2?'Desafio dos mestres concluído.':'Próxima copa disponível.'):'Você pode tentar melhorar sua colocação.')+'</p>':
  !c.done?'<p class="cpMessage">'+unlock+'</p>':'');
 const left=hero+(showFinal?'':standingsOn?legs(c):schedule(c));
 const right=(standingsOn?standings(c):legs(c)+badge)+(award?stagePay(c,award):'')+
   notices(c,award,saved)+(award?.unlock?'':text)+'<div class="cpOptions">'+rules+(c.open&&!showFinal?slot:'')+'</div>'+
   nav(c,showFinal&&c.index<cups.length-1&&(c.reward?c.rank===1:c.rank<=2));
 return header+'<div class="cupGrid '+(c.reward||c.standalone?'cpRoom ':'')+(showFinal?'cpPodium':standingsOn?'cpRanking':'cpPreview')+'">'+
  '<div class="cpLeft">'+left+'</div><div class="cpRight">'+right+'</div></div>'
}
