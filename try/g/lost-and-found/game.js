'use strict';
(()=>{
const $=q=>document.querySelector(q), home=$('#home'),game=$('#play'),veil=$('#veil'),panel=$('#panel'),load=$('#loading'),customer=$('#customer'),slots=$('#slots');
const thumbs=new Map();
function thumb(id){
 if(!thumbs.has(id)){
  const m=Volume.tile(id,-.23,-.26,0,184),canvas=document.createElement('canvas');
  canvas.width=canvas.height=150;
  canvas.getContext('2d').drawImage(m.canvas,-17,-17);thumbs.set(id,canvas.toDataURL('image/png'))
 }
 return thumbs.get(id)
}
const art=n=>'a/'+n+'.webp',obj=thumb,avatar=id=>art('f'+id),icon=k=>'<svg aria-hidden="true"><use href="#i-'+k+'"/></svg>';
const areas=['Aeroporto','Rodoviária','Estação de trem'],scenes=['airport','bus','rail'],shifts=['Primeiro voo','Conexões','Última chamada','Embarque','Excursão','Última parada','Na plataforma','Expresso','Trem da noite'];
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const group=i=>Math.floor(i/3),place=i=>areas[group(i)],photo=i=>i===8?'last':scenes[group(i)];
// The direct room trial never overwrites a bookmarked shift.
let tryThrow=true;
let appHidden=false;
const offscreen=()=>appHidden||document.hidden;
const hasHaptics=typeof window.counterPulse==='function'||typeof globalThis.navigator?.vibrate==='function';
let lastPulse=-Infinity;
function vibrate(ms){
 if(!hasHaptics||!data.feedback||offscreen()||pending||menu)return;
 const now=performance.now();
 if(now-lastPulse<315)return;
 lastPulse=now;
 try{
  const n=Math.round(cap(ms,5,18));
  if(window.counterPulse)window.counterPulse(n);
  else globalThis.navigator.vibrate(n)
 }catch{}
}
function collision(u,speed,v=null){
 if(!s||game.hidden||offscreen()||pending||menu||!u||!Number.isFinite(speed)||speed<.36)return;
 const strength=Math.min(6,speed);
 Som.impact?.(u,strength,v);
 // Only the hardest contacts in a cascade reach the hand.
 const load=strength*Math.sqrt(Math.min(1.6,u.mass))*((u.soft||v?.soft)?.18:u.flat?.64:1);
 if(load>2.1)vibrate(5+(load-2)*2.55)
}
const trial=false;
let handMode=false;
function setHand(on){
 handMode=on;
 $('#hand').setAttribute('aria-pressed',String(on));
 game.classList.toggle('rummaging',on)
}
const storage='sidekin.achados.balcao.v2';
// A single damaged bookmark must never block the menu or erase the career.
const itemId=n=>Number.isInteger(n)&&n>=0&&n<LABELS.length;
const number=(n,fallback=0)=>Number.isSafeInteger(n)&&n>=0?n:fallback;
const idsOf=a=>Array.isArray(a)?[...new Set(a.filter(itemId))]:[];
function validPoses(a,exclude){
 if(!Array.isArray(a))return null;
 const used=new Set(exclude),out=[];
 for(const row of a){
  if(!Array.isArray(row)||!itemId(row[0])||used.has(row[0])||row.length<5||
     !row.slice(1,5).every(Number.isFinite)||row[4]<.25||row[4]>2.5)continue;
  out.push(row.slice(0,7));used.add(row[0])
 }
 return out
}
function bookmark(st,book){
 if(!st||st.mode||!Number.isInteger(st.l)||st.l<0||st.l>8)return null;
 const seq=book==null?JOBS[st.l]:JOURNEY[book];
 if(!seq||!Number.isInteger(st.i)||st.i<0||st.i>=seq.length)return null;
 if(book!=null){
  st.story=book;st.orders=seq;st.l=book+1;st.city=book+3
 }else{delete st.story;delete st.city;delete st.orders}
 st.seed=number(st.seed,8187);
 for(const k of ['errors','hints'])st[k]=number(st[k]);
 for(const k of ['combo','best','bonus'])if(k in st)st[k]=number(st[k]);
 st.tray=idsOf(st.tray).slice(0,5);
 const used=new Set(st.tray);
 if(st.bag&&itemId(st.bag.id)&&Array.isArray(st.bag.items)){
  const bag=st.bag;
  bag.items=idsOf(bag.items).filter(id=>id!==bag.id&&!used.has(id));
  bag.layout=validPoses(bag.layout,[])?.filter(row=>bag.items.includes(row[0]))||null;
  for(const id of bag.items)used.add(id)
 }else{delete st.bag;if(st.inBag)st.inBag=false}
 if(!st.lock||![st.lock.key,st.lock.gift,st.lock.chest].every(itemId))st.lock=null;
 if(Array.isArray(st.depot)&&[3,4].includes(st.depot.length)&&st.depot.every(b=>b&&
   ['drawer','cabinet','cart','lower','belt','shelf'].includes(b.kind)&&Array.isArray(b.items))){
  for(const b of st.depot){
   if(!itemId(b.key)||b.opened)b.key=null;
   if(b.kind==='belt'&&!itemId(b.bagId))b.bagId=5;
   if(b.opened)continue;
   b.items=idsOf(b.items).filter(id=>!used.has(id));
   for(const id of b.items)used.add(id)
  }
 }else delete st.depot;
 st.objects=validPoses(st.objects,used)||[];
 // If the position list itself was lost, restore a playable pile around
 // the remaining requests, preserving the tray and unopened compartments.
 if(!st.objects.length){
  const r=rng(st.seed+901);
  const omit=new Set([...used,23,24,39,40,123,st.bag?.id,...seq.map(q=>q[1]),...(st.depot||[]).map(b=>b.bagId)]);
  for(const n of shuffled(LABELS.map((_,i)=>i).filter(n=>!omit.has(n)),r).slice(0,42))
   st.objects.push([n,.09+.82*r(),.49+.42*r(),r()-.5,scaleOf(n)])
 }
 if(st.initialCount!=null&&!Number.isInteger(st.initialCount))delete st.initialCount;
 return st
}
function readProfile(){
 let store={};
 try{store=JSON.parse(localStorage.getItem(storage))||{}}catch{}
 if(trial)store={help:false,music:store.music??true,sound:store.sound??true,feedback:store.feedback??!reduced};
 const data={cash:30,stars:Array(9).fill(0),music:true,sound:true,feedback:!reduced,help:true,active:null,...store};
 const starsOf=(a,n)=>Array.from({length:n},(_,i)=>Math.min(3,number(Array.isArray(a)?a[i]:0)));
 data.stars=starsOf(data.stars,9);
 data.bookStars=starsOf(data.bookStars,6);
 data.cash=number(data.cash,30);data.felt=Math.min(4,number(data.felt));
 data.active=bookmark(data.active);
 const savedBooks=data.books;
 data.books={};
 for(let i=0;i<6;i++){
  const entry=bookmark(savedBooks?.[i],i);
  if(entry)data.books[i]=entry
 }
 if(!data.perfect||typeof data.perfect!=='object')data.perfect={};
 for(const mode of ['express','rush']){
  const r=data[mode];
  data[mode]={level:Math.min(120,number(r?.level)),combo:number(r?.combo),
   stars:starsOf(r?.stars,Math.min(120,number(r?.stars?.length)))}
 }
 const scoreBefore=data.stars.reduce((sum,v,i)=>sum+(v?JOBS[i].length*5+v*5:0),0);
 data.xp=number(data.xp,scoreBefore+(data.express.level+data.rush.level)*35);
 return data
}
let data=readProfile();
let s=null,menu='',pending=false,doing=false,ghost=null,toastTimer,textTimer,targetHint=null,before=0;
const orders=st=>st.orders||JOBS[st.l],job=()=>orders(s)[s.i],size=()=>orders(s).length,starSum=()=>data.stars.reduce((x,y)=>x+y,0),unlocked=l=>l<3&&(l===0||!!data.stars[l-1]);
// The six albums and timed rounds are independent of the campaign bookmark.
const ports=['Porto','Shopping','Parque','Hotel','Estádio','Clube de praia'],
 backdrops=['port','mall','park','hotel','stadium','beach'],
 namesOfPlaces=areas.concat(ports),
 allScenes=scenes.concat(backdrops), containers=[9,74,71,5,84,115],
 ranks=['Aprendiz','Atendente','Especialista','Supervisor','Gerente'],
 goals=[0,45,150,365,640],felts=['Original','Jade','Cereja','Safira','Ametista'];
const city=st=>st.city??group(st.l),destination=st=>namesOfPlaces[city(st)],scenePhoto=st=>st.city==null?photo(st.l):allScenes[st.city];
const isBook=st=>st?.story!=null;
const seats=()=>Math.min(5,(s.l>=6?3:4)+Number(!!data.extraSlot));
const today=()=>{const d=new Date();return 10000*d.getFullYear()+100*(d.getMonth()+1)+d.getDate()};
const graduate=()=>goals.reduce((n,x,i)=>data.xp>=x?i:n,0);
let chapter=0,summary=null,cardIndex=0;
function makeBag(st,id,inside,count){
 const pool=[19,20,21,29,30,32,37,41,42,43,44,58,60,63,64,65,66,67,69,70,78,80,81,83,87,93,95,96,107,108,109,110,111,112,113,114,116,117,118,119,120,121,122,12,13,14,17,18,35,45,46,47,48,59,99,100,101,102,103,104,105,106];
 const avoid=new Set([id,...orders(st).map(j=>j[1])]);
 const small=shuffled(pool.filter(x=>!avoid.has(x)),rng(st.seed+682));
 // Pack similar belongings together as the detective work gets harder.
 const near=new Set(inside.flatMap(i=>[[19,32,119],[20,29,65,109],[41,42,118,60],[10,36,12,13,11],[43,44,120],[21,30,121],[38,59,103,106],[66,110,112],[22,31,111],[67,92]].find(a=>a.includes(i))||[]));
 small.sort((a,b)=>Number(near.has(b))-Number(near.has(a)));
 st.bag={id,items:inside.concat(small.slice(0,count-inside.length)),layout:null};
 return st
}
function prepareCases(st){
 const cases={3:[75,[10]],6:[74,[42,67]]};
 const entry=cases[st.l];
 return entry?makeBag(st,...entry,st.l===3?8:14):st
}
const starter=st=>!!st&&!st.mode&&!isBook(st)&&st.l<2;
// Upgrade a V7 bookmark on entry only, never a saved story or a timed round.
// Include outstanding items tucked away via the tray as well as the original request.
function moveToCounter(st){
 if(!starter(st)||!st.bag)return st;
 const next={...st,inBag:false};
 delete next.bag;
 if(st.objects){
  const known=new Set([...st.tray,...st.objects.map(a=>a[0])]);
  next.objects=st.objects.slice();
  for(const [,id] of orders(st).slice(st.i)){
   if(known.has(id))continue;
   next.objects.push([id,.52,.46,-.14,1.06,-.23,-.15]);known.add(id)
  }
 }
 return next
}
function makeStory(i){
 const st={l:i+1,city:i+3,story:i,seed:shuffleSeed(),i:0,errors:0,hints:0,tray:[],objects:null,orders:JOURNEY[i],lock:null};
 return makeBag(st,containers[i],EPISODES[i].inside,13+i*2)
}
function dailyRound(day=today()){
 const scene=(Math.floor(Date.UTC(Math.floor(day/10000),Math.floor(day/100)%100-1,day%100)/86400000)+2)%9;
 const seed=(day*57113)>>>0,list=[];
 for(const row of shuffled(EXTRAS,rng(seed))){
  if(!list.some(x=>x[0]===row[0]))list.push(row);
  if(list.length===6)break
 }
 return {...ticket('express',1),day,city:scene,mode:'daily',l:5,orders:list,seed,time:120,left:120}
}
function resumeTimed(){chosen=s.powers.slice();startTimed(s.mode==='daily'?dailyRound(s.day):ticket(s.mode,s.step))}
function bagGoal(){
 return !!(s?.bag&&job()&&s.bag.items.includes(job()[1])&&!s.tray.includes(job()[1]))
}
const bagName=()=>LABELS[s.bag.id].replace('com urso','com ursinho');
function recordPocket(){
 if(!s?.inBag)return;
 s.bag.layout=pocket.save();s.bag.items=s.bag.layout.map(a=>a[0])
}
function resetBoard(){
 heap.cancel();unmark();pocket.cancel();pocket.focus=-1;outer.focus=-1;
 heap=outer;$('#case').hidden=true;game.classList.remove('searching');outer.c.style.visibility='';
}
function unpack(resume=false){
 if(!s?.bag||s.inBag||(!resume&&(!canPlay()||heap.grab)))return;
 unmark();toast('');outer.cancel();outer.paint();
 const box=$('#case');
 box.hidden=false;game.classList.add('searching');
 box.dataset.color=['navy','plum','sky','red','pine','amber'][s.story]||({26:'amber',85:'red',75:'amber',74:'plum'})[s.bag.id]||'navy';
 $('#caseName').textContent=bagName();
 $('#caseIcon').src=obj(s.bag.id);
 heap=pocket;s.inBag=true;
 pocket.start(1,s.bag.items,[],s.seed+173,s.bag.layout);
 scale(1);outer.c.style.visibility='hidden';
 if(!resume){sound('zip');go(box,[{opacity:.3,transform:'scale(.68) rotate(-4deg)'},{opacity:1,transform:'scale(1)'}],300,'cubic-bezier(.16,.84,.34,1.1)')}
 if(!resume&&bagGoal()&&alreadyHinted())heap.pin(job()[1]);
 showExample();line();drawSlots();snapshot()
}
function leaveBag(automated=false){
 if(!s.inBag||(!automated&&(!canPlay()||heap.grab)))return;
 unmark();recordPocket();pocket.cancel();s.inBag=false;heap=outer;
 $('#case').hidden=true;game.classList.remove('searching');outer.c.style.visibility='';
 outer.paint();scale(outer.zoom);toast('');showExample();line();drawSlots();snapshot();
 if(!automated)sound('zip')
}
// Keep the next action by the request, where the player is looking.
function showExample(){
 const id=job()?.[1];if(id==null)return;
 const bag=bagGoal(),key=s.lock?.gift===id,open=bag&&!s.inBag;
 const index=depotGoal(),comp=s.depot?.[index];
 if(s.depot)Fixtures.update(depot,s.depot,index);
 const shown=comp?(comp.key??(starter(s)?id:null)):open?s.bag.id:key?s.lock.key:starter(s)||bag?id:null;
 const note=comp?depotNote(comp):open?'Abra a '+bagName():key?'Toque na chave '+(s.lock.key===23?'dourada':'prateada'):'';
 const pic=$('#sample'),cue=$('#stepCue');
 pic.hidden=shown==null;
 if(!pic.hidden){$('#example').src=obj(shown);$('#example').alt=LABELS[shown]}
 cue.hidden=!note;cue.textContent=note
}
function settleOrder(){
 if(s.inBag&&!bagGoal())leaveBag(true);
 const comp=s.depot?.[depotGoal()];
 if(comp){
  if(outer.zoom!==1)outer.camera(1);
  if(comp.key!=null&&(starter(s)||alreadyHinted()))outer.pin(comp.key);
  return
 }
 if(bagGoal()&&!s.inBag){
  if((s.l===3&&!isBook(s))||s.story===0||alreadyHinted())outer.pin(s.bag.id);
 }else if(!s.inBag&&s.lock?.gift===job()?.[1]&&(s.l===2||alreadyHinted()))outer.pin(s.lock.key);
 else if(!s.mode&&alreadyHinted()&&!s.tray.includes(job()?.[1]))heap.pin(job()[1])
}
function styleCounter(){
 game.dataset.felt=data.felt;slots.classList.toggle('extra',seats()>4)
}
function finishCareer(){
 const rank=graduate(),perfect=!s.hints&&!s.errors,first=s.mode==='daily'&&data.day!==s.day;
 const xp=size()*5+won*5+(perfect?10:0);
 data.xp+=xp;
 if(perfect){earn+=12;data.perfect[s.mode?s.mode+'-'+(s.mode==='daily'?'record':s.step):isBook(s)?'story'+s.story:'stage'+s.l]=true}
 if(s.mode==='daily'){
  if(first){earn+=30;data.dailies=(data.dailies||0)+1}
  data.day=s.day
 }
 summary={xp,perfect,first,up:rank<graduate()};
}
function rewards(){
 const r=summary;if(!r)return '';
 return '<div class="earned">'+(r.up?'<b class="promotion">'+icon('star')+' Promoção para '+ranks[graduate()]+'!</b>':'')+
 '<div>+'+r.xp+' XP · '+ranks[graduate()]+'</div>'+
 (r.perfect?'<div class="ribbon">Turno perfeito · +12 moedas</div>':'')+(r.first?'<div class="ribbon">Bônus diário · +30 moedas</div>':'')+'</div>'
}
function progressMark(){
 const b=graduate(),goal=goals[b+1];
 return '<div class="record"><img src="'+art('cat')+'" alt=""><div><b>'+ranks[b]+'</b><span>'+data.xp+(goal?' / '+goal:'')+' XP</span><div class="careerMeter"><i style="width:'+(goal?((data.xp-goals[b])/(goal-goals[b])*100):100)+'%"></i></div><small>'+(goal?'Próximo cargo · '+ranks[b+1]:'Cargo máximo')+'</small></div></div>'
}
function career(){
 return header('Meu balcão','Carreira')+progressMark()+
 '<div class="stats"><span>'+icon('coin')+' '+data.cash+'</span><span>'+icon('star')+' '+Object.keys(data.perfect).length+' perfeitos</span><span>'+icon('alarm')+' '+(data.dailies||0)+' diários</span></div>'+
 '<button class="albumLink" data-op="album">'+icon('book')+' Álbum de lembranças <b>'+data.bookStars.filter(Boolean).length+'/6</b></button>'+
 '<h3>Cor do tapete</h3><div class="swatches">'+felts.map((f,i)=>'<button aria-label="'+f+'" aria-pressed="'+(data.felt===i)+'" data-felt="'+i+'" data-op="felt-'+i+'">'+(data.felt===i?icon('check'):graduate()<i?icon('lock'):'')+'</button>').join('')+'</div><div id="feltMessage">'+felts[data.felt]+' · Novas cores a cada promoção</div>'+
 '<div class="slotUpgrade">'+icon('bag')+'<span>Uma vaga extra na reserva<small>'+(data.extraSlot?'Disponível em todas as partidas':'Melhoria permanente · 75 moedas')+'</small></span><button data-op="upgrade" '+(data.extraSlot||data.cash<75?'disabled':'')+'>'+(data.extraSlot?'Ativa':'Ampliar')+'</button></div>'+
 '<p class="brief">Conclua turnos para ganhar XP. Sem erros nem dicas, você ganha mais 12 moedas e 10 XP.</p>'+(window.SidekinAds?.premiado()?'<button class="action video" data-op="coins">Ganhar 15 moedas · ver vídeo</button>':'')+action('close','Voltar',true)
}
function stories(){
 const total=data.bookStars.reduce((a,b)=>a+b,0);
 return header('Histórias','Bodas de ouro · '+total+'/18 ★')+
 '<div class="postcards">'+EPISODES.map((e,i)=>'<button data-op="story-'+i+'"><img src="'+art(backdrops[i])+'" alt=""><span>'+(i+1)+' · '+ports[i]+'</span><b>'+e.title+'</b><small>'+(data.books[i]?'Retomar':data.bookStars[i]?stars(data.bookStars[i]):JOURNEY[i].length+' pedidos')+'</small></button>').join('')+'</div>'+
 '<div class="footnote">Escolha um capítulo. Sua campanha fica salva.</div>'
}
function panelPicture(i){
 const face=JOURNEY[i][JOURNEY[i].length-1][0];
 return '<div class="chapterArt"><img alt="" src="'+art(backdrops[i])+'"><img alt="" src="'+avatar(face)+'"></div>'
}
function letter(){
 const i=chapter,e=EPISODES[i],old=data.books[i];
 return header(e.title,ports[i]+' · '+(i+1)+'/6')+panelPicture(i)+'<p>'+e.intro+'</p>'+
 '<div class="caseGuide"><img alt="" src="'+obj(containers[i])+'"><span>Toque na <b>'+LABELS[containers[i]]+'</b> para procurar dentro dela.</span></div>'+
 action('read',old?'Continuar · '+old.i+'/'+JOURNEY[i].length:'Começar história',true)+action('stories','Outras histórias')
}
function bookWon(){
 const i=s.story,e=EPISODES[i];
 return header(e.title,'Capítulo '+(i+1)+' concluído')+
 '<div class="souvenir"><img src="'+obj(e.rare)+'" alt=""><span>Lembrança no álbum<b>'+LABELS[e.rare]+'</b></span></div><p>'+e.end+'</p>'+
 '<div class="stars">'+stars(won)+'</div><div class="prize">'+icon('coin')+' +'+earn+'</div>'+rewards()+
 (i<5?action('story-'+(i+1),'Próxima história',true):action('viewBook','Ver álbum',true))+action('home','Menu principal')
}
function collection(){
 return header('Lembranças','Álbum da viagem')+'<div class="collection">'+EPISODES.map((e,i)=>
 '<button data-op="'+(data.bookStars[i]?'memory-':'story-')+i+'">'+(data.bookStars[i]?'<img src="'+obj(e.rare)+'" alt="'+LABELS[e.rare]+'">':icon('lock'))+'<span>'+ports[i]+'</span></button>').join('')+'</div>'+
 '<div class="footnote">Conclua as histórias para guardar as lembranças.</div>'+action('career','Meu balcão',true)
}
function memoryView(){
 const e=EPISODES[cardIndex];
 return header(e.title,ports[cardIndex])+'<img class="rareModel" src="'+obj(e.rare)+'" alt=""><div class="memoryName">'+LABELS[e.rare]+'</div><p>'+e.end+'</p>'+action('album','Voltar ao álbum',true)
}
function travelAction(k){
 if(k.startsWith('story-')){
  chapter=Number(k.slice(6));show('letter')
 }else if(k==='read'){
  const old=data.books[chapter],st=old||makeStory(chapter);
  openLevel(st.l,!!old,st)
 }else if(k==='daily'){
  draft=dailyRound();chosen=['magnet','ice'];show('setup')
 }else if(k==='unpack')unpack();
 else if(k==='leaveBag')leaveBag();
 else if(k==='viewBook'){returnHome();show('album')}
 else if(k.startsWith('memory-')){cardIndex=Number(k.slice(7));show('memory')}
 else if(k==='upgrade'){
  if(data.cash>=75&&!data.extraSlot){data.cash-=75;data.extraSlot=true;save();sound('unlock');menuHome();show('career')}
 }else if(k==='coins'){
  const ads=window.SidekinAds;
  if(ads?.premiado()&&!watching){watching=true;ads.verPremiado().then(ok=>{watching=false;if(ok){data.cash+=15;save();sound('unlock');menuHome();if(menu==='career')show('career')}})}
 }else if(k.startsWith('felt-')){
  const i=+k.slice(5);
  if(i>graduate()){$('#feltMessage').textContent=felts[i]+' · Disponível no cargo de '+ranks[i];return true}
  data.felt=i;save();show('career')
 }else return false;
 return true
}

let warnedAboutStorage=false;
function save(){
 if(trial)return;
 try{
  localStorage.setItem(storage,JSON.stringify(data));
  warnedAboutStorage=false
 }catch{
  if(!warnedAboutStorage&&!offscreen()){
   warnedAboutStorage=true;
   toast('Não foi possível salvar. O progresso fica só nesta sessão.',4600)
  }
 }
}
function snapshot(){if(!s||s.i>=size()||game.hidden||pending||(s.lock&&doing&&!outer.get(s.lock.key)))return; if(!s.mode){recordPocket();s.objects=outer.save();s.initialCount=countOf(s);if(isBook(s))data.books[s.story]=s;else data.active=s}save()}
const sound=t=>Som.fx(t),music=()=>{Som.set(data.sound);Som.music(data.music)};
music();document.addEventListener('pointerdown',()=>Som.start(),{capture:true,once:true});
document.addEventListener('keydown',()=>Som.start(),{capture:true,once:true});
function el(tag,cls,parent){let u=document.createElement(tag);u.className=cls;if(parent)parent.appendChild(u);return u}
const go=(n,frames,ms=280,easing='ease-out',delay=0)=>n.animate(frames,{duration:reduced?1:ms,easing,delay:reduced?0:delay,fill:delay?'backwards':'none'});
const center=u=>{let r=u.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width}};
function burst(p,amount=13,range=80,delay=0){
 if(reduced)return;
 if(outer.economy)amount=Math.ceil(amount*.55);
 for(let i=0;i<amount;i++){
 const part=el('div','fx',$('#sparks'));part.innerHTML=icon('spark');
 part.style.cssText='left:'+p.x+'px;top:'+p.y+'px;color:'+['#ffce21','#ffffaa','#fff','#69ffbb'][i%4]+';font-size:'+(10+Math.random()*16)+'px;filter:drop-shadow(0 1px 2px #e97c00)';
 const a=6.28*i/amount,R=range*(.4+.6*Math.random());
 const at=t=>'translate(-50%,-50%) translate('+Math.cos(a)*R*t+'px,'+(Math.sin(a)*R*t+t*t*25)+'px) rotate('+(130*t)+'deg)';
 go(part,[{transform:at(0),opacity:.3},{transform:at(.52),opacity:1,offset:.32},{transform:at(1),opacity:0}],440+Math.random()*390,'ease-out',delay).onfinish=()=>part.remove()
 }
}
function fly(id,src,dest,drop=false){
 const u=el('img','fx',$('#sparks'));u.src=obj(id);
 const k=cap(src.w,40,210);u.style.cssText='left:'+src.x+'px;top:'+src.y+'px;width:'+k+'px;height:'+k+'px;object-fit:contain;filter:drop-shadow(0 5px 3px #2314048c)';
 const at=(t,scale,y)=>'translate(-50%,-50%) translate('+(t*(dest.x-src.x))+'px,'+(t*(dest.y-src.y)-y)+'px) scale('+scale+') rotate('+Math.sin(t*Math.PI)*(-11)+'deg)';
 go(u,[{transform:at(0,1,0)},{transform:at(.37,1.1,31),offset:.42},{transform:at(1,drop?.23:dest.w/k*.85,0),opacity:drop?0:1}],392,'ease-in-out').onfinish=()=>u.remove()
}
const wobble=u=>go(u,[0,-6,6,-4,4,0].map(x=>({translate:x+'px 0'})),330);
function toast(txt,duration=2200){
 clearTimeout(toastTimer);const t=$('#tip');t.hidden=!txt;
 if(!txt)return;
 t.textContent=txt;go(t,[{opacity:0,translate:'0 5px'},{opacity:1,translate:'0 0'}],160);
 if(duration)toastTimer=setTimeout(()=>t.hidden=true,duration)
}
function line(text='',bad=false){
 clearTimeout(textTimer);
 const t=$('#instruction');t.classList.toggle('bad',bad);
 if(text){t.textContent=text;textTimer=setTimeout(()=>line(),3100);return}
 if(!s||!job())return;
 const comp=s.depot?.[depotGoal()];
 t.classList.toggle('caseHint',!!comp||!!(s.bag&&!s.inBag&&bagGoal()));
 if(handMode&&!(s.inBag&&!bagGoal())&&!s.tray.includes(job()[1])){
  t.textContent='Deslize para afastar · Toque para entregar';return
 }
 if(trial&&s.l===0&&tryThrow&&!s.i&&comp){t.textContent='Deslize a bola e solte para lançar.';return}
 if(comp){t.textContent=comp.key!=null?'Use a chave '+keyTone(comp.key)+' na bagagem da esteira.':['drawer','lower'].includes(comp.kind)?'Toque no puxador ou arraste para baixo.':comp.kind==='belt'?'Toque na bagagem que chegou pela esteira.':comp.kind==='cart'?'Toque no carrinho à esquerda.':'Toque no móvel iluminado.';return}
 t.textContent=s.inBag&&bagGoal()&&heap.focus===job()[1]?'Toque no objeto iluminado.':s.inBag&&!bagGoal()&&!s.tray.includes(job()[1])?'Volte à sala para continuar a busca.':!s.inBag&&bagGoal()?'Abra a '+bagName()+'.':s.tray.includes(job()[1])?'Entrega automática da reserva…':s.lock&&s.lock.gift===job()[1]?'Toque na chave '+(s.lock.key===23?'dourada':'prateada')+' para abrir o baú.':!s.i?'Deslize e solte para lançar · Toque para entregar':s.i%3===1?'Segure para ver de perto · Toque para entregar':s.i%3===2?'Arraste até a reserva para abrir espaço.':'Afaste dois dedos para ampliar a pilha.'
}
function menuHome(){
 const level=data.active?.l??data.stars.findIndex(a=>!a);
 $('#careerName').textContent=ranks[graduate()];$('#newDay').hidden=data.day===today();$('#money').textContent=data.cash;$('#rank').textContent=starSum()+'/27';
 $('#playText').textContent=data.active?'Continuar':level<0?'Rejogar':'Jogar';
 $('#playText').dataset.label=data.active?'resume':level<0?'again':'play';
 $('#next').textContent=level<0?'Escolha uma fase':'Fase '+(1+level)+' · '+place(level);
}
function returnHome(){
 clearTimeout(autoTimer);needsPause=false;
 snapshot();resetBoard();stopClock();Scenery.stop();Faces.stop();Som.scene(-1);home.hidden=false;game.hidden=true;s=null;clearUI();hide();menuHome();go(home,[{opacity:0},{opacity:1}],360)
}
function shuffleSeed(){return (Math.random()*0x7fffffff)|0}
function newState(l){
 const seed=l===0&&(trial||!data.stars[0])?8187:shuffleSeed();
 const id=({2:1,4:0,5:2,7:1,8:0})[l];
 const lock=id==null?null:{key:l%2?39:23,chest:l%2?40:24,gift:JOBS[l][JOBS[l].length-2-id][1]};
 return prepareCases({l,seed,i:0,errors:0,hints:0,tray:[],objects:null,lock})
}
// Additional belongings go into the lower layers, including when an older
// shift is resumed. Preserve every request, packed item and open compartment.
const countOf=st=>st.mode?itemsCount[st.l]:[74,74,81,79,86,87,90,92,97][st.l];
const looseProps=[75,72,56,10,37,53,90,116,104,69,91,77,113];
function refreshRoom(st){
 if(st.mode||st.room===13)return;
 if(st.objects&&st.room===12)st.initialCount??=[43,43,51,46,54,54,56,56,65][st.l];
 if(st.objects&&st.room!==12)st.initialCount=Math.max(st.initialCount||0,countOf(st));
 st.room=13
}
function startingIds(st){
 refreshRoom(st);
 let need=orders(st).map(j=>j[1]),blocked=st.lock;
 if(blocked)need=need.filter(n=>n!==blocked.gift).concat(blocked.key,blocked.chest);
 if(st.bag)need=need.filter(id=>!st.bag.items.includes(id)).concat(st.bag.id);
 const r=rng(st.seed+841);
 const all=LABELS.map((_,i)=>i).filter(i=>![23,24,39,40].includes(i)&&!need.includes(i)&&i!==blocked?.gift&&i!==123&&!st.bag?.items.includes(i));
 const extra=shuffled(all,r);
 // Keep a mix of rolling, sliding and soft props in the heap itself.
 if(!st.mode)for(const id of looseProps){
  const k=extra.indexOf(id);if(k>=0)extra.unshift(...extra.splice(k,1))
 }
 if(st.objects){
  const ids=st.objects.map(row=>row[0]);
  if(blocked)for(const part of [blocked.key,blocked.chest])if(!ids.includes(part))ids.push(part);
  const priorCount=st.initialCount??[49,54,60,55,60,64,60,65,69][st.l];
  const seen=new Set(ids.concat(st.tray,need,orders(st).map(j=>j[1]),st.bag?.items||[],
   st.depot?.flatMap(d=>d.items.concat(d.bagId??[]))||[]));
  const missing=Math.max(0,countOf(st)-priorCount);
  const added=extra.filter(id=>!seen.has(id)).slice(0,missing);
  return {ids:ids.concat(added),need}
 }
 if(!st.l&&!st.mode){for(const n of [1,26,27,28,3].reverse()){if(extra.includes(n)){extra.splice(extra.indexOf(n),1);extra.unshift(n)}}}
 if(st.bag){
  const cousins=[[10,36],[0,1,27],[20,65,109,29],[2,25],[15,34,82],[3,26],[17,18,35],[75,76,6,8],[19,32,119],[37,69,113,116],[45,71],[11,48],[21,30,121],[110,66],[42,41],[5,7,9],[105,106,103],[61,62,94]];
  for(const family of cousins)if(family.some(id=>need.includes(id)))for(const id of family)if(extra.includes(id)){extra.splice(extra.indexOf(id),1);extra.unshift(id)}
 }
 return {ids:need.concat(extra).slice(0,countOf(st)),need}
}
// Split the actual level inventory between the floor and searchable
// places. A saved shift keeps its tray, current customer and pocket intact.
const depot=$('#depot');
const depotVerbs={drawer:'Puxe a gaveta de cima',lower:'Puxe a gaveta de baixo',cabinet:'Abra o armário',cart:'Incline o carrinho',shelf:'Abra a caixa na estante',belt:'Abra a bagagem'};
const keyTone=id=>id===23?'dourada':'prateada';
const keyNote=id=>'Toque na chave '+keyTone(id);
function layOut(st,ids,need){
 if(st.mode||st.depot)return {ids,need};
 const wanted=orders(st).map(row=>row[1]),pool=new Set(ids);
 const reserved=new Set([...wanted,...st.tray,...(st.bag?.items||[]),st.bag?.id,23,24,39,40,123]);
 const decor=shuffled(ids.filter(id=>!reserved.has(id)),rng(st.seed+313));
 if(decor.length<19)return {ids,need};
 // The same color key never opens two different locks.
 const key=!st.l?null:st.lock?.key===23?39:st.lock?.key===39?23:st.l%2?23:39;
 const bags=st.l%3===2?[26,28,27,25,4,73,3,2,1,0]:[5,76,75,9,8,7,6,28,26];
 const bagId=bags.find(id=>!reserved.has(id));
 if(bagId==null)return {ids,need};
 pool.delete(bagId);
 if(key!=null)pool.add(key);
 const available=wanted.slice(st.i+1).filter(id=>pool.has(id)&&!st.tray.includes(id)&&id!==123);
 // The very first request teaches opening by doing. On later visits
 // the next loose item remains reachable even when a drawer is still shut.
 if(st.l===0&&st.i===0&&!st.objects&&!isBook(st))available[0]=wanted[0];
 const extras=decor.filter(id=>id!==bagId&&!looseProps.includes(id));
 const kinds=[st.l%2?'cabinet':'drawer','belt',st.l%2?'shelf':'cart'];
 if(!st.objects&&kinds[0]==='drawer'&&extras.length>=22)kinds.push('lower');
 st.depot=kinds.map((kind,index)=>{
  const items=extras.splice(0,[6,7,5,4][index]);
  const goal=available.shift();if(goal!=null)items.push(goal);
  items.forEach(id=>pool.delete(id));
  return {kind,items,opened:false,key:index===1?key:null,bagId:index===1?bagId:null}
 });
 if(st.objects)st.objects=st.objects.filter(row=>pool.has(row[0]));
 return {ids:[...pool],need:need.filter(n=>pool.has(n))}
}
function depotGoal(){
 if(!s?.depot||s.inBag||!job())return -1;
 return s.depot.findIndex(b=>!b.opened&&b.items.includes(job()[1]))
}
function depotNote(b){
 return b.key!=null?keyNote(b.key):b.kind==='belt'?'Abra '+([5,6,7,8,9,75,76].includes(b.bagId)?'a mala':'a mochila')+' na esteira':depotVerbs[b.kind]
}
function mountDepot(){
 depot.hidden=!s.depot;
 game.classList.toggle('hasDepot',!!s.depot);
 if(!s.depot){depot.replaceChildren();return}
 depot.style.transform='';
 Fixtures.mount(depot,s.depot,obj,city(s),data.felt);
 Fixtures.update(depot,s.depot,depotGoal())
}
function arrival(){
 if(!s?.depot||s.inBag||s.depot[1].opened)return;
 Fixtures.arrive(depot);if(!reduced)sound('belt')
}
function openDepot(index,origin){
 if(!canPlay()||heap.grab||s.inBag||!s.depot)return;
 const b=s.depot[index];if(!b||b.opened)return;
 if(outer.zoom!==1)outer.camera(1);
 const aperture=()=>{
  const v=Fixtures.port(index),r=outer.c.getBoundingClientRect();
  return {x:r.left+v.x*outer.w,y:r.top+v.y*outer.h,w:outer.unitSize}
 };
 const src=aperture();
 if(b.key!=null&&!origin){
  outer.pin(b.key);sound('hint');toast(keyNote(b.key)+' para abrir.',2150);return
 }
 const st=s,goal=job()[1];
 doing=true;unmark();toast('');
 if(origin){fly(b.key,origin,src,true);sound('key');burst(src,10,39,220)}
 function release(){
  if(st!==s)return;
  Fixtures.open(depot,index);
  sound(b.kind==='cart'?'wheels':b.kind==='belt'?'clasp':'drawer');
  setTimeout(()=>{
   if(st!==s)return;
   const pos=aperture();
   if(b.key!=null)outer.extract(b.key);
   b.opened=true;b.key=null;
   const done=()=>{
    if(st!==s)return;
    doing=false;showExample();line();setHint();
    if((alreadyHinted()||starter(s))&&outer.get(goal)){
     if(alreadyHinted())outer.pin(goal);
     else if(outer.units.indexOf(outer.get(goal))<outer.units.length-10)outer.welcome([goal])
    }
    outer.paint();snapshot();checkReserve()
   };
   if(!outer.spill(b.items,pos.x,pos.y,goal,done)){
    // Fall back without losing the order if the viewport went away.
    for(const id of b.items)if(!outer.get(id))outer.add(id);
    done()
   }
   snapshot()
  },reduced?0:[305,335,270,305][index])
 }
 if(origin&&!reduced)setTimeout(release,340);else release()
}
// Pockets can still be searched in place. Emptying one is optional.
function pourPocket(){
 if(!canPlay()||!s.inBag||heap.grab)return;
 recordPocket();
 const bag=s.bag,from=center($('#caseIcon')),goal=job()[1];
 leaveBag(true);
 if(!bag.items.length)return;
 const u=outer.get(bag.id),where=u?outer.global(u):from;
 doing=true;sound('zip');outer.extract(bag.id);outer.caseId=-1;
 s.bag=null;
 const token=s,prop=el('img','fx',$('#sparks'));
 prop.src=obj(bag.id);
 prop.style.cssText='width:82px;left:'+where.x+'px;top:'+where.y+'px;filter:drop-shadow(0 5px 3px #25170580)';
 const pose=(a,d)=>'translate(-50%,-50%) translateY('+d+'px) rotate('+a+'deg)';
 go(prop,[{transform:pose(0,0)},{transform:pose(-142,-26),offset:.37},{transform:pose(-172,-18),offset:.75,opacity:1},{transform:pose(-200,-12),opacity:0}],780).onfinish=()=>prop.remove();
 const done=()=>{
  if(s!==token)return;
  doing=false;showExample();line();settleOrder();snapshot();checkReserve()
 };
 if(!outer.spill(bag.items,where.x,where.y,goal,done)){
  for(const id of bag.items)if(!outer.get(id))outer.add(id);
  done()
 }
 snapshot()
}

// Never gate a playable board on a portrait or background.
let retryLevel=null,loadStage='';
function decorative(selector,url,fallback){
 const img=$(selector);
 img.style.opacity='';
 img.onerror=()=>{
  img.onerror=()=>{img.onerror=null;img.style.opacity='0'};
  img.src=art(fallback)
 };
 img.src=url
}
async function assets(st,ids){
 const guests=orders(st);
 const bar=$('#loading i');bar.style.width='4%';
 loadStage='modelos';
 await Volume.batch([...new Set(ids.concat(guests.map(j=>j[1]),st.bag?.items||[],st.depot?.flatMap(b=>b.opened?[]:b.items.concat(b.bagId??[]))||[]))],p=>bar.style.width=(5+26*p)+'%');
 bar.style.width='32%';
}
function currentScene(){
 decorative('#backdrop',art(scenePhoto(s)),'poster');$('#where').textContent=destination(s);
 $('#shift').textContent=trial?'Teste · Fase '+(1+s.l):isBook(s)?'História '+(s.story+1)+' de 6':'Fase '+(1+s.l)+' · '+shifts[s.l];
 game.className='screen '+allScenes[city(s)]+(s.mode?' timed '+s.mode:'');styleCounter();setHand(handMode)
}
async function openLevel(l,resume=false,special=null){
 if(pending||l<0||l>8||(!special&&!unlocked(l)))return;
 const prior=special||(resume?data.active:newState(l));if(!prior)return;
 // Plan a fresh copy. A failed load or lite-mode retry must never modify
 // the bookmark or reuse half-distributed contents in the next attempt.
 const st=moveToCounter(JSON.parse(JSON.stringify(prior)));
 stopClock();needsPause=false;clearTimeout(autoTimer);pending=true;hide();resetBoard();Faces.stop();Scenery.stop();Som.scene(-1);toast('');$('#badge').hidden=true;load.hidden=false;
 retryLevel=()=>openLevel(l,resume,special);
 try{
 loadStage='pedido';
 const plan=startingIds(st);
 const {ids,need}=layOut(st,plan.ids,plan.need);
 if(st.objects){
  // Rebuild only missing requests. Never duplicate a stored or locked item.
  const live=new Set([...ids,...st.tray,...(st.bag?.items||[]),
   ...(st.depot||[]).flatMap(b=>b.opened?[]:b.items)]);
  for(const id of [...orders(st).slice(st.i).map(o=>o[1]),st.bag?.id,st.depot?.[1]?.key,st.lock?.key,st.lock?.chest]){
   if(itemId(id)&&id!==st.lock?.gift&&!live.has(id)){ids.push(id);live.add(id)}
  }
 }
 await assets(st,[...ids,...(st.objects||[]).map(row=>row[0]),...st.tray]);
 loadStage='mesa';s=st;const restoreBag=!!s.inBag;s.inBag=false;home.hidden=true;game.hidden=false;currentScene();mountDepot();outer.caseId=s.bag?.id??-1;heap.start(l,ids,need,s.seed,s.objects,true);
 if(starter(s)&&(!s.objects||prior.bag)){
  heap.welcome(orders(s).slice(s.i).map(row=>row[1]).concat(s.depot?.[1]?.key??[]));
 }
 await heap.prepare(p=>$('#loading i').style.width=(32+68*p)+'%');
 loadStage='cliente';scale(1);if(restoreBag)unpack(true);renderOrder(true);pending=false;doing=false;snapshot();beginClock();
 try{Som.scene(city(s));Scenery.show(city(s),scenePhoto(s)==='last')}catch(e){console.warn(e)}settleOrder();
 loadStage='abertura';load.hidden=true;go(game,[{opacity:.25},{opacity:1}],320);sound('page');
 if(data.help&&!l&&!s.mode)show('guide');
 else if(!resume)arrival();
 resumeOrPause();
 retryLevel=null;
 }catch(err){console.error(loadStage,err);stopClock();pending=false;doing=false;
 if(!outer.lite&&['mesa','cliente','modelos'].includes(loadStage)){
  outer.lite=pocket.lite=true;outer.units=[];pocket.units=[];thumbs.clear();
  load.hidden=true;game.hidden=true;home.hidden=false;s=null;
  return retryLevel()
 }
 load.hidden=true;game.hidden=true;home.hidden=false;s=null;menuHome();show('loadError')}
}
function renderOrder(entry=false){
 const req=job();if(!req)return;
 const [face,,txt]=req;$('#name').textContent=NAMES[face];decorative('#face',avatar(face),'cat');try{Faces.show(face)}catch(e){console.warn(e)}$('#clue').textContent=txt;
 customer.classList.remove('good','over');showExample();
 if(!pending&&starter(s)&&depotGoal()<0&&!alreadyHinted()&&!s.tray.includes(req[1]))
  heap.easeBuried(req[1]);
 if(entry)go(customer,[{opacity:0,transform:'translate(-25%,4%)'},{opacity:1,transform:'translate(1%,0)',offset:.78},{transform:'none'}],465,'ease-out');
 count();drawSlots();setHint();line();drawQueue();drawPowers();checkReserve()
}
function count(){
 $('#count').textContent=s.i+'/'+size();$('.tally').setAttribute('aria-label',s.i+' de '+size()+' clientes atendidos');
 $('#progress').innerHTML=orders(s).map((_,i)=>'<i class="'+(i<s.i?'ok':'')+'"></i>').join('')
}
function drawSlots(){
 slots.replaceChildren();
 const n=seats();
 for(let i=0;i<n;i++){
 const id=s.tray[i],b=el('button','slot',slots);b.disabled=id===undefined;
 if(!b.disabled){
 b.dataset.stash=id;b.innerHTML='<img src="'+obj(id)+'" alt="">';b.setAttribute('aria-label','Reserva, '+LABELS[id]);
 if(id===targetHint)b.classList.add('focus');
 b.onclick=()=>takeBack(id,b)
 }else b.setAttribute('aria-label','Vaga livre')
 }
 $('#shelfTitle').textContent='Reserva · '+s.tray.length+'/'+n
}
function clearUI(){
 ghost?.remove();ghost=null;$('#glass')?.remove();
 customer.classList.remove('over');slots.classList.remove('over')
}
function scale(v){$('#zoom').classList.toggle('active',v>1.01);$('#zoom b').textContent=v>1.01?'Reduzir':'Lupa'}
function unmark(){targetHint=null;heap.focus=-1;$('.slot.focus')?.classList.remove('focus')}
function canPlay(){return !pending&&!heap.isMixing()&&!doing&&!menu&&!game.hidden&&!!s&&!!job()}
function focusStep(){
 if(!canPlay()||heap.grab)return;
 const id=job()[1];
 if(s.inBag&&!bagGoal()&&!s.tray.includes(id))leaveBag(true);
 const comp=s.depot?.[depotGoal()];
 if(comp){
  if(outer.zoom!==1)outer.camera(1);
  if(comp.key!=null)outer.pin(comp.key);
  toast(depotNote(comp)+'.',1750);sound('hint');return
 }
 if(s.tray.includes(id)){checkReserve();return}
 const key=s.lock?.gift===id?s.lock.key:null,inCase=bagGoal()&&!s.inBag,showId=inCase?s.bag.id:key??id;
 if(!alreadyHinted()){
  if(hintCosts())data.cash-=5;
  if(!starter(s)){s.hints++;s.combo=0}
  s.hintFor=s.i;if(s.mode)(s.hinted??=[]).push(id)
 }
 targetHint=showId;
 if(s.tray.includes(showId)){drawSlots();toast('Olhe na reserva!')}
 else{
 heap.pin(showId);
 if(s.inBag)line('Toque no objeto iluminado.');
 toast(inCase?'Abra a '+bagName()+' e procure dentro.':key?'Toque na chave iluminada.':'Toque no objeto iluminado.',1750)
 }
 sound('hint');snapshot();setHint();drawPowers()
}
function alreadyHinted(){return s.mode?s.hinted?.includes(job()?.[1]):s.hintFor===s.i}
function hintCosts(){return depotGoal()<0&&!s.tray.includes(job()?.[1])&&!starter(s)&&data.cash>=5&&!alreadyHinted()}
function setHint(){$('#hint b').textContent=hintCosts()?'Dica · 5':starter(s)?'Dica grátis':'Dica'}
function reveal(id,origin){
 const lock=s.lock;if(!lock)return;
 if(id===lock.chest){wobble(customer);sound('miss');toast('Procure a chave '+(lock.key===23?'dourada.':'prateada.'));return}
 const chest=heap.get(lock.chest);if(!chest)return;
 let dest=heap.global(chest);unmark();heap.extract(lock.key);sound('key');doing=true;
 fly(id,origin,dest,true);burst(dest,17,86,210);
 setTimeout(()=>{
 heap.extract(lock.chest);
 const gift=heap.add(lock.gift,chest.x/heap.w,chest.y/heap.h);
 s.lock=null;sound('unlock');doing=false;showExample();
 if(job()?.[1]===gift.id&&(s.l===2||alreadyHinted()))heap.pin(gift.id);
 toast('Baú aberto!');line();snapshot();checkReserve()
 },390)
}
// The tray is checked again after a drag, pause or transition. Only a
// customer currently at the counter can claim a reserved object.
let autoTimer=0,needsPause=false;
function checkReserve(){
 clearTimeout(autoTimer);
 if(!s||!job()||menu||offscreen()||game.hidden||doing||pending)return;
 const idx=s.tray.findIndex(id=>claimant(id)>=0);
 if(idx===-1)return;
 const id=s.tray[idx],token=s,i=s.i;
 const b=slots.children[idx];if(!b)return;
 b.classList.add('ready');
 autoTimer=setTimeout(()=>{
  if(s!==token||s.i!==i||menu||offscreen()||!s.tray.includes(id)||claimant(id)<0)return;
  if(!canPlay()||heap.grab||heap.pointers.size){checkReserve();return}
  const slot=slots.children[s.tray.indexOf(id)];
  if(slot){sound('auto');deliver(id,center(slot),true)}
 },reduced?280:700)
}
function resumeOrPause(){
 if(needsPause&&s?.mode&&!pending&&!doing&&!menu&&job()){
  needsPause=false;show('pause')
 }else checkReserve()
}
function rewardFlight(p){
 const token=s,delay=reduced?40:370;
 setTimeout(()=>{if(s===token&&!offscreen())sound('sparkle')},delay);
 if(reduced)return;
 const badge=$('.tally'),to=center(badge);
 const count=Math.min(3,s.combo);
 for(let k=0;k<count;k++){
  const star=el('i','fx rewardStar',$('#sparks'));star.innerHTML=icon('star');
  star.style.left=p.x+'px';star.style.top=p.y+'px';
  const pos=(t,hop,scale)=>'translate(-50%,-50%) translate('+(t*(to.x-p.x))+'px,'+(t*(to.y-p.y)-hop)+'px) scale('+scale+') rotate('+(t*170-45)+'deg)';
  go(star,[{transform:pos(0,0,.3),opacity:0},{transform:pos(.13,27,1.19),opacity:1,offset:.21},
   {transform:pos(.52,Math.min(44,p.y*.3)+k*8,.84),offset:.59},{transform:pos(1,0,.36),opacity:.82}],433,'ease-in-out',delay+55*k).onfinish=()=>{
    star.remove();if(k!==count-1||s!==token)return;
    go(badge,[{scale:1},{scale:1.11},{scale:1}],213);burst(to,7,32)
   }
 }
}

function takeBack(id,b){
 if(!canPlay()||heap.grab)return;
 if(claimant(id)>=0){deliver(id,center(b));return}
 const src=center(b);unmark();s.tray.splice(s.tray.indexOf(id),1);
 if(heap.zoom>1)heap.camera(1);
 const u=heap.add(id,.23+Math.random()*.54,.69+Math.random()*.16);
 fly(id,src,heap.global(u));drawSlots();line();snapshot();checkReserve();sound('undo')
}
function stash(u,from){
 if(u.id===s.depot?.[1]?.key){toast('Use a chave na bagagem da esteira.');return}
 if(s.lock&&[s.lock.key,s.lock.chest].includes(u.id)){toast('Deixe a chave e o baú na sala.');return}
 if(s.bag?.id===u.id){toast('Toque para abrir a '+bagName()+'.');return}
 if(s.tray.length>=seats()){toast('Reserva cheia. Toque numa peça para tirá-la.');wobble(slots);sound('full');return}
 heap.extract(u.id);s.tray.push(u.id);drawSlots();fly(u.id,from,center(slots.children[s.tray.length-1]));line();snapshot();checkReserve()
}
function deliver(id,p,automatic=false){
 if(!canPlay())return;
 if(s.depot?.[1]?.key===id){openDepot(1,p);return}
 if(s.bag?.id===id){unpack();return}
 if(s.lock&&[s.lock.chest,s.lock.key].includes(id)){reveal(id,p);return}
 const which=claimant(id);
 if(which>0)choose(which);
 const req=job();
 if(which<0){
  s.errors++;s.combo=0;drawPowers();wobble(customer);sound('miss');
  const n=['Ainda não é esse. Veja os detalhes.','Esse pertence a outra pessoa.','Arraste para afastar os objetos.'];
  toast(n[(s.errors-1)%n.length],1550);snapshot();return
 }
 clearTimeout(autoTimer);doing=true;toast('');unmark();
 if(s.tray.includes(id)){s.tray.splice(s.tray.indexOf(id),1);drawSlots()}else heap.extract(id);
 s.combo=(s.combo||0)+1;s.best=Math.max(s.best||0,s.combo);
 if(s.combo>1)s.bonus=(s.bonus||0)+1;
 Som.fx('found',s.combo);const dest=center($('#face'));fly(id,p,dest,true);burst(dest,12,64,240);rewardFlight(dest);
 s.i++;count();recordPocket();snapshot();customer.classList.add('good');Faces.happy();
 const thanks=/obrigad|valeu|agradeço/i.test(req[3])?'✓':['Obrigada!','Valeu!','Obrigada!','Obrigada!','Valeu!','Obrigada!','Obrigado!','Valeu!','Obrigado!'][req[0]];
 $('#sample').hidden=true;$('#stepCue').hidden=true;
 $('#clue').textContent=req[3];$('#name').textContent=NAMES[req[0]]+(thanks==='✓'?'  ':' · ')+thanks;
 const stamp=$('#badge');stamp.textContent=automatic?(s.combo>1?'Da reserva!  ·  +1 moeda':'Da reserva!'):s.combo>1?'Combo ×'+s.combo+'  ·  +1 moeda':'Entregue!';stamp.hidden=false;
 go(stamp,[{opacity:0,scale:1.9},{opacity:1,scale:.92,offset:.69},{opacity:1,scale:1}],244);
 line('Entrega confirmada.');const last=s.i===size();
 if(last)bankVictory();
 setTimeout(()=>{
 stamp.hidden=true;
 if(last){endGame();return}
 doing=false;settleOrder();renderOrder(true);resumeOrPause()
 },reduced?325:s.mode?800:isBook(s)?1450:1010)
}
let won=0,earn=0;
function bankVictory(){
 stopClock();
 won=1+Number(!s.hints)+Number(s.errors<=2);earn=10+won*5+(s.bonus||0);finishCareer();
 if(isBook(s)){
  data.bookStars[s.story]=Math.max(won,data.bookStars[s.story]);delete data.books[s.story];
  data.cash+=earn;save();return
 }
 if(s.mode==='daily'){data.cash+=earn;save();return}
 if(s.mode){
  const rec=data[s.mode];
  rec.level=Math.max(rec.level,s.step);rec.combo=Math.max(rec.combo,s.best||0);
  rec.stars[s.step-1]=Math.max(rec.stars[s.step-1]||0,won);
  data.cash+=earn;save();return
 }
 data.stars[s.l]=Math.max(won,data.stars[s.l]);data.cash+=earn;data.active=null;save()
}
function endGame(){
 sound(s.l>=6?'depart':'star');
 Scenery.stop();Som.scene(-1);const board=heap.c;
 go(board,[{opacity:1},{opacity:.12,translate:'0 12%'},{opacity:0,translate:'0 30%'}],550);
 burst({x:innerWidth/2,y:innerHeight*.48},30,Math.min(innerWidth*.44,330),160);
 setTimeout(()=>{sound(summary.up?'promotion':isBook(s)?'medal':'win');doing=false;show('won');window.SidekinAds?.fimDeFase()},498)
}
// Timed shifts never replace the player's saved campaign.
const lastShift=120;
const modeName=m=>m==='daily'?'Desafio diário':m==='rush'?'Horário de pico':'Última chamada';
const powers={
 magnet:['Ímã','Traz o pedido para o topo'],
 ice:['Congelar','Para o tempo por 15 s'],
 mix:['Misturar','Espalha a pilha de novo']
};
const fmt=secs=>String(Math.floor(Math.ceil(secs)/60)).padStart(2,'0')+':'+String(Math.ceil(secs)%60).padStart(2,'0');
const ticket=(mode,step)=>{
 const rush=mode==='rush',seed=(376703*step+2753+(rush?12742883:0))>>>0,rand=rng(seed);
 const l=(step-1)%3*3+Math.min(2,Math.floor((step-1)/6));
 const n=Math.min(9,(rush?7:5)+Math.floor((step-1)/(rush?32:24)));
 const guests=shuffled(EXTRAS.concat(JOBS.slice(group(l)*3,group(l)*3+3).flat()),rand);
 const list=[];
 for(const g of guests){
  if(list.some(o=>o[0]===g[0]))continue;
  list.push(g);
  if(list.length===n)break
 }
 const time=Math.round((rush?143:127)+(n-(rush?7:5))*9-(step-1)*.73);
 return {l,mode,step,orders:list,time,left:time,seed,lock:null,ice:0,i:0,errors:0,hints:0,tray:[],objects:null,spent:[],combo:0}
};
let draft,chosen=['magnet','ice'],clock=0,lastTick=0,watching=false;
function modeList(){
 return header('Desafios','Balcão expresso')+
 '<button class="dailyTicket" data-op="daily"><img src="'+art(scenePhoto(dailyRound()))+'" alt=""><b>Desafio diário</b><span>'+(data.day===today()?'Concluído · Jogar outra vez':'Bônus de 30 moedas')+'</span>'+icon('coin')+'</button>'+
 ['express','rush'].map((m,i)=>{
 const r=data[m],step=Math.min(lastShift,r.level+1);
 const img=i?'<div class="twins"><img src="'+avatar(4)+'"><img src="'+avatar(5)+'"></div>':'<img alt="" src="'+obj(118)+'">';
 return '<button class="ticket '+m+'" data-op="'+m+'">'+img+'<span><b>'+modeName(m)+'</b><span>'+
 (i?'Três pedidos de uma vez. Entregue em qualquer ordem.':'Um cliente por vez. Encontre tudo antes do embarque.')+
 '</span><small>'+(r.level===lastShift?'Concluído':'Fase '+step+' de '+lastShift)+(r.combo?' · Combo ×'+r.combo:'')+'</small></span></button>'
 }).join('')+'<div class="footnote">Sua campanha fica salva.</div>'
}
function setupView(){
 const t=draft;
 return header(modeName(t.mode),t.mode==='daily'?'Missão de hoje':'Desafio '+t.step+' de '+lastShift)+
 '<div class="pass"><img src="'+art(scenePhoto(t))+'" alt=""><div>'+destination(t)+'<br><strong>'+fmt(t.time)+' · '+orders(t).length+' pedidos</strong></div></div>'+
 '<p class="brief">'+(t.mode==='rush'?'Toque nos pedidos para ler as pistas. Entregue em qualquer ordem.':t.mode==='daily'?(data.day===t.day?'Bônus de hoje recebido. Jogue de novo por diversão.':'Conclua os seis pedidos para ganhar 30 moedas extras.'):'Encontre os objetos antes que acabe o tempo.')+'</p>'+
 '<div class="pickTitle">Escolha até 2 poderes</div>'+
 '<div class="powerList">'+Object.entries(powers).map(([k,p])=>'<button data-op="equip-'+k+'" aria-pressed="'+chosen.includes(k)+'">'+icon(k)+'<span><b>'+p[0]+'</b>'+p[1]+'</span><i></i></button>').join('')+'</div>'+
 action('startTimed','Começar',true)+action('modes','Outros desafios')
}
function expiredView(){
 return header('Tempo esgotado',modeName(s.mode)+(s.mode==='daily'?'':' · '+s.step))+
 '<div class="stat">'+Math.floor(100*s.i/size())+'%</div><p>'+s.i+' de '+size()+' pedidos entregues</p>'+
 (!s.extended?action('extra','Ganhar 25 segundos'+(window.SidekinAds?.premiado()?' · ver vídeo':''),true).replace('class="action','class="action'+(window.SidekinAds?.premiado()?' video':'')):'')+action('again','Tentar de novo',s.extended)+action('home','Menu principal')
}
function winView(){
 if(s.mode==='daily')return header('Missão concluída!',destination(s))+'<div class="stars">'+stars(won)+'</div><div class="prize">'+icon('coin')+' +'+earn+'</div>'+rewards()+'<p>Amanhã tem outro desafio!</p>'+action('home','Menu principal',true);
 const last=s.step===lastShift;
 return header(last?'Rota completa!':'Embarque a tempo!',modeName(s.mode)+(s.mode==='daily'?'':' · '+s.step))+
 '<div class="stars">'+stars(won)+'</div><div class="prize">'+icon('coin')+' +'+earn+'</div>'+
 rewards()+'<p>'+size()+' entregas · Sobraram '+Math.ceil(s.left)+' s<br>Melhor combo ×'+s.best+' · '+s.errors+' '+(s.errors===1?'engano':'enganos')+'</p>'+
 (last?'<p>Você concluiu os '+lastShift+' desafios desta rota!</p>':action('nextTimed','Próximo desafio',true))+
 action('again','Jogar novamente')+action('home','Menu principal',last)
}
function startTimed(st){
 st.powers=chosen.slice();openLevel(st.l,false,st)
}
function replay(){
 resumeTimed()
}
function stopClock(){clearInterval(clock);clock=0}
function timeLabel(){
 const frozen=s.ice>0;
 const time=frozen?'Gelo · '+Math.ceil(s.ice)+' s':fmt(s.left);
 if($('#where').textContent!==time)$('#where').textContent=time;
 $('.location').classList.toggle('ice',frozen);
 $('.location').classList.toggle('urgent',!frozen&&s.left<=15)
}
function tick(t=performance.now()){
 const dt=Math.max(0,(t-lastTick)/1000);lastTick=t;
 if(!s?.mode||pending||game.hidden||menu||doing||offscreen()||s.i===size())return;
 const use=Math.min(dt,s.ice);
 s.ice-=use;s.left=Math.max(0,s.left-(dt-use));
 timeLabel();
 if(s.left<=0){
  stopClock();toast('');unmark();sound('page');show('expired')
 }
}
function beginClock(){
 stopClock();
 if(!s.mode){$('.location').classList.remove('ice','urgent');return}
 $('#shift').textContent=modeName(s.mode)+(s.mode==='daily'?'':' · '+s.step);
 lastTick=performance.now();timeLabel();clock=setInterval(tick,100)
}
function activeRequests(){
 return orders(s).slice(s.i,s.i+(s.mode==='rush'?3:1))
}
function claimant(id){return activeRequests().findIndex(row=>row[1]===id)}
function choose(index){
 if(!canPlay()||!activeRequests()[index])return;
 if(index>0){
  const a=s.orders,j=s.i+index;
  [a[s.i],a[j]]=[a[j],a[s.i]];
  unmark();toast('');heap.paint();renderOrder(false)
 }
}
function drawQueue(){
 const fila=$('#fila');fila.hidden=s.mode!=='rush';
 if(fila.hidden)return;
 fila.innerHTML=activeRequests().map(([person,id],i)=>
 '<button data-op="queue-'+i+'" aria-pressed="'+(!i)+'" aria-label="'+NAMES[person]+', '+LABELS[id]+'"><img alt="" src="'+avatar(person)+'"><span>'+LABELS[id]+'</span></button>').join('')
}
function drawPowers(){
 const row=$('#powers');row.hidden=!s.mode;
 if(row.hidden)return;
 row.innerHTML=s.powers.map(k=>'<button data-op="use-'+k+'" '+(s.spent.includes(k)?'disabled':'')+'>'+icon(k)+powers[k][0]+'</button>').join('')+'<span>Combo ×'+(s.combo||0)+'</span>'
}
function usePower(key){
 if(!canPlay()||!s.mode||!s.powers.includes(key)||s.spent.includes(key)||heap.grab)return;
 const id=job()[1];
 switch(key){
 case 'ice':lastTick=performance.now();s.ice=15;timeLabel();sound('key');toast('Tempo congelado por 15 segundos.');break;
 case 'magnet':{
  if(s.tray.includes(id)){targetHint=id;drawSlots();toast('O objeto está na reserva!');return}
  const item=heap.get(id);if(!item)return;
  unmark();heap.pin(id);
  const px=heap.w*.5,py=heap.h*.47;
  item.vx=(px-item.x)*4;item.vy=(py-item.y)*4;item.vz=item.d*1.75;
  sound('unlock');toast('O ímã encontrou o pedido!',1450);break
 }
 case 'mix':
  unmark();heap.camera(1);
  if(!heap.shuffle())return;
  sound('page');toast('Pilha misturada!',1100);break;
 default:return
 }
 s.spent.push(key);drawPowers()
}
function modeAction(k){
 if(k==='rush'||k==='express'){
  draft=ticket(k,Math.min(lastShift,data[k].level+1));
  chosen=['magnet','ice'];show('setup')
 }else if(k==='nextTimed'){
  draft=ticket(s.mode,s.step+1);chosen=s.powers.slice();show('setup')
 }else if(k==='startTimed')startTimed(draft);
 else if(k==='extra'){
  if(menu==='expired'&&!s.extended&&!watching){
   const grant=()=>{if(menu==='expired'&&s&&!s.extended){s.left=25;s.extended=true;hide();beginClock();sound('key')}};
   const ads=window.SidekinAds;
   if(ads?.premiado()){watching=true;ads.verPremiado().then(ok=>{watching=false;if(ok)grant()})}else grant()
  }
 }else if(k.startsWith('equip-')){
  const value=k.slice(6);
  if(chosen.includes(value))chosen=chosen.filter(x=>x!==value);
  else{if(chosen.length>1)chosen.shift();chosen.push(value)}
  const scroll=panel.scrollTop;show('setup');panel.scrollTop=scroll
 }else if(k.startsWith('use-'))usePower(k.slice(4));
 else if(k.startsWith('queue-'))choose(+k.slice(6));
 else return false;
 return true
}

function roomHit(board,pt){
 if(board!==outer||!s?.depot||!canPlay())return -1;
 let i=Fixtures.hit(pt.x/board.w,pt.y/board.h,!!s.depot[3]);
 if(i===0||i===3){
  const other=3-i;
  if(s.depot[i]?.opened&&s.depot[other]&&!s.depot[other].opened)i=other
 }
 return s.depot[i]&&!s.depot[i].opened?i:-1
}
function roomGesture(board,pt,dx=0,dy=0){
 const i=roomHit(board,pt);
 if(i<0)return;
 if((dx||dy)&&(board.zoom>1.01||dy<7))return;
 openDepot(i)
}
const inputApi={
 openCentre(){
  if(!starter(s))return -1;
  const id=job()?.[1];return id===31||id===61?id:-1
 },
 hand:()=>handMode,
 fixture:(board,pt)=>roomHit(board,pt)>=0,
 obstacles(board){return !board.inner&&s?.depot?Fixtures.obstacles():[]},
 camera(board){
  if(!board.inner&&s?.depot)depot.style.transform='translate('+board.panX+'px,'+board.panY+'px) scale('+board.zoom+')'
 },
 emptyTap:roomGesture,emptyDrag:roomGesture,
 pull(board,pt,dy){
  if(reduced||board.zoom!==1)return;
  const i=roomHit(board,pt);
  if(i>=0&&['drawer','lower'].includes(s.depot[i].kind))
   Fixtures.pull?.(depot,i,cap(dy/(board.h*.09),0,1))
 },
 endPull(){Fixtures.endPull?.(depot)},
 canPlay,scale,dirty:snapshot,
 track(x,y,active){Faces.track?.(x,y,active)},
 spillSound(i,u,speed,under){collision(u,speed,under)},
 settleSound:collision,
 clear:clearUI,
 select(){toast('')},
 inspect(u,p){
  const z=el('div','',document.body);z.id='glass';
  const cv=el('canvas','',z),side=320;cv.width=cv.height=side;
  el('div','',z).textContent=LABELS[u.id];
  const st=performance.now();let then=-100,view=null;
  function turn(t){
   if(!z.isConnected)return;
   if(t-then>43){
    const angle=reduced?-.2:Math.sin(.0025*(t-st)-.32)*.87;
    const ctx=cv.getContext('2d');ctx.clearRect(0,0,side,side);
    view=Volume.tile(u.id,-.26,angle,0,side,true,false,view);ctx.drawImage(view.canvas,0,0);then=t
   }
   if(!reduced)requestAnimationFrame(turn)
  }
  turn(st);
  z.style.left=cap(p.x-z.offsetWidth/2,8,innerWidth-z.offsetWidth-8)+'px';
  z.style.top=Math.max(6,p.y-z.offsetHeight-Math.min(p.w*.49,64))+'px';sound('inspect')
 },
 lift(u,p,inspected){
  ghost=el('canvas','dragging',document.body);ghost.width=ghost.height=186;ghost.last=-100;
  ghost.style.width=ghost.style.height=cap(p.w*1.17,59,Math.min(innerHeight*.31,innerWidth*.33))*Volume.spread+'px';if(!inspected)sound('pick')
 },
 drag(u,p,x,y){
  if(!ghost)return;const top=heap.c.getBoundingClientRect().top,low=$('footer').getBoundingClientRect().top;
  const side=!!s.depot&&x<outer.c.getBoundingClientRect().left;
  const outside=side||y<top||y>=low;
  // Inside the room the pile renderer owns the held mesh. Only switch
  // to the overlay when the hand crosses into the desk or customer.
  ghost.hidden=!!heap.blocks.length&&!outside;
  ghost.style.left=(outside?x:p.x)+'px';ghost.style.top=(outside?y:p.y)+'px';
  ghost.style.rotate=(u.a*.58)+'rad';
  if(!ghost.hidden&&performance.now()-ghost.last>25){
   const c=ghost.getContext('2d');c.clearRect(0,0,186,186);
   ghost.mesh=Volume.tile(u.id,u.rx,u.ry,u.a*.58,186,false,false,ghost.mesh);
   c.drawImage(ghost.mesh.canvas,0,0);
   ghost.last=performance.now()
  }
  customer.classList.toggle('over',y<top-9||side&&y<low);slots.classList.toggle('over',y>=low+5)
 },
 thrown(){
  if(trial&&tryThrow){tryThrow=false;line()}
 },
 destination(x,y){
  const top=heap.c.getBoundingClientRect().top,low=$('footer').getBoundingClientRect().top;
  if(y<top-9||(s.depot&&x<outer.c.getBoundingClientRect().left-5&&y<low))return 'customer';
  if(y>low+5)return 'reserve';
  return ''
 },
 drop(u,x,y,p){
  const target=this.destination(x,y);
  if(target==='customer')deliver(u.id,{x,y,w:p.w});
  else if(target==='reserve')stash(u,{x,y,w:p.w});
  else snapshot()
 },
 tap(u,p){deliver(u.id,p)}
};
const outer=new Pile($('#heap'),inputApi),pocket=new Pile($('#pocket'),inputApi);
pocket.inner=true;
let heap=outer;
const action=(key,txt,main=false)=>'<button class="action'+(main?' main':'')+'" data-op="'+key+'">'+txt+'</button>';
const header=(title,kicker='Achados &amp; Perdidos')=>'<div class="kicker">'+kicker+'</div><h2 id="heading">'+title+'</h2>';
const testNext=()=>action('testNext','Testar '+place((s.l+3)%9));
const opt=(key,txt,on)=>'<button data-op="'+key+'" class="option '+(on?'on':'')+'" aria-pressed="'+on+'">'+txt+'</button>';
const stars=n=>[1,2,3].map(i=>icon('star').replace('<svg','<svg class="'+(i>n?'dim':'')+'"')).join('');
const close='<button class="round close" aria-label="Fechar" data-op="close">'+icon('x')+'</button>';
const customerImg=n=>'<img class="mini" src="'+avatar(n)+'" alt="">';
function mapView(){
 let html=header('Mapa de viagem',starSum()+' de 27 estrelas')+'<div class="list">';
 for(let i=0;i<3;i++){
 html+='<div class="route"><img alt="" src="'+art(scenes[i])+'"><h3>'+areas[i]+'</h3>';
 for(let j=0;j<3;j++){
 let n=i*3+j,now=data.active?.l===n||(!data.active&&data.stars.findIndex(q=>!q)===n);
 html+='<button class="'+(now?'now':'')+'" aria-label="Fase '+(n+1)+' · '+place(n)+'" data-op="level'+n+'" '+(unlocked(n)?'':'disabled')+'>'+(unlocked(n)?(n+1):icon('lock'))+'<span>'+stars(data.stars[n])+'</span></button>'
 }
 html+='</div>'
 }
 return html+'</div>'
}
// Idioma, "remover anúncios" e Sair (só aparecem dentro do app; ver sidekin-host.js).
function studioRows(view){
 const lang=window.SK_I18N,extra=window.SidekinExtras;let html='';
 if(view==='settings'&&lang)html+='<button class="action" data-sk-lang-open>Idioma<span data-sk-keep> · '+lang.name+'</span></button>';
 if(extra?.canBuy())html+='<button class="action" data-sk-extra="ads"><span data-sk-label>Remover anúncios</span></button>';
 if(view==='settings'&&extra?.canExit()&&window.SidekinStoreNative)html+='<button class="action" data-sk-extra="exit">Sair do jogo</button>';
 return html
}
function hide(){
 Som.pauseScene?.(false);outer.pausePaint(offscreen());pocket.pausePaint(offscreen());
 if(s?.mode)lastTick=performance.now();
 veil.hidden=true;menu='';panel.replaceChildren();home.inert=game.inert=false;
 if(!game.hidden&&s){setHint();checkReserve()}
}
let queued=null,backMenu='';
function show(view){
 const prev=menu;if(['map','how','settings'].includes(view)&&!['music','sound','feedback','settings'].includes(prev))backMenu=prev;
 menu=view;heap.cancel();home.inert=game.inert=true;Som.pauseScene?.(true);outer.pausePaint(true);pocket.pausePaint(true);
 let body='',dismiss=true;
 switch(view){
 case 'stories':body=stories();break;
 case 'letter':body=letter();break;
 case 'career':body=career();break;
 case 'album':body=collection();break;
 case 'memory':body=memoryView();break;
 case 'guide':
 case 'how':{
 const first=view==='guide';
 body=header(first?'Seu primeiro turno':'Como jogar',first?'Bem-vindo ao balcão':'Achados &amp; Perdidos')+
 '<ul class="how">'+[
 ['<img src="'+avatar(0)+'" alt="">','<b>Leia o pedido.</b> Veja a foto e compare os detalhes.'],
 ['<img src="'+obj(0)+'" alt="">','<b>Toque para entregar.</b> Deslize a partir de um espaço livre para abrir caminho na pilha.'],
 ['<span class="helpIcon">'+icon('hand')+'</span>','<b>Ative a Mão</b> e deslize para afastar vários objetos. Para pegar um só, segure até vê-lo de perto ou desligue a Mão.'],
 ['<img src="'+obj(72)+'" alt="">','<b>Deslize e solte para lançar.</b> Quanto mais rápido, mais longe vai. Pare o dedo antes de soltar para deixar a peça no lugar.'],
 ['<img src="'+obj(8)+'" alt="">','<b>Explore a sala.</b> Puxe a gaveta ou toque na bagagem da esteira e no carrinho.'],
 ['<img src="'+obj(13)+'" alt="">','<b>Arraste até a reserva.</b> Quando o dono chegar, a entrega é automática.'],
 ...(first?[
 ['<span class="helpIcon">'+icon('bulb')+'</span>','<b>Precisa de ajuda?</b> Nas fases 1 e 2, a dica é grátis e mantém suas estrelas e seu combo.']
 ]:[
 ['<img src="'+obj(26)+'" alt="">','<b>Vasculhe a bagagem.</b> Na fase 4 e nas histórias, procure dentro dela ou toque em “Despejar”.'],
 ['<span class="helpIcon">'+icon('zoom')+'</span>','<b>Segure a peça</b> para ver de perto. Use a lupa ou dois dedos para ampliar a cena.'],
 ['<img src="'+obj(23)+'" alt="">','<b>Chave dourada ou prateada?</b> Toque na chave da cor do cadeado para abrir a bagagem ou o baú.'],
 ['<span class="helpIcon">'+icon('bulb')+'</span>','<b>Dicas grátis nas fases 1 e 2.</b> Depois, a dica custa 5 moedas por pedido. Se faltar saldo, ela é grátis.'],
 ['<img src="'+obj(118)+'" alt="">','<b>Desafios.</b> Ative até dois poderes por partida. No horário de pico, toque em cada pedido para ler a pista.'],
 ['<span class="helpIcon">'+icon('book')+'</span>','<b>Complete as histórias.</b> Cada capítulo rende uma lembrança. Toque no seu cargo no menu para ver o álbum e personalizar o balcão.'],
 ['<span class="helpIcon">'+icon('star')+'</span>','<b>Ganhe estrelas</b> por concluir o turno, errar no máximo duas vezes e jogar sem dicas. Acertos seguidos rendem moedas extras.']
 ])].map(([a,b])=>'<li>'+a+'<span>'+b+'</span></li>').join('')+'</ul>'+action('close',first?'Atender a Lia':'Entendi',true);dismiss=!first;break
 }
 case 'privacy':
 body=header('Privacidade','Sidekin Labs')+
 '<div class="privacyText"><p>Achados &amp; Perdidos é um jogo da Sidekin Labs. O progresso, as moedas e as preferências ficam guardados só neste aparelho, até você limpar os dados do aplicativo ou desinstalá-lo. O jogo não pede cadastro.</p><p>O jogo é gratuito e exibe anúncios do Google AdMob. Para mostrar e medir os anúncios, o AdMob pode coletar identificadores do aparelho (como o ID de publicidade), localização aproximada, interações com anúncios e dados de diagnóstico. Onde a lei exige, o jogo pede o seu consentimento antes.</p><p>A compra opcional “Remover anúncios” é processada pelo Google Play. A Sidekin Labs não recebe os dados do seu cartão.</p><p>Dúvidas ou pedidos de exclusão: hello@sidekinpets.com. A política completa está em ricardollukas-boop.github.io/sidekinlabs/achados-e-perdidos/privacidade.html</p><p>Versão 1.1 · 20 de dezembro de 2026</p></div>'+action('close','Voltar',true);break;
 case 'settings':case 'pause':
 body=header(view==='pause'?'Pausa':'Configurações',view==='pause'?(s.mode?modeName(s.mode)+(s.mode==='daily'?'':' · '+s.step):isBook(s)?destination(s)+' · '+(s.story+1):place(s.l)+' · Fase '+(s.l+1)):'Sidekin Labs')+
 (view==='pause'?'<p>'+s.i+' de '+size()+' entregas · '+data.cash+' moedas</p>':'')+
 '<div class="options">'+opt('sound','Som',data.sound)+opt('music','Música',data.music)+(hasHaptics?opt('feedback','Vibração',data.feedback):'')+'</div>'+
 action('close',view==='pause'?'Continuar':'Voltar',true)+action('how','Como jogar')+(view==='settings'?action('privacy','Privacidade'):'')+studioRows(view)+
 (view==='pause'?(trial?testNext():'')+action('restart','Reiniciar fase')+action('home',trial?'Ir ao jogo completo':'Voltar ao menu'):'')+
 (document.fullscreenEnabled?'<div class="small"><button data-op="screen">'+(document.fullscreenElement?'Sair da tela cheia':'Tela cheia')+'</button></div>':'');break;
 case 'map':body=mapView();break;
 case 'request':
 body=(starter(s)?'<img class="mini" src="'+obj(job()[1])+'" alt="'+LABELS[job()[1]]+'">':customerImg(job()[0]))+header(NAMES[job()[0]],'Cliente '+(s.i+1)+' de '+size())+'<p class="posterText">'+job()[2]+'</p>'+(depotGoal()>=0?'<p><b>'+depotNote(s.depot[depotGoal()])+'.</b></p>':'')+(bagGoal()&&!s.inBag?'<div class="caseGuide"><img alt="" src="'+obj(s.bag.id)+'"><span>Procure dentro da '+bagName()+'.</span></div>':'')+action('close','Voltar ao balcão',true)+action('hint',icon('bulb')+' Ver dica'+(hintCosts()?' · 5 moedas':''));break;
 case 'restart':
 case 'switch':
 body=header(view==='restart'?'Reiniciar a fase?':'Mudar de fase?')+'<p>O atendimento em andamento será perdido. As estrelas e moedas já conquistadas ficam com você.</p>'+action('confirm','Confirmar',true)+action('close','Cancelar');break;
 case 'modes':body=modeList();break;
 case 'setup':body=setupView();break;
 case 'expired':body=expiredView();dismiss=false;break;
 case 'won':{
 if(trial){
  body=header('Tudo devolvido!',destination(s)+' · Teste da sala')+'<div class="stars">'+stars(won)+'</div><p>Você atendeu todos os clientes. Sua partida principal continua salva.</p>'+action('again','Testar de novo',true)+testNext()+action('home','Ir ao jogo completo');
  dismiss=false;break
 }
 if(isBook(s)||s.mode){body=isBook(s)?bookWon():winView();dismiss=false;break}
 const last=s.l===8,change=s.l%3===2&&!last;
 body=(last?'<img class="mini" src="'+art('cat')+'" alt="">':'')+header(last?'Fim da viagem!':'Turno concluído!',place(s.l)+' · Fase '+(s.l+1))+
 '<div class="stars">'+stars(won)+'</div><div class="prize">'+icon('coin')+' +'+earn+'</div>'+(s.best>1?'<div class="comboRec">Combo máximo ×'+s.best+' · Bônus de '+s.bonus+' '+(s.bonus>1?'moedas':'moeda')+'</div>':'')+
 rewards()+'<div class="goals">'+[[true,size()+' clientes atendidos'],[s.errors<=2,'Até dois enganos'],[s.hints===0,starter(s)?'Dicas livres no treino':'Sem usar dicas']].map(([ok,t])=>'<div>'+icon('star').replace('<svg','<svg class="'+(ok?'':'dim')+'"')+t+'</div>').join('')+'</div>'+
 (last?'<p>Os 63 pedidos foram resolvidos. Você conquistou '+starSum()+' de 27 estrelas!</p>':change?'<p>Novo destino liberado!<br><b>'+place(s.l+1)+'</b></p>':'')+
 (last?action('home','Voltar ao menu',true):action('next',change?'Ir para '+place(s.l+1).toLowerCase():'Próxima fase',true))+
 action('again','Jogar novamente')+(last?'':action('home','Menu principal'));
 dismiss=false;break
 }
 case 'loadError':body=header('Não foi possível abrir')+'<p>Falha ao preparar a fase ('+loadStage+').</p>'+action('retryLevel','Tentar novamente',true)+action('close','Voltar');break
 }
 panel.innerHTML=body+(dismiss?close:'');panel.scrollTop=0;veil.hidden=false;
 panel.querySelector('button:not(:disabled)')?.focus({preventScroll:true})
}
function exitView(){
 if(trial&&menu==='loadError'){op('home');return}
 if(menu==='privacy'){show('settings');return}
 if(menu==='won'||menu==='expired')return;
 if(menu==='letter'){show('stories');return}
 if(menu==='stories'&&s&&s.i===size()){show('won');return}
 if(menu==='album'){show('career');return}
 if(menu==='memory'){show('album');return}
 if(menu==='restart'){show('pause');return}
 if(menu==='setup'){show('modes');return}
 if(menu==='modes'&&!game.hidden&&s?.mode&&s.i===size()){show('won');return}
 if(menu==='guide'){data.help=false;save();line();hide();arrival();return}
 if(menu==='how'&&['pause','settings'].includes(backMenu)){show(backMenu);return}
 if(menu==='switch'){show('map');return}
 hide()
}
function op(key){
 if(!key||pending||doing)return;
 if(key.startsWith('depot-')){openDepot(Number(key.slice(6)));return}
 if(key==='pourPocket'){pourPocket();return}
 if(key!=='hint'&&!key.startsWith('use-'))sound('click');
 if(travelAction(key)||modeAction(key))return;
 if(key.startsWith('level')){
  let l=Number(key.slice(5));if(!unlocked(l))return;
  if(data.active&&data.active.l!==l){queued=l;show('switch')}
  else openLevel(l,data.active?.l===l);
  return
 }
 switch(key){
 case 'retryLevel':if(retryLevel)retryLevel();break;
 case 'play':{
 const n=data.active?.l??data.stars.findIndex(a=>!a);
 if(n>2){SKDEMO.end();break}if(n<0)show('map');else openLevel(n,!!data.active);break}
 case 'next':if(s.l>=2){SKDEMO.end();break}openLevel(s.l+1);break;
 case 'again':if(s.mode)replay();else openLevel(s.l,false,trial?newState(s.l):null);break;
 case 'home':
  // Clear the trial while writes are still disabled. Then read the current
  // profile, which may have advanced in another tab while the trial was open.
  returnHome();
  if(trial){
   setHand(false);data=readProfile();summary=null;music();menuHome();
   try{history.replaceState(null,'',location.pathname)}catch{}
  }
  break;
 case 'confirm':if(trial&&menu==='restart')openLevel(s.l,false,newState(s.l));else if(isBook(s))openLevel(s.l,false,makeStory(s.story));else if(s?.mode)replay();else openLevel(menu==='switch'?queued:s.l);break;
 case 'close':exitView();break;
 case 'hint':if(menu==='request')hide();focusStep();break;
 case 'hand':
  if(canPlay()&&!heap.grab&&!heap.pointers.size){
   setHand(!handMode);
   if(s.mode)toast(handMode?'Deslize para afastar vários objetos.':'Arraste uma peça para lançar.',1550);
   else line(handMode?'Passe o dedo no meio da pilha.':'Deslize e solte para lançar uma peça.')
  }
  break;
 case 'zoom':if(canPlay())heap.camera(heap.zoom>1.01?1:2.13);if(heap.zoom>1.01)toast('Mova a cena com dois dedos.',1550);break;
 case 'feedback':data.feedback=!data.feedback;save();show(menu);break;
 case 'music':case 'sound':data[key]=!data[key];music();save();show(menu);break;
 case 'screen':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{}).finally(()=>{if(menu)show(menu)});break;
 default:show(key)
 }
}
document.addEventListener('click',e=>{
 const hit=e.target.closest('[data-op]');if(hit){op(hit.dataset.op);return}
 if(e.target===veil)exitView()
});
window.addEventListener('keydown',e=>{
 if(doing||pending)return;
 if(e.key==='Escape'){if(menu)exitView();else if(s?.inBag)leaveBag();else if(!game.hidden)show('pause');return}
 if(canPlay()&&e.code==='KeyM'&&!e.repeat)op('hand');
 if(canPlay()&&e.code==='KeyH')op('hint');
 if(canPlay()&&e.code==='KeyZ')op('zoom')
});
window.addEventListener('blur',()=>heap.cancel());
window.addEventListener('pagehide',snapshot);
function visibility(){
 lastTick=performance.now();
 outer.pausePaint(!!menu||offscreen());pocket.pausePaint(!!menu||offscreen());
 if(!offscreen()){resumeOrPause();return}
 clearTimeout(autoTimer);heap.cancel();snapshot();
 if(!menu&&(pending||(s?.mode&&job()))){needsPause=true;resumeOrPause()}
}
document.addEventListener('visibilitychange',visibility);
window.counterBackground=hidden=>{
 appHidden=!!hidden;
 Som.background?.(appHidden);
 visibility()
};
window.counterBack=()=>{
 if(doing||pending)return true;
 if(menu==='won'||menu==='expired')op('home');
 else if(menu)exitView();
 else if(s?.inBag)leaveBag();
 else if(!game.hidden)show('pause');
 else return false;
 return true
};
for(let i=0;i<18;i++){
 let n=el('i','',$('.sky')),d=10+Math.random()*16;
 n.style.cssText='left:'+Math.random()*95+'%;top:'+(Math.random()*73+8)+'%;width:'+d+'px;height:'+d+'px;animation-delay:-'+Math.random()*4+'s'
}
menuHome();

})();
