'use strict';
// Pequenos do Bosque Lunar. As asas são peças articuladas separadas do corpo.
const Filhotes=(()=>{
  const ink='#321343',eye='#22103c',white='#fffef7';
  const plumagem=[
    ['#ffedac','#ffb268','#ff702b','#c5344b'],
    ['#bcffef','#52f1e0','#07bcce','#2966ad'],
    ['#ffe1ff','#df9dff','#ac67ff','#7534b9']
  ];
  const cache=new Map();
  function tile(id,draw){
    if(cache.has(id))return cache.get(id);
    const img=document.createElement('canvas');
    img.width=img.height=200;
    const c=img.getContext('2d');
    c.scale(2,2);c.lineJoin=c.lineCap='round';
    const gradient=(y1,y2,...colors)=>{
      const g=c.createLinearGradient(0,y1,0,y2);
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
      return g;
    };
    const path=(d,f,s,w=1)=>{
      const p=typeof d==='string'?new Path2D(d):d;
      if(f){c.fillStyle=f;c.fill(p)}
      if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
      return p;
    };
    const stroke=(d,s,w)=>path(d,null,s,w);
    const oval=(x,y,rx,ry,f,s,w,a=0)=>{
      const p=new Path2D();p.ellipse(x,y,rx,ry,a,0,Math.PI*2);
      return path(p,f,s,w);
    };
    const twice=fn=>{
      c.save();fn();c.translate(100,0);c.scale(-1,1);fn();c.restore();
    };
    draw({c,gradient,path,stroke,oval,twice});cache.set(id,img);
    return img;
  }
  function body(k,pose,blink){
    return tile('b'+k+pose+Number(blink),({c,gradient,path,stroke,oval,twice})=>{
      const [shine,light,mid,shade]=plumagem[k];
      const happy=pose===1,afraid=pose===2;
      const pearl=gradient(15,92,'#fffad4',white,'#fffafa','#e2dcff','#997fe3');
      const head='M14 60C14 32 28 17 50 17C72 17 86 32 86 60C86 81 72 91 50 91C28 91 14 81 14 60Z';
      path(head,pearl,ink,4.8);
      path('M18 60Q17 77 34 84Q50 90 66 84Q83 77 82 60Q73 80 50 79Q27 80 18 60','#c3b2ff');
      oval(50,54,32,25,gradient(29,76,'#fffdf1','#fffef8','#f6eefe'));
      twice(()=>{
        oval(32,87,10,7.6,gradient(80,95,'#ffef8e','#ffb234','#fc6a30'),ink,3.7,-.33);
        stroke('M26 87Q28 84 31 84','#fff6b4',2.6);
      });
      // Uma mecha diferente por cor, visível até no contador.
      const crest=[
        'M34 22Q26 7 42 14C41 0 61 0 58 14Q73 9 63 23Q55 30 43 29Z',
        'M33 21Q27 7 44 14C49 -2 71 1 58 15Q74 11 62 24Q46 34 33 21Z',
        'M34 22C21 10 39 4 44 13C48 -2 58 5 57 15C68 1 76 16 64 23Q49 33 34 22Z'
      ][k];
      path(crest,gradient(5,30,shine,light,mid,shade),ink,3.9);
      stroke('M38 21Q42 25 48 25',shine,3);
      oval(51,11,3.4,2.1,white,null,0,-.5);
      twice(()=>{
        oval(24,63,7.1,4.9,'#ff91ad');
        oval(22,62,2.8,1.45,'#ffcfda');
        if(blink||happy){
          stroke(happy?'M23 54Q32 39 41 54':'M24 51Q32 57 40 51',eye,5.4);
        }else{
          oval(33,49,11.6,13.7,eye);
          oval(33,54,8.4,6.8,gradient(49,61,'#482778',shade,light));
          oval(33,47,9.3,9.8,eye);
          oval(29.9,43.9,4.1,4.5,white);
          oval(37,52.3,2.2,2.45,'#e1fdff');
          if(afraid){
            stroke('M24 35Q32 34 37 29',ink,3.7);
            oval(32,61,5.6,2.4,'#69deff');
            oval(29.7,60.4,2,1.1,white);
          }
        }
      });
      if(afraid){
        oval(50,65,5.4,6.2,eye);
        oval(50,67,3.4,2.35,'#ff768c');
      }else{
        const mouth=path(happy?'M36 60Q50 65 64 60Q62 77 50 77Q38 77 36 60Z':
          'M42 60Q50 63 58 60Q56 70 50 70Q44 70 42 60Z',eye,eye,3.2);
        c.save();c.clip(mouth);
        oval(50,happy?76:70,happy?11:6,happy?7:4.6,'#ff5078');
        oval(49,happy?71:67.6,3.3,1.45,'#ffafbb');c.restore();
      }
      // Patinhas arredondadas por cima da barriga.
      twice(()=>{
        oval(29,74,8.2,6.3,gradient(68,81,white,'#e4dbff','#ab94ee'),'#735999',2.5,.62);
        oval(28,71,3.3,1.75,white,null,0,.45);
      });
    });
  }
  function wing(k){
    return tile('w'+k,({gradient,path,stroke})=>{
      const [shine,light,mid,shade]=plumagem[k];
      path('M72 52Q79 48 90 37Q96 31 97 41Q98 50 91 55C100 58 92 67 86 67Q88 74 77 72L69 69Z',
        gradient(35,72,shine,light,mid,shade),ink,4);
      stroke('M78 56L93 41',shine,3.5);
      stroke('M80 63L88 59',shine,2.7);
    });
  }
  function baby(ctx,x,y,size,variant=0,pose=0,time=0){
    const k=plumagem[variant]?variant:0, clock=time?time+683*k:0;
    const beat=clock?Math.sin(clock/(pose===1?77:128)):0;
    const blink=clock>0&&clock%3540>3405;
    const w=wing(k),b=body(k,pose,blink);
    ctx.save();ctx.translate(x,y);ctx.scale(size/100,size/100);
    for(const sign of [1,-1]){
      ctx.save();ctx.scale(sign,1);ctx.translate(25,9);ctx.rotate(beat*.25);
      ctx.drawImage(w,-75,-59,100,100);ctx.restore();
    }
    ctx.drawImage(b,-50,-50,100,100);
    ctx.restore();
  }
  function basket(front){
    return tile(front?'f':'r',({c,gradient,path,stroke,oval,twice})=>{
      if(!front){
        oval(50,65,40,9,'rgba(19,7,45,.44)');
        oval(50,43,44,15,'#ffca41',ink,4.3);
        oval(50,44,38,10.8,gradient(33,54,'#69324b','#b34c24','#ff9833'));
        stroke('M23 42Q48 34 75 42','#803927',3.5);
        twice(()=>{
          path('M26 55C10 57 3 44 3 29Q23 29 26 55Z',gradient(29,56,'#eaff91','#69ed4d','#00a567'),ink,4);
          stroke('M9 35Q17 42 20 50','#e3ff8e',3.5);
        });
        return;
      }
      const rim='M7 45Q50 61 93 45C90 64 77 72 50 72C23 72 10 64 7 45Z';
      const shell=path(rim,gradient(46,72,'#ffc12d','#e46d17','#8d2733'),ink,4.2);
      c.save();c.clip(shell);
      for(const side of [-1,1]){
        for(let i=-1;i<7;i++){
          const d='M'+(i*17)+' 47q'+(side*8)+' 17 '+(side*27)+' 25';
          stroke(d,'#903222',9.6);stroke(d,side<0?'#ff9429':'#ffbd35',6);
        }
      }
      stroke('M16 58Q50 73 84 58','#f7801e',4.2);c.restore();
      stroke(rim,ink,3.5);
      const braid='M8 45Q50 62 92 45';
      stroke(braid,ink,12);stroke(braid,'#ffba26',7.8);
      stroke('M9 43Q49 59 91 43','#ffef85',3.4);
      for(let i=0;i<7;i++){
        const x=15+i*11.7,y=53.5-.00475*(x-50)**2;
        stroke('M'+(x-2)+' '+(y+2.5)+'l4 -5','#d76318',2.9);
      }
      stroke('M35 56Q50 59 65 56','#ffda43',2.1);
    });
  }
  function nest(ctx,x,y,size,variant=0,full=false,time=0){
    ctx.drawImage(basket(false),x-size/2,y-size/2,size,size);
    if(full)baby(ctx,x,y-.093*size,size*.54,variant,1,time);
    ctx.drawImage(basket(true),x-size/2,y-size/2,size,size);
  }
  return {baby,nest};
})();
