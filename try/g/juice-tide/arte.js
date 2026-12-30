const $=id=>document.getElementById(id);
const sheets=['praia','copos','turma','costas','visitantes','horizonte','poente','chuva'].map(n=>{let a=new Image();a.src=n+'.webp';return a});
const [beach,glasses,crowd,shores,visitors,otherSky,sundown,squall]=sheets;
const guestCuts=[
  [4, 0, 408, 408],
  [426, 0, 408, 408],
  [842, 0, 408, 408],
  [4, 408, 408, 408],
  [426, 408, 408, 408],
  [842, 408, 408, 408],
  [4, 834, 408, 408],
  [426, 834, 408, 408],
  [842, 834, 408, 408]
];
const canvas=$('game'),floor=$('back'),ctx=canvas.getContext('2d'),base=floor.getContext('2d',{alpha:false});
const cuts=[[39,9,373,390,1.13],[435,9,390,392,1.09],[893,0,319,405,1.01],[40,400,370,396,1.05],[437,409,375,389,1.04],[850,408,398,393,1.1],[23,793,349,461,1.07],[406,807,401,441,1.05],[813,804,438,446,1.02]];
// Original fruit icons and the hand-painted, layered drink. Rasterize each recipe only once.
const beachArt=(()=>{
 const fruit=new Map(),cups=new Map(),tau=Math.PI*2;
 const paint={
  0:['#fff157','#ff9500','#df3f00'],1:['#ffff6d','#a7e413','#589207'],2:['#ff9b91','#ff1746','#aa003a'],
  3:['#fff591','#ffce04','#fb7205'],4:['#fb85ec','#9531ae','#460661'],7:['#fffdf3','#ffe7be','#ce8751'],
  40:['#fff376','#ffac17','#e34a06'],41:['#ffb8a7','#ff4f58','#cd0a36'],
  42:['#e8fc84','#72cc32','#187329'],43:['#fffd9e','#ffdf26','#f08500'],
  70:['#ffdf68','#ff671c','#c7260b'],71:['#ff8b6c','#ec1240','#960d30'],
  72:['#ffca82','#b65c2e','#581e14'],73:['#fffef1','#d2ee93','#7aaa38'],
  74:['#fffef0','#ffe6a6','#b96a32'],75:['#fff996','#ffb500','#f26803']
 };
 const layer={0:2,1:3,2:1,3:4,4:0,7:5,40:2.3,41:1.4,42:2.8,43:4.3,
              70:1.8,71:.7,72:.3,73:3.6,74:4.7,75:2.6};
 function painter(size,h=size){
  const img=document.createElement('canvas');img.width=size;img.height=h;
  const c=img.getContext('2d');c.lineJoin=c.lineCap='round';
  const fill=(g,a)=>{a.forEach((col,i)=>g.addColorStop(i/(a.length-1),col));return g};
  const lin=(x,y,X,Y,...a)=>fill(c.createLinearGradient(x,y,X,Y),a);
  const rad=(x,y,r,...a)=>fill(c.createRadialGradient(x,y,0,x,y,r),a);
  const path=(p,col,stroke,w=1)=>{const shape=new Path2D(p);if(col){c.fillStyle=col;c.fill(shape)}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(shape)}return shape};
  const disk=(x,y,r,b,col,angle=0)=>{c.beginPath();c.ellipse(x,y,r,b,angle,0,tau);c.fillStyle=col;c.fill()};
  const leaf=(x,y,l,a,w=.26)=>{
   c.save();c.translate(x,y);c.rotate(a);c.scale(w*l,l);
   path('M0 0 Q-1.52 -.39 0 -1 Q1.71 -.42 0 0',lin(-.63,-.38,.61,-.7,'#174411','#5ca010','#bada34'));
   path('M0 0 Q-.08 -.54 0 -1 Q1.71 -.42 0 0',lin(0,0,.65,-.65,'#0a4d0b','#589814','#9ac323'));
   path('M0 0 Q-.06 -.47 0 -.92',null,'#f4fa665c',.043);c.restore()
  };
  const shine=(x,y,r)=>{c.save();c.translate(x,y);c.scale(r,r);
   disk(0,0,1.6,1.6,rad(0,0,1.6,'#ffffffad','#ffffff00'));
   path('M-1 0 Q-.1 -.08 0 -1.34 Q.08 -.11 1 0 Q.1 .06 0 1.34 Q-.1 .12 -1 0','#fff');c.restore()};
  return {img,c,lin,rad,path,disk,leaf,shine}
 }
 function makeFruit(k){
  if(fruit.has(k))return fruit.get(k);
  const {img,c,lin,rad,path,disk,leaf,shine}=painter(144);
  c.translate(72,72);
  if(k===0||k===1){
   const lime=k===1;
   leaf(5,-30,67,.99);leaf(0,-25,52,.46);
   c.translate(-4,6);c.rotate(-.18);c.scale(1,.965);
   disk(0,1,61,62,lin(0,-56,0,60,...(lime?['#93da09','#80ad04','#356811']:['#ffb700','#ff7900','#cc4300'])));
   disk(-1,-1,56,56,rad(-16,-23,82,'#fffdeb','#fff9a2','#ffdd70'));
   for(let s=0;s<10;s++){
    c.rotate(tau/10);
    const hue=lime?['#f8fd4b','#add917','#e5ec29']:['#ffe347','#ff8901','#ffad12'];
    path('M5 -4 Q45 -16 48 -14 Q54 0 48 14 L5 2 Q3 0 5 -4',rad(2,0,55,...hue));
    for(let i=-2;i<3;i++){
     const y=i*4.9,r=16+7*Math.cos(i*34+s);
     path('M'+r+' '+y*.25+' L45 '+y,null,'#fffed584',1.3);
    }
    disk(42,7,4,1.7,'#ffffff96',.3);
   }
   disk(0,0,5,5,'#fffacf');
   path('M-52 -21 Q-39 -53 -5 -55',null,'#fffde9d6',3.3);shine(-38,-31,7);
  }else if(k===2){
   c.rotate(.14);
   const berry='M0 65 C-16 66 -58 15 -58 -13 C-58 -37 -41 -52 -13 -44 Q0 -38 15 -44 C45 -53 59 -33 56 -11 C54 24 12 66 0 65Z';
   path(berry,rad(-26,-13,90,'#ff9487','#ff2335','#e90020','#9b0018'),'#c01011',2);
   c.save();c.clip(new Path2D(berry));
   for(let y=-28,row=0;y<61;y+=16,row++)for(let n=-3;n<=3;n++){
    const x=n*17+(row%2?8:0),t=y+3*Math.sin(x*.12);
    disk(x,t,3.7,5.5,'#91001a91',x*.011);
    disk(x,t-1,1.7,3.3,'#ffdb61',x*.011);
    disk(x-1,t-3,1.3,1.6,'#fffeb1')
   }
   disk(-31,-12,9,16,'#fff9da44',.38);shine(-34,-20,8);c.restore();
   for(const a of [-1.95,-1.15,-.1,.97,1.75,2.67])leaf(-2,-37,Math.abs(a)<.2?33:Math.abs(a)>2.4?32:47,a,.33);
  }else if(k===3){
   for(const a of [-.85,-.36,.19,.8])leaf(-7,-6,66,a,.34);
   path('M-60 -18 Q0 -47 61 -17 L5 64 Q0 69 -5 65Z',lin(-48,-9,32,5,'#fc8a07','#ffe637','#ffba0a','#f78900'),'#a55412',2.5);
   for(let t=-3;t<=3;t++)path('M0 60 L'+t*17+' -19',null,'#fffc9475',3);
   path('M-63 -24 Q0 -54 64 -22 L56 -7 Q0 -32 -56 -9Z',lin(-61,-11,59,-28,'#a24c0d','#ffcc20','#a5490c','#ffb735','#843604'));
   for(let t=-3;t<=3;t++)disk(t*16,-31+t*t*.97,5,3.4,'#984218',t*.17);
   path('M-44 -10 L0 58 L-16 -11Z','#fff49686');shine(16,-4,10)
  }else if(k===4){
   for(let a of [-1.07,-.43,.16,1.1])leaf(3,-2,67,a,.4);
   for(const [x,y,r] of [[3,-11,34],[-34,17,31],[24,24,38]]){
    disk(x,y,r,r*.92,rad(x-11,y-13,r*1.49,'#baccf2','#57548d','#28214e','#110c2b'));
    disk(x+4,y-8,8,5.4,'#271039');disk(x+3,y-7,4,3,'#070622');
    disk(x-13,y-14,7,4,'#f6f7ffe3',-.5);disk(x-18,y-6,3,3,'#fffcff85')
   }
   shine(10,7,9)
  }else if(k===40){
   // Manga. The cut cheek curves outwards, separating the nine cubes.
   const peel='M-25 -46 C-9 -58 19 -43 28 -16 C39 21 -3 62 -46 55 Q-61 53 -55 43 C-53 34 -67 18 -65 -9 C-64 -34 -44 -51 -25 -46Z';
   path(peel,lin(-39,-39,-7,43,'#c40a26','#ff3f15','#ffb600','#ffe130','#86a91e'),'#9e3b0b',2);
   c.save();c.clip(new Path2D(peel));
   disk(-33,-21,47,47,rad(-40,-28,53,'#ffd99bbd','#ff532541','#ff1c4400'));
   for(let i=1;i<49;i++)disk(i*53%63-67,i*37%89-46,.7+i%3*.34,1.2,'#ffed8599');
   path('M-57 -9 Q-58 -32 -35 -39 Q-50 -29 -57 -9','#fff8c1af');
   disk(-51,-25,7,3.7,'#fff5ddce',-.87);c.restore();
   path('M-24 -46 Q-26 -56 -36 -63',null,'#693104',5);
   path('M-25 -49 Q-27 -56 -35 -62',null,'#e4a037',1.5);
   leaf(-25,-48,68,1.45,.29);shine(-46,-30,7);
   c.translate(22,14);c.rotate(.41);
   disk(-2,4,42,51,'#982e0680');
   disk(0,2,41,50,lin(-34,-29,27,42,'#ffb409','#da5100','#638911'));
   disk(0,0,40,49,'#d36002');
   const corner=(x,y)=>[x*(26.8-3.3*y*y),y*(32-3.3*x*x)-4].join(' ');
   for(let row=-1;row<=1;row++)for(let col=-1;col<=1;col++){
    const a=corner(col-.46,row-.45),b=corner(col+.46,row-.45),
          d=corner(col-.46,row+.45),e=corner(col+.46,row+.45);
    const face='M'+a+' L'+b+' L'+e+' L'+d+'Z';
    c.save();c.translate(1.5,5);path(face,'#de6304','#bc4c01',3);c.restore();
    const x=26*col,y=30*row;
    path(face,lin(x-10,y-16,x+6,y+12,'#ffef60','#ffc109','#ff8a00'),'#ffaf0e',1.4);
    path('M'+d+' L'+a+' L'+b,null,'#fff98ad9',2.1);
    disk(x*.91-4,y*.92-9,4.5,2.1,'#ffffcda8',-.45)
   }
   shine(-11,-16,8)
  }else if(k===41){
   // Melancia. Broad stripes follow the curved green rind.
   c.rotate(-.09);
   path('M-65 24 L0 -62 Q3 -65 9 -60 L66 21 L62 39 Q3 91 -59 42Z',lin(-55,27,58,42,'#075628','#25b036','#097f2f','#064724'),'#07522b',2);
   path('M-62 32 L-53 41 M-37 46 L-30 56 M-8 52 L-6 63 M22 50 L19 60 M48 39 L42 51 M64 28 L57 39',null,'#9fda3e9e',4);
   path('M0 -63 L10 -57 L66 21 L60 27Z',lin(19,-42,61,21,'#ef2844','#af0429'));
   path('M-66 22 L-4 -61 Q0 -67 4 -61 L61 23 Q2 80 -66 22Z',lin(-51,21,54,25,'#81ce30','#daff67','#67bf2b'));
   path('M-64 18 L-4 -61 Q0 -67 4 -61 L59 19 Q0 72 -64 18Z',lin(0,12,0,46,'#ffdfb9','#fffbe1','#ecffaf'));
   path('M-60 13 L-4 -61 Q0 -67 4 -61 L55 14 Q0 62 -60 13Z',rad(-16,-24,69,'#ff8878','#ff3946','#f20632','#ff9291'));
   path('M-55 13 L-2 -56 L-34 18Z','#ffb98136');
   path('M-54 10 L-8 -48',null,'#fff5dcc2',2.8);
   for(const [x,y,a] of [[0,-32,0],[-15,-12,.32],[13,-11,-.28],[-36,7,.6],[-16,17,.31],[6,19,-.12],[29,9,-.54]]){
    c.save();c.translate(x,y);c.rotate(a);
    path('M0 -8 C-17 10 15 10 0 -8Z','#ffada272');
    path('M0 -9 C-15 9 15 9 0 -9Z',lin(-4,-3,4,4,'#88323d','#330c1b','#180818'));
    disk(-1.7,-1,1,2,'#ffe5b9cd',.3);c.restore()
   }
   shine(-26,-24,7)
  }else if(k===42){
   // Kiwi. Radiating fibres and alternating seed rings surround the soft core.
   c.rotate(.34);
   disk(0,2,59,66,lin(-52,0,59,5,'#713313','#d49037','#9d5c1b','#61240f'));
   for(let i=0;i<46;i++){
    const a=i*2.4;
    disk(57*Math.cos(a),2+65*Math.sin(a),3.1,1.1,i%2?'#683311':'#d6a04b',a+.45)
   }
   c.translate(-2,-6);
   disk(0,0,57,60,'#824714');
   disk(0,0,54,57,rad(-8,-12,68,'#fbffac','#daff44','#8ccd16','#318f13','#20640f'));
   for(let i=0;i<50;i++){
    c.save();c.rotate(i*tau/50);
    const length=39+8*Math.cos(23*i);
    path('M-3 12 L0 '+length+' L3 12Z',i%2?'#fcffa689':'#f4ff8138');
    if(i%2) {
     const y=(i%4===1?28:35)+2*Math.sin(i*17);
     disk(0,y,2.7,5,'#2654139e',.13);
     disk(0,y-.5,2.25,4.2,'#261423',.13);
     disk(-.5,y+1.4,.9,1,'#ad8862')
    }
    c.restore()
   }
   disk(0,0,16,23,lin(0,-20,0,20,'#fffbe4','#fff9a4','#d9ed65'));
   path('M-47 -15 Q-38 -48 -8 -51',null,'#fffade9e',3);
   disk(-34,-34,10,4,'#faffdcc4',-.76);shine(-30,-37,8)
  }else if(k===43){
   // Maracujá. A dark shell frames the ivory pith and glistening pulp.
   leaf(3,-27,57,.85,.41);leaf(2,-24,41,-.2,.37);
   c.rotate(-.16);c.translate(0,7);
   path('M-64 -10 C-67 77 65 83 64 -10Z',lin(-61,0,65,4,'#451438','#a62a68','#531344','#260f34'),'#41132e',2);
   path('M-56 6 Q-47 34 -17 42',null,'#e9729c81',4);
   for(let i=0;i<18;i++)disk(i*47%82-42,30+7*Math.cos(i*18)-.007*(i*47%82-42)**2,1.5,1,'#f1a16b77');
   c.translate(0,-11);c.scale(1,.75);
   disk(0,0,65,63,lin(-52,-46,47,35,'#833262','#ce5181','#751542','#491237'));
   disk(0,0,59,57,rad(-18,-22,76,'#fff9ea','#ffedb1','#fffcdc','#ffc97c'));
   disk(0,0,47,46,'#fc8900');
   for(let i=0;i<15;i++){
    const a=tau*i/15;
    disk(39*Math.cos(a),38*Math.sin(a),10+2*Math.sin(i*19),11,'#ff9700',a)
   }
   for(let ring=0;ring<3;ring++){
    const n=[3,7,11][ring],r=[9,23,37][ring];
    for(let i=0;i<n;i++){
     const a=i*tau/n+ring*1.82+.08*Math.cos(17*i),dist=r+2.2*Math.sin(i*11+ring),
           x=dist*Math.cos(a),y=dist*Math.sin(a),t=a+.68*Math.sin(27*i);
     disk(x,y,10,12,rad(x-3,y-6,15,'#fffa71','#ffc000','#ef6800'),t);
     disk(x+1,y+1,5.2,6.2,'#ca5504',t);disk(x,y,4.3+.5*Math.cos(14*i),5.7,'#331522',t);
     disk(x-1.4,y-2.7,1.8,1.5,'#fff7bdba');disk(x-4,y-7,3,1.3,'#fffbd4c9',-.52)
    }
   }
   path('M-54 -15 Q-51 -34 -27 -44',null,'#fffcf0',4);shine(-34,-32,10)
  }else if(k===70){
   // Caju. The nut hooks underneath the flared, red base of the apple.
   leaf(8,-48,58,1.35,.39);leaf(7,-46,43,-1.17,.34);
   c.rotate(.19);
   path('M-1 -42 Q3 -56 -5 -65',null,'#6d3712',7);
   path('M-2 -44 Q0 -56 -6 -64',null,'#dfa949',2);
   path('M-10 25 C-27 28 -27 58 -6 65 C12 71 31 59 26 46 Q21 36 11 44 Q2 51 3 40 L8 29Z',
    lin(-15,27,13,65,'#563219','#a27339','#cfad67','#77522a'),'#56301c',2.6);
   path('M-17 39 C-22 59 10 78 23 50 Q3 66 -17 39','#6542247d');
   path('M-11 38 Q-10 56 7 56 Q17 55 21 47',null,'#58341196',2.5);
   path('M-14 42 Q-13 50 -6 54',null,'#fff1bfaa',3);
   const apple='M0 -51 C33 -52 29 -23 45 -6 C68 19 38 46 10 34 Q0 30 -12 36 C-45 47 -63 18 -45 -9 C-27 -33 -32 -50 0 -51Z';
   path(apple,rad(-11,-42,83,'#fff77c','#ffbe0b','#ff6510','#f32b08','#ba1213'),'#be420a',2.1);
   c.save();c.clip(new Path2D(apple));
   for(let i=0;i<81;i++)disk(i*37%103-50,i*53%89-51,1.1,1.5,'#fff5a64b');
   path('M19 -35 C21 -8 52 12 26 32 Q41 4 19 -35','#a9002247');
   path('M-20 -28 C-21 -17 -45 2 -32 22 Q-37 7 -20 -5Z','#ffefa864');
   path('M-39 9 Q-32 37 -4 29 Q-34 42 -39 9','#ffcc4e8f');
   disk(-18,-26,5,12,'#fffeddcf',.54);disk(-29,-9,3.5,4,'#ffffe9bc');
   c.restore();shine(-22,-23,8)
  }else if(k===71){
   // Acerola. Three rounded lobes meet in a small dimple at each stem.
   path('M-37 8 Q-25 -48 14 -58 M20 22 Q35 -29 9 -55',null,'#4b6013',5);
   leaf(3,-51,64,-1.91,.35);leaf(10,-54,51,1.83,.37);
   for(const [x,y,r,a] of [[22,-18,.97,.18],[-30,6,.95,-.33],[17,29,1.14,.13]]){
    c.save();c.translate(x,y);c.rotate(a);c.scale(r,r);
    path('M-6 -24 C-22 -35 -41 -16 -36 6 C-33 24 -17 31 -5 27 C8 36 24 26 27 21 C50 -1 31 -37 11 -27 Q3 -23 -6 -24Z',
     rad(-16,-14,44,'#ffaf74','#ff4826','#de001a','#8b0020'),'#a40b15',2);
    path('M4 -20 C-17 -18 -24 9 -9 24 C6 38 23 20 24 4 Q24 -16 4 -20',
     rad(2,-7,36,'#ff7964','#ff1628','#bd0018','#7f0625'));
    path('M10 -18 Q30 -8 21 22 Q39 -4 10 -18','#ff4e315c');
    disk(3,-20,9,4,'#850815');path('M3 -20 Q2 -30 9 -34',null,'#516211',4);
    leaf(3,-20,17,-1.35,.29);leaf(3,-20,14,1.75,.32);
    disk(-22,-11,8,4,'#ffeed7ee',-.68);disk(-27,-2,3,2.6,'#fff8d6b3');
    disk(-3,-7,6,3,'#fff8e6a1',-.75);path('M-7 23 Q4 30 14 20',null,'#ff70917b',2.5);
    c.restore()
   }
   shine(-47,-1,7);shine(12,21,8)
  }else if(k===72){
   // Cacau. Deeply furrowed skin and two rows of pulp around the beans.
   c.save();c.translate(-21,-7);c.rotate(-.27);
   path('M1 -40 Q1 -49 -7 -58',null,'#643210',7);
   const pod='M0 -49 C-43 -54 -52 -2 -24 34 L0 61 L21 34 C54 -9 37 -52 0 -49Z';
   path(pod,lin(-41,1,37,2,'#74240c','#ee4b0b','#ffbf11','#ac280a','#62120c'),'#812512',2.5);
   for(let n=-2;n<=2;n++){
    const x=n*16;
    path('M0 -48 C'+(x*1.64-10)+' -43 '+(x*1.22-14)+' 11 0 57 C'+(x*1.22+11)+' 16 '+(x*1.64+8)+' -43 0 -48',
     lin(-7,-48,-15,48,'#ff9920','#ffd334','#f26604','#b82402'),'#b23908',1.7)
   }
   path('M-31 -9 Q-30 -28 -16 -38 M-16 -14 Q-13 -32 -5 -41',null,'#fffec887',3.2);
   c.restore();leaf(-14,-33,50,.85,.4);
   c.translate(16,5);c.rotate(.62);
   path('M0 -64 C-40 -64 -59 -6 -27 34 L-2 70 L24 40 C55 -4 42 -61 0 -64Z',
    lin(-42,0,38,0,'#9c2d06','#f58402','#ffc527','#ed6103','#88260d'),'#78240b',2.4);
   path('M-1 -59 C-36 -62 -50 -7 -24 30 L-2 59 L21 32 C46 -9 36 -58 -1 -59Z',
    lin(-35,0,39,0,'#eba03f','#fff198','#ffda51','#ef8835'));
   disk(-2,-5,28,47,rad(-8,-20,52,'#91432b','#73311d','#bc681c'));
   for(let i=0;i<5;i++)for(let side of [-1,1]){
    const r=12.4-1.25*(i-2)**2,x=-2+side*r,y=-39+i*17+side*2;
    disk(x,y,r+1.7,12.2,rad(x-3,y-5,16,'#fff','#fffcd9','#ebc19c','#ae6f3e'),side*(2-i)*.21);
    disk(x-3,y-5,r*.55,2.7,'#fff',-.42)
   }
   path('M-30 -22 Q-25 -48 -10 -52',null,'#fffad1',3);shine(-20,-43,8)
  }else if(k===73){
   // Graviola. Soft, bent spines follow the edge of the pear-shaped fruit.
   leaf(9,-41,49,1.21,.42);
   c.rotate(.36);
   path('M-1 -39 Q4 -50 -9 -66',null,'#46560d',7);
   path('M-3 -45 Q-1 -54 -11 -64',null,'#b59a30',2.2);
   const half='M0 -47 C37 -62 71 -26 48 15 C34 40 17 56 -3 62 C-26 57 -65 6 -56 -21 C-49 -46 -27 -56 0 -47Z';
   path(half,rad(-26,-28,84,'#d0e936','#75bd09','#218722','#0c5722'),'#114f13',2.4);
   for(const [x,y,a] of [[-46,-39,-.65],[-55,-26,-1.1],[-56,-12,-1.4],[-54,4,-1.83],[-47,18,-2.08],
    [-40,30,-2.29],[-29,43,-2.44],[-17,54,-2.62],[-4,60,-2.87],[11,55,2.9],[25,46,2.68],[35,34,2.49],
    [45,19,2.23],[52,5,2],[55,-8,1.61],[54,-23,1.23],[48,-36,.86],[38,-44,.54],[24,-49,.39],[10,-49,.16],
    [-15,-49,-.18],[-32,-47,-.46]]){
    c.save();c.translate(x,y);c.rotate(a);
    path('M-6 3 Q0 2 3 -10 Q7 -6 6 4',lin(-4,0,6,0,'#c7ef51','#66b420','#236514'),'#236417',1.35);
    path('M-2 2 L2 -5',null,'#eaf78e9c',1.6);c.restore()
   }
   c.translate(-2,-3);c.scale(.83,.84);
   path(half,rad(-8,-11,64,'#fff','#fffde2','#e8f6a8'),'#b2de32',4);
   path('M0 -47 Q-9 -4 -3 48 Q6 -1 0 -47','#e8dba7');
   for(let s of [-1,1])for(let i=0;i<3;i++){
    const x=s*[23,29,17][i],y=-25+24*i+(s>0?3:-1);
    c.save();c.translate(x,y);c.rotate(s*(.68+i*.6));
    disk(0,1,9,17,rad(-2,-2,16,'#e0ce86','#f6ebbd','#fffff3'));
    path('M0 -11 C-13 -1 -4 12 2 10 Q12 6 0 -11',lin(-6,-6,5,4,'#624431','#231523','#050b11'));
    disk(-2,-2,1.6,4,'#fff2ca9f',.11);c.restore()
   }
   shine(-40,-29,10)
  }else if(k===74){
   // Cupuaçu. A velvety russet shell surrounds thick curls of white pulp.
   leaf(-15,-41,60,1.11,.32);leaf(-15,-41,54,1.53,.34);
   c.save();c.translate(-26,-5);c.rotate(.23);
   path('M-1 -44 Q0 -53 -7 -59',null,'#653017',8);
   const skin='M1 -51 C-32 -52 -41 -22 -38 9 C-36 43 -12 55 -1 57 C12 55 36 43 38 9 C41 -22 32 -52 1 -51Z';
   path(skin,rad(-14,-24,70,'#e49e5c','#b36430','#813614','#4c1b0c'),'#5e270f',2.7);
   c.clip(new Path2D(skin));
   for(let i=0;i<230;i++)disk(i*31%79-40+3*Math.cos(13*i),i*43%109-52+4*Math.sin(17*i),.55+i%3*.4,1.3,i%2?'#ffdd9564':'#5c1e0b57',.13);
   path('M-29 -13 Q-30 -33 -9 -43',null,'#ffde985e',4.2);
   c.restore();c.translate(19,18);c.rotate(.39);
   path('M-46 0 C-44 33 -20 46 0 48 C21 47 43 32 46 0Z',
    lin(-42,9,40,-1,'#723011','#bf6724','#742d11','#481c0d'),'#4a1b0b',2.6);
   for(let i=0;i<40;i++)disk(i*29%62-31,29+(i*19%10)-.01*(i*29%62-31)**2,1.3,.86,'#ffe3ae73');
   disk(0,-2,47,34,'#70290b');disk(0,-3,44,31,lin(0,-31,0,28,'#ffe19e','#fff7d4','#ffc382'));
   disk(0,-4,38,26,rad(-5,-1,37,'#73270c','#9d4020','#e3923b'));
   for(const [x,y,a] of [[-23,-13,-.17],[0,-22,.45],[20,-14,.94],[21,1,-.52],[-18,2,.24],[1,5,-.23]]){
    c.save();c.translate(x,y);c.rotate(a);
    path('M-13 8 C-21 -10 -9 -21 1 -19 C14 -18 19 -9 12 8 Q6 24 -3 17 Q-10 18 -13 8',
     rad(-5,-8,26,'#fff','#fffef0','#f2e1bc','#ba8055'),'#e9cc9c',.8);
    path('M-7 5 Q-11 -10 -1 -14',null,'#fff',3.7);c.restore()
   }
   shine(-25,-23,8)
  }else if(k===75){
   // Taperebá. A bunch of small, golden ovals on a spray of paired leaves.
   path('M-38 4 Q-27 -52 15 -56 M24 3 Q30 -27 5 -54 M-1 16 Q16 -15 6 -46',null,'#605a0c',5);
   leaf(-20,-32,49,-1.29,.36);leaf(-11,-46,43,-1.17,.39);
   leaf(3,-50,51,1.36,.32);leaf(17,-32,50,1.45,.35);
   for(const [x,y,a,r] of [[-34,3,.39,.97],[31,2,-.37,.97],[0,28,.19,1.08]]){
    c.save();c.translate(x,y);c.rotate(a);c.scale(r,r);
    path('M0 -34 C21 -36 33 -15 29 8 C27 24 10 38 0 38 C-10 38 -26 26 -29 8 C-33 -15 -21 -36 0 -34Z',
     rad(-11,-13,49,'#ffff80','#ffdd14','#ffa302','#e56100'),'#d76a05',1.9);
    path('M20 -11 Q31 18 1 34 Q24 17 20 -11','#cf57064a');
    for(let i=0;i<17;i++)disk(i*13%40-20,i*37%43-18,1.3,.85,'#fff4a88f',.71);
    disk(0,-30,5.3,2.8,'#aa5e06');disk(-.75,-31,3.6,1.6,'#674404');
    path('M-23 2 Q-23 -17 -9 -22',null,'#fffcc781',4.3);
    disk(-15,-17,8,4,'#fffde4d6',-.77);disk(-21,-7,2.6,3,'#fffbd9da');
    c.restore()
   }
   shine(-42,-18,7);shine(-14,12,8)
  }else{
   leaf(15,-25,61,.78);leaf(7,-26,42,-.02);
   c.rotate(-.16);c.translate(0,5);
   path('M-65 -16 Q-65 53 0 58 Q65 54 65 -16Z',lin(-65,2,64,6,'#562108','#bd6129','#8a3e13','#481905'),'#461908',2);
   for(let i=-4;i<=4;i++)path('M'+i*14+' -10 q0 34 '+(-i*8)+' 56',null,'#e2954b72',2.2);
   disk(0,-14,65,39,'#713212');disk(0,-14,59,34,'#fffdee');
   disk(0,-13,43,23,lin(0,-33,0,9,'#c08c69','#fff3de','#fffdf4'));shine(-34,-33,8)
  }
  fruit.set(k,img);return img
 }
 function makeCupArt(parts){
  const key=parts.join('-');if(cups.has(key))return cups.get(key);
  const {img,c,lin,rad,path,disk,shine}=painter(320,350);
  const tones=parts.slice().sort((a,b)=>layer[b]-layer[a]).map(k=>paint[k]);
  const single=parts.length===1;
  const top=tones[0],low=tones[tones.length-1],mid=tones.length===3?tones[1]:null;
  let seed=71;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const shell='M46 113 C46 156 14 195 30 255 C46 320 106 340 160 340 C214 340 274 320 290 255 C306 195 274 156 274 113Z';
  const juice='M54 115 C54 156 23 196 39 252 C56 310 111 322 160 322 C209 322 264 310 281 252 C297 196 266 156 266 115Z';
  path(shell,lin(28,0,293,0,'#704a28cd','#fffcdc','#fff9da76','#fffefca9','#bc713cdb'),'#fffdf3',4);
  disk(160,300,92,35,lin(0,279,0,334,low[2],'#ffea9c9e','#fff'));
  disk(160,305,81,23,'#fffeefb0');
  const fill=single?[top[0],top[1],top[1],top[2]]:mid?[top[1],top[1],mid[0],mid[1],low[1],low[1],low[2]]:[top[1],top[1],top[1],low[1],low[1],low[2]];
  path(juice,lin(133,116,161,333,...fill));
  c.save();c.clip(new Path2D(juice));
  function ice(x,y,z,a,alpha){
   c.save();c.translate(x,y);c.rotate(a);c.scale(z,z);c.globalAlpha=alpha;
   path('M-26 -10 L-7 -26 Q-3 -29 3 -26 L27 -14 L27 7 L7 26 L-24 15Z',lin(-20,-20,20,23,'#ffffffb0','#ffffff0d','#ffffff8c'),'#fff5cfb3',2);
   path('M-25 -10 L-6 -26 L27 -14 L6 0Z',lin(-21,-13,21,-3,'#fffdf4','#fff6cc59','#fffafa8a'));
   path('M-22 -10 L6 0 L25 -13 M6 0 L7 22',null,'#fff9cdce',2.5);
   path('M-18 -10 L-6 -20 L11 -15',null,'#fff',3.1);
   c.restore()
  }
  ice(103,197,1.35,-.28,.34);ice(204,201,1.75,.33,.35);ice(154,265,1.13,-.36,.24);
  if(single&&(parts[0]===42||parts[0]===43)){
   const passion=parts[0]===43;
   for(let i=0;i<19;i++){
    const x=56+199*rand(),y=158+153*rand(),a=rand()*tau,r=(passion?4.1:2.6)*(.63+.67*rand());
    disk(x,y,r*1.6,r*2.1,passion?'#fa83065e':'#d8fe6866',a);
    disk(x,y,r,r*1.55,passion?'#6b2518c2':'#214315bc',a);
    disk(x-r*.3,y-r*.5,r*.46,r*.29,'#fffae791')
   }
  }
  path(shell,lin(25,0,292,0,'#48041699','#ffffff73','#fffcdc07','#ffffff00','#fffcf217','#4c061558','#fffef9b0'));
  disk(122,265,125,91,rad(122,265,106,'#fff99e5e','#ffe49c00'));
  for(let i=0;i<81;i++){
   let x=38+248*rand(),y=151+155*rand(),r=1+rand()**3*4.4;
   disk(x,y,r,r*1.22,'#860c2426');disk(x-.6,y+1,r*.88,r,'#ffffdb4a');disk(x-r*.32,y-r*.35,.55*r,.43*r,'#fffde1c9')
  }
  c.restore();
  disk(160,115,116,55,lin(0,57,0,170,'#944018','#fff5cc','#d97719','#fff'));
  disk(160,113,113,53,'#fff9db');
  disk(160,114,109,49,rad(161,135,117,top[0],top[1],top[2]));
  path('M49 110 C53 50 265 49 271 112',null,'#fff',4);
  const lay=single?[[124,81,164,-.11]]:parts.length===2?[[74,71,126,-.21],[244,69,128,.26]]:[[160,59,110,.02],[66,83,123,-.34],[251,79,123,.26]];
  for(let i=0;i<parts.length;i++){
   const [x,y,d,a]=lay[i];
   c.save();c.translate(x,y);c.rotate(a);c.shadowColor='#63140e64';c.shadowBlur=6;c.shadowOffsetY=4;
   c.drawImage(makeFruit(parts[i]),-d/2,-d/2,d,d);c.restore()
  }
  if(single){
   ice(228,97,1.12,.28,.89);ice(191,127,.87,-.35,.87);ice(83,127,.64,.24,.76)
  }else{
   ice(148,108,.97,-.33,.89);ice(201,125,.84,.08,.83);ice(108,132,.68,.24,.87)
  }
  path('M45 113 C48 183 272 185 275 113',null,'#fff1cd88',10);
  path('M45 113 C48 183 272 185 275 113',null,'#fffef8',3.8);
  path('M62 159 C17 236 47 282 68 290 Q41 238 79 168Z',lin(51,176,51,268,'#fffefaef','#fffdf49c','#fff4'));
  path('M83 186 Q65 216 70 245',null,'#ffffffa8',5);
  path('M266 159 C301 230 270 287 240 299 Q280 250 253 168Z','#fff9e693');
  path('M39 255 C69 365 257 356 281 256',null,'#fffef6c4',4);
  path('M78 310 Q147 350 218 319',null,'#fffff9da',5);
  shine(72,151,18);shine(261,254,11);shine(194,98,10);
  cups.set(key,img);return img
 }
 return {makeFruit,makeCupArt};
})();
function fruitSprite(k){return beachArt.makeFruit(k)}
function makeBlendSprite(parts){return beachArt.makeCupArt(parts)}

const sprites=[],fruitPics={};
function makeSprites(){
 for(let i=0;i<9;i++){
  const [x,y,w,h]=cuts[i],c=document.createElement('canvas');
  c.width=w;c.height=h;const k=c.getContext('2d');
  k.drawImage(glasses,x,y,w,h,0,0,w,h);
  if(i===3)k.clearRect(203,384,85,12);
  if(i===1)k.clearRect(0,340,42,52);
  sprites.push(c);
 }
 function addCup(k,parts){
  sprites[k]=makeBlendSprite(parts);
  rimXY[k]=[.5,.33,.323,.129];cuts[k]=[0,0,320,350,1.17]
 }
 for(const [key,k] of mixes)addCup(k,recipes[k-9]?.[1]||key.split('-').map(Number));
 const tropical=[40,41,42,43,70,71,72,73,74,75];
 for(const k of tropical)addCup(k,[k]);
 for(const k of [0,1,2,3,4,7,...tropical])fruitPics[k]=fruitSprite(k).toDataURL('image/webp',.94);
}

const themes=[
 ['Água de coco','#c4f9e9','#7ee6d8','#36bfc3','#087083',0],
 ['Baía azul','#9feeff','#55c3f0','#1599db','#16578c',70],
 ['Pitaya','#ffced4','#f697ae','#de638c','#a22e65',125],
 ['Uva gelada','#e6cfff','#b4a1ed','#876ad0','#5a4593',185]
];
let ww,hh,u,layoutW,startY,bw,bh,mid,px,cdim,cy,sea;
let gtime=0, aimPhase=0, aim=0, force=1, holding=false, hover=false, fx=[],arrivals=[-10,-10,-10],departing=null;
function pos(x,y){
 let t=y/H,depth=.865+.135*t;
 return {x:mid+(x-W/2)*bw/W*depth,y:startY+t*bh*depth,z:bw/W*depth}
}
function inverse(x,y){
 const t=(Math.sqrt(.865**2+.54*Math.max(0,(y-startY)/bh))-.865)/.27;
 return {x:W/2+(x-mid)*W/bw/(.865+.135*t),y:H*t}
}
function arc(c,x,y,r,fill,ry=r){
 c.fillStyle=fill;c.beginPath();c.ellipse(x,y,r,ry,0,0,PI*2);c.fill()
}
function line(c,x,y,ex,ey,color,w){
 c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(ex,ey);c.stroke();
}
function gradient(c,x,y,tx,ty,...colors){
 let grad=c.createLinearGradient(x,y,tx,ty);
 colors.forEach((col,i)=>grad.addColorStop(i/(colors.length-1),col));return grad;
}
function radial(c,x,y,r,a,b){let grad=c.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,a);grad.addColorStop(1,b);return grad}
function resize(){
 // Android can briefly report a zero-sized surface while folding.
 ww=canvas.clientWidth;hh=canvas.clientHeight;
 if(ww<40||hh<80){ww=hh=0;return}
 px=Math.min(devicePixelRatio||1,2.6,Math.sqrt(3510000/ww/hh));
 for(let c of [canvas,floor]){c.width=Math.round(ww*px);c.height=Math.round(hh*px);c.getContext('2d').setTransform(px,0,0,px,0,0)}
 mid=ww/2;
 
 const style=getComputedStyle(document.documentElement);
 const safe=clamp(parseFloat(style.getPropertyValue('--safe'))||0,0,hh*.2);
 const nav=clamp(parseFloat(style.getPropertyValue('--nav'))||0,0,hh*.2);
 u=Math.min(ww/383,(hh-safe-nav)/794,1.46);
 layoutW=Math.min(ww-25*u,464*u);
 let root=document.documentElement.style;root.setProperty('--un',u+'px');root.setProperty('--m',layoutW+'px');
 const low=nav+7*u;
 startY=safe+(hh-safe-nav)*.308+21*u;
 bw=Math.min(ww-30*u,510*u,(hh-safe-nav)*.603);
 bh=hh-startY-low-87*u;
 cy=startY-98*u;
 cdim=Math.min((layoutW+8*u)/3*1.045,(cy-safe-88*u)/.765);
 $('customers').style.top=cy+'px';
 $('tip').style.top=pos(300,618).y+'px';
 buildScene()
}
function rounded(c,points,r){
 c.beginPath();
 const a=points[points.length-1],b=points[0];c.moveTo((a[0]+b[0])/2,(a[1]+b[1])/2);
 points.forEach(([x,y],i)=>{let n=points[(i+1)%points.length];c.arcTo(x,y,n[0],n[1],r)});
 c.closePath();
}
function contour(c,e=0,shift=0){
 const top=bw*.4325,side=bw*.5;
 rounded(c,[[mid-top-e,startY-e+shift],[mid+top+e,startY-e+shift],[mid+side+e,startY+bh+e+shift],[mid-side-e,startY+bh+e+shift]],22*u+e*.6)
}
// Permanent upgrades extend the awning, light the edges and gild the launcher.
function drawAwning(c,rank){
 if(rank<2)return;
 const height=20*u,w=38*u,red=rank===2||rank===5;
 c.save();
 for(let i=-1;i<=ww/w+1;i++){
  const x=w*i;
  const shade=i%2?['#ffffd7','#fff2bc','#ffc879']:red?['#f92e29','#ff684c','#d02117']:['#03778d','#14cbc2','#037686'];
  c.beginPath();c.moveTo(x,-1);c.lineTo(x+w+.5,-1);c.lineTo(x+w,height*.46);c.quadraticCurveTo(x+w*.5,height*1.3,x,height*.46);c.closePath();
  c.fillStyle=gradient(c,x,0,x,height,...shade);c.shadowColor='#5f1f04b0';c.shadowBlur=3*px*u;c.shadowOffsetY=3*px*u;c.fill();c.shadowColor='transparent';
  c.strokeStyle=rank>=4?'#ffe86d':'#ffe9ac';c.lineWidth=1.35*u;c.stroke()
 }
 c.restore()
}
function drawTrim(c,rank){
 if(rank<2)return;
 c.save();
 const center=pos(300,859);
 c.translate(center.x,center.y);
 for(let j=0;j<rank;j++){
  const dx=(j-(rank-1)*.5)*14*u;
  c.save();c.translate(dx,Math.abs(dx)*.045);
  c.beginPath();
  for(let i=0;i<10;i++){
   const a=i*Math.PI/5,r=u*(i%2?2.95:6);
   c.lineTo(Math.sin(a)*r,-Math.cos(a)*r)
  }
  c.closePath();c.strokeStyle='#934407';c.lineWidth=2*u;c.stroke();c.fillStyle=gradient(c,0,-6*u,0,6*u,'#ffffbf','#ffdd27','#f9890c');c.fill();c.restore()
 }
 c.restore();
 if(rank<3)return;
 for(const sign of [-1,1]){
  const n=rank===3?5:8;
  for(let i=0;i<n;i++){
   const a=(i+.45)/n;
   const tx=mid+sign*(bw*(.4325+a*.0675)+8*u),ty=startY+bh*a;
   const hue=rank>=5?['#f84163','#36ebdc','#feb02b'][i%3]:'#ffb62f';
   arc(c,tx,ty,4.6*u,'#994510');arc(c,tx,ty,3.75*u,hue);
   arc(c,tx,ty,10*u,radial(c,tx,ty,10*u,'#fff6b49c','#ffcd6500'));
   arc(c,tx,ty,2.15*u,'#fffbdc')
  }
 }
}

const coastPics=[],facePics=[];
const finishes=[
 null,['Céu de Canoa','#cdf8ff','#6cd6ff','#2d97db','#10428e'],
 ['Luz do Farol','#ffdfbc','#ffb49f','#c06894','#683763'],
 ['Água do Rio','#d8fbc2','#82e9a8','#25ad93','#075657']
];
const planks=[
 null,
 [['#6ed0d5','#2d9aac','#175377'],['#8aebde','#379faf','#1a6979']],
 [['#ffe5b6','#ffb06e','#e97954'],['#fcce92','#ee9452','#d9654b']],
 [['#d8894c','#96482c','#592318'],['#f8a34c','#a95b26','#61260c']]
];
function prepareCoasts(){
 function shot(image,x,y,w,h,width){
  const cc=document.createElement('canvas');cc.width=width;cc.height=Math.round(width*h/w);
  cc.getContext('2d').drawImage(image,x,y,w,h,0,0,cc.width,cc.height);
  return cc.toDataURL('image/webp',.91)
 }
 coastPics.push(shot(beach,0,0,beach.width,beach.height,800));
 for(let i=0;i<3;i++)coastPics.push(shot(shores,0,512*i+2,1024,508,820));
 for(let i=0;i<15;i++){
  const [src,...box]=portrait(i);
  facePics.push(shot(src,...box,200))
 }
}
function portrait(who){
 return who>=6?[visitors,...guestCuts[who-6]]:[crowd,who%3*400,who<3?0:392,400,who<3?385:398]
}
function kioskTop(c,id,level){
 if(!id){drawAwning(c,level);return}
 c.save();c.scale(u,u);
 const w=ww/u;
 if(id===1){
  // Woven blue beam and the folded pennants of the surf kiosk.
  c.fillStyle=gradient(c,0,0,0,12,'#00868a','#6ff5f2','#119eb2','#024758');c.fillRect(0,0,w,12);
  for(let j=-1;j<w/24+1;j++){
   const x=j*24;
   c.fillStyle=['#ff5223','#ffc230','#00b8ca','#fff5c4'][(j+4)%4];
   c.beginPath();c.moveTo(x,6);c.lineTo(x+22,6);c.lineTo(x+9,20+5*Math.sin(j*1.3));c.closePath();c.fill();
   c.strokeStyle='#70351688';c.lineWidth=1;c.stroke();
   c.fillStyle='#ffffff57';c.fillRect(x,6,22,2)
  }
 }else if(id===2){
  for(let x=-1;x<w+34;x+=34){
   const stripe=Math.round((x+1)/34)%2;
   c.fillStyle=gradient(c,x,0,x+34,18,...(stripe?['#892554','#ff6390','#af1752']:['#ffa24c','#fff5b4','#ffc755']));
   c.beginPath();c.moveTo(x,-1);c.lineTo(x+35,-1);c.lineTo(x+35,12);c.quadraticCurveTo(x+18,29,x,12);c.closePath();c.fill();
   c.lineWidth=1.5;c.strokeStyle='#ffe59a';c.stroke()
  }
 }else{
  c.fillStyle=gradient(c,0,0,0,15,'#8a481a','#f6cb79','#a36c20','#58350f');c.fillRect(0,0,w,15);
  for(let x=-8;x<w+15;x+=4){
   c.fillStyle=['#1c5f3b','#67a12e','#b7ca54','#488335'][Math.abs(Math.floor(x/4))%4];
   c.beginPath();c.moveTo(x,0);c.lineTo(x+10,0);c.quadraticCurveTo(x+10,9,x-4,17+6*Math.sin(x*1.8));c.closePath();c.fill()
  }
 }
 if(level>=3)for(let x=16;x<w;x+=36){
  arc(c,x,12,10,radial(c,x,12,10,'#ffef5f','#ffc10000'));
  arc(c,x,12,3.2,'#fffad6')
 }
 c.restore()
}
function counterStamp(c,id){
 c.save();c.translate(mid,startY+bh*.444);c.scale(bw/405,bw/440);c.globalAlpha=.18;
 c.strokeStyle='#fff';c.fillStyle='#fff';c.lineWidth=4;c.lineCap='round';c.beginPath();c.arc(0,0,57,0,2*PI);c.stroke();
 if(!id){
  for(let j=0;j<8;j++){c.rotate(PI/4);c.beginPath();c.moveTo(8,3);c.arc(0,0,49,.066,PI/4-.066);c.closePath();c.fill()}
 }else if(id===1){
  c.fill(new Path2D('M-36 13Q-12 25 39 12L26 27H-22ZM-4 7L-3 -39Q-12 -7 -32 6ZM2 8L3 -36Q31 -12 27 5Z'))
 }else if(id===2){
  c.fill(new Path2D('M-18 34L-9 -9H9L18 34ZM-18 -26L0 -40L18 -26Z'));
  c.strokeRect(-10,-23,20,12);c.fillRect(-20,32,40,4);
  for(const d of [-1,1]){line(c,16*d,-17,40*d,-25,'white',3);line(c,16*d,-16,40*d,-9,'white',3)}
 }else{
  c.stroke(new Path2D('M-34 34Q-2 9 25 -30 M-27 27Q-52 -36 33 -34Q34 36 -27 27 M-17 16V-10 M-1 2V-22 M-13 17L13 15 M1 1L23 -4'))
 }
 c.restore()
}
function showCurrent(c,p){
 const m=p.motion;if(!m)return;
 c.save();c.lineCap='round';c.lineWidth=2.1*u;
 c.strokeStyle=p.kind===2?'#fff8d889':'#064b6659';c.setLineDash([3*u,6*u]);
 if(p.kind===2){
  const pt=pos(m.x,m.y);
  c.beginPath();c.ellipse(pt.x,pt.y,Math.abs(m.dx)*pt.z,m.ellipse*(bh/H)*(.865+.27*m.y/H),0,0,2*PI);c.stroke();
  arc(c,pt.x,pt.y,3.8*u,'#934a2e');arc(c,pt.x,pt.y,2.4*u,'#ffdc88')
 }else{
  const a=pos(m.x-m.dx,m.y-m.dy),b=pos(m.x+m.dx,m.y+m.dy);
  line(c,a.x,a.y,b.x,b.y,c.strokeStyle,c.lineWidth)
 }
 c.setLineDash([]);
 for(let i=1;i<=3;i++){
  const t=i*.082,angle=m.phase+2*PI*(game.s.travel-t)/m.period;
  const pt=pos(m.x+m.dx*Math.sin(angle),m.y+m.dy*Math.sin(angle)+(m.ellipse||0)*Math.cos(angle));
  c.strokeStyle='#ffffdf';c.globalAlpha=.58-i*.132;c.lineWidth=u*1.55;
  c.beginPath();c.ellipse(pt.x,pt.y,p.r*pt.z*(.95+.12*i),p.r*pt.z*(.83+.1*i),0,0,2*PI);c.stroke()
 }
 c.restore()
}

// Work in the counter plane, with a radius of 50 units. Rotations and
// perspective are applied after baking, so a moving pin can share its art.
const localPinTiles=new Map();
function bakeLocalPin(kind,L,k){
 const img=document.createElement('canvas');
 const w=Math.ceil((L+72)*k),h=Math.ceil(75*k);
 img.width=w*2;img.height=h*2;
 const g=img.getContext('2d');
 g.setTransform(k,0,0,k,w,h);g.lineCap='round';g.lineJoin='round';
 function paint(path,fill,edge,weight=1){
  if(typeof path==='string')path=new Path2D(path);
  if(fill){g.fillStyle=fill;g.fill(path)}
  if(edge){g.strokeStyle=edge;g.lineWidth=weight;g.stroke(path)}
  return path
 }
 function hull(r,y,fill,edge,weight,x=0){
  const b=new Path2D();
  b.arc(x+L,y,r,-PI/2,PI/2);b.arc(x-L,y,r,PI/2,PI*1.5);b.closePath();
  return paint(b,fill,edge,weight)
 }
 const along=(...stops)=>gradient(g,-L-44,-30,L+44,30,...stops);
 const down=(...stops)=>gradient(g,0,-48,0,43,...stops);
 const gold=along('#bc5917','#ffcb3e','#ffffd0','#ffb020','#fffda1','#de6d16');
 for(let j=6;j>0;j--)hull(48+j*1.7,6+j*1.25,'#072d4618',null,1,3+.7*j);
 const silhouette=hull(50,0,kind===3?'#482118':'#04273e');
 g.clip(silhouette);
 hull(47,-2,kind===3?'#8e3e1e':down('#107f89','#083046','#076274'));
 if(kind===1){
  // Tinted rail, ivory pin line and a varnished turquoise deck.
  hull(46,-4,gold);
  const deck=hull(40,-4,down('#034867','#00cbb2','#04bdb7','#04798f','#03435e'),'#fffae1',4);
  g.save();g.clip(deck);g.translate(0,-4);
  for(const side of [-1,1]){
   g.save();g.scale(side,1);
   for(const [x,wid,col] of [[-18,9,'#fff8c5'],[-8,11,'#ffcf18'],[4,29,'#ff4538'],[34,4,'#fffae9']]){
    const u=L*.57+x;
    paint(`M${u-21} -44 h${wid} l42 88 h${-wid}Z`,col)
   }
   g.restore()
  }
  line(g,-L-42,0,L+42,0,'#00375b85',7);
  line(g,-L-42,-1,L+42,-1,'#fff8b6',3);
  // Wax at the tail and two swept fins.
  g.save();g.translate(-L,0);
  for(let row=-2;row<=2;row++)for(let i=0;i<5;i++)
   arc(g,-25+i*8+Math.abs(row)*2,row*8,1.35,'#fffcec99');
  for(const sign of [-1,1]){
   g.save();g.scale(1,sign);
   paint('M16 13 Q-8 11 -26 31 Q-6 26 6 33 Q16 29 16 13Z','#032942a3');
   paint('M17 10 Q-13 10 -28 28 Q-6 23 5 30 Q16 24 17 10Z','#ffbb1d','#092f4b',3);
   paint('M10 14 Q-5 15 -16 22 Q-2 19 10 20Z','#fff59b');g.restore()
  }
  g.restore();
  // The surf club crest is a breaking wave against a setting sun.
  arc(g,0,1,27,'#02384fbb');arc(g,0,-2,26,'#fff9d7');arc(g,0,-2,22,'#024768');
  arc(g,5,-6,13,gradient(g,0,-20,0,8,'#ffef25','#ff9a00','#fb4525'));
  paint('M-21 6 C-10 3 -9 -23 10 -12 C4 -13 1 -9 2 -4 C5 6 14 4 20 0 C12 18 -14 23 -21 6Z','#ffffe8');
  paint('M-18 9 Q-12 8 -5 -5 Q-5 10 13 9 Q-2 23 -18 9Z','#00b8d4');
  g.fillStyle=down('#09264870','#ffffff54','#ffffff03','#03193255','#08293c94');
  g.fillRect(-L-43,-42,2*L+86,85);
  g.restore();
  hull(37,-4,null,'#ffffff45',2);
  paint(`M${-L-24} -24 Q${-L-19} -35 ${-L} -35 H${L-9}`,null,'#fffef097',5);
  paint(`M${L+25} 13 Q${L+21} 22 ${L+8} 26`,null,'#99fff997',3)
 }else if(kind===2){
  // Circular rescue float. The light and both seams run over all four wraps.
  arc(g,0,-3,47,gold);
  g.save();g.translate(0,-4);
  arc(g,0,0,44,'#8e1c1b');arc(g,0,0,42,'#ff3923');
  for(let j=0;j<4;j++){
   g.rotate(PI/2);
   const b=new Path2D();b.moveTo(0,0);b.arc(0,0,42.7,-.365,.365);b.closePath();
   paint(b,'#fff9db','#af331f',1.3)
  }
  const tube=g.createRadialGradient(0,0,18,0,0,43);
  for(const [t,col] of [[0,'#470225c9'],[.27,'#890d2138'],[.49,'#fffdda28'],[.72,'#fff5aa52'],[1,'#99200e9c']])
   tube.addColorStop(t,col);
  arc(g,0,0,43,tube);
  arc(g,0,0,43,gradient(g,-27,-33,21,36,'#fffcea99','#fffad000','#68022286'));
  for(const [radius,a,b,color,width] of [[35,3.32,4.86,'#fffefaad',4.8],[35,5.03,5.22,'#fffdebcd',4],[38,.18,1.3,'#fff4b76b',2]]){
   const q=new Path2D();q.arc(0,0,radius,a,b);paint(q,null,color,width)
  }
  // Recessed blue enamel, a brass bezel and an ivory anchor.
  arc(g,0,1,24,'#83211c');arc(g,0,0,22,gold);
  arc(g,0,0,19,gradient(g,-6,-18,5,19,'#032740','#096280'));
  const ink='#fff6b2';
  arc(g,0,-10,5.3,ink);arc(g,0,-10,2.1,'#033956');
  line(g,0,-6,0,13,ink,4.5);line(g,-6,-2,6,-2,ink,3.6);
  paint('M-13 3 L-6 5 L-9 7 Q0 15 9 7 L6 5 L13 3 L13 11 L11 9 Q7 13 0 16 Q-7 13 -11 9 L-13 11Z',ink);
  g.restore()
 }else{
  // Cedar grain follows the long axis. Draw the end grain separately.
  const bark=hull(45,-4,down('#a03e11','#ffba58','#dd7126','#a04013','#592111'));
  g.save();g.clip(bark);g.translate(0,-4);
  for(let i=0;i<12;i++){
   const y=-40+i*7.2,x=-L-50+i%3*19,a=L+45-i%4*14;
   const grain=`M${x} ${y} Q${-L*.5} ${y+9*Math.sin(i)} 0 ${y} T${a} ${y-3}`;
   paint(grain,null,i%3===0?'#70261085':'#64220f59',i%3===0?3.8:2);
   g.save();g.translate(0,-2.5);paint(grain,null,'#ffd78763',1.7);g.restore()
  }
  arc(g,2,4,24,'#ffba5859',11);arc(g,2,3,18,'#85360f',8);
  arc(g,3,2,15,'#dd6d1c',6);arc(g,4,2,9,'#87300c',4);
  line(g,-L-12,-30,L-10,-30,'#ffe7a179',5);
  g.restore();
  for(const side of [-1,1]){
   g.save();g.scale(side,1);g.translate(L,0);
   if(side===1){
    arc(g,19,-3,27,'#742e0f',41);
    arc(g,20,-4,23,down('#ffe391','#ffb54c','#c06726'),37);
    for(const r of [17,11,5]){
     const q=new Path2D();q.ellipse(20,-3,r,r*1.6,-.07,0,PI*2);
     paint(q,null,'#994318ac',2.1)
    }
    paint('M40 10 L29 6 L32 11 L23 12',null,'#90380bac',2.3)
   }
   // Two padded bindings with twisted strands and a dark contact edge.
   for(const u of [-21,-7]){
    const wrap=`M${u} -44 Q${u-15} -8 ${u} 41`;
    paint(wrap,null,'#582309c9',19);paint(wrap,null,down('#be7629','#ffeb98','#f6b949','#844319'),13);
    for(let i=0;i<8;i++){
     const y=-40+10.8*i,x=u-7.5*(1-((y+2)/43)**2);
     line(g,x-5,y+5,x+5,y-2,'#8c451985',2.7);
     line(g,x-4,y+7,x+5,y,'#fffacc75',2.1)
    }
   }
   const vine='M-3 40 Q-14 20 -21 5 Q-37 -14 -28 -34 Q-25 -41 -13 -43';
   paint(vine,null,'#264115',6);paint(vine,null,'#6eb515',3);
   g.translate(-24,side<0?-14:5);g.rotate(side<0?0:-.8);
   for(const a of [-1.04,.06,1.13]){
    g.save();g.rotate(a);
    paint('M0 0 Q-17 -11 -5 -35 Q16 -22 0 0Z',gradient(g,-10,-26,9,-6,'#e3f636','#73ce11','#0c792b'),'#23501e',2.6);
    paint('M0 -2 Q-1 -19 -5 -28',null,'#fcff977e',2.8);g.restore()
   }
   g.restore()
  }
 }
 return {img,w:w/k,h:h/k}
}
function drawLocalPin(c,p){
 const {kind,x,y,r,hx=0,hy=0}=p;
 if(!(bw&&bh&&r>0))return;
 const q=pos(x,y),sy=bh/H*(.865+.27*y/H),shear=(x-W/2)*bw/W*.135/H;
 const L=Math.hypot(hx,hy)*50/r,k=Math.max(.75,Math.ceil(Math.max(q.z,sy)*r*px/12.5)/4);
 const key=kind+'/'+L.toFixed(3)+'/'+k;
 let tile=localPinTiles.get(key);
 if(!tile){
  tile=bakeLocalPin(kind,L,k);
  if(localPinTiles.size>=32)localPinTiles.delete(localPinTiles.keys().next().value);
  localPinTiles.set(key,tile)
 }
 const {img,w,h}=tile,scale=r/50;
 // The midpoint correction puts the tips of the spine at pos(x +/- hx, y +/- hy).
 c.save();c.transform(q.z*scale,0,shear*scale,sy*scale,q.x+hx*hy*bw/W*.135/H,q.y+hy*hy*bh/H*.135/H);
 if(L){
  const angle=Math.atan2(hy,hx);
  c.rotate(angle);
  if(Math.cos(angle)-.53*Math.sin(angle)<0)c.scale(1,-1)
 }
 c.drawImage(img,-w,-h,w*2,h*2);
 const f=Math.max(0,Math.cos(gtime*3.6+x*.024+y*.01));
 if(f>.72){
  const u=kind===2?-25:-L+2,v=kind===2?-28:-34;
  c.globalAlpha*=((f-.72)/.28)**2;
  arc(c,u,v,8,'#ffffd8c0',1.8);arc(c,u,v,2,'#fff',7)
 }
 c.restore()
}

// Paint registered daylight, rain front and sunset panoramas only when the
// illumination changes. Each image shares the same horizon as the day layer.
let repaintHorizon,lightNow=null;
function coastLayer(c,id,style,x,y,w,h){
 if(style==='rain')c.drawImage(squall,0,512*id+3,1024,506,x,y,w,id?h:h*.901);
 else if(!id)c.drawImage(style==='dusk'?sundown:beach,x,y,w,h);
 else{
  const sheet=(id===2)===(style==='dusk')?shores:otherSky;
  c.drawImage(sheet,0,512*(id-1)+2,1024,508,x,y,w,h)
 }
}
function skyBlend(c,id,wx,x,y,w,h){
 c.save();
 coastLayer(c,id,'noon',x,y,w,h);
 if(wx.sunset>0){c.globalAlpha=wx.sunset;coastLayer(c,id,'dusk',x,y,w,h)}
 if(wx.cloud>0){c.globalAlpha=wx.cloud;coastLayer(c,id,'rain',x,y,w,h)}
 c.restore()
}
function paintLight(c,s,wx,t){
 const id=s.island,fog=wx.cloud,evening=wx.sunset*(1-fog),sun=1-fog;
 const cx=[.379,.717,.749,.29][id];
 if(sun>.01){
  // A travelling sunspot and its glints across the water.
  let phase=wx.progress;
  let x=mid+(.24+phase*.48-.5)*ww;
  let y=startY*(.33-.18*Math.sin(Math.PI*phase));
  x=x*(1-evening)+evening*sea.sunX;
  y=y*(1-evening)+evening*sea.sunY;
  const shine=114*u;
  c.save();c.globalAlpha=Math.min(1,sun*(.36+.38*evening+.08*Math.cos(t*.88)));
  const glow=c.createRadialGradient(x,y,0,x,y,shine);
  glow.addColorStop(0,'#ffffdb');glow.addColorStop(.17,evening>.4?'#ffad44aa':'#fff19688');
  glow.addColorStop(.64,'#ffd35419');glow.addColorStop(1,'#ffba2100');
  c.fillStyle=glow;c.fillRect(x-shine,y-shine,shine*2,shine*2);
  c.restore()
 }
 // Slow wash of amber or cool skylight on the counter. Reflections go
 // beneath the physical objects, leaving labels and liquids saturated.
 const rise=(1-soft9(wx.progress/.33))*sun;
 if(fog>.001||rise>.001||evening>.001){
  c.save();
  if(fog>0){
   c.globalAlpha=.33*fog;c.fillStyle=gradient(c,0,startY-25*u,0,hh,'#26396b00','#234670','#145177','#10214e');c.fillRect(0,startY-25*u,ww,hh);
  }
  if(rise>0||evening>0){
   c.globalAlpha=clamp(rise*.075+evening*.41,0,1);
   c.fillStyle=gradient(c,0,startY-20*u,0,hh,'#ffb34900','#ffaf45','#f07573','#552058');
   c.fillRect(0,startY-19*u,ww,hh);
   c.save();contour(c,-1*u);c.clip();
   const x=mid+bw*((.13+wx.progress*.72)*(1-evening)+cx*evening-.5);
   c.translate(x,startY);c.scale(1,1.75);
   c.fillStyle=radial(c,0,0,bw*.59,'#fffec2','#ffae2000');
   c.fillRect(-bw,0,bw*2,hh);c.restore()
  }
  c.restore()
 }
 if(evening>.04){
  // Warm reflected string lights on the two wooden edges of the bar.
  c.save();c.globalAlpha=evening*.82;
  for(let i=0;i<4;i++)for(const side of [-1,1]){
   const z=pos(side<0?0:600,116+i*217);
   const x=z.x+side*15.3*u,y=z.y,r=17*u;
   arc(c,x,y,r,radial(c,x,y,r,'#fff59b','#ff8e1800'));
   arc(c,x,y,2.6*u,'#fffbd1')
  }
  c.restore()
 }
}

// Tropical showers and wind over the counter. All particles use a deterministic
// birth time, so pausing, resuming or redrawing a frame never shuffles droplets.
const weatherParticles=(()=>{
 const frac=x=>x-Math.floor(x);
 const rand=n=>{
  n=Math.imul(n^n>>>16,0x7feb352d);n=Math.imul(n^n>>>15,0x846ca68b);
  return ((n^n>>>16)>>>0)/4294967296
 };
 const streaks=Array.from({length:384},(_,i)=>({
  x:rand(i*4+1),y:rand(i*4+2),speed:.83+.34*rand(i*4+3),len:.72+.59*rand(i*4+4)
 }));
 // Integrate the passing breeze rather than multiplying speed by the entire
 // session time. A gust can turn mid-flight without teleporting a leaf.
 let time=-1,flow=0;
 function windTime(t,w){
  if(time<0||t<time||t-time>1)flow=0;
  else flow+=w*(t-time);
  time=t
 }
 function leaf(c,x,y,size,a,tilt,hue,opacity){
  c.save();c.translate(x,y);c.rotate(a);c.scale(size,tilt*size);
  c.globalAlpha=opacity;
  c.beginPath();c.moveTo(-1,0);c.quadraticCurveTo(-.32,-.82,1,-.15);
  c.quadraticCurveTo(.12,.75,-1,0);c.fillStyle=hue?'#7ca818':'#d96c16';c.fill();
  c.beginPath();c.moveTo(-1,0);c.quadraticCurveTo(-.32,-.82,1,-.15);
  c.quadraticCurveTo(.28,-.23,-1,0);c.fillStyle=hue?'#c9ea4d':'#ffce41';c.fill();
  c.beginPath();c.moveTo(-1.17,.06);c.quadraticCurveTo(-.12,-.19,.72,-.13);
  c.strokeStyle='#fffcac';c.lineWidth=.1;c.stroke();c.restore()
 }
 function breeze(c,w,t,near){
  const gust=clamp((Math.abs(w.wind)-9)/18,0,1);
  if(!gust)return;
  const sign=w.wind>0?1:-1,opacity=gust*(1-w.rain*.52);
  const width=near?bw:ww,margin=85*u;
  for(let i=0;i<(near?2:4);i++){
   const k=i+(near?4:0),a=rand(1073+k),phase=3*k+t*(2.4+a);
   const q=frac(k*.284+.12+flow*(8+a*3)*u/(width+2*margin));
   const x=mid+(q-.5)*(width+2*margin);
   const y=(near?startY+bh*(.31+.24*i):startY*(.32+i*.12))+
        (Math.sin(phase)*9+Math.sin(phase*.59)*7)*u;
   if(near){
    // Behind obstacles and aiming dots, a tapered trail streams over the glass.
    const fade=opacity*(.23+.77*Math.sin(phase*.49)**2);
    c.save();c.translate(x,y);c.scale(sign*u,u);
    c.globalAlpha=.39*fade;c.fillStyle='#fffde6';
    c.beginPath();c.moveTo(-77,1);c.bezierCurveTo(-39,5,-34,-9,0,-2);
    c.bezierCurveTo(-31,-5,-42,5,-77,1);c.fill();
    c.globalAlpha=.27*fade;
    c.beginPath();c.moveTo(-51,7);c.quadraticCurveTo(-25,.2,-10,4);
    c.quadraticCurveTo(-26,2,-51,7);c.fill();c.restore();
    // Only one small leaf passes over the playfield; its size stays well
    // below a fruit garnish and it can never overlap the cups or guide.
    if(i===1)leaf(c,x,y,6*u,.22*Math.sin(phase)+sign*.34,Math.sin(phase*1.7),1,.82*opacity)
   }else{
    leaf(c,x,y,(4+4*a)*u,Math.cos(phase)*.68+sign*phase*.34,Math.sin(phase*1.7),i!==2,.93*opacity)
   }
  }
 }
 function behind(c,w,t){
  windTime(t,w.wind);
  if(w.rain<=.01&&Math.abs(w.wind)<=9)return;
  c.save();
  const top=20*u,height=startY-44*u;
  if(height<=0){c.restore();return}
  c.beginPath();c.rect(0,top,ww,height);c.clip();
  if(w.rain>.01){
   const wind=w.wind/34,span=height+32*u;
   c.lineCap='round';c.strokeStyle=w.sunset>.55?'#fff3d8':'#efffff';
   const ratio=clamp(ww/(390*u),.78,1.86);
   for(let plane=0;plane<3;plane++){
    const count=Math.min(128,Math.round([62,47,21][plane]*ratio));
    const speed=(310+plane*178)*u/span,slant=wind*(.43+.048*plane);
    c.lineWidth=u*(.65+plane*.29);c.globalAlpha=Math.sqrt(w.rain)*(.28+plane*.11);
    c.beginPath();
    for(let j=0;j<count;j++){
     const d=streaks[plane*128+j];
     const dy=frac(d.y+t*d.speed*speed)*span-16*u;
     const dx=frac(d.x+slant*dy/ww)*ww;
     const length=d.len*(6+plane*5)*u;
     c.moveTo(dx,top+dy);c.lineTo(dx+slant*length,top+dy+length)
    }
    c.stroke()
   }
  }
  c.globalAlpha=1;
  breeze(c,w,t,false);c.restore()
 }
 function surface(c,w,t){
  if(w.rain<=.01&&Math.abs(w.wind)<=9)return;
  c.save();contour(c,-3*u);c.clip();
  breeze(c,w,t,true);
  if(w.rain>.01){
   const wind=w.wind/34,color=w.sunset>.55?'#fffae3':'#f4ffff';
   const strength=Math.sqrt(w.rain);
   c.lineCap='round';
   // Each impact animation is tied to its incoming streak. Small droplets
   // remain afterwards, catching light as their two little rings dissipate.
   for(let i=0;i<42;i++){
    const p=streaks[i+268],cycle=t/(1+.82*p.len)+p.x;
    const seed=131*i+Math.imul(Math.floor(cycle),1973);
    const age=frac(cycle)*(1+.82*p.len)-.29;
    if(age<-.25||age>1.04)continue;
    const q=rand(seed+507),h=rand(seed+503),depth=.865+.135*h;
    const x=mid+(q-.5)*bw*.97*depth,y=startY+bh*h*depth;
    const size=(.52+p.y*.6)*u*depth;
    const opacity=strength*(.62+.38*p.y);
    if(age<0){
     const length=16*size,dy=age*797*u,dx=.54*wind*dy;
     c.globalAlpha=.49*opacity*Math.min(1,4+age*16);
     line(c,x+dx,y+dy,x+dx-wind*length*.54,y+dy-length,color,1.12*size);
     if(age>-.052)arc(c,x+dx,y+dy,1.2*size,color,1.75*size);
     continue
    }
    if(age<.48){
     const a=age/.48,r=(2+16*a*(2-a))*size;
     c.lineWidth=1.07*size;
     c.globalAlpha=opacity*.41*(1-a);c.strokeStyle='#15718e';
     c.beginPath();c.ellipse(x,y+.94*size,r,r*.47,0,0,2*PI);c.stroke();
     c.globalAlpha=opacity*.94*(1-a);c.strokeStyle=color;
     c.beginPath();c.ellipse(x,y,r,r*.47,0,0,2*PI);c.stroke();
     if(a>.26&&a<.82){
      c.globalAlpha=opacity*(.82-a);
      c.beginPath();c.ellipse(x,y,r*.58,r*.28,0,.2,5.1);c.stroke()
     }
     if(age<.18&&p.y>.38){
      const f=age/.18,up=4*f*(1-f);
      c.globalAlpha=(1-f*f)*opacity;
      for(let j=-1;j<=1;j++){
       const sx=x+(wind*2+j*(2+5*f))*size;
       const sy=y-(j?5:8)*up*size;
       arc(c,sx,sy,size*(1.33-f*.43),color,size*(1.93-f*.63))
      }
     }
    }
    const fade=opacity*Math.min(1,(1.04-age)*2.2);
    c.globalAlpha=fade*.36;
    arc(c,x,y+size,2.45*size,'#15556b',1.61*size);
    c.globalAlpha=fade*.8;
    arc(c,x,y,1.97*size,'#dfffff',1.48*size);
    arc(c,x-.58*size,y-.73*size,.92*size,'white',.66*size)
   }
  }
  c.restore()
 }
 return {behind,surface}
})();
function weatherBehind(c,wx,t){weatherParticles.behind(c,wx,t)}
function weatherOnTable(c,wx,t){weatherParticles.surface(c,wx,t)}

function buildScene(){
 if(!ww||!hh)return;
 const id=game.s.island;
 let c=base,pal=id&&game.s.style===0?finishes[id]:themes[game.s.style],seed=808;
 const rn=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 const sy=Math.min(1,Math.max(0,(ww/hh-.66)/1.05)),wh=Math.max(startY*1.36,ww*.5628,hh*sy);
 const wd=Math.max(ww,wh*1.7768),top=Math.min(0,(hh-wh)*.4),left=(ww-wd)/2;
 const height=id?Math.max(startY,ww/2):wh,width=id?height*2:wd;
 const offset=id?(ww>hh?Math.min(0,startY*.52-height*.5):0):top;
 const sx=(ww-width)*.5;
 c.fillStyle='#1d9391';c.fillRect(0,0,ww,hh);
 const first=weatherAt(game.s);
 skyBlend(c,id,first,sx,offset,width,height);
 sea={y:offset+height*[.509,.54,.533,.511][id],h:height*.074,
      sunX:sx+[.379,.717,.749,.29][id]*width,sunY:offset+height*[.383,.366,.425,.243][id]};
 const level=stallRank(game.s).rank;kioskTop(c,id,level);
 let half=Math.min(ww*.78,bw*.59),wing=Math.max(bw*.71,ww*.52);
 let wingY=id?startY:Math.min(startY+bh*.83,Math.max(startY,top+wh*.785));
 const deck=()=>{
  c.beginPath();c.moveTo(0,wingY+4*u);c.lineTo(mid-wing,wingY);
  c.bezierCurveTo(mid-bw*.53,wingY,mid-half*.97,startY-20*u,mid-half*.79,startY-23*u);
  c.lineTo(mid+half*.79,startY-23*u);
  c.bezierCurveTo(mid+half*.97,startY-20*u,mid+bw*.53,wingY,mid+wing,wingY);
  c.lineTo(ww,wingY+4*u);c.lineTo(ww,hh);c.lineTo(0,hh);c.closePath()
 };
 if(wingY===startY)wingY=startY-17*u;
 const lightKey=wx=>Math.round(wx.sunset*80)+Math.round(wx.cloud*80)*100;
 let painted=lightKey(first);
 repaintHorizon=wx=>{
  if(painted===lightKey(wx))return;
  painted=lightKey(wx);
  c.save();deck();c.rect(0,0,ww,hh);c.clip('evenodd');
  skyBlend(c,id,wx,sx,offset,width,height);
  kioskTop(c,id,level);c.restore()
 };
 c.save();c.shadowColor='#47210d85';c.shadowOffsetY=-4*u;c.shadowBlur=13*u;deck();c.fillStyle='#874419';c.fill();c.restore();
 c.save();deck();c.clip();
 const tones=planks[id]||[['#ffc268','#de8036','#b95625'],['#ffbc60','#d87732','#ac5023'],['#ffcb7c','#e69145','#c76a32']];
 let y0=startY-25*u;
 for(let i=0;y0<hh;i++){
  const row=(id===3?24:id===1?39:50+i*2.8)*u;
  c.fillStyle=gradient(c,0,y0,0,y0+row,...tones[i%tones.length]);c.fillRect(0,y0,ww,row+1);
  for(let l=0;l<65;l++){
   let y=y0+rn()*row,x=rn()*(ww+200*u)-170*u,len=(19+rn()*220)*u;
   c.strokeStyle=l%3?'rgba(119,43,13,'+(.035+rn()*.18)+')':'rgba(255,244,161,'+(.06+rn()*.2)+')';c.lineWidth=(.25+rn()*1.75)*u;
   c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+len*.27,y-4*rn()*u,x+len*.56,y+5*rn()*u,x+len,y);c.stroke()
  }
  line(c,0,y0+1.5*u,ww,y0+1.5*u,'#ffdd8e',2*u);line(c,0,y0,ww,y0,'#6d280d',2.7*u);
  y0+=row
 }
 c.fillStyle=gradient(c,0,startY,0,hh,'#ffec9214','#de8f3607','#6d250740','#6d25078a');c.fillRect(0,0,ww,hh);
 deck();c.strokeStyle='#723413';c.lineWidth=10*u;c.stroke();deck();c.lineWidth=6*u;c.strokeStyle='#ffdc81';c.stroke();c.restore();
 function rim(d,off,...arr){contour(c,d*u,off*u);c.fillStyle=gradient(c,mid-bw*.52,startY,mid+bw*.34,startY+bh,...arr);c.fill()}
 c.save();c.shadowColor='#331300e0';c.shadowBlur=12*u;c.shadowOffsetY=px*6*u;rim(11,5,'#6f3213','#883807');c.restore();
 rim(11,4,'#9a5323','#63200b');rim(11,0,'#772c0e','#a05311','#7b2f0d');
 rim(9.5,0,'#ffe8a0','#ffee9d','#ffc144','#ce701e','#ffdb6b','#fff0aa','#f9ae35');
 if(id===1)rim(6.5,0,'#106986','#f6ffec','#007ba0','#00467a');
 else if(id===2)rim(6.5,0,'#a02357','#ff785c','#cd3365','#63213b');
 else if(id===3)rim(6.5,0,'#634429','#ad7428','#346546','#493218');
 else rim(6.5,0,'#c67927','#edaa45','#bc5b21','#7e3414');
 rim(5,0,'#61260c','#79310b','#904018');rim(3.4,0,'#d19135','#fbe493','#fff8ca');
 rim(1.5,0,pal[4],pal[4]);rim(0,0,pal[1],pal[2],pal[3]);
 c.save();contour(c);c.clip();
 c.fillStyle=gradient(c,0,startY,0,startY+bh,'#007e8833','#ffffff13','#fffccc1a','#00617635');c.fillRect(0,0,ww,hh);
 c.save();c.translate(mid,startY+bh*.25);c.scale(1,.9);
 c.fillStyle=radial(c,0,0,bw*.71,'#ffffef4a','#fff0');c.fillRect(-bw,-bw,2*bw,2*bw);c.restore();
 for(let i=0;i<500;i++){
   let x=mid+bw*(rn()-.5),y=startY+bh*rn();
   if(i<180)line(c,x,y,x+rn()*bw*.21,y,'#faffe91b',.7*rn()*u);
   else arc(c,x,y,(.5+rn()*1.05)*u,'#fafff53d')
 }
 for(let i=0;i<18;i++){let x=mid+bw*(rn()-.68),w=rn()*72*u;c.beginPath();c.moveTo(x,startY);c.lineTo(x+w,startY);c.lineTo(x+w-bw*.56,startY+bh);c.lineTo(x-bw*.56,startY+bh);c.fillStyle=gradient(c,0,startY,0,startY+bh,'#ffffff'+(i%4?'0e':'24'),'#ffffff00','#fff1');c.fill()}
 contour(c);c.save();c.shadowColor='#123544aa';c.shadowBlur=9*u;c.shadowOffsetY=6*px*u;c.strokeStyle=pal[4];c.lineWidth=3*u;c.stroke();c.restore();
 contour(c,-6*u);c.strokeStyle='#fcfff29e';c.lineWidth=1.3*u;c.stroke();
 counterStamp(c,id);
 const boundary=pos(0,BACK),launcher=pos(300,L);
 c.fillStyle=gradient(c,0,boundary.y,0,startY+bh,pal[4]+'4f',pal[4]+'ae');c.fillRect(0,boundary.y,ww,bh);
 c.setLineDash([7*u,6*u]);line(c,boundary.x+10*u,boundary.y,ww-boundary.x-10*u,boundary.y,'#fffeccce',2*u);c.setLineDash([]);
 c.restore();
 drawTrim(c,level);
}
// Each rim has its own interior footprint, measured against the glass, not its garnish.
const rimXY=[
 [.428,.291,.328,.145],[.491,.295,.332,.145],[.448,.225,.33,.125],
 [.429,.342,.315,.128],[.48,.306,.385,.151],[.441,.312,.307,.122],
 [.497,.386,.37,.125],[.478,.376,.298,.121],[.567,.384,.217,.124]
];
function smoothLoop(c,xx,yy,start=0,len=N,closed=true){
 c.beginPath();
 let last=closed?(start+N-1)%N:start;
 c.moveTo((xx[last]+xx[start])/2,(yy[last]+yy[start])/2);
 for(let j=0;j<len;j++){
  const i=(start+j)%N,n=!closed&&j===len-1?i:(i+1)%N;
  c.quadraticCurveTo(xx[i],yy[i],.5*(xx[i]+xx[n]),.5*(yy[i]+yy[n]));
 }
 if(closed)c.closePath();
}
function water(c,b,d,h){
 const k=b.k,w=b.wave;if(!w)return;
 let amp=0;for(let i=0;i<N;i++)amp=Math.max(amp,Math.abs(w.z[i]));
 if(amp<.015)return;
 const [cx,cy,rx,ry]=rimXY[k],X=rx*d,Y=ry*h,xx=[],yy=[],baseX=[],baseY=[];
 c.save();c.translate((cx-.5)*d,(cy-.62)*h);
 const f=Math.min(1,amp*4.4);
 c.globalAlpha*=f*(k===6?.53:.94);
 // Slice through the vessel at the instantaneous waterline. The rim itself stays rigid.
 for(let i=0;i<N;i++){
  const dh=w.z[i]*Y*.97;
  baseX.push(X*cs[i]);baseY.push(Y*sn[i]);
  xx.push(X*cs[i]*(.976+dh*.044/Y));
  yy.push(Y*sn[i]-dh);
 }
 const col=colors[k];
 c.save();
 c.beginPath();c.ellipse(0,0,X*1.06,Y*1.87,0,0,2*PI);c.clip();
 c.beginPath();c.moveTo(-X,0);for(let i=N/2;i>=0;i--)c.lineTo(xx[i],yy[i]);
 for(let i=0;i<=N/2;i++)c.lineTo(baseX[i],baseY[i]);
 c.closePath();c.fillStyle=gradient(c,0,-Y,0,Y*1.84,col+'d8',col+'a0','#fff4bf7c');c.fill();
 smoothLoop(c,xx,yy);
 c.fillStyle=gradient(c,-X*b.ax,-Y*1.2,X*b.ax,1.5*Y,'#fff8d091',col+'56',col+'85','#fffdeaad');c.fill();
 c.save();c.clip();
 // Trapped bubbles and little ice chips float with the sloshing rather than the body.
 for(let j=0;j<5;j++){
  const t=2.46*j+.22*b.ax+.15*Math.sin(b.age*5+j);
  const x=X*(.67*Math.cos(t)+.30*b.ax),y=Y*(.48*Math.sin(t)+.4*b.ay)-Y*w.z[(3*j)%N]*.58;
  if(j<2&&(k===0||k===1||k===2||k===5||k===7||k===8)){
   c.save();c.translate(x,y);c.rotate(t*.5+b.ay*.46);c.beginPath();
   rounded(c,[[-X*.26,-Y*.31],[X*.23,-Y*.38],[X*.27,Y*.34],[-X*.17,Y*.33]],Y*.18);
   c.fillStyle=gradient(c,0,-Y*.4,0,Y*.4,'#fff9','#ffffeb25','#fff9');c.fill();
   c.lineWidth=X*.045;c.strokeStyle='#fffdd1a8';c.stroke();c.restore()
  }else{
   arc(c,x,y,X*.065,'#fff9d6ba',X*.04);
  }
 }
 c.restore();
 for(let i=0;i<2;i++){
  smoothLoop(c,xx,yy,i?0:8,9,false);c.lineJoin=c.lineCap='round';
  c.strokeStyle=i?'#ffeeade0':'#fffde6aa';c.lineWidth=X*(i?.103:.061);c.stroke();
 }
 smoothLoop(c,xx,yy,1,4,false);c.strokeStyle='#ffffff';c.lineWidth=X*.052;c.stroke();
 c.restore();c.restore();
}
function glass(c,k,x,y,r,angle=0,scale=1,reflection=false,wet=0,liquid=null){
 const sp=sprites[k],d=r*2*cuts[k][4],h=d*sp.height/sp.width;
 c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(angle);
 if(reflection){
  c.save();c.translate(0,h*.41);c.scale(1,-.53);c.globalAlpha*=.13;c.drawImage(sp,-d*.5,0,d,h);c.restore()
 }
 c.drawImage(sp,-d/2,-h*.62,d,h);
 if(liquid)water(c,liquid,d,h);
 c.restore()
}
// Droplets travel in counter coordinates with a separate ballistic height.
// Each jet turns over as it falls. The flat trace disappears after the juice lands.
const returns=new WeakMap();
let liquidFX=[],splatClock=-10;
function spill(b,hit,type){
 const v=hit.v,wet=visc[b.k],energy=clamp((v-137)/1030,0,1);
 if(energy<=0||liquidFX.length>125)return;
 let power=Math.sqrt(energy)/Math.pow(wet,.34);
 const dir=Math.atan2(hit.ny,hit.nx),a0=dir+(type==='glass'?0:PI);
 const count=Math.ceil(2+power*(hit.merge?12:9));
 const k=b.k, surface=rimXY[k],d=2*b.r*cuts[k][4],dh=d*cuts[k][3]/cuts[k][2];
 const cx=b.x+(surface[0]-.5)*d,cy=b.y,z0=(.62-surface[1])*dh;
 for(let i=0;i<count;i++){
  const spread=(Math.random()-.5)*2,ang=a0+spread*(type==='glass'?1.77:1.34);
  const x=clamp(cx+Math.cos(dir+spread*.68)*b.r*.57,7,W-7);
  const y=clamp(cy+Math.sin(dir+spread*.68)*b.r*.35,7,BACK-4);
  const strong=i<3,spd=(strong?108:67)+power*(65+Math.random()*250);
  const dx=Math.cos(ang)*spd,dy=Math.sin(ang)*spd*.87;
  const vz=65+(strong?345:212)*power*(.49+Math.random()*.81),g=1830;
  let time=(vz+Math.sqrt(vz*vz+2*g*z0))/g;
  const size=(1.6+Math.random()*2+power*(strong?4.5:1.8));
  // Local start position, rim height, velocity and color are kept past a merge.
  liquidFX.push({x,y,dx,dy,z0,vz,g,time,k,size,strong,t:gtime+.035*Math.random(),life:time+.47+Math.random()*.68});
 }
 if(hit.other&&!hit.merge&&v>410)spill(hit.other,{v:v*.6,nx:-hit.nx,ny:-hit.ny},'glass');
}
function drops(onTable){
 if(!liquidFX.length)return;
 const c=ctx;
 if(onTable)liquidFX=liquidFX.filter(p=>gtime-p.t<p.life);
 for(let p of liquidFX){
  const t=gtime-p.t;if(t<0)continue;
  const landed=t>=p.time;
  if(landed&&!onTable)continue;
  const at=Math.min(t,p.time);
  let x=clamp(p.x+at*p.dx,6,W-6),y=clamp(p.y+at*p.dy,8,H-60);
  let q=pos(x,y),r=p.size*q.z;
  const z=Math.max(0,p.z0+p.vz*at-.5*p.g*at*at);
  let h=z*q.z,alpha=clamp((p.life-t)*2.35,0,1);
  if(onTable){
   if(landed){
    let f=1+Math.min(1,(t-at)*18)*.34;
    c.save();c.globalAlpha=.71*alpha;
    arc(c,q.x,q.y,r*f*1.1,'#18504955',r*f*.73);
    arc(c,q.x,q.y-r*.21,r*f,colors[p.k],r*f*.63);
    arc(c,q.x-r*.25,q.y-r*.43,r*.4,'#fffada',r*.18);
    if(t-at<.11){c.globalAlpha*=1-(t-at)/.11;c.lineWidth=u;c.strokeStyle='#ffffdab3';c.beginPath();c.ellipse(q.x,q.y,r*(1+26*(t-at)),r*(.6+16*(t-at)),0,0,PI*2);c.stroke()}
    c.restore()
   }else arc(c,q.x,q.y+r*1.3,r*1.15,'#12435544',r*.52);
   continue
  }
  let dx=p.dx*q.z,dy=p.dy*bh/H-(p.vz-p.g*t)*q.z,angle=Math.atan2(dy,dx);
  c.save();c.translate(q.x,q.y-h);c.rotate(angle);
  let tail=1+Math.min(1.55,Math.hypot(dx,dy)*.0033);
  if(p.strong&&t<.12){
   const tb=Math.max(0,t-.052),sp=pos(clamp(p.x+tb*p.dx,6,W-6),clamp(p.y+tb*p.dy,8,H-60));
   const sx=sp.x-q.x,sy=sp.y-q.y+h-(p.z0+p.vz*tb-.5*p.g*tb*tb)*sp.z;
   c.save();c.rotate(-angle);c.globalAlpha=1-t/.12;c.lineCap='round';line(c,0,0,sx,sy,colors[p.k],r*1.52);line(c,0,-r*.42,sx,sy-r*.3,'#fff8c7a8',r*.35);c.restore();
  }
  arc(c,0,0,r*tail+u*.7,'#812b193b',r+u*.7);
  arc(c,0,0,r*tail,colors[p.k],r);
  arc(c,.12*r,-r*.39,r*tail*.55,'#fffad8df',r*.26);
  c.restore();
 }
}
let lesson=null,launch=null,tutorial=true,pull=0,stretchSound=0,relaxAt=-1,recoil=0,recoilAngle=0;
const slingAt=(a,tension)=>({x:300-Math.sin(a)*tension*STROKE,y:L+Math.cos(a)*tension*STROKE});
function drawSling(mark){
 const c=ctx,s=game.s,k=s.queue[0],home=pos(300,L),r=radii[k]*home.z;
 const catchup=gtime-relaxAt;
 const factor=launch?Math.cos(clamp((gtime-launch.start)/launch.duration,0,1)*PI*.5)*launch.tension:
  (holding?pull:catchup<.32?-Math.sin(catchup*49)*(.1+.23*recoil)*Math.exp(-catchup*11):0);
 const pressure=launch?launch.p*Math.max(0,factor/launch.tension):holding?force:0;
 const tight=pressure*pressure;
 const origin=slingAt(launch?launch.a:mark?aim:recoilAngle,factor),q=pos(origin.x,origin.y);
 const midY=q.y+(mark?r*.26:0),w=bw/600;
 c.save();
 // Fixed brass posts and braided silicone tubes flank the launch line.
 for(let side of [-1,1]){
  const anchor=pos(300+side*153,L-3),ax=anchor.x,ay=anchor.y,ar=16*w;
  const edge=q.x+(mark?r*.57*side:side*w*6),y2=midY+(mark?r*.19:0);
  const tx=ax+(edge-ax)*.5,ty=(ay+y2)*.5+u*(1-Math.abs(factor))*4;
  const warmth='rgb(255,'+Math.round(123-57*tight)+',29)';
  const shine='rgb(255,'+Math.round(220+34*tight)+','+Math.round(129+80*tight)+')';
  if(tight>.4){
   c.save();c.globalAlpha=(tight-.4)*.6;c.strokeStyle='#ffe05a';c.lineWidth=18*w;
   c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo(tx,ty,edge,y2);c.stroke();c.restore()
  }
  c.lineCap='round';c.lineJoin='round';
  for(let [col,size,offset] of [['#00384942',13,6],['#7b3018',11,0],[warmth,8,0],[shine,3,-2.1]]){
   c.beginPath();c.moveTo(ax,ay+offset*w);c.quadraticCurveTo(tx,ty+offset*w,edge,y2+offset*w);c.strokeStyle=col;c.lineWidth=Math.max(1.1,w*size*(1-.35*Math.abs(factor)));c.stroke();
  }
  arc(c,ax,ay+ar*.38,ar*1.11,'#05364675',ar*.87);
  arc(c,ax,ay+ar*.16,ar,'#713715',ar*.94);
  arc(c,ax,ay,ar,gradient(c,ax-ar,ay-ar,ax+ar,ay+ar,'#fff9c1','#ffbc3e','#b45d19'),ar*.93);
  arc(c,ax,ay-ar*.04,ar*.66,'#8b3816',ar*.61);
  arc(c,ax,ay-ar*.14,ar*.49,'#f6a744',ar*.45);
  arc(c,ax-ar*.14,ay-ar*.34,ar*.28,'#fff8c7',ar*.18);
 }
 if(!mark){c.restore();return}
 // The socket remains visible behind the cup as it is pulled away.
 if(holding||launch){
  c.strokeStyle='#ffffffaa';c.lineWidth=1.6*u;c.setLineDash([3*u,4*u]);c.beginPath();c.ellipse(home.x,home.y,43*w,37*w,0,0,PI*2);c.stroke();c.setLineDash([]);
 }
 const f=q.z*49;
 arc(c,q.x,q.y+4*w,f+3*w,'#4b241083',f*.85+3*w);
 arc(c,q.x,q.y,f+3*w,'#fff8c8',f*.85+3*w);
 arc(c,q.x,q.y,f+1*w,'#ca7225',f*.85+1*w);
 arc(c,q.x,q.y,f-w,gradient(c,q.x-f,q.y-f,q.x+f,q.y+f,'#fffce9','#f6aa31','#ffed94'),f*.85-w);
 arc(c,q.x,q.y,f-6*w,'#fff2c8',f*.85-6*w);
 shade(q.x,q.y,r,k);glass(c,k,q.x,q.y,r,Math.sin(aim)*factor*.06,holding?1.055:1);
 if(holding&&!launch){
  const bar=pos(510,846),len=128*w,height=16*w;
  c.fillStyle=pressure>.994?'#b84911':'#053f53';rounded(c,[[bar.x-len*.5-3*w,bar.y-3*w],[bar.x+len*.5+3*w,bar.y-3*w],[bar.x+len*.5+3*w,bar.y+height+3*w],[bar.x-len*.5-3*w,bar.y+height+3*w]],10*w);c.fill();
  c.save();rounded(c,[[bar.x-len*.5,bar.y],[bar.x+len*.5,bar.y],[bar.x+len*.5,bar.y+height],[bar.x-len*.5,bar.y+height]],7*w);c.clip();
  c.fillStyle=gradient(c,bar.x-len*.5,bar.y,bar.x+len*.5,bar.y,'#68eb85','#ebf13d','#ffc439','#ff6122');c.fillRect(bar.x-len*.5,bar.y,len*force,height);c.restore();
  if(pressure>.994){
   c.strokeStyle='#fff0a0';c.lineWidth=1.7*w;c.stroke();
  }
  c.font='bold '+14*u+'px Nunito';c.textAlign='center';c.lineWidth=2.5*u;c.strokeStyle='#024f63';c.fillStyle='#fffedf';
  const t=Math.round(100*force)+'%';c.strokeText(t,bar.x,bar.y-6*u);c.fillText(t,bar.x,bar.y-6*u);
 }else if(!launch&&tutorial&&!lesson){
  let sy=home.y+68*w+(Math.sin(gtime*4)+1)*5*w;
  c.strokeStyle='#fff6cb';c.lineWidth=4*w;c.lineCap='round';
  for(let j=0;j<2;j++){c.beginPath();c.moveTo(mid-11*w,sy+j*11*w);c.lineTo(mid,sy+(6+j*11)*w);c.lineTo(mid+11*w,sy+j*11*w);c.stroke()}
 }
 c.restore()
}
function shade(x,y,r,k){
 const wx=lightNow,low=wx.sunset;
 let c=ctx;c.save();c.globalAlpha=1-.63*wx.cloud;
 const drift=(.28-wx.progress*.5)*(1-low)+([.44,-.48,-.48,.45][game.s.island])*low;
 c.translate(x+r*drift,y+r*(.51+low*.15));c.scale(1,.47+low*.19);
 arc(c,0,0,r*1.49,radial(c,0,0,r*1.49,'#102431a6','#06343b00'));
 arc(c,-r*.13,-r*.37,r*.95,radial(c,0,0,r,'#43211499','#08181c00'));
 arc(c,r*.48,0,r*.78,radial(c,r*.48,0,r*.78,colors[k]+'75',colors[k]+'00'));c.restore()
}
// Project the travel slot once, independently of the moving capsule.
const slotPaint=new WeakMap(),bumperPaint=new WeakMap();
function drawTrack(c,p){
 const m=p.motion;
 if(!m||!bw||!bh||(!m.dx&&!m.dy))return;
 const {x,y,dx=0,dy=0}=m,{hx=0,hy=0,r}=p;
 let slot=slotPaint.get(m);
 if(!slot||slot.w!==bw||slot.h!==bh||slot.scale!==px||slot.x!==x||slot.y!==y||slot.dx!==dx||slot.dy!==dy||slot.hx!==hx||slot.hy!==hy||slot.r!==r){
  const travel=Math.hypot(dx,dy),ex=dx/travel,ey=dy/travel;
  // Elongate the slot under the bumper's spine only when aligned with the rail.
  const extension=Math.abs(ex*hy-ey*hx)<.45*r?Math.abs(ex*hx+ey*hy):0;
  const span=travel+extension;
  const a=pos(x-span*ex,y-span*ey),b=pos(x+span*ex,y+span*ey);
  const len=Math.hypot(b.x-a.x,b.y-a.y),half=len*.5,k=bw/W*(.865+.135*y/H);
  const img=document.createElement('canvas');
  img.width=2*Math.ceil((half+12*k)*px);img.height=2*Math.ceil(12*k*px);
  const g=img.getContext('2d');
  g.translate(img.width/2,img.height/2);g.scale(px,px);g.lineCap='round';
  line(g,-half,1.65*k,half,1.65*k,'#effffd9e',10*k);
  line(g,-half,0,half,0,'#21818688',10*k);
  line(g,-half,0,half,0,gradient(g,0,-4*k,0,4*k,'#07345b','#135d70','#2e9cae','#8ff8ef'),7.5*k);
  line(g,-half,.5*k,half,.5*k,'#092c53a6',3.25*k);
  // Machined stops and inset brass rivets at both ends.
  for(const side of [-1,1]){
   const x0=side*half;
   arc(g,x0,1.4*k,7.4*k,'#f2fffcb8');arc(g,x0,0,7.1*k,'#084068');
   arc(g,x0,0,5.7*k,gradient(g,x0-3*k,-4*k,x0+3*k,5*k,'#fff7c4','#edb94c','#bf641f'));
   arc(g,x0,0,3.45*k,'#163758');arc(g,x0,-.4*k,2.3*k,'#73c1cb');
   for(let j=0;j<3;j++){
    const x1=x0-side*(14+9*j)*k;
    if(side*x1<6*k)break;
    line(g,x1,-1.4*k,x1,1.4*k,'#a1fcf195',1.9*k);
   }
  }
  slot={img,w:bw,h:bh,scale:px,x,y,dx,dy,hx,hy,r,k,half,ex,ey,
        tx:(a.x+b.x)/2-mid,ty:(a.y+b.y)/2-startY,angle:Math.atan2(b.y-a.y,b.x-a.x)};
  slotPaint.set(m,slot)
 }
 c.save();c.translate(mid+slot.tx,startY+slot.ty);c.rotate(slot.angle);
 const w=slot.img.width/px,h=slot.img.height/px;
 c.drawImage(slot.img,-w/2,-h/2,w,h);
 // Light the approaching stop, fading naturally near reversals.
 const v=(p.vx||0)*slot.ex+(p.vy||0)*slot.ey;
 if(Math.abs(v)>1){
  const x1=Math.sign(v)*slot.half;
  c.globalAlpha*=Math.min(1,Math.abs(v)/80);
  arc(c,x1,0,8.8*slot.k,'#83ffff54');arc(c,x1,0,3.3*slot.k,'#edfffc')
 }
 c.restore()
}
function drawBumper(c,p){
 const moving=!!p.motion,key=p.motion||p;
 const {x,y}=key,{r,hx=0,hy=0}=p;
 if(!(bw&&bh&&r))return;
 let tile=bumperPaint.get(key);
 if(!tile||tile.w!==bw||tile.h!==bh||tile.scale!==px||tile.r!==r||tile.hx!==hx||tile.hy!==hy||tile.cx!==x||tile.cy!==y||tile.moving!==moving){
  // Project the spine as well as the cross section, including on a tilted counter.
  const a=pos(x-hx,y-hy),b=pos(x+hx,y+hy),R=r*pos(x,y).z,S=r*bh/H*(.865+.27*y/H);
  const dx=(b.x-a.x)/(2*R),dy=(b.y-a.y)/(2*S),d=Math.hypot(dx,dy),angle=Math.atan2(dy,dx);
  const img=document.createElement('canvas');
  img.width=2*Math.ceil((Math.abs(dx)+1.65)*R*px+2);
  img.height=2*Math.ceil((Math.abs(dy)+1.76)*S*px+2);
  const g=img.getContext('2d');
  g.translate(img.width/2,img.height/2);g.scale(R*px,S*px);
  function body(size,ox,oy,fill){
   g.beginPath();g.arc(dx+ox,dy+oy,size,angle-PI/2,angle+PI/2);
   g.arc(-dx+ox,-dy+oy,size,angle+PI/2,angle+PI*1.5);g.closePath();
   if(fill){g.fillStyle=fill;g.fill()}
  }
  // Contact shadow, navy rubber sole and brass edge.
  for(let i=6;i>=0;i--)body(.98+i*.046,.10+i*.016,.16+i*.033,i?'#06233213':'#08253456');
  body(.985,0,.065,'#042639');
  body(.956,0,.012,gradient(g,-dx-.52,-dy-.4,dx+.52,dy+.4,'#0a3447','#29808b','#082f45','#145265','#032237'));
  body(.984,0,-.085,'#542817');
  const span=d+.95;
  body(.948,0,-.106,gradient(g,-span,-.5*span,span,.5*span,'#b45c15','#ffe785','#fffcdc','#ea9535','#ffeb93','#ba631b'));
  body(.861,0,-.102,moving?'#051e54':'#642218');
  // Glossy life-ring with ivory wraps and a continuous highlight over the stitching.
  g.save();g.translate(0,-.123);
  body(.813,0,0,moving?'#0677e8':'#f44b26');g.clip();
  g.save();g.rotate(angle);g.fillStyle=moving?'#99ffff':'#fff7cf';
  if(d<.8){
   for(let j=0;j<4;j++){
    g.rotate(PI/2);g.beginPath();g.moveTo(0,0);g.lineTo(-.53,1.96);g.lineTo(.53,1.96);g.fill();
   }
  }else{
   for(const side of [-1,1]){
    g.save();g.scale(side,1);
    const n=d>2.7?2:1;
    for(let j=0;j<n;j++){
     const at=d*.92-j*.85;
     g.beginPath();g.moveTo(at-.52,-1);g.lineTo(at,-1);
     g.lineTo(at+.46,1);g.lineTo(at-.06,1);g.fill();
    }
    g.restore();
   }
  }
  const sign=Math.cos(angle)-.52*Math.sin(angle)<0?-1:1;
  g.fillStyle=moving?
   gradient(g,0,-.83*sign,0,.83*sign,'#003a6d66','#a8ffffce','#01eaff52','#0431b721','#08248385','#051537df'):
   gradient(g,0,-.83*sign,0,.83*sign,'#85320d55','#fffaafa8','#ffffff27','#ffb71a00','#b0180b55','#6f0f1bac');
  g.fillRect(-d-1,-1,2*d+2,2);g.restore();
  body(.77,.09,.145);g.strokeStyle='#fffde396';g.lineWidth=.085;g.stroke();
  body(.774,-.03,-.125);g.strokeStyle=moving?'#04235175':'#790e1249';g.lineWidth=.078;g.stroke();
  g.restore();
  // Slotted brass fasteners at the ends of long fenders.
  if(d>1.32)for(const side of [-1,1]){
   const ax=dx*side,ay=dy*side-.1;
   arc(g,ax,ay+.038,.247,'#471d1b91');
   arc(g,ax,ay,.207,gradient(g,ax-.1,ay-.19,ax+.1,ay+.2,'#ffffed','#ffd452','#b45a23'));
   line(g,ax-.098,ay+.085,ax+.098,ay-.085,'#6d3e23',.059);
  }
  // Enamel compass medallion, always pointing north.
  g.translate(0,-.115);
  arc(g,0,.051,.589,'#55160ead');
  arc(g,0,0,.565,gradient(g,-.2,-.5,.2,.51,'#fffbc4','#ffc451','#ba641c','#fff3a0'));
  arc(g,0,0,.461,gradient(g,0,-.45,0,.47,'#032737','#076577'));
  g.beginPath();
  for(let j=0;j<8;j++){
   const t=PI*j/4,rad=j%2?.124:.398;
   g.lineTo(Math.cos(t)*rad,Math.sin(t)*rad)
  }
  g.closePath();g.fillStyle=gradient(g,0,-.3,0,.4,'#fffde5','#fff5a5','#ffbe1f');g.fill();
  tile={img,w:bw,h:bh,scale:px,r,hx,hy,cx:x,cy:y,moving,R,S};
  bumperPaint.set(key,tile)
 }
 const depth=.865+.135*p.y/H,w=tile.img.width/px,h=tile.img.height/px;
 const sx=mid+(p.x-W*.5)*bw/W*depth,sy=startY+p.y/H*bh*depth;
 if(!moving){c.drawImage(tile.img,sx-w/2,sy-h/2,w,h);return}
 // Transport the cached sprite by the local derivative of pos(), including the
 // screen-space shear of a vertical bumper as it crosses the board.
 const scaleX=r*bw/W*depth/tile.R,scaleY=r*bh/H*(.865+.27*p.y/H)/tile.S;
 const shear=(p.x-W*.5-scaleX*(x-W*.5))*r*bw/W*.135/H/tile.S;
 c.save();c.transform(scaleX,0,shear,scaleY,sx,sy);
 c.drawImage(tile.img,-w/2,-h/2,w,h);
 const vx=p.vx||0,vy=p.vy||0,speed=Math.hypot(vx,vy);
 if(speed>1){
  const rx=tile.R*vx/speed,ry=tile.S*vy/speed;
  c.globalAlpha*=Math.min(.95,speed/95);
  arc(c,.53*rx,.53*ry-.115*tile.S,.24*tile.R,'#fffbbe66',.24*tile.S);
  arc(c,.53*rx,.53*ry-.115*tile.S,.117*tile.R,'#fffef0',.117*tile.S)
 }
 c.restore()
}

function rails(c){
 const hl=.70+.22*Math.sin(gtime*3.8);
 c.save();c.lineCap='round';
 for(const x of [7,593]){
  const a=pos(x,61),b=pos(x,BACK-27);
  c.globalAlpha=hl;
  line(c,a.x,a.y,b.x,b.y,'#04497599',6*u);
  line(c,a.x,a.y,b.x,b.y,'#ffbf1d',4*u);
  line(c,a.x,a.y,b.x,b.y,'#fffad3',1.8*u);
  for(const y of [185,355,525]){
   const p=pos(x,y);
   arc(c,p.x,p.y,4.8*u,'#a65e0a');arc(c,p.x,p.y,3.6*u,'#fff5a9');arc(c,p.x,p.y,2.3*u,'#ffd117');
  }
 }
 c.restore()
}
function highlight(c,b,tint,valid=false){
 const q=pos(b.x,b.y),r=(b.r+10)*q.z+u*Math.sin(4*gtime);
 c.save();
 c.lineWidth=5.5*u;c.strokeStyle=valid?'#008064':'#9658166e';
 c.beginPath();c.ellipse(q.x,q.y,r,.92*r,0,0,PI*2);c.stroke();
 c.lineWidth=(valid?3.7:2.6)*u;c.strokeStyle=tint;c.stroke();
 if(!valid){
  c.lineWidth=2.6*u;c.strokeStyle='#fffde8';c.setLineDash([7*u,13*u]);c.lineDashOffset=-gtime*14;c.stroke()
 }
 c.restore()
}
function marker(c,x,y,label,valid){
 c.save();const r=9.2*u;
 arc(c,x,y+1.3*u,r+1.2*u,'#004744a8');arc(c,x,y,r+1*u,'#fff6bc');
 arc(c,x,y,r-.6*u,valid?'#038764':'#bd501b');
 c.font='900 '+13.5*u+'px Nunito';c.fillStyle='white';c.textAlign='center';c.textBaseline='middle';
 c.fillText(label,x,y+.7*u);c.restore()
}
function drawHint(a,power,active,demo=false){
 const s=game.s,k=s.queue[0],lead=chargeTicks(k,a,power,holding?pull:power)*DT;
 const ray=game.trace(a,power,lead),dots=ray.pts,c=ctx;
 const valid=ray.valid,light=valid?'#99ff90':ray.target?'#ffe0a2':'#fffdea',lineColor=valid?'#00785b':'#20526399';
 if(ray.target){
  const b=ray.target;
  highlight(c,b,valid?'#cfff7e':ray.match&&!ray.ordered?'#90ebff':'#ff9632',true);
 }
 let side=0,walk=(32+12*aimPhase/14)*u;
 for(let m=1;m<dots.length;m++){
  const prev=dots[m-1],end=dots[m],from=pos(prev.x,prev.y),to=pos(end.x,end.y),d=Math.hypot(from.x-to.x,from.y-to.y);
  const gap=12*u;
  for(;walk<d;walk+=gap){
   let t=walk/d,{x,y}=pos(prev.x+(end.x-prev.x)*t,prev.y+(end.y-prev.y)*t);
   arc(c,x,y+.85*u,3.6*u,lineColor);arc(c,x,y,2.65*u,light);
  }
  walk-=d;
  if(end.kind)walk=(5+12*aimPhase/14)*u;
  if(end.kind==='side'){
   side++;
   const wall=pos(end.x<W/2?6:W-6,end.y);
   line(c,to.x,to.y,wall.x,wall.y,'#fff9c7',2.5*u);
   arc(c,wall.x,wall.y,6*u,'#fff6cf');arc(c,wall.x,wall.y,4.1*u,valid?'#00c480':'#ffb327');
   marker(c,to.x,to.y,side,valid);
  }else if(end.kind){
   arc(c,to.x,to.y,6*u,'#07566a');arc(c,to.x,to.y,4.5*u,'#fff9c9');
  }
  if(active&&m===dots.length-1){
   const r=radii[k]*to.z;c.save();c.strokeStyle=valid?'#25cf71':'#fffedf';c.lineWidth=2.35*u;c.beginPath();c.ellipse(to.x,to.y,r,r*.87,0,0,2*PI);
   c.fillStyle=valid?'#5fffac55':'#ffffff2e';c.fill();c.stroke();c.restore()
  }
 }
 if(active){
  const home=pos(300,L),aPos=pos(92,850),x=aPos.x,y=aPos.y;
  c.save();c.textAlign='center';
  const status=Math.round(Math.abs(a)*180/PI)+'°';
  c.lineWidth=3*u;c.lineJoin='round';c.strokeStyle='#005168';c.fillStyle=valid?'#c2ff97':'#fffde8';
  c.font='900 '+17*u+'px Nunito';c.strokeText(status,x,y);c.fillText(status,x,y);
  c.font='800 '+11.5*u+'px Nunito';const name=Math.abs(a)<.008?'Reto':a>0?'Direita':'Esquerda';
  c.strokeText(name,x,y+14*u);c.fillText(name,x,y+14*u);
  if(demo){
   const {x:tx,y:ty}=practicePoint(home,a,power);
   c.setLineDash([3*u,3*u]);line(c,home.x,home.y,tx,ty,'#ffffb1',3*u);
   c.setLineDash([]);arc(c,tx,ty,11*u,'#ffffffb0');arc(c,tx,ty,7*u,'#ffb332');
  }
  c.restore()
 }
 return ray
}
function twinkle(c,x,y,r,alpha){
 c.save();c.translate(x,y);c.globalAlpha=alpha;c.fillStyle='#ffffea';c.beginPath();c.moveTo(0,-r*1.4);c.quadraticCurveTo(0,0,r,0);c.quadraticCurveTo(0,0,0,r*1.4);c.quadraticCurveTo(0,0,-r,0);c.quadraticCurveTo(0,0,0,-r*1.4);c.fill();c.restore()
}
function seatX(s,seat){
 const occupied=s.guests.map((g,i)=>g&&i).filter(i=>i!=null);
 return mid+(occupied.indexOf(seat)-(occupied.length-1)*.5)*(layoutW+8*u)/3
}
function drawGuests(c,s){
 for(const [seat,g] of s.guests.entries()){
  if(!g)continue;
  const who=g.who,x=seatX(s,seat),focus=seat===s.active;
  const age=clamp((gtime-arrivals[seat])/.35,0,1);
  const leave=departing?.seat===seat?clamp((gtime-departing.at)/.26,0,1):0;
  const move=(1-age)**3+leave*leave;
  const head=cdim*(who>=6?.916:1)*((focus?1:.952)+.009*Math.cos(gtime*2.6+who*1.9));
  const bob=u*(1.4*Math.cos(gtime*2+who)-6*Math.sin(PI*leave));
  c.save();
  c.beginPath();c.rect(x-cdim*.48,cy-cdim*.82,cdim*.96,cdim*.82+42*u);c.clip();
  if(focus){
   const d=.54*head;
   arc(c,x,cy-head*.34,d,radial(c,x,cy-head*.34,d,'#fff6b9d9','#ffde5b00'))
  }
  c.globalAlpha=1-move;
  c.drawImage(...portrait(who),x-head/2,cy-head*(.754-move*.49)+bob,head,head*1.01);
  c.restore()
 }
}
function scene(){
 if(!ww||!hh)return;
 const c=ctx,s=game.s;
 const wx=lightNow=weatherAt(s);
 repaintHorizon(wx);updateSkyDial(wx);
 c.clearRect(0,0,ww,hh);
 paintLight(c,s,wx,gtime);
 for(let i=1;i<54;i++){
  let x=(i*71.1%127)/127*ww,y=sea.y+sea.h*(Math.sin(i*807)+.35)*.5;
  if(y<startY-24*u||Math.abs(x-mid)>bw*.65&&y<hh*.69)twinkle(c,x,y,(1.5+1.8*Math.sin(i))*u,Math.max(0,Math.cos(gtime*2.8+i*11.4))**6*.9*(1-wx.cloud));
 }
 weatherBehind(c,wx,gtime);
 drawGuests(c,s);
 drops(true);
 if(needBank(s)&&!s.won)rails(c);
 for(const p of s.pins)p.kind?showCurrent(c,p):drawTrack(c,p);
 weatherOnTable(c,wx,gtime);
 for(const p of s.pins)p.kind?drawLocalPin(c,p):drawBumper(c,p);
 const all=s.p.slice().sort((a,b)=>a.y-b.y);
 const onBoard=b=>{
  const back=returns.get(b);if(!back)return pos(b.x,b.y);
  const t=clamp((gtime-back.at)/.26,0,1),q=(1-t)**3;
  const p=pos(b.x+(back.x-b.x)*q,b.y+(back.y-b.y)*q);
  if(t>=1)returns.delete(b);
  return p
 };
 for(let b of all){let p=onBoard(b);shade(p.x,p.y,b.r*p.z,b.k)}
 if(s.p.length>=16){
  let a=pos(69,793);
  c.save();c.lineWidth=3*u;c.fillStyle='#fffadc';c.textAlign='center';c.strokeStyle=s.p.length>=20?'#b82d15':'#08616d';c.font='bold '+15*u+'px Nunito';
  let msg=s.p.length+'/22';c.strokeText(msg,a.x,a.y);c.fillText(msg,a.x,a.y);c.restore()
 }
 const mark=!s.shot&&!s.won&&!s.lost;
 let ray=null;
 if(mark&&!launch){
  for(const b of all)if(accepts(s,b.k))highlight(c,b,'#ffca3d');
  if(lesson&&!holding&&!hover)ray=drawHint(lesson.angle,lesson.power,true,true);
  else if(hover||holding&&pull>0||tutorial&&!needBank(s))ray=drawHint(aim,holding&&pull===0?1:force,hover||holding);
 }
 if(!mark)drawSling(false);
 for(const b of all){
  let p=onBoard(b),r=b.r*p.z,a=Math.min(1,b.age/.26);
  let scale=1+Math.sin(PI*a)*.23-(1-a)**4*.55;
  glass(c,b.k,p.x,p.y,r,b.lean,scale,true,b.wet,b);
  let flash=Math.sin(gtime*1.6+Math.floor(b.x)*3.1921)**2;
  if(flash>.97&&Math.abs(b.vx)+Math.abs(b.vy)<2)twinkle(c,p.x-.65*r,p.y-.63*r,r*.26,(flash-.97)*33);
 }
 if(holding&&pull>0&&s.parked&&ray){
  const p=pos(300,613);
  const cue=ray.valid?'Solte!':needBank(s)&&!ray.sides?'Use a lateral':ray.pts.some(o=>o.kind==='pin')?'Espere a abertura':ray.target?'Ajuste a mira':'Ajuste a força';
  c.save();c.textAlign='center';c.textBaseline='middle';c.font='900 '+14*u+'px Nunito';
  const w=c.measureText(cue).width/2+13*u,h=13*u;
  rounded(c,[[p.x-w,p.y-h],[p.x+w,p.y-h],[p.x+w,p.y+h],[p.x-w,p.y+h]],h);
  c.fillStyle=ray.valid?'#087142':'#004654ed';c.fill();c.lineWidth=1.6*u;c.strokeStyle=ray.valid?'#d9ff8e':'#fff2af';c.stroke();
  c.fillStyle='#ffffff';c.fillText(cue,p.x,p.y+u);c.restore()
 }
 if(ray?.valid&&ray.target){
  const b=ray.target,q=pos(b.x,b.y);
  marker(c,q.x+.82*q.z*b.r,q.y-.8*b.r*q.z,'✓',true)
 }
 if(mark)drawSling(true);
 if(mark&&holding&&lesson){
  const q=practicePoint({x:downX,y:downY},lesson.angle,lesson.power);
  c.save();c.globalAlpha=.8;
  arc(c,q.x,q.y,11*u,'#fffbd6');arc(c,q.x,q.y,8*u,ray?.valid?'#008564':'#ff9621');
  c.restore()
 }
 drops(false);
 drawFX();
}
function drawFX(){
 let c=ctx;
 fx=fx.filter(f=>{
  let a=(gtime-f.t)/f.d;
  if(a>=1)return false;
  if(a<0)return true;
  let q=pos(f.x,f.y);
  c.save();
  if(f.type==='ring'){
   c.globalAlpha=1-a;c.lineWidth=(4-2*a)*u;c.strokeStyle='#fffbd7';c.beginPath();c.ellipse(q.x,q.y,u*(17+42*a),u*(14+34*a),0,0,PI*2);c.stroke()
  }else if(f.type==='blend'){
   const h=clamp((a-.22)/.78,0,1),t=h*h*(3-2*h),z=pos(300,L);
   let x=q.x+(z.x-q.x)*t,y=q.y+(z.y-q.y)*t-105*u*Math.sin(PI*h),r=radii[f.k]*z.z;
   c.globalAlpha=Math.min(1,.36+5*a);
   arc(c,x,y,r*1.8,radial(c,x,y,r*1.8,'#ffff97bc','#fffbd000'));
   glass(c,f.k,x,y,r,.14*Math.sin(2*PI*h),1+.18*Math.sin(PI*a));
   for(let i=0;i<6;i++)twinkle(c,x+Math.sin(gtime*5+i*PI/3)*r*1.23,y+Math.cos(gtime*5+i*PI/3)*r*1.16,(2+i%3)*u,.8*(1-a))
  }else if(f.type==='recover'){
   const t=a*a*(3-2*a),z=pos(300,L);
   c.globalAlpha=.94*(1-t);glass(c,f.k,q.x+(z.x-q.x)*t,q.y+(z.y-q.y)*t-33*u*Math.sin(PI*t),radii[f.k]*q.z,0,1-t*.5);
  }else if(f.type==='serve'){
   let t=a*a*(3-2*a),x=mid+f.du*(layoutW+8*u)/3;
   glass(c,f.k,q.x+(x-q.x)*t,q.y+(startY-34*u-q.y)*t-55*u*Math.sin(PI*a),29*u,Math.sin(PI*a)*.18,1.15-.66*t);
  }else if(f.type==='coin'){
   const t=a*a*(3-2*a),x=mid+f.du*(layoutW+8*u)/3;
   const tx=x+(mid-layoutW*.5+61*u-x)*t+f.dx*u*Math.sin(a*PI);
   const ty=cy+8*u+(32*u-cy)*t-46*u*Math.sin(a*PI);
   const r=u*(7+Math.sin(PI*a)*3);c.translate(tx,ty);c.rotate(a*2*PI);
   c.scale(.38+.62*Math.abs(Math.cos(PI*2*a)),1);
   arc(c,0,1.4*u,r*1.1,'#aa500b');arc(c,0,0,r*1.08,'#fff5a0');arc(c,0,0,r*.93,'#ffa514');
   arc(c,0,0,r*.76,'#ffcc25');
   c.beginPath();
   for(let j=0;j<10;j++){
    const b=PI*.2*j,r1=r*(j%2?.35:.68);
    c.lineTo(Math.sin(b)*r1,-Math.cos(b)*r1)
   }
   c.fillStyle='#fff9b0';c.fill();
  }else if(f.type==='text'){
   c.font='bold '+22*u+'px Nunito';c.textAlign='center';c.globalAlpha=clamp(3-3*a,0,1);c.lineWidth=4*u;c.strokeStyle='#8f380b';c.fillStyle='#fffb97';c.lineJoin='round';
   let pad=Math.min(ww/2,c.measureText(f.text).width/2+8*u),tx=clamp(q.x,pad,ww-pad),ty=q.y-u*(29+58*a);c.strokeText(f.text,tx,ty);c.fillText(f.text,tx,ty)
  }else{
   const x=q.x+f.dx*a*u,y=q.y+(f.dy*a+97*a*a)*u,r=u*f.size*(1-a*.8);
   c.globalAlpha=(1-a*a)*.93;
   arc(c,x,y,r,f.color);arc(c,x-.21*r,y-.38*r,.33*r,'#ffffffbd')
  }
  c.restore();return true;
 })
}
function burst(b,{serve,combo,mixed,tip,seat}){
 let push=(type,d,data={},delay=0)=>fx.push({type,x:b.x,y:b.y,k:b.k,t:gtime+delay,d,...data});
 push('ring',.34);
 if(serve){
  const du=(seatX(game.s,seat)-mid)/((layoutW+8*u)/3);
  push('serve',mixed?.58:.48,{du});
  if(tip)for(let i=0;i<3;i++)push('coin',.49,{du,dx:(i-1)*24},.41+i*.094)
 }
 else if(mixed)push('blend',.68);
 if(!serve&&combo>1)push('text',.91,{text:'Combo ×'+combo},.1);
}
