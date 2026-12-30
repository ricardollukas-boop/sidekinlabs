// Built in local space, +Z towards the track. Each rigid component shares
// one indexed mesh, including its fur markings and the tiny facial details.
export function makeTabby(T,variant=0){
 const root=new T.Group();root.name='Gatinho';
 const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos;
 const V=(...a)=>new T.Vector3(...a),clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
 const [fur,band,sun,iris]=[
  [0xef8a30,0xa5431d,0xffbe5b,0x73cb8c],
  [0xd66d2c,0x87351c,0xfca14d,0x76dcdd],
  [0xffa946,0xbd5021,0xffcf72,0x90d383]
 ][variant]||[0xef8a30,0xa5431d,0xffbe5b,0x73cb8c];
 const cream=0xffefd1,ivory=0xfff8e7,cocoa=0x4d251e,pink=0xf58782,black=0x191322;
 const plush=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,envMapIntensity:.37,side:T.DoubleSide});
 const glossy=new T.MeshStandardMaterial({vertexColors:true,roughness:.29,envMapIntensity:.7,side:T.DoubleSide});
 function joint(name,parent=root,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g
 }
 // Merge at construction time, before the scenery batching pass.
 const tint=new T.Color();
 let pos=[],rgb=[],indices=[];
 function vertex(x,y,z,c){
  const n=pos.length/3;
  pos.push(x,y,z);tint.setHex(c);rgb.push(tint.r,tint.g,tint.b);return n
 }
 function quad(a,b,c,d){indices.push(a,b,c,c,b,d)}
 function send(parent,material=plush){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  const o=new T.Mesh(geo,material);
  o.receiveShadow=true;parent.add(o);pos=[];rgb=[];indices=[];
  return o
 }
 // A latitude grid with shared pole vertices gives a smooth fur silhouette.
 function oval(color,x,y,z,rx,ry,rz,roll=0,segments=14,rows=10,shape=null){
  const cr=cos(roll),sr=sin(roll);
  const start=vertex(x+ry*sr,y-ry*cr,z,color);
  for(let j=1;j<rows;j++){
   const t=pi*(j/rows-.5),v=sin(t),r=cos(t),row=pos.length/3;
   for(let k=0;k<segments;k++){
    const a=tau*k/segments,u=r*sin(a),w=r*cos(a);
    const dx=u*rx*(shape?shape(v):1),dy=v*ry;
    const i=vertex(x+cr*dx-sr*dy,y+sr*dx+cr*dy,z+w*rz,color);
    const next=row+(k+1)%segments;
    if(j===1)indices.push(start,next,i);else quad(i-segments,next-segments,i,next)
   }
  }
  const end=vertex(x-ry*sr,y+ry*cr,z,color);
  for(let k=0;k<segments;k++)indices.push(end-segments+k,end-segments+(k+1)%segments,end)
 }
 // Rounded tapered curves for whiskers, mouth, and the fur in each ear.
 function stroke(color,points,n=6){
  const start=pos.length/3;
  let ref=V(0,0,1);
  for(let j=0;j<points.length;j++){
   const [x,y,z,r]=points[j],a=points[Math.max(0,j-1)],b=points[Math.min(points.length-1,j+1)];
   const tangent=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
   if(Math.abs(tangent.dot(ref))>.98)ref=V(0,1,0);
   const right=V().crossVectors(ref,tangent).normalize();
   ref=V().crossVectors(tangent,right);
   for(let k=0;k<n;k++){
    const u=r*cos(tau*k/n),v=r*sin(tau*k/n);
    const i=vertex(x+u*right.x+v*ref.x,y+u*right.y+v*ref.y,z+u*right.z+v*ref.z,color);
    const next=start+j*n+(k+1)%n;if(j)quad(i-n,next-n,i,next)
   }
  }
 }
 // A tapered ribbon hugging an ellipsoid. Angles run from +Z towards +X.
 function stripe(color,surface,from,to,width,count=11){
  const [x,y,z,rx,ry,rz,shape]=surface;
  for(let j=0;j<=count;j++){
   const t=j/count,b=from[1]+(to[1]-from[1])*t;
   const a=from[0]+(to[0]-from[0])*t+.05*sin(pi*t);
   const w=width*(.035+Math.pow(sin(pi*t),.68)*(1.5-t));
   const r=cos(b)*1.017,offset=pos.length/3;
   for(const edge of [-1,0,1])vertex(x+rx*sin(a+w*edge)*r*(shape?shape(sin(b)):1),y+ry*sin(b)*1.017,z+rz*cos(a+w*edge)*r,color);
   if(j){quad(offset-3,offset-2,offset,offset+1);quad(offset-2,offset-1,offset+1,offset+2)}
  }
 }
 const body=joint('Corpo');
 const torso=[0,2.49,-3.61,2.42,2.03,3.08];
 oval(fur,...torso,0,28,19);
 for(const sign of [-1,1]){
  for(let k=0;k<4;k++)stripe(band,torso,[sign*(.91+.45*k),1.33],[sign*(.83+.45*k),k%2?.24:-.09],.11);
  oval(sun,sign*1.1,2.23,-1.66,.92,1.31,1.25)
 }
 oval(cream,0,1.98,-1.53,1.38,1.46,1.13,0,20,13);
 const back=send(body);
 const backGeo=back.geometry,backP=backGeo.attributes.position,backN=backGeo.attributes.normal;
 // Curvature stretches the striped surface itself. Immutable rest arrays
 // make the deformation fully reversible, even halfway through a stride.
 const restP=backP.array.slice(),restN=backN.array.slice();
 backP.setUsage(T.DynamicDrawUsage);backN.setUsage(T.DynamicDrawUsage);
 backGeo.boundingSphere=new T.Sphere(V(0,2.6,-3.5),4.7);
 let lastBend=0;
 function flex(bend){
  if(lastBend===bend)return;
  lastBend=bend;
  const p=backP.array,n=backN.array;
  for(let i=0;i<p.length;i+=3){
   const offset=restP[i+2]+3.61;
   p[i+1]=restP[i+1]+bend*(1-offset*offset/10.24);
   // Inverse transpose of this local deformation for the fur lighting.
   n[i+2]=restN[i+2]+restN[i+1]*bend*offset/5.12
  }
  backP.needsUpdate=backN.needsUpdate=true
 }
 const rear=[];
 for(const sign of [-1,1]){
  const thigh=joint('Coxa'),shin=joint('Canela'),hock=joint('Jarrete'),foot=joint('Pata de trás');
  const haunch=[0,0,0,1.28,1.76,1.81];
  oval(fur,...haunch,0,20,13);
  for(let k=0;k<3;k++)stripe(band,haunch,[sign*(.9+.46*k),1.29],[sign*(.75+.48*k),.14-k*.1],.15);
  send(thigh);
  oval(fur,0,0,.48,.637,.637,.712,0,12,8);
  send(shin);
  stroke(fur,[[0,0,0,.486],[0,0,.52,.373],[0,0,.87,.348],[0,0,1,.344]],12);
  oval(fur,0,0,.037,.49,.49,.27,0,12,8);
  stroke(band,[[0,0,.37,.441],[0,0,.54,.393]],12);
  stroke(cream,[[0,0,.75,.387],[0,0,1.04,.373]],12);
  send(hock);
  oval(cream,0,0,0,.74,.42,.92);
  for(const toe of [-1,1])oval(ivory,.28*toe,-.046,.5,.316,.29,.45);
  send(foot);rear.push({thigh,shin,hock,foot})
 }
 // Broad cheekbones, a soft bib and a double-lobed muzzle.
 const head=joint('Cabeça');
 const cheeks=y=>1-.077*y+.035*cos(3*y);
 const face=[0,0,0,2.32,1.97,1.79,cheeks];
 oval(fur,0,0,0,2.32,1.97,1.79,0,36,24,cheeks);
 stripe(band,face,[0,1.53],[0,.34],.112);
 for(const s of [-1,1]){
  stripe(band,face,[s*.53,1.41],[s*.21,.43],.129);
  stripe(band,face,[s*1.02,1.23],[s*.56,.52],.116);
  // Side stripes point forward under the outer corners of the eyes.
  for(let k=0;k<3;k++){
   for(let n=0;n<=14;n++){
    const t=n/14,a=s*(2.27-t*(1.49-k*.06)),b=.23-k*.235-.35*t,w=.103*Math.pow(sin(pi*t),.64);
    const start=pos.length/3;
    for(const l of [-1,0,1]){
     const v=b+w*l;
     vertex(2.36*cos(v)*sin(a)*cheeks(sin(v)),2.00*sin(v),1.83*cos(v)*cos(a),band)
    }
    if(n){quad(start-3,start-2,start,start+1);quad(start-2,start-1,start+1,start+2)}
   }
  }
  oval(sun,s*.95,.81,1.398,.46,.13,.084,-s*.24,12,7)
 }
 oval(cream,0,-1.12,1.08,1.47,.73,.62,0,22,13);
 oval(ivory,0,-.4,1.68,.38,.67,.185,0,18,10,v=>1-.57*v);
 for(const s of [-1,1]){
  oval(cream,s*.5,-.71,1.552,.83,.55,.503,s*.07,21,12);
  for(const [x,y,z] of [[.64,-.61,2.061],[.88,-.76,2.009],[.54,-.85,2.05]])oval(0xa36244,s*x,y,z,.053,.045,.036,0,7,4);
  for(let k=0;k<3;k++){
   const h=.28-k*.31;
   stroke(ivory,[[s*.95,-.64-k*.105,1.9,.035],[s*1.66,-.53+h*.7,1.89,.036],[s*2.49,-.51+h*1.43,1.72,.029],[s*3.12,-.56+h*1.95,1.49,.019],[s*3.58,-.63+h*2.18,1.24,.004]],5)
  }
  stroke(cocoa,[[0,-.79,2.021,.055],[s*.12,-.914,2.014,.047],[s*.28,-.973,1.985,.042],[s*.43,-.955,2.011,.036],[s*.59,-.861,2.025,.013]])
 }
 oval(cocoa,0,-.479,2.006,.321,.225,.152,0,18,11,y=>1+y*.62);
 oval(pink,0,-.446,2.034,.277,.188,.143,0,18,11,y=>1+y*.62);
 oval(0xffd2b7,-.067,-.375,2.163,.088,.037,.026,0,9,6);
 stroke(cocoa,[[0,-.55,2.092,.037],[0,-.72,2.033,.054],[0,-.824,2.019,.041]]);
 send(head);
 const eyes=[],ears=[],gazes=[];
 for(const s of [-1,1]){
  const eye=joint('Olho',head,s*.98,.118,1.55);
  eye.rotation.y=.293*s;eyes.push(eye);
  oval(0x542b1d,0,0,0,.704,.771,.223,0,19,12);
  oval(cream,0,-.047,.055,.65,.687,.245,0,19,12);
  oval(iris,0,-.026,.145,.593,.65,.271,0,19,12);
  send(eye,glossy);
  const gaze=joint('Pupila',eye,0,0,.283);gazes.push(gaze);
  oval(black,0,.023,0,.417,.586,.191,0,20,12);
  oval(0xfffff8,-.128,.242,.175,.16,.183,.084,0,12,8);
  oval(0xe2fbff,.152,-.173,.18,.06,.065,.036,0,9,6);
  send(gaze,glossy);
  // Cupped triangular ears, with rolled fur edges and a recessed pink pinna.
  const ear=joint('Orelha',head,s*1.31,1.13,-.12);ears.push(ear);
  const outline=[[-.94,.01,.24],[-.48,.81,.12],[.53,1.99,-.12],[.67,2.06,-.15],[.8,1.98,-.14],[.99,.87,.03],[1.01,-.56,.29],[.24,-.6,.44]];
  const center=vertex(s*.26,.58,.11,0xc35759),back=vertex(s*.22,.57,-.64,band);
  for(let k=0;k<8;k++){
   const [x,y,z]=outline[k],base=pos.length/3,n=center+2+3*((k+1)%8);
   vertex(s*x,y,z,k===2||k===3||k===4?band:fur);
   vertex(s*(x*.78+.053),y*.8+.1,z+.26,sun);
   vertex(s*(x*.68+.088),y*.68+.18,z+.205,pink);
   indices.push(center,base+2,n+2,back,n,base);quad(base,n,base+1,n+1);quad(base+1,n+1,base+2,n+2)
  }
  for(let k=0;k<3;k++)stroke(cream,[[s*(.19+k*.22),.06,.705,.12],[s*(.11+k*.21),.38+k*.091,.54,.017]],6);
  send(ear)
 }

 function leg(name){
  const upper=joint(name),lower=joint('Antebraço'),paw=joint('Pata');
  // A short upper arm folds behind the wrist at rest. The cuffs are
  // attached to the forearm, so they follow the elbow through a swipe.
  oval(fur,0,0,.45,.73,.73,.84,0,16,10);
  send(upper);
  stroke(fur,[[0,0,0,.69],[0,0,.29,.62],[0,0,.72,.516],[0,0,1,.49]],16);
  oval(fur,0,0,.028,.69,.69,.175,0,16,10);
  for(const a of [.23,.46])stroke(band,[[0,0,a,.706-a*.23],[0,0,a+.071,.69-a*.23]],16);
  stroke(cream,[[0,0,.76,.54],[0,0,1.035,.51]],16);
  send(lower);
  oval(cream,0,.071,-.17,.791,.595,.737,0,18,12);
  for(let k=-1;k<=1;k++){
   oval(ivory,k*.45,-.096,.255-.104*Math.abs(k),.389,.466,.555,-k*.09,13,9);
   oval(pink,k*.45,-.398,.459-.104*Math.abs(k),.186,.102,.208,0,9,6)
  }
  send(paw);
  return {upper,lower,paw}
 }
 const planted=leg('Apoio'),swipe=leg('Bote');
 const dzAxis=V(0,0,1),dir=V(),shoulder=V(),elbow=V(),wrist=V();
 function bone(link,start,end){
  dir.subVectors(end,start);link.position.copy(start);
  link.scale.z=dir.length();link.quaternion.setFromUnitVectors(dzAxis,dir.normalize())
 }
 // Distance, not elapsed time, drives the footfall pattern. The return
 // curve shares the support velocity at both ends so each foot can plant
 // without skidding or an abrupt change of direction.
 const strideLength=10.2,groundFraction=.284;
 const mix=(a,b,t)=>a+(b-a)*t;
 let travel=0,clearance=0,roll=0;
 function footfall(phase){
  const q=phase-Math.floor(phase);
  const airborne=clamp((q-groundFraction)/(1-groundFraction),0,1);
  const ease=airborne*airborne*airborne*(10+airborne*(6*airborne-15));
  travel=(groundFraction*.5-q+ease)*strideLength;
  const rise=sin(pi*airborne);
  clearance=rise*rise*(1.36+.24*cos(pi*airborne));
  roll=rise*rise*(.31+.49*cos(pi*airborne))
 }
 function positionLeg(leg,s,x,y,z,stretch,phase,run,frontHeight,frontZ,restY,restZ){
  shoulder.set(1.15*s,2.09+restY,-1.99+restZ*.5+stretch*1.09);
  elbow.set(1.42*s+(x-s*1.3)*.104+.26*y,.885+.19*y+.28*stretch,
   -.99+restZ*.13+3.38*stretch);
  wrist.set(x,.68+y,z-.313);
  if(run>0){
   // The two forelegs take the weight a fraction of a stride apart.
   footfall(phase-(s<0?.431:.548));
   const toeX=s*(1.27+.14*clearance),toeZ=travel-.24+s*.12;
   shoulder.x=mix(shoulder.x,1.19*s,run);
   shoulder.y=mix(shoulder.y,frontHeight-.26,run);
   shoulder.z=mix(shoulder.z,frontZ+.13*travel,run);
   elbow.x=mix(elbow.x,1.48*s,run);
   elbow.y=mix(elbow.y,1.57+.39*clearance+.22*(frontHeight-3.2),run);
   elbow.z=mix(elbow.z,frontZ-.36+.47*travel,run);
   wrist.x=mix(wrist.x,toeX,run);
   wrist.y=mix(wrist.y,.8+.96*clearance,run);
   wrist.z=mix(wrist.z,toeZ-.23,run);
   x=mix(x,toeX,run);y=mix(y,clearance,run);z=mix(z,toeZ,run)
  }
  bone(leg.upper,shoulder,elbow);bone(leg.lower,elbow,wrist);
  leg.paw.position.set(x,y+.562,z);
  leg.paw.rotation.x=run*roll
 }
 function pushOff(leg,s,phase,run,hipY,hipZ){
  footfall(phase-(s<0?.112:0));
  const {thigh,shin,hock,foot}=leg;
  const footX=mix(2.25,1.89+.14*clearance,run)*s;
  const footZ=mix(-3.36,-4.97+travel-s*.1,run);
  const lift=run*clearance;
  foot.position.set(footX,.44+lift-.02*run,footZ);
  foot.rotation.x=run*(roll+.027*clearance);
  thigh.position.set(s*mix(1.67,1.39,run),mix(1.82,hipY-.41+.05*travel,run),
   mix(-4.69,hipZ+.285*travel,run));
  thigh.scale.set(1-.115*run,1-.119*run,1-.19*run);
  thigh.rotation.x=-run*(.17+.204*travel);
  shin.visible=hock.visible=run>0;
  if(run===0){
   shin.position.copy(thigh.position);hock.position.copy(thigh.position);
   shin.scale.setScalar(.05);hock.scale.setScalar(.05);return
  }
  // A cat's heel is above and behind the toes. Bend the shin back towards
  // the heel, then bring the metatarsal down and forward onto the pad.
  shoulder.set(s*1.68,thigh.position.y-.28,thigh.position.z+.53);
  elbow.set(s*1.69,1.33+.48*lift+.12*(hipY-3.2),mix(-4.42,-5.83+.69*travel,run));
  wrist.set(footX,.6+lift,footZ-.2);
  bone(shin,shoulder,elbow);bone(hock,elbow,wrist);
  const size=Math.min(1,run*3.4);
  shin.scale.x=shin.scale.y=hock.scale.x=hock.scale.y=size
 }
 // An articulated striped tail. The curve is sampled in a fixed buffer;
 // tangent frames transport the cross sections along its changing arc.
 const tailN=30,ring=10;
 for(let j=0;j<=tailN;j++)for(let k=0;k<ring;k++){
  const id=vertex(0,0,0,j>26?cream:j%6<2?band:fur);
  if(!j)continue;
  const next=j*ring+(k+1)%ring;quad(id-ring,next-ring,id,next)
 }
 const tail=send(root),geometry=tail.geometry;
 geometry.boundingSphere=new T.Sphere(V(1,3,-7.6),6.95);
 const xyz=geometry.attributes.position,normals=geometry.attributes.normal;
 xyz.setUsage(T.DynamicDrawUsage);normals.setUsage(T.DynamicDrawUsage);
 const centers=Array.from({length:tailN+1},()=>V());
 const ca=[],sa=[],u=V(),v=V(),n=V(),tangent=V();
 for(let k=0;k<ring;k++){ca.push(cos(tau*k/ring));sa.push(sin(tau*k/ring))}
 function curl(t,run,angle,look,hipY,hipZ){
  for(let j=0;j<=tailN;j++){
   const a=j/tailN,b=a*a,s=sin(pi*a),flick=sin(t*2.6-3*a);
   centers[j].set(.73+2.68*sin(2.05*a)+.24*flick*b,2.35-.57*s+2.95*b+.49*cos(t*2-3*a)*b,
    -5.56-.88*s+.42*a+.42*flick*b);
   if(run>0){
    const p=centers[j],lag=angle-2.6*a;
    p.x=mix(p.x,.45*(1-a)+a*(.75*sin(lag+.27)+.52*sin(2*t-a)-1.27*look),run);
    p.y=mix(p.y,hipY+.19+1.34*b+.54*a*sin(lag-.82)+.46*s,run);
    p.z=mix(p.z,hipZ-.72-5.38*a+.34*b*cos(lag),run)
   }
  }
  v.set(0,1,0);
  for(let j=0;j<=tailN;j++){
   tangent.subVectors(centers[Math.min(j+1,tailN)],centers[Math.max(j-1,0)]).normalize();
   u.crossVectors(v,tangent).normalize();v.crossVectors(tangent,u);
   const p=centers[j],r=(.448-.105*j/tailN)*(j===tailN?.018:j===tailN-1?.78:1);
   for(let k=0;k<ring;k++){
    n.copy(u).multiplyScalar(ca[k]).addScaledVector(v,sa[k]);
    const idx=j*ring+k;xyz.setXYZ(idx,p.x+r*n.x,p.y+r*n.y,p.z+r*n.z);
    if(j>=tailN-1)n.addScaledVector(tangent,j===tailN?8:.75).normalize();
    normals.setXYZ(idx,n.x,n.y,n.z)
   }
  }
  xyz.needsUpdate=normals.needsUpdate=true
 }
 const center={x:0,y:0,z:0};
 function pose(t,options){
  const look=clamp(options?.look??0,-1,1),reach=clamp(options?.reach??1.85,1.85,7.6);
  const lift=clamp(options?.lift??0,0,3),side=clamp(options?.side??.95,-1,1);
  const blink=clamp(options?.blink??0,0,1),lunge=(reach-1.85)/5.75;
  const breath=sin(t*3.04),focus=sin(t*1.51);
  const intensity=clamp(options?.run??0,0,1);
  const run=intensity*intensity*(3-2*intensity);
  const phase=((options?.stride??0)%strideLength)/strideLength;
  const angle=phase*tau;
  const extension=cos(angle-tau*.38),flight=cos(2*(angle-tau*.38));
  const pitch=.133*sin(angle-tau*.455);
  const torsoY=3.21+.184*flight-.123*extension;
  const frontHeight=torsoY-1.97*pitch,frontZ=-1.42+.43*extension;
  const hipY=torsoY+1.76*pitch,hipZ=-4.96-.49*extension;
  const restY=.057*breath-.048*lunge,restZ=1.95*lunge;
  body.scale.set(1-.101*run,mix(1+.019*breath-.064*lunge,.948-.04*extension,run),
   mix(1+.28*lunge,1.055+.14*extension,run));
  body.rotation.x=run*pitch;
  const tilt=body.rotation.x,sy=2.49*body.scale.y,sz=-3.61*body.scale.z;
  // Keep the spine centered while the legs reach out or tuck underneath.
  const py=mix(2.49*(1+.019*breath-.064*lunge)+restY,torsoY,run);
  const pz=mix(-3.61*(1+.28*lunge)+restZ,-3.52+.054*extension,run);
  body.position.set(.075*run*sin(angle),py-sy*cos(tilt)+sz*sin(tilt),pz-sz*cos(tilt)-sy*sin(tilt));
  flex(run*(.159-.314*extension));
  head.position.set(.176*look+.074*run*sin(angle-.42),
   mix(3.58+.09*breath-.41*lunge+.194*lift,4.12+.51*(frontHeight-3.2)+.074*sin(angle),run),
   mix(-.494+1.83*lunge-.26*lift,.074+.314*extension,run));
  head.rotation.set(mix(.102+.139*lunge-.046*lift+.026*focus,.112+.29*pitch,run),
   .48*look-.04*run*sin(angle-.5),-.045*look+.024*focus-.06*look*run,'YXZ');
  for(let k=0;k<2;k++){
   const s=k*2-1;
   eyes[k].scale.y=1-.954*blink;
   eyes[k].scale.z=1-.59*blink;gazes[k].visible=blink<.87;
   gazes[k].position.x=look*.112-s*.045;
   gazes[k].position.y=-.047-.043*lunge+.04*lift;
   ears[k].rotation.z=s*(-.048-.141*lunge+.146*Math.pow(Math.max(0,cos(t*2.28+2.14*k)),32));
   ears[k].rotation.x=.063*focus-.183*lunge-run*(.244+.093*cos(angle-.63));
   pushOff(rear[k],s,phase,run,hipY,hipZ)
  }
  positionLeg(planted,-1,-1.41,0,.994,0,phase,run,frontHeight,frontZ,restY,restZ);
  positionLeg(swipe,1,side*1.4,lift,reach,lunge,phase,run,frontHeight,frontZ,restY,restZ);
  curl(t,run,angle,look,hipY,hipZ);
  const p=swipe.paw.position;
  center.x=p.x;center.y=p.y;center.z=p.z;
  return center
 }
 pose(0);
 return {root,pose}
}

