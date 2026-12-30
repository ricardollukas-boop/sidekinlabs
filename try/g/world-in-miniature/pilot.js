import {createPadEditor} from './padEditor.js';
import {createTilt} from './tilt.js';
import {defaults,driveInput,readControls,startGesture} from './drive.js';

const slot='mini-controls-1';
const codes={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'gas',KeyW:'gas',ArrowDown:'brake',KeyS:'brake',Space:'brake'};
const byId=id=>document.getElementById(id);
const many=q=>[...document.querySelectorAll(q)];
const turn=(el,amount)=>el.style.setProperty('--steering',(amount*85).toFixed(1)+'deg');

export function createPilot(fire,preview){
 const menu=byId('pilot'),hud=byId('driving'),nitro=byId('nitro');
 const wheel=byId('wheelPad'),slide=byId('slidePad'),demo=byId('tryWheel'),test=menu.querySelector('.steeringTest');
 const modes=many('[data-scheme]'),arrows=many('[data-test-dir]'),buttons=many('[data-key]');
 const range=byId('sensitivity'),auto=byId('automatic'),swap=byId('swap'),save=byId('pilotSave');
 const pads=new Map(),keys=new Set(),input=driveInput(defaults,{},0,false);
 let settings={...defaults},draft=null,racing=false,gesture=null,axis=0,status='',shownGas='';
 try{settings=readControls(JSON.parse(localStorage.getItem(slot)))}catch{}
 const tilt=createTilt({
  onSample(value){axis=value;update()},
  onStatus(state){status=state;showSensor()}
 });
 function update(){
  const held={};
  for(const pad of pads.values())held[pad.action]=true;
  for(const code of keys)held[codes[code]]=true;
  if(draft){
   const preview=driveInput(draft,held,axis),angle=preview.steer*Math.min(1.27,preview.response);
   turn(demo,angle);test.style.setProperty('--axis',preview.steer);
   for(const b of arrows)b.classList.toggle('pressed',preview[b.dataset.testDir]);
   return
  }
  Object.assign(input,driveInput(settings,held,axis,racing));
  for(const b of buttons)b.classList.toggle('pressed',input[b.dataset.key]);
  if(settings.mode==='wheel')turn(wheel,input.steer);
  if(settings.mode==='slide')slide.style.setProperty('--thumb',(50+50*input.steer)+'%');
  const label=settings.automatic?(held.coast?'Livre':'Auto'):'Acelerar';
  // Compara com o último rótulo escrito, não com o texto da tela (que pode estar traduzido).
  if(shownGas!==label){shownGas=label;byId('gasLabel').textContent=label}
 }
 function resetHands(){
  pads.clear();keys.clear();gesture=null;axis=0;wheel.classList.remove('touching');
  update()
 }
 function stop(){
  racing=false;editor.stop();resetHands();tilt.stop();status=''
 }
 function appearance(choice){
  const mode=choice.mode;
  hud.classList.toggle('flipped',choice.swap);
  hud.classList.toggle('auto',choice.automatic);
  byId('arrows').hidden=mode!=='tilt'&&mode!=='buttons';
  wheel.hidden=mode!=='wheel';slide.hidden=mode!=='slide';
  byId('centerTilt').hidden=mode!=='tilt';
  const gas=hud.querySelector('.gas');
  gas.setAttribute('aria-label',choice.automatic?'Aceleração automática. Segure para soltar o acelerador':'Acelerar');
  shownGas=choice.automatic?'Auto':'Acelerar';byId('gasLabel').textContent=shownGas;
  byId('centerTilt').querySelector('span').textContent='Centralizar'
 }
 function start(){
  stop();racing=true;appearance(settings);
  if(settings.mode==='tilt')tilt.start(false);
  update();editor.apply(settings)
 }
 function showSensor(){
  if(draft?.mode==='tilt'){
   const ready=status==='ready',pending=status==='pending';
   byId('tryText').textContent=({
    pending:'Segure o celular na posição de dirigir.',
    ready:'Incline o celular para virar.',
    permission:'Permita o sensor para usar a inclinação.',
    denied:'Acesso ao sensor negado. As setas continuam disponíveis.',
    unavailable:'Sensor indisponível. Você pode usar as setas.'
   })[status];
   byId('tryCenter').hidden=pending;
   byId('tryCenter').textContent=ready?'Centralizar':status==='permission'?'Ativar sensor':'Tentar de novo';
   byId('arrange').disabled=save.disabled=pending;save.textContent=ready?'Salvar':pending?'Aguarde':'Usar setas'
  }else if(racing&&settings.mode==='tilt'){
   byId('centerTilt').querySelector('span').textContent=status==='ready'?'Centralizar':status==='pending'?'Calibrando':status==='permission'?'Ativar sensor':'Tentar sensor'
  }
 }
 document.addEventListener('visibilitychange',()=>{
  if(editor.editing||draft?.mode!=='tilt')return;
  if(document.hidden)tilt.stop();else tilt.start(false)
 });
 function calibrate(){if(status==='ready')tilt.center();else tilt.start(true)}
 byId('tryCenter').onclick=calibrate;
 byId('centerTilt').onclick=calibrate;
 function adjust(){
  draft.sensitivity=+range.value;draft.automatic=auto.checked;draft.swap=swap.checked;
  byId('responseLabel').textContent=range.value+'%';
  range.style.setProperty('--level',(draft.sensitivity-60)/.9+'%');
  range.setAttribute('aria-valuetext',range.value+'%');
  byId('sides').textContent=swap.checked?'Direção à direita, pedais à esquerda':'Direção à esquerda, pedais à direita';
  byId('coastTip').hidden=!draft.automatic;
  update()
 }
 function select(mode,ask=false){
  resetHands();tilt.stop();status='';draft.mode=mode;menu.dataset.mode=mode;
  for(const b of modes)b.setAttribute('aria-pressed',b.dataset.scheme===mode?'true':'false');
  for(const b of arrows)b.disabled=mode!=='buttons'&&mode!=='tilt';
  byId('tryCenter').hidden=true;byId('arrange').disabled=save.disabled=false;save.textContent='Salvar';
  byId('tryText').textContent=({
   buttons:'Teste as setas. Segure para fazer uma curva fechada.',
   wheel:'Gire o aro ou arraste o centro para os lados.',
   slide:'Deslize o dedo para os lados. Solte para seguir em frente.'
  })[mode]||'';
  if(mode==='tilt')tilt.start(ask);
  update()
 }
 function populate(data){
  draft={...data};range.value=draft.sensitivity;auto.checked=draft.automatic;swap.checked=draft.swap;
  adjust();select(draft.mode)
 }
 function open(){
  if(menu.open||racing)return;
  populate(settings);menu.showModal();menu.scrollTop=0;
  modes.find(b=>b.dataset.scheme===draft.mode)?.focus({preventScroll:true})
 }
 function close(){
  stop();draft=null;menu.close()
 }
 for(const b of many('.pilotOpen'))b.onclick=open;
 for(const b of modes)b.onclick=()=>select(b.dataset.scheme,true);
 byId('pilotReset').onclick=()=>populate(defaults);
 byId('pilotClose').onclick=close;
 menu.oncancel=e=>{e.preventDefault();close()};
 range.oninput=auto.onchange=swap.onchange=adjust;
 save.onclick=()=>{
  if(draft.mode==='tilt'&&status!=='ready')draft.mode='buttons';
  settings=readControls(draft);
  try{localStorage.setItem(slot,JSON.stringify(settings))}catch{}
  close()
 };

 const editor=createPadEditor({preview,save:()=>save.onclick(),back:()=>{
  if(draft.mode==='tilt')tilt.start(false)
 }});
 byId('arrange').onclick=()=>{
  const choice={...draft};
  if(choice.mode==='tilt'&&status!=='ready')choice.mode='buttons';
  resetHands();tilt.stop();appearance(choice);editor.open(choice)
 };

 // Each contact owns one action. Releasing a steering finger never lifts
 // the throttle, and losing capture or leaving the app clears the input.
 function bind(el,begin){
  el.oncontextmenu=e=>e.preventDefault();
  el.onpointerdown=e=>{
   if(e.button!==0||!begin(e))return;
   e.preventDefault();el.setPointerCapture(e.pointerId);update()
  };
  el.onlostpointercapture=el.onpointercancel=el.onpointerup=e=>{
   if(gesture?.id===e.pointerId&&gesture.el===el){
    axis=0;gesture=null;wheel.classList.remove('touching')
   }else if(pads.get(e.pointerId)?.el===el)pads.delete(e.pointerId);
   else return;
   update()
  }
 }
 for(const b of [...arrows,...buttons]){
  bind(b,e=>{
   const key=b.dataset.testDir||b.dataset.key;
   if(b.dataset.testDir ? (!draft||b.disabled) : !racing)return false;
   const action=key==='gas'&&settings.automatic?'coast':key;
   pads.set(e.pointerId,{action,el:b,nitro:key==='gas'&&!settings.automatic?nitro.getBoundingClientRect():null});
   return true
  });
  if(b.dataset.key==='gas')b.onpointermove=e=>{
   const p=pads.get(e.pointerId),box=p?.nitro;
   if(racing&&box&&e.clientX>=box.left&&e.clientX<=box.right&&e.clientY>=box.top&&e.clientY<=box.bottom){
    p.nitro=null;fire()
   }
  }
 }
 function surface(el,mode,preview){
  bind(el,e=>{
   if(gesture||(preview?draft?.mode!==mode:!racing||settings.mode!==mode))return false;
   gesture={id:e.pointerId,el,move:startGesture(mode,e.clientX,e.clientY,el.getBoundingClientRect())};
   if(!preview&&mode==='wheel')wheel.classList.add('touching');
   return true
  });
  el.onpointermove=e=>{
   if(gesture?.id!==e.pointerId||gesture.el!==el)return;
   axis=gesture.move(e.clientX,e.clientY);update()
  }
 }
 surface(wheel,'wheel',false);surface(slide,'slide',false);
 surface(demo,'wheel',true);surface(test,'slide',true);
 nitro.onclick=()=>{if(racing)fire()};
 nitro.oncontextmenu=e=>e.preventDefault();
 function key(e,down){
  if(editor.editing||!codes[e.code]||(!racing&&!draft))return false;
  if(down){
   if(draft&&(e.target===range||!['left','right'].includes(codes[e.code])))return false;
   e.preventDefault();keys.add(e.code)
  }else keys.delete(e.code);
  update();return true
 }
 return {input,start,stop,key,get editing(){return !!draft},resetHands}
}
