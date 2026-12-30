'use strict';
function resumeStory(){start(state.frontier?.id===state.clear?state.clear:state.slots.story?.id??Math.min(state.clear,campaign-1),true)}
function info(type){
 if(won)return;fx('tap');
 const isDay=type==='daily',d=today(),inType=kind===type;
 let run=d;while(paid(run))run--;
 if(run===d){run--;while(paid(run))run--}
 const streak=d-run-(paid(d)?0:1);
 const exit=!ordinary()?btn('retStory',tx('Voltar à campanha','Back to levels','Volver a los niveles'),'alt'):'';
 if(isDay){
  const level=levels[puzzleForDay(d)];
  const week=Array.from({length:7},(_,j)=>{
   const date=d+j-6;
   return '<span class="'+(paid(date)?'tick':'')+'">'+(paid(date)?icon('done'):new Date(date*86400000).getUTCDate())+'</span>'
  }).join('');
  const title=paid(d)?tx('Desafio concluído','Challenge complete','Desafío completado'):(tx('Desafio ','Challenge ','Desafío ')+level.n+' × '+level.n);
  const reward=paid(d)?tx('O próximo desafio chega à meia-noite.','The next challenge arrives at midnight.','El próximo desafío llega a medianoche.'):tx('Ganhe <b>30 moedas</b> e até 6 de bônus.','Win <b>30 coins</b> and up to 6 bonus.','Gana <b>30 monedas</b> y hasta 6 de bono.');
  const mystery=level.liar!=null?'<p>'+tx('<b>Mistério!</b> Um cão errou por um passo. Use <b>Acusar</b> para marcá-lo.','<b>Mystery!</b> One dog is off by one step. Use <b>Accuse</b> to pick it.','<b>¡Misterio!</b> Un perro falló por un paso. Usa <b>Acusar</b> para marcarlo.')+'</p>':'';
  const record=streak+(streak===1?tx(' dia seguido',' day in a row',' día seguido'):tx(' dias seguidos',' days in a row',' días seguidos'))+' · '+Object.keys(state.dailyDone).length+tx(' no total',' in total',' en total');
  dialog(tx('Diário','Daily','Diario'),giftHTML()+'<span class="ribbon">'+dayText(d)+'</span><h3>'+title+'</h3><p>'+reward+'</p>'+mystery+
   btn('enter',paid(d)?tx('Repetir desafio','Replay challenge','Repetir desafío'):tx('Jogar desafio','Play challenge','Jugar desafío'))+exit+'<div class="week">'+week+'</div><small>'+record+'</small>'+btn('fromCalendar',careArt('missions')+''+tx('Missões do parque','Park missions','Misiones del parque')+' · '+dayCareCount()+'/3','careLink'),'calendar');
  $('fromCalendar').onclick=()=>{pop.close();openYard();showQuests()}
 }else{
  dialog(tx('Cão mentiroso','Lying dog','Perro mentiroso'),symbol('case','bigIcon')+'<p>'+tx('<b>Um cão está mentindo.</b> Se ele mostra 2, o osso mais próximo está a 1 ou 3 passos. Os outros dizem a verdade.','<b>One dog is lying.</b> If it shows 2, the nearest bone is 1 or 3 steps away. The others tell the truth.','<b>Un perro está mintiendo.</b> Si muestra 2, el hueso más cercano está a 1 o 3 pasos. Los demás dicen la verdad.')+'</p><p>'+tx('Toque em <b>Acusar</b> e depois no cão suspeito. A marca roxa mostra sua escolha. Acerte os ossos e a acusação para vencer.','Tap <b>Accuse</b> and then the suspect. The purple mark shows your choice. Get the bones and the accusation right to win.','Toca <b>Acusar</b> y luego al perro sospechoso. La marca morada muestra tu elección. Acierta los huesos y la acusación para ganar.')+'</p><small>'+tx('Treino sem penalidade. Na campanha, o mistério começa na fase 20.','Practice has no penalty. In the main levels, mysteries start at level 20.','Práctica sin penalización. En la campaña, el misterio empieza en el nivel 20.')+'</small>'+btn('enter',tx('Jogar treino','Play practice','Jugar práctica'))+exit)
 }
 if(isDay)$('takeGift').onclick=()=>{
  const amount=collectGift();if(!amount)return;
  syncBar();centerButton();info('daily');fx('wow');
  const note=pop.querySelector('.gift-note');note.setAttribute('role','status');note.textContent=tx('+{0} moedas! Seu saldo agora é de {1}.','+{0} coins! You now have {1}.','¡+{0} monedas! Ahora tienes {1}.',amount,state.coins)
 };
 $('enter').onclick=()=>{if(inType&&(!daily()||day===d))pop.close();else start(state.pos,true,type)};
 if(!ordinary())$('retStory').onclick=resumeStory
}
function levelPicker(page=Math.floor(state.pos/20)){
 if(won)return;
 const end=Math.ceil(campaign/20)-1;
 const startAt=page*20;
 const current=ordinary()?state.pos:state.slots.story?.id;
 const tiles=levels.slice(startAt,startAt+20).map((l,j)=>{
  const i=startAt+j;
  return '<button class="'+(i===current?'current ':'')+(i<state.clear?'ok ':'')+(l.liar!=null?'liar':'')+'" aria-label="'+tx('Fase ','Level ','Nivel ')+(i+1)+(l.liar!=null?tx(', mistério',', mystery',', misterio'):'')+'" data-level="'+i+'" '+(i>state.clear?'disabled':'')+'>'+(i+1)+'</button>'
 }).join('');
 dialog(tx('Fases','Levels','Niveles'),'<small>'+tx('{0} de 2.000 concluídas','{0} of 2,000 complete','{0} de 2000 superados',state.clear.toLocaleString(LOCALE))+'</small><div class="pages">'+btn('prev',tx('Antes','Previous','Antes'),'turn')+'<select id="jump" aria-label="'+tx('Faixa de fases','Level range','Rango de niveles')+'">'+Array.from({length:end+1},(_,i)=>'<option '+(page===i?'selected':'')+' value="'+i+'">'+(i*20+1)+' – '+(i*20+20)+'</option>').join('')+'</select>'+btn('after',tx('Depois','Next','Después'),'turn')+'</div><div class="list">'+tiles+'</div><small>'+tx('O losango roxo indica um mistério.','A purple diamond marks a mystery.','El rombo morado indica un misterio.')+'</small>'+btn('latest',tx('Ir à fase ','Go to level ','Ir al nivel ')+Math.min(state.clear+1,campaign))+btn('reset',tx('Recomeçar esta fase','Restart this level','Reiniciar este nivel'),'alt'));
 $('prev').disabled=page<=0;$('after').disabled=page>=end;
 $('prev').onclick=()=>levelPicker(page-1);$('after').onclick=()=>levelPicker(page+1);$('jump').onchange=e=>levelPicker(+e.target.value);
 const go=i=>{if(i>state.clear)return;if(i===current&&ordinary())pop.close();else start(i,true)};
 pop.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>go(+b.dataset.level));
 $('latest').onclick=()=>go(Math.min(state.clear,campaign-1));$('reset').onclick=()=>start(state.pos,false,kind)
}
function collection(active=state.pet){
 if(won)return;
 state.unseen=false;saved();$('pack').classList.toggle('hasNew',false);
 const locked=state.clear<unlockAt[active];
 const box=pups.map((name,i)=>'<button data-pet="'+i+'" class="'+(i===active?'cur ':'')+(i>=countPets()?'locked':'')+'" aria-label="'+name+'">'+puppy(i)+'<span>'+name+'</span>'+(i>=countPets()?icon('lock'):i===state.pet?icon('done'):'')+'</button>').join('');
 dialog(tx('Meus cães','My dogs','Mis perros'),'<div class="profile"><button class="selected" id="portrait" aria-label="'+tx('Fazer carinho','Pet the dog','Acariciar')+'">'+puppy(active,true)+'</button><div><strong>'+pups[active]+'</strong><span>'+breeds[active]+'</span><small>'+tx('{0} de {1} na coleção','{0} of {1} collected','{0} de {1} en la colección',countPets(),pups.length)+'</small></div></div>'+(locked?'':'<div id="collectionVitals">'+pupMeters(active)+'</div>')+'<div class="kennel">'+box+'</div>'+(locked?'<p>'+tx('Vença a fase <b>{0}</b> para acolher {1}.','Beat level <b>{0}</b> to adopt {1}.','Supera el nivel <b>{0}</b> para adoptar a {1}.',unlockAt[active],pups[active])+'</p>':btn('favorite',active===state.pet?tx('Visitar no parque','Visit in the park','Visitar en el parque'):tx('Escolher ','Choose ','Elegir a ')+pups[active])+btn('careFromPack',careArt('care')+tx('Cuidar de ','Care for ','Cuidar a ')+pups[active],'careLink'))+btn('parkGoals',tx('Conquistas do parque','Park achievements','Logros del parque'),'alt'),'friends');
 $('parkGoals').onclick=parkGoals;
 const portrait=$('portrait');
 portrait.onclick=()=>{if(!locked){improvePup('pet',active);$('collectionVitals').innerHTML=pupMeters(active);if(pasture)parkCredit('pet',active)}fx('dog');portrait.classList.add('happy');setTimeout(()=>portrait.classList.remove('happy'),1200)};
 pop.querySelectorAll('[data-pet]').forEach(b=>b.onclick=()=>{fx('dog');collection(+b.dataset.pet)});
 if(!locked)$('careFromPack').onclick=()=>{pop.close();if(yard.hidden)openYard();showCare(active)};
 if(!locked)$('favorite').onclick=()=>{
  if(active===state.pet){pop.close();if(yard.hidden)openYard(active);else callPup(active);return}
  state.pet=active;fx('wow');saved();cast=lineup();syncBar();
  board.dogs.forEach(([d,n],j)=>cells[d].innerHTML=puppy(cast[j])+'<span class="num">'+n+'</span>');render();tipDefault();
  if(!yard.hidden){pop.close();callPup(active);return}collection(active)
 }
}
function help(){
 if(won)return;fx('tap');
 const row=(pic,txt)=>'<div class="line">'+pic+'<span>'+txt+'</span></div>';
 dialog('Menu',menuTiles()+'<h3>'+tx('Como jogar','How to play','Cómo jugar')+'</h3>'+row(bone,tx('Coloque <b>um osso por cor</b>. Toque em outra casa da mesma cor para mover o osso.','Place <b>one bone per color</b>. Tap another tile of the same color to move the bone.','Pon <b>un hueso por color</b>. Toca otra casilla del mismo color para mover el hueso.'))+row(puppy(0),tx('Cada número indica a distância até o <b>osso mais próximo</b>. Conte para os lados, para cima e para baixo, sem diagonais.','Each number is the distance to the <b>nearest bone</b>. Count sideways, up and down, never diagonally.','Cada número indica la distancia hasta el <b>hueso más cercano</b>. Cuenta hacia los lados, arriba y abajo, sin diagonales.'))+row(paw,tx('Toque em um cão para seguir a pista dele. Um osso pode atender vários cães.','Tap a dog to follow its clue. One bone can work for several dogs.','Toca a un perro para seguir su pista. Un hueso puede servir a varios perros.'))+row(icon('X'),tx('Risque casas descartadas. Toque de novo para apagar. Uma dica é grátis. Toque de novo em Dica para ver o superfaro opcional.','Mark the tiles you ruled out. Tap again to erase. Hints are free. Tap Hint again to see the optional Super Nose.','Tacha las casillas descartadas. Toca otra vez para borrar. La ayuda es gratis. Toca Ayuda de nuevo para ver el superolfato opcional.'))+row(heartIcon,tx('Com zero corações, assista a um anúncio opcional para <b>continuar com 1 coração</b> ou recomece a fase grátis com 3. Cada erro diferente custa 1 coração.','At zero hearts, watch an optional video to <b>keep going with 1 heart</b> or restart for free with 3. Each different mistake costs 1 heart.','Con cero corazones, mira un video opcional para <b>seguir con 1 corazón</b> o reinicia gratis con 3. Cada error diferente cuesta 1 corazón.'))+row(careArt('care'),tx('No <b>Parque</b>, toque no cão para ver suas barras ou no balão para atender ao pedido. A fome diminui ao comer. O banho melhora a higiene, e brincar aumenta a felicidade. Cumpra <b>Missões</b> para ganhar moedas e brinquedos.','In the <b>Park</b>, tap a dog to see its bars or a bubble to grant its wish. Food lowers hunger. A bath improves hygiene, and playing raises happiness. Complete <b>Missions</b> to earn coins and toys.','En el <b>Parque</b>, toca a un perro para ver sus barras o el globo para cumplir su deseo. El hambre baja al comer. El baño mejora la higiene y jugar aumenta la felicidad. Cumple <b>Misiones</b> para ganar monedas y juguetes.'))+row(symbol('case'),tx('Nos mistérios um cão erra por <b>um passo</b>. Toque em Acusar e escolha o cão. Para trocar, toque na lupa e escolha outro.','In mysteries, one dog is off by <b>one step</b>. Tap Accuse and pick the dog. To change, tap the magnifier and pick another.','En los misterios un perro falla por <b>un paso</b>. Toca Acusar y elige al perro. Para cambiar, toca la lupa y elige otro.'))+'<small>'+(saving?tx('O progresso fica salvo neste aparelho.','Your progress is saved on this device.','El progreso se guarda en este dispositivo.'):tx('Não foi possível salvar o progresso neste aparelho.','Your progress could not be saved on this device.','No se pudo guardar el progreso en este dispositivo.'))+'</small>'+btn('back',tx('Voltar ao jogo','Back to the game','Volver al juego'))+btn('reset',tx('Recomeçar fase','Restart level','Reiniciar nivel'),'alt'),'mainMenu');
 wireMenuTiles();
 $('train').onclick=tutorial;
 $('coachToggle').onclick=()=>{pop.close();switchCoach(!!state.guideOff)};
 $('back').onclick=()=>pop.close();$('reset').onclick=()=>start(state.pos,false,kind)
}
$('daily').onclick=()=>info('daily');$('case').onclick=()=>info('practice');
$('phase').onclick=()=>{if(won)return;fx('tap');if(ordinary())levelPicker();else resumeStory()};
$('help').onclick=help;$('pack').onclick=()=>{fx('tap');collection()};$('yard').onclick=()=>openYard();
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pop.open&&!yard.hidden)closePark()});
window.parkCustomize(state.wear,false);
if(state.active==='daily'&&state.slots.daily?.id===today())start(state.pos,true,'daily');
else if(state.active==='practice'&&state.slots.practice)start(state.pos,true,'practice');
else resumeStory();

// A tela inicial (sidekin-home.js) abre em seguida; o tutorial começa no primeiro Jogar.
document.addEventListener('visibilitychange',()=>{if(!document.hidden){syncBar();if(pop.open&&pop.querySelector('#takeGift'))info('daily')}});

function parkGoals(){
 const thresholds=[0,200,400,800,1200,1600],names=[tx('Original','Classic','Original'),tx('Menta','Mint','Menta'),tx('Rosa','Pink','Rosa'),tx('Azul','Blue','Azul'),tx('Lavanda','Lavender','Lavanda'),tx('Ouro','Gold','Oro')];
 const zones=[tx('Jardim original','Classic garden','Jardín original'),tx('Bosque de outono','Autumn woods','Bosque de otoño'),tx('Jardim de primavera','Spring garden','Jardín de primavera'),tx('Parque ao luar','Moonlit park','Parque a la luz de la luna')];
 const gates=[0,600,1100,1900];
 const option=(id,title,at,selected,color)=>'<button id="'+id+'" class="goalCard '+(selected?'equipped':'')+'" '+(state.clear<at?'disabled':'')+'><i style="--swatch:'+color+'"></i><span><b>'+title+'</b><small>'+(state.clear<at?tx('Fase ','Level ','Nivel ')+at:selected?tx('Em uso','In use','En uso'):tx('Usar','Use','Usar'))+'</small></span>'+(state.clear<at?icon('lock'):selected?icon('done'):'')+'</button>';
 dialog(tx('Conquistas do parque','Park achievements','Logros del parque'),'<h3>'+tx('Coleiras da coleção','Collars','Collares')+'</h3><div class="goalGrid">'+names.map((n,i)=>option('collar'+i,n,thresholds[i],(state.collar||0)===i,collarColors[i]||'#f8d382')).join('')+'</div>'+
 '<h3>'+tx('Temas do parque','Park themes','Temas del parque')+'</h3><div class="goalGrid">'+zones.map((n,i)=>option('zone'+i,n,gates[i],(state.zone||0)===i,['#93d977','#e8a757','#f8a7ce','#7d85bc'][i])).join('')+'</div>'+
 btn('goPack',tx('Voltar à coleção','Back to my dogs','Volver a mis perros')),'milestone');
 names.forEach((n,i)=>{const b=$('collar'+i);b.disabled=state.clear<thresholds[i];b.onclick=()=>{
  if(b.disabled)return;state.collar=i;saved();syncBar();
  board.dogs.forEach(([d,r],j)=>cells[d].innerHTML=puppy(cast[j])+'<span class="num">'+r+'</span>');
  if(pasture)for(const a of pasture.dogs)a.body.innerHTML=runnerSVG(a.id);
  parkGoals()
 }});
 zones.forEach((n,i)=>{const b=$('zone'+i);b.disabled=state.clear<gates[i];b.onclick=()=>{if(b.disabled)return;state.zone=i;saved();applyZone();parkGoals()}});
 $('goPack').onclick=()=>collection()
}
function applyZone(){
 const filters=['none','hue-rotate(-29deg) saturate(1.12)','hue-rotate(18deg) saturate(1.23)','hue-rotate(92deg) saturate(.75) brightness(.72)'];
 $('park').style.filter=filters[state.zone||0]||'none';
}
applyZone();
