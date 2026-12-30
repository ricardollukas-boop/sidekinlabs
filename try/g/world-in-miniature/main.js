import {createPilot} from './pilot.js';
import {catalog} from './catalog.js';
import {terrain,tyres,setupFor,lapsFor} from './handling.js';
import {createAtelier} from './atelier.js';
import {turntable,silhouette,inspectView} from './turntable.js';
import {floorPlan,bridges} from './roomMap.js';
import {cups} from './cups.js';
import {renderCup} from './cupView.js';
import {createPodium} from './podium.js';
import * as T from './three.module.min.js';
import {createCareer,order,previous,colors,fleet,specs,upgrades} from './career.js';
import {routes} from './routes.js';
import {TRACKS} from './tracks.js';
import {initRenderer,fmt,disposeTree} from './view.js';
import {buildCar} from './cars.js';
import {createRace} from './game.js';
import {makeMotor} from './motor.js';

const $=id=>document.getElementById(id);
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const all=q=>document.querySelectorAll(q);
const career=createCareer({getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)});
const motor=makeMotor();
const pilot=createPilot(()=>stage?.useNitro(),canvas=>{
 route(canvas,career.track,true);
 return lapsFor(career.track)
}),input=pilot.input;
const countWins=n=>n===1?'1 vitória':n+' vitórias';
const environments=order.filter(k=>routes[k].variant===0);
const area=k=>TRACKS[routes[k].env].label;
const label=k=>area(k)+' '+(1+routes[k].variant);
function garageCourse(){
 const c=returnToCup===null?null:career.cupInfo(returnToCup);
 const key=c?(c.track||c.tracks[0]):career.track;
 return {key,label:area(key),direct:garage?.pitStop}
}
const spoilers=catalog.find(slot=>slot.key==='wing').parts;
const wingLabel=id=>spoilers[id]?.id?spoilers[id].name:'original';
const prepared=id=>setupFor(career.tuned(id),career.outfit(id),garageCourse().key);
const balances=()=>all('.balance').forEach(el=>el.textContent=career.coins.toLocaleString(document.documentElement?.lang||'pt-BR'));
const afterPaint=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
let ticket=null,podium=null,cupIndex=0,returnToCup=null;
let engine,stage=null,garage=null,anim=0,page='home',selected=0,drag=null;
// Resultado em exibição, para a camada da Sidekin (vídeo com prêmio, anúncio entre corridas, avaliação).
let results=0,outcome=null;
function announce(extra){
 try{dispatchEvent(new CustomEvent('mini-tela',{detail:{tela:page,...extra}}))}catch{}
}
function show(next){
 page=next;
 for(const el of all('.screen'))el.hidden=!(el.id===next||next==='careerPanel'&&el.id==='home');
 if(engine)engine.renderer.domElement.hidden=!['hud','garagePanel','paused','finished'].includes(next);
 $('home').inert=next!=='home';$(next).scrollTop=0;
 if(outcome&&next!==outcome.tela)outcome=null;
 announce()
}
function free(){
 stopDemo();
 cancelAnimationFrame(anim);pilot.stop();
 if(podium){podium.dispose();podium=null}
 if(stage){stage.dispose();stage=null}
 if(garage){if(atelier.open())atelier.exit();disposeTree(garage.scene);garage=null;drag=null}
}
function toMenu(){
 free();ticket=null;returnToCup=null;
 const c=resumeChoice(),active=c.started&&!c.complete;
 $('cupResume').hidden=!active;
 $('cupResume').textContent=active?'Etapa '+c.stage+' de '+c.total:'';
 balances();$('wins').textContent=career.total;
 $('chosenCar').textContent=specs(career.car).name;
 $('chosenTrack').textContent=label(career.track);
 show('home')
}
function audioUI(){
 motor.setMuted(career.muted);
 for(const b of all('.sound')){
  b.setAttribute('aria-label',career.muted?'Ligar som':'Desligar som');
  b.innerHTML=icon(career.muted?'volOff':'vol')
 }
}
for(const b of all('.sound'))b.onclick=()=>{
 career.mute(!career.muted);audioUI();
 if(!career.muted){motor.init();motor.effect(480,.055,.095)}
};
const privacy=$('privacy');
$('privacyOpen').onclick=()=>{privacy.showModal();privacy.querySelector('article').scrollTop=0};
$('privacyClose').onclick=()=>privacy.close();
for(const el of all('.back'))el.onclick=toMenu;
async function load(name,detail,build,car=false){
 if(page==='loading')return;
 free();
 $('loadingLabel').textContent=car?'Garagem':'Preparando pista';
 $('loadingName').textContent=name;
 $('loadingTip').textContent=detail;
 $('errorBack').hidden=true;document.querySelector('.runner').hidden=false;
 show('loading');await afterPaint();
 try{
  if(!engine)engine=initRenderer();
  build()
 }catch(e){
  console.error(e);
  show('loading');$('errorBack').hidden=false;document.querySelector('.runner').hidden=true;
  $('loadingLabel').textContent='Renderização 3D';
  $('loadingName').textContent='Não foi possível carregar';
  $('loadingTip').textContent='Verifique o suporte a WebGL 2, atualize o Android System WebView e tente de novo.'
 }
}
function scoreRows(m){
 const corner=m.turn/2.18*.56+m.grip*(1+m.foil.load/100)/16.7*.44;
 const ratings=[['Velocidade',m.top/29.5],['Aceleração',m.acc/23.5],['Curvas',corner<.84?corner:.84+(corner-.84)*.38],['Frenagem',m.brake/29.5],['Terra',m.rough/.99]];
 return ratings.map(([name,f])=>'<div class="stat"><span>'+name+'</span><div class="meter" role="meter" aria-label="'+name+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.min(100,Math.round(f*100))+'"><b style="width:'+Math.min(100,Math.round(f*100))+'%"></b></div></div>').join('')
}
let previewFrame=null;
function stopDemo(){
 if(previewFrame==null)return;
 cancelAnimationFrame(previewFrame);previewFrame=null;
 motor.update({state:'menu',trackKey:career.track});
 motor.setMuted(career.muted);
 $('rev').classList.remove('playing');
 $('rev').innerHTML=icon('vol')+'Ouvir motor'
}
$('rev').onclick=()=>{
 if(previewFrame!==null){stopDemo();return}
 const preview={model:fleet[selected].id,speed:0,angle:0},top=prepared(fleet[selected].id).top;
 motor.init();motor.setMuted(false);
 const startTime=performance.now();
 $('rev').classList.add('playing');$('rev').innerHTML=icon('volOff')+'Parar som';
 function demo(t){
  let sec=(t-startTime)/1000;
  if(sec>=3.6||!garage||document.hidden){stopDemo();return}
  preview.speed=top*Math.min(1,Math.max(0,(sec-.42)/1.98))*Math.exp(-Math.max(0,sec-2.42)*2.8);
  motor.update({state:'race',player:preview,racers:[preview],input:{gas:sec>.34&&sec<2.44},trackKey:'desk'});
  previewFrame=requestAnimationFrame(demo)
 }
 previewFrame=requestAnimationFrame(demo)
};
function setupGarage(id=career.car,tune=false){
 selected=fleet.findIndex(m=>m.id===id);
 load(specs(id).name,'Arraste o carro para girar.',()=>{
  const {renderer,env}=engine;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(31,1,.08,75);
  scene.environment=env;scene.environmentIntensity=1.05;
  scene.add(new T.HemisphereLight(0xe2eaff,0x868795,1.15));
  for(const [color,power,x,y,z] of [[0xffefdb,2.38,1.3,6,4.2],[0xa9c5ff,2.35,-5,4,-4],[0xffd99f,1.78,4,2,-6]]){
   const lamp=new T.DirectionalLight(color,power);lamp.position.set(x,y,z);scene.add(lamp)
  }
  renderer.domElement.id='previewCanvas';renderer.setClearColor(0x000000,0);
  $('renderCar').append(renderer.domElement);
  const base=turntable();scene.add(base);
  garage={scene,camera,pitStop:tune,angle:-.48,tilt:.306,base,car:null};
  show('garagePanel');model(selected);if(tune)customize()
 },true)
}
function drawCar(){
 if(!garage||page!=='garagePanel')return;
 const {renderer}=engine,{scene,camera,angle,car}=garage;
 const box=$('renderCar'),w=box.clientWidth,h=box.clientHeight;
 if(!w||!h||!car)return;
 const ratio=Math.min(devicePixelRatio,2);
 if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
 if(renderer.domElement.width!==Math.floor(w*ratio)||renderer.domElement.height!==Math.floor(h*ratio))renderer.setSize(w,h,false);
 camera.aspect=w/h;camera.updateProjectionMatrix();
 const gap=atelier.open()?0:Math.max(0,box.getBoundingClientRect().bottom-$('rev').getBoundingClientRect().top);
 inspectView(camera,garage.rings,garage.tilt,Math.max(.56,Math.min(.93,1-2*(gap+4)/h)));
 garage.base.rotation.y=angle;
 car.g.rotation.y=angle;
 renderer.render(scene,camera)
}
function tabs(){
 $('modelTabs').innerHTML=fleet.map((m,i)=>'<button style="--carHue:'+m.paint+'" data-idx="'+i+'" aria-pressed="'+(i===selected)+'" class="'+(i===selected?'active':'')+'"><i style="--color:'+career.color(m.id)+'"></i>'+m.name+(career.openCar(m.id)?m.cup!=null?icon('trophy'):'':icon('lock'))+'</button>').join('');
 for(const btn of all('[data-idx]'))btn.onclick=()=>model(+btn.dataset.idx)
}
function displayKit(kit){
 const m=fleet[selected];
 if(garage.car){garage.scene.remove(garage.car.g);disposeTree(garage.car.g)}
 garage.car=buildCar(m.id,career.color(m.id),1,undefined,kit);garage.scene.add(garage.car.g);
 const patch=garage.car.g.children.find(o=>o.geometry?.isPlaneGeometry||o.geometry?.type==='PlaneGeometry');
 if(patch)patch.position.y=.003;
 garage.rings=silhouette(garage.car.g);
}
function focusPart(slot,first=false){
 if(!garage)return;
 cancelAnimationFrame(anim);
 const nose=slot.key==='decal'&&['prototype','manta'].includes(fleet[selected].id);
 const target=nose?.08:slot.angle,up=nose?.61:slot.tilt;
 const from=garage.angle,tilt=garage.tilt,spin=Math.atan2(Math.sin(target-from),Math.cos(target-from));
 const start=performance.now();
 const duration=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches?0:first?280:390;
 const move=t=>{
  if(!garage||!atelier.open()||drag)return;
  const v=duration?Math.min(1,Math.max(0,(t-start)/duration)):1,k=v*v*(3-2*v);
  garage.angle=from+k*spin;
  garage.tilt=tilt+k*(up-tilt);
  drawCar();if(v<1)anim=requestAnimationFrame(move)
 };
 move(start)
}
const atelier=createAtelier({career,balances,course:garageCourse,focus:focusPart,
 preview:kit=>{displayKit(kit);drawCar()},
 pop:paid=>{
  if(!career.muted){motor.init();if(paid)motor.cue('buy');else motor.effect(570,.069,.07)}
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
   $('kitAction').animate?.([{transform:'scale(.96)'},{transform:'scale(1)'}],{duration:225})
 }
});
$('customize').onclick=customize;
function customize(){
 if(!garage||page!=='garagePanel')return;
 stopDemo();drag=null;garage.startAngle=garage.angle;garage.startTilt=garage.tilt;
 atelier.enter(fleet[selected])
};
function model(i){
 stopDemo();
 selected=(i+fleet.length)%fleet.length;
 const m=prepared(fleet[selected].id),open=career.openCar(m.id),color=career.color(m.id);
 displayKit(career.outfit(m.id));
 $('customize').lastElementChild.textContent=open?'Personalizar':'Experimentar';
 $('garageCount').textContent=fleet.filter(v=>career.openCar(v.id)).length+' de '+fleet.length+' disponíveis';
 $('carType').textContent=m.type+'  ·  '+Math.round(m.top*3.6)+' km/h base';
 $('carName').textContent=m.name;
 const kit=career.outfit(m.id);
 $('carNote').textContent=kit.wheels||kit.wing?
  garageCourse().label+' · Pneu '+m.tyre.name+' · Aerofólio '+wingLabel(kit.wing):m.note;
 $('stats').innerHTML=scoreRows(m);
 const names=['Azul','Vermelho','Amarelo','Verde','Roxo','Branco'];
 $('paints').replaceChildren();
 for(let j=0;j<colors.length+(m.cup!=null?1:0);j++){
  const button=document.createElement('button'),c=j===selected||j===colors.length?m.paint:colors[j];
  button.style.background=c;button.disabled=!open;button.setAttribute('aria-label',names[j]||'Pintura da copa');
  button.classList.toggle('selected',c===color);button.setAttribute('aria-pressed',c===color);
  button.onclick=()=>{
   career.repaint(m.id,c);garage.car.paint.color.set(c);
   for(const b of all('#paints button')){b.classList.toggle('selected',b===button);b.setAttribute('aria-pressed',b===button)}
   tabs();drawCar()
  };
  $('paints').append(button)
 }
 const pick=$('selectCar'),need=selected-career.total;
 balances();pick.disabled=!open&&m.cup==null;
 pick.classList.toggle('winCar',!open&&m.cup!=null);
 $('upgradeCar').hidden=!open;
 $('garageShop').disabled=!open;
 pick.innerHTML=open?(career.car===m.id?icon('check')+'Selecionado':'Escolher carro'):m.cup!=null?icon('trophy')+'Vença a '+cups[m.cup].name+icon('right'):icon('lock')+(need===1?'Falta 1 vitória':'Faltam '+countWins(need));
 tabs();drawCar()
}
$('selectCar').onclick=()=>{
 const m=fleet[selected];
 if(!career.openCar(m.id)&&m.cup!=null){returnToCup=null;cupPanel(m.cup);return}
 if(career.select(career.track,m.id))leaveGarage()
};
$('nextModel').onclick=()=>model(selected+1);
$('prevModel').onclick=()=>model(selected-1);
$('garageBtn').onclick=()=>setupGarage();
$('renderCar').onpointerdown=e=>{if(garage){cancelAnimationFrame(anim);drag={x:e.clientX,y:e.clientY,angle:garage.angle,tilt:garage.tilt,id:e.pointerId};$('renderCar').setPointerCapture(e.pointerId)}};
$('renderCar').onpointermove=e=>{
 if(garage&&drag?.id===e.pointerId){garage.tilt=Math.min(atelier.open()?.82:.59,Math.max(.125,drag.tilt+(e.clientY-drag.y)*.88/$('renderCar').clientHeight));garage.angle=drag.angle+(e.clientX-drag.x)*6/$('renderCar').clientWidth;cancelAnimationFrame(anim);anim=requestAnimationFrame(drawCar)}
};
$('renderCar').onlostpointercapture=()=>{drag=null};
let shopId, shopOrigin;
function shop(id){
 if(!career.openCar(id))return;
 stopDemo();shopId=id;shopOrigin=page;
 $(shopOrigin).inert=true;
 $('workshop').hidden=false;page='workshop';$('workshop').scrollTop=0;drawShop();
}
function drawShop(feedback){
 balances();
 const m=prepared(shopId);
 $('shopName').textContent=m.name+' · '+Math.round(m.top*3.6)+' km/h base';
 $('levels').textContent=upgrades.reduce((n,u)=>n+career.level(shopId,u.id),0)+' / 12';
 $('parts').replaceChildren();
 let minimum=Infinity;
 for(const part of upgrades){
  const {id,name,desc}=part,level=career.level(shopId,id),cost=career.price(shopId,id);
  if(cost!=null)minimum=Math.min(minimum,cost);
  let row=document.createElement('div');row.className='part';
  const dots=[0,1,2].map(j=>'<i class="'+(j<level?'on':'')+'"></i>').join('');
  row.innerHTML=icon(id)+'<div><b>'+name+' <span aria-label="Nível '+level+' de 3">'+dots+'</span></b><p>'+desc+'</p></div><button class="yellow">'+(cost==null?icon('check')+'Máx.':icon('coin')+cost)+'</button>';
  const btn=row.querySelector('button');
  btn.disabled=cost==null||career.coins<cost;
  btn.setAttribute('aria-label',cost==null?name+' no máximo':'Melhorar '+name+' por '+cost+' moedas');
  btn.onclick=()=>{
    if(btn.disabled||!career.buy(shopId,id))return;
    btn.disabled=true;
    if(!career.muted){motor.init();motor.cue('buy')}
    drawShop(name+' no nível '+(level+1)+' · −'+cost+' moedas');
    const active=$('parts').children[upgrades.indexOf(part)];active.classList.add('bought')
  };
  $('parts').append(row)
 }
 $('shopFeedback').textContent=feedback||(minimum===Infinity?'Carro totalmente equipado.':minimum>career.coins?'Faltam '+(minimum-career.coins)+' moedas para a próxima melhoria.':'Toque no preço para instalar a peça neste carro.');
 $('viewGarage').textContent=shopOrigin==='garagePanel'?'Voltar à garagem':'Ver garagem'
}
function closeShop(){
 $('workshop').hidden=true;$(shopOrigin).inert=false;page=shopOrigin;
 if(page==='garagePanel'){model(selected);drawCar()}
 if(page==='cupPanel'&&podium)engine.renderer.domElement.hidden=false;
 if(page==='finished')$('balanceResult').textContent='Saldo '+career.coins
}
$('shopBtn').onclick=()=>shop(career.car);
$('endShop').onclick=()=>shop(career.car);
$('garageShop').onclick=$('upgradeCar').onclick=()=>shop(fleet[selected].id);
$('closeShop').onclick=closeShop;
$('viewGarage').onclick=()=>{if(shopOrigin==='cupPanel')returnToCup=cupIndex;closeShop();if(page!=='garagePanel')setupGarage(shopId)};
function nitroMarker(ctx,x,y,open){
 ctx.save();ctx.translate(x,y);
 ctx.beginPath();ctx.arc(0,0,18,0,2*Math.PI);
 ctx.fillStyle=open?'#351655':'#242035';ctx.fill();
 ctx.strokeStyle=open?'#ca90ff':'#9880a8';ctx.lineWidth=3;ctx.stroke();
 ctx.beginPath();
 ctx.moveTo(1,-14);ctx.lineTo(-11,3);ctx.lineTo(-2,3);ctx.lineTo(-5,15);
 ctx.lineTo(11,-3);ctx.lineTo(2,-3);ctx.lineTo(8,-14);ctx.closePath();
 ctx.fillStyle=open?'#ffdd43':'#b59854';ctx.fill();
 ctx.strokeStyle=open?'#fff0a3':'#D1B976';ctx.lineWidth=1.2;ctx.stroke();
 ctx.restore()
}
const courseLengths=new Map();
function courseCurve(t){
 const curve=new T.CatmullRomCurve3(t.points.map(([x,z])=>new T.Vector3(x,0,z)),true,'centripetal');
 curve.arcLengthDivisions=1000;
 return curve
}
function distanceLabel(k,short=false){
 if(!routes[k].extended)return lapsFor(k)+' voltas';
 if(!courseLengths.has(k))courseLengths.set(k,Math.round(courseCurve(routes[k]).getLength()));
 return lapsFor(k)+(short?' × ':' voltas de ')+courseLengths.get(k)+' m'
}
function route(canvas,k,open){
 canvas.width=480;canvas.height=335;
 const ctx=canvas.getContext('2d'),t=routes[k];
 const curve=courseCurve(t);
 const sx=t.extended?2.76:t.heights?1.66:t.house?2.4:5.12,sz=t.extended?3.68:t.heights?2.7:t.house?3.11:5.12;
 const pt=f=>{let p=curve.getPointAt(f);return [240+sx*(p.x-(t.extended?34:0)),166+sz*p.z]};
 floorPlan(ctx,t,240,166,sx,sz,open?.94:.51);
 ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();
 for(let i=0;i<=280;i++)ctx[i?'lineTo':'moveTo'](...pt(i/280));
 ctx.closePath();
 const stroke=(color,w)=>{ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke()};
 ctx.shadowColor='#000a';ctx.shadowBlur=10;ctx.shadowOffsetY=9;stroke('#0b131f',33);ctx.shadowColor='transparent';
 stroke(open?'#fdf7e0':'#778398',24);stroke(open?'#333746':'#334052',15);
 ctx.setLineDash([9,11]);stroke(open?'#fdf7e0':'#8695a2',3);ctx.setLineDash([]);
 const [entry,exit]=t.cut.map(pt);
 ctx.beginPath();ctx.moveTo(...entry);ctx.lineTo(...exit);
 if(t.heights){stroke('#082738',15);stroke(open?'#44e9ce':'#489c98',9)}
 else{stroke('#271139',17);stroke(open?'#af61ff':'#7a5c98',11);stroke(open?'#d4a1ff':'#9b80b5',3)}
 if(t.heights)for(const r of [t.ramp,t.ramp2]){
  const t0=r+10/curve.getLength(),d=curve.getTangentAt(t0);
  ctx.save();ctx.translate(...pt(t0));ctx.rotate(Math.atan2(d.z*sz,d.x*sx));
  ctx.fillStyle='#fa8234';ctx.fillRect(-6,-7,17,14);
  ctx.fillStyle='#ffdfaa';for(const i of [-5,1,7])ctx.fillRect(i,-7,2.7,14);
  ctx.restore()
 }
 for(const r of [t.ramp,t.ramp2,t.ramp3].filter(Number.isFinite)){
  ctx.save();const [x,z]=pt(r),d=curve.getTangentAt(r);ctx.translate(x,z);ctx.rotate(Math.atan2(d.z,d.x));
  ctx.fillStyle='#222638';ctx.fillRect(-15,-14,30,28);
  for(let dx of [-8,2]){ctx.beginPath();ctx.moveTo(dx,-9);ctx.lineTo(dx+6,0);ctx.lineTo(dx,9);stroke(open?'#ffd24c':'#c0a96d',5)}
  ctx.restore()
 }
 if(t.house||t.heights)bridges(ctx,t,240,166,sx,sz,open?.99:.56);
 if(!t.heights)nitroMarker(ctx,(entry[0]+exit[0])/2,(entry[1]+exit[1])/2,open);
 ctx.translate(...pt(0));const dir=curve.getTangentAt(0);ctx.rotate(Math.atan2(dir.z,dir.x));
 for(let j=0;j<4;j++)for(let i=0;i<2;i++){ctx.fillStyle=(i+j)%2?'#0a101b':'#fff';ctx.fillRect((i-1)*9,(j-2)*9,9,9)}
}
// A single renderer serves the garage, race, podium and prize photographs.
// Cache small transparent stills. Switching cups does not keep a second scene alive.
const stills=new Map();
function prizePhoto(id,canvas){
 const ctx=canvas.getContext('2d');
 if(stills.has(id)){ctx.drawImage(stills.get(id),0,0);return}
 if(!engine)engine=initRenderer();
 const {renderer,env}=engine,model=specs(id),scene=new T.Scene();
 const camera=new T.PerspectiveCamera(24,canvas.width/canvas.height,.1,40);
 scene.environment=env;scene.environmentIntensity=1.16;
 scene.add(new T.HemisphereLight(0xe2eaff,0x756695,1.05));
 for(const [tone,x,y,z] of [[0xfff6de,4,6,5],[0xb4deff,-4,2,1],[0xffe3bb,-2,4,-4]]){
  const lamp=new T.DirectionalLight(tone,2.72);lamp.position.set(x,y,z);scene.add(lamp)
 }
 const car=buildCar(id,model.paint,1);
 scene.add(car.g);
 if(id==='trail'){
  camera.position.set(6.1,2.62,3.8);camera.lookAt(0,.79,0)
 }else{
  camera.position.set(5.16,2.2,3.18);camera.lookAt(0,id==='manta'?.46:.54,0)
 }
 const old=renderer.getSize(new T.Vector2()),ratio=renderer.getPixelRatio(),color=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha();
 try{
  renderer.setPixelRatio(1);renderer.setSize(canvas.width,canvas.height,false);renderer.setClearColor(0x000000,0);
  renderer.render(scene,camera);ctx.drawImage(renderer.domElement,0,0);
  const photo=document.createElement('canvas');photo.width=canvas.width;photo.height=canvas.height;
  photo.getContext('2d').drawImage(canvas,0,0);stills.set(id,photo)
 }finally{
  scene.environment=null;disposeTree(scene);renderer.setClearColor(color,alpha);
  renderer.setPixelRatio(ratio);renderer.setSize(old.x,old.y,false)
 }
}
function cupList(){return cups.map((_,i)=>career.cupInfo(i))}
function resumeChoice(){
 const list=cupList(),last=list[career.currentCup];
 if(last?.open&&last.started&&!last.complete)return last;
 return list.find(c=>c.open&&c.started&&!c.complete)||list.find(c=>c.open&&!c.complete)||list[0]
}
function cupPanel(index,award=null,recap=false){
 free();ticket=null;cupIndex=index;
 if(!award)outcome=null;
 const allCups=cupList(),c=allCups[index];
 const box=$('cupPanel');
 box.style.setProperty('--ink',c.accent);
 const summary=recap&&c.done>0;
 $('cupHeading').textContent=summary?(c.complete?'Resultado final':'Fim da etapa'):'Campeonato';
 $('cupArea').innerHTML=renderCup(c,allCups,award,career.saved,summary,career.car);
 for(const tile of all('#cupPanel [data-route]'))route(tile,tile.dataset.route,c.open);
 balances();show('cupPanel');
 const photo=c.reward&&!summary?document.querySelector('.cpPrize canvas'):null;
 if(photo)anim=requestAnimationFrame(()=>{
  if(!photo.isConnected||page!=='cupPanel')return;
  try{prizePhoto(c.reward,photo)}catch(e){photo.hidden=true;console.warn(e)}
 });
 if(c.complete&&summary){
  const host=$('podium');
  try{
   if(!engine)engine=initRenderer();
   podium=createPodium({...engine,host,rows:c.rows.slice(0,3),accent:c.accent,outfit:career.outfit(c.car)});
   let t0=performance.now(),previous=-100;
   const reduce=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
   const paint=t=>{
    if(!podium)return;
    if(t-previous>33){podium.frame(t);previous=t}
    if(!reduce&&t-t0<8000)anim=requestAnimationFrame(paint)
   };
   paint(t0)
  }catch(e){
   console.warn(e);host.hidden=true
  }
 }
}
$('championshipBtn').onclick=()=>{
 const running=resumeChoice();cupPanel(running.index,null,running.done>0&&!running.complete)
};
$('cupClose').onclick=toMenu;
$('cupArea').onclick=e=>{
 if(page!=='cupPanel')return;
 const button=e.target.closest('button');
 if(!button)return;
 const {go,tab}=button.dataset;
 if(tab!==undefined){cupPanel(Number(tab));return}
 const c=career.cupInfo(cupIndex);
 if(go==='overview')cupPanel(cupIndex);
 if(go==='review')cupPanel(cupIndex,null,true);
 if(go==='prev')cupPanel(cupIndex-1);
 if(go==='next'&&cupIndex<cups.length-1)cupPanel(cupIndex+1);
 if(go==='parts')shop(c.complete?career.car:c.car);
 if(go==='prize'&&c.reward){
  returnToCup=cupIndex;setupGarage(c.reward)
 }
 if(go==='setup'&&c.started&&!c.complete){
  returnToCup=cupIndex;setupGarage(c.car,true)
 }
 if(go==='car'){
  returnToCup=cupIndex;setupGarage()
 }
 if(go==='go'||go==='replay'){
  const t=career.enterCup(cupIndex,go==='replay');
  if(t)begin(t)
 }
};
function leaveGarage(){
 if(garage?.pitStop&&returnToCup!==null){
  const dest=returnToCup;returnToCup=null;cupPanel(dest,null,true);return
 }
 if(atelier.open()){
  cancelAnimationFrame(anim);drag=null;atelier.exit();
  garage.angle=garage.startAngle;garage.tilt=garage.startTilt;
  model(selected);$('garagePanel').scrollTop=0;$('customize').focus({preventScroll:true});return
 }
 const dest=returnToCup;returnToCup=null;
 if(dest!==null)cupPanel(dest);else toMenu()
}
document.querySelector('#garagePanel .back').onclick=leaveGarage;

function tracks(environment=routes[career.track].env){
 $('tracksCount').textContent=order.filter(k=>career.openTrack(k)).length+' de '+order.length+' disponíveis';
 $('areas').replaceChildren();
 for(const id of environments){
  const nav=document.createElement('button');
  nav.innerHTML=(career.openTrack(id)?'':icon('lock'))+area(id);
  nav.className=environment===id?'chosen':'';
  nav.setAttribute('aria-pressed',String(environment===id));
  nav.onclick=()=>tracks(id);$('areas').append(nav)
 }
 const landing=environment==='heights';
 $('trackPanel').classList.toggle('altitudes',landing);
 document.querySelector('#trackPanel .legend').innerHTML=
  (landing?'<span><i></i>Atalho</span>':'<span class="cutKey"><i></i>Atalho com nitro</span>')+
  '<span><i></i>Rampa</span>'+
  (landing?'<span class="landingKey"><i></i>Pouso</span>':'')+
  '<span class="tyreKey">'+icon('pneus')+tyres[terrain(environment).tyre].name+'</span>';
 $('trackGrid').replaceChildren();
 for(const k of order.filter(key=>routes[key].env===environment)){
  const open=career.openTrack(k),t=routes[k],b=document.createElement('button'),best=career.best(k);
  const i=order.indexOf(k),prev=previous(k);
  b.className='course'+(k===career.track?' active':'');b.disabled=!open;
  const won=career.wins[i]>0;
  const previousRecord=career.previousBest(k);
  const text=open?(best?icon('flag')+fmt(best):previousRecord?icon('flag')+'Anterior · '+fmt(previousRecord):icon('flag')+(k===career.track?'Selecionada':'Selecionar')):icon('lock')+'Vença '+label(prev);
  b.style.setProperty('--theme',TRACKS[environment].accent);
  b.innerHTML='<div class="board"><canvas></canvas><span class="lapStamp">'+distanceLabel(k,true)+'</span></div><div class="courseInfo"><span class="courseNo">'+(t.heights?t.bridge:t.house?t.desc:'PISTA 0'+(t.variant+1))+(won?icon('trophy'):k===career.track?icon('check'):'')+'</span><h3>'+t.name+'</h3><div class="rule">'+text+'</div></div>';
  b.onclick=()=>{if(career.select(k,career.car))toMenu()};
  $('trackGrid').append(b);route(b.querySelector('canvas'),k,open)
 }
 show('trackPanel')
}
$('tracksBtn').onclick=()=>tracks();
function progress(){
 const next=fleet.find(m=>!career.openCar(m.id)),target=order[career.stage]||career.track;
 let copy='<p><strong>'+countWins(career.total)+'</strong> · '+fleet.filter(m=>career.openCar(m.id)).length+' de '+fleet.length+' carros</p>';
 for(const env of environments){
  const won=order.filter((k,i)=>routes[k].env===env&&career.wins[i]).length;
  copy+='<div class="record">'+icon(won===3?'trophy':career.openTrack(env)?'flag':'lock')+'<span>'+area(env)+'</span><b>'+won+' / 3 pistas</b></div>'
 }
 copy+='<p>'+(next?.cup!=null?'Vença a '+cups[next.cup].name+' para liberar o <strong>'+next.name+'</strong>.':next?'Ganhe em qualquer pista para liberar o <strong>'+next.name+'</strong>.':'Todos os carros estão na garagem.')+'</p>';
 copy+='<p>'+(career.stage===-1?'Você venceu nas '+order.length+' pistas!':'Próximo desafio · '+routes[target].name)+'</p>';
 if(!career.saved)copy+='<p>Não foi possível salvar neste aparelho. O progresso vale só nesta sessão.</p>';
 $('careerText').innerHTML=copy;
 $('careerPlay').textContent='Correr · '+label(target);
 $('careerPlay').onclick=()=>{if(career.select(target,career.car))begin()};
 show('careerPanel')
}
$('showWins').onclick=progress;
function finish(rank,elapsed,sorted,picked){
 pilot.stop();
 if(ticket){
  const award=career.finishStage(ticket,sorted.map(c=>c.number),elapsed,picked);
  if(!award){toMenu();return}
  motor.cue(award.cup.complete&&award.cup.rank<=3?'champion':'stage');
  outcome={n:++results,tela:'cupPanel',venceu:rank===1,bonus:false};
  cupPanel(award.cup.index,award,true);
  announce({novo:true});
  return
 }
 const award=career.award(rank,elapsed,picked);
 outcome={n:++results,tela:'finished',venceu:rank===1,bonus:false};
 $('recordResult').textContent=award.record?'Novo recorde de '+lapsFor(career.track)+' voltas':'Recorde  '+fmt(career.best(career.track));
 $('finishTitle').textContent=award.completed?'Campeão!':award.won?'Você venceu!':'Chegada';
 $('finishStat').textContent=rank+'º lugar  ·  '+fmt(elapsed);
 const rows=sorted.map((c,i)=>{
  const rankClass=i+1===rank?'own':'rival';
  return '<tr class="'+rankClass+'"><th scope="row"><i style="--car:'+(c.marker||'#c9dbec')+'"></i>'+
   (i+1)+'º '+c.name+'</th><td>'+c.drifts+'</td><td>'+c.bursts+'</td><td>'+c.cutCount+
   '</td><td>'+(c.finish===null?'Na pista':fmt(c.finish))+'</td></tr>'
 });
 $('results').innerHTML='<table aria-label="Estatísticas na sua chegada"><thead><tr><th>Piloto</th><th>Drifts</th><th>Nitros</th><th>Atalhos</th><th>Tempo</th></tr></thead><tbody>'+rows.join('')+'</tbody></table>';
 const lines=[];
 if(award.unlocked)lines.push('Novo carro · '+award.unlocked.name);
 if(award.newTracks.length)lines.push((award.newTracks.length===1?'Pista liberada · ':'Pistas liberadas · ')+award.newTracks.map(label).join(' · '));
 if(award.completed)lines.push('Vitória nas '+order.length+' pistas!');
 if(!career.saved)lines.push('Progresso disponível só nesta sessão.');
 $('rewards').innerHTML='<div class="pay">'+icon('coin')+'+'+award.payout+' <small id="balanceResult">Saldo '+career.coins+'</small></div><small>'+picked+' coletadas · '+award.placement+' por posição'+(award.firstBonus?' · '+award.firstBonus+' pela estreia em 1º':'')+'</small>'+lines.map(s=>'<div>'+s+'</div>').join('');
 const dest=award.opened||order[career.stage];
 const next=$('nextTrack');
 next.hidden=false;$('again').hidden=false;
 if(award.won&&dest){
  next.textContent='Próxima · '+label(dest);
  next.onclick=()=>{if(career.select(dest,career.car))begin()}
 }else if(award.won){
  next.textContent='Ver garagem';next.onclick=()=>setupGarage(award.unlocked?.id||career.car)
 }else{
  next.textContent='Tentar de novo';next.onclick=retry;$('again').hidden=true
 }
 show('finished');
 announce({novo:true})
}
function tick(t){
 if(page!=='hud')return;
 stage.frame(t);if(page==='hud')anim=requestAnimationFrame(tick)
}
function retry(){
 cancelAnimationFrame(anim);pilot.stop();
 if(!career.muted)motor.init();
 $('flightHud').hidden=true;show('hud');pilot.start();stage.start();anim=requestAnimationFrame(tick)
}
function begin(cup=null){
 if(!career.muted)motor.init();
 const trackKey=cup?.track||career.track,carId=cup?.car||career.car;
 if(!career.openCar(carId)||(!cup&&!career.openTrack(trackKey)))return;
 ticket=cup;
 $('cupHud').hidden=!cup;
 if(cup){
  $('cupLap').textContent='Etapa '+cup.stage+' / '+cup.total;
  $('cupHud').style.color=cup.accent
 }
 $('back').textContent=cup?'Voltar ao campeonato':'Menu principal';
 const t=routes[trackKey];
 const raceInfo=cup?cup.name+' · Etapa '+cup.stage+'/'+cup.total:area(trackKey);
 const tyre=tyres[terrain(trackKey).tyre].name;
 const tip=raceInfo+' · '+distanceLabel(trackKey)+' · Use o pneu '+tyre+
  (t.heights?'. Atinja a velocidade mínima antes da rampa. Se cair, acelere na pista de retorno.':
  '. A rampa roxa usa o nitro automaticamente. Sem carga, siga pela pista principal.');
 load(t.name,tip,()=>{
  const {renderer}=engine;
  renderer.domElement.id='world';document.body.prepend(renderer.domElement);
  stage=createRace({...engine,cup,trackKey,carId,color:career.color(carId),career,motor,input,onFinish:finish});
  retry()
 })
}
function pause(){
 if(page!=='hud')return;
 cancelAnimationFrame(anim);pilot.stop();stage.pause();
 const current=ticket?.track||career.track,vehicle=ticket?.car||career.car;
 const intro=ticket?'<p>'+ticket.name+' · Etapa '+ticket.stage+' de '+ticket.total+' · '+ticket.rows.find(r=>r.number===1).total+' pts</p>':'';
 const {env,heights}=routes[current];
 const guide=heights?'<p class="landingGuide"><strong>Saltos</strong> · Para chegar à cadeira e depois à geladeira, mantenha a velocidade mínima até o fim de cada rampa. A barra fica verde quando você está rápido o suficiente. Mire na faixa laranja de pouso.</p><p><strong>Se cair</strong> · Acelere pela pista de retorno até voltar ao circuito.</p>':routes[current].house?'<p>No mapa, a escada está em amarelo e a ponte em verde. Passe por baixo '+['da mesa de centro','do banco','da bancada'][routes[current].variant]+' e volte pela ponte.</p>':'';
 const shortcut=heights?'':'<p class="cutGuide"><strong>Atalho com nitro</strong> · Você larga com ⅓ de nitro. Vire para a rampa roxa e acelere. Qualquer carga ativa o nitro automaticamente. Para entrar com assistência, toque no raio ou aperte N quando aparecer a seta roxa. Sem carga, siga pela pista principal.</p>';
 const vacuum=['house','living','garage','bedroom'].includes(env);
 const crossings=vacuum||env==='garden'||heights;
 const warning=(crossings?
  '<p><strong>Placas amarelas</strong> · Quando piscarem, fique de olho no gato correndo. Desvie da pata'+(vacuum?' e passe por trás do aspirador':'')+'.</p>':'')+
  '<p><strong>Objetos voadores</strong> · O alvo vermelho indica onde o objeto vai cair. Desvie antes do impacto.</p>';
 const gear=setupFor(career.tuned(vehicle),career.outfit(vehicle),current);
 const info='<p>'+distanceLabel(current)+' · '+gear.surface.name+' · Pneu '+gear.tyre.name+' · Aerofólio '+wingLabel(career.outfit(vehicle).wing)+'</p>';
 $('instructions').innerHTML=intro+'<strong>'+label(current)+' · '+specs(vehicle).name+'</strong>'+info+'<p>'+routes[current].name+' · '+(current==='desk3'?'Caneta, bola e café':current==='desk2'?'Ventilador, caneta e café':routes[current].desc||TRACKS[routes[current].env].desc)+'</p>'+shortcut+guide+warning+'<p>Escolha a direção em Controles ou use as setas e WASD. Segure o freio para dar ré. '+(heights?'Turquesa indica atalho. ':'')+'O rastro azul indica nitro.</p><p><strong>Drift</strong> · Segure a direção na curva a partir de 30 km/h. Saltos nas rampas também dão carga.</p><p><strong>Nitro</strong> · Nas retas, com pelo menos 10%, toque no raio, deslize até ele ou aperte N. Cada uso consome até ⅓ da barra. Freie para parar.</p>';
 show('paused')
}
function resume(){
 if(page!=='paused')return;
 if(!career.muted)motor.init();
 show('hud');pilot.start();stage.resume();anim=requestAnimationFrame(tick)
}
$('start').onclick=()=>begin();
$('pause').onclick=pause;$('resume').onclick=resume;
$('again').onclick=$('restart').onclick=retry;
$('finishBack').onclick=toMenu;
$('back').onclick=()=>{if(ticket)cupPanel(ticket.index,null,ticket.done>0);else toMenu()};
$('camera').onclick=()=>stage.switchCam();$('recover').onclick=()=>stage.respawn();
addEventListener('keydown',e=>{
 if(privacy.open||e.altKey||e.ctrlKey||e.metaKey)return;
 if(pilot.key(e,true)||pilot.editing)return;
 if(e.repeat)return;
 if(page==='hud'&&(e.code==='KeyN'||e.code==='ShiftLeft'||e.code==='ShiftRight')){
  e.preventDefault();stage.useNitro();return
 }
 if(e.code==='Escape'||e.code==='KeyP'){
  if(page==='workshop')closeShop();else if(page==='hud')pause();
  else if(page==='paused')resume();
  else if(e.code==='Escape'&&page==='garagePanel')leaveGarage();
  else if(e.code==='Escape'&&page!=='loading')toMenu();
 }else if(page==='hud'&&e.code==='KeyC')stage.switchCam();
 else if(page==='hud'&&e.code==='KeyR')stage.respawn();
 else if(page==='garagePanel'&&(e.code==='ArrowLeft'||e.code==='ArrowRight')){
  e.preventDefault();const delta=e.code==='ArrowLeft'?-1:1;
  if(atelier.open())atelier.step(delta);else model(selected+delta)
 }
 else if(e.code==='Enter'&&page==='home'&&document.activeElement===document.body)begin()
});
addEventListener('keyup',e=>pilot.key(e,false));
addEventListener('blur',()=>{pilot.resetHands();pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopDemo();pause()}});
addEventListener('resize',()=>{if(page==='garagePanel')drawCar();else if(stage)stage.resize();else if(podium)podium.frame(performance.now())});
addEventListener('pagehide',e=>{pause();if(!e.persisted){free();motor.dispose()}});
if(window.ResizeObserver)new ResizeObserver(drawCar).observe($('renderCar'));
audioUI();toMenu();

// Native Android lifecycle callbacks accept no outside data.
window.miniPause=()=>{pilot.resetHands();stopDemo();pause()};
// Estado lido pela camada da Sidekin. Só leitura: nenhuma decisão de anúncio fica aqui.
window.miniTela=()=>({pronto:page!=='loading',tela:page,correndo:page==='hud',
 volta:$('lap').textContent,salvo:career.saved,
 resultado:outcome&&outcome.tela===page?{...outcome}:null});
// Crédito do vídeo com prêmio: uma vez por resultado e só enquanto ele está na tela.
window.miniBonus=(moedas,n)=>{
 if(!outcome||outcome.n!==n||outcome.bonus||outcome.tela!==page||!career.bonus(moedas))return false;
 outcome.bonus=true;balances();
 if(page==='finished'&&$('balanceResult'))$('balanceResult').textContent='Saldo '+career.coins;
 if(!career.muted){motor.init();motor.cue('buy')}
 return true
};
window.miniBack=()=>{
 if(privacy.open){privacy.close();return true}
 if($('padEditor').open){$('leaveEdit').click();return true}
 if($('pilot').open){$('pilotClose').click();return true}
 if(page==='home')return false;
 if(page==='hud')pause();
 else if(page==='paused')resume();
 else if(page==='workshop')closeShop();
 else if(page==='garagePanel')leaveGarage();
 else if(page==='loading'&&$('errorBack').hidden)return true;
 else toMenu();
 return true
};
