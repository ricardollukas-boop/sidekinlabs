/* Abre Caminho! • Projeção aérea, tráfego, reflexos e sinalização. */
(function(root){
'use strict';
const {cap,mix,smooth,LANE,lens,widths,rng,SIGNAL_TIME}=Pista;
const {floor,abs,round,min,max,sin,cos,PI,sqrt,ceil,hypot}=Math;
const TAU=PI*2;
const mod=(a,b)=>(a%b+b)%b;
const cars=[
 [44,8,226,429],[320,11,206,424],[586,8,216,425],[867,15,205,419],
 [46,448,220,428],[316,441,218,426],[570,439,239,445],[860,443,212,444],
 [60,884,196,510],[322,879,199,506],[577,904,228,481],[859,922,212,456]
];
const fill=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
function box(c,x,y,w,h,r,col,edge,width=1){
 c.beginPath();c.roundRect(x,y,w,h,r);
 if(col){c.fillStyle=col;c.fill()}
 if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
}
function line(c,x,y,X,Y,col,n=1){c.beginPath();c.strokeStyle=col;c.lineWidth=n;c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function disc(c,x,y,r,col){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill()}
function stamp(c,o,x,y,w,h,a=1){
 let prev=c.globalAlpha;c.globalAlpha=prev*cap(a,0,1);c.drawImage(o,x-w/2,y-h/2,w,h);c.globalAlpha=prev
}
function layout(w,h,s=null){
 let flat=w>h*1.105,short=flat?h:w,long=flat?w:h;
 let u=min(short/(flat?555:574),long/(short/long>.72?760:790));
 let center=flat?h*.529:w*.5;
 let lead=long*(flat?.79:.78);
 const phase=s?.z||0,curve=s?.path.curve||(()=>0);
 const cam=.38*curve(phase)+.40*curve(phase+218)+.22*curve(phase+421);
 const road=y=>curve(phase-y)-cam;
 const angle=y=>Math.atan((road(y-7)-road(y+7))/14);
 const to=(x,y)=>flat?[long-lead-y*u,center+(x+road(y))*u]:[center+(x+road(y))*u,lead+y*u];
 const from=(x,y)=>{
   const depth=flat?(long-lead-x)/u:(y-lead)/u;
   return [((flat?y:x)-center)/u-road(depth),depth]
 };
 return {flat,short,long,u,cam,center,lead,to,from,road,angle,bottom:(long-lead)/u,top:-lead/u,edge:max(short-center,center)/u}
}
function hit(g,w,h,px,py){
 const v=layout(w,h,g.s),[x,y]=v.from(px,py);let found=null,best=Infinity;
 for(let e of g.s.events){
  if(e.done||e.wait>0)continue;
  const dy=y-g.s.z+e.z;
  if(!e.hero){
   if(abs(dy)<e.half+9&&abs(x)<203)return {e,a:null}
   continue
  }
  for(let a of e.list){
   const bias=cap(g.s.v*(g.s.focus>0?.32:1)*.044,0,23);
   const q=abs(x-a.x),z=abs(dy+a.offset+bias);
   if(q>max(34,19/v.u)||z>max(47,a.len*.5+12)+bias)continue;
   let cost=q+z*.53;
   if(cost<best){found={e,a};best=cost}
  }
 }
 return found
}
function painter(art,canvas){
 const off=(w,h)=>canvas(w,h).getContext('2d');
 function luminous(col,shade=false){
   let o=off(100,100),r=o.createRadialGradient(50,50,0,50,50,50);
   r.addColorStop(0,shade?'#020812e6':'#fff');r.addColorStop(.12,col+'e8');r.addColorStop(.34,col+'88');r.addColorStop(.66,col+'32');r.addColorStop(1,col+'00');
   fill(o,0,0,100,100,r);return o.canvas
 }
 const red=luminous('#ff151b'),blue=luminous('#1465ff'),gold=luminous('#ff9b23'),mint=luminous('#10ecbf'),white=luminous('#def8ff'),dark=luminous('#04070b',true),dust=luminous('#3c4754',true);
 const rnd=rng(828585),rain=Array.from({length:236},()=>[rnd(),rnd(),rnd(),rnd()]);
 const paint=['#ffe8bdc4','#ecefffad','#fffbdcb5'];
 const mats=[art.sol,art.chuva,art.gelo],crop=[[475,774],[466,792],[449,797]];
 const terrain=[
  [art.dia,5,370],[art.dia,389,374],[art.dia,776,377],[art.dia,1166,365],
  [art.distritos,5,380],[art.distritos,401,362],[art.distritos,775,371],[art.distritos,1159,371]
 ];
 // A paisagem fica ancorada no mundo. A pista segue uma linha central contínua.
 function verge(c,s,V){
   const blocks=s.path.zones,L=823;
   let p=s.z+172;
   for(let j=floor((p-V.bottom)/L);j<=floor((p-V.top)/L);j++){
     let block=blocks[mod(j,blocks.length)],y=p-(j+1)*L;
     for(let side of [-1,1]){
       let idx=+block[side===1?1:0];
       let [pic,a,w]=terrain[idx]||[mats[s.sky],side>0?crop[s.sky][1]+4:0,side>0?1249-crop[s.sky][1]:crop[s.sky][0]-4];
       const b=idx===0?239:idx===5?266:idx===8?307:292;
       let x=idx===3?58:idx===8?86:idx===0?88:81;
       c.save();c.translate(-V.cam,y);c.scale(side,1);
       if(j%2){c.translate(0,L);c.scale(1,-1)}
       if((idx===8&&side<0)||idx===3){
          c.translate(2*x+b,0);c.scale(-1,1);
          c.drawImage(pic,a,0,w,pic.height,x,0,b,L+1);
          c.drawImage(pic,a,0,w*.46,pic.height,x-285,0,286,L+1)
       }else{
          c.drawImage(pic,a,0,w,pic.height,x,0,b,L+1);
          if(idx===0)c.drawImage(pic,a+w*.86,0,w*.139,pic.height,x+b-1,0,285,L+1);
          else {c.translate(2*(x+b),0);c.scale(-1,1);c.drawImage(pic,a,0,w,pic.height,x,0,b+1,L+1)}
       }
       c.restore()
     }
     if(block!==blocks[mod(j+1,blocks.length)]){
       fill(c,-V.edge,y-7,V.edge*2,14,s.sky===1?'#282036':'#837c73');
       fill(c,-V.edge,y-6,V.edge*2,2,'#f4edd576');
       fill(c,-V.edge,y+6,V.edge*2,3,'#0b0c114e');
     }
   }
 }
 function trace(c,pts,off,color,width){
   c.beginPath();
   for(const p of pts)c.lineTo(p[0]+off,p[1]);
   c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 function band(c,pts,left,right,color){
   c.beginPath();
   for(const p of pts)c.lineTo(p[0]+left,p[1]);
   for(let j=pts.length-1;j>=0;j--)c.lineTo(pts[j][0]+right,pts[j][1]);
   c.closePath();if(color){c.fillStyle=color;c.fill()}
 }
 function street(c,s,V){
   let {edge,top,bottom,road,angle}=V,n=s.sky,src=mats[n],seg=951;
   const [l,r]=crop[n],tick=s.z,points=[];
   for(let y=top-24+mod(tick-top,16);y<=bottom+33;y+=16)points.push([road(y),y]);
   fill(c,-edge,top,2*edge,bottom-top,'#272627');
   verge(c,s,V);
   let night=n===1,ice=n===2;
   band(c,points,-231,231,night?'#1e2235':ice?'#c9d6dc':'#a8a197');
   // Calçadas com juntas, guia de meio-fio e ciclovia protegida.
   for(let side of [-1,1]){
     trace(c,points,232*side,'#07111670',4);
     trace(c,points,228*side,night?'#767380':'#e7dfce',2.4);
     trace(c,points,215*side,'#070f153b',.8);
     c.beginPath();
     for(let y=top+mod(tick-top,17);y<bottom+18;y+=17){
       let x=road(y); c.moveTo(x+199*side,y);c.lineTo(x+230*side,y)
     }
     c.strokeStyle=night?'#c9cbf532':'#1e181539';c.lineWidth=1;c.stroke();
     trace(c,points,200*side,'#0e1727ad',3.6);
     trace(c,points,199*side,night?'#6e7c87':'#d3d0c8',2.4);
     trace(c,points,186.5*side,night?'#1c5159':ice?'#698d91':'#417c72',22.8);
     trace(c,points,176*side,'#deebdc',1.8);trace(c,points,197*side,'#e8eddfac',1.6);
     for(let y=top+mod(tick-top+40,303);y<bottom+15;y+=303){
       let x=road(y)+186*side;
       c.save();c.translate(x,y);c.rotate(angle(y)+(side<0?PI:0));
       c.strokeStyle='#ecf7e7c9';c.lineWidth=1.35;
       c.beginPath();c.arc(-4,0,3.2,0,TAU);c.moveTo(7.2,0);c.arc(4,0,3.2,0,TAU);c.stroke();
       c.beginPath();c.moveTo(-4,0);c.lineTo(-1,-4);c.lineTo(.7,.4);c.lineTo(-4,0);c.moveTo(.7,0);c.lineTo(3,-4);c.lineTo(4,0);c.moveTo(3,-4);c.lineTo(2,-6);c.lineTo(4,-6);c.moveTo(-4,-12);c.lineTo(0,-16);c.lineTo(4,-12);c.stroke();c.restore()
     }
   }
   c.save();band(c,points,-175,175);c.clip();
   for(let j=floor((top-tick)/seg);j<ceil((bottom-tick)/seg);j++){
     c.drawImage(src,l+3,0,r-l-6,1254,-286-V.cam,tick+j*seg,572,seg+1.8)
   }
   fill(c,-edge,top,2*edge,bottom-top,['#16162524','#00041410','#18243223'][n]);c.restore();
   band(c,points,-33,33,'#09303d25');
   for(let d of [-1,1]){
     trace(c,points,d*174,'#182126',3.4);
     trace(c,points,d*168,'#eeb852dd',2.3);
     trace(c,points,d*164,'#fed171b3',1.22)
   }
   c.beginPath();
   for(let y=top-24+mod(tick-top+24,42);y<bottom+5;y+=42){
      let a=road(y),b=road(y+23);
      for(let x of [-102,-34,34,102]){c.moveTo(a+x,y);c.lineTo(b+x,y+23)}
   }
   c.strokeStyle=paint[n];c.lineWidth=2.45;c.stroke();
   for(let y=top-30+mod(tick-top+30,251);y<bottom+39;y+=251){
     for(let k of [-136,-68,68,136]){
       c.save();c.translate(road(y)+k,y);c.rotate(angle(y));
       c.fillStyle=night?'#f9f9e649':'#f6f3d942';
       c.beginPath();c.moveTo(0,-14);c.lineTo(9,0);c.lineTo(2.8,-3);c.lineTo(2.8,14);c.lineTo(-2.8,14);c.lineTo(-2.8,-3);c.lineTo(-9,0);c.fill();c.restore()
     }
   }
   if(ice)for(let k=-2;k<=2;k++)for(let d of [-1,1])trace(c,points,k*LANE+d*17,'#151f2736',6)
 }

 // Os motociclistas ocupam a pista normal. Ciclistas usam as duas ciclovias.
 const wheels=[[126,4,200,434],[549,0,233,440],[998,5,224,434],[1426,0,254,438],
               [134,447,176,433],[573,447,181,433],[1017,447,179,433],[1461,447,179,433]];
 function moto(c,id,x,y,w,h,rot,t,n,opt){
   const i=(id-12)%4;
   c.save();c.translate(x,y);c.rotate(rot);
   stamp(c,dark,2,4,w*1.76,h*1.55,.86);
   if(n===1)stamp(c,white,0,-h*.72,29,66,.36);
   c.drawImage(art.rodas,...wheels[i],-w*.56,-h/2,w*1.12,h);
   c.globalCompositeOperation='lighter';
   stamp(c,white,0,-h*.355,17,11,.55);
   stamp(c,red,0,h*.384,22,20,.92);
   if(opt.blink>0&&sin(t*23)>.03)stamp(c,gold,9*opt.dir,h*.29,17,18,.9);
   c.restore()
 }
 function rider(c,i,x,y,rot,t,n,stopped){
   let turn=stopped?0:sin(t*10+i*7);
   c.save();c.translate(x,y);c.rotate(rot+turn*.034);
   stamp(c,dark,2,4,34,75,.81);
   if(n===1)stamp(c,white,0,-30,18,29,.44);
   // Pés e pedais alternam em torno da caixa central.
   for(let sign of [-1,1]){
     const h=7+7*turn*sign;
     line(c,sign*4,8,sign*7,h,'#242734',4);
     line(c,sign*7,h-2,sign*7,h+3,'#d7d8d3',2.8)
   }
   c.drawImage(art.rodas,...wheels[4+i],-10.8,-26,21.6,52);
   stamp(c,red,0,16,10,12,.69);c.restore()
 }
 const coats=['#de4830','#366db1','#ffb922','#249392','#deedf0','#da4b85','#7442c8','#e97d2b','#35526e','#f1deb3'];
 const skins=['#ad6d47','#efb28c','#945d46','#edc097','#8f5533','#bf8855'];
 const hair=['#231c19','#86532e','#3d2d23','#14131e','#dba459','#b4b7b6'];
 // Figuras articuladas vistas de cima, com casacos, gorros, mochilas e guarda-chuvas.
 function pedestrian(c,index,x,y,theta,t,n,moving){
   const m=abs(index),color=coats[m%coats.length],skin=skins[m%skins.length];
   const h=n===2?coats[(m+4)%coats.length]:hair[(m*7+3)%hair.length];
   const pace=moving?sin(t*(m%5===1?9:6.9)+m):.07,step=pace*6.8;
   c.save();c.translate(x,y);c.scale(1.10,1.10);
   stamp(c,dark,4,6,33,33,.76);c.rotate(theta);c.lineCap='round';
   for(const k of [-1,1]){
     const z=k*step;
     line(c,k*3,0,k*3.75,z,'#263447',4.5);
     line(c,k*3.75,z+1,k*3.75,z-2.8,'#ebedf0',3.45);
     line(c,k*6.1,1,k*8,-z*.65+.6,color,4.45);
     line(c,k*8,-z*.65+.6,k*7.9,-z*.85-1.6,skin,2.45)
   }
   c.rotate(-pace*.1);
   box(c,-7.8,-4.8,15.6,10.7,4.8,color,'#19122088',.9);
   if(m%3===1)box(c,-4.8,1.6,9.6,6,1.8,'#273044','#998974',.8);
   disc(c,.3,-2.2,4.92,skin);disc(c,0,-1.1,5,h);disc(c,-1.2,-2.4,2.7,'#fefff623');
   if(n===2)disc(c,0,-.3,2.3,'#faf4e0');
   if(n===1&&m%3!==1){
     for(let j=0;j<8;j++){
       c.rotate(PI/4);c.beginPath();c.moveTo(0,0);c.lineTo(-4,-11.5);
       c.quadraticCurveTo(.5,-10,5.6,-11);c.closePath();
       c.fillStyle=j%2?color:(m%2?'#e4d8d2':'#354054');c.fill()
     }
     disc(c,0,0,1.3,'#e6ecec')
   }
   c.restore()
 }
 function trafficLife(c,s,V){
   const z=s.z,start=z-V.bottom-82,finish=z-V.top+82,last=s.loop?Infinity:s.dist-175;
   const visible=s.events.filter(e=>!e.hero&&e.z>start-320&&e.z<finish+320);
   for(const a of s.locals){
     const y=z-a.z;
     if(y<V.top-45||y>V.bottom+45)continue;
     const dir=V.angle(y)+(a.side<0?PI:0),x=V.road(y)+a.x;
     if(a.bike)rider(c,a.who%4,x,y,dir,a.walk,s.sky,a.still);
     else{
       pedestrian(c,a.who,x,y,dir,a.walk,s.sky,!a.still);
       if(a.pair)pedestrian(c,a.who+7,V.road(y+18)+a.side*220,y+18,dir,a.walk,s.sky,!a.still)
     }
   }
   for(let side of [-1,1]){

     // Postes e balizadores ficam entre as calçadas e o bairro.
     for(let j=ceil(start/245);j*245<finish;j++){
       let at=j*245+side*37;
       if(at>=last||visible.some(e=>abs(e.z-at)<145))continue;
       let y=z-at,x=V.road(y)+side*229;
       line(c,x,y,x+5,y+8,'#17172169',4);disc(c,x,y,3.2,'#26313a');
       line(c,x,y,x-side*9,y-5,'#454d56',2.6);disc(c,x-side*9,y-5,3.8,s.sky===1?'#ffe5a1':'#c9c6bb');
       if(s.sky===1){c.save();c.globalCompositeOperation='lighter';stamp(c,gold,x-side*9,y-5,82,86,.49);c.restore()}
     }
   }
 }
 function crosswalk(c,s,e,V){
   const base=s.z-e.z;
   const time=e.state?e.pressed:s.time;
   for(const d of [-1,1]){
     // Os últimos pedestres terminam na calçada antes de o sinal ficar verde.
     let y=base+d*92;
     let dir=d*e.side;
     let progress=cap((time-(e.approach??time))*28,0,62);
     let change=e.state?smooth(cap((1-e.wait/SIGNAL_TIME)*1.05,0,1)):0;
     for(let j=0;j<(d<0?3:2);j++){
       let rest=205+j*11;
       let xx=mix(min(128+progress+j*16,rest),rest,change);
       let yy=y+(j%2?6:-5)+d*change*(j===2?26:j?15:9);
       pedestrian(c,abs(e.index*3+8+j+d*11),V.road(yy)+dir*xx,yy,dir*PI/2,s.time,s.sky,xx<rest)
     }
     // Na outra calçada há quem espere a vez de atravessar.
     pedestrian(c,31+e.index+d,V.road(y+d*14)-dir*215,y+d*14,-dir*PI/2,s.time,s.sky,false)
   }
 }
 function vehicle(c,id,x,y,w,h,rot,t,n,opt={}){
   if(id>=12)return moto(c,id,x,y,w,h,rot,t,n,opt);
   let amb=id===0,work=opt.blink||0;
   const unit=amb?(opt.unit||Pista.fleet[0]):null;
   const beam=unit?.group===2?gold:blue,rate=[18,20,15][unit?.group||0];
   const beaconY=unit?(unit.bar-.5)*h:0;
   c.save();c.translate(x,y);c.rotate(rot);
   stamp(c,dark,3,6,w*1.7,h*1.44,.94);
   box(c,-w*.46+3,-h*.47+6,w*.937,h*.984,w*.17,'#07132168');
   if(n===1||amb){
     c.save();c.globalCompositeOperation='lighter';
     for(let k of [-1,1]){
       stamp(c,white,k*w*.269,-h*.57,w*.64,amb?117:71,amb?.45:.21);
       stamp(c,white,k*w*.267,-h*.477,13,15,amb?.86:.53)
     }
     c.restore()
   }
   if(amb){
     c.save();c.globalCompositeOperation='lighter';
     let cycle=sin(t*rate);
     stamp(c,red,24,beaconY,160,185,cycle<0?.25:.84);
     stamp(c,beam,-24,beaconY,160,185,cycle<0?.93:.24);
     c.restore()
   }
   if(unit)c.drawImage(art[unit.image],...unit.frame,-w*.5,-h*.5,w,h);
   else c.drawImage(art.frota,...cars[id],-w*.545,-h*.5,w*1.09,h);
   c.save();c.globalCompositeOperation='lighter';
   for(let k of [-1,1]){
     let blink=work>0&&k===opt.dir&&sin(t*23)>.05;
     let lx=k*w*.298;
     stamp(c,blink?gold:red,lx,h*.429,blink?28:17,blink?29:21,blink?.92:(amb?.73:.58));
     if(n===1)stamp(c,red,lx,h*.6,17,49,.34);
     if(blink)stamp(c,gold,lx,-h*.399,25,25,.86)
   }
   if(amb)for(let d of [-1,1]){
     let col=d<0?beam:red,glow=sin(t*rate)*d>0?.99:.19;
     const lightX=d*w*unit.spacing;
     stamp(c,col,lightX,beaconY,43,49,glow);
     stamp(c,col,d*w*.366,h*.34,25,37,.89-glow*.52);
     fill(c,lightX-4,beaconY-1.8,8,3.2,glow>.5?'#f4ffff':'#ffffff25')
   }
   c.restore();c.restore()
 }
 function mark(c,a,color,life,blip){
   const h=a.len*.5+4,w=a.w*.5+4,edge=13;
   c.save();c.lineWidth=3;c.lineCap='round';c.strokeStyle=color;
   for(let k of [-1,1])for(let l of [-1,1]){
    let x=k*w,y=l*h;c.beginPath();c.moveTo(x-k*edge,y);c.lineTo(x-k*4,y);
    c.quadraticCurveTo(x,y,x,y-4*l);c.lineTo(x,y-l*edge);c.stroke()
   }
   if(blip)for(let d of blip){
    c.save();c.translate(d*(w+16+3*sin(life*6)),0);c.scale(d,1);
    c.lineJoin='round';c.beginPath();c.moveTo(-4,-7);c.lineTo(4,0);c.lineTo(-4,7);c.lineWidth=7;c.strokeStyle='#08131cb6';c.stroke();c.lineWidth=3.7;c.strokeStyle=color;c.stroke();c.restore()
   }
   c.restore()
 }
 function jams(c,s,g,e,next,V){
   let ty=s.z-e.z,urgent=e===next,late=e.z-s.z-e.limit<92,seek=g.target(e);
   let clock=s.clock;
   for(let a of e.list){
    let y=ty-a.offset-(a.creep||0),x=V.road(y)+a.x+sin(clock*69)*a.bump*13,tilt=V.angle(y);
    let isTow=e.type==='wreck'&&a===e.hero&&!a.complete;
    let canPlay=!e.done&&!a.moving&&!!g.choice(e,a);
    let pick=a===seek&&urgent;
    let draw=canPlay&&(pick||(urgent&&seek!==e.hero&&a!==e.hero)||(!urgent&&a===e.hero&&s.id>0));
    if(pick){
      stamp(c,dark,x,y,a.w*2.4,a.len*1.8,.83);
      stamp(c,late?red:gold,x,y,a.w*1.95,a.len*1.75,.44+.12*sin(clock*8))
    }
    vehicle(c,a.model,x,y,a.w,a.len,a.rot+tilt,clock,s.sky,{blink:a.blink,dir:a.signal});
    if(isTow){
      for(let k=0;k<8;k++){
        let u=mod(clock*1.15+k/8,1);
        stamp(c,dust,x+u*30+7*cos(k),y-31-u*43,28+u*50,28+u*58,(1-u)*.78)
      }
      if(sin(clock*12)>.18)for(let k of [-1,1])stamp(c,gold,x+k*16,y+38,31,34,.93)
    }
    if(draw||a.bump>0){
      c.save();c.translate(x,y);c.rotate(tilt);
      c.globalAlpha=urgent?1:.52;
      let col=a.bump?'#ff604a':late?'#ff8760':pick?'#ffe274':'#a2f4f6';
      mark(c,a,col,clock,pick?[-1,1].filter(d=>g.can(e,a,d)):null);c.restore()
    }else if(!e.done&&a===e.hero&&urgent&&!a.moving){
      c.save();c.translate(x,y);c.rotate(tilt);mark(c,a,'#ff765aab',clock);c.restore()
    }
   }
 }
 function crossing(c,s,e,V){
   let y=s.z-e.z,t=s.time,F=V.edge+abs(V.road(y))+1;
   c.save();c.translate(V.road(y),y);
   for(let d of [-1,1]){
     fill(c,-F,d*83-5,2*F,10,'#58595b');fill(c,-F,d*83-2,2*F,4,'#bfbdb8');
   }
   const [l,r]=crop[s.sky];
   c.save();c.rotate(PI/2);
   c.drawImage(mats[s.sky],l+35,125,r-l-70,947,-80,-F,160,2*F);c.restore();
   fill(c,-F,-80,2*F,160,'#1a1c2d52');
   fill(c,-F,-2.7,2*F,1.65,'#edc569c6');fill(c,-F,2,2*F,1.65,'#edc569b3');
   for(let d of [-1,1]){
     let shift=V.road(y+d*93)-V.road(y);
     c.save();c.translate(shift,0);
     for(let j=-9;j<=9;j++)fill(c,j*19-4,d*93-9,9,18,'#eee8dbbe');
     fill(c,-162,d*109,324,3.3,'#ffeedaab');
     for(let j=-3;j<=3;j++)fill(c,d*184-10,j*20-5,20,10,'#e7e6dfac');
     c.restore();
     fill(c,d*224,-75,3,150,'#f7f5dbbb');
     for(let a of [-1,1]){
       let edge=d*175+V.road(y+a*83)-V.road(y);
       box(c,edge-5,a*83-6,10,12,2,'#13202c');
       let col=e.state===2?mint:e.state===1?gold:red;
       stamp(c,col,edge,a*83,28,28,.97)
     }
   }
   // Cada fila tem sua linha de retenção e desacelera antes da faixa.
   for(let dir of [-1,1]){
    let pressed=e.state?e.pressed:t;
    let flow=(pressed+e.lights+dir*.37)*218,base=floor(flow/151);
    for(let j=base-4;j<=base+5;j++){
     let travel=flow-j*151,at=travel;
     if(e.state){
       let remain=t-pressed;
       if(at>-239){
         const cleared=SIGNAL_TIME-e.wait;
         travel+=cleared*338/SIGNAL_TIME+max(0,remain-cleared)*283
       }
       else{
         let first=ceil((flow+239)/151);
         let target=-257-121*(j-first);
         travel=mix(at,target,1-Math.exp(-remain*2.2))
       }
     }
     if(abs(travel)>F+70)continue;
     let kind=[3,12,4,11,7,2,14,1][mod(j+e.index+(dir===1?2:0),8)];
     vehicle(c,kind,dir*travel,dir*38,widths[kind]*.98,lens[kind]*.96,dir*PI*.5,t,s.sky)
    }
   }
   c.restore();crosswalk(c,s,e,V)
 }
 function bridge(c,s,e,V){
   let t=s.clock,y=s.z-e.z,edge=V.edge+abs(V.road(y))+5;
   c.save();c.translate(V.road(y),y);
   const bg=c.createLinearGradient(0,-110,0,110);
   bg.addColorStop(0,'#061320');bg.addColorStop(.3,'#125172');bg.addColorStop(.69,'#136983');bg.addColorStop(1,'#092a44');
   fill(c,-edge,-108,edge*2,216,bg);
   c.drawImage(art.rio,-edge-8+sin(t*.65)*8,-122,2*edge+16,244);
   c.save();c.lineWidth=1.06;
   for(let j=0;j<3;j++){
    c.strokeStyle=['#a8e9fe25','#07203e26','#52b1c52a'][j];c.beginPath();
    for(let i=0;i<rain.length;i++){
      let [a,b,k,r]=rain[i],x=mod((a+j*.317)*2*edge+t*(18+10*k),edge*2)-edge,yy=(b-.5)*207+2*sin(2*t+7*k+3*j);
      c.moveTo(x,yy);c.quadraticCurveTo(x+7*k,yy+r*4,x+18*k,yy+1)
    }c.stroke()
   }
   c.restore();
   for(let dir of [-1,1]){
     c.save();c.scale(1,dir);
     fill(c,-edge,108,edge*2,13,'#34353a');fill(c,-edge,112,edge*2,4,'#989591');fill(c,-edge,120,edge*2,2,'#151922');
     let start=(1-smooth(e.hold))*79,len=112-start;
     fill(c,-189,start+4,378,len,'#0c1a28b0');
     const [l,r]=crop[s.sky];
     c.drawImage(mats[s.sky],l,120,r-l,124,-175,start,350,len);
     fill(c,-175,start,350,len,'#17323d85');
     for(let z=start+9;z<112;z+=18){
      fill(c,-176,z,352,1.7,'#132027bd');fill(c,-176,z+2,352,1.26,'#b6d1e238')
     }
     for(let x of [-102,-34,34,102])fill(c,x-1.5,start,3,len,'#f5f5dd62');
     for(let k of [-1,1]){
       fill(c,k*171-6,start,16,len+4,'#091620');
       fill(c,k*171-4,start,9,len+2,'#ffb337');
       for(let i=8;i<len;i+=16)fill(c,k*171-4,start+i,10,5,'#222d3a')
     }
     if(!e.done){
       fill(c,-170,start,340,12,'#f7ad1f');
       for(let i=-166;i<160;i+=21)line(c,i,start,i+11,start+12,'#20262c',9)
     }
     for(let sign of [-1,1]){
       box(c,sign*167-13,87,26,41,4,'#3b505a','#9fbbbe',2);
       stamp(c,e.done?mint:red,sign*167,104,56,56,.71+.27*sin(t*9))
     }
     c.restore()
   }
   c.restore()
 }

 function badge(c,x,y,title,k,accent,above=0){
   c.save();c.translate(x,y-above);c.scale(k,k);
   c.font='bold 13px Inter, sans-serif';c.textBaseline='middle';c.textAlign='center';
   let w=c.measureText(title).width+24;
   box(c,-w/2,-14,w,28,7,'#06111ef2',accent,1.5);
   c.fillStyle=accent;c.fillText(title,0,.5);
   c.restore()
 }
 function control(c,s,e,V,next){
   let [x,y]=V.to(0,s.z-e.z);
   const k=V.u,t=s.clock,bridge=e.type==='bridge',go=e.done;
   if(go&&s.time-e.opened>.55)return;
   if(e.z-s.z<100)return;
   c.save();c.translate(x,y);c.scale(k,k);
   let ring=go?'#46ffbd':bridge?'#ffc660':e.wait?'#ffc350':'#ff5449';
   disc(c,0,2,39,'#0415247e');disc(c,0,0,33,'#071219ee');
   c.strokeStyle=ring;c.lineWidth=3;c.beginPath();c.arc(0,0,32,0,TAU);c.stroke();
   if(go){
     line(c,-13,0,-4,9,ring,5);line(c,-5,9,14,-10,ring,5)
   }else if(bridge){
     line(c,-21,9,21,9,'#c3e7ee',2);
     for(let d of [-1,1]){
       line(c,18*d,8,d*1,-7+e.hold*14,ring,5);
       fill(c,d*18-2,5,4,10,'#fedfb0')
     }
     c.strokeStyle='#52ffd9';c.lineWidth=6;c.beginPath();c.arc(0,0,36,-PI*.5,-PI*.5+e.hold*TAU);c.stroke()
   }else{
     for(let j=0;j<3;j++){
      let on=e.state===j;
      disc(c,0,(j-1)*18,7.8,on?ring:['#70262b','#5e4127','#175f57'][j])
     }
     stamp(c,e.wait?gold:red,0,e.wait?0:-18,29,29,.84)
   }
   if(!go&&e===next){c.beginPath();c.arc(0,0,39+2*sin(t*8),0,TAU);c.lineWidth=2;c.strokeStyle=ring+'8e';c.stroke()}
   c.restore();
   if(!go&&e===next&&(!e.wait||bridge)){
     let text=bridge?(e.hold>0?round(e.hold*100)+'%':'SEGURE'):'TOQUE';
     badge(c,x,y,text,k*1.1,bridge?'#ffd392':'#fffada',58*k)
   }
 }
 function hospital(c,s,V){
   let y=s.z-s.dist;
   if(s.loop||y+163<V.top)return;
   c.save();c.translate(V.road(y),y);
   c.drawImage(art.pronto,-555,-835,1110,991);
   if(s.sky!==0)fill(c,-555,-835,1110,991,s.sky===1?'#02173292':'#c7eafa41');
   for(let k of [-1,1]){
     box(c,k*91-9,74,18,82,6,'#b8bcaf','#233339b2',2);
     for(let j=0;j<4;j++){disc(c,k*91,88+j*18,7,'#455e26');disc(c,k*91-1,86+j*18,5,'#6a8638')}
     stamp(c,mint,k*137,-159,76,76,.55+.18*sin(s.clock*6));
     vehicle(c,k===1?7:3,k*238,25,50,97,k*PI*.5,s.clock,s.sky);
   }
   c.restore()
 }
 function roadTraffic(c,g,V,next){
   const s=g.s,t=s.clock;
   let phase=s.z;
   for(let e of s.events){
    let y=s.z-e.z;
    if(y-e.half>V.bottom+56||y+e.half<V.top-56)continue;
    if(e.type==='signal')crossing(c,s,e,V);
    else if(e.type==='bridge')bridge(c,s,e,V);
    else jams(c,s,g,e,next,V)
   }
   // Filas estacionadas junto à calçada, fora da faixa de resgate.
   for(let z=floor((phase-V.bottom-60)/151)*151;z<phase-V.top+80;z+=151){
     if(!s.loop&&z>s.dist-218)continue;
     let idx=floor(z/151);
     for(let lane of [-2,2]){
       let q=z+sin(idx*4.21+lane)*14;
       let wide=s.events.some(e=>abs(e.z-q)<e.half+58&&(!e.hero||e.list.some(a=>a.orig===lane||Math.sign(a.orig)===Math.sign(lane)&&abs(a.orig)===1)));
       if(wide)continue;
       let id=[4,7,5,6,10,1,4,11,3][mod(idx*5+lane,9)];
       vehicle(c,id,V.road(phase-q)+lane*LANE,phase-q,widths[id],lens[id],V.angle(phase-q),t,s.sky)
     }
   }
 }
 function rescue(c,s,V,next){
   let end=next?max(54,next.z-s.z-next.half):s.loop?-V.top:min(s.dist-s.z-55,-V.top);
   let tt=s.clock;
   if(end>58){
     c.save();let span=min(end,-V.top)-54;
     let a=c.createLinearGradient(0,-54,0,-54-span);
     a.addColorStop(0,'#71d1ff32');a.addColorStop(1,'#1eb6f409');
     let pts=[];for(let i=0;i<=ceil(span/10);i++){let y=-54-min(i*10,span);pts.push([V.road(y),y])}
     band(c,pts,-31,31,a);
     for(let y=64+mod(s.z+tt*46,68);y<min(end-9,-V.top);y+=68){
      c.save();c.translate(V.road(-y),-y);c.rotate(V.angle(-y));
      c.beginPath();c.moveTo(-9,0);c.lineTo(0,-7);c.lineTo(9,0);c.strokeStyle='#95edffab';c.lineWidth=3.1;c.stroke();c.restore()
     }
     c.restore()
   }
   // O centro recua nos veículos longos para manter o para-choque na mesma linha.
   const unit=s.unit,cy=(unit.h-113)/2,half=unit.h*.37;
   const direction=Math.atan((V.road(cy-half)-V.road(cy+half))/(2*half));
   c.save();c.translate(V.road(cy),cy);c.rotate(direction);
   if(s.skid)for(let k of [-1,1])fill(c,k*17-2,37,5,160,'rgba(12,12,15,'+.78*s.skid+')');
   if(s.v>10){
    c.save();c.globalCompositeOperation='lighter';
    stamp(c,red,16,unit.h*.53,44,80,.34);stamp(c,unit.group===2?gold:blue,-18,unit.h*.53,44,80,.3);
    c.restore();
   }
   vehicle(c,0,0,.68*sin(tt*14),unit.w,unit.h,sin(tt*4)*.006,tt,s.sky,{unit});
   if(s.sky===1){
    c.save();c.globalCompositeOperation='lighter';
    stamp(c,white,0,-105,65,145,.115);c.restore()
   }
   c.restore()
 }
 function slipstream(c,s,V){
   const velocity=cap((s.v-148)/265,0,1), drive=velocity*(s.focus>0?.12:s.rush?1:.43);
   if(drive<=.01)return;
   const t=s.time,span=V.bottom-V.top+194;
   // Rastros laterais acompanham o asfalto e preservam o centro da pista.
   c.save();c.lineCap='round';
   for(let side of [-1,1]){
     for(let group=0;group<2;group++){
       c.beginPath();
       for(let i=group;i<29;i+=2){
         let [a,b,v,r]=rain[i+(side>0?29:0)];
         const x=side*(158+a*max(33,V.edge-157)),y=V.top-175+mod(span*b+s.z*(1+v*.89)+t*56,span);
         c.moveTo(x,y);c.lineTo(x,y+(27+r*111)*(drive+.21))
       }
       c.globalAlpha=(group?.18:.38)*drive;
       c.strokeStyle=group?(side>0?'#ffaf79':'#6fcfff'):'#fffbec';
       c.lineWidth=group?3.1:1.26;c.stroke()
     }
   }
   c.globalCompositeOperation='lighter';
   let length=(s.rush?157:74)+s.boost*96+s.burst*80;
   c.globalAlpha=.82*drive;
   for(let side of [-1,1]){
     let tint=side===1?'255,46,32':'58,145,255';
     let gradient=c.createLinearGradient(0,44,0,44+length);
     gradient.addColorStop(0,'rgba('+tint+',.95)');
     gradient.addColorStop(.43,'rgba('+tint+',.36)');
     gradient.addColorStop(1,'rgba('+tint+',0)');
     for(let [w,opacity] of [[21,.36],[6,.82],[1.8,1]]){
       c.globalAlpha=drive*opacity;
       c.beginPath();
       for(let y=44;y<=44+length;y+=8)c.lineTo(V.road(y)+side*19,y);
       c.lineWidth=w;c.strokeStyle=gradient;c.stroke()
     }
     const L=V.bottom-V.top;
     stamp(c,side===1?red:blue,side*(V.edge-4),V.bottom-L*.24,131,L*.97,.40*drive+.22*s.burst)
   }
   c.restore()
 }
 function weather(c,s,W,H,V){
   let t=s.clock,n=s.sky;
   if(n===1){
    c.strokeStyle='#cbf2ff61';c.lineWidth=max(.85,V.u);c.beginPath();
    for(let [a,b,k,r] of rain){
      let x=mod(a-t*(.12+.14*k),1)*W,y=mod(b+t*(.84+.36*r),1)*H;
      c.moveTo(x,y);c.lineTo(x-3-k*3,y+11+10*r)
    }
    c.stroke();
    if(cos(t*.947+2)>.9975)fill(c,0,0,W,H,'#84adff38')
   }else if(n===2){
    for(let [a,b,k,r] of rain){
     let x=mod(a+t*(.014+.046*k)+.047*sin(t+r*TAU),1)*W,y=mod(b+t*(.15+.16*r),1)*H;
     disc(c,x,y,max(.9,V.u*(.82+k*1.6)),k>.5?'#f4fbffcb':'#cfebff9c')
    }
   }
   if(s.focus>0||s.warning>0||s.scene==='lost'){
     let panic=s.warning>0||s.scene==='lost',k=c.createRadialGradient(W*.5,H*.5,V.short*.2,W*.5,H*.5,V.long*.64);
     let col=panic?'#fa3523':'#02d8ff';
     k.addColorStop(0,col+'00');k.addColorStop(1,col+'b1');
     c.save();c.globalAlpha=panic?max(s.warning,s.scene==='lost'?.72:0):min(1,s.focus);fill(c,0,0,W,H,k);c.restore()
   }
 }
 function game(c,g,W,H,config={}){
   let s=g.s,V=layout(W,H,s),next=g.front(),u=V.u;
   let {flat,center,long,lead,edge,top,bottom}=V;
   c.save();
   if(s.shake&&config.shake!==false){
    let z=1+2*s.shake/min(W,H);
    c.translate(W/2+sin(s.clock*126)*s.shake*.83,H/2+cos(s.clock*83)*s.shake*.7);c.scale(z,z);c.translate(-W/2,-H/2)
   }
   c.save();
   if(flat){c.translate(long-lead,center);c.rotate(PI*.5)}else c.translate(center,lead);
   c.scale(u,u);
   V.top-=14;V.bottom+=14;V.edge+=14;
   street(c,s,V);trafficLife(c,s,V);hospital(c,s,V);roadTraffic(c,g,V,next);if(config.streaks!==false)slipstream(c,s,V);rescue(c,s,V,next);
   c.restore();
   for(let e of s.events)if(!e.hero&&s.z-e.z>top-100&&s.z-e.z<bottom+80)control(c,s,e,V,next);
   for(let f of s.points){
     let [x,y]=V.to(0,s.z-f.z),k=.86-f.life;
     if(hypot(x-V.to(0,0)[0],y-V.to(0,0)[1])<u*72)continue;
     c.save();c.translate(x,y-k*u*82);c.scale(u,u);c.globalAlpha=cap(f.life*2.3,0,1);
     c.fillStyle=f.good?'#80ffcc':'#ffffff';c.textAlign='center';c.font='bold 22px Inter,sans-serif';
     c.lineWidth=4;c.strokeStyle='#061525cd';c.strokeText(f.text,0,0);c.fillText(f.text,0,0);c.restore()
   }
   if(next&&next.hero&&!next.hero.moving&&s.scene==='go'){
    let a=g.target(next),ahead=next.z-s.z;
    if(a&&ahead<-top-55&&ahead>next.limit-10){
     let tutor=next.index===0&&s.id===0,alt=a!==next.hero,show=next.type==='wreck'||tutor||((s.id===0||s.id===1||next.tip>0||next.missed)&&alt);
     if(show){
      let [x,y]=V.to(a.x,-ahead-a.offset);
      let msg=alt?'MOVA ESTE PRIMEIRO':next.type==='wreck'?'ARRASTE PARA O LADO':'TOQUE NO TÁXI';
      let above=flat?56:a.len/2+26;
      badge(c,cap(x,95*u,W-95*u),max(above*u+36*u,y),msg,u*1.06,'#ffe184',u*above)
     }
    }
   }
   if(!s.loop&&s.dist-s.z<-top-120){
     let [x,y]=V.to(0,s.z-s.dist-143);
     badge(c,x,y,'HOSPITAL',u*1.2,'#8fffd8')
   }
   weather(c,s,W,H,V);
   c.restore();return V
 }
 // Centros das barras e refletores nas fotografias da capa.
 const flashes=[
   [.718,.191,.835,.18,.602,.506,.73,.50],
   [.69,.249,.776,.229,.524,.61,.625,.596],
   [.708,.196,.826,.18,.54,.633,.639,.626],
   [.706,.311,.803,.296,.54,.602,.619,.582],
   [.704,.282,.799,.249,.51,.564,.64,.56],
   [.696,.378,.8,.36,.50,.653,.627,.655],
   [.584,.283,.691,.259,.464,.589,.644,.54],
   [.53,.338,.714,.33,.468,.606,.654,.57],
   [.674,.319,.766,.309,.495,.615,.619,.606]
 ];
 function cover(c,w,h,t,model=Pista.fleet[0]){
   const u=art[model.cover]?model:Pista.fleet[0];
   let src=art[u.cover],vert=w/h<1.04;
   let dh=vert?max(h*.699,w*.58):max(w/src.width*src.height,h);
   let dw=dh*src.width/src.height;
   let x=(w-dw)*(vert?.793:.445),y=vert?0:(h-dh)*.474;
   fill(c,0,0,w,h,'#040b17');c.drawImage(src,x,y,dw,dh);
   c.save();c.globalCompositeOperation='lighter';
   const lamps=flashes[u.index],left=u.group===2?gold:blue,right=u.index===2?blue:red;
   for(let i=0;i<4;i++){
     const xx=lamps[i*2],yy=lamps[i*2+1],col=i%2?right:left;
     stamp(c,col,x+dw*xx,y+dh*yy,dw*.188,dh*.29,.285+.23*sin(t*7+i*PI))
   }
   c.restore();
   if(vert){
    const a=c.createLinearGradient(0,.31*h,0,.691*h);a.addColorStop(0,'#040b1700');a.addColorStop(.74,'#040b17c2');a.addColorStop(1,'#040b17');fill(c,0,.31*h,w,.41*h,a)
   }
 }
 return {game,cover}
}
root.Cidade={layout,hit,painter}
})(globalThis);
