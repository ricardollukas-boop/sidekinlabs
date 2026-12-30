/* Faro Fino: os moradores do parque. Cada personagem tem sua própria silhueta,
   pelagem e movimentos. As peças e os corpos usam a mesma cabeça articulada. */
const pups = ['Pingo','Mel','Pipoca','Lua','Cacau','Nina','Bento','Lola','Chico','Amora','Nino','Frida','Sol','Oliver','Kiwi','Tito','Neve','Bella'];
const breeds = ['Corgi','Beagle',tx('Dálmata','Dalmatian','Dálmata'),tx('Husky siberiano','Siberian Husky','Husky siberiano'),'Dachshund','Shih Tzu','Pug',tx('Poodle','Poodle','Caniche'),'Border collie',tx('Golden retriever','Golden Retriever','Golden retriever'),tx('Spitz alemão','Pomeranian','Pomerania'),tx('Buldogue francês','French Bulldog','Bulldog francés'),'Labrador',tx('Pastor australiano','Australian Shepherd','Pastor australiano'),'Chihuahua','Boston terrier',tx('Samoieda','Samoyed','Samoyedo'),'Cocker spaniel'];
const extraPups=[
 [9,['#dcb589','#a16b38','#6d4228','#edcea4','#775038','#493022','retriever','#60d2ca','#a37544']],
 [8,['#afbbd1','#737f9b','#3d4b68','#fffaf0','#c48a75','#34334a','tip','#e89a34','#8dc4dc']],
 [0,['#ffe4bb','#c88c53','#91582d','#ffedd0','#ed9d86','#6b3b24','corgi','#bd72d5','#aa7042']],
 [11,['#737586','#343449','#1e2131','#fffdf8','#e698a4','#262332','bat','#f1bc36','#a6674c']],
 [10,['#ffffff','#f2f6fc','#b7c9d8','#ffffff','#e4b2ba','#697b94','small','#48abd9','#775946']],
 [1,['#ffe2b0','#c97943','#98522d','#fff1d5','#86451e','#65351e','soft','#92c750','#ad7841']]
];
const dogTemplate=id=>id<12?id:extraPups[id-12][0];
const collarColors=['','#30bdaa','#f092bd','#438fd1','#bd84f4','#e8ad39'];
const selectedCollar=()=>typeof state!=='undefined'&&collarColors[state.collar||0]||'';
let ffSerial = 0;
function puppy(id,body=false){
  const original = Math.abs(Math.floor(+id||0))%pups.length;
  const k = dogTemplate(original);
  // Luz, pêlo, sombra, focinho, pavilhão, contorno, orelha, coleira, íris.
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
  const uid = 'ffDog'+(++ffSerial)+'-';
  const ref=n=>'url(#'+uid+n+')';
  const paint=(n,colors,linear=false)=>{
    const tag=linear?'linearGradient':'radialGradient';
    return '<'+tag+' id="'+uid+n+'" '+(linear?'x1="0" y1="0" x2="0.14" y2="1"':'cx=".42" cy=".24" r=".79"')+'>'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</'+tag+'>';
  };
  const g=(parts,cls='',xf='')=>'<g'+(cls?' class="ff-'+cls+'"':'')+(xf?' transform="'+xf+'"':'')+'>'+parts+'</g>';
  const both=(s)=>s+g(s,'','translate(132 0) scale(-1 1)');
  const fill=(color,stroke,sw,op)=>' fill="'+color+'"'+(stroke?' stroke="'+stroke+'" stroke-width="'+sw+'"':'')+(op<1?' opacity="'+op+'"':'');
  const p=(d,color,stroke='',sw=3,op=1)=>'<path d="'+d+'"'+fill(color,stroke,sw,op)+'/>';
  const line=(d,color,sw=2,op=1)=>p(d,'none',color,sw,op);
  const oval=(x,y,rx,ry,c,op=1,edge='',sw=3)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'"'+fill(c,edge,sw,op)+'/>';
  const coat=ref('coat'),earColor=ref('ear'),muzzle=ref('bib'),pink=ref('pink');
  const open=['point','corgi','bat','small','tip'].includes(shape);
  const down=['soft','drop','long','silk','curly','retriever'].includes(shape);
  const curly=k===7, pug=k===6, floof=k===10, silky=k===5, short=pug||k===11;
  const lightPatch=k===3||k===8||k===4||pug;
  const eyeInk='#2c1926';
  const chin = floof?113 : short?105:107;
  const outline=curly ?
    'M66 16C77 9 88 13 91 20Q108 16 111 33Q126 41 117 55Q126 69 115 76Q119 92 103 94Q101 107 86 104Q69 116 53 107Q38 111 31 99Q15 100 15 85Q4 75 14 63Q2 46 18 39Q14 26 31 25Q33 10 51 17Q59 8 66 16Z'
    : floof||k===3||k===8?
    'M65 20Q76 23 82 17L81 24C101 25 113 43 112 57L121 53Q121 67 115 73L123 74Q120 85 109 89L113 94Q101 102 93 100Q88 109 75 107L69 '+chin+'L57 107Q46 110 38 101Q26 102 19 94L23 89Q12 85 9 74L17 73Q11 67 11 53L20 57Q19 35 44 25L43 20Q51 23 56 21L54 16Z'
    : silky?'M65 19Q102 17 110 49L119 71L114 69Q119 89 108 95L109 100Q104 100 99 97Q91 108 80 105Q65 116 51 105Q41 110 33 98L26 101L26 95Q14 92 17 70L13 72Q18 60 20 49Q28 17 65 19Z'
    : short?'M66 21C106 18 114 38 114 62Q122 84 107 97C96 107 83 102 78 105Q66 110 54 105C47 103 32 108 21 93Q12 80 18 61C16 36 28 18 66 21Z'
    : k===4?'M66 22C93 22 105 37 107 56Q111 81 94 94L82 104Q66 113 48 103L34 93Q20 83 25 55Q28 23 66 22Z'
    :'M66 21C89 21 109 34 111 61C121 80 108 99 86 104Q66 110 46 104C24 99 11 80 21 61C23 34 43 21 66 21Z';
  const defs='<defs>'+paint('coat',[hi,fur,fur,shade])+
    paint('bib',[bib,bib,pug?'#3c2625':k===4?'#cb7843':curly?'#efaa6a':'#f4d6ac'])+
    paint('ear',open?[hi,fur,shade]:[k===2?'#706880':k===9?'#ffcc59':k===7?'#f7ac66':pug?'#735548':'#c97e44',ear,ink])+
    paint('inner',[ear,ear,shade],true)+paint('eye',['#756574','#271a28','#12111d'])+paint('iris',['#211427',iris],true)+
    paint('nose',['#614657','#281b2a','#180f1e'])+paint('pink',['#d94167','#ff7583','#ffb2a6'],true)+
    (body?paint('gold',['#fff8b6','#ffd443','#d77919'])+paint('collar',[collar,collar,collar,ink],true):'')+
    '<clipPath id="'+uid+'clip"><path d="'+outline+'"/></clipPath></defs>';
  function earArt(){
    let d='',inner='',edge='';
    switch(shape){
    case'corgi':
      d='M13 59C5 35 3 6 19 6Q33 5 55 37L24 65Z';
      inner='M19 53Q7 12 20 14Q30 17 46 41L32 55Z';
      edge='M18 52Q28 36 38 35Q23 28 18 32Z'; break;
    case'point':case'small':
      d='M13 61Q10 35 18 11Q21 2 30 11L56 39L29 63Z';
      inner='M19 51Q19 26 24 17L44 42Z';
      edge='M18 46L31 37L23 37L23 30L35 34L26 26L47 35L42 49Z';break;
    case'bat':
      d='M15 62C-2 33 8 1 24 5C39 6 44 28 45 41Z';
      inner='M19 52C10 34 12 10 23 13Q38 15 35 43Z';
      edge='M18 48Q19 39 26 36L22 29Q35 35 35 47Z';break;
    case'tip':
      d='M16 62L10 32Q4 10 19 11L34 11Q43 12 49 39Z';
      inner='M18 44L17 20L30 20L39 37Z';
      edge='M18 12L34 13Q26 40 10 38Q1 36 6 26Z';break;
    case'fold':d='M45 29Q27 12 14 26C5 34 6 48 16 58Q29 55 45 29Z';break;
    case'curly':d='M28 40Q16 27 12 43Q1 47 9 59Q0 70 9 76Q5 89 18 88Q28 96 32 84Q41 80 33 65Q40 53 31 51Z';break;
    case'silk':d='M44 30Q22 17 14 44L9 73L6 91L17 84L16 97Q39 93 40 71Z';break;
    case'long':d='M44 30C21 21 10 31 9 54L7 83C5 106 32 108 37 89L41 47Z';break;
    case'retriever':d='M45 29Q23 17 15 34Q9 45 5 61L9 60L6 73L11 71Q9 90 27 88L43 60Z';break;
    default:d=k===2?'M45 31Q31 17 19 31L6 51Q1 60 10 66L24 75Q37 74 45 31Z':'M44 32C19 14 9 41 6 69Q4 89 23 88Q39 86 44 32Z';
    }
    const details=open?p(inner,ref('inner'),ink,1.8,.91)+p(edge,k===8?coat:fur,k===8?ink:'',2)
      : line(pug?'M14 43Q13 28 27 27':curly?'M13 52Q12 43 21 43Q21 33 30 38':'M15 59Q16 37 28 34','#ffe6b7',3,.38)+
      (silky||k===4?line('M14 76Q16 53 27 42M22 83L25 71',ink,2,.55):'');
    const art=p(d,earColor,ink,4.1)+details;
    const earClass=open?'ear-up':'ear-down';
    const ears = g(art,'leftEar ff-'+earClass)+g(g(art,'rightEar ff-'+earClass),'','translate(132 0) scale(-1 1)');
    return shape==='small'?g(ears,'','translate(11 7) scale(.84 .86)'):ears;
  }
  const spots=()=>{
    const stripe=p('M52 19Q64 28 59 45Q58 62 41 73L89 73Q75 65 73 49Q70 28 82 19Z',bib);
    const under=p('M5 69Q25 62 40 69T66 64Q78 77 92 69T128 69L132 118H2Z',muzzle);
    switch(k){
      case 0:return stripe+under;
      case 1:return stripe+under+both(p('M23 31L36 27Q20 51 24 62L9 57Z',ear));
      case 2:return p('M27 46Q42 29 53 45Q63 66 42 74Q18 74 27 46Z',ear)+oval(79,32,10,7,ear)+oval(98,39,3,3,ear)+oval(24,87,10,8,ear)+oval(97,93,8,5,ear)+oval(48,31,3,3,ear);
      case 3:return both(p('M9 73Q19 72 27 64C18 43 32 35 43 40L60 55L66 47V117H8Z',bib)+p('M19 51Q41 31 60 55Q36 40 26 58Z','#98a7ca'));
      case 4:return both(p('M13 68Q26 79 43 67Q52 61 65 69L71 105H10Z',muzzle));
      case 5:return both(p('M11 21L51 12Q57 23 47 35T53 62Q42 79 22 76L11 93Z',ref('ear')))+under;
      case 6:return both(p('M17 70Q20 38 43 43Q55 44 65 54L72 52L73 100Q46 106 36 86Q22 83 17 70Z',muzzle))+line('M41 35Q55 29 66 39Q76 29 91 35M56 44Q66 37 76 44',shade,2.5);
      case 7:return both(line('M25 37Q22 26 35 29Q34 17 49 22M42 35Q49 27 56 35','#fff2c2',3.4,.61)+p('M8 75Q13 89 27 85Q27 94 42 99L40 115H5Z',shade));
      case 8:return stripe+under+both(p('M9 73L18 64L19 71L35 70L22 78L8 82Z',bib));
      case 9:return under+line('M42 34Q52 28 64 29',hi,4,.79);
      case 10:return both(p('M9 55L24 66L26 61L38 69L45 66L60 79L76 74V115H6Z',bib)+p('M20 76L23 71L31 77L25 76L31 83Z','#f2d5ad'));
      default:return stripe+both(p('M0 67Q22 37 48 45T62 76L43 84L4 78Z',shade))+under;
    }
  };
  const blush=both(oval(31,75,7.9,3.9,'#fd6565',k===4?.5:.42)+line('M27 74l-1 2M31 73l-2 3','#ffd5c6',1.45,.68));
  const face=p(outline,coat,ink,5)+'<g clip-path="'+ref('clip')+'">'+spots()+line('M22 90Q65 117 108 90',ink,6,.075)+line('M22 34Q59 8 110 34','#fff',11,.14)+blush+'</g>'+line(outline,ink,3.5);
  function eye(x,right){
    const glow = lightPatch||k===2&&!right||silky||k===11;
    const brow=glow?(k===4?'#ffb466':pug?'#d5a374':bib):k===10||k===2?ink:shade;
    const browmark = line(k===3?'M-6 -17Q0 -17 6 -14': k===4||k===8?'M-5 -15Q0 -19 5 -17': 'M-5 -15Q0 -18 5 -16',brow,k===4?5.8:3.6,glow?.89:.57);
    const soft=silky||pug||k===11?11.2:10.5;
    const orb=oval(0,1,soft+1.5,13.5,'#fff6e3',glow?.93:.76)+oval(0,0,soft+1,12,ref('eye'),1,eyeInk,1.6)+
      oval(0,1,soft-1,10,ref('iris'))+oval(0,-.8,soft-2.1,k===3?7.9:9.1,'#1c1220')+
      oval(-3.4,-4.5,3.75,3.9,'#fff')+oval(4.6,2,1.8,1.85,'#fff')+oval(-1.8,7.6,2,.95,'#fff1d0',.45);
    const closed=line('M-9 2Q0 -11 9 2',glow?'#fff9ed':'#fff6dc',8,.85)+line('M-9 2Q0 -11 9 2',eyeInk,5.1);
    return g(g(browmark,'brow',right?'scale(-1 1)':'')+g(g(orb,'gaze'),'eye')+g(closed,'squint'),'','translate('+x+' '+(short?60:59)+')');
  }
  const eyeX=short?41:curly?45:silky?42:k===4?46:43;
  const eyePair=eye(eyeX,false)+eye(132-eyeX,true);
  const mouthY=short?67:71;
  function muzzleArt(){
    const cheeks=both(oval(55,79,15,11,ink,.12)+oval(55,77,15,11,muzzle));
    const baseMouth=p('M54 81Q55 100 66 100Q77 100 78 81Q70 86 66 80Q62 87 54 81Z','#56213a',eyeInk,2.3);
    const freckles=both(oval(47,78,1.5,1.5,ink,.3)+oval(51,81,1.2,1.2,ink,.37)+oval(52,76,1.65,1.65,ink,.29));
    const tongue=g(p('M57 88Q66 84 75 88C77 105 55 105 57 88Z',pink,'#5f2531',2.2)+line('M66 88v5','#ca3753',2.2)+line('M60.7 92q.1 4 3.8 4.8','#ffd3be',1.65,.8),'tongue');
    const lips=line('M51 81Q56 89 66 81Q76 89 81 81M66 82V76',eyeInk,3.4);
    const nose=g(p('M55 70C55 63 77 63 77 70Q76 76 66 79Q56 76 55 70',ref('nose'),eyeInk,2.2)+
      oval(61,73,2.4,1.55,'#130b18')+oval(71,73,2.4,1.55,'#130b18')+oval(63,68.5,4.4,1.7,'#fff',.68)+oval(70,68.5,1.5,1,'#fff',.38),'nose');
    const snout=cheeks+freckles+baseMouth+tongue+lips+nose;
    const sculpted = k===4 ? g(snout,'','translate(6.6 0) scale(.9 1.02)'): short? g(snout,'','translate(-4.62 0) scale(1.07 1)'):snout;
    return g(g(sculpted,'snout'),'','translate(0 '+(mouthY-71)+')');
  }
  function topknot(){
    const bow=both(p('M63 21Q44 4 41 17Q37 34 63 25Z','#ef5379','#8b263e',2.6)+p('M60 23Q49 18 49 21Q47 26 60 23Z','#ad2151')+line('M46 17Q46 14 52 16','#ffcfd9',2));
    return g(p('M50 24Q38 11 54 14L49 9Q70 -2 78 11L82 9Q85 18 79 24Z',coat,ink,3.3)+bow+oval(66,22,8,7,'#fff0c5',1,'#882444',2.9)+oval(66,22,4,3.7,'#ff8057'),'tuft');
  }
  const tuft = k===0||k===1||k===4||k===9?p('M50 23Q59 14 69 19L67 14Q79 16 82 24',k<2?bib:fur,ink,3.4)+line('M62 21Q69 20 74 23',k<2?'#fff':hi,2):'';
  const earPair=earArt(), frontEars=!(down||open)||curly;
  const head=(frontEars?'':earPair)+face+(frontEars?earPair:'')+tuft+(silky?topknot():'')+eyePair+muzzleArt();
  // The sitting pose uses a second, independently pivoted skeleton.
  function seated(){
    const shadows=oval(68,171,59,8,'#213626',.21)+oval(65,170,42,5,'#281d29',.18);
    const tailPath=curly?'M91 143C111 153 122 139 126 121Q131 108 141 117C144 160 117 174 89 157Z':
      floof||pug?'M89 143C116 154 134 143 123 131C116 125 115 137 120 137Q111 140 108 134Q105 116 119 113C138 109 147 133 138 149Q122 174 89 159Z':
      'M89 143C112 150 124 133 127 121L127 108Q144 114 141 138L144 134C143 154 117 169 89 158Z';
    const tail=g(p(tailPath,coat,ink,3.6)+
      (curly?oval(132,116,13,14,coat,1,ink,3):floof||pug?'':p('M123 133L131 136L130 131L139 136Q143 122 129 112L128 122Z',bib)),'tail');
    const haunches=both(oval(34,147,19,20,coat,1,ink,3.4)+oval(29,161,16,9,muzzle,1,ink,3.5)+
      line('M20 166Q19 162 22 159M27 168Q25 163 28 160',ink,2,.48));
    const trunk=p('M39 83C20 115 16 166 62 166C111 167 114 120 93 83Z',coat,ink,3.8)+
      p('M38 99Q36 119 49 131L44 130Q52 150 66 153Q80 148 88 130L83 131Q96 122 94 98Z',muzzle)+
      (k===2?oval(31,132,6,8,ear)+oval(26,143,3,3,ear)+oval(92,122,7,6,ear):'');
    const frontFoot=g(p('M36 127Q30 135 36 157Q46 165 60 157L59 139',coat,ink,3)+
      p('M36 155C21 167 37 176 54 172C63 171 67 162 58 156Q48 150 36 155Z',muzzle,ink,3.4)+
      line('M42 171Q40 166 43 163M51 171Q49 165 51 163',ink,2.4,.52)+
      line('M37 137L39 146',hi,3.5,.75),'foot');
    const feet=g(frontFoot,'hiPaw')+g(frontFoot,'','translate(132 0) scale(-1 1)');
    const collarBand=p('M31 92Q66 102 101 92L100 111Q66 125 32 111Z',ref('collar'),ink,3.2)+
      line('M39 106Q64 114 93 106','#fff',1.7,.48);
    const tag=g(oval(66,112,4,6,'#ffbf47',1,ink,2)+oval(66,123,10.3,10.3,ref('gold'),1,'#78411e',2.5)+oval(66,123,7.5,7.5,'#ffd63a',.9,'#fff4ab',1.4)+
      p('M66 128C52 117 65 117 66 121C69 117 79 117 66 128Z','#b36027'),'medal');
    return shadows+tail+haunches+g(trunk,'breath')+feet+collarBand+tag;
  }
  const skeleton=g(head,'head');
  const scene=body?g(seated()+skeleton,'','translate(7 3)'):skeleton;
  const layer='<g stroke-linecap="round" stroke-linejoin="round" style="--ff-phase:-'+((k*31+9)%51/10).toFixed(1)+'s;--ff-tempo:'+(4.1+(k*7%13)/10).toFixed(1)+'s">'+scene+'</g>';
  return svg(body?'0 0 164 190':'0 0 132 122',defs+layer,'pup p'+k+(body?' ff-body':' ff-face'));
}
