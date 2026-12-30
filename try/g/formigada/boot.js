(function(){
  var bound=false;
  window.addEventListener('message',function(e){
    if(bound || !e.ports || e.ports.length!==1)return;
    bound=true;
    var p=e.ports[0], fail=function(){p.postMessage('engine')};
    try{
      if(!Array.prototype.at || !CanvasRenderingContext2D.prototype.roundRect)throw Error();
      var state=JSON.parse(e.data);
      window.Formigada={port:p,state:state};
      var pt=state.lang==='pt', es=state.lang==='es';
      document.documentElement.lang=pt?'pt-BR':es?'es':'en';
      if(es){
        document.title='Formigada! · El Robo del Pícnic';
        document.querySelector('#arena').setAttribute('aria-label','Campo de juego. Arrastra o usa las flechas para guiar a Pipa. Presiona Espacio para el Impulso.');
      }else if(!pt){
        document.title='Formigada! · The Picnic Heist';
        document.querySelector('#arena').setAttribute('aria-label','Play field. Drag or use the arrow keys to steer Pipa. Press Space to dash.');
      }
      var s=document.createElement('script');
      s.type='module';s.src=pt?'app.js':es?'app-es.js':'app-en.js';s.onerror=fail;
      var timer=setTimeout(function(){if(!window.navBack)fail()},30000);
      s.onload=function(){if(window.navBack)clearTimeout(timer)};
      document.head.appendChild(s);
    }catch(_){fail()}
  });
})();
