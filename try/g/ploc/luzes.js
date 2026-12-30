'use strict';
// Apenas a apresentação. Usamos coordenadas da tela para a viagem até o placar.
const Luzes=(()=>{
  const el=s=>document.querySelector(s), reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const board=el('#board'),stage=el('.cabinet'),light=el('.shine'),layer=el('#luzes'),ctx=layer.getContext('2d');
  const palette=['#11e8ff','#ffdf18','#ff419a','#84ff48','#cc85ff','#ff782a'];
  const gold='#ffcb23',tau=Math.PI*2,unit=t=>Math.max(0,Math.min(1,t));
  let events=[],last=null,hit=null;
  const dots=(distance,width,color,klass='')=>'<path class="'+klass+'" stroke="'+color+'" stroke-width="'+width+'" stroke-dasharray=".01 '+distance+'"/>';
  function bulbs(){
    const arc='M.78 81.7V4.2Q.78 .78 4.2 .78H61.8Q65.22 .78 65.22 4.2V81.7';
    const row=(space,size,col,cl='')=>dots(space,size,col,cl).replace('<path ','<path d="'+arc+'" pathLength="216" ');
    stage.insertAdjacentHTML('beforeend','<svg class="lamps" viewBox="0 0 66 90.27" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke-linecap="round">'+
      '<path d="'+arc+'" stroke="#a43432" stroke-width="1.13"/>'+
      row(3,1.03,'#ffaf17')+row(3,.75,'#ffffba')+row(12,1.27,'#fffb94','lit')+row(12,.87,'white','lit')+'</svg>');
  }
  function stars(host,list){
    let markup='';
    list.forEach(([x,y,s],i)=>{
      markup+='<i style="left:'+x+'%;top:'+y+'%;--size:'+s+';--lag:-'+(i*.71%3.8)+'s;--tint:'+['#ffe446','#ffffff','#55f8ff','#ff81c6'][i%4]+'"></i>';
    });
    host.insertAdjacentHTML('beforeend',markup)
  }
  stars(el('.sparkles'),Array.from({length:26},(_,i)=>[(i*137+5)%99,(i*23+7)%96,'clamp(13px,'+(1.7+i%4*.57)+'vmin,40px)']));
  bulbs();
  function map(){
    const trail=el('.trail'),path=trail.querySelector('path').getAttribute('d');
    const strand=(w,color,dash='',cl='')=>'<path d="'+path+'" fill="none" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round" pathLength="180" stroke-dasharray="'+(dash||'none')+'" class="'+cl+'"/>';
    trail.innerHTML=strand(3.15,'#521050')+strand(2.65,'#ffbb35')+strand(1.87,'#c22e70')+
     strand(1.16,'#fff59f','.01 2.99')+strand(1.6,'white','.01 8.99','running');
    stars(el('.globe'),[[4,25,'5em'],[86,14,'6.2em'],[92,64,'4em'],[15,4,'3.4em'],[1,54,'2.9em'],[80,81,'3em']]);
  }
  // O motor já contabilizou a jogada. Só a apresentação aguarda as estrelas.
  let total=0,destination=null;
  const showScore=()=>{
    if(!destination)return;
    const due=events.reduce((v,e)=>v+(e.amount?e.points-Math.round(e.points*e.landed/e.amount):0),0);
    destination.textContent=Math.max(0,total-due).toLocaleString('pt-BR')
  };
  function placar(value,mission){
    total=value;destination=el(mission?'#record':'#score');showScore()
  }
  function reset(){
    events.length=0;layer.hidden=true;showScore();
    last?.cancel();hit?.cancel();last=hit=null;
  }
  function resize(){
    reset();
    const d=Math.min(devicePixelRatio||1,1.6,1600/Math.max(innerWidth,innerHeight));
    layer.width=Math.round(innerWidth*d);layer.height=Math.round(innerHeight*d);
    ctx.setTransform(d,0,0,d,0,0);
  }
  const sprites=new Map();
  function halo(c,x,y,r,color){
    if(!sprites.has(color)){
      const b=document.createElement('canvas');b.width=b.height=96;const h=b.getContext('2d');
      const g=h.createRadialGradient(48,48,0,48,48,48);
      g.addColorStop(0,'#ffffff');g.addColorStop(.22,color+'dc');g.addColorStop(.52,color+'63');g.addColorStop(1,color+'00');
      h.fillStyle=g;h.fillRect(0,0,96,96);sprites.set(color,b)
    }
    c.drawImage(sprites.get(color),x-r,y-r,r*2,r*2)
  }
  function crown(c,t,id){
    const u=reduced?0:t/1100+id;
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.43+.08*Math.cos(u*3);
    halo(c,0,-12,77,gold);
    c.rotate(u*.76);c.fillStyle='#ffda4380';
    for(let i=0;i<10;i++){
      c.rotate(tau/10);
      c.beginPath();c.moveTo(0,-32);c.lineTo(-6,-63);c.lineTo(5,-60);c.fill()
    }
    c.restore()
  }
  function wave(c,m,age){
    if(reduced||m.sweep==null||age<0||age>=590)return;
    const u=age/590,origin=m.items[0],x=50+100*origin.x,y=850-100*origin.y;
    const r=30+1020*u,color=palette[m.sweep]||gold;
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.62*(1-u);
    const spectrum=c.createRadialGradient(x,y,Math.max(0,r-137),x,y,r+8);
    spectrum.addColorStop(0,color+'00');spectrum.addColorStop(.9,color+'87');spectrum.addColorStop(1,color+'00');
    c.fillStyle=spectrum;c.fillRect(0,0,700,900);
    c.lineWidth=5;c.strokeStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.stroke();
    c.restore()
  }
  function gem(c,x,y,r,angle){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);c.lineJoin='round';
    c.beginPath();
    for(let j=0;j<10;j++){
      const a=j*tau/10-Math.PI/2,s=j%2?.54:1;
      c.lineTo(Math.cos(a)*s,Math.sin(a)*s)
    }
    c.closePath();c.lineWidth=.27;c.strokeStyle='#c95716';c.stroke();c.lineWidth=.15;c.strokeStyle='#fff997';c.stroke();
    c.fillStyle='#ffcf1e';c.fill();c.fillStyle='#fff6a4';c.beginPath();c.moveTo(0,-1);c.lineTo(.3,-.44);c.lineTo(.97,-.32);c.lineTo(0,.05);c.fill();
    c.restore()
  }
  function glint(c,x,y,r){
    c.fillStyle='#fffde6';c.beginPath();c.moveTo(x,y-r);
    c.quadraticCurveTo(x+.11*r,y-.1*r,x+r,y);c.quadraticCurveTo(x+.11*r,y+.1*r,x,y+r);
    c.quadraticCurveTo(x-.11*r,y+.1*r,x-r,y);c.quadraticCurveTo(x-.11*r,y-.1*r,x,y-r);c.fill()
  }
  function punch(m,x,y,start,rate,combo,mission,forge=false){
    if(reduced){if(!forge)Som.cristal(0,1,{combo});return}
    const b=board.getBoundingClientRect(),s=b.width/7;if(!s)return;
    const target=el(mission?'#record':'#score'),p=target.getBoundingClientRect();
    const strong=!!(m.duo||m.newWave||m.bombs?.length||m.sweep!=null||m.clear);
    const special=!!(strong||m.giants?.length||m.fresh||m.depth||combo>=3||forge);
    const power=strong?2:special?1:0;
    const color=forge||m.giants?.length?gold:palette[m.sweep??m.items[0]?.p.k]||gold;
    const t=start+rate*(m.giants?.length?202:m.sweep!=null?100:58);
    const e={t,rate,power,x:b.left+(x+.5)*s,y:b.top+(8.5-y)*s,s,tx:p.left+p.width*.5,ty:p.top+p.height*.5,
      color,amount:forge?0:strong?5:special?3:1,bits:[],forge,points:m.points||0,landed:0,combo:Math.max(combo||0,1+(m.depth||0))};
    if(!forge&&(combo>=3||m.depth||m.duo||m.sweep!=null||m.giants?.length||m.clear))Palco.react(color,t,rate);
    if(special){
      const n=strong?26:12;
      for(let i=0;i<n;i++){
        const a=(i+Math.random())*tau/n,v=(1.3+Math.random()*2.45)*(strong?1.55:1);
        e.bits.push({dx:Math.cos(a)*v,dy:Math.sin(a)*v-1.83,phase:a*3,delay:Math.random()*.13,
          gravity:2.5+Math.random()*3,color:i%3===0?color:palette[i%6],spin:Math.random()*9+5})
      }
    }
    events.push(e);if(events.length>10)events.shift();layer.hidden=false;
    const wait=Math.max(0,t-performance.now());
    if(special||!last||last.playState!=='running'){
      last?.cancel();stage.style.setProperty('--flash',color);
      last=light.animate([{opacity:0},{opacity:special?.92:.3,offset:.25},{opacity:0}],{duration:(strong?1020:680)*rate,delay:wait,easing:'ease-out'})
    }
    if(!forge){
      hit?.cancel();
      hit=target.animate([{scale:1},{scale:mission?1.2:1.09,color:'#fffbd7',textShadow:'0 0 .36em #ffbb12',offset:.32},{scale:1}],
        {duration:360*rate,delay:wait+525*rate,easing:'ease-out'})
    }
  }
  function paint(t){
    if(!events.length)return;
    ctx.clearRect(0,0,innerWidth,innerHeight);
    let changed=false;
    events=events.filter(e=>{
      const age=(t-e.t)/e.rate;if(age<0)return true;
      const {x,y,s,color,power,tx,ty}=e;
      if(e.landed<e.amount&&age>=590+56*e.landed){
        e.landed=Math.min(e.amount,1+Math.floor((age-590)/56));changed=true;
        if(age<590+56*e.amount+125)Som.cristal(e.landed-1,e.amount,{combo:e.combo})
      }
      if(age>(power?1330:820))return false;
      if(age<480){
        const q=age/480;
        ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(1-q)*(power?.72:.46);
        halo(ctx,x,y,s*(.7+q*1.14),color);
        if(power)for(let j=0;j<9;j++){
          const a=j*tau/9+.26,r=(.54+.9*q)*s;
          glint(ctx,x+Math.cos(a)*r,y+Math.sin(a)*r,s*(.21+.06*Math.sin(j)))
        }
        ctx.restore()
      }
      for(const bit of e.bits){
        const u=age/1130-bit.delay;if(u<0||u>=1)continue;
        const f=u*1.53-.53*u*u;
        const bx=x+s*(bit.dx*f+.14*Math.sin(10*u+bit.phase)),by=y+s*(bit.dy*f+bit.gravity*u*u);
        ctx.save();ctx.translate(bx,by);ctx.rotate(bit.phase+bit.spin*u);
        ctx.globalAlpha=unit(3.2*(1-u));const r=s*.105;
        ctx.scale(.34+.66*Math.abs(Math.cos(12*u+bit.phase)),1);
        ctx.fillStyle=bit.color;ctx.fillRect(-.5*r,-r,r,2*r);
        ctx.fillStyle='#fffba5ac';ctx.fillRect(-.5*r,-r,r,.5*r);ctx.restore()
      }
      for(let i=0;i<e.amount;i++){
        const u=(age-i*56)/590;if(u<0||u>=1.23)continue;
        if(u>=1){
          ctx.globalAlpha=unit((1.23-u)/.23);halo(ctx,tx,ty,s*.52,gold);glint(ctx,tx,ty,s*.26);ctx.globalAlpha=1;continue
        }
        const bend=(i%2?-1:1)*s*(.54+i*.38),rise=s*(1.12+.17*i);
        const at=v=>[x+(tx-x)*v+4*v*(1-v)*bend,y+(ty-y)*v-4*v*(1-v)*rise];
        const point=at(u);
        ctx.save();ctx.globalAlpha=unit(u*7)*.92;
        for(let j=5;j>0;j--){
          const [a,b]=at(unit(u-j*.032));
          ctx.fillStyle=j%2?'#fff297':color;ctx.beginPath();ctx.arc(a,b,s*(.055-.008*j),0,tau);ctx.fill()
        }
        halo(ctx,...point,s*.34,gold);gem(ctx,...point,s*(power?.175:.14),u*2.1+i);ctx.restore()
      }
      return true
    });
    if(changed)showScore();
    if(!events.length)layer.hidden=true
  }
  return {map,reset,resize,crown,wave,punch,paint,placar};
})();
