/* Idioma do jogo: português, inglês e espanhol. Arquivo gerado por ferramentas/idioma.py a partir de
   textos.txt. O código do jogo continua em português; a tradução acontece quando o texto vai para a tela. */
(() => {
  'use strict';
  if (window.SidekinIdioma) return;
  const TEXTOS=[
["dourada", "golden ball", "dorada"],
["amarela", "yellow", "amarilla"],
["azul", "blue", "azul"],
["vermelha", "red", "roja"],
["roxa", "purple", "morada"],
["laranja", "orange", "naranja"],
["verde", "green", "verde"],
["Amarela", "Yellow", "Amarilla"],
["Azul", "Blue", "Azul"],
["Vermelha", "Red", "Roja"],
["Roxa", "Purple", "Morada"],
["Laranja", "Orange", "Naranja"],
["Verde", "Green", "Verde"],
["Jade", "Jade", "Jade"],
["Safira", "Sapphire", "Zafiro"],
["Rubi", "Ruby", "Rubí"],
["Esmeralda", "Emerald", "Esmeralda"],
["Ametista", "Amethyst", "Amatista"],
["Ônix", "Onyx", "Ónix"],
["Pegue uma listrada", "Catch a striped ball", "Atrapa una rayada"],
["Pegue uma lisa", "Catch a solid ball", "Atrapa una lisa"],
["Número ímpar", "Odd number", "Número impar"],
["Número par", "Even number", "Número par"],
["Após bater na borda", "After hitting a cushion", "Tras tocar la banda"],
["Após bater em outra bola", "After hitting another ball", "Tras chocar con otra bola"],
["Metade esquerda", "Left half", "Mitad izquierda"],
["Metade direita", "Right half", "Mitad derecha"],
["No centro da caçapa", "In the pocket's center", "En el centro de la tronera"],
["Trecho esquerdo", "Left section", "Tramo izquierdo"],
["Trecho central", "Middle section", "Tramo central"],
["Trecho direito", "Right section", "Tramo derecho"],
["Com o dobro ativo", "With the double on", "Con el doble activo"],
["Agora", "Now", "Ahora"],
["A primeira colorida inicia o relógio.", "The first colored ball starts the clock.", "La primera bola de color inicia el reloj."],
["Se o tempo acabar, tente de novo na mesma partida.", "If time runs out, try again in the same game.", "Si se acaba el tiempo, inténtalo de nuevo en la misma partida."],
["3 em lados alternados", "3 on alternating sides", "3 en lados alternados"],
["Pegue uma colorida em qualquer metade da mesa.", "Catch a colored ball on either half of the table.", "Atrapa una de color en cualquier mitad de la mesa."],
["A cada acerto, troque de lado.", "Switch sides after each catch.", "Cambia de lado en cada acierto."],
["Pegue a cor pedida.", "Catch the color shown.", "Atrapa el color pedido."],
["Vale lisa ou listrada.", "Solid or striped both count.", "Vale lisa o rayada."],
["Vale lisa ou listrada", "Solid or striped", "Vale lisa o rayada"],
["Pegue 2 listradas", "Catch 2 striped balls", "Atrapa 2 rayadas"],
["Pegue as bolas com uma faixa colorida.", "Catch the balls with a colored stripe.", "Atrapa las bolas con una franja de color."],
["Pegue a dourada", "Catch the golden ball", "Atrapa la dorada"],
["A dourada dobra as próximas três coloridas.", "The golden ball doubles the next three colored balls.", "La dorada duplica las próximas tres de color."],
["Pegue 3 cores diferentes", "Catch 3 different colors", "Atrapa 3 colores distintos"],
["Cada cor só conta uma vez nesta missão.", "Each color counts only once in this mission.", "Cada color cuenta solo una vez en esta misión."],
["Pegue 1 de cada lado", "Catch 1 on each side", "Atrapa 1 de cada lado"],
["Pegue uma colorida em cada metade do trilho.", "Catch a colored ball on each half of the rail.", "Atrapa una de color en cada mitad del riel."],
["Pegue 3 lisas", "Catch 3 solid balls", "Atrapa 3 lisas"],
["Pegue as coloridas sem a faixa branca.", "Catch the colored balls without the white band.", "Atrapa las de color sin la franja blanca."],
["Uma de cada cor, em qualquer ordem.", "One of each color, in any order.", "Una de cada color, en cualquier orden."],
["Pegue 3 com 2× ativo", "Catch 3 with 2× on", "Atrapa 3 con 2× activo"],
["Pegue a dourada e depois três coloridas.", "Catch the golden ball, then three colored balls.", "Atrapa la dorada y después tres de color."],
["Some 1.200 pontos", "Score 1,200 points", "Suma 1,200 puntos"],
["Some os pontos das coloridas.", "Add up points from colored balls.", "Suma los puntos de las de color."],
["O dobro conta, mas o bônus de combo não.", "The double counts, but the combo bonus doesn't.", "El doble cuenta, pero el bono de combo no."],
["Acerte 2 no centro", "Hit 2 in the center", "Acierta 2 en el centro"],
["Alinhe a colorida com a marca no meio da caçapa.", "Line up the colored ball with the mark in the middle of the pocket.", "Alinea la de color con la marca en medio de la tronera."],
["Pegue as 6 cores", "Catch all 6 colors", "Atrapa los 6 colores"],
["Pegue uma de cada cor.", "Catch one of each color.", "Atrapa una de cada color."],
["Veja as que faltam na faixa verde.", "See the missing ones on the green strip.", "Mira las que faltan en la franja verde."],
["Lisa, listrada, lisa", "Solid, striped, solid", "Lisa, rayada, lisa"],
["Pegue uma lisa, uma listrada e outra lisa.", "Catch a solid, a striped and another solid ball.", "Atrapa una lisa, una rayada y otra lisa."],
["Pegue 2 de tabela", "Catch 2 bank shots", "Atrapa 2 de banda"],
["Pegue a bola após bater numa borda e antes de tocar em outra bola.", "Catch the ball after it hits a cushion and before it touches another ball.", "Atrapa la bola tras tocar una banda y antes de tocar otra bola."],
["Siga as 3 cores", "Follow the 3 colors", "Sigue los 3 colores"],
["Pegue as cores na ordem indicada na faixa verde.", "Catch the colors in the order shown on the green strip.", "Atrapa los colores en el orden indicado en la franja verde."],
["Alterne os lados", "Alternate sides", "Alterna los lados"],
["Comece à esquerda.", "Start on the left.", "Empieza a la izquierda."],
["Troque de metade a cada acerto.", "Switch halves after each catch.", "Cambia de mitad en cada acierto."],
["2 no centro com 2×", "2 in the center with 2×", "2 en el centro con 2×"],
["Com o dobro ativo, alinhe duas coloridas à marca da caçapa.", "With the double on, line up two colored balls with the pocket's mark.", "Con el doble activo, alinea dos de color con la marca de la tronera."],
["Vale pegar outra dourada.", "You can catch another golden ball.", "Puedes atrapar otra dorada."],
["Pegue 3 ímpares", "Catch 3 odd balls", "Atrapa 3 impares"],
["Pegue amarelas, vermelhas ou laranjas.", "Catch yellow, red or orange balls.", "Atrapa amarillas, rojas o naranjas."],
["2 listradas no centro", "2 striped in the center", "2 rayadas en el centro"],
["Alinhe o centro de uma listrada à marca central da caçapa.", "Line up the center of a striped ball with the pocket's center mark.", "Alinea el centro de una rayada con la marca central de la tronera."],
["Cruze o trilho", "Cross the rail", "Cruza el riel"],
["Pegue uma em cada trecho do trilho, da esquerda para a direita.", "Catch one in each section of the rail, from left to right.", "Atrapa una en cada tramo del riel, de izquierda a derecha."],
["Pegue 3 após colisões", "Catch 3 after collisions", "Atrapa 3 tras choques"],
["Pegue a bola depois de tocar em outra, antes de bater numa borda.", "Catch the ball after it touches another one, before it hits a cushion.", "Atrapa la bola después de tocar otra, antes de tocar una banda."],
["Alterne par e ímpar", "Alternate even and odd", "Alterna par e impar"],
["Pegue quatro bolas na ordem par, ímpar, par, ímpar.", "Catch four balls in the order even, odd, even, odd.", "Atrapa cuatro bolas en el orden par, impar, par, impar."],
["Pegue as 3 cores quentes", "Catch the 3 warm colors", "Atrapa los 3 colores cálidos"],
["Uma amarela, uma vermelha e uma laranja, em qualquer ordem.", "One yellow, one red and one orange, in any order.", "Una amarilla, una roja y una naranja, en cualquier orden."],
["2 de tabela com 2×", "2 bank shots with 2×", "2 de banda con 2×"],
["Com o dobro ativo, pegue a bola após bater na borda e antes de tocar em outra bola.", "With the double on, catch the ball after it hits a cushion and before it touches another ball.", "Con el doble activo, atrapa la bola tras tocar la banda y antes de tocar otra bola."],
["Ida e volta no trilho", "There and back on the rail", "Ida y vuelta en el riel"],
["Comece à direita, passe pelo meio, vá à esquerda e volte pelo meio até a direita.", "Start on the right, go through the middle to the left, then back through the middle to the right.", "Empieza a la derecha, pasa por el medio, ve a la izquierda y vuelve por el medio hasta la derecha."],
["Alterne com o centro", "Alternate with the center", "Alterna con el centro"],
["Pegue uma lisa, uma no centro, uma listrada e outra no centro.", "Catch a solid, one in the center, a striped and another in the center.", "Atrapa una lisa, una en el centro, una rayada y otra en el centro."],
["Siga as 4 cores", "Follow the 4 colors", "Sigue los 4 colores"],
["Pegue as quatro cores na ordem indicada na faixa verde.", "Catch the four colors in the order shown on the green strip.", "Atrapa los cuatro colores en el orden indicado en la franja verde."],
["Pegue as 3 cores frias", "Catch the 3 cool colors", "Atrapa los 3 colores fríos"],
["Uma azul, uma roxa e uma verde, em qualquer ordem.", "One blue, one purple and one green, in any order.", "Una azul, una morada y una verde, en cualquier orden."],
["Tabela e colisão", "Bank and collision", "Banda y choque"],
["Alterne bolas que tocaram na borda com as que bateram em outra bola.", "Alternate balls that touched a cushion with balls that hit another ball.", "Alterna bolas que tocaron la banda con las que chocaron con otra bola."],
["3 trechos com precisão", "3 sections with precision", "3 tramos con precisión"],
["Alinhe a colorida ao centro da caçapa em cada trecho iluminado, da esquerda para a direita.", "Line up the colored ball with the pocket's center in each lit section, from left to right.", "Alinea la de color con el centro de la tronera en cada tramo iluminado, de izquierda a derecha."],
["6 cores em ordem", "6 colors in order", "6 colores en orden"],
["Siga a faixa verde.", "Follow the green strip.", "Sigue la franja verde."],
["Outras cores dão pontos sem desfazer a sequência.", "Other colors score points without breaking the sequence.", "Otros colores dan puntos sin deshacer la secuencia."],
["Desafio final", "Final challenge", "Desafío final"],
["Pegue uma listrada, uma de tabela, uma à esquerda, uma no centro e uma com 2×.", "Catch a striped ball, a bank shot, one on the left, one in the center and one with 2×.", "Atrapa una rayada, una de banda, una a la izquierda, una en el centro y una con 2×."],
["Pegue a próxima colorida à direita.", "Catch the next colored ball on the right.", "Atrapa la próxima de color a la derecha."],
["Pegue a próxima colorida à esquerda.", "Catch the next colored ball on the left.", "Atrapa la próxima de color a la izquierda."],
["Falta o lado direito", "The right side is left", "Falta el lado derecho"],
["Falta o lado esquerdo", "The left side is left", "Falta el lado izquierdo"],
["Uma colorida em cada metade", "One colored ball on each half", "Una de color en cada mitad"],
["Alinhe com a marca da caçapa", "Line up with the pocket's mark", "Alinea con la marca de la tronera"],
["Procure a bola de ouro", "Look for the golden ball", "Busca la bola de oro"],
["Escolha uma das cores na faixa verde.", "Choose one of the colors on the green strip.", "Elige uno de los colores de la franja verde."],
["Faltou o dobro", "No double", "Faltó el doble"],
["Tente à direita", "Try the right", "Prueba a la derecha"],
["Tente à esquerda", "Try the left", "Prueba a la izquierda"],
["Use o trecho iluminado", "Use the lit section", "Usa el tramo iluminado"],
["Faltou a listrada", "Not a striped ball", "Faltó la rayada"],
["Fora do centro", "Off center", "Fuera del centro"],
["Faltou a tabela", "No bank shot", "Faltó la banda"],
["Faltou bater em outra bola", "It didn't hit another ball", "Faltó chocar con otra bola"],
["À esquerda", "On the left", "A la izquierda"],
["À direita", "On the right", "A la derecha"],
["No meio da mesa", "Middle of the table", "En medio de la mesa"],
["Falta 1 colorida", "1 colored to go", "Falta 1 de color"],
["Missão concluída", "Mission complete", "Misión completada"],
["A bola 8 caiu", "The 8 ball fell in", "Cayó la bola 8"],
["Fim da partida", "Game over", "Fin de la partida"],
["Pegue 1 colorida", "Catch 1 colored", "Atrapa 1 de color"],
["A dourada volta depois", "The golden ball returns later", "La dorada vuelve después"],
["Ative o dobro primeiro", "Turn on the double first", "Activa el doble primero"],
["Dobra as 3 próximas", "Doubles the next 3", "Duplica las 3 próximas"],
["Pegue uma colorida", "Catch a colored ball", "Atrapa una de color"],
["Resta 1 s", "1 s left", "Queda 1 s"],
["Uma de cada cor", "One of each color", "Una de cada color"],
["Pegue estas cores", "Catch these colors", "Atrapa estos colores"],
["Mais uma cor nova", "One more new color", "Un color nuevo más"],
["Cores diferentes", "Different colors", "Colores distintos"],
["Escolha", "Choose", "Elige"],
["Pegue as coloridas", "Catch colored balls", "Atrapa las de color"],
["Evite a bola 8", "Avoid the 8 ball", "Evita la bola 8"],
["Evite a bola 8.", "Avoid the 8 ball.", "Evita la bola 8."],
["Uma de cada lado", "One on each side", "Una de cada lado"],
["Escolha um dos lados", "Choose a side", "Elige un lado"],
["Agora à direita", "Now on the right", "Ahora a la derecha"],
["Agora à esquerda", "Now on the left", "Ahora a la izquierda"],
["Na área iluminada", "In the lit area", "En el área iluminada"],
["Procure a faixa colorida", "Look for the colored stripe", "Busca la franja de color"],
["Bola sem faixa", "Ball without a stripe", "Bola sin franja"],
["Listrada no centro", "Striped in the center", "Rayada en el centro"],
["Alinhe com a mira", "Line up with the sight", "Alinea con la mira"],
["Centro da caçapa", "Pocket's center", "Centro de la tronera"],
["Bola de tabela", "Bank shot", "Bola de banda"],
["Borda com 2× ativo", "Cushion with 2× on", "Banda con 2× activo"],
["Após a colisão", "After a collision", "Tras el choque"],
["Bola que bateu em outra", "Ball that hit another", "Bola que chocó con otra"],
["Pegue coloridas", "Catch colored balls", "Atrapa de color"],
["Aproveite o dobro ativo", "Use the double while it's on", "Aprovecha el doble activo"],
["Pegue qualquer colorida", "Catch any colored ball", "Atrapa cualquiera de color"],
["Qualquer colorida", "Any colored ball", "Cualquiera de color"],
["3 bolas, trocando de lado", "3 balls, switching sides", "3 bolas, cambiando de lado"],
["Complete os 5 alvos", "Complete the 5 targets", "Completa los 5 objetivos"],
["Some o máximo de pontos", "Score as much as you can", "Suma el máximo de puntos"],
["Acerte nos 3 trechos", "Hit all 3 sections", "Acierta en los 3 tramos"],
["Por mesa", "By table", "Por mesa"],
["Clássicas", "Classic", "Clásicas"],
["Original", "Original", "Original"],
["Dupla de cores", "Color duo", "Dúo de colores"],
["Na tabela", "Off the cushion", "De banda"],
["Cores quentes", "Warm colors", "Colores cálidos"],
["Corrida de 14 s", "14 s race", "Carrera de 14 s"],
["Entre listras", "Among stripes", "Entre rayas"],
["Travessia", "Crossing", "Travesía"],
["Dose dupla", "Double dose", "Dosis doble"],
["Choque perfeito", "Perfect clash", "Choque perfecto"],
["Trio em ordem", "Trio in order", "Trío en orden"],
["Na mosca", "Bullseye", "En el blanco"],
["Par ou ímpar", "Odd or even", "Par o impar"],
["Cores frias", "Cool colors", "Colores fríos"],
["De lado a lado", "Side to side", "De lado a lado"],
["Arco-íris", "Rainbow", "Arcoíris"],
["Listra no centro", "Stripe in the center", "Raya en el centro"],
["Corrida de 15 s", "15 s race", "Carrera de 15 s"],
["Clube dos ímpares", "Odd club", "Club de los impares"],
["Quarteto em ordem", "Quartet in order", "Cuarteto en orden"],
["Ida e volta", "There and back", "Ida y vuelta"],
["Centro em dobro", "Double center", "Centro doble"],
["Três tons", "Three shades", "Tres tonos"],
["Mil e duzentos", "Twelve hundred", "Mil doscientos"],
["Centro alternado", "Alternating center", "Centro alternado"],
["Primeira vitória", "First win", "Primera victoria"],
["Conclua 1 missão da campanha.", "Complete 1 campaign mission.", "Completa 1 misión de la campaña."],
["Oceano", "Ocean", "Océano"],
["Pano Oceano", "Ocean cloth", "Paño Océano"],
["Mão firme", "Steady hand", "Mano firme"],
["Faça um combo de 3 acertos.", "Make a 3-hit combo.", "Haz un combo de 3 aciertos."],
["Pérola", "Pearl", "Perla"],
["Bolas Pérola", "Pearl balls", "Bolas Perla"],
["Toque de ouro", "Golden touch", "Toque de oro"],
["Pegue 3 bolas douradas.", "Catch 3 golden balls.", "Atrapa 3 bolas doradas."],
["Cromada", "Chrome", "Cromada"],
["Caçapa Cromada", "Chrome pocket", "Tronera Cromada"],
["Mesa conquistada", "Table conquered", "Mesa conquistada"],
["Conclua 1 mesa da campanha.", "Complete 1 campaign table.", "Completa 1 mesa de la campaña."],
["Bordô", "Burgundy", "Borgoña"],
["Pano Bordô", "Burgundy cloth", "Paño Borgoña"],
["Desafio aceito", "Challenge accepted", "Desafío aceptado"],
["Vença 1 desafio diário.", "Win 1 daily challenge.", "Gana 1 desafío diario."],
["Realeza", "Royalty", "Realeza"],
["Bolas Realeza", "Royal balls", "Bolas Realeza"],
["Contra o relógio", "Against the clock", "Contra el reloj"],
["Faça 1.500 pontos contra o tempo.", "Score 1,500 points against the clock.", "Haz 1,500 puntos contra el tiempo."],
["Meia-noite", "Midnight", "Medianoche"],
["Pano Meia-noite", "Midnight cloth", "Paño Medianoche"],
["Campeão", "Champion", "Campeón"],
["Vença 1 circuito da campanha.", "Win 1 campaign circuit.", "Gana 1 circuito de la campaña."],
["Coroa", "Crown", "Corona"],
["Caçapa Coroa", "Crown pocket", "Tronera Corona"],
["Centenário", "Centenary", "Centenario"],
["Encaçape 100 bolas.", "Pocket 100 balls.", "Emboca 100 bolas."],
["Embalado", "On a roll", "En racha"],
["Faça um combo de 8 acertos.", "Make an 8-hit combo.", "Haz un combo de 8 aciertos."],
["Craque da mesa", "Table ace", "As de la mesa"],
["Faça 5.000 pontos na campanha.", "Score 5,000 points in the campaign.", "Haz 5,000 puntos en la campaña."],
["Fiel ao clube", "Loyal to the club", "Fiel al club"],
["Vença o desafio em 7 dias diferentes.", "Win the challenge on 7 different days.", "Gana el desafío en 7 días distintos."],
["Desafio diário", "Daily challenge", "Desafío diario"],
["Campeonato", "Championship", "Campeonato"],
["Contra o tempo", "Time attack", "Contra el tiempo"],
["Contra o tempo.", "Time attack.", "Contra el tiempo."],
["Desafio diário.", "Daily challenge.", "Desafío diario."],
["Faça o máximo de pontos", "Score as much as you can", "Haz el máximo de puntos"],
["Encaçape coloridas por 60 segundos.", "Pocket colored balls for 60 seconds.", "Emboca bolas de color durante 60 segundos."],
["A bola 8 encerra a partida.", "The 8 ball ends the game.", "La bola 8 termina la partida."],
["60 segundos", "60 seconds", "60 segundos"],
["Corrida de pontos", "Points race", "Carrera de puntos"],
["O relógio começa ao arrastar.", "The clock starts when you drag.", "El reloj empieza al arrastrar."],
["Faça combos e pegue a dourada para dobrar os pontos das próximas três coloridas.", "Make combos and catch the golden ball to double the points of the next three colored balls.", "Haz combos y atrapa la dorada para duplicar los puntos de las próximas tres de color."],
["O desafio muda à meia-noite.", "The challenge changes at midnight.", "El desafío cambia a medianoche."],
["Se ela cair, a corrida acaba antes dos 60 segundos.", "If it falls in, the race ends before 60 seconds.", "Si cae, la carrera termina antes de los 60 segundos."],
["Melhor de hoje", "Today's best", "Mejor de hoy"],
["Seu recorde", "Your best", "Tu récord"],
["Concluído", "Done", "Completado"],
["1 mesa vencida", "1 table won", "1 mesa ganada"],
["1 circuito", "1 circuit", "1 circuito"],
["Conquistas", "Awards", "Logros"],
["Partidas", "Games", "Partidas"],
["Encaçapadas", "Pocketed", "Embocadas"],
["Douradas", "Golden", "Doradas"],
["Maior combo", "Best combo", "Mayor combo"],
["Missões", "Missions", "Misiones"],
["Diários vencidos", "Dailies won", "Diarios ganados"],
["Histórico de recordes", "Record history", "Historial de récords"],
["Seus próximos recordes vão aparecer aqui.", "Your next records will show up here.", "Tus próximos récords aparecerán aquí."],
["Dados salvos neste dispositivo.", "Data saved on this device.", "Datos guardados en este dispositivo."],
["Treinos não entram nos totais.", "Practice doesn't count in the totals.", "Los entrenamientos no cuentan en los totales."],
["Pano", "Cloth", "Paño"],
["Bolas", "Balls", "Bolas"],
["Caçapa", "Pocket", "Tronera"],
["Prévia da mesa com os itens escolhidos", "Preview of the table with the chosen items", "Vista previa de la mesa con los artículos elegidos"],
["em uso", "in use", "en uso"],
["ver bloqueado", "see locked", "ver bloqueado"],
["Em uso", "In use", "En uso"],
["Prévia", "Preview", "Vista previa"],
["A última missão", "The last mission", "La última misión"],
["Desafio cumprido", "Challenge complete", "Desafío cumplido"],
["Pegue, nesta ordem, uma listrada, uma de tabela, uma à esquerda, uma no centro e uma com o dobro ativo.", "Catch, in this order, a striped ball, a bank shot, one on the left, one in the center and one with the double on.", "Atrapa, en este orden, una rayada, una de banda, una a la izquierda, una en el centro y una con el doble activo."],
["36 missões e 6 mesas vencidas.", "36 missions and 6 tables won.", "36 misiones y 6 mesas ganadas."],
["O próximo circuito traz novas cores no ritmo máximo.", "The next circuit brings new colors at top pace.", "El próximo circuito trae nuevos colores al ritmo máximo."],
["Volte amanhã para uma nova missão.", "Come back tomorrow for a new mission.", "Vuelve mañana por una nueva misión."],
["6 de 6 missões.", "6 of 6 missions.", "6 de 6 misiones."],
["Próxima mesa", "Next table", "Próxima mesa"],
["Sinuca Invertida · Sidekin Labs", "Sinuca Invertida · Sidekin Labs", "Sinuca Invertida · Sidekin Labs"],
["SINUCA INVERTIDA", "SINUCA INVERTIDA", "SINUCA INVERTIDA"],
["SINUCA", "SINUCA", "SINUCA"],
["INVERTIDA", "INVERTIDA", "INVERTIDA"],
["SIDEKIN LABS", "SIDEKIN LABS", "SIDEKIN LABS"],
["PONTOS", "POINTS", "PUNTOS"],
["Recorde", "Best", "Récord"],
["Ver mesas e missões", "See tables and missions", "Ver mesas y misiones"],
["Pausar", "Pause", "Pausar"],
["Pausar e ver missões", "Pause and see missions", "Pausar y ver misiones"],
["Ver missões e pausar", "See missions and pause", "Ver misiones y pausar"],
["Outra bola 8 a caminho!", "Another 8 ball is coming!", "¡Viene otra bola 8!"],
["OBJETIVO", "GOAL", "OBJETIVO"],
["Mesa de sinuca.", "Pool table.", "Mesa de billar."],
["Deslize para mover a caçapa ou use as setas esquerda e direita.", "Swipe to move the pocket or use the left and right arrows.", "Desliza para mover la tronera o usa las flechas izquierda y derecha."],
["Arraste para começar", "Drag to start", "Arrastra para empezar"],
["Arraste para mover a caçapa", "Drag to move the pocket", "Arrastra para mover la tronera"],
["JOGAR", "PLAY", "JUGAR"],
["Clube", "Club", "Club"],
["Estilo", "Style", "Estilo"],
["Estatísticas", "Stats", "Estadísticas"],
["Como jogar", "How to play", "Cómo jugar"],
["Idioma", "Language", "Idioma"],
["IDIOMA", "LANGUAGE", "IDIOMA"],
["Desligar som", "Sound off", "Apagar sonido"],
["Ligar som", "Sound on", "Encender sonido"],
["PAUSA", "PAUSED", "PAUSA"],
["Atualizar progresso", "Refresh progress", "Actualizar progreso"],
["Controle a caçapa", "Control the pocket", "Controla la tronera"],
["Arraste o dedo pela mesa para começar.", "Drag your finger across the table to start.", "Arrastra el dedo por la mesa para empezar."],
["Na primeira missão, pegue três coloridas alternando os lados.", "In the first mission, catch three colored balls on alternating sides.", "En la primera misión, atrapa tres de color alternando los lados."],
["Desvie da bola 8", "Dodge the 8 ball", "Esquiva la bola 8"],
["Se ela cair, a partida termina.", "If it falls in, the game is over.", "Si cae, la partida termina."],
["A segunda bola 8 aparece mais cedo nas mesas avançadas.", "The second 8 ball shows up sooner on advanced tables.", "La segunda bola 8 aparece antes en las mesas avanzadas."],
["Siga a faixa verde", "Follow the green strip", "Sigue la franja verde"],
["Uma colorida vale 100 pontos.", "A colored ball is worth 100 points.", "Una de color vale 100 puntos."],
["Ela vale 300 se tiver a cor, o número, o tipo ou a batida que a missão pede.", "It's worth 300 if it has the color, number, type or hit the mission asks for.", "Vale 300 si tiene el color, el número, el tipo o el golpe que pide la misión."],
["Se a missão pedir um lado, leve a caçapa até a área iluminada.", "If the mission asks for a side, take the pocket to the lit area.", "Si la misión pide un lado, lleva la tronera al área iluminada."],
["A dourada dá o dobro", "The golden ball doubles", "La dorada da el doble"],
["As próximas três coloridas valem 200 ou 600 pontos.", "The next three colored balls are worth 200 or 600 points.", "Las próximas tres de color valen 200 o 600 puntos."],
["36 missões em 6 mesas", "36 missions on 6 tables", "36 misiones en 6 mesas"],
["Ganhe uma taça por mesa e vença a final.", "Win a cup at each table and then the final.", "Gana una copa por mesa y vence en la final."],
["A faixa dourada mostra a missão.", "The golden strip shows the mission.", "La franja dorada muestra la misión."],
["Veja a próxima jogada na faixa verde.", "See the next move on the green strip.", "Mira la próxima jugada en la franja verde."],
["Toque no objetivo para pausar ou abra Missões no menu para treinar.", "Tap the goal to pause, or open Missions in the menu to practice.", "Toca el objetivo para pausar o abre Misiones en el menú para practicar."],
["Faça combos", "Make combos", "Haz combos"],
["O 3º acerto seguido dá +50, o 4º dá +100 e os demais dão +150 cada.", "The 3rd hit in a row gives +50, the 4th gives +100 and the rest give +150 each.", "El 3.er acierto seguido da +50, el 4.º da +100 y los demás dan +150 cada uno."],
["Uma colorida fora da meta zera o combo.", "A colored ball outside the goal resets the combo.", "Una de color fuera de la meta reinicia el combo."],
["Ver as missões de cada mesa", "See the missions of each table", "Ver las misiones de cada mesa"],
["Ver missões", "See missions", "Ver misiones"],
["Menu inicial", "Main menu", "Menú inicial"],
["Voltar", "Back", "Volver"],
["O progresso mudou em outra aba.", "Progress changed in another tab.", "El progreso cambió en otra pestaña."],
["Esta partida não será salva.", "This game won't be saved.", "Esta partida no se guardará."],
["Não foi possível salvar neste dispositivo.", "Couldn't save on this device.", "No se pudo guardar en este dispositivo."],
["Você pode perder o progresso ao sair.", "You may lose progress when you leave.", "Puedes perder el progreso al salir."],
["Duas bolas 8", "Two 8 balls", "Dos bolas 8"],
["Concluída", "Complete", "Completada"],
["concluída", "complete", "completada"],
["atual", "current", "actual"],
["Mesa atual", "Current table", "Mesa actual"],
["Ritmo máximo", "Top pace", "Ritmo máximo"],
["Toque na missão que quer treinar.", "Tap the mission you want to practice.", "Toca la misión que quieres practicar."],
["O treino não muda seu recorde nem o progresso.", "Practice doesn't change your best score or progress.", "El entrenamiento no cambia tu récord ni el progreso."],
["Ao vencer a última mesa, o próximo circuito começa com novas cores e ritmo máximo.", "When you win the last table, the next circuit starts with new colors and top pace.", "Al ganar la última mesa, el próximo circuito empieza con nuevos colores y ritmo máximo."],
["A velocidade sobe a cada missão.", "Speed goes up with each mission.", "La velocidad sube en cada misión."],
["Toque na meta para ver os detalhes.", "Tap the goal to see the details.", "Toca la meta para ver los detalles."],
["RECARREGAR", "RELOAD", "RECARGAR"],
["Recarregar o jogo", "Reload the game", "Recargar el juego"],
["Final", "Final", "Final"],
["Jogar campeonato", "Play championship", "Jugar campeonato"],
["Outra aba em uso", "Open in another tab", "Otra pestaña en uso"],
["Falha ao salvar", "Couldn't save", "Error al guardar"],
["ATUALIZAR", "REFRESH", "ACTUALIZAR"],
["Recarregar o progresso da outra aba", "Reload the progress from the other tab", "Recargar el progreso de la otra pestaña"],
["1 segundo restante", "1 second left", "Queda 1 segundo"],
["Treino", "Practice", "Entrenamiento"],
["Hoje", "Today", "Hoy"],
["DIÁRIO", "DAILY", "DIARIO"],
["TEMPO", "TIME", "TIEMPO"],
["TREINO", "PRACTICE", "PRÁCTICA"],
["PREPARANDO…", "GETTING READY…", "PREPARANDO…"],
["DESAFIO DIÁRIO", "DAILY CHALLENGE", "DESAFÍO DIARIO"],
["CONTRA O TEMPO", "TIME ATTACK", "CONTRA EL TIEMPO"],
["SEU ESTILO", "YOUR STYLE", "TU ESTILO"],
["SALA DE TROFÉUS", "TROPHY ROOM", "SALA DE TROFEOS"],
["ESTATÍSTICAS", "STATS", "ESTADÍSTICAS"],
["Escolher outro treino", "Choose another practice", "Elegir otro entrenamiento"],
["JOGAR DE NOVO", "PLAY AGAIN", "JUGAR DE NUEVO"],
["JOGAR DESAFIO", "PLAY CHALLENGE", "JUGAR DESAFÍO"],
["JOGAR 60 S", "PLAY 60 S", "JUGAR 60 S"],
["VOLTAR AO MENU", "BACK TO MENU", "VOLVER AL MENÚ"],
["TREINO EM PAUSA", "PRACTICE PAUSED", "PRÁCTICA EN PAUSA"],
["CONTINUAR", "CONTINUE", "CONTINUAR"],
["COMO JOGAR", "HOW TO PLAY", "CÓMO JUGAR"],
["MISSÕES", "MISSIONS", "MISIONES"],
["JOGAR CAMPEONATO", "PLAY CHAMPIONSHIP", "JUGAR CAMPEONATO"],
["ENTENDI", "GOT IT", "ENTENDIDO"],
["GRANDE FINAL", "GRAND FINAL", "GRAN FINAL"],
["MESA VENCIDA", "TABLE WON", "MESA GANADA"],
["JOGAR A FINAL", "PLAY THE FINAL", "JUGAR LA FINAL"],
["PRÓXIMA MESA", "NEXT TABLE", "PRÓXIMA MESA"],
["CAMPEÃO!", "CHAMPION!", "¡CAMPEÓN!"],
["VITÓRIA!", "VICTORY!", "¡VICTORIA!"],
["TEMPO ESGOTADO", "TIME'S UP", "SE ACABÓ EL TIEMPO"],
["TREINO CONCLUÍDO", "PRACTICE COMPLETE", "PRÁCTICA COMPLETADA"],
["A BOLA 8 CAIU", "THE 8 BALL FELL IN", "CAYÓ LA BOLA 8"],
["Melhor do dia!", "Best of the day!", "¡Mejor del día!"],
["Novo recorde!", "New best!", "¡Nuevo récord!"],
["Progresso", "Progress", "Progreso"],
["NOVO CIRCUITO", "NEW CIRCUIT", "NUEVO CIRCUITO"],
["Tempo esgotado!", "Time's up!", "¡Se acabó el tiempo!"],
["Tente de novo.", "Try again.", "Inténtalo de nuevo."],
["Desafio diário concluído!", "Daily challenge complete!", "¡Desafío diario completado!"],
["Circuito completo!", "Circuit complete!", "¡Circuito completo!"],
["Mesa vencida!", "Table won!", "¡Mesa ganada!"],
["ESQUERDA", "LEFT", "IZQUIERDA"],
["DIREITA", "RIGHT", "DERECHA"],
["MEIO", "MIDDLE", "MEDIO"],
["Em Estilo", "In Style", "En Estilo"],
["2×", "2×", "2×"],
["Sem anúncios", "No ads", "Sin anuncios"],
["Sem anúncios ✓", "No ads ✓", "Sin anuncios ✓"],
["Voltar ao jogo", "Back to the game", "Volver al juego"],
["Jogue sem anúncios", "Play without ads", "Juega sin anuncios"],
["Anúncios removidos", "Ads removed", "Anuncios eliminados"],
["Versão de teste • Compras desativadas. Apenas anúncios de demonstração.", "Test version • Purchases disabled. Demo ads only.", "Versión de prueba • Compras desactivadas. Solo anuncios de demostración."],
["Remover anúncios", "Remove ads", "Quitar anuncios"],
["Compra pendente", "Purchase pending", "Compra pendiente"],
["Restaurar compra", "Restore purchase", "Restaurar compra"],
["Opções de privacidade", "Privacy options", "Opciones de privacidad"],
["Política de privacidade", "Privacy policy", "Política de privacidad"],
["O Google Play processa as compras. O AdMob pode usar identificadores, dados de uso, diagnósticos e localização aproximada para anúncios e medição. Contato · hello@sidekinpets.com", "Google Play processes purchases. AdMob may use identifiers, usage data, diagnostics and approximate location for ads and measurement. Contact · hello@sidekinpets.com", "Google Play procesa las compras. AdMob puede usar identificadores, datos de uso, diagnósticos y ubicación aproximada para anuncios y medición. Contacto · hello@sidekinpets.com"],
["A compra está ativa neste jogo. Você pode restaurá-la em outro aparelho com a mesma conta do Google Play.", "The purchase is active in this game. You can restore it on another device with the same Google Play account.", "La compra está activa en este juego. Puedes restaurarla en otro dispositivo con la misma cuenta de Google Play."],
["Este jogo é grátis. Uma compra única remove os anúncios deste jogo para sempre. Sem assinatura. Para restaurar, use a mesma conta do Google Play.", "This game is free. A one-time purchase removes ads from this game forever. No subscription. To restore it, use the same Google Play account.", "Este juego es gratis. Una compra única quita los anuncios de este juego para siempre. Sin suscripción. Para restaurarla, usa la misma cuenta de Google Play."],
["Loja indisponível no momento. Você pode continuar jogando.", "The store is unavailable right now. You can keep playing.", "La tienda no está disponible en este momento. Puedes seguir jugando."],
["Pagamento pendente. Aguarde a confirmação do Google Play.", "Payment pending. Please wait for Google Play to confirm it.", "Pago pendiente. Espera la confirmación de Google Play."],
["Google Play indisponível. Tente novamente mais tarde.", "Google Play is unavailable. Please try again later.", "Google Play no está disponible. Inténtalo más tarde."],
["Compra restaurada. Anúncios removidos.", "Purchase restored. Ads removed.", "Compra restaurada. Anuncios eliminados."],
["Anúncios removidos.", "Ads removed.", "Anuncios eliminados."],
["Os anúncios já foram removidos.", "Ads have already been removed.", "Los anuncios ya fueron eliminados."],
["Nenhuma compra encontrada nesta conta do Google Play.", "No purchase found on this Google Play account.", "No se encontró ninguna compra en esta cuenta de Google Play."],
["Conferindo as compras no Google Play…", "Checking purchases on Google Play…", "Comprobando las compras en Google Play…"],
["Compra cancelada.", "Purchase cancelled.", "Compra cancelada."],
["Não foi possível carregar as opções de privacidade.", "Could not load the privacy options.", "No se pudieron cargar las opciones de privacidad."],
["O Google não solicitou opções adicionais de privacidade.", "Google did not request additional privacy options.", "Google no solicitó opciones de privacidad adicionales."],
["Remover", "Remove", "Quitar"]], MODELOS=[
["Pegue a {t}", "Catch the {t}", "Atrapa la {t}"],
["Pegue 1 {t}", "Catch 1 {t}", "Atrapa 1 {t}"],
["Pegue 1 {t} e 1 {t}", "Catch 1 {t} and 1 {t}", "Atrapa 1 {t} y 1 {t}"],
["{t} + {t}", "{t} + {t}", "{t} + {t}"],
["{t} e {t}", "{t} and {t}", "{t} y {t}"],
["Falta a {t}", "Missing: {t}", "Falta la {t}"],
["Pegue {n} em {n} s", "Catch {n} in {n} s", "Atrapa {n} en {n} s"],
["{n} coloridas em {n} s", "{n} colored in {n} s", "{n} de color en {n} s"],
["Faltam {n} coloridas", "{n} colored to go", "Faltan {n} de color"],
["Pegue {n} coloridas", "Catch {n} colored", "Atrapa {n} de color"],
["Ela inicia os {n} s", "It starts the {n} s", "Inicia los {n} s"],
["Restam {n} s", "{n} s left", "Quedan {n} s"],
["Some {n} pts", "Score {n} pts", "Suma {n} pts"],
["+{n} pontos", "+{n} points", "+{n} puntos"],
["+{n} pts", "+{n} pts", "+{n} pts"],
["{n} s", "{n} s", "{n} s"],
["{n} segundos restantes", "{n} seconds left", "Quedan {n} segundos"],
["Restam {n} segundos.", "{n} seconds left.", "Quedan {n} segundos."],
["Dobro por mais {n} jogadas", "Double for {n} more moves", "Doble por {n} jugadas más"],
["{n} pontos de bônus", "{n} bonus points", "{n} puntos de bono"],
["{n} bola", "{n} ball", "{n} bola"],
["{n} bolas", "{n} balls", "{n} bolas"],
["MESA {n}", "TABLE {n}", "MESA {n}"],
["Mesa {n}", "Table {n}", "Mesa {n}"],
["Recorde {n}", "Best {n}", "Récord {n}"],
["Melhor do dia {n}", "Best of the day {n}", "Mejor del día {n}"],
["Combo {n}", "Combo {n}", "Combo {n}"],
["2ª bola 8 após {n} coloridas", "2nd 8 ball after {n} colored", "2.ª bola 8 tras {n} de color"],
["Circuito {n}", "Circuit {n}", "Circuito {n}"],
["{n} de 36 concluídas", "{n} of 36 complete", "{n} de 36 completadas"],
["Ritmo {n}/6", "Pace {n}/6", "Ritmo {n}/6"],
["Após a missão {n}", "After mission {n}", "Tras la misión {n}"],
["Treinar missão {n}", "Practice mission {n}", "Practicar misión {n}"],
["Treino {n}/36", "Practice {n}/36", "Entrenamiento {n}/36"],
["Missão {n}/36", "Mission {n}/36", "Misión {n}/36"],
["Missão {n} de 36", "Mission {n} of 36", "Misión {n} de 36"],
["Missão {n} de 36.", "Mission {n} of 36.", "Misión {n} de 36."],
["Missão {n}", "Mission {n}", "Misión {n}"],
["Missão {n} concluída!", "Mission {n} complete!", "¡Misión {n} completada!"],
["{n} mesas vencidas", "{n} tables won", "{n} mesas ganadas"],
["{n} circuitos", "{n} circuits", "{n} circuitos"],
["Campeão do circuito {n}", "Champion of circuit {n}", "Campeón del circuito {n}"],
["Troféu {t}", "{t} trophy", "Trofeo {t}"],
["A dourada volta após mais {n} colorida.", "The golden ball returns after {n} more colored ball.", "La dorada vuelve tras {n} de color más."],
["A dourada volta após mais {n} coloridas.", "The golden ball returns after {n} more colored balls.", "La dorada vuelve tras {n} de color más."],
["{t}! +{n}", "{t}! +{n}", "¡{t}! +{n}"],
["ALVO +{n}", "TARGET +{n}", "OBJETIVO +{n}"],
["+{n}", "+{n}", "+{n}"],
["{n}/{n}", "{n}/{n}", "{n}/{n}"],
["ALVO +{n} +{n}", "TARGET +{n} +{n}", "OBJETIVO +{n} +{n}"],
["+{n} +{n}", "+{n} +{n}", "+{n} +{n}"]];
  const CHAVE='sidekin-idioma', LINGUAS=['pt','en','es'], TAG={pt:'pt-BR',en:'en',es:'es-419'};
  const LETRA=/[A-Za-zÀ-ÿ]/, NUM='\\d{1,3}(?:\\.\\d{3})+(?:,\\d+)?|\\d+(?:,\\d+)?';
  const CAMPO={n:'('+NUM+')',m:'(\\d\\d/\\d\\d)',t:'([^.!?·•]+?)',x:'((?:(?![!?] |\\d\\. |[^ .]{3,}\\. ).)+?)'};
  const tabela=new Map(TEXTOS.map(l=>[l[0],l]));
  const modelos=MODELOS.map(l=>({
    re:new RegExp('^'+l[0].replace(/[.*+?^$()|[\]\\\/]/g,'\\$&').replace(/\{([nmtx])\}/g,(_,k)=>CAMPO[k])+'$'),
    tipos:[...l[0].matchAll(/\{([nmtx])\}/g)].map(m=>m[1]), ponto:/[·•]/.test(l[0]), l}));
  let codigo='en', i=1, guardados=new Map();
  function escolhido(){
    try{const v=localStorage.getItem(CHAVE);if(LINGUAS.includes(v))return v}catch{}
    const d=(navigator.language||'en').slice(0,2).toLowerCase();
    return LINGUAS.includes(d)?d:'en';
  }
  // 1.234,5 em português; 1,234.5 em inglês e no espanhol da América Latina.
  const numeros=s=>s.replace(new RegExp(NUM,'g'),n=>n.replace(/[.,]/g,c=>c==='.'?',':'.'));
  const data=s=>codigo==='en'?s.replace(/(\d\d)\/(\d\d)/,'$2/$1'):s;
  function pedacos(s,corte){
    const p=s.split(corte);
    if(p.length<2)return null;
    const r=p.map(x=>x.trim()?tenta(x.trim()):'');
    return r.every(x=>x!==null)?p.map((x,k)=>x.trim()?x.replace(x.trim(),()=>r[k]):x).join(''):null;
  }
  // Nome de jogador: fica como foi escrito, a não ser que seja um nome do próprio jogo ("Você", "Jogador 2").
  function nome(s){
    const l=tabela.get(s), d=/^(\D+ )(\d+)$/.exec(s), m=d&&modelos.find(x=>x.l[0]===d[1]+'{n}');
    return l?l[i]:m?m.l[i].replace('{n}',d[2]):s;
  }
  function tenta(s){
    const l=tabela.get(s);
    if(l)return l[i];
    if(!LETRA.test(s))return /(\d+\.){3}\d/.test(s)?s:numeros(s);  // endereço de rede não é número
    const ponto=/[·•]/.test(s);
    for(const m of modelos){
      if(m.ponto!==ponto)continue;
      const r=m.re.exec(s);
      if(!r)continue;
      const v=m.tipos.map((tipo,j)=>tipo==='x'?nome(r[j+1]):tipo==='t'?tenta(r[j+1]):tipo==='m'?data(r[j+1]):numeros(r[j+1]));
      if(v.includes(null))continue;
      let k=0;
      return m.l[i].replace(/\{[nmtx]\}/g,()=>v[k++]);
    }
    const a=/^([✓★💥\s]+)?(.*?)(\s*[✓★]+)?$/u.exec(s);
    if(a&&(a[1]||a[3])){const x=tenta(a[2]);return x===null?null:(a[1]||'')+x+(a[3]||'')}
    if(ponto)return pedacos(s,/(\s*[·•]\s*)/);
    // Frases seguidas: procura um corte em que as duas partes sejam conhecidas.
    for(const m of s.matchAll(/(?<=[.!?])\s+/g)){
      const antes=tenta(s.slice(0,m.index)),depois=antes===null?null:tenta(s.slice(m.index+m[0].length));
      if(depois!==null)return antes+m[0]+depois;
    }
    if(s.endsWith('.')){const x=tenta(s.slice(0,-1));if(x!==null)return /[.!?]$/.test(x)?x:x+'.'}
    const lista=pedacos(s,/(,\s)/);
    if(lista!==null)return lista;
    if(s===s.toUpperCase()&&s!==s.toLowerCase()){
      const b=s.toLowerCase(),c=b[0].toUpperCase()+b.slice(1),x=c===s?null:tenta(c);
      if(x!==null)return x.toUpperCase();
    }
    return null;
  }
  function t(texto){
    texto=String(texto);
    if(codigo==='pt'||!texto)return texto;
    let v=guardados.get(texto);
    if(v===undefined){
      const s=texto.trim();
      let r=s?tenta(s):s;
      if(r===null&&/\s\s|\n/.test(s))r=tenta(s.replace(/\s+/g,' '));
      if(r===null){api.aoFaltar?.(s);r=s}
      v=s?texto.replace(s,()=>r):texto;
      if(guardados.size>1500)guardados.clear();
      guardados.set(texto,v);
    }
    return v;
  }
  // Página: cada texto guarda o original em português, para poder trocar de idioma a qualquer hora.
  const ATRIB=['aria-label','title','alt','placeholder'], nos=new WeakMap(), atributos=new WeakMap();
  const fora=n=>!!(n.nodeType===1?n:n.parentElement)?.closest('script,style,textarea,[translate=no]');
  function no(n){
    const g=nos.get(n), pt=g&&g.saida===n.nodeValue?g.pt:n.nodeValue;
    if(!g&&!/\S/.test(pt)||fora(n))return;
    const saida=t(pt);
    nos.set(n,{pt,saida});
    if(saida!==n.nodeValue)n.nodeValue=saida;
  }
  function atrib(e){
    for(const a of ATRIB){
      const v=e.getAttribute(a);
      if(!v)continue;
      let g=atributos.get(e);if(!g)atributos.set(e,g={});
      const pt=g[a]&&g[a].saida===v?g[a].pt:v, saida=t(pt);
      g[a]={pt,saida};
      if(saida!==v)e.setAttribute(a,saida);
    }
  }
  function ramo(raiz){
    if(raiz.nodeType===3){no(raiz);return}
    if(raiz.nodeType!==1||fora(raiz))return;
    const w=document.createTreeWalker(raiz,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);
    for(let n=raiz;n;n=w.nextNode())n.nodeType===3?no(n):atrib(n);
  }
  function observar(){
    ramo(document.body);
    new MutationObserver(lista=>{
      if(codigo==='pt')return;
      for(const m of lista){
        if(m.type==='childList')for(const n of m.addedNodes)ramo(n);
        else if(m.type==='characterData')no(m.target);
        else if(!fora(m.target))atrib(m.target);
      }
    }).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATRIB});
  }
  // Texto desenhado em canvas passa pela mesma lista.
  const P=CanvasRenderingContext2D.prototype;
  for(const f of ['fillText','strokeText','measureText']){
    const original=P[f];
    P[f]=function(texto,...resto){return original.call(this,t(texto),...resto)};
  }
  function avisa(){
    document.documentElement.lang=TAG[codigo];
    try{window.SidekinAndroid?.language?.(codigo)}catch{}
  }
  const api=window.SidekinIdioma={
    get codigo(){return codigo}, linguas:LINGUAS, nomes:{pt:'Português',en:'English',es:'Español'}, t, aoFaltar:null,
    escolher(novo){
      if(!LINGUAS.includes(novo))return;
      try{localStorage.setItem(CHAVE,novo)}catch{}
      codigo=novo;i=LINGUAS.indexOf(novo);guardados.clear();avisa();ramo(document.body);
      window.dispatchEvent(new Event('sidekin:idioma'));
    }
  };
  codigo=escolhido();i=LINGUAS.indexOf(codigo);avisa();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',observar,{once:true});else observar();
})();
