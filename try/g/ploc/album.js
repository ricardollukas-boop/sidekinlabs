'use strict';
// A escolha é cosmética. As formas e cores usadas para jogar continuam as mesmas.
const Album=(()=>{
  const ctl=(label,key,cls='')=>'<button class="btn '+cls+'" data-act="'+key+'">'+label+'</button>';
  const x=()=>'<button class="quit" aria-label="Fechar" data-act="go">'+Rota.svg('xbtn')+'</button>';
  const name=i=>i===0?'Pingo':i<7?Chefes.list[i-1].name:['Lumi','Aurora','Estelar'][i-7];
  const detail=i=>i===0?'Seu primeiro amigo':i<7?'Vença o chefão do mundo '+i:i===7?'Complete uma festa semanal':i===8?'Vença as 60 etapas':'Conquiste as 180 estrelas';
  const colors=['#20ecff','#ed77ae','#54ed87','#6ce3ff','#ff963b','#af81ff','#ffdf59','#72ffba','#ff86df','#ffdc41'];
  const heads=new Map();
  const icon=(i,size=180)=>'<canvas aria-hidden="true" width="'+size+'" height="'+size+'" data-buddy="'+i+'"></canvas>';
  function draw(canvas,i=0,pose=0){
    canvas.dataset.wearing=i;
    const c=canvas.getContext('2d'),u=canvas.width/180;
    c.clearRect(0,0,canvas.width,canvas.height);
    c.save();c.scale(u,u);
    if(i===0)c.drawImage(Arte.giants[0][pose],0,0,180,180);
    else if(i<7){
      if(!heads.has(i)){
        const img=new Image();img.src='chefe'+i+'.svg';heads.set(i,img)
      }
      const img=heads.get(i);
      if(img.complete&&img.naturalWidth)c.drawImage(img,0,0,180,180);
      else if(!img.complete)img.addEventListener('load',()=>{if(canvas.isConnected&&canvas.dataset.wearing==i)draw(canvas,i,pose)},{once:true})
    }else{
      const tint=colors[i],glow=c.createRadialGradient(90,96,24,90,96,87);
      glow.addColorStop(0,'#fff9df');glow.addColorStop(.64,tint+'97');glow.addColorStop(1,tint+'00');c.fillStyle=glow;c.fillRect(0,0,180,180);
      const spark=(x,y,s,color)=>{
        c.beginPath();for(let j=0;j<8;j++){const a=Math.PI*j/4,r=j%2?s*.33:s;c.lineTo(x+r*Math.cos(a),y+r*Math.sin(a)*1.29)}
        c.closePath();c.fillStyle=color;c.fill();c.lineWidth=1.6;c.strokeStyle='#73336d';c.stroke()
      };
      if(i===9){
        c.save();c.translate(90,94);c.beginPath();
        for(let j=0;j<24;j++){const a=Math.PI*j/12,r=j%2?62:85;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}
        c.closePath();c.lineWidth=5;c.lineJoin='round';c.strokeStyle='#ad6217';c.stroke();c.fillStyle='#fff473';c.fill();c.restore()
      }
      Filhotes.baby(c,90,99,161,[2,1,0][i-7],pose===1?0:1,pose===3?108:0);
      if(i>7){
        const gold=c.createLinearGradient(0,5,0,46);
        gold.addColorStop(0,'#fff');gold.addColorStop(.44,i===9?'#ffec28':'#74ffff');gold.addColorStop(1,i===9?'#ff8404':'#bc5dff');
        c.fillStyle=gold;c.lineWidth=4;c.strokeStyle='#451650';c.lineJoin='round';
        c.beginPath();c.moveTo(65,40);c.lineTo(55,11);c.lineTo(76,23);c.lineTo(90,4);c.lineTo(104,23);c.lineTo(125,11);c.lineTo(115,40);c.closePath();c.stroke();c.fill();spark(90,27,7,'#fff')
      }
      spark(27,41,9,'#fff98d');spark(149,30,7,'#ffef96');spark(161,135,8,'#fff')
    }
    c.restore()
  }
  function paint(){
    document.querySelectorAll('#modal canvas[data-buddy]').forEach(el=>draw(el,Number(el.dataset.buddy)))
  }
  const equipped=c=>Jornada.open(c,c.club.selected)?c.club.selected:0;
  function home(c){
    const k=equipped(c);
    Palco.choose(k,name(k));
    draw(document.querySelector('#colecao canvas'),k);
    const now=Jornada.week(c),p=Jornada.progress(c.stars);
    document.querySelector('#colecao').classList.toggle('novo',now.done===3&&c.club.highest===now.index&&c.club.sawWeek!==now.index||p.full&&!c.club.seen||p.perfect&&c.club.seen<2)
  }
  function reward(i,label){
    return '<div class="unbox">'+icon(i)+'<span><small>'+label+'</small><b>'+name(i)+'</b></span>'+ctl('Usar','wear'+i,'wear')+'</div>'
  }
  function weekLink(c){
    const w=Jornada.week(c);
    return '<button class="promenade" data-act="week">'+icon(7)+'<span>Festa semanal<small>'+w.name+'</small></span><strong>'+w.done+'/3</strong></button>'
  }
  function link(c){
    return '<button class="promenade" data-act="album">'+icon(equipped(c))+'<span>Minha coleção<small>Amigos e recompensas</small></span>'+Rota.svg('star')+'</button>'
  }
  function deck(c,i=equipped(c)){
    const p=Jornada.progress(c.stars),own=Jornada.open(c,i,p),wear=equipped(c);
    let count=0;
    const tiles=colors.map((t,k)=>{
      const ok=Jornada.open(c,k,p);
      if(ok)count++;
      return '<button data-pet="'+k+'" style="--glow:'+t+'" aria-pressed="'+(k===i)+'" aria-label="'+name(k)+(ok?k===wear?', em uso':', disponível':', bloqueado')+'">'+
        icon(k)+(ok?(k===wear?'<i>✓</i>':''):Rota.svg('lock'))+'</button>'
    }).join('');
    return x()+'<div class="folioTop" style="--glow:'+colors[i]+'">'+icon(i,252)+'<div><strong>'+name(i)+'</strong>'+
      (own?'<small>'+(wear===i?'Na tela inicial':'Disponível na coleção')+'</small>'+(wear===i?'<b>✓ Em uso</b>':ctl('Usar na capa','wear'+i,'main')):'<small>'+detail(i)+'</small>')+'</div></div>'+
      '<div class="countLine"><b>Amigos · '+count+'/10</b><span>'+Rota.svg('star')+' '+p.total+'/180</span></div>'+
      '<div class="folioTiles">'+tiles+'</div>'+weekLink(c)+
      '<button class="promenade homecoming" data-act="watch">'+Rota.pic('baby')+'<span>'+(p.full?'Rever o reencontro':'Prévia do final')+'<small>'+Resgate.count(c.stars)+' de 27 filhotes em casa</small></span>'+Rota.svg('cup')+'</button>'+
      (p.full&&p.goal?ctl('Buscar estrelas','improve','main'):'')
  }
  function tasks(c){
    const w=Jornada.week(c),club=c.club;
    const list=w.tasks.map(({key,title,got,need})=>{
      const glyph=({sweep:'crown',bomb:'bomb',big:'mix',swap:'switch',pop:'mix'})[key]||key;
      return '<div class="weeklyTask">'+Rota.pic(glyph)+'<div><span>'+title+'</span><div class="bar"><i style="width:'+100*got/need+'%"></i></div></div><b>'+(got>=need?'✓':got+'/'+need)+'</b></div>'
    }).join('');
    return x()+'<div class="weekHead">'+icon(7)+'<span><b>'+w.name+'</b><small>Até domingo, '+w.end+'</small></span></div>'+
      list+(w.done===3?'<p class="congrats">Festa completa! '+club.won+(club.won===1?' selo':' selos')+' na coleção.</p>'+
        (equipped(c)===7?'':reward(7,'Sua companheira')):'<p>Jogue em qualquer modo para avançar.'+(club.won?' Cada festa completa rende um selo.':' Cumpra as três missões para ganhar <b>Lumi</b>.')+'</p>')+
      ctl('Jogar','playWeek','main')+ctl('Minha coleção','album')
  }
  function party(c,preview,earned){
    const p=Jornada.progress(c.stars);
    return '<canvas class="familyFilm" width="840" height="690" role="img" aria-label="Os 27 filhotes chegam de seis mundos e se reúnem no ninho."></canvas>'+
      (preview?'<p>Depois das 60 etapas, os <b>27 filhotes</b> voltam para casa e Aurora entra na sua coleção.</p>'+ctl('Voltar à coleção','album','main'):
       '<p>Os <b>27 filhotes</b> estão em casa!</p><div class="filmStars">'+Rota.svg('star')+' '+p.total+'/180 estrelas · 60/60 etapas</div>'+
       (earned?'<p class="welcome">'+(earned===2&&c.club.seen===0?'Dois novos amigos na coleção!':earned===2?'Estelar chegou!':'Aurora chegou!')+'</p>':'')+
       '<div class="newFriends">'+(earned===2&&c.club.seen===0?icon(8):'')+icon(p.perfect?9:8)+'<span>'+(earned===2&&c.club.seen===0?'Aurora e Estelar':p.perfect?'Estelar':'Aurora')+'<small>Prêmio da campanha</small></span></div>'+
       ctl('Minha coleção','album','main')+(earned?ctl('Ver resultado','lastResult'):p.goal?ctl('Buscar estrelas','improve'):ctl('Voltar','go')))
  }
  return {draw,paint,deck,home,link,tasks,weekLink,party,reward,name,equipped}
})();
