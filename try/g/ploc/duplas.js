'use strict';
const Duplas=(()=>{
  const kinds={
    eclipse:{name:'Eclipse',pair:[0,2],ink:'#c09aff',copy:'Duas coroas limpam duas cores.',tip:'Troque as duas coroas'},
    cometa:{name:'Cometa',pair:[1,5],ink:'#5cecff',copy:'Coroa e Mauzão limpam uma cor e uma cruz.',tip:'Arraste a coroa até o Mauzão'},
    supernova:{name:'Supernova',pair:[5,5],ink:'#ff9774',copy:'Dois Mauzões atingem linhas, colunas e diagonais.',tip:'Troque os dois Mauzões'}
  };
  function paint(tile){
    const id=tile.dataset.pic,c=tile.getContext('2d');
    const {pair,ink}=id==='partners'?{pair:[0,5],ink:'#84f6ff'}:kinds[id];
    const w=tile.width,h=tile.height;
    c.clearRect(0,0,w,h);
    c.save();c.scale(w/200,h/200);
    const glow=c.createRadialGradient(100,105,2,100,100,100);
    glow.addColorStop(0,'#fffad4');glow.addColorStop(.43,ink+'ab');glow.addColorStop(1,ink+'00');
    c.fillStyle=glow;c.fillRect(0,0,200,200);
    c.save();c.translate(100,107);c.rotate(-.37);
    c.strokeStyle=ink;c.lineWidth=6;c.beginPath();c.ellipse(0,0,102,53,0,0,Math.PI*2);c.stroke();
    c.restore();
    for(const [i,k] of pair.entries()){
      const size=k===5?119:132;
      c.save();c.translate(58+i*84,i?112:93);c.rotate(i?.22:-.22);
      c.drawImage((k===5?Arte.atlas:Arte.giants)[k][i?0:2],-size/2,-size/2,size,size);
      c.restore();
    }
    c.lineJoin='round';c.fillStyle='#fff6a4';c.strokeStyle='#ea8928';c.lineWidth=4;
    for(const [x,y,r] of [[99,140,19],[159,34,13],[40,170,9]]){
      c.beginPath();c.moveTo(x,y-r*1.28);c.lineTo(x+.32*r,y-.3*r);c.lineTo(x+r,y);
      c.lineTo(x+.3*r,y+.28*r);c.lineTo(x,y+r*1.28);c.lineTo(x-.3*r,y+.28*r);
      c.lineTo(x-r,y);c.lineTo(x-.32*r,y-.3*r);c.closePath();c.stroke();c.fill();
    }
    c.restore();
  }
  function gallery(career,slots){
    const sum=Fases.pairs.reduce((s,d)=>s+(career.stars[d.id]||0),0);
    return '<button type="button" data-act="toMap" class="quit" aria-label="Fechar">'+Rota.svg('xbtn')+'</button>'+
      '<p>Arraste um especial sobre o outro. Experimente cada dupla em <b>3 ondas</b>.</p>'+
      '<div class="partners">'+Fases.pairs.map(d=>{
        const id=Object.keys(d.targets)[0],kind=kinds[id],n=career.stars[d.id]||0;
        const action=slots[d.id]?'Retomar':n?'Repetir':'Jogar';
        return '<button type="button" data-pair="'+d.id+'" class="partner '+id+'">'+
          Rota.pic(id)+'<span class="pairCopy"><strong>'+kind.name+'</strong><span>'+kind.copy+'</span></span>'+
          '<span class="pairLaunch">'+Rota.rating(n,career.crystals?.[d.id])+'<span>'+action+'</span></span></button>'
      }).join('')+'</div><div class="pairCount">'+Rota.svg('star')+' '+sum+' de 9 estrelas</div>'+
      '<p class="pairNote">As duplas também funcionam na campanha, nos desafios, no Clássico e no duelo.</p>';
  }
  function guidance(game){
    const left=game.at(2,3),right=game.at(3,3);
    const duo=game.previewSwap(2,3,3,3)?.duo;
    return duo?{x:2,y:3,tx:3,ty:3,ids:[left.id,right.id],text:kinds[duo].tip}:null;
  }
  // Prévia ao arrastar. A troca comum continua disponível para preparar uma sequência.
  function preview(g){
    const m=g.preview;
    if(!m)return '';
    const n=m.items.length;
    if(m.duo)return kinds[m.duo].name+' · '+n+' peças';
    if(!n)return 'Troca simples · 1 jogada';
    if(m.sweep!=null)return 'Limpa a cor · '+n+' peças';
    if(m.bombs.length)return 'Explode em cruz · '+n+' peças';
    const powers=m.groups.filter(n=>n>=4);
    return powers.length>1?'Dois especiais!':powers[0]===4?'Cria um monstrão':powers[0]>4?'Cria um Mauzão':'Estoura '+n+' peças';
  }
  return {kinds,paint,gallery,guidance,preview};
})();
