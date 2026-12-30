/* Faro Fino • desenhos da área de cuidados. Os degradês pertencem à instância. */
let careArtSerial=0;
function careArt(type,cls=''){
 const prefix='ffCare'+(++careArtSerial)+'-';
 const ink='#243d54',brown='#824021',deep='#155368',white='#fff';
 let defs='',art='',size='64 64';
 function blend(id,colors,vertical=true){
  const tag=vertical?'linearGradient':'radialGradient';
  const angle=vertical?' x2="0" y2="1"':' cx=".35" cy=".2" r=".84"';
  defs+='<'+tag+' id="'+prefix+id+'"'+angle+'>'+colors.split(' ').map((c,i,a)=>'<stop offset="'+i/(a.length-1)+'" stop-color="#'+c+'"/>').join('')+'</'+tag+'>';
  return 'url(#'+prefix+id+')'
 }
 const edge=(c,w)=>c?' stroke="'+c+'" stroke-width="'+w+'"':'';
 const path=(d,f,c,w=3)=>'<path d="'+d+'" fill="'+f+'"'+edge(c,w)+'/>';
 const line=(d,c=white,w=2.6)=>path(d,'none',c,w);
 const dot=(x,y,r,f,c,w=2.4)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"'+edge(c,w)+'/>';
 const oval=(x,y,w,h,f,c,b=2.4)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+f+'"'+edge(c,b)+'/>';
 const group=(t,v)=>'<g transform="'+t+'">'+v+'</g>';
 const place=(x,y,s,v)=>group('translate('+x+' '+y+') scale('+s+')',v);
 const sparkle=(x,y,s)=>place(x,y,s,path('M0-8Q1-1 7 0Q1 1 0 8Q-1 1-7 0Q-1-1 0-8Z','#fff9aa','#c67710',1.65));
 const star=path('M0-13Q1-13 2-11L5-5 12-4Q15-3 12 0L7 4 8 11Q8 14 5 12L0 9-6 12Q-9 13-8 10L-7 4-12-1Q-14-4-11-4L-5-5-2-11Q-1-13 0-13Z','#ffcf41','#924524',2.4)+line('M-7-1L-3-2 0-7','#fff6a4',2.5);
 const paw=(c)=>path('M-11 6C-15 13-8 17-3 15Q0 14 3 15C9 17 15 13 11 6Q0-10-11 6Z',c)+
  [-1,1].map(dir=>group('scale('+dir+' 1)',group('rotate(28 12 -3)',oval(12,-3,3.4,4.6,c))+group('rotate(10 4.6 -9)',oval(4.6,-9,3.5,5,c)))).join('');
 const boneBadge=path('M-17-6C-18-16-35-13-28 0C-35 13-19 16-17 6H17C19 16 35 13 28 0C35-13 18-16 17-6Z','#ffe092',deep,2.8)+
  path('M-16-4Q-19-4-19-6C-21-14-32-8-26-2Q-24 0-26 2C-29 7-21 11-19 4Q-19 2-16 2H16Q19 2 19 4C21 11 29 7 26 2Q24 0 26-2C32-8 21-14 19-6Q19-4 16-4Z','#fffce6');
 function bubble(x,y,s){
  return place(x,y,s,dot(0,0,8,'#a7efff','#177ba6',2)+path('M-6 0Q-2 7 6 1Q3 8-3 6Q-6 4-6 0','#77cbef')+line('M-4-2Q-3-5 0-5',white,2.5)+dot(3,3,1.5,white))
 }
 switch(type){
  case 'care':
   art=path('M32 59Q1 42 3 22C5 4 23 1 32 14C42 0 60 6 61 22Q63 42 32 59Z',blend('pink','ffb5b8 ff627f ed3767 c52052',false),'#872647',3.5)+
    line('M10 19Q12 13 19 13M9 25v1',white,3.6)+line('M38 50Q48 43 52 36','#ff9c98',2.5)+
    place(32,33,1.04,paw('#c01f47'))+place(32,31,1.04,paw('#fffadd'));break;
  case 'missions':
   art=group('rotate(-7 29 32)',
    '<rect x="8" y="9" width="44" height="50" rx="7" fill="'+blend('board','58cdea 1881b4')+'" stroke="'+ink+'" stroke-width="3.5"/>'+
    '<rect x="13" y="14" width="34" height="39" rx="3" fill="#fff9e0" stroke="#23556c" stroke-width="2"/>'+
    path('M18 15V10Q18 7 24 8C24 1 36 1 36 8Q42 7 42 10V15Z',blend('clip','fff494 f8b831'),'#6c4023',2.7)+
    dot(30,8,2,'#96562b')+line('M32 25h9M32 36h6M19 46h14','#7d96a8',3.1)+
    line('M18 25l3 3 6-7M18 36l3 3 6-7','#109563',4))+
    group('translate(48 46) rotate(15) scale(1.07)',star);break;
  case 'food':
   art=oval(32,52,29,7,'#24515c35')+
    path('M10 24C11 14 53 14 54 24L61 46C64 60 0 60 3 46Z',blend('dish','a3ffe2 34d8bf 0eaaa9 07748a'),deep,3.4)+
    oval(32,24,22.3,7,'#0f6669',deep,2.7)+
    path('M11 23Q9 15 18 15Q17 9 25 10Q32 1 38 10Q45 9 46 16Q54 16 53 24Q42 34 11 23Z',blend('feed','ffc269 eb8540 a64524'),brown,3)+
    line('M13 19Q19 15 22 20M24 12Q32 13 30 21Q33 17 39 20Q39 14 45 15M21 26Q21 21 26 21M38 25Q42 20 48 24',brown,2.4)+
    line('M11 24Q30 33 53 24',deep,3.3)+line('M12 27Q32 35 52 27','#c1ffed',2.2)+
    line('M12 33l-2 7','#b1ffef',3.5)+place(32,43,.64,boneBadge);break;
  case 'bath':
   art=group('rotate(-26 31 36)',
    path('M6 29Q3 20 14 19H49Q60 19 57 30Q54 34 58 39V45Q58 53 49 53H14Q4 53 5 43L7 37Q9 32 6 29Z',blend('base','ffcc36 e58313'),brown,3.2)+
    path('M6 29Q3 18 15 18H49Q61 18 56 29Q53 34 57 39Q61 46 49 46H14Q2 46 7 37Q9 32 6 29Z',blend('gold','fff9ab ffda39 ffbb29',false),'#a75620',2.3)+
    line('M13 24h14','#fffbe1',3.8)+[ [14,36,2.7],[24,30,2.2],[32,40,2],[38,31,3.5],[49,38,2.2] ].map(([x,y,r])=>dot(x,y+1,r+1,'#ffeb76')+dot(x,y,r,'#db7a21')).join(''))+
    path('M11 31Q1 31 5 21Q7 17 12 18C11 4 31 4 30 17Q40 14 38 24Q36 30 27 27Q24 34 17 29Q15 33 11 31Z','#e3fdff','#287999',2.6)+
    line('M16 17q1-5 6-4',white,4)+bubble(41,9,.68)+bubble(50,47,1)+bubble(38,55,.48);break;
  case 'shower':
   art=path('M31 10Q44 6 48 18L53 28Q60 31 58 37Q55 42 48 38Q44 36 40 24Q37 19 29 21Z',blend('hose','d7c5ff a376e7 8157c8'),'#483168',3.5)+
    line('M40 14Q44 16 45 21M49 31l5 5','#f4cfff',2.7)+
    group('translate(24 21) rotate(36)',
     path('M-17 1C-16-20 15-20 17 1Z',blend('cap','f4dfff b484fb 8a52ce',false),'#432c64',3.2)+
     line('M-11-5q3-5 10-5',white,3)+
     oval(0,1,20,6,'#e3d6ff','#432c64',3.2)+
     [-12,-6,0,6,12].map(x=>dot(x,1,1.45,'#5d3b96')).join(''))+
    line('M10 25l-6 6M15 32l-5 8M20 38l-6 13M26 40l-3 8M5 47l-1 2M11 57l-1 2M21 55l-1 2','#157ba9',4.3)+
    line('M10 24l-6 6M15 31l-5 8M20 37l-6 13M26 39l-3 8M5 46l-1 2M11 56l-1 2M21 54l-1 2','#6addff',2.5);break;
  case 'towel':
   art=path('M16 26Q5 27 6 35Q6 40 11 42Q5 48 10 54Q13 58 20 58H51Q57 58 57 52V31Q57 26 51 26Z',blend('fold','f89f37 e66927'),'#7e381f',3.4)+
    path('M13 42Q7 46 10 52Q11 55 17 55H52V42Z','#ffb348')+
    line('M12 42H52M56 50H19Q16 50 17 48','#ad4d22',2.7)+
    path('M15 41C3 41 2 22 14 20L31 13Q36 11 43 13L54 19Q60 22 57 34Q56 41 51 41Z',blend('cloth','fff1a2 ffba46 ff8829'),'#863f21',3.2)+
    line('M8 28Q11 23 18 24H48Q55 24 56 29M56 35H18Q14 35 16 32','#bc5a21',2.6)+
    line('M39 25V40M45 25V40','#fff1c0',3.1)+line('M14 29h11','#ffed9a',3)+
    sparkle(13,13,1.12)+sparkle(51,9,.76);break;
  case 'bowl':{
   size='200 90';
   const body=blend('glaze','92ffdb 40e3c1 18bfac 0b9a9c 087589');
   const well=blend('inner','074b62 107988 3ecabb');
   const lip=blend('edge','ecffed 8bffe1 46d3be');
   const chow=[blend('meat','ffc078 d57735 9f4420',false),blend('snack','ffd485 f49742 c75324',false),blend('beef','f39952 bd5c30 883315',false)];
   function morsels(n,points){
    return '<g class="bite'+n+'">'+points.map(([x,y,r],j)=>{
     const f=chow[(j+n)%3];
     return group('translate('+x+' '+y+') rotate('+((j*37+n*11)%58-29)+') scale('+r+')',
      path('M-8-2C-7-9 5-10 8-3Q11 6 2 7Q-10 9-8-2Z',f,'#6b341f',1.95)+
      line('M-5-2Q-4-5-1-5','#ffcb86',1.9)+dot(3,2,1.1,'#843822'))
    }).join('')+'</g>'
   }
   art=oval(100,78,94,11,'#16494742')+
    path('M22 30C26 8 174 8 178 30L193 65C203 94-3 94 7 65Z',body,deep,3.5)+
    path('M11 63C21 80 179 81 189 63L190 69C177 88 23 88 10 69Z','#007981')+
    line('M21 65Q70 79 153 70','#5ce6c8',2.5)+
    path('M24 35L15 58Q23 64 39 64L44 40Z','#94ffdc',null)+line('M30 44l-4 11',white,4)+
    path('M167 38L176 65L184 62L175 34Z','#0c8996')+
    oval(100,30,78,15,lip,deep,3.2)+oval(100,30,69,10,well,'#13727a',2.2)+
    morsels(3,[[43,30,.8],[56,29,.99],[70,29,.91],[83,31,.96],[98,30,1],[113,31,1.03],[127,29,1.03],[143,30,.97],[157,30,.83]])+
    morsels(2,[[51,25,.91],[65,23,1.04],[80,21,1.02],[95,20,1.09],[112,22,1.02],[126,21,.98],[140,26,1.07],[75,29,.98],[106,30,.97],[134,31,.87]])+
    morsels(1,[[69,17,.99],[86,13,1.14],[100,11,1.03],[116,14,1.04],[131,17,1],[83,22,.92],[99,20,1],[113,24,1],[92,30,.92]])+
    path('M23 30C31 44 169 44 177 30L176 35C162 50 38 50 24 35Z',lip)+
    line('M22 30C26 50 174 50 178 30',deep,3)+line('M32 33Q46 38 68 38M73 39h4',white,2.6)+
    place(100,60,1.05,boneBadge);
   break
  }
  case 'tub':{
   size='300 107';
   const porcelain=blend('enamel','c0f5ff 7cdffc 5cc2fa 41a7ea 3285ca');
   const rim=blend('rim','ffffff dcfcff 8adffc');
   const suds=blend('suds','ffffff edfcff bdeafe');
   const feet=blend('feet','fff496 fbd344 f88723');
   const duck=blend('duck','fff894 ffdd3f f8a31c',false);
   art=oval(150,98,124,8,'#21507c30')+
    [-1,1].map(dir=>group('translate(150 0) scale('+dir+' 1)',
     path('M85 77L109 74L111 88Q118 92 114 98Q111 103 96 100Q91 98 91 94Z',feet,brown,3)+
     line('M103 100v-5m6 4v-4','#ba6024',2))).join('')+
    path('M14 38Q20 82 58 88Q150 100 242 88Q280 82 286 38Z',porcelain,ink,3.6)+
    path('M18 42Q35 64 75 68Q140 74 226 68Q260 65 281 46Q273 82 239 86Q150 97 60 86Q26 81 18 42Z','#1389d4')+
    path('M23 47Q33 79 66 82Q170 94 251 80Q269 72 277 51Z',porcelain)+
    line('M34 54Q40 70 61 73m8 1 7 1','#bcf6ff',5.3)+line('M269 54l-3 6','#adf5ff',4.5)+
    path('M11 30Q125 13 288 30L284 39Q132 60 14 37Z','#35caeb',ink,2.8)+
    line('M99 30q9-4 21-1m57 3q11-4 19-2','#d8ffff',2.4)+
    path('M14 39C3 32 11 21 22 22C22 7 42 6 47 18Q59 11 64 24Q77 20 82 29Q90 25 95 35Q80 41 14 39Z',suds,'#3787b8',2.5)+
    line('M27 20Q31 13 38 16',white,4)+bubble(56,7,.54)+bubble(74,18,.56)+
    path('M199 37Q199 23 213 27Q216 16 227 23Q237 12 249 21Q254 11 266 19Q279 15 281 29Q290 30 286 38Z',suds,'#348aca',2.4)+
    '<g class="careDuck">'+
    path('M232 24C219 13 230 0 241 3Q254 5 251 20Q259 22 265 16Q272 32 258 36Q240 41 229 34Q221 28 232 24Z',duck,brown,2.7)+
    path('M231 15Q225 18 219 16Q218 23 228 23L233 21Z','#ff812c',brown,2.1)+
    dot(235,13,2.1,'#462716')+dot(234.4,12.2,.68,white)+oval(239,18,3,1.55,'#ff9773')+
    path('M243 26Q246 22 252 25Q258 27 262 23Q258 35 245 31Z','#ffc02f','#dd771c',1.6)+
    line('M233 8q3-3 7-2',white,2.7)+'</g>'+
    path('M11 29C38 29 150 41 289 29C298 29 298 42 288 43C226 51 81 51 12 43C2 42 2 29 11 29Z',rim,ink,3.3)+
    line('M17 33Q41 36 82 37M90 38h8M247 36l34-3',white,3.6)+
    path('M45 32Q46 20 56 25C57 10 77 12 77 25Q91 19 94 34Q103 36 98 42Q96 46 90 45Q85 55 77 49Q70 62 61 52Q56 47 58 42Q45 43 45 32Z',suds,'#358bb7',2)+
    dot(68,25,7,white)+bubble(53,41,.56)+bubble(85,40,.64)+bubble(213,45,.74)+bubble(225,45,.42)+
    place(150,70,1.04,paw('#1679b1'))+place(150,68,1.04,paw('#fff9d6'))+
    group('translate(114 67) rotate(-16) scale(.66)',star)+group('translate(186 67) rotate(16) scale(.66)',star)+
    sparkle(246,59,.86)+sparkle(85,65,.69);
   break
  }
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" class="'+cls+'" viewBox="0 0 '+size+'" aria-hidden="true" focusable="false" fill="none" stroke-linejoin="round" stroke-linecap="round"><defs>'+defs+'</defs>'+art+'</svg>'
}
