/* Por um Fio · ponte de anúncios do Android. No navegador o jogo funciona sem o SDK. */
(function(){
 'use strict';
 const native=window.SidekinAdsNative;
 // Different pages in the same Activity must not accept each other's old callbacks.
 const page='a'+Math.random().toString(36).slice(2,9);
 const EVERY=3, FREE=2, GAP=120000, MAX_WAIT=120000;
 const now=()=>performance.now();
 let active=null, seq=0, ends=0, lastAd=0, away=!!document.hidden;
 // A partida sinaliza oportunidades. Um carregamento nunca abre um anúncio.
 const adWindow=(()=>{
   let mask=0, played=0, started=false, previous=0;
   function issue(value){
     if(!native||mask===value)return;
     const old=mask;
     mask=value;
     try{native.prepare(value===1,value===2)}catch{mask=old}
   }
   function owns(){
     try{return !!(window.SidekinExtras?.noAds?.()||window.SidekinStoreNative?.noAdsOwned?.())}
     catch{return true}
   }
   function blocked(){
     try{return !!(window.SidekinExtras?.isOpen?.()||window.SK_I18N?.isOpen?.())}
     catch{return true}
   }
   function stop(){started=false;issue(0)}
   function sync(){
     if(!native||!available()||blocked()){stop();return}
     let scene;
     try{scene=window.sidekinAdScene?.()}catch{stop();return}
     if(!scene){stop();return}
     const t=now(),playing=!!scene.playing;
     // Tempo gasto no menu, em pausa ou fora da tela não reduz o intervalo.
     if(playing&&started)played+=Math.max(0,Math.min(750,t-previous));
     started=playing;
     previous=t;
     if(scene.reward){issue(1);return}
     const ready=scene.inter&&((ends+1)>FREE&&(ends+1)%EVERY===0)&&played-lastAd>=GAP-12000;
     if(!ready){issue(0);return}
     if(mask!==2)issue(owns()?0:2)
   }
   function reward(){sync();return mask===1&&available()&&flag('rewardedReady')}
   function automatic(){
     return mask===2&&available()&&played-lastAd>=GAP&&!blocked()&&!owns()&&flag('interstitialReady')
   }
   function shown(){lastAd=played;stop()}
   if(native){
     setInterval(sync,500);
     window.addEventListener('sidekin-noads',()=>{if(mask===2&&owns())stop();sync()});
     window.addEventListener('pagehide',stop);
     document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
   }
   return {sync,stop,reward,automatic,shown}
 })();


 function flag(name){
   try{return !!native && typeof native[name]==="function" && native[name]()===true}catch{return false}
 }
 function available(){
   return !away&&!document.hidden&&!active;
 }
 function done(id,ok,shown){
   const job=active;
   if(!job||job.id!==id)return;
   clearTimeout(job.timer);
   active=null;
   // The previous bridge only reported ok. Treat a dismissed reward as a possible
   // impression on that bridge, but never count a known load/show failure.
   if(job.fn!=='showPrivacyOptions'&&(shown===true||ok===true||
      (shown===undefined&&job.fn==='showRewarded')))adWindow.shown();
   else adWindow.stop();
   job.resolve(ok===true)
 }
 window.__sidekinAdDone=done;

 function arm(job){
   job.since=now();
   job.timer=setTimeout(()=>{
     if(job!==active)return;
     // Uma resposta perdida não concede prêmio nem permite outro automático em seguida.
     if(job.fn!=='showPrivacyOptions')adWindow.shown();
     done(job.id,false,false)
   },job.left)
 }
 // Only time out an unanswered call while the game is visible. The SDK owns
 // its full-screen activity. Never close it or drop a reward on a long ad.
 function foreground(visible){
   if(away===!visible)return;
   away=!visible;
   if(away)adWindow.stop();else adWindow.sync();
   if(!active)return;
   if(away){
     clearTimeout(active.timer);
     active.left=Math.max(0,active.left-(now()-active.since))
   }else arm(active)
 }
 function call(fn){
   if(!native||!available())return Promise.resolve(false);
   return new Promise(resolve=>{
     const id=page+(++seq).toString(36);
     active={fn,id,resolve,left:MAX_WAIT};
     arm(active);
     try{native[fn](id)}catch{done(id,false,false)}
   })
 }
 function premiado(){return adWindow.reward()}
 function privacyRequired(){return flag('privacyRequired')}
 window.SidekinAds={
   foreground, premiado, privacyRequired, busy:()=>!!active,
   showPrivacyOptions:()=>privacyRequired()?call('showPrivacyOptions'):Promise.resolve(false),
   verPremiado:()=>premiado()?call('showRewarded'):Promise.resolve(false),
   fimDeFase(offered=false){
     if(!native||!available()||++ends<=FREE||ends%EVERY!==0||offered||!adWindow.automatic())return Promise.resolve(false);
     return call('showInterstitial')
   }
 };
 let pageHidden=false;
 document.addEventListener('visibilitychange',()=>foreground(!document.hidden&&!pageHidden));
 window.addEventListener('pagehide',()=>{pageHidden=true;foreground(false)});
 window.addEventListener('pageshow',()=>{pageHidden=false;foreground(!document.hidden)})
})();
