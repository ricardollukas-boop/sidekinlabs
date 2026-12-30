'use strict';
// O tabuleiro das cascatas é cheio. Cada turno aceita um gesto e devolve
// todos os passos em ordem, com uma fotografia antes e depois de cada queda.
const Cascata=(()=>{
  const Motor=typeof module!=='undefined'&&module.exports?require('./motor.js'):Partida;
  const W=7,H=8;
  const special=p=>p&&(p.big||p.k===5);
  const color=p=>special(p)?-1:p?.k;
  const copy=cols=>cols.map(col=>col.slice());
  const range=n=>Array.from({length:n},(_,i)=>i);
  class Queda extends Motor{
    constructor(d){
      super(d.seed,true);
      this.serial=0;this.palette=d.palette||5;
      this.mission={};
      this.cols=range(W).map(()=>[]);
      if(d.rows){
        for(const row of d.rows.slice().reverse())for(let x=0;x<W;x++){
          const c=row[x],big='KLMNO'.indexOf(c),mark='ABCDE'.indexOf(c.toUpperCase());
          const p=this.piece(big>=0?big:mark>=0?mark:Number(c));
          if(big>=0)p.big=true;
          if(mark>=0)p[c===c.toUpperCase()?'star':'ice']=true;
          this.cols[x].push(p);
        }
      }else this.fill(true);
      const free=this.cols.flat().filter(p=>!special(p)&&!p.star&&!p.ice);
      free.sort((a,b)=>this.rng(a.id,291)-this.rng(b.id,291));
      for(const key of ['ice','star'])for(const p of free.splice(0,d[key]||0))p[key]=true;
      this.rescue();
    }
    // O preenchimento inicial e o fim das longas reações nunca criam
    // um trio novo. Ainda resolvemos todos os alinhamentos por gravidade.
    fill(stable,blocked=[]){
      for(let x=0;x<W;x++)while(this.cols[x].length<H){
        const y=this.cols[x].length;
        let pool=range(this.palette).filter(k=>!blocked.includes(k));
        if(stable)pool=pool.filter(k=>!this.joins(x,y,k));
        const k=pool[Math.floor(this.rng(this.serial+1,872+x)*pool.length)];
        this.cols[x].push(this.piece(k));
      }
    }
    joins(x,y,k){
      for(const [dx,dy] of [[1,0],[0,1]]){
        const a=color(this.at(x-dx,y-dy))===k,b=color(this.at(x+dx,y+dy))===k;
        if((a&&b)||(a&&color(this.at(x-2*dx,y-2*dy))===k)||(b&&color(this.at(x+2*dx,y+2*dy))===k))return true;
      }
      return false;
    }
    // Duas linhas contam como um grupo só quando se cruzam.
    lines(prefer=[]){
      const runs=[];
      const scan=(x,y,dx,dy)=>{
        let k=null,line=[];
        for(;x<W&&y<H;x+=dx,y+=dy){
          const p=this.at(x,y),next=color(p);
          if(k!==next){k=next;line=[]}
          if(k===-1)continue;
          line.push({p,x,y});
          if(line.length===3)runs.push(line);
        }
      };
      for(let y=0;y<H;y++)scan(0,y,1,0);
      for(let x=0;x<W;x++)scan(x,0,0,1);
      if(!runs.length)return null;
      const clusters=[];
      for(const run of runs){
        const group=new Map(run.map(v=>[v.p,v]));
        for(let j=clusters.length-1;j>=0;j--){
          const other=clusters[j];
          if(!run.some(v=>other.has(v.p)))continue;
          clusters.splice(j,1);
          for(const [p,v] of other)group.set(p,v);
        }
        clusters.push(group);
      }
      const items=[],groups=[];
      for(const group of clusters){
        const center=group.get(prefer.find(p=>group.has(p)))||[...group.values()][Math.floor(group.size/2)];
        groups.push(group.size);
        items.push({...center,d:0});
        for(const cell of group.values())if(cell!==center)
          items.push({...cell,d:Math.abs(cell.x-center.x)+Math.abs(cell.y-center.y)});
      }
      return {items,groups,bombs:[],sweep:null,duo:null,colors:[]};
    }
    find(x,y){
      if(!special(this.at(x,y)))return {items:[],groups:[],bombs:[],sweep:null,colors:[]};
      const m=super.find(x,y);
      return {...m,groups:[],colors:m.sweep==null?[]:[m.sweep]};
    }
    canSwap(x,y,tx,ty){
      if(!super.canSwap(x,y,tx,ty))return false;
      const a=this.at(x,y),b=this.at(tx,ty);
      // Depois da troca comum, só os dois destinos podem iniciar linhas.
      if(special(a)||special(b))return true;
      const v=this.view(x,y,tx,ty);
      return v.joins(tx,ty,a.k)||v.joins(x,y,b.k);
    }
    view(x,y,tx,ty){
      const v=Object.create(Queda.prototype);
      v.cols=this.cols.slice();
      v.cols[x]=this.cols[x].slice();
      if(x!==tx)v.cols[tx]=this.cols[tx].slice();
      v.cols[x][y]=this.at(tx,ty);v.cols[tx][ty]=this.at(x,y);
      return v;
    }
    previewSwap(x,y,tx,ty){
      if(!super.canSwap(x,y,tx,ty))return null;
      const a=this.at(x,y),b=this.at(tx,ty),v=this.view(x,y,tx,ty);
      if(special(a)&&special(b))return v.duoAt({p:a,x:tx,y:ty,d:0},{p:b,x,y,d:0});
      if(special(a))return v.find(tx,ty);
      if(special(b))return v.find(x,y);
      if(!v.joins(tx,ty,a.k)&&!v.joins(x,y,b.k))return null;
      return v.lines([a,b]);
    }
    swap(x,y,tx,ty){
      const m=this.previewSwap(x,y,tx,ty);
      if(!m)return null;
      m.swap={x,y,tx,ty,a:this.at(x,y),b:this.at(tx,ty)};
      return this.settle(m);
    }
    play(x,y){
      if(this.ended||!special(this.at(x,y)))return null;
      return this.settle(this.find(x,y));
    }
    // Motor.resolve aplica a pontuação e cria os especiais. A fila que
    // subiria por baixo é substituída pela reposição ao fim de cada passo.
    advance(clear){return {clear,rise:false,level:false,rescue:false}}
    settle(match){
      const steps=[],prev=this.combo;
      this.turn++;
      while(match){
        const beforeCols=this.cols;
        this.cols=copy(beforeCols);
        if(match.swap){
          const {x,y,tx,ty,a,b}=match.swap;
          this.cols[x][y]=b;this.cols[tx][ty]=a;
        }
        const m=super.resolve(match);
        m.beforeCols=beforeCols;
        m.score=this.score;
        m.dropStart=this.serial;
        this.fill(steps.length>=2,m.colors);
        match=this.lines();
        if(!match)m.rescue=this.rescue();
        m.afterCols=this.cols;
        steps.push(m);
      }
      this.combo=steps[0].items.length>=3?Math.min(prev+1,5):0;
      return steps;
    }
    rescue(){
      for(let x=0;x<W;x++)for(let y=0;y<H;y++)
        if(special(this.at(x,y))||this.canSwap(x,y,x+1,y)||this.canSwap(x,y,x,y+1))return false;
      for(let y=H-1;y>=0;y--)for(let x=0;x<W;x++){
        const p=this.at(x,y);
        if(p.star||p.ice)continue;
        this.cols[x][y]={...p,k:5};
        return true;
      }
      this.cols[3][H-1]={...this.at(3,H-1),k:5};
      return true;
    }
  }
  return {create:d=>new Queda(d)};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Cascata;
