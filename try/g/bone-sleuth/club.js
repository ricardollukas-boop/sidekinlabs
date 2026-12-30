'use strict';
const $=id=>document.getElementById(id),grid=$('grid'),pop=$('popup'),storeKey='sidekin-faro-2';
const campaign=2000, unlockAt=[0,0,2,5,7,10,13,20,35,60,100,160,300,500,750,1000,1400,1800];
const practice={n:3,regions:[1,1,-1,-1,-1,0,0,0,0],bones:[7,0],liar:2,dogs:[[2,3],[3,1],[4,1]]};
const read=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return {}}};
const newSave=()=>({ver:2,clear:0,pos:0,sound:true,coins:30,pet:0,owns:[],wear:[],dailyDone:{},active:'story',solvedCase:false,slots:{},streak:0});
function recover(){
 const s=read(storeKey);
 if(s.ver===2&&s.slots&&Number.isInteger(s.clear)&&s.clear>=0&&s.clear<=campaign)return {...newSave(),...s};
 const old=read('sidekin-faro-1'),a=newSave();
 if(Number.isInteger(old.unlocked)&&old.unlocked>=0&&old.unlocked<18){
  a.clear=old.complete?18:old.unlocked;a.coins+=a.clear*10;a.sound=old.sound!==false;
  a.pos=a.clear;
  if(old.play&&old.play.id===old.pos&&old.pos>=0&&old.pos<=old.unlocked){
   a.slots.story=old.play;a.pos=old.pos
  }
 }
 return a
}
let state=recover(),saving=true;
function saved(){try{localStorage.setItem(storeKey,JSON.stringify(state));saving=true}catch(e){saving=false}}
const today=(d=new Date())=>Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
const dayText=d=>new Date(d*86400000).toLocaleDateString(LOCALE,{day:'numeric',month:'long',timeZone:'UTC'});
const puzzleForDay=d=>campaign+((d-4)%365+365)%365;
const countPets=()=>unlockAt.filter(x=>x<=state.clear).length;
const outdoor=[['rosas',tx('Canteiro','Flower bed','Flores'),30],['aro',tx('Aro de salto','Jump hoop','Aro de salto'),35],['pipa',tx('Pipa','Kite','Cometa'),70],['piscina',tx('Piscina','Pool','Piscina'),120],['balanco',tx('Balanço','Swing','Columpio'),200],['fonte',tx('Fonte','Fountain','Fuente'),380],['luzes',tx('Entardecer','Sunset','Atardecer'),650]];
const symbol=(name,cls='badge-icon')=>svg('0 0 48 48','<g stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6" stroke="#253950">'+({
 daily:'<rect x="5" y="9" width="38" height="33" rx="7" fill="#fffcee"/><path d="M5 20V15Q5 9 12 9H36Q43 9 43 15V20Z" fill="#ff7672"/><path d="M15 6v7m18-7v7" stroke-width="4"/><path d="m24 23 2.6 5.4 6 1-4.3 4 .9 6-5.2-3-5.2 3 .9-6-4.3-4 6-1Z" fill="#ffcc35" stroke="#a26017" stroke-width="1.5"/>',
 case:'<circle cx="20" cy="19" r="15" fill="#b785f3"/><circle cx="20" cy="19" r="10" fill="#f1f6ff"/><path d="M15 17q1-6 6-4 6 2 1 6l-2 2m0 4h.1M30 30l4 4"/><path d="m31 35 5-5 8 8q2 2-1 5t-5 0z" fill="#f5ad39"/>',
 yard:'<path fill="#dd8841" d="M8 19h32v23H8z"/><path fill="#ff6661" d="M2 20 24 4l22 16-4 5-18-13L6 25Z"/><path d="M16 42V31a8 8 0 0 1 16 0v11" fill="#693e37"/><path d="M7 42h34" stroke-width="4"/>',
 coin:'<circle cx="24" cy="25" r="20" fill="#eb9223" stroke="#87451a"/><circle cx="24" cy="22" r="19" fill="#ffd84b" stroke="#9d531c"/><circle cx="24" cy="22" r="14.5" stroke="#ffad24"/><path d="M10 14Q13 8 20 7" stroke="#fffcad"/><g fill="#ad5d20" stroke="none"><ellipse cx="16" cy="21" rx="2" ry="3"/><ellipse cx="21" cy="16" rx="2.2" ry="3.2"/><ellipse cx="27" cy="16" rx="2.2" ry="3.2"/><ellipse cx="32" cy="21" rx="2" ry="3"/><path d="M24 21Q20 21 18 28Q17 32 24 30Q31 32 30 28Q28 21 24 21"/></g>',
 video:'<rect x="3" y="8" width="42" height="32" rx="9" fill="#6861c4"/><path fill="white" stroke="none" d="M19 15L34 24 19 33Z"/>',
 rosas:'<path d="M24 42V20M24 38Q12 39 9 30Q20 28 24 38M24 35Q27 26 41 26Q35 38 24 35" fill="#62bf6a"/><path d="M24 8C33-3 46 12 36 17C46 27 28 33 24 24C20 34 2 26 12 17C1 8 19-2 24 8" fill="#ff6f95"/><circle cx="24" cy="16" r="6" fill="#ffcf26"/>',
 piscina:'<ellipse cx="24" cy="32" rx="21" ry="11" fill="#ff9b45"/><ellipse cx="24" cy="27" rx="21" ry="9" fill="#70e9ff"/><path d="M14 18C8 9 22 4 24 15L23 21L33 19C36 31 13 32 14 18Z" fill="#ffda33"/><path d="M11 16h4m2-3h.1"/>',
 aro:'<path d="M7 43h34M12 41V25m24 16V25" stroke-width="4" stroke="#8a4734"/><circle cx="24" cy="19" r="15" stroke-width="8" stroke="#713336"/><circle cx="24" cy="19" r="15" stroke-width="4" stroke="#ff6d56"/><circle cx="24" cy="19" r="15" stroke-width="4" stroke-dasharray="6 9.7" stroke="#fff5a6"/>',
 pipa:'<path d="M25 29Q44 29 32 39T8 39"/><path d="M21 3 40 12 27 34 7 17Z" fill="#fa6861"/><path d="M21 3 27 34M7 17 40 12" stroke="#fff2a4"/>',
 balanco:'<path d="M4 43 13 7h22l9 36M18 8v24M30 8v24" stroke="#7e462d" stroke-width="3.5"/><rect x="12" y="30" width="24" height="7" rx="3" fill="#ffc83e"/>',
 fonte:'<path d="M20 27C18 1 2 10 8 19M28 27C30 1 46 10 40 19M24 27V4" stroke="#3babee" stroke-width="4"/><path d="M4 25Q10 36 21 36V41H14 34 27V36Q38 36 44 25Z" fill="#aebbd0"/><ellipse cx="24" cy="25" rx="20" ry="4" fill="#6edeff"/>',
 luzes:'<path d="M21 4A20 20 0 1 0 43 29Q17 31 21 4" fill="#ffcf30"/><path d="M34 6V20M27 13H41" stroke-width="4" stroke="#e69519"/>'
})[name]+'</g>',cls);
const money=(n=state.coins)=>symbol('coin')+'<span>'+n.toLocaleString(LOCALE)+'</span>';
const paid=d=>!!state.dailyDone[d];
const btn=(id,label,cl='next')=>'<button class="'+cl+'" id="'+id+'">'+label+'</button>';
let board,cells,bones,marks,hist,focus=-1,hint=-1,moving=0,mode='place',won=false,winTimer,ctx;
let kind='story',day=0,suspect=-1,picking=false,cast=[],puzzleId='',bonusBusy=false;
const trick=()=>Number.isInteger(board.liar);
const ordinary=()=>kind==='story';
const trained=()=>kind==='practice';
const daily=()=>kind==='daily';
const showTime=(type,date)=>{if(type==='daily')return levels[puzzleForDay(date)];if(type==='practice')return practice;return levels[state.pos]};
const lineup=()=>{
 let ids=Array.from({length:Math.max(countPets(),board.dogs.length)},(_,i)=>i);
 if(ordinary()&&state.pos<2)return ids;
 const skip=ordinary()?state.pos:daily()?day:0;
 const lead=ids.splice(state.pet,1);const n=skip%ids.length;
 return lead.concat(ids.slice(n),ids.slice(0,n))
};
function syncBar(){
 $('daily').classList.toggle('finished',paid(today()));$('daily').classList.toggle('hasNew',giftReady());
 $('daily').classList.toggle('chosen',daily());$('case').classList.toggle('chosen',trained());
 $('pack').innerHTML=puppy(state.pet)+'<span>'+tx('Coleção','Dogs','Perros')+'</span>';
 $('pack').classList.toggle('hasNew',!!state.unseen);
 for(const [id,name] of [['daily',tx('Diário','Daily','Diario')],['case',tx('Mistério','Mystery','Misterio')],['yard',tx('Parque','Park','Parque')]])$(id).innerHTML=symbol(id)+'<span>'+name+'</span>';
 $('phase').innerHTML=(ordinary()?icon('grid'):icon('close'))+(ordinary()?tx('Fase ','Level ','Nivel ')+(state.pos+1):trained()?tx('Sair do treino','Exit practice','Salir'):tx('Sair do diário','Exit daily','Salir'));
 $('phase').setAttribute('aria-label',ordinary()?tx('Escolher fase','Choose level','Elegir nivel'):tx('Voltar à campanha','Back to levels','Volver a los niveles'));
}
function centerButton(){
 const mid=$('middle');
 mid.className=trick()?'detective':'wallet';
 mid.innerHTML=trick()?symbol('case')+(picking?tx('Escolha','Pick','Elige'):suspect<0?tx('Acusar','Accuse','Acusar'):nameAt(suspect)):money();
 mid.setAttribute('aria-label',trick()?(picking?tx('Cancelar escolha','Cancel choice','Cancelar elección'):suspect<0?tx('Acusar um cão','Accuse a dog','Acusar a un perro'):tx('Alterar suspeito ','Change suspect ','Cambiar sospechoso ')+nameAt(suspect)):tx('Meu parque, {0} moedas','My park, {0} coins','Mi parque, {0} monedas',state.coins));
 mid.classList.toggle('choosing',picking);
}

