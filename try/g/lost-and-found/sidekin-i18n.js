/* Sidekin Labs · idiomas da interface (português, inglês e espanhol).
   Carregue no <head>, depois dos dicionários (window.SK_EN e window.SK_ES, chave = texto em português).
   Idioma: o escolhido no botão de idioma (guardado em localStorage 'sk_lang'); sem escolha,
   segue o celular: português -> pt, espanhol -> es, qualquer outro -> en.
   Traduz os textos da página e os rótulos (aria-label, title, alt, data-title).
   Chaves com {0}, {1}... funcionam como modelo: "Fase {0}" -> "Level {0}". */
(function(){
 'use strict';
 var DICTS={en:window.SK_EN||{},es:window.SK_ES||{}};
 var NAMES={pt:'Português',en:'English',es:'Español'};
 var forced=null;try{forced=localStorage.getItem('sk_lang')}catch(e){}
 var nav=(navigator.languages&&navigator.languages[0])||navigator.language||'pt';
 var LANG=(forced&&NAMES[forced])?forced:(/^pt/i.test(nav)?'pt':(/^es/i.test(nav)?'es':'en'));
 if(LANG!=='pt'&&!Object.keys(DICTS[LANG]).length)LANG=Object.keys(DICTS.en).length?'en':'pt';
 function setLang(l){
   if(!NAMES[l])return;
   try{localStorage.setItem('sk_lang',l)}catch(e){}
   if(l!==LANG){var u=location.pathname+'?lang='+l+'&t='+Date.now();try{location.replace(u)}catch(e){location.reload()}}
 }
 var LABEL={pt:'Idioma',en:'Language',es:'Idioma'}[LANG];
 var dlg=null;
 function closeChooser(){if(dlg){dlg.remove();dlg=null}}
 function chooser(){
   closeChooser();
   var d=document.createElement('div');d.id='skLangDlg';d.setAttribute('role','dialog');d.setAttribute('aria-label',LABEL);
   var c=document.createElement('div');c.className='skCard';d.appendChild(c);
   var h=document.createElement('h3');h.textContent=LABEL;c.appendChild(h);
   Object.keys(NAMES).forEach(function(l){
     var b=document.createElement('button');b.type='button';b.textContent=NAMES[l];b.setAttribute('lang',l==='pt'?'pt-BR':l);
     b.setAttribute('data-sk-keep','');
     if(l===LANG)b.setAttribute('aria-current','true');
     b.onclick=function(e){e.stopPropagation();closeChooser();setLang(l)};c.appendChild(b);
   });
   d.addEventListener('click',function(e){e.stopPropagation();if(e.target===d)closeChooser()});
   document.body.appendChild(d);dlg=d;
 }
 window.SK_LANG=LANG;
 window.SK_I18N={lang:LANG,langs:Object.keys(NAMES),names:NAMES,name:NAMES[LANG],label:LABEL,set:setLang,
   choose:chooser,close:closeChooser,isOpen:function(){return !!dlg},tr:function(s){return s}};
 try{document.documentElement.lang=LANG==='pt'?'pt-BR':LANG;document.documentElement.setAttribute('data-sk-lang',LANG)}catch(e){}
 /* qualquer elemento com data-sk-lang-open abre a escolha de idioma */
 document.addEventListener('click',function(e){
   var b=e.target.closest&&e.target.closest('[data-sk-lang-open]');if(!b)return;
   e.preventDefault();e.stopPropagation();chooser();
 },true);
 if(LANG==='pt')return;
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
     try{pats.push({re:new RegExp(re),ids:ids,out:v,lit:lit})}catch(e){}
   }else{
     var n=norm(k);exact.set(n,v);if(!lower.has(n.toLowerCase()))lower.set(n.toLowerCase(),v);
   }
 });
 pats.sort(function(a,b){return b.lit-a.lit});
 function caseLike(src,out){
   if(src===src.toUpperCase()&&src!==src.toLowerCase())return out.toUpperCase();
   return out;
 }
 var SEPS=[' · ',' • ',' | '];
 function core(t,depth){
   if(exact.has(t))return exact.get(t);
   var l=lower.get(t.toLowerCase());if(l!=null&&t!==t.toLowerCase())return caseLike(t,l);
   if(depth>3)return null;
   /* primeiro separa "A · B" e traduz cada parte; só depois tenta os modelos com {0} */
   for(var s=0;s<SEPS.length;s++){
     if(t.indexOf(SEPS[s])>0){
       var ps=t.split(SEPS[s]),ch=false;
       var o=ps.map(function(x){var y=tr1(x,depth+1);if(y!==x)ch=true;return y});
       return ch?o.join(SEPS[s]):null;
     }
   }
   for(var i=0;i<pats.length;i++){
     var p=pats[i],m=p.re.exec(t);
     if(m){
       var vals=[];for(var j=0;j<p.ids.length;j++){vals[p.ids[j]]=tr1(m[j+1],depth+1)}
       return p.out.replace(/\{(\d+)\}/g,function(_,d){return vals[+d]!=null?vals[+d]:''});
     }
   }
   return null;
 }
 function tr1(s,depth){
   if(s==null)return s;var str=String(s);
   if(!/[A-Za-zÀ-ú]/.test(str))return str;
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
 /* textos que ficaram sem tradução (para os testes) */
 window.SK_I18N.missing=function(){var m=[];cache.forEach(function(v,k){if(v===k&&/[A-Za-zÀ-ú]{2}/.test(k))m.push(k)});return m};
 var ATTR=['aria-label','title','placeholder','alt','data-title'];
 function skip(el){return el&&el.closest&&el.closest('[data-sk-keep],#skx,script,style')}
 function doText(n){var v=n.nodeValue;if(!v||outs.has(v)||skip(n.parentNode))return;var r=tr(v);if(r!==v)n.nodeValue=r}
 function doEl(el){
   if(skip(el))return;
   for(var i=0;i<ATTR.length;i++){var a=el.getAttribute&&el.getAttribute(ATTR[i]);if(a&&!outs.has(a)){var r=tr(a);if(r!==a)el.setAttribute(ATTR[i],r)}}
 }
 function walk(root){
   if(!root)return;
   if(root.nodeType===3){doText(root);return}
   if(root.nodeType!==1&&root.nodeType!==9&&root.nodeType!==11)return;
   if(root.nodeType===1){var tg=root.tagName;if(tg==='SCRIPT'||tg==='STYLE')return;doEl(root)}
   var w=document.createTreeWalker(root,5,null),n;
   while((n=w.nextNode())){
     if(n.nodeType===3)doText(n);else doEl(n);
   }
 }
 function start(){
   walk(document.documentElement);
   /* síncrono a cada mudança: o texto nunca chega a aparecer em português na tela */
   new MutationObserver(function(ms){
     for(var i=0;i<ms.length;i++){var m=ms[i];
       if(m.type==='childList'){for(var j=0;j<m.addedNodes.length;j++)walk(m.addedNodes[j])}
       else walk(m.target);
     }
   }).observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTR});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
