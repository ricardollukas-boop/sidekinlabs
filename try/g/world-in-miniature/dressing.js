// All the printed art and painted parts share an atlas. This lets the race's
// static geometry pass draw a whole room of details in one material batch.
import * as T from './three.module.min.js';

function printSheet(variant){
 const paper=document.createElement('canvas');
 paper.width=2048;paper.height=1024;
 const c=paper.getContext('2d'),navy='#11273e',ivory='#fff3d1',red='#ee4936',gold='#ffc13c',teal='#0b868a';
 function rectangle(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function poly(color,...xy){
  c.fillStyle=color;c.beginPath();c.moveTo(xy[0],xy[1]);
  for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
  c.closePath();c.fill();
 }
 function circle(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 function type(str,x,y,px,color,max=480,font='italic 900'){
  c.fillStyle=color;c.font=font+' '+px+'px sans-serif';c.textAlign='center';c.fillText(str,x,y,max)
 }
 function checker(x,y,n,m,s,color){
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)if((i+j)%2)rectangle(x+s*i,y+s*j,s,s,color)
 }
 function region(x,y,w,h,fn){
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();fn();c.restore()
 }
 rectangle(0,0,2048,1024,navy);
 // Screen-printed racing posters, with opposed silhouettes and a low sun.
 for(let i=0;i<2;i++)region(512*i,0,512,640,()=>{
  const ink=i?navy:'#411f30',paint=i?gold:red;
  rectangle(0,0,512,640,ivory);rectangle(12,12,488,616,i?teal:red);
  circle(355,248,132,i?'#f7ac35':'#ffd370');
  for(let j=0;j<9;j++)rectangle(205,246+j*15,294,2+j*.6,i?teal:red);
  poly(i?'#126272':'#bc3e36',12,251,122,213,183,262,268,239,365,301,448,229,500,277,500,420,12,420);
  poly(ink,12,270,133,310,280,291,386,341,500,302,500,628,12,628);
  poly(ivory,12,421,500,373,500,425,12,524);
  poly(paint,12,477,500,390,500,408,12,499);
  checker(34,46,8,3,10,ivory);
  type(i?'SERRA  •  09':'COPA  •  45',373,72,22,ivory,215,'bold');
  type(i?'RALI':'GRANDE',251,182,115,ivory,448);
  c.save();c.translate(258,360);c.rotate(-.13);if(i)c.scale(-1,1);
  // The wheel hubs, split windscreen, wing and shoulder of the body use
  // separate layers so the speed stripes follow the wheel arches.
  poly(ink,-219,37,-160,10,153,-3,224,36,113,48,-170,57);
  poly(paint,-200,-34,-122,-44,-54,-94,61,-96,138,-45,201,-23,220,21,-209,21);
  poly(ivory,-191,-33,-110,-42,-53,-91,55,-89,134,-43,198,-21,181,-17,-75,-29);
  poly(ink,-88,-45,-46,-85,-19,-85,-23,-44);
  poly(ink,-11,-85,52,-85,114,-43,-14,-43);
  poly(ink,-205,-41,-170,-41,-176,-60,-211,-60);
  rectangle(-218,-65,76,10,ink);rectangle(-201,-15,398,13,ivory);
  poly(ivory,169,-25,203,-19,211,-8,174,-8);
  for(const x of [-130,128]){
   circle(x,16,51,ink);circle(x,16,32,ivory);circle(x,16,23,ink);circle(x,16,9,paint);
   for(let a=0;a<6;a++){let t=a*Math.PI/3;circle(x+15*Math.cos(t),16+15*Math.sin(t),4,ivory)}
  }
  circle(1,-9,29,ivory);if(i)c.scale(-1,1);type(i?'09':'45',0,4,34,ink,48);
  c.restore();
  type(i?'DA SERRA':'PRÊMIO',256,575,84,ivory,448);
  rectangle(43,590,426,4,paint);checker(201,597,14,2,8,ivory)
 });
 const titles=['TURBO','FÍSICA','MOTORES','ATLAS','ESPAÇO','RALI','HISTÓRIA','PILOTOS','CIÊNCIA','TRAÇOS'];
 const paperColors=[red,teal,gold,'#335895','#e97333','#26374a','#618e63','#b43745','#377f9c','#704759'];
 for(let i=0;i<10;i++)region(1024+i*100,0,100,340,()=>{
  const fg=i===2?navy:ivory;
  rectangle(0,0,100,340,paperColors[i]);
  const varnish=c.createLinearGradient(0,0,100,0);
  for(const [stop,col] of [[0,'#120d189e'],[.14,'#fff9dc34'],[.3,'#ffedbf0b'],[.84,'#37294208'],[1,'#120f235b']])varnish.addColorStop(stop,col);
  rectangle(0,0,100,340,varnish);
  rectangle(9,12,82,4,fg);rectangle(9,324,82,3,fg);
  if(i%2){type('0'+i,50,63,37,fg,70);rectangle(12,76,76,2,fg)}
  else checker(14,30,6,3,12,fg);
  c.save();c.translate(50,176);c.rotate(-Math.PI/2);
  type(titles[i],0,11,36,fg,176,i%2?'bold':'italic 900');c.restore();
  circle(50,293,17,fg);circle(50,293,10,paperColors[i]);
  rectangle(30,283,40,3,fg)
 });
 // Lower wall panels and a continuous twin stripe, darker at the skirting.
 region(1024,352,512,416,()=>{
  const grad=c.createLinearGradient(0,0,0,416);
  grad.addColorStop(0,'#173344');grad.addColorStop(.23,['#36687b','#317874','#4a5191'][variant]);grad.addColorStop(.76,['#2b505e','#24544a','#383759'][variant]);grad.addColorStop(1,'#0f2334');
  rectangle(0,0,512,416,grad);
  for(let x=0;x<512;x+=128){rectangle(x,0,5,416,'#10253499');rectangle(x+5,0,4,416,'#c1f0ef30')}
  rectangle(0,40,512,28,['#e7693c','#eda935','#2cacc5'][variant]);rectangle(0,72,512,10,gold);rectangle(0,86,512,4,ivory);
 });
 // A driver's sketchbook. Reused on the desk and on the cork board.
 region(1536,352,512,416,()=>{
  rectangle(0,0,512,416,'#fff0c9');
  for(let y=20;y<416;y+=24)rectangle(0,y,512,2,'#91acbba1');
  rectangle(44,0,3,416,'#fa64677a');
  type('MINHA PISTA',221,78,41,'#2a5883',330);
  c.beginPath();c.moveTo(95,153);c.bezierCurveTo(120,94,188,112,241,173);
  c.bezierCurveTo(300,235,369,25,440,144);c.bezierCurveTo(504,240,393,397,293,330);
  c.bezierCurveTo(231,253,216,323,136,311);c.bezierCurveTo(52,308,59,233,95,153);
  c.closePath();c.strokeStyle='#274d7d';c.lineWidth=44;c.stroke();c.strokeStyle='#f5d696';c.lineWidth=32;c.stroke();
  checker(139,290,5,4,10,navy);type('!!!',388,97,43,red)
 });
 for(let i=0;i<4;i++)region(i*256,640,256,256,()=>{
  rectangle(0,0,256,256,ivory);circle(128,128,117,navy);circle(128,128,110,[red,gold,teal,'#335895'][i]);
  rectangle(15,120,226,20,navy);rectangle(15,144,226,6,navy);circle(128,128,90,ivory);
  type(['45','09','GP','01'][i],125,164,111,navy,159);checker(89,58,8,2,10,navy);checker(89,178,8,2,10,navy)
 });
 rectangle(0,896,1024,128,ivory);checker(0,896,32,4,32,navy);
 // Wide swatches avoid mip bleeding even when seen from across the room.
 const swatches={ink:navy,cream:ivory,red,gold,blue:'#2666b3',aqua:teal,orange:'#e97836',wood:'#8a593f',
  dark:'#37242a',rim:'#a7b1b9',green:'#408151',leaf:'#80a849',board:'#c48d5b',glass:'#213f50',skirt:'#34566a',tyre:'#17171e'};
 const paint={};
 Object.entries(swatches).forEach(([key,color],i)=>{
  const x=1024+128*(i%8),y=768+128*Math.floor(i/8);rectangle(x,y,128,128,color);paint[key]=[x+64,y+64,0,0]
 });
 const atlas=new T.CanvasTexture(paper);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;
 return {atlas,paint};
}

export function dressDesk({scene,track,roadAt,variant=0}){
 const {atlas,paint}=printSheet(variant),paper=new T.MeshStandardMaterial({
  map:atlas,emissive:0xffffff,emissiveMap:atlas,emissiveIntensity:.115,roughness:.76,envMapIntensity:.23
 });
 const posters=[[3,3,506,634],[515,3,506,634]],plan=[1539,355,506,410],checks=[3,899,1018,122];
 const emblem=i=>[256*i+3,643,250,250];
 function ink(g,color){
  const [x,y,w,h]=paint[color]||color,uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x+w*uv.getX(i))/2048,1-(y+h*(1-uv.getY(i)))/1024);
  return g
 }
 function group(parent,x,y,z,yaw=0){
  const o=new T.Group();o.position.set(x,y,z);o.rotation.y=yaw;parent.add(o);return o
 }
 function put(p,g,x,y,z,color){
  const o=new T.Mesh(ink(g,color),paper);o.position.set(x,y,z);p.add(o);return o
 }
 const box=(p,x,y,z,w,h,d,color)=>put(p,new T.BoxGeometry(w,h,d),x,y,z,color);
 const sheet=(p,x,y,z,w,h,print)=>put(p,new T.PlaneGeometry(w,h),x,y,z,print);
 const disc=(p,x,y,z,r,print)=>put(p,new T.CircleGeometry(r,24),x,y,z,print);
 const cyl=(p,x,y,z,top,base,h,col)=>put(p,new T.CylinderGeometry(top,base,h,16),x,y,z,col);
 const cloth=document.createElement('canvas');cloth.width=cloth.height=96;
 const ctx=cloth.getContext('2d'),shade=ctx.createRadialGradient(48,48,4,48,48,48);
 shade.addColorStop(0,'#180f18d4');shade.addColorStop(.52,'#1e101984');shade.addColorStop(1,'#160d1600');
 ctx.fillStyle=shade;ctx.fillRect(0,0,96,96);
 const shadow=new T.MeshBasicMaterial({map:new T.CanvasTexture(cloth),transparent:true,depthWrite:false,opacity:.76});
 function contact(p,x,y,z,w,h,vertical=false){
  const o=new T.Mesh(new T.PlaneGeometry(w,h),shadow);
  o.position.set(x,y,z);if(!vertical)o.rotation.x=-Math.PI/2;p.add(o);return o
 }
 // Reuse the real bookshelf and the books' individual heights. Their
 // front faces are offset slightly to keep the row from looking mechanical.
 const shelf=scene.children.find(o=>o.isGroup&&o.position.x===56&&o.position.z===-55);
 if(shelf){
  let n=0;
  for(const book of [...shelf.children]){
   const size=book.geometry?.parameters;
   if(!size)continue;
   if(size.width===3&&size.depth===.08){shelf.remove(book);book.geometry.dispose();continue}
   if(size.width!==3.5||size.depth!==11)continue;
   const {x,y}=book.position;
   const index=(n*7+Math.floor(n/7))%10;
   const front=4.42+Math.sin(n*2.16)*.39;
   book.position.z=front-5.5;
   book.material=paper;ink(book.geometry,['red','aqua','gold','blue','orange','ink','green','red','aqua','wood'][index]);
   book.castShadow=false;book.receiveShadow=false;
   sheet(shelf,x,y,front+.018,3.54,size.height,[1028+index*100,4,92,332]);
   sheet(shelf,x,y+size.height/2+.017,front-5.5,3.07,10.5,'cream').rotation.x=-Math.PI/2;
   n++
  }
  box(shelf,0,22,-8.99,32,43,.56,'dark');
  for(const y of [2.3,15.9,29.8,44.8]){
   box(shelf,0,y-.36,9.52,32,.64,.11,'board');
   box(shelf,0,y-.96,9.53,32,.35,.1,'dark');
   if(y<40)contact(shelf,0,y+.016,4.6,46,8)
  }
  // The front lip holds two tiny die-cast racers. They stay behind the
  // existing edge of the shelf, outside the full chase camera envelope.
  function model(x,y,z,yaw,col,badge){
   const p=group(shelf,x,y,z,yaw);
   contact(p,0,.024,0,12,5.2);
   box(p,0,.87,0,7.8,.62,2.1,'ink');box(p,-.15,1.43,0,7.85,.76,2.49,col);
   box(p,2.05,1.86,0,3,.08,.65,'cream');
   box(p,-.37,2.22,0,3.55,.83,2,'glass');
   box(p,-.45,2.68,0,3.54,.12,2.18,col);
   box(p,-.6,2.25,0,.16,.88,2.1,col);
   for(let side of [-1,1]){
    box(p,-3.48,2,side*.76,.19,.73,.24,'ink');
    box(p,3.81,1.58,side*.8,.28,.31,.56,'cream')
   }
   box(p,-3.55,2.43,0,.94,.18,3.12,col);
   for(let wx of [-2.43,2.39]){
    const wheel=cyl(p,wx,.85,0,.84,.84,3.07,'tyre');wheel.rotation.x=Math.PI/2;
    disc(p,wx,.85,1.55,.51,'rim');disc(p,wx,.85,1.57,.31,'ink');disc(p,wx,.85,1.59,.16,'gold')
   }
   disc(p,0,1.35,1.26,.65,emblem(badge))
  }
  model(8.4,29.81,7.1,.128,['red','gold','aqua'][variant],variant);
  model(-8.4,15.91,7.1,-.16,['gold','blue','red'][variant],variant+1);
  for(let j=0;j<3;j++){
   const p=group(shelf,(j-1)*10,44.81,1.5);
   p.scale.setScalar(j===1?1.13:.79);contact(p,0,.016,0,11,10);
   box(p,0,.83,0,5.2,1.6,4.5,'ink');box(p,0,1.78,0,4.69,.36,4,'gold');
   cyl(p,0,3,0,.7,1.36,2.2,'gold');cyl(p,0,5.91,0,3.09,.86,4,'gold');
   cyl(p,0,7.94,0,3.22,3.22,.38,'cream');cyl(p,0,8.14,0,2.85,2.85,.08,'wood');
   for(let k of [-1,1])put(p,new T.TorusGeometry(1.68,.26,6,14),2.63*k,6.08,0,'gold');
   disc(p,0,5.97,2.39,1.12,emblem([0,3,1][j]))
  }
  contact(scene,55,-19.86,-53,60,37)
 }
 function framed(p,x,y,w,image){
  const h=w*1.25;
  contact(p,x+.58,y-.63,.08,w*1.69,h*1.62,true);
  box(p,x,y,.47,w+.76,h+.76,.7,'dark');
  sheet(p,x,y,.85,w,h,image)
 }
 // Wrap the three previously bare walls in painted beadboard. Local +Z
 // points into the room, so the murals read correctly from every bend.
 const right=group(scene,variant===0?154.96:86.96,0,9,-Math.PI/2);
 const left=group(scene,-75.96,0,9,Math.PI/2);
 const back=group(scene,5,0,-64.96);
 for(const p of [left,right,back]){
  for(let i=-2;i<3;i++)sheet(p,i*32,-6.7,.025,32,21,[1026,354,508,412]);
  box(p,0,3.93,.32,160,.5,.72,'cream');
  box(p,0,3.54,.26,160,.23,.58,'wood');
  for(let i=-2;i<3;i++)contact(p,i*32,-19.89,1,56,11)
 }
 framed(left,-33,13,21,posters[0]);framed(left,-7,13,21,posters[1]);
 framed(right,-47,13,24,posters[1]);framed(right,21,12,22,posters[0]);
 framed(back,15,18,20,posters[0]);
 // A low pin board within sight of turns taken in portrait mode.
 function board(p,x,y){
  const q=group(p,x,y,.34);
  contact(q,.72,-.8,.05,55,32,true);
  box(q,0,0,.57,33,20,1.1,'wood');box(q,0,0,1.13,31.8,18.7,.13,'board');
  for(const [dx,dy,print,w,h,angle] of [[-6.8,2,15,15,11,.09],[7.7,-1,1,10,13,-.12],[-6.8,-5.7,2,14,2.1,-.02]]){
   const page=sheet(q,dx,dy,1.26,w,h,print===15?plan:print===2?checks:posters[print]);page.rotation.z=angle;
   for(const side of [-1,1])disc(q,dx+side*w*.37,dy+h*.37+side*w*.37*angle,1.36,.31,side<0?'red':'ink')
  }
  disc(q,1,-4,1.39,2.22,emblem(0))
 }
 board(right,-12,10);board(left,33,12);
 // Toy storage under the window and against the side walls.
 function crate(p,x,z,color,badge){
  const q=group(p,x,-19.86,z);
  contact(q,0,.02,0,30,20);
  box(q,0,5,0,19,10,12,color);
  box(q,0,10.3,0,19.7,1.3,12.8,'ink');
  box(q,0,11.15,0,19,.46,12,color);
  box(q,0,8,6.07,5.6,1.2,.26,'dark');
  sheet(q,0,2.3,6.09,18.9,2.33,checks);
  disc(q,0,3.5,6.14,3,emblem(badge));
  return q
 }
 crate(back,-44,8,'aqua',1);crate(back,-24,8,'red',0);crate(right,-44,9,'blue',2);crate(left,17,10,'orange',3);
 // A trailing plant on the windowsill.
 for(const [x,col] of [[-42,'aqua'],[-5,'orange']]){
  const pot=group(scene,x,11.04,-62);contact(pot,0,.01,0,5,4.7);
  cyl(pot,0,1.94,0,2.36,1.66,3.87,col);cyl(pot,0,3.8,0,2.5,2.5,.42,'cream');cyl(pot,0,4.03,0,2.29,2.29,.09,'dark');
  for(let i=0;i<11;i++){
   const a=i*2.4,r=1+i%4*.64;
   const leaf=put(pot,new T.SphereGeometry(1,7,5),r*Math.sin(a),6.75-r*.41,r*Math.cos(a),i%2?'green':'leaf');
   leaf.scale.set(.95,2.71,.35);leaf.rotation.set(.36+r*.24,a,0,'YXZ')
  }
 }
 // Low desk details are only added where there is room on this specific
 // layout. Sampling the shortcut as well keeps the alternate lane clear.
 const free=(x,z,r)=>track.every(p=>(p.x-x)**2+(p.z-z)**2>(5.25+r)**2)&&roadAt(x,z,true).dist>5.25+r;
 for(const [x,z,r,index,angle] of [[44,13,2.3,0,.25],[-43,-9,2.1,2,1.4],[26,31,2.1,1,-.15],[-19,30,1.8,3,-.45],[-24,-29,2.15,0,2.8]]){
  if(!free(x,z,r))continue;
  const sticker=disc(scene,x,.017,z,r,emblem(index));sticker.rotation.set(-Math.PI/2,0,angle)
 }
 for(const [x,z,a,color] of [[45,-9,.38,'aqua'],[45.5,-6,-.81,'gold'],[-45,5,.28,'red'],[-45,8,-1,'rim'],[15,30,1.15,'aqua'],[-29,-28,1.73,'orange'],[31,26,.74,'red'],[-12,32,-1,'rim']]){
  if(!free(x,z,1.47))continue;
  const p=group(scene,x,.085,z,a);
  const wire=[[-.25,.28],[-.25,-.87],[0,-1.11],[.25,-.87],[.25,.85],[0,1.19],[-.5,.87],[-.5,-.93],[0,-1.37],[.46,-.9],[.46,.5]];
  const curve=new T.CatmullRomCurve3(wire.map(([x,z])=>new T.Vector3(x,0,z)),false,'centripetal');
  put(p,new T.TubeGeometry(curve,30,.069,5,false),0,0,0,color);contact(p,.03,-.08,.03,1.92,3.62)
 }
 // Reuse the real pencil and binder-clip positions instead of inferring a
 // variant from the course name. Shadows fall beneath the tabletop props.
 for(const g of [...scene.children]){
  if(!g.isGroup)continue;
  const {x,y,z}=g.position;
  if(y===.38){
   const pencil=g.children.find(o=>o.geometry?.parameters?.radialSegments===6);
   if(pencil)contact(g,.08,-.375,.08,1.92,pencil.geometry.parameters.height+6)
  }
  if(!y&&g.children.some(o=>o.geometry?.parameters?.width===2.4&&o.geometry.parameters.depth===1.3))contact(g,.04,.006,.07,4.8,3.2)
 }
}
