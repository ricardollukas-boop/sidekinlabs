/* Abre Caminho! · anúncios AdMob (só no app; no navegador nada aparece) */
(function(){
 'use strict';
 const CAP=window.Capacitor, NATIVE=!!(CAP&&CAP.isNativePlatform&&CAP.isNativePlatform());
 const ADM=NATIVE&&CAP.Plugins&&CAP.Plugins.AdMob, APP=NATIVE&&CAP.Plugins&&CAP.Plugins.App;
 const REWARDED='ca-app-pub-2430144300919107/5884891535';
 const INTER='ca-app-pub-2430144300919107/9022704113';
 const TESTING=false, INTER_EVERY=3, INTER_FREE=2, INTER_GAP=120000;
 let ready=false,rwLoaded=false,rwLoading=false,itLoaded=false,itLoading=false;
 let ends=0,lastAd=0;

 async function preloadRewarded(){
  if(!ready||rwLoaded||rwLoading)return;rwLoading=true;
  try{await ADM.prepareRewardVideoAd({adId:REWARDED,isTesting:TESTING});rwLoaded=true}catch(e){rwLoaded=false}
  rwLoading=false;
 }
 async function preloadInter(){
  if(!ready||itLoaded||itLoading)return;itLoading=true;
  try{await ADM.prepareInterstitial({adId:INTER,isTesting:TESTING});itLoaded=true}catch(e){itLoaded=false}
  itLoading=false;
 }
 if(ADM){
  ADM.initialize({initializeForTesting:TESTING}).then(async()=>{
   try{const c=await ADM.requestConsentInfo();if(c&&c.isConsentFormAvailable&&c.status==='REQUIRED')await ADM.showConsentForm()}catch(e){}
   ready=true;preloadRewarded();preloadInter();
  }).catch(()=>{});
 }

 /* botão voltar do Android: o jogo decide; se não tratar, fecha o app */
 if(APP)APP.addListener('backButton',()=>{if(window.SidekinPromo&&SidekinPromo.closeGames())return;
  let handled=false;try{handled=!!(window.voltarAndroid&&window.voltarAndroid())}catch(e){}
  if(!handled)APP.exitApp();
 });

 window.Anuncios={
  /* premiado disponível? (no navegador, nunca) */
  premiado(){return !!(ADM&&ready)},
  /* mostra o premiado; resolve true se o jogador ganhou a recompensa */
  async verPremiado(){
   if(!ADM||!ready)return false;
   try{
    for(let i=0;i<40&&rwLoading;i++)await new Promise(r=>setTimeout(r,250));
    if(!rwLoaded)await ADM.prepareRewardVideoAd({adId:REWARDED,isTesting:TESTING});
    rwLoaded=false;const r=await ADM.showRewardVideoAd();lastAd=Date.now();
    setTimeout(preloadRewarded,2000);return !!r;
   }catch(e){rwLoaded=false;setTimeout(preloadRewarded,5000);return false}
  },
  /* tela cheia a cada 3 rotas terminadas, nunca nas 2 primeiras nem logo após outro anúncio */
  async fimDeRota(){
   ends++;
   if(!ADM||!ready||ends<=INTER_FREE||ends%INTER_EVERY!==0)return;
   if(window.SidekinExtras&&SidekinExtras.noAds())return;
   if(Date.now()-lastAd<INTER_GAP)return;
   try{if(!itLoaded)await ADM.prepareInterstitial({adId:INTER,isTesting:TESTING});itLoaded=false;await ADM.showInterstitial();lastAd=Date.now()}
   catch(e){itLoaded=false}
   setTimeout(preloadInter,2000);
  }
 };
})();
