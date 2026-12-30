// Painted finishes and furniture for the three high kitchen circuits.
// Furniture positions and dimensions are in the same units as the road.
export function furnish(e){
 const {T,scene,mesh,mat,group,canvasTexture,config,track,W,cut,dynamic,occluders}=e;
 const v=config.variant||0,night=v===2,pi=Math.PI,sides=[-1,1],floor=-32;
 let seed=91071+v;
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const [wallTint,cabinet,fridgeTint,fabric,oak,hue,mark]=[
  [0xf5e4ca,0x267667,0x8edac5,0xe4b256,0xde9e63,'#236755','#fcac36'],
  [0xfadda9,0x387397,0xe56040,0xf67b44,0xbb693b,'#2b6082','#fa6241'],
  [0x9399bd,0x233653,0x6176a0,0x996ba7,0x995c47,'#363654','#ff8997']
 ][v];
 const ivory=mat(0xfff3d8,.36),coal=mat(0x182131,.52),iron=mat(0x414652,.39,.44),
  brass=mat(0xffb955,.29,.68),silver=mat(0xd8e4e6,.25,.64),blue=mat(0x1b668c,.32),
  red=mat(0xe84131,.39),green=mat(0x579533),leaf=mat(0x24704d),orange=mat(0xffa71e),
  brown=mat(0x663928),caramel=mat(0xc97236),paper=mat(0xfff2c8),accent=mat(fabric,.57),
  doors=mat(cabinet,.39),fridge=new T.MeshStandardMaterial({
   color:fridgeTint,roughness:.254,metalness:.14,
   map:canvasTexture(256,192,(c,w,h)=>{
    const enamel=c.createLinearGradient(0,0,0,h);
    for(const [t,col] of [[0,'#fffef2'],[.18,'#f0f2ef'],[.38,'#fffcfa'],
     [.45,'#e8eff4'],[.83,'#cddee3'],[1,'#a5b3c3']])enamel.addColorStop(t,col);
    c.fillStyle=enamel;c.fillRect(0,0,w,h);
    c.save();c.transform(1,-.14,-.25,.92,2,4);
    c.fillStyle='#fffffb75';
    for(let x=104;x<151;x+=17)for(let y=67;y<149;y+=34)c.fillRect(x,y,15,31);
    c.fillStyle='#ffffff49';c.fillRect(177,0,5,240);c.fillRect(186,0,2,240);c.restore()
   })
  });
 const light=new T.MeshBasicMaterial({color:night?0xffd076:0xffefc7,toneMapped:false});
 const box=new T.BoxGeometry(),ball=new T.SphereGeometry(1,12,8),sq=new T.PlaneGeometry();
 function b(p,x,y,z,w,h,d,m){
  const o=mesh(box,m,x,y,z,p,false);o.scale.set(w,h,d);return o
 }
 function soft(p,x,y,z,w,h,d,r,m){
  const geo=new T.BoxGeometry(w,h,d,3,3,3),a=geo.attributes.position,n=geo.attributes.normal;
  const vec=new T.Vector3(),inset=new T.Vector3(w*.5-r,h*.5-r,d*.5-r),dir=new T.Vector3();
  for(let i=0;i<a.count;i++){
   vec.fromBufferAttribute(a,i);
   for(const k of ['x','y','z']){
    const inner=Math.abs(vec[k])<.8*(inset[k]+r);
    dir[k]=inner?0:Math.sign(vec[k]);vec[k]=Math.sign(vec[k])*inset[k]
   }
   dir.normalize();vec.addScaledVector(dir,r);
   a.setXYZ(i,vec.x,vec.y,vec.z);n.setXYZ(i,dir.x,dir.y,dir.z)
  }
  return mesh(geo,m,x,y,z,p,false)
 }
 function egg(p,x,y,z,w,h,d,m){
  const o=mesh(ball,m,x,y,z,p,false);o.scale.set(w,h,d);return o
 }
 function cyl(p,x,y,z,r,h,m,foot=r,n=18,rotation){
  const o=mesh(new T.CylinderGeometry(r,foot,h,n),m,x,y,z,p,false);if(rotation)o.rotation.set(...rotation);return o
 }
 function ring(p,x,y,z,r,t,m,standing=false){
  const o=mesh(new T.TorusGeometry(r,t,6,25),m,x,y,z,p,false);
  if(!standing)o.rotation.x=-pi/2;return o
 }
 function panel(p,x,y,z,w,h,m,flat=false){
  const o=mesh(sq,m,x,y,z,p,false);o.scale.set(w,h,1);
  if(flat)o.rotation.x=-pi/2;return o
 }
 function hideable(name,x,y,z,w,h,d){
  const p=group(x,y,z);p.name=name;
  Object.assign(p.userData,{halfX:w/2,halfY:h/2,halfZ:d/2,height:h});
  dynamic.push(p);occluders.push(p);return p
 }
 function pattern(w,h,fn,rough=.64,bump=0){
  const map=canvasTexture(w,h,fn);
  return new T.MeshStandardMaterial({map,roughness:rough,bumpMap:bump?map:null,bumpScale:bump})
 }
 const shadow=new T.MeshBasicMaterial({map:canvasTexture(64,64,c=>{
  const q=c.createRadialGradient(32,32,4,32,32,32);q.addColorStop(0,'#190e20b0');q.addColorStop(.6,'#23172052');q.addColorStop(1,'#23172000');
  c.fillStyle=q;c.fillRect(0,0,64,64)
 }),transparent:true,depthWrite:false});
 const shade=(p,x,z,w,d,y=.017)=>panel(p,x,y,z,w,d,shadow,true);
 const dot=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,pi*2);c.fill()};
 const stroke=(c,x,y,a,b,width,col)=>{c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=col;c.lineWidth=width;c.stroke()};
 const grain=pattern(1024,1024,(c,w,h)=>{
  c.fillStyle='#d8d1bd';c.fillRect(0,0,w,h);
  for(let j=0;j<10;j++){
   const y=j*h/10,g=c.createLinearGradient(0,y,0,y+h/10);
   g.addColorStop(0,'#c0aa8a');g.addColorStop(.08,'#f3e8d7');g.addColorStop(.7,['#e4d9ca','#f2ebdf','#fff9eb'][j%3]);g.addColorStop(1,'#d5c7b0');
   c.fillStyle=g;c.fillRect(0,y,w,h/10);
   for(let i=0;i<113;i++){
    const sy=y+rnd()*99;
    c.beginPath();c.moveTo(-10,sy);c.bezierCurveTo(435,sy+20*rnd()-10,640,sy+25*rnd()-12,w,sy+13*rnd()-6);
    c.lineWidth=.37+1.34*rnd();c.strokeStyle=i%2?'#57240920':'#ffffff55';c.stroke()
   }
   const x=rnd()*w;
   for(let i=1;i<9;i++){
    c.beginPath();c.ellipse(x,y+48,7*i,1.62*i,.035,0,pi*2);c.strokeStyle='#75502f20';c.stroke()
   }
  }
  // Paired inlay and end-grain seams in the butcher block.
  for(let j=0;j<10;j++){
   const y=h*j/10;
   for(let i=0;i<2;i++){
    const x=46+(j*141+111)%362+483*i;
    stroke(c,x,y+1,x,y+102,2.4,'#69280e58');
    stroke(c,x+2.1,y+1,x+2.1,y+102,1.4,'#ffffff9e')
   }
   for(let k=0;k<13;k++){
    const b=y+8+k*7.3;
    c.beginPath();c.moveTo(0,b);
    for(let x=0;x<=w;x+=9)c.lineTo(x,b+1.7*Math.sin(.036*x+k*.074)+1.16*Math.cos(x*.05+j));
    c.lineWidth=.6;c.strokeStyle=k%2?'#80412156':'#fff8efa1';c.stroke()
   }
  }
  for(let r of [9,13,17]){
   c.strokeStyle=r===13?'#fff5bb':'#552d19a0';c.lineWidth=r===13?4:1.9;
   c.strokeRect(r,r,w-2*r,h-2*r)
  }
 },.43,.056);
 grain.color.setHex(oak);
 const tile=pattern(512,512,(c,w,h)=>{
  c.fillStyle='#b8ada0';c.fillRect(0,0,w,h);
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
   const x=i*128,y=j*128;c.fillStyle=(i+j)%2?'#fff0df':'#f1e2d0';c.fillRect(x+1,y+1,126,126);
   c.fillStyle='#ffffffa8';c.fillRect(x+2,y+2,124,2);
   c.fillStyle=hue;c.beginPath();c.moveTo(x-12,y);c.lineTo(x,y-12);c.lineTo(x+12,y);c.lineTo(x,y+12);c.fill()
  }
  for(let i=0;i<7000;i++)dot(c,rnd()*w,rnd()*h,rnd()+.21,i%2?'#331c1014':'#fffaea66')
 },.39,.068);
 tile.map.wrapS=tile.map.wrapT=T.RepeatWrapping;tile.map.repeat.set(6,3.5);
 const rug=pattern(512,512,(c,w,h)=>{
  c.fillStyle=hue;c.fillRect(0,0,w,h);
  for(let i=0;i<512;i+=4){c.fillStyle='#fff8df20';c.fillRect(0,i,w,1);c.fillRect(i,0,1,h)}
  for(const k of [10,15,26,33]){c.strokeStyle=mark;c.lineWidth=3;c.strokeRect(k,k,w-2*k,h-2*k)}
  for(let j=0;j<6;j++)for(let i=0;i<5;i++){
   const x=71+i*92,y=68+j*76;c.beginPath();c.moveTo(x-19,y);c.lineTo(x,y-24);c.lineTo(x+19,y);c.lineTo(x,y+24);c.closePath();c.lineWidth=3;c.strokeStyle='#f5d99b5c';c.stroke()
  }
  // Multi-colour chain stitching follows the woven diamond pattern.
  c.save();c.setLineDash([4,2]);
  for(let k of [7,21,38]){
   c.strokeStyle='#fceabe9c';c.lineWidth=1.8;c.strokeRect(k,k,w-2*k,h-2*k)
  }
  c.restore();
  for(let j=0;j<6;j++)for(let i=0;i<5;i++){
   c.save();c.translate(71+i*92,68+j*76);
   c.rotate(pi/4);
   c.strokeStyle=mark;c.lineWidth=2;c.strokeRect(-7,-7,14,14);
   c.fillStyle='#f5dfbfb5';c.fillRect(-3,-3,6,6);
   for(let k=0;k<4;k++){
    c.rotate(pi*.5);c.fillStyle=mark;c.fillRect(14,-1,6,2)
   }
   c.restore()
  }
  for(let j=2;j<h;j+=4)for(let i=0;i<w;i+=8){
   c.fillStyle='#ffebcb31';c.fillRect(i+(j%8?4:0),j,3,1)
  }
 },.86,.066);
 const floorMesh=panel(scene,0,floor,0,342,194,tile,true);
 floorMesh.name='Piso hidráulico';
 const wall=mat(wallTint),trim=mat(night?0x6b7292:0xd2cab5),plinth=mat(0x644134);
 for(const sign of sides){
  b(scene,0,32,sign*97,345,130,2,wall);
  b(scene,sign*171,32,0,2,130,193,wall);
  b(scene,0,-29.8,sign*95.55,340,4.4,.95,trim);
  b(scene,sign*169.56,-29.8,0,1,4.4,192,trim)
 }
 // The deck meshes meet the road at exactly 0, -11 and 13. No collider
 // beneath a drivable deck is projected onto the lane above it.
 const table=group(-93,0,0);table.name='Mesa de jantar';
 soft(table,0,-1.95,0,82,3.9,112,1.11,grain);
 panel(table,0,.005,0,79.82,109.82,grain,true);
 soft(table,0,-3.892,0,80.6,.64,110.65,.226,brass);
 soft(table,0,-5.775,0,75,3.22,105,.46,doors);
 for(const x of [-35.2,35.2])for(const z of [-49.6,49.6]){
  shade(table,x,z,15,15,-31.98);
  cyl(table,x,-31.55,z,2.16,.9,plinth,2.46);
  cyl(table,x,-29.99,z,2.26,2.22,brass,2.11);
  cyl(table,x,-18.61,z,3.57,20.59,grain,2.21);
  for(let j=0;j<3;j++)ring(table,x,-12.73+2.8*j,z,3.41,.25,brass);
  egg(table,x,-11.32,z,3.76,1.74,3.76,doors);
  cyl(table,x,-7.121,z,3.96,5.6,doors,3.59)
 }
 const chair=group(0,-11,9);chair.name='Cadeira estofada';
 soft(chair,0,-3.47,0,43.69,2.36,57.6,.761,grain);
 soft(chair,0,-1.218,0,44,2.436,58,1.17,accent);
 panel(chair,0,.005,0,41.7,55.66,rug,true);
 for(const x of [-19,19])for(const z of [-25,25]){
  cyl(chair,x,-12.36,z,1.87,17,grain,1.052);
  cyl(chair,x,-20.31,z,1.197,1.38,brass,1.155);
  shade(chair,x,z,7,7,-20.97)
 }
 const back=hideable('Encosto',0,.5,-18.8,44,23.2,3.25);
 for(const x of [-20.4,20.4])cyl(back,x,0,0,1.37,23,grain,1.638);
 for(let i=-4;i<=4;i++)cyl(back,i*4.274,-1,0,.715,19.65,grain,.86);
 soft(back,0,8.842,0,43.8,5.3,3.092,1.24,doors);
 b(back,0,8.476,1.556,40.68,.334,.084,brass);

 // Embossed retro refrigerator. The side message board is visible on
 // approach from the chair, with an ice dispenser on the main doors.
 const cold=hideable('Geladeira',102,-9.5,0,70,39,111);
 cold.userData.halfY=16.96;
 const fridgeBody=group(0,-22.5,0,cold);
 soft(fridgeBody,0,1.4,0,67,2.8,104,1.02,iron);
 soft(fridgeBody,0,23.5,-1.8,70,43,106.4,2.27,fridge);
 b(fridgeBody,0,23.3,51.24,67.8,40.21,.71,coal);
 soft(fridgeBody,0,10.14,52.81,69.45,14.92,4.38,1.34,fridge);
 for(const s of sides){
  const xx=s*17.45;
  soft(fridgeBody,xx,31.35,52.81,34.38,26.66,4.38,1.34,fridge);
  cyl(fridgeBody,s*4.3,31.25,56.4,.739,19.44,silver);
  for(const y of [22.97,39.48])b(fridgeBody,s*4.3,y,55.538,1.874,1.66,1.91,brass)
 }
 soft(fridgeBody,-18.65,30.92,55.12,16.638,17.181,1.435,.631,iron);
 b(fridgeBody,-18.65,30.772,55.881,14.51,14.95,.151,coal);
 b(fridgeBody,-18.65,23.806,56.639,14.58,.566,2.184,silver);
 b(fridgeBody,-18.65,34.55,56.216,12.582,.404,1.05,light);
 for(let i=-1;i<=1;i++)b(fridgeBody,-18.65+3.3*i,36.24,56.074,2.23,.61,.29,i?blue:light);
 b(fridgeBody,0,13.91,56.081,38.8,1.343,2.409,silver);
 for(let i=0;i<16;i++)b(fridgeBody,-34.99,5.398,-26+i*3.21,.24,3.5,.741,iron);
 for(const k of [-1,1])b(fridgeBody,k*33.125,44.706,-2,1.186,.482,100.61,silver);
 const print=pattern(384,448,(c,w,h)=>{
  c.fillStyle='#ffefc3';c.fillRect(0,0,w,h);
  c.fillStyle=hue;c.fillRect(18,18,w-36,h-36);
  dot(c,255,152,87,mark);
  for(let i=0;i<9;i++){
   const a=i*.702;dot(c,252+57*Math.cos(a),151+57*Math.sin(a),16,'#fff1c9')
  }
  dot(c,135,254,91,'#ec523b');dot(c,226,283,64,'#ffb429');
  for(let i=0;i<3;i++){
   c.save();c.translate(142,180);c.rotate(i*.884-1.15);
   c.fillStyle=i%2?'#225f41':'#82b849';c.beginPath();c.ellipse(0,-52,24,61,0,0,2*pi);c.fill();c.restore()
  }
  for(let i=0;i<4;i++)stroke(c,75,367+i*7,309,367+i*7,2,'#fff7e9')
 });
 const note=pattern(256,320,(c,w,h)=>{
  c.fillStyle='#ffdf75';c.fillRect(0,0,w,h);
  for(let i=0;i<4;i++){
   const y=95+i*54;
   stroke(c,66,y,215-i%2*47,y+2,4,'#445071');
   c.strokeStyle='#634734';c.lineWidth=3;c.strokeRect(20,y-14,24,24);
   if(i<2){stroke(c,20,y,31,y+9,6,hue);stroke(c,31,y+9,53,y-23,6,hue)}
  }
  stroke(c,24,43,155,43,8,hue)
 });
 const side=group(-35.06,22,0,fridgeBody);side.rotation.y=-pi/2;
 panel(side,-11.5,4,.075,14,16,print).rotation.z=.118;
 panel(side,6.02,2,.095,11.5,14.4,note).rotation.z=-.119;
 panel(fridgeBody,18.85,32,55.13,11,13,print).rotation.z=.176;
 for(const [x,y,m] of [[-12,10,red],[6.85,8.39,blue],[14,12,orange],[-22,5.8,green],[19,-2,red]]){
  cyl(side,x,y,.59,1.329,1.16,m,1.451,18,[pi/2,0,0]);
 }
 for(const y of [3,16])b(side,43,y,.803,1.32,1.44,1.8,brass);
 cyl(side,43,9.5,1.769,.718,14.829,silver);
 b(fridgeBody,-34.99,17.88,53.169,.137,.421,3.426,iron);
 for(let i=0;i<8;i++)b(fridgeBody,-34.996,31.24,-39+i*1.282,.18,6.11,.523,iron);

 // A skyline painted in layers behind the casements. Each variant has
 // its own outdoor colours, reflected in the interior and cabinet finish.
 const skyline=new T.MeshBasicMaterial({toneMapped:false,map:canvasTexture(768,512,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);
  g.addColorStop(0,['#57b5e8','#e48172','#131b47'][v]);
  g.addColorStop(.74,['#fff8d2','#ffe59e','#736aa1'][v]);g.addColorStop(1,night?'#385076':'#87ae94');
  c.fillStyle=g;c.fillRect(0,0,w,h);
  if(night)for(let i=0;i<135;i++)dot(c,rnd()*w,rnd()*300,.48+1.3*rnd(),'#ecfaff');
  dot(c,528,night?104:203,night?39:57,night?'#fff5de':'#fff8c5');
  if(!night)for(let i=0;i<6;i++){
   c.save();c.translate(rnd()*830-30,50+200*rnd());c.scale(1,.4);
   for(let j=0;j<6;j++)dot(c,j*32,0,20+rnd()*43,'#fffdf089');c.restore()
  }
  for(let i=0;i<22;i++){
   const x=i*37-10,y=267+rnd()*125;
   c.fillStyle=night?'#35345c':v?'#c48269':'#95b4ba';c.fillRect(x,y,41,255);
   for(let j=0;j<6;j++)for(let k=0;k<3;k++)if(rnd()<.6){
    c.fillStyle=night?'#ffce7d':'#ffffff80';c.fillRect(x+4+k*10,y+6+j*18,5,9)
   }
  }
  for(let j=0;j<3;j++)for(let i=0;i<70;i++)dot(c,rnd()*w,403+45*j+rnd()*68,30+62*rnd(),
   (night?['#24415a','#213848','#162f39']:v?['#9d9e54','#6c8d46','#436d3e']:['#8fbe54','#6bad5a','#237864'])[j])
 })});
 const foliage=new T.SphereGeometry(1,7,5);
 function plant(p,x,y,z,s){
  const g=group(x,y,z,p);g.scale.setScalar(s);
  cyl(g,0,2.08,0,3.36,4.16,caramel,2.43);
  cyl(g,0,4.02,0,3.61,1,caramel);
  cyl(g,0,4.54,0,3.1,.13,brown);
  ring(g,0,3.05,0,3.18,.129,ivory);
  for(let i=0;i<12;i++){
   const a=i*2.4,t=i*.073+.24,r=2.46*Math.sin(t);
   const o=mesh(foliage,i%3?green:leaf,r*Math.sin(a),4.24+3.4*Math.cos(t),r*Math.cos(a),g,false);
   o.scale.set(1.18,3.45+rnd()*.9,.488);
   o.rotation.order='YXZ';o.rotation.set(t,a,0)
  }
 }
 function windowAt(p,x,y,w,h){
  panel(p,x,y,.35,w,h,skyline);
  for(let i=-2;i<=2;i++)b(p,x+w*i/4,y,1.27,i%2?.76:1.46,h+2,2.09,ivory);
  for(const i of [-1,.28,1])b(p,x,y+h*i*.5,1.57,w+2,1.4,2.5,ivory);
  b(p,x,y-h/2,3.29,w+5,1.82,7,grain);
  b(p,x,y+h/2+1,2.65,w+5,2.5,5.43,grain);
  for(let i=0;i<4;i++)b(p,x,y+h/2-1.42-i*1.5,3.14,w+2,.46,2.08,ivory).rotation.x=-.28;
  plant(p,x+w*.34,y-h/2+.91,3.87,.72)
 }
 function pendant(p,x,z,y){
  cyl(p,x,(y+97)/2,z,.162,97-y,iron);
  cyl(p,x,y,z,1.68,3.43,brass);
  cyl(p,x,y-5,z,2.54,7,doors,9.4,28);
  ring(p,x,y-8.62,z,9.27,.29,brass);
  cyl(p,x,y-8.639,z,9.23,.103,light);
  egg(p,x,y-8.63,z,2.3,1.52,2.3,light)
 }
 function cooktop(p,x){
  soft(p,x,-.31,11.6,31.6,.81,16,.37,iron);
  for(const dx of [-8.1,8.1]){
   cyl(p,x+dx,.31,10.61,6.2,.86,coal);
   ring(p,x+dx,.85,10.61,4.23,.28,brass);
   for(const dz of [0,1])cyl(p,x+dx+dz*4,.1,19.37,1.11,.82,silver)
  }
  cyl(p,x-8,5.13,10.62,6.92,8.46,red,6.23);
  for(const dx of [-7.68,7.68])soft(p,x-8+dx,6.81,10.62,3.79,1.26,3,.5,iron);
  egg(p,x-8,9.427,10.62,7.055,1.34,7.055,silver);
  cyl(p,x-8,11,10.62,1.4,1.7,coal)
 }
 function sink(p,x){
  soft(p,x,-.24,12,32.75,.94,15,.43,silver);
  b(p,x,.25,12,28,.16,11,iron);
  cyl(p,x,6.55,4,.73,13.56,silver);
  ring(p,x,13,8,4,.743,silver,true).rotation.y=pi/2;
  cyl(p,x,11.86,12,1.05,2.69,silver);
  for(const dx of [-5,5])cyl(p,x+dx,1.03,4,1.44,2.48,silver)
 }
 for(const s of sides){
  const run=group(0,0,s*96);run.rotation.y=s>0?pi:0;
  b(run,0,-17.18,10,312,25.6,18.62,coal);
  b(run,0,-3.12,10,313.2,4.17,19.68,doors);
  b(run,0,-1.49,10.68,314.24,1.61,21,ivory);
  for(let i=0;i<14;i++){
   const x=(i-6.5)*22.24;
   for(const [y,h] of [[-6.67,7.36],[-19.87,18.68]]){
    b(run,x,y,19.84,21.96,h,1.69,doors);
    b(run,x,y,20.77,19.63,h-2.78,.39,doors);
    b(run,x,y+h*.26,21.65,8.3,.721,1.54,brass)
   }
   if(Math.abs(x)<40||Math.abs(x)>129){
    b(run,x,33,6.67,22,31,12.08,doors);
    b(run,x,33,12.86,19.36,28,.65,doors);
    b(run,x,22.16,13.42,6.2,.81,1.09,brass);
    b(run,x,17.31,8.2,20,.49,6.06,light)
   }
  }
  for(const sign of sides){
   const x=sign*88;
   windowAt(run,x,28,78,47);
   pendant(run,x,33,42);
   plant(run,x+sign*50,-.67,11,1.66);
   for(let i=0;i<3;i++){
    const xx=sign*(21+i*9.52),h=12-i*1.92;
    cyl(run,xx,h*.5-.67,9,4,h,ivory);
    cyl(run,xx,h-.12,9,4.28,1.2,grain);
    cyl(run,xx,h+.84,9,.81,.88,brass);
    b(run,xx,h*.47,12.92,3.76,2.45,.34,[red,blue,accent][i])
   }
  }
  cooktop(run,s*81);sink(run,-s*81);
  const end=group(s*170,0,0);end.rotation.y=-s*pi/2;
  windowAt(end,0,25,76,62);
  for(const sign of sides){
   const x=sign*60;
   b(end,x,22,.91,28,34,1.33,grain);
   panel(end,x,22,1.62,25,31,print);
   plant(end,x,-32,13,2.8)
  }
 }

 // Search around the desired place setting, allowing for the full road
 // width, both shortcut mouths, the kitten and the litter tray.
 const placed=[];
 const road=cut?.samples?.length&&!track.includes(cut.samples[0])?track.concat(cut.samples):track;
 function spot(name,deck,tx,tz,r,h){
  const [left,right,far,near,y]=deck;
  for(let i=0;i<480;i++){
   const a=i*2.39996,rho=1.59*Math.sqrt(i);
   const x=tx+Math.sin(a)*rho,z=tz+Math.cos(a)*rho;
   if(x-r<left+1||x+r>right-1||z-r<far+1||z+r>near-1)continue;
   if(!y&&((x+r>-117&&x-r< -60&&z+r>16&&z-r<40)||(x+r>-110&&x-r< -61&&z-r< -21)))continue;
   if(placed.some(s=>(s.x-x)**2+(s.z-z)**2<(s.r+r+1.6)**2))continue;
   if(road.some(s=>(s.x-x)**2+(s.z-z)**2<(r+W*.5+2)**2))continue;
   placed.push({x,z,r});
   shade(scene,x,z,r*3.1,r*3.1,y+.024);
   e.circ(x,z,r*.88);
   if(h>4.5){
    const p=hideable(name,x,y+h*.5,z,2*r,h,2*r);
    return group(0,-h*.5,0,p)
   }
   const p=group(x,y,z);p.name=name;return p
  }
 }
 const dining=[-134,-52,-56,56,0],top=[67,137,-52,50,13],seat=[-22,22,-16,38,-11];
 function plate(g,r){
  cyl(g,0,.45,0,r,.69,ivory,r*.65,28);
  ring(g,0,.8,0,r-.14,.2,ivory);ring(g,0,.823,0,r-.56,.08,brass);
  cyl(g,0,.102,0,.62*r,.204,ivory)
 }
 // Top-down latte art, painted directly on the coffee surface. The
 // cylinder sides are held at the outer shade of the crema.
 const latte=pattern(192,192,(c,w,h)=>{
  const roast=c.createRadialGradient(88,86,12,96,96,96);
  for(const [t,col] of [[0,'#b86534'],[.66,'#793319'],[.91,'#db8842'],[1,'#7b371e']])roast.addColorStop(t,col);
  c.fillStyle=roast;c.fillRect(0,0,w,h);
  for(let i=0;i<153;i++){
   const a=2.39*i,r=77+4*Math.sin(i*5)+6*Math.sin(i*7);
   dot(c,96+r*Math.sin(a),96+r*Math.cos(a),.7+1.06*(i%3),'#fddba297')
  }
  c.fillStyle='#fff0c8';c.lineCap='round';
  for(let i=0;i<7;i++){
   const y=130-13*i;
   for(let side of [-1,1]){
    c.save();c.translate(96,y);c.scale(side*(1-i*.098),1);
    c.beginPath();c.moveTo(0,12);c.bezierCurveTo(14,8,61,-9,48,-21);
    c.bezierCurveTo(36,-31,16,-5,0,12);c.fill();c.restore()
   }
  }
  stroke(c,96,145,96,45,4,'#fff5db')
 },.198);
 function mug(g){
  if(!g)return;
  plate(g,6.07);
  cyl(g,0,4.7,0,4,7.8,v===1?blue:red,3.34,28);
  const coffee=cyl(g,0,8.42,0,3.86,.53,latte,3.86,28);
  const {normal,uv}=coffee.geometry.attributes;
  for(let i=0;i<uv.count;i++)if(normal.getY(i)<.9)uv.setXY(i,0,0);
  ring(g,0,8.65,0,3.907,.223,ivory);
  ring(g,0,8.69,0,3.47,.157,caramel);
  ring(g,4.13,5.1,0,2.28,.527,v===1?blue:red,true);
  for(let i=0;i<12;i++){
   const a=i*pi/6;
   egg(g,3.653*Math.sin(a),4.59,3.653*Math.cos(a),.369,.432,.369,ivory)
  }
 }
 // The fruits are separate from the flat paints on tins and magnets.
 // One freckled skin map for all three colours, allocated on first use.
 let skins;
 function fruit(g){
  if(!g)return;
  plate(g,8.14);
  if(!skins){
   const skin=canvasTexture(192,96,(c,w,h)=>{
    const gloss=c.createLinearGradient(0,0,0,h);
    for(const [t,col] of [[0,'#685321'],[.13,'#fffabb'],[.42,'#fffdfa'],
      [.71,'#ffe6ce'],[1,'#916261']])gloss.addColorStop(t,col);
    c.fillStyle=gloss;c.fillRect(0,0,w,h);
    for(let i=0;i<850;i++)dot(c,w*(i*.61803%1),h*Math.abs(Math.sin(i*2.431))**.78,
     .23+i%7*.071,i%3?'#6a29064a':'#fff8c3d6')
   });
   skins=[red,orange,green].map(m=>new T.MeshStandardMaterial({
    map:skin,color:m.color,roughness:.29,bumpMap:skin,bumpScale:.044
   }))
  }
  for(let i=0;i<6;i++){
   const a=i*1.258,x=i<5?4.37*Math.sin(a):0,z=i<5?4.37*Math.cos(a):0,y=i<5?3.34:6.62;
   egg(g,x,y,z,2.697,2.64,2.698,skins[(v+i)%3]);
   cyl(g,x,y+2.69,z,.147,1.162,brown);
   egg(g,x+.76,y+3.14,z,1.13,.258,.61,leaf).rotation.z=.23
  }
 }
 const glaze=pattern(256,96,(c,w,h)=>{
  c.fillStyle=['#f3a954','#ff975c','#673025'][v];c.fillRect(0,0,w,h);
  c.beginPath();
  for(let x=0;x<=w;x++){
   const a=2*pi*x/w;
   c.lineTo(x,29+3.8*Math.sin(a*11)+3.9*Math.cos(a*6))
  }
  c.lineTo(w,0);c.lineTo(0,0);c.closePath();c.fillStyle=['#fff5c9','#ffd3c6','#bc7a62'][v];
  c.fill();c.strokeStyle='#fffad98f';c.lineWidth=1.8;c.stroke();
  for(let i=0;i<64;i++){
   const x=i*4,y=11+11*Math.sin(9.11*i);
   stroke(c,x,y,x+3*Math.cos(i),y+3*Math.sin(i),1.2,['#fff6db','#fc5a6b','#58cfdf'][i%3])
  }
 },.25);
 function pastry(g){
  if(!g)return;
  plate(g,5.64);
  ring(g,0,2.24,0,2.73,1.53,caramel);
  // Wrap the icing around the upper arc of the torus. Both edges of
  // the texture meet on the underside, clear of the sprinkles.
  const icing=ring(g,0,2.59,0,2.73,1.43,glaze);
  const uv=icing.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setY(i,.52+.407*Math.sin(2*pi*uv.getY(i)));
  for(let i=0;i<26;i++){
   const a=rnd()*pi*2,r=2.72+rnd()-.5;
   b(g,r*Math.sin(a),3.99,r*Math.cos(a),.22,.15,.62,[ivory,red,green,orange][i%4]).rotation.y=a
  }
 }
 const preserve=pattern(192,224,(c,w,h)=>{
  c.fillStyle='#fff7d9';c.fillRect(0,0,w,h);
  c.fillStyle=hue;c.fillRect(8,8,w-16,h-16);
  for(let x=18;x<180;x+=14)for(let y of [20,204])dot(c,x,y,2.9,'#ffd16c');
  dot(c,96,87,55,'#ffc754');dot(c,96,87,51,'#ffeed2');
  for(const [x,y] of [[74,94],[114,94],[96,107]]){
   dot(c,x,y,20,'#a02440');dot(c,x-1,y-2,17,'#e83536');dot(c,x-7,y-7,4,'#ffae8e')
  }
  for(let side of sides){
   c.beginPath();c.ellipse(96+12*side,67,8,20,side*1.01,0,2*pi);c.fillStyle='#247443';c.fill()
  }
  c.fillStyle='#ffffd9';c.textAlign='center';c.font='bold 32px Georgia';c.fillText('GELEIA',96,175)
 },.42);
 function jar(g,m){
  if(!g)return;
  cyl(g,0,4.36,0,4,8.72,m,3.9,24);
  cyl(g,0,9.19,0,3.1,1.35,m,4.015);
  cyl(g,0,10.33,0,3.54,1.26,brass,3.54,24);
  for(let i=0;i<3;i++)ring(g,0,9.91+i*.377,0,3.513,.103,brass);
  for(const a of [0,pi]){
   const label=group(0,0,0,g);label.rotation.y=a;
   panel(label,0,4.663,4.039,4.5,5.26,preserve)
  }
  for(const y of [1.42,7.84])ring(g,0,y,0,3.998,.1,ivory)
 }
 if(!v)fruit(spot('Fruteira',dining,-96,-6,8.6,10));
 else if(v===1)mug(spot('Café',dining,-76,0,7.3,9));
 else jar(spot('Geleia',dining,-71,-6,4.32,11),red);
 mug(spot('Caneca',dining,-111,1,7.3,9));
 pastry(spot('Rosquinha',dining,-67,-9,5.87,4.2));
 jar(spot('Pote',dining,-81,-11,4.34,11),blue);
 const herbs=spot('Manjericão',top,82,36,6.1,16);
 if(herbs)plant(herbs,0,0,0,1.23);
 jar(spot('Compota',top,91,-13,4.39,11),[red,orange,blue][v]);
 if(v===2)fruit(spot('Frutas',top,125,2,8.6,10));
 else pastry(spot('Rosquinha',top,125,-15,5.87,4.2));
 const yarn=spot('Novelo',seat,-13,-7,4.1,7.3);
 if(yarn){
  egg(yarn,0,3.54,0,3.66,3.54,3.66,accent);
  for(let i=0;i<14;i++){
   const a=i*.73;
   ring(yarn,0,3.56,0,3.561,.139,i%4?accent:paper,true).rotation.set(a*.36,a,0)
  }
 }
 if(e.ambient)e.ambient.intensity=[1.64,1.52,1.39][v];
 if(e.fill)e.fill.intensity=[1.04,1.11,1.47][v];
 if(scene.fog){scene.fog.near=118;scene.fog.far=254}
}
