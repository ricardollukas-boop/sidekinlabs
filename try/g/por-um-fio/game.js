'use strict';
const $=id=>document.getElementById(id),M=Lift,clamp=Lift.clip,canvas=$('scene'),hud=$('flight'),bar=$('console');
const img={},c=canvas.getContext('2d'),snd=Motor(),pad=n=>String(n).padStart(2,'0'),num=n=>n.toFixed(1).replace('.',','),money=n=>'$ '+Math.floor(n).toLocaleString('pt-BR'),ico=id=>`<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
const precise=n=>n.toFixed(2).replace('.',',');
const key='sidekin-fio-1';
let p=M.initial();
try{p=M.restore(JSON.parse(localStorage.getItem(key)))}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(p));return true}catch{return false}}
let run=null,mode='home',sheet='',browse=p.rig,last=0,acc=0,age=0,endAge=0,w=0,h=0,dirty=true,painting=0,view=null;
let keys=new Set(),contacts=new Map(),closeTo=null;
const holds=Array.from(document.querySelectorAll('[data-hold]'));
function soundLabel(){
 const side=document.querySelector('#home [data-op=sound]');
 side.innerHTML=ico(p.mute?'off':'on');side.setAttribute('aria-label',p.mute?'Ligar som':'Desligar som')
}
function wake(){snd.enable(!p.mute&&!document.hidden)}
function label(el,txt){if(el.textContent!==txt)el.textContent=txt}
function size(){
 if(!view)return;
 const nw=canvas.clientWidth,nh=canvas.clientHeight;
 if(!nw||!nh)return;
 if(mode==='run'&&!sheet&&run?.live&&!run.done&&w&&Math.abs(nw-w)>w*.32)pause();
 w=nw;h=nh;
 const r=Math.min(2.3,window.devicePixelRatio||1,Math.sqrt(1850000/(w*h)));
 canvas.width=Math.round(w*r);canvas.height=Math.round(h*r);
 c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
 const shift=$('viewport').getBoundingClientRect().top;
 const top=hud.getBoundingClientRect().bottom-shift,btm=bar.getBoundingClientRect().top-shift;
 const edge=parseFloat(getComputedStyle($('overlay')).paddingTop)||13;
 const low=parseFloat(getComputedStyle($('overlay')).paddingBottom)||13;
 const l=view.layout(w,h,Math.max(0,edge-13),Math.max(0,low-13),top,btm);
 const box=(el,x,y,b)=>Object.assign(el.style,{left:`${x}px`,top:`${y}px`,width:`${b}px`});
 box($('mark'),l.lx,l.ly,l.lw);box($('menu'),l.mx,l.my,l.width);
 for(const [k,n] of [['go',l.play],['gap',l.gap],['sub',l.sub]])$('menu').style.setProperty('--'+k,n+'px');
 const night=mode==='run'&&['night','rain'].includes(run.job.weather);
 $('sky').style.backgroundImage=`url(art/${night?'night':mode==='run'?M.regions[run.job.region].sky:'sky'}.webp)`;
 $('sky').style.backgroundPosition=night?'18% 50%':mode==='home'?w<h?'82% 50%':'63% 52%':run.job.region?`${[29,72,44,60][run.job.i%4]}% 50%`:run.job.weather==='haze'?'27% 50%':'61% 50%';
 $('sky').className=mode==='home'?(l.lean?'wide':'tall'):run.job.weather;
 if(sheet==='garage')paintCrane();
 dirty=true
}
const pulse={left:0,right:0,up:0,down:0};
const opposite={left:'right',right:'left',up:'down',down:'up'};
function nudge(k){
 pulse[opposite[k]]=0; pulse[k]=run.t+.108;
}
function pressed(key){
 if(keys.has(key)||pulse[key]>(run?.t||0))return true;
 for(const v of contacts.values())if(v===key)return true;
 return false
}
function showKeys(){for(const el of holds)el.classList.toggle('down',pressed(el.dataset.hold))}
function clear(){
 contacts.clear();keys.clear();for(const k in pulse)pulse[k]=0;showKeys();snd.drive(0,0);acc=0;
}
function switchFine(){
 if(!run||run.done||sheet||mode!=='run')return;
 run.fine=!run.fine;$('precision').setAttribute('aria-pressed',String(run.fine));
 snd.fx(run.fine?'on':'off');dirty=true
}
function dismiss(){
 clearTimeout(adTimer);
 sheet='';$('overlay').hidden=true;$('panel').replaceChildren();$('panel').className='';
 $('home').inert=false;$('game').inert=false;
 clear();last=0;dirty=true;
 if(closeTo?.isConnected&&closeTo.tagName==='BUTTON'&&closeTo.getClientRects().length)closeTo.focus({preventScroll:true});
 closeTo=null
}
// A practice link only opens the two waterfront areas, using the player's equipped crane.
 const portAreas=[3,1];
 let testing=false;
 function enterTest(value){
   const area=value==='navios'?3:value==='porto'?1:null;
   const i=/^\d{2}$/.test(value)?Number(value)-1:-1;
   if(area===null&&!portAreas.includes(M.jobs[i]?.region))return;
   testing=true;
   if(area!==null)stages(area);
   else play(i,p.rig)
 }
 function leaveTest(){
   testing=false;
   const url=new URL(location.href);
   if(url.searchParams.has('teste')){
     url.searchParams.delete('teste');
     try{history.replaceState(history.state,'',url)}catch{}
   }
 }
function badgeCounter(){
   const a=M.awards(p),pending=a.filter(m=>m.ready).length;
   const el=$('medal-entry');el.classList.toggle('ready',pending>0);
   el.setAttribute('aria-label',`Conquistas. ${pending} para receber. Saldo ${money(p.paid)}`);
   label($('money'),money(p.paid))
 }
 function medals(credit=0){
   const list=M.awards(p);
   const prev=sheet==='medals'?$('panel').scrollTop:0;
   const head=`${list.filter(m=>m.done).length} de ${list.length} · ${money(p.paid)} em créditos`;
   const cards=list.map(a=>`<article class="ach ${a.done?'got':''}">
      ${ico(a.taken?'check':a.done?'trophy':'lock')}
      <div><b>${a.name}</b><p>${a.desc}</p>
       <div class="rail"><i style="width:${100*a.n/a.goal}%"></i></div></div>
      <div class="award"><span>${a.n} / ${a.goal}</span>
      ${a.ready?`<button data-op="claim" data-id="${a.id}" aria-label="Receber ${a.bonus} por ${window.SK_I18N?SK_I18N.tr(a.name):a.name}">+ ${money(a.bonus)}</button>`:`<strong>${a.taken?'Recebido':money(a.bonus)}</strong>`}</div>
    </article>`).join('');
   panel('medals','Conquistas',head,
    `<p class="credit-note" role="status">${credit?'Você recebeu '+money(credit)+' para usar na garagem.':'Cumpra a meta e toque no prêmio para receber os créditos.'}</p>${cards}
     <div class="stack">${primary('garage','Garagem','garage')}${secondary('close','Voltar','back')}</div>`);
   $('panel').scrollTop=prev;badgeCounter();
 }
 function difficulties(){
   return `<div class="difficulty"><div class="choices" role="group" aria-label="Dificuldade">${M.modes.map((m,i)=>`<button data-op="level" data-id="${i}" aria-pressed="${p.level===i}">${m.name}</button>`).join('')}</div><small>${M.modes[p.level].note}</small></div>`
 }
 function infoPrivacy(){
   const policy=window.FIO_PRIVACY;
   if(!policy)return;
   const options=window.SidekinAdsNative&&window.SidekinAds?
     '<div class="stack"><button id="adPrivacy" data-op="adprivacy" hidden>Opções de privacidade dos anúncios</button></div><span id="adMessage" role="status"></span>':'';
   panel('privacy','Privacidade','Por um Fio · Sidekin Labs',options+policy+`<div class="stack">${primary('help','Voltar','back')}</div>`,'help')
 }
function home(){
 if(testing)leaveTest();
 dismiss();mode='home';run=null;endAge=0;$('game').hidden=true;$('home').hidden=false;
 badgeCounter();label($('go'),p.stars.some(Boolean)&&p.stars.includes(0)?'Continuar':'Jogar');soundLabel();size()
}
function play(i,trialRig=null){
 const trial=Number.isInteger(trialRig)&&!!M.rigs[trialRig];
 if(!M.jobs[i]||!trial&&!M.allowed(p,i))return;
 dismiss();mode='run';run=new M.Run(i,trial?trialRig:p.rig,trial?1:p.level);run.trial=trial;endAge=0;
 if(!trial&&p.region!==run.job.region){p.region=run.job.region;save()}
 $('home').hidden=true;$('game').hidden=false;
 $('precision').setAttribute('aria-pressed','false');label($('number'),pad(i+1));label($('phase'),trial?'Teste · '+run.rig.name:run.job.name);
 label($('cargo'),run.load.name+' · '+run.load.mass);
 label($('markTxt'),run.job.wave?'Balsa':run.job.move?'Alvo móvel':'Alvo');$('tag').hidden=false;
 size();snd.fx('start');paint(0)
}
function hint(g){
 const j=g.job,glass=j.type==='glass';
 if(g.done)return g.done.ok?'Entrega concluída!':reasons[g.done.why][0];
 if(j.transfer){
   if(g.picking){
     if(!g.aligned)return g.dx>0?'Mova para a esquerda até a argola amarela.':'Mova para a direita até a argola amarela.';
     if(g.sway)return 'Solte as setas laterais para firmar o gancho.';
     return 'Segure ↓ para engatar na argola amarela.'
   }
   if(g.seated)return 'Engatou! Segure ↑ para levantar a carga.';
   if(!g.cleared)return 'Continue subindo até liberar a passagem.';
   if(g.blocks.some(b=>(b.x-g.cx)*g.dx>0&&Math.abs(b.x-g.cx)<Math.abs(g.dx)&&b.y-g.cy<25)){
     return g.blocks[0].kind==='gate'?'Suba e espere a comporta baixar.':'Passe com a carga acima da luz vermelha.'
   }
   if(Math.abs(g.dx)>205){
     if(g.fine)return 'Desative Precisão para cruzar mais rápido.';
     return j.inbound?'Leve a carga para a esquerda até o cais.':'Leve a carga para a direita até o navio.'
   }
   if(g.aligned&&!g.sway){
     if(g.fast&&g.gap<110)return 'Solte ↓ e espere a velocidade diminuir.';
     if(!g.fine&&g.gap<154)return 'Ative Precisão para pousar devagar.';
     if(g.fine)return j.inbound?'Segure ↓ para soltar a carga no cais.':'Segure ↓ para soltar a carga a bordo.'
   }
 }
 if(!g.live){
   if(j.i===0)return 'Segure → para levar a carga até o alvo verde.';
   if(g.air?.kind==='cabin')return 'Desvie do teleférico. Evite a faixa vermelha.';
   if(g.air)return 'Espere o drone baixar e passe por cima.';
   if(g.blocks.some(b=>b.kind==='gate'))return 'Erga a carga e espere a comporta baixar.';
   if(j.wave)return 'Erga a carga. A balsa sobe com as ondas.';
   if(j.type==='sat')return 'Satélite frágil. Pouse em Precisão.';
   if(j.type==='pool')return 'Suba a piscina e evite derramar a água.';
   if(g.blocks.some(b=>b.slide))return 'Cuidado com o deslocamento da torre.';
   if(j.gust)return 'Rajadas fortes. Observe o vento.';
   if(j.blocks.some(b=>b[3]))return 'Suba e espere a torre móvel baixar.';
   if(g.blocks.some(b=>b.y<g.cy+20))return 'Erga a carga antes de cruzar a torre.';
   if(j.move)return 'Acompanhe a plataforma em movimento.';
   return glass?'Vidro frágil. Desça no modo Precisão.':'Leve a carga até o alvo verde.'
  }
  const a=g.air;
  if(a&&(g.cx-a.x)*g.dx>0&&Math.abs(g.dx)>125&&g.cy>a.y-a.h*.5-29&&g.cy-g.load.h<a.y+a.h*.5+23){
    return a.kind==='cabin'?'Espere o teleférico liberar a passagem.':'Espere o drone sair do caminho.'
  }
  if(j.wave&&g.aligned&&g.gap<136&&!g.fast&&!g.sway){
   if(!g.fine)return 'Ative Precisão para pousar na balsa.';
   if(g.rig.heave)return 'Desça. O cabo acompanha a balsa.';
   return g.deckSpeed< -4?'A balsa está subindo. Cuidado com o impacto.':'A balsa desce. Acompanhe com a seta ↓.'
  }
  if(!g.aligned&&g.blocks.some(b=>b.kind==='gate'&&(g.cx-b.x)*g.dx>0&&b.y-g.cy<25))
    return 'Suba e espere a comporta baixar.';
  if(Math.abs(g.gust)>8&&g.gap>145&&!g.aligned)return 'Rajada! Corrija o desvio com toques curtos.';
 if(j.type==='pool'&&g.spill>.18&&g.gap>110)return 'Perda de água '+Math.round(g.spill*100)+'%  ·  Freie aos poucos.';
 if(g.gap<4&&!g.aligned)return 'Suba a carga antes de corrigir a posição!';
 if(g.fast&&g.gap<115)return 'Rápido demais! Solte ou use Precisão.';
 if(!g.aligned){
   const b=g.blocks.find(b=>(b.x-g.cx)*g.dx>0&&Math.abs(b.x-g.cx)<Math.abs(g.dx)&&b.y-g.cy<28);
   if(b)return 'Suba a carga para passar sobre a torre.';
   if(g.gap<60)return g.dx>0?'Ajuste para a esquerda.':'Ajuste para a direita.';
   if(g.fine&&Math.abs(g.dx)>220)return 'Desative Precisão para andar mais rápido.';
   return 'Alinhe a linha pontilhada com o alvo verde.'
 }
 if(g.sway)return 'Espere o balanço diminuir.';
 if(!g.fine&&g.gap<162)return 'Ative Precisão para pousar devagar.';
 if(g.gap>162&&!g.fine)return 'Toque em Precisão e segure ↓ para descer.';
 return 'Alinhado! Segure ↓ para pousar.'
}
const reasons={
 origin:['Voltou à origem','Erga a carga e faça a travessia antes de baixar até a área verde.'],
 cabin:['Teleférico','Erga a carga e cruze quando a cabine estiver abaixo dela. Evite a área vermelha.'],
 drone:['Drone na rota','Aguarde o drone sair da frente. Deixe toda a carga passar fora da área vermelha.'],
 gate:['Comporta fechada','Levante a carga até o limite e passe assim que a comporta baixar.'],
 slider:['Torre deslizante','A torre também se move para os lados. Suba primeiro e observe as setas.'],
 hard:['Impacto forte','Ative Precisão antes do pouso ou dê toques curtos na seta para baixo.'],
 edge:['Fora da marca','Centralize a carga inteira entre as luzes verdes antes de descer.'],
 swing:['Balanço excessivo','Solte as setas um pouco antes de chegar. Use Precisão para estabilizar o cabo.'],
 miss:['Carga perdida','Mova o guindaste até a linha pontilhada entrar na área verde. Só então desça.'],
 tower:['Colisão com a torre','Encurte o cabo com a seta para cima. Cruze acima das luzes vermelhas.'],
 water:['Água derramada','Freie aos poucos. A água continua em movimento quando a carga para.'],
 time:['Tempo esgotado','Use a velocidade normal na travessia e reserve a Precisão para o pouso.']
};
function telemetry(g,pos){
 const rem=Math.max(0,Math.ceil(g.job.clock-g.t)),wind=g.wind;
 label($('time'),pad(Math.floor(rem/60))+':'+pad(rem%60));
 $('clock').classList.toggle('urgent',rem<=10);
 label($('windVal'),Math.abs(Math.round(wind)).toString());
 $('wind').firstElementChild.style.transform=wind<0?'scaleX(-1)':'none';
 $('wind').style.color=Math.abs(wind)>17?'#ffb165':'';
 const msg=hint(g);
 label($('message'),msg);
 $('message').style.color=g.done?.ok?'#89ffcf':g.done||msg.endsWith('!')?'#ffaf79':g.aligned&&g.safe?'#98ffce':'';
 label($('alt'),num(Math.max(0,g.gap)/M.px)+' m');
 label($('delta'),(g.dx< -1?'→ ':g.dx>1?'← ':'')+num(Math.abs(g.dx)/M.px)+' m');
 label($('velocity'),num(g.live?Math.abs(g.vy-g.deckSpeed)/M.px:0)+' m/s');
 $('mX').style.color=g.aligned?'#7bffc1':'';
 $('mV').style.color=g.fast?'#ff856c':g.gap<98?'#7bffc1':'';
 $('mZ').firstElementChild.style.transform=g.live&&g.vy-g.deckSpeed<0?'rotate(-90deg)':'';
 const tg=$('tag');
 tg.classList.toggle('pick',g.picking);
 if(g.job.transfer){
   label($('phase'),g.picking?'1/2 · Engatar':g.job.inbound?'2/2 · Ao cais':'2/2 · Ao navio');
   label($('markTxt'),g.picking?'Pegar':g.job.inbound?'Cais':'Navio')
 }
 tg.style.left=pos.tx+'px';
 tg.style.top=(pos.ty+(h<540?5:12))+'px';
 tg.hidden=!!g.done;
}
function panel(kind,title,subtitle,html,close='close'){
 if(!sheet)closeTo=document.activeElement;
 clear();sheet=kind;dirty=true;$('overlay').hidden=false;
 $('home').inert=true;$('game').inert=true;
 $('panel').className=kind;
 if(!close)$('panel').innerHTML=html;
 else $('panel').innerHTML=`<div class="titleline"><div><span class="kicker">${subtitle}</span><h2 id="ptitle">${title}</h2></div><button class="square" data-op="${close}" aria-label="Fechar">${ico('close')}</button></div>`+html;
 $('panel').scrollTop=0;
 refreshAds();
}
const primary=(op,txt,path='play')=>`<button class="mainkey" data-op="${op}">${ico(path)}${txt}<em></em></button>`;
const secondary=(op,txt,path)=>`<button data-op="${op}">${ico(path)}${txt}</button>`;
const stars=n=>`<span class="stars" aria-label="${n} de 3 estrelas">`+[1,2,3].map(j=>`<svg class="${j<=n?'got':''}" aria-hidden="true"><use href="#i-star"/></svg>`).join('')+'</span>';
function pause(){
 if(mode!=='run'||sheet||run.done)return;
 panel('pause','Pausa',`Fase ${pad(run.job.i+1)}  ·  ${run.trial?'Teste livre':M.modes[run.level].name}  ·  ${run.job.name}`,`<div class="row"><b class="cost">${ico('clock')}${num(run.t)} s</b><span>${run.rig.name}</span></div>
 ${run.job.transfer?`<p><strong>${run.job.inbound?'Do navio para o cais':'Do cais para o navio'}</strong> · Alinhe o gancho com a argola amarela. Baixe para engatar, levante e leve até a marca verde. Use Precisão na descida.</p>`:''}
 ${run.trial?'<p>Teste livre, sem prêmio ou custo.</p>':''}
 <p>Ganhe três estrelas se ficar a até ${run.job.centerLimit} cm do centro e pousar em até ${run.job.par} segundos.</p><p>Limite de pouso <strong>${precise(run.load.limit/50)} m/s</strong></p>${run.job.wave?'<p>O medidor mostra a velocidade em relação à balsa. Cuidado quando ela subir.</p>':''}
 <div class="stack">${primary('close','Continuar')}<div class="duo">${secondary('retry','Reiniciar','repeat')}${testing?secondary('stages','Missões','phases'):run.trial?secondary('returnshop','Garagem','garage'):secondary('home','Início','home')}</div>${secondary('sound',p.mute?'Ligar som':'Desligar som',p.mute?'off':'on')}</div>`)
}
function showHelp(){
 const sections=[
  ['swap','Posicione o guindaste','Segure as setas horizontais para mover. Solte antes do alvo para compensar o balanço.'],
  ['arrow','Controle o cabo','Use as setas para cima e para baixo. Passe por cima das torres com luzes vermelhas.'],
  ['target','Acerte a área verde','Ative <strong>Precisão</strong> para baixar devagar. O pouso é automático ao tocar na área verde.'],
  ['ship','Cais e navios','Baixe o gancho na argola amarela até engatar. Suba a carga, atravesse e pouse na marca verde. Observe a maré ao pegar ou entregar a carga no navio.'],
  ['trophy','Resgate suas conquistas','Toque no troféu da tela inicial para receber prêmios. Na garagem, troque os créditos do jogo por guindastes.'],
  ['phases','Escolha a dificuldade','Em Fases, use Assistido para treinar, Normal para a campanha original ou Perito para ganhar 30% a mais por entrega.'],
  ['star','Faça três estrelas','Conclua a entrega, acerte o centro e bata o tempo indicado. O dinheiro do jogo libera guindastes.']
 ];
 const keys=matchMedia('(pointer:fine)').matches?'Setas ou WASD  ·  Espaço para Precisão  ·  P para pausa':'Controles de toque';
 panel('help','Como jogar',keys,sections.map(([ic,t,d])=>`<div class="info">${ico(ic)}<div><b>${t}</b><p>${d}</p></div></div>`).join('')+`<div class="stack">${primary('close','Entendi','check')}${window.FIO_PRIVACY?secondary('privacy','Política de privacidade','lock'):''}</div>`)
}
function stages(region=mode==='run'?run.job.region:Math.floor(M.next(p)/M.perArea)){
  const start=region*M.perArea,term=start+M.perArea;
  const ids=testing?portAreas:M.regions.map((_,i)=>i);
  const tabs=ids.map(i=>{
    const r=M.regions[i];
    return `<button class="area" data-op="area" data-id="${i}" aria-label="${r.name}" aria-pressed="${i===region}" style="--pic:url(art/${r.sky}.webp)"><b>${r.name}</b><small>${pad(i*M.perArea+1)} – ${pad((i+1)*M.perArea)}</small></button>`
  }).join('');
  const levels=M.jobs.slice(start,term).map(j=>{
    const i=j.i,free=testing||M.allowed(p,i),n=p.stars[i];
    const highlight=testing?i===start||j.transfer&&i===start+1:free&&!n;
    const direction=j.transfer?(j.inbound?'Desembarque':'Embarque'):j.load.mass;
    const detail=testing?direction:free?(n===1?'1 estrela':n+' estrelas'):'bloqueada';
    const name=testing&&j.transfer?j.load.name:j.name;
    const desc=(testing&&j.transfer?[direction,name]:[j.name,j.load.name,detail]).map(v=>window.SK_I18N?SK_I18N.tr(v):v).join(', ');
    return `<button data-op="stage" data-id="${i}" aria-label="Fase ${i+1}, ${desc}" class="station ${highlight?'open':''}" ${free?'':'disabled'}>
     <span class="num">${pad(i+1)}</span>${free?'':`<svg class="pin"><use href="#i-lock"/></svg>`}
     <canvas aria-hidden="true" width="200" height="85"></canvas><span class="stage-title">${name}</span>${testing?`<small class="route">${direction}</small>`:stars(n)}</button>`
  }).join('');
  const title=testing?'Missões do porto':region===3?'Cais e navios':'Fases';
  const status=testing?'Teste livre · Sem salvar progresso':`${p.stars.filter(Boolean).length} / ${M.jobs.length} entregas  ·  ${p.stars.reduce((a,b)=>a+b,0)} / ${3*M.jobs.length} estrelas`;
  panel('stages',title,status,`<div class="areas ${testing?'ports':''}">${tabs}</div>${testing?'':difficulties()}<div class="stations">${levels}</div>`,mode==='home'&&!testing?'close':'home');
  for(const el of $('panel').querySelectorAll('.station canvas')){
    const g=M.jobs[+el.parentElement.dataset.id],f=g.load,src=f.cut?img[f.sheet||'loads']:img.hook,cut=f.cut||[0,646,1254,606];
    const s=Math.min(200/cut[2],85/cut[3]);
    const ctx=el.getContext('2d');ctx.imageSmoothingQuality='high';
    ctx.drawImage(src,...cut,100-cut[2]*s/2,85-cut[3]*s,cut[2]*s,cut[3]*s);
  }
 }
function paintCrane(){
 const cnv=$('crane');if(!cnv)return;
 cnv.width=696;cnv.height=320;Builder(cnv.getContext('2d'),img).model(M.rigs[browse],696,320)
}
function garage(index){
 browse=(index+M.rigs.length)%M.rigs.length;
 const r=M.rigs[browse],owned=p.owned.includes(browse),ok=owned||p.paid>=r.price,used=browse===p.rig;
 const bars=['Velocidade','Estabilidade','Resiste ao vento'].map((v,i)=>`<div class="metric">${v}<span aria-label="${r.stats[i]} de 5">${[1,2,3,4,5].map(q=>`<i class="${r.stats[i]>=q?'on':''}"></i>`).join('')}</span></div>`).join('');
 const act=used?'Em uso':owned?'Equipar':ok?'Comprar e equipar':'Faltam '+money(r.price-p.paid);
 panel('garage','Garagem',`Saldo  ${money(p.paid)}  ·  ${pad(browse+1)} / ${pad(M.rigs.length)}`,`<div>
 <div class="shopnav"><button class="square" aria-label="Guindaste anterior" data-op="prev">${ico('back')}</button><canvas id="crane" aria-label="${r.name}"></canvas><button class="square flip" data-op="forward" aria-label="Próximo guindaste">${ico('back')}</button></div>
 <div class="row"><span class="shoptitle">${r.name}</span><span class="cost">${owned?ico('check'):money(r.price)}</span></div>
 <p class="ability">${r.label}</p></div>
 <div><div class="bars">${bars}</div><div class="stack"><button class="mainkey" data-op="buy" ${used||!ok?'disabled':''}>${ico(used?'check':ok?'garage':'lock')}${act}</button>${secondary('trial','Testar sem custo','play')}</div></div>`);
 paintCrane()
}
// Cada vídeo pertence à entrega que o ofereceu. Não altere o prêmio original
// nem inclua bônus de conquistas na quantia que pode ser dobrada.
let adPending=false,adTimer;
window.sidekinAdScene=()=>{
 if(!run||run.trial||mode!=='run')return null;
 if(run.done){
   if(!sheet&&!run.done.ok)return {inter:true};
   return (!sheet||sheet==='win')&&canDouble(run,run.done)?{reward:true}:null
 }
 if(sheet||!run.live)return null;
 return {playing:true,reward:!run.picking&&run.aligned&&!run.fast&&!run.sway,
   inter:run.fast||run.sway||!run.aligned}
};
function canDouble(r,d){
 return !!(r&&!r.trial&&d?.ok&&d.awarded&&!d.doubled&&Number.isSafeInteger(d.amount)&&
   d.amount>0&&p.paid+d.amount<=99999999);
}
function refreshAds(){
 clearTimeout(adTimer);
 if(!window.SidekinAds||!window.SidekinAdsNative)return;
 const privacy=sheet==='privacy';
 if(!privacy&&sheet!=='win')return;
 const button=$(privacy?'adPrivacy':'adDouble');
 if(!button||(!privacy&&run?.done?.doubled))return;
 const ready=privacy?SidekinAds.privacyRequired():canDouble(run,run?.done)&&SidekinAds.premiado();
 button.disabled=adPending||!ready;
 if(privacy)button.hidden=!ready;
 else button.style.visibility=ready?'visible':'hidden';
 if(!adPending)adTimer=setTimeout(refreshAds,1500);
}
window.addEventListener('sidekin-adchange',refreshAds);
async function requestAd(kind,b){
 if(adPending||!window.SidekinAds||!window.SidekinAdsNative)return;
 const current=run,d=current?.done,screen=sheet;
 if(kind==='reward'){
   if(sheet!=='win'||!b||b!==$('adDouble')||b.disabled||!canDouble(current,d)||!SidekinAds.premiado()){
     refreshAds();return
   }
 }else if(kind==='privacy'){
   if(sheet!=='privacy'||!b||b!==$('adPrivacy')||!SidekinAds.privacyRequired())return;
 }else{
   if(!d||current.trial||d.adCounted||!['win','lose'].includes(sheet))return;
   d.adCounted=true
 }
 const amount=d?.amount;
 adPending=true;
 $('panel').inert=true;
 refreshAds();
 try{
   if(kind==='inter'){await SidekinAds.fimDeFase(canDouble(current,d));return}
   const ok=await (kind==='privacy'?SidekinAds.showPrivacyOptions():SidekinAds.verPremiado());
   if(sheet!==screen||run!==current||!b.isConnected)return;
   const message=$('adMessage');
   if(kind==='privacy'){
     message.textContent=ok?'':'Não foi possível abrir as opções de privacidade.';
     return
   }
   if(run.done!==d||d.amount!==amount||!canDouble(run,d))return;
   if(!ok){message.textContent='Ganhos mantidos. O anúncio não foi concluído.';return}
   d.doubled=true;
   p.paid+=amount;
   message.textContent=save()?'':'Bônus aplicado. Não foi possível salvar.';
   badgeCounter();
   label($('resultEarned'),'+ '+money(2*amount));
   label($('resultPaid'),'Saldo '+money(p.paid));
   b.textContent='Ganhos dobrados + '+money(amount);
   b.disabled=true;
   b.style.visibility='visible';
   snd.fx('success')
 }finally{
   adPending=false;
   $('panel').inert=false;
   refreshAds()
 }
}
function result(){
 const d=run.done,j=run.job,all=p.stars.every(Boolean),last=j.i===M.jobs.length-1;
 const pair=(name,val,on)=>`<div class="row"><span>${name}</span><span class="amount ${on?'positive':''}">${val}</span></div>`;
 if(run.trial){
   const end=d.ok?(testing&&j.transfer?j.inbound?'Carga no cais':'Carga a bordo':'Entrega feita'):reasons[d.why][0];
   const advance=testing&&d.ok&&(j.i+1)%M.perArea!==0;
   const desc=d.ok?'Teste concluído. Seu saldo e suas estrelas continuam iguais.':reasons[d.why][1];
   panel(d.ok?'win':'lose','','',`<div class="summary"><span class="kicker">Teste · ${run.rig.name}</span>
    <h2 id="ptitle">${end}</h2>${d.ok?stars(d.stars):''}<p>${desc}</p></div>
    <div><div class="result">${pair('Carga',run.load.name)}${pair('Tempo',num(d.time)+' s')}</div>
    <div class="stack">${advance?primary('testnext','Próxima missão'):primary('retry','Repetir teste','repeat')}${testing?(advance?`<div class="duo">${secondary('retry','Repetir','repeat')}${secondary('stages','Missões','phases')}</div>`:secondary('stages','Missões','phases')):secondary('returnshop','Garagem','garage')}</div></div>`,null);
   return
 }
 const head=`<span class="kicker">Fase ${pad(j.i+1)} · ${j.name}</span>`;
 if(d.ok){
  const won=(d.unlocked||[]).map(a=>a.name);
  panel('win','','',`<div class="summary">${head}<h2 id="ptitle">${all&&last?'Obra concluída':j.transfer?(j.inbound?'Carga no cais':'Carga a bordo'):d.stars===3?'Pouso perfeito':'Entrega feita'}</h2>
  ${stars(d.stars)}<div class="earned" id="resultEarned">+ ${money(d.doubled?2*d.amount:d.amount)}</div>
  ${canDouble(run,d)&&window.SidekinAdsNative&&window.SidekinAds?`<button class="notice" id="adDouble" data-op="addouble">${ico('play')}Dobrar ganhos (ver anúncio)</button><span id="adMessage" role="status"></span>`:''}
  <p><span id="resultPaid">Saldo ${money(p.paid)}</span> · ${M.modes[run.level].name}${run.level===2?' +30%':''}</p>
  ${won.length?`<button class="notice" data-op="prizes">${ico('trophy')}${won[0]}${won.length>1?' +'+(won.length-1):''} · Receber</button>`:''}</div><div>
  <div class="result">${pair('Desvio · meta '+j.centerLimit+' cm',Math.ceil(d.dx*2)+' cm',d.center)}${pair('Tempo · meta '+j.par+' s',num(d.time)+' s',d.quick)}${pair('Melhor tempo',num(p.best[j.i])+' s',d.newBest)}</div>
  <div class="stack">${primary(last?'stages':'next',last?'Ver fases':'Próxima fase',last?'phases':'arrow')}
  <div class="duo">${secondary('retry','Repetir','repeat')}${secondary('home','Início','home')}</div></div></div>`,null)
 }else{
  const [reason,tip]=reasons[d.why];
  const why=d.why==='hard'||d.why==='tower'?j.type==='glass'?'Vidro quebrado':'Carga avariada':d.why==='time'?'Fim do tempo':'Falha na entrega';
  panel('lose','','',`<div class="summary">${head}<h2 id="ptitle">${why}</h2><p class="reason">${reason}</p><p>${tip}</p></div>
  <div><div class="result">${d.why==='hard'?pair('Impacto',precise(d.speed/50)+' m/s')+pair('Limite',precise(j.load.limit/50)+' m/s',true):pair('Tempo',num(d.time)+' s')+pair('Desvio do centro',num(d.dx/50)+' m')}</div>
  <div class="stack">${primary('retry','Tentar de novo','repeat')}<div class="duo">${secondary('stages','Fases','phases')}${secondary('home','Início','home')}</div></div></div>`,null)
 }
 requestAd('inter')
}
function action(op,b){
 if(!view||adPending)return;
 wake();
 if(!['sound','fine','play','next','retry','stage'].includes(op))snd.fx('tap');
 switch(op){
  case 'play':play(M.next(p));break;
  case 'retry':play(run.job.i,run.trial?run.rig.id:null);break;
  case 'addouble':requestAd('reward',b);break;
  case 'adprivacy':requestAd('privacy',b);break;
  case 'trial':play([0,17,10,12,26,24][browse],browse);break;
  case 'returnshop':home();garage(browse);break;
  case 'docks':stages(3);break;
  case 'level':{
    p.level=+b.dataset.id;save();
    const node=b.closest('.difficulty');
    node.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
    label(node.querySelector('small'),M.modes[p.level].note);break
  }
  case 'medals':medals();break;
  case 'privacy':infoPrivacy();break;
  case 'claim':{
    const earned=M.claim(p,b.dataset.id);
    if(earned){save();snd.fx('success');medals(earned)}break
  }
  case 'prizes':{
    const earned=(run.done.unlocked||[]).reduce((n,m)=>n+M.claim(p,m.id),0);
    if(earned){save();snd.fx('success');badgeCounter();b.disabled=true;b.textContent='Recebido + '+money(earned);label($('resultPaid'),'Saldo '+money(p.paid));refreshAds()}break
  }
  case 'area':stages(+b.dataset.id);break;
  case 'next':play((run.job.i+1)%M.perArea===0&&!p.stars.every(Boolean)?M.next(p):run.job.i+1);break;
  case 'stage':play(+b.dataset.id,testing?p.rig:null);break;
  case 'testnext':if(testing&&run.trial&&(run.job.i+1)%M.perArea!==0)play(run.job.i+1,p.rig);break;
  case 'pause':pause();break;
  case 'fine':switchFine();break;
  case 'help':showHelp();break;
  case 'stages':stages();break;
  case 'garage':garage(p.rig);break;
  case 'prev':garage(browse-1);break;
  case 'forward':garage(browse+1);break;
  case 'buy':
    if(M.equip(p,browse)){save();garage(browse);badgeCounter();snd.fx('on')}
    break;
  case 'close':dismiss();break;
  case 'home':home();break;
  case 'sound':p.mute=!p.mute;save();soundLabel();wake();snd.fx('on');
    if(sheet==='pause')b.innerHTML=ico(p.mute?'off':'on')+(p.mute?'Ligar som':'Desligar som');break;
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-op]');
 if(b&&b.isConnected&&!b.disabled)action(b.dataset.op,b)
});
function begin(){if(sheet||!run||run.done||mode!=='run')return false;wake();if(!run.live)last=performance.now();run.live=true;return true}
for(const el of holds){
 el.addEventListener('pointerdown',e=>{
  if(e.button!==0||!begin())return;
  e.preventDefault();contacts.set(e.pointerId,el.dataset.hold);nudge(el.dataset.hold);
  try{el.setPointerCapture(e.pointerId)}catch{}
  showKeys()
 });
 el.addEventListener('lostpointercapture',up);
 el.addEventListener('click',e=>{
   if(e.detail||!begin())return;
   nudge(el.dataset.hold);showKeys()
 })
}
function up(e){if(contacts.delete(e.pointerId))showKeys()}
window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
window.addEventListener('contextmenu',e=>e.preventDefault());
const map={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down'};
function backAction(){
   if(adPending)return true;
   if(sheet==='privacy'){showHelp();return true}
   if(testing&&(sheet==='win'||sheet==='lose'))stages();
   else if(sheet==='win'||sheet==='lose'||sheet==='stages'&&(testing||mode==='run'))home();
   else if(sheet)dismiss();
   else if(mode==='run')pause();
   else return false;
   return true
 }
 window.fioBack=backAction;
window.addEventListener('keydown',e=>{
 if(!view||adPending||e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.code;
 if(k==='Escape'||k==='KeyP'){
   if(e.repeat)return;
   e.preventDefault();wake();
   backAction();return
 }
 if(sheet){
   if(k==='Enter'&&e.target.tagName!=='BUTTON'&&['win','lose','pause'].includes(sheet)){
      e.preventDefault();if(!e.repeat)$('panel').querySelector('.mainkey').click()
   }
   return
 }
 if(mode==='home'){
   if(k==='Enter'&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)action('play')}
   return
 }
 if(k==='Space'){e.preventDefault();if(!e.repeat)action('fine');return}
 if(k==='KeyR'&&!e.repeat){action('retry');return}
 if(map[k]){
   e.preventDefault();
   if(e.repeat||!begin())return;
   keys.add(map[k]);nudge(map[k]);showKeys()
 }
});
window.addEventListener('keyup',e=>{if(keys.delete(map[e.code]))showKeys()});
function blurGame(){
 clear();if(run?.live&&!sheet&&!run.done)pause();last=0;snd.enable(false)
}
window.addEventListener('blur',blurGame);window.addEventListener('pagehide',blurGame);
document.addEventListener('visibilitychange',()=>{if(document.hidden)blurGame();else{last=0;dirty=true}});
function paint(t){
 const pos=view.frame(mode,run,mode==='run'?t:age);if(mode==='run')telemetry(run,pos);
 dirty=false
}
// Fluidez: em telas de 60 e 120 Hz cada quadro recebe sempre o mesmo número de passos; em outros ritmos vale o acumulador.
const liso=d=>{const a=d*120,r=Math.round(a);return r&&Math.abs(a-r)<.13?r/120:0};
function tick(quadro){
 // O horário do quadro (e não o da execução) evita variação entre um desenho e outro.
 const now=quadro??performance.now();
 const dt=last?clamp((now-last)*.001,0,.45):0;last=now;
 if(!document.hidden){
   if(!sheet){
     age+=dt;
     if(run){
       if(!run.done&&run.live){
         const certo=liso(dt);if(certo)acc=0;
         acc+=certo||dt;
         while(acc>=M.dt-1e-7&&!run.done){
           const ax=Number(pressed('right'))-Number(pressed('left')),dir=Number(pressed('down'))-Number(pressed('up'));
           const picking=run.picking;
           run.step(ax,dir);acc-=M.dt;
           if(picking&&!run.picking)snd.fx('couple')
         }
         showKeys();
         snd.drive(Math.abs(run.v)/220,Math.abs(run.dl)/138,run.wind);
         if(run.done){
           clear();endAge=0;
           if(run.done.ok&&!run.trial){
             const prev=M.awards(p).filter(m=>m.done).map(m=>m.id);
             M.award(p,run);run.done.unlocked=M.awards(p).filter(m=>m.ready&&!prev.includes(m.id));save()
           }
           snd.fx(run.done.ok?'success':run.done.why==='time'?'time':run.job.type==='glass'?'glass':'crash')
         }
       }else if(run.done){
        endAge+=dt;if(endAge>(run.job.transfer&&run.done.ok?1.34:.91))result()
       }
     }
   }
   if(dirty||(!sheet&&(mode==='home'?now-painting>=32:run.live||run.done))){
     paint(endAge);painting=now
   }
 }
 requestAnimationFrame(tick)
}
async function startGame(){
 await Promise.all(['sky','hook','mark','loads','night','harbor','alps','cargo','machines','terminal','ship'].map(name=>new Promise((resolve,reject)=>{
   const a=new Image();a.onload=()=>{img[name]=a;resolve()};a.onerror=reject;a.src='art/'+name+'.webp'
 })));
 if(document.fonts)await Promise.allSettled(['700 16px Os','700 16px Bar','700 16px Inter','400 16px DM','400 16px Inter'].map(f=>document.fonts.load(f)));
 // Pre-scale the hook before rotation, keeping the full-size copy for closeups.
 const mip=(src,width)=>{
   const card=document.createElement('canvas');card.width=width;card.height=width;
   const pen=card.getContext('2d');pen.imageSmoothingQuality='high';
   pen.drawImage(src,0,0,width,width);return card
 };
 img.medium=mip(img.hook,830);img.box=mip(img.hook,468);
 view=Builder(c,img);home();paint(0);$('boot').hidden=true;
 enterTest(new URLSearchParams(location.search).get('teste'));
 window.addEventListener('resize',size);
 if(window.ResizeObserver)new ResizeObserver(size).observe($('viewport'));
 requestAnimationFrame(tick)
}
startGame().catch(e=>{console.error(e);$('boot').innerHTML='<b>Falha ao carregar</b><button style="height:52px" id="again">Tentar de novo</button>';$('again').onclick=()=>location.reload()});
