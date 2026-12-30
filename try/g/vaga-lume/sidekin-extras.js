/* Sidekin Labs · Extras: "Remover anúncios" (compra única) e "Sair do jogo".
   Uso no jogo:  SidekinExtras.removeAds()  ·  SidekinExtras.exit()  ·  SidekinExtras.noAds()
   Avisa mudanças com o evento window 'sidekin-noads' (detail: true/false).
   Jogo que já tem a própria loja: window.SK_NO_STORE=true (só o Sair).
   Funciona com o app Android nativo (window.SidekinStoreNative), Capacitor + cordova-plugin-purchase ou Capacitor + RevenueCat. */
(function(){
 'use strict';
 if(window.SidekinExtras)return;
 const isPt=()=>/^pt/i.test(window.SK_LANG||document.documentElement.getAttribute('data-sk-lang')||navigator.language||'');
 const TT={pt:{title:'Remover anúncios',body:'Uma compra única tira os anúncios que aparecem sozinhos (entre fases e na tela). Os vídeos com prêmio continuam opcionais, só se você quiser.',buy:'Comprar',restore:'Restaurar compra',close:'Fechar',owned:'Anúncios removidos. Obrigado pelo apoio!',fail:'Não foi possível concluir agora. Tente de novo mais tarde.',pending:'Pagamento pendente. Os anúncios saem assim que ele for aprovado.',none:'Nenhuma compra encontrada nesta conta.',restored:'Compra restaurada. Anúncios removidos.',loading:'Carregando preço…',exitQ:'Sair do jogo?',yes:'Sair',no:'Continuar jogando'},
          en:{title:'Remove ads',body:'A one-time purchase removes the ads that pop up on their own (between levels and on screen). Reward videos stay optional, only if you want them.',buy:'Buy',restore:'Restore purchase',close:'Close',owned:'Ads removed. Thanks for the support!',fail:'Could not complete right now. Please try again later.',pending:'Payment pending. Ads go away as soon as it is approved.',none:'No purchase found on this account.',restored:'Purchase restored. Ads removed.',loading:'Loading price…',exitQ:'Exit the game?',yes:'Exit',no:'Keep playing'}};
 const isEs=()=>/^es/i.test(window.SK_LANG||document.documentElement.getAttribute('data-sk-lang')||navigator.language||'');
 TT.es={title:'Quitar anuncios',body:'Una compra única quita los anuncios que aparecen solos (entre fases y en pantalla). Los videos con premio siguen siendo opcionales, solo si quieres.',buy:'Comprar',restore:'Restaurar compra',close:'Cerrar',owned:'Anuncios quitados. ¡Gracias por el apoyo!',fail:'No se pudo completar ahora. Inténtalo de nuevo más tarde.',pending:'Pago pendiente. Los anuncios se quitan en cuanto se apruebe.',none:'No se encontró ninguna compra en esta cuenta.',restored:'Compra restaurada. Anuncios quitados.',loading:'Cargando precio…',exitQ:'¿Salir del juego?',yes:'Salir',no:'Seguir jugando'};
 const T=new Proxy({},{get:(o,k)=>TT[isPt()?'pt':isEs()?'es':'en'][k]});
 const N=window.SidekinStoreNative||null;
 const Cap=()=>window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform()?window.Capacitor:null;
 const isIOS=()=>{const c=Cap();return !!(c&&c.getPlatform&&c.getPlatform()==='ios')};
 let owned=false,price='',box=null,msg=null;
 try{owned=localStorage.getItem('sk_noads')==='1'}catch(e){}
 if(N){try{owned=!!N.noAdsOwned()||owned;price=N.price()||''}catch(e){}}
 function setOwned(v){v=!!v;if(v===owned)return;owned=v;try{localStorage.setItem('sk_noads',v?'1':'0')}catch(e){}window.dispatchEvent(new CustomEvent('sidekin-noads',{detail:v}));paint()}
 function say(t){if(msg)msg.textContent=t}
 /* ---- Android nativo ---- */
 const prevCb=window.__sidekinStore;
 window.__sidekinStore=function(ev,val){
   try{prevCb&&prevCb(ev,val)}catch(e){}
   if(ev==='noads')setOwned(val==='1');
   else if(ev==='price'){price=val;paint()}
   else if(ev==='buy'){if(val==='ok'){setOwned(true);say(T.owned)}else if(val==='pending')say(T.pending);else if(val==='fail')say(T.fail);else say('')}
   else if(ev==='restore'){say(val==='ok'?T.restored:val==='none'?T.none:T.fail)}
 };
 /* ---- Capacitor + cordova-plugin-purchase ---- */
 let cdv=null;
 function cdvInit(){
   const C=window.CdvPurchase;if(!C||cdv||N||window.SK_NO_STORE)return;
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
 /* ---- Capacitor + RevenueCat (o jogo chama SidekinExtras.useRevenueCat(Purchases) depois do configure) ---- */
 let rc=null,rcProd=null;
 function rcOwned(r){const ci=r&&(r.customerInfo||r);const l=(ci&&ci.nonSubscriptionTransactions)||[];return l.some(x=>(x.productIdentifier||x.productId)==='remove_ads')||!!(ci&&ci.allPurchasedProductIdentifiers&&ci.allPurchasedProductIdentifiers.includes('remove_ads'))}
 function useRevenueCat(P){
   if(!P||rc||N)return;rc=P;
   P.getProducts({productIdentifiers:['remove_ads'],type:'NON_SUBSCRIPTION'}).then(r=>{rcProd=r&&r.products&&r.products[0]||null;if(rcProd&&rcProd.priceString){price=rcProd.priceString;paint()}}).catch(()=>{});
   P.getCustomerInfo().then(r=>{if(rcOwned(r))setOwned(true)}).catch(()=>{});
 }
 function doBuy(){
   say('');
   if(N){N.buy();return}
   if(rc){if(!rcProd){say(T.fail);return}rc.purchaseStoreProduct({product:rcProd}).then(r=>{setOwned(true);say(T.owned)}).catch(e=>{say(e&&(e.userCancelled||e.code==='1'||e.code===1)?'':T.fail)});return}
   if(cdv){const p=cdv.get('remove_ads');const o=p&&p.getOffer&&p.getOffer();if(o)o.order().then(r=>{if(r&&r.isError&&r.code!==window.CdvPurchase.ErrorCode.PAYMENT_CANCELLED)say(T.fail)});else say(T.fail);return}
   say(T.fail);
 }
 function doRestore(){
   say('');
   if(N){N.restore();return}
   if(rc){rc.restorePurchases().then(r=>{if(rcOwned(r)){setOwned(true);say(T.restored)}else say(T.none)}).catch(()=>say(T.fail));return}
   if(cdv){cdv.restorePurchases().then(()=>{const p=cdv.get('remove_ads');if(p&&p.owned){setOwned(true);say(T.restored)}else say(T.none)}).catch(()=>say(T.fail));return}
   say(T.fail);
 }
 /* ---- janela ---- */
 const CSS='#skx,#skx *{all:unset;box-sizing:border-box}'
  +'#skx{position:fixed;inset:0;z-index:2147483600;display:flex;align-items:center;justify-content:center;background:rgba(5,8,18,.74);font:15px/1.4 system-ui,-apple-system,Roboto,sans-serif;color:#f3f4f8;padding:20px;-webkit-tap-highlight-color:transparent}'
  +'#skx .c{display:block;background:#141a2e;border:1px solid rgba(255,255,255,.16);border-radius:18px;max-width:340px;width:100%;padding:22px 20px 16px;box-shadow:0 18px 50px rgba(0,0,0,.5);text-align:center}'
  +'#skx h3{display:block;margin:0 0 8px;font:700 19px/1.25 system-ui,sans-serif;color:#fff}#skx p{display:block;margin:0 0 14px;color:#c9cde0;font:14px/1.45 system-ui,sans-serif}'
  +'#skx .pr{display:block;font:700 22px system-ui,sans-serif;margin:4px 0 14px;color:#ffd66b}'
  +'#skx button{display:block;width:100%;border-radius:12px;padding:13px 12px;margin:8px 0 0;font:600 15px system-ui,sans-serif;text-align:center;cursor:pointer;text-transform:none;letter-spacing:0}'
  +'#skx .a{background:#ffcc4d;color:#1c1606}#skx .b{background:rgba(255,255,255,.12);color:#f3f4f8}#skx .m{display:block;min-height:18px;margin:10px 0 0;font:13px system-ui,sans-serif;color:#9fe3b5}';
 function shell(){
   if(!document.getElementById('skx-css')){const s=document.createElement('style');s.id='skx-css';s.textContent=CSS;document.head.appendChild(s)}
   close();box=document.createElement('div');box.id='skx';box.addEventListener('click',e=>{if(e.target===box)close()});
   ['pointerdown','touchstart','mousedown','keydown'].forEach(n=>box.addEventListener(n,e=>e.stopPropagation()));
   document.body.appendChild(box);return box;
 }
 function close(){if(box){box.remove();box=null;msg=null}}
 function btn(cls,txt,fn){const b=document.createElement('button');b.className=cls;b.textContent=txt;b.addEventListener('click',e=>{e.stopPropagation();fn()});return b}
 function paint(){
   if(!box||!box.dataset.kind||box.dataset.kind!=='ads')return;
   const c=box.querySelector('.c');c.textContent='';
   const h=document.createElement('h3');h.textContent=T.title;c.appendChild(h);
   if(owned){const p=document.createElement('p');p.textContent=T.owned;c.appendChild(p);c.appendChild(btn('b',T.close,close));return}
   const p=document.createElement('p');p.textContent=T.body;c.appendChild(p);
   const pr=document.createElement('div');pr.className='pr';pr.textContent=price||T.loading;c.appendChild(pr);
   c.appendChild(btn('a',T.buy,doBuy));c.appendChild(btn('b',T.restore,doRestore));c.appendChild(btn('b',T.close,close));
   msg=document.createElement('div');msg.className='m';c.appendChild(msg);
 }
 function removeAds(){const b=shell();b.dataset.kind='ads';const c=document.createElement('div');c.className='c';b.appendChild(c);if(N){try{price=N.price()||price}catch(e){}}paint()}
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
     const done=owned?(isPt()?'Sem anúncios ✓':isEs()?'Sin anuncios ✓':'Ads removed ✓'):null;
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
   canBuy:()=>!!(N||rc||(window.CdvPurchase&&!window.SK_NO_STORE)),
   useRevenueCat,
   label:k=>T[k]
 };
 /* jogo que configurou o RevenueCat antes deste arquivo carregar deixa o plugin em window.__skRC */
 if(window.__skRC)useRevenueCat(window.__skRC);
})();
