'use strict';
// Needs live with the individual dog. A single minute clock also progresses
// while the game is closed. No fees, penalties or extra daily rewards.
const petCap=v=>Math.min(100,Math.max(0,v));
const wants={food:tx('comer','to eat','comer'),bath:tx('tomar banho','a bath','un baño'),play:tx('brincar','to play','jugar')};
const meterKeys=['hunger','hygiene','joy'];
function tickNeeds(){
 const now=Math.floor(Date.now()/60000);
 let s=state.needs,changed=false;
 if(!s||!Array.isArray(s.pets)||!Number.isSafeInteger(s.at)){
  s=state.needs={at:now,pets:[]};changed=true
 }
 const minutes=Math.max(0,now-s.at),hours=Math.min(24,minutes/60);
 if(minutes){
  for(const [i,v] of s.pets.entries()){
   if(!v)continue;
   v.hunger=petCap(v.hunger+hours*(7+i%4*.77));
   v.hygiene=petCap(v.hygiene-hours*(4.65+(i*3%5)*.47));
   v.joy=petCap(v.joy-hours*(5.2+(i*5%7)*.31))
  }
  s.at=now;changed=true
 }
 for(let i=0;i<countPets();i++){
  if(s.pets[i]&&meterKeys.every(k=>Number.isFinite(s.pets[i][k])))continue;
  const met=state.care?.day===today()?state.care.met:{};
  const [hunger,hygiene,joy]=[[78,86,31],[33,23,74],[26,83,23]][i]||
   [15+i*17%67,95-i*23%74,91-i*17%68];
  const v={hunger,hygiene,joy};
  if(met?.['food-'+i])v.hunger=0;
  if(met?.['bath-'+i])v.hygiene=100;
  if(met?.['pet-'+i])v.joy=Math.max(65,v.joy);
  if(met?.['ball-'+i]||met?.['toy-'+i])v.joy=100;
  s.pets[i]=v;changed=true
 }
 if(changed)saved();
 return changed
}
function pupStats(id){
 if(!hasPup(id))return null;
 tickNeeds();
 const s=state.needs.pets[id];
 return {hunger:Math.round(s.hunger),hygiene:Math.round(s.hygiene),joy:Math.round(s.joy)}
}
function wishFrom(v,id){
 if(!v)return '';
 const urgency=[v.hunger,100-v.hygiene,100-v.joy];
 let best=64,wish='';
 for(let n=0;n<3;n++){
  const j=(id+n)%3;
  if(urgency[j]>best){best=urgency[j];wish=['food','bath','play'][j]}
 }
 return wish
}
function pupWish(id){return wishFrom(pupStats(id),id)}
function needWords(id){
 const action=pupWish(id);
 return action?pups[id]+tx(' quer ',' wants ',' quiere ')+wants[action]+'.':tx('{0} está de bem com a vida!','{0} is loving life!','¡{0} está de maravilla!',pups[id])
}
function improvePup(kind,id){
 if(!hasPup(id))return;
 tickNeeds();
 const v=state.needs.pets[id];
 if(kind==='food')v.hunger=0;
 else if(kind==='bath')v.hygiene=100;
 else if(kind==='pet')v.joy=petCap(v.joy+15);
 else if(kind==='play')v.joy=100;
 else return;
 saved();
 if(pasture){
  selectCareDog(id);setWish(pasture.dogs[id]);
  if(kind==='play')spark(pasture.dogs[id].x,pasture.dogs[id].y-pasture.dogs[id].height*.85)
 }
}
const wishArt=type=>type==='play'?tennisIcon:careArt(type==='pet'?'care':type);
const needLabel=[tx('Fome','Hunger','Hambre'),tx('Higiene','Hygiene','Higiene'),tx('Felicidade','Happiness','Felicidad')];
function pupMeters(id){
 const v=pupStats(id);
 if(!v)return '';
 return '<div class="pupMeters">'+meterKeys.map((key,i)=>{
  const val=v[key],low=i===0?val>=65:val<=35;
  return '<div class="statLine '+key+(low?' attention':'')+'" role="meter" aria-label="'+needLabel[i]+' · '+pups[id]+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+val+'" aria-valuetext="'+val+'%">'+
   '<span>'+needLabel[i]+'</span><i><b style="width:'+val+'%"></b></i><span>'+val+'%</span></div>'
 }).join('')+'</div>'
}
function vitalsHeader(){
 return '<div id="pupRibbon">'+btn('ribbonPrev',icon('prevDog'),'stepDog')+'<button id="ribbonSee"></button>'+btn('ribbonNext',icon('nextDog'),'stepDog')+'</div>'
}
function selectCareDog(id){
 const p=pasture;
 if(!p||!hasPup(id))return;
 p.careDog=id;
 const stats=pupStats(id),signature=id+'-'+meterKeys.map(k=>stats[k]).join('-');
 if(signature===p.displaying)return;
 p.displaying=signature;
 const see=$('ribbonSee');
 see.innerHTML='<span class="ribbonFace">'+puppy(id)+pups[id]+'</span>'+pupMeters(id);
 see.setAttribute('aria-label',tx('Cuidar de {0}, fome {1}%, higiene {2}%, felicidade {3}%','Care for {0}, hunger {1}%, hygiene {2}%, happiness {3}%','Cuidar a {0}, hambre {1}%, higiene {2}%, felicidad {3}%',pups[id],stats.hunger,stats.hygiene,stats.joy))
}
function updateOpenMeters(id){
 if(pop.open&&pop.className==='careHouse'){
  $('fullVitals').innerHTML=pupMeters(id);
  const wish=pupWish(id);
  for(const type of carePaths)$('choose'+type).classList.toggle('wanted',wish===type)
 }
}
function showPupPlay(id){
 if(!pasture||!hasPup(id))return;
 selectCareDog(id);$('carePrize').hidden=true;
 const c=careToday(),t=c.tasks.find(t=>!t.done&&t.kind==='ball');
 const prizes=careToys.filter(x=>x.need<=c.total);
 const unlocked=prizes.map((item,i)=>'<button class="playPick" id="throwPrize'+i+'">'+toyPicture(i)+item.name+'</button>').join('');
 dialog(tx('Brincar · ','Play · ','Jugar · ')+pups[id],
  '<div class="careView"><div class="careScene">'+closeUp(id,'home')+'</div></div>'+
  '<div class="careFoot">'+pupMeters(id)+'<p>'+tx('Escolha um brinquedo para {0}.','Pick a toy for {0}.','Elige un juguete para {0}.',pups[id])+'</p>'+
  btn('playFetch',tennisIcon+tx('Jogar bola','Play ball','Lanzar pelota')+(t?coinsFor(t.coins):''))+
  (unlocked?'<div class="pickPrizes">'+unlocked+'</div>':'')+
  btn('playBack',tx('Voltar aos cuidados','Back to care','Volver a los cuidados'),'careLink')+'</div>','carePlay');
 $('playFetch').onclick=()=>{pop.close();launchBall(undefined,undefined,false,id)};
 $('playBack').onclick=()=>showCare(id);
 prizes.forEach((x,i)=>$('throwPrize'+i).onclick=()=>takeToy(i,id))
}
// Bubble buttons are siblings, independent of the dog's scale, facing and
// leg animation. A request can move out of view without changing the need.
function setWish(a){
 const v=pupStats(a.id),type=wishFrom(v,a.id);
 if(type===a.wish)return;
 a.wish=type;a.lastBubble=null;
 const b=a.wishBtn;b.hidden=true;
 a.el.setAttribute('aria-label',tx('Cuidar de ','Care for ','Cuidar a ')+pups[a.id]+(type?tx(', quer ',', wants ',', quiere ')+wants[type]:''));
 if(!type){b.innerHTML='';return}
 b.innerHTML='<span class="wishPic">'+wishArt(type)+'</span>';
 b.className='wishBtn ask-'+type;
 const action={food:tx('Dar comida','Feed','Dar comida'),bath:tx('Dar banho','Give a bath','Bañar'),play:tx('Brincar','Play','Jugar')}[type];
 b.setAttribute('aria-label',pups[a.id]+tx(' quer ',' wants ',' quiere ')+wants[type]+'. '+action)
}
function mountWishes(){
 const p=pasture;
 const browse=delta=>{
  fx('tap');selectCareDog((p.careDog+countPets()+delta)%countPets());
  parkNotice(needWords(p.careDog),2)
 };
 for(const id of ['ribbonPrev','ribbonNext']){
  const side=id==='ribbonPrev'?-1:1;
  $(id).setAttribute('aria-label',side===1?tx('Ver próximo cão','See next dog','Ver siguiente perro'):tx('Ver cão anterior','See previous dog','Ver perro anterior'));
  $(id).onclick=()=>browse(side)
 }
 $('ribbonSee').onclick=()=>showCare(p.careDog);
 for(const a of p.dogs){
  const b=a.wishBtn=document.createElement('button');
  b.hidden=true;p.field.append(b);
  b.onclick=e=>{
   e?.stopPropagation?.();
   if(p!==pasture||pop.open)return;
   const type=pupWish(a.id);
   fx('tap');$('carePrize').hidden=true;
   if(type==='play')showPupPlay(a.id);
   else if(type)startCare(type,a.id);
   else showCare(a.id)
  };
  for(const el of [b,a.el]){
   el.onpointerdown=e=>{
    if(e.isPrimary===false)return;
    p.holdUntil=performance.now()+800;
    el.setPointerCapture?.(e.pointerId)
   };
   el.onpointerup=el.onpointercancel=()=>{p.holdUntil=0}
  }
  setWish(a)
 }
 selectCareDog(p.careDog);
 positionWishes(p)
}
function refreshVitals(){
 if(!pasture||document.hidden)return;
 tickNeeds();
 for(const a of pasture.dogs)setWish(a);
 selectCareDog(pasture.careDog);
 updateOpenMeters(pasture.careDog)
}
document.addEventListener('visibilitychange',refreshVitals);
function positionWishes(p){
 const short=innerHeight<560,small=short||p.dogs.length>5;
 const w=small?44:innerWidth<365?51:56,h=w+7;
 if(!p.dogs[0].wishBtn)return;
 const view={left:3,top:short?72:innerHeight<700?139:173,right:innerWidth-3,bottom:p.layout.bottom};
 const bodies=p.dogs.map(a=>{
  const height=a.height*(.86+.19*edgeOf((a.y-p.layout.top)/p.h,0,1)+(a.near||0));
  return {id:a.id,x:a.x+a.side,y:a.y-a.up-height*.97,w:height*1.42,h:height*1.06}
 });
 const requests=[];
 if($('store').hidden){
  const cycle=Math.floor(p.time/9)%p.dogs.length;
  for(const a of p.dogs){
   if(!a.wish||a===p.fetcher||a===p.prizePlay?.dog)continue;
   const priority=(a.id===p.careDog?-20:0)+(a.id-cycle+p.dogs.length)%p.dogs.length;
   requests.push({id:a.id,w,h,previous:a.lastBubble,priority})
  }
  requests.sort((a,b)=>a.priority-b.priority)
 }
 const slots=fitWishes(view,bodies,requests).slice(0,short?3:innerWidth>=650?6:4);
 for(const a of p.dogs){
  const b=a.wishBtn,place=slots.find(s=>s.id===a.id);
  a.lastBubble=place||null;
  if(!place){if(!b.hidden)b.hidden=true;continue}
  if(a.bubbleSize!==w){a.bubbleSize=w;b.style.width=w+'px';b.style.height=h+'px'}
  const transform='translate3d('+(place.x-w/2).toFixed(1)+'px,'+(place.y-h).toFixed(1)+'px,0)';
  if(transform!==a.lastTransform){a.lastTransform=transform;b.style.transform=transform}
  if(b.hidden)b.hidden=false
 }
}
