// The planters share the same small set of pigments. Decoration has its own
// seed so the placement of obstacles and pickups stays fixed.
export function gardenFinish(T,canvasTexture,variant){
 let seed=728292+variant;
 const r=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const material=(map,color=0xffffff,roughness=.89)=>new T.MeshStandardMaterial({color,map,roughness,envMapIntensity:.53});
 function bands(c,w,h,stops){
  const g=c.createLinearGradient(0,0,0,h);
  for(const [p,col] of stops)g.addColorStop(p,col);
  c.fillStyle=g;c.fillRect(0,0,w,h)
 }
 const clay=material(canvasTexture(512,128,(c,w,h)=>{
  bands(c,w,h,[[0,'#693722'],[.075,'#8b4128'],[.083,'#572d19'],[.15,'#ab502e'],[.26,'#bd6643'],[.7,'#ae5030'],[.92,'#994326'],[1,'#58291c']]);
  for(let i=0;i<8400;i++){
   c.fillStyle=i%4?'#ffdeaa2a':'#4113073c';
   c.fillRect(r()*w,r()*h,r()*2+.3,.35+r()*1.31)
  }
  for(let i=0;i<175;i++){
   c.fillStyle=i%2?'#fff0be11':'#642b151b';c.fillRect(r()*w,r()*h,r()*100,.52+r())
  }
  for(const j of [23,39,113]){
   c.fillStyle='#69241598';c.fillRect(0,j,w,2);c.fillStyle='#ffe2b19b';c.fillRect(0,j+2,w,1.5)
  }
  c.fillStyle='#f5c989b8';
  for(let x=0;x<w;x+=16){
   c.beginPath();c.moveTo(x+3,32);c.lineTo(x+8,28);c.lineTo(x+13,32);c.lineTo(x+8,36);c.fill()
  }
 }));
 const earth=material(canvasTexture(192,192,(c,w,h)=>{
  c.fillStyle='#40261a';c.fillRect(0,0,w,h);
  for(let i=0;i<4600;i++){
   let x=r()*w,y=r()*h,k=.35+Math.pow(r(),2)*3.2;
   c.fillStyle='#160e0c9d';c.fillRect(x,y+1,k*1.55,k);
   c.fillStyle=['#653d21','#865537','#361e14','#57321f','#75402b','#ac835b'][i%6];c.fillRect(x,y,k*1.5,k)
  }
  const edge=c.createRadialGradient(96,96,4,96,96,96);
  edge.addColorStop(0,'#170b0560');edge.addColorStop(.67,'#27110200');edge.addColorStop(1,'#180902d9');c.fillStyle=edge;c.fillRect(0,0,w,h)
 }));
 const foliage=material(canvasTexture(512,256,(c,w,h)=>{
  bands(c,w,h,[[0,'#fffce2'],[.38,'#a9b78e'],[.66,'#4a643d'],[1,'#293f26']]);
  for(let i=0;i<4600;i++){
   const x=r()*w,y=r()*h,d=1.4+4.7*r(),a=r()*Math.PI,t=Math.max(0,1-y/h);
   c.fillStyle='#0f201c58';c.beginPath();c.ellipse(x,y+2,d*.71,d*1.38,a,0,6.284);c.fill();
   c.fillStyle=['#cad695','#ffffdc','#93b77b','#739e65','#e8f5c3'][i%5];c.globalAlpha=.16+t*.64;
   c.beginPath();c.ellipse(x,y,d*.63,d*1.27,a,0,6.284);c.fill();c.globalAlpha=1
  }
 }),0xffffff,.96);
 const leafMap=canvasTexture(192,192,(c,w,h)=>{
  bands(c,w,h,[[0,'#fff6cc'],[.22,'#f0f6c8'],[.69,'#a5c68a'],[1,'#576942']]);
  for(const x of [48,144]){
   for(const sign of [-1,1]){
    for(let i=0;i<19;i++){
     const y=i*10+29;
     c.lineWidth=1.42;c.strokeStyle='#f5edaa59';c.beginPath();c.moveTo(x,y);
     c.quadraticCurveTo(x+sign*11,y-8,x+sign*35,y-36);c.stroke()
    }
    c.fillStyle=sign>0?'#315d2b2c':'#ecf99315';c.fillRect(x,0,sign*48,h)
   }
   c.fillStyle='#edff97a5';c.fillRect(x-1,0,2,h)
  }
 });
 const leaves=[0x799c48,0x51823c,0x9ebd59].map(c=>material(leafMap,c,.74));
 const blade=new T.SphereGeometry(1,12,5),pos=blade.attributes.position;
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
  pos.setXYZ(i,x*(1-.48*y*y)*(1-.18*y),y,.36*z+Math.abs(x)*.89+y*y*.51)
 }
 blade.computeVertexNormals();
 return {clay,earth,foliage,leaves,blade}
}
