// Anchor the centre to the available travel, so edge placements survive
// changes of address bar height, display cutouts and window dimensions.
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const span=(area,w,h)=>[area.right-area.left-w,area.bottom-area.top-h];
export function storeBox(box,area){
 const [dx,dy]=span(area,box.w,box.h);
 return {x:dx>0?clamp((box.x-box.w/2-area.left)/dx,0,1):.5,
  y:dy>0?clamp((box.y-box.h/2-area.top)/dy,0,1):.5,k:box.k}
}
export function atScale(base,area,k,x=base.x,y=base.y){
 const w=base.w*k/100,h=base.h*k/100;
 return {k,w,h,x:clamp(x,area.left+w/2,area.right-w/2),y:clamp(y,area.top+h/2,area.bottom-h/2)}
}
export function loadBox(base,area,value){
 const k=clamp(value?.k||100,base.min,base.max);
 const rect=atScale(base,area,k);
 if(!value)return rect;
 const [dx,dy]=span(area,rect.w,rect.h);
 rect.x=area.left+rect.w/2+clamp(value.x,0,1)*dx;
 rect.y=area.top+rect.h/2+clamp(value.y,0,1)*dy;
 return rect
}
export function overlaps(a,b,pad=3){
 return Math.abs(a.x-b.x)<(a.w+b.w)/2+pad-.01&&Math.abs(a.y-b.y)<(a.h+b.h)/2+pad-.01
}
// The closest free centre lies on an edge of another control's clearance
// rectangle, at an intersection of two edges, or at the requested point.
export function settle(base,area,goal,occupied,padding=3){
 for(let k=goal.k;k>=base.min;k=Math.max(base.min,k-5)){
  const r=atScale(base,area,k,goal.x,goal.y);
  const clear=p=>!occupied.some(o=>overlaps(p,o,padding));
  if(clear(r))return r;
  const xs=[r.x],ys=[r.y];
  for(const p of occupied){
   const dx=(p.w+r.w)/2+padding,dy=(p.h+r.h)/2+padding;
   xs.push(p.x-dx,p.x+dx);ys.push(p.y-dy,p.y+dy)
  }
  let dist=Infinity,nearest=null;
  for(const x of xs)for(const y of ys){
   if(x-r.w/2<area.left-.01||x+r.w/2>area.right+.01||y-r.h/2<area.top-.01||y+r.h/2>area.bottom+.01)continue;
   const d=(x-goal.x)**2+(y-goal.y)**2;
   if(d<dist&&clear({...r,x,y})){nearest={...r,x,y};dist=d}
  }
  if(nearest)return nearest;
  if(k===base.min)break
 }
 return null
}
export function arrange(bases,area,layout,obstacles,cap=170){
 // Keep all other controls in their natural responsive positions until
 // explicitly moved. The pause button is always given a usable location.
 const output={},taken=[...obstacles];
 const score=p=>p.id==='pause'?-1:layout[p.id]?1:0;
 const order=[...bases].sort((a,b)=>score(a)-score(b)||b.w*b.h-a.w*a.h);
 for(const item of order){
  const requested=loadBox({...item,max:Math.min(item.max,cap)},area,layout[item.id]);
  let box=settle(item,area,requested,taken);
  if(!box&&cap>100)return arrange(bases,area,layout,obstacles,cap-10);
  box=box||settle(item,area,requested,Object.values(output),1)||loadBox(item,area,null);
  output[item.id]=box;taken.push(box)
 }
 return output
}
