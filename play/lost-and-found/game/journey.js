// Seis histórias de viagem. Cada pedido usa o mesmo formato da campanha.
const JOURNEY = [
  // Porto de cruzeiros
  [
    [8, 58, 'Meu documento de viagem tem um globo dourado na capa azul.', 'Todos a bordo!'],
    [4, 67, 'Viu meu par de tubos laranja? Com eles vejo longe.', 'Olha o tamanho do navio!'],
    [6, 41, 'Aro dourado e pulseira marrom. Vi as horas e perdi!', 'Dá tempo de procurar, Rosa.'],
    [0, 86, 'Busco a sacola clara da vovó. Tem uma tulipa vermelha.', 'Vou olhar lá no fundo!'],
    [3, 123, 'Uso esse aro de ouro no dedo há cinquenta anos.', 'Zeca, quer casar comigo de novo?']
  ],
  // Shopping
  [
    [2, 64, 'O troco das fotos está na bolsinha rubra de fecho dourado.', 'Dá pra revelar todas!'],
    [1, 97, 'Comprei duas camisas. Dobrei a amarela sobre a azul.', 'Uma pra mim, outra pro Zeca.'],
    [3, 93, 'Abro um arco lilás na mão pra fazer um ventinho.', 'Que calor nessa fila!'],
    [7, 32, 'Quero sair na foto com um coração sobre cada olho.', 'Agora eu tô pronta!'],
    [6, 82, 'O chapéu que comprei pra Rosa é azul e tem uma margarida.', 'Combina com o sorriso dela.'],
    [0, 109, 'As fotos estão na roxinha com um aro verde na lente!', 'Vovó piscou em todas!']
  ],
  // Parque de diversões
  [
    [4, 55, 'É verde, solta fumaça e cabe na mão. Ganhei na pescaria!', 'O urso andou de trenzinho!'],
    [2, 57, 'Marquei a roda-gigante com um alfinete vermelho no mapa.', 'Vamos refazer o caminho.'],
    [1, 87, 'Usei uma bolsa amarela na cintura. O bolso é turquesa.', 'Tem mais fichas aqui!'],
    [0, 107, 'O meu brinquedo gira numa ponta e tem o cabo vermelho.', 'Rodou até a barraca de doces!'],
    [6, 33, 'Procuro um boné todo azul. É da cor do laço do urso.', 'Lembrei de uma coisa, Bia!'],
    [7, 36, 'Meu urso tem um laço da cor do céu, igual ao boné do vovô.', 'Nino! Guardei seu lugar!']
  ],
  // Hotel
  [
    [8, 118, 'Viu o azul de dois sininhos que me tira da cama?', 'Ainda dá tempo de ensaiar.'],
    [0, 95, 'Quando fecho os olhos, uso duas estrelas num céu azul.', 'Só mais cinco minutinhos…'],
    [3, 114, 'Tomo chá numa caneca lilás com um coração clarinho.', 'Esse chá é pra voz da Mei.'],
    [7, 112, 'Toco música num aparelho turquesa de botão redondo.', 'Achei a gravação do vovô!'],
    [1, 111, 'Guardei dois fones brancos num estojo da cor de chiclete.', 'Vou escutar o dueto.'],
    [4, 68, 'Perdi o instrumento da Mei. Parece um violãozinho cereja.', 'Já sei tocar um acorde!'],
    [5, 121, 'A última estrofe ficou entre folhas de espiral e capa roxa.', 'O verso que faltava!']
  ],
  // Estádio
  [
    [1, 80, 'O cachecol que eu trouxe pro jogo é verde de listras claras.', 'Hoje tem torcida em família!'],
    [4, 49, 'Meus dois pés vão de vermelho, com cadarços cor de neve.', 'Bora pro aquecimento!'],
    [8, 42, 'Marco o tempo sem ponteiros. A pulseira é vermelha.', 'Cinco minutos pro apito!'],
    [7, 113, 'No intervalo, bebo água da verde com tampa cor de laranja.', 'Um gole pra cada um!'],
    [0, 56, 'Vou pedir autógrafos na bola de gomos vermelhos e brancos.', 'Sobrou um gomo pro vovô!'],
    [5, 43, 'Perdi o celular da cor do gramado, com três lentes atrás.', 'Vou filmar a torcida!'],
    [3, 19, 'Pra ler o programa do jogo, uso dois aros redondos e pretos.', 'Achei o nome do menino!'],
    [6, 108, 'Pra ouvir a narração, puxo a antena da caixinha laranja.', 'Essa voz… É do meu neto!']
  ],
  // Praia
  [
    [2, 92, 'Pra olhar os peixes, cubro os olhos e respiro por um tubo.', 'Olha o cardume, Lia!'],
    [4, 96, 'Minha toalha parece um gramado com duas linhas brancas.', 'Reservei lugar pros noivos!'],
    [7, 52, 'Duas flores de miolo amarelo vão nos meus pés, sobre o rosa.', 'Vou deixar pegadas na areia!'],
    [1, 60, 'Minha agulha vermelha aponta pro norte dentro de um aro.', 'É por ali que o sol se põe.'],
    [3, 15, 'No meu chapéu de palha, o laço é da cor de um morango.', 'Igualzinho ao do nosso noivado!'],
    [8, 20, 'A câmera da cerimônia é preta com uma faixa prateada.', 'Todo mundo juntinho!'],
    [5, 117, 'O verso novo pede um estojo rosa com duas pontas de lápis.', 'A Lia vai cantar comigo!'],
    [0, 106, 'Levo os anéis num casco vermelho com duas velas claras.', 'Vovó, chegou a hora!']
  ]
];

const EPISODES = [
  {
    title: 'Bodas de ouro',
    intro: 'Dona Rosa e Seu Zeca embarcam para comemorar 50 anos de casados. No cais, Rosa olha para a mão. Cadê a aliança?',
    end: 'Zeca disse “sim” antes que Rosa terminasse a pergunta. Lia fotografou o beijo dos avós bem na hora do apito do navio.',
    rare: 123, inside: [41, 123]
  },
  {
    title: 'Olhos fechados',
    intro: 'Na primeira parada do cruzeiro, Lia corre ao shopping para revelar a foto do beijo. Só que a câmera sumiu entre as compras.',
    end: 'Lia quis tirar outra foto. Rosa escolheu a de olhos fechados. “Foi bem na hora em que eu fiz um pedido.”',
    rare: 109, inside: [32, 109]
  },
  {
    title: 'Lugar pro Nino',
    intro: 'Bia esperou o dia inteiro pela roda-gigante. Agora é sua vez de subir, mas o ursinho que a ajuda a vencer o medo sumiu.',
    end: 'Lá no alto, Bia ergueu o Nino pra ele ver o mar. Na segunda volta, foi ela que disse ao urso que podia abrir os olhos.',
    rare: 36, inside: [107, 36]
  },
  {
    title: 'O último verso',
    intro: 'Mei descobriu uma gravação de Zeca cantando para Rosa. No hotel, vai ensaiar a canção das bodas. Só falta lembrar o final.',
    end: 'Mei tocou as primeiras notas no saguão. Lá do elevador, Rosa completou o último verso de cor, de mãos dadas com Zeca.',
    rare: 121, inside: [112, 111, 121]
  },
  {
    title: 'Estreia no ar',
    intro: 'Zeca sempre ouviu os jogos no mesmo radinho. Hoje a família o trouxe ao estádio e pediu que escutasse a transmissão até o fim.',
    end: '“Esse gol é pro meu avô!” Na estreia do neto como narrador, Zeca apertou o rádio contra o peito. E a arquibancada inteira gritou.',
    rare: 108, inside: [42, 19, 108]
  },
  {
    title: 'Duas velas',
    intro: 'A família se reuniu no clube de praia para a renovação dos votos de Rosa e Zeca. Lia preparou uma surpresa para a hora das alianças.',
    end: '“Meu pedido se realizou”, disse Rosa. Lia trouxe os anéis num barquinho igual ao que uniu os avós, cinquenta anos antes.',
    rare: 106, inside: [60, 106]
  }
];
