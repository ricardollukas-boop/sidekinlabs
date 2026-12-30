// Vírgula ou ponto decimal conforme o idioma escolhido no jogo.
const decimalMark=()=>(globalThis.document?.documentElement?.lang||'pt').startsWith('en')?'.':',';
// The same strip follows the car from takeoff through landing or recovery.
// Only the label is live, so a screen reader won't announce every meter.
export function flightHud($){
 const strip=$('flightHud'),title=$('flightTitle'),readout=$('flightReadout'),fill=$('flightFill');
 let previous='',previousSide='',lastText=null,lastFill=-1;
 const labels={approach:'Acelere',ready:'Pronto!',air:'Até o pouso',
  fall:'Queda',climb:'Acelere para subir',land:'Pouso certo!',
  offer:'Atalho',empty:'Sem nitro',depleted:'Sem nitro',armed:'Nitro ativo',need:'Solte o freio',resumeBoost:'Use nitro!',
  win:'Atalho concluído!',miss:'Queda',recover:'Acelere para subir'};
 const positive=n=>Number.isFinite(n)?Math.max(0,n):0;
 return function update(mode,speedKMH,requiredKMH,remainingMeters,progress,side){
  const speed=positive(speedKMH),goal=positive(requiredKMH);
  const state=mode==='approach'&&speed>=goal?'ready':mode;
  if(!labels[state]){
   if(!strip.hidden)strip.hidden=true;
   previous='';
   return
  }
  // The route is signed relative to the driver, independently of the camera.
  const direction=state==='offer'?(side===1?'left':side===-1?'right':''):'';
  let ratio=Math.min(1,positive(progress)),text='';
  if(mode==='approach'){
   ratio=goal?Math.min(1,speed/goal):1;
   text='Mín. '+Math.ceil(goal)+' km/h'
  }else if(state==='air'){
   text=positive(remainingMeters).toFixed(1).replace('.',decimalMark())+' m'
  }else if(state==='offer'){
   text='Nitro auto'
  }else if(state==='empty'){
   text='Siga a pista'
  }else if(state==='armed'||state==='need'||state==='resumeBoost'||state==='depleted'){
   text='Salto em '+Math.ceil(positive(remainingMeters))+' m'
  }else if(state==='climb'||state==='recover'){
   text=Math.floor(100*ratio)+'%'
  }else if(state==='fall'||state==='miss'){
   text='Rota de volta'
  }else if(state==='land'||state==='win'){
   ratio=1
  }
  if(previous!==state||previousSide!==direction||strip.hidden){
   strip.dataset.state=previous=state;
   strip.dataset.side=previousSide=direction;
   title.textContent=labels[state]+(direction==='left'?' à esq.':direction==='right'?' à dir.':'');
   strip.hidden=false
  }
  if(text!==lastText)readout.textContent=lastText=text;
  const amount=Math.round(ratio*1000);
  if(amount!==lastFill){
   fill.style.transform='scaleX('+(amount/1000)+')';
   lastFill=amount
  }
 }
}
