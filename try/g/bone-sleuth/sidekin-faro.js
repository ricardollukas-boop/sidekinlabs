'use strict';
/* Faro Fino · ponte com a camada da Sidekin Labs.
   Vídeo com prêmio: sempre opcional (1 coração, 1 jogada do superfaro ou moedas em dobro).
   Tela cheia: só ao tocar em "Próxima fase", nunca antes da fase 10, no máximo a cada 3 vitórias
   e com 3 minutos de intervalo de qualquer anúncio. Quem comprou "Remover anúncios" não vê. */
const menuIcon='<svg viewBox="0 0 44 44" aria-hidden="true"><path d="M9 13H35M9 22H35M9 31H35" stroke="#24576a" stroke-width="5.5" stroke-linecap="round"/></svg>';
(()=>{
 const N=window.SidekinAdsNative||null,X=()=>window.SidekinExtras;
 const FREE_LEVELS=10,EVERY=3,GAP=180000,WAIT=9000;
 const pending={};let serial=0,wins=0,lastAd=0;
 const noAds=()=>{try{return !!X()?.noAds()}catch(e){return false}};
 const interAllowed=()=>state.clear>=FREE_LEVELS&&!noAds();
 const ready=name=>{try{return !!N&&N[name]()===true}catch(e){return false}};
 function prepare(){if(N)try{N.prepare(true,interAllowed()&&wins>=EVERY-1)}catch(e){}}
 window.__sidekinAdDone=(id,ok,shown)=>{
  const f=pending[id];delete pending[id];
  if(shown)lastAd=Date.now();
  GameMusic.hold(false);f?.(ok===true);prepare()
 };
 function show(fn,then){
  const id='f'+(++serial);pending[id]=then;GameMusic.hold(true);
  try{N[fn](id)}catch(e){delete pending[id];GameMusic.hold(false);then(false)}
 }
 // Espera o vídeo carregar por alguns segundos. Devolve uma função que cancela o pedido.
 function video(then){
  const limit=Date.now()+WAIT;let timer=0,off=false;
  prepare();
  const look=()=>{
   if(off)return;
   if(ready('rewardedReady')){off=true;show('showRewarded',then);return}
   if(Date.now()>limit){off=true;then(false);return}
   timer=setTimeout(look,250)
  };
  timer=setTimeout(look,60);
  return ()=>{off=true;clearTimeout(timer)}
 }
 let passing=false;
 function between(go){
  if(passing)return;
  if(!N||!interAllowed()||wins<EVERY||Date.now()-lastAd<GAP||!ready('interstitialReady')){go();return}
  passing=true;wins=0;
  show('showInterstitial',()=>{passing=false;go()})
 }
 let toastTimer;
 function toast(text){
  let t=$('skToast');if(!t){t=document.createElement('div');t.id='skToast';t.setAttribute('role','status');t.setAttribute('popover','manual');document.body.appendChild(t)}
  t.textContent=text;try{t.hidePopover()}catch(e){}try{t.showPopover()}catch(e){}
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>{try{t.hidePopover()}catch(e){}},3600)
 }
 function won(campaignLevel){
  wins++;prepare();
  if(campaignLevel)setTimeout(()=>window.SidekinPromo?.good(),2600)
 }
 window.SidekinFaro={native:!!N,video,between,toast,won,prepare};
 if(typeof addEventListener==='function')addEventListener('load',()=>setTimeout(prepare,1500));
})();

/* ---- Menu ---- */
const tileIcon=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const MENU_ICONS={
 language:tileIcon('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'),
 games:tileIcon('<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><path d="M17 14v6M14 17h6"/>'),
 ads:tileIcon('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 20 16-16"/>'),
 privacy:tileIcon('<path d="M12 3 20 6v6c0 5-4 8-8 9-4-1-8-4-8-9V6Z"/><path d="m9 12 2 2 4-4"/>'),
 home:tileIcon('<path d="M4 11 12 4l8 7v8a1.5 1.5 0 0 1-1.5 1.5H5.5A1.5 1.5 0 0 1 4 19Z"/><path d="M10 20v-6h4v6"/>'),
 music:tileIcon('<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>'),
 exit:tileIcon('<path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 8l4 4-4 4M19 12H9"/>'),
 tutorial:tileIcon('<path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4ZM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6Z"/>'),
 guide:tileIcon('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.1"/>')
};
const POLICY_URL='https://ricardollukas-boop.github.io/sidekinlabs/faro-fino/privacidade.html';
// atHome: opções abertas na tela inicial, sem os itens que só valem durante a fase.
function menuTiles(atHome=false){
 const row=(id,icon,label)=>'<button class="menuTile" id="'+id+'">'+MENU_ICONS[icon]+'<span>'+label+'</span></button>';
 const app=!!window.SidekinStoreNative,extras=window.SidekinExtras;
 return '<div class="menuTiles">'+
  (atHome?'':row('menuHome','home',tx('Tela inicial','Home screen','Pantalla de inicio')))+
  row('menuMusic','music',musicLabel())+
  row('menuLanguage','language',tx('Idioma','Language','Idioma')+' · '+LANGS[LANG])+
  row('train','tutorial',tx('Rever o tutorial','Replay the tutorial','Repetir el tutorial'))+
  (atHome?'':row('coachToggle','guide',state.guideOff?tx('Guia: desligado','Guide: off','Guía: no'):tx('Guia: ligado','Guide: on','Guía: sí')))+
  (app?row('menuAds','ads',extras?.noAds()?tx('Anúncios removidos ✓','Ads removed ✓','Anuncios quitados ✓'):tx('Remover anúncios','Remove ads','Quitar anuncios')):'')+
  row('menuGames','games',tx('Mais jogos','More games','Más juegos'))+
  row('menuPrivacy','privacy',tx('Privacidade','Privacy','Privacidad'))+
  (app?row('menuExit','exit',tx('Sair do jogo','Exit game','Salir del juego')):'')+'</div>'
}
const musicLabel=()=>GameMusic.on()?tx('Música: ligada','Music: on','Música: sí'):tx('Música: desligada','Music: off','Música: no');
// Idioma e Privacidade voltam para o menu de onde vieram.
const menuBack=()=>homeOpen()?optionsMenu():help();
function wireMenuTiles(){
 const app=!!window.SidekinStoreNative;
 if($('menuHome'))$('menuHome').onclick=()=>{fx('tap');showHome()};
 $('menuMusic').onclick=()=>{fx('tap');GameMusic.toggle();$('menuMusic').querySelector('span').textContent=musicLabel();if(homeOpen())drawHome()};
 $('menuLanguage').onclick=()=>{fx('tap');languageMenu()};
 $('menuGames').onclick=()=>{fx('tap');window.SidekinPromo?.moreGames()};
 $('menuPrivacy').onclick=()=>{fx('tap');privacyMenu()};
 if(app){
  $('menuAds').onclick=()=>{fx('tap');window.SidekinExtras.removeAds()};
  $('menuExit').onclick=()=>{fx('tap');window.SidekinExtras.exit()}
 }
}
function languageMenu(){
 dialog(tx('Idioma','Language','Idioma'),'<div class="menuTiles one">'+Object.keys(LANGS).map(k=>'<button class="menuTile'+(k===LANG?' chosen':'')+'" id="lang-'+k+'" lang="'+k+'"'+(k===LANG?' aria-current="true"':'')+'><span>'+LANGS[k]+'</span>'+(k===LANG?icon('done'):'')+'</button>').join('')+'</div>'+btn('langBack',tx('Voltar','Back','Atrás'),'alt'),'mainMenu');
 for(const k of Object.keys(LANGS))$('lang-'+k).onclick=()=>{fx('tap');if(k===LANG)menuBack();else{persist();setLanguage(k)}};
 $('langBack').onclick=menuBack
}
function privacyMenu(){
 const A=window.SidekinAdsNative;let choices=false;try{choices=!!A&&A.privacyRequired()===true}catch(e){}
 dialog(tx('Privacidade','Privacy','Privacidad'),'<p>'+tx('Seu progresso fica só neste aparelho. O Google fornece os anúncios e as compras e pode tratar dados técnicos do aparelho para isso.','Your progress stays only on this device. Google provides the ads and purchases and may process technical device data to do so.','Tu progreso se guarda solo en este dispositivo. Google proporciona los anuncios y las compras y puede tratar datos técnicos del dispositivo para ello.')+'</p><p class="policyUrl">'+tx('Política completa:','Full policy:','Política completa:')+'<br>'+POLICY_URL.replace('https://','').replace(/([/.])/g,'$1<wbr>')+'</p>'+
  (window.SidekinPromoNative?.policy?btn('openPolicy',tx('Abrir a política','Open the policy','Abrir la política')):'')+
  (choices?btn('adChoices',tx('Opções de privacidade dos anúncios','Ad privacy options','Opciones de privacidad de los anuncios'),'alt'):'')+btn('privacyBack',tx('Voltar','Back','Atrás'),'alt'),'mainMenu');
 if($('openPolicy'))$('openPolicy').onclick=()=>window.SidekinPromoNative.policy();
 if(choices)$('adChoices').onclick=()=>{try{A.showPrivacyOptions('p'+Date.now().toString(36))}catch(e){}};
 $('privacyBack').onclick=menuBack
}
/* Tecla Voltar do Android. Devolve true quando o jogo já tratou o toque. */
window.onAndroidBack=()=>{
 if(document.querySelector('[data-sidekin-splash]'))return true;
 const X=window.SidekinExtras;
 if(X?.isOpen()){X.close();return true}
 if(promo){stopPromo(false);return true}
 if(pop.open){if(won||noHearts())X.exit();else dismiss();return true}
 if(!yard.hidden){if(!$('store').hidden)showShop(false);else closePark();return true}
 if(homeOpen()){X.exit();return true}
 showHome();return true
};
