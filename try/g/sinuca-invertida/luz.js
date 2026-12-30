'use strict';
const Arte = (() => {
  const {limit,W,H,L,R,T,B,r,P,cor,tone}=Mesa;
  const tau=Math.PI*2;
  function surface(w,h=w){
    const c=document.createElement('canvas'); c.width=w;c.height=h;return c
  }
  const atlas=new Image();atlas.src='assets/mesa.webp';
  let cloth,well,black,gold,shad,contact,sheen,under;
  // Os acabamentos só alteram a superfície. As cores dos alvos e as posições
  // da mesa pertencem à partida, inclusive ao trocar de salão no campeonato.
  const fabrics={
    ocean:{cloth:[4,100,161],wood:[.71,.79,.92],jewel:'#68f1ff'},
    wine:{cloth:[129,21,45],wood:[1.09,.69,.55],jewel:'#ff8277'},
    midnight:{cloth:[25,42,72],wood:[.48,.53,.69],jewel:'#a9cffb'}
  };
  const setOf=o=>({
    felt:Object.hasOwn(fabrics,o?.felt)?o.felt:'classic',
    balls:o?.balls==='royal'||o?.balls==='pearl'?o.balls:'classic',
    pocket:o?.pocket==='chrome'||o?.pocket==='crown'?o.pocket:'classic'
  });
  let appearance=setOf();
  function style(options){appearance=setOf(options)}
  function stops(gradient,list){
    for(let i=0;i<list.length;i++)gradient.addColorStop(i/(list.length-1),list[i]);
    return gradient;
  }
  function sprite(x,y,size){
    const c=surface(128),s=c.getContext('2d');
    s.beginPath();s.arc(64,64,63.75,0,tau);s.clip();
    s.drawImage(atlas,x-size,y-size,size*2,size*2,0,0,128,128);return c;
  }
  function table(){
    cloth=surface(W,H); const g=cloth.getContext('2d');
    g.drawImage(atlas,0,-104);
    // Extensão do trilho atrás do carro móvel.
    for(let x=218;x<710;x+=35)g.drawImage(atlas,172,1481,35,135,x,1377,35,135);
    const im=g.createImageData(R-L,B-T),d=im.data;
    let seed=31;
    const rnd=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296-.5};
    const tufts=new Float32Array(R-L+1);
    for(let i=0,y=T;y<B;y++)for(let x=L;x<R;x++,i+=4){
      const kx=(x-472)/405,ky=(y-660)/708;
      const edge=Math.min(x-L,R-x,y-T,B-y,58-Math.hypot(Math.max(0,Math.abs(x-470.5)-345.5),Math.max(0,Math.abs(y-732)-594)));
      const vignette=1-.21*kx*kx-.14*ky*ky;
      const s=(1-.60*Math.exp(-Math.max(0,edge)/20))*(1-.60*Math.exp(-(y-T)/36));
      const nap=rnd()*13+tufts[x-L]*.45;
      tufts[x-L]=nap;
      const weave=(Math.sin(x*1.84-y*1.16)+Math.sin(y*2.14+x*.75))*1.85;
      const noise=nap+rnd()*16+weave+Math.sin(x*.21+y*.07)*.55;
      const overhead=1+.066*Math.exp(-3*kx*kx-7*(ky+.37)**2)-.026*ky;
      const c=(89*vignette*overhead+noise)*s;
      d[i]=5*vignette+noise*.84; d[i+1]=c; d[i+2]=c*1.056+2+noise*.22;d[i+3]=255;
    }
    const felt=surface(R-L,B-T);
    felt.getContext('2d').putImageData(im,0,0);
    g.save();g.beginPath();g.roundRect(L,T,R-L,B-T,57);g.clip();g.drawImage(felt,L,T);g.restore();
    // Reflexos nos filetes de latão.
    for(const [x,y,w,h] of [[154,46,370,2],[305,1427,302,2],[43,217,1,510],[897,770,1,370]]) {
      const q=g.createLinearGradient(x,y,x+w,y+h);
      q.addColorStop(0,'#ffdc8600');q.addColorStop(.45,'#fffad6c9');q.addColorStop(1,'#ffde8f00');
      g.fillStyle=q;g.fillRect(x,y,w,h);
    }
    well=surface(256,192);const p=well.getContext('2d');
    p.translate(128,100);
    p.beginPath();p.moveTo(-117,-9);p.lineTo(-117,67);p.lineTo(-93,72);p.lineTo(-69,73);
    p.bezierCurveTo(-28,91,27,91,68,73);p.lineTo(103,71);p.lineTo(118,64);p.lineTo(118,-9);
    p.quadraticCurveTo(118,-18,105,-20);p.bezierCurveTo(72,-115,-72,-115,-105,-20);p.quadraticCurveTo(-118,-19,-117,-9);
    p.closePath();p.clip();p.drawImage(atlas,-470,-1544);
    black=sprite(353.6,1227.6,51.1);gold=sprite(533.2,1369.4,55.1);
    shad=surface(256);const sh=shad.getContext('2d');
    sh.scale(1,.88);const fg=sh.createRadialGradient(128,148,10,128,148,127);
    [[0,.84],[.34,.78],[.51,.56],[.68,.25],[.84,.08],[1,0]].forEach(([s,a])=>fg.addColorStop(s,'rgba(0,3,5,'+a+')'));
    sh.fillStyle=fg;sh.fillRect(0,0,256,295);
    contact=surface(128);
    const cn=contact.getContext('2d'),cf=cn.createRadialGradient(64,64,34,64,64,64);
    cf.addColorStop(0,'#00090bde');cf.addColorStop(.39,'#001013ad');cf.addColorStop(1,'#00101000');
    cn.fillStyle=cf;cn.fillRect(0,0,128,128);
    sheen=surface(96,52);
    const ls=sheen.getContext('2d');ls.scale(1,.54);
    const sf=ls.createRadialGradient(48,48,1,48,48,47);
    sf.addColorStop(0,'#fffffcfb');sf.addColorStop(.18,'#fff9e9c9');sf.addColorStop(.38,'#ffefcd60');sf.addColorStop(1,'#ffedc200');
    ls.fillStyle=sf;ls.fillRect(0,0,96,96);
    under=surface(280,210);
    const ug=under.getContext('2d');
    ug.translate(140,110);ug.scale(1,.78);
    let uf=ug.createRadialGradient(0,0,77,0,0,132);
    uf.addColorStop(0,'#000203ef');uf.addColorStop(.6,'#010708ad');uf.addColorStop(1,'#03050400');
    glint=surface(128);
    const gg=glint.getContext('2d');gg.translate(64,64);
    const bloom=gg.createRadialGradient(0,0,0,0,0,64);
    bloom.addColorStop(0,'#ffffef');bloom.addColorStop(.1,'#fff4bda8');bloom.addColorStop(.35,'#ffc25136');bloom.addColorStop(1,'#ffc25100');
    gg.fillStyle=bloom;gg.fillRect(-64,-64,128,128);
    gg.rotate(.21);gg.fillStyle='#ffffec';
    for(let i=0;i<4;i++){gg.beginPath();gg.moveTo(-4,0);gg.lineTo(0,i%2?38:56);gg.lineTo(4,0);gg.fill();gg.rotate(tau/4)}
    ug.fillStyle=uf;ug.fillRect(-140,-139,280,278);
    for(const finish of ['classic','crown','chrome'])sockets[finish]=makeSocket(finish);
    for(let i=0;i<tone.length;i++)wakes[i]=makeWake(tone[i],i===8);
    well=null;
  }
  let blank,glint;
  const finish=[[1,.99,.94],[.73,.78,.84],[1.10,.79,.64],[.89,.95,.88],[.77,.73,.81],[.56,.57,.61]];
  function diamond(g,x,y,w,h){
    g.beginPath();g.moveTo(x,y-h);g.lineTo(x+w,y);g.lineTo(x,y+h);g.lineTo(x-w,y);g.closePath();
  }
  // A marca central é impressa no pano, sob as sombras e as esferas.
  function crest(g,room){
    g.save();g.translate(470.5,724);g.lineJoin='round';
    function print(){
      for(const k of [-1,1]){
        g.save();g.scale(k,1);
        g.lineWidth=3;
        g.beginPath();g.arc(0,0,121,-1.37,1.37);g.stroke();
        g.lineWidth=1.6;g.beginPath();g.arc(0,0,112,-1.27,1.27);g.stroke();
        for(const side of [-1,1]){
          g.beginPath();g.moveTo(129,side*6);g.lineTo(234,side*6);g.lineTo(199,side*16);g.lineTo(127,side*16);g.closePath();g.fill();
          g.beginPath();g.moveTo(126,side*23);g.lineTo(185,side*23);g.lineTo(154,side*31);g.lineTo(125,side*31);g.closePath();g.fill();
        }
        diamond(g,0,k*120,9,14);g.fill();
        diamond(g,250,0,5,8);g.fill();
        g.restore();
      }
      const cuts=[[0,-73],[52,-73],[80,-36],[0,62],[-80,-36],[-52,-73],[0,-73],[26,-36],[0,62],[-26,-36],[0,-73]];
      g.lineWidth=5;
      g.beginPath();for(const [x,y] of cuts)g.lineTo(x*.87,y*.87-2);g.stroke();
      g.beginPath();g.moveTo(-45,-66);g.lineTo(-23,-33);g.lineTo(-69,-33);g.lineTo(69,-33);g.lineTo(23,-33);g.lineTo(45,-66);g.stroke();
      const num=room.id+1;
      for(let i=0;i<num;i++){
        const x=(i-(num-1)*.5)*18;
        diamond(g,x,76-Math.abs(x)*.14,5,8);g.fill();
      }
    }
    g.fillStyle=g.strokeStyle='#000';g.globalAlpha=.17;g.translate(0,2);print();
    g.translate(0,-2);g.fillStyle=g.strokeStyle='#fff3ce';g.globalAlpha=.107;print();g.restore();
  }
  function brass(g,room){
    const metal=g.createLinearGradient(0,0,0,H);
    for(const [p,c] of [[0,'#fff5cf'],[.05,'#c3955c'],[.19,'#f9e1ac'],[.37,'#996536'],[.62,'#dcaf72'],[.78,'#f2dfba'],[.91,'#a56f39'],[1,'#ffe4ae']])metal.addColorStop(p,c);
    g.save();g.strokeStyle=metal;g.fillStyle=metal;
    g.beginPath();g.roundRect(33,46,W-66,1384,84);g.lineWidth=2.4;g.stroke();
    g.beginPath();g.roundRect(27,40,W-54,1396,90);g.globalAlpha=.5;g.lineWidth=1.4;g.stroke();
    g.globalAlpha=1;
    for(const x of [18,W-18]){
      for(const y of [175,340,518,703,875,1035,1210,1356]){
        const big=[340,703,1035].includes(y);
        const size=big?10:5;
        g.save();g.translate(x,y);
        diamond(g,0,0,size,size*1.38);
        g.fillStyle='#110907';g.fill();g.strokeStyle=metal;g.lineWidth=1.8;g.stroke();
        diamond(g,0,0,size*.68,size*.94);g.fillStyle=big?room.jewel:'#ffdfa2';g.fill();
        g.beginPath();g.moveTo(-size*.6,0);g.lineTo(0,-size);g.lineTo(0,0);g.fillStyle='#fffacd';g.fill();
        if(big){
          g.fillStyle=metal;
          for(const k of [-1,1]){g.beginPath();g.moveTo(-2,k*21);g.lineTo(2,k*21);g.lineTo(0,k*67);g.fill()}
        }
        g.restore();
      }
    }
    for(const k of [-1,1]){
      g.save();g.translate(W/2,30);g.scale(k,1);
      for(let j=0;j<2;j++){
        g.beginPath();g.moveTo(26+j*12,0);g.lineTo(46+j*12,-5);g.lineTo(40+j*12,0);g.lineTo(46+j*12,5);g.fill();
      }
      g.beginPath();g.moveTo(65,-2);g.lineTo(296,0);g.lineTo(65,2);g.fill();
      g.restore();
    }
    g.restore();
  }
  // A textura e a sombra dos pés da tabela são calculadas só uma vez.
  // Mudar de mesa reaproveita esse relevo, sem refazer ruído a cada quadro.
  function dress(bg,room,look=appearance,cut=0){
    const fabric=fabrics[look.felt];
    if(fabric)room={...room,...fabric};
    const g=bg.getContext('2d',{alpha:false});
    const im=g.createImageData(W,H-cut),out=im.data,src=blank;
    const [red,green,blue]=room.cloth,[tr,tg,tb]=fabric?.wood||finish[room.id];
    for(let i=0,j=cut*W*4;i<out.length;i+=4,j+=4){
      const a=src[j],b=src[j+1],c=src[j+2];
      if(b>a+3&&c>a+3){
        const value=(b+c)*.00543;
        const nap=(a-5)*.37;
        const flare=Math.max(0,b-124)*.39;
        out[i]=red*value+nap+flare;out[i+1]=green*value+nap*.5+flare;out[i+2]=blue*value+nap*.9+flare;
      }else{
        const tint=Math.min(1,Math.max(0,(190-a)/90));
        out[i]=a*(1+tint*(tr-1));out[i+1]=b*(1+tint*(tg-1));out[i+2]=c*(1+tint*(tb-1));
      }
      out[i+3]=255;
    }
    g.putImageData(im,0,0);
    g.save();g.translate(0,-cut);
    g.save();g.beginPath();g.roundRect(L,T,R-L,B-T,57);g.clip();
    // Formato da luz de teto na mesa e linhas de marcação do baulk.
    const pool=g.createRadialGradient(420,400,8,470,657,790);
    pool.addColorStop(0,'#fff8e81c');pool.addColorStop(.61,'#fffbe803');pool.addColorStop(1,'#0008172c');
    g.fillStyle=pool;g.fillRect(L,T,R-L,B-T);
    // Reflexo rasante do segundo pendente e rebaixo junto às almofadas.
    const spill=g.createRadialGradient(543,1100,20,475,1120,475);
    spill.addColorStop(0,'#a6f6ff0e');spill.addColorStop(1,'#a6f6ff00');
    g.fillStyle=spill;g.fillRect(L,622,R-L,B-622);
    g.beginPath();g.roundRect(L,T,R-L,B-T,57);
    g.strokeStyle='#04060748';g.lineWidth=10;g.stroke();
    g.strokeStyle='#ffefc729';g.lineWidth=2;
    g.beginPath();g.moveTo(L,348);g.lineTo(R,348);g.stroke();
    g.beginPath();g.arc(470.5,348,112,Math.PI,tau);g.stroke();
    for(const y of [348,1114]){
      g.beginPath();g.arc(470.5,y,6.5,0,tau);g.fillStyle='#fff2ce55';g.fill();
    }
    crest(g,room);g.restore();brass(g,room);
    // Costura dupla de tecido e pontos de luz nos cantos do friso.
    g.save();
    g.beginPath();g.roundRect(L-4,T-4,R-L+8,B-T+8,61);
    g.strokeStyle='#04091399';g.lineWidth=2.7;g.stroke();
    g.setLineDash([6,6]);g.strokeStyle='#ffebba38';g.lineWidth=1.45;g.stroke();
    g.restore();
    for(const [x,y,s] of [[120,46,32],[883,68,19],[33,815,16],[87,1421,26],[816,1430,28]]){
      glimmer(g,x,y,s,.58);
    }
    g.restore();
  }
  function glimmer(g,x,y,s,a){
    const old=g.globalAlpha;g.globalAlpha*=a;g.drawImage(glint,x-s,y-s,2*s,2*s);g.globalAlpha=old;
  }
  function inlay(g,x,y,s){
    const left=x-L-s,right=R-x-s,high=y-T-s,low=B-y-s;
    const edge=Math.min(left,right,high,low);
    if(edge>85)return;
    g.save();g.translate(x,y);
    const k=limit(1-edge/85,0,1);
    g.rotate(edge===left?Math.PI:edge===high?-Math.PI*.5:edge===low?Math.PI*.5:0);
    const f=g.createLinearGradient(s*.08,0,s,0);
    f.addColorStop(0,'#00081400');f.addColorStop(1,'rgba(0,8,16,'+.46*k+')');
    g.fillStyle=f;g.beginPath();g.arc(0,0,s,0,tau);g.fill();
    g.lineWidth=2;g.strokeStyle='rgba(255,229,187,'+.52*k+')';
    g.beginPath();g.arc(0,0,s*.93,-.48,.46);g.stroke();g.restore();
  }
  // Mapa de iluminação de uma esfera de resina. A pintura gira em 3 eixos,
  // enquanto o reflexo retangular da luminária permanece no referencial da sala.
  const D=112, count=D*D, norm=new Float32Array(count*3), active=[], tints=[], decals=[];
  const resins={classic:tints,pearl:[],royal:[]};
  const rgb=[[0,0,0],[255,182,3],[8,93,240],[239,11,32],[139,23,183],[251,87,4],[3,174,96],[153,6,28],[15,11,17],[255,243,208],[14,9,7]];
  function number(n) {
    const c=surface(64),s=c.getContext('2d',{willReadFrequently:true});
    s.fillStyle='white'; s.textAlign='center'; s.textBaseline='middle';
    s.font='900 '+(n>=10?40:49)+'px Arial,sans-serif';
    s.lineWidth=1.45;s.strokeStyle='white';
    s.fillText(n,32,35,54);s.strokeText(n,32,35,54);
    if(n===6||n===9)s.fillRect(26,56,12,2);
    const bytes=s.getImageData(0,0,64,64).data;
    return Uint8Array.from({length:4096},(_,i)=>bytes[i*4+3]);
  }
  function initMaterials(){
    for(const palette of Object.values(resins)){
      for(let n=0;n<rgb.length+1;n++)palette[n]=new Uint32Array(count);
    }
    for(let n=1;n<=15;n++)decals[n]=number(n);
    const byte=x=>limit(x|0,0,255);
    for(let j=0;j<count;j++){
      const x=(j%D+.5)*2/D-1,y=((j/D|0)+.5)*2/D-1;
      const m=x*x+y*y;if(m>1)continue;
      const z=Math.sqrt(1-m);
      active.push(j);norm[3*j]=x;norm[3*j+1]=y;norm[3*j+2]=z;
      const a=byte(255*limit((1-Math.sqrt(m))*D*.5,0,1));
      const fall=limit(.42+.72*z-.53*y-.20*x,.14,1.12);
      const light=fall*(1-.50*Math.max(0,y+.12))*(.54+.46*Math.pow(z,.61));
      const hx=2*x*z, hy=2*y*z, hz=2*z*z-1;
      const dx=hx+.25,dy=hy+.737;
      const crop=Math.max(Math.abs(dx*.968+dy*.24)/.35,Math.abs(dy*.968-dx*.24)/.107);
      const lamp=hz>.05?limit((1.115-crop)*4,0,1):0;
      const gleam=lamp*.99+Math.exp(-dx*dx*5-dy*dy*9)*.25;
      const white=limit(gleam+.43*Math.exp(-(((x-.325)*.91-y*.41-.58)**2*870+((x-.325)*.41+y*.91+.32)**2*20))+.48*Math.exp(-((x+.63)**2+(y+.51)**2)*135)+
         .36*Math.exp(-((x-.61)**2+(y+.66)**2)*168)+.28*Math.exp(-((x-.72)**2+(y-.25)**2)*75),0,1);
      const rim=(1-z)**3;
      const base=2*light+18*rim+13*Math.exp(-((y+.65)**2)*14)*z;
      // Linha de horizonte do salão e luz rebatida pelo pano na parte de baixo.
      const tableLight=Math.max(0,y)*Math.exp(-((z-.37)**2)*15);
      const windowLight=hz>0?Math.max(0,1-Math.abs(hy+.27)*10)*Math.max(0,Math.sin(hx*32))*27:0;
      const bar=hz>-.44?Math.exp(-((hy+.1)**2)*73)*(.6+.4*Math.cos(hx*12))*16+windowLight:0;
      const stripe=10*Math.max(0,1-Math.abs(hy+.34)*23)*(hz>0?1:0);
      const side=Math.exp(-((z-.41)**2)*148)*Math.max(0,.63-y);
      const ref=[base+bar+side*20,base+rim*63+tableLight*42+bar*.83+side*38,base+rim*68+tableLight*45+bar*.51+side*52];
      // Laqueado, nácar e metal usam a mesma geometria e iluminação. Os mapas
      // são calculados uma vez e selecionados sem regenerar texturas na rodada.
      const interference=4*z+hx*3.9+hy*1.8+.23*Math.sin(hx*18-hy*11);
      const pearl=limit(.22+.36*(1-z)+.08*Math.cos(interference*3),.08,.64);
      const foil=limit(.87+.27*Math.cos(hy*5.7+hx*2)+.18*Math.sin(hx*10-hy*14),.46,1.3);
      const spec=white*255,trans=1-white,alpha=a<<24;
      const shade=(v,k,s=1)=>byte((v*light*s+ref[k]+stripe)*trans+spec);
      const nacre=(k)=>shade(218+42*Math.cos(interference+k*2.1),k);
      const pr=nacre(0),pg=nacre(1),pb=nacre(2);
      const metal=alpha|(shade(81,2,foil)<<16)|(shade(178,1,foil)<<8)|shade(255,0,foil);
      const silver=alpha|(shade(255,2,foil)<<16)|(shade(228,1,foil)<<8)|shade(194,0,foil);
      resins.royal[11][j]=metal;resins.pearl[11][j]=silver;
      for(let v=0;v<rgb.length;v++){
        const [r,g,b]=rgb[v];
        const base=(v===10?.40:1);
        const c=(t,k)=>byte((t*light+base*ref[k]+stripe)*trans+spec);
        const cr=c(r,0),cg=c(g,1),cb=c(b,2);
        tints[v][j]=alpha|(cb<<16)|(cg<<8)|cr;
        if(v===10){
          resins.royal[v][j]=resins.pearl[v][j]=tints[v][j];
        }else if(v===9){
          resins.royal[v][j]=mix(tints[v][j],metal,104);
          resins.pearl[v][j]=alpha|(shade(259,2)<<16)|(shade(253,1)<<8)|shade(238,0);
        }else{
          const glow=limit(.5+Math.cos(2.5*hx+5*hy)*.5,0,1);
          const lacquer=.59+.22*glow+.20*z;
          resins.royal[v][j]=alpha|(shade(b,2,lacquer)<<16)|(shade(g,1,lacquer)<<8)|shade(r,0,lacquer);
          resins.pearl[v][j]=mix(tints[v][j],alpha|(pb<<16)|(pg<<8)|pr,(pearl*256)|0);
        }
      }
    }
  }
  const running=surface(D),paint=running.getContext('2d',{willReadFrequently:true});
  const pixels=paint.createImageData(D,D),rgba=new Uint32Array(pixels.data.buffer);
  function mix(a,b,k){
    const fst=((a&0xff00ff)*(256-k)+(b&0xff00ff)*k)>>>8;
    const mid=((a&0xff00)*(256-k)+(b&0xff00)*k)>>>8;
    return (a&0xff000000)|(fst&0xff00ff)|(mid&0xff00);
  }
  function renderBall(b,finish){
    if(b.n===0)return gold;
    if(b.n===8)return black;
    const [x,y,z,w]=b.q,striped=b.n>8;
    const x0=1-2*(y*y+z*z),x1=2*(x*y+z*w),x2=2*(x*z-y*w);
    const y0=2*(x*y-z*w),y1=1-2*(x*x+z*z),y2=2*(y*z+x*w);
    const z0=2*(x*z+y*w),z1=2*(y*z-x*w),z2=1-2*(x*x+y*y);
    const palette=resins[finish],trim=finish!=='classic';
    const color=palette[cor(b.n)],ivory=palette[9],ink=palette[10],text=decals[b.n],metal=palette[11];
    for(let k=0;k<active.length;k++){
      const i=active[k],dx=norm[i*3],dy=norm[i*3+1],dz=norm[i*3+2];
      const f=dx*z0+dy*z1+dz*z2,d=Math.abs(f);
      if(d>.909){
        const sx=(dx*x0+dy*x1+dz*x2)*(f>0?77:-77)+32;
        const sy=(dx*y0+dy*y1+dz*y2)*77+32;
        const alpha=sx>=0&&sy>=0&&sx<64&&sy<64?text[(sx|0)+(sy|0)*64]:0;
        if(alpha>235)rgba[i]=ink[i];
        else if(alpha>20)rgba[i]=mix(ivory[i],ink[i],alpha);
        else rgba[i]=d>.917?ivory[i]:mix(trim?ink[i]:color[i],ivory[i],(d-.909)*31875|0);
      }else if(trim&&d>.86){
        rgba[i]=d>.90||d<.868?mix(ink[i],color[i],65):metal[i];
      }else if(striped){
        const q=Math.abs(dx*y0+dy*y1+dz*y2);
        rgba[i]=trim&&q>.52&&q<.595?metal[i]:q>.53?ivory[i]:q<.505?color[i]:mix(color[i],ivory[i],(q-.505)*10200|0);
      }else rgba[i]=color[i];
    }
    paint.putImageData(pixels,0,0);
    return running;
  }
  function spot(g,x,y,r,color,strength){
    if(strength<.01)return;
    g.save();g.globalAlpha*=strength;
    const f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,color);f.addColorStop(1,'transparent');
    g.fillStyle=f;g.fillRect(x-r,y-r,r*2,r*2);g.restore();
  }
  function shadow(g,x,y,s){
    if(s<.01)return;
    const ox=(x-440)*.031+2,oy=18+(y-420)*.016;
    g.drawImage(shad,x-s*1.93+ox,y-s*1.93+oy,s*3.86,s*3.86);
    g.drawImage(contact,x-s*1.24,y-s*1.12,s*2.48,s*2.42);
  }
  function paintBall(g,b,x,y,s,neighbors,look=appearance){
    if(s<.05)return;
    const img=renderBall(b,look.balls);
    if(b.n===8){
      g.save();g.translate(x,y);g.rotate(.19*Math.sin(b.dist/126)*Math.sin((x+51)/191));
      g.drawImage(img,-s,-s,s*2,s*2);g.restore();
    }else g.drawImage(img,x-s,y-s,s*2,s*2);
    const strength=g.globalAlpha;
    const u=.29*Math.sin(x/212)-.25, v=-.49+Math.sin(y/284)*.116;
    g.globalAlpha=strength*(b.n===0?.87:.43);
    g.drawImage(sheen,x+s*(u-.44),y+s*(v-.245),s*.91,s*.49);
    if(neighbors){
      g.globalAlpha=strength;
      inlay(g,x,y,s);
      // Reflexo da segunda luminária no verniz.
      const sparkle=.5+.5*Math.cos(x*.014+y*.006);
      glimmer(g,x+s*(u-.22),y+s*(v-.06),s*(.22+.17*sparkle),.23+.48*sparkle);
      // Reflexo de uma bola vizinha na resina, mais intenso durante o contato.
      for(const o of neighbors){
        if(o===b)continue;
        const dx=o.x-x,dy=o.y-y,d2=dx*dx+dy*dy;
        if(d2>39000||d2<1)continue;
        const d=Math.sqrt(d2),p=limit((196-d)/98,0,1);
        g.save();g.globalAlpha=strength*p*.46;
        g.translate(x+dx/d*s*.78,y+dy/d*s*.78);
        g.rotate(Math.atan2(dy,dx));
        g.fillStyle=o.n===8?'#020103':tone[cor(o.n)];
        g.beginPath();g.ellipse(0,0,s*.094,s*.22,0,0,tau);g.fill();
        g.fillStyle='#fffaee';g.fillRect(-.067*s,-.098*s,s*.052,s*.11);
        g.restore();
      }
    }
    g.globalAlpha=strength;
    if(b.glare>0)spot(g,x-s*.3,y-s*.5,s*.55,'#fff',b.glare*.55);
  }
  function aim(g,x,kind,seen){
    if(!kind)return;
    g.save();
    const halves=['sides','left','right'].includes(kind);
    const zones=halves?['left','right']:['west','middle','east'];
    const width=(Mesa.maxX-Mesa.minX)/zones.length;
    const left=Mesa.minX;
    for(let k=0;k<zones.length;k++){
      const active=kind==='sides'?!(seen&(1<<k)):kind===zones[k];
      const cx=left+width*(k+.5);
      const good=active&&(halves?(x<470.5?0:1):(x<360?0:x>581?2:1))===k;
      const shade=good?'#73ffd1':active?'#ffdb71':'#92877766';
      g.fillStyle=shade;g.lineWidth=2;
      g.beginPath();g.roundRect(cx-width/2+8,1500,width-16,active?14:4,4);
      if(active){g.strokeStyle='#191004';g.lineWidth=5;g.stroke()}
      g.fill();
      if(active){
        g.beginPath();g.moveTo(cx-17,1535);g.lineTo(cx+17,1535);g.lineTo(cx,1516);g.closePath();g.stroke();g.fill();
        const bloom=g.createLinearGradient(0,1527,0,1490);
        bloom.addColorStop(0,shade+'55');bloom.addColorStop(1,shade+'00');
        g.fillStyle=bloom;g.fillRect(cx-width/2,1490,width,37);
      }
    }
    g.restore();
  }
  function drop(g,bay,x,s){
    const a=bay.b,u=Math.min(1,s/.56);
    const px=bay.x+(x-bay.x)*(1-(1-u)**2);
    const py=bay.y+Math.min(1,s*(1.42+.21*bay.force)+.47*s*s)*(P-bay.y)+s*s*65;
    const depth=limit((s-.29)/.71,0,1);
    const radius=r*(1-depth*depth*.39);
    g.save();
    // A borda da frente oculta a bola conforme ela desce na bolsa.
    g.beginPath();
    g.rect(0,0,W,P);g.ellipse(x,P-1,86,72,0,0,tau);g.clip();
    g.globalAlpha=1-Math.pow(depth,3);
    if(s<.45)shadow(g,px,py,radius*(1-s*.7));
    paintBall(g,a,px,py,radius);
    g.fillStyle='rgba(0,4,5,'+(.88*depth)+')';
    g.beginPath();g.arc(px,py,radius,0,tau);g.fill();
    g.restore();
    if(s>.2){
      g.save();g.beginPath();g.ellipse(x,P-2,88,77,0,.37,2.78);
      g.lineWidth=3;g.strokeStyle='rgba(255,239,185,'+Math.sin(s*Math.PI)*.76+')';g.stroke();g.restore();
    }
  }
  const sockets={};
  // Uma peça de metal por acabamento, com o mesmo vão e a mesma altura.
  // Os reflexos de movimento, o aviso e a mira são desenhados por cima.
  function makeSocket(finish){
    const plate=surface(272,212),g=plate.getContext('2d');
    const chrome=finish==='chrome',crown=finish==='crown',special=chrome||crown;
    g.translate(136,108);
    g.drawImage(well,-128,-100);
    const luster=stops(g.createLinearGradient(-96,-60,80,81),chrome?
      ['#0e2630','#c5e8ff','#fff','#6e91ab','#253947','#9cbdd1','#fff','#6e8ca0','#1b222c']:
      ['#451e0a','#efad40','#fffad4','#cc751c','#803c02','#fcd784','#ffffcc','#d39934','#63310a']);
    const base=chrome?'#0f2232':'#492208',light=chrome?'#e1faff':'#fff0aa',accent=chrome?'#75d5ff':crown?'#ffcd55':'#61ffe4';
    function oval(w,h,stroke,thickness){
      g.beginPath();g.ellipse(0,-1,w,h,0,0,tau);g.lineWidth=thickness;g.strokeStyle=stroke;g.stroke();
    }
    if(special){
      // Bisel polido e orelhas do carro.
      oval(96,82,base,15);oval(96,82,luster,12);
      oval(101,87,light,1.2);oval(94,80,base,1.5);
      for(const hand of [-1,1]){
        g.save();g.scale(hand,1);
        g.beginPath();g.moveTo(89,-40);g.lineTo(123,-20);g.lineTo(123,17);
        g.lineTo(98,63);g.lineTo(65,67);g.bezierCurveTo(89,46,106,0,89,-40);
        g.fillStyle=stops(g.createLinearGradient(80,-42,80,73),chrome?
          ['#314f61','#b4d8ee','#f3fdff','#6f8897','#334d61','#dae7f4','#7fa8c1']:
          ['#692e0b','#e6991f','#fff9ba','#cf831c','#9b4c08','#ffd05e','#b96a04']);
        g.fill();g.lineWidth=2.5;g.strokeStyle=base;g.stroke();
        g.beginPath();g.moveTo(92,-36);g.lineTo(120,-19);g.lineTo(120,13);
        g.lineWidth=2;g.strokeStyle=light;g.stroke();
        if(chrome){
          for(let j=0;j<3;j++){
            g.beginPath();g.moveTo(103-1.2*j,5+j*8);g.lineTo(117-2*j,1+j*8);
            g.lineWidth=4;g.strokeStyle=base;g.stroke();
          }
        }else{
          diamond(g,109,6,8,14);g.fillStyle='#033c36';g.fill();g.strokeStyle=light;g.lineWidth=2;g.stroke();
          diamond(g,109,6,5,9);g.fillStyle='#26edbf';g.fill();
          diamond(g,107,3,2,4);g.fillStyle='#ecfff3';g.fill();
        }
        g.restore();
      }
      if(crown){
        g.beginPath();
        for(const [x,y] of [[-25,-85],[-36,-105],[-13,-96],[0,-113],[13,-96],[36,-105],[25,-85]])g.lineTo(x,y+6);
        g.closePath();g.lineWidth=3;g.strokeStyle=base;g.stroke();g.fillStyle=luster;g.fill();
        diamond(g,0,-93,4,6);g.fillStyle='#0b5141';g.fill();
      }
    }
    oval(89,76,base,7);
    oval(89,76,accent,4);
    oval(87,74,'#fffff2',1.8);
    g.save();g.beginPath();g.ellipse(0,-1,85,73,0,0,tau);g.clip();
    const leather=g.createLinearGradient(0,-73,0,68);
    leather.addColorStop(0,chrome?'#586b83ca':'#765338c5');leather.addColorStop(.15,chrome?'#283243a8':'#322012a8');
    leather.addColorStop(.38,'#08070670');leather.addColorStop(.75,'#01030696');leather.addColorStop(1,'#0a201e5e');
    g.fillStyle=leather;g.fillRect(-89,-84,178,168);
    g.beginPath();g.ellipse(0,12,84,73,0,3.76,5.68);g.setLineDash([5,6]);g.strokeStyle='#c7ad7f63';g.lineWidth=2;g.stroke();
    g.setLineDash([]);
    g.beginPath();g.ellipse(0,-13,83,78,0,.73,2.41);g.lineWidth=2;g.strokeStyle=accent+'63';g.stroke();
    g.restore();
    return plate;
  }
  function pocket(g,x,danger,bonus,t,flash,center,look=appearance){
    const col=danger>.22?'#ff5141':bonus?'#ffd469':'#6cffe0';
    g.save();g.translate(x,P);
    g.shadowOffsetY=0;
    g.drawImage(under,-140,-110);g.drawImage(sockets[look.pocket],-136,-108);
    const shine=.36+.64*Math.pow(.5+.5*Math.cos(x*.007+t*.87),4);
    const arc=-2.31+.24*Math.cos(x*.008+t*.41);
    glimmer(g,Math.cos(arc)*98,Math.sin(arc)*84,29,shine);
    glimmer(g,81,49,22,.37+flash*.47);
    if(bonus){
      for(let j=-1;j<=1;j++){
        const px=j*18,py=52-Math.abs(j)*2.5;
        diamond(g,px,py,5,7);g.fillStyle=j+1<bonus?'#ffe092':'#483524';g.fill();
      }
    }
    if(center){
      g.save();g.lineJoin='round';g.lineCap='round';g.beginPath();
      g.moveTo(-32,-75);g.lineTo(-32,-98);g.lineTo(32,-98);g.lineTo(32,-75);
      g.lineWidth=12;g.strokeStyle='#1d1007';g.stroke();
      g.lineWidth=6;g.strokeStyle='#ffe087';g.stroke();
      g.fillStyle='#ffedb1';g.beginPath();g.moveTo(-16,-112);g.lineTo(16,-112);g.lineTo(0,-86);g.closePath();g.lineWidth=3;g.strokeStyle='#341f06';g.stroke();g.fill();g.restore();
    }
    g.shadowOffsetY=g.shadowBlur=0;
    const power=Math.max(danger,bonus?.68:0,flash);
    if(power>.01){
      g.globalAlpha=Math.min(1,power*1.7);g.beginPath();
      g.ellipse(0,-2,89,77,0,0,tau);g.lineWidth=6;
      g.shadowColor=g.strokeStyle=col;g.shadowBlur=0;g.stroke();
      g.globalAlpha=1;
      spot(g,0,-12,78,col,.18*power);
    }
    for(let i of [-1,1]){
      if(i===1&&x>W-285||i===-1&&x<285)continue;
      g.save();g.scale(i,1);g.translate(155+8*Math.sin(t*3),21);g.strokeStyle=col;g.lineWidth=5;
      g.lineJoin=g.lineCap='round';g.shadowColor=col;g.shadowBlur=0;
      for(let j=0;j<2;j++){
        g.beginPath();g.moveTo(0,-9);g.lineTo(9,0);g.lineTo(0,9);g.stroke();
        g.translate(14,0);
      }
      g.restore();
    }
    g.restore();
  }
  // O desfoque fica concentrado no eixo do deslocamento. Em baixa velocidade
  // ele some gradualmente, sem encobrir os números das outras bolas.
  const wakes=[];
  function makeWake(tone,danger){
    const c=surface(224,96),g=c.getContext('2d');
    g.translate(0,48);
    const grad=g.createLinearGradient(0,0,224,0);
    grad.addColorStop(0,tone);grad.addColorStop(.45,tone+'80');grad.addColorStop(1,tone+'00');
    g.fillStyle=grad;
    for(let j=0;j<7;j++){
      const radius=42-j*5;
      g.globalAlpha=.1+j*.012;
      g.beginPath();g.moveTo(0,-radius);g.lineTo(224,-radius*.19);
      g.lineTo(224,radius*.19);g.lineTo(0,radius);g.fill();
    }
    const flare=g.createLinearGradient(4,0,210,0);
    flare.addColorStop(0,danger?'#ff6844':'#fffac6');flare.addColorStop(.31,tone+'ba');flare.addColorStop(1,tone+'00');
    g.fillStyle=flare;
    for(const [offset,width,len,opacity] of [[-18,2.5,186,.49],[-5,6,224,.52],[10,3,137,.44],[21,1,123,.35]]){
      g.globalAlpha=opacity;
      g.beginPath();g.moveTo(0,offset-width);g.lineTo(len,offset*.52);
      g.lineTo(0,offset+width);g.fill();
    }
    return c;
  }
  function trail(g,b,tm){
    const special=b.n===0||b.n===8,v=Math.hypot(b.vx,b.vy);
    if(v<135||b.age<.08)return;
    const len=limit(v*.33,43,186)*(special?1:.67);
    g.save();g.translate(b.x,b.y);g.rotate(Math.atan2(-b.vy,-b.vx));
    g.globalCompositeOperation='lighter';
    g.globalAlpha=limit((v-135)/390,0,1)*(special?.89:.54);
    g.drawImage(wakes[cor(b.n)],20,-48,len+20,96);
    if(special&&b.n===0){
      g.fillStyle='#ffe9a6';
      for(let j=0;j<27;j++){
        const u=(j*.123+tm*1.83)%1;
        g.globalAlpha=(1-u)*limit((v-135)/310,0,.92); const s=(1-u)*2+1;
        g.fillRect(40+u*len,Math.sin(j*492)*(.5+u)*36,s,s);
      }
    }
    g.restore();
  }
  async function init(bg){
    await atlas.decode();table();initMaterials();
    bg.width=W;bg.height=H;blank=cloth.getContext('2d').getImageData(0,0,W,H).data;cloth=null;
  }
  let sample;
  // A vitrine usa os renderizadores da mesa real sem trocar o tema da partida.
  // Só os últimos 384 px de pano precisam ser processados para cada opção.
  function preview(canvas,room,options=appearance){
    if(!blank)return false;
    const look=setOf(options),height=Math.ceil(W*310/760),cut=H-height;
    if(!sample)sample=surface(W,height);
    dress(sample,room,look,cut);
    const g=sample.getContext('2d');
    g.save();g.translate(0,-cut);
    const group=[1,11,2,6,5].map((n,i)=>{
      const roll=[-.26,.17,-.065,-.18,.31][i];
      return {n,x:W/2+(i-2)*162,y:1265+Math.abs(i-2)*25,q:[-.058,.024,Math.sin(roll/2),Math.cos(roll/2)*.998],dist:0};
    });
    for(const b of group)shadow(g,b.x,b.y,64);
    pocket(g,W/2,0,0,2,0,false,look);
    for(const b of group)paintBall(g,b,b.x,b.y,64,group,look);
    g.restore();
    if(canvas.width!==760)canvas.width=760;
    if(canvas.height!==310)canvas.height=310;
    const ctx=canvas.getContext('2d');
    ctx.drawImage(sample,0,0,760,310);
    return true;
  }
  return {init,dress,style,preview,spot,shadow,paintBall,pocket,trail,aim,drop};
})();
