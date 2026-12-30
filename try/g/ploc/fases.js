/* PLOC! • Expedição. Cada letra representa um monstro especial.
   A–E têm estrela, a–e têm gelo. 0–4 são as cinco cores e 5 é um Mauzão.
   As linhas são lidas do alto para o chão, como em Partida.load. */
'use strict';
const Fases=(()=>{
  const Motor=typeof module!=='undefined'&&module.exports ? require('./motor.js') : Partida;
  const bosses=typeof module!=='undefined'&&module.exports ? require('./chefes.js') : Chefes;
  const colors=['blue','yellow','pink','green','purple'];
  const labels={
    baby:'Filhotes',falls:'Cascatas',eclipse:'Eclipse',cometa:'Cometa',supernova:'Supernova',
    sweep:'Monstrões usados',swaphit:'Trocas certeiras',hit:'Dano',pop:'Monstrinhos',make:'Mauzões criados',bombs:'Detonações',swap:'Trocas',
    group:'Maior grupo',score:'Pontos',combo:'Combo máximo',chain:'Em cadeia',
    star:'Estrelas',ice:'Blocos de gelo',blue:'Azuis',yellow:'Amarelos',
    pink:'Rosas',green:'Verdes',purple:'Roxos',clear:'Tela limpa'
  };
  function level(id,name,gold,moves,targets,tip,board,world=Math.ceil(id/6)){
    const n=typeof id==='number'?id:100+Number(id.slice(1));
    const waves=Array.isArray(targets)?targets.map((goals,i)=>({
      targets:goals,tip:i?advice(goals):tip
    })):null;
    return {id,name,gold,moves,silver:Math.floor((gold+moves)/2),targets:waves?targets[0]:targets,tip,waves,
      world,seed:Math.imul(n,0x9e3779b1)>>>0,rows:board.split(' ')};
  }
  function advice(goals){
    if(goals.star)return 'Resgate quem tem estrela. Uma explosão pode alcançar várias estrelas de uma vez.';
    if(goals.ice)return 'Estoure as peças marcadas com gelo ou acerte os blocos com um Mauzão.';
    if(goals.bombs)return 'Toque nos Mauzões. Se alinhar dois, uma explosão acende os dois pavios!';
    if(goals.make)return 'Crie Mauzões com grupos de cinco ou mais da mesma cor. Pode guardar os que criar.';
    if(goals.sweep)return 'Junte exatamente quatro e toque no monstrão de coroa para limpar a cor.';
    if(goals.swaphit)return 'Arraste uma peça até a vizinha para formar um grupo de três ou mais. Só trocas com estouro contam.';
    if(goals.combo)return 'Estoure três ou mais peças por vez em '+goals.combo+' jogadas seguidas. Trocas sem estouro interrompem o combo.';
    if(goals.group)return 'Forme um grupo de pelo menos '+goals.group+' da mesma cor. Vale unir grupos com uma troca.';
    if(goals.score)return 'Some pontos nesta onda com grupos grandes e explosões em cadeia.';
    const key=colors.find(color=>goals[color]);
    return 'Junte quatro '+labels[key].toLowerCase()+' e toque na coroa para eliminar todos dessa cor.';
  }
  function create(def){
    if(def.rescue){
      const rescue=typeof module!=='undefined'&&module.exports?require('./resgate.js'):Resgate;
      const g=rescue.create(def);
      g.mission=Object.fromEntries(Object.keys(labels).map(k=>[k,0]));
      return g
    }
    const game=new Motor(def.seed,true);
    game.serial=0;
    if(def.waves)game.wave=0;
    if(typeof def.id==='number')game.balance=def.balance??25;
    game.cols=Array.from({length:7},()=>[]);
    for(const row of def.rows.slice().reverse()){
      for(let x=0;x<7;x++){
        const c=row[x];
        if(c==='.')continue;
        const crown='KLMNO'.indexOf(c),k='ABCDE'.indexOf(c.toUpperCase());
        const p=game.piece(crown>=0?crown:k<0?Number(c):k);
        if(crown>=0)p.big=true;
        if(k>=0)p[c===c.toUpperCase()?'star':'ice']=true;
        game.cols[x].push(p);
      }
    }
    game.mission=Object.fromEntries(Object.keys(labels).map(k=>[k,0]));
    game.ensureMove();
    return game;
  }
  function update(def,game,m){
    if(!m)return;
    const a=game.mission;
    for(const {p} of m.items){
      if(p.k!==5){a[colors[p.k]]++;a.pop++}
      if(p.star)a.star++;
      if(p.ice)a.ice++;
    }
    if(m.swap)a.swap++;
    if(m.swap&&m.items.length)a.swaphit=(a.swaphit||0)+1;
    if(m.duo)a[m.duo]=(a[m.duo]||0)+1;
    if(m.sweep!=null)a.sweep=(a.sweep||0)+(m.duo==='eclipse'?2:1);
    a.make+=m.created?.length??Number(!!m.fresh);
    if(m.clear)a.clear++;
    a.score=game.score;a.bombs=game.bombs;
    a.group=game.biggest;a.chain=game.bestChain;
    a.combo=Math.max(a.combo,game.combo);
    if(def.boss)bosses.attack(def,game,m);
    if(!def.waves||game.ended)return;
    if(game.wave){
      const b=game.waveBest;
      b.combo=Math.max(b.combo,Math.min(game.combo,game.turn-game.waveStart.turn));
      b.group=Math.max(b.group,...m.groups);
    }
    if(game.turn>=def.moves)return;
    const done=complete(def,game);
    if(done&&game.wave+1<def.waves.length){
      // A jogada conclui uma só onda. O tabuleiro e os poderes ficam onde estavam.
      game.wave++;m.newWave=game.wave;
      game.waveStart={...a,turn:game.turn};
      game.waveBest={group:0,combo:0};
      game.palette=def.world>=5?5:4;
      game.left=game.interval;
      m.dropStart=game.restock(game.wave,m.colors??m.sweep);
      reinforce(def,game);
      game.ensureMove();
    }else if(!done&&game.wave&&game.cols.flat().length<14){
      m.dropStart=game.restock(0,m.colors??m.sweep);
    }
    if(game.wave&&!done)reinforce(def,game);
  }
  function waveOf(def,game){
    return def.waves?.[game?.wave||0]||def;
  }
  function reinforce(def,g){
    // Espalhe alvos de reserva para que um único gelo ou estrela isolado não trave a fase.
    const targets=waveOf(def,g).targets;
    const key=targets.star?'star':targets.ice?'ice':null;
    if(!key)return;
    const need=targets[key]-(g.mission[key]-g.waveStart[key]);
    if(need<=0)return;
    let left=need+Math.ceil(targets[key]/3);
    const options=[];
    g.each(p=>{
      if(p[key])left--;
      else if(!p.star&&!p.ice&&!p.big&&p.k!==5)options.push(p);
    });
    if(left<=0)return;
    const order=p=>g.rng(p.id,620+g.wave);
    options.sort((a,b)=>order(a)-order(b));
    for(const p of options.slice(0,left))p[key]=true;
  }
  function goals(def,game){
    return Object.entries(waveOf(def,game).targets).map(([key,target])=>{
      const now=game?.waveBest?.[key]??((game?.mission?.[key]||0)-(game?.waveStart?.[key]||0));
      return {key,label:labels[key],now,target}
    });
  }
  function complete(def,game){return goals(def,game).every(g=>g.now>=g.target)}
  function stars(def,game){
    if(!game||game.ended||game.turn>def.moves)return 0;
    if(def.waves&&game.wave!==def.waves.length-1)return 0;
    if(!complete(def,game))return 0;
    return game.turn<=def.gold?3:game.turn<=def.silver?2:1;
  }
  // Maior folga para aprender os poderes na abertura. Nos mundos seguintes,
  // o ouro exige menos desperdício e a vitória permite recuperar uma sequência ruim.
  const list=[
    // Órbita Doce
    level(1,'Primeiro voo',35,58,[{pop:52},{pop:54,blue:10},{pop:60,sweep:1}],
      'Toque em dois ou mais vizinhos iguais. Junte exatamente quatro para criar um monstrão. Toque nele para limpar a cor inteira!',
      '..00... 1100322 1133322 3021203 3321213 0222110'),
    level(2,'Chuva de limão',35,60,[{pop:56,yellow:14},{pop:55,green:12},{pop:64,yellow:15}],
      'Comece pelos quatro amarelos. Toque no monstrão de coroa para alcançar também os amarelos soltos.',
      '0..33.1 11322.1 1130031 3222111 2300130 0013322'),
    level(3,'Pavio curto',36,62,[{pop:60,bombs:2},{pop:56,make:1},{pop:65,bombs:2}],
      'Junte 5 ou mais da mesma cor para criar o Mauzão. Toque no monstrinho de pavio aceso para explodir a linha e a coluna!',
      '.22.00. 2223000 0332112 1132210 0033201 2201121'),
    level(4,'Troca de órbita',37,63,[{pop:64,swaphit:2},{pop:56,pink:12},{pop:66,swaphit:2}],
      'Arraste o azul do meio para baixo. Faça duas trocas que juntem pelo menos três da mesma cor.',
      '.31.32. 3210123 0001000 2123223 1231310 3112031'),
    level(5,'Doce sequência',35,62,[{pop:68,combo:3},{pop:58,combo:3},{pop:68,score:950}],
      'Estoure três ou mais peças em três jogadas seguidas. Uma troca que estoura um grupo também vale!',
      '...11.. .03112. 2003203 2013323 3032211 1121010 2330110'),
    level(6,'Festa na lua',35,65,[{pop:74,sweep:2},{pop:60,bombs:2},{pop:70,sweep:2}],
      'Ative dois monstrões. Junte exatamente quatro peças da mesma cor e toque na coroa. Pode repetir a cor!',
      '00...33 0022331 2110112 1222201 1032212 2100032 3311332'),
    // Bosque Lunar
    level(7,'Luzes na mata',31,53,[{star:3},{pop:71,green:14},{pop:78,star:6}],
      'Estoure o grupo dos monstrinhos com estrela ou use a explosão de um Mauzão para resgatá-los.',
      '..1.1.. .01113. A03223D 11220D3 3320021 01B0311'),
    level(8,'Trevo raro',31,53,[{green:10,swap:1},{pop:72,swaphit:2},{pop:80,green:16}],
      'Troque dois vizinhos para unir os verdes. O Mauzão limpa a linha e a coluna.',
      '.3.0.3. 33.3.31 1131313 1232332 0212003 0321213 3231021'),
    level(9,'Ninho escondido',31,54,[{star:4,blue:8},{pop:72,star:5},{pop:82,blue:16}],
      'Abra caminho com os azuis. Escolha onde criar o Mauzão para alcançar as estrelas.',
      '.B000A. 1100032 3022302 2C12321 0230311 330300D 2102323'),
    level(10,'Dupla faísca',30,54,[{chain:2},{pop:74,make:2},{pop:82,bombs:3}],
      'Alinhe dois Mauzões na mesma linha ou coluna. Toque em um e os dois explodem!',
      '2..3..1 00.03.2 2113053 3512020 0012211 2320331 3011332'),
    level(11,'Florada rosa',32,56,[{pink:12,make:2},{pop:75,pink:16},{pop:84,star:7}],
      'Junte 5 ou mais da mesma cor para criar um Mauzão. Guarde um para alcançar os rosas soltos.',
      '.220.22 2120.21 3210120 3330013 1130223 2031320 1202212'),
    level(12,'Guardiões',32,56,[{star:6,combo:4},{pop:76,combo:4},{pop:86,star:8}],
      'Faça quatro jogadas seguidas com três ou mais peças. Inclua explosões para resgatar os guardiões.',
      'B.022.D 11002D3 2301223 2CA1110 0003320 13212C1 33210A3'),
    // Polo de Cristal
    level(13,'Primeiro degelo',31,55,[{ice:6},{pop:76,ice:7},{pop:84,blue:16}],
      'Estoure os monstrinhos cobertos de gelo. Uma explosão também quebra o gelo.',
      '..a00.. .30ab2. 13311c2 2120112 2c331d3 1203002 0112b20'),
    level(14,'Lago azul',33,56,[{ice:7,blue:10},{pop:76,blue:14},{pop:86,ice:8}],
      'Quebre os gelos e procure os azuis. Troque peças congeladas de lugar para reunir os grupos.',
      'a0...0a 10.23c2 3b5a233 2c11d20 3032210 0a11313 210303b'),
    level(15,'Ponte de vidro',28,56,[{group:9,swap:1},{pop:78,swaphit:2},{pop:86,group:7}],
      'Toque no amarelo de cima da segunda coluna. Arraste o Mauzão para a esquerda e junte nove azuis.',
      '.11.20. 0103231 1100031 0031200 0011310 3123302 1302122'),
    level(16,'Frio na barriga',34,57,[{star:4,ice:5},{pop:78,ice:7},{pop:87,star:7}],
      'Com um Mauzão, você pode quebrar o gelo e resgatar monstrinhos na mesma jogada.',
      '3.2.3.1 310c2C1 11a2232 D03b033 023B11a 31c0522 0A2313D'),
    level(17,'Fissura',32,56,[{make:2,ice:8},{pop:80,make:2},{pop:88,ice:9}],
      'Crie dois Mauzões nas colunas de gelo. Escolha onde tocar em cada grupo.',
      '0..11.3 00cb1b3 a023233 1d13212 3b1a023 22c213d 230011a'),
    level(18,'Avalanche',33,58,[{chain:2,ice:10},{pop:81,ice:8},{pop:90,bombs:3}],
      'Os dois Mauzões já estão alinhados. Quebre o gelo das pontas antes que a pilha suba.',
      '.03b0.2 c333112 2b11233 50a3d52 013c230 3c2a0d1 1a031b0 0d21032'),
    // Vulcão Estelar
    level(19,'Pavio duplo',31,56,[{make:2,bombs:3},{pop:80,bombs:3},{pop:90,make:3}],
      'Você já começa com um Mauzão. Crie mais dois e faça os três explodirem.',
      '3..22.1 1203011 0110022 1211223 2333351 3310203 1003102'),
    level(20,'Três vulcões',33,59,[{chain:3},{pop:80,score:1450},{pop:92,bombs:3}],
      'Alinhe três Mauzões. O do meio pode ligar uma linha a uma coluna.',
      '..0.2.. 2310031 1121233 3003512 1512201 3320110 2130252'),
    level(21,'Lava rosa',32,55,[{pink:12,score:850},{pop:82,pink:18},{pop:92,group:7}],
      'Procure um grupo grande antes de detonar. Quanto maior o grupo, mais pontos você ganha.',
      '1.3.1.2 2302012 2032231 1202332 2111300 0212053 3023122 1002211'),
    level(22,'Faísca presa',36,62,[{star:7,bombs:3},{pop:82,star:8},{pop:94,bombs:3}],
      'Alinhe os Mauzões com as estrelas. Uma troca pode valer vários resgates.',
      'B.0.C.3 130220D 5021023 1133321 0A1D013 2302151 2C50230 103302B'),
    level(23,'Pulso de fogo',34,57,[{combo:5,make:3},{pop:84,combo:4},{pop:94,score:1700}],
      'Crie três Mauzões e emende cinco jogadas de três ou mais peças. As explosões também contam!',
      '2.332.1 0031220 0011210 3011102 2230331 1320233 3022230 1100322'),
    level(24,'Erupção',37,64,[{chain:3,ice:9},{pop:84,bombs:3},{pop:96,ice:10}],
      'Faça três Mauzões explodirem em cadeia. Abra espaço nas colunas altas e quebre o gelo restante.',
      'c.132.1 21a1b03 035231a 3d13052 1022321 352ac10 0a3d0c3 1203112'),
    // Mar de Neon
    level(25,'Violeta',37,61,[{purple:12,group:7},{pop:84,purple:12},{pop:94,sweep:2}],
      'Os roxos estão espalhados. Aproxime dois grupos com uma troca para formar um grupo grande.',
      '.44.4.. 4030401 4144433 2140412 4413123 3142431 2100244'),
    level(26,'Farol distante',41,67,[{star:7,purple:9},{pop:86,star:8},{pop:94,purple:14}],
      'Nesta primeira onda, os roxos só aparecem no tabuleiro inicial. Aproveite-os para resgatar as estrelas.',
      '4.31..E 21A1334 3E11240 14D052C 4322410 E214D03 2301043 031422B'),
    level(27,'Duas marés',44,68,[{blue:12,green:12},{pop:86,blue:14},{pop:96,green:15}],
      'Alterne entre verdes e azuis. Os dois grupos podem crescer quando as peças intermediárias caem.',
      '.01.34. 3013231 4403103 2030233 1203420 2300430 3011321 2032001'),
    level(28,'Recife gelado',43,70,[{ice:11,combo:4},{pop:88,ice:9},{pop:96,combo:4}],
      'Faça quatro jogadas seguidas de três ou mais peças. Use os Mauzões para quebrar o gelo mais distante.',
      '.b42.3. 21c314a 30d0e42 0d5011b 3412c22 44313d0 20c4a13 b223043'),
    level(29,'Correnteza',39,65,[{bombs:4,score:1050},{pop:88,make:2},{pop:98,score:1600}],
      'Alinhe os Mauzões para ganhar pontos extras. Cada explosão da cadeia conta para a meta.',
      '2.13.03 3051242 0421310 0434335 1102311 5234411 2302040 4023112'),
    level(30,'Abismo de luz',43,71,[{star:8,ice:8},{pop:90,star:9},{pop:100,ice:10}],
      'Arraste o Mauzão até uma linha com muitas estrelas e blocos de gelo. Depois, toque nele.',
      'D.10.2A 10e3bC0 0d451c2 2A1d003 4c210B4 3D45321 ac10A24 12032Eb'),
    // Coroa Solar
    level(31,'Chama dourada',42,67,[{yellow:13,group:9},{pop:90,yellow:15},{pop:100,group:7}],
      'Estoure o trio verde do meio. Na primeira coluna, arraste o amarelo de cima para baixo para juntar nove.',
      '.21.11. 1014221 0111032 2431350 1133201 0242102 3011113 3420423'),
    level(32,'Constelação',43,67,[{star:9,make:3},{pop:92,make:2},{pop:100,star:9}],
      'Crie três Mauzões. Antes de tocar em cada grupo, veja quais estrelas a explosão vai alcançar.',
      'B.2.0.D 1C2200A 4432103 2A1D410 02331C2 3B21112 3302431 12E110D'),
    level(33,'Círculo de luz',41,71,[{chain:4,swap:2},{pop:92,swaphit:3},{pop:102,bombs:3}],
      'Faça duas trocas para ligar os quatro Mauzões. Procure o cruzamento que alcança as duas laterais.',
      '3.22.30 1204123 2431041 5125324 3040152 0412031 1153420 2030112'),
    level(34,'Eclipse azul',43,68,[{ice:12,score:1150},{pop:94,ice:10},{pop:102,blue:17}],
      'Quebre o gelo e ganhe pontos com grupos grandes. Mauzões que explodem em cadeia dão bônus.',
      'a.01.3b 12a31e1 3d20104 3152c20 402a1a3 3c125d1 11b20c4 a0d3312'),
    level(35,'Estrela cadente',46,72,[{combo:5,star:10},{pop:94,star:9},{pop:104,combo:5}],
      'Resgate os marcados e faça cinco jogadas seguidas com três ou mais peças. Trocas sem estouro quebram o combo.',
      'C.0A.1D 21D3021 4421B20 1532413 A1B0312 43C15D0 0124403 A322410'),
    level(36,'Coroa do Sol',48,72,[{chain:4,star:11},{pop:96,bombs:3},{pop:108,star:11}],
      'Faça quatro Mauzões explodirem em cadeia e resgate os últimos guardiões para enfrentar o chefão.',
      'B.C2.1D 2A04132 30D1E03 51C504B 1D03152 2411301 30531C2 00241D0')
  ];
  // Antes da versão 25 o jogo não registrava os limites de cada tentativa.
  // Uma partida já começada mantém as metas de estrelas e o bônus da versão 24.
  const previousLimits=[
    [34,58],[35,60],[35,62],[36,63],[37,64],[38,66],
    [34,60],[34,60],[35,60],[35,62],[36,63],[37,64],
    [36,62],[37,63],[37,63],[38,64],[38,65],[39,66],
    [38,63],[38,63],[39,64],[39,65],[40,66],[40,67],
    [43,69],[44,70],[44,70],[45,71],[45,72],[46,73],
    [46,71],[47,72],[47,72],[48,73],[48,74],[49,75]
  ];
  function forRun(d,saved){
    if(typeof d?.id!=='number')return d;
    const current=list[d.id-1];
    if(!current||current.seed!==d.seed)return d;
    if(!saved||saved.balance===25)return current;
    const [gold,moves]=previousLimits[d.id-1];
    return {...current,balance:24,gold,moves,silver:Math.floor((gold+moves)/2)};
  }
  const pairs=[
    level('u1','Eclipse',23,40,[{eclipse:1},{pop:64,green:14},{pop:72,sweep:1}],
      'Arraste a coroa azul até a rosa. Juntas, elas limpam as duas cores de uma vez!',
      '.00.22. 0013322 0113222 03KM122 0031132 3011312 1331133',1),
    level('u2','Cometa',25,43,[{cometa:1},{pop:62,ice:6},{pop:76,bombs:2}],
      'Arraste a coroa amarela até o Mauzão. A coroa limpa os amarelos e o Mauzão explode em cruz!',
      '0.333.0 0011122 1032312 32L5302 0310113 2322301 3230113',3),
    level('u3','Supernova',26,47,[{supernova:1},{pop:52,star:5},{pop:64,combo:3}],
      'Troque os dois Mauzões vizinhos para atingir linhas, colunas e diagonais de uma só vez!',
      '2..4..2 2403042 4431334 1355021 3024203 1120211 3102031',6)
  ];
  const challenges=[
    level('e1','Sem deixar rastro',2,5,{clear:1},
      'Arraste um Mauzão até a base da coluna alta para limpar tudo de uma vez.',
      '...1... ...2... ...5... ...1... 0053233',1),
    level('e2','Onze em um',2,4,{group:11},
      'Troque o azul do meio por um rosa. Os dois grupos se unem e estouram na mesma jogada.',
      '13.2.31 0123210 2220222 1202312 3311011 0013113',2),
    level('e3','Ponto de fusão',5,7,{ice:8,star:4},
      'Encontre o melhor ponto para quebrar o gelo e resgatar os quatro marcados.',
      '..a.b.. 201C321 aA5c2b0 13B2033 1225cD3 c31d031',3),
    level('e4','Cinco trovões',3,5,{chain:5},
      'Faça os cinco Mauzões explodirem de uma vez. Ponha um no cruzamento da linha com a coluna.',
      '2315102 5031231 3102423 2115053 1032310 3140251 2341020',4),
    level('e5','Maré perfeita',5,7,{combo:5,score:850},
      'Faça cinco jogadas seguidas de três ou mais peças. Use os Mauzões para manter o combo.',
      '.00.43. 0001221 1241110 2301332 4333214 1222432 3321122',5),
    level('e6','Última órbita',7,9,{star:8,chain:3},
      'Monte uma cadeia tripla e salve os oito guardiões. Observe onde cada estrela vai cair.',
      '3.0E.1D 12D0431 1321C04 E125214 03B1351 35240A1 21C3410 1204032',6)
  ];
  // Tabuleiros exclusivos da missão diária. As cores e a orientação mudam
  // com a data local. O jogador pode repetir o mesmo desafio durante o dia.
  const pool=[
    level('p1','Aurora',4,8,{score:570,make:2},
      'Escolha onde criar os dois Mauzões. Se eles explodirem juntos, você ganha mais pontos.',
      '3.110.2 2221310 1213021 2333031 1011022 2300321 3312011',1),
    level('p2','Passeio lunar',4,8,{star:5,swap:1},
      'Troque dois vizinhos e resgate os cinco monstrinhos com estrela.',
      '.C1.31. 2210233 30B1210 015A000 2013213 D31032B',2),
    level('p3','Pico gelado',4,8,{ice:7},
      'Estoure os monstrinhos cobertos de gelo. Um Mauzão pode alcançar vários deles.',
      '0.2a2.2 113051d 31d0321 02b3220 a0311b0 00213c2 3232003',3),
    level('p4','Supernova',4,8,{chain:3},
      'Alinhe os três Mauzões. Tente ligar uma coluna a uma linha.',
      '.22.31. 1120532 2300122 5312312 3110330 0235113 1102311',4),
    level('p5','Onda sonora',5,9,{combo:5,make:2},
      'Crie dois Mauzões e estoure pelo menos três peças por jogada, cinco vezes seguidas.',
      '.3312.. 3322210 3100021 4420230 1320312 2231133 0151102',5),
    level('p6','Sol de inverno',5,9,{star:4,ice:4},
      'Posicione os Mauzões para atingir as estrelas e o gelo na mesma jogada.',
      'D...c.B 33a2012 233B122 05012A0 1c3a302 222531a 01D0023',6)
  ];
  function daily(date){
    const day=Math.floor(Date.parse(date+'T00:00:00Z')/86400000);
    const variant=((day%288)+288)%288;
    const base=pool[variant%pool.length];
    let code=Math.floor(variant/pool.length),mirror=code%2;
    const available=[0,1,2,3],map=[];
    code=Math.floor(code/2);
    while(available.length){
      const n=available.length;
      map.push(available.splice(code%n,1)[0]);code=Math.floor(code/n);
    }
    const rows=base.rows.map(row=>{
      const s=row.replace(/[0-3A-Da-d]/g,c=>{
        const offset=c<='3'?48:c<='D'?65:97;
        return String.fromCharCode(offset+map[c.charCodeAt(0)-offset]);
      });
      return mirror?[...s].reverse().join(''):s;
    });
    return {...base,rows,id:'d'+date};
  }
  return {list,pairs,challenges,daily,create,update,goals,stars,waveOf,forRun};
})();
if(typeof module!=='undefined')module.exports=Fases;
