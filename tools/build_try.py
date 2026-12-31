#!/usr/bin/env python3
"""Gera a seção /try/ (comercial real + 20 s do jogo de verdade + tela de baixar).
Copia o jogo de cada repositório para try/g/<slug>/, tira a abertura, liga o modo try (try/sk-try.js)
e escreve try/games.js. Os vídeos ficam em try/media/<slug>-{en,pt,es}.mp4 (gravados do próprio jogo).
Uso: python3 tools/build_try.py [pasta com os repositórios dos jogos]"""
import sys, shutil, json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT.parent
OUT = ROOT / 'try'


def T(en, pt, es):
    return dict(en=en, pt=pt, es=es)


def caps(times, en, pt, es):
    return dict(en=[[t, x] for t, x in zip(times, en)], pt=[[t, x] for t, x in zip(times, pt)], es=[[t, x] for t, x in zip(times, es)])


# Jogo feito à mão (modo try dentro de play/sugar-rush-jump/game/index.html)
FIXED = [dict(
    id='sugar-rush-jump', pkg='com.sidekin.docefuga', icon='../sugar-rush-jump.png', game='../play/sugar-rush-jump/game/index.html',
    name=T('Sugar Rush Jump', 'Sugar Rush Jump', 'Sugar Rush Jump'),
    tag=T('The jar is filling up. Jump!', 'O pote está enchendo. Pule!', 'El frasco se está llenando. ¡Salta!'),
    caps=caps([0, 5.5, 11.5, 16.5],
              ["You're a sugar cube. The jar is filling up!", 'Grab the umbrella and fly', 'Unlock new skins as you climb', 'Every drink brings a new danger'],
              ['Você é um torrão de açúcar. O pote está enchendo!', 'Pegue o guarda-chuva e voe', 'Libere skins novas enquanto sobe', 'Cada bebida traz um perigo novo'],
              ['Eres un terrón de azúcar. ¡El frasco se está llenando!', 'Toma el paraguas y vuela', 'Desbloquea aspectos nuevos al subir', 'Cada bebida trae un peligro nuevo']),
    more=T('The full game has four drinks, the escape through the lid, Endless Mode and the leaderboard.',
           'O jogo completo tem quatro bebidas, a fuga pela tampa, o Modo Infinito e o ranking.',
           'El juego completo tiene cuatro bebidas, el escape por la tapa, el Modo Infinito y el ranking.'))]

def no_csp(t):
    t, n = re.subn(r'<meta http-equiv="Content-Security-Policy"[^>]*>', '', t, count=1)
    assert n == 1
    return t


WIM_TAG = T('Tiny cars racing through a giant house.', 'Carrinhos correndo numa casa gigante.', 'Autitos corriendo por una casa gigante.')


def edit_pula_sapo(t):
    """Jogo num arquivo só: tira a política que bloqueia o script do modo try, tira a abertura embutida e expõe o início da fase 1."""
    t, n = re.subn(r'<meta http-equiv="Content-Security-Policy"[^>]*>', '', t, count=1)
    assert n == 1
    starts = [m.start() for m in re.finditer(r'<script>', t)]
    big = [i for i in starts if t.index('</script>', i) - i > 1500000]
    assert len(big) == 1
    t = t[:big[0]] + t[t.index('</script>', big[0]) + 9:]
    a = 'window.pulaSapoReady=true;'
    assert t.count(a) == 1
    return t.replace(a, 'window.SK_GAME={start:function(){sfx.unlock();save.opened=true;beginLevel(1)}};' + a)


# cfg: texto JavaScript de window.SK_TRY_CFG (ver try/sk-try.js)
G = [
    dict(id='last-drop', pkg='com.sidekinlabs.ultimagota', icon='../icons/last-drop.jpg', src='ultima-gota-android/src',
         cfg="{langKey:'ultimaGotaLang',start:['#go'],auto:['#rvNo','#again'],css:'#noads,#restore,#adpriv,#lang,[data-sk-extra],.sk-more{display:none!important}'}",
         name=T('Last Drop', 'Última Gota', 'Última Gota'),
         tag=T('Paint the page before you dry out.', 'Pinte a folha antes de secar.', 'Pinta la hoja antes de secarte.'),
         caps=caps([0, 5, 10.5, 15.5],
                   ["You're a square of paint. Every step leaves a trail.", 'Grab the drops to refill your ink', 'Complete missions and catch power-ups', 'Dodge the water and the sponge!'],
                   ['Você é um quadrado de tinta. Cada passo deixa rastro.', 'Pegue as gotas para repor a tinta', 'Cumpra missões e pegue power-ups', 'Desvie da água e da esponja!'],
                   ['Eres un cuadrado de pintura. Cada paso deja un rastro.', 'Toma las gotas para recargar la pintura', 'Completa misiones y atrapa potenciadores', '¡Esquiva el agua y la esponja!']),
         more=T('The full game has storms, the squeegee, the Eraser boss and your high score to beat.',
                'O jogo completo tem tempestades, o rodo, a chefe Borracha e o seu recorde para bater.',
                'El juego completo tiene tormentas, el limpiavidrios, el jefe Borrador y tu récord por superar.')),
    dict(id='vaga-lume', pkg='com.sidekinlabs.vagalume', icon='../icons/vaga-lume.jpg', src='vaga-lume-android/www',
         hook=('<script src="sidekin-extras.js"', "window.SK_GAME={start:()=>startLevel(0)};"),
         cfg="{langKey:'vagalume-lang',start:[function(){SK_GAME.start()}],auto:['#bRetry','#bNext','#bGo','#bEnd'],css:'[data-sk-extra],#bAdAmb,#bAdRev{display:none!important}'}",
         name=T('Vaga-lume: Firefly Night', 'Vaga-lume', 'Vaga-lume'),
         tag=T('Your light is your weapon.', 'Sua luz é a sua arma.', 'Tu luz es tu arma.'),
         caps=caps([0, 4.5, 9.5, 15],
                   ["You're a firefly. Gather the pollen.", 'Use your pulse to blast the moths', 'New level: watch out for the frog!', 'Earn three stars on every level'],
                   ['Você é um vaga-lume. Junte o pólen.', 'Use o pulso para acabar com as mariposas', 'Fase nova: cuidado com o sapo!', 'Ganhe três estrelas em cada fase'],
                   ['Eres una luciérnaga. Junta el polen.', 'Usa tu pulso contra las polillas', 'Nivel nuevo: ¡cuidado con la rana!', 'Gana tres estrellas en cada nivel']),
         more=T('The full game has three acts, three bosses, light colors and upgrades.',
                'O jogo completo tem três atos, três chefes, cores de luz e melhorias.',
                'El juego completo tiene tres actos, tres jefes, colores de luz y mejoras.')),
    dict(id='pulso', pkg='com.sidekinlabs.pulso', icon='../icons/pulso.jpg', src='pulso-android/app/src/main/assets/www',
         hook=('<script src="sidekin-promo.js', "window.SK_GAME={start:()=>{if(!save.seen.includes(0))save.seen.push(0);load(0);if(state!=='play')startPlay()}};"),
         cfg="{langKey:'sk_lang',start:[function(){SK_GAME.start()}],auto:['#end:not(.hid) #next'],css:'#noads,#exitb,#langb,#dbl{display:none!important}'}",
         name=T('Pulso: Echo Bat', 'Pulso', 'Pulso: Echo Bat'),
         tag=T('Find your way in the dark by echo.', 'Ache o caminho no escuro pelo eco.', 'Encuentra el camino en la oscuridad con tu eco.'),
         how=T('Drag to fly · tap to screech', 'Arraste para voar · toque para gritar', 'Arrastra para volar · toca para gritar'),
         caps=caps([0, 5, 10.5, 15.5],
                   ["You're a little bat lost in the dark.", 'Every screech lights up the walls', 'Grab the echoes and find the green exit', 'But the shadows are listening too...'],
                   ['Você é um morceguinho perdido no escuro.', 'Cada grito ilumina as paredes', 'Pegue os ecos e ache a saída verde', 'Mas as sombras também escutam...'],
                   ['Eres un murcielaguito perdido en la oscuridad.', 'Cada grito ilumina las paredes', 'Toma los ecos y encuentra la salida verde', 'Pero las sombras también escuchan...']),
         more=T('The full game has more worlds, shadows that hunt by sound, Endless mode and a Daily challenge.',
                'O jogo completo tem mais mundos, sombras que caçam pelo som, modo Infinito e Desafio do dia.',
                'El juego completo tiene más mundos, sombras que cazan por el sonido, modo Infinito y Desafío del día.')),
    dict(id='slide-out', pkg='com.sidekin.slideout', icon='../slide-out.png', src='slide-out/www',
         hook=('<script src="sidekin-extras.js"', "window.SK_GAME={start:()=>startAdv(1)};"),
         cfg="{pre:function(l){var k='slideout_v2',s={};try{s=JSON.parse(localStorage.getItem(k))||{}}catch(e){}if(!s.level)s.level=1;if(l)s.lang=l;localStorage.setItem(k,JSON.stringify(s))},start:[function(){SK_GAME.start()}],auto:['#mOk','#mNext','#mRetry'],autoGap:1200,css:'[data-sk-extra],#mStarter,.item:has(#mStarter),#mAdH{display:none!important}'}",
         name=T('Slide Out', 'Slide Out', 'Slide Out'),
         tag=T('Tap the critters out in the right order.', 'Tire os bichinhos na ordem certa.', 'Saca a los bichitos en el orden correcto.'),
         caps=caps([0, 5, 10.5, 15.5],
                   ['Tap a critter and it slides the way it faces', 'Mind the order: a crash costs a heart', 'Clear the board for three stars', 'Sleepy, grumpy... every critter has a mood'],
                   ['Toque num bichinho e ele desliza para onde olha', 'Cuidado com a ordem: bater custa um coração', 'Limpe o tabuleiro e ganhe três estrelas', 'Dorminhoco, ranzinza... cada bicho tem um humor'],
                   ['Toca un bichito y se desliza hacia donde mira', 'Cuida el orden: chocar cuesta un corazón', 'Limpia el tablero y gana tres estrellas', 'Dormilón, gruñón... cada bicho tiene su humor']),
         more=T('The full game has many more levels, daily challenges and matches against other players.',
                'O jogo completo tem muito mais fases, desafios diários e partidas contra outros jogadores.',
                'El juego completo tiene muchos más niveles, desafíos diarios y partidas contra otros jugadores.')),
    dict(id='juice-tide', pkg='com.sidekinlabs.maredesucos', icon='../icons/juice-tide.jpg', src='sidekinlabs/play/juice-tide/game',
         skip=['sidekin-luz.js', 'qr.svg', 'OFL.txt'],
         cfg="{langKey:'sk_lang',start:['#overlay [data-do=play]'],auto:['#overlay [data-do=next]','#overlay [data-do=again]'],autoGap:1500}",
         name=T('Juice Tide', 'Maré de Sucos', 'Marea de Jugos'),
         tag=T('Aim, slide and serve the whole beach.', 'Mire, deslize e sirva a praia inteira.', 'Apunta, desliza y sirve a toda la playa.'),
         caps=caps([0, 5, 10, 15],
                   ['Pull back, aim and let the juice slide', 'Match the flavors to fill each order', 'Bank shots off the sides for bigger tips', 'Serve everyone before the day ends'],
                   ['Puxe, mire e solte o suco', 'Junte os sabores iguais para fechar o pedido', 'Rebata nas laterais e ganhe mais gorjeta', 'Sirva todo mundo antes do dia acabar'],
                   ['Tira, apunta y suelta el jugo', 'Junta los sabores iguales para completar el pedido', 'Rebota en los lados y gana más propina', 'Sirve a todos antes de que acabe el día']),
         more=T('The full game has new beaches, new fruit, two- and three-fruit recipes and 12 days per beach.',
                'O jogo completo tem novas praias, novas frutas, receitas de duas e três frutas e 12 dias por praia.',
                'El juego completo tiene nuevas playas, nuevas frutas, recetas de dos y tres frutas y 12 días por playa.')),
    dict(id='lost-and-found', pkg='com.sidekinlabs.achadoseperdidos', icon='../icons/lost-and-found.jpg', src='sidekinlabs/play/lost-and-found/game',
         skip=['sidekin-luz.js', 'qr.svg'],
         cfg="{langKey:'sk_lang',start:['[data-op=play]'],auto:['#panel [data-op=close]','#panel [data-op=next]','#panel [data-op=again]'],autoGap:1500}",
         name=T('Lost & Found: Travel Desk', 'Achados e Perdidos', 'Objetos Perdidos'),
         tag=T('Dig through the pile and return every lost item.', 'Vasculhe a pilha e devolva cada objeto perdido.', 'Busca en la pila y devuelve cada objeto perdido.'),
         how=T('Read the request, find the item and tap it', 'Leia o pedido, ache o objeto e toque nele', 'Lee el pedido, encuentra el objeto y tócalo'),
         caps=caps([0, 5, 10, 15],
                   ['Read the request and find what was lost', 'Dig through the pile and hand it over', 'Chain your finds for combo coins', 'New rooms, luggage, keys and surprises'],
                   ['Leia o pedido e ache o que foi perdido', 'Vasculhe a pilha e entregue ao dono', 'Acerte em sequência e ganhe moedas de combo', 'Salas novas, bagagens, chaves e surpresas'],
                   ['Lee el pedido y encuentra lo perdido', 'Busca en la pila y entrégalo', 'Acierta seguido y gana monedas de combo', 'Salas nuevas, equipaje, llaves y sorpresas']),
         more=T('The full game has six more levels, stories, daily challenges and rush hour.',
                'O jogo completo tem mais seis fases, as histórias, os desafios diários e o horário de pico.',
                'El juego completo tiene seis niveles más, las historias, los desafíos diarios y la hora pico.')),
    dict(id='harbor-beam', pkg='com.sidekinlabs.fiodeluz', icon='../icons/harbor-beam.jpg', src='fio-de-luz-android/app/src/main/assets',
         skip=['luz2.js'],
         cfg="{start:[function(){var l=new URLSearchParams(location.search).get('lang');if(/^(pt|en|es)$/.test(l||'')){profile.lang=l;idioma(l)}launch(unlocked())}],auto:['#layer #next','#layer #repeat'],autoGap:1600}",
         name=T('Harbor Beam', 'Fio de Luz', 'Hilo de Luz'),
         tag=T('Wake every lighthouse with a single beam.', 'Acenda todos os faróis com um só feixe.', 'Enciende todos los faros con un solo haz.'),
         how=T('Tap a mirror to turn it, then drag the sun to fire', 'Toque no espelho para girar e arraste o sol para disparar', 'Toca el espejo para girarlo y arrastra el sol para disparar'),
         caps=caps([0, 5.5, 11.5, 16.5],
                   ['Aim the beam and light the lighthouse', 'Turn the mirrors: two beacons, one beam', 'Split the light and catch the crystals', '60 islands waiting to wake up'],
                   ['Mire o feixe e acenda o farol', 'Gire os espelhos: dois faróis, um feixe', 'Divida a luz e pegue os cristais', '60 ilhas esperando para acordar'],
                   ['Apunta el haz y enciende el faro', 'Gira los espejos: dos faros, un haz', 'Divide la luz y atrapa los cristales', '60 islas esperando despertar']),
         more=T('The full game has 60 islands, crystals to collect and golden routes to find.',
                'O jogo completo tem 60 ilhas, cristais para pegar e rotas de ouro para descobrir.',
                'El juego completo tiene 60 islas, cristales por atrapar y rutas de oro por descubrir.')),
    dict(id='bone-sleuth', pkg='com.sidekinlabs.farofino', icon='../icons/bone-sleuth.jpg', src='faro-fino-android/app/src/main/assets',
         cfg="{langKey:'sk_lang',start:['#homePlay'],auto:['#popup[open] #go'],autoGap:1600,css:'#popup #double{display:none!important}'}",
         name=T('Bone Sleuth', 'Faro Fino', 'Buen Olfato'),
         tag=T('Every dog smells a hidden bone. Find them all.', 'Cada cão fareja um osso escondido. Ache todos.', 'Cada perro huele un hueso escondido. Encuéntralos.'),
         caps=caps([0, 5, 10, 15],
                   ['Every dog smells a hidden bone', 'The number shows how many steps away it is', 'One bone per color: use your logic', 'Every level adds a new pup to your park'],
                   ['Cada cão fareja um osso escondido', 'O número mostra a quantos passos ele está', 'Um osso por cor: use a lógica', 'Cada fase leva um filhote novo para o parque'],
                   ['Cada perro huele un hueso escondido', 'El número muestra a cuántos pasos está', 'Un hueso por color: usa la lógica', 'Cada nivel lleva un cachorro nuevo al parque']),
         more=T('The full game has many more levels, a daily puzzle, mystery cases and a park full of dogs.',
                'O jogo completo tem muito mais fases, o desafio diário, casos de mistério e um parque cheio de cães.',
                'El juego completo tiene muchos más niveles, el reto diario, casos de misterio y un parque lleno de perros.')),
    dict(id='abre-caminho', pkg='com.sidekinlabs.abrecaminho', icon='../icons/abre-caminho.jpg', src='abre-caminho-android/www',
         cfg="{langKey:'sk_lang',start:['#start'],auto:['#sheet #again'],autoGap:1600}",
         name=T('Abre Caminho! Clear the Way', 'Abre Caminho!', 'Abre Caminho!'),
         tag=T('Clear the traffic. The ambulance cannot stop.', 'Abra o trânsito. A ambulância não pode parar.', 'Abre el tráfico. La ambulancia no puede parar.'),
         how=T('Swipe the cars out of the middle lane', 'Arraste os carros para fora da faixa do meio', 'Desliza los autos fuera del carril central'),
         caps=caps([0, 5, 10, 15],
                   ['Swipe the traffic aside for the ambulance', 'Tap the traffic light to hold the cross street', 'Keep the streak going for an adrenaline bonus', 'Every second counts. Reach the hospital!'],
                   ['Arraste o trânsito para o lado e abra passagem', 'Toque no semáforo para segurar o cruzamento', 'Mantenha a sequência e ganhe bônus de adrenalina', 'Cada segundo conta. Chegue ao hospital!'],
                   ['Desliza el tráfico a un lado para la ambulancia', 'Toca el semáforo para detener el cruce', 'Mantén la racha y gana bono de adrenalina', 'Cada segundo cuenta. ¡Llega al hospital!']),
         more=T('The full game has 9 rescue vehicles and 15 routes, with drawbridges, rain and blizzards.',
                'O jogo completo tem 9 veículos de resgate e 15 rotas, com pontes móveis, chuva e nevasca.',
                'El juego completo tiene 9 vehículos de rescate y 15 rutas, con puentes móviles, lluvia y ventisca.')),
    dict(id='mare-impossivel', pkg='com.sidekinlabs.mareimpossivel', icon='../icons/mare-impossivel.jpg', src='mare-impossivel-android/app/src/main/assets',
         skip=['sidekin-intro.js', 'privacidade.html'],
         cfg="{start:[function(){var l=new URLSearchParams(location.search).get('lang');try{if(/^(pt|en|es)$/.test(l||''))SidekinIdioma.escolher(l)}catch(e){}beginCampaign(0)}],auto:[function(){if(mode==='result'){window.__skr=(window.__skr||0)+1;if(window.__skr>5){window.__skr=0;action(resultAction(voyage))}}else window.__skr=0}]}",
         name=T('Maré Impossível', 'Maré Impossível', 'Maré Impossível'),
         tag=T("You don't steer the boat. You move the sea.", 'Você não pilota o barco. Você move o mar.', 'No manejas el barco. Mueves el mar.'),
         how=T('Drag up and down to move the sea', 'Arraste para cima e para baixo para mover o mar', 'Arrastra arriba y abajo para mover el mar'),
         caps=caps([0, 5, 10, 15],
                   ["You don't steer the boat. You move the sea.", 'Lower the tide to slip under the gate', 'Three rings make a shield', 'Rise above the claws!'],
                   ['Você não pilota o barco. Você move o mar.', 'Baixe a maré para passar sob o portão', 'Três argolas formam um escudo', 'Suba acima das garras!'],
                   ['No manejas el barco. Mueves el mar.', 'Baja la marea para pasar bajo el portón', 'Tres aros forman un escudo', '¡Sube por encima de las pinzas!']),
         more=T('The full game has spikes, lava, wave jumps and six bosses.',
                'O jogo completo tem espinhos, lava, saltos nas ondas e seis chefes.',
                'El juego completo tiene púas, lava, saltos en las olas y seis jefes.')),
    dict(id='por-um-fio', pkg='com.sidekin.porumfio', icon='../icons/por-um-fio.jpg', src='por-um-fio-android/app/src/main/assets/game',
         cfg="{langKey:'sk_lang',start:[function(){play(0)}],auto:['#panel .mainkey'],autoGap:1700}",
         name=T('Por um Fio: Crane Master', 'Por um Fio', 'Por um Fio'),
         tag=T('Land every load by a thread.', 'Pouse cada carga por um fio.', 'Aterriza cada carga por un hilo.'),
         how=T('Hold the arrows to move the crane and lower the load', 'Segure as setas para mover o guindaste e baixar a carga', 'Mantén las flechas para mover la grúa y bajar la carga'),
         caps=caps([0, 5, 10, 15],
                   ['Move the crane and line up the load', 'Let the swing settle before you lower', 'Switch to Precision and land it softly', 'Perfect landing! The next one is harder'],
                   ['Mova o guindaste e alinhe a carga', 'Espere o balanço parar antes de baixar', 'Ligue a Precisão e pouse com cuidado', 'Pouso perfeito! A próxima é mais difícil'],
                   ['Mueve la grúa y alinea la carga', 'Espera a que el balanceo pare antes de bajar', 'Activa Precisión y aterriza con cuidado', '¡Aterrizaje perfecto! La siguiente es más difícil']),
         more=T('The full game has cars, glass and even a swimming pool to deliver, with wind, towers and ferries, from the city to the harbor and the Alps.',
                'O jogo completo tem carros, vidro e até uma piscina para entregar, com vento, torres e balsas, da cidade ao porto e aos Alpes.',
                'El juego completo tiene autos, vidrio y hasta una piscina para entregar, con viento, torres y ferris, de la ciudad al puerto y a los Alpes.')),
    dict(id='sinuca-invertida', pkg='com.sidekinlabs.sinucainvertida', icon='../icons/sinuca-invertida.jpg', src='outros/Sinuca-Invertida/app/src/main/assets',
         skip=['sidekin-intro.js', 'privacidade.html', '*.map'],
         cfg="{langKey:'sidekin-idioma',start:['#start'],auto:['#modal #primary'],autoGap:1500}",
         name=T('Sinuca Invertida: Reverse Pool', 'Sinuca Invertida', 'Sinuca Invertida'),
         tag=T('In this pool game, you are the pocket.', 'Nesta sinuca, você é a caçapa.', 'En este billar, tú eres la tronera.'),
         how=T('Slide left and right to move the pocket', 'Deslize para os lados para mover a caçapa', 'Desliza a los lados para mover la tronera'),
         caps=caps([0, 5, 10, 15],
                   ['In this pool game, you are the pocket', 'Slide to catch the colored balls', 'Stay away from the 8 ball!', 'Complete the goals to score more'],
                   ['Nesta sinuca, você é a caçapa', 'Deslize para pegar as bolas coloridas', 'Fuja da bola 8!', 'Cumpra as metas para pontuar mais'],
                   ['En este billar, tú eres la tronera', 'Desliza para atrapar las bolas de colores', '¡Aléjate de la bola 8!', 'Cumple las metas para sumar más puntos']),
         more=T('The full game has 36 goals, a championship, a daily challenge and a race against the clock.',
                'O jogo completo tem 36 metas, campeonato, desafio diário e contra o tempo.',
                'El juego completo tiene 36 metas, campeonato, desafío diario y contrarreloj.')),
    dict(id='pula-sapo', pkg='com.sidekinlabs.pulasapo', icon='../icons/pula-sapo.jpg', src='outros/Pula-Sapo/app/src/main/assets',
         edit=edit_pula_sapo,
         cfg="{langKey:'sidekin-idioma',start:[function(){SK_GAME.start()}],auto:['#panel[data-view=result] #actions button'],autoGap:1600}",
         name=T('Pula Sapo! Frog Jump', 'Pula Sapo!', 'Pula Sapo!'),
         tag=T('Hold to aim, release to jump.', 'Segure para mirar, solte para pular.', 'Mantén para apuntar, suelta para saltar.'),
         how=T('Hold until the aim reaches the lily pad, then let go', 'Segure até a mira chegar à folha e solte', 'Mantén hasta que la mira llegue a la hoja y suelta'),
         caps=caps([0, 5, 10, 15],
                   ['Hold to aim, release to jump', 'Land in the center for a Perfect!', 'Cross the lake and earn the stars', '160 levels, with bosses and secrets'],
                   ['Segure para mirar, solte para pular', 'Acerte o centro para um Perfeito!', 'Atravesse o lago e ganhe as estrelas', 'São 160 fases, com chefões e segredos'],
                   ['Mantén para apuntar, suelta para saltar', '¡Cae en el centro para un Perfecto!', 'Cruza el lago y gana las estrellas', 'Son 160 niveles, con jefes y secretos']),
         more=T('The full game has 160 levels, bosses, secret levels and new frogs and outfits to unlock.',
                'O jogo completo tem 160 fases, chefões, fases secretas e sapinhos e roupas para liberar.',
                'El juego completo tiene 160 niveles, jefes, niveles secretos y ranitas y trajes por desbloquear.')),
    dict(id='ploc', pkg='com.sidekinlabs.ploc', icon='../icons/ploc.jpg', src='outros/PLOC/app/src/main/assets',
         skip=['sidekin-intro.js', 'privacidade.html', '*.map', 'creditos-som.txt'] + [m + '.mp3' for m in
               'bonus bosque1 bosque2 chefeA chefeB chuva classico dupla gelo1 gelo2 lava1 lava2 ninho1 ninho2 ninho3 mar1 mar2 sol1 sol2 pulso voando'.split()],
         cfg="{langKey:'sidekin-idioma',start:['#partir']}",
         name=T('PLOC!', 'PLOC!', 'PLOC!'),
         tag=T('Pop the little monsters and chain the booms.', 'Estoure os monstrinhos e faça combos.', 'Explota a los monstruitos y encadena combos.'),
         how=T('Tap a group to pop it, or drag to swap two monsters', 'Toque num grupo para estourar ou arraste para trocar dois monstrinhos', 'Toca un grupo para reventarlo o arrastra para cambiar dos monstruos'),
         caps=caps([0, 4.5, 10, 15],
                   ['Tap groups of matching monsters to pop them', 'Drag to swap and set up combos', 'Tap the bombs for chain explosions', 'Clear every wave before you run out of moves'],
                   ['Toque nos grupos de monstrinhos iguais para estourar', 'Arraste para trocar e armar combos', 'Toque nas bombas para explosões em cadeia', 'Limpe todas as ondas antes de acabar as jogadas'],
                   ['Toca los grupos de monstruos iguales para reventarlos', 'Arrastra para cambiar y armar combos', 'Toca las bombas para explosiones en cadena', 'Despeja todas las oleadas antes de quedarte sin jugadas']),
         more=T('The full game has six worlds, six bosses and 180 stars to collect.',
                'O jogo completo tem seis mundos, seis chefes e 180 estrelas para juntar.',
                'El juego completo tiene seis mundos, seis jefes y 180 estrellas por reunir.')),
    dict(id='formigada', pkg='com.sidekin.formigada', icon='../icons/formigada.jpg', src='formigada-android/app/src/main/assets',
         edit=lambda t: no_csp(t),
         # O jogo só inicia quando o app Android entrega o progresso salvo; aqui a página entrega um progresso vazio.
         append=[(f, "\nwindow.SK_GAME={start:function(){mon.noAds=true;enter(0)}};\n") for f in ('app.js', 'app-en.js', 'app-es.js')],
         cfg="""{pre:function(l){window.addEventListener('DOMContentLoaded',function(){var ch=new MessageChannel();window.__skPort=ch.port1;ch.port1.onmessage=function(){};window.postMessage(JSON.stringify({lang:/^(pt|es)$/.test(l)?l:'en',save:{}}),'*',[ch.port2])})},start:[function(){return new Promise(function(r){var n=0;(function w(){if(window.SK_GAME){SK_GAME.start();r()}else if(n++<80)setTimeout(w,100);else r()})()})}],auto:['#shade [data-do=next]','#shade [data-do=restart]'],autoGap:1800}""",
         name=T('Formigada! The Picnic Heist', 'Formigada!', 'Formigada!'),
         tag=T('Lead the ant crew and steal the picnic.', 'Lidere as formigas e roube o piquenique.', 'Lidera a las hormigas y roba el pícnic.'),
         how=T('Drag to guide the ants', 'Arraste para guiar as formigas', 'Arrastra para guiar a las hormigas'),
         caps=caps([0, 5, 9.5, 14.5],
                   ['Drag to lead Pipa and gather the ants', 'Grab the treat and the honey drops', 'Carry it home and dodge the beetle', 'Next up: rain, wind and an anteater!'],
                   ['Arraste para guiar a Pipa e reunir as formigas', 'Pegue o doce e as gotas de mel', 'Leve para casa e desvie do besouro', 'Depois vêm chuva, vento e um tamanduá!'],
                   ['Arrastra para guiar a Pipa y reunir a las hormigas', 'Toma el dulce y las gotas de miel', 'Llévalo a casa y esquiva al escarabajo', '¡Después vienen lluvia, viento y un oso hormiguero!']),
         more=T('The full game has 30 giant treats to bring home, across six places, with bosses and new looks for Pipa.',
                'O jogo completo tem 30 doces gigantes para levar para casa, em seis lugares, com chefões e visuais novos para a Pipa.',
                'El juego completo tiene 30 dulces gigantes para llevar a casa, en seis lugares, con jefes y aspectos nuevos para Pipa.')),
    dict(id='world-in-miniature', pkg='com.sidekinlabs.mundoemminiatura', icon='../icons/world-in-miniature.jpg', src='mundo-em-miniatura-android/app/src/main/assets',
         # Acelerador automático (uma opção do próprio jogo) para quem tem só 20 s: basta virar.
         cfg="""{langKey:'sk_lang',storage:{'mini-controls-1':'{"mode":"buttons","sensitivity":100,"automatic":true,"swap":false}','mini_como_jogar':'1'},start:['#start'],auto:['#skHowClose']}""",
         name=T('World in Miniature Racing', 'Mundo em Miniatura', 'World in Miniature Racing'),
         tag=WIM_TAG,
         how=T('Use the arrows to steer. The car accelerates by itself', 'Use as setas para virar. O carro acelera sozinho', 'Usa las flechas para girar. El auto acelera solo'),
         caps=caps([0, 4.5, 10, 15.5],
                   ['Tiny cars in a giant house: get ready!', 'Race across the desk and grab the coins', 'Drift and jump to charge the nitro', 'Take the shortcuts and finish first'],
                   ['Carrinhos numa casa gigante: prepare-se!', 'Corra pela escrivaninha e pegue as moedas', 'Faça drift e salte para carregar o nitro', 'Pegue os atalhos e chegue em primeiro'],
                   ['Autitos en una casa gigante: ¡prepárate!', 'Corre por el escritorio y junta las monedas', 'Derrapa y salta para cargar el nitro', 'Toma los atajos y llega primero']),
         more=T('The full game has races all over the house, a championship, and cars to unlock and upgrade.',
                'O jogo completo tem corridas pela casa inteira, campeonato e carros para liberar e melhorar.',
                'El juego completo tiene carreras por toda la casa, campeonato y autos para desbloquear y mejorar.')),
]

# ---- jogos novos (31/12/2026): os três de vidro e os três de combinar ----
NEW = [
    dict(id='glass-sky', pkg='com.sidekinlabs.ceudodia', icon='../icons/glass-sky.jpg', src='ceu-do-dia-android/www',
         cfg="""{pre:function(l){try{var k='ceu-do-dia-v1',s=JSON.parse(localStorage.getItem(k)||'{}')||{};s.lang=/^(pt|es)$/.test(l)?l:'en';s.tut=true;s.lessons=true;s.muted=false;s.off=0;s.days={};localStorage.setItem(k,JSON.stringify(s))}catch(e){}}, start:[],auto:['#bRetry','#bDayNew','#bFreeNew'],css:'[data-sk-extra],.proto,#bTest,#bTest2,#bTest3,#bToday,#bToday2,#bMore,#mMore,#btnMenu{display:none!important}'}""",
         name=T('Glass Sky: Daily Puzzle', 'Céu do Dia', 'Cielo del Día'),
         tag=T('One new sky a day. The same sky for everyone.', 'Um céu novo por dia. O mesmo céu para todo mundo.', 'Un cielo nuevo cada día. El mismo cielo para todos.'),
         how=T('Slide your finger from star to star', 'Deslize o dedo de estrela em estrela', 'Desliza el dedo de estrella en estrella'),
         caps=caps([0, 3.0, 7.1, 9.8],
                   ['Slide the glass stars together', 'So close! Try again', 'Perfect sky! 3 stars', 'A new puzzle every day'],
                   ['Deslize e some as estrelas de vidro', 'Quase! Tente de novo', 'Céu perfeito! 3 estrelas', 'Um desafio novo todo dia'],
                   ['Desliza y suma las estrellas de vidrio', '¡Casi! Inténtalo otra vez', '¡Cielo perfecto! 3 estrellas', 'Un reto nuevo cada día']),
         more=T('The full game has a new sky every day, your streak and a constellation to complete each week.',
                'O jogo completo tem um céu novo por dia, a sua sequência e uma constelação para completar toda semana.',
                'El juego completo tiene un cielo nuevo cada día, tu racha y una constelación para completar cada semana.')),
    dict(id='glass-light', pkg='com.sidekinlabs.luzdevidro', icon='../icons/glass-light.jpg', src='luz-de-vidro-android/www',
         cfg="""{pre:function(l){try{var k='prisma-v1',s=JSON.parse(localStorage.getItem(k)||'{}')||{};s.lang=/^(pt|es)$/.test(l)?l:'en';s.muted=false;localStorage.setItem(k,JSON.stringify(s))}catch(e){}}, start:[function(){var m=document.getElementById('menu');if(m)m.classList.remove('on')}],auto:['#nextB','#iOk','#hOk'],css:'[data-sk-extra],.proto,#bTest,#bTest2,#bTest3,#bToday,#bToday2,#bMore,#mMore,#btnMenu{display:none!important}'}""",
         name=T('Glass Light: One Line Puzzle', 'Luz de Vidro', 'Luz de Vidrio'),
         tag=T('Light every star in one stroke.', 'Acenda todas as estrelas num traço só.', 'Enciende todas las estrellas de un solo trazo.'),
         how=T('Drag one single line through every star', 'Arraste uma linha só passando por todas as estrelas', 'Arrastra una sola línea por todas las estrellas'),
         caps=caps([0, 6.5, 12.5],
                   ['Light every star in one stroke', 'Pick up colors to unlock the way', 'No timer. Just you and the puzzle'],
                   ['Acenda todas as estrelas num traço só', 'Pegue as cores para abrir o caminho', 'Sem relógio. Só você e o desafio'],
                   ['Enciende todas las estrellas de un trazo', 'Toma los colores para abrir el camino', 'Sin reloj. Solo tú y el reto']),
         more=T('The full game has hundreds of skies, color prisms and constellations to discover.',
                'O jogo completo tem centenas de céus, prismas de cor e constelações para descobrir.',
                'El juego completo tiene cientos de cielos, prismas de color y constelaciones por descubrir.')),
    dict(id='glass-blend', pkg='com.sidekinlabs.cordevidro', icon='../icons/glass-blend.jpg', src='cor-de-vidro-android/www',
         cfg="""{pre:function(l){try{var k='cor-de-vidro-v2',s=JSON.parse(localStorage.getItem(k)||'{}')||{};s.lang=/^(pt|es)$/.test(l)?l:'en';s.snd=true;s.seenHow=true;s.shake=false;localStorage.setItem(k,JSON.stringify(s))}catch(e){}}, start:[],auto:['#bNext','#bHowOk'],css:'[data-sk-extra],.proto,#bTest,#bTest2,#bTest3,#bToday,#bToday2,#bMore,#mMore,#btnMenu{display:none!important}'}""",
         name=T('Glass Blend: Color Puzzle', 'Cor de Vidro', 'Color de Vidrio'),
         tag=T('Slide glass blocks and mix their colors.', 'Deslize os blocos de vidro e misture as cores.', 'Desliza los bloques de vidrio y mezcla los colores.'),
         how=T('Drag each glass block to the gate of its color', 'Arraste cada bloco de vidro até o portão da sua cor', 'Arrastra cada bloque de vidrio hasta la puerta de su color'),
         caps=caps([0, 6.6, 10.4],
                   ['Slide the glass blocks out', 'Mix colors to open the gates', 'A calm puzzle made of glass'],
                   ['Deslize os blocos de vidro para fora', 'Misture as cores para abrir os portões', 'Um quebra-cabeça calmo, feito de vidro'],
                   ['Desliza los bloques de vidrio hacia afuera', 'Mezcla colores para abrir las puertas', 'Un rompecabezas tranquilo, hecho de vidrio']),
         more=T('The full game has dozens of levels, color mixing and a new challenge every day.',
                'O jogo completo tem dezenas de fases, mistura de cores e um desafio novo por dia.',
                'El juego completo tiene decenas de niveles, mezcla de colores y un reto nuevo cada día.')),
    dict(id='right-drop', pkg='com.sidekinlabs.quedacerta', icon='../icons/right-drop.jpg', src='queda-certa-android/www', also=[('queda-certa-android/img', 'img')],
         cfg="""{pre:function(l){try{var k='sidekin_queda_v1',s=JSON.parse(localStorage.getItem(k)||'{}')||{};s.lang=/^(pt|es)$/.test(l)?l:'en';localStorage.setItem(k,JSON.stringify(s))}catch(e){}}, start:['#btnPlay'],auto:['#ov.on #card button.big:not(.alt)','#btnPlay'],css:'[data-sk-extra],.proto,#bTest,#bTest2,#bTest3,#bToday,#bToday2,#bMore,#mMore,#btnMenu{display:none!important}'}""",
         name=T('Right Drop: Marble Sort', 'Queda Certa', 'Caída Justa'),
         tag=T('Guide every glass marble to the jar of its color.', 'Leve cada bolinha de vidro ao pote da sua cor.', 'Lleva cada canica de vidrio al frasco de su color.'),
         how=T('Tap to tilt the wooden planks', 'Toque para virar as tábuas de madeira', 'Toca para inclinar las tablas de madera'),
         caps=caps([0, 5, 11],
                   ['Tap to tilt the planks', 'Every marble to the jar of its color', 'Can you get them all right?'],
                   ['Toque para virar as tábuas', 'Cada bolinha no pote da sua cor', 'Consegue acertar todas?'],
                   ['Toca para inclinar las tablas', 'Cada canica al frasco de su color', '¿Puedes acertarlas todas?']),
         more=T('The full game has more planks, more colors, bonus rounds and a challenge every day.',
                'O jogo completo tem mais tábuas, mais cores, rodadas bônus e um desafio por dia.',
                'El juego completo tiene más tablas, más colores, rondas extra y un reto cada día.')),
    dict(id='sweet-belt', pkg='com.sidekinlabs.esteiradoce', icon='../icons/sweet-belt.jpg', src='esteira-doce-android/www', also=[('esteira-doce-android/img', 'img')],
         cfg="""{pre:function(l){try{var k='sidekin_esteira_v1',s=JSON.parse(localStorage.getItem(k)||'{}')||{};s.lang=/^(pt|es)$/.test(l)?l:'en';s.mute=false;localStorage.setItem(k,JSON.stringify(s))}catch(e){}}, start:['#btnPlay'],auto:['#ov.on #card button.big:not(.alt)','#btnPlay'],css:'[data-sk-extra],.proto,#bTest,#bTest2,#bTest3,#bToday,#bToday2,#bMore,#mMore,#btnMenu{display:none!important}'}""",
         name=T('Sweet Belt: Candy Match', 'Esteira Doce', 'Cinta Dulce'),
         tag=T('Grab sweets off the belt, match three and wrap gifts.', 'Pegue os doces da esteira, junte três e embrulhe presentes.', 'Toma los dulces de la cinta, junta tres y envuelve regalos.'),
         how=T('Tap a sweet on the belt to grab it', 'Toque num doce da esteira para pegar', 'Toca un dulce de la cinta para tomarlo'),
         caps=caps([0, 5, 11],
                   ['Grab sweets off the belt', 'Match three to wrap a gift', "Don't let the belt jam!"],
                   ['Pegue os doces da esteira', 'Junte três para embrulhar um presente', 'Não deixe a esteira travar!'],
                   ['Toma los dulces de la cinta', 'Junta tres para envolver un regalo', '¡No dejes que la cinta se atasque!']),
         more=T('The full game has new kitchens, wrapped surprises, a daily order and medals to win.',
                'O jogo completo tem cozinhas novas, doces surpresa, um pedido por dia e medalhas para ganhar.',
                'El juego completo tiene cocinas nuevas, dulces sorpresa, un pedido cada día y medallas por ganar.')),
    dict(id='all-better', pkg='com.sidekinlabs.sarou', icon='../icons/all-better.jpg', src='sarou-android/www', also=[('sarou-android/img', 'img')],
         cfg="""{pre:function(l){try{var k='sidekin_sarou_v1',s=JSON.parse(localStorage.getItem(k)||'{}')||{};s.lang=/^(pt|es)$/.test(l)?l:'en';s.mute=false;localStorage.setItem(k,JSON.stringify(s))}catch(e){}}, start:['#btnPlay'],auto:['#ov.on #card button.big:not(.alt)','#btnPlay'],css:'[data-sk-extra],.proto,#bTest,#bTest2,#bTest3,#bToday,#bToday2,#bMore,#mMore,#btnMenu{display:none!important}'}""",
         name=T('All Better! Bandage Match', 'Sarou!', '¡Ya Sanó!'),
         tag=T('Peel the bandages, match three and heal every pet.', 'Tire os curativos, junte três e cure cada bichinho.', 'Quita las curitas, junta tres y cura a cada mascota.'),
         how=T('Tap a bandage to peel it off', 'Toque num curativo para tirar', 'Toca una curita para quitarla'),
         caps=caps([0, 5, 11],
                   ['Peel off the bandages', 'Match three of a kind', 'Make every pet all better!'],
                   ['Tire os curativos', 'Junte três iguais', 'Deixe cada bichinho novinho em folha!'],
                   ['Quita las curitas', 'Junta tres iguales', '¡Deja a cada mascota como nueva!']),
         more=T('The full game has many pets to heal, an album, accessories and a patient of the day.',
                'O jogo completo tem muitos bichinhos para curar, álbum, acessórios e o paciente do dia.',
                'El juego completo tiene muchas mascotas por curar, álbum, accesorios y el paciente del día.')),
]
G += NEW

# Jogos que ainda não têm comercial + demo aqui: aparecem na vitrine com link direto para a Google Play.
MORE = [
    dict(id='formigada', pkg='com.sidekin.formigada', icon='../icons/formigada.jpg', name=T('Formigada! The Picnic Heist', 'Formigada!', 'Formigada!'),
         tag=T('Lead the ant crew and steal the picnic.', 'Lidere as formigas e roube o piquenique.', 'Lidera a las hormigas y roba el pícnic.')),
    dict(id='por-um-fio', pkg='com.sidekin.porumfio', icon='../icons/por-um-fio.jpg', name=T('Por um Fio: Crane Master', 'Por um Fio', 'Por um Fio'),
         tag=T('Land every load by a thread.', 'Pouse cada carga por um fio.', 'Aterriza cada carga por un hilo.')),
    dict(id='world-in-miniature', pkg='com.sidekinlabs.mundoemminiatura', icon='../icons/world-in-miniature.jpg', name=T('World in Miniature Racing', 'Mundo em Miniatura', 'World in Miniature Racing'),
         tag=T('Tiny cars racing through a giant house.', 'Carrinhos correndo numa casa gigante.', 'Autitos corriendo por una casa gigante.')),
    dict(id='mare-impossivel', pkg='com.sidekinlabs.mareimpossivel', icon='../icons/mare-impossivel.jpg', name=T('Maré Impossível', 'Maré Impossível', 'Maré Impossível'),
         tag=T("You don't steer the boat. You move the sea.", 'Você não pilota o barco. Você move o mar.', 'No manejas el barco. Mueves el mar.')),
    dict(id='ploc', pkg='com.sidekinlabs.ploc', icon='../icons/ploc.jpg', name=T('PLOC!', 'PLOC!', 'PLOC!'),
         tag=T('Pop the little monsters and chain the booms.', 'Estoure os monstrinhos e faça combos.', 'Explota a los monstruitos y encadena combos.')),
    dict(id='pula-sapo', pkg='com.sidekinlabs.pulasapo', icon='../icons/pula-sapo.jpg', name=T('Pula Sapo! Frog Jump', 'Pula Sapo!', 'Pula Sapo!'),
         tag=T('Hold to aim, release to jump.', 'Segure para mirar, solte para pular.', 'Mantén para apuntar, suelta para saltar.')),
    dict(id='sinuca-invertida', pkg='com.sidekinlabs.sinucainvertida', icon='../icons/sinuca-invertida.jpg', name=T('Sinuca Invertida: Reverse Pool', 'Sinuca Invertida', 'Sinuca Invertida'),
         tag=T('In this pool game, you are the pocket.', 'Nesta sinuca, você é a caçapa.', 'En este billar, tú eres la tronera.')),
]

LUZ = re.compile(r'<script[^>]*src="[^"]*(?:sidekin-(?:luz|intro)|luz2)[^"]*"[^>]*>\s*</script>')


def build(g):
    d = OUT / 'g' / g['id']
    shutil.rmtree(d, ignore_errors=True)
    shutil.copytree(SRC / g['src'], d, ignore=shutil.ignore_patterns(*g.get('skip', ['sidekin-luz.js', 'privacy.html', 'privacidade.html', '*.map'])))
    for frm, to in g.get('also', []):  # pastas que o app Android junta na hora de montar (ex.: img/)
        shutil.copytree(SRC / frm, d / to, dirs_exist_ok=True)
    entry = d / g.get('entry', 'index.html')
    t = entry.read_text('utf-8')
    t, n = LUZ.subn('', t)
    if g.get('edit'):
        t = g['edit'](t)
    for f, a, b in g.get('sub', []):
        p = d / f
        x = t if p == entry else p.read_text('utf-8')
        assert x.count(a) == 1, (g['id'], f, a[:50], x.count(a))
        x = x.replace(a, b)
        if p == entry:
            t = x
        else:
            p.write_text(x, 'utf-8')
    for f, code in g.get('append', []):
        with open(d / f, 'a', encoding='utf-8') as fh:
            fh.write(code)
    if g.get('hook'):
        marker, code = g['hook']
        i = t.index(marker)
        j = t.rindex('}', 0, i)
        t = t[:j] + '\n/* modo try (/try/) */\n' + code + '\n' + t[j:]
    up = '../' * (2 + len(Path(g.get('entry', 'index.html')).parts) - 1)
    inj = f'<script>window.SK_TRY_CFG={g["cfg"]}</script><script src="{up}sk-try.js?v=3"></script>'
    m = re.search(r'<head[^>]*>', t)
    assert m, g['id']
    t = t[:m.end()] + inj + t[m.end():]
    entry.write_text(t, 'utf-8')
    size = sum(f.stat().st_size for f in d.rglob('*') if f.is_file())
    print(f"ok {g['id']}: {size/1e6:.1f} MB, abertura removida: {n}")


def entry_for(g):
    e = {k: g[k] for k in ('id', 'pkg', 'icon', 'name', 'tag', 'caps', 'more')}
    e['game'] = g.get('game') or f"g/{g['id']}/{g.get('entry', 'index.html')}"
    e['video'] = f"media/{g['id']}-{{lang}}.mp4"
    e['poster'] = f"media/{g['id']}.jpg"
    if g.get('how'):
        e['how'] = g['how']
    return e


only = set(sys.argv[2:])
for g in G:
    if not only or g['id'] in only:
        build(g)
order = FIXED + G
ready = [g for g in order if (OUT / 'media' / f"{g['id']}-en.mp4").exists()]
(OUT / 'games.js').write_text(
    '/* Sidekin Labs · /try/ · gerado por tools/build_try.py (não editar à mão) */\nwindow.SK_TRY_GAMES = '
    + json.dumps([entry_for(g) for g in ready], ensure_ascii=False, indent=1) + ';\n'
    + '/* ainda sem comercial + demo: vão direto para a Google Play */\nwindow.SK_TRY_MORE = '
    + json.dumps([m for m in MORE if m['id'] not in {g['id'] for g in ready}], ensure_ascii=False, indent=1) + ';\n', 'utf-8')
print('games.js:', len(ready), 'jogos:', ' '.join(g['id'] for g in ready))
