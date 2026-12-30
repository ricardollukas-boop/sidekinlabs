import {arrange,atScale,overlaps,settle,storeBox} from './padGeometry.js';

const names={left:'Esquerda',right:'Direita',gas:'Acelerador',brake:'Freio',wheelPad:'Volante',
 slidePad:'Deslizar',centerTilt:'Centralizar',nitro:'Nitro',recover:'Retorno',camera:'Câmera',sound:'Som',pause:'Pausa'};
const $=id=>document.getElementById(id);
const key='mini-layouts-1';
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const copy=o=>JSON.parse(JSON.stringify(o));
function read(){
 const profiles={};
 try{
  const stored=JSON.parse(localStorage.getItem(key));
  for(const [id,layout] of Object.entries(stored||{})){
   if(!/^(buttons|wheel|slide|tilt)-(left|right)-(wide|tall)$/.test(id))continue;
   const clean=profiles[id]={};
   for(const name of Object.keys(names)){
    const b=layout?.[name];
    if(b&&[b.x,b.y,b.k].every(Number.isFinite))clean[name]={x:b.x,y:b.y,k:5*Math.round(b.k/5)}
   }
  }
 }catch{}
 return profiles
}
function rect(el){
 const {left,top,width:w,height:h}=el.getBoundingClientRect();
 return {w,h,x:left+w/2,y:top+h/2}
}
function place(el,x,y){
 el.style.left=x+'px';el.style.top=y+'px'
}

export function createPadEditor({save,back,preview}){
 const hud=$('hud'),editor=$('padEditor'),menu=$('pilot'),bounds=$('editBounds'),anchor=hud.nextSibling;
 const tools=$('toolbox'),handle=$('stretch'),outline=$('outline'),range=$('padSize'),feedback=$('editFeedback');
 const pads=[...hud.querySelectorAll('button')];
 for(const el of pads)el.dataset.pad=el.dataset.key||el.id||'sound';
 document.body.append(bounds);
 let saved=read(),working,history,prefs,profile,area,bases,boxes,obstacles,selected,drag,slider,resizeId;
 const editing=()=>editor.open;
 const layout=()=>working[profile]??{};
 const others=()=>[...obstacles,...Object.entries(boxes).filter(([id])=>id!==selected).map(([,box])=>box)];
 function paint(id){
  const b=bases[id],p=boxes[id],style=b.el.style;
  style.translate=(p.x-b.x)+'px '+(p.y-b.y)+'px';
  style.scale=String(p.k/100)
 }
 function render(){
  boxes=arrange(Object.values(bases),area,layout(),obstacles);
  for(const id of Object.keys(bases))paint(id);
  if(editing()){
   if(!boxes[selected])selected=boxes.wheelPad?'wheelPad':boxes.slidePad?'slidePad':'right';
   focusPad()
  }
 }
 function measure(){
  area=bounds.getBoundingClientRect();
  profile=[prefs.mode,prefs.swap?'right':'left',innerWidth>=innerHeight?'wide':'tall'].join('-');
  bases={};drag=slider=null;endVisuals();
  // Measure the responsive defaults. Individual scale and translate leave
  // button presses and the rotation of the steering wheel independent.
  for(const el of pads){
   el.style.translate=el.style.scale=el.style.transformOrigin=''
  }
  hud.classList.add('measuring');
  // The first measurement can precede the first telemetry update.
  const blank=['pos','lap','speed'].map($).filter(el=>!el.textContent);
  for(const el of blank)el.innerHTML=el.id==='speed'?'108<small> km/h</small>':'1<small>/4</small>';
  for(const el of pads){
   const id=el.dataset.pad,face=id==='slidePad'?el.querySelector('.slideRail'):el;
   const r=rect(face);
   if(!r.w||!r.h)continue;
   const min=Math.min(100,Math.max(65,5*Math.ceil(20*32/Math.min(r.w,r.h))));
   const max=Math.min(170,5*Math.floor(20*Math.min(area.width/r.w,area.height/r.h)));
   bases[id]={...r,id,el,min:Math.min(min,max),max};
   if(el!==face){
    const p=el.getBoundingClientRect();
    el.style.transformOrigin=(r.x-p.left)+'px '+(r.y-p.top)+'px'
   }
  }
  obstacles=[...hud.querySelectorAll('.mapbox,.hudblock,#coinHud')].map(rect).filter(r=>r.w&&r.h);
  for(const el of blank)el.replaceChildren();
  hud.classList.remove('measuring');
  if(editing())history[profile]??=[];
  render();
  if(editing())positionTools(true)
 }
 function positionTools(initial=false){
  const t={...rect(tools),min:100,max:100,k:100};
  if(initial){
   t.x=area.left+area.width/2;
   t.y=Math.max(area.top+(innerHeight>innerWidth?area.height*.31:55+t.h/2),area.top+t.h/2)
  }
  const blocked=[...obstacles,...Object.values(boxes)];
  const target=settle(t,area,t,blocked,9)||settle(t,area,t,Object.values(boxes),3)||atScale(t,area,100);
  place(tools,target.x-t.w/2,target.y-t.h/2);
  positionHandle()
 }
 function positionHandle(){
  const r=boxes[selected],blocked=[...others(),rect(tools)];
  // Prefer a free outside corner. At the screen edge move the grip inward.
  const opts=[];
  for(const iy of [-1,1])for(const ix of [1,-1]){
   const x=clamp(r.x+ix*(r.w/2+4),area.left+14,area.right-14);
   const y=clamp(r.y+iy*(r.h/2+4),area.top+14,area.bottom-14);
   const hits=blocked.filter(o=>overlaps(o,{x,y,w:30,h:30},0)).length;
   const edge=Math.min(x-area.left,area.right-x,y-area.top,area.bottom-y);
   const tucked=Math.min(r.w/2-Math.abs(x-r.x),r.h/2-Math.abs(y-r.y));
   const held=drag?.type==='size'&&Math.sign(drag.hx)===ix&&Math.sign(drag.hy)===iy;
   opts.push({x,y,ix,iy,score:held?-1:hits*500+Math.max(0,38-edge)+Math.max(0,tucked)})
  }
  const best=opts.sort((a,b)=>a.score-b.score)[0];
  place(handle,best.x,best.y);
  const reverse=best.ix===best.iy;
  handle.style.cursor=reverse?'nwse-resize':'nesw-resize';
  handle.firstElementChild.style.rotate=reverse?'90deg':'0deg'
 }
 function focusPad(){
  const p=boxes[selected],b=bases[selected];
  $('piece').textContent=names[selected];$('sizeLabel').value=p.k+'%';
  range.min=b.min;range.max=b.max;range.value=p.k;
  range.style.setProperty('--at',100*(p.k-b.min)/Math.max(1,b.max-b.min)+'%');
  range.setAttribute('aria-valuetext',p.k+'%');
  $('smaller').disabled=p.k<=b.min;$('bigger').disabled=p.k>=b.max;
  $('undoPad').disabled=!history[profile].length;
  outline.classList.toggle('round',selected==='wheelPad');
  outline.classList.toggle('clash',!!drag&&others().some(o=>overlaps(o,p)));
  place(outline,p.x-p.w/2-5,p.y-p.h/2-5);
  outline.style.width=p.w+10+'px';outline.style.height=p.h+10+'px';
  positionHandle()
 }
 function remember(){
  const stack=history[profile];
  stack.push({layout:copy(layout()),selected});
  if(stack.length>40)stack.shift()
 }
 function commit(goal,start){
  const p=settle(bases[selected],area,goal,others())||start;
  if(p.k!==start.k||Math.abs(p.x-start.x)>.1||Math.abs(p.y-start.y)>.1){
   remember();
   (working[profile]??={})[selected]=storeBox(p,area)
  }
  boxes[selected]=p;paint(selected);focusPad();positionTools()
 }
 function sized(k,start){
  const b=bases[selected];
  return atScale(b,area,clamp(5*Math.round(k/5),b.min,b.max),start.x,start.y)
 }
 function endVisuals(){
  feedback.hidden=true;editor.classList.remove('dragging')
 }
 function begin(e,type,id){
  if(e.button!==0||drag||slider)return;
  e.preventDefault();
  if(id){selected=id;focusPad()}
  const p=boxes[selected],h=rect(handle);
  drag={type,id:e.pointerId,x:e.clientX,y:e.clientY,start:type==='tool'?rect(tools):p,hx:h.x-p.x,hy:h.y-p.y};
  editor.setPointerCapture(e.pointerId)
 }
 hud.addEventListener('pointerdown',e=>{
  if(!editing())return;
  e.stopPropagation();e.preventDefault();
  const id=e.target.closest('[data-pad]')?.dataset.pad;
  if(boxes[id])begin(e,'move',id)
 },true);
 hud.addEventListener('click',e=>{
  if(!editing())return;
  e.preventDefault();e.stopPropagation();
  const id=e.target.closest('[data-pad]')?.dataset.pad;
  if(boxes[id]&&!drag){selected=id;focusPad()}
 },true);
 hud.addEventListener('focusin',e=>{
  const id=e.target.dataset.pad;
  if(editing()&&boxes?.[id]&&!drag){selected=id;focusPad()}
 });
 editor.oncontextmenu=e=>e.preventDefault();
 $('grip').onpointerdown=e=>begin(e,'tool');
 handle.onpointerdown=e=>begin(e,'size');
 editor.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  const {type,start,hx,hy}=drag,dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.moved&&Math.hypot(dx,dy)<3)return;
  drag.moved=true;
  if(type==='tool'){
   const p=atScale(start,area,100,start.x+dx,start.y+dy);
   place(tools,p.x-p.w/2,p.y-p.h/2);
   positionHandle();return
  }
  editor.classList.add('dragging');
  const p=type==='move'?atScale(bases[selected],area,start.k,start.x+dx,start.y+dy):
   sized(start.k*(1+(dx*hx+dy*hy)/Math.max(1,hx*hx+hy*hy)),start);
  boxes[selected]=p;paint(selected);focusPad();
  if(type==='size'){feedback.textContent=names[selected]+' · '+p.k+'%';feedback.hidden=false}
 };
 function release(e){
  if(drag?.id!==e.pointerId)return;
  const {type,start,moved}=drag;
  drag=null;endVisuals();
  if(!moved||type==='tool')return;
  if(e.type==='pointerup')commit(boxes[selected],start);
  else{boxes[selected]=start;paint(selected);focusPad()}
 }
 editor.onpointerup=editor.onpointercancel=editor.onlostpointercapture=release;
 function step(amount){
  if(drag||slider)return;
  const p=boxes[selected];
  commit(sized(p.k+amount,p),p)
 }
 $('smaller').onclick=()=>step(-5);
 $('bigger').onclick=()=>step(5);
 range.oninput=()=>{
  if(drag)return;
  slider??=boxes[selected];
  boxes[selected]=sized(+range.value,slider);
  paint(selected);focusPad()
 };
 function finishSlider(){
  if(!slider)return;
  const start=slider;slider=null;commit(boxes[selected],start)
 }
 range.onchange=range.onblur=range.onpointercancel=range.onpointerup=finishSlider;
 $('undoPad').onclick=()=>{
  if(drag||slider)return;
  const item=history[profile].pop();
  if(item){working[profile]=item.layout;selected=item.selected;render();positionTools()}
 };
 $('resetPads').onclick=()=>{
  if(drag||slider||!Object.keys(layout()).length)return;
  remember();delete working[profile];render();positionTools(true)
 };
 editor.onkeydown=e=>{
  if(e.target===range||drag||slider)return;
  const axis={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
  if(axis){
   const p=boxes[selected],d=e.shiftKey?16:4;
   commit({...p,x:p.x+axis[0]*d,y:p.y+axis[1]*d},p)
  }else if(e.key==='+'||e.key==='=')step(5);
  else if(e.key==='-')step(-5);
  else if((e.metaKey||e.ctrlKey)&&e.code==='KeyZ')$('undoPad').click();
  else return;
  e.preventDefault()
 };
 function close(keep){
  if(keep){
   if(drag)return;
   finishSlider();saved=working;
   try{localStorage.setItem(key,JSON.stringify(saved))}catch{}
  }
  prefs=working=history=slider=drag=null;endVisuals();
  hud.hidden=true;anchor.before(hud);editor.close();
  document.body.classList.remove('placing');menu.classList.remove('placing');
  if(keep)save();else back()
 }
 $('keepPads').onclick=()=>close(true);
 $('leaveEdit').onclick=()=>close(false);
 editor.oncancel=e=>{e.preventDefault();close(false)};
 function open(options){
  if(editing())return;
  prefs=options;selected=null;working=copy(saved);history={};
  document.body.classList.add('placing');menu.classList.add('placing');
  // Reuse the race controls so the active area matches the visible piece.
  if($('paused').hidden){
   const tmp=document.createElement('canvas'),map=$('map'),laps=preview(tmp);
   $('pos').innerHTML='1<small>/4</small>';$('lap').innerHTML='1<small>/'+laps+'</small>';
   $('speed').innerHTML='108<small> km/h</small>';$('timer').textContent='0:00.0';
   $('collected').textContent='0';
   $('nitro').classList.remove('firing','drifting');$('nitro').classList.add('ready');
   $('nitroValue').textContent='50%';$('nitroFill').style.width='50%';
   $('nitro').setAttribute('aria-label','Nitro, 50%');
   const ctx=map.getContext('2d');ctx.clearRect(0,0,map.width,map.height);
   ctx.drawImage(tmp,0,0,map.width,map.height)
  }
  editor.append(hud);hud.hidden=false;editor.showModal();measure()
 }
 function reflow(){
  if(!prefs)return;
  cancelAnimationFrame(resizeId);
  resizeId=requestAnimationFrame(()=>{if(prefs)measure()})
 }
 window.addEventListener('resize',reflow);
 document.fonts?.ready.then(reflow);
 return {open,apply(options){prefs=options;working=saved;measure()},
  stop(){if(!editing())prefs=null},get editing(){return editing()}}
}
