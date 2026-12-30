// Only the furniture's feet are obstacles. The entire upper assembly lives
// in a separate local batch, so a chase camera can lift the roof away.
const pi=Math.PI,sides=[-1,1];
const walnut=0x884c2e,honey=0xd69454,cream=0xffedc4,navy=0x223552,
 brass=0xe7ad52,steel=0xb4c6d0,rubber=0x22272d,teal=0x247e80,
 red=0xd43829,blue=0x2472c5,orange=0xf18018,yellow=0xffcc31;

// Bake local geometry into indexed meshes. Each collection owns its own
// materials, including the two wood surfaces on opposite sides of the cut.
function studio(e,root){
 const {T}=e,bins=new Map(),matrix=new T.Matrix4(),pose=new T.Object3D();
 const V=(...a)=>new T.Vector3(...a);
 function node(parent,x=0,y=0,z=0,yaw=0){
  const group=new T.Group();group.position.set(x,y,z);group.rotation.y=yaw;parent.add(group);return group
 }
 function draw(p,geometry,x,y,z,color,finish='satin',rot){
  if(rot?.isQuaternion)pose.quaternion.copy(rot);
  else pose.rotation.set(...(rot||[0,0,0]));
  pose.position.set(x,y,z);pose.updateMatrix();
  matrix.copy(pose.matrix);
  for(let q=p;q!==root;q=q.parent){q.updateMatrix();matrix.premultiply(q.matrix)}
  geometry.applyMatrix4(matrix);
  if(!bins.has(finish))bins.set(finish,[]);
  bins.get(finish).push([geometry,new T.Color(color)])
 }
 const box=(p,x,y,z,w,h,d,c,f,r)=>draw(p,new T.BoxGeometry(w,h,d),x,y,z,c,f,r);
 const cyl=(p,x,y,z,a,b,h,c,f,n=20,r)=>draw(p,new T.CylinderGeometry(a,b,h,n),x,y,z,c,f,r);
 const oval=(p,x,y,z,a,b,d,c,f,r)=>draw(p,new T.SphereGeometry(1,16,10).scale(a,b,d),x,y,z,c,f,r);
 function rod(p,a,b,r,c,f,n=10){
  const v=V(...a),d=V(...b).sub(v),h=d.length();v.addScaledVector(d,.5);
  cyl(p,v.x,v.y,v.z,r,r,h,c,f,n,new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()))
 }
 const hoop=(p,x,y,z,r,t,c,f,rot=[pi/2,0,0])=>draw(p,new T.TorusGeometry(r,t,6,24),x,y,z,c,f,rot);
 function wood(){
  const map=e.canvasTexture(512,256,(c,w,h)=>{
   c.fillStyle='#ebe7e1';c.fillRect(0,0,w,h);
   for(let i=0;i<180;i++){
    const a=i*17.38%h,b=Math.sin(i*.7)*3;
    c.strokeStyle=i%2?'#60411e2b':'#fff9eb8a';c.lineWidth=.44+i%8*.17;
    c.beginPath();c.moveTo(0,a);
    for(let x=8;x<=w;x+=8)c.lineTo(x,a+b*Math.sin(x*pi/128)+.47*Math.sin(x*pi/32));
    c.stroke()
   }
  });
  map.wrapS=map.wrapT=T.RepeatWrapping;
  return {map,bumpMap:map,bumpScale:.043,roughness:.48}
 }
 function finish(){
  root.clear();
  for(const [kind,list] of bins){
   let vertices=0,indices=0;
   for(const [g] of list){vertices+=g.attributes.position.count;indices+=g.index.count}
   const merged=new T.BufferGeometry(),ix=new (vertices>65535?Uint32Array:Uint16Array)(indices);
   const pos=new Float32Array(3*vertices),normal=new Float32Array(3*vertices),colors=new Float32Array(3*vertices),uv=new Float32Array(2*vertices);
   let base=0,idx=0;
   for(const [g,c] of list){
    const {position:a,normal:n}=g.attributes;
    pos.set(a.array,base*3);normal.set(n.array,base*3);
    for(let j=0;j<a.count;j++){
     const q=j+base;
     c.toArray(colors,q*3);
     uv[q*2]=(a.getX(j)+a.getY(j))*.082;
     uv[q*2+1]=(a.getZ(j)+a.getY(j))*.193
    }
    for(const k of g.index.array)ix[idx++]=k+base;
    base+=a.count;g.dispose()
   }
   for(const [key,arr] of Object.entries({position:pos,normal,color:colors,uv}))merged.setAttribute(key,new T.BufferAttribute(arr,key==='uv'?2:3));
   merged.setIndex(new T.BufferAttribute(ix,1));
   const props=kind==='wood'?wood():kind==='metal'?{metalness:.72,roughness:.32}:{roughness:.51};
   const material=kind==='lit'?new T.MeshBasicMaterial({toneMapped:false,vertexColors:true}):new T.MeshStandardMaterial({vertexColors:true,...props});
   e.mesh(merged,material,0,0,0,root)
  }
  bins.clear()
 }
 return {node,box,cyl,oval,rod,hoop,finish}
}

function book(k,p,y,w,d,h,color){
 const {box}=k;
 for(const sign of sides)box(p,0,y+h/2+sign*(h/2-.045),0,w,.09,d,color);
 box(p,0,y+h/2,0,w-.15,h-.18,d-.16,cream);
 box(p,-w*.5+.041,y+h/2,0,.16,h,d,color);
 for(const i of [-.419,-.376,.376,.419])box(p,-w*.5-.044,y+h/2,d*i,.026,h*.92,.074,brass,'metal');
 for(const m of [.28,.55,.7])box(p,0,y+h*m,0,w-.125,.015,d-.137,0xcbb68a);
 box(p,w*.207,y+h*.4,d*.47,.207,.046,d*.28,red);
 for(const s of sides){
  box(p,s*(w/2-.259),y+h+.011,0,.034,.018,d-.48,brass);
  box(p,0,y+h+.011,s*(d/2-.25),w-.485,.018,.034,brass)
 }
}

function coffee(k,top){
 const {node,box,cyl,oval,rod,hoop}=k;
 const lamp=node(top,-4.86,0,-.86);
 cyl(lamp,0,.096,0,1.65,1.78,.192,navy);
 cyl(lamp,0,.25,0,1.31,1.58,.17,brass,'metal');
 oval(lamp,0,1.47,0,1.29,1.51,1.29,teal);
 cyl(lamp,0,2.424,0,.42,.97,1.29,teal);
 for(const [y,r] of [[.698,1.129],[1.449,1.292],[1.593,1.288],[3.015,.475]])hoop(lamp,0,y,0,r,.045,brass,'metal');
 cyl(lamp,0,3.329,0,.23,.21,.55,brass,'metal');
 // Scalloped pleats, brass finial and weighted pull chain.
 cyl(lamp,0,4.685,0,1.501,2.23,2.695,0xffdda2,'lit',44);
 for(let i=0;i<32;i++){
  const a=i*pi/16,x=Math.cos(a),z=Math.sin(a);
  rod(lamp,[x*2.23,3.336,z*2.23],[x*1.5,6.029,z*1.5],.039,0xf3ba72,'lit',5)
 }
 for(const [y,r] of [[3.342,2.23],[6.036,1.508]])hoop(lamp,0,y,0,r,.064,brass,'metal');
 oval(lamp,0,6.137,0,.156,.209,.156,brass,'metal');
 rod(lamp,[1,3.36,.69],[1,2.057,.69],.022,brass,'metal');oval(lamp,1,1.933,.69,.108,.158,.108,brass,'metal');
 book(k,node(top,3.344,0,-.68,-.146),0,5.05,6.55,.742,red);
 book(k,node(top,3.224,0,-.66,.144),.756,4.784,6.096,.582,navy);
 const glasses=node(top,3.28,1.44,-.581,.43);
 for(const sign of sides){
  hoop(glasses,sign*.864,0,0,.731,.089,rubber);
  rod(glasses,[sign*1.582,0,0],[sign*.85,.19,-1.499],.059,rubber);
  rod(glasses,[sign*.85,.19,-1.499],[sign*.256,.228,-1.36],.062,rubber)
 }
 rod(glasses,[-.225,.067,0],[.225,.067,0],.053,brass,'metal');
 const mug=node(top,-1.46,0,2.041,-.32);
 cyl(mug,0,.081,0,1.515,1.42,.161,cream);
 hoop(mug,0,.164,0,1.352,.046,brass,'metal');
 cyl(mug,0,.824,0,.952,.647,1.317,0xe7b166);
 hoop(mug,0,1.504,0,.916,.067,cream);
 cyl(mug,0,1.494,0,.876,.875,.024,0x47221a);
 hoop(mug,-.937,.897,0,.433,.097,cream,'satin',[0,0,0])
}

function kitchen(k,top){
 const {node,box,cyl,oval,rod,hoop}=k;
 // Folded checked napkin, ceramic platter and scored, seeded rolls.
 const cloth=node(top,-3.6,0,0,.078);
 for(let i=0;i<9;i++)for(let j=0;j<12;j++){
  box(cloth,(i-4)*.716,.042,(j-5.5)*.716,.716,.083,.716,[cream,0xe69b8c,red][i%2+j%2])
 }
 const plate=node(cloth,.2,.087,-.6);
 cyl(plate,0,.146,0,2.62,2.06,.29,0xfffcde,'satin',36);
 hoop(plate,0,.277,0,2.43,.094,blue);
 for(let sign of sides){
  const loaf=node(plate,.018,.276,sign*.94,sign*.15);
  oval(loaf,0,.418,0,2.151,.826,.915,0xbe5924);
  oval(loaf,0,.524,0,2.066,.774,.89,0xe38b36);
  for(let j=-1;j<=1;j++){
   oval(loaf,j*.872,1.269-.077*j*j,0,.15,.05,.562,0xffdf8e,'satin',[.08,-.55,j*-.15]);
   for(let side of sides)oval(loaf,.846*j+side*.397,1.261-.129*j*j,.183*side,.039,.036,.079,cream)
  }
 }
 const board=node(top,3.56,0,.167,-.268);
 box(board,0,.18,0,5.78,.361,6.21,0xf2c286,'wood');
 box(board,0,.18,-3.529,1.76,.358,.98,0xf2c286,'wood');
 hoop(board,0,.375,-3.558,.186,.05,walnut);
 const tomato=node(board,-.638,.36,-.701);
 oval(tomato,0,.989,0,1.276,1.099,1.276,red);
 for(let i=0;i<6;i++){
  const sprig=node(tomato,0,2.062,0,i*pi/3);
  oval(sprig,0,0,.367,.13,.071,.423,0x417432,'satin',[.119,0,.163])
 }
 rod(tomato,[0,2.08,0],[.18,2.526,-.109],.086,0x608934);
 for(let i=0;i<3;i++){
  const x=-1.11+i*.75;
  cyl(board,x,.482+i*.113,1.436,.946,.946,.202,red,'satin',22,[0,0,.095]);
  cyl(board,x,.582+i*.113,1.436,.747,.748,.035,0xff8448,'satin',22,[0,0,.095]);
  for(let j=0;j<3;j++)oval(board,x+.405*Math.cos(j*pi*2/3),.641+i*.113,1.436+.404*Math.sin(j*pi*2/3),.103,.032,.079,cream)
 }
 box(board,1.84,.481,-.849,.819,.174,3.339,steel,'metal');
 box(board,1.587,.55,1.711,.508,.366,2.241,navy);
 for(const z of [1.018,1.756,2.476])cyl(board,1.577,.736,z,.066,.066,.027,steel,'metal',12)
}

function garage(k,top){
 const {node,box,cyl,oval,hoop,rod}=k;
 const vice=node(top,-5.16,0,1.888,.065);
 cyl(vice,0,.223,0,2.329,2.445,.448,rubber,'metal',28);
 cyl(vice,0,.574,0,2.174,2.26,.288,blue);
 box(vice,0,1.225,.037,2.573,1.081,3.966,blue);
 box(vice,0,1.445,-2.158,1.366,.844,2.318,steel,'metal');
 for(const side of sides){
  box(vice,0,2.076,side*1.063,3.59,1.185,1.273,blue);
  box(vice,0,2.646,side*.581,3.722,.474,.418,steel,'metal');
  for(let i=-2;i<=2;i++)box(vice,i*.67,2.885,side*.584,.034,.022,.372,rubber);
  cyl(vice,side*1.879,.771,0,.225,.225,.178,steel,'metal',6)
 }
 cyl(vice,0,1.312,2.32,.431,.453,.788,steel,'metal',20,[pi/2,0,0]);
 rod(vice,[-1.851,.486,2.529],[1.841,2.149,2.529],.104,steel,'metal');
 for(const sign of sides)oval(vice,sign*1.84,1.317+sign*.833,2.529,.22,.22,.22,steel,'metal');
 const hammer=node(top,3.409,0,-1.375,-.329);
 cyl(hammer,0,.604,.921,.349,.394,6.269,honey,'wood',14,[pi/2,0,0]);
 box(hammer,0,.618,-2.12,3.473,1.231,1.42,rubber,'metal');
 cyl(hammer,1.808,.619,-2.12,.76,.766,.491,steel,'metal',16,[0,0,pi/2]);
 box(hammer,-1.908,.887,-2.12,.844,.67,1.408,steel,'metal');
 const driver=node(top,6.47,.565,.363,-.217);
 cyl(driver,0,0,-1.729,.134,.134,4.264,steel,'metal',14,[pi/2,0,0]);
 cyl(driver,0,0,1.326,.57,.481,2.961,red,'satin',12,[pi/2,0,0]);
 for(let i=-1;i<=1;i++)cyl(driver,0,0,1.431+i*.511,.546,.568,.126,rubber,'satin',12,[pi/2,0,0]);
 box(driver,0,0,-3.859,.451,.042,.494,steel,'metal');
 for(const [x,z] of [[-.152,1.891],[1.445,3.661],[.296,-.617],[6.825,3.761],[-4.378,-3.246]]){
  cyl(top,x,.266,z,.703,.703,.534,steel,'metal',6);
  cyl(top,x,.539,z,.347,.347,.014,rubber,'satin',16);
  hoop(top,x,.546,z,.382,.043,steel,'metal')
 }
}

function furniture(e){
 const {underX:X,underZ:Z,variant:v}=e.config;
 const top=e.group(X,-3.35,Z),feet=e.group(X,-12,Z);
 top.userData.halfX=8.8;top.userData.halfZ=5.2;
 top.name=['Mesa de centro','Banco da cozinha','Bancada de ferramentas'][v];
 feet.name='Pés de '+top.name;
 e.occluders.push(top);e.dynamic.push(top);
 const k=studio(e,top),legs=studio(e,feet),edge=[walnut,teal,navy][v];
 k.box(top,0,-.413,0,17.6,.826,10.4,v===0?walnut:honey,'wood');
 k.box(top,0,-.855,0,17.28,.147,10.1,v===2?rubber:edge);
 for(const s of sides){
  k.box(top,0,-1.372,4.055*s,14.883,.897,.684,edge);
  k.box(top,7.223*s,-1.372,0,.704,.897,8.194,edge);
  if(!v){
   const front=k.node(top,0,-1.341,s*4.437,s<0?pi:0);
   for(const side of sides){
    k.box(front,side*3.459,0,0,6.816,.768,.211,0xa15b37,'wood');
    k.box(front,side*3.459,.026,.228,1.172,.135,.213,brass,'metal')
   }
  }
  if(v===2){
   for(let i=-11;i<=11;i++){
    k.box(top,i*.583,-1.38,s*4.404,.283,.91,.033,orange,'satin',[0,0,-.334])
   }
  }
 }
 for(const x of [-7.25,7.25])for(const z of [-4.1,4.1]){
  const leg=legs.node(feet,x,0,z);
  if(v===2){
   legs.box(leg,0,.203,0,1.678,.404,1.618,rubber);
   legs.box(leg,0,4,0,1.264,7.66,1.231,navy,'metal');
   for(const s of sides)legs.box(leg,s*.539,4,0,.162,7.46,1.349,steel,'metal');
   for(const h of [.681,6.32]){
    legs.box(leg,0,h,0,1.46,.563,1.423,orange);
    for(const side of sides)legs.cyl(leg,0,h,side*.75,.151,.152,.146,steel,'metal',6,[pi/2,0,0])
   }
   e.solid(X+x,Z+z,1.678,1.618)
  }else{
   const wood=v===0?'wood':'satin';
   legs.cyl(leg,0,.081,0,.545,.559,.162,rubber);
   legs.cyl(leg,0,.466,0,.502,.561,.629,brass,'metal');
   legs.cyl(leg,0,3.923,0,.687,.438,6.38,edge,wood);
   for(const y of [.89,5.737,6.59])legs.cyl(leg,0,y,0,.725,.71,.189,v?cream:brass,v?'satin':'metal');
   legs.oval(leg,0,6.163,0,.817,.478,.817,edge,wood);
   legs.cyl(leg,0,7.223,0,.785,.728,1.20,edge,wood);
   e.circ(X+x,Z+z,.72)
  }
 }
 if(v)for(const x of [-7.25,7.25]){
  if(v===1)legs.rod(feet,[x,2.079,-4],[x,2.079,4],.248,teal);
  else legs.box(feet,x,1.55,0,.62,.69,8.17,navy,'metal')
 }
 const dress=[coffee,kitchen,garage][v];dress(k,top);
 k.finish();legs.finish();
 // World-space bounds let the chase camera cut the complete prop assembly,
 // without moving the visible objects or the footprint of the legs.
 const bounds=new e.T.Box3().setFromObject(top,true),mid=(bounds.min.y+bounds.max.y)*.5;
 const offset=top.position.y-mid;
 for(const mesh of top.children)mesh.geometry.translate(0,offset,0);
 top.position.y=mid;top.userData.halfY=(bounds.max.y-bounds.min.y)*.5+.15;
 top.userData.height=top.userData.halfY*2;
 top.updateMatrixWorld(true);
 // Ambient shade remains on the road when the top is cut away.
 const ambient=e.canvasTexture(128,128,c=>{
  const g=c.createRadialGradient(64,64,15,64,64,64);
  g.addColorStop(0,'#0c14284a');g.addColorStop(.59,'#0c14283a');g.addColorStop(1,'#0c142800');
  c.fillStyle=g;c.fillRect(0,0,128,128)
 });
 const shade=e.mesh(new e.T.PlaneGeometry(23,16),new e.T.MeshBasicMaterial({
  map:ambient,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2
 }),0,.093,0,feet,false);
 shade.rotation.x=-pi/2
}

function school(k,root,side){
 const {node,box,cyl}=k;
 if(side===1){
  for(let i=0;i<3;i++){
   const b=node(root,0,i*.637,0,[.047,-.029,.018][i]);
   book(k,b,0,2.122-i*.072,3.758-i*.153,.615,[navy,teal,red][i])
  }
  return
 }
 for(const [i,tint] of [yellow,blue].entries()){
  const pen=node(root,(i-.5)*.835,.412,0,.035);
  cyl(pen,0,0,-.236,.373,.373,3.745,tint,'satin',12,[pi/2,0,0]);
  cyl(pen,0,0,1.469,.409,.41,1.202,navy,'satin',12,[pi/2,0,0]);
  cyl(pen,0,0,-1.838,.394,.394,.194,cream,'satin',12,[pi/2,0,0]);
  box(pen,0,.436,1.256,.175,.085,1.498,navy)
 }
}

function cereal(k,root,side){
 const {node,box,cyl,hoop}=k;
 if(side===1){
  // A folded carton with a contrasting gable, seal and screw cap.
  box(root,0,1.085,.2,1.86,2.17,1.901,cream);
  box(root,0,.543,.2,1.874,.786,1.92,blue);
  box(root,0,1.94,.2,1.873,.144,1.918,blue);
  for(const sign of sides)box(root,sign*.468,2.504,.2,1.18,.115,1.88,blue,'satin',[0,0,-sign*.64]);
  box(root,0,2.964,.2,.116,.308,1.861,cream);
  cyl(root,-.483,2.577,.141,.246,.246,.225,red,'satin',14,[0,0,.64]);
  hoop(root,0,1.296,-.769,.33,.086,teal,'satin',[0,0,0])
 }else{
  const packet=node(root,0,0,.37,.032);
  box(packet,0,.534,0,2.054,1.064,2.947,red);
  for(let i=0;i<5;i++)for(let j=0;j<2;j++)if((i+j)%2===0)box(packet,(i-2)*.409,1.039,-1.171+j*.401,.407,.081,.399,cream);
  cyl(packet,0,1.085,.405,.835,.835,.058,orange);
  hoop(packet,0,1.134,.405,.533,.131,yellow);
  box(packet,0,.838,-1.713,1.891,.044,.668,honey,'satin',[-.075,0,0])
 }
 for(let i=0;i<4;i++)hoop(root,(i-1.5)*.5,.103,-1.865+(i%2)*.468,.186,.107,[yellow,red,teal,orange][i])
}

function tools(k,root,side){
 const {node,box,cyl,hoop}=k;
 if(side===1){
  box(root,0,.709,0,2.133,1.418,4.081,red);
  box(root,0,1.387,0,2.191,.143,4.131,rubber);
  box(root,0,1.607,0,2.148,.323,4.076,red);
  box(root,0,2.083,0,.381,.257,1.973,rubber);
  for(const z of [-1,1]){
   box(root,0,1.906,z*.943,.263,.448,.229,steel,'metal');
   box(root,-1.106,1.297,z*1.192,.098,.574,.397,steel,'metal');
   box(root,-1.164,1.332,z*1.192,.073,.188,.264,rubber);
   box(root,.857,.154,z*1.653,.414,.236,.73,rubber)
  }
 }else{
  const handle=node(root,-.254,.665,0,-.147);
  cyl(handle,0,0,1.004,.574,.641,2.28,orange,'satin',12,[pi/2,0,0]);
  for(const z of [.178,1.853])cyl(handle,0,0,z,.665,.665,.162,rubber,'satin',12,[pi/2,0,0]);
  cyl(handle,0,0,-1.043,.172,.172,2.515,steel,'metal',12,[pi/2,0,0]);
  box(handle,0,0,-2.305,.395,.064,.264,steel,'metal');
  for(let j=0;j<2;j++){
   const z=-1.176*j-.187;
   cyl(root,.729,.239,z,.451,.451,.479,steel,'metal',6);
   cyl(root,.729,.483,z,.231,.231,.014,rubber,'satin',12);
   hoop(root,.729,.488,z,.252,.056,steel,'metal')
  }
 }
}

function dressRamp(e,r,side){
 const style=[school,cereal,tools][e.config.variant];
 // Check the whole footprint against the curved road and shortcut before
 // placing anything. Leave the crossing between the floors unobstructed.
 for(const delta of [-r.rise*.23,0,r.back*.53])for(const offset of [1.92,2.34,2.91]){
  const p=e.sample(r.s+delta),theta=Math.atan2(p.dx,p.dz),dx=Math.sin(theta),dz=Math.cos(theta);
  const x=p.x+side*dz*(e.W/2+offset),z=p.z-side*dx*(e.W/2+offset);
  if(Math.abs(x)<17.1||Math.abs(x)>92.9||Math.abs(z)>45)continue;
  const outside=(q,limit)=>{
   const a=Math.max(0,Math.abs((q.x-x)*dz-(q.z-z)*dx)-1.28);
   const b=Math.max(0,Math.abs((q.x-x)*dx+(q.z-z)*dz)-2.53);
   return a*a+b*b>limit*limit
  };
  if(!e.track.every(q=>outside(q,e.W/2+.31)))continue;
  if(e.cut?.samples?.some(q=>!outside(q,3.01)))continue;
  const root=e.group(x,r.base??(x>0?-12:0),z);root.rotation.y=theta;
  root.name=['Material escolar','Café da manhã','Ferramentas'][e.config.variant];
  const k=studio(e,root);style(k,root,side);k.finish();
  return
 }
}

export function tunnels(e){
 furniture(e);
 for(const r of e.ramps)for(const side of sides)dressRamp(e,r,side)
}
