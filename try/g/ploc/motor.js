/* As colunas começam no chão. Cada peça mantém a identidade ao cair. */
class Partida {
  constructor(seed=Date.now(), tutorial=false){
    this.seed=seed>>>0;
    this.serial=0;
    this.cols=Array.from({length:7},()=>[]);
    this.score=this.turn=this.removed=this.bombs=this.bestChain=this.biggest=0;
    this.ended=false;
    this.combo=0;
    this.left=3;
    this.level=1;
    if(tutorial){
      // A abertura ensina que uma única jogada pode criar uma bomba.
      this.load(['1.000.2','2100032','2301321','3312121','1022213','1103300','2230112']);
    }else{
      for(let i=0;i<6;i++)this.push(false);
      let x=1+Math.floor(this.rng(15,3)*3), k=Math.floor(this.rng(28,9)*4);
      for(let i=x-1;i<=x+1;i++)this.cols[i][5].k=k;
      this.cols[x][4].k=this.cols[x+1][4].k=k;
      for(let i=0;i<7;i++)if(i<x-1||i>x+1)if(this.rng(i,57)<.59)this.cols[i].push(this.piece((i+1)%4));
    }
    this.ensureMove();
  }
  piece(k){return {k,id:++this.serial}}
  load(strings){
    this.cols=Array.from({length:7},()=>[]);
    for(let row of strings.slice().reverse())for(let x=0;x<7;x++)if(row[x]!=='.')this.cols[x].push(this.piece(+row[x]));
  }
  rng(x,y){
    let z=(this.seed ^ Math.imul(x+55,0x6c8e9cf5) ^ Math.imul(y+77,0x9e3779b1))>>>0;
    z=Math.imul(z ^ z>>>16,0x7feb352d);
    z=Math.imul(z ^ z>>>15,0x846ca68b);
    return ((z ^ z>>>16)>>>0)/4294967296;
  }
  get height(){return Math.max(...this.cols.map(x=>x.length))}
  get interval(){return this.level<=3?3:2}
  // Um corte de cor vale por toda a jogada, inclusive fila, onda e reposição.
  color(x,y,alternate,skip){
    const count=this.palette||(this.level>=8?5:4);
    const k=Math.floor(this.rng(x,y)*count);
    if(skip==null)return k;
    const blocked=Array.isArray(skip)?skip:[skip];
    if(!blocked.includes(k))return k;
    // A mesma ordem circular preserva o sorteio das partidas já salvas.
    const pool=[];
    for(let i=1;i<count;i++){
      const other=(k+i)%count;
      if(!blocked.includes(other))pool.push(other);
    }
    return pool[Math.floor(this.rng(x,alternate)*pool.length)]??k;
  }
  push(regular=true,skip=null){
    for(let x=0;x<7;x++){
      const y=regular?this.turn+52:this.turn*4096+this.cols[x].length;
      this.cols[x].unshift(this.piece(this.color(x,y,y+317,skip)));
    }
  }
  // Preenche os vazios por cima, preservando a posição de todas as peças atuais.
  // A reserva de chefões usa a onda zero. As ondas da campanha usam 1 e 2.
  restock(wave=0,skip=null){
    const serial=this.serial;
    const salt=5000+this.turn*97+wave*811;
    for(let x=0;x<this.cols.length;x++){
      const col=this.cols[x],h=(wave?4:3)+Math.floor(this.rng(x,salt)*3);
      while(col.length<h){
        const row=col.length;
        col.push(this.piece(this.color(x,salt+17+row,salt+67+row,skip)));
      }
    }
    return this.serial>serial?serial:null;
  }
  each(fn){this.cols.forEach((col,x)=>col.forEach((p,y)=>fn(p,x,y)))}
  at(x,y){return this.cols[x]?.[y]}
  // Cada Mauzão alcançado entra no fim da fila. Apenas os dois da
  // Supernova nascem juntos na frente zero e disparam diagonais.
  blast(x,y,partner=null){
    const found=new Map(),bombs=[];
    const add=(x,y,d)=>{
      const p=this.at(x,y);
      if(!p||found.has(p.id))return;
      const cell={p,x,y,d};
      found.set(p.id,cell);
      if(p.k===5)bombs.push(cell);
    };
    add(x,y,0);
    if(partner)add(partner.x,partner.y,0);
    for(const c of bombs){
      for(let xx=0;xx<7;xx++)add(xx,c.y,c.d+1);
      for(let yy=0;yy<9;yy++)add(c.x,yy,c.d+1);
      if(partner&&c.d===0)for(let xx=0;xx<7;xx++){
        add(xx,c.y+(xx-c.x),1);add(xx,c.y-(xx-c.x),1);
      }
    }
    return {items:Array.from(found.values()),bombs,sweep:null};
  }
  find(x,y){
    const start=this.at(x,y),found=new Map();
    if(!start)return {items:[],bombs:[],sweep:null};
    if(start.k===5)return this.blast(x,y);
    const sweep=start.big?start.k:null;
    const add=(x,y,d=0)=>{
      const p=this.at(x,y);
      if(!p||found.has(p.id)||p.k!==start.k||(p.big&&sweep===null))return;
      found.set(p.id,{p,x,y,d});
    };
    add(x,y);
    if(sweep!==null){
      this.each((p,a,b)=>{if(p.k===sweep)add(a,b,Math.abs(a-x)+Math.abs(b-y))});
    }else{
      for(let {x:a,y:b,d} of found.values()){
        add(a+1,b,d+1);add(a-1,b,d+1);add(a,b+1,d+1);add(a,b-1,d+1);
      }
    }
    return {items:Array.from(found.values()),bombs:[],sweep};
  }
  ensureMove(){
    let free=false;
    this.each((p,x,y)=>{if(p.big||p.k===5||this.at(x+1,y)?.k===p.k||this.at(x,y+1)?.k===p.k)free=true});
    if(free)return false;
    const col=this.cols.find(a=>a.length===this.height);
    if(col?.length){col[col.length-1].k=5;return true}
    return false;
  }
  canSwap(x,y,tx,ty){
    if(this.ended||![x,y,tx,ty].every(Number.isInteger)||Math.abs(x-tx)+Math.abs(y-ty)!==1)return false;
    const a=this.at(x,y),b=this.at(tx,ty);
    return !!(a&&b&&(a.k!==b.k||a.big||b.big||a.k===5));
  }
  // Recebe os dois destinos, depois da troca, sem mover o tabuleiro real.
  duoAt(a,b){
    if(!a.p.big&&!b.p.big){
      return {...this.blast(a.x,a.y,b),duo:'supernova',colors:[],groups:[]};
    }
    if(!a.p.big)[a,b]=[b,a];
    const sweep=a.p.k,colors=[sweep];
    if(!b.p.big){
      const {items,bombs}=this.blast(b.x,b.y);
      const found=new Map([[a.p.id,a]]);
      for(const cell of [...items,...this.find(a.x,a.y).items])
        if(!found.has(cell.p.id))found.set(cell.p.id,cell);
      return {items:Array.from(found.values()),bombs,groups:[],sweep,duo:'cometa',colors};
    }
    if(b.p.k!==sweep)colors.push(b.p.k);
    else{
      const counts=[0,0,0,0,0];
      this.each(p=>{if(p.k!==sweep&&p.k!==5)counts[p.k]++});
      const max=Math.max(...counts);
      if(max)colors.push(counts.indexOf(max));
    }
    const items=[a,b];
    this.each((p,x,y)=>{
      if(p===a.p||p===b.p||!colors.includes(p.k))return;
      const origin=p.k===sweep?a:b;
      items.push({p,x,y,d:Math.abs(x-origin.x)+Math.abs(y-origin.y)});
    });
    return {items,bombs:[],groups:[],sweep,duo:'eclipse',colors};
  }
  previewSwap(x,y,tx,ty){
    if(!this.canSwap(x,y,tx,ty))return null;
    const a=this.at(x,y),b=this.at(tx,ty);
    // As consultas de dicas compartilham todas as peças. Só copiamos as
    // colunas que mudam para que uma prévia nunca altere o estado da partida.
    const view=Object.create(Partida.prototype);
    view.cols=this.cols.slice();
    view.cols[x]=this.cols[x].slice();
    if(tx!==x)view.cols[tx]=this.cols[tx].slice();
    view.cols[x][y]=b;view.cols[tx][ty]=a;
    if((a.big||a.k===5)&&(b.big||b.k===5)){
      return view.duoAt({p:a,x:tx,y:ty,d:0},{p:b,x,y,d:0});
    }
    const items=[],groups=[];
    for(const [p,u,v] of [[a,tx,ty],[b,x,y]]){
      if(p.big||p.k===5)continue;
      const match=view.find(u,v).items;
      if(match.length>=3){items.push(...match);groups.push(match.length)}
    }
    return {items,bombs:[],groups,sweep:null,duo:null,colors:[]};
  }
  swap(x,y,tx,ty){
    const move=this.previewSwap(x,y,tx,ty);
    if(!move)return null;
    const a=this.at(x,y),b=this.at(tx,ty);
    this.cols[x][y]=b;this.cols[tx][ty]=a;
    return {swap:{a,b,x,y,tx,ty},...this.resolve(move)};
  }
  play(x,y){
    if(this.ended)return null;
    const move=this.find(x,y);
    const {items,bombs,sweep}=move;
    if(sweep===null&&!bombs.length&&items.length<2)return null;
    const groups=bombs.length||sweep!==null?[]:[items.length];
    return this.resolve({...move,groups});
  }
  resolve(move){
    const {items,bombs,groups,sweep,duo,colors}=move,n=items.length;
    const created=[],giants=[];
    let points=sweep!==null?20*n+50:bombs.length?15*n:0;
    if(bombs.length>1)points+=100*(bombs.length-1);
    if(duo)points+=150;
    for(const size of groups){
      this.biggest=Math.max(this.biggest,size);
      points+=5*size*(size+1);
    }
    if(n){
      for(const {x,y} of items)this.cols[x][y]=null;
      // A primeira célula de cada grupo é a peça que chegou ali ou foi tocada.
      let start=0;
      for(const size of groups){
        const {x,y,p:source}=items[start];
        start+=size;
        if(size<4)continue;
        const big=size===4;
        const p=this.piece(big?source.k:5);
        if(big)p.big=true;
        this.cols[x][y]=p;
        (big?giants:created).push({p,x,y});
      }
      this.cols=this.cols.map(col=>col.filter(Boolean));
    }
    this.combo=n>=3?Math.min(this.combo+1,5):0;
    this.bombs+=bombs.length;
    this.bestChain=Math.max(bombs.length,this.bestChain);
    this.removed+=n;
    const clear=!this.height;
    if(clear)points+=500;
    this.score+=points;
    return {...move,created,giants,fresh:created[0]?.p??null,points,...this.advance(clear,colors??sweep)};
  }
  advance(clear,sweep=null){
    this.turn++;
    const prev=this.level;
    this.level=1+Math.floor(this.turn/12);
    let rise=--this.left===0;
    if(rise&&this.height>=9)this.ended=true;
    if(!this.ended){
      if(clear){for(let i=0;i<4;i++)this.push(false,sweep);this.left=this.interval}
      else if(rise){this.push(true,sweep);this.left=this.interval}
    }
    let rescue=!this.ended&&this.ensureMove();
    return {clear,rise:rise&&!clear&&!this.ended,rescue,level:this.level!==prev}
  }
}
if(typeof module!=='undefined')module.exports=Partida;
