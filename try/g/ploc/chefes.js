'use strict';
/* Os poderes só avançam depois de uma jogada válida. A luta inteira cabe no
   mesmo salvamento das outras fases, inclusive o turno e a defesa ativa. */
const Chefes=(()=>{
  function make(world,name,power,tip,hp,every,gold,moves,board){
    return {boss:true,id:'b'+world,world,name,power,tip,hp,every,gold,moves,
      silver:Math.floor((gold+moves)/2),targets:{hit:hp},seed:world*30137+97,rows:board.split(' ')};
  }
  // A cura e o escudo reduzem o dano efetivo, então esses chefões usam menos vida.
  const list=[
    make(1,'Glacildo','Glacê curativo','Recupera até 3 de vida a cada 2 jogadas. Use Mauzões para causar mais dano.',
      100,2,22,46,'000.223 0003223 2111113 3223002 3200112 1122330'),
    make(2,'Troncor','Raízes','A cada 3 jogadas, as raízes levantam as três colunas mais baixas. Fique de olho no topo!',
      165,3,24,46,'2.03.11 2330121 1333320 1120052 3130222 2301103 0212230'),
    make(3,'Nevão','Nevasca','Congela três monstrinhos. Enquanto houver gelo, quebre ao menos um bloco na jogada para causar dano completo.',
      166,3,26,46,'.001.22 2101232 3132332 3511100 2303010 0125003 3223103'),
    make(4,'Brasão','Sopro de fogo','A cada 2 jogadas, transforma um Mauzão em um monstrinho rosa. Toque no Mauzão antes do sopro!',
      177,2,28,48,'1.3230. 0011122 0320513 2150303 3113201 1135022 2330112'),
    make(5,'Polvórtex','Redemoinho','A correnteza troca as colunas de lugar a cada 3 jogadas. Aproveite os novos grupos.',
      196,3,30,50,'44.012. 3420112 1305511 1122034 0013044 2243310 4132220'),
    make(6,'Rei Hélio','Escudo solar','O escudo bloqueia grupos por 2 jogadas. Use um Mauzão para quebrá-lo e causar dano na hora.',
      145,3,32,54,'2.110.4 2301404 3451222 4342301 3005310 1201333 1112043')
  ];
  function get(id){return list.find(d=>d.id===id)}
  function frozen(game){return game.cols.some(col=>col.some(p=>p.ice))}
  function status(d,game){
    const left=d.every-game.turn%d.every;
    if(game.mission.hit>=d.hp)return 'Derrotado!';
    if(game.shield)return 'Escudo · '+game.shield;
    if(d.world===3&&frozen(game))return 'Gelo · Quebre um!';
    return d.power+' em '+left
  }
  function attack(d,g,m){
    const hit=g.mission.hit||0;
    let damage=m.items.length+4*m.bombs.length;
    const impact=m.impact={damage,notice:'',special:false,affected:[]};
    if(g.shield){
      if(m.bombs.length){
        impact.notice='Escudo quebrado!';g.shield=0
      }else{
        damage=0;g.shield--;
        impact.notice=g.shield?'Escudo ativo!':'Escudo desativado'
      }
    }
    if(d.world===3&&frozen(g)&&!m.items.some(t=>t.p.ice)){
      damage=Math.floor(damage/2);
      if(damage)impact.notice='Gelo · Metade do dano'
    }
    impact.damage=Math.min(damage,d.hp-hit);
    g.mission.hit=hit+impact.damage;
    if(g.ended||g.mission.hit>=d.hp||g.turn>=d.moves)return;
    // Reponha após o dano e antes do poder, sem consumir outra jogada.
    if(g.cols.flat().length<14)m.dropStart=g.restock(0,m.colors??m.sweep);
    if(g.turn%d.every)return;
    impact.special=true;
    const tiles=[];
    g.each((p,x,y)=>tiles.push({p,x,y,v:g.rng(p.id,g.turn+812)}));
    tiles.sort((a,b)=>a.v-b.v);
    switch(d.world){
      case 1:{
        const heal=Math.min(3,g.mission.hit);
        g.mission.hit-=heal;
        impact.notice=heal?'Glacê · +'+heal+' de vida':'Vida cheia!';
        break
      }
      case 2:{
        const roots=g.cols.map((col,x)=>({col,x,v:g.rng(x,g.turn+201)}))
          .filter(a=>a.col.length<9).sort((a,b)=>a.col.length-b.col.length||a.v-b.v).slice(0,3);
        for(const {col,x} of roots){
          const k=Math.floor(g.rng(x,700+g.turn)*4);
          let color=k;
          while((m.colors??[m.sweep]).includes(color))color=(color+1)%4;
          const p=g.piece(color);
          col.unshift(p);impact.affected.push(p.id)
        }
        impact.notice='As raízes cresceram!';
        break
      }
      case 3:{
        for(const {p} of tiles.filter(a=>a.p.k!==5&&!a.p.ice).slice(0,3)){
          p.ice=true;impact.affected.push(p.id)
        }
        impact.notice='Nevasca! Quebre o gelo';
        break
      }
      case 4:{
        const bomb=tiles.find(a=>a.p.k===5);
        if(bomb){
          impact.previous=bomb.p;
          const p=g.piece(2);g.cols[bomb.x][bomb.y]=p;impact.affected.push(p.id);
          impact.notice='Um Mauzão virou rosa!'
        }else impact.notice='Fogo sem alvo!';
        break
      }
      case 5:{
        // Os índices gravados permitem animar o deslocamento sem teletransporte.
        const order=g.turn%2?[2,0,1,5,3,6,4]:[1,3,0,2,6,4,5];
        g.cols=order.map(x=>g.cols[x]);impact.order=order;
        impact.notice='Redemoinho!';
        break
      }
      case 6:
        g.shield=2;impact.notice='Escudo! Use um Mauzão';break
    }
    if(g.ensureMove())m.rescue=true
  }
  return {list,get,status,attack};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Chefes;
