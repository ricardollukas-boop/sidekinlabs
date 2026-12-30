/* Achados & Perdidos · Clientes e pertences */
const NAMES = ['Lia','Bento','Iara','Dona Rosa','Léo','Mei','Seu Zeca','Bia','Raul'];

const LABELS = [
  'mochila azul com urso', 'mochila azul com estrela', 'mochila vermelha com flor', 'mochila amarela com coração', 'mochila roxa com lua',
  'mala vermelha', 'mala amarela', 'mala verde', 'mala rosa', 'mala azul',
  'urso de laço vermelho', 'coelho branco', 'gato laranja', 'panda de pelúcia', 'patinho amarelo',
  'chapéu de laço vermelho', 'boné vermelho', 'guarda-chuva amarelo', 'guarda-chuva verde', 'óculos redondos',
  'câmera preta', 'diário vermelho', 'fone azul-turquesa', 'chave dourada', 'baú marrom',
  'mochila vermelha com estrela', 'mochila amarela com urso', 'mochila azul com coração', 'mochila roxa com flor', 'câmera branca',
  'diário verde', 'fone rosa', 'óculos de coração', 'boné azul', 'chapéu de laço azul',
  'guarda-chuva vermelho', 'urso de laço azul', 'garrafa térmica azul', 'avião amarelo', 'chave prateada',
  'baú azul', 'relógio dourado', 'relógio digital', 'celular verde', 'celular rosa',
  'almofada de estrela', 'dinossauro verde', 'baleia azul', 'coelho rosa', 'tênis vermelhos',
  'tênis turquesa', 'galocha amarela', 'chinelos rosa', 'carrinho vermelho', 'ônibus azul',
  'trenzinho verde', 'bola de futebol', 'mapa turístico', 'passaporte azul', 'avião de papel',
  'bússola', 'almofada de nuvens', 'almofada rosa', 'carteira turquesa', 'porta-moedas vermelho',
  'câmera amarela', 'videogame portátil', 'binóculos', 'ukulele vermelho', 'garrafa térmica roxa',
  'copo de café', 'lancheira azul', 'bola de basquete',
  'mochila verde-água com emblema', 'bolsa esportiva roxa', 'mala laranja', 'mala lilás com nuvem', 'bolsa caramelo',
  'gorro vermelho', 'viseira amarela', 'cachecol verde listrado', 'luvas roxas', 'chapéu azul com margarida',
  'estojo laranja com fivela', 'bolsa verde a tiracolo', 'nécessaire rosa', 'sacola com tulipa', 'pochete amarela',
  'tênis laranja', 'galocha roxa de bolinhas', 'patim verde', 'capacete vermelho', 'máscara de mergulho',
  'leque lilás', 'almofada listrada', 'máscara de dormir', 'toalha verde listrada', 'camisas dobradas',
  'bicho-preguiça de pelúcia', 'tartaruga verde', 'polvo roxo', 'cachorrinho de pelúcia', 'pinguim azul',
  'foguete vermelho', 'ovo de brinquedo', 'submarino amarelo', 'barco à vela', 'pião colorido',
  'rádio laranja', 'câmera roxa', 'videogame vermelho', 'fones sem fio', 'tocador de música',
  'garrafa verde', 'caneca lilás', 'lancheira laranja', 'garrafa de água', 'estojo com lápis',
  'despertador azul', 'óculos verdes', 'celular dobrável rosa', 'caderno roxo', 'maleta de primeiros socorros'
];

const JOBS = [
  // Aeroporto
  [
    [0, 0, 'Perdi uma mochila azul com um ursinho no bolso.', 'É ela! Obrigada!'],
    [2, 58, 'Meu voo já vai sair! Cadê meu passaporte azul?', 'Ufa! Ainda dá tempo!'],
    [4, 38, 'Meu aviãozinho amarelo tem uma hélice na frente.', 'Pronto pra decolar!'],
    [3, 6, 'Pus uma flor rosa na minha mala amarela de rodinhas.', 'Essa flor foi ideia da neta!'],
    [7, 31, 'Meus fones são rosa e têm orelhinhas de gato.', 'Miau! São esses!']
  ],
  [
    [5, 29, 'Deixei no avião uma câmera branca com a base vermelha.', 'Minhas fotos estão aqui!'],
    [1, 61, 'Dormi no voo. Minha almofada de pescoço tem nuvens.', 'E eu sonhei que voava!'],
    [2, 43, 'Procuro um celular verde com três lentes atrás.', 'Já posso ligar pra casa!'],
    [0, 11, 'Meu coelho branco tem orelhas longas e patas cor-de-rosa.', 'Vem cá, Floquinho!'],
    [6, 5, 'Minha mala é vermelha, com duas tiras claras.', 'Viaja comigo há vinte anos!'],
    [8, 65, 'Alguém entregou uma máquina fotográfica amarela?', 'Olha o passarinho!']
  ],
  [
    [5, 44, 'A capinha do meu celular é rosa com uma flor branca.', 'Olha a minha margarida!'],
    [6, 41, 'Meu relógio é dourado e tem pulseira marrom.', 'O ponteiro ainda gira!'],
    [4, 59, 'Dobrei um avião de papel verde. Viu onde pousou?', 'Que voo comprido!'],
    [3, 27, 'Minha mochila é azul e tem um coração vermelho.', 'Meu tricô estava aqui!'],
    [7, 32, 'Perdi meus óculos de sol. As lentes parecem corações.', 'Tudo mais bonito agora!'],
    [2, 8, 'A mala que sumiu na esteira é rosa e tem um coração.', 'Agora sim, férias!'],
    [0, 46, 'Perdi um dinossauro verde com espinhos laranja nas costas.', 'Rex, seu fujão!']
  ],
  // Rodoviária
  [
    [4, 54, 'O meu ônibus cabe na palma da mão. É azul!', 'Bip, bip! Pode subir!'],
    [1, 7, 'Perdi uma mala verde com duas tiras marrons.', 'Meus presentes estão aqui!'],
    [2, 70, 'Meu copo de café tem tampa branca e uma faixa de papel.', 'Ainda tá quentinho!'],
    [5, 17, 'Na última parada, perdi meu guarda-chuva amarelo.', 'Me salvou da chuva!'],
    [7, 10, 'Meu ursinho usa um laço vermelho no pescoço.', 'Ele vai na janela!'],
    [6, 37, 'Trouxe chá na garrafa térmica azul com faixa branca.', 'Aceita um golinho?']
  ],
  [
    [3, 63, 'Minha passagem ficou na carteira turquesa de botão dourado.', 'Achei até o troco!'],
    [0, 71, 'Perdi meu lanche. A lancheira é azul com uma estrela.', 'Hora do sanduíche!'],
    [6, 34, 'O vento levou meu chapéu de palha. O laço dele é azul.', 'Já vai pra cabeça!'],
    [2, 35, 'Meu guarda-chuva é vermelho de bolinhas brancas.', 'Combina com a chuva!'],
    [4, 50, 'Achei um pé do meu tênis turquesa de cano alto. E o outro?', 'Par completo!'],
    [7, 48, 'Minha coelhinha é rosa e usa um laço roxo.', 'Que saudade, Pipoca!'],
    [5, 30, 'Anotei a rota num diário de capa verde e fecho dourado.', 'Agora sei onde descer!']
  ],
  [
    [5, 21, 'Meu diário tem a cor de um morango e fecha com cadeado.', 'Meus segredos a salvo!'],
    [1, 16, 'O boné do meu filho é da cor do meu cachecol.', 'Ele vai adorar!'],
    [4, 53, 'Meu carrinho vermelho sumiu na troca de ônibus.', 'Vrum! Cheguei primeiro!'],
    [3, 18, 'Meu guarda-chuva tem bolinhas brancas em fundo verde.', 'Esse mesmo, meu bem!'],
    [2, 52, 'Vou pra praia! Perdi meus chinelos rosa com flores brancas.', 'Falta só a areia!'],
    [0, 45, 'Durmo abraçada a uma estrela amarela que sorri.', 'Boa noite, Estrelinha!'],
    [8, 49, 'Procuro um par de tênis vermelhos com cadarços brancos.', 'Agora alcanço o ônibus!'],
    [6, 57, 'Marquei nosso destino com um alfinete vermelho no mapa.', 'Próxima parada, a estação!']
  ],
  // Estação de trem
  [
    [4, 55, 'O meu trem é de brinquedo. A locomotiva é verde.', 'Piuí! Todos a bordo!'],
    [5, 68, 'Eu toco um instrumento de cordas. Parece um violãozinho vermelho.', 'Vai ter música no vagão!'],
    [1, 42, 'Meu relógio é digital, com uma pulseira vermelha.', 'Dois minutos de sobra!'],
    [0, 26, 'Meu irmão perdeu a mochila amarela com um urso no bolso.', 'Achei a do meu irmão!'],
    [3, 19, 'Preciso ler o bilhete. Meus óculos são redondos e pretos.', 'Ah, é o vagão três!'],
    [7, 36, 'O laço do meu ursinho é da cor do céu sem nuvens.', 'Ele me dá sorte!'],
    [6, 67, 'Procuro meus binóculos laranja de lentes azuis.', 'Olha lá, um tucano!']
  ],
  [
    [2, 69, 'Deixei o café na térmica roxa com detalhes dourados.', 'Cheirinho de café!'],
    [4, 66, 'Parei na última fase! Meu videogame de bolso é azul.', 'Agora eu passo!'],
    [7, 4, 'Minha mochila roxa carrega um pedaço da lua.', 'É a minha Lua!'],
    [6, 20, 'Fotografei a serra com uma câmera preta e prateada.', 'A foto ficou linda!'],
    [5, 28, 'Minha mochila tem a cor da uva e uma flor branca.', 'É essa, obrigada!'],
    [1, 72, 'Vou treinar arremessos. Minha bola é laranja com linhas pretas.', 'Cesta de três!'],
    [0, 62, 'Pra cochilar, uso uma almofada de pescoço rosa de bolinhas.', 'Agora posso dormir!'],
    [3, 64, 'Guardo o troco numa bolsinha vermelha de fecho dourado.', 'Dá pra um pão de queijo!']
  ],
  [
    [8, 9, 'A mala do maquinista é azul, com as quinas bem clarinhas.', 'Faltam só os passageiros!'],
    [0, 47, 'Minha pelúcia é azul e solta água pelo alto da cabeça.', 'Minha baleinha!'],
    [2, 12, 'Procuro um gatinho laranja com listras na testa.', 'Olha o meu Mingau!'],
    [6, 60, 'É redonda, cabe no bolso e aponta o norte em vermelho.', 'Agora achei o rumo!'],
    [5, 22, 'Meus fones de ouvido são azul-turquesa, da cor do mar.', 'Essa é a minha favorita!'],
    [1, 25, 'Minha mochila é da cor do meu cachecol e tem uma estrela.', 'Obrigado pela ajuda!'],
    [3, 51, 'Pra pisar nas poças, falta uma galocha amarela de listras verdes.', 'Nem uma gota na meia!'],
    [4, 56, 'A bola do nosso time de futebol tem gomos brancos e vermelhos.', 'Gol! Valeu!'],
    [7, 1, 'Minha mochila tem a cor do céu e uma estrela dourada no bolso.', 'Chegou a hora de voltar!']
  ]
];
const EXTRAS = [
  [0, 2, 'Na minha mochila vermelha nasceu uma flor branca!', 'Minha margarida!'],
  [5, 3, 'Viu uma mochila amarela com um coração vermelho?', 'Adoro esse coração!'],
  [7, 13, 'Meu panda de pelúcia tem manchinhas nos olhos.', 'Vem cá, Pingo!'],
  [4, 14, 'Sumiu meu patinho amarelo de bico laranja.', 'Quá, quá! Valeu!'],
  [3, 15, 'O laço do meu chapéu de palha é vermelho.', 'Esse mesmo, meu bem!'],
  [8, 33, 'Quando tiro o quepe, uso um boné todo azul.', 'Agora sim, de folga!'],
  [2, 73, 'Minha mochila verde-água tem um círculo vermelho.', 'Essa é a minha!'],
  [1, 74, 'A bolsa que levo pro treino é roxa, de alças lilás.', 'Bora pro treino!'],
  [6, 75, 'Minha mala de rodinhas é da cor de uma laranja.', 'Lá vamos nós!'],
  [7, 76, 'Tem uma nuvenzinha branca na minha mala lilás.', 'Minha nuvenzinha!'],
  [3, 77, 'Cadê minha bolsa cor de caramelo com fivela dourada?', 'Ah, que alívio!'],
  [4, 78, 'Meu gorro é vermelho até na bolinha da ponta!', 'Orelhas quentinhas!'],
  [2, 79, 'Pra correr no sol, uso uma viseira amarela.', 'Pronta pra correr!'],
  [5, 80, 'Tricotei um cachecol verde com listras claras.', 'Cada ponto valeu!'],
  [0, 81, 'Perdi as duas luvas roxas que a vovó me deu.', 'As duas! Obrigada!'],
  [6, 82, 'Comprei um chapéu azul com uma margarida na aba.', 'Ela vai adorar!'],
  [1, 83, 'Meu estojo laranja fecha com uma fivela dourada.', 'Esse fecho é ótimo!'],
  [8, 84, 'Uso a bolsa verde com a alça marrom atravessada.', 'Já vai pro ombro!'],
  [5, 85, 'Minha nécessaire rosa tem losangos na frente.', 'Meu batom está aqui!'],
  [3, 86, 'Levo a feira na sacola clara com uma tulipa vermelha.', 'Cabe tudo aqui!'],
  [1, 87, 'Perdi a pochete amarela de bolso turquesa.', 'Até o troco voltou!'],
  [4, 88, 'Falta um tênis laranja de cadarço azul-turquesa.', 'Agora é só amarrar!'],
  [7, 89, 'Pulei na poça e perdi a galocha roxa de bolinhas!', 'Lá vou eu de novo!'],
  [0, 90, 'Meu patim verde tem rodinhas amarelas. Viu por aí?', 'Já posso deslizar!'],
  [8, 91, 'Meu capacete é vermelho com duas faixas brancas.', 'Valeu pela ajuda!'],
  [2, 92, 'Procuro minha máscara de mergulho com um tubinho.', 'Lá vou eu, peixinhos!'],
  [6, 93, 'Minha irmã pediu um leque lilás. Perdi o presente!', 'Ela nem vai saber!'],
  [1, 94, 'Durmo com uma almofada de pescoço rosa listrada.', 'Hora da soneca!'],
  [5, 95, 'Cubro os olhos com uma máscara azul de estrelas.', 'Bons sonhos!'],
  [8, 96, 'Minha toalha verde tem duas listras brancas.', 'Ainda está dobrada!'],
  [2, 97, 'Dobrei duas camisas. A amarela ficou sobre a azul.', 'Nem amassaram!'],
  [3, 98, 'Perdi o bicho-preguiça de pelúcia do meu neto.', 'Olha o soninho dele!'],
  [0, 99, 'Minha tartaruguinha verde sumiu bem devagarinho.', 'Como você foi longe!'],
  [7, 100, 'Viu meu polvo roxo? Ele dá um abraço e tanto!', 'Abraço em grupo!'],
  [4, 101, 'Meu cãozinho de pelúcia usa uma coleira vermelha.', 'Vem, Bolota!'],
  [6, 102, 'Viu um pinguim azul de barriguinha branca?', 'O neto vai adorar!'],
  [8, 103, 'Meu filho perdeu um foguete vermelho de ponta branca.', 'Três, dois, um... já!'],
  [0, 104, 'Meu ovo de brinquedo é verde com manchas roxas.', 'Será que vai chocar?'],
  [7, 105, 'Meu submarino amarelo tem três janelinhas azuis.', 'Vamos pro fundo!'],
  [3, 106, 'Fiz um barquinho vermelho com duas velas claras.', 'Bons ventos!'],
  [4, 107, 'Girei meu pião colorido e ele sumiu. O cabo é vermelho.', 'Mais uma rodada!'],
  [6, 108, 'Ouço o jogo num radinho laranja com antena.', 'Ainda dá tempo!'],
  [5, 109, 'Minha câmera é roxa com um aro verde na lente.', 'Sorri pra foto!'],
  [1, 110, 'O videogame de bolso do meu filho é vermelho.', 'Salvou a partida!'],
  [2, 111, 'Guardei os fones brancos numa caixinha rosa.', 'Os dois estão aqui!'],
  [7, 112, 'Meu tocador de música é turquesa com botão redondo.', 'Amo essa música!'],
  [2, 113, 'Levo água numa garrafa verde de tampa laranja.', 'Eu estava com sede!'],
  [6, 114, 'Tomo café numa caneca lilás com um coração branco.', 'Aceita um cafezinho?'],
  [8, 115, 'Minha lancheira laranja tem uma alça verde.', 'Cheirinho de almoço!'],
  [3, 116, 'Procuro uma garrafa azul-clara com bolhas desenhadas.', 'Essa é levinha!'],
  [5, 117, 'Meu estojo rosa tem um lápis azul e outro amarelo.', 'De volta ao desenho!'],
  [0, 118, 'Viu meu despertador azul com dois sininhos?', 'Amanhã acordo cedo!'],
  [1, 119, 'Meus óculos de sol têm a armação verde-limão.', 'Bem melhor agora!'],
  [4, 120, 'O celular da mamãe é rosa e dobra ao meio.', 'Vou devolver pra ela!'],
  [5, 121, 'Anoto minhas músicas no caderno roxo de espiral.', 'Já lembrei o refrão!'],
  [8, 122, 'A maleta de primeiros socorros tem uma cruz verde.', 'Kit completo!']
];

LABELS.push('aliança de ouro');
