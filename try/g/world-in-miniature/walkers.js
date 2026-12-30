// Each moving limb is a single indexed mesh. All garment trim, shoes and
// facial details are baked into the vertex colours of the relevant piece.
export function makeWalker(T,variant=0){
 const v=((variant%3)+3)%3,choose=(a,b,c)=>[a,b,c][v],pi=Math.PI,tau=2*pi;
 const dark=0x20212a,ivory=0xfff4dc,brass=0xf8bc54;
 const skin=choose(0xda9166,0x97533d,0xf0b68b),rose=choose(0xbc6c50,0x793831,0xd18a68);
 const hair=choose(0x382329,0x281f2c,0x878684),lock=choose(0x573635,0x3e2931,0xb7b4ac);
 const coat=choose(0x0d9897,0xec5736,0x464981),rib=choose(0x16676c,0xb5382c,0x303550);
 const trim=choose(0xffb836,0xffc055,0x9ba5d0),pants=choose(0x283651,0x384d68,0xb68d68);
 const shoe=choose(0x27536c,0x2d998f,0x4c3832),sole=choose(0xdba343,0x344356,0x272834);
 const vec=(x,y,z)=>new T.Vector3(x,y,z),root=new T.Object3D();
 const fabric=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:0,envMapIntensity:.38});
 const paint=new Map(),sides=[-1,1];
 function pigment(id){
  if(!paint.has(id))paint.set(id,new T.Color(id));
  return paint.get(id)
 }
 let xyz=[],rgb=[],faces=[];
 const cursor=vec(),turn=new T.Matrix4(),angles=new T.Euler();
 // A section consists of y, horizontal and depth radii, and optional x, z,
 // brightness. Elliptic sections give the sleeves and jeans their taper.
 function loft(color,rows,n=12,shift=null,rotation=null){
  const base=xyz.length/3,c=pigment(color);
  if(rotation)turn.makeRotationFromEuler(angles.set(...rotation));
  for(let j=0;j<rows.length;j++){
   const [y,rx,rz,x=0,z=0,brightness=1]=rows[j];
   for(let i=0;i<n;i++){
    const a=i*tau/n;
    cursor.set(x+rx*Math.sin(a),y,z+rz*Math.cos(a));
    if(rotation)cursor.applyMatrix4(turn);
    if(shift)cursor.add(shift);
    xyz.push(cursor.x,cursor.y,cursor.z);
    rgb.push(c.r*brightness,c.g*brightness,c.b*brightness);
    if(j){
     const a=base+n*(j-1)+i,b=base+n*(j-1)+(i+1)%n;
     faces.push(a,b,a+n,b,b+n,a+n)
    }
   }
  }
 }
 function oval(c,x,y,z,w,h,d,rz=0,rx=0,ry=0,n=9,m=6){
  const rows=[];
  for(let j=0;j<=m;j++){
   const a=(j/m-.5)*pi,r=Math.cos(a);
   rows.push([Math.sin(a)*h,r*w,r*d,0,0,.91+.09*Math.sin(a)])
  }
  loft(c,rows,n,vec(x,y,z),rz||rx||ry?[rx,ry,rz]:null)
 }
 function cord(col,r,points,steps=8){
  const path=new T.CatmullRomCurve3(points.map(p=>vec(...p)));
  const g=new T.TubeGeometry(path,steps,r,5,false),a=g.attributes.position,c=pigment(col),base=xyz.length/3;
  for(let j=0;j<a.count;j++){xyz.push(a.getX(j),a.getY(j),a.getZ(j));rgb.push(c.r,c.g,c.b)}
  for(const i of g.index.array)faces.push(base+i);
  g.dispose()
 }
 function piece(name,parent=root){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(faces);
  g.computeVertexNormals();g.computeBoundingSphere();
  const o=new T.Mesh(g,fabric);o.name=name;o.receiveShadow=true;
  parent.add(o);xyz=[];rgb=[];faces=[];return o
 }
 // Pelvis and slightly forward leaning torso. Origin is the hip joint.
 loft(pants,[[-.84,.29,.31],[-.72,1.53,.94],[-.11,1.87,1.23],[.8,1.86,1.16],[1.14,1.52,1.04]],16);
 const pelvis=piece('hips');
 const waist=choose(1.94,1.73,2.07),chest=choose(2.31,2.08,2.33);
 loft(rib,[[.43,1.85,1.23],[.56,2.07,1.4],[.97,2.08,1.41]],16);
 loft(coat,[[.84,2.06,1.36,0,0,.77],[1.13,2.18,1.5],[1.56,2.11,1.46],
  [2.32,waist,1.35],[4.38,chest,1.57,0,.08],[5.55,chest+.04,1.49,0,.04],
  [6.05,chest-.09,1.32],[6.39,1.6,1.09],[6.56,.81,.86,0,0,.63]],18);
 loft(skin,[[6.03,.72,.72,0,0,.71],[6.91,.76,.78],[7.81,.86,.77]],14);
 if(v===0){
  loft(ivory,[[4.45,2.33,1.596,0,.08],[5.04,2.35,1.56,0,.064]],18);
  loft(trim,[[4.18,2.32,1.58,0,.08],[4.42,2.33,1.596,0,.08]],18);
  loft(rib,[[6.27,1.22,1.057],[6.84,1.08,1.04],[6.95,.82,.87]],16);
  cord(dark,.065,[[0,.6,1.4],[0,1.27,1.51],[0,2.38,1.37],[0,4.45,1.68],[0,5.4,1.59],[0,6.33,1.11],[0,6.83,1.04]],15);
  oval(brass,0,6.36,1.24,.103,.245,.092);
  for(const s of sides)cord(rib,.062,[[s*.91,1.17,1.38],[s*1.24,1.69,1.15],[s*1.58,2.18,.81]])
 }else if(v===1){
  oval(rib,0,5.62,-1.03,1.94,1.21,1.1,0,-.33,0,14);
  for(const s of sides){
   oval(coat,s*.78,6.32,-.17,.56,.69,1.45,-s*.28,.15);
   cord(ivory,.059,[[s*.63,6.28,.96],[s*.5,5.52,1.54],[s*.61,4.71,1.68],[s*.51,4.01-s*.22,1.65]]);
   oval(brass,s*.51,4.01-s*.22,1.65,.086,.145,.075);
   cord(rib,.048,[[s*1.23,1.25,1.23],[s*.98,1.75,1.23],[s*.78,2.4,1.24]])
  }
  cord(trim,.052,[[-.76,2.4,1.24],[0,2.43,1.38],[.76,2.4,1.24]])
 }else{
  oval(ivory,0,5.27,1.42,.88,1.27,.23);
  for(const s of sides){
   cord(rib,.19,[[s*1.14,6.45,.71],[s*.9,5.75,1.38],[s*.6,4.94,1.63],[0,4.05,1.69]]);
   oval(trim,s*.59,6.15,1.19,.381,.55,.157,-s*.54,-.46)
  }
  cord(rib,.138,[[0,.66,1.39],[0,1.52,1.46],[0,2.27,1.35],[0,4.05,1.68]]);
  for(const [y,z] of [[1.04,1.68],[2,1.59],[2.96,1.69],[3.91,1.88]])oval(brass,0,y,z,.126,.13,.07)
 }
 const torso=piece('jacket');torso.scale.x=.938;
 // Face and hair are built around the neck pivot. The rear cap descends
 // behind the ears, leaving the brow clear when the head tilts down.
 loft(skin,[[.15,.24,.47,0,.41,.72],[.32,1.02,1.06,0,.27,.91],[.77,1.51,1.41,0,.16],
  [1.57,1.82,1.63,0,.086],[2.47,1.9,1.74],[3.36,1.81,1.59],[4.04,1.27,1.14],[4.32,.42,.38]],20);
 for(const s of sides){
  oval(skin,s*1.83,1.77,0,.318,.54,.365);
  oval(rose,s*1.97,1.78,.174,.143,.3,.21);
  oval(ivory,s*.736,1.982,1.562,.321,.292,.153,0,0,s*.36);
  oval(0x352128,s*.712,1.993,1.678,.177,.24,.112);
  oval(dark,s*.716,2,1.739,.119,.166,.086);
  oval(0xffffff,s*.715-.047,2.087,1.815,.047,.053,.04,0,0,0,6,4);
  cord(v===2?0x514747:hair,.088,[[s*.393,2.56,1.723],[s*.727,2.66,1.691],[s*1.12,2.562,1.412]],6);
  if(v===1)oval(brass,s*1.94,1.39,.212,.153,.175,.16);
 }
 oval(skin,0,1.683,1.689,.244,.32,.253);
 oval(skin,0,1.529,1.78,.29,.186,.23);
 cord(v===1?0x55272d:0x70392e,.049,[[-.42,1.134,1.581],[-.23,1.048,1.599],[.098,1.045,1.599],[.41,1.17,1.563]]);
 oval(hair,0,2.68,-.571,1.966,2.065,1.461,0,0,0,16,10);
 oval(hair,0,3.72,.023,2.076,1.057,1.876,0,0,0,16,8);
 for(const s of sides)oval(hair,s*1.714,2.682,.555,.303,.924,.471,-.13*s);
 if(v===0){
  oval(lock,-.36,3.842,1.16,1.669,.864,.87,.183,0,.052,14,8);
  oval(hair,.908,4.172,.898,1.212,.796,.89,.37,0,.17,12);
  oval(hair,-1.11,3.48,1.165,.937,.566,.636,.42);
  for(const s of sides)cord(hair,.131,[[s*1.74,2.12,.69],[s*1.61,1.07,.588],[s*1.059,.504,1.07],[s*.43,.393,1.344]]);
  oval(hair,0,.442,1.01,.897,.366,.45)
 }else if(v===1){
  for(let j=0;j<10;j++){
   const a=j*tau/10;oval(j%3?hair:lock,1.52*Math.sin(a),3.548+.319*Math.cos(a),1.32*Math.cos(a),.776,.777,.717)
  }
  oval(trim,0,4.56,-.89,1.02,.41,.961);
  for(let j=0;j<7;j++){
   const a=j*tau/7;oval(j%2?hair:lock,.72*Math.sin(a),5.34+.13*Math.sin(a*2),-.948+.663*Math.cos(a),.741,.814,.721)
  }
  oval(hair,0,5.68,-.972,.93,.68,.9)
 }else{
  oval(lock,.231,3.84,.901,1.68,.694,1.038,-.224);
  for(const s of sides){
   oval(lock,s*1.862,2.75,.19,.288,.743,.454);
   const pts=[];
   for(let j=0;j<=16;j++){
    const a=j*tau/16,x=.743+.594*Math.cos(a);
    pts.push([s*x,1.96+.49*Math.sin(a),1.968-.39*x*x*.52])
   }
   cord(dark,.063,pts,20);cord(dark,.048,[[s*1.308,2.09,1.613],[s*1.763,2.137,.97],[s*1.981,2.092,.19]])
  }
  cord(dark,.067,[[-.18,2.024,1.947],[0,2.09,1.98],[.18,2.024,1.947]],4)
 }
 const head=piece('head');head.position.y=7.32;
 const arms=[],legs=[];
 const thigh=6.03,calf=5.94,ankle=1.05,width=choose(1.01,.935,1.042);
 for(const s of sides){
  loft(coat,[[-3.76,.42,.425],[-3.51,.665,.66,0,0,.8],[-3.16,.73,.745],
   [-1.08,.789,.837],[0,.859,.916], [.55,.589,.699],[.776,.156,.196],[.787,0,0]]);
  if(v===0){
   loft(ivory,[[-1.39,.823,.885],[-.82,.848,.886]]);
   loft(trim,[[-1.68,.82,.867],[-1.44,.822,.878]])
  }
  const upper=piece('sleeve',torso);
  upper.position.set(s*(chest+.23),5.54,0);
  loft(coat,[[-2.83,.504,.489],[-2.69,.625,.62],[-1.38,.68,.673],
   [-.38,.711,.733],[.195,.619,.62],[.48,.32,.375]]);
  loft(rib,[[-2.983,.448,.46],[-2.94,.547,.56],[-2.58,.591,.589]]);
  oval(skin,0,-3.468,.045,.471,.797,.569);
  oval(skin,-s*.307,-3.49,.41,.22,.458,.224,.15*s,.32);
  if(v===2&&s===-1){
   loft(dark,[[-3.16,.495,.53],[-2.89,.512,.53]]);
   oval(0xc8ced5,-.456,-3.021,.02,.123,.319,.311);oval(0x26374b,-.532,-3.021,.02,.082,.251,.25)
  }
  const fore=piece('hand',upper);fore.position.y=-3.36;
  arms.push({s,upper,fore});
  const cuff=choose(.709,.569,.776);
  loft(pants,[[-thigh-.72,.208,.28],[-thigh-.48,.666,.71],[-thigh,.772,.785],[-4.65,.823,.853],
   [-2.83,.91,1],[-1.52,.941,1.079],[.015,.947,1.148,0,0,.76],[.68,.752,.794,0,0,.65],[.991,0,0]]);
  if(!v)cord(0x66889f,.057,[[s*.764,-5.87,0],[s*.821,-4.64,0],[s*.925,-2.09,0],[s*.948,.01,0]],9);
  const upperLeg=piece('trousers');
  loft(pants,[[-calf+.04,cuff*.78,cuff*.74,0,0,.81],[-calf+.295,cuff,cuff*1.05],[-calf+.84,cuff*.926,cuff],
   [-2.12,.791,.807,0,-.066],[-.31,.757,.779],[.26,.704,.722],[.592,.318,.338]]);
  loft(v===1?0x587292:pants,[[-calf+.146,cuff+.031,cuff+.036],[-calf+.48,cuff+.041,cuff+.053]]);
  if(!v)cord(0x66889f,.057,[[s*.738,-5.64,0],[s*.793,-2.11,0],[s*.757,-.24,0]],7);
  const shin=piece('shin');
  // Shoe local origin is at the ankle, not the middle of the sole.
  loft(sole,[[-ankle,0,0,0,.454],[-ankle,.754,1.472,0,.454],[-.987,.801,1.538,0,.454],[-.83,.805,1.553,0,.454]],16);
  loft(v===2?0x8e5b39:ivory,[[-.846,.813,1.573,0,.449],[-.597,.797,1.557,0,.457]],16);
  loft(shoe,[[-.624,.793,1.562,0,.455],[-.374,.799,1.513,0,.434],
   [-.209,.765,1.268,0,.275],[.1,.737,.992,0,.002],[.37,.692,.802,0,-.1],[.424,.55,.662,0,-.087]],16);
  if(v!==2){
   for(let j=0;j<3;j++){
    const y=-.056+.128*j,z=1.197-.21*j;
    cord(ivory,.056,[[-.377,y-.043,z-.06],[0,y+.09,z],[.377,y-.043,z-.06]],4)
   }
   oval(trim,s*.774,-.411,.317,.048,.121,.57,0,-.21);
   oval(sole,0,-.098,-1,.366,.341,.104)
  }else oval(dark,0,-.066,1.026,.577,.093,.32,0,.44);
  const foot=piece('shoe');foot.scale.z=.965;
  legs.push({s,upperLeg,shin,foot,hip:vec(),ank:vec(),knee:vec()})
 }
 // One gait cycle is one *same foot* stride. During stance the ankle
 // translates backwards by exactly the distance the parent has travelled.
 const stride=choose(7.66,7.5,7.58),stance=.565,offset=choose(0,.37,.67);
 const down=vec(0,-1,0),axis=vec(),bend=vec(),tangent=vec();
 function segment(model,a,b){
  model.position.copy(a);tangent.subVectors(b,a).normalize();
  model.quaternion.setFromUnitVectors(down,tangent)
 }
 // The release point lives in palm space, so a stride or a turn during
 // the toss moves the prop with the fingers until it leaves the hand.
 const toss={weight:0,swing:0,side:1,target:null};
 function grip(point,radius){
  const hand=arms[toss.side===1?1:0].fore;
  return hand.localToWorld(point.set(0,-3.76,.37+.79*radius/root.scale.x))
 }
 function pose(t,distance,speed,look=0){
  const move=T.MathUtils.smoothstep(Math.abs(speed),0,3.7);
  const cycle=distance/stride+offset,angle=cycle*tau,glance=Math.max(-1,Math.min(1,look));
  const swing=Math.cos(angle-.22)*move,shift=Math.sin(angle-.21)*move;
  const sway=.178*shift,hipYaw=-.129*swing,tilt=.041*shift;
  let height=12.67-.131*move*Math.cos(2*angle-.46);
  for(const leg of legs){
   const {s,hip,ank,foot}=leg;
   const q=cycle+(s<0?.5:0),phase=q-Math.floor(q);
   const u=Math.max(0,(phase-stance)/(1-stance));
   const advance=u*u*u*(10-15*u+6*u*u);
   const lift=Math.sin(pi*u)**2*move;
   const z=stride*(stance*.5-phase+advance)-.38;
   ank.set(s*(width-.146+.146*lift),ankle+lift*(.83+.21*u),move*z);
   foot.position.copy(ank);
   foot.rotation.set(.39*lift*Math.cos(pi*u),s*.062,0,'YXZ');
   hip.set(sway+s*width*Math.cos(hipYaw),s*width*tilt,-s*width*Math.sin(hipYaw));
   // Bound the common pelvis height so neither leg ever stretches.
   const xz=(hip.x-ank.x)**2+(hip.z-ank.z)**2;
   height=Math.min(height,ank.y+Math.sqrt((thigh+calf-.015)**2-xz)-hip.y)
  }
  for(const {s,hip,ank,knee,upperLeg,shin} of legs){
   hip.y+=height;
   axis.subVectors(ank,hip);const span=axis.length();axis.divideScalar(span);
   const along=(thigh*thigh-calf*calf+span*span)/(2*span);
   bend.set(s*.07,0,1);bend.addScaledVector(axis,-bend.dot(axis)).normalize();
   knee.copy(hip).addScaledVector(axis,along).addScaledVector(bend,Math.sqrt(Math.max(0,thigh*thigh-along*along)));
   segment(upperLeg,hip,knee);segment(shin,knee,ank)
  }
  pelvis.position.set(sway,height,0);pelvis.rotation.set(0,hipYaw,tilt,'YXZ');
  torso.position.copy(pelvis.position);
  torso.rotation.set(.028+.018*move,.116*swing+glance*.062,-.023*shift,'YXZ');
  for(const {s,upper,fore} of arms){
   upper.rotation.x=.118+s*swing*.292;upper.rotation.z=s*.027;
   fore.rotation.x=-.267+.128*s*swing-.038*move;
   fore.rotation.z=-s*.056
  }
  head.position.set(sway+.107*shift,height+7.32+.042*Math.sin(t*2.28),.258);
  head.rotation.set(.137+.22*Math.abs(glance)+.018*Math.cos(angle*2)*move,
   glance*.687+.058*swing+.065*Math.sin(t*.71+v),-.053*glance-.021*shift,'YXZ')
  if(toss.weight>0){
   const {weight:w,swing:u,side:s,target}=toss,{upper,fore}=arms[s===1?1:0];
   const heading=Math.atan2(target.x-root.position.x,target.z-root.position.z)-root.rotation.y;
   const change=heading-toss.yaw;
   toss.yaw+=Math.atan2(Math.sin(change),Math.cos(change));
   // Lead with the gaze, open the shoulder, then extend the elbow.
   // Keep the throw on one side even if we turn near the end of a leg.
   const aim=s*Math.max(.08,Math.min(2.91,s*toss.yaw));
   torso.rotation.y+=(.38*aim-torso.rotation.y)*w;
   torso.rotation.x+=w*(u-.44)*.19;
   head.rotation.y+=(.69*aim-head.rotation.y)*w;
   head.rotation.x+=(.4-head.rotation.x)*w;
   upper.rotation.set(upper.rotation.x+w*(.48-1.93*u-upper.rotation.x),
    w*(.62*aim-s*.18),s*(.027+w*(.37-.25*u)),'YXZ');
   fore.rotation.x+=w*(-1.48+1.13*u-fore.rotation.x)
  }else for(const {upper} of arms)upper.rotation.y=0
 }
 pose(0,0,0,0);
 return {root,pose,legs,head,pelvis,stride,offset,toss,grip}
}
