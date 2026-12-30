/* Sidekin Labs · Promo: botão "Mais jogos" e pedido de avaliação da Play Store.
   Uso no jogo:
     SidekinPromo.moreGames()  abre a tela com todos os jogos da Sidekin Labs (sk-jogos.webp ao lado deste arquivo)
     SidekinPromo.good()       chame num momento bom (venceu a fase, derrotou o chefe);
                               depois de alguns momentos bons, em pelo menos 2 sessões,
                               mostra a janela de avaliação oficial do Google (uma vez a cada 90 dias)
     SidekinPromo.review()     pede a avaliação na hora (o Google decide se mostra)
   Botão no menu: por padrão entra ao lado do botão de idioma (#skLang), copiando a classe dele.
   Para outro lugar: window.SK_MORE_BTN={host:'#menu',before:'#x',cls:'btn',iconOnly:true,watch:true}
   Sem botão: window.SK_MORE_BTN=false
   Nativo: window.SidekinPromoNative (WebView próprio) ou Capacitor + @capacitor-community/in-app-review. */
(function(){
 'use strict';
 if(window.SidekinPromo)return;
 const URL='https://play.google.com/store/apps/developer?id=Sidekin+Labs';
 const lang=()=>String(window.SK_LANG||document.documentElement.getAttribute('data-sk-lang')||(function(){try{return localStorage.getItem('sk_lang')}catch(e){return''}})()||document.documentElement.lang||navigator.language||'en').slice(0,2).toLowerCase();
 const TT={pt:'Mais jogos',en:'More games',es:'Más juegos'};
 const label=()=>TT[lang()]||TT.en;
 const N=()=>window.SidekinPromoNative||null;
 const Cap=()=>window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform()?window.Capacitor:null;
 const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,String(v))}catch(e){}}};
 /* sessões: conta uma por abertura do jogo */
 const sess=(+ls.get('sk_sess',0)||0)+1;ls.set('sk_sess',sess);
 function pagina(){
   const n=N();if(n){try{n.moreGames();return}catch(e){}}
   const c=Cap(),pl=c&&c.Plugins&&c.Plugins.SidekinPromo;
   if(pl&&pl.moreGames){pl.moreGames().catch(()=>{location.href=URL});return}
   if(c){location.href=URL;return}
   try{window.open(URL,'_blank','noopener')}catch(e){location.href=URL}
 }
 /* ---- tela "Mais jogos": todos os jogos, com botão de baixar ---- */
 const JOGOS=[["com.sidekin.formigada","Formigada!","Formigada!"],["com.sidekinlabs.ultimomecanico","O Último Mecânico","The Last Mechanic","El Último Mecánico"],["com.sidekinlabs.maredesucos","Maré de Sucos","Juice Tide","Marea de Jugos"],["com.sidekinlabs.achadoseperdidos","Achados & Perdidos","Lost & Found","Objetos Perdidos"],["com.sidekin.docefuga","Sugar Rush Jump","Sugar Rush Jump"],["com.sidekinlabs.mundoemminiatura","Mundo em Miniatura","World in Miniature","Mundo en Miniatura"],["com.sidekinlabs.farofino","Faro Fino","Bone Sleuth","Buen Olfato"],["com.sidekinlabs.osmortosescutam","Os Mortos Escutam","The Dead Listen","Los Muertos Escuchan"],["com.sidekinlabs.iradosmundos","Ira dos Mundos","Wrath of Worlds","Ira de los Mundos"],["com.sidekinlabs.asasderesgate","Asas de Resgate","Rescue Wings","Alas de Rescate"],["com.sidekinlabs.ploc","PLOC!","PLOC!"],["com.sidekinlabs.reimpossivel","Ré Impossível","Ré Impossível"],["com.sidekinlabs.resgate24h","Resgate 24H","Resgate 24H"],["com.sidekinlabs.abrecaminho","Abre Caminho!","Abre Caminho!"],["com.sidekinlabs.faisca","Faísca","Spark"],["com.sidekin.slideout","Slide Out","Slide Out"],["com.sidekinlabs.paredes","Por Dentro das Paredes","Por Dentro das Paredes"],["com.sidekinlabs.mareimpossivel","Maré Impossível","Maré Impossível"],["com.sidekinlabs.pulasapo","Pula Sapo!","Pula Sapo!"],["com.sidekinlabs.gelovivo","Gelo Vivo","Gelo Vivo"],["com.sidekinlabs.sinucainvertida","Sinuca Invertida","Sinuca Invertida"],["com.sidekinlabs.realplay","Real Play","Real Play"],["com.sidekin.seguraamudanca","Segura a Mudança","Hold the Load!"],["com.sidekinlabs.fenda","Fenda","Fenda"],["com.sidekinlabs.pulso","Pulso","Pulso: Echo Bat"],["com.sidekin.porumfio","Por um Fio","Por um Fio"],["com.sidekinlabs.faiscailhasdeferro","Faísca: Ilhas de Ferro","Faísca: Iron Islands","Faísca: Islas de Hierro"],["com.sidekinlabs.rupt17","Ruptura: Terra Zero","Ruptura: Terra Zero"],["com.sidekinlabs.vagalume","Vaga-lume","Vaga-lume"],["com.sidekinlabs.ultimagota","Última Gota","Last Drop","Última Gota"],["com.sidekinlabs.regrasquemudam","Regras que Mudam","Rules That Change","Reglas que Cambian"],["com.sidekin.eucontraeu","Eu Contra Eu","Eu Contra Eu"]];
 const base=(document.currentScript&&document.currentScript.src||'').replace(/[^/]*$/,'');
 const T2={pt:{baixar:'Baixar',tudo:'Ver tudo na Play Store',fechar:'Fechar',sub:'toque para baixar'},en:{baixar:'Get',tudo:'See all on Google Play',fechar:'Close',sub:'tap to download'},es:{baixar:'Descargar',tudo:'Ver todo en Google Play',fechar:'Cerrar',sub:'toca para descargar'}};
 function abrir(pkg){
   const n=N();if(n&&n.openGame){try{n.openGame(pkg);return}catch(e){}}
   const u='https://play.google.com/store/apps/details?id='+pkg;
   if(n){pagina();return}
   if(Cap()){location.href=u;return}
   try{window.open(u,'_blank','noopener')}catch(e){location.href=u}
 }
 const CSS='#skJogos{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;background:linear-gradient(#0f3a4a,#0a1f33);color:#fff;font:600 16px/1.25 system-ui,Roboto,sans-serif;touch-action:pan-y;-webkit-user-select:none;user-select:none;text-align:left}'+
 '#skJogos *{box-sizing:border-box;margin:0}#skJogos header{display:flex;align-items:center;gap:12px;padding:max(env(safe-area-inset-top),16px) 16px 12px;background:#0006}#skJogos header div{flex:1}#skJogos h2{font:800 22px/1.1 system-ui,Roboto,sans-serif;color:#fff;text-shadow:none}#skJogos header small{color:#a9d4e2;font-size:13px;font-weight:600}'+
 '#skJogos button{font:inherit;border:0;cursor:pointer;color:inherit;touch-action:manipulation}#skJogos .x{width:46px;height:46px;border-radius:50%;background:#ffffff22;font-size:22px;font-weight:800}'+
 '#skJogos main{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:10px;padding:14px 16px;align-content:start}'+
 '#skJogos .j{display:flex;align-items:center;gap:13px;width:100%;padding:10px 12px 10px 10px;border-radius:20px;background:#ffffff14;text-align:left}#skJogos .j:active{background:#ffffff2e}'+
 '#skJogos .i{width:62px;height:62px;flex:none;border-radius:15px;background-size:600% 600%;box-shadow:0 3px 8px #0007}#skJogos .n{flex:1;min-width:0;font-weight:800;font-size:16px}#skJogos .b{flex:none;background:#25c07a;color:#04231a;font-weight:800;font-size:14px;padding:9px 14px;border-radius:20px}'+
 '#skJogos footer{padding:10px 16px max(env(safe-area-inset-bottom),14px);background:#0006}#skJogos .t{width:100%;min-height:48px;border-radius:24px;background:#ffffff24;font-weight:800}#skJogos button:focus-visible{outline:3px solid #ffd54a;outline-offset:2px}';
 let volta=null;
 function fechar(){const p=document.getElementById('skJogos');if(!p)return false;p.remove();document.removeEventListener('keydown',tecla,true);const f=volta;volta=null;if(f&&f.focus)try{f.focus()}catch(e){}return true}
 function tecla(e){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();fechar()}}
 function painel(){
   if(document.getElementById('skJogos'))return;
   const l=lang(),k=T2[l]?l:'en',t=T2[k],col=k==='pt'?1:k==='es'?3:2,eu=window.SK_PKG||(N()&&N().pkg?String(N().pkg()):'');
   volta=document.activeElement;
   const p=document.createElement('section');p.id='skJogos';p.setAttribute('role','dialog');p.setAttribute('aria-modal','true');p.setAttribute('aria-label',label());
   const st=document.createElement('style');st.textContent=CSS;p.append(st);
   const h=document.createElement('header');h.innerHTML='<div><h2></h2><small></small></div><button class="x" type="button">✕</button>';
   h.querySelector('h2').textContent=label();h.querySelector('small').textContent='Sidekin Labs · '+t.sub;h.querySelector('.x').setAttribute('aria-label',t.fechar);h.querySelector('.x').onclick=fechar;
   const m=document.createElement('main');
   JOGOS.forEach((g,i)=>{
     if(eu&&eu.indexOf(g[0])===0&&/^$|^\./.test(eu.slice(g[0].length)))return;
     const b=document.createElement('button');b.type='button';b.className='j';b.dataset.pkg=g[0];
     b.innerHTML='<span class="i"></span><span class="n"></span><span class="b"></span>';
     const ic=b.firstChild;ic.style.backgroundImage='url("'+base+'sk-jogos.webp")';ic.style.backgroundPosition=(i%6*20)+'% '+(Math.floor(i/6)*20)+'%';
     b.children[1].textContent=g[col]||g[2];b.children[2].textContent=t.baixar;b.setAttribute('aria-label',(g[col]||g[2])+', '+t.baixar);
     b.onclick=()=>abrir(g[0]);m.append(b);
   });
   const f=document.createElement('footer'),v=document.createElement('button');v.type='button';v.className='t';v.textContent=t.tudo;v.onclick=pagina;f.append(v);
   p.append(h,m,f);
   // Nada do que acontece aqui chega aos controles do jogo.
   for(const e of ['pointerdown','pointermove','pointerup','mousedown','mouseup','touchstart','touchmove','touchend','click','wheel','keydown'])p.addEventListener(e,x=>x.stopPropagation());
   document.addEventListener('keydown',tecla,true);
   document.body.append(p);h.querySelector('.x').focus({preventScroll:true});
 }
 function moreGames(){painel()}
 function review(){
   const n=N();if(n){try{n.review();return true}catch(e){}}
   const c=Cap(),sp=c&&c.Plugins&&c.Plugins.SidekinPromo;
   if(sp&&sp.review){sp.review().catch(()=>{});return true}
   const p=c&&c.Plugins&&c.Plugins.InAppReview;
   if(p&&p.requestReview){p.requestReview().catch(()=>{});return true}
   return false;
 }
 const DAY=864e5;
 let lastGood=0;
 function good(){
   if(Date.now()-lastGood<10000)return false;lastGood=Date.now();
   const g=(+ls.get('sk_good',0)||0)+1;ls.set('sk_good',g);
   const last=+ls.get('sk_rev_at',0)||0;
   if(g<3||sess<2)return false;
   if(last&&Date.now()-last<90*DAY)return false;
   if(!N()&&!Cap())return false;
   ls.set('sk_rev_at',Date.now());
   setTimeout(review,1200);
   return true;
 }
 /* ---- botão no menu ---- */
 const ICON='<svg viewBox="0 0 24 24" width="1.15em" height="1.15em" aria-hidden="true" style="vertical-align:-.2em;fill:currentColor"><rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><path d="M17.25 13.5a1 1 0 0 1 1 1v1.75H20a1 1 0 1 1 0 2h-1.75V20a1 1 0 1 1-2 0v-1.75H14.5a1 1 0 1 1 0-2h1.75V14.5a1 1 0 0 1 1-1z"/></svg>';
 let btn=null;
 function make(cfg,cls){
   const b=document.createElement('button');b.type='button';b.id='skMore';
   if(cls)b.className=cls;
   const icon=cfg.iconOnly!==false&&(cfg.iconOnly||!cfg.host);
   b.innerHTML=icon?ICON:ICON+' <span data-sk-more>'+label()+'</span>';
   b.setAttribute('aria-label',label());b.title=label();
   b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();moreGames()});
   return b;
 }
 function place(){
   const cfg=window.SK_MORE_BTN;
   if(cfg===false)return;
   if(document.getElementById('skMore'))return;
   if(cfg&&cfg.before&&!cfg.host){
     const ref=document.querySelector(cfg.before);if(!ref||!ref.parentNode)return;
     btn=make(Object.assign({iconOnly:false},cfg,{host:'x'}),cfg.cls||'');if(cfg.style)btn.style.cssText=cfg.style;ref.parentNode.insertBefore(btn,ref);return;
   }
   if(cfg&&cfg.host){
     const host=document.querySelector(cfg.host);if(!host)return;
     const ref=cfg.before?host.querySelector(cfg.before):null;
     btn=make(cfg,cfg.cls||'');
     if(ref&&ref.parentNode)ref.parentNode.insertBefore(btn,ref);else host.appendChild(btn);
     return;
   }
   /* padrão 1: copia o botão "Sem anúncios" (data-sk-extra) e entra antes dele, no mesmo estilo */
   const ads=document.querySelector('[data-sk-extra="ads"]')||document.querySelector('[data-sk-extra]');
   if(ads&&ads.parentNode){
     const b=ads.cloneNode(true);
     b.removeAttribute('data-sk-extra');b.removeAttribute('data-sk-seen');b.removeAttribute('id');b.hidden=false;b.style.display='';b.disabled=false;
     b.id='skMore';b.style.whiteSpace='nowrap';b.setAttribute('aria-label',label());b.title=label();
     b.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));
     const svg=b.querySelector('svg');
     if(svg){const t=document.createElement('span');t.innerHTML=ICON;const ns=t.firstChild;ns.setAttribute('class',svg.getAttribute('class')||'');ns.removeAttribute('width');ns.removeAttribute('height');ns.style.cssText='fill:currentColor;stroke:none';svg.replaceWith(ns)}
     const lab=b.querySelector('[data-sk-label]');
     if(lab){lab.textContent=label();lab.setAttribute('data-sk-more','')}
     else{
       const w=document.createTreeWalker(b,NodeFilter.SHOW_TEXT);let best=null,n;
       while((n=w.nextNode()))if(n.nodeValue.trim()&&(!best||n.nodeValue.trim().length>best.nodeValue.trim().length))best=n;
       if(best){best.nodeValue=label();const sp=document.createElement('span');sp.setAttribute('data-sk-more','');best.replaceWith(sp);sp.appendChild(best)}
       else if(!svg){b.innerHTML=ICON+' <span data-sk-more>'+label()+'</span>'}
     }
     b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();moreGames()});
     ads.parentNode.insertBefore(b,ads);
     const sep=ads.nextElementSibling;
     if(sep&&sep.getAttribute('aria-hidden')==='true'&&!sep.matches('button,a'))ads.parentNode.insertBefore(sep.cloneNode(true),ads);
     btn=b;return;
   }
   /* padrão 2: ao lado do botão de idioma */
   const lb=document.getElementById('skLang');if(!lb||!lb.parentNode)return;
   btn=make({iconOnly:/skLangTool|round|utility/.test(lb.className)||!lb.textContent.trim()||lb.textContent.trim().length<4},lb.className);
   lb.parentNode.insertBefore(btn,lb.nextSibling);
 }
 function relabel(){const b=document.getElementById('skMore');if(!b)return;b.setAttribute('aria-label',label());b.title=label();const s=b.querySelector('[data-sk-more]')||(b.querySelector('svg')?null:b.querySelector('span'));if(s&&s.textContent!==label())s.textContent=label()}
 /* momento bom automático:
    window.SK_GOOD='seletor' da tela de vitória (conta quando ela aparece), ou, sem isso,
    textos de vitória que aparecem na tela (Fase concluída, Vitória, Novo recorde…) */
 const WIN=/(fase conclu[ií]da|n[ií]vel conclu[ií]do|vit[oó]ria|voc[eê] venceu|novo recorde|level complete|stage clear|victory|you win|new best|new record|nivel completado|nivel superado|¡?ganaste|nuevo r[eé]cord|victoria)/i;
 let goodSeen=false;
 const shown=e=>!!e&&e.nodeType===1&&(e.offsetParent!==null||getComputedStyle(e).position==='fixed')&&getComputedStyle(e).visibility!=='hidden'&&!e.closest('#skx,[hidden]');
 function hit(){good()}
 function checkSel(){
   let vis=false;
   try{vis=[...document.querySelectorAll(window.SK_GOOD)].some(shown)}catch(e){}
   if(vis&&!goodSeen)hit();
   goodSeen=vis;
 }
 function checkText(muts){
   for(const m of muts){
     const list=m.type==='childList'?[...m.addedNodes]:[m.target];
     for(let n of list){
       if(n.nodeType===3)n=n.parentElement;
       if(!n||n.nodeType!==1||n.id==='skMore'||n.closest&&n.closest('#skMore'))continue;
       const t=(n.textContent||'').slice(0,400);
       if(t&&WIN.test(t)&&shown(n)){hit();return}
     }
   }
 }
 function start(){
   place();
   const cfg=window.SK_MORE_BTN;
   const btnWatch=cfg!==false&&(!cfg||cfg.watch!==false);
   const sel=!!window.SK_GOOD,txt=!sel&&window.SK_GOOD!==false;
   let q=0,pend=[];
   new MutationObserver(muts=>{
     if(txt)for(const m of muts)if(pend.length<200)pend.push(m);
     if(q)return;
     q=requestAnimationFrame(()=>{q=0;const ms=pend;pend=[];
       if(btnWatch){if(!document.getElementById('skMore'))place();relabel()}
       if(sel)checkSel();else if(txt&&ms.length)checkText(ms);
     });
   }).observe(document.body,{childList:true,subtree:true,characterData:txt,attributes:true,attributeFilter:['hidden','class','style']});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(start,0));else setTimeout(start,0);
 window.addEventListener('sk-lang',relabel);
 window.SidekinPromo={moreGames,closeGames:fechar,storePage:pagina,review,good,place,url:URL};
})();
