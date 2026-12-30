// The short growth between the course stones and the taller, wind-blown lawn.
// Two indexed meshes for the entire circuit, including contact shade.
export function gardenVerge({T,scene,track,LEN,W,cut,sample,variant=0}){
 let seed=426113+variant*2902;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const tau=Math.PI*2,{sin,cos}=Math;
 const palette=[
  [0x223e19,0x61952d,0x91b339,0xc8da61,0xf2e993,0xfffae6,0xbcecf7],
  [0x22492a,0x489344,0x7abc4c,0xafda72,0xe6f794,0xff9ec4,0xffdfec],
  [0x343f1c,0x748328,0xa6a534,0xe0c455,0xffe291,0xff9347,0xffdc69]
 ][variant].map(hex=>new T.Color(hex));
 const gold=new T.Color(0xffad1b);
 const pos=[],color=[],index=[],shade=[],tint=[],fan=[];
 function vertex(x,y,z,col,k=1){
  color.push(Math.round(col.r*k*255),Math.round(col.g*k*255),Math.round(col.b*k*255));
  return pos.push(x,y,z)/3-1
 }
 function shadow(x,z,r){
  const i=shade.push(x,-.006,z)/3-1;
  tint.push(255,255,255,97);
  for(let j=0;j<7;j++){
   const a=tau*j/7;
   shade.push(x+cos(a)*r,-.006,z+sin(a)*r*.88);
   tint.push(255,255,255,0);
   fan.push(i,i+1+(j+1)%7,i+1+j)
  }
 }
 // Folded rosette leaves. Each leaf has a pale raised midrib and a shaded lip.
 function leaf(x,z,a,r,h){
  const u=cos(a)*r,v=sin(a)*r,w=.23+random()*.13;
  const base=vertex(x,-.02,z,palette[0]);
  vertex(x+u*.55+v*w,h*.76,z+v*.55-u*w,palette[1]);
  vertex(x+u*.55,h,z+v*.55,palette[3],.87);
  vertex(x+u*.55-v*w,h*.74,z+v*.55+u*w,palette[2],.74);
  vertex(x+u,h*.81,z+v,palette[2]);
  index.push(base,base+1,base+2,base,base+2,base+3,
   base+1,base+4,base+2,base+2,base+4,base+3)
 }
 // Reed-like tufts. The crown shares a light bend, but each tip curls outward.
 function blade(x,z,a,size,wind){
  const u=cos(a),v=sin(a),w=(.032+random()*.041)*size;
  const h=(.44+random()*.59)*size,bend=(.13+random()*.26)*size;
  const root=.05+random()*.12;
  x+=u*root*size;z+=v*root*size;
  const i=vertex(x+v*w,-.024,z-u*w,palette[0]);
  vertex(x-v*w,-.024,z+u*w,palette[0],.7);
  const mid=random()<.52?palette[1]:palette[2];
  const mx=x+bend*u*.25+wind*h*.29,mz=z+bend*v*.25;
  vertex(mx+v*w*.66,h*.68,mz-u*w*.66,mid,.79);
  vertex(mx-v*w*.66,h*.68,mz+u*w*.66,mid);
  vertex(x+bend*u+wind*h,h,z+bend*v,palette[random()<.25?4:3]);
  index.push(i,i+1,i+2,i+2,i+1,i+3,i+2,i+3,i+4)
 }
 function blossom(x,z,a,size){
  const h=(.61+.32*random())*size,r=(.19+.09*random())*size;
  const cx=x+cos(a)*.12*size,cz=z+sin(a)*.12*size;
  const i=vertex(x-.026,-.02,z,palette[0]);
  vertex(x+.026,-.02,z,palette[0]);
  vertex(cx-.021,h+.086*size,cz,palette[1]);vertex(cx+.021,h+.086*size,cz,palette[2]);
  index.push(i,i+2,i+1,i+1,i+2,i+3);
  const center=vertex(cx,h+.11*size,cz,gold),petal=palette[random()<.6?5:6];
  for(let j=0;j<5;j++){
   const theta=a+j*tau/5;
   function petalPoint(dist,offset,rise,col){
    const u=cos(theta+offset)*dist*r,v=sin(theta+offset)*dist*r;
    return vertex(cx+u,h+rise*r+u*.27,cz+v,col)
   }
   const p=petalPoint(.36,-tau/10,.09,gold);
   petalPoint(.36,-tau/10,.09,petal);
   petalPoint(.74,-.49,.17,petal);
   petalPoint(1,0,.39,petal);
   petalPoint(.74,.49,.17,petal);
   const next=center+1+(j+1)%5*5;
   index.push(center,next,p,p+1,p+4,p+2,p+4,p+3,p+2,p+1,next+1,p+4)
  }
 }

 // Leave the whole footprint clear of tight hairpins and flared cut entrances.
 function clear(x,z,r){
  if(cut.near(x,z,r+.51))return false;
  const d2=(W*.5+r+.07)**2;
  for(let i=0;i<track.length;i++){
   const p=track[i],dx=p.x-x,dz=p.z-z;
   if(dx*dx+dz*dz<d2)return false
  }
  return true
 }
 function patch(x,z,size,a){
  if(!clear(x,z,.71*size))return;
  const wind=.128*sin(x*.34+z*.19);
  const rosette=random()<.32;
  shadow(x,z,.68*size);
  if(rosette){
   for(let j=0;j<5;j++)leaf(x,z,a+j*2.4,size*(.37+.29*random()),size*(.18+.26*random()));
   if(random()<(variant===1 ? .78 : .51))blossom(x,z,a,size)
  }else{
   const n=5+Math.floor(random()*3);
   for(let j=0;j<n;j++)blade(x,z,a+j*2.4+random()*.4,size,wind)
  }
 }
 for(const side of [-1,1]){
  // Scatter in loose groups with occasional bare stretches along the stones.
  for(let s=random();s<LEN;s+=1.32+random()*2.10){
   const lush=.5+.5*sin(.36*s+side*1.9+variant);
   const count=1+Math.floor(lush+random()*2.26);
   for(let k=0;k<count;k++){
    const p=sample(s+k*.49+random()*.34),a=tau*random();
    const size=.62+random()*.34+lush*.16;
    const d=side*(W*.5+.75*size+.09+random()**2*.49);
    patch(p.x+p.rx*d,p.z+p.rz*d,size,a)
   }
  }
 }
 function layer(name,xyz,colors,triangles,material,alpha=false){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new T.Uint8BufferAttribute(colors,alpha?4:3,true));
  geo.setIndex(triangles);
  if(!alpha)geo.computeVertexNormals();
  const obj=new T.Mesh(geo,material);
  obj.name=name;obj.receiveShadow=!alpha;
  scene.add(obj)
 }
 layer('Garden • foliage',pos,color,index,new T.MeshLambertMaterial({
  vertexColors:true,side:T.DoubleSide,emissive:0x101903
 }));
 layer('Garden • root shade',shade,tint,fan,new T.MeshBasicMaterial({
  color:0x172813,vertexColors:true,transparent:true,depthWrite:false
 }),true)
}
