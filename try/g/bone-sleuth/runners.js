/* Faro Fino • quadrúpedes do parque. Tamanho lógico 196 × 140.
   Os quadris, os joelhos, os cotovelos e os pés têm pivôs locais próprios. */
let ffrSerial=0;
function runnerSVG(id){
  const original=Math.abs(Math.trunc(+id||0))%pups.length,k=dogTemplate(original);
  let [hi,fur,shade,bib,ear,ink,shape,collar,iris]=extraPups[original-12]?.[1]||[
    ['#ffe089','#ff9e33','#d6651f','#fff9e9','#fa8067','#6d371f','corgi','#25bfbb','#c88341'],
    ['#ffe59e','#e89a41','#ae5825','#fffbea','#8a3f26','#5a2a1c','soft','#ef5259','#a96234'],
    ['#ffffff','#fff8e9','#d1c0b5','#fffef6','#302f42','#332a3d','drop','#4e95fa','#bc7850'],
    ['#9daaca','#59698c','#354463','#fffdf3','#ed938a','#202947','point','#ee4254','#52dbff'],
    ['#a76543','#703320','#4a271f','#efa45f','#51251d','#411f1b','long','#7ec955','#ce8045'],
    ['#fffefa','#fff0d8','#dfbb8c','#fffdf2','#905234','#623525','silk','#ed5081','#b47351'],
    ['#fee9c4','#efcb90','#c18b59','#684537','#3c2b27','#442925','fold','#51bdc6','#e3a564'],
    ['#ffdeab','#f49e65','#cc663d','#ffdcaf','#d26b44','#78391e','curly','#bc59d5','#b78044'],
    ['#514c6d','#343455','#20213e','#fffdf3','#b76e69','#171b35','tip','#ef7854','#71b1b9'],
    ['#fff2b5','#ffce64','#e08928','#fff2bd','#df8d29','#82401e','retriever','#3989dc','#ab573b'],
    ['#fffefa','#fff8e8','#e6c9a4','#fffefa','#f49a95','#976243','small','#c974be','#ac6846'],
    ['#a1a0b7','#6e677f','#464458','#fff9e4','#f39a98','#302940','bat','#f07986','#c3d36f']
  ][k];
  if(selectedCollar())collar=selectedCollar();
  const uid='ffrD'+(++ffrSerial)+'-',url=n=>'url(#'+uid+n+')';
  const fill=(c,b='',w=2.8,a=1)=>' fill="'+c+'"'+(b?' stroke="'+b+'" stroke-width="'+w+'"':'')+(a===1?'':' opacity="'+a+'"');
  const path=(d,c,b='',w=2.8,a=1)=>'<path d="'+d+'"'+fill(c,b,w,a)+'/>';
  const line=(d,c,w=2,a=1)=>path(d,'none',c,w,a);
  const e=(x,y,rx,ry,c,b='',w=2.7,a=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'"'+fill(c,b,w,a)+'/>';
  const g=(c,s)=>'<g class="ffr-'+c+'">'+s+'</g>';
  const at=(x,y,s)=>'<g transform="translate('+x+' '+y+')">'+s+'</g>';
  const pivot=(cls,x,y,s)=>at(x,y,g(cls,at(-x,-y,s)));
  const gradient=(n,c,vertical=false)=>{
    const tag=vertical?'linearGradient':'radialGradient';
    return '<'+tag+' id="'+uid+n+'" '+(vertical?'x1=".4" y1="0" x2=".6" y2="1"':'cx=".59" cy=".2" r=".86"')+'>'+c.map((v,i)=>'<stop offset="'+i/(c.length-1)+'" stop-color="'+v+'"/>').join('')+'</'+tag+'>';
  };
  const pug=k===6,flat=pug||k===11,down=[1,2,4,5,6,7,9].includes(k),fluffy=[3,8,10].includes(k);
  const coat=url('coat'),white=url('bib'),earFill=url('ear'),dark='#26172a';
  const headD=k===7?'M108 65Q95 58 102 43Q93 31 112 26Q108 13 126 15Q136 4 150 15Q167 10 169 24Q185 27 178 44L178 56Q174 79 145 80Q126 87 121 76Q104 79 108 65Z':
    fluffy?'M103 48Q100 22 127 20L124 14L137 17L143 11L147 18Q171 22 174 51L181 61L160 78L146 83L139 80L127 85L127 80L114 79L115 74Q100 71 96 59L103 60L95 46Z':
    flat?'M104 46Q103 19 137 18Q171 14 176 37L178 57Q182 89 133 79Q100 76 104 46Z':
    k===5?'M103 54Q99 19 136 20Q172 13 175 47L181 58Q184 68 174 76L175 79L165 78Q151 87 139 81Q126 85 118 78L107 81L109 74L100 76Z':
    k===4?'M103 43C105 19 145 12 162 32Q169 41 170 50L184 56Q178 81 141 78Q105 76 103 43Z':
    'M101 48C103 10 165 8 173 48L180 57Q183 71 163 79C117 88 101 70 101 48Z';
  const rump = k===4?51:flat?67:60;
  const backD='M'+(rump-17)+' 84C'+(rump-17)+' 64 '+(rump-4)+' '+(k===4?70:58)+' 79 '+(k===4?69:62)+'Q105 65 111 51L134 68Q145 102 119 107C96 115 89 102 69 105Q'+(rump-18)+' 111 '+(rump-17)+' 84Z';
  const defs='<defs>'+gradient('coat',[hi,fur,fur,shade])+gradient('bib',[bib,bib,pug?'#51332e':k===4?'#c97539':'#ecc898'])+
    gradient('ear',down?[k===2?'#625c79':k===9?'#ffd15c':pug?'#705343':'#cd7d43',ear,ink]:[hi,fur,shade])+
    gradient('eye',['#241827',iris],true)+gradient('nose',['#74556d','#221722','#170d18'])+gradient('tongue',['#c93653','#fb7082','#ffb7a1'],true)+
    gradient('gold',['#fff3b1','#ffcb42','#d27916'])+gradient('ball',['#f8ff86','#b6e424','#729f0b'])+
    '<clipPath id="'+uid+'face"><path d="'+headD+'"/></clipPath><clipPath id="'+uid+'back"><path d="'+backD+'"/></clipPath></defs>';
  const clipped=(n,s)=>'<g clip-path="'+url(n)+'">'+s+'</g>';
  function tail(){
    let a;
    if(k===6||k===10){
      a=path('M57 89C30 93 10 64 29 49C49 31 63 58 49 66Q43 70 40 63Q44 58 41 57C28 56 32 77 58 72Z',coat,ink,3.5)+line('M24 62Q26 45 42 47',hi,3,.6);
    }else if(k===7){
      a=path('M57 89Q29 89 21 60L28 55Q34 75 57 75Z',coat,ink,3.5)+path('M35 53Q42 42 28 39Q23 29 13 39Q2 39 5 52Q1 64 13 64Q18 73 29 65Q40 64 35 53Z',coat,ink,3.4)+line('M11 49Q10 42 18 44Q19 38 26 42',hi,2.8,.75);
    }else if(k===4||k===2){
      a=path('M60 87C33 83 18 73 13 49Q13 42 18 47Q28 68 58 73Z',coat,ink,3.5)+(k===2?path('M21 62L15 56L14 47L20 53L25 60Z',ear):'');
    }else if(k===11){
      a=path('M49 90Q31 88 33 69Q45 75 55 71Z',coat,ink);
    }else{
      a=path('M60 91Q34 94 22 81L20 83Q12 74 13 67L9 69Q5 50 15 39C18 61 36 72 58 71Z',coat,ink,3.4)+
        path('M13 44Q9 54 11 65L15 62L17 72L23 65L22 70L29 65Q18 58 13 44Z',bib)+line('M18 69Q24 81 38 84',shade,2.5,.66);
    }
    return at(rump-60,0,pivot('tail',53,79,a));
  }
  function leg(fore,far){
    const x=fore?115:rump,y=fore?83:85,C=far?shade:fur,P=far?shade:white;
    const raised=fore?'front':'back';
    const foot=path('M-6 -1L-6 6Q-7 13 0 13H10Q17 13 15 7Q14 3 6 3L5 -1',P,ink,3)+
      (!far?line('M6 12Q5 9 7 8M11 12Q10 9 12 8',ink,1.7,.66):'');
    const lower=path(fore?'M-7 1Q-6 9 -2 17Q4 21 10 17Q12 14 7 -2':'M-9 -5Q-11 3 -18 10Q-21 16 -16 18L-9 18Q-2 8 7 3L7 -2',C,ink,3.2);
    const upper=(far?'':e(-1,-1,fore?10:12,9,C))+path(fore?'M-9 -3Q-17 3 -14 16Q-11 25 0 21Q7 13 9 -2':'M-13 -7Q-19 11 2 22Q16 26 18 15Q19 2 9 -6',C,ink,3.1)+
      (!fore&&!far?line('M-9 -4Q-13 5 -5 11',hi,2.4,.66):'');
    const dx=fore?-7:10,dy=fore?17:16;
    const ankle=at(fore?4:-13,fore?16:15,g('ankle',foot));
    const knee=at(dx,dy,g('joint',lower+ankle));
    const leg=g(raised+' ffr-'+(far?'far':'near'),g('stance',g('stride',knee+upper)));
    return at(x+(far?8:0),y-(far?3:0),leg);
  }
  function torso(){
    let spots=path('M42 102Q91 88 103 86L118 54L151 62L137 115L42 111Z',white);
    if(k===1)spots+=path('M44 54Q58 95 89 82L102 57Z','#42293a');
    if(k===2)spots+=e(57,67,10,8,ear)+e(86,87,8,6,ear)+e(74,72,4,4,ear)+e(106,67,8,10,ear);
    if(k===3||k===8||k===10)spots+=path('M67 100L91 86L87 91L102 78L99 86L121 76V97Z',bib);
    const furShine=line('M54 69Q69 64 80 67','#fff',3.5,.3);
    const band=path('M99 59Q120 72 139 71L139 83Q116 86 93 66Z',collar,ink,3)+line('M99 65Q112 74 124 75','#fff',1.8,.58);
    const medal=pivot('medal',129,82,e(129,84,2.7,4,'#f7b531',ink,1.5)+e(129,91,6.8,7.5,url('gold'),'#77421e',2.2)+path('M129 95C119 86 128 88 129 90C132 87 137 87 129 95Z','#b46221'));
    return pivot('spine',87,87,path(backD,coat,ink,4.5)+clipped('back',spots+furShine)+line(backD,ink,3))+band+medal;
  }
  function ears(){
    if(!down){
      const far=k===11?'M136 34C129 2 174 -7 157 34Z':'M123 34Q136 11 150 7Q157 8 151 38Z';
      let outer,inner;
      if(k===11){
        outer='M105 41C83 13 107 -12 125 18L130 34Z';
        inner='M108 36Q88 9 110 12Q122 16 121 34Z';
      }else if(k===0){
        outer='M103 46Q81 11 98 7Q111 5 133 30Z';
        inner='M105 40Q86 5 104 15L125 31Z';
      }else{
        outer='M105 39L98 11Q98 4 107 8L134 26Z';
        inner='M109 33L106 14L124 25Z';
      }
      const panel=k===8?path('M119 17Q83 -2 93 28L100 40Q115 38 119 17Z',coat,ink,2.9):'';
      return [pivot('farEar',138,30,path(far,shade,ink,3.2)),pivot('point',119,35,path(outer,earFill,ink,3.4)+path(inner,ear,ink,1.8)+path('M105 39L117 30L114 35L127 31L118 40Z',fur)+panel)];
    }
    const E={
      soft:'M124 38Q119 24 103 29Q88 32 80 59C74 74 90 83 103 73Q119 58 124 38Z',
      long:'M127 36Q117 21 99 32Q82 38 79 70C79 95 100 92 109 76Q125 52 127 36Z',
      drop:'M126 36Q116 20 99 29L80 49Q72 60 88 68Q100 73 112 58Z',
      silk:'M127 35Q116 22 99 30L80 68L89 64L82 79L102 73L105 76Q121 62 127 35Z',
      fold:'M126 28Q108 13 98 26Q92 41 101 52Q113 44 126 28Z',
      curly:'M121 37Q114 21 102 32Q85 28 88 45Q71 46 79 61Q75 75 91 73Q101 85 112 70Q124 69 119 57Q130 44 121 37Z',
      retriever:'M125 37Q117 20 100 28Q88 32 78 54L85 54L79 65Q85 79 98 73Q113 72 125 37Z'
    };
    const gleam=line(pug?'M102 40Q99 24 111 25':k===7?'M85 55Q85 50 95 50Q91 37 104 39':'M91 50Q99 31 111 35','#ffe4bc',3.1,.44);
    return ['',pivot('flop',116,35,path(E[shape],earFill,ink,3.6)+gleam+(k===4||k===5?line('M91 67Q99 48 112 40',ink,2,.5):''))];
  }
  function mask(){
    const stripe=path('M137 12Q161 26 163 54L178 63L187 16Z',bib);
    const jaw=path('M100 60Q139 73 156 56L187 39L196 91H96Z',white);
    switch(k){
      case 0:case 1:return stripe+jaw;
      case 2:return jaw+e(147,46,15,17,ear)+e(125,27,7,6,ear)+e(120,71,6,8,ear)+e(164,32,2.5,3,ear);
      case 3:return jaw+path('M130 69Q132 21 160 38L170 44L185 25V73Z',bib)+path('M129 54Q139 21 160 38L165 44Q140 29 129 54','#b8c1df');
      case 4:return jaw;
      case 5:return jaw+path('M102 54L121 12Q168 26 151 38Q139 56 148 59L130 65Z',earFill);
      case 6:return path('M135 56Q142 23 168 39Q198 39 185 87H144Z',white)+line('M135 29Q145 22 154 31L165 28',shade,2.4);
      case 7:return jaw+line('M113 23Q119 12 132 20Q137 13 144 17',hi,3.5);
      case 8:return stripe+jaw+path('M132 70L109 62L119 70L101 69L114 78L132 79Z',bib);
      case 10:return jaw+path('M103 50L129 70L116 71L138 82L116 85L103 73Z',bib);
      case 11:return jaw+stripe+path('M130 49Q143 27 162 43L177 72L148 63Z',shade);
      default:return jaw;
    }
  }
  function expression(){
    const brow= line(k===3?'M143 30L155 33':'M142 32Q149 28 155 31',[2,4,6,8,11].includes(k)?k===4?bib:'#fff6e1':k===10?ink:shade,3.5,.84);
    const eye=pivot('eye',150,47,e(149,47,11.2,12.6,'#fff8e4')+e(151,47,9.8,10.7,url('eye'),dark,1.8)+e(152,45.7,7.7,k===3?7:8.7,'#19101d')+e(148,43,3.4,3.6,'#fff')+e(155,49.5,1.7,1.7,'#fff')+e(150,54,2.2,1,'#fff1d0','',0,.62));
    const blush=e(135,60,7.3,3.9,'#fb7372','',0,.58)+line('M132 59L130 61M136 59L134 61','#ffd1cd',1.5,.75);
    const mouth=path('M150 65Q159 83 177 69L174 60Z','#52203d',dark,2.7);
    const tongue=pivot('tongue',167,72,path('M161 71Q174 67 177 75C180 86 163 86 161 71',url('tongue'),'#68223c',2.2)+line('M168 72L171 77','#ca3052',1.8));
    const snout=path('M149 65Q154 58 166 55Q182 47 186 58Q187 70 170 70Q156 71 149 65',white,ink,2.7)+
      e(160,62,1.3,1.3,ink,'',0,.52)+e(165,65,1.2,1.2,ink,'',0,.44)+e(164,60,1.3,1.3,ink,'',0,.52)+line('M148 62Q151 69 160 69',dark,3.1);
    const nose=pivot('nose',182,54,path('M174 52C177 47 193 48 190 56Q187 63 181 62Q173 60 174 52Z',url('nose'),dark,2.2)+e(181,52,3.5,1.45,'#fff','',0,.78)+e(178.9,57,1.8,1.3,'#150b17'));
    const ball=g('ball',e(177,76,12.8,12.8,url('ball'),'#48562b',2.7)+line('M166 70Q177 72 175 88M179 64Q179 73 189 77','#ffffdf',2.2)+e(172,67.8,2.6,1.3,'white','',0,.55));
    return blush+brow+eye+at(flat?-4:0,flat?-1:0,mouth+tongue+snout+ball+nose);
  }
  function head(){
    const [far,near]=ears();
    const furTip=k===5?path('M130 26Q107 33 108 13Q113 8 126 15Q139 3 146 10Q151 22 130 26Z','#fb5981','#79234c',2.9)+e(128,20,6,6,'#ffca50','#a32e52',2.2):
      [0,1,4,9].includes(k)?path('M121 23Q127 14 133 17L130 13Q143 14 147 21',k<2?bib:fur,ink,3):'';
    return far+path(headD,coat,ink,4.4)+clipped('face',mask()+line('M114 32Q139 12 167 31','#fff',5,.18))+line(headD,ink,3.3)+furTip+near+expression();
  }
  const shadow=pivot('shadow',94,128,e(94,128,61,7,'#253239','',0,.19)+e(92,128,47,4,'#19251e','',0,.1));
  const neck=pivot('lean',114,68,pivot('look',114,68,head()));
  const rig=tail()+leg(false,true)+leg(true,true)+torso()+leg(false,false)+leg(true,false)+neck;
  const scene='<g stroke-linejoin="round" stroke-linecap="round" style="--ffr-shift:-'+((k*17)%41/10).toFixed(1)+'s">'+shadow+pivot('bank',87,116,pivot('posture',87,87,pivot('motion',87,87,rig)))+'</g>';
  return '<svg xmlns="http://www.w3.org/2000/svg" class="ffr-sprite ffr-'+shape+'" viewBox="0 0 196 140" aria-hidden="true" fill="none">'+defs+scene+'</svg>';
}
