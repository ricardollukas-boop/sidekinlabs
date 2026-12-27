/* Sidekin Labs · camada das demos web: tela final com Google Play + QR code.
   Configuração em window.SKDEMO_CFG (demo-config.js de cada jogo). */
(function(){
 'use strict';
 var C=window.SKDEMO_CFG,L=function(){var l=String(window.SK_LANG||document.documentElement.lang||navigator.language||'en').slice(0,2).toLowerCase();return l==='pt'||l==='es'?l:'en'};
 var T={
  en:{end:'You finished the demo!',lock:'This is in the full game',get:'Get it free on Google Play',qr:'On a computer? Scan with your Android phone.',again:'Keep playing the demo'},
  pt:{end:'Você terminou a demo!',lock:'Isto está no jogo completo',get:'Baixe grátis na Google Play',qr:'No computador? Aponte a câmera do celular Android.',again:'Continuar na demo'},
  es:{end:'¡Terminaste la demo!',lock:'Esto está en el juego completo',get:'Descárgalo gratis en Google Play',qr:'¿En la computadora? Escanea con tu celular Android.',again:'Seguir en la demo'}};
 var url='https://play.google.com/store/apps/details?id='+C.id+'&referrer=utm_source%3Dsidekinlabs%26utm_medium%3Dwebdemo';
 var css='#skd{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(30,12,26,.78);font:16px/1.45 system-ui,sans-serif}'
  +'#skd .k{background:#fff8fb;color:#3b2230;border-radius:24px;padding:24px;width:100%;max-width:400px;max-height:100%;overflow:auto;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.45)}'
  +'#skd h2{margin:0 0 8px;font:700 25px/1.15 system-ui,sans-serif;color:#3b2230;text-shadow:none}#skd p{margin:0 0 14px;color:#6b4a5a;font-size:16px;max-width:none}'
  +'#skd a,#skd button{display:block;width:100%;box-sizing:border-box;margin:0 0 10px;padding:14px;border-radius:999px;border:0;font:700 17px system-ui,sans-serif;text-decoration:none;cursor:pointer;text-shadow:none;box-shadow:none}'
  +'#skd a{background:#c92f6e;color:#fff}#skd button{background:#f3dbe6;color:#3b2230;margin:0}#skd a:focus-visible,#skd button:focus-visible{outline:3px solid #3b2230;outline-offset:2px}'
  +'#skd img{display:block;width:132px;height:132px;margin:4px auto 6px;border-radius:0}#skd small{display:block;margin:0 0 14px;color:#6b4a5a;font-size:14px}'
  +'@media(pointer:coarse){#skd img,#skd small{display:none}}';
 var box=null;
 function close(){if(box){box.remove();box=null}}
 function open(kind){
  if(box)return;
  if(!document.getElementById('skd-css')){var s=document.createElement('style');s.id='skd-css';s.textContent=css;document.head.appendChild(s)}
  var l=L(),t=T[l];box=document.createElement('div');box.id='skd';box.setAttribute('translate','no');box.setAttribute('data-sk-keep','');
  box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-labelledby','skd-h');
  var k=document.createElement('div');k.className='k';box.appendChild(k);
  function add(tag,txt,p){var e=document.createElement(tag);if(txt)e.textContent=txt;for(var i in p||{})e.setAttribute(i,p[i]);k.appendChild(e);return e}
  add('h2',kind==='lock'?t.lock:t.end,{id:'skd-h'});add('p',C.more[l]);
  var a=add('a',t.get,{href:url,target:'_blank',rel:'noopener'});
  add('img','',{src:'qr.svg',alt:'QR code: Google Play'});add('small',t.qr);
  add('button',t.again,{type:'button'}).addEventListener('click',close);
  ['pointerdown','pointerup','mousedown','touchstart','click','keydown','keyup'].forEach(function(n){box.addEventListener(n,function(e){e.stopPropagation();if(n==='keydown'&&e.key==='Escape')close()})});
  document.body.appendChild(box);a.focus({preventScroll:true});
 }
 window.SKDEMO={end:function(){open('end')},lock:function(){open('lock')},close:close,isOpen:function(){return !!box}};
 /* botões que só existem no jogo completo */
 if(C.lock)document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest(C.lock);if(!b||b.disabled)return;
  e.preventDefault();e.stopImmediatePropagation();open('lock');
 },true);
})();
