const palette=[['#ffe481','#ffba43',tx('amarela','yellow','amarilla')],['#a9efee','#4ed3cf',tx('turquesa','turquoise','turquesa')],['#ffb8b0','#ff808a',tx('rosa','pink','rosa')],['#d6c1ff','#b297fa',tx('lilás','purple','lila')],['#d8f69a','#9ad650',tx('verde','green','verde')],['#9ddcff','#64acfa',tx('azul','blue','azul')],['#ffcb90','#fb9248',tx('laranja','orange','naranja')]];
const tuft=['M3 28Q6 17 1 9Q10 11 13 21Q12 7 22 2Q19 12 20 18Q24 11 33 12Q25 20 25 28Z','M4 21Q6 8 16 9Q16 19 4 21M15 27Q16 10 32 7Q32 23 15 27','M3 14Q11 8 17 15Q25 8 32 14Q25 12 17 22Q12 12 3 14','M16 4L26 16L16 28L6 16Z','M4 17Q11 4 16 17Q22 4 31 17Q29 29 16 24Q6 29 4 17','M2 18Q8 7 16 15Q22 22 32 11L31 18Q23 26 15 20Q7 15 2 21Z','M16 0L21 10L32 12L24 20L25 31L16 26L5 31L8 20L0 12L11 10Z'];
const dots=svg('0 0 32 20','<g fill="currentColor"><circle cx="4" cy="10" r="3"/><circle cx="15" cy="5" r="3.8"/><circle cx="25" cy="15" r="2.9"/></g>','specks');
const distance=(a,b,n)=>Math.abs(a%n-b%n)+Math.abs(Math.floor(a/n)-Math.floor(b/n));
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
function openSound(){
 const c=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'playback'});
 const hi=c.createBiquadFilter(),lo=c.createBiquadFilter(),limit=c.createDynamicsCompressor(),out=c.createGain();
 hi.type='highpass';hi.frequency.value=110;lo.type='lowpass';lo.frequency.value=4800;lo.Q.value=.5;
 limit.threshold.value=-14;limit.ratio.value=12;limit.attack.value=.003;limit.release.value=.16;limit.knee.value=8;
 out.gain.value=.9;hi.connect(lo);lo.connect(limit);limit.connect(out);out.connect(c.destination);
 c.bus=hi;return c
}
document.addEventListener('visibilitychange',()=>{if(ctx&&document.hidden)ctx.suspend?.()});
function fx(s){
 if(!state.sound)return;
 try{
  ctx=ctx||openSound();if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  const popSound=(hz,end,delay,len,amp,type='sine')=>{
   const t=ctx.currentTime+delay,o=ctx.createOscillator(),gain=ctx.createGain();o.type=type;o.connect(gain);gain.connect(ctx.bus);o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+len*.75);gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(amp,t+.008);gain.gain.exponentialRampToValueAtTime(.0001,t+len);o.start(t);o.stop(t+len+.008)
  };
  if(s==='tap')popSound(520,330,0,.085,.12);
  if(s==='throw')popSound(300,640,0,.2,.07);
  if(s==='bounce'){popSound(230,150,0,.09,.09);popSound(210,140,.2,.07,.045)}
  if(s==='dog'){popSound(320,700,0,.15,.08,'triangle');popSound(400,840,.1,.14,.075,'triangle')}
  if(s==='crunch')for(let i=0;i<5;i++)popSound(340+Math.random()*260,90+Math.random()*85,.16+i*.056,.04,.032,'triangle');
  if(s==='suds'||s==='rinse')for(let i=0;i<(s==='suds'?5:12);i++){
   const f=460+Math.random()*460;popSound(f,f*(s==='suds'?1.56:.61),i*.045,.074,.024)
  }
  if(s==='error')popSound(210,99,0,.21,.11,'triangle');
  if(s==='place'){popSound(320,750,0,.16,.13);popSound(1080,1130,.065,.18,.035)}
  if(s==='wow'){popSound(620,790,.08,.15,.08);popSound(940,1390,.18,.24,.07)}
  if(s==='win')[523.25,659.25,783.99,1046.5].forEach((f,j)=>{popSound(f,f*1.004,.11*j,j===3?.62:.34,.052,'triangle');popSound(f/2,f/2,.11*j,.3,.02)})
 }catch(e){}
}
document.querySelector('h1').innerHTML=logotype();
$('help').innerHTML=menuIcon;
$('undo').innerHTML=icon('undo')+tx('Desfazer','Undo','Deshacer');
$('hint').innerHTML=icon('bulb')+tx('Dica','Hint','Ayuda');
$('place').innerHTML=bone+tx('Osso','Bone','Hueso');
$('mark').innerHTML=icon('X')+tx('Riscar','Mark','Tachar');
function sound(){ $('sound').innerHTML=icon(state.sound?'sound':'mute');$('sound').setAttribute('aria-pressed',String(state.sound));$('sound').setAttribute('aria-label',state.sound?tx('Desligar som','Turn sound off','Apagar el sonido'):tx('Ligar som','Turn sound on','Activar el sonido')) }
sound();$('sound').onclick=()=>{state.sound=!state.sound;sound();fx('tap');saved();GameMusic.sync()};
function setMode(v){mode=v;for(const k of ['place','mark'])$(k).setAttribute('aria-pressed',String(v===k))}
function tip(s,problem=false){
 const panel=$('tip');
 panel.classList.toggle('alert',problem);panel.innerHTML=paw+'<span>'+s+'</span>';
 if(problem&&!panel.hidden)offerCoach()
}
function offerCoach(){
 if(!coachEnabled()||noHearts()||won)return;
 const back=document.createElement('button');back.id='guideBack';back.textContent=tx('Guia','Guide','Guía');back.onclick=showCoachMove;
 $('tip').append(back)
}

function tipDefault(){
 if(won)return tip(trick()?tx('<strong>Caso resolvido!</strong> Você descobriu quem mentiu.','<strong>Case closed!</strong> You found out who lied.','<strong>¡Caso resuelto!</strong> Descubriste quién mintió.'):tx('<strong>Você conseguiu!</strong> Todos os cães estão felizes.','<strong>You did it!</strong> All the dogs are happy.','<strong>¡Lo lograste!</strong> Todos los perros están felices.'));
 if(picking)return tip(tx('Toque no cão que você acha que <strong>mudou a distância</strong> em um passo.','Tap the dog you think <strong>changed the distance</strong> by one step.','Toca al perro que crees que <strong>cambió la distancia</strong> en un paso.'));
 if(mode==='mark')return tip(tx('Risque as casas descartadas. <strong>Toque de novo</strong> para apagar o X.','Mark the tiles you ruled out. <strong>Tap again</strong> to erase the X.','Tacha las casillas descartadas. <strong>Toca otra vez</strong> para borrar la X.'));
 if(trick()){
  if(suspect<0)return tip(tx('<strong>Um cão mentiu por um passo.</strong> Descubra quem foi e toque em Acusar.','<strong>One dog lied by one step.</strong> Find out who and tap Accuse.','<strong>Un perro mintió por un paso.</strong> Descubre quién fue y toca Acusar.'));
  if(bones.length===board.bones.length)return tip(tx('Revise a acusação e os ossos. <strong>Só um cão</strong> pode errar por um passo.','Check the accusation and the bones. <strong>Only one dog</strong> can be off by a step.','Revisa la acusación y los huesos. <strong>Solo un perro</strong> puede fallar por un paso.'),true);
  return tip(tx('Você acusou <strong>{0}</strong>. A distância dele deve ser um passo maior ou menor que o número.','You accused <strong>{0}</strong>. The real distance must be one step more or less than the number.','Acusaste a <strong>{0}</strong>. Su distancia debe ser un paso mayor o menor que el número.',nameAt(suspect)));
 }
 if(ordinary()){
  if(!state.pos&&!bones.length)return tip(tx('<strong>Um osso por cor.</strong> Toque no cachorro com o número 2 para ver a pista.','<strong>One bone per color.</strong> Tap the dog with the number 2 to see its clue.','<strong>Un hueso por color.</strong> Toca al perro con el número 2 para ver la pista.'));
  if(!state.pos&&bones.length===1)return tip(bones.includes(4)?tx('Agora toque na <strong>Mel</strong>. Ela sentiu um osso a apenas um passo.','Now tap <strong>Mel</strong>. She smelled a bone just one step away.','Ahora toca a <strong>Mel</strong>. Olió un hueso a solo un paso.'):tx('O osso amarelo fica a <strong>dois passos</strong> do Pingo. Conte sem usar a diagonal.','The yellow bone is <strong>two steps</strong> from Pingo. Count without going diagonally.','El hueso amarillo está a <strong>dos pasos</strong> de Pingo. Cuenta sin usar la diagonal.'));
  if(state.pos===1&&!bones.length)return tip(tx('As cores mudaram de lugar! Conte os passos <strong>sem andar na diagonal.</strong>','The colors have moved! Count the steps <strong>without going diagonally.</strong>','¡Los colores cambiaron de lugar! Cuenta los pasos <strong>sin ir en diagonal.</strong>'));
  if(state.pos===2&&!bones.length)return tip(tx('<strong>Olhe as pistas juntas.</strong> Dois cães podem sentir o mesmo osso.','<strong>Look at the clues together.</strong> Two dogs can smell the same bone.','<strong>Mira las pistas juntas.</strong> Dos perros pueden oler el mismo hueso.'));
 }
 if(bones.length===board.bones.length)return tip(tx('Um cão ainda precisa de ajuda. <strong>Toque nele</strong> e mude um osso de lugar.','One dog still needs help. <strong>Tap it</strong> and move a bone.','Un perro todavía necesita ayuda. <strong>Tócalo</strong> y cambia un hueso de lugar.'),true);
 tip(tx('<strong>Um osso por cor.</strong> Cada número indica quantos passos faltam até o osso mais próximo.','<strong>One bone per color.</strong> Each number shows how many steps to the nearest bone.','<strong>Un hueso por color.</strong> Cada número indica cuántos pasos hay hasta el hueso más cercano.'))
}
const dogIndex=i=>board.dogs.findIndex(([d])=>d===i);
const nameAt=i=>pups[cast[dogIndex(i)]];
const dist=(a,b)=>distance(a,b,board.n);
const delta=([d,r])=>Math.min(...bones.map(b=>dist(b,d)))-r;
const ok=dog=>dog[0]===suspect?Math.abs(delta(dog))===1:delta(dog)===0;
const solved=()=>bones.length===board.bones.length&&(!trick()||suspect!==-1)&&board.dogs.every(ok);
const steps=r=>r===1?tx('1 passo','1 step','1 paso'):r+tx(' passos',' steps',' pasos');
const where=i=>tx('Linha {0}, coluna {1}','Row {0}, column {1}','Fila {0}, columna {1}',Math.floor(i/board.n)+1,i%board.n+1);
function start(level,restore=false,type='story'){
 clearTimeout(winTimer);if(pop.open)pop.close();kind=type;day=today();
 if(ordinary())state.pos=Math.max(0,Math.min(level,campaign-1,state.clear));
 state.active=kind;board=showTime(kind,day);cast=lineup();focus=hint=suspect=-1;picking=false;
 puzzleId=ordinary()?state.pos:daily()?day:'practice';won=false;bones=[];marks=[];hist=[];moving=0;
 const p=ordinary()&&state.pos===state.clear&&state.frontier?.id===puzzleId?state.frontier:state.slots[kind];
 if(restore&&p?.id===puzzleId){
  const valid=i=>Number.isInteger(i)&&board.regions[i]>=0;
  if(Array.isArray(p.bones)&&p.bones.every(valid)&&Array.isArray(p.marks)&&p.marks.every(valid)&&new Set(p.bones.map(i=>board.regions[i])).size===p.bones.length){
   bones=[...p.bones];marks=[...p.marks];moving=p.moving||0;
   if(trick()&&dogIndex(p.suspect)>=0)suspect=p.suspect;
   if(Array.isArray(p.history)){
    hist=p.history.slice(-120).filter(h=>h&&Array.isArray(h.bones)&&Array.isArray(h.marks)&&h.bones.every(valid)&&h.marks.every(valid)&&Number.isInteger(h.moving)&&(h.suspect===-1||trick()&&dogIndex(h.suspect)>=0));
    if(dogIndex(p.focus)>=0)focus=p.focus
   }
  }
 }
 resetCoach();startHearts();grid.style.setProperty('--n',board.n);grid.classList.toggle('large',board.n>5);grid.replaceChildren();setMode('place');syncBar();
 cells=board.regions.map((c,i)=>{
  const b=document.createElement('button');b.className='tile '+(c===-1?'dog':'garden');b.dataset.idx=i;
  if(c===-1){
   const idx=dogIndex(i),r=board.dogs[idx][1];b.style.setProperty('--delay',(-idx*.57)+'s');b.innerHTML=puppy(cast[idx])+'<span class="num">'+r+'</span>'
  }else{
   b.style.setProperty('--light',palette[c][0]);b.style.setProperty('--color',palette[c][1]);
   b.innerHTML=dots+svg('0 0 34 32','<path fill="currentColor" d="'+tuft[c]+'"/>','tuft')
  }
  b.onclick=()=>touch(i);
  b.oncontextmenu=e=>{e.preventDefault();if(c>=0)touch(i,'mark')};
  grid.append(b);return b
 });render();tipDefault();persist();if(noHearts())endAttempt()
}

function persist(){
 const keep=!trained()&&hurtKeys.length>=3;
 const snapshot=won?null:{id:puzzleId,bones:[...bones],marks:[...marks],moving,suspect,...(keep?{history:hist.slice(-120),focus}:{})};
 state.slots[kind]=snapshot;
 if(ordinary()&&state.pos===state.clear&&!won)state.frontier=JSON.parse(JSON.stringify(snapshot));
 saved()
}
function render(){
 const clue=board.dogs[dogIndex(focus)];centerButton();grid.classList.toggle('accusing',picking);
 $('meter').innerHTML=bone+'<span>'+bones.length+' / '+board.bones.length+'</span>';$('meter').setAttribute('aria-label',tx('{0} de {1} ossos','{0} of {1} bones','{0} de {1} huesos',bones.length,board.bones.length));
 $('undo').disabled=!hist.length||won;
 cells.forEach((b,i)=>{
  const c=board.regions[i];b.classList.toggle('hinted',i===hint);
  if(c<0){
   const dog=board.dogs[dogIndex(i)],happy=ok(dog);
   b.classList.toggle('suspect',i===suspect);b.classList.toggle('selected',focus===i);b.classList.toggle('happy',happy);
   b.setAttribute('aria-label',nameAt(i)+(i===suspect?tx(', suspeito',', suspect',', sospechoso'):'')+', '+steps(dog[1])+(happy?tx(', pista atendida',', clue solved',', pista cumplida'):'')+', '+where(i));b.setAttribute('aria-pressed',String(focus===i));return
  }
  const yes=bones.includes(i),no=marks.includes(i),diff=clue?dist(focus,i)-clue[1]:Infinity,range=clue&&focus===suspect?(Math.abs(diff)===1?0:diff===0?1:diff):diff;
  let counter=b.querySelector('.stepCount');
  const show=clue&&!no&&!picking&&!trick();
  if(!show)counter?.remove();
  else{
   if(!counter){counter=document.createElement('small');counter.className='stepCount';b.append(counter)}
   counter.textContent=dist(focus,i)
  }
  const tag=yes?'bone':no?'cross':range<0?'no':range===0?'trail':'';
  b.classList.toggle('focused',range===0);
  b.classList.toggle('tooClose',range<0);
  b.classList.toggle('filled',!yes&&bones.some(x=>board.regions[x]===c)&&!show);
  b.setAttribute('aria-label',where(i)+', '+palette[c][2]+(yes?tx(', osso',', bone',', hueso'):no?tx(', riscada',', marked',', tachada'):'')+(show?tx(', {0} de {1}',', {0} from {1}',', {0} de {1}',steps(dist(focus,i)),nameAt(focus)):'')+(range===0?tx(', na distância indicada',', at the right distance',', a la distancia indicada'):range<0?tx(', perto demais',', too close',', demasiado cerca'):''));
  if(tag===b.dataset.drawn)return;b.dataset.drawn=tag;b.querySelectorAll('.bone,.trail,.cross').forEach(el=>el.remove());
  if(yes)b.insertAdjacentHTML('beforeend',bone);
  else if(no)b.insertAdjacentHTML('beforeend',icon('X').replace('class=""','class="cross"'));
  else if(range<=0)b.insertAdjacentHTML('beforeend',range<0?icon('close').replace('class=""','class="trail"'):paw.replace('class="paw"','class="trail"'))
 });
 renderCoach()
}
function bounce(i,bad=false){
 if(reduce||!cells[i]?.animate)return;
 cells[i].animate((bad?['0px','-5px','6px','-4px','4px','0px']:['0px','-7px','0px','-3px','0px']).map(v=>({transform:(bad?'translateX(':'translateY(')+v+')'})),{duration:330,easing:'ease-out'})
}

function select(d){
 coachReveal=false;focus=focus===d?-1:d;hint=-1;render();fx('dog');bounce(d);
 if(focus<0)return tipDefault();
 const r=board.dogs[dogIndex(d)][1];
 if(ordinary()&&!state.pos&&d===0&&!bones.includes(4)&&!marks.includes(4))return tip(tx('Pingo sente o osso a <strong>2 passos</strong>. Qual casa amarela tem a patinha e o 2?','Pingo smells the bone <strong>2 steps</strong> away. Which yellow tile has the paw and the 2?','Pingo huele el hueso a <strong>2 pasos</strong>. ¿Qué casilla amarilla tiene la patita y el 2?'));
 if(ordinary()&&!state.pos&&d===2&&!bones.includes(5))return tip(tx('Mel sente o osso a <strong>1 passo</strong>. A casa à esquerda fica perto demais do Pingo.','Mel smells the bone <strong>1 step</strong> away. The tile on the left is too close to Pingo.','Mel huele el hueso a <strong>1 paso</strong>. La casilla de la izquierda queda demasiado cerca de Pingo.'));
 if(trick()&&d===suspect)return tip(tx('Se <strong>{0}</strong> mentiu, o osso está a ','If <strong>{0}</strong> lied, the bone distance is ','Si <strong>{0}</strong> mintió, el hueso está a ',nameAt(d))+(r===1?tx('2 passos','2 steps','2 pasos'):(r-1)+tx(' ou ',' or ',' o ')+(r+1)+tx(' passos',' steps',' pasos'))+tx('. Veja as bordas brancas.','. Look at the white borders.','. Mira los bordes blancos.'));
 if(trick())return tip(tx('<strong>{0}</strong> diz que são {1}. Se for mentira, a distância muda em um passo.','<strong>{0}</strong> says {1}. If that is a lie, the distance is off by one step.','<strong>{0}</strong> dice que son {1}. Si es mentira, la distancia cambia en un paso.',nameAt(d),steps(r)));
 tip(tx('<strong>{0}</strong> sente o osso mais próximo a <strong>{1}</strong>. Os números pequenos mostram a distância.','<strong>{0}</strong> smells the nearest bone <strong>{1}</strong> away. The small numbers show the distance.','<strong>{0}</strong> huele el hueso más cercano a <strong>{1}</strong>. Los números pequeños muestran la distancia.',nameAt(d),steps(r)))
}
function remember(){
 hist.push({bones:[...bones],marks:[...marks],moving,suspect});if(hist.length>120)hist.shift()
}
function accuse(d){
 if(won||noHearts())return;
 remember();picking=false;hint=-1;focus=-1;suspect=suspect===d?-1:d;fx('dog');setMode('place');render();tipDefault();bounce(d);
 if(solved())return finish();checkComplete();persist()
}
$('middle').onclick=()=>{
 if(won)return;
 if(!trick())return openYard();
 picking=!picking;focus=hint=-1;setMode('place');fx('tap');render();tipDefault()
};
function touch(i,tool=mode){
 if(won||noHearts())return;
 const c=board.regions[i];if(picking)return c<0?accuse(i):tipDefault();if(c<0)return select(i);
 const old=board.dogs.map(ok);hint=-1;lastGood=-1;coachReveal=false;
 if(tool==='place'&&!bones.includes(i)&&!marks.includes(i)){
  const near=board.dogs.filter(([d,r])=>dist(i,d)<r);
  if((!trick()&&near.length)||near.length>1||near.some(([d,r])=>dist(i,d)<r-1)){
   focus=near[0][0];render();fx('error');bounce(i,true);bounce(focus);
   const text=trick()?(near.length>1?tx('Dois cães estariam mentindo. Só um pode mentir.','Two dogs would be lying. Only one can lie.','Dos perros estarían mintiendo. Solo uno puede mentir.'):tx('Até quem mentiu só erra por um passo.','Even the liar is only off by one step.','Hasta el mentiroso solo falla por un paso.')):tx('Perto demais! {0} fica a {1}. A pista pede {2}.','Too close! {0} is {1} away. The clue says {2}.','¡Demasiado cerca! {0} está a {1}. La pista pide {2}.',nameAt(focus),steps(dist(i,focus)),steps(near[0][1]));
   if(loseHeart('n'+i,text))return;
   if(trick())return tip(near.length>1?tx('Este osso faria <strong>dois ou mais cães</strong> mentirem. Só um pode mentir.','This bone would make <strong>two or more dogs</strong> liars. Only one can lie.','Este hueso haría mentir a <strong>dos o más perros</strong>. Solo uno puede mentir.'):tx('Até quem mentiu errou por <strong>um passo só.</strong> Esta casa fica perto demais.','Even the liar is off by <strong>just one step.</strong> This tile is too close.','Hasta el mentiroso falló por <strong>un solo paso.</strong> Esta casilla queda demasiado cerca.'),true);
   return tip(tx('<strong>Perto demais!</strong> {0} está a {1} daqui. A pista pede {2}.','<strong>Too close!</strong> {0} is {1} from here. The clue says {2}.','<strong>¡Demasiado cerca!</strong> {0} está a {1} de aquí. La pista pide {2}.',nameAt(focus),steps(dist(i,focus)),steps(near[0][1])),true)
  }
 }
 remember();
 if(marks.includes(i)){marks=marks.filter(x=>x!==i);fx('tap')}
 else if(bones.includes(i)){bones=bones.filter(x=>x!==i);fx('tap')}
 else if(tool==='mark'){marks.push(i);fx('tap')}
 else{bones=bones.filter(x=>board.regions[x]!==c);bones.push(i);moving++;if(board.bones.includes(i))lastGood=i;fx('place')}
 focus=-1;render();tipDefault();
 const fresh=board.dogs.filter((dog,j)=>!old[j]&&ok(dog));
 fresh.forEach(([d])=>bounce(d));
 if(fresh.length>1&&!trick()){fx('wow');tip(tx('<strong>{0} pistas de uma vez!</strong> Os cães sentiram o mesmo osso.','<strong>{0} clues at once!</strong> The dogs smelled the same bone.','<strong>¡{0} pistas de una vez!</strong> Los perros olieron el mismo hueso.',fresh.length))}
 if(solved())return finish();checkComplete();persist();
}
function clueHint(){
 if(won||noHearts())return;picking=false;fx('dog');focus=-1;hint=-1;setMode('place');
 const point=(i,t)=>{hint=i;render();tip(t);bounce(i)};
 const wrong=bones.find(x=>!board.bones.includes(x));
 if(wrong!==undefined)return point(wrong,tx('Este osso impede que todas as pistas combinem. <strong>Retire-o</strong> e tente outra casa.','This bone keeps the clues from matching. <strong>Remove it</strong> and try another tile.','Este hueso impide que las pistas coincidan. <strong>Quítalo</strong> y prueba otra casilla.'));
 const crossed=marks.find(x=>board.bones.includes(x));
 if(crossed!==undefined)return point(crossed,tx('Esta casa foi riscada cedo demais. Toque no <strong>X</strong> do tabuleiro para apagá-lo.','This tile was marked too soon. Tap the <strong>X</strong> on the board to erase it.','Esta casilla se tachó demasiado pronto. Toca la <strong>X</strong> del tablero para borrarla.'));
 if(trick()){
  if(suspect!==board.liar){
   const liar=board.liar,r=board.dogs[dogIndex(liar)][1];
   return point(liar,tx('Toque em <strong>Acusar</strong> e marque {0}. A pista indica {1}, mas o osso fica a {2}.','Tap <strong>Accuse</strong> and pick {0}. The clue says {1}, but the bone is {2} away.','Toca <strong>Acusar</strong> y marca a {0}. La pista dice {1}, pero el hueso está a {2}.',nameAt(liar),r,steps(Math.min(...board.bones.map(b=>dist(b,liar))))))
  }
  const b=board.bones.find(x=>!bones.includes(x));
  if(b!==undefined)return point(b,tx('Com <strong>{0}</strong> como suspeito, o osso da área {1} fica aqui.','With <strong>{0}</strong> as the suspect, the bone for the {1} area goes here.','Con <strong>{0}</strong> como sospechoso, el hueso del área {1} va aquí.',nameAt(suspect),palette[board.regions[b]][2]));
  return
 }
 const opts=board.bones.map((_,k)=>board.regions.map((r,i)=>r===k?i:-1).filter(i=>i>=0&&board.dogs.every(([d,r])=>dist(i,d)>=r)));
 for(let j=0;j<cells.length;j++){
  const k=opts.findIndex(arr=>arr.length===1&&!bones.includes(arr[0]));
  if(k>=0)return point(opts[k][0],j===0?tx('As outras casas da área {0} ficam perto demais de algum cão. <strong>Só esta sobra.</strong>','The other tiles in the {0} area are too close to a dog. <strong>Only this one is left.</strong>','Las otras casillas del área {0} quedan demasiado cerca de algún perro. <strong>Solo queda esta.</strong>',palette[k][2]):tx('Cruzando as pistas, só esta casa funciona na área <strong>{0}</strong>.','Putting the clues together, only this tile works in the <strong>{0}</strong> area.','Cruzando las pistas, solo esta casilla sirve en el área <strong>{0}</strong>.',palette[k][2]));
  let changed=false;
  for(const [d,r] of board.dogs){
   const groups=opts.filter(g=>g.some(i=>dist(i,d)===r));
   if(groups.length!==1)continue;
   const group=groups[0],num=opts.indexOf(group),next=group.filter(i=>dist(i,d)===r);
   if(next.length>=group.length)continue;
   if(next.length===1&&!bones.includes(next[0])){
    focus=d;return point(next[0],tx('{0} precisa de um osso a <strong>{1}</strong>. Só esta casa respeita as outras pistas.','{0} needs a bone <strong>{1}</strong> away. Only this tile fits the other clues.','{0} necesita un hueso a <strong>{1}</strong>. Solo esta casilla respeta las otras pistas.',nameAt(d),steps(r)))
   }
   opts[num]=next;changed=true
  }
  if(!changed)break
 }
 const target=board.bones.find(i=>!bones.includes(i));if(target!==undefined)point(target,tx('Tente colocar o próximo osso <strong>nesta casa.</strong>','Try placing the next bone <strong>on this tile.</strong>','Intenta poner el próximo hueso <strong>en esta casilla.</strong>'))
}

function undo(){if(won||noHearts()||!hist.length)return;lastGood=-1;({bones,marks,moving,suspect}=hist.pop());picking=false;focus=hint=-1;fx('tap');render();tipDefault();persist()}
for(const tool of ['place','mark'])$(tool).onclick=()=>{if(won)return;fx('tap');picking=false;focus=hint=-1;setMode(tool);render();tipDefault()};
$('hint').onclick=()=>{if(!won){if(hint>=0)boostMenu();else clueHint()}};$('undo').onclick=undo;
function dialog(title,html,cls=''){
 if(pop.open)pop.close();
 const blocking=cls==='win'||cls==='lost';
 pop.className=cls;pop.innerHTML=(blocking?'':'<button class="close" id="close" aria-label="Fechar">'+icon('close')+'</button>')+'<h2 id="title">'+title+'</h2>'+html;
 if(!blocking)$('close').onclick=dismiss;pop.showModal();pop.scrollTop=0
}
pop.oncancel=e=>{e.preventDefault();dismiss()};
pop.onclick=e=>{if(e.target===pop){const r=pop.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)dismiss()}};
function celebrate(){
 if(reduce)return;
 for(let j=0;j<34;j++){
  const a=Math.random()*Math.PI*2,r=90+Math.random()*240;
  const conf=document.createElement('i');conf.style.cssText='position:fixed;left:50%;top:43%;z-index:10;pointer-events:none;border-radius:4px;width:10px;height:16px;background:'+palette[j%6][1];
  document.body.appendChild(conf);
  if(!conf.animate){conf.remove();continue}
  const anim=conf.animate([{transform:'scale(0)'},{transform:'translate('+Math.cos(a)*r+'px,'+(Math.sin(a)*r-30)+'px) rotate('+j*10+'deg)',opacity:1,offset:.5},{transform:'translate('+Math.cos(a)*r*1.5+'px,'+(Math.sin(a)*r+200)+'px) rotate('+j*22+'deg)',opacity:0}],{duration:950+Math.random()*220,easing:'ease-out'});anim.onfinish=()=>conf.remove()
 }
}
