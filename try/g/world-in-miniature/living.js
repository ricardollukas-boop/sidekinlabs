import {roomTextiles} from './roomTextiles.js';
import {tables} from './roomMap.js';
// Sofa returns, media console and the tables change position with the course.
export const livingRoutes=[
 {name:'Curva do Sofá',desc:'Bola de lã e carrinho de madeira',
  points:[[-24,23],[-6,24],[8,17],[24,23],[37,14],[40,0],[32,-9],[25,-21],[9,-25],[-4,-18],[-17,-18],[-29,-24],[-39,-15],[-39,4],[-33,17]],
  ramp:.09,ramp2:.42,cut:[.655,.855]},
 {name:'Slalom do Tapete',desc:'Trem de brinquedo e robô aspirador',
  points:[[-25,23],[-11,23],[0,13],[0,-4],[10,-11],[19,-4],[19,12],[29,21],[39,13],[38,-3],[30,-21],[10,-26],[-12,-23],[-30,-25],[-39,-13],[-32,0],[-37,12]],
  ramp:.13,ramp2:.72,cut:[.46,.665]},
 {name:'Sessão Turbo',desc:'Pipoca derramada e bolas de borracha',
  points:[[-24,23],[-8,25],[9,18],[28,24],[39,16],[29,4],[17,1],[13,-8],[19,-17],[19,-23],[8,-26],[-7,-24],[-17,-12],[-25,-1],[-34,0],[-41,6],[-38,17]],
  ramp:.09,ramp2:.59,cut:[.325,.525]}
];
export function living(e){
 const clothwork=roomTextiles(e);
 const {T,scene,mat,mesh,group,canvasTexture,circ,solid,register,config,sample,LEN,W,track,elevation,animated,dynamic,sun,fill,ambient}=e;
 const v=config.variant, pick=(a,b,c)=>[a,b,c][v],night=v===2;
 let seed=6781+v;
 const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 const pi=Math.PI,half=pi/2;
 // Daylight, late afternoon and a blue hour movie screening.
 sun.color.set(pick(0xffeed0,0xffcf91,0xffbf95));sun.intensity=pick(3.26,3.5,1.86);
 sun.position.set(pick(-42,46,34),56,pick(21,14,26));
 ambient.color.set(pick(0xc9e5ff,0xffefe0,0xb6c6ff));ambient.intensity=pick(1.53,1.42,1.4);
 ambient.groundColor.set(pick(0x937455,0x905038,0x6f5468));
 fill.color.set(pick(0xc6ddff,0xffebbf,0x79cfff));fill.intensity=night?2.25:1.05;fill.position.set(-15,38,-55);
 scene.fog.color.set(pick(0xc5d6d7,0xf6d8be,0x545581));scene.fog.near=99;scene.fog.far=204;
 const ink=mat(0x142331,.56),black=mat(0x19171b,.62),wood=mat(0x905338,.57),bark=mat(0x542f28),cream=mat(0xfce8c2),white=mat(0xfdf7ec),copper=mat(0xdb9250,.31,.47);
 const red=mat(0xe64438),aqua=mat(0x26a8a4),gold=mat(0xffb52b),leaf=mat(0x3c8158),sage=mat(0x86a94e);
 const accent=pick(aqua,red,gold),coats=[aqua,red,cream,ink,gold,sage,bark];
 const lamp=new T.MeshBasicMaterial({color:0xffdd99,toneMapped:false});
 function box(p,x,y,z,w,h,d,m,shadow=true){
  return mesh(new T.BoxGeometry(w,h,d),m,x,y,z,p,shadow)
 }
 function cyl(p,x,y,z,r,h,m,r2=r,n=16){
  return mesh(new T.CylinderGeometry(r,r2,h,n),m,x,y,z,p)
 }
 const sphere=new T.SphereGeometry(1,10,7);
 function oval(p,x,y,z,w,h,d,m){
  const a=mesh(sphere,m,x,y,z,p);a.scale.set(w,h,d);return a
 }
 function ring(p,x,y,z,r,t,m){
  const o=mesh(new T.TorusGeometry(r,t,6,22),m,x,y,z,p);o.rotation.x=half;return o
 }
 function panel(p,x,y,z,w,h,m,flat=false){
  const a=mesh(new T.PlaneGeometry(w,h),m,x,y,z,p,false);if(flat)a.rotation.x=-half;return a
 }
 // Round over each edge while retaining flat panels and smooth corners.
 function pad(p,x,y,z,w,h,d,r,m){
  const geo=new T.BoxGeometry(w,h,d,3,3,3),pos=geo.attributes.position,norm=geo.attributes.normal;
  const a=new T.Vector3(),b=new T.Vector3(),bounds=new T.Vector3(w/2-r,h/2-r,d/2-r);
  const neg=bounds.clone().negate();
  for(let k=0;k<pos.count;k++){
   a.fromBufferAttribute(pos,k);
   for(const [key,size] of [['x',w],['y',h],['z',d]])
    if(Math.abs(a[key])<size*.39)a[key]=Math.sign(a[key])*(size/2-r);
   b.copy(a).clamp(neg,bounds);a.sub(b).normalize();
   norm.setXYZ(k,a.x,a.y,a.z);a.multiplyScalar(r).add(b);pos.setXYZ(k,a.x,a.y,a.z)
  }
  return mesh(geo,m,x,y,z,p)
 }
 function surface(map,rough,bump){
  return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:bump,roughness:rough,envMapIntensity:.36})
 }
 function soft(rgb){
  const map=canvasTexture(96,96,c=>{
   const g=c.createRadialGradient(48,48,0,48,48,48);
   for(const [k,a] of [[0,.84],[.52,.52],[1,0]])g.addColorStop(k,'rgba('+rgb+','+a+')');
   c.fillStyle=g;c.fillRect(0,0,96,96)
  });
  return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
 }
 const shade=soft('23,13,23'),warm=soft('255,166,68'),cool=soft('82,176,255');
 function shadow(p,x,z,w,d,y=.009){return panel(p,x,y,z,w,d,shade,true)}
 // Offset parquet boards, fine grain, bevel shadows and knots.
 const parquet=canvasTexture(1024,1024,(c,w,h)=>{
  c.fillStyle='#603e31';c.fillRect(0,0,w,h);
  for(let j=0;j<16;j++)for(let k=-1;k<2;k++){
   const x=k*512+(j%4)*128,y=j*64;
   c.fillStyle=['#b97e53','#ca9467','#be8658','#d5a277','#b87550'][Math.floor(rand()*5)];
   c.fillRect(x+1,y+1,510,62);c.fillStyle='#ffe7bb5a';c.fillRect(x+1,y+1,510,1.5);
   clothwork.board(c,x,y,512,64);
   for(let i=0;i<73;i++){
    c.strokeStyle=i%2?'#58260e18':'#ffecc825';c.lineWidth=.25+rand();
    const a=x+rand()*280,b=y+3+rand()*58;
    c.beginPath();c.moveTo(a,b);c.bezierCurveTo(a+60,b+rand()*4-2,a+120,b+rand()*6-3,a+rand()*219,b);c.stroke()
   }
  }
 });
 parquet.wrapS=parquet.wrapT=T.RepeatWrapping;parquet.repeat.set(3.5,3);
 panel(scene,0,-.064,0,174,149,surface(parquet,.48,.054),true);
 const pattern=canvasTexture(1024,768,(c,w,h)=>{
  const navy=pick('#214151','#173e47','#252a51'),edge=pick('#da683e','#e6ac56','#aa5c94');
  c.fillStyle=navy;c.fillRect(0,0,w,h);
  for(const j of [16,25,70,84]){
   c.strokeStyle=j===70?edge:'#efd7a1';c.lineWidth=j===70?8:3;c.strokeRect(j,j,w-j*2,h-j*2)
  }
  function kite(x,y,a,b,tone){
   c.fillStyle=tone;c.beginPath();c.moveTo(x,y-b);c.lineTo(x+a,y);c.lineTo(x,y+b);c.lineTo(x-a,y);c.fill()
  }
  for(let j=0;j<2;j++){
   for(let i=0;i<23;i++)kite(49+i*42,48+j*(h-96),16,14,i%2?edge:'#d3a879');
   for(let i=0;i<15;i++)kite(48+j*(w-96),90+i*42,14,15,i%2?edge:'#d3a879')
  }
  for(let j=0;j<5;j++)for(let i=0;i<7;i++){
   const x=152+i*120,y=152+116*j;
   kite(x,y,50,49,(i+j)%2?edge:'#87a695');kite(x,y,41,40,navy);kite(x,y,23,22,'#ead3a1');kite(x,y,12,12,edge)
  }
  clothwork.weave(c,w,h,'#f0dcacba',9);
  for(const r of [32,63,89]){
   c.setLineDash([3,4]);c.strokeStyle='#ffdfb882';c.lineWidth=1.6;c.strokeRect(r,r,w-2*r,h-2*r)
  }
  for(let i=0;i<42000;i++){c.fillStyle=i%2?'#ffedc525':'#2815262a';c.fillRect(rand()*w,rand()*h,1.4,3)}
 });
 const rug=group(pick(-4,1,4),-.014,0);rug.rotation.y=pick(.04,-.053,.09);
 const rw=pick(74,87,69),rd=pick(50,59,47);
 panel(rug,0,0,0,rw,rd,surface(pattern,.97,.115),true);
 for(let j=-54;j<=54;j++)for(let side of [-1,1])
  box(rug,side*(rw/2+.29),-.013,j*rd/112,.61+rand()*.45,.029,.18,cream,false).rotation.y=.1*rand();
 // Upholstery and the long return that forces the first bend.
 const weave=canvasTexture(256,256,(c,w,h)=>{
  c.fillStyle=pick('#187780','#ce643a','#515487');c.fillRect(0,0,w,h);
  const folds=c.createLinearGradient(0,0,0,h);
  for(const [i,tint] of [[0,'#1a122d59'],[.28,'#fffcda28'],[.67,'#6638240f'],[1,'#130e2c85']])folds.addColorStop(i,tint);
  c.fillStyle=folds;c.fillRect(0,0,w,h);
  clothwork.weave(c,w,h,'#fff6d99e',31);
  for(let i=0;i<15000;i++){
   c.fillStyle=i%2?'#ffffff22':'#15181d27';c.fillRect(rand()*w,rand()*h,i%2?3:1,i%2?1:3)
  }
 });
 const fabric=surface(weave,.97,.15);
 function couch(x,z,width,depth,angle,armchair=false){
  const q=group(x,0,z);q.rotation.y=angle;
  shadow(q,0,0,width*1.42,depth*1.57);
  for(let i of [-1,1])for(let j of [-1,1])cyl(q,i*(width/2-3),.98,j*(depth/2-3),1.25,2,wood,.81);
  pad(q,0,3.72,0,width,4,depth,1.13,fabric);
  const n=armchair?1:3,b=(width-8)/n;
  for(let j=0;j<n;j++){
   const dx=(j-(n-1)/2)*b;
   pad(q,dx,7.15,-1.8,b-.13,3.35,depth-3.1,1.2,fabric);
   pad(q,dx,13.2,depth*.34,b-.13,13,5.5,1.98,fabric).rotation.x=.16;
   for(const k of [-1,1])oval(q,dx+k*b*.22,14.55,depth*.34-2.51,.39,.4,.25,ink);
  }
  for(const side of [-1,1]){
   pad(q,side*(width/2-2.1),8.32,.7,4.15,7,depth-1,1.38,fabric);
   if(armchair&&side<0)continue;
   const pillow=group(side*(width/2-9),12.39,-.12,q);
   pillow.rotation.set(.34,.17*side,.27*side);
   shadow(q,side*(width/2-9),-.71,13,7,8.85);
   clothwork.cloth(pad(pillow,0,0,0,9.5,9.3,3.9,1.88,side>0?gold:cream),side>0?2:0);
   pad(pillow,0,0,-1.91,4.9,4.9,.23,.09,side>0?cream:red).rotation.z=.785;
   pad(pillow,0,0,-2.044,2.8,2.8,.14,.05,side>0?red:gold).rotation.z=.785
  }
 }
 couch(pick(5,6,18),51,83,24,0);
 couch(-66,-6,35,21,-half,true);
 function pouf(x,z,w,d,h){
  solid(x,z,w,d);shadow(scene,x,z,w*1.62,d*1.63);
  pad(scene,x,h*.42,z,w,h*.81,d,Math.min(1,h*.27),fabric);
  pad(scene,x,h*.845,z,w+.08,h*.33,d+.08,.48,fabric);
  box(scene,x,h*.71,z,w+.08,.094,d+.08,cream)
 }
 if(!v)pouf(8,35,11,18,4.1);
 if(v===1)pouf(9.5,18,5,24,3.04);
 if(night)pouf(-29,-19,8,17,4.2);
 // Each route has two moving toys with the same transform for the visual,
 // collision circle and driver prediction. Avoid jump lips and landings.
 function motion(s,r,range,rate,phase,kind){
  const q=group(0,0,0),p=sample(s*LEN),floor=elevation(p.s);
  const under=shadow(scene,p.x,p.z,3.62*r,3.62*r,floor+.101);
  const yaw=Math.atan2(p.dx,p.dz);
  dynamic.push(q,under);register(q,r);
  if(kind==='train'||kind==='car'){
   const train=kind==='train';
   pad(q,0,.74,0,2.75,.63,1.66,.2,red);
   if(train){
    cyl(q,.34,1.44,0,.53,1.68,aqua).rotation.z=half;
    cyl(q,.86,2,0,.24,.63,ink,.15);box(q,-.78,1.56,0,.92,1.38,1.54,gold);
    box(q,-.78,2.31,0,1.26,.17,1.94,red);box(q,-.77,1.76,0,.51,.57,1.56,ink)
   }else{
    pad(q,-.26,1.34,0,1.44,.92,1.48,.21,gold);
    box(q,-.22,1.39,0,.94,.45,1.5,ink)
   }
   for(const x of [-.81,.81])for(const side of [-1,1]){
    cyl(q,x,.477,.84*side,.464,.27,ink).rotation.x=half;
    cyl(q,x,.477,1.01*side,.227,.1,cream).rotation.x=half
   }
  }else{
   const yarn=kind==='yarn';
   mesh(new T.SphereGeometry(r,20,14),yarn?red:gold,0,0,0,q);
   for(let i=0;i<(yarn?13:3);i++){
    const t=ring(q,0,0,0,r-.027,.057,yarn?accent:ink);
    t.rotation.set(i*.59,i*.91,i*.43)
   }
  }
  const roll=kind==='yarn'||kind==='ball';
  function update(t){
   const off=range*Math.sin(phase+t*rate);
   q.position.set(p.x+p.rx*off,floor+(roll?r:0)+.085,p.z+p.rz*off);
   under.position.set(q.position.x,floor+.101,q.position.z);
   q.rotation.y=yaw;if(roll)q.rotation.z=-off/r
  }
  animated.push(update);update(0)
 }
 if(!v){motion(.296,1.24,3.84,.99,.21,'yarn');motion(.582,1.4,3.06,.81,1.79,'car')}
 if(v===1){motion(.353,1.42,3.49,.87,.72,'train')}
 if(night){motion(.217,1.11,3.89,1.28,.8,'ball');motion(.889,1.33,3.41,.91,2.4,'ball')}
 // Framed panoramic print, sunset through the window, a luminous TV picture.
 function skyline(tv){
  const map=canvasTexture(1024,512,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h);
   g.addColorStop(0,night?'#18234c':tv?'#177caa':'#6ab2d8');
   g.addColorStop(.64,night?'#e3607a':tv?'#f6bd62':'#ffdc96');g.addColorStop(1,'#48264a');
   c.fillStyle=g;c.fillRect(0,0,w,h);
   c.fillStyle=night?'#fff0c8':'#ffecad';c.beginPath();c.arc(tv?728:280,145,night?63:95,0,2*pi);c.fill();
   for(let j=0;j<3;j++){
    c.fillStyle=['#9b5667','#563855','#192d43'][j];c.beginPath();c.moveTo(0,h);
    for(let x=0;x<=1024;x+=16)c.lineTo(x,246+j*53+29*Math.sin(x*.015+2*j)+34*Math.cos(.026*x-.6*j)-rand()*25);
    c.lineTo(w,h);c.fill()
   }
   if(tv){
    c.fillStyle='#182139';c.beginPath();c.moveTo(578,309);c.lineTo(702,309);c.lineTo(w,h);c.lineTo(101,h);c.fill();
    for(const x of [168,910]){
     c.beginPath();c.moveTo(642+(x-550)*.14,310);c.lineTo(x,h);c.lineWidth=11;c.strokeStyle='#ffbc54';c.stroke()
    }
    for(let i=0;i<11;i++){c.fillStyle='#ffbd2a';c.fillRect(52+i*13,63,7,23)}
    c.textAlign='left';c.font='700 126px Race, sans-serif';c.fillStyle='#ffecb1';c.fillText(pick('MINI GP','RALI','TURBO'),46,211,517);
    c.fillStyle='#f54231';c.fillRect(494,364,234,64);c.fillRect(540,323,145,54);
    c.fillStyle='#19182b';c.fillRect(554,332,119,31);
    for(const x of [479,685]){c.fillRect(x,377,60,72);c.fillStyle='#ffefcd';c.fillRect(x+22,385,31,13);c.fillStyle='#19182b'}
   }else{
    for(let j=0;j<35;j++){
     let x=j*30,y=155+rand()*210;c.fillStyle=j%2?'#244758':'#31556a';c.fillRect(x,y,34,h-y);
     c.fillStyle='#f7d992';for(let i=0;i<13;i++)if(rand()<.65)c.fillRect(x+9,y+11+i*16,9,5)
    }
   }
  });
  return new T.MeshBasicMaterial({map,toneMapped:false})
 }
 const wall=mat(pick(0xf1d8b5,0xffceb2,0x8782aa),.93),paint=mat(pick(0x30626c,0x49635b,0x303b67),.91);
 for(const k of [-1,1]){
  box(scene,0,32,k*74,174,65,1,k<0?paint:wall,false);
  box(scene,0,1.92,k*73.4,174,4,.71,cream,false);
  box(scene,k*85,32,0,2,65,149,wall,false);
  box(scene,k*83.8,1.92,0,.8,4,149,cream,false)
 }
 const win=group(83,24,4);win.rotation.y=-half;
 panel(win,0,0,0,79,40,skyline(false));
 for(const x of [-39,-13,13,39])box(win,x,0,.86,1.27,40,2,cream,false);
 for(const y of [-20,2,20])box(win,0,y,1.14,81,1.48,3,cream,false);
 for(const side of [-1,1])for(let i=0;i<8;i++)
  cyl(win,side*(32+i*2.29),1,3.4+Math.cos(i),1.46,47,fabric,1.92,9);
 const media=group(pick(0,10,-6),0,-55);
 shadow(media,0,0,89,34);pad(media,0,1.65,0,70,2,18,.61,wood);
 box(media,0,6,-7.33,68,7.4,1,bark);
 for(const x of [-34,-15,15,34])box(media,x,6,0,1.3,7.5,17,wood);
 pad(media,0,10,0,71,1.55,18,.49,wood);
 for(const side of [-1,1]){
  const x=side*24;
  for(let i=0;i<8;i++){
   const h=4.2+rand()*2.43,q=x-7+i*1.95;
   clothwork.book(box(media,q,2.65+h*.5,2,1.84,h,10,coats[(i+2)%7]),i+(side>0?3:0))
  }
  shadow(media,x,1.67,22,14,2.667);
  const speaker=group(side*41,0,0,media);
  shadow(speaker,0,0,16,17);
  pad(speaker,0,10,0,10,20,11,.96,ink);
  for(const y of [5.6,14.3]){
   cyl(speaker,0,y,5.62,3.66,.4,black,3.66,24).rotation.x=half;
   ring(speaker,0,y,5.96,3.37,.18,copper).rotation.x=0;
   oval(speaker,0,y,6.06,1.67,1.67,.74,ink);
   mesh(new T.TorusGeometry(2.72,.105,4,18),ink,0,y,5.93,speaker);
   for(const s of [-1,1])for(const k of [-1,1])
    cyl(speaker,s*3.42,y+k*3.32,5.57,.113,.17,copper,.113,6).rotation.x=half
  }
  box(media,side*17,12,-3,1,4,7,ink).rotation.z=side*.64;
 }
 for(const o of media.children)if(o.isMesh&&o.material===wood)clothwork.wood(o);
 for(const side of [-1,1])for(let i=0;i<12;i++)box(media,side*(6+i*.4),4.8,7.52,.14,.61,.09,black);
 pad(media,0,4.18,2,24,2.97,11,.57,ink);box(media,0,4.2,7.61,11,.18,.26,black);
 box(media,9,4.22,7.6,1.45,.54,.25,lamp);
 pad(media,0,28,-5,58,32,2,.87,black);
 panel(media,0,28,-3.977,56.44,30.3,skyline(true));
 panel(media,0,.012,15,65,31,cool,true).material.opacity=night?.52:.19;
 // Side tables with slim lamps, an indoor palm, gallery above the seats.
 for(const side of [-1,1]){
  const sideTable=group(61*side,0,51);
  cyl(sideTable,0,6,0,1.05,11,wood,2.21);cyl(sideTable,0,1,0,5,1.4,wood);
  cyl(sideTable,0,12,0,7.3,1,wood,7.3,24);shadow(sideTable,0,0,17,14);
  cyl(sideTable,0,13,0,2.91,.92,copper);cyl(sideTable,0,20,0,.34,14,copper);
  cyl(sideTable,0,26,0,4.74,9,lamp,6.1,24);ring(sideTable,0,21.56,0,6.08,.16,copper);
  panel(sideTable,0,.014,0,33,31,warm,true);
 }
 for(const [x,z] of [[-62,-48],[56,-44],[-73,26]]){
  const p=group(x,0,z);shadow(p,0,0,23,23);
  cyl(p,0,4,0,6,8,accent,4.68);ring(p,0,8,0,5.75,.56,cream);cyl(p,0,8,0,5.28,.35,bark);
  for(let j=0;j<15;j++){
   const a=2.4*j,r=rand()*5+2.51,y=14+rand()*9;
   const b=oval(p,r*Math.sin(a),y,r*Math.cos(a),2.51,y-6,.78,j%2?leaf:sage);
   b.rotation.set(r*.081,a,.1,'YXZ')
  }
 }
 for(let i=-1;i<=1;i++){
  const art=group(23*i,29,73);art.rotation.y=pi;
  box(art,0,0,.3,19,24,.9,wood,false);panel(art,0,0,.8,18,23,cream);
  panel(art,0,0,.9,16,21,[ink,red,aqua][i+1]);
  cyl(art,i*2,3,1,4,.15,gold,4,28).rotation.x=half;
  for(let k=0;k<3;k++)box(art,0,-6+k*1.47,1.2,13-k*3,.46,.21,white,false)
 }
 // Low coffee tables deliberately sit below the chase-camera sightline.
 // These are the solid islands around which the three splines were drawn.
 const [tx,tz,tw,td]=tables[v];
 const table=group(tx,0,tz);
 shadow(table,0,0,1.6*tw,1.7*td);
 if(night){
  circ(tx,tz,7.5);cyl(table,0,1.61,0,1.48,3.1,copper,3.72);
  cyl(table,0,3.21,0,7.5,.66,wood,7.41,38);ring(table,0,3.11,0,7.44,.12,copper)
 }else{
  solid(tx,tz,tw,td);
  pad(table,0,3.15,0,tw,.8,td,.31,wood);
  pad(table,0,.96,0,tw-.9,.46,td-.9,.19,bark);
  for(const x of [-1,1])for(const z of [-1,1])cyl(table,x*(tw/2-1.51),1.43,z*(td/2-1.42),.63,2.84,copper,.43)
 }
 for(const o of table.children)if(o.material===wood)clothwork.wood(o);
 const remote=group(pick(6,2,1.98),3.57,0,table);remote.rotation.y=pick(1.18,.26,-.34);
 shadow(remote,0,0,6.5,13,.01);
 pad(remote,0,.47,0,3.78,.88,10.81,.38,ink);
 pad(remote,0,.89,0,3.55,.26,10.5,.119,black);
 ring(remote,0,1.061,.92,.962,.17,white);cyl(remote,0,1.075,.92,.61,.168,ink);
 cyl(remote,-1.06,1.083,-4.32,.33,.169,red);
 for(let i=0;i<12;i++)cyl(remote,(i%3-1)*1.02,1.1,-3.31+Math.floor(i/3)*.85,.253,.16,i===11?gold:cream,.268,9);
 for(const x of [-1,1])pad(remote,x,1.08,3.43,.62,.23,1.94,.106,x>0?aqua:red);
 const books=group(pick(-6,-2.6,-2.82),3.57,.5,table);books.rotation.y=pick(.18,-.17,.05);
 const scale=pick(1,.55,.48);books.scale.setScalar(scale);
 shadow(books,0,0,13,15,.015);
 // Fine inlaid control markings on the handset.
 for(const s of [-1,1]){
  box(remote,s,1.201,3.01,.34,.018,.06,white);
  box(remote,s,1.201,3.01,.06,.018,.34,white);
  box(remote,s,1.201,3.88,.34,.018,.06,white)
 }
 for(let j=0;j<3;j++){
  const g=group(0,.56*j,0,books);g.rotation.y=j*.097;
  box(g,0,.26,0,8.1,.43,9.97,white);box(g,0,.51,0,8.3,.131,10.25,coats[j]);
  box(g,-4.1,.254,0,.18,.52,10.25,coats[j]);
 }
 clothwork.annual(panel(books,0,1.712,0,7.81,9.65,ink,true));
 const snacks=[];
 if(v!==1){
  const bx=night?36.9:22,bz=night?-5:6;
  const bowl=group(bx,0,bz);
  shadow(bowl,0,0,13,12);circ(bx,bz,3.79);
  clothwork.label(cyl(bowl,0,1.91,0,3.84,3.82,red,2.52,32));
  ring(bowl,0,3.78,0,3.75,.174,cream);ring(bowl,0,1.81,0,3.12,.16,cream);
  for(let i=0;i<82;i++){
   const a=i*2.39996,r=3.22*Math.sqrt(i/82);snacks.push([bx+Math.cos(a)*r,4.81-.094*r*r+rand()*.28,bz+Math.sin(a)*r,.39+rand()*.34])
  }
  for(let i=0;i<70;i++){
   const a=i*2.4,r=4.45+rand()*10,x=bx+Math.cos(a)*r,z=bz+Math.sin(a)*r;
   if(Math.abs(x)<46&&track.every(p=>(p.x-x)**2+(p.z-z)**2>(W/2+.65)**2))snacks.push([x,.24,z,.25+rand()*.25])
  }
  if(night){
   const p=sample(.679*LEN),x=p.x+p.rx*2.81,z=p.z+p.rz*2.81;
   circ(x,z,1.07);for(let i=0;i<9;i++)snacks.push([x+.61*Math.sin(i*2.4),.48+rand()*.43,z+.61*Math.cos(i*2.4),.54])
  }
  const popcorn=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),white,snacks.length*2),o=new T.Object3D(),tint=new T.Color();
  snacks.forEach(([x,y,z,r],i)=>{
   for(let k=0;k<2;k++){
    o.position.set(x+.28*r*k,y+.21*r*k,z-.12*r*k);o.scale.set(r,r*.86,r*.83);o.rotation.set(i,k,i*.38);o.updateMatrix();
    popcorn.setMatrixAt(2*i+k,o.matrix);popcorn.setColorAt(2*i+k,tint.set(k?0xffe6a4:0xf5bc5e))
   }
  });
  popcorn.castShadow=popcorn.receiveShadow=true;scene.add(popcorn)
 }else{
  // Low wood alphabet blocks mark the return around the train.
  for(const [x,z] of [[29,-5],[24,-10],[-28,9],[-26,11]]){
   if(track.some(p=>Math.hypot(p.x-x,p.z-z)<7.35))continue;
   const block=group(x,0,z);block.rotation.y=x*.15;
   pad(block,0,1.53,0,3,3,3,.22,accent);
   for(let i=0;i<4;i++){
    const a=i*half;
    clothwork.letter(panel(block,1.503*Math.sin(a),1.53,1.503*Math.cos(a),2.51,2.51,cream),Math.abs(x+i)).rotation.y=a
   }
   shadow(block,0,0,6,6);
   box(block,0,3.04,0,2.59,.08,2.59,cream);cyl(block,0,3.16,0,.726,.24,gold,1.04,6);
   solid(x,z,3,3,block.rotation.y)
  }
 }
}
