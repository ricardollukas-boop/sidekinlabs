'use strict';
// The park calendar is independent of the day's puzzle, streak and sign-in gift.
const hasPup=id=>Number.isInteger(id)&&id>=0&&id<countPets();
const missionCount=c=>c.tasks.filter(t=>t.done).length;
function dayCareCount(){const c=state.care;return c&&c.day>=today()?missionCount(c):0}
function careToday(){
 const date=today(),last=state.care;
 if(last&&last.day>=date)return last;
 const turn=last?last.turn+1:0,total=last?.total||0,n=countPets();
 // Fix recipients when a day opens. Unlocking another dog won't change an
 // unfinished mission. Everyone starts with two dogs and a free tennis ball.
 const first=turn%n,second=(turn+1)%n;
 const fun=['ball','pet',total>=3?'toy':'ball'][turn%3];
 const make=(kind,id,coins)=>({kind,id,coins,done:false});
 state.care={day:date,total,turn,met:{},tasks:[
  make('food',first,10),make('bath',second,15),make(fun,fun==='pet'?(turn+2)%n:-1,10)
 ]};
 saved();return state.care
}
function completeCare(kind,id){
 if(!pasture||yard.hidden||!hasPup(id)||!['food','bath','pet','ball','toy'].includes(kind))return null;
 const c=careToday();
 if(kind==='toy'&&c.total<careToys[0].need)return null;
 const task=c.tasks.find(t=>t.kind===kind&&!t.done&&(t.id===-1||t.id===id));
 const key=kind+'-'+id;
 if(c.met[key]&&!task)return null;
 c.met[key]=true;
 if(!task){saved();syncCareBar(c);return null}
 // The paid flag, new total, toy unlock and wallet go into the same save.
 task.done=true;c.total++;state.coins+=task.coins;
 const unlock=careToys.findIndex(t=>t.need===c.total);
 saved();centerButton();syncCareBar(c);
 const w=$('wallet');
 if(!reduce&&w.animate)w.animate([{transform:'scale(1)'},{transform:'scale(1.22)'},{transform:'scale(1)'}],{duration:490});
 return {coins:task.coins,unlock}
}
function syncCareBar(c){
 const n=missionCount(c);
 for(const a of pasture.dogs)a.body.classList.toggle('freshCoat',!!c.met['bath-'+a.id]);
 $('questCount').textContent=n+'/3';
 $('quests').classList.toggle('allDone',n===3);
 $('quests').setAttribute('aria-label',tx('Missões do parque, {0} de 3 concluídas','Park missions, {0} of 3 done','Misiones del parque, {0} de 3 cumplidas',n));
 $('wallet').innerHTML=money()
}
let careWatch,releaseNote;
function endCareDayWatch(){clearInterval(careWatch);clearTimeout(releaseNote)}
function careClock(){
 if(!pasture||document.hidden||today()<=state.care.day)return;
 const c=careToday();syncCareBar(c);
 if(pop.open){
  if(pop.className==='questBoard')showQuests();
  else if(pop.className==='careHouse')showCare(pasture.careDog)
 }else parkNotice(tx('Novas missões no parque!','New park missions!','¡Nuevas misiones en el parque!'),3)
}
document.addEventListener('visibilitychange',careClock);
function mountCare(greet){
 endCareDayWatch();
 const c=careToday();
 pasture.careDog=hasPup(greet)?greet:c.tasks.find(t=>!t.done&&t.id>=0)?.id??state.pet;
 syncCareBar(c);
 $('nurture').onclick=()=>{fx('tap');showCare(pasture.careDog)};
 $('toss').setAttribute('aria-label',tx('Jogar bola','Throw ball','Lanzar pelota'));
 $('showPack').setAttribute('aria-label',tx('Cães no parque, ','Dogs in the park, ','Perros en el parque, ')+countPets());
 $('quests').onclick=()=>{fx('tap');showQuests()};
 $('carePrize').onclick=()=>{fx('tap');showQuests()};
 careWatch=setInterval(()=>{careClock();refreshVitals()},15000)
}
function parkCredit(kind,id){
 const result=completeCare(kind,id);
 if(!result)return;
 fx('wow');
 const open=result.unlock>=0,tag=$('carePrize');
 tag.innerHTML=(open?toyPicture(result.unlock):careArt('missions'))+
  '<span><b>+'+result.coins+tx(' moedas',' coins',' monedas')+'</b>'+(open?'<span>'+careToys[result.unlock].name+''+tx(' · Novo!',' · New!',' · ¡Nuevo!')+'</span>':'<span>'+tx('Missão cumprida!','Mission complete!','¡Misión cumplida!')+'</span>')+'</span>'+symbol('coin');
 tag.hidden=false;
 clearTimeout(releaseNote);
 releaseNote=setTimeout(()=>{tag.hidden=true},open?6400:3100);
 if(open&&!reduce&&document.body)celebrate()
}
const pupArticle=id=>[0,6,8,10,12,13,15,16].includes(id)?'o ':'a ';
const taskTitle=t=>({
 food:tx('Alimente {0}{1}','Feed {1}','Dale de comer a {1}',pupArticle(t.id),pups[t.id]),
 bath:tx('Dê banho n{0}{1}','Give {1} a bath','Baña a {1}',pupArticle(t.id),pups[t.id]),
 ball:tx('Jogue a bola e espere o cão voltar','Throw the ball and wait for the dog','Lanza la pelota y espera al perro'),
 pet:tx('Faça carinho n{0}{1}','Pet {1}','Acaricia a {1}',pupArticle(t.id),pups[t.id]),
 toy:tx('Use um brinquedo que você ganhou','Use a toy you won','Usa un juguete que ganaste')
})[t.kind];
const taskArt=t=>t.kind==='ball'?tennisIcon:t.kind==='toy'?toyPicture(0):careArt(t.kind==='pet'?'care':t.kind);
const coinsFor=n=>'<b class="careCoins">'+symbol('coin')+'+'+n+'</b>';
const checkedCare=()=>'<b class="careTick">'+icon('done')+'</b>';
function toyTile(i,c){
 const t=careToys[i],owned=t.need<=c.total;
 return '<button id="prizeToy'+i+'" class="toyTile'+(owned?' ready':'')+'" aria-label="'+
  (owned?tx('Brincar com ','Play with ','Jugar con ')+t.name:tx('{0}, {1} de {2} missões','{0}, {1} of {2} missions','{0}, {1} de {2} misiones',t.name,c.total,t.need))+'"'+(owned?'':' disabled')+'>'+
  toyPicture(i)+'<span>'+t.name+'</span><b>'+(owned?tx('Brincar','Play','Jugar'):icon('lock')+c.total+'/'+t.need)+'</b></button>'
}
function takeToy(i,id){
 if(!pasture||!hasPup(id)||!careToys[i]||careToday().total<careToys[i].need)return;
 if(pop.open)pop.close();$('carePrize').hidden=true;
 playCareToy(i,id);parkCredit('toy',id)
}
function doMission(index){
 if(!pasture)return;
 const c=careToday(),t=c.tasks[index];if(!t||t.done)return;
 fx('tap');
 if(t.kind==='ball'){pop.close();launchBall();return}
 if(t.kind==='toy'){takeToy(0,pasture.careDog);return}
 if(t.kind==='pet'){showCare(t.id);return}
 startCare(t.kind,t.id)
}
function showQuests(){
 if(!pasture)return;
 const c=careToday(),n=missionCount(c),all=n===3;
 $('carePrize').hidden=true;syncCareBar(c);
 const goals=c.tasks.map((t,i)=>'<button id="quest'+i+'" class="goal'+(t.done?' paid':'')+'"'+(t.done?' disabled':'')+'>'+
  '<i>'+taskArt(t)+'</i><span>'+taskTitle(t)+'</span>'+(t.done?checkedCare():coinsFor(t.coins))+'</button>').join('');
 const next=careToys.find(t=>t.need>c.total);
 const progress=next?(next.need-c.total===1?tx('Falta 1 missão para liberar o próximo brinquedo.','1 more mission to unlock the next toy.','Falta 1 misión para desbloquear el próximo juguete.'):tx('Faltam {0} missões para liberar o próximo brinquedo.','{0} more missions to unlock the next toy.','Faltan {0} misiones para desbloquear el próximo juguete.',next.need-c.total)):tx('Você liberou todos os brinquedos!','You unlocked every toy!','¡Desbloqueaste todos los juguetes!');
 const title=all?tx('Tudo feito! Amanhã tem mais.','All done! More tomorrow.','¡Todo listo! Mañana hay más.'):dayText(c.day)+' · '+tx('{0} de 3 concluídas','{0} of 3 done','{0} de 3 cumplidas',n);
 dialog(tx('Missões do parque','Park missions','Misiones del parque'),
  '<div class="missionList"><div class="questDate">'+title+'</div>'+goals+'</div>'+
  '<div class="toyRail"><div class="toyTitle"><strong>'+tx('Brinquedos','Toys','Juguetes')+'</strong><span>'+c.total+(c.total===1?tx(' missão',' mission',' misión'):tx(' missões',' missions',' misiones'))+'</span></div>'+
  '<div class="toyLine">'+careToys.map((_,i)=>toyTile(i,c)).join('')+'</div>'+
  '<small>'+progress+'</small></div>'+
  btn('questCare',careArt('care')+tx('Cuidar dos cães','Care for the dogs','Cuidar a los perros'),'careLink'),'questBoard');
 c.tasks.forEach((t,i)=>{if(!t.done)$('quest'+i).onclick=()=>doMission(i)});
 careToys.forEach((t,i)=>{if(t.need<=c.total)$('prizeToy'+i).onclick=()=>takeToy(i,pasture.careDog)});
 $('questCare').onclick=()=>showCare(c.tasks.find(t=>!t.done&&t.id>=0)?.id??pasture.careDog)
}

// A little patch of the park for close-up activities. The actual unlocked
// puppy rig sits between the illustrated background and tub or food bowl.
function careBackdrop(picnic){
 const fence=Array.from({length:18},(_,i)=>'<path d="M'+(i*26-15)+' 170v-42l8-8 8 8v42" fill="#fff6d7" stroke="#ffe5ae" stroke-width="3"/>').join('');
 const flowers=[[35,190,1],[60,226,.82],[280,182,.76],[381,213,1.1],[327,247,.74],[15,235,.72],[344,180,.82],[89,199,.6]].map(([x,y,s],i)=>
  '<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M0 8v14m0-2q-10 0-11-9 10 1 11 9" stroke="#429a60" stroke-width="2" fill="#429a60"/>'+
  [0,72,144,216,288].map(angle=>'<ellipse cy="-6" rx="4" ry="5" transform="rotate('+angle+')" fill="'+(i%3?'#fffced':'#ff8d9e')+'"/>').join('')+'<circle r="4.6" fill="#ffbb20"/></g>').join('');
 return svg('0 0 400 270',
  '<circle cx="321" cy="51" r="37" fill="#fffbd7" opacity=".43"/><circle cx="321" cy="51" r="27" fill="#fff9bb"/>'+
  '<path fill="#fff" opacity=".84" d="M2 65q-2-20 20-18Q27 21 51 32q20 0 22 17 26-5 24 16ZM255 85q1-18 21-15 14-18 31 1 20 0 20 14Z"/>'+
  '<path fill="#70c9ab" d="M0 142Q69 48 184 127Q302 53 400 124V186H0Z"/><path d="M0 149Q110 82 212 142T400 114V178H0Z" fill="#a6dc74"/>'+
  '<g fill="#6bc559"><circle cx="14" cy="102" r="59"/><circle cx="62" cy="119" r="44"/><circle cx="398" cy="100" r="62"/><circle cx="338" cy="133" r="35"/></g>'+
  '<g fill="#9bdb5e"><circle cx="9" cy="83" r="41"/><circle cx="52" cy="98" r="25"/><circle cx="402" cy="83" r="44"/></g>'+
  '<path stroke="#ffe7b7" stroke-width="9" d="M0 142h400"/>'+fence+
  '<path fill="#bcf076" d="M0 157Q119 169 220 157T400 159V270H0Z"/><path fill="#91d963" d="M0 177Q145 159 306 178Q357 189 400 175V270H0Z"/>'+
  '<path fill="#77c86a" d="M0 217Q104 237 219 218T400 211V270H0Z"/>'+flowers+
  (picnic?'<path d="M106 188h188l56 82H50Z" fill="#ffedc4"/><path stroke="#ff8b74" opacity=".63" stroke-width="14" d="M122 189l-39 81m77-81-19 81m59-81v81m40-81 19 81m19-81 39 81M98 203h204M79 231h242M61 259h278"/>':'')+
  '<ellipse cx="200" cy="235" rx="110" ry="15" fill="#234739" opacity=".21"/>','careHill')
}
const pawStar='<path fill="#fffde3" stroke="#ffbf26" stroke-width="2" stroke-linejoin="round" d="M16 1q1 13 14 15-14 2-14 15Q14 17 2 16 15 14 16 1Z"/>';
const starsCare=()=>'<i class="shineCare">'+[0,1,2,3].map(i=>svg('0 0 32 32',pawStar,'shine'+i)).join('')+'</i>';
function careBubbles(){
 return '<div class="suds">'+Array.from({length:22},(_,i)=>{
  const x=i<=10?20+i*5:29+(i-11)*3.3;
  return '<i style="left:'+x+'%;top:'+(i<11?58+(i*8%9):6+(i*6%8))+'%;width:'+(5+i*7%6)+'%;animation-delay:-'+(i*.39)+'s"></i>'
 }).join('')+'</div>'
}
function closeUp(id,kind){
 const meal=kind==='food',wash=kind==='bath',d=careToday();
 return careBackdrop(meal)+'<div class="closeUp">'+puppy(id,true)+'</div>'+
  (wash?careBubbles()+careArt('tub','bathTub')+'<i class="washTool" id="washTool"></i>':'')+
  (meal?careArt('bowl','bowlCare'):'')+(wash||meal||d.met['bath-'+id]?starsCare():'')+
  '<div class="careHearts">'+heartIcon+heartIcon+heartIcon+'</div>'
}
const careName=id=>'<div class="careName"><strong>'+pups[id]+'</strong><span>'+breeds[id]+'</span></div>';
const carePaths=['food','bath','play','pet'],actionNames=[tx('Comida','Food','Comida'),tx('Banho','Bath','Baño'),tx('Brincar','Play','Jugar'),tx('Carinho','Pet','Mimos')];
function showCare(id=state.pet){
 if(!pasture||!hasPup(id))return;
 selectCareDog(id);$('carePrize').hidden=true;
 const c=careToday(),todo=c.tasks.filter(t=>!t.done&&t.id===id),next=todo[0],wish=pupWish(id);
 const controls=carePaths.map((type,i)=>{
  const label=actionNames[i],task=todo.find(t=>t.kind===type);
  const badge=task?coinsFor(task.coins):wish!==type&&c.met[type+'-'+id]?checkedCare():'';
  return '<button id="choose'+type+'" class="pickCare '+type+(wish===type?' wanted':'')+'">'+
   wishArt(type)+'<span>'+label+'</span>'+
   badge+'</button>'
 }).join('');
 const n=missionCount(c),toy=careToys.findLastIndex(t=>t.need<=c.total);
 const msg=wish?needWords(id):next?taskTitle(next)+'.':tx('{0} está feliz!','{0} is happy!','¡{0} está feliz!',pups[id]);
 dialog(tx('Cuidar','Care','Cuidar'), '<div class="careView"><div class="careScene" id="careScene">'+closeUp(id,'home')+
  '<button id="prevDog" class="circle" aria-label="'+tx('Cão anterior','Previous dog','Perro anterior')+'">'+icon('prevDog')+'</button><button id="nextDog" class="circle" aria-label="'+tx('Próximo cão','Next dog','Siguiente perro')+'">'+icon('nextDog')+'</button></div>'+
  careName(id)+'</div><div class="careFoot"><div id="fullVitals">'+pupMeters(id)+'</div><div id="careTalk" role="status">'+msg+'</div>'+
  '<div class="careChoices">'+controls+'</div>'+
  '<div class="careGo">'+btn('seeMissions',careArt('missions')+tx('Missões · ','Missions · ','Misiones · ')+n+'/3','careLink')+
  (toy>=0?btn('seeToys',toyPicture(toy)+tx('Brinquedos','Toys','Juguetes'),'careLink'):'')+'</div></div>','careHouse');
 const rotate=step=>{fx('tap');showCare((id+countPets()+step)%countPets())};
 $('prevDog').onclick=()=>rotate(-1);$('nextDog').onclick=()=>rotate(1);
 $('seeMissions').onclick=showQuests;
 if(toy>=0)$('seeToys').onclick=showQuests;
 $('choosefood').onclick=()=>startCare('food',id);
 $('choosebath').onclick=()=>startCare('bath',id);
 $('chooseplay').onclick=()=>showPupPlay(id);
 const love=()=>{
  if(!pop.open||pop.className!=='careHouse'||pasture?.careDog!==id)return;
  improvePup('pet',id);const reward=completeCare('pet',id);if(!reward)fx('dog');
  updateOpenMeters(id);
  const scene=$('careScene');scene.classList.add('happy');
  $('choosepet').innerHTML=careArt('care')+tx('<span>Carinho</span>','<span>Pet</span>','<span>Mimos</span>')+checkedCare();
  $('careTalk').innerHTML=tx('{0} adorou o carinho!','{0} loved it!','¡A {0} le encantó!',pups[id])+(reward?coinsFor(reward.coins):'');
  $('seeMissions').innerHTML=careArt('missions')+tx('Missões · ','Missions · ','Misiones · ')+missionCount(state.care)+'/3';
  setTimeout(()=>scene.classList.remove('happy'),1450);
  if(reward)careSuccess(id,'pet',reward)
 };
 $('choosepet').onclick=love;
 $('careScene').onclick=e=>{if(!e.target.closest('button'))love()}
}
const stepBath=[tx('Ensaboar','Lather','Enjabonar'),tx('Enxaguar','Rinse','Enjuagar'),tx('Secar','Dry','Secar')];
function startCare(kind,id){
 if(!pasture||!hasPup(id)||!['food','bath'].includes(kind))return;
 const meal=kind==='food',action=meal?tx('Comida','Food','Comida'):tx('Banho','Bath','Baño'),name=pups[id];
 selectCareDog(id);
 const label=step=>meal?tx('Dar uma porção','Give a serving','Dar una porción'):stepBath[step];
 const desc=step=>meal?tx('Toque na tigela ou arraste até {0}{1}.','Tap the bowl or drag it to {1}.','Toca el plato o arrástralo hasta {1}.',pupArticle(id),name):[
  tx('Passe a esponja no pelo d{0}{1}.','Rub the sponge on {1}.','Pasa la esponja por el pelo de {1}.',pupArticle(id),name),tx('Use o chuveirinho para tirar a espuma.','Use the shower to rinse off the foam.','Usa la ducha para quitar la espuma.'),tx('Seque o pelo com a toalha.','Dry the fur with the towel.','Seca el pelo con la toalla.')
 ][step];
 const tool=i=>meal?'food':['bath','shower','towel'][i];
 dialog(action+' · '+name,
  '<div class="careView"><button id="careScene" class="careScene '+kind+' act0" aria-label="'+label(0)+'">'+closeUp(id,kind)+'</button></div>'+
  '<div class="careFoot"><div class="careMeter" id="careMeter"></div><div role="status" id="careTalk"></div>'+
  btn('careStep','')+btn('careBack',tx('Voltar aos cuidados','Back to care','Volver a los cuidados'),'careLink')+'</div>','careAction');
 const scene=$('careScene'),next=$('careStep'),back=$('careBack');
 let step=0,busy=false,alive=()=>pop.open&&pop.className==='careAction'&&$('careStep')===next;
 function renderStep(){
  scene.className='careScene '+kind+' act'+step;
  const txt=step===3?(meal?tx('Hora da última mordida!','Time for the last bite!','¡Hora del último bocado!'):tx('Banho completo!','Bath complete!','¡Baño completo!')):desc(step);
  $('careTalk').textContent=txt;
  $('careMeter').innerHTML=[0,1,2].map(i=>'<i class="'+(i<step?'lit':'')+'"></i>').join('')+
    '<span>'+step+tx(' de 3',' of 3',' de 3')+'</span>';
  if(step<3){
   scene.setAttribute('aria-label',label(step));next.innerHTML=careArt(tool(step))+label(step)
  }
 }
 function advance(){
  if(!alive()||busy||step>=3||drag)return;
  busy=true;next.disabled=true;scene.disabled=true;
  if(!meal)$('washTool').innerHTML=careArt(tool(step));
  step++;renderStep();scene.classList.add('working');
  if(meal)fx('crunch');else fx(step===2?'rinse':'suds');
  if(step===3)improvePup(kind,id);
  const reward=step===3?completeCare(kind,id):null;
  setTimeout(()=>{
   if(!alive())return;
   if(step===3){careSuccess(id,kind,reward);return}
   scene.classList.remove('working');
   busy=false;next.disabled=false;scene.disabled=false
  },reduce?0:step===3?850:690)
 }
 renderStep();next.onclick=advance;back.onclick=()=>showCare(id);
 // Both a tap and a short rub/drag work. A single pointer sequence can only
 // serve one portion or apply one tool, even on browsers with synthetic clicks.
 let drag=null;
 scene.onpointerdown=e=>{
  if(busy||drag||e.isPrimary===false||e.button>0)return;
  drag={x:e.clientX,y:e.clientY,id:e.pointerId,d:0};
  scene.setPointerCapture?.(e.pointerId);
  if(!meal)$('washTool').innerHTML=careArt(tool(step))
 };
 scene.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const box=scene.getBoundingClientRect();
  drag.d+=Math.hypot(e.clientX-drag.x,e.clientY-drag.y);
  drag.x=e.clientX;drag.y=e.clientY;
  if(drag.d<5)return;
  scene.classList.add('dragging');
  scene.style.setProperty('--px',edgeOf(e.clientX-box.left,box.width*.1,box.width*.9)+'px');
  scene.style.setProperty('--py',edgeOf(e.clientY-box.top,box.height*.15,box.height*.85)+'px')
 };
 const release=()=>{drag=null;scene.classList.remove('dragging')};
 scene.onpointercancel=release;
 scene.onpointerup=e=>{if(drag?.id!==e.pointerId)return;release();advance()};
 scene.onclick=e=>{if(!e.detail)advance()}
}
function careSuccess(id,kind,reward){
 if(!pasture)return;
 const c=careToday(),i=reward?.unlock??-1,first=c.tasks.findIndex(t=>!t.done);
 const name=pups[id],msg=({food:tx('{0} adorou a comida!','{0} loved the food!','¡A {0} le encantó la comida!',name),bath:tx('{0} está de banho tomado!','{0} is squeaky clean!','¡{0} quedó bien limpio!',name),pet:tx('{0} adorou o carinho!','{0} loved it!','¡A {0} le encantó!',name)})[kind];
 const loot=i>=0?'<div class="unlockToy">'+toyPicture(i)+'<span>'+tx('Você ganhou','You won','Ganaste')+'<strong>'+careToys[i].name+'</strong></span></div>':'';
 const title=i>=0?tx('Brinquedo novo!','New toy!','¡Juguete nuevo!'):reward?tx('Missão cumprida!','Mission complete!','¡Misión cumplida!'):tx('Muito carinho!','So much love!','¡Mucho cariño!');
 const call=i>=0?tx('Brincar agora','Play now','Jugar ahora'):first>=0?tx('Próxima missão','Next mission','Siguiente misión'):tx('Ver brinquedos','See toys','Ver juguetes');
 dialog(title,
  '<div class="careView"><div class="careScene happy">'+closeUp(id,'home')+'</div></div>'+
  '<div class="careFoot"><div role="status" id="careTalk">'+msg+'</div>'+pupMeters(id)+
  (reward?'<div class="paidCare">'+coinsFor(reward.coins)+'<span>'+tx('Saldo de {0} moedas','You have {0} coins','Tienes {0} monedas',state.coins)+'</span></div>':'')+
  loot+btn('nextCare',call)+btn('careBack',tx('Voltar aos cuidados','Back to care','Volver a los cuidados'),'careLink')+'</div>','careResult');
 $('nextCare').onclick=()=>{
  if(i>=0)takeToy(i,id);
  else if(first>=0&&state.care.day===c.day)doMission(first);
  else showQuests()
 };
 $('careBack').onclick=()=>showCare(id);
 fx(reward?'wow':'dog')
}
