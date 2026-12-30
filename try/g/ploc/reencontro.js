'use strict';
// Uma volta pelos seis mundos, da primeira órbita até a última asa.
const Reencontro=(()=>{
  const W=840,H=690,pi=Math.PI,tau=2*pi,ink='#421452',gold='#ffdf5c';
  const clip=v=>Math.max(0,Math.min(1,v));
  const drop=ctx=>{ctx.lineJoin=ctx.lineCap='round';return ctx};
  function layer(draw,w=W,h=H){
    const a=document.createElement('canvas');a.width=w;a.height=h;
    draw(drop(a.getContext('2d')));return a
  }
  function colors(g,a){a.forEach((s,i)=>g.addColorStop(i/(a.length-1),s));return g}
  const grad=(c,y,Y,...a)=>colors(c.createLinearGradient(0,y,0,Y),a);
  function path(c,d,f,s,l){
    const p=typeof d==='string'?new Path2D(d):d;
    if(f){c.fillStyle=f;c.fill(p)}
    if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke(p)}
    return p
  }
  function oval(c,x,y,w,h,f,s,l){
    c.beginPath();c.ellipse(x,y,w,h,0,0,tau);
    if(f){c.fillStyle=f;c.fill()}
    if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}
  }
  function halo(c,x,y,r,col){
    const g=colors(c.createRadialGradient(x,y,0,x,y,r),[col,col.slice(0,7)+'00']);
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
  }
  function flare(c,x,y,r,tint){
    c.save();c.translate(x,y);c.scale(r,r);
    path(c,glint,tint);c.restore()
  }
  const glint=new Path2D('M0 -1Q.12 -.16 .79 0Q.14 .13 0 1Q-.1 .15 -.79 0Q-.11 -.15 0 -1');
  const heart=new Path2D('M0 58C-19 45 -69 12 -66 -19C-64 -54 -23 -66 0 -37C23 -66 64 -54 66 -19C69 12 19 45 0 58Z');
  function mirror(c,action){
    c.save();action();c.translate(W,0);c.scale(-1,1);action();c.restore()
  }
  function sky(c,perfect){
    c.fillStyle=grad(c,0,H,'#201045','#3e2484','#8543cf','#f889c5','#ffce8c','#8b56dd','#371a79');
    c.fillRect(0,0,W,H);
    halo(c,420,183,441,perfect?'#ff9f57da':'#ee6dffaf');
    c.save();c.translate(420,218);
    for(let i=0;i<24;i++){
      c.rotate(tau/24);path(c,'M0 0L-26 -240L29 -240Z',grad(c,-270,-70,'#ffffee00','#fff69f24'))
    }
    c.restore();
    for(let j=0;j<126;j++){
      const x=(j*509)%W,y=(j*57+j*j*11)%417;
      oval(c,x,y,1+j%3,1+j%3,j%3?'#fffbf1a0':'#c2cdff7f')
    }
    mirror(c,()=>{
      halo(c,54,266,167,'#6eeaff93');
      for(let i=0;i<4;i++){
        c.save();c.translate(-35,233+i*109);c.scale(1+i*.17,1+i*.15);
        path(c,'M0 14Q40 0 54 45Q100 16 128 77Q170 70 194 109L194 225H0Z',grad(c,15,185,'#ffe4f2b0','#bf6df961','#6632b0a1'));
        c.restore()
      }
    });
    const rainbow=perfect?['#ff4488','#ff9658','#fff577','#6efeb7','#6dddfa','#ac93ff']:['#ff87af','#ffb695','#ffe991','#b2fffd'];
    rainbow.forEach((k,i)=>{
      c.beginPath();c.ellipse(420,353,384-i*9,308-i*9,0,pi,tau);
      c.strokeStyle=k+(perfect?'b0':'7c');c.lineWidth=10;c.stroke()
    });
    c.setLineDash([1,15]);c.beginPath();c.ellipse(420,353,395,318,0,pi,tau);
    c.strokeStyle='#fff4bc';c.lineWidth=4;c.stroke();c.setLineDash([]);
    halo(c,420,146,212,'#fff791ec');
    for(let i=0;i<6;i++){
      const [x,y]=orbits[i];halo(c,x,y,66,'#fff8bfbe')
    }
    mirror(c,()=>{
      for(let i=0;i<5;i++){
        c.save();c.translate(116,589+i*13);c.rotate(-.39-i*.22);
        path(c,'M0 0Q-70 -70 0 -185Q67 -88 0 0Z',grad(c,-185,0,i%2?'#9ffff1':'#a8ff6f','#19caaa','#13678c'),ink,6);
        path(c,'M0 0Q-20 -80 -5 -146',null,'#c8ffd0',5);c.restore()
      }
    });
    oval(c,420,492,396,97,grad(c,395,501,'#ffda56','#ff9534'),ink,10);
    oval(c,420,496,383,89,grad(c,401,498,'#812039','#c03933','#f89a2d'),ink,5);
    oval(c,420,664,309,18,'#17085277')
  }
  const orbits=[[69,239],[143,155],[240,99],[600,99],[697,155],[771,239]];
  function basket(c,perfect){
    const shape='M21 466Q420 645 819 466C764 619 655 656 420 656C185 656 76 619 21 466Z';
    const p=path(c,shape,grad(c,480,656,'#ffcd48','#f59528','#c34d25','#8b2930'),ink,12);
    c.save();c.clip(p);
    for(let i=-2;i<21;i++){
      const x=i*47,angle=(420-x)*.21;
      for(const sign of [-1,1]){
        const d='M'+x+' 478q'+(angle+sign*39)+' 84 '+(angle*1.7+sign*135)+' 191';
        path(c,d,null,'#913026',28);
        path(c,d,null,grad(c,510,672,sign===1?'#ffc84a':'#ffad30','#cd531b','#9f2b29'),20)
      }
    }
    path(c,'M19 494Q420 673 821 494',null,'#7a1f31a0',22);
    c.restore();
    const rim='M24 467Q420 646 816 467';
    path(c,rim,null,ink,48);
    path(c,rim,null,'#df6018',35);
    path(c,'M24 462Q420 641 816 462',null,'#ffbd27',27);
    path(c,'M24 454Q420 633 816 454',null,'#ffe884',9);
    for(let x=46;x<805;x+=36){
      const y=556.5-89.5*((x-420)/396)**2;
      c.save();c.translate(x,y);c.rotate((420-x)*.0011);
      path(c,'M-9 13Q1 6 7 -10',null,'#e27619',6);
      path(c,'M-4 8L10 -9',null,'#fff094',3);c.restore()
    }
    // Roseta em relevo, presa à trança da frente.
    mirror(c,()=>{
      path(c,'M396 567Q321 562 257 523Q250 556 274 574L265 576Q276 610 363 609Z',grad(c,520,610,'#fff09e','#ffba22','#df521e'),ink,7);
      path(c,'M374 579Q314 574 268 542M367 590Q317 592 281 580',null,'#fff5b4',7)
    });
    oval(c,420,590,78,78,grad(c,511,670,'#fff8cc','#ffce35','#ed6222'),ink,9);
    oval(c,420,590,61,61,grad(c,529,651,'#411261','#8e37c4','#d48cff'),'#ffed92',6);
    const star='M420 533L439 567L477 573L450 602L456 639L420 622L384 639L390 602L363 573L401 567Z';
    path(c,star,perfect?grad(c,553,625,'#ffffff','#9cfff9','#40e3ff','#268ced'):grad(c,553,625,'#fffbd4','#ffe355','#ffad00','#ff7518'),ink,7);
    path(c,'M420 540L420 589L397 571L406 571Z M420 589L469 576L444 596Z M420 589L389 630L417 617Z','#ffffff85');
    flare(c,409,575,11,'#fff');flare(c,448,615,6,'#fff');
    flare(c,463,528,19,'#ffffdd')
  }
  function jewel(c,perfect){
    c.translate(115,100);
    halo(c,0,0,98,'#fff995bb');
    path(c,heart,'#ff5996',ink,18);
    path(c,heart,grad(c,-53,47,'#ffbcdd','#ff538f','#f51966','#ad1251'),'#ffcb36',9);
    path(c,'M-53 -23Q-43 -47 -21 -35M20 -31Q33 -45 48 -32',null,'#ffe6ff',9);
    path(c,'M-47 8Q0 40 47 8Q29 37 0 49Q-25 33 -47 8','#ff6497');
    flare(c,-35,-20,12,'#fff');flare(c,31,4,7,'#fff');
    if(perfect){
      path(c,'M-31 -75L-14 -61L0 -85L14 -61L31 -75L23 -42Q0 -35 -23 -42Z',grad(c,-82,-36,'#fffccd','#ffcc2c','#ff8314'),ink,6);
      oval(c,0,-55,6,8,'#5afcf8',ink,3);
      for(let i=-1;i<=1;i++)oval(c,32*i,i?-77:-87,6,6,gold,ink,3)
    }
  }
  const spots=[];
  for(const [row,n,dx,y,bend,size] of [[0,5,105,217,14,104],[1,7,98,296,-2,111],[2,8,100,378,-14,115],[3,7,101,467,-32,117]]){
    for(let j=0;j<n;j++){
      const u=j-(n-1)/2,id=spots.length;
      const x=420+u*dx;
      spots.push({x,row,y:y+bend*(u*2/(n-1))**2,size,side:Math.sign(u)||(row%2?1:-1),
        start:row*412+Math.abs(u)*76-484+id%3*27,k:id%3,id,phase:id*2.4})
    }
  }
  function start(canvas,{reduced=false,perfect=false,preview=false}={}){
    canvas.width=W;canvas.height=H;
    const c=drop(canvas.getContext('2d')),bg=layer(p=>sky(p,perfect));
    const fg=layer(p=>basket(p,perfect)),gem=layer(p=>jewel(p,perfect),230,190);
    const planets=[],leaps=new Map();
    const edge=new Path2D();edge.roundRect(1,1,W-2,H-2,40);
    let stopped=false,frame=0,clock=0,previous=performance.now(),drawn=-100;
    function paint(t){
      c.save();c.clip(edge);c.drawImage(bg,0,0);
      const tick=reduced?0:t;
      for(let i=0;i<6;i++){
        const [x,y]=orbits[i],im=planets[i];
        if(im?.naturalWidth)c.drawImage(im,x-45,y-45+(reduced?0:4*Math.sin(t/789+i)),90,90)
      }
      for(let j=0;j<23;j++){
        const x=(j*97+18)%819,y=14+(j*j*83+48)%251;
        const s=.6+.4*Math.sin(t/451+j*31);
        flare(c,x,y,(6+j%11)*s,j%3?'#fff9c4':'#adffff')
      }
      c.save();c.translate(420,perfect?95:88);
      const pulse=(reduced?.93:.93+.036*Math.sin(t/325))*(.7+.3*clip(t/360));
      c.scale(pulse,pulse);c.drawImage(gem,-115,-100);c.restore();
      for(const o of spots){
        const {x,y,side,id,phase,k}=o;
        const u=clip((t-o.start)/1010);
        if(u===0)continue;
        const v=1-u,a=Math.sin(pi*u);
        const since=t-o.start-1010,rest=clip(since/250);
        const tap=(t-(leaps.get(id)??-2000))/850;
        const joy=tap>=0&&tap<1;
        const jump=joy?Math.sin(pi*Math.min(1,tap*1.8)):0;
        const ripple=clip((t-2390-x*.31)%6350/580);
        // A primeira fileira pousa do céu. As outras levantam voo de dentro
        // do cesto, deixando visíveis os rostos dos que já pousaram.
        const cx=x+side*(o.row?14*a-23*v*v:17*a-42*v*v);
        const origin=o.row?583-77*((x-420)/388)**2:156;
        const cy=y+(origin-y)*v*v-(o.row?30:14)*a-9*Math.sin(rest*pi)-jump*26-
          (reduced?0:Math.sin(tick/411+phase)*3+Math.sin(pi*ripple)*15);
        const s=o.size*(1-.62*v*v)*clip(u*7);
        c.save();c.translate(cx,cy);
        c.rotate(-side*.36*a+(reduced?Math.sin(phase)*.068:Math.sin(tick/730+phase)*.077));
        const squash=since>=0&&since<175?.11*Math.sin(since/175*tau):0;
        c.scale(1+squash*.5,1-squash);
        const happy=u<1||joy||id%3!==Math.floor((t+id*359)/3400)%3;
        Filhotes.baby(c,0,0,s,k,happy?1:0,reduced?0:t+id*181);c.restore();
        if(u<1){
          flare(c,cx-side*s*.42,cy-s*.33,15*a,'#fffed1')
        }
      }
      c.drawImage(fg,0,0);
      for(const [id,when] of leaps){
        const u=clip((t-when)/850),{x,y}=spots[id];
        if(u===1){leaps.delete(id);continue}
        c.save();c.translate(x+Math.sin(u*tau)*10,y-55-u*106);
        c.globalAlpha=1-u*u;c.scale(.21+.14*Math.sin(pi*u),.21+.14*Math.sin(pi*u));
        path(c,heart,'#ff5989','#fff8cf',7);c.restore()
      }
      const n=perfect?37:14;
      for(let i=0;i<n;i++){
        const u=(t/4150+i*.3819)%1;
        const x=14+(i*163)%801+Math.cos(u*8+i)*22,y=u*738-25;
        if(y>185&&y<500&&x>58&&x<782)continue;
        c.save();c.translate(x,y);c.rotate(u*8+i);
        const color=['#fff17f','#8fffea','#ff8acb','#fffbe6'][i%4];
        if(i%2)flare(c,0,0,6+i%9,color);
        else{c.fillStyle=color;c.fillRect(-5,-9,10,18*Math.cos(u*15))}
        c.restore()
      }
      c.strokeStyle='#ffe8feb0';c.lineWidth=5;c.stroke(edge);c.restore()
    }
    function touch(e){
      if(reduced||!e.isPrimary||clock<2060)return;
      const box=canvas.getBoundingClientRect();
      const x=(e.clientX-box.left)*W/box.width,y=(e.clientY-box.top)*H/box.height;
      let best=Infinity,chosen;
      for(const o of spots){
        const d=Math.hypot(x-o.x,y-o.y);
        if(d<best&&d<o.size*.5){best=d;chosen=o}
      }
      if(chosen)leaps.set(chosen.id,clock)
    }
    function stop(){
      if(stopped)return;
      stopped=true;cancelAnimationFrame(frame);
      canvas.removeEventListener('pointerdown',touch);
      for(const planet of planets)planet.onload=null
    }
    function step(now){
      if(stopped||!canvas.isConnected){stop();return}
      clock+=Math.min(80,Math.max(0,now-previous));previous=now;
      if(clock-drawn>=(clock<2500||leaps.size?31:48)){paint(clock);drawn=clock}
      frame=requestAnimationFrame(step)
    }
    for(let j=0;j<6;j++){
      const img=new Image();planets.push(img);
      if(reduced)img.onload=()=>{if(!stopped&&canvas.isConnected)paint(4500)};
      img.src='mundo'+(j+1)+'.svg'
    }
    if(!reduced){
      canvas.addEventListener('pointerdown',touch,{passive:true});
      clock=preview?175:0;
      frame=requestAnimationFrame(step)
    }
    paint(reduced?4500:clock);
    return stop
  }
  return {start}
})();
