// Miniature robot cleaner. Local +Z follows the front sensor bar.
// Only the two sweepers extend beyond the 2.38-unit collision bumper.
export function makeVacuum(T,variant=0){
 const root=new T.Group(),pi=Math.PI,tau=2*pi,sides=[-1,1];
 const [shell,accent,inlay]=[
  [0xfff7dc,0x089f9f,0x253847],
  [0xf6e6de,0xeb5943,0x282444],
  [0x334366,0x58e4ed,0x12182d]
 ][variant]||[0xfff7dc,0x089f9f,0x253847];
 const black=0x101620,rubber=0x222933,chrome=0xc8d1d8,steel=0x647584,orange=0xffab17;
 const paint=(roughness,metalness)=>new T.MeshStandardMaterial({
  vertexColors:true,roughness,metalness,envMapIntensity:1.15
 });
 const enamel=paint(.225,.17),metal=paint(.39,.68),tire=paint(.76,.03),glass=paint(.115,.46);
 // The scanner and the housing use the same status colour at all angles.
 const led=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false,vertexColors:true});
 const brushed=new Uint8Array(48*96*4).fill(255);
 for(let j=0;j<96;j++)for(let i=0;i<48;i++){
  brushed[(j*48+i)*4+2]=168+((j*227)%63)+((i*131+j*17)%21)
 }
 const grain=new T.DataTexture(brushed,48,96,T.RGBAFormat);
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.minFilter=grain.magFilter=T.LinearFilter;grain.needsUpdate=true;
 metal.metalnessMap=grain;
 root.name='Robô aspirador';
 const cache=new Map(),spin=new T.Quaternion(),angles=new T.Euler();
 function add(geo,m,c,x=0,y=0,z=0,rot){
  if(rot)geo.applyQuaternion(rot.isQuaternion?rot:spin.setFromEuler(angles.set(...rot)));
  geo.translate(x,y,z);
  if(!cache.has(m))cache.set(m,[]);
  cache.get(m).push([geo,new T.Color(c)])
 }
 const box=(x,y,z,w,h,d,m,c,r)=>add(new T.BoxGeometry(w,h,d),m,c,x,y,z,r);
 const cyl=(x,y,z,r,h,m,c,n=32,rot)=>add(new T.CylinderGeometry(r,r,h,n),m,c,x,y,z,rot);
 const ring=(x,y,z,r,t,m,c,rot=[pi/2,0,0],s=32)=>add(new T.TorusGeometry(r,t,5,s),m,c,x,y,z,rot);
 function profile(points,m,c,z=0,start=0,length=tau,count=64){
  add(new T.LatheGeometry(points.map(a=>new T.Vector2(...a)),count,start,length),m,c,0,0,z)
 }
 function band(r,y,w,a,d,m,c,z=0){
  profile([[r+w/2,y],[r-w/2,y]],m,c,z,a-d/2,d,Math.max(4,Math.ceil(d*15)))
 }
 function strip(r,y,h,a,d,m,c){
  profile([[r,y-h/2],[r,y+h/2]],m,c,0,a-d/2,d,Math.max(4,Math.ceil(d*15)))
 }
 function bristle(x0,y0,z0,x1,y1,z1,a,b,c){
  const v=new T.Vector3(x1-x0,y1-y0,z1-z0);
  const geo=new T.CylinderGeometry(b,a,v.length(),5);
  const orientation=spin.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
  add(geo,tire,c,(x0+x1)*.5,(y0+y1)*.5,(z0+z1)*.5,orientation)
 }
 // Keep each moving part independent, batching its paint and trim once.
 function flush(group){
  for(const [material,parts] of cache){
   let n=0,count=0;
   for(const [g] of parts){n+=g.attributes.position.count;count+=g.index.count}
   const geometry=new T.BufferGeometry(),idx=new Uint16Array(count);
   for(const key of ['position','normal','color','uv']){
    const size=key==='uv'?2:3;
    geometry.setAttribute(key,new T.BufferAttribute(new Float32Array(n*size),size))
   }
   const dst=geometry.attributes;
   let base=0,cursor=0;
   for(const [g,tint] of parts){
    const src=g.attributes;
    for(const key of ['position','normal','uv'])dst[key].array.set(src[key].array,base*src[key].itemSize);
    for(let i=0;i<src.position.count;i++)tint.toArray(dst.color.array,3*(i+base));
    for(const k of g.index.array)idx[cursor++]=base+k;
    base+=src.position.count;g.dispose()
   }
   geometry.setIndex(new T.BufferAttribute(idx,1));
   const o=new T.Mesh(geometry,material);
   o.receiveShadow=o.castShadow=material!==led;
   group.add(o)
  }
  cache.clear()
 }
 function hub(name,x,y,z){
  const part=new T.Group();part.name=name;part.position.set(x,y,z);root.add(part);return part
 }

 // Tire guard, sprung rubber bumper and sharply polished split line.
 cyl(0,.292,0,1.915,.277,tire,black,56);
 profile([[1.66,.219],[2.06,.218],[2.183,.257],[2.249,.326],[2.281,.487],[2.278,.858]],enamel,inlay);
 profile([[2.212,.298],[2.308,.321],[2.362,.357],[2.38,.389],[2.38,.487],[2.369,.515],[2.329,.526]],tire,rubber);
 profile([[2.311,.491],[2.358,.526],[2.36,.749],[2.344,.793],[2.308,.816]],glass,black);
 profile([[2.313,.776],[2.355,.804],[2.351,.837],[2.3,.859]],metal,chrome);
 profile([[2.31,.824],[2.344,.853],[2.333,.922],[2.293,.974],[2.213,1.009],[2.126,1.019]],enamel,shell);
 profile([[2.143,1.017],[2.078,1.022],[2.06,1.007]],tire,black);
 profile([[2.069,.99],[2.069,1.016],[2.039,1.041],[1.958,1.051],[0,1.051]],enamel,shell);
 band(2.092,1.026,.024,0,tau,metal,steel);
 // Flush optoelectronic windows and two circular proximity cameras.
 strip(2.367,.638,.227,0,1.28,glass,0x183044);
 strip(2.37,.647,.092,0,.414,led,0xffffff);
 for(const side of sides){
  const a=side*.377,x=Math.sin(a),z=Math.cos(a);
  const normal=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(x,0,z));
  cyl(2.363*x,.64,2.363*z,.117,.022,metal,steel,20,normal);
  cyl(2.374*x,.64,2.374*z,.087,.009,glass,0x071022,18,normal);
  strip(2.364,.645,.067,side*1.555,.342,led,0xffffff);
  strip(2.363,.648,.139,pi+side*.63,.452,led,0xffffff);
  for(let i=0;i<5;i++){
   const t=side*(1.985+i*.09);
   strip(2.367,.641,.172,t,.047,metal,steel)
  }
  // Removable cover, hinge and short inset grille behind the scanner.
  box(1.24*side,1.057,-.455,.471,.015,.033,tire,inlay);
  box(1.627*side,1.059,-.455,.258,.018,.073,metal,steel);
  for(let j=0;j<7;j++){
   const width=.507-.027*j;
   box(side*(1.18-.036*j),1.056,-.688-j*.113,width,.014,.047,tire,inlay,[0,-side*.18,0])
  }
  // Broken warning arc across the top rim. Visible even in overhead view.
  for(const k of [-1,1]){
   const angle=side*(pi/2+k*.688);
   band(1.928,1.055,.176,angle,1.11,enamel,inlay);
   band(1.928,1.061,.105,angle,1.032,led,0xffffff)
  }
  band(1.928,1.057,.15,side*pi/2,.213,metal,chrome);
  for(let i=0;i<3;i++){
   const angle=side*(1.439+i*.124);
   box(1.745*Math.sin(angle),1.061,1.745*Math.cos(angle),.096,.022,.211,enamel,accent,[0,angle+.32*side,0])
  }
 }
 // The front is marked by two inset amber chevrons, the rear by a
 // three-segment charge indicator and recessed charging contacts.
 for(const side of sides){
  for(let j=0;j<2;j++){
   box(side*.214,1.061,1.564+j*.185,.464,.021,.117,enamel,inlay,[0,.385*side,0]);
   box(side*.212,1.074,1.574+j*.185,.434,.009,.081,enamel,orange,[0,.385*side,0])
  }
  strip(2.369,.63,.15,pi+side*.185,.092,metal,0xd9b064)
 }
 box(0,1.064,-1.697,.849,.028,.21,tire,black);
 for(let i=-1;i<=1;i++)box(i*.248,1.082,-1.697,.198,.014,.102,led,0xffffff);

 // Lid control panel with recessed power and docking glyphs.
 cyl(0,1.06,.858,.41,.039,metal,chrome,40);
 cyl(0,1.085,.858,.371,.024,glass,black,40);
 band(.229,1.099,.045,pi,tau-.967,led,0xffffff,.858);
 box(0,1.104,1.037,.048,.011,.229,led,0xffffff);
 for(const s of sides){
  cyl(.692*s,1.061,.851,.172,.028,enamel,inlay,22);
  cyl(.692*s,1.08,.851,.14,.016,enamel,accent,22)
 }
 for(const s of sides)box(-.689+s*.043,1.095,.865,.033,.015,.132,metal,0xffffff,[0,s*.72,0]);
 ring(.685,1.093,.854,.065,.019,metal,0xffffff,[pi/2,0,0],14);

 // Lidar cradle is fixed. The tinted optical band rotates under the cap.
 const rz=-.535;
 cyl(0,1.093,rz,.738,.092,tire,inlay,42);
 cyl(0,1.152,rz,.691,.063,metal,chrome,42);
 cyl(0,1.292,rz,.653,.229,glass,0x101826,42);
 cyl(0,1.409,rz,.683,.052,led,0xffffff,42);
 cyl(0,1.452,rz,.662,.055,enamel,accent,42);
 cyl(0,1.482,rz,.575,.018,metal,0x98a5b2,40);
 band(.533,1.495,.043,0,tau,enamel,inlay,rz);
 flush(root);
 const scanner=hub('Lidar',0,1.295,rz);
 for(const s of sides){
  box(0,0,s*.643,.26,.164,.056,metal,steel);
  box(0,0,s*.676,.217,.112,.025,glass,0x070e17);
  box(0,0,s*.693,.116,.051,.013,led,0xffffff);
  box(.304*s,.205,0,.316,.015,.071,enamel,inlay,[0,s*.23,0])
 }
 flush(scanner);

 const wheels=[],brushes=[];
 for(const side of sides){
  const wheel=hub('Roda',side*2.068,.311,-.264);wheels.push(wheel);
  const axis=[0,0,pi/2];
  cyl(0,0,0,.289,.332,tire,black,24,axis);
  cyl(.171*side,0,0,.194,.038,tire,steel,18,axis);
  cyl(.198*side,0,0,.121,.028,tire,inlay,14,axis);
  for(let i=0;i<16;i++){
   const a=i*tau/16;
   box(0,.293*Math.cos(a),.293*Math.sin(a),.32,.033,.057,tire,rubber,[a,0,0])
  }
  for(let i=0;i<3;i++){
   const a=i*tau/3;
   box(.217*side,.075*Math.cos(a),.075*Math.sin(a),.014,.077,.03,tire,accent,[a,0,0])
  }
  flush(wheel);
  const brush=hub('Escova',side*1.646,.114,1.336);brushes.push(brush);
  cyl(0,0,0,.196,.136,tire,inlay,16);
  cyl(0,.044,0,.148,.131,tire,accent,16);
  for(let i=0;i<3;i++){
   const a=i*tau/3,s=Math.sin(a),c=Math.cos(a);
   bristle(s*.09,0,c*.09,s*.455,-.027,c*.455,.102,.073,accent);
   for(let j=-3;j<=3;j++){
    const b=a+side*(.164+j*.045),r=.964-.018*Math.abs(j);
    bristle(s*.4+c*j*.013,-.021,c*.4-s*j*.013,Math.sin(b)*r,-.083,Math.cos(b)*r,
     .036,.02,j===0?orange:Math.abs(j)===3?steel:black)
   }
  }
  flush(brush)
 }
 // A soft wedge of light on the floor, no extra real-time light or shadow.
 const n=64,pixels=new Uint8Array(n*n*4).fill(255);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const d=j/(n-1),x=(2*i+1)/n-1,spread=.26+d*.68;
  const alpha=(1-d)**1.85*Math.exp(-3*(x/spread)**2)*Math.min(1,d*14);
  pixels[4*(j*n+i)+3]=Math.round(alpha*255)
 }
 const tex=new T.DataTexture(pixels,n,n,T.RGBAFormat);
 tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
 const light=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,
  toneMapped:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2});
 const glow=new T.Mesh(new T.PlaneGeometry(5.2,2.87),light);
 glow.name='Luz de piso';glow.position.set(0,.038,3.63);glow.rotation.x=-pi/2;
 glow.geometry.attributes.uv.array.forEach((v,i,a)=>{if(i%2)a[i]=1-v});
 root.add(glow);
 const tint={idle:new T.Color(0x99bcc7),clean:new T.Color(0x42efff),alert:new T.Color(0xffae12),hit:new T.Color(0xff4233)};
 let previous=null,wheelAngle=0,sweepAngle=0,scanAngle=0;
 function pose(t,speed=0,mode='idle'){
  const dt=previous===null?0:Math.max(0,Math.min(.15,t-previous));
  previous=t;
  const idle=mode==='idle',alert=mode==='alert',hit=mode==='hit';
  wheelAngle=(wheelAngle+speed*dt/.311)%tau;
  sweepAngle=(sweepAngle+dt*(idle?0:hit?1:alert?6.2:8.5+speed*.65))%tau;
  scanAngle=(scanAngle+dt*(idle?.64:alert?8.7:5.1))%tau;
  scanner.rotation.y=scanAngle;
  for(let j=0;j<2;j++){
   wheels[j].rotation.x=wheelAngle;
   brushes[j].rotation.y=sides[j]*sweepAngle
  }
  const pulse=.5+.5*Math.sin(t*(alert?9.28:3.7));
  led.color.copy(tint[mode]||tint.idle).multiplyScalar(idle?.21+.08*pulse:alert?1.03+1.25*pulse:hit?1.65:.83+.17*pulse);
  light.color.copy(led.color);light.opacity=idle?.09:alert?.41+.2*pulse:hit?.42:.25
 }
 pose(0);previous=null;
 return {root,pose}
}
