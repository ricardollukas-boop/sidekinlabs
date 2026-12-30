// Each room keeps its original key-light direction and shadow camera.
// A small change in the reflected light and the colour of the distance
// separates foreground paintwork from distant furniture.
const rooms={
 //       haze       bounced sky    floor reflection    airborne dust
 desk:    [0xe6d7c2,0xc4e2ff,0xbf8356,0xffdfa1],
 kitchen: [0xe4ebe9,0xd2eeff,0xc79167,0xffebb9],
 garden:  [0xcfe7d3,0xb5deff,0x9da744,0xffdb65],
 garage:  [0xb3c5d1,0xaae0ff,0x8f7468,0xdff3ff],
 bedroom: [0xe7d9eb,0xcddeff,0xce8b70,0xffdfb4],
 living:  [0xe5d8c4,0xd0e2ff,0xbb764c,0xffe5ac],
 bathroom:[0xd9ecf2,0xb8e4ff,0x9db9bd,0xe0faff],
 house:   [0xe3d6c1,0xcfe5ff,0xb8806c,0xffdc90],
 heights: [0xd3ddeb,0xbedcff,0xc98c64,0xffe6ac]
};
const bound=x=>Math.max(0,Math.min(1,x));
const blend=(a,b,t)=>a+t*(b-a);
function grade(T,scene,sun,room,variant,config){
 const [mist,sky,floor]=rooms[room]||rooms.desk;
 const garden=room==='garden',evening=variant===2;
 const haze=new T.Color(mist).lerp(new T.Color([mist,0xffca91,0x899bd3][variant]),evening?.54:.33);
 if(scene.fog?.isFog){
  scene.fog.color.lerp(haze,room==='living'&&evening?.25:.58);
  // A normal chase camera is 26 units from the player, aerial is 42.
  // Keep both out of the haze. Larger circuits have longer sight lines.
  scene.fog.near=config.heights?82:config.house?68:garden?44:47;
  scene.fog.far=config.heights?306:config.house?259:garden?175:191
 }
 const key=new T.Color([0xffefd1,0xffcb80,0xffc999][variant]);
 if(sun?.isDirectionalLight){
  sun.color.lerp(key,evening?.065:.14);
  sun.intensity*=garden?1.055:1.036
 }
 for(const light of scene.children){
  if(light.isHemisphereLight){
   light.color.lerp(new T.Color(sky),.18);
   light.groundColor.lerp(new T.Color(floor),.17);
   light.intensity*=.965
  }else if(light.isDirectionalLight&&light!==sun){
   light.color.lerp(new T.Color(evening?0x90bcff:sky),.16)
  }
 }
 if(scene.environment)scene.environmentIntensity*=garden?1.04:1.076
}

// All three masks fit in one allocation. Beam UVs are constant along
// the direction of travel, so the seams of the ribbons remain invisible.
function masks(T){
 const size=64,stride=size*size*4,data=new Uint8Array(stride*3).fill(255);
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const a=2*(i+.5)/size-1,b=2*(j+.5)/size-1,r=a*a+b*b;
  const p=(j*size+i)*4+3;
  data[p]=255*bound(.71*Math.exp(-26*r)+.32*Math.exp(-4*r)-.006);
  data[p+stride]=255*bound(Math.exp(-5.35*a*a)-.004);
  data[p+2*stride]=255*bound(Math.exp(-5.4*r)-.004)
 }
 const map=new T.DataTexture(data,size,3*size,T.RGBAFormat);
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;
 map.needsUpdate=true;return map
}

function stream(T,scene,map,capacity,additive){
 const geometry=new T.BufferGeometry(),index=new Uint16Array(capacity*6);
 for(let k=0;k<capacity;k++){
  const n=k*4;index.set([n,n+1,n+2,n+2,n+1,n+3],6*k)
 }
 geometry.setIndex(new T.BufferAttribute(index,1));geometry.setDrawRange(0,0);
 const attributes=[];
 function attr(name,stride){
  const data=new T.BufferAttribute(new Float32Array(capacity*4*stride),stride);
  data.setUsage(T.DynamicDrawUsage);geometry.setAttribute(name,data);attributes.push(data);
  return data
 }
 const p=attr('position',3),c=attr('color',4),uv=attr('uv',2);
 const mat=new T.MeshBasicMaterial({map,transparent:true,vertexColors:true,depthWrite:false,
  side:T.DoubleSide,toneMapped:false,fog:false,blending:additive?T.AdditiveBlending:T.NormalBlending});
 mat.forceSinglePass=true;
 const mesh=new T.Mesh(geometry,mat);
 mesh.name=additive?'Luz no ar':'Jato de salto';
 mesh.visible=false;mesh.frustumCulled=false;mesh.renderOrder=additive?10:9;
 scene.add(mesh);
 let count=0;
 function edge(origin,width,v,tint,alpha){
  for(let s=-1;s<=1;s+=2){
   p.setXYZ(count,origin.x+s*width.x,origin.y+s*width.y,origin.z+s*width.z);
   c.setXYZW(count,tint.r,tint.g,tint.b,alpha);
   uv.setXY(count++,s<0?.012:.988,v)
  }
 }
 function strip(from,to,left,right,first,last,start,end){
  edge(from,left,.345,first,start);edge(to,right,.655,last,end)
 }
 const low=new T.Vector3(),high=new T.Vector3();
 function spot(point,across,up,mask,tint,opacity){
  low.copy(point).sub(up);high.copy(point).add(up);
  edge(low,across,(mask+.03)/3,tint,opacity);
  edge(high,across,(mask+.97)/3,tint,opacity)
 }
 function flush(){
  if(!count&&!mesh.visible)return;
  mesh.visible=count>0;geometry.setDrawRange(0,count*1.5);
  if(count)for(const attr of attributes){
   attr.clearUpdateRanges();attr.addUpdateRange(0,count*attr.itemSize);attr.needsUpdate=true
  }
  count=0
 }
 return {spot,strip,flush}
}

export function atmosphere({T,scene,player,camera,config={},trackKey=config.env,variant=config.variant||0,sun}){
 grade(T,scene,sun,trackKey,variant,config);
 const reduced=!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
 const V=()=>new T.Vector3(),colour=c=>new T.Color(c);
 const car=player.g,garden=trackKey==='garden';
 const pollen=colour((rooms[trackKey]||rooms.desk)[3]);
 const frost=colour(0xc3faff),amber=colour(0xfff0ca);
 const violet=colour(0x853aff),sky=colour(0x13ceff),ice=colour(0xcaffff);
 const count=reduced?0:garden?172:trackKey==='bathroom'?64:98;
 const atlas=masks(T),flames=stream(T,scene,atlas,104,false),glow=stream(T,scene,atlas,count+72,true);
 const right=V(),up=V(),facing=V(),xAxis=V(),yAxis=V();
 const sunDir=sun?.position?.clone().sub(sun.target.position).normalize()||V().set(.38,.84,.39);
 // One deterministic volume repeats around the race. World anchoring keeps
 // the specks hovering in the room instead of moving along with the car.
 let seed=37+variant*161;
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const motes=Array.from({length:count},()=>({
  x:94*random(),z:94*random(),y:22*random(),phase:random()*6.2832,
  radius:(.095+.115*random())*(garden?1.35:1),
  ink:random()<.66?pollen:variant===2?frost:amber
 }));
 const wrap=(x,period)=>x-period*Math.floor(.5+x/period);
 const base=V(),speck=V(),toEye=V();
 function drift(t){
  const near=car.position,eye=camera.position;
  base.copy(near).lerp(eye,.19);
  for(let i=0;i<count;i++){
   const m=motes[i];
   const dx=wrap(m.x-base.x,94),dz=wrap(m.z-base.z,94),dy=wrap(m.y-base.y-3.4,22);
   const dist2=dx*dx+dz*dz;
   if(dist2>44*44||Math.abs(dy)>10.79)continue;
   const wave=t*.58+m.phase;
   speck.set(base.x+dx+1.21*Math.sin(wave),base.y+3.4+dy+.46*Math.cos(wave*1.34),
     base.z+dz+.82*Math.cos(wave*.81));
   toEye.subVectors(eye,speck);
   const depth=toEye.dot(facing);
   if(depth<9||depth>68)continue;
   const rx=toEye.dot(right)*camera.projectionMatrix.elements[0]/depth;
   const ry=toEye.dot(up)*camera.projectionMatrix.elements[5]/depth;
   if(Math.abs(rx)>1.03||Math.abs(ry)>1.03)continue;
   const rim=bound((1936-dist2)/580)*bound((11-Math.abs(dy))*.48)*bound((depth-9)/11);
   // Leave the racing line open and let the brightest specks catch a
   // moving band of window light, fading softly toward the room edges.
   const clear=bound((rx*rx+ry*ry-.039)*5.6);
   const sunlit=.5+.5*Math.sin(.25*speck.x*sunDir.z-.25*speck.z*sunDir.x+.38*wave);
   const opacity=(garden?.96:.75)*rim*(.19+.81*clear)*(.36+.64*sunlit);
   if(opacity<.038)continue;
   xAxis.copy(right).multiplyScalar(m.radius);yAxis.copy(up).multiplyScalar(m.radius);
   glow.spot(speck,xAxis,yAxis,0,m.ink,opacity)
  }
 }

 // Keep the actual exhaust path in world coordinates, including body pitch
 // and yaw. Sampling by distance keeps the taper at the same scale on
 // phones running at 30 Hz and on higher refresh-rate displays.
 const pipes=car.userData.exhaust;
 const tips=(pipes?.length?pipes:[[-.38,.45,-1.91],[.38,.45,-1.91]]).slice(0,2);
 const historySize=36;
 const jets=tips.map(tip=>({tip:V().fromArray(tip),origin:V(),history:Array.from({length:historySize},V)}));
 const back=V(),side=V(),path=V(),trail=V(),old=V(),axis=V(),offset=V();
 const edge=V(),priorEdge=V(),core=V(),priorCore=V(),halo=V(),priorHalo=V();
 const shade=new T.Color(),lastShade=new T.Color(),lastPos=V();
 let power=0,clock=-1,stored=0,head=0;
 function remember(){
  car.updateWorldMatrix(true,false);
  back.set(0,0,-1).transformDirection(car.matrixWorld);
  side.set(1,0,0).transformDirection(car.matrixWorld);
  for(const jet of jets)jet.origin.copy(jet.tip).applyMatrix4(car.matrixWorld);
  const first=jets[0];
  if(stored&&first.origin.distanceToSquared(first.history[head])<.085)return;
  head=(head+1)%historySize;
  for(const jet of jets)jet.history[head].copy(jet.origin);
  stored=Math.min(historySize,stored+1)
 }
 function exhaust(jet,t){
  const sign=Math.sign(jet.tip.x)||1;
  const beat=reduced?0:Math.sin(t*22+1.45*sign);
  const len=(reduced?3.2:7.52+bound(Math.abs(player.speed||0)/46)*2.6+.32*beat)*Math.sqrt(power);
  const knots=reduced?9:23;
  let segment=0,length=0,from=jet.origin,to=jet.history[head];
  let prevAlpha=0,prevHot=0;
  for(let i=0;i<=knots;i++){
   const f=i/knots,d=len*f;
   let delta=from.distanceTo(to);
   while(segment<stored&&length+delta<d){
    length+=delta;from=to;segment++;
    if(segment<stored)to=jet.history[(head-segment+historySize)%historySize];
    delta=from.distanceTo(to)
   }
   path.copy(jet.origin).addScaledVector(back,d);
   if(segment<stored)trail.copy(from).lerp(to,delta>1e-6?bound((d-length)/delta):0);
   else trail.copy(from).addScaledVector(back,d-length);
   path.lerp(trail,bound(d*.42));
   // Purple outer stream diverges gently, leaving both white-hot centres
   // legible even on the narrowest pair of exhausts.
   const spread=.49*(1-Math.exp(-d*.44));
   path.addScaledVector(side,sign*spread);
   path.y+=.059*d+.104*Math.sin(f*Math.PI);
   if(i===0){
    xAxis.copy(right).multiplyScalar(.73*power);yAxis.copy(up).multiplyScalar(.73*power);
    glow.spot(path,xAxis,yAxis,2,sky,.79*power)
   }
   const compression=Math.exp(-((d-.82)**2)*2.85)+.52*Math.exp(-((d-2.1)**2)*3.97);
   const width=(.257+.134*compression+.012*beat)*power*(1-f*.84);
   const alpha=power*(1-f*f)*(.955-.12*f);
   const hot=alpha*bound((.69-f)*3.1);
   shade.copy(sky).lerp(violet,bound(f*2.08+.13));
   if(i){
    axis.subVectors(path,old).cross(facing);
    if(axis.lengthSq()<.000001)axis.copy(side);else axis.normalize();
    if(axis.dot(side)<0)axis.negate()
   }else axis.copy(side);
   edge.copy(axis).multiplyScalar(width*1.45);
   core.copy(axis).multiplyScalar(width*(.32+.17*compression));
   halo.copy(axis).multiplyScalar(width*3.63);
   if(i){
    flames.strip(old,path,priorEdge,edge,lastShade,shade,prevAlpha,alpha);
    if(prevHot>0)flames.strip(old,path,priorCore,core,ice,ice,prevHot,hot);
    glow.strip(old,path,priorHalo,halo,lastShade,shade,prevAlpha*.41,alpha*.41);
    // A handful of sparks just outside the wake. Positions are continuous
    // along virtual bands of the moving exhaust rather than random flashes.
    if(!reduced&&i%5===3){
     const u=(t*2.4+sign*.25+i*.712)%1;
     const intensity=alpha*Math.sin(Math.PI*u);
     offset.copy(old).lerp(path,u).addScaledVector(side,sign*(.35+.23*Math.sin(i)));
     offset.y+=.28*Math.sin(2.13*i+u*.6);
     xAxis.copy(right).multiplyScalar(.156*power);yAxis.copy(up).multiplyScalar(.156*power);
     glow.spot(offset,xAxis,yAxis,0,ice,.78*intensity)
    }
   }
   old.copy(path);priorEdge.copy(edge);priorCore.copy(core);priorHalo.copy(halo);
   lastShade.copy(shade);prevAlpha=alpha;prevHot=hot
  }
 }
 function update(dt,elapsed){
  dt=Math.min(.15,Math.max(0,dt));
  if(elapsed<clock||lastPos.distanceToSquared(car.position)>196){
   power=stored=head=0
  }
  clock=elapsed;lastPos.copy(car.position);
  right.set(1,0,0).applyQuaternion(camera.quaternion);
  up.set(0,1,0).applyQuaternion(camera.quaternion);
  facing.set(0,0,1).applyQuaternion(camera.quaternion);
  if(count)drift(elapsed);
  const sprint=player.sprint;
  const lit=sprint?.lit&&(sprint.mode==='ramp'||sprint.mode==='air');
  const goal=lit?(reduced?.84:1):0;
  power=blend(power,goal,1-Math.exp(-dt*(lit?29:13)));
  if(power>.018&&car.visible){
   remember();
   for(const jet of jets)exhaust(jet,elapsed)
  }else if(!lit){power=stored=0}
  flames.flush();glow.flush()
 }
 return update
}

