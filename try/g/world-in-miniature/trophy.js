// The metal is awarded for finishing position. Enamel, crest and silhouette
// stay constant for a given championship, even in the results screen.
const finishes=[
 ['#54200e','#a74b08','#dc870d','#ffbf28','#ffe177','#fff6b3','#fffef0'],
 ['#18233d','#435778','#8498b4','#b9cee2','#e4f2ff','#f2fbff','#ffffff'],
 ['#39141b','#79321d','#ba592d','#ec884b','#ffbc80','#ffe0bb','#fff7dc'],
 ['#090c16','#161d2d','#2c394e','#465574','#7183a3','#acbdd8','#e6f2ff']
];
const enamel=[
 ['#043744','#038384','#49e5d1','#c3fff1'],
 ['#52172a','#cc3721','#ff7748','#ffdf89'],
 ['#261652','#5e2bb6','#aa8aff','#f0dbff'],
 ['#61221a','#d25809','#ffae48','#fff4b0'],
 ['#470e57','#ab238d','#ff83cb','#ffecff'],
 ['#093277','#055bac','#57dfff','#f1ffff'],
 ['#123a33','#459637','#c4ed55','#fdffce'],
 ['#6c1e35','#db4024','#ff9951','#fff3bb']
];

const pair=s=>s+`<g transform="translate(240 0) scale(-1 1)">${s}</g>`;
const path=(d,fill,extra='')=>`<path d="${d}" fill="${fill}" ${extra}/>`;
const line=(d,stroke,w,alpha=1)=>path(d,'none',`stroke="${stroke}" stroke-width="${w}" opacity="${alpha}"`);
const oval=(y,rx,ry,fill)=>`<ellipse cx="120" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
const star='M0 -7 L2 -2.4 7 -2 3.1 1.4 4.4 6.3 0 3.6 -4.4 6.3 -3.1 1.4 -7 -2 -2 -2.4Z';
const glint=(x,y,r)=>`<g transform="translate(${x} ${y}) scale(${r})" fill="#fff">
 <path d="M0 -1 Q.05 -.04 .84 0 Q.05 .04 0 1 Q-.05 .04 -.84 0 Q-.05 -.04 0 -1"/>
 <circle r=".16"/></g>`;

let nextId=0;
export function trophy(index,metal=0){
 const i=enamel[index]?Number(index):0;
 const [deep,dark,amber,mid,light,shine,white]=finishes[metal]||finishes[0];
 const [low,rich,paint,pale]=enamel[i];
 const id='cupArt'+(++nextId)+'-';
 const url=key=>`url(#${id}${key})`;
 const stops=arr=>arr.map(([n,color,alpha=1])=>`<stop offset="${n}%" stop-color="${color}" stop-opacity="${alpha}"/>`).join('');
 const grad=(key,arr,x2=100,y2=0)=>`<linearGradient id="${id}${key}" x2="${x2}%" y2="${y2}%">${stops(arr)}</linearGradient>`;
 const defs=[
  grad('cast',[[0,deep],[3,mid],[8,amber],[14,light],[21,white],[25,shine],[33,light],[51,mid],[65,amber],[75,dark],[83,amber],[92,shine],[96,mid],[100,dark]]),
  grad('edge',[[0,mid],[4,dark],[12,amber],[20,shine],[31,white],[42,light],[63,amber],[73,deep],[79,dark],[90,light],[95,white],[100,mid]]),
  grad('lip',[[0,light],[14,white],[28,mid],[42,dark],[66,mid],[84,white],[100,amber]],42,100),
  grad('inside',[[0,mid],[15,dark],[43,deep],[69,dark],[82,amber],[93,light],[100,amber]]),
  grad('shade',[[0,deep,.73],[6,dark,.31],[16,deep,0],[46,deep,0],[72,dark,.18],[89,deep,.64],[100,mid,.08]],0,100),
  grad('trim',[[0,low],[10,rich],[25,pale],[39,paint],[73,rich],[93,paint],[100,low]]),
  grad('gem',[[0,pale],[28,paint],[63,rich],[96,low]],29,100),
  grad('plinth',[[0,'#080e1c'],[9,'#273046'],[17,'#586172'],[27,'#2e3541'],[58,'#181d2a'],[78,'#090d1b'],[90,'#21293a'],[97,'#495569'],[100,'#11141d']]),
  grad('black',[[0,'#5c6a7e'],[27,'#20273a'],[55,'#070e1a'],[100,'#242939']],32,100),
  grad('plate',[[0,amber],[20,shine],[43,light],[78,mid],[100,light]],90,24),
  `<radialGradient id="${id}shadow">${stops([[0,'#02040b',.85],[55,'#02040b',.64],[100,'#02040b',0]])}</radialGradient>`
 ].join('');
 const cast=url('cast'),edge=url('edge'),lip=url('lip'),inner=url('inside');
 const trim=url('trim'),gem=url('gem'),ink=url('black'),stone=url('plinth');
 const accent=(x,y,glyph,scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale})">${glyph}</g>`;
 const inlay=pair([0,1,2,3].map(j=>path(`M${78+j*3.6} ${j%2?183:179}h3.7v4h-3.7Zm0 8h3.7v4h-3.7Z`,deep)).join(''));
 const pitch=Math.min(15,54/(i+1));
 const stars=Array.from({length:i+1},(_,j)=>accent(120+(j-i/2)*pitch,186,path(star,deep),.88*pitch/15)).join('');
 const base=[
  oval(195,85,14,url('shadow')),
  path('M57 185V194C57 204 183 204 183 194V185Z','#070b13'),
  path('M59 179L57 189C57 200 183 200 183 189L181 179Z',edge),
  path('M66 164L56 184C56 196 184 196 184 184L174 164Z',stone),
  path('M65 170L63 174Q120 185 177 174L175 170Z',trim),
  oval(165,55,7,lip),
  path('M65 164V168C65 178 175 178 175 168V164Z',edge),
  oval(164,55,6.6,url('plate')),
  oval(164,49,5.3,ink),
  path('M74 176Q120 179 166 176L168 192Q120 197 72 192Z',deep),
  path('M75 175Q120 178 165 175L167 191Q120 195 73 191Z',url('plate')),
  line('M76 175Q120 178 164 175',white,1.1,.86),
  `<g transform="translate(0 33) scale(1 .81)">${inlay}</g>`,stars
 ].join('');

 // Lathed spindle with coloured enamel ferrule.
 const stem=[
  path('M77 160V164C77 171 163 171 163 164V160Z',cast),
  oval(160,43,6,lip),
  path('M82 160Q91 154 102 152C112 145 107 128 96 118H144C133 128 128 145 138 152Q149 154 158 160C158 166 82 166 82 160Z',cast),
  line('M88 158Q122 164 154 158',dark,1.4,.65),
  path('M98 151V154C98 159 142 159 142 154V151Z',edge),
  path('M103 137V150C103 155 137 155 137 150V137Z',trim),
  line('M104 150Q120 154 136 150',pale,1.2,.8),
  path('M99 131V138C99 143 141 143 141 138V131Z',cast),
  oval(131,21,4,lip),
  path('M94 115Q104 120 104 131Q120 136 136 131Q136 120 146 115Z',edge),
  line('M102 129Q121 134 138 129',dark,2,.7)
 ].join('');
 function handles(){
  if(i===0){
   const loop='M71 63C58 39 26 38 28 60C30 82 53 85 65 101Q72 111 85 106';
   return pair(line(loop,deep,15)+line(loop,lip,13)+line(loop,cast,8)+
    line('M65 54Q42 34 30 49M34 70Q38 77 48 82',white,1.7,.88)+
    line('M70 62C54 45 37 44 35 57Q33 69 55 82',dark,2,.62)+
    path('M52 48L62 49L69 62L55 65Z',edge))
  }
  if(i===1){
   return pair(
    path('M64 48L51 39H13L40 88L87 116L76 94L50 79L36 52H67Z',lip)+
    path('M65 46L49 42H19L42 85L85 111L73 95L48 80L30 49H66Z',cast)+
    path('M18 41L31 48H58L51 42Z',shine)+
    path('M14 58L33 68L49 92L33 82Z',trim)+
    line('M16 40L41 87L74 107',light,1.5)+
    path('M47 91L70 103L86 117L60 110Z',lip))
  }
  if(i===3){
   // Twin aerials and stepped Art Deco fins on a 1950s television.
   return pair([
    line('M120 57L89 14',deep,6),
    line('M120 57L89 14',lip,4.7),
    accent(89,14,'<circle r="5" fill="'+edge+'"/><circle cx="-1" cy="-1" r="3" fill="'+light+'"/>'),
    path('M69 52H9L14 64H22L37 98L78 112L77 100L47 90L39 67H71Z',edge),
    path('M55 70H7L14 82H59Z',cast),
    path('M55 88H22L32 99H69Z',lip),
    path('M11 53L15 62H60L62 53Z',lip),
    path('M13 55H51L53 60H16Z',trim),path('M12 72H46V78H16Z',gem),
    line('M11 53H54M11 71H49M25 89H58',white,1.8,.93)
   ].join(''))
  }
  if(i===4){
   // Bladed handles and tiny orbiting stars.
   return pair([
    path('M92 113Q38 117 24 54L12 18Q12 110 100 126Z',edge),
    path('M86 113Q33 107 19 46Q34 114 86 120Z',gem),
    path('M88 105Q42 81 43 30Q23 84 81 113Z',lip),
    path('M75 100Q48 78 39 49Q32 76 75 100Z',cast),
    line('M15 37Q21 85 57 103',white,1.5),
    accent(36,22,path(star,edge),1.39),
    accent(35,21,path(star,shine),.71),
    accent(19,96,path(star,lip),.85)
   ].join(''))
  }
  if(i===5){
   // Cresting waves with a rolled enamel edge.
   return pair([
    path('M93 112C20 110 4 73 19 43Q25 31 42 29Q20 8 7 33C20 8 52 11 58 43C15 42 36 99 88 92Z',cast),
    path('M96 119Q33 115 13 78C6 63 9 26 40 28C58 29 64 53 49 66Q43 71 35 72Q51 45 33 46Q15 48 28 72Q41 97 90 99Z',lip),
    path('M78 108Q24 100 17 62C13 38 45 29 51 48Q54 32 35 32C-5 34 15 109 78 108Z',trim),
    line('M15 68Q6 33 36 30Q50 30 53 42M38 70Q51 66 54 52',white,2,.9),
    path('M90 108Q35 109 17 94C28 109 59 126 105 124Z',edge),
    path('M90 112Q36 110 28 102Q54 119 92 119Z',trim)
   ].join(''))
  }
  if(i===7){
   // Swept fins with ascending chevrons in the leading edge.
   return pair([
    path('M9 11L72 52L94 114L54 102L17 68Z',edge),
    path('M11 16L70 54L82 83L20 60Z',ink),
    path('M8 11L69 41L72 63L13 33Z',lip),
    path('M11 15L67 43L69 56L15 31Z',trim),
    line('M10 12L67 40',white,1.8,.85),
    path('M14 40L79 71L82 94L18 62Z',cast),
    path('M17 45L74 73L76 82L22 57Z',lip),
    path('M20 67L83 97L92 116L47 103Z',edge),
    path('M27 73L81 98L85 108L45 93Z',trim),
    path('M37 44L51 34L65 56L51 48Z',lip),
    line('M21 68L68 90',white,1.8,.86),glint(12,15,7)
   ].join(''))
  }
  if(i===6){
   // Paired gabled handles, with a second step echoed in the enamel.
   return pair([
    path('M72 49L45 21L5 57H17V85L51 115H94L84 95H58L33 76V54L45 43L69 66Z',edge),
    path('M73 50L45 22L6 56H21L45 35L64 55Z',lip),
    path('M19 58L30 49V78L56 98H86L92 112H54L19 84Z',cast),
    path('M22 59L27 55V79L56 102L78 102L85 109H55L22 83Z',trim),
    line('M12 52L45 23L60 38M20 59V82L51 109',white,2,.77),
    path('M33 75L47 73V84H57V94H68V104H56Z',edge),
    accent(45,57,path(star,lip),1.13),glint(45,23,6)
   ].join(''))
  }
  return pair([
   path('M80 92Q44 82 21 32Q22 81 77 116L99 121Z',edge),
   path('M68 66Q36 54 6 12C9 47 33 71 75 88Z',lip),
   path('M8 17L38 58L75 79L68 67Q41 60 8 17Z',cast),
   path('M72 84Q32 67 11 43Q21 80 78 101Z',lip),
   path('M15 50L38 77L77 96L72 86Z',cast),
   path('M82 101Q45 86 22 68Q38 100 89 115Z',lip),
   path('M27 74Q38 92 80 108L76 100Z',cast),
   path('M84 112Q58 107 39 92Q53 114 96 122Z',lip),
   line('M9 22Q29 60 64 74M20 57Q34 78 69 91M33 82Q50 98 75 105',shine,1.5),
   path('M35 12Q39 31 57 39L65 37L63 57Q36 49 35 12Z',edge),
   path('M38 23Q45 40 60 42L64 48Q48 46 38 23Z',gem)
  ].join(''))
 }
 const y=[44,35,26,45,24,35,21,29][i],w=[55,63,59,67,46,60,61,56][i];
 const rim=[
  path(`M${119-w} ${y}v8c0 13 ${w*2+2} 13 ${w*2+2} 0v-8Z`,edge),
  oval(y,w+2,10,lip),oval(y,w-2,7.3,inner),
  path(`M${126-w} ${y+2}Q120 ${y+10} ${114+w} ${y+2}Q120 ${y+13} ${126-w} ${y+2}Z`,deep),
  line(`M${122-w} ${y+3}C${126-w} ${y+11} ${114+w} ${y+11} ${118+w} ${y+3}`,white,1.35,.92)
 ].join('');
 const bowl=[
  'M66 48C67 84 71 112 100 122Q120 131 140 122C169 112 173 84 174 48Z',
  'M57 41L70 89L96 117L110 125H130L144 117L170 89L183 41Z',
  'M61 32Q71 48 71 75C71 102 91 113 109 125H131C149 113 169 102 169 75Q169 48 179 32Z',
  'M53 49L59 97Q60 114 76 117L105 125H135L164 117Q180 114 181 97L187 49Z',
  'M74 28Q54 54 65 83Q76 113 111 127H129Q164 113 175 83Q186 54 166 28Z',
  'M60 40C60 85 77 104 108 125H132C163 104 180 85 180 40Z',
  'M59 27L66 80Q68 103 91 116L110 126H130L149 116Q172 103 174 80L181 27Z',
  'M64 34L72 86Q75 105 108 125H132Q165 105 168 86L176 34Z'
 ][i];
 const highlights=[
  'M73 62L79 65Q80 100 94 112Q74 98 73 62Z',
  'M65 52L78 56L86 94L101 113L76 88Z',
  'M70 43L82 48Q82 95 96 109Q76 96 76 69Z',
  'M58 63L65 65L70 101L81 113Q64 112 63 96Z',
  'M79 39L84 40Q65 76 83 98Q57 70 79 39Z',
  'M67 54L74 55Q74 88 91 105Q68 89 67 54Z',
  'M64 37L76 42L79 91L95 113Q70 102 69 78Z',
  'M69 46L78 48L85 90L99 113Q74 103 74 79Z'
 ][i];
 const band=[
  'M67 59Q120 75 173 59L171 78Q120 96 69 78Z',
  'M60 51L120 72L180 51L175 69L120 92L65 69Z',
  'M65 39Q120 58 175 39Q170 52 169 67L120 88L71 67Q70 52 65 39Z',
  'M54 60Q120 69 186 60L181 94Q120 108 59 94Z',
  'M71 39Q120 81 169 39Q175 46 176 61L120 95L64 61Q65 46 71 39Z',
  'M61 52Q93 73 120 54Q147 35 179 54L175 75Q141 56 120 75Q99 94 66 75Z',
  'M62 43Q120 62 178 43L174 76L120 90L66 76Z',
  'M65 43L120 65L175 43L171 67L120 91L69 67Z'
 ][i];
 const panels=i===7?pair(
  path('M72 71L85 77L98 112L84 102Z',edge)+
  path('M76 77L82 79L92 104L86 100Z',trim)+
  line('M74 71L95 83',shine,1.6)):
  i===6?pair(
  path('M67 80L84 86L96 116L76 101Z',lip)+
  path('M71 83L81 88L89 108L76 97Z',trim)+
  line('M63 38Q83 46 110 46',shine,2.2,.9)):
  i===3?pair(
  path('M62 98L82 101L98 121L73 114Q64 112 62 98Z',edge)+
  line('M58 73H76M59 79H76M59 85H76',deep,3)+
  line('M58 72H76M59 78H76M59 84H76',shine,1.3)):
  i===4?pair(
   path('M64 68Q76 107 112 124L95 103L72 74Z',edge)+
   path('M64 68Q76 91 89 92L95 106Q72 95 64 68Z',gem)):
  i===5?path('M68 82Q92 99 120 82Q148 65 173 81L168 90Q150 75 120 93Q97 108 75 94Z',trim):
  i===0?
  pair(line('M72 87Q84 99 103 99',shine,2.2,.79)+line('M77 98Q85 106 101 108',dark,2,.67)):
  i===1?pair(
   path('M58 46L73 88L111 124L91 90L83 55Z',edge)+
   path('M61 52L75 88L98 109L79 84L68 54Z',gem)+
   path('M72 55L83 85L98 98L90 56Z',inner)+
   line('M77 58L85 82L95 91',light,1.5)):
  pair(
   path('M70 68Q75 103 113 123L99 108L83 74Z',edge)+
   path('M73 69Q79 99 108 119Q84 95 85 76Z',trim)+
   line('M76 70Q77 87 91 101',pale,1.2));
 const body=path(bowl,cast)+path(bowl,url('shade'))+panels+
    pair(path(highlights,white,'opacity=".39"'))+
    path(band,trim,`stroke="${light}" stroke-width="1.8"`)+rim;

 const checkered=()=>{
  // All checks follow a common wave across the flag.
  const rows=[-2,-3,-3,0,0,0];
  const points=(x,y)=>`${x*5-11} ${y*4+rows[x]-8}`;
  const flags=[];
  for(let x=0;x<5;x++)for(let y=0;y<4;y++){
   flags.push(path(`M${points(x,y)}L${points(x+1,y)} ${points(x+1,y+1)} ${points(x,y+1)}Z`,(x+y)%2?'#101825':'#fff',`stroke="${(x+y)%2?'#101825':'#fff'}" stroke-width=".35"`))
  }
  return `<g transform="scale(.88) rotate(-6) skewX(-16)">${flags.join('')}${line('M-12 -12V10',pale,2.8)}</g>`
 };
 const badge=()=>{
  const disc=(r,fill)=>`<circle r="${r}" fill="${fill}"/>`;
  if(i===0)return accent(120,88,[
   disc(25,deep),disc(24,lip),disc(21,edge),disc(19.5,trim),disc(17.6,ink),checkered()
  ].join(''));
  if(i===1){
   const shield='M0 -31L28 -20L24 7L0 30L-24 7L-28 -20Z';
   return accent(120,82,[
    path(shield,lip,`stroke="${deep}" stroke-width="2"`),
    accent(0,0,path(shield,cast),.91),accent(0,0,path(shield,trim),.82),
    accent(0,0,path(shield,ink),.71),
    path('M0 -16H14L3 -3H12L-9 18L-4 4H-13Z',gem),
    path('M0 -16H14L-2 0L-13 4Z',pale)
   ].join(''))
  }
  if(i===3){
   const tv='M-31 -23Q0 -29 31 -23Q37 -22 37 0Q37 22 31 23Q0 29 -31 23Q-37 22 -37 0Q-37 -22 -31 -23Z';
   return accent(120,85,[
    path(tv,edge,`stroke="${deep}" stroke-width="2"`),
    accent(0,0,path(tv,lip),.94),accent(0,0,path(tv,trim),.85),
    accent(-4,0,path(tv,ink),.71),
    path('M-6 -12H8L-4 0H4L-15 15L-9 4H-16Z',gem),
    path('M-6 -12H8L-5 -2L-16 4Z',pale),
    accent(26,-7,disc(4,cast)+disc(2,deep)),
    accent(26,5,disc(4,cast)+disc(2,deep)),
    line('M-26 -11Q-10 -17 9 -13',pale,1.15,.8)
   ].join(''))
  }
  if(i===4){
   return accent(120,75,[
    disc(32,deep),disc(31,lip),disc(29,edge),disc(26,gem),disc(23,ink),
    path('M5 -18C-8 -12 -4 7 14 8C7 21 -13 18 -17 3Q-20 -17 5 -18Z',url('plate')),
    path('M5 -18Q-6 -10 -1 0Q-9 -9 -3 -14Z',white),
    accent(8,-7,path(star,pale),1.15),
    accent(16,0,path(star,paint),.42),
    path('M-31 4C-79 52 80 -9 29 -10C55 -17 46 -3 20 10Q-63 44 -31 4Z',lip)
   ].join(''))
  }
  if(i===5){
   const drop='M0 -36C-5 -21 -27 -10 -27 8A27 27 0 0 0 27 8C27 -10 5 -21 0 -36Z';
   return accent(120,77,[
    path(drop,edge,`stroke="${deep}" stroke-width="1.6"`),
    accent(0,0,path(drop,lip),.92),accent(0,0,path(drop,ink),.79),
    accent(0,1,path(drop,gem),.58),
    path('M-3 -10Q-18 2 -9 12Q-12 5 -3 -10Z',pale),
    path('M-15 8Q-6 12 2 6Q7 2 15 5Q15 18 0 20Q-11 19 -15 8Z',trim),
    glint(7,6,5)
   ].join(''))
  }
  if(i===6){
   const house='M-31 -5L0 -31L31 -5V27H-31Z';
   return accent(120,81,[
    path('M12 -20V-34H26V-4Z',cast,`stroke="${deep}" stroke-width="1.8"`),
    path('M10 -36H28V-32H10Z',edge),
    path(house,lip,`stroke="${deep}" stroke-width="2"`),
    accent(0,0,path(house,cast),.9),accent(0,0,path(house,trim),.8),
    accent(0,0,path(house,ink),.71),
    path('M-42 -6L0 -40L42 -6L35 2L0 -25L-35 2Z',lip,`stroke="${deep}" stroke-width="1.6"`),
    path('M-39 -5L0 -36L39 -5L35 -2L0 -29L-35 -2Z',gem),
    line('M-41 -6L0 -39L24 -20',white,1.1,.89),
    accent(0,4,checkered(),1.33),glint(0,-38,7)
   ].join(''))
  }
  if(i===7){
   const plane='M0 -21Q3 -20 3 -14L3 -6L19 4L19 8L3 4L2 13L8 17L8 20L0 18L-8 20L-8 17L-2 13L-3 4L-19 8L-19 4L-3 -6L-3 -14Q-3 -20 0 -21Z';
   return accent(120,79,[
    disc(35,deep),disc(34,lip),disc(31,cast),disc(29,trim),disc(26,ink),
    '<g transform="rotate(24)">'+path(plane,url('plate'))+
     path('M0 -20L-1 12L-3 4L-19 8L-19 4L-3 -6L-3 -14Z',white,'opacity=".65"')+'</g>',
    glint(-14,-14,5),glint(22,-26,7)
   ].join(''))
  }
  const laurel=pair(Array.from({length:5},(_,j)=>`<g transform="rotate(${j*18-58} 120 74)">
    ${path('M89 88Q78 88 78 74Q89 77 89 88Z',lip,`stroke="${dark}" stroke-width=".8"`)}
    ${line('M81 79L88.5 88',dark,1,.7)}</g>`).join(''));
  const crown=[
   disc(31,deep),disc(30,lip),disc(27.5,cast),disc(25,gem),disc(22.5,ink),
   path('M-17 -9L-8 -3L0 -15L8 -3L17 -9L13 7H-13Z',url('plate')),
   path('M-17 -9L-8 -3L0 -15L-3 0L-13 7Z',white,'opacity=".74"'),
   path('M-13 9H13L12 12H-12Z',edge),path('M0 -6L3 -1L0 4L-3 -1Z',gem)
  ].join('');
  return laurel+accent(120,75,crown)
 };
 const shimmer=glint(120-w*.55,y+8,11)+glint(149,157,6)+
   (i===2?glint(200,55,8)+glint(145,59,5):glint(160,93,5));
 return `<svg class="cupArt" viewBox="0 0 240 210" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><defs>${defs}</defs><g stroke="none" stroke-linejoin="round" stroke-linecap="round">${base}${stem}${handles()}${body}${badge()}${shimmer}</g></svg>`
}
