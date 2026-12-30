'use strict';
/* Faro Fino · tela inicial: logotipo, cães, Jogar, atividades e atalhos. */
const homeView=$('home');
const homeOpen=()=>!homeView.hidden;
let parkFromHome=false;
function homePlayLabel(){
 return ordinary()?tx('Fase ','Level ','Nivel ')+(state.pos+1):trained()?tx('Mistério','Mystery','Misterio'):tx('Desafio diário','Daily challenge','Desafío diario')
}
function drawHome(){
 const many=countPets(),others=[1,2].map(j=>(state.pet+j)%Math.max(3,many));
 const tool=(id,pic,label,cls='')=>'<button class="homeTool '+cls+'" id="'+id+'">'+pic+'<span>'+label+'</span></button>';
 homeView.innerHTML='<div class="homeBox"><h2 class="homeLogo" aria-label="'+GAME_NAME+'">'+logotype()+'</h2>'+
  '<div class="homeDogs" aria-hidden="true"><i>'+puppy(others[0],true)+'</i><i class="lead">'+puppy(state.pet,true)+'</i><i>'+puppy(others[1],true)+'</i></div>'+
  '<div class="homeMain"><button id="homePlay" class="next"><b>'+tx('Jogar','Play','Jugar')+'</b><small>'+homePlayLabel()+'</small></button>'+
  '<div class="homeActs">'+tool('homeDaily',symbol('daily'),tx('Diário','Daily','Diario'),giftReady()?'hasNew':'')+tool('homeCase',symbol('case'),tx('Mistério','Mystery','Misterio'))+tool('homePack',puppy(state.pet),tx('Coleção','Dogs','Perros'),state.unseen?'hasNew':'')+tool('homeYard',symbol('yard'),tx('Parque','Park','Parque'))+'</div>'+
  '<div class="homeRow">'+tool('homeSound',icon(state.sound?'sound':'mute'),tx('Som','Sound','Sonido'),state.sound?'':'off')+tool('homeMusic',MENU_ICONS.music,tx('Música','Music','Música'),GameMusic.on()?'':'off')+tool('homeLanguage',MENU_ICONS.language,tx('Idioma','Language','Idioma'))+tool('homeOptions',menuIcon,tx('Opções','Options','Opciones'))+'</div>'+
  '</div><p class="homeSign">Sidekin Labs · '+window.SK_VERSION+'</p></div>';
 for(const [id,on] of [['homeSound',state.sound],['homeMusic',GameMusic.on()]])$(id).setAttribute('aria-pressed',String(!!on));
 $('homePlay').onclick=()=>{fx('tap');leaveHome(true)};
 $('homeDaily').onclick=()=>{leaveHome();info('daily')};
 $('homeCase').onclick=()=>{leaveHome();info('practice')};
 $('homePack').onclick=()=>{fx('tap');leaveHome();collection()};
 $('homeYard').onclick=()=>{leaveHome();openYard();parkFromHome=true};
 $('homeSound').onclick=()=>{$('sound').onclick();drawHome();$('homeSound').focus({preventScroll:true})};
 $('homeMusic').onclick=()=>{fx('tap');GameMusic.toggle();drawHome();$('homeMusic').focus({preventScroll:true})};
 $('homeLanguage').onclick=()=>{fx('tap');languageMenu()};
 $('homeOptions').onclick=()=>{fx('tap');optionsMenu()}
}
function showHome(){
 if(won||promo)return;
 if(!yard.hidden)closePark();
 if(pop.open)pop.close();
 parkFromHome=false;$('main').hidden=true;homeView.hidden=false;drawHome();homeView.scrollTop=0
}
// play: veio do botão Jogar. Na primeira vez abre o tutorial; sem corações, volta à tela de continuar.
function leaveHome(play=false){
 if(!homeOpen())return;
 homeView.hidden=true;homeView.replaceChildren();$('main').hidden=false;
 if(!play)return;
 if(noHearts())endAttempt();else if(!state.taught)tutorial()
}
function optionsMenu(){
 dialog(tx('Opções','Options','Opciones'),menuTiles(true)+btn('optionsBack',tx('Voltar','Back','Atrás'),'alt'),'mainMenu');
 wireMenuTiles();$('train').onclick=()=>{leaveHome();tutorial()};$('optionsBack').onclick=()=>pop.close()
}
{const close=closePark;closePark=()=>{close();if(parkFromHome){parkFromHome=false;showHome()}}}
showHome();GameMusic.sync();
