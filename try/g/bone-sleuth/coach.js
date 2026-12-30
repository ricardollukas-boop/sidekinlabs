'use strict';
// Each entry uses board positions, never names. The cast can change with a new favorite.
// [bone, dog to count from, question, deduction]
const coachBook=[
 [
  [4,0,tx('Um osso por cor. Onde fica a casa amarela a 2 passos de @0?','One bone per color. Which yellow tile is 2 steps from @0?','Un hueso por color. ¿Qué casilla amarilla está a 2 pasos de @0?'), tx('À direita e para baixo são 2 passos. Só a casa central serve. As outras amarelas ficam a 1 passo.','Right and then down is 2 steps. Only the center tile works. The other yellow ones are 1 step away.','A la derecha y hacia abajo son 2 pasos. Solo sirve la casilla central. Las otras amarillas están a 1 paso.')],
  [5,2,tx('Qual casa turquesa fica a 1 passo de @2?','Which turquoise tile is 1 step from @2?','¿Qué casilla turquesa está a 1 paso de @2?'), tx('À esquerda já é amarelo. A casa turquesa logo abaixo de @2 fica a 1 passo.','The left tile is yellow. The turquoise tile right below @2 is 1 step away.','A la izquierda ya es amarillo. La casilla turquesa justo debajo de @2 está a 1 paso.')]
 ],[
  [7,8,tx('Há duas casas ao lado de @8. Qual respeita a pista de @2?','There are two tiles next to @8. Which one fits the clue from @2?','Hay dos casillas al lado de @8. ¿Cuál respeta la pista de @2?'), tx('Acima de @8 seria perto demais de @2. À esquerda, o osso fica a 1 passo de @8.','Above @8 would be too close to @2. On the left, the bone is 1 step from @8.','Encima de @8 estaría demasiado cerca de @2. A la izquierda, el hueso queda a 1 paso de @8.')],
  [0,2,tx('Agora procure uma casa amarela a 2 passos de @2.','Now look for a yellow tile 2 steps from @2.','Ahora busca una casilla amarilla a 2 pasos de @2.'), tx('O centro é turquesa. Na área amarela, só o canto superior esquerdo fica a 2 passos de @2.','The center is turquoise. In the yellow area, only the top left corner is 2 steps from @2.','El centro es turquesa. En el área amarilla, solo la esquina superior izquierda está a 2 pasos de @2.')]
 ],[
  [7,2,tx('Um osso pode servir a três cães. Procure a casa turquesa que combina com todos.','One bone can work for three dogs. Find the turquoise tile that fits them all.','Un hueso puede servir a tres perros. Busca la casilla turquesa que coincide con todos.'), tx('Aqui são 2 passos até @2, 3 até @9 e 2 até @10. O mesmo osso atende às três pistas.','It is 2 steps to @2, 3 to @9 and 2 to @10. The same bone solves all three clues.','Aquí hay 2 pasos hasta @2, 3 hasta @9 y 2 hasta @10. El mismo hueso cumple las tres pistas.')],
  [0,9,tx('Mesmo com os cães felizes, cada cor precisa de um osso. Vamos ao amarelo.','Even with happy dogs, every color needs a bone. On to yellow.','Aunque los perros estén felices, cada color necesita un hueso. Vamos al amarillo.'), tx('As outras amarelas ficam a menos de 3 passos de @9 ou a só 1 de @2. Sobra o canto de cima.','The other yellow tiles are less than 3 steps from @9 or only 1 from @2. That leaves the top corner.','Las otras amarillas están a menos de 3 pasos de @9 o a solo 1 de @2. Queda la esquina de arriba.')],
  [15,10,tx('E o rosa? Compare as distâncias de @9 e @10.','What about pink? Compare the distances from @9 and @10.','¿Y el rosa? Compara las distancias de @9 y @10.'), tx('As outras casas rosas ficam perto demais de @9. Neste canto, @9 conta 3 e @10 conta 2.','The other pink tiles are too close to @9. In this corner, @9 counts 3 and @10 counts 2.','Las otras casillas rosas están demasiado cerca de @9. En esta esquina, @9 cuenta 3 y @10 cuenta 2.')]
 ],[
  [4,1,tx('Compare as três casas amarelas. Duas estão perto demais.','Compare the three yellow tiles. Two are too close.','Compara las tres casillas amarillas. Dos están demasiado cerca.'), tx('À esquerda e abaixo de @1 seria só 1 passo. À esquerda e para baixo são 2 passos.','Left of @1 or below @1 is only 1 step. Left and then down is 2 steps.','A la izquierda o debajo de @1 sería solo 1 paso. A la izquierda y hacia abajo son 2 pasos.')],
  [8,13,tx('Qual das três casas lilás fica a 2 passos de @13?','Which of the three purple tiles is 2 steps from @13?','¿Cuál de las tres casillas lila está a 2 pasos de @13?'), tx('As duas casas lilás vizinhas de @13 ficam a 1 passo. Subindo uma casa e indo à esquerda, você conta 2.','The two purple tiles next to @13 are 1 step away. Go up one tile and left, and you count 2.','Las dos casillas lila vecinas de @13 están a 1 paso. Sube una casilla y ve a la izquierda: cuentas 2.')],
  [10,3,tx('Use a pista 3 para eliminar duas casas rosas.','Use the clue 3 to rule out two pink tiles.','Usa la pista 3 para descartar dos casillas rosas.'), tx('As duas rosas de cima ficam a 1 e 2 passos de @3. Só a de baixo fica a 3.','The two upper pink tiles are 1 and 2 steps from @3. Only the lower one is 3 away.','Las dos rosas de arriba están a 1 y 2 pasos de @3. Solo la de abajo está a 3.')],
  [15,7,tx('Compare o turquesa com as pistas de @7 e @13.','Compare turquoise with the clues from @7 and @13.','Compara el turquesa con las pistas de @7 y @13.'), tx('Em cima seria perto demais de @7. À esquerda, de @13. Este canto fica a 2 passos dos dois.','The upper tile is too close to @7. The left one is too close to @13. This corner is 2 steps from both.','Arriba estaría demasiado cerca de @7. A la izquierda, de @13. Esta esquina está a 2 pasos de los dos.')]
 ],[
  [1,8,tx('Das três casas turquesa, qual fica a 3 passos de @8?','Of the three turquoise tiles, which one is 3 steps from @8?','De las tres casillas turquesa, ¿cuál está a 3 pasos de @8?'), tx('Na primeira coluna, as casas turquesa ficam a 1 e 2 passos de @8. Suba duas e avance uma à direita.','In the first column, the turquoise tiles are 1 and 2 steps from @8. Go up two and right one.','En la primera columna, las casillas turquesa están a 1 y 2 pasos de @8. Sube dos y avanza una a la derecha.')],
  [6,5,tx('Uma casa amarela atende ao 1 de @5 e ao 3 de @8. Qual é?','One yellow tile fits the 1 from @5 and the 3 from @8. Which one?','Una casilla amarilla cumple el 1 de @5 y el 3 de @8. ¿Cuál es?'), tx('Abaixo de @5 seria perto demais de @8. À direita, o osso fica a 1 passo de @5 e a 3 de @8.','Below @5 would be too close to @8. On the right, the bone is 1 step from @5 and 3 from @8.','Debajo de @5 estaría demasiado cerca de @8. A la derecha, el hueso está a 1 paso de @5 y a 3 de @8.')],
  [15,12,tx('@12 precisa sentir um osso a 3 passos. Procure na área rosa.','@12 needs to smell a bone 3 steps away. Look in the pink area.','@12 necesita oler un hueso a 3 pasos. Busca en el área rosa.'), tx('O canto de baixo fica a 3 passos de @12. Todas as outras casas rosas ficam mais longe.','The bottom corner is 3 steps from @12. All the other pink tiles are farther away.','La esquina de abajo está a 3 pasos de @12. Todas las otras casillas rosas están más lejos.')]
 ],[
  [3,6,tx('No rosa, descarte as casas coladas em @6.','In pink, rule out the tiles touching @6.','En el rosa, descarta las casillas pegadas a @6.'), tx('Acima e à direita de @6 seria 1 passo. Para chegar ao canto rosa são 2 passos.','Above or to the right of @6 is 1 step. Reaching the pink corner takes 2 steps.','Encima o a la derecha de @6 sería 1 paso. Para llegar a la esquina rosa son 2 pasos.')],
  [15,11,tx('@11 quer um osso a 1 passo. Veja o que a pista de @6 descarta.','@11 wants a bone 1 step away. See what the clue from @6 rules out.','@11 quiere un hueso a 1 paso. Mira lo que descarta la pista de @6.'), tx('Acima e à esquerda de @11 ficaria perto de @6. A única saída é a casa amarela abaixo.','Above or to the left of @11 is too close to @6. The only option is the yellow tile below.','Encima o a la izquierda de @11 quedaría cerca de @6. La única opción es la casilla amarilla de abajo.')],
  [12,13,tx('@13 precisa de um vizinho. O amarelo já tem destino. Qual cor sobra?','@13 needs a bone next door. Yellow is already taken. Which color is left?','@13 necesita un vecino. El amarillo ya tiene destino. ¿Qué color queda?'), tx('Acima e à direita de @13 é amarelo. Essa cor precisa atender a @11. Use o lilás à esquerda.','Above and to the right of @13 is yellow. That color has to serve @11. Use the purple tile on the left.','Encima y a la derecha de @13 es amarillo. Ese color debe cumplir con @11. Usa el lila de la izquierda.')],
  [0,4,tx('@4 sente o osso a 1 passo. Compare o turquesa com o lilás.','@4 smells the bone 1 step away. Compare turquoise with purple.','@4 huele el hueso a 1 paso. Compara el turquesa con el lila.'), tx('O lilás precisa atender a @13. À direita de @4 é perto demais de @6. Resta a casa logo acima.','Purple has to serve @13. Right of @4 is too close to @6. That leaves the tile just above.','El lila debe cumplir con @13. A la derecha de @4 está demasiado cerca de @6. Queda la casilla justo encima.')]
 ],[
  [0,2,tx('Procure a casa a 2 passos de @2 que também respeita @6.','Find the tile 2 steps from @2 that also fits @6.','Busca la casilla a 2 pasos de @2 que también respeta a @6.'), tx('As outras casas a 2 passos de @2 ficam coladas em @6. Só o canto amarelo respeita as duas pistas.','The other tiles 2 steps from @2 are touching @6. Only the yellow corner fits both clues.','Las otras casillas a 2 pasos de @2 están pegadas a @6. Solo la esquina amarilla respeta las dos pistas.')],
  [13,12,tx('@12 só tem duas casas vizinhas. Qual delas pode receber o osso?','@12 has only two neighboring tiles. Which one can take the bone?','@12 solo tiene dos casillas vecinas. ¿Cuál puede recibir el hueso?'), tx('A amarela precisa atender a @2. A casa rosa à direita fica a 1 passo de @12.','Yellow has to serve @2. The pink tile on the right is 1 step from @12.','La amarilla debe cumplir con @2. La casilla rosa de la derecha está a 1 paso de @12.')],
  [11,6,tx('Use o 2 de @6 para escolher entre as casas turquesa.','Use the 2 from @6 to choose between the turquoise tiles.','Usa el 2 de @6 para elegir entre las casillas turquesa.'), tx('Em cima é perto de @2. Embaixo é longe de @6. Desça uma e vá uma à direita.','The top one is too close to @2. The bottom one is too far from @6. Go down one and right one.','Arriba está cerca de @2. Abajo está lejos de @6. Baja una y ve una a la derecha.')]
 ],[
  [2,0,tx('Há cinco cores. Comece pelo verde, com apenas duas casas.','There are five colors. Start with green, which has only two tiles.','Hay cinco colores. Empieza por el verde, con solo dos casillas.'), tx('A primeira verde fica a 1 passo de @0. A segunda fica a 2 e também atende ao 1 de @7.','The first green tile is 1 step from @0. The second is 2 away and also fits the 1 from @7.','La primera verde está a 1 paso de @0. La segunda está a 2 y también cumple el 1 de @7.')],
  [4,13,tx('Procure o lilás a 3 passos de @13.','Find the purple tile 3 steps from @13.','Busca el lila a 3 pasos de @13.'), tx('As outras lilás ficam a menos de 3 passos de @13. Suba duas casas e vá uma à direita.','The other purple tiles are less than 3 steps from @13. Go up two tiles and right one.','Las otras lilas están a menos de 3 pasos de @13. Sube dos casillas y ve una a la derecha.')],
  [24,22,tx('@13 descarta três casas turquesa. Confira a outra com @22.','@13 rules out three turquoise tiles. Check the other one with @22.','@13 descarta tres casillas turquesa. Comprueba la otra con @22.'), tx('Só o canto turquesa fica a 3 passos de @13. Ele também fica a 2 passos de @22.','Only the turquoise corner is 3 steps from @13. It is also 2 steps from @22.','Solo la esquina turquesa está a 3 pasos de @13. También está a 2 pasos de @22.')],
  [16,11,tx('No rosa, compare as pistas de @13 e @22.','In pink, compare the clues from @13 and @22.','En el rosa, compara las pistas de @13 y @22.'), tx('Três rosas ficam perto demais de @13. A da última linha fica colada em @22. Sobra a que está abaixo de @11.','Three pink tiles are too close to @13. The one in the last row touches @22. That leaves the one below @11.','Tres rosas están demasiado cerca de @13. La de la última fila está pegada a @22. Queda la que está debajo de @11.')],
  [15,20,tx('As duas vizinhas de @20 parecem boas. Pense na pista de @22.','Both tiles next to @20 look good. Think about the clue from @22.','Las dos vecinas de @20 parecen buenas. Piensa en la pista de @22.'), tx('A casa rosa fica a 1 passo de @22, que pede 2. Coloque o osso amarelo logo acima de @20.','The pink tile is 1 step from @22, which needs 2. Place the yellow bone right above @20.','La casilla rosa está a 1 paso de @22, que pide 2. Pon el hueso amarillo justo encima de @20.')]
 ],[
  [14,24,tx('Procure um osso lilás que sirva aos dois cães da direita.','Find a purple bone that works for both dogs on the right.','Busca un hueso lila que sirva a los dos perros de la derecha.'), tx('As outras lilás ficam perto demais de @22 ou de @24. Esta fica a 2 passos de @4 e de @24.','The other purple tiles are too close to @22 or @24. This one is 2 steps from @4 and @24.','Las otras lilas están demasiado cerca de @22 o de @24. Esta está a 2 pasos de @4 y de @24.')],
  [13,7,tx('No amarelo, elimine as casas perto demais dos cães de cima.','In yellow, rule out the tiles too close to the dogs at the top.','En el amarillo, descarta las casillas demasiado cerca de los perros de arriba.'), tx('Duas amarelas ficam coladas em @4 e duas em @7. Esta fica a 2 passos de @7 e a 3 de @22.','Two yellow tiles touch @4 and two touch @7. This one is 2 steps from @7 and 3 from @22.','Dos amarillas están pegadas a @4 y dos a @7. Esta está a 2 pasos de @7 y a 3 de @22.')],
  [15,22,tx('Há quatro casas turquesa. Compare todas com a pista 3.','There are four turquoise tiles. Compare them all with the clue 3.','Hay cuatro casillas turquesa. Compáralas todas con la pista 3.'), tx('As outras turquesa ficam a 1 ou 2 passos de @22. São dois passos à esquerda e um para cima.','The other turquoise tiles are 1 or 2 steps from @22. Go two steps left and one up.','Las otras turquesa están a 1 o 2 pasos de @22. Son dos pasos a la izquierda y uno hacia arriba.')],
  [0,2,tx('A pista de @2 pede 2 passos. Qual casa rosa permite isso?','The clue from @2 says 2 steps. Which pink tile allows that?','La pista de @2 pide 2 pasos. ¿Qué casilla rosa lo permite?'), tx('Há duas rosas a 2 passos de @2. A da segunda linha fica colada em @7. Sobra o canto de cima.','Two pink tiles are 2 steps from @2. The one in the second row touches @7. That leaves the top corner.','Hay dos rosas a 2 pasos de @2. La de la segunda fila está pegada a @7. Queda la esquina de arriba.')]
 ],[
  [0,5,tx('No centro há uma pista 3. O que ela impede ao lado de @5?','There is a clue 3 in the center. What does it rule out next to @5?','En el centro hay una pista 3. ¿Qué impide al lado de @5?'), tx('A casa à direita de @5 fica a 2 passos de @12, que exige 3. Use o rosa logo acima de @5.','The tile right of @5 is 2 steps from @12, which needs 3. Use the pink tile right above @5.','La casilla a la derecha de @5 está a 2 pasos de @12, que exige 3. Usa el rosa justo encima de @5.')],
  [3,2,tx('@2 pede 1 passo. A casa rosa precisa atender a @5.','@2 says 1 step. The pink tile has to serve @5.','@2 pide 1 paso. La casilla rosa debe cumplir con @5.'), tx('Abaixo de @2 seria perto demais de @12. O rosa já atende a outra pista. Use o turquesa à direita.','Below @2 would be too close to @12. Pink already serves another clue. Use turquoise on the right.','Debajo de @2 estaría demasiado cerca de @12. El rosa ya cumple otra pista. Usa el turquesa de la derecha.')],
  [15,10,tx('Qual vizinha de @10 fica longe o bastante do centro?','Which tile next to @10 is far enough from the center?','¿Qué vecina de @10 está lo bastante lejos del centro?'), tx('À direita de @10 seria só 1 passo até @12. A casa amarela abaixo fica a 3.','Right of @10 is only 1 step from @12. The yellow tile below is 3 away.','A la derecha de @10 sería solo 1 paso hasta @12. La casilla amarilla de abajo está a 3.')],
  [24,22,tx('Última pista do guia. Onde cabe o osso lilás a 2 passos de @22?','Last clue in the guide. Where does the purple bone fit, 2 steps from @22?','Última pista de la guía. ¿Dónde cabe el hueso lila a 2 pasos de @22?'), tx('Uma lilás a 2 passos de @22 fica perto demais de @12. O canto inferior direito respeita as duas pistas.','One purple tile 2 steps from @22 is too close to @12. The bottom right corner fits both clues.','Una lila a 2 pasos de @22 está demasiado cerca de @12. La esquina inferior derecha respeta las dos pistas.')]
 ]
];
let lastGood=-1,coachReveal=false,coachPath=null;
const coachEnabled=()=>ordinary()&&!state.guideOff&&state.pos<coachBook.length;
const expandNames=s=>s.replace(/@(\d+)/g,(_,n)=>'<b>'+nameAt(+n)+'</b>');
function resetCoach(){lastGood=-1;coachReveal=false;coachPath=null}
function switchCoach(on){
 state.guideOff=!on;resetCoach();hint=focus=-1;setMode('place');render();tipDefault();saved();fx('tap');
 if(on&&(!ordinary()||state.pos>=coachBook.length))levelPicker(0)
}
function hideCoach(){
 $('coach').hidden=true;$('tip').hidden=false;
 if(coachPath){coachPath.remove();coachPath=null}
 if(!cells||!ordinary()||state.pos>=coachBook.length)return;
 for(const el of cells){el.classList.remove('lookHere');el.classList.remove('putHere')}
}
function walkPath(d,t){
 const n=board.n,dx=t%n-d%n,dy=Math.floor(t/n)-Math.floor(d/n);
 const route=first=>{
  const a=[d];
  const go=(v,m)=>{for(let i=0;i<Math.abs(v);i++)a.push(a.at(-1)+Math.sign(v)*m)};
  if(first){go(dx,1);go(dy,n)}else{go(dy,n);go(dx,1)}
  return a
 };
 const price=seq=>seq.slice(1,-1).reduce((s,i)=>s+(board.regions[i]<0?5:bones.includes(i)?2:0),0);
 const a=route(true),b=route(false);
 return price(a)<=price(b)?a:b
}
function showTrail(d,t){
 cells[t].classList.add('putHere');
 const path=walkPath(d,t),n=board.n;
 const points=path.map(i=>({x:(i%n)*100+50,y:Math.floor(i/n)*100+50}));
 let paint='';
 for(let k=1;k<points.length;k++){
  const a=points[k-1],b=points[k],angle=b.y<a.y?-90:b.y>a.y?90:b.x<a.x?180:0;
  paint+='<g style="animation-delay:'+((k-1)*.26)+'s" transform="translate('+a.x+' '+a.y+') rotate('+angle+')" stroke-linejoin="round" stroke-linecap="round"><path d="M35 0H61" stroke="#fffee9" stroke-width="10"/><path d="M35 0H62" stroke="#0c7067" stroke-width="5" stroke-dasharray="1 8"/><path d="M57 -10L72 0 57 10Z" fill="#0c7067" stroke="white" stroke-width="2"/></g>'
 }
 coachPath=document.createElement('div');coachPath.className='tracePath';
 coachPath.innerHTML=svg('0 0 '+n*100+' '+n*100,paint);
 grid.append(coachPath)
}
function nextCoach(){
 const moves=coachBook[state.pos];
 return moves.find(([t])=>!bones.includes(t))
}
function showCoachMove(){
 if(!coachEnabled()||won||noHearts())return;
 const next=nextCoach();if(!next)return;
 setMode('place');hint=-1;focus=next[1];coachReveal=true;render();tipDefault();bounce(next[0]);fx('dog')
}
function renderCoach(){
 hideCoach();$('game').classList.toggle('learning',coachEnabled());
 if(!coachEnabled()||won||noHearts()||mode!=='place'||hint!==-1)return;
 const moves=coachBook[state.pos],next=nextCoach();
 if(!next)return;
 const [t,d,ask,why]=next,wrong=bones.find(x=>!board.bones.includes(x));
 const checked=bones.filter(b=>board.bones.includes(b)).length,prev=moves.find(([k])=>k===lastGood);
 const label=$('coachLabel'),action=$('coachAction'),txt=$('coachText');
 $('coach').hidden=false;$('tip').hidden=true;
 const phase=checked+1+tx(' de ',' of ',' de ')+moves.length;
 action.onclick=()=>{if(focus===d||state.pos<3)showCoachMove();else select(d)};
 label.innerHTML=tx('Guia · ','Guide · ','Guía · ')+phase;
 const show=(body,cta)=>{txt.innerHTML=expandNames(body);action.textContent=cta};
 if(wrong!==undefined){
  const [correct,source]=moves.find(([k])=>board.regions[k]===board.regions[wrong]);
  cells[wrong].classList.add('putHere');
  const distReal=dist(source,wrong),goal=dist(source,correct);
  const fact=distReal>goal?tx('Aqui são {0} até @{1}. A pista pede {2}.','It is {0} to @{1} here. The clue says {2}.','Aquí hay {0} hasta @{1}. La pista pide {2}.',steps(distReal),source,steps(goal)):tx('Essa cor precisa atender à pista de @{0} em outra casa.','That color has to serve the clue from @{0} on another tile.','Ese color debe cumplir la pista de @{0} en otra casilla.',source);
  label.innerHTML=tx('Guia · Reveja este osso','Guide · Check this bone','Guía · Revisa este hueso');
  action.onclick=()=>{fx('tap');touch(wrong,'place')};
  show(fact+tx(' Retire o osso destacado.',' Remove the highlighted bone.',' Quita el hueso destacado.'),tx('Retirar','Remove','Quitar'));return
 }
 if(marks.includes(t)){
  cells[t].classList.add('putHere');show(tx('Precisamos desta casa. Toque no X destacado para apagá-lo.','We need this tile. Tap the highlighted X to erase it.','Necesitamos esta casilla. Toca la X destacada para borrarla.'),tx('Ver motivo','See why','Ver motivo'));
  action.onclick=()=>{show(why,tx('Apagar X','Erase X','Borrar X'));action.onclick=()=>touch(t,'place')};return
 }
 if(focus!==d){
  cells[d].classList.add('lookHere');
  if(focus>=0){
   const r=board.dogs[dogIndex(focus)][1];
   show(tx('@{0} pede {1}. Os números nas casas mostram a distância. Agora confira @{2}.','@{0} says {1}. The numbers on the tiles show the distance. Now check @{2}.','@{0} pide {1}. Los números en las casillas muestran la distancia. Ahora mira a @{2}.',focus,steps(r),d),tx('Ver pista','See clue','Ver pista'))
  }else if(prev){
   label.textContent=tx('Acertou! · {0} de {1}','Correct! · {0} of {1}','¡Acertaste! · {0} de {1}',checked,moves.length);
   show(prev[3],tx('Próximo','Next','Siguiente'));
  }else{label.textContent=tx('Guia · Toque em ','Guide · Tap ','Guía · Toca a ')+nameAt(d);show(ask,tx('Ver pista','See clue','Ver pista'))}
  return
 }
 const lit=coachReveal||state.pos<3;
 label.textContent=tx('Guia · ','Guide · ','Guía · ')+phase+' · '+palette[board.regions[t]][2];
 if(lit){showTrail(d,t);label.textContent=tx('Toque na casa marcada','Tap the marked tile','Toca la casilla marcada')}
 show(why,lit?tx('Recontar','Recount','Recontar'):tx('Mostrar casa','Show tile','Mostrar casilla'));
 if(lit)action.onclick=()=>{fx('tap');renderCoach();bounce(t)}
}
function coachSummary(){
 if(!coachEnabled())return '';
 const move=coachBook[state.pos].find(([i])=>i===bones.at(-1));if(!move)return '';
 return '<div class="lessonEnd"><b>'+(state.pos===9?tx('Guia concluído!','Guide complete!','¡Guía completada!'):tx('Última jogada','Last move','Última jugada'))+'</b> '+expandNames(move[3])+'</div>'
}
$('coachOff').onclick=()=>switchCoach(false);

