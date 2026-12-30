'use strict';
// Inputs: dog (center x, TOP y), bubble (full w/h including the pointer).
// Output: center x and BOTTOM y of each visible bubble, in caller priority order.
function fitWishes(view,bodies,requests){
 const placed=[];
 if(!requests.length||!bodies.length)return placed;
 const blocks=bodies.map(d=>({l:d.x-d.w/2,r:d.x+d.w/2,t:d.y,b:d.y+d.h}));
 const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
 const xs=[],ys=[],near=[];
 for(const q of requests){
  const dog=bodies.find(d=>d.id===q.id),w=q.w/2,h=q.h;
  if(!dog||!(w>0&&h>0)||placed.some(b=>b.id===q.id))continue;
  // Reserve extra space on entry so threshold crossings don't flicker.
  const prev=q.previous,gap=prev?2:4;
  const side=Math.min(32,dog.w*.47,w*1.16);
  const left=Math.max(view.left+w+1,dog.x-side);
  const right=Math.min(view.right-w-1,dog.x+side);
  const top=Math.max(view.top+h+1,dog.y-3-Math.min(12,dog.h*.25));
  const bottom=Math.min(view.bottom-1,dog.y-2);
  if(!(left<=right&&top<=bottom))continue;
  const anchor=dog.x,tip=dog.y-3;
  // Slight inertia close to a seam. A teleport or resize forgets the old slot.
  const smooth=prev&&Math.abs(prev.x-anchor)<side+5&&Math.abs(prev.y-tip)<16;
  const x0=clamp(smooth?anchor*.6+prev.x*.4:anchor,left,right);
  const y0=clamp(smooth?tip*.8+prev.y*.2:tip,top,bottom);
  xs.length=ys.length=near.length=0;
  xs.push(x0);ys.push(y0);
  // Minkowski expansion turns a rectangle test into a point test. The closest
  // free point must be on a projected edge, a corner or the desired tip itself.
  for(let j=0;j<blocks.length;j++){
   const o=blocks[j];
   if(bodies[j]===dog)continue;
   const l=o.l-w-gap,r=o.r+w+gap,t=o.t-gap,b=o.b+h+gap;
   if(l>=right||r<=left||t>=bottom||b<=top)continue;
   near.push(l,r,t,b);
   if(l>=left)xs.push(l);
   if(r<=right)xs.push(r);
   if(t>=top)ys.push(t);
   if(b<=bottom)ys.push(b)
  }
  let best=Infinity,x,y;
  choose:for(const cy of ys){
   test:for(const cx of xs){
    const score=(cx-x0)**2+1.6*(cy-y0)**2;
    if(score>=best)continue;
    for(let i=0;i<near.length;i+=4){
     if(cx>near[i]&&cx<near[i+1]&&cy>near[i+2]&&cy<near[i+3])continue test
    }
    best=score;x=cx;y=cy;
    if(score===0)break choose
   }
  }
  if(best===Infinity)continue;
  placed.push({id:q.id,x,y});
  blocks.push({l:x-w,r:x+w,t:y-h,b:y})
 }
 return placed
}
