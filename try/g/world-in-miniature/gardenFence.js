// Four sawn boards share one atlas. Grain bends around the heart of each knot.
export function gardenFence({T,canvasTexture,box,mesh,group,variant=0,timber,scene,mat,extension=0}){
 let seed=23758+variant;
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const atlas=canvasTexture(384,384,(c,w,h)=>{
  for(let j=0;j<4;j++){
   c.save();c.translate(j*96,0);c.beginPath();c.rect(0,0,96,h);c.clip();
   c.fillStyle=['#fde3c7','#e8c5a7','#ffefdc','#f8d3aa'][j];c.fillRect(0,0,96,h);
   const knotX=20+rnd()*56,knotY=94+rnd()*151;
   for(let i=0;i<127;i++){
    const x=rnd()*96,start=rnd()*420-120,phase=rnd()*6.28;
    c.strokeStyle=rnd()<.63?'#58270824':'#fffada4b';
    c.lineWidth=.4+1.9*rnd();c.beginPath();
    for(let y=start;y<start+162;y+=3){
     const warp=(x>knotX?1:-1)*10*Math.exp(-(((x-knotX)/19)**2+((y-knotY)/25)**2));
     c.lineTo(x+warp+1.27*Math.sin(y*.039+j)+.76*Math.cos(y*.08+phase),y)
    }
    c.stroke()
   }
   for(let r=10;r>=2;r-=2){
    c.beginPath();c.ellipse(knotX,knotY,r*.76,r*1.57,.09,0,6.284);
    c.strokeStyle='#602c1160';c.fillStyle='#7d432322';c.fill();c.stroke()
   }
   const stain=c.createLinearGradient(0,0,0,h);
   stain.addColorStop(0,'#ffecba7a');stain.addColorStop(.19,'#ffc89309');
   stain.addColorStop(.7,'#46220908');stain.addColorStop(1,'#191803b4');
   c.fillStyle=stain;c.fillRect(0,0,96,h);
   for(let x of [17,79])for(let y of [136,316]){
    for(let [r,dy,col] of [[3.9,1,'#693a248f'],[3,0,'#62544b'],[1.8,-.7,'#dcc7a1']]){
     c.beginPath();c.arc(x,y+dy,r,0,6.284);c.fillStyle=col;c.fill()
    }
   }
   c.restore()
  }
 });
 const wood=new T.MeshStandardMaterial({map:atlas,color:timber,roughness:.86});
 const board=(side,pattern)=>{
  const shape=new T.Shape();
  shape.moveTo(-1.88,0);shape.lineTo(1.88,0);shape.lineTo(1.88,16.96);
  if(!side)shape.lineTo(0,19.63);
  shape.lineTo(-1.88,16.96);shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth:.48,bevelSegments:1,bevelSize:.07,bevelThickness:.07,curveSegments:1});
  g.translate(0,0,-.24);
  const {position:p,uv}=g.attributes;
  for(let i=0;i<p.count;i++){
   const u=(p.getX(i)+1.95)/3.9;
   uv.setXY(i,(pattern+.042+.916*u)/4,p.getY(i)/19.7)
  }
  return g
 };
 // Keep the fasteners lined up with the two support rails even where the
 // slats settle at slightly different heights.
 const rail=mat([0x926339,0xb88964,0x793e29][variant],.91);
 for(const side of [false,true]){
  const boards=[0,1,2,3].map(index=>board(side,index));
  for(const sign of [-1,1]){
   let previous=-1;
   for(let t=side?-42:-70;t<(side?45:71+extension);t+=side?4.5:4.2){
    let j=Math.floor(rnd()*4);if(j===previous)j=(j+1)%4;
    previous=j;
    const o=mesh(boards[j],wood,side?(sign===1?71+extension:-71):t,-.04,side?t:47*sign,scene);
    o.rotation.y=(side?Math.PI*.5:0)+(rnd()<.5?Math.PI:0)+(.5-rnd())*.054;
    o.scale.set(side?4.2/3.9:1,.989+rnd()*.022,side?.65/.62:1)
   }
   if(!side)for(const y of [3.5,12.8])box(145+extension,1.15,.71,rail,extension/2,y,47*sign+.44,scene)
  }
 }
}
