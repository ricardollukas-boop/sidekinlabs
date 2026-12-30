/* Ilustrações vetoriais dos moradores de PLOC! */
const Arte = (()=>{
  const fair=['#3aeaff','#ffe35c','#ff6798','#8cff69','#c1a5ff','#ffc949'];
  const skins=[
    ['#0b3876','#0959c0','#0096f2','#31e3ff','#9dfbff','#3384e3'],
    ['#923412','#ec6f0b','#ffac0b','#ffe839','#ffffa3','#ff8658'],
    ['#911752','#d0165a','#ff3676','#ff769c','#ffbed4','#d81266'],
    ['#125637','#00a059','#38d858','#91f547','#dbff96','#2eb554'],
    ['#441976','#7522c1','#a04dff','#cf8aff','#f3d8ff','#9c46c0']
  ];
  const shapes=[
    'M7 49 Q8 10 35 10 Q49 6 65 10 Q92 10 94 49 L96 71 Q96 94 72 94 H28 Q4 94 5 71Z',
    'M7 48 L10 17 Q11 -2 26 10 L38 19 Q50 17 62 19 L75 10 Q91 -2 91 18 L94 50 L95 70 Q95 93 73 94 H27 Q5 94 5 70Z',
    'M5 48 Q4 21 24 16 Q44 11 72 15 Q95 17 95 47 L95 70 Q95 94 72 94 H28 Q5 94 5 70Z',
    'M5 49 Q6 22 26 20 Q52 16 75 20 Q94 22 95 49 V69 Q95 94 70 94 H30 Q5 94 5 69Z',
    'M5 45 Q3 18 21 16 Q22 3 35 10 L52 17 Q68 4 79 15 Q95 16 95 45 L95 67 Q95 94 71 94 H29 Q5 94 5 67Z'
  ];
  const ink='#24133f', white='#fffeef';
  const moods=['alegre','sonolento','bravo','assustado','curioso'];
  // Expressões do atlas: repouso, piscada, toque e gesto espontâneo.
  function sprite(kind,eye=0,big=false){
    let tile=document.createElement('canvas'); tile.width=tile.height=256;
    const c=tile.getContext('2d'); c.scale(2.56,2.56); c.lineCap=c.lineJoin='round';
    function path(d,f,s,w=1){
      const a=typeof d==='string'?new Path2D(d):d;
      if(f){c.fillStyle=f;c.fill(a)}
      if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(a)}
    }
    function oval(x,y,w,h,f,r=0,s=null,l=1){
      let a=new Path2D();a.ellipse(x,y,w,h,r,0,Math.PI*2);path(a,f,s,l);
    }
    const spot=(x,y,r,f)=>oval(x,y,r,r,f);
    function grad(y0,y1,...list){
      let g=c.createLinearGradient(0,y0,0,y1);
      list.forEach((v,i)=>g.addColorStop(i/(list.length-1),v));return g
    }
    function glint(x,y,r,color=white){
      c.save();c.translate(x,y);c.scale(r,r);
      path('M0 -1 Q.14 -.18 .98 0 Q.15 .16 0 1 Q-.16 .16 -.98 0 Q-.15 -.15 0 -1Z',color);c.restore();
    }
    oval(50,91,42,8,'rgba(9,0,42,.47)');
    if(kind===5){
      // Mauzão conserva o índice 5 dos jogos salvos. O pavio indica o poder de explosão.
      const blink=eye===1,press=eye===2,laugh=eye===3;
      const edge='#210e34',mouth='#160b2b';
      function mirror(draw){
        c.save();draw(false);c.translate(100,0);c.scale(-1,1);draw(true);c.restore();
      }
      // Pavio trançado, com a brasa visível também nos ícones pequenos.
      const fuse='M39 26 C35 7 47 6 65 11';
      path(fuse,null,edge,13);
      path(fuse,null,'#ed7532',9);
      path(fuse,null,'#fff39f',5.7);
      path('M35 16L42 20 M40 9L45 14 M50 6L52 12 M60 7L61 13',null,'#a2491d',3);
      path('M28 29L29 22Q39 16 49 20L51 26Z',grad(20,30,'#fff6a1','#ff9928','#b53029'),edge,3);
      // Chifres curvos de lava.
      mirror(()=>{
        path('M9 48 Q1 38 7 14 Q8 9 12 15 Q18 24 34 26 L30 45Z',grad(12,46,'#fff686','#ffad28','#ff4233','#981140'),edge,4.8);
        path('M10 16Q10 30 18 35 Q10 35 8 29Z','#fff5a9');
        path('M11 36 Q17 37 24 29',null,'#ec481f',2.7);
      });
      // Cabeça de carvão com reflexos violeta e contorno de brasa.
      const head=new Path2D('M5 61 Q4 22 50 23 Q96 22 95 61 Q98 96 50 96 Q2 96 5 61Z');
      path(head,'#180e30',edge,7.6);
      path(head,grad(23,95,'#8272be','#433870','#271b48','#120c2b'),grad(24,96,'#ffb32f','#ff6142','#f24b32','#ffaf2d'),3.4);
      c.save();c.clip(head);
      path('M4 52Q28 17 69 30Q37 21 19 37L5 55Z','#bdadff');
      path('M16 73Q43 103 85 70Q77 93 49 93Q20 92 16 73','#4e3569');
      path('M25 36Q32 30 41 30',null,'#d3caff',4);
      spot(48,29,1.65,'#ffdaff');
      c.restore();
      mirror(right=>{
        // O arco das pálpebras se fecha numa risada quando ele se mexe.
        if(blink||(laugh&&right)){
          path('M18 53L39 57',null,edge,10);
          path('M18 53L39 57',null,'#ffca40',5);
        }else{
          const eyePath=press?'M13 41Q31 43 45 51 Q47 66 30 64Q14 63 13 41Z':
            'M14 40Q28 42 45 52 Q44 66 28 63Q15 61 14 40Z';
          path(eyePath,grad(43,63,press?'#fff1a1':'#fffbd9','#ffda35','#ff8219'),edge,4.4);
          const px=laugh?31:34;
          oval(px,55,press?3.4:4.7,6.4,mouth,.12);
          spot(px-1.3,52.6,1.65,white);
        }
        path('M13 40Q27 38 45 50L45 54Q26 44 13 43Z',edge);
        path('M12 66L18 64M17 70L22 67',null,'#f36a47',2.5);
      });
      // Sorriso de dois caninos. O toque abre a boca antes da explosão.
      c.save();c.translate(50,68);
      if(press||laugh)c.scale(1.08,1.18);
      const grin=new Path2D('M-25 -3Q-4 5 25 -4Q17 17 0 17Q-17 17 -25 -3Z');
      path(grin,mouth,mouth,4);
      c.save();c.clip(grin);
      oval(1,18,14,8,'#fa4772');oval(-4,14,5,2,'#ff8b98');
      path('M-24 -4L-13 9L-8 0L-3 5L3 0L9 5L13 0L16 8L25 -5L0 -12Z',white);
      c.restore();c.restore();
      glint(65,11,15,'#ff5417');glint(65,11,11,'#ffcf24');glint(65,11,7);
      spot(74,5,2,'#fff38b');spot(75,17,1.8,'#ffbf2a');
      return tile;
    }
    const [out,base,mid,top,light,cheek]=skins[kind];
    let shape=new Path2D(shapes[kind]);
    if(big){
      c.save();
      c.translate(3.5,12);c.scale(.93,.87);
      path(shape,null,'#3c164a',13.6);
      path(shape,null,grad(18,98,'#fffab4','#ffbd1b','#fff78d','#ff9511'),9.7);
    }
    path(shape,base,out,5.2);
    c.save();c.clip(shape);
    c.save();c.translate(0,-6);path(shape,mid);c.restore();
    c.save();c.translate(3,-10);c.scale(.94,1);
    path(shape,grad(10,91,light,top,top,mid));c.restore();
    c.save();c.translate(4,2);c.scale(.92,.84);
    path(shape,grad(10,75,light,top,top));c.restore();
    path('M3 46 Q8 18 26 17 Q62 9 95 26 L99 0 L0 0Z','rgba(255,255,255,.14)');
    c.restore();
    if(kind===0){
      path('M18 32 Q21 22 33 20',null,'#d6fffe',7);spot(43,18,3,'#d6fffe');
    }else if(kind===1){
      path('M16 31L17 14Q18 11 23 15L31 22Q22 24 16 31M71 22L81 14Q85 11 85 16L86 31Q80 24 71 22','#ff9950');
      path('M33 28L43 26',null,'#ffffd1',5.5);
    }else if(kind===2){
      path('M34 18Q28 2 43 5Q49 6 50 12 Q58 -3 65 7 Q69 12 62 19',mid,out,4.4);
      path('M36 22Q28 3 44 8Q48 13 49 18 Q59 3 62 8Q66 14 57 22',top);
      path('M16 35Q17 27 26 25',null,'#ffe0ed',6);
    }else if(kind===3){
      path('M48 21Q22 16 32 5 Q44 -1 50 15 Q59 -2 72 6Q77 21 48 21Z',mid,out,4.4);
      path('M49 20Q29 13 33 7Q43 5 49 20 Q62 2 70 7 Q70 14 49 20',light);
      path('M16 37Q18 28 28 28',null,'#edffc1',5);
    }else{
      path('M16 36Q18 26 28 26',null,white,6);
    }
    const blink=eye===1,press=eye===2,idle=eye===3;
    const line=(d,w=4.6,color=ink)=>path(d,null,color,w);
    function pupil(x,y,w,h){
      oval(x,y,w,h,ink);
      spot(x-w*.26,y-h*.36,Math.min(3.5,w*.41),white);
    }
    function blush(y=65){
      oval(19,y,8,4.8,cheek,-.07);oval(81,y,8,4.8,cheek,.07);
    }
    if(kind===0){
      blush(64);
      if(blink||press||idle)line('M20 53 Q29 37 38 53',press?6.3:5.2);
      else pupil(30,49,7,10);
      if(blink||press)line('M62 53 Q71 37 80 53',press?6.3:5.2);
      else pupil(70,49,7,10);
      c.save();c.translate(50,61);if(press)c.scale(1.17,1.12);
      path('M-16 0 Q0 4 16 0 Q14 18 0 18 Q-14 18 -16 0',ink,ink,3);
      path('M-11 13 Q-4 6 1 10 Q8 7 11 13 Q0 22 -11 13','#ff738f');
      c.restore();
      if(idle||press){glint(80,28,9);glint(68,22,4)}
    }else if(kind===1){
      blush(61);
      if(press){
        line('M21 46L37 51L22 56 M79 46L63 51L78 56',5);
      }else{
        if(!blink&&!idle){
          path('M19 49Q29 53 40 48 Q37 62 29 62Q21 62 19 49 M60 48Q71 53 81 49 Q79 62 71 62 Q63 62 60 48',white);
          oval(30,55,5.6,6,ink);oval(70,55,5.6,6,ink);
        }
        line(blink||idle?'M18 50Q29 60 40 50 M60 50Q71 60 82 50':'M18 48Q29 53 40 48 M60 48Q71 53 82 48',5.4);
      }
      if(press||idle){
        oval(50,70,press?10:7,press?12:9,ink);
        oval(50,press?77:75,press?6:4.5,3.4,'#ff758f');
      }else{
        line('M37 64 Q43 72 50 64 Q57 72 63 64',3.8);
        path('M46 60 Q50 58 54 60 Q50 67 46 60',ink,ink,1.6);
      }
      if(!big||idle){
        c.save();c.translate(big?77:63,big?34:29);c.rotate(-.14);
        const z='M-6 -5H5L-6 6H6';
        line(z,6.4,'#b25d14');line(z,3.4,white);
        c.restore()
      }
    }else if(kind===2){
      blush(64);
      if(blink){
        line('M20 53L37 56 M63 56L80 53',5);
      }else{
        path('M17 41L42 51Q42 65 27 61Q17 59 17 41M83 41L58 51Q58 65 73 61Q83 59 83 41',white);
        pupil(32,52,7,9);pupil(68,52,7,9);
      }
      line('M17 39Q25 41 42 50 M83 39Q75 41 58 50',6.5);
      if(press){
        path('M36 74Q38 62 50 62Q62 62 64 74Z',white,ink,4);
        line('M46 65V72M55 65V72',1.8);
      }else line('M39 72Q50 63 61 72',5);
      if(idle||press){
        const vein='M69 22Q78 23 78 14 M84 14Q83 23 92 22 M70 28Q78 27 78 35 M84 35Q84 28 92 28';
        line(vein,6,out);line(vein,3.3,white);
      }
    }else if(kind===3){
      blush(67);
      if(blink){
        line('M22 47L40 53L23 58 M78 47L60 53L77 58',5);
      }else{
        const r=press?16:14.6;
        for(const x of [33,67]){
          oval(x,51,r,r,white,0,'#1a5132',2.6);
          pupil(idle?x-5:x+(x<50?2:-2),press?49:52,press?4:5.8,press?5.6:7.2);
        }
      }
      line('M23 36Q32 34 38 29 M62 29Q68 34 77 36',3.6);
      oval(50,74,press?10:8,press?10.4:8.9,ink);
      oval(50,press?80:79,5,2.7,'#ff7799');
      if(press||idle)path('M86 25 Q73 41 86 43 Q100 42 86 25','#56e8ff','#1b589d',2.8);
    }else{
      blush(66);
      if(blink)line('M30 51 Q50 62 70 51',6);
      else{
        oval(50,49,23,21,white,0,'#6426a0',3);
        const x=idle?42:press?51:57,y=press?49:45;
        oval(x,y,press?17:14,press?18:15,mid);
        pupil(x,y,press?14:11,press?16:12);
        spot(x+4,y+5,2.1,white);
      }
      if(!big)line(idle?'M24 32Q30 23 41 23':'M59 23Q72 23 76 32',4.2);
      if(press)oval(49,77,6,5.6,ink);
      else line(idle?'M46 76Q55 80 61 74':'M39 74Q45 80 54 76',4.6);
      if(press||idle){
        c.save();c.translate(idle?17:83,36);c.rotate(idle?-.2:.2);
        const hook='M-6 -4C-6 -14 9 -13 6 -4Q6 -2 0 2V4';
        line(hook,7,out);line(hook,3.6,white);spot(0,10,4,out);spot(0,10,2.4,white);c.restore();
      }
    }
    if(big){
      c.restore();
      // A coroa e o aro dourado distinguem o monstrão sem esconder os olhos.
      const crown='M19 12L37 20L50 5L63 20L81 12L73 35Q50 30 27 35Z';
      path(crown,grad(7,34,'#fff8a1','#ffe22e','#ffa113','#fb650c'),'#5a1b42',4.4);
      path('M23 16L38 23L50 8L62 23L77 16L73 23Q50 19 27 24Z','#fff680');
      line('M29 30Q50 26 71 30',5.8,'#a74119');
      line('M29 30Q50 26 71 30',3.2,'#fff39a');
      for(const [x,y] of [[20,12],[50,6],[80,12]]){
        oval(x,y,4.6,4.6,'#ffdb19',0,'#812846',2.4);
        spot(x-1,y-1.2,2,'#fffeb1');
      }
      const gem='M50 15L58 25L50 34L42 25Z';
      path(gem,mid,'#762048',3.6);
      path('M50 18L55 25H45Z',light);
      line('M50 19L46 25',2.4,white);
      glint(11,42,11,'#ffbd13');glint(11,42,8);
      glint(87,75,12,'#ffc729');glint(87,75,9);
    }
    return tile;
  }
  const atlas=Array.from({length:6},(_,k)=>[0,1,2,3].map(s=>sprite(k,s)));
  const giants=Array.from({length:5},(_,k)=>[0,1,2,3].map(s=>sprite(k,s,true)));
  return {atlas,giants,moods,fair};
})();
