'use strict';
// Uma prova por mundo. Mantemos o mesmo conjunto de regras, dicas e estrelas
// da modalidade correspondente. Os IDs p1…p6 pertencem somente à campanha.
const Provas=(()=>{
  function prova(world,name,seed,gold,moves,targets,tip,rows){
    return {id:'p'+world,proof:true,world,name,seed,gold,silver:Math.floor((gold+moves)/2),moves,targets,tip,rows};
  }
  const list=[
    prova(1,'Baile das coroas',70101,11,26,{sweep:4,combo:4},
      'Junte quatro iguais e toque na coroa. Ative quatro coroas e faça quatro jogadas seguidas estourando pelo menos três peças em cada uma.',[
        '1.202.1',
        '1100011',
        '2031302',
        '2012302',
        '3230331',
        '2330133',
        '3110030'
      ]),
    // As estrelas formam um losango. O tabuleiro começa cheio e sem trios.
    {...prova(2,'Chuva de vaga-lumes',70125,13,28,{falls:11,star:11},
      'Troque vizinhos para alinhar três ou mais. Estoure as estrelas no losango. Cada nova combinação que a queda formar vale uma cascata.',[
        '411A031',
        '43D2A31',
        '2A121E4',
        'D1CBD2C',
        '1A103A0',
        '02E0E21',
        '410B012',
        '3431314'
      ]),cascade:true,palette:5},
    prova(3,'Eclipse de gelo',70103,8,19,{eclipse:1,ice:22},
      'Aproxime duas coroas e troque uma com a outra para criar um Eclipse. Estoure os monstros congelados para quebrar o gelo restante.',[
        '.d.b.d.',
        'b0c2c0b',
        '0adcda0',
        'd1a1a1d',
        'a0K2M0a',
        'dc003cd',
        'b0d1d0b'
      ]),
    prova(4,'Dominó de lava',70109,10,22,{chain:4,make:2},
      'Forme grupos de cinco ou mais para criar dois Mauzões. Alinhe os pavios para que uma única explosão acenda pelo menos quatro deles.',[
        '44.1.44',
        '0415140',
        '0213110',
        '5242313',
        '0453145',
        '1204132',
        '0333221'
      ]),
    prova(5,'Maré zero',70105,3,7,{clear:1},
      'Esvazie o tabuleiro inteiro. As duas torres laterais estão ligadas pelos pavios. Guarde o Mauzão do meio para a última fileira.',[
        '0..1..3',
        '0..1..3',
        '0..5..3',
        '5..1..5',
        '1022201'
      ]),
    prova(6,'Dueto solar',70106,9,22,{cometa:1,supernova:1},
      'Para o Cometa, troque uma coroa com um Mauzão. Para a Supernova, troque dois Mauzões entre si. Faça as duas duplas na mesma partida.',[
        '.K.5...',
        '2344032',
        '3111012',
        '2333200',
        '1212233',
        '3240041',
        '3112515',
        '1101440'
      ])
  ];
  return {list};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Provas;
