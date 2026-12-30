'use strict';
// A faixa do céu e os ninhos ficam fora das nove fileiras que recebem os toques.
const Ninhos=(()=>{
  const layer=document.getElementById('voo'),p=layer.getContext('2d');
  const amber='#ffe47e',mint='#75ffdb',cx=x=>50+100*x,cy=h=>937-100*h;
  const clip=x=>Math.max(0,Math.min(1,x));
  const variant=(g,i)=>(g.round+i)%3;
  const birds=g=>g.away.map(x=>({x,from:cy(g.cols[x].length)}));
  function resize(unit){
    if(layer.width===unit*7)return;
    layer.width=unit*7;layer.height=Math.round(unit*10.56);
    p.setTransform(layer.width/700,0,0,layer.height/1056,0,0)
  }
  function flight(plan,g,m,kids){
    let land=0;
    for(const kid of kids){
      const x=kid.x;
      kid.saved=m.saved.includes(x);
      kid.to=kid.saved?1010:cy(g.cols[x].length-Number(!!m.rise));
      const dy=Math.abs(kid.to-kid.from);
      kid.ms=dy>0?(kid.saved?306:192)+54*Math.sqrt(dy/100):0;
      land=Math.max(land,plan.fallAt+kid.ms)
    }
    if(m.rise&&land>plan.rowAt){
      plan.rowAt=land+20;
      plan.boardEnd=plan.rowAt+Ritmo.rowTime;
    }
    plan.end=Math.max(plan.end,plan.boardEnd,land+(m.saved.length?(g.win?470:185):0));
    plan.flight={kids,land};
  }
  function shine(x,y,r,color,angle=0){
    p.beginPath();
    for(let j=0;j<8;j++){
      const a=angle+j*Math.PI/4,b=r*(j%2?.32:1);
      p.lineTo(x+b*Math.cos(a),y+b*Math.sin(a))
    }
    p.closePath();p.fillStyle=color;p.fill()
  }
  function paint(c,g,m,t,dt,focus,reduce){
    const tick=reduce?0:t,pulse=.5+.5*Math.sin(tick/300);
    const cur=m?.flight,landed=cur&&dt>=cur.land;
    const forecast=!cur&&focus?Resgate.forecast(g,focus):null;
    const kids=cur?.kids||birds(g);
    p.clearRect(0,0,700,1056);
    const branch=p.createLinearGradient(0,988,0,1056);
    branch.addColorStop(0,'#86ffc4');branch.addColorStop(.08,'#40b287');
    branch.addColorStop(.25,'#156468');branch.addColorStop(1,'#191536');
    p.fillStyle=branch;p.fillRect(0,988,700,70);
    for(let i=0;i<30;i++){
      p.beginPath();p.ellipse((i*83)%700,997+i%5*9,11,4.5,.54*(i%3-1),0,Math.PI*2);
      p.fillStyle=['#2a846b','#28ab88','#65d991','#13736b'][i%4];p.fill()
    }
    g.def.cols.forEach((x,i)=>{
      const home=g.home.includes(x)&&(!cur||!kids.some(k=>k.x===x)||landed);
      const mid=cx(x);
      if(!home)shine(mid,1023,42+6*pulse,'#fff59d',.08);
      Filhotes.nest(p,mid,1022,104,variant(g,i),home,tick);
      if(home)shine(mid+31,1000,8+pulse*4,amber,.3);
      if(landed&&kids.some(k=>k.x===x&&k.saved)){
        const q=clip((dt-cur.land)/505);
        for(let j=0;j<9;j++){
          const a=j*.69;
          shine(mid+Math.sin(a)*(10+54*q),1012-(85+65*Math.cos(a))*q+50*q*q,12*(1-q),j%2?amber:mint,q*2+a);
        }
      }
    });
    c.save();
    for(const k of kids){
      if(k.saved&&landed)continue;
      const i=g.def.cols.indexOf(k.x),x=cx(k.x),goal=forecast?.home.includes(k.x);
      const lit=goal||forecast?.h[k.x]<g.cols[k.x].length;
      const u=k.ms?clip((dt-m.fallAt)/k.ms):0;
      let y=k.from+((k.to??k.from)-k.from)*u*u;
      if(cur&&m.rise&&!k.saved)y-=100*Ritmo.ease(clip((dt-m.rowAt)/Ritmo.rowTime));
      const top=Math.max(0,Math.min(895,y-42));
      c.fillStyle=lit?'#46ffbb44':'#ffd60033';c.strokeStyle=lit?mint:amber;c.lineWidth=5;
      c.beginPath();c.roundRect(x-47.5,top,95,900-top,11);c.fill();c.stroke();
      if(tick&&!cur)y-=Math.sin(tick/274+i)*3;
      const pose=k.saved||goal||k.to>k.from&&u>.3?1:g.left===1?2:0;
      const size=k.saved?100-46*Ritmo.ease(u):99;
      if(y<985){
        const glow=p.createRadialGradient(x,y,13,x,y,66);
        glow.addColorStop(0,lit?'#7cffc0b0':'#ffc535b0');glow.addColorStop(1,'#ffc54300');
        p.fillStyle=glow;p.fillRect(x-66,y-66,132,132);
        shine(x+38,y-31,6+5*pulse,lit?mint:amber,.18)
      }
      Filhotes.baby(p,x,y,size,variant(g,i),pose,tick)
    }
    c.restore();
  }
  return {resize,birds,flight,paint}
})();
