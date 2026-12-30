// Pigment and wear use an independent seed. The race's random stream
// places obstacles and rewards, and must not depend on texture resolution.
function finishKit({T,canvasTexture,config}){
 let seed=8819+config.variant*293;
 const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function stroke(c,color,size,points){
  c.strokeStyle=color;c.lineWidth=size;c.beginPath();
  for(const [x,y] of points)c.lineTo(x,y);
  c.stroke()
 }
 const coatings=new Map();
 function coat(map,color,roughness,bumpScale){
  const key=map.uuid+':'+color;
  if(!coatings.has(key))coatings.set(key,new T.MeshStandardMaterial({color,map,bumpMap:map,bumpScale,roughness,envMapIntensity:.68}));
  return coatings.get(key)
 }
 // A shared light and dark grain also reads as relief under the key light.
 function pores(size,count,spread){
  return canvasTexture(size,size,(c,w,h)=>{
   c.fillStyle='#f7f5ec';c.fillRect(0,0,w,h);
   for(let i=0;i<count;i++){
    const x=w*r(),y=h*r(),d=.4+r()**3*spread;
    c.fillStyle='#94704d72';c.fillRect(x,y,d,d*.9);
    c.fillStyle='#ffffffdd';c.fillRect(x,y+d*.85,d,.6)
   }
  })
 }
 return {r,stroke,coat,pores}
}

export function kitchenFinish(e){
 const {T,canvasTexture}=e,{r,stroke,coat,pores}=finishKit(e);
 function marble(c,w,h){
  c.save();
  // Feathered mineral bands and thin, branching quartz seams.
  for(let i=0;i<16;i++){
   const a=r()*h,slope=(r()-.5)*.86,phase=r()*9;
   const seam=[],twig=[];
   for(let x=-16;x<w+20;x+=7){
    const y=a+slope*x+23*Math.sin(x*.012+phase)+7*Math.cos(x*.047)+4*r();
    seam.push([x,y]);twig.push([x,y+19*Math.sin(x*.02+phase)-1.3*r()])
   }
   stroke(c,'#9b7f5b0b',27,seam);stroke(c,'#fffff21f',10,seam);
   stroke(c,'#72503732',1.6,seam);stroke(c,'#ffffff3d',1.3,twig);
   stroke(c,'#ffffff87',1.8,seam.map(([x,y])=>[x,y+2]));
  }
  for(let i=0;i<9800;i++){
   c.fillStyle=i%3?'#9a67402a':'#fffcdb75';c.fillRect(r()*w,r()*h,.5+1.7*r(),.9+r())
  }
  for(let i=0;i<12;i++){
   c.strokeStyle='#853d201f';c.lineWidth=2+r()*2;
   c.beginPath();c.arc(r()*w,r()*h,26+r()*9,0,r()*5+1);c.stroke()
  }
  c.restore()
 }
 const grain=pores(160,4200,3.3);
 const citrus=canvasTexture(256,128,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);
  for(const [p,s] of [[0,'#977838'],[.11,'#eec958'],[.3,'#fff8bf'],[.61,'#fffbe2'],[.93,'#efd784'],[1,'#996f36']])g.addColorStop(p,s);
  c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<3100;i++){
   const x=r()*w,y=r()*h;
   c.fillStyle='#a455193b';c.fillRect(x,y,.75+r(),1.2);
   c.fillStyle='#ffffffa6';c.fillRect(x,y+1.2,1,.71)
  }
 });
 const timber=canvasTexture(256,256,(c,w,h)=>{
  c.fillStyle='#e3b981';c.fillRect(0,0,w,h);
  for(let i=0;i<223;i++){
   const x=r()*w,wave=r()*3;
   const line=[];
   for(let y=0;y<=h;y+=8)line.push([x+wave*Math.sin(.039*y+x*.045)+1.6*Math.cos(.061*y),y]);
   stroke(c,i%4?'#764a232e':'#ffedbf56',.35+r()*1.15,line)
  }
  for(const y of [7,15,h-20,h-12]){
   c.fillStyle='#613619';c.fillRect(0,y,w,4);c.fillStyle='#ffdd95';c.fillRect(0,y+4,w,1.7)
  }
 });
 return {random:r,marble,fruit:color=>coat(citrus,color,.44,.084),pastry:color=>coat(grain,color,.83,.125),
  pin:coat(timber,0xfff4de,.51,.034),grip:coat(timber,0xab764b,.54,.04)}
}

export function garageFinish(e){
 const {T,canvasTexture}=e,{r,stroke,coat}=finishKit(e);
 function concrete(map){
  const c=map.image?.getContext?.('2d');if(!c)return;
  const {width:w,height:h}=map.image;
  c.save();
  for(let i=0;i<115;i++){
   const x=w*r(),y=h*r(),size=10+r()**2*84;
   const g=c.createRadialGradient(x,y,0,x,y,size);
   g.addColorStop(0,i%2?'#1d212228':'#f7e2b320');g.addColorStop(1,'#5a595900');
   c.fillStyle=g;c.fillRect(x-size,y-size,size*2,size*2)
  }
  for(let j=0;j<2;j++){
   for(let i=0;i<4;i++){
    const y=(i+.5)*h/4;
    c.fillStyle='#3639343b';c.fillRect(0,y-2,w,5);
    c.fillStyle='#25293299';c.fillRect(0,y,w,1.7);
    c.fillStyle='#fff6cb59';c.fillRect(0,y+2,w,.94);
    for(let k=0;k<140;k++){
     c.fillStyle=k%3?'#36333032':'#ffe1b051';
     c.fillRect(r()*w,y-3+6*r(),5*r(),2*r())
    }
    for(let k=0;k<3;k++){
     let x=w*r(),z=y;const cracks=[[x,z]];
     for(let n=0;n<10;n++)cracks.push([x+=9*r()-3,z+=r()*8]);
     stroke(c,'#ffe7b33a',2.1,cracks);stroke(c,'#28262584',1.1,cracks)
    }
   }
   c.translate(w,0);c.rotate(Math.PI*.5)
  }
  c.restore();map.needsUpdate=true
 }
 const rubber=canvasTexture(512,192,(c,w,h)=>{
  c.fillStyle='#15191e';c.fillRect(0,0,w,h);
  for(let i=0;i<2;i++){
   c.save();if(i){c.translate(w,h);c.rotate(Math.PI)}
   c.fillStyle='#30343b';c.fillRect(0,29,w,45);
   for(const y of [32,36,58,66,71]){
    c.fillStyle='#141820';c.fillRect(0,y,w,2.5);c.fillStyle='#60666a';c.fillRect(0,y+2.3,w,.85)
   }
   for(let x=-16;x<w;x+=16){
    for(let k=0;k<2;k++){
     const dx=x+k*5,dy=1+k*14;
     c.fillStyle='#3d4145';c.beginPath();c.moveTo(dx,dy);c.lineTo(dx+12,dy);c.lineTo(dx+17,dy+12);c.lineTo(dx+5,dy+12);c.fill();
     stroke(c,'#74767a',1.2,[[dx+1,dy+1],[dx+11,dy+1],[dx+16,dy+12]])
    }
    c.fillStyle='#7c7d7e';c.fillRect(x,62,3,2)
   }
   c.font='italic 900 17px sans-serif';c.textAlign='center';c.fillStyle='#ede1b9';
   for(let x=64;x<w;x+=128)c.fillText(x%256===64?'GIRO':'R  •  17',x,54);
   for(let x=4;x<w;x+=128){
    c.fillStyle='#eaa635';c.fillRect(x,44,11,6);c.fillStyle='#dc6652';c.fillRect(x+13,44,5,6)
   }
   c.restore()
  }
 });
 // Through-hole and chamfered bore, with a flat hexagonal wrench surface.
 function nutGeometry(){
  const s=new T.Shape(),bore=new T.Path();
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3;
   s[i?'lineTo':'moveTo'](.93*Math.sin(a),.93*Math.cos(a))
  }
  s.closePath();bore.absarc(0,0,.485,0,Math.PI*2,false);s.holes.push(bore);
  const g=new T.ExtrudeGeometry(s,{steps:1,depth:.82,bevelThickness:.09,bevelSize:.06,bevelSegments:1,curveSegments:6});
  return g.translate(0,0,-.41).rotateX(-Math.PI/2)
 }
 // Floor pieces need only a hexagonal shaft, shoulder, lip and dark bore.
 // The underside rests against the concrete and is never visible.
 const xyz=[];
 for(let i=0;i<6;i++){
  const at=(j,r,y)=>[r*Math.sin(j*Math.PI/3),y,r*Math.cos(j*Math.PI/3)];
  const profile=[[1,-.5],[1,.32],[.86,.5],[.48,.5],[.48,-.5]];
  for(let k=1;k<profile.length;k++){
   const a=at(i,...profile[k-1]),b=at(i+1,...profile[k-1]);
   const c=at(i,...profile[k]),d=at(i+1,...profile[k]);
   xyz.push(...a,...b,...c,...b,...d,...c)
  }
 }
 const fastener=new T.BufferGeometry();
 fastener.setAttribute('position',new T.Float32BufferAttribute(xyz,3));fastener.computeVertexNormals();
 return {random:r,concrete,fastener,tread:coat(rubber,0xffffff,.86,.21),nut:nutGeometry()}
}
