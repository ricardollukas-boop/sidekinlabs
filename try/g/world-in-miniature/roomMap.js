import {jumpSpecs} from './leaps.js';
// The floor plan and the collision objects use the very same coordinates.
export const tables=[[-5,0,30,14],[-16,-4,14,18],[-4,-3,15,15]];
export const beds=[0,-24,24];
export const toys=[[-13,7,1.04],[15,-.7,.64],[-18,-3,.74]];
export const basins=[[0,1,14,9.5],[-11,0,11.3,9],[11,-3.4,8.4,6]];
export const towels=[[23,10],[5,-12],[-26,2]];
export const trays=[[-21,9],[22,-7],[-2,10]];

export function floorPlan(ctx,route,x,z,sx,sz,opacity=1){
 if(route.heights){
  ctx.save();ctx.translate(x,z);ctx.scale(sx,sz);ctx.globalAlpha=opacity;
  for(const [l,a,w,h,fill,edge] of [[-134,-56,82,112,'#644437','#e4ab67'],[-22,-20,44,58,'#184b52','#5cc6be'],[67,-55,70,110,'#32495e','#9bcbe5']]){
   ctx.fillStyle=fill;ctx.fillRect(l,a,w,h);ctx.strokeStyle=edge;ctx.lineWidth=1.1;ctx.strokeRect(l,a,w,h);
   ctx.fillStyle='#ffffff11';for(let j=0;j<5;j++)ctx.fillRect(l+w*j/5,a,1,h)
  }
  ctx.fillStyle='#45a499';ctx.fillRect(-22,-20,44,5);
  ctx.fillStyle='#d4e9ed';ctx.fillRect(79,50,41,2.8);
  ctx.restore();return
 }
 if(route.house){
  ctx.save();ctx.translate(x,z);ctx.scale(sx,sz);ctx.globalAlpha=opacity;
  for(const side of [-1,1]){
   const left=side===-1?-96:14;
   ctx.fillStyle=side===-1?'#56463d':'#234154';ctx.fillRect(left,-48,82,96);
   ctx.strokeStyle=side===-1?'#b18b65':'#4d889e';ctx.lineWidth=.9;ctx.strokeRect(left,-48,82,96);
   ctx.fillStyle='#ffffff0c';
   for(let i=0;i<6;i++)ctx.fillRect(left,-46+16*i,82,7)
  }
  ctx.fillStyle='#7d6958';ctx.fillRect(route.underX-9,route.underZ-6,18,12);
  ctx.restore();return
 }
 if(!route.room)return;
 const v=route.variant;
 ctx.save();ctx.translate(x,z);ctx.scale(sx,sz);ctx.globalAlpha=opacity;
 function pad(x,z,w,h,color,r=1.2){
  ctx.fillStyle=color;ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(x-w/2,z-h/2,w,h,r);
  else ctx.rect(x-w/2,z-h/2,w,h);
  ctx.fill()
 }
 function spot(x,z,r,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,z,r,0,Math.PI*2);ctx.fill()
 }
 if(route.env==='living'){
  const [a,b,w,h]=tables[v];
  pad(a,b,w,h,'#b16e41',v===2?8:1.5);
  pad(a,b,w-1.2,h-1.2,'#d79a61',v===2?8:1.3);
  pad(a-w*.21,b,w*.3,h*.5,'#fff3ce');pad(a-w*.21,b-.6,w*.3,h*.5,'#225d70');
  pad(a+w*.2,b,3.5,9,'#202231');spot(a+w*.2,b+1,1.04,'#ece4bb');spot(a+w*.2,b-2,.72,'#ee5545');
  if(v!==1){const xx=v?36.9:22,zz=v?-5:6;spot(xx,zz,4.05,'#f7564f');spot(xx,zz,3,'#ffd885')}
 }else if(route.env==='bedroom'){
  const ax=beds[v],[a,b]=toys[v];
  pad(ax,-40,27,39,'#bb7e60');pad(ax,-40,25,37,'#423578');
  pad(ax,-23,25,2.4,'#ffacdc');
  for(let j=-1;j<=1;j++)spot(ax+j*7.2,-27,.9,'#ffc74b');
  if(v===0){
   for(const side of [-1,1])spot(a+side*3.3,b-2.8,1.9,'#efa758');
   spot(a,b,4.3,'#b9754a');spot(a,b+1.7,2,'#ffe0a5');spot(a,b+.8,.87,'#442839');
   for(const side of [-1,1])spot(a+side*2,b-1.1,.5,'#311922')
  }else if(v===1){
   pad(a,b,12,4.3,'#ffc049');for(const s of [-1,1]){spot(a+s*5,b,3.3,'#ce4869');spot(a+s*5,b,1.85,'#f87b83')}
  }else{
   pad(a,b+2,9,4.4,'#d94962');pad(a,b,5.3,10,'#e7f5fa',3);spot(a,b-1,1.6,'#469acb');pad(a,b+5.5,2.4,2.2,'#ffb246')
  }
 }else{
  const [a,b,w,d]=basins[v],[tx,tz]=towels[v],[ax,az]=trays[v];
  pad(a,b,w*2,d*2,'#cfe7eb',d);pad(a,b,w*2-3.9,d*2-3.8,'#218bae',d);
  pad(a,b-d,8.4,2,'#93abb9');pad(a,b-d+2,2,6,'#e7f9ff');
  spot(a-2,b+1.3,2.8,'#ffcc38');spot(a-.55,b-.28,1.75,'#ffda46');spot(a+1.21,b,.75,'#ff8d32');
  pad(tx,tz,9,7,'#4cafbe');pad(tx,tz+1.8,9,3.3,'#ffa1ac');
  pad(ax,az,7,4.8,'#f9f2dd');pad(ax,az,5,3,'#ee7861')
 }
 ctx.restore()
}

// Draw over the lane but under the moving cars. Amber treads point
// downstairs; two green rails lead back towards the start.
export function bridges(ctx,t,x,z,sx,sz,opacity=1){
 ctx.save();ctx.translate(x,z);ctx.scale(sx,sz);ctx.globalAlpha=opacity;
 if(t.heights){
  ctx.lineJoin='round';ctx.lineCap='round';
  function arrow(x,h,d,r,color,width){
   ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;
   ctx.moveTo(x-d,h-r);ctx.lineTo(x+d,h);ctx.lineTo(x-d,h+r);ctx.stroke()
  }
  for(const {x,end,z,id} of jumpSpecs(t)){
   // Erase the solid line laid down by both the card and the HUD.
   ctx.clearRect(x,z-5.1,end-x,10.2);
   const start=id?22:-63;
   ctx.fillStyle='#13394b';ctx.fillRect(start,z-4.7,x-start,9.4);
   for(let i=start+4;i<x-1;i+=7)arrow(i,z,1.5,2.62,'#81fff4',1.82);
   ctx.fillStyle='#ffc04c';ctx.fillRect(x-1.25,z-4.7,1.25,9.4);
   for(let j=0;j<3;j++){
    const center=x+(end-x)*(j+.5)/3;
    arrow(center,z,1.97,2.68,'#2e2230',3.8);
    arrow(center,z,1.97,2.68,'#ffc743',2.31)
   }
   ctx.fillStyle='#fe792d';ctx.fillRect(end,z-4.7,7.3,9.4);
   ctx.beginPath();ctx.arc(end+3.65,z,2.41,0,Math.PI*2);
   ctx.strokeStyle='#fff8da';ctx.lineWidth=1.47;ctx.stroke()
  }
  // A continuous blue span marks the return over the chair.
  ctx.fillStyle='#283444';ctx.fillRect(-52,-43.7,119,9.4);
  ctx.fillStyle='#91cfe4';ctx.fillRect(-52,-43.7,119,1.6);ctx.fillRect(-52,-35.9,119,1.6);
  for(let i=-47;i<65;i+=11)arrow(i,-39,-1.5,2.5,'#91cfe4',1.42);
  ctx.restore();return
 }
 ctx.fillStyle='#3d302a';ctx.fillRect(-14,t.down-4.9,28,9.8);
 for(let j=0;j<7;j++){
  ctx.fillStyle=j%2?'#ffc862':'#ffe199';ctx.fillRect(-14+4*j,t.down-4.6,2.8,9.2)
 }
 ctx.fillStyle='#204b44';ctx.fillRect(-14,t.up-4.9,28,9.8);
 ctx.fillStyle='#b1ee6c';
 for(const offset of [-4.8,3.1])ctx.fillRect(-14,t.up+offset,28,1.7);
 for(const side of [-1,1])for(const k of [-7.25,3]){
  const y=side===1?t.down:t.up;
  ctx.strokeStyle=side===1?'#4a2819':'#c5f980';ctx.lineWidth=1.45;
  ctx.beginPath();ctx.moveTo(k-side*1.4,y-2.6);ctx.lineTo(k+side*1.72,y);ctx.lineTo(k-side*1.4,y+2.6);ctx.stroke()
 }
 ctx.restore()
}
