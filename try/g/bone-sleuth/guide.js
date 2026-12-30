'use strict';
// This miniature is separate from the current puzzle, including all saved notes.
const lessons=[
 [tx('Um osso por cor','One bone per color','Un hueso por color'),tx('Aqui há duas cores. Precisamos de <b>um osso no amarelo</b> e <b>um no turquesa</b>.','There are two colors here. We need <b>one bone on yellow</b> and <b>one on turquoise</b>.','Aquí hay dos colores. Necesitamos <b>un hueso en el amarillo</b> y <b>uno en el turquesa</b>.'),tx('Toque no Pingo, o cão com o 2.','Tap Pingo, the dog with the 2.','Toca a Pingo, el perro con el 2.'),0],
 [tx('O que significa o 2?','What does the 2 mean?','¿Qué significa el 2?'),tx('O osso mais próximo fica a <b>2 passos</b> do Pingo. Comece a contar na casa ao lado. Não vale andar na diagonal.','The nearest bone is <b>2 steps</b> from Pingo. Start counting on the next tile. No diagonal moves.','El hueso más cercano está a <b>2 pasos</b> de Pingo. Empieza a contar en la casilla de al lado. No vale ir en diagonal.'),tx('Toque no 1 à direita para contar o primeiro passo.','Tap the 1 on the right to count the first step.','Toca el 1 a la derecha para contar el primer paso.'),1],
 [tx('Só falta um passo','Just one more step','Solo falta un paso'),tx('As casas com X ficam a só 1 passo. <b>É perto demais!</b> Desça uma casa para chegar a 2 passos.','The tiles with an X are only 1 step away. <b>Too close!</b> Go down one tile to reach 2 steps.','Las casillas con X están a solo 1 paso. <b>¡Demasiado cerca!</b> Baja una casilla para llegar a 2 pasos.'),tx('Toque no 2 amarelo para pôr o osso.','Tap the yellow 2 to place the bone.','Toca el 2 amarillo para poner el hueso.'),4],
 [tx('Acertou o amarelo!','Yellow is right!','¡Acertaste el amarillo!'),tx('Pingo ficou feliz. Agora falta <b>um osso na área turquesa</b>. Vamos ler a outra pista.','Pingo is happy. Now we need <b>one bone in the turquoise area</b>. Let us read the other clue.','Pingo está feliz. Ahora falta <b>un hueso en el área turquesa</b>. Leamos la otra pista.'),tx('Toque na Mel, a cadelinha com o 1.','Tap Mel, the puppy with the 1.','Toca a Mel, la perrita con el 1.'),2],
 [tx('A pista da Mel','Mel\'s clue','La pista de Mel'),tx('O osso mais próximo dela precisa ficar a <b>1 passo</b>. À esquerda já é amarelo. Abaixo é turquesa.','Her nearest bone must be <b>1 step</b> away. The left tile is yellow. The one below is turquoise.','Su hueso más cercano debe estar a <b>1 paso</b>. A la izquierda ya es amarillo. Abajo es turquesa.'),tx('Toque na casa logo abaixo da Mel.','Tap the tile right below Mel.','Toca la casilla justo debajo de Mel.'),5],
 [tx('Você conseguiu!','You did it!','¡Lo lograste!'),tx('Um osso de cada cor. <b>Pingo está a 2 passos</b> do osso amarelo e <b>Mel a 1</b> do turquesa.','One bone of each color. <b>Pingo is 2 steps</b> from the yellow bone and <b>Mel is 1</b> from the turquoise one.','Un hueso de cada color. <b>Pingo está a 2 pasos</b> del hueso amarillo y <b>Mel a 1</b> del turquesa.'),tx('Na partida, toque em um cão para ver as distâncias.','While playing, tap a dog to see the distances.','En la partida, toca a un perro para ver las distancias.'),-1]
];
let lesson=0;
function tutorial(){
 if(won)return;
 lesson=0;state.taught=1;saved();
 dialog(tx('Um osso por cor','One bone per color','Un hueso por color'),'<div class="lessonDots"></div><div class="example" aria-label="'+tx('Tabuleiro de treino','Practice board','Tablero de práctica')+'"></div><div class="explain" aria-live="polite"><p id="why"></p><div id="ask"></div></div><div class="lessonNav">'+btn('previousStep',tx('Voltar','Back','Atrás'),'alt')+btn('stopGuide',tx('Pular tutorial','Skip tutorial','Saltar tutorial'),'alt')+'</div>','tutor');
 const example=pop.querySelector('.example');
 for(let i=0;i<9;i++){
  const b=document.createElement('button'),color=levels[0].regions[i];
  b.className='tile '+(color<0?'dog':'garden');
  if(color<0)b.innerHTML=puppy(i===0?0:1)+'<span class="num">'+(i===0?2:1)+'</span>';
  else{
   b.style.setProperty('--color',palette[color][1]);b.style.setProperty('--light',palette[color][0]);
   b.innerHTML=dots+svg('0 0 34 32','<path fill="currentColor" d="'+tuft[color]+'"/>','tuft')
  }
  b.insertAdjacentHTML('beforeend','<span class="lessonIcon"></span>');
  b.onclick=()=>lessonTap(i);example.append(b)
 }
 $('stopGuide').onclick=()=>{fx('tap');pop.close()};
 showLesson()
}
function showLesson(){
 const [title,why,ask,target]=lessons[lesson];
 $('title').textContent=title;$('why').innerHTML=why;$('ask').textContent=ask;
 $('ask').className='';
 pop.querySelector('.lessonDots').innerHTML=lessons.map((_,j)=>'<i class="'+(j<=lesson?'pass':'')+'"></i>').join('');
 const skip=$('stopGuide');skip.className=target<0?'next':'alt';
 skip.textContent=target>=0?tx('Pular tutorial','Skip tutorial','Saltar tutorial'):ordinary()&&state.pos===0&&!bones.length?tx('Jogar a fase 1','Play level 1','Jugar el nivel 1'):tx('Voltar à partida','Back to the game','Volver a la partida');
 $('previousStep').textContent=lesson===5?tx('Rever','Review','Repasar'):tx('Voltar','Back','Atrás');
 $('previousStep').onclick=()=>{lesson=lesson===5?0:Math.max(0,lesson-1);fx('tap');showLesson()};
 $('previousStep').disabled=!lesson;
 const boardEl=pop.querySelector('.example');
 boardEl.querySelector('.route')?.remove();
 const draw=(path,head)=>svg('0 0 300 300','<path d="'+path+'" fill="none" stroke="#fffef1" stroke-width="11" stroke-linecap="round"/><path d="'+path+'" stroke="#16655d" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 10"/><path d="'+head+'" stroke="#fffef1" stroke-width="2" stroke-linejoin="round" fill="#16655d"/>','route');
 if(lesson===1)boardEl.insertAdjacentHTML('beforeend',draw('M87 48 H118','M109 35L129 48L109 61Z'));
 if(lesson===2)boardEl.insertAdjacentHTML('beforeend',draw('M87 48 H119 M149 78 V118','M136 108L149 130L162 108Z'));
 if(lesson===4)boardEl.insertAdjacentHTML('beforeend',draw('M249 83V117','M236 107L249 129L262 107Z'));
 const tiles=boardEl.querySelectorAll('button');
 tiles.forEach((b,i)=>{
  const here=i===target,found=i===4&&lesson>=3||i===5&&lesson>=5;
  b.classList.toggle('goal',here);b.classList.toggle('happy',(i===0&&lesson>=3)||(i===2&&lesson>=5));
  let label=i===0?tx('Pingo, pista 2','Pingo, clue 2','Pingo, pista 2'):i===2?tx('Mel, pista 1','Mel, clue 1','Mel, pista 1'):palette[levels[0].regions[i]][2]+tx(', linha ',', row ',', fila ')+(Math.floor(i/3)+1)+tx(', coluna ',', column ',', columna ')+(i%3+1);
  let mark='';
  if(found){mark=bone;label+=tx(', osso',', bone',', hueso')}
  else if(lesson===2&&(i===1||i===3)){mark='<i class="discard">×</i>';label+=tx(', perto demais',', too close',', demasiado cerca')}
  else if(here&&i!==0&&i!==2){const step=lesson===2?2:1;mark='<i class="stepDot">'+step+'</i>';label=tx('Passo ','Step ','Paso ')+step+', '+label}
  b.querySelector('.lessonIcon').innerHTML=mark;
  b.setAttribute('aria-label',label+(here?tx(', toque aqui',', tap here',', toca aquí'):''))
 });
 if(target===-1)skip.focus({preventScroll:true});
 else tiles[target].focus({preventScroll:true})
}
function lessonTap(i){
 const target=lessons[lesson][3];if(target<0)return;
 if(i!==target){
  $('ask').className='again';
  $('ask').textContent=lesson===2&&(i===1||i===3)?tx('Só 1 passo. Desça do 1 até o centro.','Only 1 step. Go down from the 1 to the center.','Solo 1 paso. Baja del 1 hasta el centro.'):lesson===4&&i===1?tx('O amarelo já tem um osso. Tente abaixo da Mel.','Yellow already has a bone. Try below Mel.','El amarillo ya tiene un hueso. Prueba debajo de Mel.'):lesson===4&&i>=6?tx('Isso dá mais de 1 passo. Tente logo abaixo da Mel.','That is more than 1 step. Try right below Mel.','Eso es más de 1 paso. Prueba justo debajo de Mel.'):lessons[lesson][2];
  fx('tap');return
 }
 fx(i===5?'wow':i===4?'place':i===1?'tap':'dog');lesson++;showLesson()
}
