/* Sidekin Labs · Extras: "Remover anúncios" (compra única) e "Sair do jogo".
   Uso no jogo:  SidekinExtras.removeAds()  ·  SidekinExtras.exit()  ·  SidekinExtras.noAds()
   Avisa mudanças com o evento window 'sidekin-noads' (detail: true/false).
   Funciona com o app Android nativo (window.SidekinStoreNative) ou com Capacitor + cordova-plugin-purchase. */
(function(){
 'use strict';
 if(window.SidekinExtras)return;
 const pt=/^pt/i.test(window.SK_LANG||document.documentElement.getAttribute('data-sk-lang')||navigator.language||'');
 const T=pt?{title:'Remover anúncios',body:'Uma compra única tira os anúncios que aparecem sozinhos (entre as fases). Os vídeos com prêmio continuam opcionais, só se você quiser.',buy:'Comprar',restore:'Restaurar compra',close:'Fechar',owned:'Anúncios removidos. Obrigado pelo apoio!',fail:'Não foi possível concluir agora. Tente de novo mais tarde.',pending:'Pagamento pendente. Os anúncios saem assim que ele for aprovado.',none:'Nenhuma compra encontrada nesta conta.',restored:'Compra restaurada. Anúncios removidos.',loading:'Carregando preço…',exitQ:'Sair do jogo?',yes:'Sair',no:'Continuar jogando'}
                :{title:'Remove ads',body:'A one-time purchase removes the ads that pop up on their own (between levels). Reward videos stay optional, only if you want them.',buy:'Buy',restore:'Restore purchase',close:'Close',owned:'Ads removed. Thanks for the support!',fail:'Could not complete right now. Please try again later.',pending:'Payment pending. Ads go away as soon as it is approved.',none:'No purchase found on this account.',restored:'Purchase restored. Ads removed.',loading:'Loading price…',exitQ:'Exit the game?',yes:'Exit',no:'Keep playing'};
 if(/^es/i.test(window.SK_LANG||''))Object.assign(T,{title:'Quitar anuncios',body:'Una compra única quita los anuncios que aparecen solos (entre los niveles). Los videos con premio siguen siendo opcionales, solo si quieres.',buy:'Comprar',restore:'Restaurar compra',close:'Cerrar',owned:'Anuncios quitados. ¡Gracias por el apoyo!',fail:'No se pudo completar ahora. Inténtalo de nuevo más tarde.',pending:'Pago pendiente. Los anuncios se quitan en cuanto se apruebe.',none:'No se encontró ninguna compra en esta cuenta.',restored:'Compra restaurada. Anuncios quitados.',loading:'Cargando precio…',exitQ:'¿Salir del juego?',yes:'Salir',no:'Seguir jugando'});
 const es=/^es/i.test(window.SK_LANG||'');
 const N=window.SidekinStoreNative||null;
 const Cap=()=>window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform()?window.Capacitor:null;
 const isIOS=()=>{const c=Cap();return !!(c&&c.getPlatform&&c.getPlatform()==='ios')};
 const retryLabel=pt?'Tentar de novo':es?'Reintentar':'Try again';
 const unavailable=pt?'Preço indisponível. Verifique a conexão com o Google Play.':
   es?'Precio no disponible. Comprueba la conexión con Google Play.':'Price unavailable. Check your Google Play connection.';
 let owned=false,price='',box=null,msg=null,priceFailed=false,priceTimer=0;
 let notice='',operation='',operationTimer=0;
 try{owned=localStorage.getItem('sk_noads')==='1'}catch(e){}
 if(N){
   // Android stores the last verified purchase, including its revocation.
   // A failed bridge call must not revoke a locally confirmed entitlement.
   try{
     const value=N.noAdsOwned();
     if(typeof value==='boolean'){
       owned=value;
       try{localStorage.setItem('sk_noads',owned?'1':'0')}catch(e){}
     }
   }catch(e){}
   try{price=N.price()||''}catch(e){}
 }
 function setOwned(v){v=!!v;if(v===owned)return;owned=v;notice='';try{localStorage.setItem('sk_noads',v?'1':'0')}catch(e){}window.dispatchEvent(new CustomEvent('sidekin-noads',{detail:v}));paint()}
 function say(t){if(msg){notice=t;msg.textContent=t}}
 function finishOperation(kind){
   if(operation!==kind)return;
   clearTimeout(operationTimer);operation='';paint()
 }
 function nativeAction(kind){
   if(operation||owned)return;
   operation=kind;say('');paint();
   // Restore controls if the Android activity loses a response. Only the
   // verified store callback can grant ownership, including after a timeout.
   operationTimer=setTimeout(()=>{finishOperation(kind);say(T.fail)},kind==='restore'?45000:120000);
   try{N[kind]()}catch{finishOperation(kind);say(T.fail)}
 }
 /* ---- Android nativo ---- */
 const prevCb=window.__sidekinStore;
 window.__sidekinStore=function(ev,val){
   try{prevCb&&prevCb(ev,val)}catch(e){}
   if(ev==='noads'&&(val==='0'||val==='1')){setOwned(val==='1');if(owned&&operation)finishOperation(operation)}
   else if(ev==='price'){
     clearTimeout(priceTimer);price=val||'';priceFailed=!price;paint()
   }
   else if(ev==='buy'){finishOperation('buy');if(val==='ok'){setOwned(true);say(T.owned)}else if(val==='pending')say(T.pending);else if(val==='fail')say(T.fail);else say('')}
   else if(ev==='restore'){
     finishOperation('restore');
     // Revocations arrive as noads=0. A delayed restore message cannot
     // invalidate a more recent verified purchase.
     if(val==='ok'&&!owned){
       try{if(N?.noAdsOwned()===true)setOwned(true)}catch{}
     }
     say(val==='ok'&&owned?T.restored:val==='pending'?T.pending:val==='none'?T.none:T.fail)
   }
 };
 /* ---- Capacitor + cordova-plugin-purchase ---- */
 let cdv=null;
 function cdvInit(){
   const C=window.CdvPurchase;if(!C||cdv||N)return;
   try{
     const store=C.store,P=C.Platform.GOOGLE_PLAY;
     store.register([{id:'remove_ads',type:C.ProductType.NON_CONSUMABLE,platform:P}]);
     store.when().productUpdated(p=>{if(p.id!=='remove_ads')return;const o=p.pricing;if(o&&o.price){price=o.price;paint()}if(p.owned)setOwned(true)})
       .approved(t=>{if(t.products.some(x=>x.id==='remove_ads'))t.finish()})
       .finished(t=>{if(t.products.some(x=>x.id==='remove_ads')){setOwned(true);say(T.owned)}});
     store.error(e=>{if(box)say(e&&e.code===C.ErrorCode.PAYMENT_CANCELLED?'':T.fail)});
     store.initialize([P]).then(()=>{const p=store.get('remove_ads',P);if(p&&p.owned)setOwned(true)});
     cdv=store;
   }catch(e){cdv=null}
 }
 document.addEventListener('deviceready',cdvInit,false);setTimeout(cdvInit,1500);
 function loadPrice(){
   clearTimeout(priceTimer);priceFailed=false;
   priceTimer=setTimeout(()=>{
     if(!price&&box?.dataset.kind==='ads'){priceFailed=true;paint()}
   },16000);
   paint();
   try{N.refreshPrice?.()}catch{clearTimeout(priceTimer);priceFailed=true;paint()}
 }
 function doBuy(){
   if(owned||(N&&!price))return;
   say('');
   if(N){nativeAction('buy');return}
   if(cdv){const p=cdv.get('remove_ads');const o=p&&p.getOffer&&p.getOffer();if(o)o.order().then(r=>{if(r&&r.isError&&r.code!==window.CdvPurchase.ErrorCode.PAYMENT_CANCELLED)say(T.fail)});else say(T.fail);return}
   say(T.fail);
 }
 function doRestore(){
   say('');
   if(N){nativeAction('restore');return}
   if(cdv){cdv.restorePurchases().then(()=>{const p=cdv.get('remove_ads');if(p&&p.owned){setOwned(true);say(T.restored)}else say(T.none)}).catch(()=>say(T.fail));return}
   say(T.fail);
 }
 /* ---- janela ---- */
 const CSS='#skx,#skx *{all:unset;box-sizing:border-box}#skx::backdrop{background:transparent}#skx svg,#skx style{display:none}'
  +'#skx{position:fixed;inset:0;width:100%;height:100%;z-index:2147483600;display:flex;align-items:center;justify-content:center;background:rgba(18,42,62,.72);font:700 16px/1.35 Nunito,system-ui,sans-serif;color:#203854;padding:20px;-webkit-tap-highlight-color:transparent}'
  +'#skx .c{display:block;background:#fffbe9;border:4px solid #24476a;border-radius:26px;max-width:360px;width:100%;max-height:100%;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;padding:22px 20px 18px;box-shadow:0 6px 0 #e9cf9d,0 16px 40px rgba(10,30,45,.5);text-align:center}'
  +'#skx h3{display:block;margin:0 0 8px;font:700 24px/1.15 Nunito,system-ui,sans-serif;color:#203854}#skx p{display:block;margin:0 0 12px;color:#335271;font:700 16px/1.4 Nunito,system-ui,sans-serif}'
  +'#skx .pr{display:block;font:700 26px Nunito,system-ui,sans-serif;margin:4px 0 10px;color:#0c7067}'
  +'#skx button{display:block;width:100%;min-height:50px;border-radius:16px;padding:12px;margin:10px 0 0;font:700 18px Nunito,system-ui,sans-serif;text-align:center;cursor:pointer}'
  +'#skx button:focus-visible{outline:4px solid #056ec1;outline-offset:2px}'
  +'#skx button:disabled{opacity:.5;cursor:default}#skx .a{background:linear-gradient(#ffe66a,#ffb732);color:#572d1b;border:3px solid #9d521c;box-shadow:inset 0 3px #fff099,inset 0 -3px #ed932e,0 3px #9d521c}#skx .b{background:#e6f5f3;color:#146d77;border:2px solid #9ccfc9}#skx .m{display:block;min-height:18px;margin:10px 0 0;font:700 14px Nunito,system-ui,sans-serif;color:#0c7067}'
  +'@media(max-height:470px) and (min-width:360px){'
  +'#skx[data-kind=ads]{padding:8px 14px}'
  +'#skx[data-kind=ads] .c{max-width:560px;padding:12px 16px}'
  +'#skx[data-kind=ads] h3{font-size:19px;margin-bottom:6px}'
  +'#skx[data-kind=ads] p{font-size:13px;margin-bottom:8px}'
  +'#skx[data-kind=ads] .pr{font-size:18px;margin:3px 0 6px}'
  +'#skx[data-kind=ads] button{padding:12px 6px;margin-top:6px;font-size:14px}'
  +'#skx[data-kind=ads] button.b{display:inline-block;width:calc(50% - 4px)}'
  +'#skx[data-kind=ads] button.b+button.b{margin-left:8px}'
  +'#skx[data-kind=ads] .m:empty{display:none}'
  +'}';
 function shell(){
   if(!document.getElementById('skx-css')){const s=document.createElement('style');s.id='skx-css';s.textContent=CSS;document.head.appendChild(s)}
   close();box=document.createElement('dialog');box.id='skx';box.addEventListener('cancel',e=>{e.preventDefault();close()});box.addEventListener('click',e=>{if(e.target===box)close()});
   ['pointerdown','touchstart','mousedown','keydown'].forEach(n=>box.addEventListener(n,e=>e.stopPropagation()));
   document.body.appendChild(box);box.showModal();return box;
 }
 function close(){clearTimeout(priceTimer);if(box){box.remove();box=null;msg=null;notice=''}}
 function btn(cls,txt,fn){const b=document.createElement('button');b.className=cls;b.textContent=txt;b.addEventListener('click',e=>{e.stopPropagation();fn()});return b}
 function paint(){
   if(!box||!box.dataset.kind||box.dataset.kind!=='ads')return;
   const c=box.querySelector('.c');c.textContent='';msg=null;
   const h=document.createElement('h3');h.textContent=T.title;c.appendChild(h);
   if(owned){const p=document.createElement('p');p.textContent=T.owned;c.appendChild(p);c.appendChild(btn('b',T.close,close));return}
   const p=document.createElement('p');p.textContent=T.body;c.appendChild(p);
   const pr=document.createElement('div');pr.className='pr';pr.textContent=price||(priceFailed?unavailable:T.loading);c.appendChild(pr);
   if(N&&priceFailed)c.appendChild(btn('a',retryLabel,loadPrice));
   else {
     const buy=btn('a',T.buy,doBuy);
     buy.disabled=!!N&&(!price||!!operation);
     c.appendChild(buy)
   }
   const restore=btn('b',T.restore,doRestore);restore.disabled=!!operation;c.appendChild(restore);c.appendChild(btn('b',T.close,close));
   msg=document.createElement('div');msg.className='m';msg.setAttribute('role','status');msg.textContent=notice;c.appendChild(msg);
 }
 function removeAds(){const b=shell();b.dataset.kind='ads';const c=document.createElement('div');c.className='c';b.appendChild(c);if(N){
     try{price=N.price()||''}catch(e){price=''}
     priceFailed=false;
     if(!owned&&!price){loadPrice();return}
   }
   paint()}
 function realExit(){
   if(N&&N.exitGame){N.exitGame();return}
   const c=Cap();
   if(c&&c.Plugins&&c.Plugins.App&&c.Plugins.App.exitApp){c.Plugins.App.exitApp();return}
   try{window.close()}catch(e){}
 }
 function exit(){
   const b=shell();b.dataset.kind='exit';const c=document.createElement('div');c.className='c';b.appendChild(c);
   const h=document.createElement('h3');h.textContent=T.exitQ;c.appendChild(h);
   c.appendChild(btn('a',T.yes,()=>{close();realExit()}));c.appendChild(btn('b',T.no,close));
 }
 /* Botões do próprio jogo: qualquer elemento com data-sk-extra="ads" ou "exit".
    O de Sair some no iPhone; o de anúncios mostra "Anúncios removidos" depois da compra. */
 function refreshButtons(){
   document.querySelectorAll('[data-sk-extra="exit"]').forEach(b=>{b.hidden=isIOS();if(isIOS())b.style.display='none'});
   document.querySelectorAll('[data-sk-extra="ads"]').forEach(b=>{
     const done=owned?(pt?'Sem anúncios ✓':es?'Sin anuncios ✓':'Ads removed ✓'):null;
     const l=b.querySelector('[data-sk-label]');
     if(l){if(!l.dataset.skOrig)l.dataset.skOrig=l.textContent;l.textContent=done||l.dataset.skOrig}
     else{if(!b.dataset.skOrig)b.dataset.skOrig=b.getAttribute('aria-label')||'';b.setAttribute('aria-label',done||b.dataset.skOrig)}
     b.classList.toggle('sk-owned',owned);
   });
 }
 document.addEventListener('click',e=>{
   const b=e.target.closest&&e.target.closest('[data-sk-extra]');if(!b)return;
   e.preventDefault();e.stopPropagation();
   if(b.dataset.skExtra==='ads')removeAds();else if(b.dataset.skExtra==='exit')exit();
 },true);
 window.addEventListener('sidekin-noads',refreshButtons);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refreshButtons);else refreshButtons();
 new MutationObserver(()=>{if(document.querySelector('[data-sk-extra]:not([data-sk-seen])')){document.querySelectorAll('[data-sk-extra]').forEach(b=>b.dataset.skSeen='1');refreshButtons()}}).observe(document.documentElement,{childList:true,subtree:true});
 window.SidekinExtras={
   noAds:()=>owned,
   removeAds,exit,close,
   isOpen:()=>!!box,
   /* o botão Sair só aparece no Android (a Apple não aceita botão de fechar o app) */
   canExit:()=>!isIOS(),
   canBuy:()=>!!(N||window.CdvPurchase),
   label:k=>T[k]
 };
})();
