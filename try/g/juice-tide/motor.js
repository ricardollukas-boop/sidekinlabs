/* Fixed-step dynamics in the plane of the counter. Distances are in mm, time in seconds. */
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), PI=Math.PI;
const drinks=['Laranja','Limonada','Morango','Abacaxi','Açaí','Lagoa azul','Milk-shake','Coco gelado','Tropical'];
const colors=['#ff8d0b','#95d511','#ff2146','#ffcf12','#ab42d2','#05c5ff','#ff87b5','#ffd298','#ffa00c'];
// Each slot belongs to one guest. [flavour, x, y, required lateral cushions].
// Obstacles use a round-ended spine [centre x, centre y, radius, half dx, half dy].
const boards=[
 {bars:[[300,345,23,68]],cups:[[1,300,517],[2,141,407],[3,300,175,1]],extras:[[0,83,95],[4,500,115],[0,165,207],[0,372,87]]},
 {bars:[[300,397,34]],cups:[[2,448,435],[0,289,215,1],[3,158,262],[1,323,85,1]],extras:[[4,88,102],[0,505,141]]},
 {bars:[[300,375,22,89],[300,206,24]],cups:[[0,185,538],[1,395,510],[3,170,211,1],[4,409,170,1]],extras:[[2,78,83],[2,505,84]]},
 {bars:[[242,354,22,57,-28],[388,414,29]],cups:[[3,296,498],[2,108,446],[1,154,122,1],[4,320,142,1]],extras:[[0,73,73],[0,503,102]]},
 {bars:[[302,312,25,0,64],[300,490,26]],cups:[[2,140,410],[4,455,332],[3,200,174,1],[5,412,149,1]],extras:[[1,314,89],[0,98,82]]},
 {bars:[[195,392,22,25,27],[405,392,22,25,-27]],cups:[[4,302,231],[0,154,274,1],[5,448,236,1],[3,316,117,1]],extras:[[2,163,95],[1,487,110]]},
 {bars:[[302,344,21,78,0],[371,473,29],[80,171,27]],cups:[[1,242,519],[2,494,387],[4,158,294,1],[6,293,157,1]],extras:[[0,175,99],[0,438,105]]},
 {bars:[[300,350,23,70,-42],[305,498,27]],cups:[[5,156,431],[3,451,429],[2,425,205,1],[4,181,211,1],[6,293,89,1]],extras:[[0,104,92],[1,486,83]]},
 {bars:[[214,353,23,0,58],[385,353,23,0,58]],cups:[[4,183,529],[3,399,518],[5,307,218],[6,154,155,2],[7,443,137,2]],extras:[[2,71,76],[1,532,74]]},
 {bars:[[290,365,21,75],[330,501,28],[488,160,28]],cups:[[4,442,513],[0,145,420],[6,447,279,1],[5,174,214,2],[7,306,127,1]],extras:[[3,398,80],[2,81,91]]},
 {bars:[[302,404,24],[213,331,21,32,-18],[387,331,21,32,18]],cups:[[2,170,508],[6,443,479],[5,132,241,1],[7,437,182,2],[4,279,101,1]],extras:[[0,87,97],[0,523,98]]},
 {bars:[[300,378,24,69],[116,139,23],[484,139,23]],cups:[[4,312,530],[0,138,451],[3,467,429],[6,132,289,1],[7,456,290,1],[8,300,175,2]],extras:[[2,200,80],[1,410,81]]}
];
function boardFor(day){
 const loop=day>boards.length,board=boards[loop?5+((day-13)%7):day-1];
 const flip=loop&&Math.floor((day-13)/7)%2===0,x0=x=>flip?W-x:x;
 return {pins:board.bars.map(([x,y,r,hx=0,hy=0])=>({x:x0(x),y,r,hx:flip?-hx:hx,hy})),
   slots:board.cups.map(([k,x,y,bank=0])=>({k,x:x0(x),y,bank})),
   extras:board.extras.map(([k,x,y])=>makeCup(k,x0(x),y))};
}
function ticketIndex(s){return s.guests?.[s.active]?.index??Math.min(s.done,s.targets.length-1)}
function orderOf(s){return s.targets[ticketIndex(s)]}
function needBank(s){return s.banks[ticketIndex(s)]||0}
function valueAt(s,i){
 const k=s.targets[i],mix=recipes[k-9];
 const price=mix?(mix[1].length===3?55:35)+(k>=25?15:0):10+k*5;
 return price+(s.banks[i]||0)*5+(mix?(hasGear(s,'blender')?10:0):(hasGear(s,'press')?8:0))
}
function orderValue(s){return valueAt(s,ticketIndex(s))}
// Everyone waits on the same clock. Occupied seats remember their own arrival.
function remaining(s,g){return g?Math.max(0,g.limit-(s.ticks-g.arrival)*DT):0}
function guestTip(s,g){return g?Math.ceil(g.maxTip*remaining(s,g)/g.limit):0}
function newGuest(s,index){
 if(index>=s.targets.length)return null;
 const k=s.targets[index],tier=recipes[k-9]?.[1].length-1||0;
 const faces=beaches[s.island].faces;
 let pos=(s.day-1+index)%faces.length;
 while(s.guests.some(g=>g?.who===faces[pos]))pos=(pos+1)%faces.length;
 const who=faces[pos];
 const limit=40+10*tier+9*(s.banks[index]||0)-Math.min(12,s.day-1)+(hasGear(s,'ice')?10:0);
 return {index,who,arrival:s.ticks,limit,maxTip:Math.round((12+6*tier)*(hasGear(s,'jar')?1.25:1)),rack:null}
}
const rackKeys=['p','pins','queue','parked','travel','parts','misses','blocked'];
const radii=[37,40,39,43,45,47,49,52,55], W=600, H=900, L=744, BACK=681, DT=1/120;
// More travel in the same launch lane. Keep the lower stop clear of the toolbar.
const STROKE=112, PULL_GAIN=1.15, MAX_SPEED=1650;
// The rim samples a shallow circular free surface. All distances are mm.
const N=16, cs=Array.from({length:N},(_,i)=>Math.cos(2*PI*i/N)), sn=cs.map((_,i)=>Math.sin(2*PI*i/N));
const visc=[1,1.08,1.26,1.36,2.18,1,2.65,1.14,1.4];
// The first fruit is in the sling. The others may be added in either order.
const fruitNames=['Laranja','Limão','Morango','Abacaxi','Açaí','','','Coco'];
const recipes=[
 ['Pôr do sol',[0,2]],['Brisa',[3,1]],['Violeta',[4,2]],['Maré doce',[7,3]],['Rubi',[2,1]],['Dourado',[0,3]],
 ['Tropicana',[3,1,7]],['Aurora',[0,2,3]],['Flor do mar',[2,4,7]],['Cítrico',[1,0,3]],['Recife',[7,2,1]],['Baía roxa',[4,0,2]]
];
const mixes=new Map(),fruitKey=ks=>ks.slice().sort((a,b)=>a-b).join('-');
function registerBlend(name,ks){
 const key=fruitKey(ks);if(mixes.has(key))return;
 const k=drinks.length;mixes.set(key,k);
 drinks.push(name);colors.push(ks.includes(4)?'#9c38b5':ks.includes(2)?'#ff6349':ks.includes(1)?'#afd932':'#ffc03f');
 radii.push(ks.length===3?47:43);visc.push(ks.length===3?1.4:1.13)
}
for(const [n,ks] of recipes)registerBlend(n,ks);
for(const [,ks] of recipes)if(ks.length===3)for(const k of ks.slice(1))registerBlend('Mistura',[ks[0],k]);
// IDs 21–24 are partial drinks already in V5/V6 saves. Do not renumber them.
const market=[
 {name:'Manga',color:'#ffac17',cost:60,premium:105,pair:['Manga Sol',[7,40]],trio:['Verão Rosa',[40,7,2]]},
 {name:'Melancia',color:'#ff4f58',cost:120,premium:155,pair:['Brisa Rosa',[1,41]],trio:['Coral',[41,1,3]]},
 {name:'Kiwi',color:'#72cc32',cost:185,premium:210,pair:['Ilha Verde',[3,42]],trio:['Oásis',[3,42,7]]},
 {name:'Maracujá',color:'#ffdf26',cost:260,premium:275,pair:['Raio de Sol',[0,43]],trio:['Lua Cheia',[43,0,2]]}
];
for(const f of market){
 for(const which of ['pair','trio']){
  const [name,ks]=f[which],k=drinks.length;
  recipes[k-9]=f[which];registerBlend(name,ks);
  f[which+'Id']=k;colors[k]=f.color
 }
}
for(const {trio:[,ks]} of market)for(const k of ks.slice(1))registerBlend('Mistura',[ks[0],k]);
market.forEach((f,i)=>{
 const k=40+i;drinks[k]=fruitNames[k]=f.name;colors[k]=f.color;radii[k]=40;visc[k]=[1.35,1.04,1.19,1.2][i]
});
// Each kiosk has a permanent menu and three local regulars, plus visiting guests.
const beaches=[
 {name:'Praia do Sol',region:'Praia inicial',kiosk:'Maré de Sucos',cost:0,faces:[0,1,2,3,4,5],fruit:[0,2],obstacle:'Barreiras nos trilhos',menu:[]},
 {name:'Canoa Quebrada',region:'Ceará',kiosk:'Prancha & Caju',cost:120,faces:[6,7,8,1,3],fruit:[70,71],obstacle:'Pranchas em diagonal',menu:[
   ['Vento Sul',[1,70]],['Falésia',[71,0]],['Jangada',[70,71,3]]]},
 {name:'Praia do Forte',region:'Bahia',kiosk:'Farol do Cacau',cost:260,faces:[9,10,11,4,0],fruit:[72,73],obstacle:'Boias de rebote',menu:[
   ['Farol',[7,72]],['Maré Alta',[73,2]],['Pôr do Farol',[72,73,3]]]},
 {name:'Alter do Chão',region:'Pará',kiosk:'Deck do Tapajós',cost:420,faces:[12,13,14,2,5],fruit:[74,75],obstacle:'Troncos à deriva',menu:[
   ['Igapó',[4,74]],['Sol do Rio',[75,1]],['Tapajós',[74,75,7]]]}
];
for(const b of beaches){
 b.ids=b.menu.map(entry=>{
  const id=drinks.length;recipes[id-9]=entry;registerBlend(...entry);return id
 })
}
for(const b of beaches)for(const [,ks] of b.menu)if(ks.length===3){
 for(const k of ks.slice(1))registerBlend('Mistura',[ks[0],k])
}
['Caju','Acerola','Cacau','Graviola','Cupuaçu','Taperebá'].forEach((name,i)=>{
 const k=i+70;drinks[k]=fruitNames[k]=name;
 colors[k]=['#ff8121','#ef2148','#ffdfae','#c6e478','#f4dc9f','#ffc307'][i];
 radii[k]=40;visc[k]=[1.08,1.12,1.51,1.34,1.6,1.18][i]
});
const globalFields=['cash','paid','gear','book','fruits','style','owned','best','first','seen','pass','voyages','format'];
function kioskOrders(s){
 const ids=beaches[s.island].ids;
 if(!ids.length)return;
 const i=(s.day-1)%2;
 // The first order teaches one fruit. Then serve a trio and the second local pair.
 s.targets[0]=ids[i];s.targets[2]=ids[2];
 insertSpecial(s,ids[1-i],Math.min(4,s.targets.length))
}
function equipAtKiosk(k,id){
 if(id==='tray')k.undos++;
 for(const g of k.guests)if(g){
  if(id==='jar')g.maxTip=Math.round(g.maxTip*1.25);
  if(id==='ice')g.limit+=10
 }
}
const equipment=[
 {id:'ice',name:'Caixa térmica',cost:90,help:'+10 s de paciência por cliente.'},
 {id:'blender',name:'Liquidificador',cost:150,help:'+10 moedas por suco misto.'},
 {id:'press',name:'Espremedor',cost:170,help:'+8 moedas por pedido simples.'},
 {id:'jar',name:'Pote de gorjetas',cost:240,help:'+25% no valor máximo das gorjetas.'},
 {id:'tray',name:'Bandeja',cost:135,help:'+1 uso de Desfazer por dia.'}
];
const gearBit=id=>1<<equipment.findIndex(e=>e.id===id);
function hasGear(s,id){return !!(s.gear&gearBit(id))}
function specials(s){
 const ids=[];
 market.forEach((f,i)=>{if(s.fruits&(1<<i))ids.push(f.pairId);if(s.book&(1<<i))ids.push(f.trioId)});
 return ids
}
function stallRank(s){
 const count=equipment.filter(item=>hasGear(s,item.id)).length+specials(s).length;
 const goals=[0,1,4,8,13],rank=goals.filter(n=>count>=n).length;
 return {rank,count,next:goals[rank]||null}
}
function initStore(s){
 s.gear??=0;s.fruits??=0;s.book??=0;s.pending??=[];s.rotation??=0;s.format=8;s.island??=0;s.pass??=1;s.voyages??=[null,null,null,null];s.weatherClock??=timeGoal(s);
}
function insertSpecial(s,k,at){
 s.targets.splice(at,0,k);s.banks.splice(at,0,0)
}
function specialsForDay(s){
 const choices=specials(s);if(!choices.length)return;
 const items=s.pending.splice(0);
 const max=Math.min(2,choices.length);
 for(let j=0;items.length<max&&j<choices.length;j++){
  const id=choices[s.rotation++%choices.length];
  if(!items.includes(id))items.push(id)
 }
 // Stagger the specials between the classic guests, keeping every original challenge.
 items.forEach((k,i)=>insertSpecial(s,k,Math.min(s.targets.length,1+i*3)))
}
const blendId=ks=>ks.length===1?ks[0]:mixes.get(fruitKey(ks));
function recipeOf(s){return s.won?null:recipes[orderOf(s)-9]?.[1]||null}
function missing(s){return (recipeOf(s)||[]).filter(k=>!s.parts.includes(k))}
function accepts(s,k){return recipeOf(s)?recipeOf(s).includes(k)&&!s.parts.includes(k):k===orderOf(s)}
function baseOf(s){return recipeOf(s)?blendId(s.parts):orderOf(s)}
function chargeTicks(k,a,p,tension){return Math.ceil(clamp(PI*.5*STROKE*tension/slideSpeed(k,a,p),.045,.14)/DT)}
// Compute position AND velocity at the requested instant, including angular velocity.
// This function is shared by the dotted guide and the physical collision solver.
function setMotions(pins,t){
 for(const p of pins){
  const m=p.motion;if(!m)continue;
  const omega=2*PI/m.period,angle=m.phase+omega*t,q=Math.sin(angle),v=omega*Math.cos(angle);
  p.x=m.x+m.dx*q;p.y=m.y+m.dy*q;p.vx=m.dx*v;p.vy=m.dy*v;
  if(m.ellipse){
   p.y+=m.ellipse*Math.cos(angle);p.vy-=m.ellipse*omega*q
  }
  if(m.tilt){
   const a=m.rot+m.tilt*Math.cos(angle);
   p.hx=m.len*Math.cos(a);p.hy=m.len*Math.sin(a);p.spinRate=-m.tilt*omega*q
  }
 }
}
function coastalPins(s,tri){
 const pins=[],kind=s.island,d=s.day,flip=d%2===1?1:-1;
 const phase=(tri?1.25:-1.35)+.39*((d-1)%5);
 const speed=1+.027*Math.min(11,d-1);
 function moving(x,y,r,len,rot,dx,dy,period,phase,tilt=0,ellipse=0){
  const motion={x:300+flip*(x-300),y,dx:dx*flip,dy,period:period/speed,phase,len,rot:rot*flip,tilt:tilt*flip,ellipse};
  pins.push({kind,x:motion.x,y,r,hx:len*Math.cos(motion.rot),hy:len*Math.sin(motion.rot),motion})
 }
 if(kind===1){
  // Glide across the shot path on oblique tacks.
  moving(300,384,21,56,.30,150,50,5.35,phase,.19);
  if(tri||d%3!==1)moving(300,551,19,37,-.36,122,-29,4.6,phase+PI,.18)
 }else if(kind===2){
  // Buoys orbit their moorings and kick a fast glass back out.
  moving(189,388,37,0,0,76,0,4.8,phase,0,68);
  moving(411,388,37,0,0,76,0,4.8,phase+PI,0,68);
  if(tri||d%3!==2)moving(300,551,30,0,0,131,0,5.1,phase+.4,0,37)
 }else{
  // Current carries the two logs against each other and turns them near the banks.
  moving(300,360,21,68,.05,151,0,6.25,phase,.50);
  moving(300,522,22,tri?59:44,-.1,145,0,6.25,phase+PI,.42);
 }
 setMotions(pins,s.travel);return pins
}
function localFixed(pins,kind){
 if(!kind)return pins;
 if(kind!==2)return pins.map(p=>({...p,kind}));
 return pins.flatMap(p=>{
  const len=Math.hypot(p.hx,p.hy),n=Math.ceil(len/(.79*p.r));
  return Array.from({length:n+1},(_,j)=>{
   const v=n?2*j/n-1:0;
   return {kind,x:p.x+p.hx*v,y:p.y+p.hy*v,r:p.r,hx:0,hy:0}
  })
 })
}
// Tracks stay clear of all serving and parking positions, including at their turning points.
function mixedLayout(s){
 const recipe=recipeOf(s),day=s.day,tri=recipe.length===3;
 const lane=(day-1)%6,mirror=(day%2===0?-1:1),X=x=>300+(x-300)*mirror;
 const pins=[],speed=1+Math.min(11,day-1)*.035;
 function rail(x,y,dx,dy,hx,hy,r,period,phase){
  const motion={x:X(x),y,dx:dx*mirror,dy,period:period/speed,phase};
  pins.push({x:X(x),y,hx:hx*mirror,hy,r,motion})
 }
 const offset=tri?1.4:-1.35;
 if(lane===0){
  rail(300,403,159,0,tri?37:46,0,24,tri?4.7:5.6,offset)
 }else if(lane===1){
  rail(300,384,150,0,36,tri?21:-21,24,4.45,offset);
  rail(300,534,118,0,0,0,26,5.7,-offset)
 }else if(lane===2){
  rail(188,420,0,84,0,27,25,4.1,offset);
  rail(412,420,0,84,0,27,25,4.1,offset+PI);
  if(!tri)rail(300,382,0,67,0,0,29,3,1.7)
 }else if(lane===3){
  rail(300,345,148,0,41,0,21,4.4,offset);
  rail(300,516,130,0,24,0,23,4.4,offset+PI)
 }else if(lane===4){
  rail(300,420,103,0,24,0,23,4.25,offset);
  rail(91,432,0,102,0,10,22,4.1,-.9);
  rail(509,432,0,102,0,10,22,4.1,2.2)
 }else{
  rail(300,327,170,0,22,-15,22,4.6,offset);
  rail(300,468,168,0,29,14,22,4.6,offset+PI);
  rail(300,575,95,0,0,0,21,5.6,-offset)
 }
 if(s.island){pins.length=0;pins.push(...coastalPins(s,tri))}
 const points=tri?[[182,191],[418,191]]:[[lane===2?223:300,189]];
 const p=[];
 recipe.slice(1).forEach((k,i)=>{if(!s.parts.includes(k))p.push(makeCup(k,X(points[i][0]),points[i][1]))});
 const extras=[0,1,2,3,4,7].filter(k=>!recipe.includes(k));
 const spots=tri?[[78,83],[302,90],[522,83]]:[[77,123],[518,114],[382,80],[181,82]];
 spots.forEach(([x,y],i)=>p.push(makeCup(extras[(i+day)%extras.length],X(x),y)));
 setMotions(pins,s.travel);
 return {p,pins}
}
function makeCup(k,x,y,vx=0,vy=0){return {k,x,y,vx,vy,r:radii[k],m:1+(k>=9?4:k)*.145,lean:0,spin:0,ax:0,ay:0,age:1};}
function ripple(b,dvx=0,dvy=0){
 const shock=Math.hypot(dvx,dvy);
 if(!b.wave && shock<.01)return;
 const w=b.wave??(b.wave={z:Array(N).fill(0),v:Array(N).fill(0),tmp:Array(N).fill(0)});
 const z=w.z,v=w.v,mu=visc[b.k],damp=4.65*mu,stiff=1820*39/b.r;
 // Change of velocity excites the first mode. A local impact also makes short ripples.
 for(let i=0;i<N;i++){
  let impulse=(dvx*cs[i]+dvy*sn[i]);
  const crest=shock>70?Math.max(0,impulse/shock)**4-.1875:0;
  const kick=(impulse+shock*.56*crest)*.017/Math.sqrt(mu);
  let lap=z[(i+1)%N]+z[(i+N-1)%N]-2*z[i];
  w.tmp[i]=v[i]+(stiff*lap-28*z[i]-damp*v[i])*DT+kick;
 }
 let max=0,avg=0,ax=0,ay=0;
 for(let i=0;i<N;i++){
  v[i]=w.tmp[i];let h=z[i]+v[i]*DT;
  if(Math.abs(h)>1.16){h=clamp(h,-1.16,1.16);v[i]*=.5}
  avg+=(z[i]=h)/N;
 }
 for(let i=0;i<N;i++){
  z[i]-=avg;max=Math.max(max,Math.abs(z[i]),Math.abs(v[i])*.055);
  ax+=z[i]*cs[i];ay+=z[i]*sn[i];
 }
 b.ax=ax*2/N;b.ay=ay*2/N;
 if(max<.009&&shock<.01){delete b.wave;b.ax=b.ay=0}
}
function slideSpeed(k,a,power){
 const brake=friction(k);
 // Reserve enough speed to clear the serving slot even at an oblique angle.
 const base=Math.sqrt(2*brake*((L-BACK+radii[k]+22)/Math.cos(a)+24));
 const massScale=1/(1+.014*(k>=9?4:k)),t=clamp(power,0,1);
 // Preserve soft pulls, then stiffen progressively right through the last third.
 const linear=(1410*massScale-base)*PULL_GAIN;
 return base+linear*t+(MAX_SPEED*massScale-base-linear)*t*t*t;
}
function friction(k){return 449+10*(k>=9?4:k)}
// Local time is measured in simulated seconds for the current stall only.
// The last customer sees the evening even when a skilled player serves very fast.
const coastHours=[
 // opening (minutes), closing, shower centre, duration (half-width), prevailing breeze and gusts
 [480,1100,.44,.129,[6,12,24,20,-15,-27,-14,8,18,10,6]],
 [450,1080,.57,.104,[21,29,31,22,9,-24,-31,-22,16,25,14]],
 [510,1110,.30,.133,[-11,-23,-16,24,18,-9,-21,-12,13,8,3]],
 [465,1120,.54,.146,[13,17,-14,-22,10,25,17,-17,-9,6,3]]
];
const weatherSpan=126;
const soft9=v=>(v=clamp(v,0,1),v*v*(3-2*v));
function timeGoal(s){
 if(s.won)return weatherSpan;
 return .935*weatherSpan*clamp(s.done/Math.max(s.targets.length-1,1),0,1)
}
function islandClock(s,dt=0){
 const floor=timeGoal(s),value=s.weatherClock??floor;
 if(!s.started||s.lost)return value;
 if(s.won)return weatherSpan;
 // The rate increases while catching up, then returns to normal. The exact
 // integral also predicts the time at which the sling will release a cup.
 const up=Math.min(dt,Math.max(0,floor-value)/7);
 return value+dt+6*up
}
function skyAt(id,day,t){
 const [rise,set,center,width,winds]=coastHours[id];
 const q=clamp(t/weatherSpan,0,1),minute=rise+q*(set-rise);
 const shift=Math.sin((day-1)*(2.05+id*.17));
 const peak=center+.097*shift,spread=width*(1-.17*shift);
 const shower=(p,d)=>soft9((1-Math.abs(q-p)/d)*1.8);
 const front=id===3||day%4===2?shower(id===3?.048:.16,.097):0;
 const rain=Math.max(shower(peak,spread),front*.83);
 const cloud=Math.max(shower(peak,spread+.071),front);
 const sunset=soft9((q-.745)/.16);
 const x=clamp(q*10+shift*.60,0,10),k=Math.min(9,Math.floor(x));
 const wind0=winds[k]+(winds[k+1]-winds[k])*soft9(x-k);
 const gust=Math.sin(t*.71+id*3.5)*1.65+Math.sin(t*.32+day*1.1)*2.1;
 const wind=clamp((wind0*(1+.074*shift)+gust)*(day%3===0?-1:1),-34,34);
 return {wind,cloud,sunset,rain,minute,progress:q,peak}
}
function weatherAt(s,lead=0){
 const wx=skyAt(s.island,s.day,islandClock(s,lead));
 if(s.shot&&Number.isFinite(s.windShot))wx.wind=s.windShot;
 return wx
}
function glide(b,wind=0){
 if(!b.vx&&!b.vy)return; // Static friction keeps the waiting glasses in place.
 // Aero load depends on the crosswind and cup weight. Even the strongest
 // onshore gust is weaker than sliding friction, so gliding always ends.
 const ax=wind*(4.7+.12*Math.abs(wind))*1.06/Math.sqrt(b.m);
 const vx=b.vx+ax*DT,vy=b.vy,v=Math.hypot(vx,vy);
 const ratio=v>0?Math.max(0,1-friction(b.k)*DT/v):0;
 b.x+=(b.vx+vx*ratio)*.5*DT;b.y+=(b.vy+vy*ratio)*.5*DT;
 b.vx=vx*ratio;b.vy=vy*ratio
}
// Closest point on an oriented capsule, shared by the live solver and the guide.
function obstaclePoint(p,x,y){
 const l=p.hx*p.hx+p.hy*p.hy;
 const t=l?clamp(((x-p.x)*p.hx+(y-p.y)*p.hy)/l,-1,1):0;
 return {x:p.x+p.hx*t,y:p.y+p.hy*t};
}
// A corrupt save must never replace the playable in-memory state. Migrate
// one independent checkpoint at a time so an invalid undo can be discarded.
function checkedCheckpoint(raw){
 if(!raw||raw.shot||!Array.isArray(raw.targets)||!raw.targets.length||!Array.isArray(raw.p)||
    !Number.isSafeInteger(raw.day)||raw.day<1)return null;
 try{
  const trial=new Game();
  trial.s=JSON.parse(JSON.stringify(raw));
  trial.migrate();
  const s=trial.s;
  const natural=n=>Number.isSafeInteger(n)&&n>=0;
  if(![s.cash,s.paid,s.owned,s.gear,s.fruits,s.book,s.pass,s.style,s.island].every(natural)||
     s.style>3||!beaches[s.island]||!(s.pass&1)||!(s.pass&1<<s.island)||
     !Array.isArray(s.voyages)||s.voyages.length!==beaches.length||s.voyages[s.island]!=null)return null;
  const drink=k=>natural(k)&&!!drinks[k]&&radii[k]>0;
  const recipe=k=>natural(k)&&!!recipes[k-9];
  const finite=(o,names)=>names.every(k=>Number.isFinite(o[k]));
  const wet=b=>!b.wave||['z','v','tmp'].every(k=>Array.isArray(b.wave[k])&&b.wave[k].length===N&&b.wave[k].every(Number.isFinite));
  const bodies=r=>Array.isArray(r.p)&&r.p.every(b=>drink(b.k)&&wet(b)&&finite(b,['x','y','vx','vy','m','r','lean','spin','age'])&&b.m>0&&b.r>0)&&
   Array.isArray(r.pins)&&r.pins.every(p=>finite(p,['x','y','hx','hy','r'])&&p.r>0&&
     (!p.motion||(finite(p.motion,['x','y','dx','dy','phase','period'])&&p.motion.period>0)));
  function rack(r,k){
   if(!bodies(r)||!Array.isArray(r.parts)||!Number.isFinite(r.travel))return false;
   if(r.queue!=null&&(!Array.isArray(r.queue)||r.queue.length<2||!r.queue.every(drink)))return false;
   const ingredients=recipes[k-9]?.[1];
   if(!ingredients)return !r.parked;
   return !!r.parked&&r.parts[0]===ingredients[0]&&r.parts.length<ingredients.length&&
      new Set(r.parts).size===r.parts.length&&r.parts.every(f=>ingredients.includes(f))&&
      r.queue?.[0]===blendId(r.parts)&&ingredients.every(f=>r.parts.includes(f)||r.p.some(b=>b.k===f))
  }
  for(const [id,k] of [...s.voyages.entries(),[s.island,s]]){
   if(k==null)continue;
   if(id!==k.island||!(s.pass&1<<id)||k.shot||!natural(k.day)||!k.day||
      ![k.done,k.swaps,k.undos,k.shots,k.earned,k.tip,k.replayDue??0,k.replayOffset??0].every(natural)||
      !finite(k,['ticks','weatherClock','travel'])||!Array.isArray(k.pending)||!k.pending.every(recipe)||
      !Array.isArray(k.targets)||!k.targets.length||!k.targets.every(t=>natural(t)&&(t<9||recipe(t)))||
      !Array.isArray(k.banks)||k.banks.length!==k.targets.length||!k.banks.every(b=>natural(b)&&b<=2)||
      k.done>k.targets.length||k.won!==(k.done===k.targets.length)||(k.won&&k.lost)||
      !Array.isArray(k.guests)||k.guests.length!==3||!Array.isArray(k.queue)||!Array.isArray(k.parts))return null;
   const live=k.guests.filter(Boolean),seen=new Set();
   if(live.length!==Math.min(3,k.targets.length-k.done))return null;
   for(const g of live){
    if(!natural(g.index)||g.index>=k.done+live.length||seen.has(g.index)||!natural(g.who)||g.who>=15||
       !finite(g,['limit','arrival','maxTip'])||g.limit<=0||
       (g.rack&&!rack(g.rack,k.targets[g.index])))return null;
    seen.add(g.index)
   }
   if(k.won){
    if(!bodies(k))return null;
    if(k.queue.length<2||!k.queue.every(drink))k.queue=[0,1,2]
   }else if(!natural(k.active)||!k.guests[k.active]||!rack(k,orderOf(k)))return null;
  }
  return s
 }catch(_){return null}
}

class Game {
 constructor(emit=()=>{}){this.emit=emit;this.s={day:0,cash:0,paid:0,seen:7,style:0,owned:1,special:0,best:0,first:true,seed:87479};this.startDay(1)}
 load(data){
  const state=checkedCheckpoint(data?.state);if(!state)return false;
  const prev=checkedCheckpoint(data.previous);
  this.s=state;
  this.previous=prev&&prev.day===state.day&&prev.island===state.island&&
    prev.paid<=state.paid&&state.paid-prev.paid<=1&&prev.cash<=state.cash&&
    ['pass','gear','book','fruits','owned'].every(key=>prev[key]===state[key])?prev:null;
  return true
 }
 restartDay(){
  const s=this.s;
  if(s.won)return false;
  // Preserve purchases. A spent advance is settled exactly once from the
  // next receipts, even after another restart, undo, load or round trip.
  const gross=s.earned+(s.replayDue||0);
  const due=Math.max(0,gross-s.cash);
  s.cash=Math.max(0,s.cash-gross);s.paid=Math.max(0,s.paid-s.done);
  this.startDay(s.day,null,due);return true
 }
 startDay(day,checkpoint=null,replay=null){
  const old=this.s,{slots,pins,extras}=boardFor(day);
  if(checkpoint&&old.format===8){
   if(old.shot||old.won)return false;
   this.setRack(true);this.previous=null;this.emit('day',old);return true
  }
  // Keep V4 receipts and live glass positions, including a partly played day.
  const migrate=checkpoint&&old.format===4,done=checkpoint?old.done:0;
  if(checkpoint&&!migrate&&!old.won&&done>=slots.length)
   slots.unshift(...old.targets.slice(0,done-slots.length+1).map(k=>({k,bank:0})));
  const targets=migrate?old.targets.slice():slots.map(o=>o.k),banks=migrate?old.banks.slice():slots.map(o=>o.bank);
  const glasses=slots.slice(done).map(o=>makeCup(o.k,o.x,o.y));
  const s=this.s={...old,format:8,weatherClock:0,guests:[],active:0,ticks:0,started:false,day,targets,banks,done,p:migrate?old.p:[...glasses,...extras],pins:migrate?old.pins:pins,
   swaps:2,undos:hasGear(old,'tray')?3:2,shots:0,run:0,tip:0,earned:0,combo:0,won:false,lost:false,shot:false,clock:0,rest:0,queue:[],turn:0,bounces:0,blocked:false,delivered:false,misses:0,receipt:0,parts:[],travel:0,parked:null,picked:false,activeMix:false};
  if(checkpoint){
   for(const key of ['swaps','undos','shots','turn','run','earned','won'])s[key]=old[key];
   if(s.won){s.targets=old.targets;s.done=s.targets.length;s.banks=s.targets.map(()=>0)}
   else for(let i=0;i<done;i++)s.targets[i]=old.targets[i];
  }
  if(!s.won){
   // Start each day with a pair, a classic drink and a three-fruit juice.
   const pair=9+(day-1)%6,trio=15+((day-1)*5+Math.floor((day-1)/6))%6;
   s.targets.splice(done,0,pair);s.banks.splice(done,0,day>=4&&day%3===1?1:0);
   const later=Math.min(done+2,s.targets.length);
   s.targets.splice(later,0,trio);s.banks.splice(later,0,day>=5&&day%3===0?1:0);
  }
  initStore(s);
  s.replayDue=replay??Math.max(0,(old.replayDue||0)-(old.replayOffset||0));s.replayOffset=0;
  if(replay!==null){
   s.targets=old.targets.slice();s.banks=old.banks.slice()
  }else if(!s.won&&!checkpoint){kioskOrders(s);specialsForDay(s)}
  this.seatGuests();
  if(!s.won){
   const classic={p:s.p,pins:s.pins};
   this.setRack();
   if(migrate)this.keepClassic(classic)
  }
  this.previous=null;this.emit('day',s)
 }
 seatGuests(){
  const s=this.s;
  s.guests=[];s.active=0;s.ticks=0;s.started=false;s.tip=0;
  for(let j=0;j<3;j++)s.guests.push(newGuest(s,s.done+j))
 }
 keepClassic(rack){
  // Preserve the old parked layout for the first waiting classic order.
  const s=this.s,g=s.guests.find(g=>g&&s.targets[g.index]<9);
  if(g&&rack?.p&&rack.pins)g.rack={...rack,parts:[],travel:0,parked:null,misses:0,blocked:false,queue:null}
 }
 migrate(){
  const s=this.s;
  if(s.format===8){
   for(const item of [s,this.previous,...s.voyages])if(item)item.weatherClock??=timeGoal(item);
   return
  }
  if(s.format===6||s.format===7){
   initStore(s);if(this.previous)initStore(this.previous);return
  }
  if(s.format!==5)return this.startDay(s.day,true);
  if(this.previous?.format===5){
   const undo=new Game();undo.s=this.previous;undo.migrate();this.previous=undo.s
  }else this.previous=null;
  initStore(s);this.seatGuests();
  if(s.parked){this.keepClassic(s.parked);s.parked=true}
 }
 unlock(i){
  const s=this.s;
  if(s.shot||!Number.isInteger(i)||!beaches[i]||s.pass&(1<<i)||s.cash<beaches[i].cost)return false;
  s.cash-=beaches[i].cost;s.pass|=1<<i;this.previous=null;return true
 }
 travel(i){
  const s=this.s;
  if(s.shot||!Number.isInteger(i)||!beaches[i]||i===s.island||!(s.pass&(1<<i)))return false;
  // Only day-local data is parked, so a later visit cannot restore an old wallet.
  const global={},local={};
  for(const [key,value] of Object.entries(s))(globalFields.includes(key)?global:local)[key]=value;
  const resume=s.voyages[i];
  s.voyages[s.island]=local;s.voyages[i]=null;
  this.previous=null;
  if(resume){
   this.s={...resume,...global,island:i};
   this.emit('day',this.s)
  }else{
   this.s={...global,island:i,day:0,special:0,seed:87479};
   this.startDay(1)
  }
  return true
 }
 buy(id){
  const s=this.s;
  if(s.shot||s.lost)return false;
  const gear=equipment.find(e=>e.id===id),item=/^(fruit|recipe)([0-3])$/.exec(id);
  if(!gear&&!item)return false;
  const i=item?Number(item[2]):-1,f=market[i],premium=item?.[1]==='recipe';
  const cost=gear?gear.cost:premium?f.premium:f.cost;
  if(s.cash<cost)return false;
  if(gear){
   if(hasGear(s,id))return false;
   s.gear|=gearBit(id);
   equipAtKiosk(s,id);
   for(const local of s.voyages)if(local)equipAtKiosk(local,id);
  }else{
   const bit=1<<i;
   if(premium?(!(s.fruits&bit)||s.book&bit):(s.fruits&bit))return false;
   if(premium)s.book|=bit;else s.fruits|=bit;
   const k=premium?f.trioId:f.pairId;
   if(s.won)s.pending.push(k);
   else{
    // Ticket indices below the queue boundary include every live or paid order.
    let at=s.done+s.guests.filter(Boolean).length;
    while(at<s.targets.length&&s.targets[at]>=25)at++;
    insertSpecial(s,k,at);
    const empty=s.guests.indexOf(null);
    if(empty!==-1)s.guests[empty]=newGuest(s,at);
    if(s.queue[0]===baseOf(s))this.refill()
   }
  }
  s.cash-=cost;this.previous=null;return true
 }
 setRack(reset=false){
  const s=this.s,g=s.guests[s.active];
  s.bounces=0;s.misses=0;s.blocked=false;
  if(g.rack&&!reset){
   Object.assign(s,g.rack);g.rack=null;
   if(!s.queue||s.queue[0]===baseOf(s))this.refill()
  }else{
   const ks=recipeOf(s);
   if(!reset){s.travel=0;s.parts=ks?[ks[0]]:[]}
   s.parked=!!ks;
   if(ks)Object.assign(s,mixedLayout(s));
   else{
    const {slots,pins,extras}=boardFor(s.day);
    const offset=s.targets.slice(0,g.index).filter(k=>k<9).length;
    s.p=[...slots.slice(offset).map(o=>makeCup(o.k,o.x,o.y)),...extras];s.pins=localFixed(pins,s.island);
   }
   this.refill()
  }
  for(const b of s.p)if(b.k<9)s.seen|=1<<b.k
 }
 select(seat){
  const s=this.s;
  if(s.shot||s.won||s.lost||seat===s.active||!s.guests[seat])return false;
  s.started=true;
  s.guests[s.active].rack=Object.fromEntries(rackKeys.map(k=>[k,s[k]]));
  s.active=seat;s.delivered=false;s.picked=false;
  this.setRack();return true
 }
 pay(){
  const s=this.s,g=s.guests[s.active],price=orderValue(s),gratuity=guestTip(s,g);
  const offset=Math.min(price+gratuity,Math.max(0,(s.replayDue||0)-(s.replayOffset||0)));
  const pay=Math.max(0,price-offset),tip=gratuity-Math.max(0,offset-price);
  if(offset)s.replayOffset=(s.replayOffset||0)+offset;
  s.delivered=true;s.done++;s.paid++;s.tip+=tip;
  s.cash+=pay+tip;s.earned+=pay+tip;
  if(s.done===s.targets.length){s.won=true;s.weatherClock=weatherSpan;s.cash+=15;s.earned+=15}
  return {pay,tip,offset,seat:s.active}
 }
 advance(){
  const s=this.s;
  // Only replace the person served. Automatically return to the oldest open order.
  s.guests[s.active]=newGuest(s,s.done+2);
  if(s.won)return;
  s.active=this.nextSeat(-1);this.setRack()
 }
 nextSeat(except){
  const guests=this.s.guests;let first=-1;
  for(let i=0;i<guests.length;i++){
   if(i!==except&&guests[i]&&(first<0||guests[i].index<guests[first].index))first=i
  }
  return first
 }
 refill(){
  const s=this.s,k=baseOf(s);
  const other=s.p.find(b=>b.k!==k)?.k??k;
  const next=s.targets[s.guests[this.nextSeat(s.active)]?.index];
  s.queue=[k,recipes[next-9]?.[1][0]??next??other,other];
  for(const id of s.queue.slice(0,2))if(id<9)s.seen|=1<<id;
 }
 swap(){
  const s=this.s;if(s.shot||s.won||s.lost||recipeOf(s))return false;
  if(s.queue[0]!==orderOf(s)){this.refill();s.swaps++;return true}
  if(s.swaps<1)return false;
  if(s.queue[0]===s.queue[1]){let i=s.queue.findIndex(k=>k!==s.queue[0]);if(i<1)return false;[s.queue[1],s.queue[i]]=[s.queue[i],s.queue[1]]}
  s.swaps--;[s.queue[0],s.queue[1]]=[s.queue[1],s.queue[0]];if(s.queue[0]<9)s.seen|=1<<s.queue[0];s.first=false;return true;
 }
 undo(){
  if(this.s.shot||!this.previous||this.s.undos<=0||this.s.won)return false;
  let s=this.s;
  this.s={...this.previous,best:s.best,weatherClock:s.weatherClock,ticks:s.ticks,started:s.started,undos:s.undos-1,swaps:Math.min(this.previous.swaps,s.swaps),seen:s.seen,first:false,style:s.style,owned:s.owned};
  this.previous=null;return true;
 }
 fire(angle,power=1){
  const s=this.s;
  if(s.shot||s.lost||s.won)return false;
  s.started=true;this.previous=JSON.parse(JSON.stringify(s));s.windShot=weatherAt(s).wind;s.shot=true;s.activeMix=!!recipeOf(s);s.picked=false;s.receipt=0;s.bounces=0;s.blocked=false;s.delivered=false;s.turn++;s.combo=0;s.clock=0;s.rest=0;s.first=false;s.shots++;
  let k=s.queue.shift(),a=clamp(angle,-1.14,1.14),speed=slideSpeed(k,a,power);
  let b=makeCup(k,W/2,L,Math.sin(a)*speed,-Math.cos(a)*speed);
  ripple(b,-b.vx,-b.vy);b.entering=true;b.fired=true;b.spin=-b.vx*.00078;s.p.push(b);this.emit('slide',b,power);return true;
 }
 // Predict with exactly the same time step, footprint and cushion response used on release.
 trace(angle,power=1,lead=0,sampled=true){
  const wind=weatherAt(this.s,lead).wind;
  let s=this.s,k=s.queue[0],a=clamp(angle,-1.14,1.14),speed=slideSpeed(k,a,power);
  const b=makeCup(k,W/2,L,Math.sin(a)*speed,-Math.cos(a)*speed);b.entering=true;b.preview=true;
  let pts=[{x:b.x,y:b.y}],target=null,sides=0;
  const pins=s.parked?s.pins.map(p=>({...p})):s.pins;
  for(let t=0;t<540;t++){
   if(s.parked)setMotions(pins,s.travel+lead+(t+1)*DT);
   glide(b,wind);this.confine(b,pins);
   if(b.bank){
    pts.push({x:b.x,y:b.y,kind:b.bank});sides+=Number(b.bank==='side');b.bank=null
   }
   else if(sampled&&t%5===4)pts.push({x:b.x,y:b.y});
   target=s.p.find(o=>(o.x-b.x)**2+(o.y-b.y)**2<=(o.r+b.r)**2);
   if(target||(!b.vx&&!b.vy))break;
  }
  pts.push({x:b.x,y:b.y});
  const match=!!target&&(s.parked?accepts(s,target.k):target.k===k),ordered=k===baseOf(s);
  return {pts,target:target||null,sides,match,ordered,valid:match&&ordered&&sides>=needBank(s)};
 }
 // Optional practice line. Choose a broad valid corridor, never steer a live shot.
 suggestion(){
  const cast=(a,p,t=0)=>this.trace(a,p,t,false);
  const s=this.s;
  if(s.queue[0]!==baseOf(s)||s.won||s.shot)return null;
  if(s.parked){
   // Keep the proposed angle fixed. The guide changes colour as its lane opens.
   const goals=s.p.filter(b=>accepts(s,b.k));
   const a0=goals.map(b=>Math.atan2(b.x-W/2,L-b.y));
   const vals=needBank(s)?[]:[...a0,...a0.map(a=>a+.062),...a0.map(a=>a-.062)];
   for(let i=0;i<30;i++)vals.push(.46+i*.021,-.46-i*.021);
   for(const dt of [0,.6,1.2,1.8,2.4,3.1,3.9,4.5]){
    for(const power of [.75,1,.6])for(const angle of vals){
     if(cast(angle,power,dt).valid&&cast(angle+.011,power,dt+.055).valid&&cast(angle-.011,power,dt-.055).valid)
      return {angle,power,wait:dt};
    }
   }
   return null
  }
  let result=null,best=0;
  for(const power of [.75,1,.6,.9]){
   let start=-1;
   for(let i=0;i<=229;i++){
    const a=(i-114)/100;
    if(i<=228&&cast(a,power).valid){
     if(start<0)start=i;
    }else if(start>=0){
     const width=i-start;
     if(width>best){
      const angle=(Math.floor((i+start-1)/2)-114)/100;
      result={angle,power};best=width;
     }
     start=-1;
    }
   }
   if(best>=7)break;
  }
  return result;
 }
 strike(b,nx,ny,e,material,ux=0,uy=0){
  // Reflect relative to the rubber surface, including its velocity at contact.
  const vx=b.vx-ux,vy=b.vy-uy,vn=vx*nx+vy*ny;
  if(vn>=0)return;
  const tx=vx-vn*nx,ty=vy-vn*ny;
  b.vx=ux+.957*tx-e*vn*nx;b.vy=uy+.957*ty-e*vn*ny;
  const side=material==='wood'&&nx!==0;
  if(b.preview){b.bank=side?'side':material==='wood'?'rail':'pin';return}
  if(side&&b.fired)this.s.bounces++;
  b.spin+=clamp(-nx*vn*.0025,-3,3);
  if(vn<-56)this.emit(material,b,{v:-vn,nx:-nx,ny:-ny});
 }
 confine(b,pins=this.s.pins){
  const r=b.r;
  // Fast, square arrivals compress the padded side rail more than soft glances.
  const spring=.84-.215*clamp((Math.abs(b.vx)-340)/910,0,1);
  if(b.x<r){b.x=r;this.strike(b,1,0,spring,'wood')}
  if(b.x>W-r){b.x=W-r;this.strike(b,-1,0,spring,'wood')}
  if(b.y<r){b.y=r;this.strike(b,0,1,.59,'wood')}
  if(b.y<=BACK-r)b.entering=false;
  if(b.entering&&b.vy>=-2){b.y=BACK-r;b.entering=false}
  if(!b.entering&&b.y>BACK-r){b.y=BACK-r;this.strike(b,0,-1,.28,'wood')}
  for(const p of pins){
   if(Math.abs(b.x-p.x)>r+p.r+Math.abs(p.hx)||Math.abs(b.y-p.y)>r+p.r+Math.abs(p.hy))continue;
   const q=obstaclePoint(p,b.x,b.y),dx=b.x-q.x,dy=b.y-q.y,d2=dx*dx+dy*dy;
   if(d2<(r+p.r)**2){
    const d=Math.sqrt(d2),nx=d?dx/d:0,ny=d?dy/d:-1;
    b.x=q.x+nx*(r+p.r);b.y=q.y+ny*(r+p.r);
    const spin=p.spinRate||0,ux=(p.vx||0)-spin*(q.y-p.y),uy=(p.vy||0)+spin*(q.x-p.x);
    const rebound=p.kind===2?.97:p.kind===3?.54:p.kind===1?.76:.81;
    this.strike(b,nx,ny,rebound,'pin',ux,uy)
   }
  }
 }
 collect(a,b,i,j,ingredient){
  const s=this.s,k=orderOf(s);
  s.parts.push(ingredient.k);s.picked=true;
  const complete=missing(s).length===0,product=blendId(s.parts);
  const made=makeCup(product,(a.x+b.x)*.5,(a.y+b.y)*.5);
  s.p.splice(j,1);s.p.splice(i,1);s.receipt=s.clock+.69;
  if(ingredient.k<9)s.seen|=1<<ingredient.k;
  if(complete&&product!==k)throw new Error('Receita inconsistente');
  const receipt=complete?this.pay():{pay:0,tip:0};
  this.emit('merge',made,{mixed:true,serve:complete,fruit:ingredient.k,parts:s.parts.slice(),combo:1,...receipt,bounces:s.bounces})
 }
 combine(a,b,i,j){
  const s=this.s,k=a.k,m=a.m+b.m;
  let next=makeCup(k,(a.x*a.m+b.x*b.m)/m,(a.y*a.m+b.y*b.m)/m,(a.vx*a.m+b.vx*b.m)/m*.85,(a.vy*a.m+b.vy*b.m)/m*.85);
  next.age=0;next.spin=next.vx*.002;ripple(next,(a.vx-b.vx)*.86,(a.vy-b.vy)*.86);
  s.combo++;s.run=Math.max(s.combo,s.run);s.best=Math.max(s.combo,s.best);if(k<9)s.seen|=1<<k;
  s.p.splice(j,1);s.p.splice(i,1);
  const serve=!s.delivered&&k===orderOf(s)&&(!needBank(s)||((a.fired||b.fired)&&s.bounces>=needBank(s)));
  let receipt={pay:0,tip:0};
  if(serve){
   receipt=this.pay();s.receipt=s.clock+.53;
  }else{
   // A spare pair frees up space without changing flavour or paying another guest.
   next.fired=!!(a.fired||b.fired)&&(!needBank(s)||k===orderOf(s));this.confine(next);s.p.push(next);
  }
  this.emit('merge',next,{serve,combo:s.combo,...receipt,bounces:s.bounces});
 }
 step(){
  const s=this.s;
  if(s.started&&!s.won&&!s.lost){s.ticks++;s.weatherClock=islandClock(s,DT)}
  if(s.parked){s.travel+=DT;setMotions(s.pins,s.travel)}
  if(!s.shot){
   for(const b of s.p)if(b.wave)ripple(b);
   return;
  }
  s.clock+=DT;
  for(const b of s.p){
   b.prevX=b.vx;b.prevY=b.vy;
   b.age+=DT;
   b.spin+=(-208*b.lean-12*b.spin)*DT;b.lean=clamp(b.lean+b.spin*DT,-.12,.12);
   glide(b,s.windShot);this.confine(b);
  }
  // Three impulse passes. A mixed recipe can only absorb a missing fruit from a launch.
  for(let it=0;it<3;it++){
   let fused=false;
   outer:for(let i=0;i<s.p.length;i++)for(let j=i+1;j<s.p.length;j++){
    const a=s.p[i],b=s.p[j],dx=b.x-a.x,dy=b.y-a.y,rr=a.r+b.r;
    if(dx*dx+dy*dy>rr*rr)continue;
    const d=Math.hypot(dx,dy),nx=d?dx/d:1,ny=d?dy/d:0;
    const u=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny,m=1/a.m+1/b.m;
    const ingredient=s.activeMix&&!s.picked&&(a.fired||b.fired)?(a.fired?b:a):null;
    const ok=ingredient&&accepts(s,ingredient.k);
    if(u<-52){
     const fast=Math.abs(a.vx*nx+a.vy*ny)>=Math.abs(b.vx*nx+b.vy*ny);
     this.emit('glass',fast?a:b,{v:-u,nx:fast?nx:-nx,ny:fast?ny:-ny,other:fast?b:a,merge:s.activeMix?!!ok:a.k===b.k});
    }
    if(ok){
     if(s.bounces>=needBank(s)){this.collect(a,b,i,j,ingredient);fused=true;break outer}
     if(!s.blocked){s.blocked=true;this.emit('locked',ingredient)}
    }
    if(!s.activeMix&&a.k===b.k&&!s.won){
     const locked=a.k===orderOf(s)&&s.bounces<needBank(s);
     if(!locked){this.combine(a,b,i,j);fused=true;break outer}
     if(!s.blocked&&(a.fired||b.fired)){s.blocked=true;this.emit('locked',b)}
    }
    let c=(rr-d+.012)/m;
    a.x-=nx*c/a.m;a.y-=ny*c/a.m;b.x+=nx*c/b.m;b.y+=ny*c/b.m;
    if(u<0){
     const rebound=.69-.14*clamp(-u/1350,0,1);
     const impulse=-(1+rebound)*u/m;
     const tangent=clamp(((b.vy-a.vy)*nx-(b.vx-a.vx)*ny)/m*.105,-impulse*.12,impulse*.12);
     const ix=impulse*nx+tangent*ny,iy=impulse*ny-tangent*nx;
     a.vx-=ix/a.m;a.vy-=iy/a.m;b.vx+=ix/b.m;b.vy+=iy/b.m;
     a.spin-=ix*.00245/a.m;b.spin+=ix*.00245/b.m;
    }
    this.confine(a);this.confine(b);
   }
   if(fused)s.rest=0;
  }
  for(const b of s.p)ripple(b,(b.prevX??b.vx)-b.vx,(b.prevY??b.vy)-b.vy);
  if(!s.p.some(b=>Math.abs(b.vx)+Math.abs(b.vy)>5||b.age<.26))s.rest+=DT;else s.rest=0;
  if(s.activeMix){
   // No unrelated drink is consumed. A missed throw can't leave a cup on a live rail.
   if(s.picked?s.clock<s.receipt:(s.rest<=.105&&s.clock<3.25))return;
   s.misses=s.picked?0:s.misses+1;
   if(!s.picked){
    const stray=s.p.find(b=>b.fired);if(stray)this.emit('return',stray)
   }
   if(s.delivered)this.advance();
   else{
    const fresh=mixedLayout(s).p;
    for(const cup of fresh){
     const old=s.p.find(b=>b.k===cup.k&&!b.fired);
     if(old&&Math.hypot(cup.x-old.x,cup.y-old.y)>3)
      this.emit('replace',cup,{x:old.x,y:old.y})
    }
    s.p=fresh;
   }
   s.shot=false;s.activeMix=false;if(!s.delivered)this.refill();
   this.emit('settle',s);return
  }
  if((s.rest>.105||s.clock>4.5)&&s.clock>=s.receipt){
   // Return a missed bank shot so it cannot form a wall in front of the sling.
   s.misses=s.delivered?0:s.misses+1;
   if(!s.delivered&&needBank(s)){
    const stray=s.p.find(b=>b.fired);
    if(stray){s.p.splice(s.p.indexOf(stray),1);this.emit('return',stray)}
   }
   for(let b of s.p){b.vx=0;b.vy=0;b.lean=b.spin=0;b.age=1;b.entering=false;this.confine(b)}
   for(const b of s.p)delete b.fired;
   s.shot=false;
   if(s.delivered)this.advance();
   else{this.refill();s.lost=s.p.length>=22}
   this.emit('settle',s);
  }
 }
}
