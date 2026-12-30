'use strict';
const yard=$('mypark');
let itemIndex=1,pasture=null,parkFrame=0,toastTime=0;
const tennisIcon=svg('0 0 44 44','<circle cx="22" cy="22" r="19.3" stroke="#3f6619" stroke-width="3" fill="#cced43"/><path d="M8 10q16 3 13 30M22 4q1 17 18 20" stroke="white" stroke-width="4"/><path d="M6 21A16 16 0 0 0 39 21Q24 44 6 21" fill="#78b52b" opacity=".75"/>','tennis');
const bazaar=svg('0 0 48 48','<g stroke="#4e322a" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.7"><rect x="8" y="17" width="32" height="25" rx="3" fill="#ffd370"/><path d="M18 42V30q5-9 12 0v12" fill="#75cfc8"/><path fill="#ff7761" d="m3 17 6-11h30l6 11q0 11-10 4-6 6-11 0-6 7-11 0-10 7-10-4Z"/><path d="M13 21l3-15m8 15V6m11 15L32 6M3 17h42" stroke-width="2"/></g>','shopIcon');
const edgeOf=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
const lucky=(lo,hi)=>lo+Math.random()*(hi-lo);
const away=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const drawLot=a=>a[Math.floor(Math.random()*a.length)];
const playLabels={piscina:tx('mergulhou na piscina!','jumped into the pool!','se zambulló en la piscina.'),fonte:tx('foi beber água.','went for a drink.','fue a beber agua.'),balanco:tx('subiu no balanço!','got on the swing!','se subió al columpio.'),aro:tx('saltou pelo aro!','jumped through the hoop!','saltó por el aro.'),pipa:tx('pegou a linha da pipa!','grabbed the kite string!','agarró el hilo de la cometa.'),rosas:tx('foi cheirar as flores.','went to smell the flowers.','fue a oler las flores.'),casinha:tx('parou para descansar.','stopped for a rest.','paró a descansar.'),luzes:tx('está seguindo os vaga-lumes.','is chasing the fireflies.','sigue a las luciérnagas.')};
function parkNotice(text,sec=2.4){
 $('parkTip').textContent=text;toastTime=sec
}
function defaultNotice(){
 return $('store').hidden?(state.wear.length&&(state.thrown||0)>2?tx('Toque em um brinquedo ou em um cão.','Tap a toy or a dog.','Toca un juguete o un perro.'):tx('Arraste a bolinha e solte para jogar!','Drag the ball and let go to throw it!','¡Arrastra la pelota y suéltala para lanzarla!')):tx('Escolha o que colocar no parque.','Choose what to put in the park.','Elige qué poner en el parque.')
}
function gardenShop(){
 const [id,label,price]=outdoor[itemIndex],owned=state.owns.includes(id),active=state.wear.includes(id);
 $('wallet').innerHTML=money();
 $('items').innerHTML=outdoor.map(([key,n,p],j)=>'<button data-item="'+j+'" aria-label="'+n+'" aria-pressed="'+(itemIndex===j)+'">'+symbol(key)+(state.wear.includes(key)?icon('done'):'')+'</button>').join('');
 $('items').querySelectorAll('[data-item]').forEach(b=>b.onclick=()=>{fx('tap');itemIndex=+b.dataset.item;gardenShop()});
 $('purchase').innerHTML='<div><b>'+label+'</b><small>'+(owned?active?tx('No parque','In the park','En el parque'):tx('Guardado','Put away','Guardado'):state.coins<price?tx('Faltam {0} moedas','{0} coins short','Faltan {0} monedas',price-state.coins):tx('Use as moedas do jogo','Use your game coins','Usa las monedas del juego'))+'</small></div>'+btn('buy',owned?(active?tx('Guardar','Put away','Guardar'):tx('Colocar','Place','Poner')):money(price)+tx(' Comprar',' Buy',' Comprar'));
 $('buy').disabled=!owned&&state.coins<price;
 $('buy').onclick=()=>{
  if(!owned){
   if(state.coins<price||state.owns.includes(id))return;
   state.coins-=price;state.owns.push(id);fx('wow')
  }else fx('tap');
  state.wear=active?state.wear.filter(x=>x!==id):[...state.wear,id];
  saved();centerButton();gardenShop();showShop(false);
  if(!active){useToy(pasture.dogs[state.pet],id,true);pasture.dogs[state.pet].lead=true;if(!owned)celebrate()}
  parkNotice(active?tx('Você guardou o item {0}.','{0} put away.','Guardaste: {0}.',label):tx('{0} no parque!','{0} added to the park!','¡{0} en el parque!',label),1.5)
 }
}
function showShop(open){
 if(open)$('carePrize').hidden=true;
 $('pupRibbon').hidden=open;
 $('controls').hidden=open;$('store').hidden=!open;
 if(open)gardenShop();
 setParkSize();
 parkNotice(defaultNotice(),.6)
}
function setParkSize(){
 if(yard.hidden)return;
 const panel=$('store').hidden?$('controls'):$('store');
 const bottom=Math.max(60,innerHeight-panel.getBoundingClientRect().top+5);
 window.parkCustomize(state.wear,true,bottom);
 if(pasture&&window.parkLayout!==pasture.layout)arrangeDogs()
}
function closePark(){
 clearCareToy();endCareDayWatch();
 cancelAnimationFrame(parkFrame);pasture=null;
 yard.hidden=true;$('main').hidden=false;yard.replaceChildren();window.parkCustomize(state.wear,false);$('yard').focus({preventScroll:true})
}
function openYard(greet){
 if(won)return;
 fx('tap');$('main').hidden=true;yard.hidden=false;
 yard.innerHTML='<div id="field"><div id="ballShade"></div><div id="ball">'+tennisIcon+'</div></div><div class="barpark">'+btn('leave',icon('close'),'circle')+'<b>'+tx('Meu parque','My park','Mi parque')+'</b><span id="wallet">'+money()+'</span></div>'+vitalsHeader()+'<span id="parkTip"></span><button id="carePrize" hidden></button><div id="controls">'+btn('showPack',puppy(state.pet)+tx('<span>Cães</span>','<span>Dogs</span>','<span>Perros</span>'),'treat')+btn('nurture',careArt('care')+tx('<span>Cuidar</span>','<span>Care</span>','<span>Cuidar</span>'),'treat nurture')+btn('toss',tennisIcon+tx('<span>Bola</span>','<span>Ball</span>','<span>Pelota</span>'),'treat throw')+btn('quests',careArt('missions')+''+tx('<span>Missões</span>','<span>Missions</span>','<span>Misiones</span>')+'<b id="questCount"></b>','treat quests')+btn('decorate',bazaar+tx('<span>Loja</span>','<span>Shop</span>','<span>Tienda</span>'),'treat')+'</div><div id="store" hidden><div class="barpark"><b>'+tx('Brinquedos e jardim','Toys and garden','Juguetes y jardín')+'</b>'+btn('foldStore',tx('Fechar ','Close ','Cerrar ')+icon('close'),'switchdog')+'</div><div id="items"></div><div id="purchase"></div></div>';
 $('leave').setAttribute('aria-label',tx('Voltar ao jogo','Back to the game','Volver al juego'));$('leave').onclick=closePark;
 $('showPack').onclick=()=>collection();$('decorate').onclick=()=>{fx('tap');showShop(true)};
 $('foldStore').onclick=()=>{fx('tap');showShop(false)};
 $('toss').onclick=()=>launchBall();
 $('field').onclick=e=>{if(!e.target.closest('button'))launchBall(e.clientX,e.clientY)};
 setParkSize();
 const dogs=Array.from({length:countPets()},(_,id)=>{
  const el=document.createElement('button');el.className='roamer rest';
  el.setAttribute('aria-label',tx('Cuidar de ','Care for ','Cuidar a ')+pups[id]);el.innerHTML='<span class="sprite">'+runnerSVG(id)+'</span>';
  el.onclick=e=>{e.stopPropagation();if(!$('store').hidden)showShop(false);fx('tap');showCare(id)};
  $('field').append(el);
  return {id,el,body:el.querySelector('.sprite'),q:[],face:1}
 });
 pasture={dogs,field:$('field'),ball:$('ball'),shadow:$('ballShade'),time:0,last:0};
 mountGrab();arrangeDogs();mountCare(greet);mountWishes();
 if(Number.isInteger(greet))callPup(greet);
 else parkNotice((state.thrown||0)<3?defaultNotice():tx('Toque no cão ou no balão para cuidar.','Tap a dog or a bubble to care for it.','Toca al perro o el globo para cuidarlo.'),5);
 $('leave').focus({preventScroll:true});parkFrame=requestAnimationFrame(advancePark)
}
function arrangeDogs(){
 clearCareToy();
 const p=pasture,L=window.parkLayout,N=p.dogs.length;
 const keep=!!p.layout&&p.width===innerWidth&&p.viewport===innerHeight;
 const old=p.layout;
 p.width=innerWidth;p.viewport=innerHeight;p.layout=L;
 p.w=L.right-L.left;p.h=L.bottom-L.top;
 p.round=p.round||0;p.resizedAt=p.time;
 // Pick a feasible staggered grid even on a narrow or folded phone. Keep the
 // physical scale stable when the drawer changes how much of the park is visible.
 const budget=Math.max(p.h*.66,p.h-60);
 let cols=1,room=0;
 for(let n=1;n<=N;n++){
  const rows=Math.ceil(N/n);
  const cap=Math.min(p.w/(Math.max(1,n-.72)*1.87),budget/(Math.max(1,rows-.64)*1.49));
  if(cap>room){room=cap;cols=n}
 }
 const density=2.65+Math.max(0,N-3)*.17+Math.min(5,state.wear.length)*.065;
 if(!keep)p.size=Math.min(108,innerWidth*.184,innerHeight*.124,Math.sqrt(p.w*budget/(N*density)),room);
 buildToyControls();
 const rows=Math.ceil(N/cols);
 const pitchX=cols>1?(p.w-p.size*.4)/(cols-1):0,pitchY=rows>1?(p.h-p.size*.6)/(rows-1):0;
 p.dogs.forEach((a,i)=>{
  a.energy=[1.06,.82,1.17,.94,1.09,.9,1.16,.86,1.02,1.12,.98,.92][i%12];
  a.curious=[.7,.4,.34,.77,.62,.48,.35,.44,.75,.5,.84,.62][i%12];
  a.height=p.size*([1,1.02,1.06,1.03,.91,.92,.9,.98,1.01,1.07,.92,1][i%12]);
  a.el.style.width=1.4*a.height+'px';a.el.style.height=a.height+'px';
  a.q=[];a.job='';a.toy='';a.idle=reduce?1e8:lucky(.28,2.1)/a.energy;
  a.vx=a.vy=a.bank=a.pivot=0;a.phase=i*.217%1;a.reverse=0;
  if(!keep){
   const row=Math.floor(i/cols),n=Math.min(cols,N-row*cols);
   a.x=L.left+p.w/2+(i%cols-(n-1)/2)*pitchX;
   a.y=L.top+p.h/2+(row-(rows-1)/2)*pitchY;
   // If a post or flower bed occupies this cell, relocate only to a verified
   // empty patch. Reserve every other cell, including dogs not placed yet.
   if(!clearGround(a,a.x,a.y)){
    let best=Infinity;const gx=a.x,gy=a.y;
    for(let q=0;q<48;q++){
     const x=lucky(L.left,L.right),y=lucky(L.top,L.bottom),d=(x-gx)**2+(y-gy)**2;
     if(d>=best||!clearGround(a,x,y))continue;
     let safe=true;
     for(let v=0;v<N&&safe;v++){
      if(v===i)continue;
      const rowV=Math.floor(v/cols),nv=Math.min(cols,N-rowV*cols);
      const bx=v<i?p.dogs[v].x:L.left+p.w/2+(v%cols-(nv-1)/2)*pitchX;
      const by=v<i?p.dogs[v].y:L.top+p.h/2+(rowV-(rows-1)/2)*pitchY;
      if(Math.abs(bx-x)<1.86*p.size&&Math.abs(by-y)<1.57*p.size)safe=false
     }
     if(safe){a.x=x;a.y=y;best=d}
    }
   }
   a.face=a.x<innerWidth*.5?1:-1;
   a.up=a.side=0
  }else{
   // CSS panel changes are not rotations. Walk to the corresponding patch of
   // lawn from the actual on-screen position instead of respawning the pack.
   a.x+=a.side||0;a.y-=a.up||0;a.side=a.up=0;
   const goal=edgeOf(L.top+(a.y-old.top)*p.h/(old.bottom-old.top),L.top,L.bottom);
   if(Math.abs(goal-a.y)>1){a.job='resize';addLeg(a,a.x,goal,0,'walk')}
  }
  a.el.className='roamer rest';a.giveX=a.giveY=0;a.lead=false;poseDog(a)
 });
 p.social=reduce?1e8:1.9;p.toy=reduce?1e8:4.2;p.chase=reduce?1e8:7.6;
 const last=keep&&p.ballPos; p.flight=null;p.fetcher=null;
 p.ballSize=edgeOf(p.size*.34,15,34);
 p.ball.style.width=p.ballSize+'px';p.shadow.style.width=p.ballSize+'px';
 p.drag=null;
 if(last&&!p.inHand)ballAt({x:last.x,y:edgeOf(last.y,L.top,L.bottom)});else holdBall()
}
function clearGround(a,x,y){
 for(const o of pasture.obstacles){
  if(o.id===a.toy)continue;
  const dx=(x-o.x)/(o.w+a.height*.32),dy=(y-o.y)/(o.h+a.height*.21);
  if(dx*dx+dy*dy<1)return false
 }
 return true
}
function buildToyControls(){
 const p=pasture;
 for(const el of p.targets||[])el.remove();
 p.targets=[];p.obstacles=[];
 for(const [id,label] of outdoor){
  const spot=p.layout.spots[id];if(!spot)continue;
  const b=document.createElement('button');
  const x=spot.hitX??spot.x,y=spot.hitY??spot.seatY??spot.waterY??(id==='aro'?spot.y-spot.lift-29:spot.y-12);
  const w=id==='aro'?2*(spot.lift+29):Math.max(46,p.size*1.13);
  const h=id==='aro'?w:Math.max(42,w*.77);
  if(['piscina','fonte','rosas','aro'].includes(id)){
   const half=id==='aro'?w*.49:Math.max(w*.5,Math.abs(x-spot.x)*1.44);
   p.obstacles.push({id,x,y:id==='aro'?spot.y:y,w:half,h:id==='aro'?p.size*.23:h*.52})
  }
  b.className='toyTarget';
  b.style.cssText='left:'+(x-w/2)+'px;top:'+(y-h/2)+'px;width:'+w+'px;height:'+h+'px';
  b.setAttribute('aria-label',tx('Brincar com ','Play with ','Jugar con ')+label);
  b.onclick=()=>{
   const a=p.dogs.find(d=>d.toy===id)||p.dogs[state.pet];
   useToy(a,id,true);a.lead=true;fx('dog');parkNotice(tx('Vai, {0}!','Go, {0}!','¡Vamos, {0}!',pups[a.id]),1.2)
  };
  p.field.append(b);p.targets.push(b)
 }
}
function poseDog(a,up=0,tilt=0,side=0){
 const p=pasture;
 a.up=up;a.side=side;a.tilt=tilt;
 if(p.simulating)return;
 const depth=edgeOf((a.y-p.layout.top)/p.h,0,1);
 const scale=.86+.19*depth+(a.near||0);
 a.el.style.transform='translate3d('+(a.x+side-.7*a.height).toFixed(1)+'px,'+(a.y-up-.92*a.height).toFixed(1)+'px,0) scale('+scale.toFixed(3)+')';
 const z=Math.round(a.y);if(z!==a.z){a.el.style.zIndex=z;a.z=z}
 const yaw=Math.sin(Math.PI*a.pivot/.176);
 a.body.style.transform='scaleX('+(a.face*(1-.55*yaw)).toFixed(3)+') rotate('+(tilt+a.bank-3*yaw).toFixed(1)+'deg)';
}
function spark(x,y,what='love'){
 if(!pasture)return;
 const p=pasture,water=what==='splash';
 for(let j=0;j<(reduce?1:water?9:3);j++){
  const i=document.createElement('i');i.className='parkSpark '+what;i.innerHTML=what==='love'?heartIcon:'';p.field.appendChild(i);
  const left=x+lucky(-9,9),e=lucky(-1,1)*(water?46:29);
  i.style.left=left+'px';i.style.top=y+'px';
  if(!i.animate||reduce){setTimeout(()=>i.remove(),500);continue}
  const anim=i.animate([{transform:'translate(-50%,0) scale(.4)',opacity:.2},{transform:'translate('+(e*.5)+'px,'+(-26-Math.random()*22)+'px)',opacity:1,offset:.46},{transform:'translate('+e+'px,'+(water?'4':'-69')+'px) scale(.65)',opacity:0}],{duration:water?610:950,delay:water?j*25:j*110,fill:'both'});anim.onfinish=()=>i.remove()
 }
}
function plan(a,job,toy=''){
 if(a===pasture.fetcher){pasture.fetcher=null;pasture.flight=null;ballAt({x:a.x,y:a.y})}
 if(job!=='pet'&&(a.up>1||a.side)){
  a.x+=a.side||0;a.y-=a.up||0;
  a.up=a.side=0;
 }
 a.lead=a.front=false;delete a.lookAt;
 a.job=job;a.toy=toy;a.q=[];a.idle=0
}
function addLeg(a,x,y,sec,style='run',opts={}){
 const prior=a.q.at(-1)||a,dx=x-prior.x,dy=y-prior.y;
 const pace=a.height*(a.job==='ball'?4.5:a.energy*(style==='walk'?1.1:3.7));
 const time=sec||edgeOf(Math.hypot(dx,dy)/pace,.35,3.2);
 a.q.push({x,y,style,t:0,pace,manual:!!sec,time:reduce?Math.min(time,.18):time,dir:Math.abs(dx)>3?Math.sign(dx):0,...opts});
 return time
}
function waitDog(a,sec,style,opts={}){
 const pos=a.q.at(-1)||a;addLeg(a,pos.x,pos.y,sec,style,{...opts,wait:true})
}
function callPup(id){
 const p=pasture,a=p?.dogs[id];if(!a)return;
 selectCareDog(id); $('showPack').innerHTML=puppy(state.pet)+tx('<span>Cães</span>','<span>Dogs</span>','<span>Perros</span>');
 fx('dog');plan(a,'pet');spark(a.x,a.y-a.height*.75);parkNotice(tx('{0} adorou o carinho!','{0} loved it!','¡A {0} le encantó!',pups[id]),2.4);
 waitDog(a,.72,'play',{jump:reduce?0:a.height*.33,from:a.up||0});waitDog(a,1.05,'rest')
}
// Prefer open paths on the lawn before hard collision constraints are applied, with
// lower scores for stopping on an occupied spot or cutting through a prop.
function wander(a){
 const p=pasture,L=p.layout;
 let best,score=-Infinity;
 const others=p.dogs.filter(b=>b!==a);
 for(let tries=0;tries<12;tries++){
  const pt={x:lucky(L.left,L.right),y:lucky(L.top+p.h*.24,L.bottom)};
  const bend=lucky(-1,1)*Math.min(p.h*.115,p.w*.23);
  const space=Math.min(...others.map(b=>Math.min(away(pt,b.q.at(-1)||b),away(pt,b)*1.15)));
  let rank=Math.min(space,p.size*1.6)+Math.min(away(pt,a),p.size*1.5)*.65;
  if((pt.x-a.x)*a.face>0)rank+=a.height*.22;
  if(!clearGround(a,pt.x,pt.y))rank-=a.height*3;
  for(let i=1;i<=4;i++){
   const f=i/4,x=a.x+(pt.x-a.x)*f,y=a.y+(pt.y-a.y)*f+4*f*(1-f)*bend;
   for(const b of p.obstacles){
    const dx=(x-b.x)/(b.w+a.height*.22),dy=(y-b.y)/(b.h+a.height*.15);
    if(dx*dx+dy*dy<1)rank-=(i===4?2:.7)*p.size
   }
   for(const b of others){
    if(Math.abs(b.x-x)<p.size*.72&&Math.abs(b.y-y)<p.size*.44)rank-=p.size*.38
   }
  }
  if(rank>score){best={...pt,bend};score=rank}
 }
 plan(a,'walk');
 const sniff=Math.random()<a.curious;
 addLeg(a,best.x,best.y,0,Math.random()<.59/a.energy?'walk':'run',{bend:best.bend});
 waitDog(a,sniff?lucky(1.36,2.25):lucky(.8,2.8)/a.energy,sniff?'sniff':'rest');
 if(sniff&&Math.random()<.5){
  const x=best.x+Math.sign(best.x-a.x)*a.height*.42;
  if(x>=L.left&&x<=L.right&&clearGround(a,x,best.y)){
   addLeg(a,x,best.y,0,'walk');waitDog(a,1.5,'sniff')
  }
 }
}
function playTogether(a,b){
 const p=pasture,L=p.layout,s=a.x<=b.x?1:-1;
 const gap=Math.min((a.height+b.height)*.438,p.w*.235);
 let mx,my;
 for(let j=0;j<9;j++){
  mx=L.left+p.w*lucky(.25,.75);my=L.top+p.h*lucky(.27,.87);
  if(clearGround(a,mx-s*gap,my)&&clearGround(b,mx+s*gap,my)&&
   p.dogs.every(d=>d===a||d===b||away(d,{x:mx,y:my})>p.size*1.25))break
 }
 const t=edgeOf(Math.max(away(a,{x:mx-gap*s,y:my}),away(b,{x:mx+gap*s,y:my}))/(p.size*2.45),.48,2.5);
 // A nose-to-nose greeting, a play bow, then a staggered chase. The follower
 // aims behind the leader's shoulder and doesn't jump to a pre-set formation.
 const leader=a.energy>b.energy?a:b,dir=leader===a?-s:s;
 const runTo=dir===1?L.right:L.left, line=L.top+p.h*lucky(.82,.94);
 for(const dog of [a,b]){
  const face=dog===a?s:-s,first=dog===leader;
  plan(dog,'pair');dog.lead=first;addLeg(dog,mx-gap*face,my,t,'run',{bend:p.h*.04*face});
  waitDog(dog,first?.88:1.35,first?'play':'sniff',{dir:face,jump:first?dog.height*.14:0,begin:first?()=>{if(away(a,b)<p.size*1.7)spark(mx,my-dog.height*.77)}:null});
  addLeg(dog,first?runTo:runTo-dir*gap*2.22,line+(first?-.04:.04)*p.h,0,'run',{bend:(first?.8:1)*p.h*.09});
  waitDog(dog,lucky(.72,1.24),first?'play':'rest',{dir:first?-dir:dir})
 }
}
function useToy(a,key,chosen=false){
 const p=pasture,L=p.layout,r=L.spots[key];if(!r)return;
 plan(a,'toy',key);
 const x=r.x,y=r.y,D=x>innerWidth*.5?1:-1;
 const tell=()=>{if(chosen)improvePup('play',a.id);if(toastTime<=.3)parkNotice(pups[a.id]+' '+playLabels[key],1.75)};
 const splash=()=>spark(x,y,'splash');
 if(key==='aro'){
  const dir=a.x<x?1:-1,dx=Math.min(p.w*.42,a.height*1.54)*dir;
  addLeg(a,x-dx,y,0,'run',{bend:p.h*.09});
  addLeg(a,x+dx,y,.91,'run',{jump:Math.max(9,r.lift+(58-a.height)*.5),begin:tell});
  waitDog(a,.72,'play',{dir:-dir})
 }else if(key==='balanco'){
  const gap=Math.max(0,y-r.seatY);
  addLeg(a,x-D*p.size*.67,y+14,0,'run');
  addLeg(a,x,y,.5,'play',{jump:17,to:gap});
  waitDog(a,3.2,'rest',{ride:r,from:gap,to:gap,begin:tell});
  addLeg(a,x-D*p.size*.75,y+24,.51,'play',{jump:20,from:gap})
 }else if(key==='piscina'){
  addLeg(a,x-D*p.size*.88,y,0,'run');
  addLeg(a,x,r.waterY,.61,'play',{jump:p.size*.62});
  waitDog(a,2.2,'play',{bath:true,begin:()=>{tell();splash()}});
  addLeg(a,x-D*p.size,y+9,.6,'run',{jump:a.height*.52,begin:splash})
 }else if(key==='luzes'){
  for(let j=0;j<3;j++)addLeg(a,x+p.w*.18*(j%2?1:-1),y+p.h*lucky(-.16,.16),1,'run',{jump:.2*p.size,begin:()=>{if(!j)tell();spark(a.x,a.y-p.size,'glow')}})
 }else{
  addLeg(a,edgeOf(x-D*a.height*.39,L.left,L.right),y,0,'run',{bend:p.h*.07});
  waitDog(a,key==='casinha'?3:2,key==='casinha'?'rest':key==='pipa'?'play':'sniff',{dir:D,begin:()=>{tell();if(key==='fonte')spark(x,y-12,'splash')},jump:key==='pipa'?a.height*.2:0})
 }
}

// Na mão de quem joga: a bolinha descansa grande, na beira de baixo, esperando o arremesso.
function handSpot(p){return {x:(p.layout.left+p.layout.right)/2,y:p.layout.bottom+3}}
const handZoom=p=>Math.max(1.5,38/p.ballSize);
function holdBall(){const p=pasture;p.inHand=true;ballAt(handSpot(p),0,0,handZoom(p));p.ball.style.zIndex=2999;p.grab?.classList.toggle('teach',(state.thrown||0)<3)}
function mountGrab(){
 const p=pasture,b=p.grab=document.createElement('button');b.id='ballGrab';b.setAttribute('aria-label',tx('Jogar a bolinha','Throw the ball','Lanzar la pelota'));
 b.innerHTML='<i></i>';p.field.append(b);
 const here=e=>{const r=p.field.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top,t:e.timeStamp}};
 const lift=q=>{ballAt({x:q.x,y:q.y+p.ballSize*.9},p.ballSize*.35,0,handZoom(p)*1.07);p.ball.style.zIndex=3000};
 const live=()=>pasture===p&&!yard.hidden;
 b.onpointerdown=e=>{
  if(!live()||p.fetcher||p.flight||p.drag||e.button>0)return;
  const q=here(e);p.drag={id:e.pointerId,start:q,pts:[q],moved:false};
  try{b.setPointerCapture(e.pointerId)}catch(x){}
 };
 b.onpointermove=e=>{
  const d=p.drag;if(!d||d.id!==e.pointerId||!live())return;
  const q=here(e);d.pts.push(q);while(d.pts.length>2&&q.t-d.pts[0].t>110)d.pts.shift();
  if(!d.moved&&away(q,d.start)<9)return;
  if(!d.moved){d.moved=true;p.inHand=false;clearCareToy();b.classList.remove('teach')}
  lift(q)
 };
 b.onpointerup=e=>{
  const d=p.drag;if(!d||d.id!==e.pointerId)return;
  p.drag=null;if(!d.moved||!live())return;
  p.skipClick=performance.now()+350;
  const q=here(e),a=d.pts[0],dt=Math.max(.016,(q.t-a.t)/1000);
  const vx=(q.x-a.x)/dt,vy=(q.y-a.y)/dt,speed=q.t-d.pts.at(-1).t>90?0:Math.hypot(vx,vy);
  if(speed<140&&away(q,handSpot(p))<p.size*.9){holdBall();return}
  const go=speed<140?0:.32;
  launchBall(q.x+vx*go,q.y+vy*go,false,p.buddy?.job==='ball'?p.buddy.id:state.pet,edgeOf(speed/1300,.55,1.45))
 };
 b.onpointercancel=()=>{if(p.drag){p.drag=null;if(live())holdBall()}};
 b.onclick=()=>{if(performance.now()>=(p.skipClick||0)&&live()&&!p.fetcher&&!p.flight)launchBall(undefined,p.layout.top+p.h*lucky(.05,.45))}
}
function ballAt(r,air=0,angle=0,zoom=1){
 const p=pasture,s=p.ballSize;
 p.ball.hidden=p.shadow.hidden=false;
 p.ball.style.transform='translate3d('+(r.x-s/2)+'px,'+(r.y-s-air)+'px,0) rotate('+angle+'deg) scale('+zoom.toFixed(2)+')';
 if(p.grab){p.grab.hidden=!!(p.fetcher||p.flight);p.grab.style.transform='translate3d('+(r.x-42)+'px,'+(r.y-s/2-air-42)+'px,0)'}
 p.shadow.style.transform='translate3d('+(r.x-s/2)+'px,'+(r.y-s*.14)+'px,0) scale('+Math.max(.53,1-air/150)+')';
 p.ball.style.zIndex=Math.round(r.y+3);p.shadow.style.zIndex=Math.round(r.y-2);p.ballPos=r
}
function launchBall(x,y,auto=false,chosen=-1,loft=1){
 const p=pasture;if(!p)return;
 if(auto&&p.carePlaying)return;
 if(!auto)clearCareToy();
 const L=p.layout;
 const dest={x:edgeOf(x??lucky(L.left,L.right),L.left,L.right),y:edgeOf(y??lucky(L.top+p.h*.25,L.bottom),L.top,L.bottom)};
 if(p.fetcher)plan(p.fetcher,'walk');
 const from={...p.ballPos};
 const dogs=p.dogs.filter(a=>!auto||a.job===''||a.job==='walk');
 if(!dogs.length)return;
 const merit=d=>away(d,dest)/d.energy+(d.toy?d.height*3:0)+(d.face*(dest.x-d.x)<0?d.height*.5:0);
 const a=!auto&&hasPup(chosen)?p.dogs[chosen]:dogs.sort((a,b)=>merit(a)-merit(b))[0];
 const dir=dest.x>a.x?1:-1;
 const pickupX=edgeOf(dest.x-dir*a.height*.43,L.left,L.right);
 if(!reduce)for(const b of dogs){
  if(b===a||b.job||away(b,a)<a.height*.6)continue;
  b.idle=lucky(.42,1.1);b.lookAt=dest.x
 }
 const T=reduce?.15:edgeOf(.54+away(from,dest)/850,.67,1.35);
 plan(a,'ball');p.flight={from,dest,t:0,time:T,loft,zoom:!auto?handZoom(p):1,heard:auto};p.chase=lucky(14,20);
 p.fetcher=a;p.inHand=false;if(p.grab)p.grab.hidden=true;
 if(!auto){state.thrown=Math.min(99,(state.thrown||0)+1);saved();fx('throw');parkNotice(tx('Vai, {0}!','Go, {0}!','¡Vamos, {0}!',pups[a.id]),1.7)}
 // A turma abre espaço perto de você para ele chegar com a bolinha.
 if(!auto&&!reduce)for(const b of p.dogs)if(b!==a&&(b.job===''||b.job==='walk')&&away(b,handSpot(p))<p.size*1.7){
  const s=b.x<handSpot(p).x?-1:1;
  plan(b,'walk');addLeg(b,edgeOf(handSpot(p).x+s*p.size*lucky(2.1,3),L.left,L.right),edgeOf(b.y-p.size*lucky(.3,1.4),L.top,L.bottom),0,'walk');waitDog(b,lucky(2,3.5),'rest',{dir:-s})
 }
 const reaction=reduce?0:lucky(.08,.21)/a.energy;
 if(reaction)waitDog(a,reaction,'rest',{dir});
 addLeg(a,pickupX,dest.y,Math.max(T-reaction,.12+away(a,dest)/(a.height*4.35)),'run',{bend:p.h*.049});
 waitDog(a,.27,'sniff',{dir});
 // Pega com a boca e traz até a sua mão, chegando bem perto da tela.
 const hand=handSpot(p),side=dest.x>hand.x?1:-1;
 addLeg(a,edgeOf(hand.x+side*a.height*.62,L.left,L.right),L.bottom-p.size*.04,0,'run',{bend:-p.h*.12,carry:true,begin:()=>{
  a.front=true;p.flight=null;p.ball.hidden=p.shadow.hidden=true
 }});
 waitDog(a,.4,'rest',{carry:true,dir:-side});
 waitDog(a,.77,'play',{dir:-side,begin:()=>{
  const drop={x:edgeOf(a.x+a.face*a.height*.49,L.left,L.right),y:a.y+3};
  p.fetcher=null;p.buddy=a;p.flight={from:drop,dest:handSpot(p),t:0,time:reduce?.05:.42,home:true};ballAt(drop,a.height*.3);spark(a.x,a.y-a.height*.7);
  if(!auto){improvePup('play',a.id);parkNotice(tx('{0} trouxe a bolinha!','{0} brought the ball back!','¡{0} trajo la pelota!',pups[a.id]),2.4);fx('dog');parkCredit('ball',a.id)}
 }});
 // Fica sentado por perto, de olho em você, esperando a próxima.
 waitDog(a,3.4,'rest',{dir:-side})
}

function advancePark(t){
 const p=pasture;if(!p||yard.hidden)return;
 parkFrame=requestAnimationFrame(advancePark);
 if(pop.open||document.hidden||t<p.holdUntil){p.last=t;return}
 if(t-p.last<13.4)return;
 const dt=Math.min(.046,(t-p.last)*.001);p.last=t;p.time+=dt;
 if(p.layout!==window.parkLayout)arrangeDogs();
 if(toastTime>0&&(toastTime-=dt)<=0)$('parkTip').textContent=defaultNotice();
 if(p.flight){
  const f=p.flight,u=Math.min(1,(f.t+=dt)/f.time);
  const ease=1-(1-u)**1.63;
  const b=u<.68?u/.68:u<.9?(u-.68)/.22:(u-.9)/.1;
  if(f.home){
   ballAt({x:f.from.x+(f.dest.x-f.from.x)*u,y:f.from.y+(f.dest.y-f.from.y)*u},reduce?0:p.size*(.3*(1-u)+1.5*u*(1-u)),u*200,1+(handZoom(p)-1)*u);
   if(u===1){p.flight=null;holdBall()}
  }else{
  if(!f.heard&&u>=.68){f.heard=true;fx('bounce')}
  const air=(f.loft||1)*(reduce?0:u<.68?p.size*1.44:u<.9?p.size*.44:p.size*.12)*4*b*(1-b);
  ballAt({x:f.from.x+(f.dest.x-f.from.x)*ease,y:f.from.y+(f.dest.y-f.from.y)*ease},air,ease*540,f.zoom?f.zoom+(1-f.zoom)*Math.min(1,u*1.5):1);
  if(u===1)p.flight=null
  }
 }
 if(!reduce){
  const free=()=>p.dogs.filter(d=>d.job===''||d.job==='walk');
  if((p.social-=dt)<=0&&free().length>=2){
   const first=drawLot(free()),second=free().filter(d=>d!==first).sort((a,b)=>away(first,a)-away(first,b))[0];
   playTogether(first,second);p.social=lucky(7,10)
  }
  if((p.toy-=dt)<=0&&free().length){
   const available=state.wear.filter(k=>p.layout.spots[k]&&!p.dogs.some(a=>a.toy===k));
   const next=available.length?available[p.round++%available.length]:'casinha';
   if(!p.dogs.some(d=>d.toy===next))useToy(drawLot(free()),next);p.toy=available.length?lucky(3.3,5.3):lucky(12,20)
  }
  if((p.chase-=dt)<=0&&!p.fetcher&&!p.inHand&&!p.drag&&!p.flight&&free().length)launchBall(undefined,undefined,true)
 }
 const substeps=Math.ceil(dt*58);
 for(let i=0;i<substeps;i++)movePack(p,dt/substeps);
 for(const a of p.dogs){
  const near=a.front&&a.job==='ball'?.24:0,now=a.near||0;
  if(now!==near){a.near=Math.abs(near-now)<.004?near:now+(near-now)*Math.min(1,dt*3.2);poseDog(a,a.up||0,a.tilt||0,a.side||0)}
 }
 updateCareToy(p,dt);positionWishes(p)
}
window.addEventListener('resize',()=>{if(!yard.hidden)requestAnimationFrame(setParkSize)},{passive:true});

// Sample curved alternatives once per trip. Cost is in body lengths: favor
// broad arcs with clearance on the ground plane, not a zig-zag around noses.
function trail(a,k){
 const p=pasture,L=p.layout,dx=k.x-a.x,dy=k.y-a.y,d=Math.hypot(dx,dy)||1;
 const nx=-dy/d,ny=dx/d,span=Math.min(d*.54,a.height*1.58);
 let best=1e9;
 for(const bend of [(k.bend||0)*Math.sign(dx||1),0,span*.54,-span*.54,span,-span]){
  let cost=Math.abs(bend)*.75/a.height;
  if(bend===0&&k.bend)cost+=.54;
  const ax=a.x+dx*.5+2*nx*bend,ay=a.y+dy*.5+2*ny*bend;
  for(let i=1;i<9;i++){
   const f=i/9,h=1-f;
   const x=h*h*a.x+2*h*f*ax+f*f*k.x,y=h*h*a.y+2*h*f*ay+f*f*k.y;
   if(x<L.left||x>L.right||y<L.top||y>L.bottom)cost+=3;
   if(!clearGround(a,x,y))cost+=5;
   for(const b of p.dogs){
    if(b===a||Math.abs(b.x-x)>p.size*1.6)continue;
    const rx=(b.x-x)/a.height,ry=(b.y-y)*1.7/a.height;
    cost+=Math.max(0,1-rx*rx-ry*ry)*.68
   }
   if(cost>best)break
  }
  if(cost<best){k.cx=ax;k.cy=ay;best=cost}
 }
 k.dx=dx/d;k.dy=dy/d;k.distance=d;k.progress=0;
 k.cruise=edgeOf(k.manual?d*1.18/k.time:k.pace,a.height*.78,a.height*4.55);
 k.limit=d/k.cruise*1.6+.65
}
// Estimate an impending encounter by projecting velocities. Prefer the small
// sidestep that keeps both dogs on their own side of the passing line.
function steer(a,k,dt){
 const p=pasture,L=p.layout,h=a.height;
 const dx=k.x-a.x,dy=k.y-a.y,d=Math.hypot(dx,dy);
 if(d<.7){a.x=k.x;a.y=k.y;return true}
 const done=((a.x-k.ox)*k.dx+(a.y-k.oy)*k.dy)/k.distance;
 k.progress=Math.max(k.progress,done);
 const t=Math.min(1,k.progress+h*.46/k.distance),j=1-t;
 const tx=k.ox*j*j+2*t*j*k.cx+t*t*k.x-a.x,ty=k.oy*j*j+2*t*j*k.cy+t*t*k.y-a.y;
 const length=Math.hypot(tx,ty)||1;
 let ux=tx/length,uy=ty/length,side=0,brake=1;
 const speed=k.cruise,acc=h*(speed>h*2?13:6);
 const yieldTo= a.job==='ball'?.22:1;
 if(d>h*.17&&k.t<k.limit){
  for(const b of p.dogs){
   if(b===a||b.up>h*.5)continue;
   const rx=b.x-a.x,ry=b.y-a.y;
   if(Math.abs(rx)>h*2.2||Math.abs(ry)>h*1.85)continue;
   const vx=ux*speed-b.vx,vy=uy*speed-b.vy;
   const look=edgeOf((rx*vx+ry*vy)/(vx*vx+vy*vy+1),0,.26);
   const sx=rx-vx*look,sy=ry-vy*look;
   const near=Math.hypot(sx,sy*1.64)/((b.height+h)*.55);
   if(near>=1||rx*ux+ry*uy<0)continue;
   const cross=ux*ry-uy*rx;
   const pass=Math.abs(cross)<.08*h?1:-Math.sign(cross);
   side+=pass*(1-near)*yieldTo*2.45;
   if(a.job!=='ball')brake=Math.min(brake,.61+.39*near)
  }
  for(const o of p.obstacles){
   if(o.id===a.toy)continue;
   const rx=o.x-a.x,ry=o.y-a.y,f=rx*ux+ry*uy,r=rx*uy-ry*ux;
   if(f<=0||f>Math.min(d,o.w+h))continue;
   const reach=Math.hypot(uy*o.w,ux*o.h)+h*.34;
   if(Math.abs(r)<reach)side+=(r<0?-1:1)*(1-Math.abs(r)/reach)*2.8
  }
 }
 side=edgeOf(side,-1.75,1.75)*Math.min(1,d/(h*.81));
 const normal=Math.hypot(1,side),nx=(ux-uy*side)/normal,ny=(uy+ux*side)/normal;
 // Slow before a tight turn, brake over the stopping distance, then continue
 // on the new heading. A small dead band keeps a vertical walk from flickering.
 const reversing=nx*a.face<-.39&&d>h*.12;
 if(reversing&&Math.abs(a.vx)<h*.85&&a.reverse<=0&&!a.pivot)turnPup(a,-a.face);
 const target=Math.min(speed*brake,Math.sqrt(1.58*acc*d),d*9);
 const forward=(reversing||a.pivot>.07)?.19:1;
 let wx=nx*target*forward-a.vx,wy=ny*target*(.65+.35*forward)-a.vy;
 const force=Math.min(1,acc*dt/(Math.hypot(wx,wy)||1));
 a.vx+=wx*force;a.vy+=wy*force;
 // Project inward velocity onto a tangent at occupied footprints. A pet that
 // reaches a traffic jam can sniff here instead of walking through a friend.
 // Quem está buscando a bolinha passa pelos amigos, na frente ou atrás, sem parar na turma.
 if(k.t<k.limit&&a!==p.fetcher){
  for(const b of p.dogs){
   if(b===a||b.up>h*.39||Math.abs(a.x-b.x)>h*1.14||Math.abs(a.y-b.y)>h*.76)continue;
   const rx=b.x-a.x,ry=(b.y-a.y)*1.62,r=Math.hypot(rx,ry)||.01,min=(h+b.height)*.454;
   if(r>min*1.13)continue;
   const ex=rx/r,ey=ry/r,inward=ex*a.vx+ey*a.vy*1.62;
   if(inward<=0)continue;
   const stop=Math.min(inward,Math.max(0,inward-(r-min)*5));
   const slide=Math.sign(ey*a.vx-ex*a.vy)||1;
   a.vx+=(-ex+.42*ey*slide)*stop;
   a.vy+=(-ey-.42*ex*slide)*stop/1.62
  }
 }
 if(a.vx*a.face<0&&d>.11*h){
  // Do not moonwalk through a reversal. Keep a little lateral foot travel
  // for weaving, then commit to a pivot only after a sustained heading.
  a.retreat=(a.retreat||0)+dt;
  if(a.retreat>.19&&!a.reverse&&!a.pivot&&nx*a.face<-.18)turnPup(a,-a.face);
  a.vx=a.face*Math.max(-.104*h,a.vx*a.face*Math.exp(-25*dt))
 }else a.retreat=0;
 const vx=a.vx*dt,vy=a.vy*dt;
 a.x=edgeOf(a.x+vx,Math.min(L.left,a.x),Math.max(L.right,a.x));
 a.y=edgeOf(a.y+vy,Math.min(L.top,a.y),Math.max(L.bottom,a.y));
 const bank=edgeOf((a.vy/h)*a.face*-.99-side*1.8,-6,6);
 a.bank+=(bank-a.bank)*Math.min(1,dt*8);
 // In a packed park a blocked walker can abandon a destination. Explicit
 // interactions keep steering all the way there, without snapping to the goal.
 if(a.job==='walk'&&k.t>.55&&Math.hypot(a.vx,a.vy)<.15*h&&d>h*.09&&!a.pivot){
  k.blocked=(k.blocked||0)+dt;
  if(k.blocked>.29){a.q.length=1;waitDog(a,1.35,'sniff');return true}
 }
 if(k.t>k.limit&&a.job==='walk'&&d>h*.2){a.q.length=1;return true}
 // If the original rendezvous is occupied the pair greets from its own
 // side of the crowd. Never disable hard contact to hit an exact coordinate.
 if(k.t>k.limit+.49&&(a.job==='pair'||a.job==='resize'))return true;
 if(a.job==='ball'&&k.t>(k.carry?k.limit+4.5:Math.min(k.limit+.72,3.5)))return true;
 if(a.job==='toy'&&k.t>k.limit+1.3)return true;
 if(k.t>k.limit){k.cx=k.ox+(k.x-k.ox)*.5;k.cy=k.oy+(k.y-k.oy)*.5;k.progress=1}
 return false
}
function turnPup(a,dir){
 if(dir===a.face||!dir||a.pivot)return;
 if(reduce){a.face=dir;return}
 a.nextFace=dir;a.pivot=.176;a.reverse=.56
}
function animatePup(a,style,k,dx,dy,dt,air){
 if(pasture.simulating){a.frameStyle=style;a.frameLeg=k;a.frameAir=air;return}
 const path=Math.hypot(dx,dy),scale=.86+.19*edgeOf((a.y-pasture.layout.top)/pasture.h,0,1);
 const moving=path>.012&&k.travel&&!reduce;
 if(moving){
  const speed=path/(dt*a.height*scale);
  if(style==='run'&&speed<(a.gait==='run'?1.36:1.84))style='walk';
  a.phase=(a.phase+path/(a.height*scale*(style==='run'?1.56:.58)))%1;
  a.el.style.setProperty('--phase',(-a.phase).toFixed(4)+'s')
 }else if(k.travel)style='rest';
 const css='roamer '+style+(moving?' paced':'')+(a.pivot||Math.abs(a.bank)>2.7?' bank':'')+(air?' air aloft':'')+(k.carry?' fetch':'')+(k.bath?' bath':'')+(k.ride?' ride':'');
 if(css!==a.el.className){
  a.el.className=css;a.el.style.setProperty('--stride',moving?'1s':'');
  if(!moving)a.el.style.setProperty('--phase','')
 }
 a.gait=style
}
function movePup(a,dt){
 const p=pasture;
 a.reverse=Math.max(0,a.reverse-dt);
 if(a.pivot){
  a.pivot=Math.max(0,a.pivot-dt);
  if(a.pivot<.088)a.face=a.nextFace
 }
 if(!a.q.length){
  if(a.lookAt!==undefined){turnPup(a,Math.sign(a.lookAt-a.x));delete a.lookAt}
  if(!reduce&&(a.idle-=dt)<=0)wander(a);
  if(!a.q.length){
   if(a.pivot||a.reverse>0)poseDog(a);
   return
  }
 }
 const k=a.q[0],beforeX=a.x,beforeY=a.y;
 if(k.t===0){
  k.ox=a.x;k.oy=a.y;
  k.travel=!reduce&&!k.jump&&!k.ride&&!k.bath&&!k.wait&&away(a,k)>1;
  if(k.travel)trail(a,k);
  else{
   a.vx=a.vy=0;
   if(k.wait){k.x=a.x;k.y=a.y}
   if(k.dir)turnPup(a,k.dir)
  }
  k.begin?.()
 }
 k.t+=dt;
 let done=false,lift=0,side=0,tilt=0;
 if(k.travel)done=steer(a,k,dt);
 else{
  if(k.wait&&!k.ride&&!k.bath&&!k.jump){k.ox=k.x=a.x;k.oy=k.y=a.y}
  const u=Math.min(1,k.t/k.time),f=k.jump?u:u*u*(3-2*u),arc=4*f*(1-f);
  a.x=k.ox+(k.x-k.ox)*f;a.y=k.oy+(k.y-k.oy)*f;
  lift=(k.from||0)*(1-f)+(k.to||0)*f+(reduce?0:k.jump||0)*arc;
  tilt=k.jump&&!reduce?(2*f-1)*12*arc:0;
  a.bank*=Math.exp(-12*dt);
  if(k.ride&&!reduce){
   const angle=.009-.096*Math.cos((p.time-p.resizedAt)*Math.PI/2.4);
   side=-k.ride.radius*Math.sin(angle);lift+=k.ride.radius*(1-Math.cos(angle));tilt=angle*30*a.face
  }
  if(k.bath&&!reduce){
   lift=3*Math.sin(k.t*8);
   if(Math.floor(k.t*2)>Math.floor((k.t-dt)*2))spark(a.x,a.y,'splash')
  }
  done=u>=1
 }
 animatePup(a,k.style,k,a.x-beforeX,a.y-beforeY,dt,!!k.jump&&lift>5);
 poseDog(a,lift,tilt,side);
 if(done){
  a.vx=a.vy=0;
  a.q.shift();
  if(!a.q.length){
   a.el.className='roamer rest';a.el.style.setProperty('--stride','');a.el.style.setProperty('--phase','');
   a.job=a.toy='';a.idle=reduce?1e8:lucky(.41,1.75)/a.energy;
   a.bank=0;poseDog(a)
  }
 }
}

// Whole-sprite collisions. The footprint is fixed at maximum perspective,
// including the head, rear legs, tail, ears at full extension and a tilt margin.
// Anchor at the *rendered* feet, including every hop, swing and body offset.
// Minkowski core = (.72,.535) times the sum of heights, corner radius = .12.
// The initial separating plane is maintained over each entire relative sweep.
// Convexity means any intermediate point between accepted poses is safe too.
function movePack(p,dt){
 const dogs=p.dogs,L=p.layout;
 const pairs=p.contacts||(p.contacts=[]);
 let count=0;
 for(const a of dogs){
  a.fx=a.x+a.side;a.fy=a.y-a.up;
  a.frameLeg=null;a.frameStyle='rest';a.frameAir=false;
 }
 p.simulating=true;
 for(const a of dogs)movePup(a,dt);
 p.simulating=false;
 for(const a of dogs){
  const leg=a.frameLeg,air=leg&&(leg.ride||leg.bath||leg.jump);
  const locked=air||a===p.fetcher||a.job==='pet'||(a.lead&&a.job==='toy');
  const priority=locked?5:a.job==='toy'||a.lead&&a.job==='pair'?3:a.job==='pair'||a.job==='resize'?2:a.job==='walk'?1:0;
  a.priority=priority;
  a.mobility=priority===5?.014:priority===3?.095:priority===2?.26:priority===1?.85:1;
  const cap=a.height*Math.min(.38,dt*(reduce?23:air?9.8:6.5));
  const targetX=a.x+a.side;
  // If the shop closes mid-jump or opens under a resting dog, walk it
  // back from its last visible position even if its old action was cancelled.
  const targetY=air?a.y-a.up:edgeOf(a.y-a.up,L.top,L.bottom);
  const y0=Math.min(L.top,a.fy,targetY),y1=Math.max(L.bottom,a.fy,targetY);
  a.minX=Math.max(-cap,Math.min(0,L.left-a.fx));
  a.maxX=Math.min(cap,Math.max(0,L.right-a.fx));
  a.minY=Math.max(-cap,y0-a.fy);a.maxY=Math.min(cap,y1-a.fy);
  a.wantX=targetX-a.fx;a.wantY=targetY-a.fy;
  a.dx=edgeOf(a.wantX,a.minX,a.maxX);a.dy=edgeOf(a.wantY,a.minY,a.maxY);
  a.dodgeX=a.dodgeY=0;a.touching=false;if(a===p.fetcher)a.ghost=true
 }
 // Build once per time slice. Use the previous center as the only reference;
 // no result depends on which individual happens to be rendered first.
 for(let i=0;i<dogs.length;i++){
  const a=dogs[i];
  for(let j=i+1;j<dogs.length;j++){
   const b=dogs[j],s=a.height+b.height;
   const x=a.fx-b.fx,y=a.fy-b.fy-.48*(a.height-b.height);
   if(Math.abs(x)>1.36*s||Math.abs(y)>1.22*s)continue;
   const u=Math.max(0,Math.abs(x)-.72*s),v=Math.max(0,Math.abs(y)-.535*s);
   const q=Math.sqrt(u*u+v*v);
   // A valid packing always has q>0. Preserve a defined fallback axis even
   // for externally edited test scenes with coincident starting centers.
   const nx=q?Math.sign(x)*u/q:(x<0?-1:1),ny=q?Math.sign(y)*v/q:0;
   const gap=q-.12*s;
   // Com a bolinha não há trava de contato: os outros saem do caminho, e ela só volta depois que ninguém se encosta.
   if(a.ghost||b.ghost){
    if(gap<s*.05){
     const give=a.ghost?b:a,sign=give===a?1:-1,push=give.height*dt*1.2;
     if(a.ghost)a.touching=true;if(b.ghost)b.touching=true;
     give.dodgeX+=push*(nx||1)*sign;give.dodgeY+=push*ny*sign
    }
    continue
   }
   const pair=pairs[count]||(pairs[count]={});count++;
   pair.a=a;pair.b=b;pair.nx=nx;pair.ny=ny;pair.gap=gap;
   pair.travel=gap-.59;
   const closing=-(a.dx-b.dx)*nx-(a.dy-b.dy)*ny;
   // Sidestep before contact. If a leader approaches an idle dog directly
   // the latter turns toward the larger free side of the lawn.
   if(!reduce&&gap<s*.24&&closing>.02&&a.priority!==b.priority){
    const sign=a.priority<b.priority?1:-1;
    const give=sign===1?a:b,lead=sign===1?b:a;
    const tx=-ny*sign,ty=nx*sign;
    const freedom=tx*(L.left+L.right-2*give.fx)+ty*(L.top+L.bottom-2*give.fy);
    const pass=tx*lead.dx+ty*lead.dy;
    const direction=Math.abs(pass)>.55?-Math.sign(pass):Math.sign(freedom)||1;
    const weight=Math.min(give.height*dt*1.42,closing*.97)*Math.max(0,1-gap/(s*.24));
    give.dodgeX+=weight*(nx*sign*.44+tx*direction);
    give.dodgeY+=weight*(ny*sign*.44+ty*direction)
   }
  }
 }
 for(const a of dogs)a.ghost=a===p.fetcher||!!a.ghost&&a.touching;
 for(const a of dogs){
  const drag=1-Math.exp(-dt*13),cap=dt*a.height*1.27;
  a.giveX+=(edgeOf(a.dodgeX,-cap,cap)-a.giveX)*drag;
  a.giveY+=(edgeOf(a.dodgeY,-cap,cap)-a.giveY)*drag;
  if(a.priority<3){
   a.dx=edgeOf(a.dx+a.giveX,a.minX,a.maxX);
   a.dy=edgeOf(a.dy+a.giveY,a.minY,a.maxY)
  }
 }
 // Project desired motion, not the finished poses. A dog against the edge
 // cannot absorb more motion, so pass that correction to the other dog.
 for(let n=0;n<18;n++){
  let max=0;
  for(let i=0;i<count;i++){
   const c=pairs[n%2?count-1-i:i],a=c.a,b=c.b,nx=c.nx,ny=c.ny;
   const excess=(b.dx-a.dx)*nx+(b.dy-a.dy)*ny-c.travel;
   if(excess<=.0005)continue;
   if(excess>max)max=excess;
   const ma=n<8?a.mobility:1,mb=n<8?b.mobility:1,f=excess/(ma+mb);
   const ax=a.dx,ay=a.dy,bx=b.dx,by=b.dy;
   a.dx=edgeOf(ax+nx*ma*f,a.minX,a.maxX);
   a.dy=edgeOf(ay+ny*ma*f,a.minY,a.maxY);
   b.dx=edgeOf(bx-nx*mb*f,b.minX,b.maxX);
   b.dy=edgeOf(by-ny*mb*f,b.minY,b.maxY);
   const remA=ma*f-((a.dx-ax)*nx+(a.dy-ay)*ny);
   const remB=mb*f-((bx-b.dx)*nx+(by-b.dy)*ny);
   if(remA>0){b.dx=edgeOf(b.dx-nx*remA,b.minX,b.maxX);b.dy=edgeOf(b.dy-ny*remA,b.minY,b.maxY)}
   if(remB>0){a.dx=edgeOf(a.dx+nx*remB,a.minX,a.maxX);a.dy=edgeOf(a.dy+ny*remB,a.minY,a.maxY)}
  }
  if(max<.012)break
 }
 // Last-resort continuous time of impact. A finite iteration budget must
 // never disable collisions, even in a pinched group or a 180 ms reduced hop.
 // Restrict only the connected group that actually needs it. A traffic
 // jam at the hoop must not freeze the dogs on the far side of the lawn.
 let pinned=false;
 for(let i=0;i<count;i++){
  const c=pairs[i],a=c.a,b=c.b;
  const closing=(b.dx-a.dx)*c.nx+(b.dy-a.dy)*c.ny;
  if(closing>c.gap-.16&&closing>0){pinned=true;break}
 }
 if(pinned){
  for(const a of dogs){a.island=a.id;a.fraction=1}
  for(let i=0;i<count;i++){
   const c=pairs[i],a=c.a,b=c.b;
   const one=b.dx*c.nx+b.dy*c.ny,two=-a.dx*c.nx-a.dy*c.ny;
   if(Math.max(0,one)+Math.max(0,two)<=c.gap-.16)continue;
   const u=dogs[a.island],v=dogs[b.island];
   if(u!==v){
    u.fraction=Math.min(u.fraction,v.fraction);
    for(const d of dogs)if(d.island===v.id)d.island=u.id
   }
   if(one+two>0)u.fraction=Math.min(u.fraction,Math.max(0,(c.gap-.16)/(one+two)))
  }
 }
 for(const a of dogs){
  const fraction=pinned?dogs[a.island].fraction:1;
  const dx=a.dx*fraction,dy=a.dy*fraction,fx=a.fx+dx,fy=a.fy+dy;
  const k=a.frameLeg;
  a.x=fx-a.side;a.y=fy+a.up;
  if(a.up>0&&a.y>L.bottom){
   a.y=Math.max(fy,L.bottom);a.up=a.y-fy
  }
  if(a.side){a.x=edgeOf(a.x,L.left,L.right);a.side=fx-a.x}
  // Don't let a displaced resting animation pull back into its neighbour.
  if(k&&k.wait&&!k.jump&&!k.bath&&!k.ride){k.x=k.ox=a.x;k.y=k.oy=a.y}
  if(k&&k.travel){
   const response=1-Math.exp(-dt*16);
   a.vx+=response*(dx/dt-a.vx);a.vy+=response*(dy/dt-a.vy)
  }
  const yielding=(!k||k.wait&&!k.ride&&!k.jump&&!k.bath)&&Math.abs(dx)+Math.abs(dy)>.09&&!reduce;
  if(yielding){
   if(dx*a.face<-.19&&!a.reverse)turnPup(a,-a.face);
   animatePup(a,'walk',{travel:true,carry:k?.carry},dx,dy,dt,false)
  }else if(k&&a.q.length)animatePup(a,a.frameStyle,k,dx,dy,dt,a.frameAir);
  else if(a.el.className!=='roamer rest'){a.el.className='roamer rest';a.el.style.setProperty('--phase','');a.el.style.setProperty('--stride','')}
  poseDog(a,a.up,a.tilt||0,a.side)
 }
}
