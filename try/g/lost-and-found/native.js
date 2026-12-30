// Android sends a dedicated feedback port only to this bundled origin.
(()=>{
 let port=null;
 window.addEventListener('message',e=>{
  if(location.origin!=='https://appassets.androidplatform.net'||window!==window.top||
     e.data!=='sidekin-pulse-v1'||e.ports.length!==1||port)return;
  port=e.ports[0]
 });
 window.counterPulse=n=>{if(port)port.postMessage(n>=10?'firm':'light')};
})();
