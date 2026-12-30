'use strict';
/* solucoes.js */
// Uma rota de ouro por ilha: ajustes (espelho*8+direção) e, por último, o disparo.
const soluções=[[1],[8,1],[14,1],[9,23,0],[9,0],[9,23,0],[8,16,1],[9,16,6],[9,16,24,1],[8,7],[8,16,24,2],[12,20,1],[8,16,24,0],[14,16,28,0],[14,16,24,1],[8,16,6],[14,18,1],[8,17,2],[10,22,7],[10,20,0],[8,16,7],[9,22,0],[9,23,1],[9,20,6],[14,23,2],[8,16,31,7],[8,22,0],[8,23,28,7],[8,16,27,1],[8,16,27,0],[9,23,0],[9,16,0],[10,22,1],[10,23,0],[10,16,28,7],[8,22,1],[8,16,24,6],[8,20,24,6],[10,23,2],[15,16,24,2],[14,17,1],[10,20,7],[8,16,25,2],[14,16,28,6],[11,23,29,1],[8,16,30,0],[9,16,7],[8,16,25,0],[8,22,24,6],[8,23,24,0],[10,16,7],[12,20,24,0],[8,16,24,1],[12,16,28,0],[15,16,24,0],[9,16,24,1],[14,16,24,1],[13,22,0],[8,16,31,0],[13,16,28,1]];

/* es.js */
// Espanhol (América Latina). A chave é o texto em inglês; os textos montados com números ficam em REGRAS.
const ES={
"Progress updated": "Progreso actualizado",
"Another tab saved a game. Reopen to use your latest progress.": "Otra pestaña guardó una partida. Vuelve a abrir el juego para usar tu progreso más reciente.",
"Reopen game": "Volver a abrir",
"Storage unavailable. Progress lasts only in this window.": "Sin acceso al almacenamiento. El progreso solo dura en esta ventana.",
"Standard": "Sin lente",
"Tide lens": "Lente de marea",
"Reserve": "Reserva",
"Pause and menu": "Pausa y menú",
"Restart": "Reiniciar",
"Light the beacon": "Enciende el faro",
"Duel": "Desafío",
"Island": "Isla",
"Attempts": "Intentos",
"Crystals": "Cristales",
"Drag the gold mirror to aim. Release to fire.": "Arrastra el espejo dorado para apuntar. Suelta para disparar.",
"Try the right diagonal to reach both crystals.": "Prueba la diagonal derecha para tocar los dos cristales.",
"Turn the mirrors. Drag the sun at the bottom to fire.": "Ajusta los espejos. Arrastra el sol de la base para disparar.",
"Turn the gold mirror on the left. The pink prism splits light.": "Gira el espejo dorado de la izquierda. El prisma rosa divide la luz.",
"Avoid the rock. Two paths lead to the prism.": "Esquiva la roca. Hay dos caminos hasta el prisma.",
"Two mirrors to turn. Beams can cross.": "Dos espejos para girar. Los rayos pueden cruzarse.",
"Trace both paths out of the pink prism.": "Sigue las dos salidas del prisma rosa.",
"One branch must reach the key before the other hits the lock.": "Una rama debe tomar la llave antes de que la otra llegue al candado.",
"Light keeps its direction through whirlpools.": "Al salir del remolino, la luz mantiene su dirección.",
"Orange arrows turn the beam 90° in the direction shown.": "La flecha naranja gira la luz 90° en el sentido indicado.",
"Green channels only pass light in the arrow direction.": "El paso verde solo acepta luz en el sentido de las flechas.",
"Hit the blue hexagon from two different directions.": "Haz que la luz llegue al hexágono azul por dos lados.",
"Even one branch touching a red mine spoils the shot.": "Si una sola rama toca la mina roja, el disparo falla.",
"One shot. Collect both crystals and light all beacons.": "Un disparo. Toma los dos cristales y enciende los faros.",
"Rival": "Rival",
"crystals": "cristales",
"Follow the light…": "Sigue la luz…",
"attempt": "intento",
"attempts": "intentos",
"Mirror set. Drag the sun at the bottom to fire.": "Espejo ajustado. Arrastra el sol de la base para disparar.",
"The island awakens!": "¡La isla despertó!",
"Mine hit. Redirect the spare branch.": "Tocaste la mina. Desvía la rama que sobra.",
"Wrong way. Approach the channel from the other side.": "Sentido contrario. Entra por el otro lado del paso.",
"Send light to the hexagon from one more side.": "El hexágono necesita luz de un lado más.",
"Light hit the lock before the key.": "La luz llegó al candado antes que a la llave.",
"A rock blocked the light. Try another angle.": "La roca bloqueó la luz. Prueba otro ángulo.",
"Follow a blue arrow toward the pink prism.": "Sigue una flecha azul hasta el prisma rosa.",
"The beam missed. Follow the arrows.": "El rayo se perdió. Sigue el sentido de las flechas.",
"Mine hit!": "¡Mina alcanzada!",
"The harbor shines again!": "¡El puerto vuelve a brillar!",
"Turn 90° clockwise.": "Curva de 90° a la derecha.",
"Turn 90° counterclockwise.": "Curva de 90° a la izquierda.",
"Send in two rays from different sides to activate the exit.": "Une dos rayos de lados distintos para activar la salida.",
"Mine. Keep all branches away.": "Mina. Que ninguna rama la toque.",
"One-way channel. Follow the green arrow.": "Paso de un solo sentido. Sigue la flecha verde.",
"Prism. Every arrow sends out one branch.": "Prisma. Cada flecha emite una rama.",
"Light exits the other whirlpool in the same direction.": "La luz sale por el otro remolino, en la misma dirección.",
"Light follows the blue arrow.": "La luz gira hacia donde apunta la flecha azul.",
"The rock stops the light.": "La roca bloquea la luz.",
"Light every beacon with one beam.": "Enciende todos los faros con el mismo rayo.",
"Collect both crystals to earn a star.": "Toma los dos cristales para ganar una estrella.",
"Reach the key before the beam arrives here.": "Toma la llave antes de que el rayo llegue aquí.",
"The key opens locks for this shot.": "La llave abre los candados en este disparo.",
"Start on a gold circle.": "Empieza en un círculo dorado.",
"Drag to turn. This mirror does not fire.": "Arrastra para girar. Este espejo no dispara.",
"Release to fire. Return to the center to cancel.": "Suelta para disparar. Vuelve al centro para cancelar.",
"Back": "Volver",
"Paused": "Pausa",
"All in one beam": "Todos en un rayo",
"Resume": "Continuar",
"How to play": "Cómo jugar",
"Settings": "Ajustes",
"Islands": "Islas",
"Crossings": "Travesías",
"Main menu": "Menú principal",
"Light every beacon with a single beam. Drag a gold mirror in the direction you want light to travel. Adjust as many times as you like.": "Enciende todos los faros con un solo rayo. Arrastra cada espejo dorado en la dirección que debe seguir la luz. Puedes ajustarlos cuantas veces quieras.",
"Drag the gold sun at the bottom and release to fire. Return to the center to cancel. Miss even one beacon and all the lights go out. Only mirror positions carry over.": "Para disparar, arrastra el sol dorado de la base y suelta. Vuelve al centro para cancelar. Si falta un faro, todas las luces se apagan. Solo se conserva la posición de los espejos.",
"Pink prisms split light. Blue arrows redirect it. Whirlpools keep its direction. Hit the key before the lock.": "El prisma rosa divide la luz. Las flechas azules la desvían. Los remolinos mantienen su dirección. Toma la llave antes de llegar al candado.",
"Tap an object to see what it does. Orange bends turn the beam by 90°. Green channels only allow one direction.": "Toca una pieza para ver qué hace. Las curvas naranjas giran el rayo 90°. El paso verde solo acepta un sentido.",
"Blue hexagons need light from two different sides. Hitting a red mine with any branch spoils the entire shot.": "El hexágono azul necesita luz de dos lados distintos. Si una rama toca la mina roja, falla todo el disparo.",
"One star for a win, one for both crystals in that beam, and a third for solving on your first try.": "Una estrella por ganar, otra por los dos cristales en el mismo rayo y la tercera por resolverla a la primera.",
"On": "Sí",
"Off": "No",
"Language": "Idioma",
"Music": "Música",
"Sound effects": "Efectos de sonido",
"Vibration": "Vibración",
"Reduce motion": "Reducir movimiento",
"First light": "Primera luz",
"Light one island.": "Enciende una isla.",
"Perfect route": "Ruta perfecta",
"Get one gold.": "Consigue un oro.",
"Lens master": "Maestro de las lentes",
"Own both tools.": "Ten las dos herramientas.",
"Wings spread": "Alas abiertas",
"Light Glass wings.": "Ilumina Alas de vidrio.",
"Safe harbor": "Puerto seguro",
"Bring the fleet home.": "Trae la flota de vuelta.",
"Rivals": "Rivales",
"Match or beat a challenge.": "Iguala o supera un desafío.",
"Constellation": "Constelación",
"Gold on the first 15 islands.": "Oro en las primeras 15 islas.",
"True north": "Norte verdadero",
"Cross the fjords.": "Cruza los fiordos.",
"Two lights": "Dos luces",
"Cross the valley.": "Atraviesa el valle.",
"Reunited fleet": "Flota reunida",
"Light all 60 islands.": "Enciende las 60 islas.",
"Golden sky": "Cielo de oro",
"Gold on all 60 islands.": "Oro en las 60 islas.",
"First pennant": "La primera bandera",
"Finish a crossing.": "Completa una travesía.",
"Admiral": "Almirante",
"Collect all 12 pennants.": "Consigue las 12 banderas.",
"Trophies": "Logros",
"Preview every turn before releasing.": "Mira todas las curvas del rayo antes de soltar.",
"Get an extra attempt. You still need to light all beacons together.": "Gana un intento extra. Los faros aún deben encenderse juntos.",
"In use": "En uso",
"Use": "Usar",
"Workshop": "Taller",
"Choose one tool for your next round. You can switch later.": "Elige una herramienta para la próxima partida. Puedes cambiarla después.",
"Beam color · visual only": "Color del rayo · efecto visual",
"Sun": "Sol",
"Sea": "Mar",
"Rose": "Rosa",
"Each new island gives 2 pearls. First gold on each island adds 1. No cash value.": "Cada isla nueva da 2 perlas. El primer oro de cada isla suma 1. Sin valor en dinero.",
"pearl": "perla",
"pearls": "perlas",
"Last attempt": "Último intento",
"The beam hit a mine.": "El rayo tocó una mina.",
"Round over. Beacons in one beam": "Fin de la ronda. Faros en un mismo rayo",
"Try again": "Reintentar",
"You beat it!": "¡Lo superaste!",
"A tie!": "¡Empate!",
"Island lit": "Isla encendida",
"Golden route!": "¡Ruta de oro!",
"Island lit!": "¡Isla encendida!",
" pearl": " perla",
" · House lit": " · Casa encendida",
"Best": "Récord",
" · Your best was ": " · Tu récord era ",
"Play again": "Jugar de nuevo",
"Return to port": "Volver al puerto",
"Next island": "Próxima isla",
"First try": "A la primera",
"Choose my tool": "Elegir mi herramienta",
"Retry": "Repetir",
"Challenge": "Desafío",
"Menu": "Menú",
"Licenses": "Licencias",
"Journey’s end": "Fin de la travesía",
"All safe": "Todos a salvo",
"Credits": "Créditos",
"The last beacon lit up the reefs. From the fjords to the valley, sixty islands answered. The last boat sailed home at sunrise.": "El último faro iluminó los arrecifes. De los fiordos al valle, sesenta islas respondieron a la señal. Al amanecer, el último barco volvió a casa.",
"Font licenses": "Licencias de las fuentes",
"Earn a pennant for each crossing and go for gold on all 60 islands.": "Gana una bandera por travesía y consigue oro en las 60 islas.",
"View crossings": "Ver travesías",
"View trophies": "Ver logros",
"No account": "Sin cuenta",
"Type or paste the code. Play the same island with the same gear. Get more crystals, or break a tie with fewer attempts.": "Escribe o pega el código. Juegas la misma isla con el mismo equipo. Gana con más cristales o, si hay empate, con menos intentos.",
"Open challenge": "Abrir desafío",
"That challenge uses the old rules. Ask for a new code.": "Ese desafío usa las reglas antiguas. Pide un código nuevo.",
"Invalid code. Enter an FL2 or FL3 code.": "Código no válido. Usa un código FL2 o FL3.",
"beacon": "faro",
"beacons": "faros",
"One beam. Can you beat it?": "Un solo rayo. ¿Puedes superarlo?",
"Share": "Compartir",
"Use Copy or Save.": "Usa Copiar o Guardar.",
"Copy invite": "Copiar invitación",
"Invite copied!": "¡Invitación copiada!",
"Select the text and tap Copy.": "Selecciona el texto y toca Copiar.",
"Save card": "Guardar tarjeta",
"One beam. Can you beat me?": "Un solo rayo. ¿Me superas?",
"Revisit islands": "Volver a las islas",
"Continue": "Continuar",
"Play": "Jugar",
"gold": "oros",
"Island ": "Isla ",
"Enter code": "Usar código",
"Moonlit Bay": "Bahía de la Luna",
"Guide the fleet home with a single beam.": "Un solo rayo para guiar la flota de vuelta al puerto.",
"Northern Fjords": "Fiordos del Norte",
"Ride the current and find the one-way channels.": "La corriente hace girar la luz. Encuentra el sentido del paso.",
"Mist Valley": "Valle de la Bruma",
"Bring two branches together to power a junction.": "Une dos ramas para encender la salida de la confluencia.",
"Fire Reefs": "Arrecifes de Fuego",
"Keep every ray away from the mines and reach the volcano.": "Aleja cada rayo de las minas y lleva la flota hasta el volcán.",
"First sail": "Primera vela",
"Cross paths": "En cruz",
"Golden key": "Llave de oro",
"Two worlds": "Entre mundos",
"Compass": "Brújula",
"Undertow": "Resaca",
"Polar north": "Norte polar",
"The meeting": "La unión",
"Three exits": "Tres salidas",
"Fog bank": "Banco de niebla",
"Spark": "Chispa",
"No margin": "Sin margen",
"Pennants": "Banderas",
"Three islands in a row. One shot each, no lens. Collect both crystals on each island. A miss restarts this crossing.": "Tres islas seguidas. Un disparo por isla, sin lente. Toma los dos cristales en cada una. Si fallas, la travesía empieza de nuevo.",
"Routes 1–6": "Rutas 1–6",
"Routes 7–12": "Rutas 7–12",
"Crossing complete!": "¡Travesía completa!",
"Perfect route!": "¡Ruta perfecta!",
"Streak over": "Fin de la racha",
"Your pennant is flying on the boat.": "Tu nueva bandera ya está en el barco.",
"A branch hit a mine.": "Una de las ramas tocó una mina.",
"You need both crystals in the same beam.": "Faltaron los dos cristales en el mismo rayo.",
"All crossings": "Ver travesías",
"Keep sailing": "Seguir el viaje",
"Restart crossing": "Reiniciar travesía",
"Other crossings": "Otras travesías",
"Locked": "Cerrada",
"Replay": "Repetir",
"Region": "Región",
"Twin lights": "Luces gemelas",
"Rocky cape": "Cabo de piedra",
"Second needle": "Segunda aguja",
"Crossing": "Cruce",
"Glass wings": "Alas de vidrio",
"Three keepers": "Tres vigías",
"The lock": "La esclusa",
"Trident": "Tridente",
"Violet passage": "Pasaje violeta",
"Double dawn": "Doble aurora",
"Crown of night": "Corona de la noche",
"Reverse tide": "Marea inversa",
"Five winds": "Cinco vientos",
"Final eclipse": "Último eclipse",
"Turning tide": "Giro de marea",
"Salt fan": "Abanico de sal",
"Eye of the tide": "Ojo de la marea",
"Locked quay": "Muelle cerrado",
"One way": "Un solo sentido",
"Crosswind": "Viento cruzado",
"Meeting point": "Punto de encuentro",
"Coral vault": "Cofre de coral",
"Cape bend": "Curva del cabo",
"Moon tunnel": "Túnel de la luna",
"Two locks": "Dos candados",
"Foam trail": "Estela de espuma",
"Wind shift": "Cambio de viento",
"Compass rose": "Rosa de los vientos",
"Confluence": "Confluencia",
"Third branch": "Tercer brazo",
"Rocky gap": "Paso entre rocas",
"Crosscurrent": "Contracorriente",
"East Point": "Punta este",
"Water tunnel": "Túnel de agua",
"The messenger": "El mensajero",
"Distant key": "Llave lejana",
"Two tides": "Dos mareas",
"Trading shores": "Orillas cambiadas",
"Echo play": "Juego de ecos",
"Watch light": "Luz de vigía",
"Twin deltas": "Doble delta",
"Late arrival": "Contratiempo",
"Glass sky": "Cielo de vidrio",
"Red tide": "Marea roja",
"Short fuse": "Mecha corta",
"All hands": "Tripulación",
"Hard to port": "Todo a babor",
"Offbeat": "A contratiempo",
"Seabed": "Fondo del mar",
"Shipyard": "El astillero",
"Narrow escape": "Por un pelo",
"Green light": "Luz verde",
"The narrows": "Canal estrecho",
"Light knots": "Nudos de luz",
"Jagged coast": "Costa recortada",
"Late tide": "Marea tardía",
"Ghost harbor": "Puerto fantasma",
"Daybreak": "Amanecer",
"Aim at the lighthouse, or turn right to catch both crystals.": "Apunta al faro o desvíate por la derecha para tomar los dos cristales.",
"Point the left mirror at the beacon. Which arrow reaches the prism around the rock?": "Gira el espejo de la izquierda hacia el faro. ¿Qué flecha llega al prisma sin pasar por la roca?",
"Split the light before it reaches the shore. Trace the paths from the prism.": "La luz debe dividirse antes de llegar a la costa. Sigue las salidas del prisma.",
"Aim both side mirrors inward. Rocks block the direct route.": "Apunta los dos espejos laterales hacia adentro. Las rocas impiden el camino recto.",
"The right arrow reaches the left beacon. Cross the paths.": "La flecha de la derecha ya alcanza el faro izquierdo. Cruza los caminos.",
"Both tips turn back down. Aim the side mirrors inward.": "Las puntas del prisma vuelven hacia abajo. Apunta los espejos laterales hacia adentro.",
"One prism must feed the other. Follow the crystal’s diagonal.": "Un prisma debe alimentar al otro. Sigue la diagonal del cristal.",
"One branch takes the key diagonally. Send the other diagonally through the lock.": "Una rama toma la llave en diagonal. La otra también debe subir en diagonal.",
"The direct route reaches the lock too soon. Take a detour on the left.": "El camino directo llega demasiado pronto al candado. Desvíate por la izquierda.",
"Enter the left whirlpool from below. Light keeps its direction.": "Entra en el remolino izquierdo desde abajo. La luz sale en la misma dirección.",
"Both ends of the violet shortcut work. Find the route through both crystals.": "El atajo violeta tiene dos entradas. Busca la que pasa por los cristales.",
"Leave the whirlpool toward the middle prism. Aim at the lower beacons from the corners.": "Sal del remolino hacia el prisma central. Desde las esquinas, apunta a los faros de abajo.",
"Send light into both whirlpools at once.": "Haz que la luz entre en los dos remolinos a la vez.",
"Aim the lower central mirror at the key. The upper one receives light from the right.": "Envía la luz del espejo central inferior a la llave. El superior recibe la luz desde la derecha.",
"Reach the prism through the whirlpools. Delay the left branch via the blue arrow.": "Llega al prisma por los remolinos. Retrasa la rama izquierda pasando por la flecha azul.",
"Start left. Each bend turns the incoming ray a quarter turn clockwise.": "Empieza por la izquierda. Cada curva gira la luz un cuarto de vuelta a la derecha.",
"Enter the left bend from the right. Take the lower mirror to reach both crystals.": "Entra en la curva izquierda por el lado derecho. Para tomar los cristales, usa el espejo de abajo.",
"Both bends turn the light inward. Redirect one branch before they meet.": "Las dos curvas llevan la luz hacia adentro. Desvía una rama antes de que se encuentren.",
"The middle bend accepts light from either side. Aim both mirrors at it.": "La curva del medio puede recibir luz de los dos lados. Apunta los dos espejos hacia ella.",
"Send the branch with the key through the lock. The other one can turn down.": "La rama que toma la llave debe pasar por el candado. La otra puede bajar.",
"Light only passes in the direction of the arrow. Enter the prism from below.": "La luz solo pasa en el sentido de la flecha. Entra en el prisma desde abajo.",
"Use the diagonal passage. The route along the left edge picks up both crystals.": "Usa el paso diagonal. El camino por el borde izquierdo toma los dos cristales.",
"Point both mirrors toward the same crystal. Each ray takes its own passage.": "Apunta los dos espejos al mismo cristal. Cada rayo cruza un paso distinto.",
"Try to reach the key before the second split.": "Intenta llegar a la llave antes de dividir la luz por segunda vez.",
"Cross the passage from right to left. One branch needs another turn before it climbs.": "Cruza el paso de derecha a izquierda. Una rama gira otra vez antes de subir.",
"Reach the right beacon through the left whirlpool. Two beacons need the upper prism.": "Usa el remolino izquierdo para llegar al faro derecho. Dos faros dependen del prisma de arriba.",
"One key opens both routes. Enter the bend from its right side.": "Una llave abre los dos caminos. La luz debe llegar a la curva por la derecha.",
"Activate the left prism first. Find the key beyond the whirlpool.": "Activa primero el prisma izquierdo. La llave está después del remolino.",
"The lower right bend must receive light diagonally. Find a detour through the center.": "La curva inferior derecha debe recibir la luz en diagonal. Busca un desvío por el centro.",
"Feed the central bend from opposite sides. Each ray will reach a different prism.": "Envía dos ramas a lados opuestos de la curva central. Cada una alimenta un prisma distinto.",
"Aim one ray from each side at the junction. Both lights must come on.": "Lleva un rayo de cada lado a la confluencia. Las dos luces deben encenderse.",
"One ray already touches the junction. Save the right mirror for the beacon.": "Un rayo ya toca la confluencia. Reserva el espejo derecho para el faro.",
"Bring the two rays together between the rocks before heading up.": "Haz que los rayos pasen entre las dos rocas antes de subir.",
"The current on the left turns north. Aim the far mirror diagonally.": "La corriente de la izquierda gira hacia arriba. Usa el espejo del otro lado en diagonal.",
"Feed the upper prism from the junction. The lower bend turns west.": "Alimenta el prisma de arriba desde la confluencia. La curva de abajo apunta al oeste.",
"Send one ray into the left whirlpool. Bring the other from the right.": "Lleva una rama al remolino izquierdo. La otra llega por la derecha.",
"Touch the key before taking the bend. One ray can clear the way for another.": "Pasa por la llave antes de la curva. Un rayo puede abrirle el camino a otro.",
"Two diagonals in a row lead to the right mirror. The junction unlocks the gate.": "Dos diagonales seguidas llevan al espejo derecho. La llave viene de la confluencia.",
"Feed the lower junction from the left and the upper one from the right.": "Alimenta la confluencia inferior por la izquierda y la superior por la derecha.",
"Use both whirlpools. Light going up on the left comes out on the right.": "Usa los dos remolinos. La luz que sube por la izquierda sale por la derecha.",
"Enter both whirlpools from the right to reach the junction from two sides.": "Entra en los dos remolinos por la derecha para llegar a la confluencia por dos lados.",
"Let the second prism feed the junction with one ray and the lock with the other.": "Haz que el segundo prisma envíe una rama a la confluencia y otra al candado.",
"After the key, send one diagonal to each junction. Feed both again from the edges.": "Después de la llave, lleva una diagonal a cada confluencia. Completa las dos por los bordes.",
"The junction leads to the key. The whirlpool route gives the lock time to open.": "La confluencia lleva a la llave. El remolino da tiempo para que se abra el candado.",
"The middle prism feeds three paths. Connect the two junctions in sequence.": "El prisma del medio alimenta tres caminos. Conecta las dos confluencias en orden.",
"Even a spare branch can strike the mine. Turn the center beam toward a crystal.": "Hasta la rama que sobra puede tocar la mina. Desvía la luz del centro hacia un cristal.",
"The lower right prism triggers the mine. Reach the upper one diagonally.": "El prisma inferior derecho toca la mina. Llega al de arriba en diagonal.",
"The left corner can help the center. Send a second branch in diagonally.": "La luz de la esquina izquierda puede ayudar al centro. Envía otra rama en diagonal.",
"Use the bend to enter from the side. Send the diagonal branch to the blue mirror.": "Usa la curva para llegar por el lado. La rama diagonal debe pasar por el espejo azul.",
"Take the bend on the left and send the other branch through the key on the right.": "Usa la curva de la izquierda y haz que la otra rama pase por la llave de la derecha.",
"The current leads to the top left. Turn the beam before it hits the mine.": "La corriente lleva a la esquina superior izquierda. Desvía la luz antes de la mina.",
"Two diagonals are enough to merge the light. Keep the extra branch off the mine.": "Dos diagonales bastan para unir la luz. Aleja la rama extra de la mina.",
"The left channel only lets light go right. Beware of the lowest prism.": "El paso de la izquierda solo deja ir la luz a la derecha. Cuidado con el prisma más bajo.",
"Two diagonals meet in the middle. The mirror above the key can reach a crystal.": "Dos diagonales se encuentran en el centro. El espejo sobre la llave alcanza un cristal.",
"The violet shortcut keeps your direction. Look for an entrance that leads to the prism.": "El atajo violeta conserva la dirección. Busca una entrada que lleve al prisma.",
"Charge both side hexagons. Two diagonals complete the middle one.": "Activa los dos hexágonos laterales. Las diagonales completan el del medio.",
"Cross the bay from right to left. Check the direction of the gate.": "El rayo debe cruzar la bahía de derecha a izquierda. Fíjate en el sentido del paso.",
"The direct route beats the key to the lock. Take the lower left mirror instead.": "El camino directo llega al candado antes que la llave. Usa el espejo de abajo a la izquierda.",
"The shortcut across the bottom can hit every target, mine included. Go up the coast.": "El atajo de abajo puede tocar todos los objetivos, incluso la mina. Sube por la costa.",
"Enter the whirlpool heading northeast. Return through the gate and merge the branches at the center.": "Entra en el remolino en diagonal hacia la derecha. Vuelve por el paso y une las ramas en el centro.",
"Ads removed": "Anuncios quitados",
"Remove ads": "Quitar anuncios",
"More games": "Más juegos",
"Exit game": "Salir del juego",
"Privacy": "Privacidad",
"Ad privacy options": "Privacidad de los anuncios",
"Hint": "Pista",
"Watch a video: set one mirror right": "Ver un video: ajustar un espejo",
"Watch a video: +1 attempt": "Ver un video: +1 intento",
"Loading video…": "Cargando video…",
"The video did not load. Try again in a moment.": "El video no cargó. Inténtalo de nuevo en un momento.",
"One mirror is now in the right place.": "Un espejo ya está en su lugar.",
"The mirrors are right. Follow the marked path and fire.": "Los espejos ya están bien. Sigue el camino marcado y dispara.",
"Extra attempt! Adjust and fire.": "¡Intento extra! Ajusta y dispara.",
"Harbor Beam": "Hilo de Luz",
"Exit": "Salir",
"Close": "Cerrar"
};
const REGRAS=[
 [/^(\d+) beacons, 1 beam$/,'$1 faros, 1 rayo'],
 [/^(\d+) of (\d+) in one beam$/,'$1 de $2 en el mismo rayo'],
 [/^(\d+) beacons with one beam!$/,'¡$1 faros con un solo rayo!'],
 [/^Only (\d+) of (\d+)\. Light all with one beam\.$/,'Solo $1 de $2. Enciende todos con el mismo rayo.'],
 [/^You need $/,'Te faltan '],[/^ more pearl\(s\)\. Light new islands\.$/,' perla(s). Enciende islas nuevas.'],
 [/^ · (\d+) in 1 beam$/,' · $1 en 1 rayo'],
 [/^Clear island (\d+) to enter\.$/,'Termina la isla $1 para entrar.']
];
const semES=new Set();
function espanhol(e){if(e in ES)return ES[e];for(const [r,s] of REGRAS)if(r.test(e))return e.replace(r,s);semES.add(e);return e}

/* ponte.js */
// Ponte com a camada da Sidekin Labs: anúncios, compra e Play Store.
// Vídeo com prêmio: sempre opcional (dica ou +1 tentativa). Tela cheia: só ao sair de um resultado, nunca nas
// 4 primeiras partidas, no máximo a cada 3 e com 3 minutos desde o último anúncio. Quem comprou não vê.
const ponte=(()=>{
 const N=window.SidekinAdsNative||null,app=!!window.SidekinStoreNative,LIVRES=4,CADA=3,DESCANSO=180000,ESPERA=9000;
 let partidas=0,desde=0,ultimo=0,ocupada=false,serie=0,cancela=null;const espera={};
 try{partidas=+localStorage.getItem('fio_partidas')||0}catch{}
 const semAds=()=>{try{return !!window.SidekinExtras?.noAds()}catch{return false}},pronto=k=>{try{return !!N&&N[k]()===true}catch{return false}};
 const quer=()=>partidas>LIVRES&&!semAds(),prepara=()=>{try{N?.prepare(true,quer()&&desde>=CADA-1)}catch{}};
 window.__sidekinAdDone=(id,ok,mostrou)=>{const f=espera[id];delete espera[id];if(mostrou)ultimo=Date.now();if(!f)return;ocupada=false;f(ok===true);prepara()};
 const mostra=(fn,entao)=>{const id='f'+(++serie);espera[id]=entao;ocupada=true;try{N[fn](id)}catch{delete espera[id];ocupada=false;entao(false)}};
 return {app,temVideo:!!N,semAds,prepara,get ocupada(){return ocupada},
  // Espera o vídeo carregar por alguns segundos. Se a pessoa fechar a janela, desiste.
  video(id,entao){
   const b=$(id);if(!b||b.disabled)return;const antes=b.innerHTML,lim=Date.now()+ESPERA;
   b.disabled=true;b.textContent=tr('Carregando vídeo…','Loading video…');cancela?.();let fim=false;cancela=()=>{fim=true};prepara();
   const falhou=()=>{if(b.isConnected){b.disabled=false;b.innerHTML=antes}if(Date.now()-ultimo>1500)toast(tr('O vídeo não carregou. Tente de novo daqui a pouco.','The video did not load. Try again in a moment.'))};
   (function olha(){if(fim||!b.isConnected)return;
    if(pronto('rewardedReady'))return mostra('showRewarded',ok=>ok&&b.isConnected?entao():falhou());
    if(Date.now()>lim)return falhou();setTimeout(olha,250)})()
  },
  rodada(boa){partidas++;desde++;try{localStorage.setItem('fio_partidas',partidas)}catch{}prepara();if(boa)setTimeout(()=>window.SidekinPromo?.good(),2200)},
  entre(vai){
   if(ocupada)return;
   if(!N||!quer()||desde<CADA||Date.now()-ultimo<DESCANSO||!pronto('interstitialReady'))return vai();
   desde=0;mostra('showInterstitial',()=>vai())
  },
  politica(){if(window.SidekinPromoNative?.policy)window.SidekinPromoNative.policy(profile.lang);else window.open('https://ricardollukas-boop.github.io/sidekinlabs/fiodeluz/'+{pt:'privacidade',en:'privacy',es:'privacidad'}[profile.lang]+'.html','_blank','noopener')},
  consentimento(){try{return N?.privacyRequired()===true}catch{return false}},
  opcoesAnuncio(){try{N.showPrivacyOptions('p'+Date.now().toString(36))}catch{}}
 }
})();
// Depois de comprar ou restaurar, os botões mudam na hora.
window.addEventListener('sidekin-noads',()=>{if(dialog==='home')home();else if(dialog==='settings')settings(home)});

/* levels.js */
// One attempt is one shot. The base is always the first gold mirror.
// Secondary gold mirrors can be adjusted freely before launch.
function addLevels(charts,chart){
 charts.push(
  chart('Luzes gêmeas','Twin lights',1,3,
   'M262 M026 T00 T40 P2226 F420 F040 F447 B24 S33 S12',
   'Vire o espelho da esquerda para o farol. Qual seta leva ao prisma sem passar pela pedra?',
   'Point the left mirror at the beacon. Which arrow reaches the prism around the rock?'),
  chart('Cabo das pedras','Rocky cape',1,3,
   'M164 M344 T00 T40 P0202 F420 F040 B15 S25 S14 F060',
   'A luz precisa se dividir antes de chegar à costa. Siga as saídas do prisma.',
   'Split the light before it reaches the shore. Trace the paths from the prism.'),
  chart('Segunda agulha','Second needle',1,3,
   'M266 M046 M444 T00 T40 P2426 B02 B42 S13 S33',
   'Aponte os dois espelhos laterais para dentro. As pedras impedem o caminho reto.',
   'Aim both side mirrors inward. Rocks block the direct route.')
 );
 addLateLevels(charts,chart);
 addTides(charts,chart);
 addJoins(charts,chart);
 addReefs(charts,chart);
}
if(typeof module!=='undefined')module.exports=addLevels;
function addLateLevels(charts,chart){
  charts.push(
    chart('Travessia','Crossing',1,3,
      'M262 M044 P2426 F447 F032 F430 S31 S11 T00 T40',
      'A seta da direita já alcança o farol esquerdo. Cruze os caminhos.',
      'The right arrow reaches the left beacon. Cross the paths.'),

    chart('Asas de vidro','Glass wings',1,3,
      'M261 M034 M434 P2435 F060 F460 F130 F330 S12 S32 T10 T30 B22',
      'As pontas do prisma voltam para baixo. Mire os dois espelhos laterais para dentro.',
      'Both tips turn back down. Aim the side mirrors inward.'),

    chart('Três vigias','Three keepers',1,3,
      'M066 M042 M226 P2461 P4206 T00 T20 T40 S15 S33 B23',
      'Um prisma deve alimentar o outro. Siga a diagonal do cristal.',
      'One prism must feed the other. Follow the crystal’s diagonal.'),

    chart('A eclusa','The lock',1,3,
      'M262 M244 M026 F060 P0421 K13 G33 F226 F420 S14 S12 T00 T40 B03',
      'Uma ponta pega a chave na diagonal. A outra também precisa subir na diagonal.',
      'One branch takes the key diagonally. Send the other diagonally through the lock.'),

    chart('Tridente','Trident',1,3,
      'M066 M040 M446 M224 P2426 P4206 F136 F030 T00 T20 T40 K32 G02 S15 S43',
      'O caminho direto chega cedo demais ao cadeado. Faça um desvio à esquerda.',
      'The direct route reaches the lock too soon. Take a detour on the left.'),

    chart('Passagem violeta','Violet passage',1,3,
      'M262 M042 P4206 H02 H44 S15 S43 F220 T20 T40 B24',
      'Entre no redemoinho esquerdo de baixo para cima. A luz sai na mesma direção.',
      'Enter the left whirlpool from below. Light keeps its direction.'),

    chart('Aurora dupla','Double dawn',1,3,
      'M160 M466 M022 M426 H44 H06 F042 P2417 S36 S13 T00 T40 B35 B22',
      'Há duas entradas para o atalho violeta. Procure a que passa pelos cristais.',
      'Both ends of the violet shortcut work. Find the route through both crystals.'),

    chart('Coroa da noite','Crown of night',1,3,
      'M264 M040 M446 T00 T40 T06 T46 S05 S45 K12 G43 P2226 P0204 P4204 H13 H35 B24',
      'Saia do redemoinho rumo ao prisma central. Nos cantos, mire nos faróis de baixo.',
      'Leave the whirlpool toward the middle prism. Aim at the lower beacons from the corners.'),

    chart('Maré inversa','Reverse tide',1,3,
      'M260 M062 M466 M224 P2435 P0401 H02 H42 T00 T20 T40 S13 S45 B23',
      'Faça a luz entrar pelos dois redemoinhos ao mesmo tempo.',
      'Send light into both whirlpools at once.'),

    chart('Cinco ventos','Five winds',1,3,
      'M262 M230 M226 M042 P2402 P4404 P0304 P4206 K13 G43 S05 S45 T00 T20 T40 T06 T46',
      'Mande a luz do primeiro espelho central para a chave. O segundo recebe a luz da direita.',
      'Aim the lower central mirror at the key. The upper one receives light from the right.'),

    chart('Último eclipse','Final eclipse',1,3,
      'M266 M132 M224 M436 P2426 P0414 P4404 P4206 K32 G02 H15 H35 B25 F030 S05 S45 T00 T20 T40 T06 T46',
      'Pelos redemoinhos, alcance o prisma. Atrase a ponta esquerda passando pela seta azul.',
      'Reach the prism through the whirlpools. Delay the left branch via the blue arrow.'),
  );
}

function addTides(charts,chart){
  charts.push(
    chart('Giro de maré','Turning tide',1,3,
      'M262 M122 M326 R062 R032 P2317 B24 S04 S13 T10 T30',
      'Siga para a esquerda. As duas curvas viram a luz um quarto de volta para a direita.',
      'Start left. Each bend turns the incoming ray a quarter turn clockwise.'),

    chart('Correnteza','Undertow',1,3,
      'M166 M344 M224 R142 R426 P1202 S25 S32 T10 T40',
      'Entre na curva da esquerda pelo lado direito. Para colher os cristais, siga pelo espelho de baixo.',
      'Enter the left bend from the right. Take the lower mirror to reach both crystals.'),

    chart('Leque de sal','Salt fan',1,3,
      'M066 M134 M226 P2617 R042 R446 S16 S31 T10 T40 B03',
      'As duas curvas levam a luz para dentro. Desvie um dos ramos antes de se encontrarem.',
      'Both bends turn the light inward. Redirect one branch before they meet.'),

    chart('Olho do giro','Eye of the tide',1,3,
      'M366 M030 M430 P1426 F040 F440 R232 S25 S22 T20 T26',
      'A curva no meio pode receber luz dos dois lados. Aponte os dois espelhos para ela.',
      'The middle bend accepts light from either side. Aim both mirrors at it.'),

    chart('Cais fechado','Locked quay',1,3,
      'M262 M124 M436 P2517 K14 R032 G32 R426 S34 S45 T40 T46 B23',
      'O ramo que pega a chave ainda precisa passar pelo cadeado. O outro pode descer.',
      'Send the branch with the key through the lock. The other one can turn down.'),

    chart('Mão única','One way',1,3,
      'M464 M244 M032 P2326 R436 D420 D136 S02 S35 T00 T40',
      'A passagem só aceita a luz no sentido da seta. Alimente o prisma por baixo.',
      'Light only passes in the direction of the arrow. Enter the prism from below.'),

    chart('Vento de través','Crosswind',1,3,
      'M066 M242 M324 R042 D331 P4206 R222 S14 S05 T40 T20',
      'Use a passagem diagonal. O caminho pela borda esquerda alcança dois cristais.',
      'Use the diagonal passage. The route along the left edge picks up both crystals.'),

    chart('Ponto de encontro','Meeting point',1,3,
      'M166 M030 M430 P2526 R052 R456 D121 D327 S21 S35 T10 T30',
      'Aponte os dois espelhos para o mesmo cristal. Cada raio atravessa uma passagem diferente.',
      'Point both mirrors toward the same crystal. Each ray takes its own passage.'),

    chart('Cofre de coral','Coral vault',1,3,
      'M162 M044 M442 R062 D131 P2202 K32 P4204 G43 S05 S45 T20 T40 T46 B24',
      'Tente alcançar a chave antes de dividir a luz pela segunda vez.',
      'Try to reach the key before the second split.'),

    chart('Dobra do cabo','Cape bend',1,3,
      'M364 M441 M222 R466 D346 P2417 R132 R426 S45 S11 T20 T00',
      'Cruze a passagem da direita para a esquerda. Um ramo dobra duas vezes antes de subir.',
      'Cross the passage from right to left. One branch needs another turn before it climbs.'),

    chart('Túnel da lua','Moon tunnel',1,3,
      'M362 M254 M044 M442 P2426 D337 R022 H12 H32 F420 P2207 S11 S03 T00 T20 T40',
      'Use o redemoinho esquerdo para ir ao farol da direita. Dois faróis dependem do prisma de cima.',
      'Reach the right beacon through the left whirlpool. Two beacons need the upper prism.'),

    chart('Dois cadeados','Two locks',1,3,
      'M262 M234 M430 P2517 K14 P0302 S02 S13 G22 D341 R332 G32 F311 B42 T00 T20 T40',
      'Uma chave libera os dois caminhos. A luz deve chegar à curva pela direita.',
      'One key opens both routes. Enter the bend from its right side.'),

    chart('Trilho de espuma','Foam trail',1,3,
      'M364 M044 M114 M232 P1426 H03 H13 K12 R446 D430 P4206 G32 P2204 S24 S25 T00 T20 T26 T40',
      'Acione o prisma da esquerda primeiro. A chave fica depois do redemoinho.',
      'Activate the left prism first. Find the key beyond the whirlpool.'),

    chart('Volta do vento','Wind shift',1,3,
      'M262 M124 M444 M236 H15 H35 B25 P2426 S14 P0404 D030 R022 G05 K34 R436 S33 R452 T10 T06 T36',
      'A curva inferior direita precisa receber a luz na diagonal. Procure um desvio no centro.',
      'The lower right bend must receive light diagonally. Find a detour through the center.'),

    chart('Rosa dos ventos','Compass rose',1,3,
      'M262 M024 M424 M040 P2526 R152 R356 F132 F336 R232 P2226 P2426 R442 K14 S34 D126 D322 G05 S45 T00 T40 T06 T46',
      'Mande dois ramos para lados opostos da mesma curva. Cada um alimenta outro prisma.',
      'Feed the central bend from opposite sides. Each ray will reach a different prism.')
  );
}

function addJoins(charts,chart){
 charts.push(
  chart('Confluência','Confluence',1,3,
   'M266 M040 M440 P2426 S13 S33 J220 T20',
   'Leve um raio de cada lado até a confluência. As duas luzes liberam a saída.',
   'Aim one ray from each side at the junction. Both lights must come on.'),
  chart('Terceiro braço','Third branch',1,3,
   'M262 M046 M446 P24026 S23 S13 J220 D420 T20 T40',
   'Um ramo já toca a confluência. Reserve o espelho da direita para o farol.',
   'One ray already touches the junction. Save the right mirror for the beacon.'),
  chart('Vão das rochas','Rocky gap',1,3,
   'M066 M024 M424 P24173 S13 S35 J220 B11 B31 T20 T46',
   'Faça os raios passarem entre as duas pedras antes de subir.',
   'Bring the two rays together between the rocks before heading up.'),
  chart('Contracorrente','Crosscurrent',1,3,
   'M162 M024 M440 P14026 R042 J121 D211 S33 S11 T30 T00',
   'A corrente da esquerda vira para cima. Use o espelho do outro lado na diagonal.',
   'The current on the left turns north. Aim the far mirror diagonally.'),
  chart('Ponta leste','East Point',1,3,
   'M262 M024 M246 M446 P0402 D230 B34 S12 J221 P4064 S45 R462 T00 T36',
   'Faça a confluência alimentar o prisma do alto. A curva de baixo aponta para oeste.',
   'Feed the upper prism from the junction. The lower bend turns west.'),
  chart('Túnel de água','Water tunnel',1,3,
   'M266 M042 M424 P44046 H03 H25 S23 S32 J220 B31 T20 T46',
   'Leve um ramo até o redemoinho da esquerda. O outro chega pela direita.',
   'Send one ray into the left whirlpool. Bring the other from the right.'),
  chart('O mensageiro','The messenger',1,3,
   'M464 M046 M244 M442 P26701 K03 R022 B13 S12 J220 S35 G42 T20 T40',
   'Passe pela chave antes da curva. Um raio pode abrir caminho para outro.',
   'Touch the key before taking the bend. One ray can clear the way for another.'),
  chart('Chave distante','Distant key',1,3,
   'M260 M042 M420 M224 P0601 P2417 J022 K12 G44 B31 S15 S45 T20 T46',
   'Duas diagonais seguidas levam ao espelho da direita. A chave vem da confluência.',
   'Two diagonals in a row lead to the right mirror. The junction unlocks the gate.'),
  chart('Duas marés','Two tides',1,3,
   'M064 M040 M440 P26701 J240 J221 P4064 S14 S23 T00 T42 B02',
   'Alimente a confluência inferior pela esquerda e a superior pela direita.',
   'Feed the lower junction from the left and the upper one from the right.'),
  chart('Margens trocadas','Trading shores',1,3,
   'M264 M464 M042 M446 P24260 H03 H43 P22026 J020 J420 S12 S32 B25 T00 T20 T40',
   'Entre nos dois redemoinhos. A luz que sobe à esquerda sai pelo lado direito.',
   'Use both whirlpools. Light going up on the left comes out on the right.'),
  chart('Jogo de ecos','Echo play',1,3,
   'M266 M424 M040 P44064 H32 H24 J220 P2026 B31 S13 S34 T00 T40 T46',
   'Entre nos dois redemoinhos pela direita para chegar à confluência por lados diferentes.',
   'Enter both whirlpools from the right to reach the junction from two sides.'),
  chart('Luz de vigia','Watch light',1,3,
   'M262 M024 M426 P04024 P2401 J221 K31 G44 S33 S12 T06 T40 T46',
   'Faça o segundo prisma mandar um ramo para a confluência e o outro para o cadeado.',
   'Let the second prism feed the junction with one ray and the lock with the other.'),
  chart('Foz dupla','Twin deltas',1,3,
   'M164 M042 M436 M224 P26701 K25 P2471 P4404 D137 G33 J022 J427 S31 S45 T20 T40 T46',
   'Da chave, leve uma diagonal a cada confluência. Complete as duas pelas margens.',
   'After the key, send one diagonal to each junction. Feed both again from the edges.'),
  chart('Contratempo','Late arrival',1,3,
   'M364 M130 M052 M426 P16701 R022 J030 K12 P2201 H25 H24 S33 S31 G44 D454 T20 T40 T46',
   'A saída da confluência leva à chave. O redemoinho dá tempo de abrir o cadeado.',
   'The junction leads to the key. The whirlpool route gives the lock time to open.'),
  chart('Céu de vidro','Glass sky',1,3,
   'M264 M040 M214 M446 H15 H35 B25 P24710 D230 P0224 P4264 S13 S33 K12 J222 J327 P1062 G20 T00 T40 T06 T46',
   'O prisma do meio alimenta três caminhos. Ligue as duas confluências em sequência.',
   'The middle prism feeds three paths. Connect the two junctions in sequence.'),
 );
}

function addReefs(charts,chart){
 charts.push(
  chart('Mar vermelho','Red tide',1,3,
   'M262 M042 M446 M220 P24026 T00 T40 X20 S02 S12',
   'Até a ponta que sobra pode atingir a mina. Desvie a luz do centro para um cristal.',
   'Even a spare branch can strike the mine. Turn the center beam toward a crystal.'),
  chart('Pavio curto','Short fuse',1,3,
   'M262 M246 M226 T00 T20 T40 P0402 P44046 P4206 S14 S32 X45',
   'O prisma inferior direito toca a mina. Alcance o de cima pela diagonal.',
   'The lower right prism triggers the mine. Reach the upper one diagonally.'),
  chart('Tripulação','All hands',1,3,
   'M262 M042 M446 M130 P24627 P0202 J220 T00 T20 T40 X11 S12 S34',
   'A luz do canto esquerdo pode ajudar o centro. Envie outra ponta na diagonal.',
   'The left corner can help the center. Send a second branch in diagonally.'),
  chart('Giro de bordo','Hard to port',1,3,
   'M260 M064 M132 M446 P24027 R042 F030 T00 T20 T40 X33 S14 S43 B25',
   'Use a curva para chegar pelo lado. A ponta diagonal precisa passar pelo espelho azul.',
   'Use the bend to enter from the side. Send the diagonal branch to the blue mirror.'),
  chart('Fora do compasso','Offbeat',1,3,
   'M262 M042 M440 M226 P24260 F136 R032 F330 K32 F311 G02 T00 T20 T40 X43 S14 S23',
   'Use a curva à esquerda e faça a luz passar pela chave à direita.',
   'Take the bend on the left and send the other branch through the key on the right.'),

  chart('Fundo do mar','Seabed',1,3,
   'M460 M044 M426 H35 H13 P02024 P2202 F244 X05 T00 T20 T40 T26 S32 S14',
   'A correnteza leva ao canto superior esquerdo. Desvie a luz antes da mina.',
   'The current leads to the top left. Turn the beam before it hits the mine.'),
  chart('O estaleiro','Shipyard',1,3,
   'M260 M050 M450 M231 P24260 P0414 P4474 J220 P2026 S13 S33 X32 T00 T40 T06 T46',
   'Duas diagonais já bastam para unir a luz. Afaste a ponta extra da mina.',
   'Two diagonals are enough to merge the light. Keep the extra branch off the mine.'),
  chart('Por um fio','Narrow escape',1,3,
   'M066 M042 M446 M234 P2426 P2206 P4607 R032 D132 F020 D430 X45 T00 T20 T40 S14 S34',
   'A passagem da esquerda só deixa a luz seguir para a direita. Cuidado com o prisma mais baixo.',
   'The left channel only lets light go right. Beware of the lowest prism.'),

  chart('Sinal verde','Green light',1,3,
   'M262 M120 M424 M450 P2426 P0401 P4474 P0202 J222 K14 G33 T00 T40 T46 S15 S32 X11',
   'Duas diagonais se encontram no centro. O espelho acima da chave alcança um cristal.',
   'Two diagonals meet in the middle. The mirror above the key can reach a crystal.'),
  chart('Canal estreito','The narrows',1,3,
   'M162 M440 M024 M426 H14 H46 P33061 R326 P2206 R232 T00 T20 T40 X43 S12 S45',
   'O atalho violeta conserva a direção. Procure uma entrada que leve ao prisma.',
   'The violet shortcut keeps your direction. Look for an entrance that leads to the prism.'),

  chart('Nós de luz','Light knots',1,3,
   'M066 M154 M022 M426 P24620 P0401 P4407 P2362 J131 J337 J220 X25 X32 S03 S43 T00 T20 T40',
   'Acione os dois hexágonos laterais. As diagonais completam o do meio.',
   'Charge both side hexagons. Two diagonals complete the middle one.'),
  chart('Costa recortada','Jagged coast',1,3,
   'M260 M242 M426 M224 P44406 P04041 X25 X32 D146 T00 T20 T40 T06 T46 S05 S45',
   'O raio precisa atravessar a baía da direita para a esquerda. Observe a passagem.',
   'Cross the bay from right to left. Check the direction of the gate.'),

  chart('Maré atrasada','Late tide',1,3,
   'M466 M246 M152 P4406 P42076 R326 R332 K13 G03 R052 T00 T20 T40 S23 S31 X25',
   'A chave chega tarde demais pelo caminho direto. Use o espelho de baixo à esquerda.',
   'The direct route beats the key to the lock. Take the lower left mirror instead.'),
  chart('Porto fantasma','Ghost harbor',1,3,
   'M062 M022 M426 M334 P04012 P24246 P44067 P4607 J220 H16 H36 X35 T00 T20 T40 T26 S13 S25',
   'O atalho por baixo pode atingir todos os alvos, inclusive a mina. Suba pela costa.',
   'The shortcut across the bottom can hit every target, mine included. Go up the coast.'),
  chart('Alvorada','Daybreak',1,3,
   'M260 M430 M022 M446 H35 H33 P42046 P3426 P04014 J220 K32 G03 X25 X15 D146 T00 T20 T40 T06 T46 S05 S45',
   'Entre no redemoinho na diagonal direita. Volte pela passagem e una as pontas no centro.',
   'Enter the whirlpool heading northeast. Return through the gate and merge the branches at the center.'),
 );
}

/* optics.js */
// Each token describes an object on the 5x7 sea chart. Directions start at north, clockwise.
const vectors=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]];
function chart(name,en,par,pulses,layout,ptHint,enHint){
  const cells={}, nodes=[], mirrors=[], ports=[], counts={S:0,T:0};
  for(const t of layout.split(' ')){
    const [type,x,y,...ds]=t, node={type,x:+x,y:+y,ds:ds.map(Number),id:nodes.length};
    if(cells[x+y] || +x>4 || +y>6)throw Error('Bad chart '+name+' '+t);
    if(type==='M'){node.m=mirrors.length; mirrors.push(node)}
    if(type==='H')ports.push(node);
    if(type in counts)node.bit=1<<counts[type]++;
    cells[x+y]=node; nodes.push(node);
  }
  if(!counts.T || counts.S!==2 || !mirrors.length || mirrors.length>4 || ports.length%2)throw Error(name);
  return {name,en,par,pulses,nodes,mirrors,cells,ports,towers:(1<<counts.T)-1,hints:[ptHint,enHint]};
}
const charts=[
chart('Enseada','First light',1,3,'M266 S21 T20 F447 S33 F220',
'Mire no farol ou desvie pela direita para colher os dois cristais.',
'Aim at the lighthouse, or turn right to catch both crystals.'),
];
(typeof module==='undefined'?addLevels:require('./levels.js'))(charts,chart);
function start(i,gear=0){const c=charts[i];return {i,gear,dirs:c.mirrors.map(n=>n.ds[0]),log:[],shots:0,gems:0,lit:0,key:false,mine:false,limit:c.pulses+(gear===2?1:0)}}
const count=b=>b.toString(2).split('1').length-1;
const won=s=>!s.mine&&(!s.strict||s.gems===3)&&s.lit===charts[s.i].towers;
const lost=s=>!won(s)&&s.shots>=s.limit;
const medals=s=>won(s)?1+(s.gems===3?1:0)+(s.shots<=charts[s.i].par?1:0):0;
function nearest(x,y){return (Math.round(Math.atan2(x,-y)*4/Math.PI)+8)%8}
function cast(s,move){
  if(won(s)||lost(s)||!Number.isInteger(move)||move<0||move>=s.dirs.length*8)throw Error('illegal pulse');
  const c=charts[s.i],m=move>>3;
  // Only orientations survive a miss. Each beam computes its own entire network.
  const a={...s,dirs:s.dirs.slice(),lit:0,gems:0,key:false,mine:false};
  a.dirs[m]=move%8;
  if(m){
    // Keep only the last direction of each mirror since the last launch.
    // This keeps saves and codes bounded even after unlimited adjustments.
    let j=s.log.length;
    while(j>0&&s.log[j-1]>=8)j--;
    a.log=s.log.slice(0,j).concat(s.log.slice(j).filter(v=>(v>>3)!==m),move);
    return {after:a,hits:[],rays:[],duration:0};
  }
  a.shots++;
  a.log=s.log.concat(move);
  const work=[],seen=new Set(),junctions=new Map(),rays=[],hits=[];
  const queue=(n,d,time)=>work.push({n,d,time,priority:3});
  function emit(n,time){if(n.type==='M')queue(n,a.dirs[n.m],time);else n.ds.forEach(d=>queue(n,d,time))}
  emit(c.mirrors[0],0);
  // Process arrivals in travel-time order. A key reached by the other
  // branch at the same instant opens the gate before the gate is checked.
  while(work.length){
    work.sort((u,v)=>v.time-u.time||u.priority-v.priority);
    const event=work.pop();
    if(event.ray){
      const {ray}=event,{k,end,d}=ray;
      const contact={k,t:end,d,blocked:(k.type==='G'&&!a.key)||(k.type==='D'&&k.ds[0]!==d)};
      hits.push(contact);
      switch(k.type){
        case 'R':queue(k,(d+k.ds[0])%8,end);break;
        case 'D':if(contact.blocked)ray.blocked=true;else queue(k,d,end);break;
        case 'X':a.mine=true;ray.blocked=true;break;
        case 'J':{
          const before=junctions.get(k.id)||0,now=before|(1<<d);
          junctions.set(k.id,now);
          contact.charge=Math.min(2,count(now));
          if(count(before)<2&&contact.charge===2)emit(k,end);
          break;
        }
        case 'T':a.lit|=k.bit;break;
        case 'S':a.gems|=k.bit;queue(k,d,end);break;
        case 'K':a.key=true;queue(k,d,end);break;
        case 'G':if(a.key)queue(k,d,end);else ray.blocked=true;break;
        case 'B':ray.blocked=true;break;
        case 'H':{const dst=c.ports.find(p=>p!==k);hits.push({k:dst,t:end+.35});queue(dst,d,end+.35);break}
        default:emit(k,end);
      }
      continue;
    }
    const {n,d,time}=event,tag=n.id+'-'+d+'-'+a.key;
    if(seen.has(tag))continue;
    seen.add(tag);
    let x=n.x,y=n.y,k,end=time;
    const [u,v]=vectors[d],dt=Math.hypot(u,v);
    for(;;){
      x+=u;y+=v;end+=dt;
      if(x<0||x>4||y<0||y>6){x-=u*.35;y-=v*.35;end-=dt*.35;break}
      k=c.cells[''+x+y];if(k)break;
    }
    const ray={x:n.x,y:n.y,X:x,Y:y,t:time,end,d,k};
    rays.push(ray);
    if(!k)continue;
    work.push({ray,time:end,priority:k.type==='K'?2:1});
  }
  hits.sort((a,b)=>a.t-b.t);
  return {after:a,rays,hits,duration:Math.max(...rays.map(r=>r.end),...hits.map(h=>h.t))};
}
function replay(i,gear,log,extra=0){let s=start(i,gear);if(extra){s.extra=1;s.limit++}for(const m of log)s=cast(s,m).after;return s}
const alphabet='23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
function stamp(chars){let b=11;for(const char of chars)b=(b*11+alphabet.indexOf(char))%32;return alphabet[b]}
function encode(s){
 if(!won(s))throw Error('no win');
 // FL2 is immutable for the original islands. FL3 has a two-character island id.
 const old=s.i<15,head=old?[s.i,s.gear]:[s.i>>5,s.i&31,s.gear];
 const z=[...head,...s.log].map(d=>alphabet[d]).join('');
 return (old?'FL2-':'FL3-')+z.slice(0,head.length)+'-'+z.slice(head.length)+stamp(z);
}
function decode(input){
 if(typeof input!=='string')return null;
 const code=input.toUpperCase().trim().replace(/[\s-]/g,''),old=code.startsWith('FL2');
 if(!(old||code.startsWith('FL3'))||code.length<(old?7:8)||code.length>(old?22:23))return null;
 const z=code.slice(3,-1),ns=[...z].map(c=>alphabet.indexOf(c));
 if(ns.includes(-1)||stamp(z)!==code.slice(-1))return null;
 const i=old?ns.shift():ns.shift()*32+ns.shift(),gear=ns.shift(),moves=ns;
 if(!charts[i]||old!==(i<15)||gear<0||gear>2)return null;
 try{const s=replay(i,gear,moves);return won(s)&&encode(s).replace(/-/g,'')===code?s:null}catch{return null}
}
function score(s){return count(s.gems)*100-s.shots}
if(typeof module!=='undefined')module.exports={chart,charts,start,count,won,lost,medals,cast,nearest,replay,encode,decode,score};

/* sea.js */
const canvas=document.querySelector('#sea'),ctx=canvas.getContext('2d');
const X=x=>52+x*64,Y=y=>45+y*64,TAU=Math.PI*2;
const sun='#ffce69',ice='#58eedf',white='#fff5d0',ink='#072439',coral='#ff7754';
let clock=0;
function sizeSea(){
 const box=canvas.parentNode.getBoundingClientRect(),scale=Math.min(box.width/360,box.height/484),res=Math.min(3,devicePixelRatio||1)*scale;
 canvas.style.width=(360*scale)+'px';canvas.style.height=(484*scale)+'px';
 if(!(res>0))return;
 const w=Math.round(360*res),h=Math.round(484*res);
 if(canvas.width===w&&canvas.height===h&&ctx.getTransform().a===w/360)return;
 canvas.width=w;canvas.height=h;
 ctx.setTransform(canvas.width/360,0,0,canvas.height/484,0,0);
 if(document.documentElement.dataset.ready&&round&&dialog)sea(round,flight,null,elapsed,idle,ghost)
}
new ResizeObserver(sizeSea).observe(canvas.parentNode);sizeSea();
function pen(color,width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke()}
function line(color,width,...p){ctx.beginPath();ctx.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)ctx.lineTo(p[j],p[j+1]);pen(color,width)}
function shape(color,...p){ctx.beginPath();ctx.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)ctx.lineTo(p[j],p[j+1]);ctx.closePath();ctx.fillStyle=color;ctx.fill()}
function disk(x,y,r,c,ry=r){ctx.beginPath();ctx.ellipse(x,y,r,ry,0,0,TAU);ctx.fillStyle=c;ctx.fill()}
function ring(x,y,r,c,w=1,ry=r){ctx.beginPath();ctx.ellipse(x,y,r,ry,0,0,TAU);pen(c,w)}
function halo(x,y,r,c,a=1){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c+'00');ctx.save();ctx.globalAlpha*=a;disk(x,y,r,g);ctx.restore()}
function local(x,y,fn,r=0,k=1){ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(k,k);fn();ctx.restore()}
function spark(x,y,r,c){shape(c,x,y-r*1.35,x+r*.22,y-r*.24,x+r,y,x+r*.22,y+r*.23,x,y+r*1.35,x-r*.22,y+r*.23,x-r,y,x-r*.22,y-r*.24)}
function foam(x,y,w,c){
 disk(x,y,w,'#001e2d90',w*.25);
 ring(x,y+1,w*(1+.05*Math.sin(clock*2+x)),c,1,w*.24);
 for(let i=0;i<5;i++){let v=w*(.15+Math.sin(i*31+x+clock*.66)*.6),z=i*3+y+3;line(c,.85,x+v-w*.25,z,x+v,z)}
}
function island(x,y,k=1){
 local(x,y,()=>{
 foam(0,0,39,'#71e8db81');
 shape('#05182b',-38,0,-26,-10,-14,-12,-8,-17,7,-14,15,-8,24,-11,37,0,16,5,-14,5);
 shape('#165269',-36,-1,-24,-10,-14,-11,-5,-16,-11,-4,-22,-5,-27,0);
 shape('#0d354d',9,1,20,-8,26,-9,31,-2,25,1);
 shape('#318587',-25,-9,-6,-16,9,-12,19,-7,-8,-10);
 line('#9af4d9',1.1,-35,1,-23,3,-17,3);
 for(const [a,b,len] of [[-20,-10,17],[-27,-6,12],[19,-6,13]]){
 shape('#092536',a-4,b,a-2,b-6,a-3,b-6,a,b-len,a+3,b-6,a+2,b-6,a+5,b);
 shape('#19706c',a-4,b,a,b-len,a,b-3);
 }
 },0,k)
}
function tower(x,y,lit,phase=0){
 local(x,y,()=>{
  if(lit){
    local(0,0,()=>{
     const g=ctx.createLinearGradient(0,0,350,0);g.addColorStop(0,'#ffea91c0');g.addColorStop(.9,'#ffcf6200');
     shape(g,0,1,370,-64,370,72,0,2)
    },Math.sin(clock*.82+phase)*.36+(x>180?Math.PI:0))
  }
  island(0,44);
  for(const f of [-1,1])local(f*17,35,()=>{
    shape('#d6905d',-7,2,-7,-5,0,-10,7,-5,7,2);
    shape('#612f35',-9,-5,0,-12,9,-5);
    for(const k of [-4,2]){if(lit)halo(k,0,8,sun,.55);disk(k,-2,1.5,lit?white:ink,2)}
  });
  shape('#071c33',-14,36,-9,5,9,5,14,36,8,38,-9,38);
  shape('#ffefc5',-12,35,-8,5,8,5,12,35,0,37);
  shape('#e04d39',-9,14,9,14,11,24,0,25,-11,24);
  shape('#a54c43',-8,6,-4,6,-6,35,-12,35);
  shape('#07364b66',4,5,9,5,12,35,5,36);
  disk(0,32,2.4,ink,4.5);disk(0,12,1.2,ink,2);
  line(ink,3,-12,6,12,6);line('#ffd797',1.5,-11,5,10,5);
  line(ink,2.2,0,-17,0,-10);disk(0,-18,1.8,sun);
  shape(ink,-11,-5,0,-15,11,-5,8,-4,8,6,-8,6,-8,-4);
  shape(coral,-9,-6,0,-14,5,-6);
  const pulse=.6+Math.sin(clock*3+phase)*.22;
  if(!lit){ring(0,0,17+3*pulse,'#ffdf92c4',1.25);ring(0,0,20+6*pulse,'#fff3b34d')}
  disk(0,0,6.8,lit?'#fffbcc':'#153447',5.2);
  if(lit){halo(0,0,72,'#ffbb3b',.65);halo(0,0,29,'#ffe869',.99);spark(0,0,15,'#fffde6');spark(18,-14,3.5,white)}
  else{halo(0,0,16,'#ff9e43',pulse*.4);spark(0,0,4.5,white)}
 })
}
function arrow(d,color,r,w=2){
 local(0,0,()=>{line(color,w,-4,-r+4,0,-r,4,-r+4);line(color,w,0,-r,0,-r+8)},d*Math.PI/4)
}
function mirror(n,d,selected,src){
 const beat=Math.sin(clock*3)*1.4;
 foam(0,16,26,'#7cccd268');
 if(src){
   line('#ffc95055',6,0,43,0,12);line(sun,1.5,0,43,0,12);
   spark(0,40,4,sun);
 }
 halo(0,0,34,'#ffae33',.23);
 disk(0,2,22,'#03172c');ring(0,0,20,'#c78140',3);disk(0,0,20,'#163b4b');ring(0,0,20,sun,1.2);
 for(let j=0;j<8;j++)local(0,0,()=>{if(j!==d)disk(0,-16.7,1.3,'#ffdd92bb')},j*Math.PI/4);
 local(0,0,()=>{
   shape(sun,-8,-14,0,-26,8,-14,0,-16);
   shape('#ffffcb',-4,-16,0,-23,0,-16);
   if(!src){
      disk(0,0,13,'#06263a');ring(0,0,12,'#fff4b48c',1);
      shape('#b5742d',-11,0,-8,-4,10,-4,11,0,8,4,-10,4);
      line('#ffe2a0',4.2,-9,-1,9,-1);
      line('#fffde5',1.5,-8,-2,8,-2);
      spark(5,-2,3.5,white);
      return
   }
   disk(0,0,13,'#734215');ring(0,0,12,'#ffefaa',1.7);
   shape('#f9ab33',-11,1,-4,-11,6,-10,11,2,5,10,-6,10);
   shape('#ffeaa8',-10,1,-4,-10,5,-10,-3,5);
   shape('#fffbd9',-8,6,-6,-2,0,-8,9,-6,4,5,-4,9);
   shape('#fac36a',-6,8,8,-6,10,0,5,9,-3,11);
   spark(0,0,6,'#fffde9');
 },d*Math.PI/4);
 if(!src){
  for(const side of [0,Math.PI])local(0,0,()=>{
   ctx.beginPath();ctx.arc(0,0,24,.32,1.05);pen('#ffd685bd',1.35);
   shape('#ffdc8c',9,23,13,17,16,22)
  },side+Math.PI*.12);
 }
 if(selected||src){ring(0,0,26+beat,'#ffdc8d97',1);if(selected)ring(0,0,30,'#fff8b5',1.5)}
}
function item(n,a,sel,d,hot){
 const t=n.type,x=X(n.x),y=Y(n.y),b=Math.sin(clock*2+n.id);
 if(t==='T'){tower(x,y,!!(a.lit&n.bit),n.x);return}
 local(x,y,()=>{
 if(t==='M'){mirror(n,d,sel,n.m===0);return}
 if(t==='S'){
   const lit=!!(a.gems&n.bit);
   foam(0,17,12,'#52ffda5a');
   local(0,lit?0:b*2,()=>{
   halo(0,0,26,'#00ffe0',lit?.85:.35);
   shape(lit?white:ice,0,-16,11,-3,0,15,-11,-3);
   shape('#208abc',-10,-3,0,13,0,-2);
   shape('#0fbdc8',0,-14,10,-3,0,-1);
   shape('#e3fff9',0,-14,-10,-3,-3,-4);
   shape('#beffeb',8,-3,0,11,0,3);
   if(lit){spark(0,-2,9,white);ring(0,0,17,'#ccfff6bb',1.5)}else spark(10,-12,3+b,white)
   });return
 }
 if(t==='B'){
   foam(0,11,22,'#90c7cb77');shape('#05162a',-21,10,-18,-3,-6,-17,4,-20,12,-3,19,-6,22,9,9,14,-11,14);
   shape('#44627d',-20,6,-17,-3,-6,-17,2,-20,-4,-7,-9,-9);
   shape('#233b58',-17,9,-8,-4,3,-18,5,0,0,10);
   shape('#2b5362',7,10,12,-1,19,-6,16,4);return
 }
 foam(0,15,20,'#8dfcf052');
 if(t==='D'){
   const c=hot?'#f8fff6':'#81f3b5';
   local(0,0,()=>{
    shape('#103d39',-13,-16,13,-16,16,-13,16,13,13,16,-13,16,-16,13,-16,-13);
    for(const e of [-1,1])line(c,2.8,e*12,-13,e*12,13);
    for(const h of [-3,5])line(c,3,-6,h,0,h-6,6,h);
   },n.ds[0]*Math.PI/4);return
 }
 if(t==='R'){
   const c=hot?'#ffffdc':'#ffb468';
   disk(0,0,16,'#361c32');ring(0,0,16,c,1.6);
   ctx.save();if(n.ds[0]===6)ctx.scale(-1,1);
   ctx.beginPath();ctx.arc(0,0,9,Math.PI*.55,Math.PI*1.94);pen(c,2.6);
   shape(c,3,-3,10,5,14,-5);
   disk(0,0,2,white);ctx.restore();return
 }
 if(t==='J'){
   const level=a.connections?.[n.id]||0,c=level===2?'#fff6c1':'#9ab6ff';
   if(level)halo(0,0,28,c,.32*level);
   shape('#142b5a',-17,0,-9,-15,9,-15,17,0,9,15,-9,15);
   line(c,2,-17,0,-9,-15,9,-15,17,0,9,15,-9,15,-17,0);
   for(const [dx,z] of [[-6,1],[6,2]]){
     disk(dx,0,4.3,level>=z?sun:'#071735');
     ring(dx,0,4.3,level>=z?'#fff5b1':c,1.45);
     if(level>=z)halo(dx,0,10,'#ffda62',.72)
   }
   arrow(n.ds[0],c,24,2.5);return
 }
 if(t==='X'){
   const c=hot?'#fff2c9':'#ff6a76';
   halo(0,0,hot?39:24,'#ff4546',hot?.8:.25);
   for(let i=0;i<8;i++)local(0,0,()=>line(c,3,0,-13,0,-17),i*Math.PI/4);
   disk(0,0,13,'#4c1229');ring(0,0,13,c,1.65);
   line(c,3.2,-5,-5,5,5);line(c,3.2,5,-5,-5,5);return
 }
 if(t==='H'){
   halo(0,0,32,'#9654ff',.6);disk(0,0,14,'#200d41');ring(0,0,15,'#b899ff',3);
   local(0,0,()=>{for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(0,0,10-i*3,2*i,2*i+Math.PI*1.35);pen('#f5d8ff',1.8)}spark(13,8,4,'#ffd6ff')},clock);return
 }
 if(t==='G'||t==='K'){
   const c=a.key?ice:'#ff9190';disk(0,0,17,'#391e36');ring(0,0,17,c,2);
   if(t==='G'){
    line(c,2,-6,-1,-6,-7,0,-12,6,-7,6,a.key?-6:0);
    shape(c,-10,-1,10,-1,10,10,-10,10);disk(0,4,2,ink)
   }else{ring(-4,-4,5,c,3);line(c,3,0,0,9,9,11,7);line(c,3,5,5,8,2)}
   if(a.key)halo(0,0,24,ice,.38);return
 }
 const p=t==='P',v=p?'#f6a8ff':'#81edfc';
 disk(0,0,15,ink);ring(0,0,15,v,1.7);
 if(p){
  halo(0,0,29,'#ec75ff',hot?.76:.22+.06*b);
  ring(0,0,17+b,'#ffb1fe60',1);
  shape('#a969d1',0,-10,10,7,-10,7);shape('#fff0fa',0,-10,0,2,-10,7);shape('#ffccf6',0,2,10,7,-10,7)
 }else local(0,0,()=>{
  shape('#357699',-9,5,-7,0,7,-3,10,3);line('#b7ffff',3,-8,2,8,-2);spark(0,0,4,'#fbffff')
 },n.ds[0]*Math.PI/4);
 for(const vdir of n.ds){local(0,0,()=>{line(ink,5,-5,-18,0,-23,5,-18);line(v,2.8,-5,-18,0,-23,5,-18)},vdir*Math.PI/4)}
 if(hot)halo(0,0,22,v,.7);
 })
}
function beam(r,t,preview){
 if(t<r.t)return;
 const f=Math.min(1,(t-r.t)/(r.end-r.t)),x=X(r.x),y=Y(r.y),u=x+(X(r.X)-x)*f,v=y+(Y(r.Y)-y)*f;
 if(preview){ctx.save();ctx.setLineDash([5,6]);ctx.lineDashOffset=-clock*20;line('#fff6bbc9',2.4,x,y,u,v);ctx.restore();return}
 const tone=challenge?sun:profile.trail===1?ice:profile.trail===2?'#ff91e1':sun;
 line(tone+'25',16,x,y,u,v);line(tone+'77',7,x,y,u,v);line(tone,4.5,x,y,u,v);line('#ffffec',2.2,x,y,u,v);
 if(f<1){halo(u,v,37,tone,.84);spark(u,v,10,'#fffbea')}
}
function burst(x,y,age,c){
 if(age<0||age>1||profile.reduce)return;
 ctx.save();ctx.globalAlpha=1-age;ring(x,y,8+age*35,c,1.6);
 for(let i=0;i<13;i++){const q=i*2.4,r=7+(1-(1-age)**3)*(14+5*(i%5));
 spark(x+Math.sin(q)*r,y+Math.cos(q)*r+age*age*15,1+i%3,c)}
 ctx.restore()
}
function sea(a,flight,drag,seconds,idle,ghost){
 clock=profile.reduce?0:seconds;
 const c=charts[a.i],t=flight?.pos??-1;
 ctx.clearRect(0,0,360,484);
 harbor(a,won(a));
 for(let j=0;j<38;j++){
  const x=(j*97.21)%355+4*Math.sin(clock*.45+j),y=(j*55.44)%465;
  line('#78e4f625',.9,x,y,x+4+(j%5)*3,y);
  if(j%4===0)spark(x,y,1.3+Math.sin(clock+j), '#a5fbec77')
 }
 if(ghost&&!flight&&!drag&&(won(a)||ghost.age<2.5)){ctx.save();ctx.globalAlpha=won(a)?1:Math.max(0,.3-.12*ghost.age);for(const ray of ghost.rays)beam(ray,1000,false);ctx.restore()}
 const display=won(a)?{...a}:{...a,lit:0,gems:0,key:false,mine:false};
 display.connections={};
 if(won(a)&&ghost)for(const h of ghost.hits)if(h.k.type==='J')display.connections[h.k.id]=h.charge;
 if(flight)for(const {k,t:time,charge} of flight.hits){
   if(t<time)break;
   if(k.type==='J')display.connections[k.id]=charge;
   if(k.type==='X')display.mine=true;
   if(k.type==='S')display.gems|=k.bit;
   if(k.type==='T')display.lit|=k.bit;
   if(k.type==='K')display.key=true;
 }
 const dirs=drag?.plan?.after.dirs||flight?.after.dirs||a.dirs;
 // Dica recebida: o caminho do próximo disparo fica desenhado até a pessoa disparar.
 if(pista&&!flight&&!drag&&!won(a))for(const r of pista.rays)beam(r,1000,true);
 if(drag?.plan){
   if(a.gear===1)for(const r of drag.plan.rays)beam(r,1000,true);
   const n=c.mirrors[drag.m],dir=dirs[drag.m],[u,v]=vectors[dir];
   let x=n.x,y=n.y;
   do{x+=u;y+=v}while(x>=0&&x<=4&&y>=0&&y<=6&&!c.cells[''+x+y]);
   if(x<0||x>4||y<0||y>6){x-=u*.44;y-=v*.44}
   beam({x:n.x,y:n.y,X:x,Y:y,t:0,end:1},1,true);
   ring(X(x),Y(y),23,'#fff7b8aa',1.4)
 }
 if(flight)for(const ray of flight.rays)beam(ray,t,false);
 for(const n of c.nodes)item(n,display,n.m===drag?.m,dirs[n.m],flight?.hits.some(h=>h.k===n&&h.t<=t));
 if(flight){
  for(const h of flight.hits)burst(X(h.k.x),Y(h.k.y),(t-h.t)/4.3,h.k.type==='X'?'#ff5465':h.k.type==='P'?'#ffb3ff':h.k.type==='S'?ice:sun);
  if(won(display)&&won(flight.after))for(let j=0;j<8;j++)burst(30+(j*137)%304,42+(j*47)%213,(t-flight.duration)/5-j*.095,j%2?sun:ice)
 }
 if(!flight&&!drag&&idle>2.6&&a.i===1&&!a.log.length&&!profile.reduce){
   const n=c.mirrors[1],pulse=.5-.5*Math.cos((idle-2.6)*3.5);
   ring(X(n.x),Y(n.y),25+8*pulse,'#ffd68899',1.2);
 }
 if(!flight&&!drag&&idle>1.8&&a.i===0&&!a.log.length&&!voyage&&!challenge&&!profile.records[0]){
   const n=c.mirrors[0],x=X(n.x),y=Y(n.y),h=profile.reduce?.65:(idle*.62)%1;
   ctx.save();ctx.globalAlpha=profile.reduce?1:Math.min(1,6*h,5*(1-h));ctx.setLineDash([3,6]);line(white,2.5,x,y-28,x,y-103);ctx.setLineDash([]);
   line(white,2.5,x-6,y-99,x,y-105,x+6,y-99);
   disk(x,y-h*83,10,'#fff3c560');ring(x,y-h*83,11,white,1.8);ctx.restore()
 }
}
// Returning boats and a string of cottages record progress directly on the water.
function harbor(a,ticks){
 const lit=(challenge||voyage)?0:Math.max(0,total()-groupOf(a.i)*15);
 for(let i=0;i<15;i++){
   let k=i%2,v=(i>>1),x=k?351-12*v:9+12*v,y=9+(v%3)*2;
   local(x,y,()=>{
     disk(0,1,9,'#0c3044',1.7);
     shape('#103146',-4,1,-4,-4,0,-8,4,-4,4,1);
     shape('#a6594b',-5,-4,0,-8,5,-4);
     if(i<lit){halo(0,-2,13,sun,.75);disk(0,-2,1.45,white);for(let j=1;j<4;j++)line('#ffdc8599',.7,-1,j*2+2,1+Math.sin(clock+j),j*2+2)}
   });
 }
 for(let i=0;i<2;i++){
   const fx=i?346:14,fy=110+((a.i*61+i*202)%280);
   local(fx,fy+bob(i),()=>{
    foam(0,0,10,'#74cdd97a');
    shape('#725149',-10,-5,10,-5,5,0,-6,0);
    line('#ffc089',.85,-9,-5,9,-5);
    line('#dda45d',.9,2,-6,2,-25);
    if(profile.pennant>=0&&!voyage&&!challenge){
      const col=['#74eed9','#ffb56a','#c2a0ff','#ff818a'][Math.floor(profile.pennant/3)];
      line('#fce8c6',1,2,-24,2,-35);
      shape(col,2,-35,16,-32,2,-29);
      for(let j=0;j<profile.pennant%3;j++)disk(5+j*3,-32,1,ink)
    }
    shape(i?'#d78155':'#cfbc9e',-9,-7,0,-23,0,-7);
    shape('#e9cd9a',4,-19,10,-8,4,-7);
    if(ticks||lit){halo(-3,-6,10,sun,.4);disk(-3,-6,1.5,white)}
   },Math.sin(clock+i)*.047,.83)
 }
 function bob(i){return Math.sin(clock*1.6+i)*1.7}
}

/* game.js */
'use strict';
const $=id=>document.getElementById(id);
const A=window.SidekinAndroid, SAVE='sidekin.luz.1';
const def=()=>({lang:window.SK_LANG||'en',music:true,fx:true,vibe:true,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches,records:{},balance:0,owns:[0],gear:0,paints:[0],trail:0,duels:0,flags:{},legs:{},pennant:-1,active:null});
let resultadoVisto=false,pista=null,voyage=null,profile=def(),persistent=true,challenge=null,round,flight=null,drag=null,ghost=null,dialog='',elapsed=0,idle=0,previous=0,wait=0,lastResult=null,inputAt=0,sleeping=false,reason='',noticeId;
function loadProgress(){
 if(A&&A.loadProgress)try{return A.loadProgress()||'{}'}catch{}
 return localStorage.getItem(SAVE)||'{}'
}
let observed='{}',stale=false;
try{observed=loadProgress();Object.assign(profile,JSON.parse(observed))}catch{persistent=false}
if(!['pt','en','es'].includes(profile.lang))profile.lang=window.SK_LANG||'en';
const blank=def();
for(const key of ['records','flags','legs']){
 if(!profile[key]||typeof profile[key]!=='object'||Array.isArray(profile[key]))profile[key]={};
}
for(const key of ['owns','paints']){
 if(!Array.isArray(profile[key])||!profile[key].includes(0))profile[key]=blank[key];
}
if(![0,1,2].includes(profile.gear)||!profile.owns.includes(profile.gear))profile.gear=0;
if(![0,1,2].includes(profile.trail)||!profile.paints.includes(profile.trail))profile.trail=0;
if(!Number.isInteger(profile.balance)||profile.balance<0)profile.balance=0;
for(const key of Object.keys(profile.records)){
 const r=profile.records[key];
 if(!charts[key]||!r||!Number.isInteger(r.stars)||r.stars<1||r.stars>3)delete profile.records[key]
}
if(profile.active&&!Array.isArray(profile.active))profile.active=null;
// Same origin and storage key. Never replay a former series of pulses as a new route.
if(profile.rules!==2){
 if(profile.active)profile.active=[profile.active[0],profile.active[1],[]];
 for(const r of Object.values(profile.records)){
   r.legacyBest=r.best;delete r.best;
 }
 profile.rules=2;
}
// A second web tab must never overwrite progress with an older snapshot.
function outdated(){
 if(A)return false;
 if(stale)return true;
 try{if((localStorage.getItem(SAVE)||'{}')===observed)return false}catch{return false}
 stale=true;
 Promise.resolve().then(()=>{
  panel('refresh',head(jogo(),tr('Progresso atualizado','Progress updated'))+p(tr('Outra aba salvou uma partida. Reabra o jogo para continuar com os dados mais recentes.','Another tab saved a game. Reopen to use your latest progress.'))+
   button('reopen',tr('Reabrir jogo','Reopen game'),()=>location.reload(),'primary'),null)
 });
 return true
}
window.addEventListener('storage',e=>{if(e.key===SAVE||e.key===null)outdated()});
function save(){
 if(outdated())return;
 const data=JSON.stringify(profile);
 persistent=false;
 try{if(A&&A.saveProgress)persistent=A.saveProgress(data)}catch{}
 if(!persistent)try{localStorage.setItem(SAVE,data);observed=data;persistent=true}catch{}
 if(!persistent)$('notice').textContent=tr('Sem acesso ao armazenamento. O progresso dura só nesta janela.','Storage unavailable. Progress lasts only in this window.')
}
const tr=(p,e)=>profile.lang==='pt'?p:profile.lang==='es'?espanhol(e):e;
const jogo=()=>tr('Fio de Luz','Harbor Beam');
function idioma(l){
 profile.lang=l;window.SK_LANG=l;try{localStorage.setItem('sk_lang',l)}catch{}
 document.documentElement.lang=l==='pt'?'pt-BR':l;document.title=jogo();
 window.dispatchEvent(new Event('sk-lang'));
}
const title=i=>tr(charts[i].name,charts[i].en);
const total=()=>Object.keys(profile.records).length;
const golds=()=>Object.values(profile.records).filter(r=>r.stars===3).length;
const unlocked=()=>Math.min(charts.length-1,total());
const gearName=id=>[tr('Sem lente','Standard'),tr('Lente de maré','Tide lens'),tr('Reserva','Reserve')][id];
const svg=(d)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
const ico={dica:svg('M9 18h6M10 21h4M8.5 14.5a6 6 0 1 1 7 0c-.6.5-1 1.100-1 2h-5c0-.9-.4-1.500-1-2'),filme:svg('M4 5h16v14H4zM10 9l5 3-5 3z'),pause:svg('M8 6V18M16 6V18'),retry:svg('M4 10a8 8 0 1 1 1 7 M4 4v6h6'),next:svg('M4 12h16m-7-7 7 7-7 7'),share:svg('M12 16V3m-5 5 5-5 5 5M5 12H3v9h18v-9h-2'),back:svg('M20 12H4m7 7-7-7 7-7'),gear:svg('M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0'),home:svg('M3 11l9-8 9 8v10h-7v-6h-4v6H3Z')};
$('pause').innerHTML=ico.pause;$('reset').innerHTML=ico.retry;
function toast(msg){clearTimeout(noticeId);$('notice').textContent=msg;noticeId=setTimeout(()=>{$('notice').textContent='';if(!persistent)save()},2450)}
let ac,bgm,gain,saida,loading=false;
// Saída única com limitador: vários sons juntos não estouram. Latência de "playback" evita chiado em Android lento.
function audioOn(){
 if(!profile.music&&!profile.fx){if(gain){gain.gain.cancelScheduledValues(ac.currentTime);gain.gain.value=0}return}
 try{
 if(!ac){
  ac=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'playback'});
  // Proteção de som do estúdio: corta o grave que o alto-falante do celular distorce e limita os picos.
  saida=ac.createGain();const corte=ac.createBiquadFilter(),lim=ac.createDynamicsCompressor();
  corte.type='highpass';corte.frequency.value=150;corte.Q.value=.7;
  lim.threshold.value=-10;lim.knee.value=6;lim.ratio.value=12;lim.attack.value=.003;lim.release.value=.2;
  saida.connect(corte);corte.connect(lim);lim.connect(ac.destination);
  gain=ac.createGain();gain.gain.value=0;gain.connect(saida)
 }
 if(ac.state==='suspended'&&!sleeping)ac.resume().catch(()=>{});
 gain.gain.setTargetAtTime(profile.music?.34:0,ac.currentTime,.25);
 if(profile.music&&!loading&&!bgm){
  loading=true;
  fetch('tide.mp3').then(x=>x.arrayBuffer()).then(x=>ac.decodeAudioData(x)).then(buffer=>{
   bgm=ac.createBufferSource();bgm.buffer=buffer;bgm.loop=true;bgm.connect(gain);bgm.start();
  }).catch(()=>{loading=false})
 }
 }catch{}
}
function blip(f,d=.22,v=.07,l=0,slide=1){
 if(!ac||!profile.fx||sleeping)return;
 const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+l;
 o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*slide,t+d*.7);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(g);g.connect(saida);o.start(t);o.stop(t+d+.03)
}
function vibe(ms=11){if(!profile.vibe)return;try{if(A)A.vibrate(ms);else navigator.vibrate?.(ms)}catch{}}
function hit(k,blocked=false){
 if(k.type==='X'||blocked){blip(392,.34,.075,0,.5);blip(277,.4,.07,.05,.6);vibe(24);return}
 if(k.type==='J'){blip(587,.25,.082,0,1.5);return}
 if(k.type==='R'){blip(416,.2,.052,0,k.ds[0]===2?1.5:.72);return}
 if(k.type==='P'){blip(698,.38,.074,0,1.33);blip(1046,.38,.058,.045,1.32);vibe(14);return}
 if(k.type==='T'){vibe(28);[523,659,784,1046].forEach((f,i)=>blip(f,.85,.095,.066*i));return}
 if(k.type==='S'){blip(988,.38,.06);blip(1318,.35,.04,.06);vibe(10)}
 else if(k.type==='B'||(k.type==='G'&&blocked))blip(349,.28,.08,0,.62);
 else if(k.type==='H')blip(460,.29,.065,0,1.95);
 else blip(392+131*(k.id%3),.28,.085,0,1.15)
}
function hud(){
 const a=round,c=charts[a.i],spent=a.shots+(flight?1:0),n=count(c.towers);
 $('app').dataset.sea=groupOf(a.i);
 $('pause').setAttribute('aria-label',tr('Pausa e menu','Pause and menu'));$('reset').setAttribute('aria-label',tr('Reiniciar','Restart'));
 const objective=n===1?tr('Acenda o farol','Light the beacon'):tr(n+' faróis, 1 feixe',n+' beacons, 1 beam');
 $('level').innerHTML='<small>'+(voyage?(voyage.step+1)+'/3 ·':challenge?tr('Desafio','Duel'):tr('Ilha','Island'))+' '+String(a.i+1).padStart(2,'0')+' · '+title(a.i)+'</small><strong>'+objective+'</strong>';
 $('hud').innerHTML='<div>'+tr('Tentativas','Attempts')+' <span>'+Array.from({length:a.limit},(_,j)=>'<i class="'+(j>=a.limit-spent?'used':'')+'"></i>').join('')+'</span></div>'+(voyage||challenge?'':'<button id="dica" aria-label="'+tr('Dica','Hint')+'">'+ico.dica+'</button>')+'<div><span>'+[1,2].map(b=>'<i class="gem '+((won(a)&&a.gems&b)?'':'used')+'"></i>').join('')+'</span> '+tr('Cristais','Crystals')+'</div>';
 let hint=tr('Arraste o espelho dourado para mirar. Solte para disparar.','Drag the gold mirror to aim. Release to fire.');
 if(a.i===0&&profile.records[0])hint=tr('Siga a diagonal direita para tocar os dois cristais.','Try the right diagonal to reach both crystals.');
 if(c.mirrors.length>1)hint=tr('Ajuste os espelhos. Arraste o sol da base para disparar.','Turn the mirrors. Drag the sun at the bottom to fire.');
 if(a.i===1)hint=tr('Gire o espelho dourado da esquerda. O prisma rosa divide a luz.','Turn the gold mirror on the left. The pink prism splits light.');
 if(a.i===2)hint=tr('Desvie da rocha. Há dois caminhos até o prisma.','Avoid the rock. Two paths lead to the prism.');
 if(a.i===3)hint=tr('Dois espelhos para girar. Os raios podem se cruzar.','Two mirrors to turn. Beams can cross.');
 if(a.i>=4&&c.nodes.some(n=>n.type==='P')&&c.mirrors.length===1)hint=tr('Siga as duas saídas do prisma rosa.','Trace both paths out of the pink prism.');
 if(c.nodes.some(n=>n.type==='G'))hint=tr('Um ramo precisa pegar a chave antes que o outro chegue ao cadeado.','One branch must reach the key before the other hits the lock.');
 if(a.i===9)hint=tr('Ao sair do redemoinho, a luz mantém a direção.','Light keeps its direction through whirlpools.');
 if(a.i>=15){
   if(c.nodes.some(n=>n.type==='R'))hint=tr('A seta laranja gira a luz 90° no sentido indicado.','Orange arrows turn the beam 90° in the direction shown.');
   if(c.nodes.some(n=>n.type==='D'))hint=tr('A passagem verde só aceita luz no sentido das setas.','Green channels only pass light in the arrow direction.');
   if(c.nodes.some(n=>n.type==='J'))hint=tr('Faça a luz chegar ao hexágono azul por dois lados.','Hit the blue hexagon from two different directions.');
   if(c.nodes.some(n=>n.type==='X'))hint=tr('Se um único ramo tocar na mina vermelha, o feixe falha.','Even one branch touching a red mine spoils the shot.');
 }
 if(voyage)hint=tr('Um disparo. Pegue os dois cristais e acenda os faróis.','One shot. Collect both crystals and light all beacons.');
 if(challenge)hint=tr('Rival','Rival')+' · '+count(challenge.gems)+'/2 '+tr('cristais','crystals')+' · '+pulseText(challenge.shots)+' · '+gearName(a.gear);
 if(reason)hint=reason;
 if(flight)hint=tr('Siga a luz…','Follow the light…');
 $('guidance').textContent=hint
}
function pulseText(n){return n+' '+(n===1?tr('tentativa','attempt'):tr('tentativas','attempts'))}
function setPanelState(open){
 for(const el of document.querySelectorAll('#app>header,#ocean,#app>footer')){el.inert=open;el.setAttribute('aria-hidden',String(open))}
}
function closePanel(){setPanelState(false);dialog='';$('layer').hidden=true;$('layer').innerHTML='';idle=0;previous=performance.now()}
function track(){if(!challenge&&!voyage){profile.active=[round.i,round.gear,round.log,round.extra||0];save()}}
function launch(i,code=null,log=[],gear=profile.gear,run=null,extra=0){
 closePanel();voyage=run;challenge=code;round=replay(i,code?code.gear:gear,log,extra);pista=null;if(run){round.strict=true;round.limit=1}drag=flight=ghost=null;idle=wait=0;lastResult=null;resultadoVisto=false;reason='';track();hud()
}
function retry(){
 if(voyage){
  if(lastResult)return results();
  openLeg(voyage.id);return
 }
 launch(round.i,challenge)
}
function fire(move){
 if(dialog||flight||won(round)||lost(round))return;
 const route=cast(round,move);
 if(move>=8){
   round=route.after;ghost=null;idle=0;if(pista)pista=cast(round,pista.move8);if(pista)pista.move8=soluções[round.i].at(-1);blip(565,.16,.055,0,1.3);vibe(7);
   reason=tr('Espelho ajustado. Arraste o sol da base para disparar.','Mirror set. Drag the sun at the bottom to fire.');
   track();hud();return
 }
 // Once a crossing shot is released its outcome is fixed, even if the tab closes.
 if(voyage){
   if(won(route.after))lastResult=settle(route.after);
   else failRun();
 }
 pista=null;flight={...route,move,pos:0,index:0,tail:0,targets:0};ghost=null;
 blip(245,.36,.115,0,3);vibe();idle=0;reason='';hud()
}
function finishFlight(){
 const f=flight;round=f.after;flight=null;ghost=f;ghost.age=0;
 if(won(round)){
   if(!lastResult)lastResult=settle(round);
   $('guidance').innerHTML='<b>'+tr('A ilha despertou!','The island awakens!')+'</b>';
   wait=profile.reduce?.6:1.05;
 }else if(lost(round)){
   if(!challenge&&!voyage){profile.active=null;save()}
   hud();wait=.5;blip(415,.3,.07,0,.8);blip(330,.55,.075,.16,.68)
 }else{
  const n=count(charts[round.i].towers);
  if(round.mine)reason=tr('A mina foi atingida. Desvie o ramo que sobra.','Mine hit. Redirect the spare branch.');
  else if(f.rays.some(r=>r.blocked&&r.k.type==='D'))reason=tr('Sentido contrário. Entre pelo outro lado da passagem.','Wrong way. Approach the channel from the other side.');
  else if(f.hits.some(h=>h.charge===1&&!f.hits.some(o=>o.k===h.k&&o.charge===2)))reason=tr('O hexágono precisa de luz de mais um lado.','Send light to the hexagon from one more side.');
  else if(f.rays.some(r=>r.blocked&&r.k.type==='G'))reason=tr('A luz chegou ao cadeado antes da chave.','Light hit the lock before the key.');
  else if(round.lit)reason=tr('Só '+count(round.lit)+' de '+n+'. Acenda todos com o mesmo feixe.','Only '+count(round.lit)+' of '+n+'. Light all with one beam.');
  else if(f.rays.some(r=>r.blocked))reason=tr('A rocha bloqueou a luz. Tente outro ângulo.','A rock blocked the light. Try another angle.');
  else if(round.i===1)reason=tr('Siga uma seta azul até o prisma rosa.','Follow a blue arrow toward the pink prism.');
  else reason=tr('O raio se perdeu. Siga o sentido das setas.','The beam missed. Follow the arrows.');
  track();hud()
 }
}
function step(now){
 const dt=Math.min(.065,Math.max(0,(now-previous)/1000));previous=now;
 if(!dialog&&!sleeping){
   elapsed+=dt;idle+=dt;if(ghost)ghost.age+=dt;
   if(wait>0){wait-=dt;if(wait<=0){if(won(round))results();else defeat()}}
   if(flight){
     const f=flight;
     f.pos+=dt*(profile.reduce?40:Math.max(6.4,f.duration/2.85));
     while(f.index<f.hits.length&&f.hits[f.index].t<=f.pos){const h=f.hits[f.index++],k=h.k;hit(k,h.blocked);
       if(k.type==='X'){$('guidance').textContent=tr('Mina atingida!','Mine hit!');f.danger=true}
       if(k.type==='T'&&!f.danger){
         f.targets|=k.bit;
         const lit=count(f.targets),goal=count(charts[round.i].towers);
         if(goal>1)$('guidance').textContent=tr(lit+' de '+goal+' no mesmo feixe',lit+' of '+goal+' in one beam');
       }
       if(k.type==='S')$('hud').querySelectorAll('.gem')[k.bit===1?0:1]?.classList.remove('used')}
     if(f.pos>=f.duration){
       if(!f.tail){if(won(f.after)&&!lastResult)lastResult=settle(f.after);roundHUD(f.after);if(won(f.after))$('guidance').innerHTML='<b>'+(count(f.after.lit)>1?tr(count(f.after.lit)+' faróis com um só feixe!',count(f.after.lit)+' beacons with one beam!'):tr('O porto voltou a brilhar!','The harbor shines again!'))+'</b>'}
       f.tail+=dt;
       if(f.tail>(profile.reduce?.16:won(f.after)?1.05:f.after.lit?.64:.23))finishFlight()
     }
   }
   if(!dialog)sea(round,flight,drag,elapsed,idle,ghost)
 }
 requestAnimationFrame(step)
}
function roundHUD(s){const gems=$('hud').querySelectorAll('.gem');for(let j=0;j<2;j++)gems[j]?.classList.toggle('used',!(s.gems&(1<<j)))}
function point(e){
 const b=canvas.getBoundingClientRect();return [(e.clientX-b.left)*360/b.width,(e.clientY-b.top)*484/b.height]
}
function pointerDown(e){
 if(dialog||sleeping||flight||drag||won(round)||lost(round)||e.button>0)return;
 audioOn();const [x,y]=point(e);
 const n=charts[round.i].mirrors.map(n=>({n,r:Math.hypot(x-X(n.x),y-Y(n.y))})).sort((a,b)=>a.r-b.r)[0];
 const obj=charts[round.i].nodes.find(k=>k.type!=='M'&&Math.hypot(x-X(k.x),y-Y(k.y))<24);
 if(obj){
   const h={R:obj.ds[0]===2?['Curva de 90° para a direita.','Turn 90° clockwise.']:['Curva de 90° para a esquerda.','Turn 90° counterclockwise.'],
   J:['Junte dois raios de lados diferentes para ativar a saída.','Send in two rays from different sides to activate the exit.'],
   X:['Mina. Evite tocar nela com qualquer ramo.','Mine. Keep all branches away.'],
   D:['Passagem de mão única. Siga a seta verde.','One-way channel. Follow the green arrow.'],
   P:['Prisma. Cada seta emite um ramo.','Prism. Every arrow sends out one branch.'],
   H:['A luz sai pelo outro redemoinho, na mesma direção.','Light exits the other whirlpool in the same direction.'],
   F:['A luz vira na direção da seta azul.','Light follows the blue arrow.'],
   B:['A rocha bloqueia a luz.','The rock stops the light.'],
   T:['Acenda todos os faróis com o mesmo feixe.','Light every beacon with one beam.'],
   S:['Colete os dois cristais para ganhar uma estrela.','Collect both crystals to earn a star.'],
   G:['Pegue a chave antes que o feixe chegue aqui.','Reach the key before the beam arrives here.'],
   K:['A chave abre os cadeados neste disparo.','The key opens locks for this shot.']};
   if(h[obj.type]){$('guidance').textContent=tr(...h[obj.type]);return}
 }
 if(n.r>53){$('guidance').textContent=tr('Comece pelo círculo dourado.','Start on a gold circle.');return}
 canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,m:n.n.m,x,y,cx:X(n.n.x),cy:Y(n.n.y),plan:null};idle=0;
 $('guidance').textContent=drag.m?tr('Arraste para girar. O espelho não dispara.','Drag to turn. This mirror does not fire.'):tr('Solte para disparar. Volte ao centro para cancelar.','Release to fire. Return to the center to cancel.')
}
function pointerMove(e){
 if(drag?.id!==e.pointerId)return;
 const [x,y]=point(e),dx=x-drag.cx,dy=y-drag.cy;
 if(Math.hypot(dx,dy)<16||Math.hypot(x-drag.x,y-drag.y)<8){drag.plan=null;return}
 const move=drag.m*8+nearest(dx,dy);
 if(drag.plan?.move!==move){drag.plan={...cast(round,move),move};blip(740,.07,.026);vibe(5)}
}
canvas.onpointerdown=pointerDown;canvas.onpointermove=pointerMove;
canvas.onpointerup=e=>{if(drag?.id!==e.pointerId)return;pointerMove(e);const p=drag.plan;drag=null;if(p)fire(p.move);else hud()};
canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===drag?.id){drag=null;hud()}};
// A fast tap following a drag can have a touchend without a synthesized click.
function boardButton(id,fn){
 const btn=$(id);
 let lastTouch=-1000;
 btn.addEventListener('touchend',e=>{
  if(e.touches.length||!e.changedTouches.length||dialog)return;
  const t=e.changedTouches[0],r=btn.getBoundingClientRect();
  if(t.clientX<r.left||t.clientX>r.right||t.clientY<r.top||t.clientY>r.bottom)return;
  e.preventDefault();lastTouch=performance.now();audioOn();fn()
 },{passive:false});
 btn.onclick=e=>{if(!dialog&&(!e.detail||performance.now()-lastTouch>450)){audioOn();fn()}}
}
boardButton('pause',pauseGame);
$('hud').addEventListener('pointerup',e=>{if(!dialog&&!flight&&e.target.closest('#dica')){e.preventDefault();audioOn();setTimeout(dicaPanel,0)}});
$('hud').addEventListener('click',e=>{if(!dialog&&!flight&&!e.detail&&e.target.closest('#dica'))dicaPanel()});boardButton('reset',retry);
function pauseGame(){drag=null;if(won(round))return results();if(lost(round))return defeat();pausePanel()}
function suspend(){sleeping=true;ac?.suspend().catch(()=>{});if(!dialog)pauseGame()}
function wake(){sleeping=false;previous=performance.now();if(ac)audioOn()}
window.onAppPause=suspend;window.onAppResume=wake;
document.addEventListener('visibilitychange',()=>document.hidden?suspend():wake());
window.addEventListener('pagehide',suspend);window.addEventListener('pageshow',wake);

/* voyages.js */
// The campaign and the challenge runs share charts but keep separate saves.
const seas=[
 ['Baía do Luar','Moonlit Bay','Um só feixe para guiar a frota de volta ao porto.','Guide the fleet home with a single beam.'],
 ['Fiordes do Norte','Northern Fjords','A corrente faz a luz virar. Encontre o sentido da passagem.','Ride the current and find the one-way channels.'],
 ['Vale das Brumas','Mist Valley','Junte dois ramos para acender a saída da confluência.','Bring two branches together to power a junction.'],
 ['Recifes de Fogo','Fire Reefs','Afaste cada raio das minas e leve a frota até o vulcão.','Keep every ray away from the mines and reach the volcano.']
];
const seaName=i=>tr(seas[i][0],seas[i][1]);
const groupOf=i=>Math.floor(i/15);
const routes=[
 ['Primeira vela','First sail',[1,2,3]],
 ['Em cruz','Cross paths',[4,5,6]],
 ['Chave de ouro','Golden key',[7,8,9]],
 ['Entre mundos','Two worlds',[10,12,15]],
 ['Bússola','Compass',[16,17,19]],
 ['Contramaré','Undertow',[21,24,28]],
 ['Norte polar','Polar north',[20,26,30]],
 ['A união','The meeting',[31,32,34]],
 ['Três saídas','Three exits',[33,38,41]],
 ['Nevoeiro','Fog bank',[37,43,45]],
 ['Faísca','Spark',[46,49,53]],
 ['Sem margem','No margin',[54,57,60]]
];
const routeName=i=>tr(routes[i][0],routes[i][1]);
const flags=()=>Object.keys(profile.flags).length;
const strip=(chapter,inner)=>'<div class="vista sea'+chapter+'">'+inner+'</div>';
function routesPanel(prev=home,page=0){
 const items=routes.slice(page*6,page*6+6).map(([pt,en,ids],n)=>{
   const j=page*6+n,m=profile.legs[j]||0;
   return button('run'+j,'<span class="routeIndex">'+String(j+1).padStart(2,'0')+'</span><span><b>'+tr(pt,en)+'</b><small>'+ids.map((id,k)=>'<em class="'+(k<m?'checked':k===m?'current':'')+'">'+String(id).padStart(2,'0')+'</em>').join(' → ')+'</small></span><strong>'+(profile.flags[j]?'✓':m?m+'/3':'›')+'</strong>',()=>openLeg(j),'sail'+(profile.flags[j]?' complete':''))
 });
 const pg=()=>routesPanel(prev,1-page);
 panel('voyages',head(tr('Bandeiras','Pennants')+' · '+flags()+'/12',tr('Travessias','Crossings'))+
   p(tr('Três ilhas seguidas. Um disparo por ilha, sem lente. Pegue os dois cristais em cada uma. Errou, recomeça a travessia.','Three islands in a row. One shot each, no lens. Collect both crystals on each island. A miss restarts this crossing.'),'fine')+
   row(button('page0',tr('Rotas 1–6','Routes 1–6'),pg,'tab'+(page===0?' current':'')),button('page1',tr('Rotas 7–12','Routes 7–12'),pg,'tab'+(page===1?' current':'')))+
   items.join('')+back(prev),prev);
 act['page'+page]=()=>{};
}
function openLeg(id){
 const step=profile.legs[id]||0;
 launch(routes[id][2][step]-1,null,[],0,{id,step});
}
function runRecord(){
 const {id,step}=voyage;
 const success=step===2,first=success&&!profile.flags[id];
 profile.legs[id]=success?0:step+1;
 if(success){profile.flags[id]=true;profile.pennant=id}
 save();return {run:true,success,first}
}
function failRun(){
 profile.legs[voyage.id]=0;
 save()
}
function runPanel(win){
 if(!resultadoVisto){resultadoVisto=true;ponte.rodada(win&&voyage.step===2)}
 const {id,step}=voyage,done=win&&step===2;
 const heading=win?(done?tr('Travessia completa!','Crossing complete!'):tr('Rota perfeita!','Perfect route!')):tr('Fim da sequência','Streak over');
 const explanation=win?(done?tr('Sua nova bandeira já está no barco.','Your pennant is flying on the boat.'):tr('Próxima ilha','Next island')+' · '+title(routes[id][2][step+1]-1)):
   round.mine?tr('Um dos ramos atingiu uma mina.','A branch hit a mine.'):
   round.lit===charts[round.i].towers?tr('Faltou pegar os dois cristais no mesmo feixe.','You need both crystals in the same beam.'):tr(...charts[round.i].hints);
 const list=()=>routesPanel(home,Math.floor(id/6));
 panel(win?'runWin':'runLoss',head(routeName(id),heading)+
 '<div class="stars">'+stars(step+(win?1:0))+'</div>'+
 p(explanation)+
 (done?button('runsDone',tr('Ver travessias','All crossings'),list,'primary'):button('stepRun',win?tr('Seguir viagem','Keep sailing'):tr('Recomeçar travessia','Restart crossing'),()=>ponte.entre(()=>openLeg(id)),'primary'))+
 (done?button('gotoHome',tr('Menu principal','Main menu'),home,'quiet'):button('backRuns',tr('Outras travessias','Other crossings'),list,'quiet')),list)
}
function atlas(prev,page){
 const first=15*page;
 let grid='',done=0;
 for(let i=first;i<first+15;i++){
   const r=profile.records[i],num=String(i+1).padStart(2,'0');
   if(r)done++;
   grid+=i>unlocked()?'<button disabled>'+num+'<small>'+tr('Fechada','Locked')+'</small></button>':button('isle'+i,
   num+'<span>'+stars(r?.stars||0)+'</span><small>'+(r?.best?pulseText(r.best):r?tr('Rejogar','Replay'):tr('Jogar','Play'))+'</small>',()=>launch(i),r?'':'target')
 }
 const tabs=seas.map((_,j)=>button('region'+j,['I','II','III','IV'][j],()=>atlas(prev,j),'tab'+(page===j?' current':''))).join('');
 panel('map',strip(page,'<small>'+tr('Região','Region')+' '+(page+1)+' · '+done+'/15</small><h1>'+seaName(page)+'</h1>')+
  '<div class="row oceanTabs">'+tabs+'</div>'+
  p(first>unlocked()?tr('Termine a ilha '+first+' para entrar.','Clear island '+first+' to enter.'):tr(seas[page][2],seas[page][3]),'fine')+
  '<div class="grid">'+grid+'</div>'+back(prev),prev)
}

/* menus.js */
const act={},layer=$('layer');
let backAction=null;
function star(on){return '<svg viewBox="0 0 40 40" fill="'+(on?'#ffce75':'#12394c')+'" stroke="'+(on?'#ffebaf':'#769daa')+'" stroke-width="1.25"><path d="M20 1L25 14 39 20 25 26 20 39 14 26 1 20 14 14Z"/><path d="M20 1L20 20 14 14M1 20H20V39" fill="'+(on?'#fff1b6':'#275369')+'" stroke="none"/></svg>'}
const stars=n=>[0,1,2].map(j=>star(j<n)).join('');
function button(id,label,fn,style=''){act[id]=fn;return '<button id="'+id+'" class="'+style+'">'+label+'</button>'}
const row=(...xs)=>'<div class="row">'+xs.join('')+'</div>';
const p=(s,cl='')=>'<p class="'+cl+'">'+s+'</p>';
const head=(sub,h)=>'<small>'+sub+'</small><h1>'+h+'</h1>';
const back=fn=>button('back',ico.back+tr('Voltar','Back'),fn,'quiet');
function panel(type,s,fn){
 drag=null;setPanelState(true);dialog=type;backAction=fn;layer.className=type;layer.hidden=false;layer.innerHTML='<div class="panel">'+s+'</div>';layer.scrollTop=0;
}
layer.onclick=e=>{
 if(dialog!=='refresh'&&outdated())return;
 const b=e.target.closest('button');
 if(!b||!act[b.id]||b.disabled||!layer.contains(b))return;
 audioOn();blip(510,.095,.04);act[b.id]();
};
window.onAndroidBack=()=>{if(window.SidekinExtras?.isOpen()){SidekinExtras.close();return true}if(ponte.ocupada)return true;if(dialog==='home')return false;if(!dialog)pauseGame();else backAction?.();return true};
document.addEventListener('keydown',e=>{if(e.key==='Escape')window.onAndroidBack()});
function resume(){closePanel();hud();audioOn()}
function pausePanel(){
 const c=charts[round.i];
 panel('pause',head(title(round.i),tr('Pausa','Paused'))+
 p(gearName(round.gear)+' · '+tr('Todos em um feixe','All in one beam'))+
 button('resume',tr('Continuar','Resume')+ico.next,resume,'primary')+
 row(button('again',ico.retry+tr('Reiniciar','Restart'),retry),button('how',tr('Como jogar','How to play'),()=>help(pausePanel)))+
 row(button('settings',tr('Ajustes','Settings'),()=>settings(pausePanel)),button('select',tr('Ilhas','Islands'),()=>map(pausePanel)))+
 button('runs',tr('Travessias','Crossings')+' · '+flags()+'/12',()=>routesPanel(pausePanel),'chooseTool')+
 button('menu',ico.home+tr('Menu principal','Main menu'),home,'quiet'),resume)
}
function continueGame(){
 const a=profile.active;
 if(a)launch(a[0],null,a[2],a[2].length?a[1]:profile.gear,null,a[3]||0);else if(total()===charts.length)map(home);else launch(unlocked())
}
function map(prev){atlas(prev,groupOf(profile.active?.[0]??unlocked()))}
function help(prev){
 panel('guide',head(jogo(),tr('Como jogar','How to play'))+
 p(tr('Acenda todos os faróis com um único feixe. Gire os espelhos dourados arrastando na direção que a luz deve seguir. Você pode ajustá-los quantas vezes quiser.','Light every beacon with a single beam. Drag a gold mirror in the direction you want light to travel. Adjust as many times as you like.'))+
 p(tr('Para disparar, arraste o sol dourado da base e solte. Volte ao centro para cancelar. Se faltar um farol, a luz se apaga. Só a posição dos espelhos fica para a próxima tentativa.','Drag the gold sun at the bottom and release to fire. Return to the center to cancel. Miss even one beacon and all the lights go out. Only mirror positions carry over.'))+
 p(tr('O prisma rosa divide a luz. Setas azuis desviam o feixe. Redemoinhos mantêm a direção. Pegue a chave antes de atingir o cadeado.','Pink prisms split light. Blue arrows redirect it. Whirlpools keep its direction. Hit the key before the lock.'))+
 p(tr('Toque em uma peça para ver a função dela. As curvas laranja giram o feixe em 90°. A passagem verde só aceita um sentido.','Tap an object to see what it does. Orange bends turn the beam by 90°. Green channels only allow one direction.'))+
 p(tr('O hexágono azul precisa de luz de dois lados diferentes. Se um ramo tocar na mina vermelha, o disparo inteiro falha.','Blue hexagons need light from two different sides. Hitting a red mine with any branch spoils the entire shot.'))+
 p(tr('Uma estrela pela vitória, outra pelos dois cristais no mesmo feixe e a terceira por vencer de primeira.','One star for a win, one for both crystals in that beam, and a third for solving on your first try.'))+back(prev),prev)
}
function settings(prev){
 function toggle(key,name){return button('opt'+key,name+'<b>'+ (profile[key]?tr('Sim','On'):tr('Não','Off'))+'</b>',()=>{
  profile[key]=!profile[key];save();audioOn();if(key==='vibe')vibe(18);document.documentElement.toggleAttribute('data-quiet',profile.reduce);settings(prev)
 },'tog '+(profile[key]?'on':''))}
 const linguas=[['pt','Português'],['en','English'],['es','Español']];
 panel('settings',head(jogo(),tr('Ajustes','Settings'))+
 '<div class="row linguas" role="group" aria-label="'+tr('Idioma','Language')+'">'+linguas.map(([l,n])=>button('lang'+l,n,()=>{idioma(l);reason='';save();hud();settings(prev)},'tab'+(profile.lang===l?' current':''))).join('')+'</div>'+
 toggle('music',tr('Música','Music'))+toggle('fx',tr('Efeitos sonoros','Sound effects'))+toggle('vibe',tr('Vibração','Vibration'))+toggle('reduce',tr('Reduzir movimento','Reduce motion'))+
 (ponte.app?button('semads',ponte.semAds()?tr('Anúncios removidos','Ads removed')+' ✓':tr('Remover anúncios','Remove ads'),()=>SidekinExtras.removeAds()):'')+
 row(button('privacy',tr('Privacidade','Privacy'),()=>ponte.politica(),'quiet'),button('credits',tr('Créditos','Credits'),()=>credits(false),'quiet'))+
 (ponte.consentimento()?button('consent',tr('Opções de privacidade dos anúncios','Ad privacy options'),()=>ponte.opcoesAnuncio(),'quiet'):'')+
 '<p class="fine">Sidekin Labs · '+window.SK_VERSION+'</p>'+back(prev),prev)
}
// Dica: o texto é livre; com um vídeo opcional o jogo acerta um espelho ou mostra o disparo.
function dicaPanel(){
 const falta=proximaDica(),pode=ponte.temVideo&&falta&&!won(round)&&!lost(round);
 panel('hint',head(title(round.i),tr('Dica','Hint'))+'<div class="bonus">'+tr(...charts[round.i].hints)+'</div>'+
 (pode?button('vdica',ico.filme+'<span>'+tr('Ver um vídeo: acertar um espelho','Watch a video: set one mirror right')+'</span>',()=>ponte.video('vdica',usaDica)):'')+
 button('resume',tr('Continuar','Resume')+ico.next,resume,pode?'':'primary'),resume)
}
function proximaDica(){
 const s=soluções[round.i],esp=s.find(v=>v>=8&&round.dirs[v>>3]!==v%8);
 return esp!==undefined?{espelho:esp}:pista?null:{disparo:s.at(-1)}
}
function usaDica(){
 const d=proximaDica();closePanel();
 if(d?.espelho!==undefined){fire(d.espelho);reason=tr('Um espelho já está no lugar certo.','One mirror is now in the right place.')}
 if(!proximaDica()?.espelho&&!pista&&(d?.disparo!==undefined||soluções[round.i].length>1)){
  const v=soluções[round.i].at(-1);pista=cast(round,v);pista.move8=v;
  reason=tr('Os espelhos estão certos. Siga o caminho marcado e dispare.','The mirrors are right. Follow the marked path and fire.')
 }
 hud();audioOn()
}
function achievements(){
 const badges=[
 [total()>=1,'Primeira luz','First light','Acenda uma ilha.','Light one island.'],
 [golds()>=1,'Rota perfeita','Perfect route','Consiga um ouro.','Get one gold.'],
 [profile.owns.length===3,'Mestre das lentes','Lens master','Tenha as duas ferramentas.','Own both tools.'],
 [!!profile.records[5],'Asas abertas','Wings spread','Ilumine Asas de vidro.','Light Glass wings.'],
 [!!profile.records[11],'Porto seguro','Safe harbor','Traga a frota de volta.','Bring the fleet home.'],
 [profile.duels>0,'Rivais','Rivals','Iguale ou supere um desafio.','Match or beat a challenge.'],
 [Array.from({length:15},(_,i)=>profile.records[i]?.stars===3).every(Boolean),'Constelação','Constellation','Ouro nas primeiras 15 ilhas.','Gold on the first 15 islands.'],
 [!!profile.records[29],'Norte verdadeiro','True north','Cruze os fiordes.','Cross the fjords.'],
 [!!profile.records[44],'Duas luzes','Two lights','Atravesse o vale.','Cross the valley.'],
 [!!profile.records[59],'Frota reunida','Reunited fleet','Acenda as 60 ilhas.','Light all 60 islands.'],
 [golds()===charts.length,'Céu de ouro','Golden sky','Ouro nas 60 ilhas.','Gold on all 60 islands.'],
 [flags()>0,'A primeira bandeira','First pennant','Complete uma travessia.','Finish a crossing.'],
 [flags()===12,'Almirante','Admiral','Conquiste as 12 bandeiras.','Collect all 12 pennants.']
 ];
 panel('badges',head(badges.filter(b=>b[0]).length+' / '+badges.length,tr('Conquistas','Trophies'))+badges.map(([on,t,e,d,de])=>'<div class="track">'+star(on)+'<span><b>'+tr(t,e)+'</b>'+tr(d,de)+'</span></div>').join('')+back(home),home)
}
function gearPic(i){
 if(i===1)return '<svg viewBox="0 0 50 48"><path class="demo" d="M7 39L38 27 13 7" stroke="#ffe58a" stroke-width="2.3" stroke-dasharray="4 3" fill="none"/><circle cx="7" cy="39" r="5" fill="#ffc069"/><circle cx="38" cy="27" r="5" fill="#6fffea"/><path d="M12 1L15 6 21 8 15 10 12 16 10 10 4 8 10 6Z" fill="#ffeb95"/></svg>';
 if(i===2)return '<svg viewBox="0 0 50 48"><g fill="#ffce77"><circle cx="7" cy="24" r="4"/><circle cx="18" cy="24" r="4"/><circle cx="29" cy="24" r="4"/></g><circle cx="42" cy="24" r="6" fill="#7affe3"/><path d="M39 24H45M42 21v6" stroke="#093048" stroke-width="1.5"/></svg>';
 return svg('M4 12h16M12 4v16')
}
function buy(key,id,price){
 const list=key==='gear'?profile.owns:profile.paints;
 if(!list.includes(id)){
  if(profile.balance<price){toast(tr('Faltam ','You need ')+(price-profile.balance)+tr(' pérola(s). Acenda novas ilhas.',' more pearl(s). Light new islands.'));return false}
  list.push(id);profile.balance-=price;blip(880,.4,.086,.13)
 }
 profile[key]=id;save();return true
}
function shop(prev){
 const options=[
 [1,gearName(1),tr('Veja todas as curvas do raio antes de soltar.','Preview every turn before releasing.')],
 [2,gearName(2),tr('Ganhe uma tentativa extra. Os faróis ainda precisam acender juntos.','Get an extra attempt. You still need to light all beacons together.')]
 ];
 const picker=(i,key,price,art,name,desc)=>{
 const owned=(key==='gear'?profile.owns:profile.paints).includes(i),on=profile[key]===i;
 return button(key+i,art+'<span><strong>'+name+'</strong>'+desc+'</span><b>'+(on?tr('Em uso','In use'):owned?tr('Usar','Use'):price+' ◉')+'</b>',()=>{
 if(buy(key,i,price))shop(prev)
 },'pick '+(on?'on':''))
 };
 panel('shop',head(profile.balance+' '+tr(profile.balance===1?'pérola':'pérolas',profile.balance===1?'pearl':'pearls')+' ◉',tr('Oficina','Workshop'))+
 p(tr('Escolha uma ferramenta para a próxima partida. Você pode trocar depois.','Choose one tool for your next round. You can switch later.'),'fine')+
 options.map(([i,n,d])=>picker(i,'gear',2,gearPic(i),n,d)).join('')+
 p(tr('Cor do raio · efeito visual','Beam color · visual only'),'fine')+
 row(...[sun,ice,'#ff91e1'].map((c,i)=>button('trail'+i,'<span style="color:'+c+'">'+(profile.trail===i?'✓ ':'')+[tr('Sol','Sun'),tr('Mar','Sea'),tr('Rosa','Rose')][i]+(profile.paints.includes(i)?'':' '+[0,6,10][i]+' ◉')+'</span>',()=>{if(buy('trail',i,[0,6,10][i]))shop(prev)})))+
 p(tr('Cada ilha nova vale 2 pérolas. O primeiro ouro de cada ilha vale mais 1. Sem valor em dinheiro.','Each new island gives 2 pearls. First gold on each island adds 1. No cash value.'),'fine')+back(prev),prev)
}
function settle(s){
 if(s.strict)return runRecord();
 if(challenge){
   const diff=score(s)-score(challenge);
   if(diff>=0)profile.duels=1;
   save();return {duel:true,diff}
 }
 const prior=profile.records[s.i],m=medals(s);
 const gain=(prior?0:2)+(m===3&&prior?.stars!==3?1:0);
 profile.balance+=gain;
 profile.records[s.i]={best:Math.min(prior?.best??99,s.shots),stars:Math.max(prior?.stars??0,m)};
 profile.active=null;save();return {gain,prior}
}
function defeat(){
 wait=0;if(voyage)return runPanel(false);
 const c=charts[round.i];
 panel('loss',head(title(round.i),tr('Última tentativa','Last attempt'))+
 p(round.mine?tr('O feixe tocou uma mina.','The beam hit a mine.'):tr('Fim da rodada. Faróis no mesmo feixe','Round over. Beacons in one beam')+' · '+count(round.lit)+'/'+count(c.towers))+
 '<div class="bonus">'+tr(...c.hints)+'</div>'+
 button('retry',ico.retry+tr('Tentar de novo','Try again'),()=>ponte.entre(retry),'primary')+
 (ponte.temVideo&&!challenge&&!round.extra?button('maisuma',ico.filme+'<span>'+tr('Ver um vídeo: +1 tentativa','Watch a video: +1 attempt')+'</span>',()=>ponte.video('maisuma',()=>{
  const a=round;closePanel();round={...a,limit:a.limit+1,extra:1,lit:0,gems:0,key:false,mine:false};ghost=null;wait=0;idle=0;track();
  reason=tr('Tentativa extra! Ajuste e dispare.','Extra attempt! Adjust and fire.');hud();audioOn()
 })):'')+
 button('home',tr('Menu principal','Main menu'),home,'quiet'),home)
}
function results(){
 wait=0;if(voyage)return runPanel(true);
 const s=round,c=charts[s.i],r=lastResult,m=medals(s),prior=r?.prior?.best;
 const text=r.duel?(r.diff>0?tr('Você superou!','You beat it!'):r.diff===0?tr('Empate!','A tie!'):tr('Ilha acesa','Island lit')):m===3?tr('Rota de ouro!','Golden route!'):tr('Ilha acesa!','Island lit!');
 const gain=r.duel?tr('Rival','Rival')+' · '+count(challenge.gems)+'/2 · '+pulseText(challenge.shots):r.gain?'+'+r.gain+tr(' pérola',' pearl')+(r.gain===1?'':'s')+' ◉'+(!prior?tr(' · Casa acesa',' · House lit'):''):tr('Recorde','Best')+' · '+pulseText(profile.records[s.i].best);
 const feat=pulseText(s.shots)+(prior&&s.shots<prior?tr(' · Seu recorde era ',' · Your best was ')+prior:tr(' · '+count(s.lit)+' em 1 feixe',' · '+count(s.lit)+' in 1 beam'));
 const action=r.duel?button('duelRetry',ico.retry+tr('Jogar de novo','Play again'),retry,'primary'):s.i===charts.length-1?button('finish',tr('Voltar ao porto','Return to port')+ico.next,()=>credits(true),'primary'):button('next',((s.i+1)%15===0?seaName(groupOf(s.i+1)):tr('Próxima ilha','Next island'))+ico.next,()=>ponte.entre(()=>launch(s.i+1)),'primary');
 if(!resultadoVisto){resultadoVisto=true;ponte.rodada(m===3)}
 panel('results',head(title(s.i),text)+'<div class="stars">'+stars(m)+'</div>'+
 '<div class="criteria"><span class="done">'+feat+'</span><span class="'+(s.gems===3?'done':'')+'">'+count(s.gems)+'/2 '+tr('cristais','crystals')+'</span><span class="'+(s.shots<=c.par?'done':'')+'">'+tr('De primeira','First try')+'</span></div>'+
 '<div class="reward">'+gain+'</div>'+
 (!challenge&&profile.owns.length===1&&profile.balance>=2?button('choose',tr('Escolher minha ferramenta','Choose my tool'),()=>shop(results),'chooseTool'):'')+
 action+row(...(r.duel?[]:[button('repeat',ico.retry+tr('Repetir','Retry'),retry)]),...(s.extra?[]:[button('challenge',tr('Desafiar','Challenge')+ico.share,challengePanel)]))+
 row(button('toMenu',tr('Menu','Menu'),()=>ponte.entre(home),'quiet'),...(!challenge&&profile.owns.length>1?[button('tools',tr('Oficina','Workshop'),()=>shop(results),'quiet')]:[])),home)
}
function licenses(){
 panel('licenses',head('Sidekin Labs',tr('Licenças','Licenses'))+back(()=>credits(false))+'<pre id="ofl" style="white-space:pre-wrap;text-align:left;font:13px/1.45 DM;overflow-wrap:anywhere;user-select:text"></pre>'+button('returnCredits',tr('Voltar','Back'),()=>credits(false)),()=>credits(false));
 $('ofl').textContent= "Copyright 2014 The DM Sans Project Authors (https://github.com/googlefonts/dm-fonts)\n\nThis Font Software is licensed under the SIL Open Font License, Version 1.1.\nThis license is copied below, and is also available with a FAQ at:\nhttps://scripts.sil.org/OFL\n\n\n-----------------------------------------------------------\nSIL OPEN FONT LICENSE Version 1.1 - 26 February 2007\n-----------------------------------------------------------\n\nPREAMBLE\nThe goals of the Open Font License (OFL) are to stimulate worldwide\ndevelopment of collaborative font projects, to support the font creation\nefforts of academic and linguistic communities, and to provide a free and\nopen framework in which fonts may be shared and improved in partnership\nwith others.\n\nThe OFL allows the licensed fonts to be used, studied, modified and\nredistributed freely as long as they are not sold by themselves. The\nfonts, including any derivative works, can be bundled, embedded, \nredistributed and/or sold with any software provided that any reserved\nnames are not used by derivative works. The fonts and derivatives,\nhowever, cannot be released under any other type of license. The\nrequirement for fonts to remain under this license does not apply\nto any document created using the fonts or their derivatives.\n\nDEFINITIONS\n\"Font Software\" refers to the set of files released by the Copyright\nHolder(s) under this license and clearly marked as such. This may\ninclude source files, build scripts and documentation.\n\n\"Reserved Font Name\" refers to any names specified as such after the\ncopyright statement(s).\n\n\"Original Version\" refers to the collection of Font Software components as\ndistributed by the Copyright Holder(s).\n\n\"Modified Version\" refers to any derivative made by adding to, deleting,\nor substituting -- in part or in whole -- any of the components of the\nOriginal Version, by changing formats or by porting the Font Software to a\nnew environment.\n\n\"Author\" refers to any designer, engineer, programmer, technical\nwriter or other person who contributed to the Font Software.\n\nPERMISSION & CONDITIONS\nPermission is hereby granted, free of charge, to any person obtaining\na copy of the Font Software, to use, study, copy, merge, embed, modify,\nredistribute, and sell modified and unmodified copies of the Font\nSoftware, subject to the following conditions:\n\n1) Neither the Font Software nor any of its individual components,\nin Original or Modified Versions, may be sold by itself.\n\n2) Original or Modified Versions of the Font Software may be bundled,\nredistributed and/or sold with any software, provided that each copy\ncontains the above copyright notice and this license. These can be\nincluded either as stand-alone text files, human-readable headers or\nin the appropriate machine-readable metadata fields within text or\nbinary files as long as those fields can be easily viewed by the user.\n\n3) No Modified Version of the Font Software may use the Reserved Font\nName(s) unless explicit written permission is granted by the corresponding\nCopyright Holder. This restriction only applies to the primary font name as\npresented to the users.\n\n4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font\nSoftware shall not be used to promote, endorse or advertise any\nModified Version, except to acknowledge the contribution(s) of the\nCopyright Holder(s) and the Author(s) or with their explicit written\npermission.\n\n5) The Font Software, modified or unmodified, in part or in whole,\nmust be distributed entirely under this license, and must not be\ndistributed under any other license. The requirement for fonts to\nremain under this license does not apply to any document created\nusing the Font Software.\n\nTERMINATION\nThis license becomes null and void if any of the above conditions are\nnot met.\n\nDISCLAIMER\nTHE FONT SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND,\nEXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF\nMERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT\nOF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE\nCOPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,\nINCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL\nDAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING\nFROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM\nOTHER DEALINGS IN THE FONT SOFTWARE.\n\n\nCopyright 2018 The Fraunces Project Authors (https://github.com/undercasetype/Fraunces)\n\nThis Font Software is licensed under the SIL Open Font License, Version 1.1.\nThis license is copied below, and is also available with a FAQ at:\nhttp://scripts.sil.org/OFL\n\n\n-----------------------------------------------------------\nSIL OPEN FONT LICENSE Version 1.1 - 26 February 2007\n-----------------------------------------------------------\n\nPREAMBLE\nThe goals of the Open Font License (OFL) are to stimulate worldwide\ndevelopment of collaborative font projects, to support the font creation\nefforts of academic and linguistic communities, and to provide a free and\nopen framework in which fonts may be shared and improved in partnership\nwith others.\n\nThe OFL allows the licensed fonts to be used, studied, modified and\nredistributed freely as long as they are not sold by themselves. The\nfonts, including any derivative works, can be bundled, embedded, \nredistributed and/or sold with any software provided that any reserved\nnames are not used by derivative works. The fonts and derivatives,\nhowever, cannot be released under any other type of license. The\nrequirement for fonts to remain under this license does not apply\nto any document created using the fonts or their derivatives.\n\nDEFINITIONS\n\"Font Software\" refers to the set of files released by the Copyright\nHolder(s) under this license and clearly marked as such. This may\ninclude source files, build scripts and documentation.\n\n\"Reserved Font Name\" refers to any names specified as such after the\ncopyright statement(s).\n\n\"Original Version\" refers to the collection of Font Software components as\ndistributed by the Copyright Holder(s).\n\n\"Modified Version\" refers to any derivative made by adding to, deleting,\nor substituting -- in part or in whole -- any of the components of the\nOriginal Version, by changing formats or by porting the Font Software to a\nnew environment.\n\n\"Author\" refers to any designer, engineer, programmer, technical\nwriter or other person who contributed to the Font Software.\n\nPERMISSION & CONDITIONS\nPermission is hereby granted, free of charge, to any person obtaining\na copy of the Font Software, to use, study, copy, merge, embed, modify,\nredistribute, and sell modified and unmodified copies of the Font\nSoftware, subject to the following conditions:\n\n1) Neither the Font Software nor any of its individual components,\nin Original or Modified Versions, may be sold by itself.\n\n2) Original or Modified Versions of the Font Software may be bundled,\nredistributed and/or sold with any software, provided that each copy\ncontains the above copyright notice and this license. These can be\nincluded either as stand-alone text files, human-readable headers or\nin the appropriate machine-readable metadata fields within text or\nbinary files as long as those fields can be easily viewed by the user.\n\n3) No Modified Version of the Font Software may use the Reserved Font\nName(s) unless explicit written permission is granted by the corresponding\nCopyright Holder. This restriction only applies to the primary font name as\npresented to the users.\n\n4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font\nSoftware shall not be used to promote, endorse or advertise any\nModified Version, except to acknowledge the contribution(s) of the\nCopyright Holder(s) and the Author(s) or with their explicit written\npermission.\n\n5) The Font Software, modified or unmodified, in part or in whole,\nmust be distributed entirely under this license, and must not be\ndistributed under any other license. The requirement for fonts to\nremain under this license does not apply to any document created\nusing the Font Software.\n\nTERMINATION\nThis license becomes null and void if any of the above conditions are\nnot met.\n\nDISCLAIMER\nTHE FONT SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND,\nEXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF\nMERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT\nOF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE\nCOPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,\nINCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL\nDAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING\nFROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM\nOTHER DEALINGS IN THE FONT SOFTWARE.\n";
}
function credits(end){
 panel('credits',head(end?tr('Fim da travessia','Journey’s end'):'Sidekin Labs',end?tr('Todos a salvo','All safe'):tr('Créditos','Credits'))+
 (end?p(tr('O último farol brilhou entre os recifes. Dos fiordes ao vale, sessenta ilhas responderam ao sinal. Ao nascer do sol, o último barco voltou para casa.','The last beacon lit up the reefs. From the fjords to the valley, sixty islands answered. The last boat sailed home at sunrise.')):'')+
 '<div class="stars">'+stars(3)+'</div>'+
 p(jogo()+' · Sidekin Labs<br>'+tr('Trilha','Music')+' · Maré de luz<br>OpenAI Sound · OpenAI Image<br>DM Sans · Fraunces','fine')+
 (!end?button('lic',tr('Licenças das fontes','Font licenses'),licenses):'')+
 (end?p(tr('Ganhe uma bandeira por travessia e conquiste ouro nas 60 ilhas.','Earn a pennant for each crossing and go for gold on all 60 islands.'))+button('extra',tr('Ver travessias','View crossings'),()=>routesPanel(home),'primary')+button('all',tr('Ver conquistas','View trophies'),achievements):'')+button('toHome',end?tr('Menu principal','Main menu'):tr('Voltar','Back'),end?home:()=>settings(home),'quiet'),end?home:()=>settings(home))
}
function entry(){
 panel('entry',head(tr('Sem conta','No account'),tr('Desafio','Challenge'))+
 p(tr('Digite ou cole o código. Você recebe a mesma ilha e o mesmo equipamento. Vença com mais cristais ou, em caso de empate, menos tentativas.','Type or paste the code. Play the same island with the same gear. Get more crystals, or break a tie with fewer attempts.'))+
 '<input id="code" class="field" maxlength="240" aria-label="Code" autocomplete="off" spellcheck="false" autocapitalize="characters" placeholder="FL3-•••-••">'+
 '<p id="validation" role="status"></p>'+
 button('accept',tr('Abrir desafio','Open challenge'),()=>{
 const raw=$('code').value.trim(),rival=decode(raw.match(/(?:^|\s)(FL[23]-[a-z0-9]{2,3}-[a-z0-9]+)$/i)?.[1]||raw);
 if(!rival){$('validation').textContent=(/FL1-/i.test(raw)?tr('Esse desafio usa as regras antigas. Peça um novo código.','That challenge uses the old rules. Ask for a new code.'):tr('Código inválido. Use um código FL2 ou FL3.','Invalid code. Enter an FL2 or FL3 code.'));return}
 launch(rival.i,rival)
 },'primary')+back(home),home);
 $('code').onkeydown=e=>{if(e.key==='Enter')$('accept').click()}
}
const skyImage=new Image();
skyImage.src=getComputedStyle(document.documentElement).getPropertyValue('--sky').trim().slice(4,-1).replace(/["']/g,'');
const regionsImage=new Image();
regionsImage.src=getComputedStyle(document.documentElement).getPropertyValue('--regions').trim().slice(4,-1).replace(/["']/g,'');
function challengePanel(){
 const s=round,code=encode(s),c=charts[s.i],n=count(s.lit);
 const desc=n+' '+(n===1?tr('farol','beacon'):tr('faróis','beacons'))+' · '+count(s.gems)+'/2 '+tr('cristais','crystals')+' · '+pulseText(s.shots);
 const txt=jogo()+' · '+title(s.i)+' — '+desc+'. '+tr('Um só feixe. Você supera?','One beam. Can you beat it?')+' '+code;
 panel('share', '<canvas width="900" height="1120" id="challengeCard"></canvas>'+
 '<input id="copyText" readonly aria-label="Code" value="'+code+'">'+
 (A||navigator.share?button('send',ico.share+tr('Compartilhar','Share'),async()=>{
 try{
 if(A){if(!A.share(txt))throw Error();return}
 const file=new File([await new Promise(resolve=>$('challengeCard').toBlob(resolve))],'Fio-de-Luz.png',{type:'image/png'});
 if(navigator.canShare?.({files:[file]}))await navigator.share({text:txt,files:[file]});else await navigator.share({text:txt})
 }catch(e){if(e.name!=='AbortError')toast(tr('Use Copiar ou Salvar.','Use Copy or Save.'))}
 },'primary'):'')+
 row(button('copy',tr('Copiar convite','Copy invite'),async()=>{
 let ok=false;
 try{if(A)ok=A.copy(txt);else{await navigator.clipboard.writeText(txt);ok=true}}catch{}
 if(!ok){
 const inp=$('copyText');if(!inp)return;
 inp.value=txt;inp.focus();inp.select();try{ok=document.execCommand('copy')}catch{}
 if(ok)inp.value=code
 }
 toast(ok?tr('Convite copiado!','Invite copied!'):tr('Selecione o texto e toque em Copiar.','Select the text and tap Copy.'))
 }),button('png',tr('Salvar cartão','Save card'),()=>{
 const data=$('challengeCard').toDataURL('image/png');
 if(A&&A.savePNG(data))return;
 const a=document.createElement('a');a.href=data;a.download='Fio-de-Luz-'+code+'.png';document.body.appendChild(a);a.click();a.remove()
 }))+back(results),results);
 const g=$('challengeCard').getContext('2d');
 g.fillStyle='#062338';g.fillRect(0,0,900,1120);
 const region=groupOf(s.i);
 if(region&&regionsImage.naturalWidth){
  const w=regionsImage.naturalWidth/3;
  g.drawImage(regionsImage,(region-1)*w+3,0,w-6,regionsImage.naturalHeight,0,0,900,1420);
 }else if(skyImage.naturalWidth)g.drawImage(skyImage,0,0,900,1420);
 g.fillStyle='#032133aa';g.fillRect(0,0,900,160);g.fillStyle='#051f2feb';g.fillRect(0,810,900,310);
 g.textAlign='center';
 function lineOf(t,size,y,col,font='DM'){g.font='bold '+size+'px '+font;g.fillStyle=col;g.fillText(t,450,y,846)}
 lineOf(jogo(),64,84,white,'Fraunces');lineOf(title(s.i)+'  /  '+gearName(s.gear),31,135,sun);
 sea(s,null,null,elapsed,idle,ghost);
 g.drawImage(canvas,211,164,478,642);
 lineOf(desc,39,871,white);lineOf(tr('Um só feixe. Você me supera?','One beam. Can you beat me?'),33,928,ice);
 lineOf(code,58,1016,sun);lineOf('S I D E K I N   L A B S',21,1081,white)
}

/* harbor.js */
// Full-screen title screen. It reads the saved game without starting or modifying it.
function home(){
 const next=profile.active?.[0]??unlocked(),complete=!profile.active&&total()===charts.length;
 const sym=(paths,style='')=>'<svg aria-hidden="true" class="'+style+'" viewBox="0 0 40 40" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">'+paths+'</svg>';
 const chartIcon=sym('<path d="M4 9l11-4 10 4 11-4v26l-11 4-10-4-11 4zM15 5v26M25 9v26" fill="currentColor" fill-opacity=".12"/><path d="M8 26c5-13 11 6 20-9" stroke-dasharray="1 4"/><circle cx="30" cy="14" r="3" fill="currentColor"/>');
 const mast=sym('<path d="M10 36V6m0 2c10-9 15 5 24-1l-5 8 5 6c-10 7-15-7-24 1" fill="currentColor" fill-opacity=".18"/><path d="M4 36h12"/><circle cx="10" cy="5" r="2" fill="currentColor"/>');
 const workshop=sym('<circle cx="20" cy="20" r="14"/><path d="M20 3v4m0 26v4M3 20h4m26 0h4M27 13l-4 10-10 4 4-10z" fill="currentColor" fill-opacity=".18"/><path d="M27 13l-4 10-6-6z" fill="currentColor"/>');
 const medal=sym('<path d="M13 26l-3 11 8-4 2-3 3 3 7 4-3-12"/><circle cx="20" cy="16" r="12" fill="currentColor" fill-opacity=".13"/><path d="M20 9l1.8 5.4L27 16l-5.2 1.6L20 23l-1.8-5.4L13 16l5.2-1.6z" stroke-width="1" fill="currentColor"/>');
 const invite=sym('<path d="M13 6H7a2 2 0 0 0-2 2v5M27 6h6a2 2 0 0 1 2 2v5M13 34H7a2 2 0 0 1-2-2v-5M27 34h6a2 2 0 0 0 2-2v-5M18 12l-4 16M26 12l-4 16M12 17h17M11 23h17"/>');
 const question=svg('M8 8a4 4 0 0 1 8 0c0 3.5-4 3.1-4 6m0 4v.2');
 const cog=svg('M10 2h4l.6 2.5 2 .9L19 4l2.6 3-1.4 2 1 2 1.2.4v3.1l-2.1.5-.9 2 1.1 2-2.6 2.3-2-1.3-2 .6-.3 1.8h-3.5L9.5 20l-2-.8-2 1.2-2.4-2.5 1.3-2.2-.9-2.1L1.6 13v-3l2.3-.6.8-1.9-1.2-2 2.6-2.2 2 1.4 1.5-.7z M15.6 12a3.6 3.6 0 1 1-7.2 0 3.6 3.6 0 0 1 7.2 0');
 const num=String(next+1).padStart(2,'0');
 const action=complete?tr('Revisitar ilhas','Revisit islands'):total()||profile.active?tr('Continuar','Continue'):tr('Jogar','Play');
 const caption=complete?golds()+'/60 '+tr('ouros','gold'):tr('Ilha ','Island ')+num+'  ·  '+title(next);
 const play='<svg aria-hidden="true" viewBox="0 0 32 32"><path d="M7 5.7q0-3.6 3.2-1.8l17.1 10.2q3 1.9 0 3.8L10.2 28Q7 30 7 26Z" fill="currentColor"/></svg>';
 const label=(s,icon)=>icon+'<span class="sr">'+s+'</span>';
 const stats=(icon,txt,n,max)=>icon+'<span>'+txt+'<small>'+n+' / '+max+'</small></span>';
 panel('home',
  '<div class="panorama"><div class="coast" aria-hidden="true"><i></i></div>'+
   '<div class="helms">'+button('help',label(tr('Como jogar','How to play'),question),()=>help(home),'round')+
    '<b>SIDEKIN LABS</b>'+button('prefs',label(tr('Ajustes','Settings'),cog),()=>settings(home),'round')+'</div>'+
   '<div class="wordmark"><h1>'+jogo()+'</h1><div class="flourish" aria-hidden="true">'+star(true)+'</div></div>'+
  '</div>'+
  '<div class="port"><div class="dock">'+
   button('continue',play+'<span>'+action+'<small>'+caption+'</small></span>',continueGame,'sailOn')+
   '<div class="choices">'+button('map',stats(chartIcon,tr('Ilhas','Islands'),total(),charts.length),()=>map(home))+
   button('voyages',stats(mast,tr('Travessias','Crossings'),flags(),routes.length),()=>routesPanel(home))+'</div>'+
   '<div class="shortcuts">'+button('shop',workshop+tr('Oficina','Workshop'),()=>shop(home))+
   button('rival',invite+tr('Usar código','Enter code'),entry)+button('badges',medal+tr('Conquistas','Trophies'),achievements)+'</div>'+
   '<div class="rodape">'+button('lingua',({pt:'PT',en:'EN',es:'ES'})[profile.lang]+label(tr('Idioma','Language'),''),()=>{idioma({pt:'en',en:'es',es:'pt'}[profile.lang]);save();hud();home()})+button('mais',tr('Mais jogos','More games'),()=>SidekinPromo.moreGames())+(ponte.app?button('semads',ponte.semAds()?tr('Sem anúncios','Ads removed')+' ✓':tr('Remover anúncios','Remove ads'),()=>SidekinExtras.removeAds())+button('sair',tr('Sair','Exit'),()=>SidekinExtras.exit()):'')+'</div>'+
   '</div></div>',null)
}

/* boot.js */
function boot(){
 document.documentElement.toggleAttribute('data-quiet',profile.reduce);
 // Check an interrupted run without starting a new one or spending a shot.
 const a=profile.active;
 if(a)try{
   if(!Number.isInteger(a[0])||a[0]<0||a[0]>unlocked()||!profile.owns.includes(a[1])||!Array.isArray(a[2]))throw Error();
   const check=replay(...a);
   if(won(check)||lost(check))profile.active=null
 }catch{profile.active=null}
 idioma(profile.lang);
 round=start(profile.active?.[0]??unlocked(),profile.gear);
 hud();home();
 document.documentElement.dataset.ready='1';
 requestAnimationFrame(step);
 ponte.prepara();
}
boot();
// No app a música do menu começa sozinha, só depois da abertura da Sidekin Labs.
if(ponte.app){if(document.querySelector('[data-sidekin-splash]'))addEventListener('sidekin:done',()=>{if(!sleeping)audioOn()},{once:true});else audioOn()}
