// Textos dos mundos novos, do desafio do dia e das conquistas, nos três idiomas.
import {levels,places,dishes,scarves,challenges} from './levels.js';
import {skins} from './skins.js';
export const lang=typeof window!=='undefined'&&window.Formigada?window.Formigada.state.lang:'pt';
export const L=(pt,en,es)=>lang==='pt'?pt:lang==='es'?es:en;
const fases=L(null,
 ['Footprints in the sand','High tide','Castle street','Beach ball','King Crab','Who turned on the light?','Under the cloth','Restless flashlight','Fridge raid','Queen Roach','Watering time','Nibbled leaves','Muddy feet','Watering-can rain','The garden banquet'],
 ['Huellas en la arena','Marea alta','Calle de los castillos','Pelota de playa','Rey Cangrejo','¿Quién encendió la luz?','Bajo el mantel','Linterna inquieta','Asalto a la nevera','Reina Cucaracha','Hora de regar','Hojas mordidas','Pies en el barro','Lluvia de regadera','El banquete del huerto']);
const doces=L(null,
 ['Popsicle','Iced coconut','Ice cream','Pineapple','Ocean cake','Flan','Brownie','Popcorn','Croissant','Midnight cake','Carrot cake','Grapes','Pumpkin pie','Strawberry jam','Harvest basket'],
 ['Paleta','Coco helado','Helado','Piña','Pastel del mar','Flan','Brownie','Palomitas','Cruasán','Pastel de medianoche','Pastel de zanahoria','Uvas','Tarta de calabaza','Mermelada','Cesta de la cosecha']);
const lugares=L(null,['Beach','Kitchen at night','Vegetable garden'],['Playa','Cocina de noche','Huerto']);
if(fases){
  fases.forEach((n,i)=>levels[15+i].name=n);
  doces.forEach((n,i)=>dishes[15+i]=n);
  lugares.forEach((n,i)=>places[3+i]=n);
  scarves[6].name=L('','Wave','Ola');scarves[7].name=L('','Midnight','Medianoche');
}
const roupa=[
 ['Coral','Vença as 5 fases da Praia.','Coral','Beat all 5 Beach levels.','Coral','Gana los 5 niveles de la Playa.'],
 ['Luar','Vença as 5 fases da Cozinha à noite.','Moonlight','Beat all 5 Kitchen at night levels.','Luz de luna','Gana los 5 niveles de la Cocina de noche.'],
 ['Hortelã','Vença as 5 fases da Horta.','Mint','Beat all 5 Vegetable garden levels.','Menta','Gana los 5 niveles del Huerto.'],
 ['Brasa','Vença o desafio do dia 7 dias seguidos.','Ember','Win the daily challenge 7 days in a row.','Brasa','Gana el desafío del día 7 días seguidos.'],
 ['Lendária','Libere 20 conquistas.','Legendary','Unlock 20 achievements.','Legendaria','Desbloquea 20 logros.']
];
roupa.forEach((r,k)=>{const j=lang==='pt'?0:lang==='es'?4:2;skins[8+k].name=r[j];skins[8+k].task=r[j+1]});
export const reis=[
  L('rei Cascudo','King Shell','el Rey Caparazón'),L('rei Cascudo','King Shell','el Rey Caparazón'),L('rei Cascudo','King Shell','el Rey Caparazón'),
  L('Rei Caranguejo','King Crab','el Rey Cangrejo'),L('Rainha Barata','Queen Roach','la Reina Cucaracha'),L('Rei Lagarta','King Caterpillar','el Rey Oruga')];
export const bichos=[null,null,null,L('caranguejo','crab','el cangrejo'),L('barata','roach','la cucaracha'),L('lagarta','caterpillar','la oruga')];
export const rolam=[null,null,null,L('bola','ball','la pelota'),L('tomate','tomato','el tomate'),L('tomate','tomato','el tomate')];
export const X={
  dia:L('Desafio do dia','Daily challenge','Desafío del día'),conq:L('Conquistas','Achievements','Logros'),
  jogar:L('Jogar','Play','Jugar'),denovo:L('Jogar de novo','Play again','Jugar otra vez'),inicio:L('Início','Home','Inicio'),
  faseDe:(a,b)=>L(`Fase ${a} de ${b}`,`Level ${a} of ${b}`,`Nivel ${a} de ${b}`),
  todas:L('Todas vencidas!','All completed!','¡Todos ganados!'),
  abreCorreria:L('Abre ao vencer a fase 15','Unlocks after level 15','Se abre al ganar el nivel 15'),
  fase15:L('vença a fase 15','beat level 15','gana el nivel 15'),maisJogos:L('Mais jogos','More games','Más juegos'),
  correria:L('Correria','Sweet Rush','Carrera Dulce'),
  seguidos:n=>n===1?L('1 dia seguido','1-day streak','1 día seguido'):L(n+' dias seguidos',n+'-day streak',n+' días seguidos'),
  melhor:L('Melhor sequência','Best streak','Mejor racha'),total:L('Vencidos','Won','Ganados'),
  feito:L('Vencido hoje! Volte amanhã para um desafio novo.','Done for today! Come back tomorrow for a new one.','¡Ganado hoy! Vuelve mañana por uno nuevo.'),
  explica:L('Todo dia uma fase espelhada com uma regra diferente. Vença em dias seguidos para aumentar sua sequência.','Every day brings a mirrored level with a different rule. Win on consecutive days to grow your streak.','Cada día hay un nivel en espejo con una regla distinta. Gana en días seguidos para aumentar tu racha.'),
  ganhou:L('Desafio vencido!','Challenge won!','¡Desafío ganado!'),
  novaConq:L('Conquista','Achievement','Logro'),
  jaTem:n=>n===1?L('1 conquista já está liberada!','1 achievement already unlocked!','¡1 logro ya está desbloqueado!'):L(n+' conquistas já estão liberadas!',n+' achievements already unlocked!','¡'+n+' logros ya están desbloqueados!'),
  completa:L('Completa','Complete','Completo'),
  irPraia:L('Ir para a Praia','Go to the Beach','Ir a la Playa'),
  banquete2:L('Praia, cozinha e horta: mais 15 doces na despensa. A colônia inteira agradece!','Beach, kitchen and garden: 15 more treats in the pantry. The whole colony says thanks!','Playa, cocina y huerto: 15 dulces más en la despensa. ¡Toda la colonia lo agradece!'),
  viagem:L('E a viagem continua: Praia, Cozinha à noite e Horta esperam a turma!','And the trip goes on: Beach, Kitchen at night and Garden await the crew!','Y el viaje sigue: ¡Playa, Cocina de noche y Huerto esperan al equipo!'),
  salvo:L('A salvo','Safe','A salvo'),
  perigo:{tide:L('Saia da água!','Get out of the water!','¡Sal del agua!'),night:L('Saia da luz!','Get out of the light!','¡Sal de la luz!'),garden:L('Vai molhar!','Water incoming!','¡Te va a mojar!')},
  nome:{tide:L('Onda','Wave','Ola'),night:L('Lanterna','Flashlight','Linterna'),garden:L('Água','Water','Agua')},
  sobe:L('A maré vai subir até a espuma!','The tide will rise to the foam line!','¡La marea subirá hasta la espuma!'),
  fugiu:L('Escapou! Arrancada pronta.','Dodged! Dash ready.','¡Escapaste! Impulso listo.'),
  luz:L('Viram a turma! Corra para o escuro ou para um pano.','You’ve been spotted! Run for the dark or a cloth.','¡Los vieron! Corre a lo oscuro o bajo un mantel.'),
  passou:L('A luz passou. Arrancada pronta!','The light moved on. Dash ready!','La luz pasó. ¡Impulso listo!'),
  sumiu:L('Folha comida! Ela volta a crescer.','Leaf eaten! It will grow back.','¡Hoja comida! Volverá a crecer.'),
  aCaixa:L('A lagarta come os abrigos. Fique de olho!','The caterpillar eats the shelters. Keep an eye on it!','La oruga se come los refugios. ¡Ojo!'),
  dica:{
    15:L('Fique acima da linha de espuma ou em um monte de areia quando a onda vier.','Stay above the foam line or on a sand mound when the wave comes.','Quédate sobre la línea de espuma o en un montículo cuando venga la ola.'),
    16:L('A maré sobe cada vez a uma altura diferente.','Each wave reaches a different height.','Cada ola llega a una altura distinta.'),
    18:L('Cuidado com as bolas rolando pela areia.','Watch for balls rolling across the sand.','Cuidado con las pelotas que ruedan por la arena.'),
    19:L('Rei Caranguejo ataca na volta. Saia da faixa vermelha!','King Crab attacks on the way back. Leave the red lane!','El Rey Cangrejo ataca al volver. ¡Sal del carril rojo!'),
    20:L('Fuja da luz da lanterna. Embaixo dos panos ninguém vê vocês.','Avoid the flashlight. Nobody sees you under the cloths.','Evita la linterna. Bajo los manteles nadie los ve.'),
    21:L('O pontilhado mostra para onde a luz vai.','The dotted trail shows where the light is heading.','La línea de puntos muestra hacia dónde va la luz.'),
    24:L('Rainha Barata ataca no escuro. Saia da faixa vermelha!','Queen Roach attacks in the dark. Leave the red lane!','La Reina Cucaracha ataca en la oscuridad. ¡Sal del carril rojo!'),
    25:L('Saia da faixa antes da água cair ou se abrigue sob uma folha.','Leave the strip before the water falls, or shelter under a leaf.','Sal de la franja antes de que caiga el agua o refúgiate bajo una hoja.'),
    26:L('A lagarta come as folhas. Elas crescem de novo depois.','The caterpillar eats the leaves. They grow back later.','La oruga se come las hojas. Después vuelven a crecer.'),
    27:L('Onde molhou vira lama, e a lama deixa a fila lenta.','Watered soil turns to mud, and mud slows the line.','La tierra mojada se vuelve barro y frena la fila.'),
    29:L('Falta só a cesta da colheita. Cuidado com o Rei Lagarta!','Only the harvest basket is left. Beware of King Caterpillar!','Solo falta la cesta de la cosecha. ¡Cuidado con el Rey Oruga!')},
  ajuda:{
    tide:L('<p>A linha de espuma mostra até onde a <b>onda</b> vai. Saia de lá antes que a barra clara se complete ou suba em um <b>monte de areia</b>.</p>','<p>The foam line shows how far the <b>wave</b> will reach. Leave before the light bar fills, or climb a <b>sand mound</b>.</p>','<p>La línea de espuma muestra hasta dónde llega la <b>ola</b>. Sal antes de que se llene la barra clara o súbete a un <b>montículo de arena</b>.</p>'),
    night:L('<p>Se a <b>lanterna</b> ficar sobre a turma até o anel fechar, vocês são vistos. Fuja da luz ou entre embaixo de um <b>pano</b>. O pontilhado mostra o caminho da luz.</p>','<p>If the <b>flashlight</b> stays on you until the ring closes, you are spotted. Run from the light or hide under a <b>cloth</b>. The dotted trail shows its path.</p>','<p>Si la <b>linterna</b> los ilumina hasta que el anillo se cierre, los ven. Huye de la luz o métete bajo un <b>mantel</b>. La línea de puntos muestra su camino.</p>'),
    garden:L('<p>A faixa vermelha avisa onde o <b>regador</b> vai molhar. Saia dela ou fique sob uma <b>folha</b>. A terra molhada vira lama e deixa a fila lenta. A lagarta come as folhas, mas elas crescem de novo.</p>','<p>The red strip shows where the <b>watering can</b> will pour. Leave it or stay under a <b>leaf</b>. Wet soil turns to mud and slows the line. The caterpillar eats the leaves, but they grow back.</p>','<p>La franja roja avisa dónde va a regar la <b>regadera</b>. Sal de ahí o quédate bajo una <b>hoja</b>. La tierra mojada se vuelve barro y frena la fila. La oruga se come las hojas, pero vuelven a crecer.</p>')},
  conselho:{
    tide:L('Olhe a linha de espuma: ela mostra até onde a onda vai. Suba para a areia seca ou para um monte.','Watch the foam line: it shows how far the wave goes. Head for dry sand or a mound.','Mira la línea de espuma: muestra hasta dónde llega la ola. Ve a la arena seca o a un montículo.'),
    night:L('Siga o pontilhado da lanterna para saber por onde ela passa e espere embaixo de um pano.','Follow the flashlight’s dotted trail to see where it goes, and wait under a cloth.','Sigue los puntos de la linterna para saber por dónde pasa y espera bajo un mantel.'),
    garden:L('Saia da faixa vermelha antes da água cair. A Arrancada ajuda a atravessar.','Leave the red strip before the water falls. A dash helps you cross.','Sal de la franja roja antes de que caiga el agua. El Impulso ayuda a cruzar.')},
  perto:{
    beetle:L('Espere o bicho passar ou atravesse de frente com a Arrancada.','Wait for the bug to pass or dash into it head-on.','Espera a que pase el bicho o embístelo de frente con el Impulso.'),
    berry:L('O rastro pontilhado mostra por onde vem o que está rolando.','The dotted trail shows where rolling things will go.','La línea de puntos muestra por dónde pasa lo que rueda.'),
    boss:L('Saia da faixa vermelha antes da investida do chefe.','Leave the red lane before the boss charges.','Sal del carril rojo antes de que embista el jefe.')},
  regra:{
    umavida:[L('Um coração só','One heart only','Un solo corazón'),L('Qualquer acidente com Pipa acaba com o desafio.','One hit on Pipa ends the challenge.','Un golpe a Pipa termina el desafío.')],
    semarrancada:[L('Sem Arrancada','No dash','Sin Impulso'),L('Hoje é só na caminhada.','Walking only today.','Hoy solo caminando.')],
    escuro:[L('No escuro','In the dark','A oscuras'),L('Você só enxerga perto da turma.','You can only see near your crew.','Solo ves cerca de tu equipo.')],
    relogio:[L('Contra o relógio','Beat the clock','Contrarreloj'),L('Entregue antes que o tempo acabe.','Deliver before time runs out.','Entrega antes de que se acabe el tiempo.')],
    pressa:[L('Insetos apressados','Hasty bugs','Bichos apurados'),L('Tudo que anda pela trilha está mais rápido.','Everything on the trail moves faster.','Todo lo que va por la ruta es más rápido.')]},
  conquistas:[
   [L('Entregadores','Couriers','Repartidores'),n=>L(`Faça ${n} entregas.`,`Make ${n} deliveries.`,`Haz ${n} entregas.`)],
   [L('Doce mel','Honey rush','Dulce miel'),n=>L(`Recolha ${n} gotas de mel.`,`Collect ${n} honey drops.`,`Recoge ${n} gotas de miel.`)],
   [L('Céu estrelado','Starry sky','Cielo estrellado'),n=>L(`Ganhe ${n} estrelas.`,`Earn ${n} stars.`,`Gana ${n} estrellas.`)],
   [L('Sem arranhão','Not a scratch','Sin un rasguño'),n=>L(`Vença ${n} fases diferentes sem perdas.`,`Beat ${n} different levels with no losses.`,`Gana ${n} niveles distintos sin pérdidas.`)],
   [L('Derruba-reis','Kingslayer','Derribarreyes'),n=>L(`Vença ${n} fases de chefe.`,`Beat ${n} boss levels.`,`Gana ${n} niveles de jefe.`)],
   [L('Cabeçada','Headbutt','Cabezazo'),n=>L(`Atordoe ${n} insetos com a Arrancada.`,`Stun ${n} bugs with a dash.`,`Aturde ${n} bichos con el Impulso.`)],
   [L('Por um fio','Close call','Por un pelo'),n=>L(`Escape ${n} vezes do perigo ou da tempestade.`,`Escape danger or storms ${n} times.`,`Escapa ${n} veces del peligro o la tormenta.`)],
   [L('Hoje tem','Today’s special','Hoy toca'),n=>n===1?L('Vença um desafio do dia.','Win a daily challenge.','Gana un desafío del día.'):L(`Vença ${n} desafios do dia.`,`Win ${n} daily challenges.`,`Gana ${n} desafíos del día.`)],
   [L('Todo santo dia','Day after day','Día tras día'),n=>L(`Vença o desafio ${n} dias seguidos.`,`Win the challenge ${n} days in a row.`,`Gana el desafío ${n} días seguidos.`)],
   [L('Pé na tábua','Pedal to the metal','A toda marcha'),n=>L(`Faça ${n} entregas em uma Correria.`,`Make ${n} deliveries in one Sweet Rush.`,`Haz ${n} entregas en una Carrera Dulce.`)]]
};
