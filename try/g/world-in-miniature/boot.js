(function () {
 function fail() {
   document.getElementById('startup').hidden=false;
   document.getElementById('againLoad').onclick=function(){location.reload()};
 }
 // This classic entry script also runs on WebViews that cannot parse modern modules.
 if (!window.CSS || !CSS.supports('translate','1px 1px') || !CSS.supports('scale','1') ||
     !window.WebGL2RenderingContext || !window.HTMLDialogElement) {fail();return}
 var script=document.createElement('script');
 script.type='module';script.src='./main.js';
 script.onerror=fail;
 script.onload=function(){if(!window.miniBack)fail()};
 document.body.appendChild(script);
})();
