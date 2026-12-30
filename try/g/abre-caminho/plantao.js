(function(){
'use strict';
const $=id=>document.getElementById(id),show=(id,visible)=>$(id).hidden=!visible,txt=(id,msg)=>{if($(id).textContent!==String(msg))$(id).textContent=msg};
const D=n=>String(n).padStart(2,'0'),pt=n=>n.toLocaleString('pt-BR');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const C=$('city'),ctx=C.getContext('2d',{alpha:false}),P=Pista,art={};
const paths={
 garage:'<path d="m2 9 10-6 10 6v12H2ZM5 21V10h14v11m-14-8h14m-14 3h14m-14 3h14"/>',
 medic:'<path d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7z"/>',
 patrol:'<path d="M12 2 3 6v6c0 4.6 4 8.5 9 10 5-1.5 9-5.4 9-10V6z"/><path d="m12 7 1.5 3.1 3.5.5-2.5 2.4.6 3.5-3.1-1.6-3.1 1.6.6-3.5L7 10.6l3.5-.5Z" stroke-width="1" fill="currentColor"/>',
 fire:'<path d="M9 22c-5-2-8-7-4-14 0 2 1 3 2 4 5-4 4-8 3-10 7 3 10 8 10 13a8 8 0 0 1-6 7c3-4 0-7-1-8-1 4-5 3-4 8Z"/>',
 check:'<path d="m4 12 5 5L20 6" stroke-width="3"/>',
 stop:'<rect x="5" y="5" width="14" height="14" rx="1.5" fill="currentColor"/>',
 sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
 gear:'<path d="M3 7h11m5 0h2M3 17h2m6 0h10"/><circle cx="16.5" cy="7" r="2.7"/><circle cx="8" cy="17" r="2.7"/>',
 full:'<path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/>',
 out:'<path d="M9 3v6H3m12-6v6h6M9 21v-6H3m12 6v-6h6"/>',
 siren:'<path d="M4 17h16v4H4zM6 17v-5a6 6 0 1 1 12 0v5m-6-15v1M2 6l2 1m18-1-2 1M4 2l2 2m14-2-2 2M9 14v-2q0-2 2-2"/>',
 map:'<path d="m2.4 5 6.1-2 7 2.5L21.6 3v16l-6.1 2-7-2.5L2.4 21zM8.5 3v15.5m7-13V21"/>',
 help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9C9 5 15.5 5.5 15.5 9S12 11 12 14M12 17v.25"/>',
 heart:'<path d="M12 21C-8 8 8-3 12 6 17-3 32 8 12 21Z" stroke-width="1" fill="currentColor"/>',
 hospital:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 8v8m6-8v8M9 12h6"/>',
 pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',
 clock:'<circle cx="12" cy="14" r="8"/><path d="M12 14l3-4M9 2h6M12 2v4M19 8l2-2"/>',
 close:'<path d="M5 5l14 14M19 5 5 19"/>',
 infinity:'<path d="M12 12C2 0-2 18 6 17c2 0 4-2 6-5 9-13 15 5 6 5-2 0-4-2-6-5"/>',
 star:'<path fill="currentColor" d="M12 2 15 9 22 9 17 14 18.5 21 12 17.4 5.5 21 7 14 2 9 9 9Z"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="1.5"/><path d="M8 10V7a4 4 0 1 1 8 0v3M12 14v3"/>',
 retry:'<path d="M3 5v6h6M3 11a9 9 0 1 1 1.5 6"/>',
 home:'<path d="m2 11 10-9 10 9M5 9v12h14V9M10 21v-7h4v7"/>',
 play:'<path d="M6 3v18l14-9z" fill="currentColor"/>',
 wave:'<path d="M2 12h4l4-10 4 20 4-10h4"/>',
 bridge:'<path d="M2 6v14m20-14v14M2 14Q12-1 22 14M2 16h20M8 9v7m8-7v7"/>',
 signal:'<rect x="6" y="2" width="12" height="20" rx="4"/><path stroke-width="3.3" d="M12 6v.1m0 5.9v.1m0 5.9v.1"/>',
 car:'<path d="M3 11 5.5 5h13l2.5 6v7H3zM5 18v2m14-2v2M3 11h18M6 14.5h2m8 0h2"/>',
 eye:'<path d="M2 12q10-15 20 0-10 15-20 0Z"/><circle cx="12" cy="12" r="3.3"/>'
};
function svg(k){return '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">'+paths[k]+'</svg>'}
const icon=(k,extra='')=>'<i class="icon '+extra+'">'+svg(k)+'</i>';
for(let i of document.querySelectorAll('[data-i]'))i.innerHTML=svg(i.dataset.i);
const storage='sidekin.caminho.r1';
let p={route:0,open:0,vehicle:P.fleet[0].key,stars:Array(P.missions.length).fill(0),scores:Array(P.missions.length).fill(0),mute:false,...Paisagem.volumes,shake:!reducedMotion.matches,records:{},endless:0};
let available=true;
try{
 const got=JSON.parse(localStorage.getItem(storage));
 if(got&&Array.isArray(got.stars)&&got.stars.length>=P.campaign){
   for(const key of Object.keys(p))if(Object.hasOwn(got,key))p[key]=got[key];
   for(const k of ['scores','stars'])p[k]=P.missions.map((r,i)=>Number.isFinite(p[k]?.[i])?p[k][i]:0);
   for(const [key,value] of Object.entries(Paisagem.volumes))p[key]=Number.isFinite(p[key])?P.cap(Math.round(p[key]),0,100):value
 }
}catch(_){available=false}
p.vehicle=P.unit(p.vehicle).key;
p.open=P.cap(p.open|0,0,P.campaign-1);
p.route=P.cap(p.route|0,0,P.missions.length-1);
if(p.route<P.campaign&&p.route>p.open)p.route=p.open;
function save(){
 try{localStorage.setItem(storage,JSON.stringify(p));available=true}catch(_){available=false}
}
function today(){let t=new Date();return +(String(t.getFullYear())+D(t.getMonth()+1)+D(t.getDate()))}
let view=null,g=null,page='load',W=0,H=0,dpr=1,frame=0,stamp=0,lag=0,quality=1,slow=0,lastDraw=-1000,lastHud=-1000,closing=null,touch=null,held=false;
let sampleTimer=0;
function icons(){
 $('audio').innerHTML=icon(p.mute?'mute':'sound');
 $('audio').setAttribute('aria-label',p.mute?'Ligar o som':'Silenciar');
 show('full',false);
 $('full').innerHTML=icon(document.fullscreenElement?'out':'full');
 $('full').setAttribute('aria-label',document.fullscreenElement?'Sair da tela cheia':'Tela cheia')
}
function clear(){touch=null;held=false;if(g?.s.hold)g.release()}
function stage(name){
 stopSample();
 page=name;lag=0;if(g)snapshot(g.s);stamp=performance.now();closing=null;clear();
 show('loading',false);show('menu',name==='menu');show('sheet',!['menu','go'].includes(name));show('hud',name==='go');
 Radio.update(name==='go',p,g?.s);
 document.activeElement?.blur()
}
function menu(){
 g=null;icons();stage('menu');let id=p.route;
 const selected=P.unit(p.vehicle);
 txt('equipped',selected.name);
 drawMini($('unitMini'),selected,true);
 loadCover(selected);
 txt('chapter',P.missions[id].name);txt('stamp','Rota '+D(id+1));
 txt('startText',p.stars[id]?'Jogar novamente':id?'Continuar plantão':'Iniciar plantão');
 paint()
}
const main=(id,text,i='siren')=>'<button class="action" id="'+id+'">'+icon(i)+text+'</button>';
const sub=(id,text,i)=>'<button class="second" id="'+id+'">'+icon(i)+text+'</button>';
const row=(a,b)=>'<div class="row">'+a+b+'</div>';
const stars=n=>'<div class="stars" aria-label="'+n+' de 3 estrelas">'+[1,2,3].map(k=>icon('star',k<=n?'':'off')).join('')+'</div>';
function panel(tag,title,html,wide=false,back=menu){
 let el=$('panel');el.className=wide?'large':'';
 closing=back;el.innerHTML=(back?'<button id="close" aria-label="Voltar">'+icon('close')+'</button>':'')+'<div class="eyebrow">'+tag+'</div><h2 id="heading">'+title+'</h2>'+html;
 if(back)$('close').onclick=back;
 el.scrollTop=0
}
function pathDrawing(s,width=160,height=28,hud=false){
 const pts=[],span=width-12,steps=96,yMax=height*.36;
 for(let i=0;i<=steps;i++){
   const t=i/steps;
   pts.push([(6+span*t).toFixed(1),(height*.5-yMax*s.path.curve(s.dist*t)/108).toFixed(1)])
 }
 const d='M'+pts.map(pair=>pair.join(' ')).join(' L');
 return '<svg class="ribbon" aria-hidden="true" viewBox="0 0 '+width+' '+height+'" preserveAspectRatio="none">'+
  '<path d="'+d+'" fill="none" stroke="#000916cc" stroke-width="6.5" stroke-linejoin="round"/>'+
  '<path d="'+d+'" fill="none" stroke="'+(hud?'#a9b5bc':'#acfcff')+'" stroke-width="2.55" stroke-linejoin="round"/>'+
  (hud?'<path id="traveled" d="'+d+'" fill="none" stroke="#43f9ff" stroke-width="3.1" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" stroke-linejoin="round"/>':'')+
  '<circle cx="'+pts[0][0]+'" cy="'+pts[0][1]+'" r="3.9" fill="#032c36" stroke="#80fcf0" stroke-width="2"/>'+
  '<circle cx="'+pts[steps][0]+'" cy="'+pts[steps][1]+'" r="4.2" fill="#ff324b" stroke="white" stroke-width="1.7"/>'+
  (hud?'<circle id="position" cx="'+pts[0][0]+'" cy="'+pts[0][1]+'" r="4.2" fill="#f7ffff" stroke="#13a8c0" stroke-width="2"/>':'')+
  '</svg>'
}
const travelCache=new Map();
function previewRoute(i){
 if(!travelCache.has(i)){
   let s=P.make(i).s;
   travelCache.set(i,{map:pathDrawing(s),length:Math.ceil(s.dist/10),count:s.length})
 }
 return travelCache.get(i)
}
function modes(free=true){
 stage('routes');
 const daily=today(),starCount=p.stars.reduce((a,b)=>a+b,0);
 const list=P.missions.filter(r=>(r.id>=P.campaign)===free);
 panel(starCount+' de '+P.missions.length*3+' estrelas','Rotas e modos',
 '<div class="routeTabs"><button id="livres" aria-pressed="'+free+'">Rotas livres<span>6</span></button><button id="historia" aria-pressed="'+(!free)+'">Campanha<span>9</span></button></div>'+
 '<div class="routeGrid '+(free?'livres':'campanha')+'">'+list.map(r=>{
   let i=r.id,locked=!free&&i>p.open,m=previewRoute(i);
   const image=free?' district area'+(i-P.campaign):' scene'+r.sky;
   return '<button id="m'+i+'" class="route'+image+(p.route===i?' current':'')+'" '+(locked?'disabled':'')+'><b>ROTA '+D(i+1)+(locked?icon('lock'):stars(p.stars[i]))+'</b>'+
     (free?m.map:'')+'<span class="routeText">'+r.name+'</span><span class="startSpeed">Início a '+r.startKmh+' km/h</span><small>'+(locked?'Conclua a rota '+D(i):free?m.length+' m · '+(p.scores[i]?pt(p.scores[i])+' pts':m.count+' bloqueios'):p.scores[i]?pt(p.scores[i])+' pontos':r.zone)+'</small></button>'
 }).join('')+'</div>'+
 '<div class="modes"><button id="infinite" class="mode">'+icon('infinity')+'<span>Sem fim<small>Recorde · '+pt(p.endless)+'</small></span></button>'+
 '<button id="daily" class="mode">'+icon('clock')+'<span>Desafio do dia<small>'+(p.records[daily]?'Recorde · '+pt(p.records[daily]):'Nova rota diária')+'</small></span></button></div>'+
 (!available?'<p class="micro">O navegador permite guardar seus recordes apenas nesta sessão.</p>':''),true);
 list.forEach(r=>$('m'+r.id).onclick=()=>start(r.id));
 $('livres').onclick=()=>modes(true);$('historia').onclick=()=>modes(false);
 $('infinite').onclick=()=>start(-1);$('daily').onclick=()=>start(-2)
}

// Carregar as capas extras só quando a garagem ou um veículo salvo precisar delas.
const pendingCovers=new Map();
function loadCover(u){
 if(art[u.cover])return Promise.resolve(art[u.cover]);
 if(!pendingCovers.has(u.cover)){
   const img=new Image();
   img.src='art/'+u.cover+'.webp';
   pendingCovers.set(u.cover,img.decode().then(()=>art[u.cover]=img).catch(()=>null).finally(()=>pendingCovers.delete(u.cover)))
 }
 return pendingCovers.get(u.cover)
}
function drawMini(c,u,sideways=false){
 const draw=c.getContext('2d'),w=c.width,h=c.height;
 const size=sideways?w*.82:h*.86;
 draw.clearRect(0,0,w,h);
 draw.save();draw.translate(w*.5,h*.5);
 draw.rotate(sideways?-Math.PI/2:0);
 const width=size*u.w/u.h;
 draw.drawImage(art[u.image],...u.frame,-width/2,-size/2,width,size);
 draw.restore()
}
function stopSample(){
 if(!sampleTimer)return;
 clearTimeout(sampleTimer);sampleTimer=0;
 Radio.update(false,p,null);
 const b=$('listen');
 if(b){b.innerHTML=icon('sound')+'Ouvir sirene';b.setAttribute('aria-pressed','false')}
}
function sample(u){
 if(sampleTimer){stopSample();return}
 if(p.mute||!p.siren)return;
 const b=$('listen');
 b.innerHTML=icon('stop')+'Parar sirene';b.setAttribute('aria-pressed','true');
 Radio.update(true,p,{unit:u,scene:'preview',v:0,clock:0});
 sampleTimer=setTimeout(stopSample,3000)
}
function garage(back=menu){
 stage('garage');
 let draft=P.unit(p.vehicle),anchor=null;
 const last=P.services.map((_,i)=>P.fleet[i*3]);last[draft.group]=draft;
 const tabs=P.services.map((service,i)=>'<button id="family'+i+'">'+icon(['medic','patrol','fire'][i])+service+'</button>').join('');
 panel('Frota de emergência','Garagem',
   '<div class="fleetTabs" role="group" aria-label="Serviço">'+tabs+'</div>'+
   '<div class="fleetPhoto" id="fleetPhoto"><img id="showCar" alt="" draggable="false">'+
    '<div class="modelTitle" aria-live="polite" aria-atomic="true"><span id="fleetLabel"></span><h3 id="modelTitle"></h3></div></div>'+
   '<div class="vehicleList" role="group" aria-label="Modelos">'+[0,1,2].map(i=>
     '<button id="vehicle'+i+'" class="vehicle"><canvas width="244" height="248" aria-hidden="true"></canvas><span></span>'+icon('check')+'</button>').join('')+
   '</div><div class="garageActions"><button id="listen" aria-pressed="false" class="second">'+icon('sound')+'Ouvir sirene</button>'+
   main('useUnit','Usar veículo','check')+'</div>',true,back);
 $('panel').classList.add('bay');
 function select(u){
   stopSample();
   draft=last[u.group]=u;
   for(let i=0;i<3;i++){
     $('family'+i).setAttribute('aria-pressed',String(i===u.group));
     const item=P.fleet[u.group*3+i],button=$('vehicle'+i);
     button.setAttribute('aria-pressed',String(u===item));
     button.setAttribute('aria-label',item.name);
     button.querySelector('span').textContent=item.short;
     drawMini(button.querySelector('canvas'),item);
     button.onclick=()=>select(item)
   }
   txt('fleetLabel',['Ambulância','Polícia','Bombeiros'][u.group]);
   txt('modelTitle',u.name);
   const photo=$('showCar');
   photo.style.opacity=0;
   loadCover(u).then(img=>{
     if(draft!==u||page!=='garage'||!photo.isConnected)return;
     if(img){photo.src=img.src;photo.style.opacity=1}
   });
   for(const other of P.fleet)if(other.group===u.group&&other!==u)loadCover(other)
 }
 for(let i=0;i<3;i++)$('family'+i).onclick=()=>select(last[i]);
 $('listen').onclick=()=>sample(draft);
 if(p.mute||!p.siren){
    $('listen').disabled=true;
    $('listen').innerHTML=icon('mute')+(p.mute?'Sem som':'Sirene a 0%')
 }
 const photo=$('fleetPhoto');
 photo.onpointerdown=e=>{anchor=e.clientX;try{photo.setPointerCapture(e.pointerId)}catch(_){}};
 photo.onpointercancel=()=>anchor=null;
 photo.onpointerup=e=>{
   if(anchor!==null&&Math.abs(anchor-e.clientX)>36){
     const step=anchor>e.clientX?1:-1;
     select(P.fleet[(draft.index+step+P.fleet.length)%P.fleet.length])
   }
   anchor=null
 };
 $('useUnit').onclick=()=>{
    p.vehicle=draft.key;save();
    if(g){g.s.unit=draft;paint()}
    back()
 };
 select(draft)
}

function help(){
 stage('how');
 const items=[
  ['car','Libere a faixa central','Toque no carro ou na moto em destaque para abrir a passagem. Se estiver preso, mova primeiro o carro ao lado. Os dois carros ao lado do ônibus saem juntos. Arraste o veículo avariado para a faixa livre.'],
  ['signal','Pare o trânsito','Toque no semáforo vermelho para liberar o cruzamento. Os pedestres terminam de atravessar e os ciclistas esperam na ciclovia.'],
  ['bridge','Abaixe a ponte','Mantenha o dedo no botão da ponte até o círculo fechar.'],
  ['clock','Use o foco','A cada passagem livre, você carrega o Foco. Quando acender, toque para desacelerar o trânsito por alguns segundos.']
 ];
 panel('Manual do plantão','Como jogar',
 '<p>Seu veículo avança sozinho. A primeira rota começa a 50 km/h. Cada nova rota começa mais rápida. Libere três passagens seguidas sem frear para ativar a <strong>Adrenalina</strong>. A velocidade sobe aos poucos e cada passagem vale 50% a mais até a próxima frenagem. Você tem três vidas.</p>'+
 '<div class="guide">'+items.map(([i,h,b])=>'<div><b>'+icon(i)+h+'</b><p>'+b+'</p></div>').join('')+'</div>'+
 '<p class="guidance"><strong>No teclado</strong> use as setas para mover carros e Espaço para agir. Segure Espaço na ponte. F ativa o foco e P pausa o jogo.</p>'+main('launch','Iniciar plantão'),true);
 $('launch').onclick=()=>start(p.route)
}
const options=[['mute','sound','Som geral'],['shake','wave','Tremor de tela']];
const sliders=[['siren','siren','Sirene'],['ambient','car','Ambiente']];
const optionOn=n=>n==='mute'?!p.mute:p[n];
function settingsHTML(){
 const toggles=options.map(([n,k,title])=>'<button class="setting" aria-pressed="'+optionOn(n)+'" id="set'+n+'">'+icon(k)+'<span>'+title+'</span><span>'+(optionOn(n)?'Ligado':'Desligado')+'</span></button>');
 const levels=sliders.map(([n,k,title])=>'<label class="channel" for="level'+n+'">'+icon(k)+'<span>'+title+'</span><input id="level'+n+'" type="range" min="0" max="100" value="'+p[n]+'" aria-label="'+title+'" aria-valuetext="'+p[n]+'%"><output id="amount'+n+'" for="level'+n+'">'+p[n]+'%</output></label>');
 return toggles[0]+'<div class="levels">'+levels.join('')+'</div>'+toggles[1]
}
function bindSettings(){
 for(const [n] of options)$('set'+n).onclick=()=>{
   p[n]=!p[n];save();icons();
   $('set'+n).setAttribute('aria-pressed',String(optionOn(n)));
   $('set'+n).lastElementChild.textContent=optionOn(n)?'Ligado':'Desligado'
 };
 for(const [n] of sliders){
   const input=$('level'+n);
   input.oninput=()=>{
     p[n]=input.valueAsNumber;
     txt('amount'+n,p[n]+'%');
     input.setAttribute('aria-valuetext',p[n]+'%')
   };
   input.onchange=save
 }
}
function privacy(){
 stage('privacy');
 panel('Sidekin Labs','Política de privacidade',"<p>Abre Caminho! · 14 de dezembro de 2026</p><p><strong>Dados do jogo</strong><br>O Abre Caminho! funciona sem cadastro. O jogo não envia dados pessoais para a Sidekin Labs. Ele exibe anúncios do Google AdMob, que pode usar o identificador de publicidade do aparelho conforme a política do Google. Não usamos ferramentas de análise ou rastreamento próprias.</p><p><strong>O que fica no aparelho</strong><br>O progresso nas rotas, os recordes, a escolha do veículo e os ajustes de som e tela ficam no armazenamento local do aplicativo até você apagar os dados ou desinstalar o jogo. A data do aparelho define o desafio diário.</p><p><strong>Como apagar o progresso</strong><br>Nas configurações do Android, abra Aplicativos, escolha Abre Caminho! e toque em Armazenamento e em Limpar dados. Os nomes podem variar conforme o aparelho. Essa ação apaga as partidas e as preferências salvas.</p><p><strong>Permissões e segurança</strong><br>O jogo usa a internet apenas para os anúncios e a compra. Não pede acesso à localização, à câmera, ao microfone ou aos contatos. Os arquivos ficam na área privada do aplicativo. Não há contas de jogador nem sincronização em nuvem.</p><p><strong>Compra e suporte</strong><br>A compra opcional para remover anúncios é processada pelo Google Play segundo a política do Google. O jogo não recebe dados de pagamento. Se você enviar um e-mail, a Sidekin Labs usará seu endereço e a mensagem apenas para atender à solicitação. Você pode pedir a exclusão dessa correspondência.</p><p><strong>Crianças</strong><br>As mesmas regras de privacidade valem para todas as idades. O jogo não pede dados pessoais de crianças. Um responsável pode entrar em contato em caso de dúvida.</p><p><strong>Contato</strong><br>hello@sidekinpets.com</p>"+main('closePolicy','Voltar aos ajustes','gear'),true,settings);
 $('closePolicy').onclick=settings;
}
window.voltarAndroid=()=>{
 if(page==='go'){pause();return true}
 if(closing){closing();return true}
 if(page==='result'){menu();return true}
 return false
};
function settings(){
 stage('settings');panel('Sidekin Labs','Ajustes',settingsHTML()+
 '<p class="micro">Ajuste a sirene e os sons da rua separadamente. O som geral silencia os dois.</p>'+sub('policy','Política de privacidade','eye')+main('ok','Voltar ao menu','home'));
 bindSettings();$('policy').onclick=privacy;$('ok').onclick=menu
}
function pause(){
 if((page!=='go'&&page!=='garage')||g?.s.scene!=='go')return;
 stage('pause');
 panel(g.s.route.name,'Plantão em pausa',settingsHTML()+'<button class="unitBar" id="pauseGarage">'+icon('garage')+'<strong>Garagem</strong><span>'+g.s.unit.name+'</span></button>'+main('resume','Retomar','play')+row(sub('retry','Reiniciar','retry'),sub('exit','Menu','home')),false,resume);
 bindSettings();$('pauseGarage').onclick=()=>garage(pause);$('resume').onclick=resume;$('exit').onclick=menu;$('retry').onclick=restart
}
function resume(){if(page!=='pause')return;stage('go');hud()}
function restart(){start(g.s.id,g.s.seed)}
function start(id,seed){
 if((id>p.open&&id<P.campaign)||id>=P.missions.length||id< -2)return;
 if(id>=0){p.route=id;save()}
 seed=seed??(id===-1?(Math.random()*1e7|0):id===-2?today():null);
 g=P.make(id,{seed,vehicle:p.vehicle},(event,d,pan)=>{if(event==='fx')Radio.fx(d,pan);if(event==='end')end(d)});
 $('routeTrack').innerHTML=g.s.loop?'<em></em>':pathDrawing(g.s,192,27,true);
 $('routeTrack').classList.toggle('mapped',!g.s.loop);
 stage('go');frame=0;slow=0;hud();paint();Radio.fx('start');stamp=performance.now()
}
function end(win){
 const s=g.s,i=s.id,base=i>=0,score=s.score;
 let before=base?p.scores[i]:s.loop?p.endless:p.records[s.seed]||0;
 const best=score>before;
 if(base){
   if(best)p.scores[i]=score;
   if(win){
    p.stars[i]=Math.max(p.stars[i],g.stars());
    if(i<P.campaign){p.route=Math.min(i+1,P.campaign-1);p.open=Math.max(p.open,p.route)}
    else p.route=Math.min(i+1,P.missions.length-1)
   }
 }else if(best){
   if(s.loop)p.endless=score;
   else p.records[s.seed]=score
 }
 save();stage('result');
 let msg=win?(i===8?'Você concluiu a campanha. A próxima rota livre é a Orla das Palmeiras, com largada a '+P.missions[P.campaign].startKmh+' km/h.':i===P.missions.length-1?'Resgate na serra concluído. As rotas livres ficam disponíveis para tentar novos recordes.':s.day?'Você chegou ao hospital. A sequência de hoje permanece igual para tentar outra estratégia.':'Próxima rota • '+P.missions[i+1].name+' começa a '+P.missions[i+1].startKmh+' km/h.'):
   s.loop?'Você abriu passagem por '+s.passed+' bloqueios. Tente superar seu recorde de '+pt(p.endless)+' pontos.':s.brake?.type==='bridge'?'Segure o botão da ponte até os dois lados se unirem.':s.brake?.type==='wreck'?'Arraste o veículo avariado para o lado livre da avenida.':'Tente abrir a passagem antes de o veículo frear. O Foco dá mais tempo para resolver o trânsito.';
 if(win&&g.stars()<3&&i!==8)msg+=' Ganhe as três estrelas chegando sem frear e liberando '+Math.ceil(s.length*.56)+' obstáculos com antecedência.';
 let title=win?(i===8?'Campanha concluída':'Resgate concluído'):s.loop?'Fim do plantão':'Rota interrompida';
 let metrics=[['Pontos',pt(s.score)],['Passagens',s.loop?s.passed:s.passed+'/'+s.length],['Sequência',s.bestCombo+'×'],['Pico km/h',Math.round(.36*s.topSpeed)]];
 let next=win&&base&&i<P.missions.length-1;
 panel((best?'Novo recorde  /  ':'')+(base?'Rota '+D(i+1)+' · '+s.route.name:s.route.name),title,(win?stars(g.stars()):'')+
 '<div class="metric">'+metrics.map(([k,v])=>'<div><b>'+v+'</b><small>'+k+'</small></div>').join('')+'</div><p>'+msg+'</p>'+
 main('again',next?'Próxima rota':win?'Repetir rota':'Tentar de novo',next?'siren':'retry')+
 row(sub('routes','Rotas e modos','map'),sub('back','Menu','home')),false,null);
 $('again').onclick=next?()=>start(i+1):restart;$('back').onclick=menu;
 $('routes').onclick=()=>{g=null;paint();modes(i<0||i>=P.campaign)}
 /* anúncio premiado: dobra os pontos desta rota */
 if(window.Anuncios&&Anuncios.premiado()&&score>0){
  const b=document.createElement('button');b.className='second';b.id='bonusAd';b.style.cssText='width:100%;margin-bottom:10px;justify-content:center';
  b.innerHTML=icon('play')+' Dobrar pontos (assistir anúncio)';
  $('again').insertAdjacentElement('beforebegin',b);
  b.onclick=async()=>{
   b.disabled=true;
   const ok=await Anuncios.verPremiado();
   if(!ok){b.textContent='Anúncio indisponível agora';return}
   const dbl=score*2;s.score=dbl;
   if(base){if(dbl>(p.scores[i]||0))p.scores[i]=dbl}
   else if(s.loop){if(dbl>p.endless)p.endless=dbl}
   else if(dbl>(p.records[s.seed]||0))p.records[s.seed]=dbl;
   save();
   const m=document.querySelector('#panel .metric b');if(m)m.textContent=pt(dbl);
   b.textContent='Pontos dobrados: '+pt(dbl);
  };
 }
 if(window.Anuncios)setTimeout(()=>{Anuncios.fimDeRota().catch(()=>{})},700);
}
$('garage').onclick=()=>garage();
$('start').onclick=()=>start(p.route);$('choose').onclick=()=>modes(p.route>=P.campaign);$('how').onclick=help;$('settings').onclick=settings;
$('pause').onclick=pause;$('focus').onclick=()=>g?.focus();
$('audio').onclick=()=>{p.mute=!p.mute;save();icons()};
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch(_){show('full',false)}};
document.addEventListener('fullscreenchange',icons);
function hud(){
 let s=g.s,pre=s.id>=0?'Rota '+D(s.id+1):s.loop?'Sem fim':'Diário';
 txt('routeNum',pre);
 for(let j=0;j<3;j++)$('hearts').children[j].classList.toggle('spent',j>=s.life);
 let d=s.loop?floorDist(s.z)+' m':Math.max(0,Math.ceil((s.dist-s.z)/10))+' m';
 txt('distance',d);
 if(s.loop)$('routeTrack').firstElementChild.style.transform='scaleX('+s.passed%10/10+')';
 else{
   let u=P.cap(s.z/s.dist,0,1);
   // O mapinha só é redesenhado quando o ponto anda de verdade na tela.
   const spot=Math.round(u*540);
   if($('position').dataset.spot!==String(spot)){
     $('position').dataset.spot=spot;
     $('traveled').setAttribute('stroke-dashoffset',(1-u).toFixed(4));
     $('position').setAttribute('cx',(6+u*180).toFixed(2));
     $('position').setAttribute('cy',(13.5-9.72*s.path.curve(s.z)/108).toFixed(2))
   }
 }
 txt('score',String(s.score).padStart(5,'0'));txt('series',s.combo>1?s.combo+' SEGUIDOS':'');
 txt('km',Math.round(.36*s.v));
 const rush=s.rush&&s.scene==='go';
 $('speed').classList.toggle('hot',rush);
 show('turbo',rush);
 if($('rev').dataset.combo!==String(Math.min(s.combo,P.RUSH_AT))){
   $('rev').dataset.combo=String(Math.min(s.combo,P.RUSH_AT));
   for(let i=0;i<P.RUSH_AT;i++)$('rev').children[i].classList.toggle('on',i<s.combo)
 }
 $('focus').classList.toggle('ready',s.energy>=100);$('focus').classList.toggle('running',s.focus>0);
 txt('power',s.focus>0?s.focus.toFixed(1).replace('.',',')+' s':s.energy+'%');
 $('focus').lastElementChild.style.transform='scaleX('+(s.focus>0?s.focus/3.4:s.energy/100)+')';
 let text=s.toast?.text||'';
 if(s.scene==='won')text='Chegamos ao hospital!';
 else if(s.scene==='lost')text='Plantão encerrado';
 else if(s.brake&&!text)text=s.brake.type==='bridge'?'Segure o botão da ponte':s.brake.type==='signal'?'Toque no semáforo':s.brake.type==='wreck'?'Arraste o veículo avariado':'Mova o veículo destacado';
 txt('tip',text);$('tip').style.color=s.toast?.color||'#ffffff';
 show('caution',!!s.brake&&s.scene==='go');
 if(s.brake)$('caution').firstElementChild.style.transform='scaleX('+Math.max(0,1-s.brakeTime/P.BRAKE_LIMIT)+')'
}
function floorDist(z){return Math.floor(z/10)}
function onRoad(){return page==='go'&&g?.s.scene==='go'}
function finger(e){
 let rect=C.getBoundingClientRect();
 return {x:e.clientX-rect.left,y:e.clientY-rect.top,w:rect.width,h:rect.height}
}
C.addEventListener('pointerdown',e=>{
 if(e.button!==0||!onRoad()||touch)return;
 let pos=finger(e),hit=Cidade.hit(g,pos.w,pos.h,pos.x,pos.y);
 if(!hit)return;
 e.preventDefault();
 try{C.setPointerCapture(e.pointerId)}catch(_){}
 touch={...hit,...pos,ptr:e.pointerId,done:false};
 if(!hit.a){g.act(hit.e);touch.done=true}
 else if(hit.e.type!=='wreck'&&g.can(hit.e,hit.a,-1)!==g.can(hit.e,hit.a,1)){
   // Na faixa de saída única, o carro já reage ao encostar o dedo.
   touch.done=g.act(hit.e,hit.a);
 }
});
function releaseTap(e,up){
 if(!touch||touch.ptr!==e.pointerId||!onRoad())return;
 if(!touch.done){
   const f=finger(e),v=Cidade.layout(f.w,f.h),delta=v.flat?f.y-touch.y:f.x-touch.x;
   const swiped=Math.abs(delta)>=Math.max(10,Math.min(24,15*v.u));
   if(up||swiped){
     g.act(touch.e,touch.a,swiped?Math.sign(delta):0,swiped);
     touch.done=true
   }
 }
 if(up){if(touch.e===g.s.hold)g.release();touch=null}
}
C.addEventListener('pointermove',e=>releaseTap(e,false));C.addEventListener('pointerup',e=>releaseTap(e,true));
for(const event of ['pointercancel','lostpointercapture'])C.addEventListener(event,e=>{if(e.pointerId===touch?.ptr)clear()});
document.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 let code=e.code;
 if(code==='Escape'||code==='KeyP'){
  if(e.repeat)return;
  if(page==='go')pause();else if(page==='pause')resume();else if(closing)closing();
  return
 }
 if(code==='KeyM'&&!e.repeat){
   stopSample();p.mute=!p.mute;icons();save();Radio.update(page==='go',p,g?.s);
   if(page==='garage'){
     const b=$('listen');b.disabled=!!(p.mute||!p.siren);
     b.innerHTML=b.disabled?icon('mute')+(p.mute?'Sem som':'Sirene a 0%'):icon('sound')+'Ouvir sirene'
   }
   return
 }
 if(!onRoad()){
   if(code==='Enter'&&!e.repeat&&document.activeElement?.tagName!=='BUTTON'){
     let b=page==='menu'?$('start'):$('panel').querySelector('.action');
     if(b&&page!=='go'){e.preventDefault();b.click()}
   }
   return
 }
 if(code==='KeyF'){if(!e.repeat)g.focus();return}
 let dir=['ArrowLeft','KeyA','ArrowUp','KeyW'].includes(code)?-1:['ArrowRight','KeyD','ArrowDown','KeyS'].includes(code)?1:0;
 if(!dir&&code!=='Space')return;
 e.preventDefault();if(e.repeat)return;
 let ev=g.front(),a=g.target(ev);
 if(!ev||!a||ev.z-g.s.z>-Cidade.layout(C.clientWidth,C.clientHeight).top-28)return;
 if(!ev.hero){
   if(code==='Space')held=g.act(ev)&&ev.type==='bridge';
   return
 }
 g.act(ev,a,dir,dir!==0)
});
window.addEventListener('keyup',e=>{if(e.code==='Space'&&held){held=false;g?.release()}});
window.addEventListener('blur',()=>{stopSample();clear();if(page==='go')pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopSample();clear();if(page==='go')pause()}stamp=performance.now();Radio.update(page==='go',p,g?.s)});
function resize(){
 if(!C.clientWidth||!C.clientHeight)return;
 let w=C.clientWidth,h=C.clientHeight;
 dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(1710000/w/h))*quality;
 W=C.width=Math.round(w*dpr);H=C.height=Math.round(h*dpr);
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='low';
 paint()
}
// A física anda em passos fixos de 1/60 s e a tela tem o próprio ritmo (60, 90, 120 Hz).
// Cada quadro é desenhado na posição exata entre os dois últimos passos, sem quadros parados nem pulos.
const smoothKeys=['z','clock','time'],carKeys=['x','rot','creep'],eventKeys=['wait','hold'],localKeys=['z','walk'];
function keep(o,keys){const was=o._was||(o._was={});for(const k of keys)was[k]=o[k]||0}
function snapshot(s){
 keep(s,smoothKeys);
 for(const e of s.events)if(e.z>s.z-560&&e.z<s.z+1500){keep(e,eventKeys);for(const a of e.list)keep(a,carKeys)}
 for(const a of s.locals)keep(a,localKeys)
}
function between(o,keys,k){
 const was=o._was,now=o._now||(o._now={});
 if(!was)return;
 for(const n of keys){const v=o[n]||0;now[n]=o[n];o[n]=was[n]+(v-was[n])*k}
}
function back(o,keys){if(o._was)for(const n of keys)o[n]=o._now[n]}
function inBetween(s,k,draw){
 const near=s.events.filter(e=>e._was&&e.z>s.z-560&&e.z<s.z+1500),people=s.locals;
 between(s,smoothKeys,k);
 for(const e of near){between(e,eventKeys,k);for(const a of e.list)between(a,carKeys,k)}
 for(const a of people)between(a,localKeys,k);
 try{draw()}finally{
  back(s,smoothKeys);
  for(const e of near){back(e,eventKeys);for(const a of e.list)back(a,carKeys)}
  for(const a of people)back(a,localKeys)
 }
}
function paint(){
 if(!view||!W)return;
 const draw=()=>view.game(ctx,g,W,H,{shake:p.shake,streaks:!reducedMotion.matches});
 if(g&&page==='go'&&g.s._was)inBetween(g.s,Math.min(1,Math.max(0,lag*60)),draw);
 else if(g)draw();
 else view.cover(ctx,W,H,performance.now()*.001,P.unit(p.vehicle))
}
function loop(t){
 let ms=Math.max(0,t-stamp);stamp=t;
 if(page==='go'&&!document.hidden){
  lag+=Math.min(.13,ms*.001);
  while(lag>=1/60&&page==='go'){lag-=1/60;snapshot(g.s);g.tick(1/60)}
  if(page==='go'){
   if(ms>42)slow+=ms>100?3:1;else slow=Math.max(0,slow-1);
   if(slow>24&&W*H>600000&&quality>.65){slow=0;quality*=.825;resize()}
   paint();if(t-lastHud>30){lastHud=t;hud()}Radio.run(g.s)
  }
 }else if(page==='menu'&&t-lastDraw>48){lastDraw=t;paint()}
 requestAnimationFrame(loop)
}
window.addEventListener('resize',()=>{clear();quality=1;slow=0;resize()});
async function init(){
 Radio.prepare();
 let names=['capa','frota','sol','chuva','gelo','pronto','rio','dia','distritos','rodas','plantao'],n=0;
 resize();
 try{
   await Promise.all(names.map(async name=>{
    let img=new Image();img.src='art/'+name+'.webp';
    await img.decode();art[name]=img;
    $('fill').style.transform='scaleX('+(++n/names.length)+')'
   }));
   await loadCover(P.unit(p.vehicle));
   await Promise.allSettled(['400 28px Bebas','700 14px Inter','400 16px Inter','400 13px DM'].map(v=>document.fonts.load(v)));
   view=Cidade.painter(art,(w,h)=>{let o=document.createElement('canvas');o.width=w;o.height=h;return o});
   // Envia tudo para a placa de vídeo ainda na tela de carregamento.
   for(const name of names){const k=['frota','plantao','rodas'].includes(name)?.45:1;ctx.drawImage(art[name],0,0,art[name].width*k,art[name].height*k)}
   menu();requestAnimationFrame(loop)
 }catch(err){console.error(err);show('loading',true);txt('loadingTitle','Não foi possível carregar a avenida');show('reload',true)}
}
init()
})();
