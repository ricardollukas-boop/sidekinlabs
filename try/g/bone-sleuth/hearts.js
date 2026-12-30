'use strict';
const heartIcon=svg('0 0 38 38','<path stroke="var(--rim,#89273a)" stroke-width="2.6" fill="var(--berry,#fa5166)" d="M19 34C15 32 2 23 2 13C2 3 13-1 19 8C25-1 36 3 36 13C36 23 23 32 19 34Z"/><path d="M7 13Q7 9 11 8" stroke="white" stroke-width="3" stroke-linecap="round"/>','hp');
let lives=3,hurtKeys=[],eligible=false;
const noHearts=()=>!trained()&&lives===0;
const heartKey=()=>kind+'-'+puzzleId;
function startHearts(){
 eligible=ordinary()?state.pos===state.clear:daily()&&!paid(day);
 state.losses=state.losses||{};
 const log=state.losses[heartKey()];
 // Old attempts saved just the list of errors. A continue restores a heart
 // without erasing the error history or charging for the same mistake twice.
 const prior=Array.isArray(log)?log:log?.keys;
 hurtKeys=!trained()&&Array.isArray(prior)?[...prior]:[];
 lives=trained()?3:Number.isInteger(log?.remaining)&&log.remaining>=0&&log.remaining<=3?log.remaining:Math.max(0,3-hurtKeys.length);
 hideRescue();
 drawHearts()
}
function drawHearts(){
 const el=$('hearts');el.hidden=trained();
 el.setAttribute('aria-label',tx('{0} de 3 corações. Entenda as tentativas','{0} of 3 hearts. How tries work','{0} de 3 corazones. Cómo funcionan los intentos',lives));
 el.innerHTML=[0,1,2].map(i=>'<i class="'+(i>=lives?'empty':'')+'">'+heartIcon+'</i>').join('');
}
$('hearts').onclick=()=>{
 if(won)return;
 fx('tap');dialog(tx('Três corações','Three hearts','Tres corazones'),'<div class="lifeRow">'+$('hearts').innerHTML+'</div><p>'+tx('Sem corações, você pode assistir a um anúncio opcional e <b>continuar com 1 coração</b> ou recomeçar a fase grátis com 3. Cada coração que sobrar vale 2 moedas extras na primeira vitória.','Out of hearts? You can watch an optional video and <b>keep going with 1 heart</b>, or restart the level for free with 3. Each heart you have left is worth 2 extra coins on your first win.','Sin corazones, puedes ver un video opcional y <b>seguir con 1 corazón</b> o reiniciar el nivel gratis con 3. Cada corazón que te quede vale 2 monedas extra en la primera victoria.')+'</p><p>'+tx('Você perde um se tentar pôr um osso perto demais ou completar um tabuleiro que não combina com as pistas. O mesmo erro só conta uma vez.','You lose one if you place a bone too close or fill a board that does not match the clues. The same mistake only counts once.','Pierdes uno si pones un hueso demasiado cerca o completas un tablero que no coincide con las pistas. El mismo error solo cuenta una vez.')+'</p><p><b>'+tx('Riscar, desfazer e pedir uma dica não gastam corações.','Marking, undoing and asking for a hint never cost hearts.','Tachar, deshacer y pedir ayuda no gastan corazones.')+'</b></p>'+btn('continueBoard',tx('Voltar ao jogo','Back to the game','Volver al juego')));
 $('continueBoard').onclick=()=>pop.close()
};
function loseHeart(key,reason){
 if(trained()||noHearts())return false;
 hideRescue();hideCoach();
 if(hurtKeys.includes(key))return false;
 hurtKeys.push(key);lives--;saveHearts();persist();drawHearts();
 const el=$('hearts');
 if(!reduce&&el.animate)el.animate([{transform:'scale(1)'},{transform:'scale(1.25) translateY(-2px)'},{transform:'scale(1)'}],{duration:410});
 tip(reason,true);
 $('tip').innerHTML='<b class="cost">−1'+heartIcon+'</b><span>'+reason+(lives===1?' <b>'+tx('Último coração!','Last heart!','¡Último corazón!')+'</b>':'')+'</span>';
 if(noHearts())endAttempt(reason);else offerCoach()
 return true
}
function saveHearts(){
 state.losses[heartKey()]={keys:[...hurtKeys],remaining:lives}
}
let rescueTimer;
function hideRescue(){
 clearTimeout(rescueTimer);$('plusLife').hidden=true
}
function resumeAttempt(){
 if(!noHearts()||won||promo)return;
 lives=1;saveHearts();drawHearts();persist();render();tipDefault();
 const badge=$('plusLife');
 badge.innerHTML=heartIcon+'<span>'+tx('+1 coração · Continue daqui!','+1 heart · Keep going!','+1 corazón · ¡Sigue desde aquí!')+'</span>';
 badge.hidden=false;rescueTimer=setTimeout(hideRescue,2050);
 fx('wow');
 if(focus>=0)cells[focus].focus({preventScroll:true})
}
function endAttempt(reason=tx('Você pode retomar a partida com todas as suas jogadas.','You can pick up the game with all your moves.','Puedes retomar la partida con todas tus jugadas.')){
 const label=ordinary()?tx('Fase ','Level ','Nivel ')+(state.pos+1):tx('Desafio diário','Daily challenge','Desafío diario');
 const friend=dogIndex(focus)>=0?cast[dogIndex(focus)]:state.pet;
 const same=heartKey();
 const progress=label+' · '+tx('{0} de {1} ossos','{0} of {1} bones','{0} de {1} huesos',bones.length,board.bones.length);
 const watch=btn('continueAd',symbol('video')+'<span><b>'+tx('Continuar com 1 coração','Keep going with 1 heart','Seguir con 1 corazón')+'</b><small>'+tx('Assistir ao anúncio opcional','Watch an optional video','Ver un video opcional')+'</small></span>','rescueAd');
 dialog(tx('Sem corações!','Out of hearts!','¡Sin corazones!'), '<div class="lostHead"><div class="outPup">'+puppy(friend,true)+'</div><div><span>'+progress+'</span><div class="lifeRow">'+$('hearts').innerHTML+'</div></div></div><div class="lastMistake">'+reason+'</div><p>'+tx('Quer continuar de onde parou?','Want to continue where you left off?','¿Quieres seguir donde quedaste?')+'</p>'+watch+btn('retry',tx('Recomeçar grátis com 3 corações','Restart free with 3 hearts','Reiniciar gratis con 3 corazones'),'next')+btn('retryHelp',tx('Recomeçar com uma dica','Restart with a hint','Reiniciar con una ayuda'),'alt'),'lost');
 $('continueAd').onclick=()=>{
  if(!noHearts()||promo||same!==heartKey()||won)return;
  rewarded(tx('Assista até o fim para voltar à partida com 1 coração.','Watch to the end to return with 1 heart.','Míralo hasta el final para volver con 1 corazón.'),complete=>{
   if(same!==heartKey()||!noHearts()||won)return;
   if(complete)resumeAttempt();else endAttempt(reason)
  },tx('Voltar sem ganhar o coração','Go back without the heart','Volver sin el corazón'))
 };
 const again=withHint=>{
  if(!noHearts()||promo||same!==heartKey())return;
  delete state.losses[heartKey()];
  const early=ordinary()&&state.pos<coachBook.length;
  if(withHint&&early)state.guideOff=false;
  fx('tap');start(state.pos,false,kind);
  if(withHint){
   if(early)showCoachMove();
   else clueHint()
  }
 };
 $('retry').onclick=()=>again(false);
 $('retryHelp').onclick=()=>again(true)
}
function checkComplete(){
 if(bones.length!==board.bones.length||trick()&&suspect<0||solved())return;
 const dog=board.dogs.find(x=>!ok(x));if(!dog)return;
 const [d,r]=dog,real=Math.min(...bones.map(i=>dist(i,d)));
 const why=trick()?tx('Confira os ossos e a acusação. Só um cão errou por 1 passo.','Check the bones and the accusation. Only one dog is off by 1 step.','Revisa los huesos y la acusación. Solo un perro falló por 1 paso.'):tx('{0} está a {1} do osso mais próximo. A pista pede {2}.','{0} is {1} from the nearest bone. The clue says {2}.','{0} está a {1} del hueso más cercano. La pista pide {2}.',nameAt(d),steps(real),steps(r));
 focus=d;render();bounce(d,true);fx('error');
 if(!loseHeart('b'+[...bones].sort((a,b)=>a-b).join('.')+'/'+suspect,why))tip(why+tx(' Tente mover um osso.',' Try moving a bone.',' Intenta mover un hueso.'),true)
}
