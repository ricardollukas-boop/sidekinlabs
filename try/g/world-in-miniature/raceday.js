import * as T from './three.module.min.js';

// The same room badges are engraved on their trophies.
const roomColors={heights:'#ff9951',living:'#ffae48',bedroom:'#ff83cb',bathroom:'#57dfff',house:'#c4ed55'};

// Hand-lettered MINI GP wordmark. The banner and all trackside boards use
// the same artwork, with no dependency on font loading or the device locale.
function livery(key,variant,cup){
 const accent=cup?.accent||roomColors[key]||{desk:'#39c4ee',kitchen:'#ff5544',garage:'#ff8b26',garden:'#66d986'}[key]||'#ffc735';
 const cv=document.createElement('canvas');cv.width=1024;cv.height=cup?704:512;
 const c=cv.getContext('2d'),navy='#101a2b',yellow='#ffce32',white='#fff7df';
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function poly(color,...v){
  c.fillStyle=color;c.beginPath();c.moveTo(v[0],v[1]);
  for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);
  c.closePath();c.fill()
 }
 rect(0,0,1024,cv.height,navy);
 c.save();c.translate(70,20);c.transform(1.18,0,-.215,1,0,0);
 poly(white,0,120,0,0,44,0,72,55,102,0,144,0,144,120,106,120,106,56,79,103,64,103,38,56,38,120);
 rect(156,0,38,120,white);
 poly(white,206,120,206,0,242,0,295,65,295,0,332,0,332,120,296,120,243,55,243,120);
 rect(344,0,38,120,white);
 poly(yellow,435,120,415,100,415,20,435,0,543,0,543,31,454,31,454,88,506,88,506,74,476,74,476,49,543,49,543,120);
 poly(yellow,555,120,555,0,658,0,679,21,679,68,658,88,593,88,593,120);
 rect(593,31,48,27,navy);c.restore();
 // Checker swatch, striped safety post, paddock flag and coat colours.
 for(let j=0;j<6;j++)for(let i=0;i<6;i++)if((i+j)%2)rect(8+48*i,184+48*j,48,48,white);
 rect(312,184,90,300,yellow);rect(312,184,90,22,navy);rect(312,463,90,21,navy);
 for(let i=0;i<4;i++){
  const y=210+i*60;poly(navy,312,y+32,402,y,402,y+29,312,y+61)
 }
 rect(420,184,186,300,accent);
 rect(420,196,186,5,white);
 for(let i=0;i<3;i++){
  const y=217+i*60;poly(navy,435,y,512,y+25,591,y,591,y+30,512,y+55,435,y+30)
 }
 rect(420,421,186,50,navy);
 for(let i=0;i<=variant;i++)rect(438+i*30,431,19,30,yellow);
 const paint={logo:[10,4,898,152],checks:[10,186,284,284],safety:[314,186,86,296],flag:[422,186,182,296]};
 // Reuse the spare right margin of the same atlas for themed cloth.
 // Glyph coordinates fit a 100-unit square with their centre at the origin.
 if(roomColors[key]){
  const disc=(x,y,r,fill)=>{
   c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill()
  };
  function mark(x,y,scale){
   c.save();c.translate(x,y);c.scale(scale,scale);
   if(key==='living'){
    poly(navy,-26,-48,0,-31,26,-48,12,-29,-12,-29);
    poly(navy,-44,-30,44,-30,49,-24,49,31,43,37,-43,37,-49,30,-49,-23);
    poly(white,-36,-22,19,-22,24,-17,24,23,19,28,-36,28,-41,23,-41,-17);
    poly(navy,-11,-17,9,-17,-6,0,5,0,-25,24,-16,7,-29,7);
    disc(36,-10,5,accent);disc(36,10,5,accent)
   }else if(key==='bedroom'){
    disc(-5,-1,41,navy);disc(12,-14,35,accent);
    poly(navy,15,-39,21,-25,38,-23,25,-12,28,4,15,-4,1,4,4,-12,-9,-23,8,-25);
    poly(white,39,-7,43,2,51,5,43,8,39,18,36,8,27,5,36,2)
   }else if(key==='heights'){
    poly(navy,-47,28,-17,-30,-6,-10,9,-39,47,28);
    poly(white,-6,-10,9,-39,21,-14,10,-17,4,-11,0,-16);
    rect(-44,34,88,6,navy)
   }else if(key==='house'){
    // Lime gable with a racing check set into its facade.
    rect(19,-35,11,22,navy);
    poly(navy,-50,-5,0,-45,50,-5,43,4,0,-29,-43,4);
    poly(navy,-34,3,0,-23,34,3,34,40,-34,40);
    for(let a=0;a<4;a++)for(let b=0;b<3;b++)if((a+b)%2===0)rect(a*11-22,b*11-2,11,11,white)
   }else{
    c.beginPath();c.moveTo(0,-50);
    c.quadraticCurveTo(-36,-7,-36,8);c.quadraticCurveTo(-36,44,0,44);
    c.quadraticCurveTo(36,44,36,8);c.quadraticCurveTo(36,-7,0,-50);
    c.fillStyle=navy;c.fill();
    c.beginPath();c.moveTo(-22,7);c.quadraticCurveTo(-3,13,19,-1);
    c.quadraticCurveTo(29,30,0,30);c.quadraticCurveTo(-22,30,-22,7);
    c.fillStyle=accent;c.fill();disc(-9,17,5,white)
   }
   c.restore()
  }
  rect(914,17,110,78,accent);
  for(let j=0;j<8;j++)for(let n=0;n<2;n++)rect(915+n*7,23+j*8,7,8,(j+n)%2?navy:white);
  mark(966,56,.62);paint.pennant=[916,21,105,69];
  rect(420,210,186,129,accent);
  mark(512,277,1.25)
 }
 for(const [i,[id,color]] of Object.entries({navy,gold:yellow,coal:'#11151e',chrome:'#cfdae8',steel:'#738096',white,accent,dark:'#323d50'}).entries()){
  const x=620+i%4*100,y=186+Math.floor(i/4)*150;
  rect(x,y,100,150,color);paint[id]=[x+50,y+75,0,0]
 }
 if(cup){
  // One strip in the existing atlas, with room for the full championship
  // name even on the last cup. Tint the lettering band for legibility.
  const field=new T.Color(accent);
  const light=field.r*.2126+field.g*.7152+field.b*.0722;
  if(light<.33)field.lerp(new T.Color(0xffffff),(.33-light)/(1-light));
  const band='#'+field.getHexString();
  const metal=c.createLinearGradient(0,532,0,675);
  for(const [t,color] of [[0,'#fffbd6'],[.45,'#ffdc63'],[.85,'#ed9411'],[1,'#ffdf80']])metal.addColorStop(t,color);
  rect(0,532,1024,144,band);
  poly('#ffffff37',0,532,1024,532,1024,561,0,613);
  poly(navy,0,532,174,532,133,676,0,676);
  poly(metal,158,532,173,532,132,676,117,676);
  poly(navy,822,532,1024,532,1024,676,784,676);
  poly(metal,815,532,824,532,786,676,777,676);
  rect(0,531,1024,5,metal);rect(0,671,1024,6,metal);
  // Gold cup and paired laurel branches, drawn at the scale of a thumbnail.
  c.save();c.translate(82,602);c.lineCap='round';c.lineJoin='round';
  for(const sign of [-1,1]){
   c.save();c.scale(sign,1);
   c.beginPath();c.moveTo(21,-28);c.lineTo(41,-28);c.quadraticCurveTo(40,-3,16,0);
   c.strokeStyle='#fbd55b';c.lineWidth=6;c.stroke();
   for(let j=0;j<4;j++){
    c.save();c.translate(55-j*j*2,1+j*13);c.rotate(-.42+j*.29);
    poly('#fff0a1',0,3,-2,-10,6,-18,7,-6);c.restore()
   }
   c.restore()
  }
  c.beginPath();c.moveTo(-30,-39);c.lineTo(30,-39);c.quadraticCurveTo(28,10,6,12);
  c.lineTo(5,26);c.lineTo(21,34);c.lineTo(21,40);c.lineTo(-21,40);c.lineTo(-21,34);
  c.lineTo(-5,26);c.lineTo(-6,12);c.quadraticCurveTo(-28,10,-30,-39);c.fillStyle=metal;c.fill();
  rect(-33,-42,66,6,white);rect(-26,43,52,7,yellow);
  poly(navy,0,-32,4,-22,15,-21,7,-14,9,-3,0,-9,-9,-3,-7,-14,-15,-21,-4,-22);
  c.restore();
  function title(str,x,width,px,color){
   c.save();c.translate(x,605);c.textAlign='center';c.textBaseline='middle';
   c.font='700 '+px+'px Race, Impact, sans-serif';
   const m=c.measureText(str),rise=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
   c.scale(width/Math.max(m.width,1),1);
   c.lineJoin='round';c.lineWidth=1.9;c.fillStyle=c.strokeStyle=color;
   c.strokeText(str,0,rise||0);c.fillText(str,0,rise||0);c.restore()
  }
  title(cup.name.toLocaleUpperCase('pt-BR'),478,593,111,navy);
  title(cup.stage+'/'+cup.total,905,152,110,white);
  paint.championship=[5,531,1014,146]
 }
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 return {tex,paint,height:cv.height}
}

function lensTexture(){
 const cv=document.createElement('canvas');cv.width=cv.height=96;
 const c=cv.getContext('2d'),g=c.createRadialGradient(48,48,0,48,48,48);
 for(const [t,a] of [[0,1],[.26,1],[.4,.85],[.44,.55],[.47,.25],[.7,.075],[1,0]])g.addColorStop(t,'rgba(255,255,255,'+a+')');
 c.fillStyle=g;c.fillRect(0,0,96,96);
 return new T.CanvasTexture(cv)
}

export function decorateRace({scene,track,sample,LEN,W,cut,elevation,trackKey,variant,obstacles,solidRects,camera,player,dynamic,cup=null}){
 const line=sample(0),span=W+1.4,pillar=W/2+.55,yaw=Math.atan2(line.dx,line.dz);
 const {tex,paint,height}=livery(trackKey,variant,cup);
 const metal=new T.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:.13,roughness:.34,metalness:.39});
 const vinyl=new T.MeshBasicMaterial({map:tex,toneMapped:false});
 const topMetal=metal.clone(),topVinyl=vinyl.clone();
 topMetal.alphaHash=topVinyl.alphaHash=true;
 function group(p,x,y,z,angle=0){
  const g=new T.Group();g.position.set(x,y,z);g.rotation.y=angle;p.add(g);return g
 }
 const base=group(scene,line.x,0,line.z,yaw),bridge=group(scene,line.x,4.12,line.z,yaw);
 bridge.name='Mini GP';dynamic?.push(bridge);
 let onBridge=false;
 function put(p,geo,x,y,z,color,print=false){
  const [u,v,w,h]=paint[color],uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(u+w*uv.getX(i))/1024,1-(v+h*(1-uv.getY(i)))/height);
  const m=print?(onBridge?topVinyl:vinyl):(onBridge?topMetal:metal);
  const o=new T.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o
 }
 const box=(p,x,y,z,w,h,d,color)=>put(p,new T.BoxGeometry(w,h,d),x,y,z,color);
 const label=(p,x,y,z,w,h,id)=>put(p,new T.PlaneGeometry(w,h),x,y,z,id,true);
 // Mill the corners and chamfer both faces to pick up sunlight at grazing
 // angles. All dimensions include the chamfer.
 function casing(p,x,y,z,w,h,d,col,r=.045){
  const s=new T.Shape(),a=w/2-r,b=h/2-r,k=Math.min(.085,a*.4,b*.42);
  s.moveTo(-a+k,-b);s.lineTo(a-k,-b);s.lineTo(a,-b+k);s.lineTo(a,b-k);s.lineTo(a-k,b);
  s.lineTo(-a+k,b);s.lineTo(-a,b-k);s.lineTo(-a,-b+k);s.closePath();
  const geo=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelThickness:r,bevelSize:r,bevelSegments:1,steps:1});
  geo.translate(0,0,-d/2+r);return put(p,geo,x,y,z,col)
 }
 for(const side of [-1,1]){
  const post=group(base,side*pillar,0,0);
  casing(post,0,.112,0,.96,.215,1.16,'coal');
  casing(post,0,.265,0,.69,.16,.79,'steel',.032);
  box(post,0,1.993,0,.38,3.32,.38,'dark');
  for(const x of [-.202,.202])box(post,x,2,0,.062,3.31,.39,'chrome');
  for(const y of [.39,1.67,3.46])box(post,0,y,0,.525,.12,.48,'chrome');
  for(const sign of [-1,1]){
   const face=group(post,0,0,.197*sign,sign<0?Math.PI:0);
   label(face,0,1.04,0,.37,1.13,'safety');
   label(face,0,2.12,0,.35,.65,'accent');
   label(face,0,2.95,0,.35,.82,'flag');
   for(const x of [-.32,.32])put(post,new T.CylinderGeometry(.055,.06,.043,6),x,.224,sign*.45,'chrome')
  }
 }
 onBridge=true;
 casing(bridge,0,0,0,span,1.04,.32,'steel');
 casing(bridge,0,0,0,span-.085,.939,.368,'navy',.036);
 for(const y of [-.474,.474])box(bridge,0,y,0,span-.34,.046,.37,'chrome');
 if(cup){
  // A sloped fascia on each side remains visible from the elevated chase
  // cameras. Its bottom edge is above the countdown and its top is capped.
  const wedge=new T.Shape();
  wedge.moveTo(-.52,.52);wedge.lineTo(.52,.52);wedge.lineTo(.095,1.88);
  wedge.lineTo(-.095,1.88);wedge.closePath();
  const g=new T.ExtrudeGeometry(wedge,{depth:span-.08,bevelEnabled:false});
  g.rotateY(Math.PI/2);put(bridge,g,-(span-.08)/2,0,0,'dark');
  for(const side of [-1,1]){
   const slope=group(bridge,0,1.205,side*.324,side<0?Math.PI:0);
   slope.rotation.order='YXZ';slope.rotation.x=-Math.atan2(.425,1.36);
   label(slope,0,0,0,span-.18,1.397,'championship');
   box(slope,0,-.702,0,span-.16,.035,.055,'gold')
  }
  casing(bridge,0,1.908,0,span-.02,.085,.246,'gold',.018);
  // A gold stud marks each stage reached, leaving the upcoming ones dark.
  for(const side of [-1,1])for(let k=0;k<cup.total;k++){
   const pin=group(bridge,side*(span/2-.08),1.17+(k-(cup.total-1)*.5)*.27,0);
   put(pin,new T.CylinderGeometry(.105,.111,.107,8),0,0,0,k<cup.stage?'gold':'steel').rotation.z=Math.PI/2
  }
 }
 // Twelve lenses, one instanced draw. Each bank fills from the outside
 // towards the centre during the three seconds before the start.
 const lamps=new T.InstancedMesh(new T.PlaneGeometry(1.29,1.29),new T.MeshBasicMaterial({
  map:lensTexture(),blending:T.AdditiveBlending,transparent:true,toneMapped:false,depthWrite:false
 }),12);
 const place=new T.Object3D();let n=0;
 for(const facing of [-1,1]){
  const face=group(bridge,0,0,.19*facing,facing<0?Math.PI:0);
  label(face,0,0,.004,4.89,.92,'logo');
  for(const side of [-1,1]){
   const end=span/2-.451;
   label(face,side*end,0,.005,.653,.802,'checks');
   box(face,side*(end-.37),0,.002,.057,.82,.03,'accent');
   casing(face,side*3.42,0,.037,1.957,.794,.093,'coal',.022);
   for(let j=0;j<3;j++){
    const x=side*(4.05-j*.63);
    const rim=put(face,new T.CylinderGeometry(.306,.31,.07,18),x,0,.112,'dark');rim.rotation.x=Math.PI/2;
    const lamp=put(face,new T.CylinderGeometry(.266,.269,.027,18),x,0,.156,'coal');lamp.rotation.x=Math.PI/2;
    place.position.set(x*facing,0,.369*facing);place.rotation.y=face.rotation.y;
    place.updateMatrix();lamps.setMatrixAt(n++,place.matrix)
   }
  }
 }
 bridge.add(lamps);
 onBridge=false;
 // Place low paddock boards along a tangent, testing the whole footprint
 // against both lanes, the cones and the real obstacles in this variant.
 const extras=[];
 const cones=[];
 for(let k of [0,11])for(let side of [-1,1]){
  const p=sample((k+.5)*LEN/12),off=side*(W/2+.8);
  cones.push({x:p.x+off*p.rx,z:p.z+off*p.rz})
 }
 function free(x,z){
  const outside=trackKey==='heights'?x< -131||x> -94||Math.abs(z)>51:trackKey==='house'?
      x< -92||x> -19||Math.abs(z)>45:
      Math.abs(x)>46.98||Math.abs(z)>32.94;
  if(outside||cut.near(x,z,1.12))return false;
  if(track.some(p=>(x-p.x)**2+(z-p.z)**2<(W/2+.87)**2))return false;
  if(cones.some(p=>(x-p.x)**2+(z-p.z)**2<1.25**2))return false;
  if(obstacles.some(({o,r})=>Math.hypot(x-o.position.x,z-o.position.z)<r+.79))return false;
  for(const o of solidRects){
   const dx=x-o.x,dz=z-o.z,a=Math.cos(o.angle),b=Math.sin(o.angle);
   if(Math.abs(dx*a-dz*b)<o.w+.74&&Math.abs(dx*b+dz*a)<o.d+.74)return false
  }
  return true
 }
 // Curved, swallow-tailed cloth. Both faces share the checks, while the
 // racing-colour binding runs continuously along the stitched pole edge.
 function pennant(p,side){
  const cloth=group(p,0,1.475,0,-side*.22);
  const pos=[],uv=[],faces=[],n=10;
  for(let i=0;i<=n;i++){
   const t=i/n,x=.035+t*1.046,y=.035*Math.sin(4*t),z=.074*Math.sin(t*8);
   for(let k=0;k<3;k++){
    const end=k===1?.24*t**5:0;
    pos.push(side*(x-end),y+.354*(1-k),z+.021*k*t);
    uv.push(t-end,1-.5*k)
   }
   if(i<n)for(let k=0;k<2;k++){
    const a=3*i+k,b=a+1,d=a+3,e=d+1;
    faces.push(a,b,d,b,e,d,a,d,b,b,d,e)
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(faces);g.computeVertexNormals();
  put(cloth,g,0,0,0,paint.pennant?'pennant':'checks',true);
  box(cloth,side*.055,0,0,.101,.72,.087,'accent')
 }
 function prize(p,x){
  const q=group(p,x,.88,0);
  box(q,0,.078,0,.57,.156,.38,'coal');
  box(q,0,.166,0,.53,.039,.36,'gold');
  put(q,new T.CylinderGeometry(.054,.187,.218,10),0,.293,0,'gold');
  put(q,new T.CylinderGeometry(.319,.09,.494,16),0,.643,0,'gold');
  put(q,new T.CylinderGeometry(.342,.342,.055,16),0,.895,0,'white');
  put(q,new T.CylinderGeometry(.302,.302,.024,16),0,.932,0,'dark');
  for(const k of [-1,1]){
   put(q,new T.TorusGeometry(.156,.037,5,12),k*.264,.724,0,'gold');
   label(q,0,.082,k*.196,.391,.081,'accent').rotation.y=k<0?Math.PI:0
  }
 }
 function board(s,side,off){
  const p=sample(s),x=p.x+side*off*p.rx,z=p.z+side*off*p.rz;
  if(extras.some(b=>(x-b.x)**2+(z-b.z)**2<4.05**2))return false;
  for(let i=-4;i<=4;i++){
   if(elevation(s+i*.44)>.01||!free(x+p.dx*i*.44,z+p.dz*i*.44))return false
  }
  const q=group(scene,x,0,z,Math.atan2(-side*p.rx,-side*p.rz));
  q.name='Mini GP • box';extras.push({x,z});
  for(const k of [-1,1])box(q,k*1.26,.086,0,.42,.17,.63,'coal');
  casing(q,0,.488,0,3.46,.76,.245,'dark',.036);
  for(const k of [-1,1]){
   const front=group(q,0,.49,.131*k,k<0?Math.PI:0);
   label(front,0,0,0,3.34,.595,cup&&s>0?'championship':'logo');
   label(front,0,-.321,.005,3.21,.037,'accent')
  }
  const pole=group(q,-side*1.53,0,0);
  put(pole,new T.CylinderGeometry(.033,.041,1.24,7),0,1.245,0,'chrome');
  box(pole,0,1.875,0,.107,.083,.109,'gold');
  pennant(pole,side);
  if(cup)prize(q,side*1.042);
  return true
 }
 for(const side of [-1,1])for(const dir of [1,-1]){
  for(const [s,d] of [[4.12,1.52],[4.78,1.94],[3.52,1.22],[5.24,2.15],[3.94,2.31]]){
   if(board(dir*s,side,W/2+d))break
  }
 }
 const c=new T.Color();let last=-1;
 function animate(state,countdown,elapsed){
  // A paused countdown retains the last lights; each tick illuminates a
  // symmetric pair. Green stays on briefly, then settles to running green.
  if(state==='pause')return;
  const phase=state==='count'?Math.max(1,Math.min(3,4-Math.ceil(countdown))):
   state==='race'?(elapsed<2?4:5):state==='finish'?4:0;
  if(phase!==last){
   for(let j=0;j<12;j++){
    if(phase===4)c.setRGB(.095,2.28,.39);
    else if(phase===5)c.setRGB(.022,.45,.087);
    else if(j%3<phase)c.setRGB(2.95,.039,.016);
    else c.setRGB(.023,.009,.012);
    lamps.setColorAt(j,c)
   }
   lamps.instanceColor.needsUpdate=true;last=phase
  }
  // Intersect the camera-to-car segment with the plane at beam height.
  // Fade its opaque surfaces with a screen-door dither before any part of
  // the car can be hidden. The roadside supports remain in place.
  if(!camera||!player)return;
  const a=camera.position,b=player.g.position;
  const rise=Math.max(.01,a.y-b.y-.77);
  const t=T.MathUtils.clamp(((cup?4.83:4.12)-b.y-.77)/rise,0,1);
  const x=b.x-line.x+(a.x-b.x)*t,z=b.z-line.z+(a.z-b.z)*t;
  const dz=Math.abs(x*line.dx+z*line.dz),dx=Math.abs(x*line.rx+z*line.rz);
  // Allow for both ends of the taller cup sign, including the tilted lip.
  const ext=cup?.93/rise:0;
  const v=T.MathUtils.smoothstep(Math.max(dz-3.62-ext*Math.abs((a.x-b.x)*line.dx+(a.z-b.z)*line.dz),
   dx-span/2-2.38-ext*Math.abs((a.x-b.x)*line.rx+(a.z-b.z)*line.rz)),0,2.5);
  bridge.visible=v>.001;topMetal.opacity=topVinyl.opacity=lamps.material.opacity=v
 }
 animate('menu',3,0);
 return animate
}
