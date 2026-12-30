'use strict';
// Toys from the daily park missions. No separate animation clock: the same
// frame, pause state, path planner and contact solver drive the dog and toy.
const careToys=[
 {name:tx('Disco voador','Flying disc','Disco volador'),need:3},
 {name:tx('Bolhas de sabão','Soap bubbles','Pompas de jabón'),need:6},
 {name:tx('Bola de praia','Beach ball','Pelota de playa'),need:9}
];
let toySerial=0;
function toyDrawing(index,iconMode){
 const u='playArt'+(++toySerial);
 const grad=(name,colors,radial=false)=>{
  const t=radial?'radialGradient':'linearGradient';
  const axis=radial?'cx=".32" cy=".24" r=".78"':'x2=".22" y2="1"';
  return '<'+t+' id="'+u+name+'" '+axis+'>'+colors.map((c,i)=>'<stop offset="'+(i/(colors.length-1))+'" stop-color="'+c+'"/>').join('')+'</'+t+'>'
 };
 if(index===0)return `
  <defs>${grad('d',['#fff985','#ffc633','#ff7629'])}${grad('r',['#ff7c54','#f52768','#ae245e'])}</defs>
  <g stroke-linecap="round" stroke-linejoin="round" transform="rotate(${iconMode?-20:0} 32 32)">
   <path d="M2 29C4 11 60 11 62 29V36C61 53 3 53 2 36Z" fill="url(#${u}r)" stroke="#6b223f" stroke-width="3"/>
   <ellipse cx="32" cy="29" rx="29.5" ry="12.9" fill="url(#${u}d)" stroke="#852336" stroke-width="2.5"/>
   <ellipse cx="32" cy="29" rx="20" ry="8.8" fill="#f85044" stroke="#bd3d35" stroke-width="1.7"/>
   <ellipse cx="32" cy="30" rx="17.8" ry="7.2" fill="#eb255a"/>
   <path d="M32 23L36 27L46 28L39 31L40 35L32 33L24 35L25 31L18 28L28 27Z" fill="#fff68f"/>
   <path d="M7 27Q11 21 24 20M29 19H32M50 36L55 34" fill="none" stroke="#fffce2" stroke-width="2.8"/>
   <path d="M9 40Q15 43 24 44" fill="none" stroke="#ff9f8b" stroke-width="2.4"/>
  </g>`;
 if(index===1){
  const orb=(x,y,r)=>`<g transform="translate(${x} ${y}) scale(${r/29})" stroke-linecap="round">
   <circle r="29" fill="url(#${u}b)" stroke="#3365ac" stroke-width="3"/>
   <circle r="26.6" fill="none" stroke="#e4ffff" stroke-width="2.6"/>
   <path d="M-22 0A22 22 0 0 1 -5 -21" fill="none" stroke="#fff" stroke-width="5.5"/>
   <path d="M3 22Q15 21 20 10" fill="none" stroke="#ffd3ef" stroke-width="4"/>
   <circle cx="4" cy="-20" r="3.4" fill="#fff"/>
   <path d="M9 -12 Q10 -4 18 -4 Q10 -3 9 4 Q8 -3 1 -4 Q8 -5 9 -12" fill="white"/>
  </g>`;
  return '<defs>'+grad('b',['#f8ffff','#88efff','#86cafa','#b68dff','#fb95d7','#ffe99c'],true)+'</defs>'+
   (iconMode?orb(15,18,11)+orb(44,26,18)+orb(23,42,18):orb(32,32,29))
 }
 return `<defs>
  ${grad('p',['#fffef3','#fffdde','#ffced4'],true)}
  ${grad('b',['#8bf8ff','#21c5f3','#3175d7'],true)}
  ${grad('r',['#ff97a3','#ff5253','#d6284d'],true)}
  ${grad('y',['#fff98f','#ffd23d','#ff8626'])}
 </defs>
 <g transform="rotate(-20 32 32)" stroke="#58374a" stroke-width="1.4" stroke-linejoin="round">
   <circle cx="32" cy="32" r="28" fill="url(#${u}p)"/>
   <path d="M21 21Q30 5 48 9A28 28 0 0 1 60 35Q51 16 21 21Z" fill="url(#${u}r)"/>
   <path d="M21 21Q48 28 49 54A28 28 0 0 1 22 58Q38 45 21 21Z" fill="url(#${u}b)"/>
   <path d="M21 21Q11 37 13 52A28 28 0 0 1 5 24Q11 17 21 21Z" fill="url(#${u}y)"/>
   <path d="M4 32A28 28 0 0 0 60 32Q42 69 4 32" fill="#47246b" opacity=".16" stroke="none"/>
   <ellipse cx="21" cy="21" rx="7.6" ry="6.6" fill="#fffdeb"/><ellipse cx="21" cy="21" rx="4" ry="3.4" fill="#fb5961"/>
   <circle cx="32" cy="32" r="28" fill="none" stroke="#263958" stroke-width="3"/>
   <path d="M25 10Q30 8 38 10M15 29Q13 32 14 38" fill="none" stroke="#fff" stroke-width="3.8" stroke-linecap="round" opacity=".87"/>
 </g>`
}
function toyPicture(i){return svg('0 0 64 64',toyDrawing(i,true),'ff-toy-icon')}

function clearCareToy(){
 const s=pasture?.prizePlay;
 if(!s)return;
 delete pasture.prizePlay;pasture.carePlaying=false;
 s.layer.remove();
 if(s.grip)s.grip.remove();
 const a=s.dog;
 a.body.classList.toggle('holding-disc',false);
 // Never cancel a new pet, fetch or regular toy action on the same dog.
 if(a.job==='toy'&&a.toy===s.key){
  plan(a,'');a.idle=reduce?1e8:.8
 }
}

function playCareToy(i,id){
 const p=pasture,a=p?.dogs[id];
 if(!a||!Number.isInteger(i)||!careToys[i])return;
 clearCareToy();
 const L=p.layout,h=a.height,key='prize'+i;
 plan(a,'toy',key);a.lead=true;p.carePlaying=true;
 p.chase=Math.max(15,p.chase);
 const layer=document.createElement('div');
 layer.className='ff-toy-layer';layer.setAttribute('aria-hidden','true');
 p.field.append(layer);
 const size=edgeOf(h*[.81,.55,.79][i],[27,19,25][i],76);
 function decal(cls,html='',width=size){
  const item=document.createElement('i');
  item.className='ff-toy-bit '+cls;item.style.width=width+'px';
  item.innerHTML=html;layer.append(item);return item
 }
 const itemArt=svg('0 0 64 64',toyDrawing(i,false),'ff-toy-flight');
 const statePlay=p.prizePlay={
  dog:a,key,i,layer,size,h,clock:0,
  shade:decal('ff-toy-shadow'),item:decal('ff-toy-main',itemArt),
  sparks:[],stream:[],step:0
 };
 if(!reduce){
  for(let j=0;j<7;j++)statePlay.sparks.push(decal('ff-toy-star','',edgeOf(h*.19,7,14)));
  for(let j=0;j<(i===1?5:9);j++){
   const bubble=i===1?svg('0 0 64 64',toyDrawing(1,false),'ff-toy-flight'):'';
   const w=i===1?size*(.32+j%3*.15):edgeOf(h*.15,5,13);
   statePlay.stream.push(decal(i===1?'ff-orb':'ff-wisp',bubble,w))
  }
 }
 // Find open landing spots, changing direction between jumps. In a full
 // park, prioritize the usable strip of grass over a long run.
 let last={x:a.x,y:a.y};
 const bouts=reduce?1:[1,3,2][i];
 for(let n=0;n<bouts;n++){
  let goal=last,best=Infinity;
  const sign=last.x<(L.right+L.left)/2?1:-1;
  const stride=Math.min(h*(i===1?1.6:2.9),p.w*.52);
  if(!reduce)for(let j=0;j<25;j++){
   const point={
    x:edgeOf(last.x+sign*lucky(.58,1.35)*stride,L.left+p.w*.12,L.right-p.w*.12),
    y:L.top+p.h*lucky(.29,.88)
   };
   const d=away(point,last)/h;
   let cost=Math.abs(d-stride/h)+(clearGround(a,point.x,point.y)?0:2.4);
   for(const b of p.dogs)if(b!==a)cost+=2*Math.max(0,1.64-away(b,point)/h);
   if(cost<best){goal=point;best=cost}
  }
  const dir=Math.sign(goal.x-last.x)||sign;
  if(!reduce)addLeg(a,goal.x,goal.y,0,'run',{bend:lucky(-.4,.4)*h,bout:n,phase:'chase'});
  waitDog(a,.61,'play',{dir:reduce?a.face:dir,jump:h*[.56,.33,.19][i],bout:n,phase:'catch',time:reduce?.58:.61});
  last=goal
 }
 if(i===0&&!reduce){
  addLeg(a,L.left+p.w*lucky(.38,.62),L.bottom-p.h*.08,0,'run',{phase:'return'});
 }
 waitDog(a,1,'rest',{phase:'finish',time:reduce?.92:1.08});
 parkNotice(pups[id]+[tx(', pegue o disco!',', catch the disc!',', ¡atrapa el disco!'),tx(', estoure as bolhas!',', pop the bubbles!',', ¡revienta las pompas!'),tx(', olha a bola de praia!',', here comes the beach ball!',', ¡mira la pelota de playa!')][i],1.8);
 fx('tap');
 updateCareToy(p,0)
}

// Attach the disc to the dog's animated jaw, so turns, running, bobbing and
// depth changes all carry it naturally. The original tennis ball stays intact.
function gripDisc(s){
 const a=s.dog,jaw=a.body.querySelector('.ffr-ball');
 if(!jaw)return;
 jaw.insertAdjacentHTML('afterend','<g class="prize-disc" transform="translate(198 76) rotate(8) scale(1.37 .68) translate(-32 -32)">'+toyDrawing(0,false)+'</g>');
 s.grip=a.body.querySelector('.prize-disc');
 if(s.grip)a.body.classList.toggle('holding-disc',true)
}
function updateCareToy(p,dt){
 const s=p.prizePlay;
 if(!s)return;
 const {i,dog:a,h,size}=s,k=a.q[0];
 if(a.job!=='toy'||a.toy!==s.key||!k){clearCareToy();return}
 const clamp01=v=>Math.max(0,Math.min(1,v));
 const mix=(x,y,t)=>x+(y-x)*t;
 const draw=(el,x,y,alpha=1,angle=0,sx=1,sy=sx)=>{
  el.style.opacity=clamp01(alpha).toFixed(3);
  if(alpha>0)el.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0) translate(-50%,-50%) rotate('+angle.toFixed(1)+'deg) scale('+sx.toFixed(3)+','+sy.toFixed(3)+')'
 };
 const L=p.layout,scale=.86+.19*clamp01((a.y-L.top)/p.h);
 const mouthX=a.x+a.side+a.face*h*scale*[.705,.695,.925][i];
 const mouthY=a.y-a.up-h*scale*(i===0?.37:.51);
 const catchPhase=k.phase==='catch';
 const chase=k.phase==='chase';
 const u=clamp01(k.t/k.time);
 s.clock+=dt;
 if(s.leg!==k){
  s.leg=k;s.fromX=s.x??(k.dir>0?innerWidth-size/2:size/2);
  s.fromY=s.y??(i===1?k.y-.22*h:L.bottom-size*.5);
  if(chase){s.hit=null;s.step=0}
 }
 let x=mouthX,y=mouthY,angle=0,sx=1,sy=1,opacity=1,ground=a.y;
 if(reduce){
  // No trajectories, drifting particles or jumps with reduced motion.
  x=edgeOf(x,size*.5,innerWidth-size*.5)
 }else if(chase){
  const fraction=clamp01(k.progress||0);
  const t=1-Math.exp(-1.8*(k.t/Math.max(.54,k.time)));
  const f=s.step=Math.max(s.step,mix(t,fraction,.28));
  const dir=k.dir||a.face;
  const goalX=k.x+dir*.8*h;
  const wave=Math.sin(k.t*5);
  x=mix(s.fromX,goalX,f);
  ground=mix(L.bottom,k.y,f);
  if(i===0){
   y=mix(s.fromY,k.y-h*1.26,f)-h*.94*4*f*(1-f)+wave*.08*h;
   angle=dir*(-18+23*f+wave*5);sy=.76+.12*Math.cos(k.t*8)
  }else if(i===1){
   x=goalX+.36*h*wave;
   y=k.y-h*(.28+.92*f+.07*Math.cos(k.t*3));
   sx=sy=.73+.27*f;opacity=clamp01(k.t*5)
  }else{
   const b=(k.t/.6)%1;
   const bounce=4*b*(1-b);
   y=mix(s.fromY,k.y-size*.46,f)-h*bounce*(.99-.41*f);
   angle=dir*k.t*300;
   sx=1+.16*Math.max(0,1-9*bounce);
   sy=2-sx
  }
 }else if(catchPhase&&!s.hit){
  const f=clamp01(u/.43);
  x=mix(s.fromX,mouthX,f);y=mix(s.fromY,mouthY,f);
  if(i===0){angle=a.face*6;sy=.77}
  if(i===2)angle=a.face*k.t*270
 }
 if(catchPhase&&u>=.43&&!s.hit){
  const dir=a.face;
  s.hit={x:mouthX,y:mouthY,dir,at:s.clock,floor:a.y};
  s.burst=s.hit;
  if(!s.cared){improvePup('play',a.id);s.cared=true}
  if(i===0&&!reduce)gripDisc(s);
  fx(i===1?'place':'dog');
  if(i===0||i===1&&k.bout===(reduce?0:2)||i===2&&k.bout===(reduce?0:1)){
   parkNotice(pups[a.id]+[tx(' pegou o disco no ar!',' caught the disc in the air!',' atrapó el disco en el aire'),tx(' estourou as bolhas!',' popped the bubbles!',' reventó las pompas'),tx(' deu uma cabeçada na bola!',' headed the ball!',' cabeceó la pelota')][i],2.2)
  }
 }
 if(s.hit){
  const hit=s.hit,t=s.clock-hit.at;
  if(i===0){opacity=s.grip?0:1;sy=.67}
  if(i===1){opacity=reduce?.8:0}
  if(i===2&&!reduce){
   const flight=clamp01(t/.64),arc=4*flight*(1-flight);
   const dir=hit.dir,goalX=edgeOf(hit.x+dir*1.95*h,size*.55,innerWidth-size*.55);
   x=mix(hit.x,goalX,flight);
   y=mix(hit.y,hit.floor-size*.47,flight)-h*.88*arc;
   if(t>.64){const bounce=clamp01((t-.64)/.38);y-=h*.28*4*bounce*(1-bounce)}
   angle=dir*flight*285;ground=hit.floor
  }
 }
 if(k.phase==='finish')opacity*=clamp01((1-u)*4);
 s.x=x;s.y=y;
 draw(s.item,x,y,opacity,angle,sx,sy);
 const zoom=edgeOf(1.05-(ground-y)/h*.23,.26,1);
 draw(s.shade,x,ground,opacity*zoom*(i===1?.38:1),0,zoom,.2*zoom);
 if(reduce)return;
 // Echo the actual path instead of drawing a fixed trail, even while
 // the dog is steering around a group or changing the direction of play.
 let px=x,py=y;
 for(const [j,e] of s.stream.entries()){
  const f=1-Math.exp(-24*dt);
  const strength=1-j/s.stream.length;
  e.tx=mix(e.tx??x,px,f);e.ty=mix(e.ty??y,py,f);
  px=e.tx;py=e.ty;
  if(i===1){
   const age=(s.clock*.63+j*.2)%1;
   draw(e,x+h*(Math.sin(j*16+age*4)*.65),y+h*(.84-age*2),Math.sin(Math.PI*age)*.88*opacity,0,.65+age*.43)
  }else{
   draw(e,px,py,opacity*strength*.85*clamp01(Math.hypot(x-px,y-py)/size*2),0,strength+.35)
  }
 }
 if(s.burst){
  const t=clamp01((s.clock-s.burst.at)/.48),r=(.23+1.02*t)*h;
  for(const [j,e] of s.sparks.entries()){
   const theta=2*Math.PI*j/s.sparks.length;
   draw(e,s.burst.x+r*Math.cos(theta),s.burst.y+r*Math.sin(theta)-h*t*.28,1-t*t,35+t*90,1.27-t*.65)
  }
  if(t===1)s.burst=null
 }
}
