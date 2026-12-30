'use strict';
// Cada tabuleiro tem sua própria semente. Os dois recordes são corridas até o apito.
// As demais provas terminam assim que os objetivos forem cumpridos.
const Corridas=(()=>{
  function fase(n,name,seconds,seed,targets,tip,rows,cuts){
    return {id:'t'+n,timed:true,world:Math.ceil(n/2),name,seconds,seed,targets,tip,
      rows:rows.split(' '),moves:999999,...(cuts?{sprint:true,cuts}:{})};
  }
  const list=[
    fase(1,'Minuto mágico',60,88111,{score:1500},
      'Some pontos até o último segundo. Grupos grandes e explosões em cadeia valem mais.',
      '.12.30. 0110223 0000312 1200332 2121031 3230201 3311230',[1500,2500,3500]),
    fase(2,'Limonada azul',45,88112,{blue:18,yellow:18},
      'Junte quatro azuis ou quatro amarelos e toque na coroa para limpar aquela cor.',
      '0.....1 00.1.11 3210102 1021301 1203213 0132031 3301100'),
    fase(3,'Vaga-lumes',40,88113,{star:25},
      'Resgate todas as estrelas. As coroas também alcançam estrelas isoladas da mesma cor.',
      '...C... .A3C1B. 0A2D01B 3BDAC3B A01B31B C23A2C3 D1A0D11 3CB02AB'),
    fase(5,'Quebra-gelo',45,88115,{ice:30},
      'Estoure as peças com gelo. As explosões do Mauzão também quebram os blocos.',
      'b..a..b ba0a3ab cd1d2dc 1a3c1b3 c23d21b 3d1b0d3 0bc3ad0 ab3c3ca'),
    fase(6,'Passo duplo',45,88116,{swaphit:8,combo:4},
      'Deslize para juntar pelo menos três iguais. Para o combo, estoure três ou mais peças em quatro jogadas seguidas.',
      '0..1..0 1312012 0313032 2030130 3201220 1113032 0211321'),
    fase(7,'Fogo no pavio',45,88117,{score:1650},
      'Some pontos até o apito. Troque dois Mauzões vizinhos e a Supernova também vai atingir as diagonais.',
      '3..4..2 23K3L10 2332013 1315520 5523143 2031204 4130521 2303210',[1650,2550,3300]),
    fase(8,'Erupção',60,88518,{bombs:6,chain:3},
      'Detone seis Mauzões. Faça três deles explodirem juntos ao menos uma vez. Junte cinco iguais para criar outro.',
      '...3... 3121314 2141341 1502350 1230124 3204504 0312220 3342411'),
    fase(9,'Coroas de coral',55,88419,{sweep:4,pink:20},
      'Ative quatro coroas e estoure rosas. Junte exatamente quatro iguais para criar uma nova coroa.',
      '2..3..2 22.1.22 34M2341 1034231 3212013 1034113 0313234 1031202'),
    fase(11,'Chuva de sóis',60,88121,{supernova:1,pop:68},
      'Troque dois Mauzões vizinhos para formar uma Supernova. Depois, limpe grandes grupos de monstrinhos.',
      '..343.. 1031203 1514042 2315122 3204314 0310412 1432023 2102341'),
    fase(12,'Dança dos astros',70,88122,{eclipse:2,cometa:2},
      'Faça cada dupla duas vezes. Troque duas coroas para o Eclipse e uma coroa com um Mauzão para o Cometa.',
      '..4.3.. 23K0410 12130M1 3420320 3202411 3400412 2104302 2030123')
  ];
  return {list};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Corridas;
