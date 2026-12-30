'use strict';
let promo=null,prize=null;
// No Android os vídeos vêm do AdMob (sidekin-faro.js). No navegador fica a prévia do próprio estúdio.
const nativeStore=()=>window.SidekinFaro?.native?window.SidekinFaro:null;
// A local, optional studio spot. It never loads an ad network or tracks a device.
function dismiss(){
 if(promo){stopPromo(false);return}
 if(noHearts())return;
 if(won)return;
 pop.close()
}
function stopPromo(full){
 const p=promo;if(!p)return;
 promo=null;clearInterval(p.timer);p.stop?.();pop.close();p.then(full)
}
function rewarded(label,then,cancelLabel=tx('Sair sem o bônus','Leave without the bonus','Salir sin el bono')){
 if(promo)return;
 const app=nativeStore();
 if(app){
  dialog(tx('Vídeo opcional','Optional video','Video opcional'),'<p>'+label+'</p><p>'+tx('Carregando vídeo…','Loading video…','Cargando video…')+'</p>'+btn('cancelspot',cancelLabel,'alt'),'sponsor');
  const p=promo={then};
  $('cancelspot').onclick=()=>{if(promo===p)stopPromo(false)};
  p.stop=app.video(ok=>{
   if(promo!==p)return;
   stopPromo(ok);if(!ok)app.toast(tx('O vídeo não terminou ou não está disponível agora.','The video did not finish or is not available right now.','El video no terminó o no está disponible ahora.'))
  })
  return
 }
 const face='<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M9 17Q17 4 30 7Q48 6 54 21Q62 48 40 54Q4 62 5 32Q5 23 9 17" fill="currentColor" stroke="#492960" stroke-width="3"/><path fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" d="M13 21Q18 13 25 14"/><circle cx="21" cy="31" r="4" fill="#28183c"/><circle cx="39" cy="31" r="4" fill="#28183c"/><path d="M25 37Q30 45 35 37" stroke="#28183c" stroke-width="3"/></svg>';
 dialog(tx('Anúncio da Sidekin Labs','Sidekin Labs ad','Anuncio de Sidekin Labs'),'<div class="spot"><div class="spot-title">PLOC!</div><div class="bubbles">'+Array.from({length:9},(_,j)=>'<i style="--i:'+j+';color:'+['#6af4d6','#ff8267','#ffda43','#6af4d6','#ffda43','#b997fa','#6af4d6','#ff8267','#ffda43'][j]+'">'+face+'</i>').join('')+'</div><span>'+tx('Junte as cores.<br>Resgate os filhotes!','Match the colors.<br>Rescue the puppies!','Junta los colores.<br>¡Rescata a los cachorros!')+'</span></div><p>'+label+'</p><progress max="6000" value="0" id="elapsed"></progress><small id="left">'+tx('6 segundos','6 seconds','6 segundos')+'</small>'+btn('cancelspot',cancelLabel,'alt'),'sponsor');
 const spot=promo={then,prev:performance.now(),elapsed:0};
 spot.timer=setInterval(()=>{
  if(promo!==spot)return;
  const t=performance.now();
  if(!document.hidden&&spot.prev!==null)spot.elapsed+=Math.min(200,Math.max(0,t-spot.prev));
  spot.prev=t;
  const elapsed=spot.elapsed;
  if(elapsed>=6000){stopPromo(true);return}
  $('elapsed').value=elapsed;const sec=Math.ceil((6000-elapsed)/1000);$('left').textContent=sec+(sec===1?tx(' segundo',' second',' segundo'):tx(' segundos',' seconds',' segundos'))
 },80);
 $('cancelspot').onclick=()=>{if(promo===spot)stopPromo(false)}
}
document.addEventListener('visibilitychange',()=>{
 if(promo)promo.prev=document.hidden?null:performance.now()
});
function boostMenu(){
 if(won||promo)return;
 const solveOne=()=>{
  focus=hint=-1;picking=false;setMode('place');
  const bad=bones.find(i=>!board.bones.includes(i))??marks.find(i=>board.bones.includes(i));
  if(bad!==undefined){touch(bad);tip(tx('O superfaro retirou uma marca incorreta.','Super Nose removed a wrong mark.','El superolfato quitó una marca incorrecta.'));return}
  if(trick()&&suspect!==board.liar){accuse(board.liar);if(!won)tip(tx('O superfaro encontrou o <strong>cão mentiroso</strong>.','Super Nose found the <strong>lying dog</strong>.','El superolfato encontró al <strong>perro mentiroso</strong>.'));return}
  const target=board.bones.find(i=>!bones.includes(i));if(target!==undefined){touch(target);if(!won)tip(tx('O superfaro posicionou <strong>um osso</strong> para você.','Super Nose placed <strong>one bone</strong> for you.','El superolfato colocó <strong>un hueso</strong> por ti.'))}
 };
 dialog(tx('Superfaro','Super Nose','Superolfato'),puppy(state.pet,true)+'<p>'+tx('O superfaro corrige um erro, identifica o cão mentiroso ou coloca um osso. A dica normal continua grátis.','Super Nose fixes a mistake, finds the lying dog or places a bone. The regular hint is still free.','El superolfato corrige un error, descubre al perro mentiroso o coloca un hueso. La ayuda normal sigue siendo gratis.')+'</p>'+btn('boost',symbol('video')+tx('Ver vídeo: 1 jogada','Watch video: 1 move','Ver video: 1 jugada'),'watch')+btn('goBack',tx('Usar a dica grátis','Use the free hint','Usar la ayuda gratis'),'alt'),'super');
 $('boost').onclick=()=>rewarded(tx('Uma jogada automática ao terminar.','One automatic move when it ends.','Una jugada automática al terminar.'),ok=>{if(ok)solveOne()});
 $('goBack').onclick=()=>{pop.close();clueHint()}
}
function finish(){
 if(won||noHearts()||!solved())return;
 hideRescue();const takeaway=coachSummary();won=true;renderCoach();fx('win');tipDefault();celebrate();
 const oldCount=countPets();let value=0;
 if(ordinary()&&state.pos===state.clear){
  delete state.frontier;state.clear++;value=trick()?20:10
 }else if(daily()&&!paid(day)){
  state.dailyDone[day]=true;value=30;
  let i=day;while(paid(i))i--;state.streak=day-i;
 }else if(trained()&&!state.solvedCase){
  state.solvedCase=true;value=15
 }
 const care=eligible&&value?2*lives:0;
 delete state.losses[heartKey()];
 value+=care;
 const added=countPets()>oldCount;
 if(added)state.unseen=true;
 state.coins+=value;
 prize={value,care,takeaway,extra:0,added,friend:added?countPets()-1:trick()?cast[dogIndex(suspect)]:state.pet};
 persist();syncBar();centerButton();winTimer=setTimeout(showPrize,730);window.SidekinFaro?.won(ordinary())
}
function showPrize(){
 const p=prize;if(!p||!won)return;
 const last=ordinary()&&state.pos===campaign-1;
 const title=last?tx('2.000 fases!','2,000 levels!','¡2000 niveles!'):trick()?tx('Caso resolvido!','Case closed!','¡Caso resuelto!'):daily()?tx('Desafio completo!','Challenge complete!','¡Desafío completo!'):tx('Faro certeiro!','Great nose!','¡Buen olfato!');
 const tag=ordinary()?tx('Fase {0} concluída','Level {0} complete','Nivel {0} superado',state.pos+1):daily()?tx('Desafio de ','Challenge: ','Desafío del ')+dayText(day):tx('Treino de mistério','Mystery practice','Práctica de misterio');
 const note=p.added?tx('<b>{0}</b> já está brincando no parque!','<b>{0}</b> is already playing in the park!','¡<b>{0}</b> ya está jugando en el parque!',pups[p.friend]):trick()?tx('{0} disse {1}. Distância real de {2}.','{0} said {1}. The real distance is {2}.','{0} dijo {1}. La distancia real es de {2}.',nameAt(suspect),steps(board.dogs[dogIndex(suspect)][1]),steps(Math.min(...bones.map(b=>dist(suspect,b))))):daily()?(state.streak===1?tx('Você completou 1 dia.','You completed 1 day.','Completaste 1 día.'):tx('Você completou {0} dias seguidos!','You completed {0} days in a row!','¡Completaste {0} días seguidos!',state.streak)):tx('{0} ossos encontrados.','{0} bones found.','{0} huesos encontrados.',board.bones.length);
 dialog(title,'<span class="ribbon">'+tag+'</span>'+puppy(p.friend,true)+'<p>'+note+'</p>'+p.takeaway+(p.value?'<div class="gain">'+symbol('coin')+' +'+(p.value+p.extra)+(p.extra?tx(' com bônus',' with bonus',' con bono'):'')+'</div>'+(p.care?'<small>'+tx('Inclui {0} moedas pelos corações.','Includes {0} coins for your hearts.','Incluye {0} monedas por los corazones.',p.care)+'</small>':''):'<small>'+tx('Repetições valem treino.','Replays are for practice.','Las repeticiones son de práctica.')+'</small>')+btn('go',last?tx('Voltar às fases','Back to levels','Volver a los niveles'):ordinary()?tx('Próxima fase','Next level','Siguiente nivel'):tx('Voltar à campanha','Back to levels','Volver a los niveles'))+(p.value&&!p.extra?btn('double',symbol('video')+tx('Ver vídeo: +{0} moedas','Watch video: +{0} coins','Ver video: +{0} monedas',p.value),'watch'):'')+(p.added?btn('meet',tx('Visitar {0} no parque','Visit {0} in the park','Visitar a {0} en el parque',pups[p.friend]),'alt'):'')+btn('replay',tx('Repetir','Replay','Repetir'),'alt'),'win');
 const onward=()=>{if(last){start(0);levelPicker()}else if(ordinary())start(state.pos+1);else resumeStory()};
 $('go').onclick=()=>{fx('tap');const app=nativeStore();if(app)app.between(onward);else onward()};
 if(p.added)$('meet').onclick=()=>{start(Math.min(state.clear,campaign-1),true);openYard(p.friend)};
 $('replay').onclick=()=>start(state.pos,false,kind);
 if(p.value&&!p.extra)$('double').onclick=()=>rewarded(tx('Você ganha mais {0} moedas ao terminar.','You get {0} more coins when it ends.','Ganas {0} monedas más al terminar.',p.value),success=>{
  if(success&&prize===p&&!p.extra){state.coins+=p.value;p.extra=p.value;fx('wow');saved();centerButton()}
  showPrize()
 })
}

