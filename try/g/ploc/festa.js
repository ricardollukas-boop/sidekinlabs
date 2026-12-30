'use strict';
// A pontuação de vitória só é aplicada depois da conferência dos objetivos.
const Festa=(()=>{
  function tally(d,g){
    const left=Math.max(0,d.moves-g.turn);
    const loot=[];
    g.each((p,x,y)=>{if(p.big||p.k===5)loot.push({x,y})});
    return {left,loot,base:g.score,total:left*25+loot.length*100};
  }
  function ready(g){return !g.crowned&&g.mission.falls>=2}
  // É só uma sugestão. Qualquer peça comum pode receber a coroa.
  function suggest(g){
    if(!ready(g))return null;
    let best=null;
    g.each((p,x,y)=>{
      if(!p.big&&p.k!==5)return;
      for(const [dx,dy] of [[0,1],[-1,0],[1,0],[0,-1]]){
        const u=x+dx,v=y+dy,q=g.at(u,v);
        if(!q||q.k===5||q.big||q.ice||q.star)continue;
        const value=Number(p.k!==q.k)*2+Number(dy===1);
        if(!best||best.value<value)best={x:u,y:v,k:q.k,value,duo:p.big?'Eclipse':'Cometa'};
      }
    });
    return best
  }
  function partner(g,x,y){
    for(const [dx,dy] of [[0,-1],[1,0],[-1,0],[0,1]]){
      const tx=x+dx,ty=y+dy,q=g.at(tx,ty);
      if(q&&(q.big||q.k===5))return {x,y,tx,ty,duo:q.big?'Eclipse':'Cometa',ids:[g.at(x,y).id,q.id]};
    }
    return null;
  }
  function crown(g,x,y){
    const p=g.at(x,y);
    if(!ready(g)||!p||p.big||p.ice||p.star||p.k===5)return false;
    g.cols[x][y]={...p,big:true};
    g.crowned=true;
    return true;
  }
  function gallery(list,career,saved){
    const stars=d=>career.stars[d.id]||0;
    const sum=list.reduce((a,d)=>a+stars(d),0);
    const current=list.find(d=>saved(d))||list.find(d=>!stars(d))||list.find(d=>stars(d)<3)||list[0];
    function node(d){
      const n=d.id.slice(1),checked=stars(d),cr=career.crystals[d.id];
      const label='Cascata '+n+' · '+d.name+(saved(d)?' · Retomar':'');
      return '<button type="button" data-rain="'+d.id+'" aria-label="'+label+'" class="rainPick'+(d===current?' here':'')+(checked?' earned':'')+'">'+
        '<b>'+n+'</b>'+Rota.rating(checked,cr)+(saved(d)?'<i></i>':'')+'</button>';
    }
    return '<button class="quit" data-act="toMap" aria-label="Fechar">'+Rota.svg('xbtn')+'</button>'+
      '<p>Alinhe <b>3 ou mais</b>. Cada nova combinação na queda estoura sem gastar outra jogada.</p>'+
      '<div class="skyGrid">'+Rota.worlds.map((name,i)=>
        '<div class="skyRoute"><img alt="" src="mundo'+(i+1)+'.svg"><span>'+name+'</span>'+node(list[2*i])+node(list[2*i+1])+'</div>').join('')+'</div>'+
      '<div class="pairCount">'+Rota.svg('star')+sum+' de 36 estrelas</div>'+
      '<button class="btn main" data-rain="'+current.id+'">'+(saved(current)?'Retomar':'Jogar')+' Cascata '+current.id.slice(1)+'</button>';
  }
  function summary(b){
    if(!b?.total)return '';
    const parts=[];
    if(b.left)parts.push(Rota.attempts(b.left)+' × 25');
    if(b.loot.length)parts.push(b.loot.length+(b.loot.length===1?' poder':' poderes')+' × 100');
    return '<div class="bonusRecap"><b>Bônus final  +'+b.total.toLocaleString('pt-BR')+'</b> <span>'+parts.join(' · ')+'</span></div>';
  }
  function show(c,b,t,star){
    const cut=u=>Math.min(1,Math.max(0,u));
    const num=v=>Math.round(v).toLocaleString('pt-BR');
    const progress=cut(t/1180),fade=cut(t/200),arc=1-Math.pow(1-progress,2);
    c.save();
    c.globalAlpha=fade;
    c.fillStyle='rgba(20,4,58,.79)';c.fillRect(0,0,700,900);
    const fill=(gradient,colors)=>{
      colors.forEach(([stop,color])=>gradient.addColorStop(stop,color));
      return gradient;
    };
    const wash=fill(c.createRadialGradient(350,448,60,350,448,475),
      [[0,'#ffd775'],[.46,'#bb36d9cf'],[1,'#5420ef00']]);
    c.fillStyle=wash;c.fillRect(0,0,700,900);
    // Um único leque giratório. O gradiente se apaga antes de chegar à borda.
    c.save();c.translate(350,448);c.rotate(t*.00036);
    c.fillStyle=fill(c.createRadialGradient(0,0,65,0,0,489),
      [[0,'#ffe786'],[.45,'#ffbd42a1'],[1,'#ff99b000']]);
    c.beginPath();
    for(let i=0;i<18;i++){
      const a=i*Math.PI/9,half=i%2?.078:.044;
      c.moveTo(0,0);c.lineTo(500*Math.cos(a-half),500*Math.sin(a-half));
      c.lineTo(500*Math.cos(a+half),500*Math.sin(a+half));c.closePath();
    }
    c.fill();c.restore();
    for(let i=0;i<31;i++){
      const a=i*2.4,r=196+((i*73+t*.115)%238),s=Math.sin((r-196)*Math.PI/238);
      const x=350+Math.cos(a)*r,y=448+Math.sin(a)*r;
      c.fillStyle=i%3?'#ffdf50':'#72ffff';star(x,y,(i%4?10:20)*s,a+t*.001);
      c.fillStyle='#fff';star(x,y,(i%4?5:10)*s,a+t*.001);
    }
    const slots=Math.min(14,b.left),n=slots+b.loot.length;
    for(let i=0;i<n;i++){
      const u=cut((t-i*635/n)/535);
      if(u<=0||u>=1)continue;
      const pt=b.loot[i],x=pt?50+100*pt.x:slots===1?350:90+(i-b.loot.length)*520/(slots-1);
      const y=pt?850-100*pt.y:86;
      const fly=v=>[x+(350-x)*v+Math.sin(v*Math.PI)*(i%2?105:-105),y+(450-y)*v-120*Math.sin(v*Math.PI)];
      const a=fly(u),tail=fly(Math.max(0,u-.085));
      c.lineWidth=9;c.lineCap='round';c.strokeStyle=pt?'#72fcff80':'#ffbb4380';
      c.beginPath();c.moveTo(...tail);c.lineTo(...a);c.stroke();
      c.fillStyle=pt?'#84ffff':'#ffe53f';star(...a,pt?32:23,u*2);
      c.fillStyle='white';star(...a,12,u*2);
    }
    c.translate(350,448);c.scale(.88+.12*fade,.88+.12*fade);c.globalAlpha=fade;
    c.save();c.scale(1.38,.91);
    c.fillStyle=fill(c.createRadialGradient(0,0,105,0,0,248),
      [[0,'#34118b'],[.45,'#48157bf2'],[1,'#7314cb00']]);
    c.fillRect(-249,-249,498,498);c.restore();
    c.lineJoin='round';c.textAlign='center';
    // Faixa de cetim com as pontas dobradas atrás do título.
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      c.beginPath();c.moveTo(216,-120);c.lineTo(329,-107);c.lineTo(302,-65);
      c.lineTo(331,-14);c.lineTo(225,-34);c.closePath();
      c.strokeStyle='#471457';c.lineWidth=11;c.stroke();c.fillStyle='#ae114a';c.fill();
      c.strokeStyle='#ffba3d';c.lineWidth=4;c.stroke();
      c.beginPath();c.moveTo(225,-34);c.lineTo(267,-55);c.lineTo(225,-102);
      c.fillStyle='#680d47';c.fill();c.restore();
    }
    c.beginPath();c.moveTo(-268,-151);c.quadraticCurveTo(0,-169,268,-151);
    c.lineTo(268,-54);c.quadraticCurveTo(0,-67,-268,-54);c.closePath();
    c.strokeStyle='#451049';c.lineWidth=16;c.stroke();
    c.strokeStyle='#ffdc5e';c.lineWidth=9;c.stroke();
    c.fillStyle=fill(c.createLinearGradient(0,-162,0,-54),
      [[0,'#ffb0be'],[.16,'#ff4076'],[.5,'#ed174e'],[.51,'#d70b4d'],[1,'#9e0e53']]);
    c.fill();
    function line(label,y,size,col,width,edge){
      c.font='900 '+size+'px Nunito,sans-serif';c.lineWidth=size*.17;c.strokeStyle='#2a084c';
      c.strokeText(label,0,y+size*.065,width);c.strokeText(label,0,y,width);
      c.fillStyle=edge;c.fillText(label,0,y+size*.07,width);
      c.fillStyle=col;c.fillText(label,0,y,width);
    }
    line('Grande final!',-87,69,'#fffadc',484,'#ff9c45');
    const gold=fill(c.createLinearGradient(0,-30,0,63),
      [[0,'#ffffe1'],[.27,'#fff78f'],[.53,'#ffe955'],[.54,'#ffbd1a'],[1,'#ffdf3d']]);
    line('+'+num(b.total*arc),63,122,gold,570,'#e0540d');
    line(num(b.base+b.total*arc)+' pontos',142,51,'#edffff',588,'#29aecf');
    for(const side of [-1,1]){
      const x=side*265,y=side<0?-148:-55,r=21+8*Math.sin(t*.005+side);
      c.save();c.translate(x,y);c.scale(1.6,.8);
      c.fillStyle='#ffdf68';star(0,0,r,0);c.fillStyle='#fff';star(0,0,r*.8,0);
      c.restore();
    }
    c.restore()
  }
  return {tally,ready,crown,suggest,partner,gallery,summary,show};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Festa;
