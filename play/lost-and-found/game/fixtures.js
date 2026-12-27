/* Achados & Perdidos · miniature lost property office
   The room and the loose objects share the same 400 x 500 world and camera.
   Local axes across the rear wall, toward the door, and up are respectively
   (1,.23), (-.41,.88), and (0,-1). Only the customer's desk stays in the HUD. */
window.Fixtures=(()=>{
 'use strict';
 const names={drawer:'gaveta de cima',lower:'gaveta de baixo',cabinet:'armário',cart:'carrinho',shelf:'caixa na estante',belt:'bagagem da esteira'};
 const ports=[[.34,.235],[.733,.357],[.144,.455],[.339,.307]];
 const zones=[[0,0,93,268],[93,0,63,140],[156,0,67,155],[223,0,17,166],[240,0,52,213],[292,0,57,228],[349,0,16,188],[365,0,35,159]];
 const boxes=zones.map(([x,y,w,h])=>({x:x/400,y:y/500,w:w/400,h:h/500}));
 const port=i=>({x:ports[i][0],y:ports[i][1]});
 function hit(nx,ny,split=true){
  const x=nx*400,y=ny*500;
  if(split&&x>79&&x<219&&y>101+.23*(x-86)&&y<149+.23*(x-86))return 3;
  if(x<102&&y>=146&&y<280)return 2;
  if(x>=72&&x<235&&y>9+.23*(x-86)&&y<142+.23*(x-81))return 0;
  if(x>227&&x<391&&y>14+.23*(x-271)&&y<219+.23*(x-236))return 1;
  return -1
 }
 const url=id=>'url(#office-'+id+')';
 const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const ink='#704121',cream='#fffbe3',rim='#477486',brass=url('brass'),pole=url('pole'),side=url('edge'),teal=url('blue'),wood=url('wood'),shade=url('shade');
 const g=(tf,body,cls='')=>`<g transform="${tf}" class="${cls}">${body}</g>`;
 const path=(d,fill='none',stroke='none',sw=1)=>`<path d="${d}" stroke="${stroke}" stroke-width="${sw}" fill="${fill}" stroke-linejoin="round" stroke-linecap="round"/>`;
 const box=(x,y,w,h,r,fill,st='none',sw=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${st}" stroke-width="${sw}"/>`;
 const oval=(x,y,w,h,fill,st='none',sw=1)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${fill}" stroke="${st}" stroke-width="${sw}"/>`;
 const dot=(x,y,r,f=url('ball'),s=ink,sw=1)=>oval(x,y,r,r,f,s,sw);
 const pic=(obj,id,x,y,size,angle=0)=>g(`translate(${x} ${y}) rotate(${angle})`,`<image x="${-size/2}" y="${-size/2}" width="${size}" height="${size}" href="${obj(id)}"/>`);
 const grad=(id,colors,h=false)=>`<linearGradient id="office-${id}" x2="${h?1:0}" y2="${h?0:1}">${colors.split(' ').map((c,i,a)=>`<stop offset="${i/(a.length-1)}" stop-color="#${c}"/>`).join('')}</linearGradient>`;
 const tube=(d,w=8)=>path(d,'none','#713b1c',w+2)+path(d,'none','#ce7421',w)+path(d,'none','#ffce60',w*.76)+path(d,'none','#fff9cd',w*.26);
 const pallets=[
 ['c1eadf','66b6bc','459d9e','276977','ffe1bb','abdddb'],
 ['9cd0d1','29999c','0c8384','125764','ffdbb9','f5b888'],
 ['d5e7fa','8298c6','6782bb','384775','ffeddb','acbcdc'],
 ['dfedf8','6ebfcf','41969d','176485','ffedd2','9fdce2'],
 ['f4d7dc','fd9ea2','bd6b84','844264','f8efea','eac2d0'],
 ['edccef','c48acb','9257ac','66487a','ffe1bd','c6b8dd'],
 ['97d3cb','52b5a3','358e78','225847','ffe9c9','a5cfab'],
 ['c1e5bd','7fc38c','50a56d','236052','ffddb4','a6d0a8'],
 ['c3eeef','57cce2','2cb5cf','226394','ffdb94','fae1b0']
 ];
 function definitions(city,felt){
  const [light,mid,deep,dark,wall,tile]=pallets[city]||pallets[0];
  const rug=['','9eede7 4bb2a4 198b84','ffb5ab ec6969 b24963','a1deff 518ddd 2e59a7','debbff a082db 6d4ab8'][felt]||light+' '+mid+' '+deep;
  return '<defs>'+
   grad('sky','6dc7ed c6f0ff fffeeb')+grad('wall','fff4d6 '+wall+' ffeacb d39869')+
   grad('planks',light+' '+mid+' '+deep)+grad('blue','ffffff '+light+' '+mid+' '+deep)+grad('edge',mid+' '+deep+' '+dark,true)+
   grad('tiles','fff0dd fffcf0 fbecdb')+grad('shadeFloor','513f5c82 573e5700')+
   grad('mat',rug)+grad('brass','ffffd1 ffd05a f29120 ab5316 ffd454')+
   grad('pole','985221 f9ad28 fffebf ffc646 99521f',true)+grad('wood','fff2ae f2af5e c27132 8d4624')+
   grad('leather','ffa898 f16043 ca3927 94251f')+grad('steel','fffefa c5e3eb 87a9bc 375369 5e8193')+
   grad('tread','152334 2e3e50 475b6b')+grad('inside','37192b 763d28 b4633b')+
   grad('ivory','fffffc fdfada e1e4d2 b3cbd0')+grad('leaf','dafb61 72c93b 249444 096849',true)+
   grad('pot','8b3419 ee6322 ff9b44 f67826 a5391f',true)+
   '<radialGradient id="office-shade"><stop stop-color="#382239" stop-opacity=".55"/><stop offset=".68" stop-color="#4f2d3a" stop-opacity=".3"/><stop offset="1" stop-color="#382239" stop-opacity="0"/></radialGradient>'+
   '<radialGradient id="office-ball" cx=".34" cy=".26" r=".77"><stop stop-color="#ffffc7"/><stop offset=".5" stop-color="#ffc340"/><stop offset=".83" stop-color="#e78010"/><stop offset="1" stop-color="#9d470c"/></radialGradient>'+
   '<radialGradient id="office-glow"><stop stop-color="#fffdd6" stop-opacity=".18"/><stop offset=".60" stop-color="#ffde56" stop-opacity=".56"/><stop offset="1" stop-color="#ffb702" stop-opacity="0"/></radialGradient>'+
   `<pattern id="office-grid" width="72" height="72" patternUnits="userSpaceOnUse">${box(0,0,72,72,0,'#aeaaa1')}${seq(4,i=>box(i%2*36,Math.floor(i/2)*36,35,35,2,i===0?'#'+tile:i===3?'#fff7ef':url('tiles'),'#ffffef',.7))}</pattern>`+
   `<pattern id="office-stripes" width="15" height="10" patternUnits="userSpaceOnUse"><rect width="15" height="10" fill="#ffbc39"/><path d="M0 10L6 0h7L7 10Z" fill="#344358"/></pattern>`+
   '<clipPath id="office-moving"><rect width="92" height="83" rx="2"/></clipPath></defs>'
 }
 function plant(x,y,k=1){
  const leaf=(a,f)=>g(`rotate(${a}) scale(${f})`,path('M0 0Q-17 -25 1 -45Q21 -29 0 0',url('leaf'),'#13613b',1.2)+path('M0 -3Q2 -14 1 -32','none','#e1f66d',1.2));
  return g(`translate(${x} ${y}) scale(${k})`,oval(4,1,30,12,shade)+
    path('M-18 -26L-14 -5Q-12 5 0 5Q12 5 14 -5L18 -26Z',url('pot'),'#a94d22',1.3)+
    oval(0,-24,20,9,'#a7451c')+oval(0,-27,19,9,'#604023','#ffb254',4)+
    g('translate(0 -24)',[-48,39,3,-82,82,-24,27].map((a,i)=>leaf(a,[.98,1.1,1.15,.82,.88,.68,.69][i])).join('')))
 }
 function room(city,felt){
  const floor='matrix(1 .23 -.41 .88 84 86)';
  const pane=seq(12,i=>g(`translate(${i*38} 0)`,box(1,-43,35,42,2,'#ffffff19','#20485669',1.2)+path('M4 -5v-35h27','none','#e3fffb96',1.4)));
  const frieze=box(0,-51,448,51,0,url('planks'))+pane+box(-1,-56,448,8,2,brass,'#884113',1)+box(0,-2,450,6,0,side)+path('M0 -55h450','none',cream,1.5);
  const carpet=g('translate(187 215)',box(-127,-102,257,195,79,'#48352a4d')+box(-129,-106,257,195,79,url('mat'),'#417c80',2)+box(-122,-99,243,181,73,'none','#fff4c9',3)+
   '<rect x="-114" y="-91" width="227" height="165" rx="67" fill="none" stroke="#ffefc5" stroke-width="1.8" stroke-dasharray="4 5"/>'+
   path('M-52 -12h28l18 -19 8 -21 8 -3 -1 25 33 -2 9 8 -37 12 6 31 -7 4 -19 -29 -28 3 -8 9 -5 1 2 -12Z','#fffdcf50'));
  const clock=dot(0,3,24,'#865727','#835128',2)+dot(0,0,24,brass)+dot(0,0,20,'#fff5d8','#ad6122',1.4)+seq(12,i=>g(`rotate(${i*30})`,box(-.8,-18,1.6,i%3?2.4:4,1,'#67503d')))+path('M-9 -7L0 0L8 -12','none','#36253c',2.8)+dot(0,0,2.4);
  const window=box(0,0,157,93,8,side,rim,2)+box(5,5,147,83,6,url('sky'),cream,3)+path('M6 50Q24 40 38 52Q53 30 70 53Q97 58 99 68L6 70Z','#ffffffb0')+
    path('M8 69h142v17H8z','#98b5bc')+seq(11,i=>box(10+i*13,72,10,7,1,'#d8faf5'))+
    path('M13 83L58 7H86L39 83ZM51 84L95 7H102L58 84Z','#ffffff4d')+seq(2,i=>box(50+i*50,3,6,86,1,url('pole')))+box(0,88,158,8,2,wood,ink);
  const back=g('matrix(1 .23 0 1 84 86)',box(0,-240,450,240,0,url('wall'))+g('translate(57 -164)',window)+frieze+g('translate(160 -88)',clock));
  const left=g('matrix(-.41 .88 0 1 84 86)',box(0,-340,275,342,0,'#f5dbb6')+g('translate(63 -164)',window)+frieze+box(0,-290,245,289,0,'#16324f20')+box(1,-152,8,155,0,url('pole')));
  return definitions(city,felt)+g(floor,box(-180,-120,840,800,0,url('grid'))+carpet+box(0,0,530,142,0,url('shadeFloor'))+g('rotate(90) scale(1 -1)',box(0,0,532,70,0,url('shadeFloor')))+
   path('M84 540L341 0h68L155 540ZM174 540L429 0h21L199 540Z','#fff9cc32'))+
   back+left+plant(68,127,.86)+plant(389,192,.94)
 }


 // The runners slide on the floor axis. An empty, extended tray is the
 // persistent record of a search, including after a saved shift is restored.
 const glint=path('M0 -9Q1 -1 8 0Q1 1 0 9Q-1 1 -8 0Q-1 -1 0 -9',cream,'#ffaf2f',.8);
 const hint=(x,y)=>g(`translate(${x} ${y})`,
  oval(0,0,51,38,url('glow'))+g('translate(-28 -9)',glint)+g('translate(27 -5) scale(.7)',glint)+
  g('translate(1 -17)',path('M-11 -3H-5V-14H5V-3H11L0 8Z',brass,'#9c4c1c',2)+path('M-3 -12H3M-6 -1L0 5L5 0','none',cream,1.8),'office-jump'),'office-hint');
 function handle(x,y,len=29){
  return g(`translate(${x} ${y})`,oval(0,5,len,9,shade)+tube(`M${-len*.5} -2Q${-len*.5} 9 0 9T${len*.5} -2`,5)+dot(-len*.5,-2,5)+dot(len*.5,-2,5))
 }
 function goods(f,obj,x,y,w){
  return f.items.slice(0,3).map((id,i)=>g(`translate(${x+(i-1)*w*.62} ${y-(i===1?w*.23:0)})`,pic(obj,id,0,0,w,[-23,3,17][i]),'office-prop prop'+i)).join('')
 }
 const feet=(x,y)=>g(`translate(${x} ${y})`,box(0,0,12,13,3,pole,ink)+box(0,9,12,4,1,ink));
 function cabinet(f,obj,split){
  const closed=f.kind==='drawer';
  const sideBoard=path('M128 3l20 -43v71l-20 44Z',side,rim,1.4)+path('M131 11l14 -30v45l-14 31Z','none','#b7f4e2',1.3);
  const front=box(0,2,130,73,4,teal,rim,1.8)+box(5,6,120,63,3,'#412934',rim,2)+box(6,44,118,25,2,teal,rim,1.4)+
    path('M8 47H121M8 68H121','none','#fffeef',1.4)+(split?'':handle(64,54,24))+box(-1,71,132,6,2,brass,ink);
  const surface=path('M-3 0L17 -45H153L132 0V5H-3Z',url('ivory'),rim,1.6)+path('M-2 -1L18 -44H151L132 -1Z','#edfffc','#ffffff',2)+path('M6 -5L23 -40H144M35 -4L66 -39H81L49 -4Z','#ffffffab','#a0d2cf',.7);
  const under=oval(68,74,94,16,shade)+feet(5,70)+feet(112,70)+feet(133,35);
  const base=under+sideBoard+front;
  const trayInner=path('M6 10H124V43H6Z',url('inside'))+
   g('translate(0 0)',path('M6 10L-10 47V80L6 43ZM124 10L108 47V80L124 43Z',wood,ink)+
   path('M7 42H124L109 79H-10Z','#9a5235','#6b392c')+
   path('M6 10L-10 47H108L124 10','none','#fff1c6',3.5)+path('M6 10L-10 47H108L124 10','none','#ae6823',1),'office-depth')+
   g('translate(0 0)',goods(f,obj,56,33,45),'office-fill');
  const panel=g('translate(0 0)',box(3,6,124,38,3,teal,rim,1.5)+box(8,10,114,29,3,'none',cream,1.4)+
    path('M6 7H124','none',cream,2.3)+box(5,40,120,3,1,side)+handle(65,22,34)+
    [15,114].map(x=>dot(x,25,2.3)).join(''),'office-pull');
  const wings=seq(2,i=>g(`translate(${i?126:3} 7) scale(${i?-1:1} 1)`,g('translate(0 0)',
    box(0,0,61,37,2,teal,rim,1.3)+box(5,3,50,30,2,'none','#fff5c8',1.4)+
    seq(3,n=>box(12,9+n*6,24,2,1,'#2b646d'))+dot(49,19,5),'office-wing')));
  const inner=closed?trayInner+panel:goods(f,obj,66,27,38)+wings;
  // A folded scarf, a claim slip and the office plant remain on the counter.
  const scarf=g('matrix(1 0 -.405 .93 19 -33)',box(0,4,41,22,4,'#326976')+box(0,0,41,21,4,'#70cdca',rim)+box(3,-5,38,21,4,url('leather'),'#a9432b')+path('M9 -4v18M14 -4v18','none','#ffddb5',2.4));
  const slip=g('matrix(1 .12 -.53 1 75 -25)',box(1,1,28,16,2,'#658589')+box(0,0,28,16,2,cream,rim,.6)+box(0,0,6,16,1,'#ffb223')+path('M9 4h15M9 7h11M9 10h7','none',rim,1.3));
  return g('matrix(1 .23 0 1 86 58)',base+surface+scarf+slip+inner+hint(66,19))
 }
 function lower(f,obj){
  return g('matrix(1 .23 0 1 86 98)',
   box(5,5,120,24,2,url('inside'))+
   g('translate(0 0)',path('M6 6L-10 43V65L6 28ZM124 6L108 43V65L124 28Z',wood,ink)+
    path('M7 27H124L109 64H-10Z','#91462c',ink)+path('M6 6L-10 43H108L124 6','none','#ffcd70',2.7),'office-depth')+
   g('translate(0 0)',goods(f,obj,55,25,37),'office-fill')+
   g('translate(0 0)',box(4,5,122,25,3,teal,rim,1.5)+box(8,8,114,19,2,'none',cream,1.1)+handle(65,14,24),'office-pull')+hint(65,13))
 }
 function lock(f){
  const silver=f.key===39;
  return g('translate(0 0)',oval(1,6,21,14,shade)+path('M-9 0V-8A9 9 0 0 1 9 -8V0','none',ink,8)+
   path('M-9 0V-8A9 9 0 0 1 9 -8V0','none',silver?'#d5edff':'#ffce56',5)+
   box(-15,-3,30,23,5,silver?url('steel'):brass,ink,2)+path('M-10 0H10','none',cream,2)+dot(0,6,3.4,'#312337','none')+path('M0 6V14','none','#312337',4),'office-padlock')
 }
 function belt(f,obj){
  // The portal sits at floor level. Slats travel along the same axis as the
  // side rails. Their end roller is hidden behind the lip of the front plate.
  const portal=box(-4,-108,119,112,13,url('steel'),'#44667a',2)+box(1,-103,109,106,10,side,'#ecfff8',2)+
   box(6,-81,99,74,6,'#182539','#132d41',1.5)+seq(10,i=>box(8+i*9.4,-79,8.3,49-(i%3)*2,1.5,url('tread'),'#152135',.85))+
   box(9,-87,94,5,1,url('stripes'),ink)+
   box(29,-101,55,12,4,'#0d3e49','#89b9be',1.2)+seq(4,i=>box(35+i*11,-97,9,4,2,i===3?'#fffbb4':'#8ff5c1'))+
   g('translate(13 -96)',dot(0,0,5,'#93f962','#154d3e',1.4)+dot(-1,-1,2,'#eeffda','none'),'office-light')+
   dot(99,-96,5,'#f99743',ink)+dot(98,-97,2,'#ffffbf','none');
  const sides=path('M108 -28v28L74 81V50Z',side,rim,2)+path('M4 -28V0L-30 81V50Z',side,rim,2);
  const tread=g('matrix(1 0 -.41 .974 10 -29)',box(-9,-1,111,85,3,url('steel'),'#314556',2)+box(0,0,92,83,2,url('tread'),'#111e2b',1.6)+
   '<g clip-path="url(#office-moving)"><g class="office-rollers">'+seq(11,i=>box(0,i*10-20,92,9,1,'#3f5265','#121f2e',.9)+path('M1 '+(i*10-19)+'h90','none','#758c99',1.2))+'</g></g>'+
   path('M-6 0V81M98 0V81','none','#fff0ae',2.8)+path('M-2 0V81M94 0V81','none','#da8722',2.2));
  const front=box(-31,50,109,28,4,teal,rim,1.8)+box(-29,52,105,12,4,url('tread'),'#d4ede9',1.7)+seq(8,i=>dot(-21+i*12.5,58,4.7,url('steel'),'#192539',1.2)+dot(-21+i*12.5,58,1.5,'#283d53','none'))+box(-30,66,107,7,1,url('stripes'),ink);
  const swatch=({5:'#c73333',75:'#e76122',76:'#aa77d4',26:'#feb629',28:'#a351b7',27:'#2188c2',25:'#cd2930',4:'#9847af',73:'#299c91',3:'#eba314',2:'#cd3242',1:'#1483bb'})[f.bagId]||'#378bbd';
  const lining=box(-31,-19,62,46,7,swatch,ink,1.6)+box(-27,-15,54,38,4,url('inside'),'#ffdd93',1.7)+
   path('M-26 -10L26 20M-26 20L26 -10','none','#d5945b',3);
  const lid=g('translate(0 -17)',g('translate(0 0)',box(-30,0,60,38,6,swatch,ink,1.6)+box(-26,4,52,29,5,'#854730','#ffda8e',2)+box(-21,13,42,16,4,'#e2ac76',ink),'office-hinge'));
  const suitcase=g('translate(30 0) rotate(-9)',g('translate(0 0)',lining+lid+goods(f,obj,0,9,32),'office-interior')+g('translate(0 0)',pic(obj,f.bagId,0,0,76),'office-shell'),'office-suitcase');
  const shipping=g('translate(0 0)',oval(31,32,49,17,shade)+suitcase+(f.key==null?'':g('translate(51 8)',lock(f))),'office-shipping');
  return g('matrix(1 .23 0 1 273 129)',oval(33,71,92,24,shade)+portal+sides+tread+front+shipping+hint(33,-5))
 }


 function trolley(f,obj){
  const shelf=f.kind==='shelf';
  const wheels=[11,66].map(x=>g(`translate(${x} 98)`,dot(0,0,10,'#202333','#142736',1.8)+dot(0,0,6,url('steel'),'#4d6378')+dot(0,0,3)+box(-3,-13,6,12,2,brass,ink))).join('');
  const frame=tube('M3 83V27Q3 0 33 0H48Q76 0 76 29V87',7)+dot(39,-4,7)+tube('M28 0H51',5)+tube('M18 81V27Q18 3 38 1M59 81V27Q59 3 38 1',4);
  const rack=box(0,-2,78,96,3,wood,ink,1.6)+box(6,6,66,73,2,url('inside'))+box(-2,-2,82,9,3,teal,rim)+box(-2,54,82,7,2,wood,ink)+box(6,64,66,21,3,teal,rim)+handle(39,72,16);
  const basket=shelf?box(4,28,69,25,4,url('leather'),ink,1.4)+box(20,34,35,12,2,cream,ink)+handle(39,37,16):box(-3,76,84,15,6,brass,ink,1.4)+box(2,79,74,9,3,teal,ink)+tube('M2 78V50H76V78',5)+box(24,46,30,8,4,side,ink);
  const contents=g('translate(0 0)',pic(obj,f.items[3]??f.items[0],37,34,55,-17)+goods(f,obj,40,shelf?28:62,44),'office-cartload');
  return g('translate(1 168) rotate(-12 40 53)',oval(43,100,61,18,shade)+(shelf?'':wheels)+
   g('translate(0 0)',(shelf?rack:frame)+contents+g('translate(0 0)',basket,'office-basket'),'office-body')+hint(41,42))
 }
 function svg(body,cls=''){
  return `<svg aria-hidden="true" class="${cls}" width="400" height="500" preserveAspectRatio="none" viewBox="0 0 400 500">${body}</svg>`
 }
 function mount(root,items,obj,city,felt){
  endPull();
  const scene=svg(room(city,felt),'office-room');
  root.innerHTML=items.map((f,i)=>`<button type="button" class="fxd fxd-${f.kind}${i===0&&items[3]?' twin':''}" data-op="depot-${i}">${svg([cabinet,belt,trolley,lower][i](f,obj,!!items[3]))}</button>`).join('')+scene;
  update(root,items)
 }
 function update(root,items,goalIndex=-1){
  items.forEach((f,i)=>{
   const el=root.children[i];if(!el)return;
   const target=i===goalIndex&&!f.opened;
   el.classList.toggle('fxd-focus',target);
   el.classList.toggle('fxd-empty',!!f.opened);
   if(f.opened)el.classList.remove('fxd-pour','fxd-arrive');
   el.disabled=f.opened;
   el.setAttribute('aria-label',(target?'Aqui está o pedido. ':'')+(f.opened?'Já procurou em ':'Abrir ')+names[f.kind]+(!f.opened&&f.key!=null?' com a chave '+(f.key===39?'prateada':'dourada'):''))
  })
 }
 let moving=null;
 function pull(root,i,v){
  const target=root.children[i];if(!target)return;
  moving=target;target.classList.add('drawing');
  target.style.setProperty('--pull',v.toFixed(3))
 }
 function endPull(){
  if(!moving)return;
  moving.classList.remove('drawing');moving.style.removeProperty('--pull');moving=null
 }
 function open(root,i){
  const el=root.children[i];if(!el)return;
  el.classList.remove('fxd-focus','fxd-arrive');el.classList.add('fxd-pour')
 }
 function arrive(root){
  const el=root.querySelector('.fxd-belt:not(.fxd-empty):not(.fxd-pour)');
  if(!el)return;
  el.classList.remove('fxd-arrive');void el.offsetWidth;el.classList.add('fxd-arrive')
 }
 return {mount,update,open,arrive,pull,endPull,obstacles:()=>boxes,port,hit}
})();
