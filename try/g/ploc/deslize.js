'use strict';
// O gesto decide o destino. A interpolação só controla o que aparece na tela.
const Deslize=(()=>{
  const engage=.34,release=.25;
  function start(game,x,y,e,box,guide,forging){
    const w=box.width/7,h=box.height/9;
    const slop=e.pointerType==='touch'?Math.min(8,.15*Math.min(w,h)):3;
    return {x,y,a:game.at(x,y),pointer:e.pointerId,px:e.clientX,py:e.clientY,w,h,box,guide,forging,
      slop,inside:true,moved:false,axis:null,paths:[],path:null,valid:false,
      shiftX:0,shiftY:0,lift:0};
  }

  // O centro da peça de destino resolve um gesto curto iniciado perto
  // da divisão entre duas casas. A zona de dúvida preserva os toques.
  function landed(g,e,ax,ay){
    const u=(e.clientX-g.box.left)/g.w-g.x-.5;
    const v=8.5-g.y-(e.clientY-g.box.top)/g.h;
    function reaches(along,across,delta,drift){
      return Math.abs(across)<=.42&&Math.abs(along)>=.60&&Math.abs(along)<1.5&&
        Math.sign(along)*delta>=Math.max(.20,Math.abs(drift)*.7);
    }
    if(reaches(u,v,ax,ay))return 'x';
    if(reaches(v,u,ay,ax))return 'y';
    return null;
  }

  // O dedo pode passar pela última casa e acabar sobre a moldura.
  // Só a borda do destino aceita essa folga, nunca uma casa vazia.
  function nearEdge(g,e,dx,dy,tx,ty){
    const {box,w,h}=g;
    const extraX=Math.max(0,box.left-e.clientX,e.clientX-box.right)/w;
    const extraY=Math.max(0,box.top-e.clientY,e.clientY-box.bottom)/h;
    if(e.clientX<box.left&&tx!==0||e.clientX>=box.right&&tx!==6)return false;
    if(e.clientY<box.top&&ty!==8||e.clientY>=box.bottom&&ty!==0)return false;
    return extraX<=(dx?1.05:.32)&&extraY<=(dy?1.05:.32);
  }

  function track(g,e,game){
    const {box,x,y}=g;
    g.inside=e.clientX>=box.left&&e.clientX<box.right&&e.clientY>=box.top&&e.clientY<box.bottom;
    const px=e.clientX-g.px,py=g.py-e.clientY;
    if(!g.moved&&Math.hypot(px,py)<=g.slop)return;
    g.moved=true;
    if(g.forging)return;
    const ax=px/g.w,ay=py/g.h,h=Math.abs(ax),v=Math.abs(ay);
    // Uma diagonal ambígua espera. Depois de escolher um eixo, pequenas
    // oscilações não trocam o vizinho. Voltar ao centro libera a direção.
    const destination=g.inside&&landed(g,e,ax,ay);
    if(destination)g.axis=destination;
    else if(Math.max(h,v)<.18)g.axis=null;
    else if(g.axis==='x'&&v>1.48*h)g.axis='y';
    else if(g.axis==='y'&&h>1.48*v)g.axis='x';
    else if(!g.axis&&Math.max(h,v)>=.23){
      if(h>1.28*v)g.axis='x';
      if(v>1.28*h)g.axis='y';
    }
    const dx=g.axis==='x'?Math.sign(ax):0,dy=g.axis==='y'?Math.sign(ay):0;
    const dist=dx?h:dy?v:Math.max(h,v);
    const tx=x+dx,ty=y+dy;
    let path=null;
    if(dx||dy){
      path=g.paths.find(p=>p.dx===dx&&p.dy===dy);
      if(!path){
        const b=game.at(tx,ty);
        const allowed=!g.guide||g.guide.ids.includes(g.a.id)&&g.guide.ids.includes(b?.id);
        const match=b&&allowed?game.previewSwap(x,y,tx,ty):null;
        path={dx,dy,b,match,q:0};
        g.paths.push(path);
      }
    }
    const threshold=g.valid&&path===g.path ? release : engage;
    const reachable=!!path?.match&&(g.inside||nearEdge(g,e,dx,dy,tx,ty));
    g.attempt=!!path&&(!!destination||dist>=engage);
    g.valid=reachable&&(!!destination||dist>=threshold);
    g.path=path;g.tx=tx;g.ty=ty;
    // Movimento livre no meio da casa, com resistência suave no fim.
    // Uma troca bloqueada só desloca a própria peça um pouco.
    const travel=Math.max(0,(dist-.06)/.94);
    const reach=travel<=.8?travel:.8+.18*Math.tanh((travel-.8)/.18);
    g.target=reachable?reach:0;
    const nudge=(g.target||!g.inside)?0:.19*Math.tanh(travel/.19);
    g.nudgeX=nudge*(g.axis?dx:ax/(dist||1));
    g.nudgeY=nudge*(g.axis?dy:ay/(dist||1));
  }

  // Filtro em milissegundos para a mesma resposta a 60, 90 e 120 Hz.
  // Cada vizinho volta ao próprio lugar se o dedo mudar de direção.
  function follow(g,t,reduced){
    const dt=g.last==null?12:Math.max(0,Math.min(34,t-g.last));
    const f=reduced?1:1-Math.exp(-dt/12);
    g.last=t;
    for(const path of g.paths){
      const target=path===g.path?g.target:0;
      path.q+=(target-path.q)*f;
      if(path.q<.001&&!target)path.q=0;
    }
    g.shiftX+=(g.nudgeX-g.shiftX)*f;
    g.shiftY+=(g.nudgeY-g.shiftY)*f;
    g.lift+=(1-g.lift)*(reduced?1:1-Math.exp(-dt/42));
  }

  // Conserva as posições do último quadro desenhado, inclusive quando
  // o jogador solta o dedo antes do primeiro quadro do arraste.
  function layout(g,swap,u,reduced){
    const {x,y,a}=swap||g,remaining=1-u;
    const lift=(g?.lift||0)*remaining;
    let ox=(g?.shiftX||0)*remaining,oy=(g?.shiftY||0)*remaining;
    const under=[],ids=new Set([a.id]);
    function pair(b,dx,dy,q){
      const arc=Math.sin(Math.PI*q);
      ox+=dx*q-dy*arc*.035;oy+=dy*q+dx*arc*.035;
      const bend=arc*(reduced?.14:.28);
      under.push({p:b,x:x+dx*(1-q)+dy*bend,y:y+dy*(1-q)-dx*bend,size:100-16*arc});
      ids.add(b.id);
    }
    for(const p of g?.paths||[]){
      if(p.q&&p.b!==swap?.b)pair(p.b,p.dx,p.dy,p.q*remaining);
    }
    if(swap)pair(swap.b,swap.tx-x,swap.ty-y,(g?.path?.q||0)*remaining+u);
    const top={p:a,x:x+ox,y:y+oy,size:100+(reduced?0:6*lift),lift};
    return {top,under,ids};
  }
  // Dois toques onde nenhum dos dois já tem ação própria. Grupos,
  // coroas e Mauzões continuam respondendo imediatamente ao primeiro toque.
  function tapTargets(game,x,y){
    const isolated=(u,v)=>{
      const p=game.at(u,v);
      return p&&!p.big&&p.k!==5&&game.find(u,v).items.length===1;
    };
    if(!isolated(x,y))return [];
    return [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]
      .filter(([u,v])=>isolated(u,v)&&game.canSwap(x,y,u,v))
      .map(([x,y])=>({x,y,p:game.at(x,y)}));
  }
  return {start,track,follow,layout,tapTargets};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Deslize;
