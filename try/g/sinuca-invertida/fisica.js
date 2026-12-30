'use strict';
// Coordenadas em unidades de mesa. Um passo é sempre 1/120 s.
const Mesa = (() => {
  const {Campaign}=typeof module!=='undefined'?require('./missoes.js'):Missoes;
  const W=941,H=1568,L=67,R=874,T=79,B=1386, r=49,rad=57, P=1440, minX=139,maxX=W-minX;
  const limit=(v,l,h)=>Math.min(h,Math.max(l,v));
  const cor=n=>n===8?8:n>8?n-8:n;
  const nome=['Ouro','Amarela','Azul','Vermelha','Roxa','Laranja','Verde','Vinho','Preta'];
  const tone=['#ffd56d','#ffcf38','#408aff','#ff5048','#cb65fa','#ff923c','#49dc91','#d27773','#f34c41'];
  const lineup=[
    [3,245,301,.50,.91], [4,718,215,-.87,.46], [2,452,448,-.71,-.65],
    [1,193,575,.5,-.83], [5,745,555,-.8,.72],[6,446,786,.81,-.52],
    [10,222,908,-.46,.92],[11,721,843,.40,-.92],[8,336,1050,.72,-.72],[0,575,1112,.255,.92]
  ];
  const pool = [3,4,2,1,5,6,10,11,9,12,13,14];
  function ball(n,x,y,vx,vy,age=0){
    return {n,x,y,vx,vy,age,spin:0, ox:x,oy:y,dist:0,
      q:[-.09, .035*(n%3-1), .07*(n%4-1.25),1], glare:0, nextHit:0, stall:0};
  }
  class Game{
    constructor(event=()=>{},rng=Math.random,missions=new Campaign()){
      this.missions=missions; this.cleared=0; this.rewards=0;
      this.event=event;this.rng=rng;
      const opening=missions.tuning.speed-2;
      this.balls=lineup.map(([n,x,y,h,v])=>ball(n,x,y,h*opening,v*opening,1));
      Object.assign(this,{x:470.5,goal:470.5,score:0, count:0,bonus:0,goals:0, goldCount:0,
        combo:0,maxCombo:0,intermission:false,
        time:0, danger:0,sm:1, speed:missions.tuning.speed, second:false,lost:false,queue:[],recycle:0, near:0});
    }
    move(x) {this.goal=limit(x,minX,maxX)}
    bank(a,nx,ny,pen){
      a.x+=nx*pen; a.y+=ny*pen;
      const vn=a.vx*nx+a.vy*ny;
      if(vn>=0)return;
      const tangent=-a.vx*ny+a.vy*nx-a.spin;
      const friction=limit(-.036*tangent, .14*vn, -.14*vn);
      a.vx-=1.955*vn*nx+friction*ny;
      a.vy-=1.955*vn*ny-friction*nx;
      a.spin-=2.45*friction;
      if(-vn>15)a.last='bank';
      if(-vn>51 && this.time>a.nextHit){
        this.event('bank',-vn/700,a.x/W);
        a.nextHit=this.time+.060;
      }
    }
    bounds(a,catchable){
      const low=B-r, high=T+r;
      const u=limit(a.x,L+rad,R-rad),v=limit(a.y,T+rad,B-rad);
      // Na boca aberta a bola pode rolar junto à lateral até a linha de captura.
      // A curva do canto continua valendo no restante da tabela.
      const mouth=catchable&&a.vy>0&&a.y>B-rad&&Math.abs(limit(a.x,L+r,R-r)-this.x)<=80;
      if(u!==a.x&&v!==a.y&&!mouth){
        const dx=u-a.x,dy=v-a.y,d=Math.hypot(dx,dy);
        if(d>rad-r) this.bank(a,dx/d,dy/d,d-(rad-r));
      }else{
        if(a.x<L+r)this.bank(a,1,0,L+r-a.x);
        if(a.x>R-r)this.bank(a,-1,0,a.x-R+r);
        if(a.y<high)this.bank(a,0,1,high-a.y);
      }
      if(a.y>=low){
        const dx=a.x-this.x;
        // Cruzar a boca com o centro da bola. Aros laterais desviam raspões.
        if(catchable && a.vy>0 && Math.abs(dx)<=80) {
          this.sink(a);return true;
        }
        if(a.vy>0 && Math.abs(dx)<130 && catchable){
          const nx=-Math.sign(dx)*.21*(130-Math.abs(dx))/50;
          if(a.n===8 && this.time>this.near+.4){
            this.near=this.time;this.event('near',a);
          }
          this.bank(a,nx,-Math.sqrt(1-nx*nx),a.y-low);
        }
        if(a.y>=low)this.bank(a,0,-1,a.y-low);
      }
      return false;
    }
    collide(a,b){
      const dx=b.x-a.x,dy=b.y-a.y,dd=dx*dx+dy*dy;
      if(dd>=4*r*r)return;
      const d=Math.sqrt(dd),nx=d>1e-6?dx/d:1,ny=d>1e-6?dy/d:0,pen=r-d*.5+.001;
      a.x-=pen*nx; a.y-=pen*ny; b.x+=pen*nx; b.y+=pen*ny;
      const vx=b.vx-a.vx,vy=b.vy-a.vy,normal=nx*vx+ny*vy;
      if(normal>=0)return;
      // Impulso normal de duas esferas com massa igual e atrito tangencial limitado.
      const j=-(1+.97)*normal*.5;
      const s=-ny*vx+nx*vy-a.spin-b.spin, jt=limit(-s/7,-.045*j,.045*j);
      const ix=nx*j-ny*jt,iy=ny*j+nx*jt;
      a.vx-=ix;a.vy-=iy;b.vx+=ix;b.vy+=iy;
      a.spin-=jt*2.5;b.spin-=jt*2.5;
      if(-normal>15)a.last=b.last='hit';
      if(-normal>49){
        this.event('hit',limit(-normal/840,0,1), (a.x+b.x)/(2*W));
        a.glare=b.glare=limit(j/420,0,1);
      }
    }
    schedule(n,wait){this.queue.push({n,t:this.time+wait})}
    replace(n){
      const ids=pool.filter(i=>!this.balls.some(b=>b.n===i&&!b.gone)&&!this.queue.some(s=>s.n===i)&&cor(i)===cor(n)&&i!==n);
      this.schedule(ids[0]||n,.44);
    }
    spawn(n){
      let x,y,ok=false;
      for(let count=0;count<32;count++){
        x=L+r+18+this.rng()*(R-L-2*r-36);
        y=T+r+18+this.rng()*160;
        ok=this.balls.every(b=> (b.x-x)**2+(b.y-y)**2>(2.46*r)**2);
        if(ok)break;
      }
      if(!ok)return false;
      const theta=(this.rng()-.5)*1.85;
      const a=ball(n,x,y,Math.sin(theta)*this.speed,Math.cos(theta)*this.speed);
      this.balls.push(a);
      return true;
    }
    sink(a){
      if(a.gone||this.intermission||this.lost||this.missions.completed)return;
      a.gone=true;
      if(a.n===8){this.lost=true;this.missions.resetClock();this.event('lost',a);return}
      const gold=a.n===0,doubled=this.bonus>0;
      // A exigência de dobro também vale para o bônus da jogada.
      const marked=(doubled||!this.missions.requiresDouble)&&this.missions.marked(a.n,a);
      const earned=gold?0:(marked?300:100)*(doubled?2:1);
      const change=this.missions.advance(a,this,earned,doubled,marked);
      // A missão de pontos usa só o valor da bola. O extra entra uma vez
      // no placar, depois que a campanha confirma se a jogada foi válida.
      if(change.advanced){
        this.combo++;
        this.maxCombo=Math.max(this.maxCombo,this.combo);
      }else if(!gold)this.combo=0;
      change.basePoints=earned;
      change.comboBonus=change.advanced?limit(this.combo-2,0,3)*50:0;
      const points=earned+change.comboBonus;
      if(change.prize){this.cleared++;this.rewards+=change.prize}
      this.score+=points+change.prize;
      if(gold){this.bonus=3;this.goldCount++}
      else {
        this.count++;
        if(this.bonus && !--this.bonus)this.schedule(0,1.0);
        if(marked)this.goals++;
        this.replace(a.n);
      }
      if(!this.missions.completed&&!this.second&&this.count>=this.missions.tuning.black){
        this.second=true;this.schedule(8,1.85);change.second=true;
      }
      this.event(gold?'gold':'color',a,points,marked,change);
    }
    step(realdt){
      if(this.intermission||this.lost||this.missions.completed)return;
      // A mira continua em tempo real até durante a câmera lenta da bola 8.
      const diff=this.goal-this.x;
      this.x+=limit(diff*(1-Math.exp(-realdt*64)),-4800*realdt,4800*realdt);
      let danger=0;
      for(const b of this.balls){
        if(b.n!==8||b.vy<65||b.y<920)continue;
        const t=(B-r-b.y)/b.vy;
        let px=b.x+t*b.vx;
        if(px<L+r)px=2*(L+r)-px;
        if(px>R-r)px=2*(R-r)-px;
        danger=Math.max(danger,limit(1-t/.84,0,1)*limit(1.5-Math.abs(px-this.x)/200,0,1));
      }
      this.danger+=(danger-this.danger)*(1-Math.exp(-realdt*22));
      const pacing=this.missions.tuning;
      if(this.missions.tick(realdt))this.event('timeout');
      this.sm=1-pacing.assist*this.danger;
      const dt=realdt*this.sm;
      this.time+=dt;
      // A missão define a velocidade de partida. O ritmo dentro da rodada sobe com
      // os acertos, com transição suave e limite mesmo em partidas muito longas.
      const targetSpeed=Math.min(pacing.cap,pacing.speed+Math.min(44,this.time*.44)+this.count*3.2);
      this.speed+=limit(targetSpeed-this.speed,0,dt*8);
      for(let i=this.queue.length-1;i>=0;i--)if(this.queue[i].t<=this.time&&this.spawn(this.queue[i].n))this.queue.splice(i,1);
      const balls=this.balls;
      for(const a of balls){
        a.ox=a.x; a.oy=a.y; a.age+=dt; a.glare=Math.max(0,a.glare-dt*6);
        a.spin*=Math.exp(-1.15*dt);
        // Leve reposição de energia entre impactos para manter o fluxo do modo arcade.
        const s=Math.hypot(a.vx,a.vy);
        if(s<.1){a.vy=4;continue}
        const target=this.speed*(a.n===8?.96:1);
        const delta=target-s;
        const drive=Math.min(target*1.18,(Math.abs(delta)<target*.25?.34:1.21)*Math.abs(delta));
        const ns=limit(s+Math.sign(delta)*drive*dt,0,target*1.85);
        const f=ns/s;
        a.vx*=f;a.vy*=f;
        if(Math.abs(a.vy)<target*.26){
          a.stall+=dt;
          if(a.stall>1.1)a.vy+=(a.vy>=0?1:-1)*target*.55*dt;
        }else a.stall=0;
        a.x+=a.vx*dt; a.y+=a.vy*dt;
      }
      for(let pass=0;pass<2;pass++) {
        for(let i=0;i<balls.length;i++){
          const a=balls[i];if(a.gone)continue;
          for(let j=i+1;j<balls.length;j++){
            const b=balls[j];if(!b.gone)this.collide(a,b);
          }
        }
        for(const a of balls){
          if(a.gone)continue;
          this.bounds(a,true);
          if(this.intermission||this.lost||this.missions.completed)break;
        }
        if(this.intermission||this.lost||this.missions.completed)break;
      }
      for(let i=balls.length-1;i>=0;i--){
        const a=balls[i];if(a.gone){balls.splice(i,1);continue}
        const dx=a.x-a.ox,dy=a.y-a.oy;
        a.dist+=Math.hypot(dx,dy);
        // Integra a rotação da superfície no referencial da mesa.
        const ux=dy/(2*r),uy=-dx/(2*r),uz=a.spin*dt/(2*r);
        const q=a.q, x=q[0],y=q[1],z=q[2],w=q[3];
        q[0]+=ux*w+uy*z-uz*y; q[1]+=uy*w+uz*x-ux*z;
        q[2]+=uz*w+ux*y-uy*x; q[3]-=ux*x+uy*y+uz*z;
        const inv=1/Math.hypot(...q);
        for(let k=0;k<4;k++)q[k]*=inv;
      }
    }
  }
  return {Game,W,H,L,R,T,B,r,P,minX,maxX,limit,cor,nome,tone};
})();
if(typeof module!=='undefined')module.exports=Mesa;
