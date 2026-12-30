/* Sidekin Labs · idiomas da interface (português, inglês e espanhol).
   Carregue logo no começo do <head>, depois dos dicionários
   (window.SK_EN = {"texto pt":"text en", ...} e window.SK_ES = {"texto pt":"texto es", ...}).
   Idioma: o escolhido no botão "Idioma" do menu (guardado em localStorage 'sk_lang');
   sem escolha, segue o celular: português -> pt, espanhol -> es, qualquer outro -> en.
   Traduz textos da página, rótulos (aria-label, title, placeholder, alt) e textos
   desenhados no canvas. Chaves com {0}, {1}... funcionam como modelo: "Fase {0}" -> "Level {0}". */
(function(){
 'use strict';
 var DICTS={en:window.SK_EN||{},es:window.SK_ES||{}};
 var NAMES={pt:'Português',en:'English',es:'Español'};
 var forced=null;try{forced=localStorage.getItem('sk_lang')}catch(e){}
 var nav=(navigator.languages&&navigator.languages[0])||navigator.language||'pt';
 var LANG=(forced&&NAMES[forced])?forced:(/^pt/i.test(nav)?'pt':(/^es/i.test(nav)?'es':'en'));
 if(LANG!=='pt'&&!Object.keys(DICTS[LANG]).length)LANG=Object.keys(DICTS.en).length?'en':'pt';
 var EN=LANG!=='pt';
 function setLang(l){
   if(!NAMES[l])return;
   try{localStorage.setItem('sk_lang',l)}catch(e){}
   if(l!==LANG){var u=location.pathname+'?lang='+l+'&t='+Date.now();try{location.replace(u)}catch(e){location.reload()}}
 }
 window.SK_LANG=LANG;
 window.SK_I18N={lang:LANG,en:LANG==='en',langs:Object.keys(NAMES),names:NAMES,set:setLang,tr:function(s){return s}};
 try{document.documentElement.lang=LANG==='pt'?'pt-BR':LANG;document.documentElement.setAttribute('data-sk-lang',LANG)}catch(e){}
 /* botão "Idioma" no menu: entra na fileira de atalhos do menu (#skTop10) ou no elemento
    indicado em window.SK_LANG_HOST (seletor); sem nenhum dos dois, fica no canto superior esquerdo. */
 var LABEL={pt:'Idioma',en:'Language',es:'Idioma'}[LANG];
 var GLOBE='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true" style="flex:none"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></svg>';
 function chooser(){
   var old=document.getElementById('skLangDlg');if(old){old.remove()}
   var d=document.createElement('dialog');d.id='skLangDlg';d.setAttribute('aria-label',LABEL);
   d.style.cssText='border:1px solid #8d7755;border-radius:18px;background:#081b29;color:#f5d99c;padding:18px;min-width:230px;max-width:86vw;font:600 16px/1.2 system-ui,sans-serif;box-shadow:0 18px 50px #000b';
   var h=document.createElement('div');h.textContent=LABEL;h.style.cssText='font-size:13px;letter-spacing:.14em;text-transform:uppercase;opacity:.85;margin:0 0 12px;text-align:center';d.appendChild(h);
   var st=document.createElement('style');
   st.textContent='#skLangDlg::backdrop{background:#000a}#skLangDlg button{all:unset!important;box-sizing:border-box!important;display:block!important;width:100%!important;min-height:48px!important;margin:8px 0 0!important;border-radius:24px!important;cursor:pointer!important;font:600 16px/46px system-ui,sans-serif!important;text-align:center!important;border:1px solid #8d7755!important;background:#0d2a3b!important;color:#f5d99c!important}#skLangDlg button[aria-current]{border-color:#ffd98a!important;background:#f0c36a!important;color:#231205!important}#skLangDlg button::before,#skLangDlg button::after{content:none!important;display:none!important}#skLangDlg button:focus-visible{outline:3px solid #85ffdf!important;outline-offset:2px!important}';
   d.appendChild(st);
   Object.keys(NAMES).forEach(function(l){
     var b=document.createElement('button');b.type='button';b.textContent=NAMES[l];b.setAttribute('lang',l==='pt'?'pt-BR':l);
     if(l===LANG)b.setAttribute('aria-current','true');
     b.onclick=function(){d.close();setLang(l)};d.appendChild(b);
   });
   d.addEventListener('click',function(e){if(e.target===d)d.close()});
   d.addEventListener('close',function(){d.remove()});
   document.body.appendChild(d);
   if(d.showModal)d.showModal();else d.setAttribute('open','');
 }
 function addButton(){
   if(document.getElementById('skLang'))return;
   var CFG=window.SK_LANG_BTN||{};
   var b=document.createElement('button');b.type='button';b.id='skLang';b.className=CFG.cls||'skPill10';
   b.setAttribute('aria-label',LABEL+': '+NAMES[LANG]);b.setAttribute('aria-haspopup','dialog');
   b.innerHTML=CFG.iconOnly?GLOBE.replace(' width="15" height="15"','').replace(' style="flex:none"',''):GLOBE+'<span style="margin-left:4px">'+LANG.toUpperCase()+'</span>';
   b.onclick=chooser;
   var custom=CFG.host&&document.querySelector(CFG.host);
   var host=custom||document.getElementById('skTop10');
   if(custom){if(CFG.before&&custom.querySelector(CFG.before))custom.insertBefore(b,custom.querySelector(CFG.before));else custom.appendChild(b)}
   else if(host){
     host.style.flexWrap='wrap';host.style.maxWidth='calc(100% - 62px)';host.appendChild(b);
     /* com quatro atalhos na fileira, telas estreitas usam atalhos mais compactos para caber numa linha só */
     var st=document.createElement('style');st.textContent='@media(max-width:440px){#'+host.id+'{gap:4px!important}#'+host.id+'>*{padding:0 8px!important;font-size:10.5px!important}}';
     if(host.id)document.head.appendChild(st);
   }
   else{
     var menu=document.querySelector(CFG.menu||'#port10')||document.body;
     b.style.cssText='position:absolute;left:max(12px,env(safe-area-inset-left));top:max(14px,env(safe-area-inset-top));z-index:2;min-height:44px;display:flex;align-items:center;padding:0 12px;border:1px solid #8d7755;border-radius:22px;background:#081b29df;color:#f5d99c;font:600 12px/1.2 system-ui,sans-serif;cursor:pointer';
     menu.appendChild(b);
   }
 }
 window.SK_I18N.choose=chooser;
 /* SK_LANG_BTN.watch: o menu é redesenhado pelo jogo; o botão volta sempre que o lugar dele reaparece */
 function bootButton(){
   setTimeout(addButton,0);
   var CFG=window.SK_LANG_BTN||{};
   if(CFG.watch&&window.MutationObserver){
     var t=0;new MutationObserver(function(){if(t)return;t=setTimeout(function(){t=0;if(!document.getElementById('skLang')&&CFG.host&&document.querySelector(CFG.host))addButton()},30)}).observe(document.body,{childList:true,subtree:true});
   }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bootButton);else bootButton();
 if(!EN)return;
 var D=DICTS[LANG];
 var exact=new Map(),lower=new Map(),pats=[],cache=new Map(),outs=new Set();
 function norm(s){return s.replace(/\s+/g,' ').trim()}
 Object.keys(D).forEach(function(k){
   var v=D[k];if(v==null||v===k)return;
   if(/\{\d+\}/.test(k)){
     var parts=k.split(/\{(\d+)\}/),re='^',ids=[];
     for(var i=0;i<parts.length;i++){
       if(i%2){re+='([\\s\\S]*?)';ids.push(+parts[i])}
       else re+=parts[i].replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\s+/g,'\\s+');
     }
     re+='$';
     var lit=parts.filter(function(p,i){return !(i%2)}).join('').replace(/\s/g,'').length;
     if(lit<2)return;
     try{pats.push({re:new RegExp(re),ids:ids,en:v,lit:lit})}catch(e){}
   }else{
     var n=norm(k);exact.set(n,v);if(!lower.has(n.toLowerCase()))lower.set(n.toLowerCase(),v);
   }
 });
 pats.sort(function(a,b){return b.lit-a.lit});
 function caseLike(src,out){
   if(src===src.toUpperCase()&&src!==src.toLowerCase())return out.toUpperCase();
   if(src[0]&&src[0]===src[0].toLowerCase()&&src[0]!==src[0].toUpperCase()&&out[0])return out[0].toLowerCase()+out.slice(1);
   return out;
 }
 function core(t,depth){
   if(exact.has(t))return exact.get(t);
   var l=lower.get(t.toLowerCase());if(l!=null)return caseLike(t,l);
   if(depth>3)return null;
   /* separadores ("A · B", "A + B"): traduz cada parte; só depois tenta os modelos com {0} */
   var SEPS=[' · ',' • ',' | '].concat(window.SK_SEPS||[]);
   for(var q=0;q<SEPS.length;q++){
     if(t.indexOf(SEPS[q])>0){
       var ps=t.split(SEPS[q]),ch=false;
       var o=ps.map(function(x){var y=core(norm(x),depth+1);if(y!=null&&y!==x){ch=true;return y}return x});
       if(ch)return o.join(SEPS[q]);
     }
   }
   for(var i=0;i<pats.length;i++){
     var p=pats[i],m=p.re.exec(t);
     if(m){
       var vals=[];for(var j=0;j<p.ids.length;j++){var g=m[j+1];vals[p.ids[j]]=tr1(g,depth+1)}
       return p.en.replace(/\{(\d+)\}/g,function(_,d){return vals[+d]!=null?vals[+d]:''});
     }
   }
   var seps=[' · ',' • ',' | ',' / ',' — ',' – ','\n',': '];
   for(var s=0;s<seps.length;s++){
     if(t.indexOf(seps[s])>0){
       var ps=t.split(seps[s]),ch=false;
       var o=ps.map(function(x){var y=tr1(x,depth+1);if(y!==x)ch=true;return y});
       if(ch)return o.join(seps[s]);
     }
   }
   var qm=/^([“"«'‘])([\s\S]+)([”"»'’])$/.exec(t);
   if(qm){var qi=core(qm[2],depth+1);if(qi!=null)return qm[1]+qi+qm[3]}
   var ed=/^([·•|:–—\-]\s*)?([\s\S]*?)(\s*[·•|:–—\-])?$/.exec(t);
   if(ed&&(ed[1]||ed[3])&&ed[2]){var c2=core(ed[2],depth+1);if(c2!=null)return (ed[1]||'')+c2+(ed[3]||'')}
   var mm=/^([\s\S]*?)([.!?:…]+)$/.exec(t);
   if(mm&&mm[1]&&exact.has(mm[1]))return exact.get(mm[1])+mm[2];
   return null;
 }
 function tr1(s,depth){
   if(s==null)return s;var str=String(s);
   if(!/[A-Za-zÀ-úº]/.test(str))return str; /* º: colocações (1º, 2º...) também são traduzidas */
   var lead=/^\s*/.exec(str)[0],trail=/\s*$/.exec(str)[0],t=norm(str);
   var r=core(t,depth||0);
   return r==null?str:lead+r+trail;
 }
 function tr(s){
   if(typeof s!=='string'||!s)return s;
   if(cache.has(s))return cache.get(s);
   var r=tr1(s,0);
   if(cache.size>20000)cache.clear();
   cache.set(s,r);if(r!==s)outs.add(r);
   return r;
 }
 window.SK_I18N.tr=tr;
 /* canvas */
 try{
   var P=CanvasRenderingContext2D.prototype;
   ['fillText','strokeText','measureText'].forEach(function(f){
     var o=P[f];if(!o)return;
     P[f]=function(t){if(typeof t==='string'&&t){var a=Array.prototype.slice.call(arguments);a[0]=tr(t);return o.apply(this,a)}return o.apply(this,arguments)};
   });
   if(window.OffscreenCanvasRenderingContext2D){var Q=OffscreenCanvasRenderingContext2D.prototype;['fillText','strokeText','measureText'].forEach(function(f){var o=Q[f];if(!o)return;Q[f]=function(t){if(typeof t==='string'&&t){var a=Array.prototype.slice.call(arguments);a[0]=tr(t);return o.apply(this,a)}return o.apply(this,arguments)}})}
 }catch(e){}
 /* página */
 var ATTR=['aria-label','title','placeholder','alt','data-tip','data-label'];
 function doText(n){var v=n.nodeValue;if(!v||outs.has(v))return;var r=tr(v);if(r!==v)n.nodeValue=r}
 function doEl(el){
   for(var i=0;i<ATTR.length;i++){var a=el.getAttribute&&el.getAttribute(ATTR[i]);if(a&&!outs.has(a)){var r=tr(a);if(r!==a)el.setAttribute(ATTR[i],r)}}
   if((el.tagName==='INPUT')&&(el.type==='button'||el.type==='submit')&&el.value){var rv=tr(el.value);if(rv!==el.value)el.value=rv}
 }
 function walk(root){
   if(!root)return;
   if(root.nodeType===3){doText(root);return}
   if(root.nodeType!==1&&root.nodeType!==9&&root.nodeType!==11)return;
   if(root.nodeType===1){var tg=root.tagName;if(tg==='SCRIPT'||tg==='STYLE')return;doEl(root)}
   var w=document.createTreeWalker(root,5,null),n;
   while((n=w.nextNode())){
     if(n.nodeType===3){var p=n.parentNode;if(p&&(p.tagName==='SCRIPT'||p.tagName==='STYLE'))continue;doText(n)}
     else doEl(n);
   }
 }
 var pending=new Set(),sched=false;
 function flush(){sched=false;var a=Array.from(pending);pending.clear();a.forEach(walk);if(document.title){var t=tr(document.title);if(t!==document.title)document.title=t}}
 function queue(n){pending.add(n);if(!sched){sched=true;(window.queueMicrotask||setTimeout)(flush)}}
 function start(){
   walk(document.documentElement);
   if(document.title)document.title=tr(document.title);
   new MutationObserver(function(ms){
     for(var i=0;i<ms.length;i++){var m=ms[i];
       if(m.type==='childList'){for(var j=0;j<m.addedNodes.length;j++)queue(m.addedNodes[j])}
       else if(m.type==='characterData')queue(m.target);
       else if(m.type==='attributes')queue(m.target);
     }
   }).observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTR});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
 /* diálogos nativos */
 ['alert','confirm','prompt'].forEach(function(f){var o=window[f];if(!o)return;window[f]=function(m){var a=Array.prototype.slice.call(arguments);a[0]=tr(m);return o.apply(window,a)}});
})();
