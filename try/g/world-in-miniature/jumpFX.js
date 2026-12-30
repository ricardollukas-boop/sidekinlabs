// Two small streaming buffers: one in world space for wheel contacts,
// one in the camera's local space for air moving past the player.
export function jumpFX({T,scene,camera,player}){
 const clamp=x=>Math.min(1,Math.max(0,x));
 const reduced=!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 const vec=()=>new T.Vector3(),color=c=>new T.Color(c);
 const STREAK=0,PUFF=1,CHIP=2,STAR=3;
 const cool=color(0xdbf5ff),white=color(0xfff7d8),gold=color(0xffbc35);
 const sand=color(0xb67945),tan=color(0xecc08d),chalk=color(0xe4e7df),slate=color(0x778597);
 // Linear alpha masks with a clear border. The narrow core and soft falloff
 // keep thin lines visible even at the lower mobile render scale.
 const size=64,pixels=new Uint8Array(size*size*16).fill(255);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const a=(x+.5)*2/size-1,b=(y+.5)*2/size-1,r=a*a+b*b;
  const k=(y*size+x)*4+3,stride=4*size*size;
  const fuzz=.073*Math.sin(10*a+3*b)+.067*Math.cos(6*b-5*a)+.05*Math.sin(23*a-12*b);
  pixels[k]=255*clamp(Math.exp(-6*a*a)*(1-b*b)*(1+.36*b));
  pixels[k+stride]=255*clamp((.87-r+fuzz)*1.15)*clamp((1-r)*2.1);
  pixels[k+stride*2]=255*clamp((.93-Math.abs(a+.23*b)-.85*Math.abs(b))*7);
  pixels[k+stride*3]=255*clamp(1-r)*clamp(Math.exp(-5*r)*.52+Math.exp(-12*Math.abs(a*b)*6))
 }
 const atlas=new T.DataTexture(pixels,size,4*size,T.RGBAFormat);
 atlas.magFilter=T.LinearFilter;atlas.minFilter=T.LinearMipmapLinearFilter;
 atlas.generateMipmaps=true;atlas.needsUpdate=true;
 function batch(capacity,overlay){
  const geo=new T.BufferGeometry(),indices=new Uint16Array(6*capacity);
  for(let i=0;i<capacity;i++){
   const k=4*i;indices.set([k,k+1,k+2,k+2,k+1,k+3],i*6)
  }
  geo.setIndex(new T.BufferAttribute(indices,1));geo.setDrawRange(0,0);
  const attrs=[];
  function attr(name,dim){
   const a=new T.BufferAttribute(new Float32Array(capacity*4*dim),dim);
   a.setUsage(T.DynamicDrawUsage);geo.setAttribute(name,a);attrs.push(a);return a
  }
  const pos=attr('position',3),rgba=attr('color',4),uv=attr('uv',2);
  const mat=new T.MeshBasicMaterial({map:atlas,vertexColors:true,transparent:true,toneMapped:false,
    depthWrite:false,depthTest:!overlay,side:T.DoubleSide,fog:false});
  mat.forceSinglePass=true;
  const mesh=new T.Mesh(geo,mat);
  mesh.name=overlay?'Vento':'Pouso';
  mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=overlay?50:8;scene.add(mesh);
  let cursor=0;
  function corner(center,width,height,w,h,u,v,c,opacity){
   pos.setXYZ(cursor,center.x+w*width.x+h*height.x,center.y+w*width.y+h*height.y,center.z+w*width.z+h*height.z);
   uv.setXY(cursor,u,v);rgba.setXYZW(cursor++,c.r,c.g,c.b,opacity)
  }
  function quad(center,width,height,mask,c,opacity,taper=1){
   const low=(mask+.022)*.25,high=(mask+.978)*.25;
   corner(center,width,height,-taper,-1,.01,low,c,opacity);
   corner(center,width,height, taper,-1,.99,low,c,opacity);
   corner(center,width,height,-1,1,.01,high,c,opacity);
   corner(center,width,height, 1,1,.99,high,c,opacity)
  }
  function flush(){
   mesh.visible=cursor>0;geo.setDrawRange(0,cursor*1.5);
   if(cursor)for(const a of attrs){
    a.clearUpdateRanges();a.addUpdateRange(0,cursor*a.itemSize);a.needsUpdate=true
   }
   cursor=0
  }
  return {quad,flush,mesh}
 }
 const wind=batch(22,true),chips=batch(96,false);
 const centre=vec(),width=vec(),height=vec(),across=vec(),up=vec(),normal=vec();
 const car=player.g;
 let power=0,prevYaw,turn=0,clock=0,lastTime=-1;
 const lanes=Array.from({length:22},(_,j)=>({
  edge:j%2?1:-1,
  y:-1.05+2.03*((.282+j*.618034)%1),
  phase:(.35+j*.4194)%1,
  rate:1.17+.43*Math.sin(j*8.8),
  scale:.65+.35*((.8+j*.38197)%1)
 }));
 function air(dt,boost){
  if(reduced)return;
  const mode=player.flight?.mode;
  const airborne=mode==='air'||player.airborne;
  const speed=player.speed||0,yaw=player.angle??car.rotation.y;
  const delta=prevYaw==null?0:yaw-prevYaw;
  prevYaw=yaw;
  const angular=Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)))/Math.max(.001,dt);
  turn+=(Math.min(angular,4)-turn)*(1-Math.exp(-10*dt));
  // Wind is reserved for a clear run. Lift it a little on a jump but
  // keep the nose and the approach to the next turn unobstructed.
  const fast=clamp((speed-20)/19);
  const straight=1-clamp((turn-.46)/1.4);
  const target=(mode==='fall'||mode==='climb')?0:
    Math.max(fast*straight,airborne?clamp((speed-8)/17)*.79:0)*(1-.34*clamp(boost));
  power+=(target-power)*(1-Math.exp(-(target<power?11:6)*dt));
  if(power<.025){
   if(wind.mesh.visible)wind.flush();
   return
  }
  clock+=dt*(1.31+power*1.49);
  const m=wind.mesh;
  m.position.copy(camera.position);m.quaternion.copy(camera.quaternion);
  const depth=Math.max(camera.near*1.8,.48);
  const px=depth/camera.projectionMatrix.elements[0],py=depth/camera.projectionMatrix.elements[5];
  const radius=Math.min(px,py);
  for(const lane of lanes){
   const f=(clock*lane.rate+lane.phase)%1;
   if(f>.79)continue;
   const t=f/.79,envelope=4*t*(1-t);
   const x=lane.edge*px,y=lane.y*py;
   const start=.705+.084*lane.scale-.075*power;
   const extent=start+(.49+.054*power)*t*t;
   const halfLen=(.052+.098*power)*lane.scale*(.41+t);
   const thickness=radius*(.0043+.0055*power)*lane.scale;
   centre.set(x*extent,.114*py+y*extent,-depth);
   height.set(x*halfLen,y*halfLen,0);
   width.set(-y,x,0).normalize().multiplyScalar(thickness);
   wind.quad(centre,width,height,STREAK,cool,power*envelope*lane.scale*.46,.13)
  }
  wind.flush()
 }

 // Emit the puff first, then smaller fragments. No objects are allocated
 // by an impact, even if several touchdown events happen close together.
 const particles=Array.from({length:48},()=>({
  p:vec(),v:vec(),age:0,life:0,mask:0,r:0,ground:0,spin:0,tint:tan,alpha:0,fresh:false
 }));
 let head=0,live=false;
 function impact(kind){
  const win=kind==='touchdown',floor=kind==='floor';
  const yaw=player.angle??car.rotation.y,dx=Math.sin(yaw),dz=Math.cos(yaw);
  const speed=clamp(Math.abs(player.speed||0)/36);
  const random=Math.random,p=car.position;
  const count=reduced?3:floor?10:win?9:6;
  for(let j=0;j<count;j++)for(let wheel=0;wheel<4;wheel++){
   const particle=particles[head];head=(head+1)%particles.length;
   const anchor=player.wheels?.[wheel]?.pivot?.position;
   const x=anchor?.x??(wheel%2?.87:-.87),z=anchor?.z??(wheel<2?1.12:-1.16);
   const out=Math.sign(x)||1;
   const angle=(random()-.5)*1.87,radial=2.5+random()*(floor?8:win?7:5);
   const sideways=out*Math.cos(angle)*radial;
   const forward=Math.sin(angle)*radial+speed*(1.4+3.1*random());
   const mask=j<(floor?4:1)?PUFF:win&&j%3!==0?STREAK:CHIP;
   particle.p.set(p.x+dz*x+dx*z,p.y+.13,p.z-dx*x+dz*z);
   particle.v.set(dx*forward+dz*sideways,1.82+random()*(mask===PUFF?1.81:win?6.6:4.8),dz*forward-dx*sideways);
   particle.ground=p.y+.052;particle.spin=random()*6.28;
   particle.age=0;particle.fresh=true;particle.mask=mask;
   if(mask===PUFF){
    particle.life=(floor?.61:.38)+random()*.12;
    particle.r=(floor?.64:.37)+random()*.28;
    particle.alpha=floor?.56:.35;particle.tint=floor?chalk:tan
   }else if(mask===STREAK){
    particle.life=.29+random()*.32;particle.r=.057+random()*.051;
    particle.alpha=.98;particle.tint=j%2?gold:white
   }else{
    particle.life=.31+random()*.27;particle.r=.078+random()*.098;
    particle.alpha=.91;particle.tint=win?gold:floor?(j%2?chalk:slate):(j%2?tan:sand)
   }
   if(reduced)particle.alpha*=.57
  }
  live=true
 }
 function terrain(dt){
  if(!live)return;
  across.set(1,0,0).applyQuaternion(camera.quaternion);
  up.set(0,1,0).applyQuaternion(camera.quaternion);
  normal.set(0,0,1).applyQuaternion(camera.quaternion);
  live=false;
  for(const q of particles){
   if(!q.life)continue;
   const puff=q.mask===PUFF,spark=q.mask===STREAK;
   if(q.fresh){
    // Normal suspension may emit before the small final ground correction.
    const adjust=car.position.y+.052-q.ground;
    if(adjust>0&&adjust<1.65){q.ground+=adjust;q.p.y+=adjust}
   }
   const step=q.fresh?Math.min(.031,dt):dt;
   q.fresh=false;q.age+=step;
   if(q.age>=q.life){q.life=0;continue}
   live=true;
   const age=q.age/q.life,opacity=q.alpha*(1-age*age);
   if(puff)q.v.multiplyScalar(Math.exp(-step*3.6));
   else q.v.y-=step*(spark?22:29);
   q.p.addScaledVector(q.v,step);
   if(!puff&&q.p.y<q.ground){
    q.p.y=q.ground;q.v.multiplyScalar(.56);q.v.y=Math.abs(q.v.y)*.67
   }
   if(spark){
    // Velocity streak and a small star at its tip share a camera-facing pass.
    centre.copy(q.p).addScaledVector(q.v,-.031);
    height.copy(q.v).multiplyScalar(.041).addScaledVector(normal,-.041*q.v.dot(normal));
    width.crossVectors(normal,height).normalize().multiplyScalar(q.r);
    chips.quad(centre,width,height,STREAK,q.tint,opacity,.11);
    width.copy(across).multiplyScalar(q.r*2.49);height.copy(up).multiplyScalar(q.r*2.49);
    chips.quad(q.p,width,height,STAR,white,opacity)
   }else{
    const rad=q.r*(puff?.68+age*1.85:1-.33*age);
    const a=q.spin+age*(puff?.76:6.3),cs=Math.cos(a)*rad,sn=Math.sin(a)*rad;
    width.copy(across).multiplyScalar(cs).addScaledVector(up,sn);
    height.copy(up).multiplyScalar(cs).addScaledVector(across,-sn);
    if(!puff)width.multiplyScalar(.51+.31*Math.sin(a*2));
    chips.quad(q.p,width,height,q.mask,q.tint,puff?opacity*(1-age):opacity)
   }
  }
  chips.flush()
 }
 function update(dt,elapsed,boost=0){
  dt=Math.max(0,Math.min(.15,dt));
  if(elapsed<lastTime){
   for(const p of particles)p.life=0;
   head=clock=turn=power=0;prevYaw=undefined;live=false;wind.flush();chips.flush()
  }
  lastTime=elapsed;
  air(dt,boost);terrain(dt)
 }
 return {update,impact}
}

