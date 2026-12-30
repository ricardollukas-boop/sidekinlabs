import {tyres,wings,setupFor} from './handling.js';
import {catalog} from './catalog.js';
import {drawSticker} from './stickers.js';
const $=id=>document.getElementById(id);
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const price=n=>icon('coin')+n;
const missing=n=>'Falta'+(n===1?' 1 moeda':'m '+n+' moedas');

// A small curved sample of each vinyl. Use the same inks as the racing car.
function film(c,id){
 c.save();c.translate(128,128);c.transform(.875,0,-.445,.96,0,0);
 for(const x of [-45,45]){
  c.save();c.translate(x,0);if(x<0)c.scale(-1,1);
  c.fillStyle='#101627';c.fillRect(-31,-103,62,206);
  if(id===1){c.fillStyle='#fffef5';c.fillRect(-25,-103,50,206)}
  if(id===2){
   c.fillStyle='#65fcff';c.fillRect(-28,-103,5,206);
   c.fillStyle='#06d5fc';c.fillRect(2,-103,21,206)
  }
  if(id===3)for(const [off,col] of ['#ffdb3e','#ff8720','#f32712'].entries()){
   c.fillStyle=col;c.fillRect(-27+off*18,-103,18,206)
  }
  if(id===4)for(let i=0;i<3;i++)for(let j=0;j<11;j++)if((i+j)%2===0){
   c.fillStyle='#fffef5';c.fillRect(-28.5+i*19,-103+19*j,19,Math.min(19,206-19*j))
  }
  const g=c.createLinearGradient(0,-103,0,103);
  for(const [t,col] of [[0,'#ffffff14'],[.21,'#ffffff04'],[.23,'#ffffff58'],[.35,'#ffffff00'],[1,'#04091e66']])g.addColorStop(t,col);
  c.fillStyle=g;c.fillRect(-31,-103,62,206);c.restore()
 }
 c.restore()
}
function image(key,id){
 if(key==='wheels'||key==='wing'){
  const photo=new Image();photo.src='./garage/'+(key==='wheels'?'rim':'wing')+id+'.webp';
  photo.alt='';photo.draggable=false;return photo
 }
 const a=document.createElement('canvas');a.width=a.height=256;a.setAttribute('aria-hidden','true');
 (key==='stripes'?film:drawSticker)(a.getContext('2d'),id);
 return a
}

export function createAtelier({career,course,preview,balances,focus,pop}){
 const panel=$('garagePanel'),list=$('kitList'),stock=$('kitStock'),action=$('kitAction'),
       message=$('kitMessage'),compare=$('compareLook'),close=panel.querySelector('.back');
 let slot=catalog[0],car=null,current=0,choice=0,actual=false,quote=0;
 const open=()=>!!car;
 const categories=catalog.map(item=>{
  const tab=document.createElement('button');
  tab.innerHTML=icon(item.icon)+item.label;
  tab.dataset.slot=item.key;
  tab.onclick=()=>{if(item!==slot)category(item)};
  $('kitTabs').append(tab);return tab
 });
 const buttons=()=>[stock,...list.children];
 // All percentages use factory wheels or the original wing on this same car.
 function performance(id){
  const values=$('kitValues'),context=$('kitContext'),isTyre=slot.key==='wheels';
  const enabled=isTyre||slot.key==='wing';
  panel.classList.toggle('performance',enabled);
  context.hidden=values.hidden=!enabled;
  if(!enabled)return;
  const {key,label}=course();
  const kit={...career.outfit(car.id),[slot.key]:id};
  const {gain,foil,surface}=setupFor(career.tuned(car.id),kit,key);
  function metric(name,n){
   if(!n)return '<span>'+name+' <b class="base">Padrão</b></span>';
   return '<span>'+name+' <b class="'+(n>0?'gain':'loss')+'">'+
    (n>0?'+':'−')+Math.abs(n)+'%</b></span>'
  }
  context.textContent=isTyre?label+' · '+(surface.tyre===3?'Terra':'Piso '+surface.name.toLowerCase())+' · Use '+slot.parts[surface.tyre].name:
   'Apoio máximo a partir de 72 km/h';
  const body=isTyre?metric('Aderência',gain)+' '+metric('Frenagem',Math.round(gain*.5)):
   metric('Apoio',foil.load)+' '+metric('Vel. máxima',foil.speed);
  if(isTyre)for(const el of list.children){
   const ideal=Number(el.dataset.kitId)===surface.tyre;
   el.classList.toggle('recommended',ideal);
   if(ideal)el.setAttribute('aria-label',el.getAttribute('aria-label')+' · recomendado para esta pista')
  }
  values.innerHTML=body;
  values.setAttribute('aria-label','Efeito em relação à peça de fábrica. '+values.textContent)
 }
 function refresh(note=''){
  balances();
  const cost=career.partPrice(slot.key,choice),owned=cost===0,
        allowed=career.openCar(car.id),equipped=choice===current;
  quote=cost;
  for(const [n,b] of buttons().entries()){
   const item=slot.parts[n],amount=career.partPrice(slot.key,n),used=n===current;
   b.classList.toggle('installed',used);
   b.setAttribute('aria-pressed',n===choice);
   const label=used?'Em uso':amount?amount+' moedas':n?'Comprado':'Grátis';
   const spec=b.querySelector('small')?.textContent;
   b.setAttribute('aria-label',item.name+(spec?' · '+spec:'')+' · '+label);
   b.lastElementChild.innerHTML=used?icon('check')+'Em uso':amount?price(amount):label
  }
  compare.hidden=equipped;
  compare.setAttribute('aria-pressed',actual);
  compare.lastElementChild.textContent=actual?'Ver prévia':'Ver atual';
  $('kitCaption').textContent=(equipped||actual?'Em uso':'Prévia')+' · '+slot.parts[actual?current:choice].name;
  performance(actual?current:choice);
  action.disabled=!allowed||equipped||cost>career.coins||actual;
  action.classList.toggle('equipped',equipped&&allowed);
  if(!allowed)action.innerHTML=icon('lock')+'Carro bloqueado';
  else if(equipped)action.innerHTML=icon('check')+'Em uso';
  else if(actual)action.textContent='Comparando';
  else if(cost>career.coins)action.innerHTML=icon('coin')+missing(cost-career.coins);
  else if(owned)action.textContent=choice?'Equipar':'Restaurar original';
  else action.innerHTML='Comprar e equipar <b>'+price(cost)+'</b>';
  const tip=!allowed?'Desbloqueie este carro para equipar as peças.':
    actual?'Volte à prévia para equipar a peça.':
    equipped?'Escolha uma peça para ver no carro.':
    cost>career.coins?'Termine corridas para ganhar moedas.':
    owned?'Você pode trocar esta peça de graça.':'A compra vale para todos os seus carros.';
  message.textContent=note||tip;
  if(!career.saved)message.textContent+=' Progresso só nesta sessão.';
  message.classList.toggle('ok',!!note);
 }
 function showChoice(){
  const kit=career.outfit(car.id);
  if(!actual)kit[slot.key]=choice;
  preview(kit)
 }
 function choose(id){
  if(!car||!slot.parts[id]||choice===id&&!actual)return;
  choice=id;actual=false;refresh();showChoice()
 }
 function category(item,first=false){
  const revert=choice!==current&&!actual;
  slot=item;current=choice=career.outfit(car.id)[slot.key];actual=false;
  categories.forEach((b,i)=>b.setAttribute('aria-pressed',item===catalog[i]));
  list.dataset.slot=slot.key;list.replaceChildren();
  for(const {id,name} of slot.parts.slice(1)){
   const btn=document.createElement('button');btn.className='kitPart';btn.dataset.kitId=id;
   const spec=slot.key==='wheels'?tyres[id].name:slot.key==='wing'?wings[id].name:'';
   btn.innerHTML='<i></i><strong>'+name+(spec?'<small>'+spec+'</small>':'')+'</strong><span></span>';
   btn.firstChild.append(image(slot.key,id));btn.onclick=()=>choose(id);list.append(btn)
  }
  refresh();if(revert)showChoice();focus(slot,first)
 }
 function enter(m){
  if(car)return;
  car=m;current=choice=0;actual=false;
  panel.classList.add('styling');$('atelier').hidden=false;
  $('garageTitle').textContent='Personalizar';$('garageCount').textContent=car.name;
  $('garageShop').disabled=true;$('garageShop').setAttribute('aria-label','Saldo de moedas');
  close.setAttribute('aria-label',course().direct?'Voltar ao campeonato':'Voltar à garagem');
  panel.scrollTop=0;category(catalog[0],true);categories[0].focus({preventScroll:true})
 }
 function exit(){
  car=null;panel.classList.remove('styling','performance');$('kitValues').hidden=$('kitContext').hidden=true;$('atelier').hidden=true;
  $('garageTitle').textContent='Garagem';$('garageShop').setAttribute('aria-label','Abrir melhorias');
  close.setAttribute('aria-label','Voltar ao menu')
 }
 compare.onclick=()=>{if(!car||choice===current)return;actual=!actual;refresh();showChoice()};
 stock.onclick=()=>choose(0);
 $('centerLook').onclick=()=>{if(car)focus(slot)};
 action.onclick=()=>{
  if(!car||action.disabled||actual||current===choice)return;
  action.disabled=true;
  const paid=quote;
  if(!career.equip(car.id,slot.key,choice,paid)){refresh();return}
  current=choice;
  refresh(!choice?'Peça de fábrica restaurada.':paid?'Peça equipada e liberada em toda a garagem.':'Peça equipada no '+car.name+'.');
  pop(paid)
 };
 function step(delta){
  const id=(choice+delta+slot.parts.length)%slot.parts.length;
  choose(id);buttons()[id].focus({preventScroll:true})
 }
 return {enter,exit,open,step}
}
