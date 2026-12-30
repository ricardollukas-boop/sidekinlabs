import {roomTextiles} from './roomTextiles.js';
import {beds,toys as toyLocations} from './roomMap.js';
// The headboard, quilt and toy village move with the course. The inset at
// the back of each lap matches the foot of the bed.
export const bedroomRoutes=[
 {name:'Volta do Ursinho',desc:'Bolinhas de praia cruzam o tapete',
  points:[[-24,23],[-6,24],[10,23],[28,24],[38,14],[39,-5],[35,-22],[26,-24],[16,-11],[3,-8],[-14,-8],[-27,-21],[-37,-17],[-40,1],[-35,16]],
  ramp:.093,ramp2:.855,cut:[.198,.398]},
 {name:'Forte de Blocos',desc:'Desvie dos piões do castelo',
  points:[[-26,22],[-11,24],[1,13],[12,16],[25,25],[38,20],[40,7],[29,-3],[33,-16],[24,-24],[8,-24],[-4,-12],[-16,-6],[-33,-6],[-41,5],[-37,15]],
  ramp:.199,ramp2:.792,cut:[.516,.707]},
 {name:'Órbita de Pijama',desc:'Robôs e discos voadores sob as estrelas',
  points:[[-24,24],[-5,23],[12,26],[28,20],[40,11],[37,-3],[23,-8],[8,5],[-4,-2],[-12,-20],[-24,-25],[-37,-19],[-41,-7],[-34,2],[-35,15]],
  ramp:.234,ramp2:.604,cut:[.727,.874]}
];

export function bedroom(e){
 const clothwork=roomTextiles(e);
 const {T,scene,mat,mesh,box,cyl,group,canvasTexture,rnd,bevelBox,solid,circ,register,config,track,sample,LEN,W,animated,dynamic,sun,ambient,fill}=e;
 const v=config.variant||0,pick=(...a)=>a[v],PI=Math.PI,TAU=PI*2;
 const navy=mat(0x1f304f),oak=mat(0xae6541),cream=mat(0xffefcd),snow=mat(0xfffaf2),
  candy=mat(0xeb4256,.39),sea=mat(0x21bbaa,.39),blue=mat(0x3d77d0,.44),gold=mat(0xffbd32,.38),
  lilac=mat(0xa577ee),ink=mat(0x151825),caramel=mat(0xc37b3e),honey=mat(0xf8b865),
  accent=pick(sea,candy,lilac),toys=[candy,blue,sea,gold,lilac];
 const light=new T.MeshBasicMaterial({color:0xffeb9e,toneMapped:false});
 const texture=(map,roughness=.87)=>new T.MeshStandardMaterial({map,roughness,envMapIntensity:.28});
 const glow=map=>new T.MeshBasicMaterial({map,toneMapped:false});
 const disk=(r,m,x,y,z,parent=scene)=>{let obj=mesh(new T.CircleGeometry(r,44),m,x,y,z,parent,false);obj.rotation.x=-PI/2;return obj};
 const plane=(w,h,m,x,y,z,parent=scene)=>mesh(new T.PlaneGeometry(w,h),m,x,y,z,parent,false);
 const sphere=(w,h,d,m,x,y,z,g=scene)=>{
  const obj=mesh(new T.SphereGeometry(1,w>2?18:13,w>2?10:8),m,x,y,z,g);obj.scale.set(w,h,d);return obj
 };
 const round=(a,b,h,m,x,y,z,g=scene)=>cyl(a,b,h,m,x,y,z,g,20);
 const ring=(r,d,m,x,y,z,g)=>mesh(new T.TorusGeometry(r,d,6,24),m,x,y,z,g);
 const panel=(w,h,d,m,x,y,z,g)=>box(w,h,d,m,x,y,z,g,false);
 const cast=parent=>parent.traverse(o=>{if(o.isMesh)o.castShadow=false});
 const ramp=(c,x,y,r,color)=>{
  const a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,color);a.addColorStop(1,color.slice(0,7)+'00');
  c.fillStyle=a;c.fillRect(x-r,y-r,2*r,2*r)
 };
 const shadow=new T.MeshBasicMaterial({transparent:true,depthWrite:false,
  map:canvasTexture(96,96,c=>ramp(c,48,48,48,'#1e122ada'))});
 function ground(x,z,w,d=w,h=.021){
  const obj=plane(w,d,shadow,x,h,z);obj.rotation.x=-PI/2;return obj
 }
 function star(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();
  for(let j=0;j<10;j++){
   let angle=j*PI/5,rad=j%2?r*.47:r;
   const a=x+Math.sin(angle)*rad,b=y-Math.cos(angle)*rad;
   j?c.lineTo(a,b):c.moveTo(a,b)
  }
  c.closePath();c.fill()
 }
 function circle(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
 }
 // Leave a clear corridor through both the main road and the shortcut.
 function free(x,z){
  let min=1e6;for(const p of track)min=Math.min(min,(x-p.x)**2+(z-p.z)**2);
  return Math.sqrt(min)-W/2
 }
 if(sun){
  sun.color.set(pick(0xffe7be,0xffbb83,0xb5d6ff));sun.intensity=pick(3.16,2.88,2.19);
  sun.position.set(-47,65,22);ambient.color.set(pick(0xe3efff,0xeae0fe,0xc7cdff));ambient.intensity=1.59;
  ambient.groundColor.set(0x8e6c79);fill.color.set(pick(0xcfe0ff,0xc9d9ff,0xffad7c));fill.intensity=1.19
 }
 // Wide maple planks beneath a circular, woven nursery rug.
 const planks=canvasTexture(1024,512,(c,w,h)=>{
  const shades=['#af7751','#bf8963','#c9956b','#c88c62','#c49068'];
  for(let row=0;row<10;row++){
   const y=row*h/10;c.fillStyle=shades[row%5];c.fillRect(0,y,w,h/10+1);
   c.fillStyle='#704530a6';c.fillRect(0,y,w,1.5);c.fillRect((row*347)%w,y,1,h/10);
   c.fillStyle='#ffe9b459';c.fillRect(0,y+1.5,w,1);
   clothwork.board(c,0,y,w,h/10)
  }
  for(let k=0;k<1900;k++){
   let y=rnd()*h,x=rnd()*w-320;c.strokeStyle=k%2?'#582e1f16':'#ffefd116';c.lineWidth=.4+rnd()*1.2;
   c.beginPath();c.moveTo(x,y);for(let n=0;n<14;n++)c.lineTo(x+n*31,y+Math.sin(k+n*.6)*1.9);
   c.stroke()
  }
 });
 planks.wrapS=planks.wrapT=T.RepeatWrapping;planks.repeat.set(3,4);
 plane(182,162,texture(planks),0,-.027,7).rotation.x=-PI/2;
 const rug=canvasTexture(1024,1024,(c,w,h)=>{
  const base=pick('#39838d','#b45648','#423d8a'),rim=pick('#256273','#813547','#2d2a68');
  circle(c,512,512,520,rim);
  for(const [r,color] of [[497,'#ffdc94'],[480,base],[461,rim],[445,base],[287,rim],[270,base]])circle(c,512,512,r,color);
  for(let k=0;k<108;k++){
   const a=k*TAU/108,cs=Math.cos(a),sn=Math.sin(a);
   circle(c,512+cs*452,512+sn*452,4,'#ffefcb');
   if(!(k%3))star(c,512+cs*401,512+sn*401,26,k%2?'#ffd273':'#ffebc2')
  }
  for(let k=0;k<5;k++)star(c,512+177*Math.cos(TAU*k/5),512+177*Math.sin(TAU*k/5),59,'#ffffff36');
  clothwork.weave(c,w,h,null,0);
  for(const r of [295,432,467,490,505]){
   c.setLineDash([4,3]);c.lineWidth=2;c.strokeStyle=r===467?'#21153975':'#fff3c99c';
   c.beginPath();c.arc(512,512,r,0,TAU);c.stroke()
  }
  for(let k=0;k<54000;k++){
   const x=rnd()*w,y=rnd()*h;c.fillStyle=k%2?'#ffffff21':'#11102527';c.fillRect(x,y,rnd()*2,1+rnd()*5)
  }
 });
 const rugMat=texture(rug,1);rugMat.bumpMap=rug;rugMat.bumpScale=.08;
 const carpet=disk(28,rugMat,pick(-4,4,0),.003,5);carpet.scale.x=1.49;
 // Stars printed on the wallpaper double as night lights on the last course.
 const wallpaper=canvasTexture(1024,384,(c,w,h)=>{
  const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,pick('#35527d','#7a4167','#101238'));
  sky.addColorStop(1,pick('#95bec4','#e6aaa2','#384885'));c.fillStyle=sky;c.fillRect(0,0,w,h);
  for(let k=0;k<420;k++)circle(c,rnd()*w,rnd()*h,rnd()*1.5,'#ffecca88');
  for(let k=0;k<80;k++){
   const x=rnd()*w,y=rnd()*h,r=4+9*rnd();
   ramp(c,x,y,r*2.3,v===2?'#ffc35684':'#ffb8774d');
   star(c,x,y,r,k%3?'#ffdc82':'#fff9d9')
  }
 });
 const wall=new T.MeshStandardMaterial({map:wallpaper,emissiveMap:wallpaper,emissive:0xffffff,emissiveIntensity:v===2?.54:.3,roughness:1});
 for(let j=0;j<4;j++){
  const room=group([0,87,0,-82][j],0,[-68,8,84,8][j]);room.rotation.y=-j*PI/2;
  const span=j%2?152:176;
  plane(span,64,wall,0,32,0,room);
  panel(span,8,1,navy,0,4,0,room);
  for(let k=0;k<span;k+=5)panel(.55,7.9,.62,blue,k-span/2,4,.62,room);
  panel(span,.8,1.6,cream,0,8.3,.3,room);panel(span,1.55,2,cream,0,.75,.37,room)
 }
 // The lamp casts a warm bloom onto the nearby wall and dresser. Both
 // use transparent sprites so the room needs no extra per-pixel lights.
 const bloom=new T.MeshBasicMaterial({map:canvasTexture(128,128,c=>ramp(c,64,64,64,'#ff9b4199')),
   transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 const bedX=beds[v],tableX=bedX+(v===2?-26:26);
 const bed=group(bedX,0,-40);
 solid(bedX,-40,27,39);ground(bedX,-40,42,56);
 for(const x of [-11,11])for(const z of [-17,17])round(1.13,.9,3.6,oak,x,1.8,z,bed);
 bevelBox(27,2,39,oak,0,3,0,bed);
 bevelBox(26.5,3.5,38,cream,0,5.6,0,bed);
 bevelBox(28,14,1.2,oak,0,9,-19.8,bed);
 for(const x of [-13,13]){
  round(.91,1,17,oak,x,8.5,-19.8,bed);sphere(1.25,1.25,1.25,gold,x,17.25,-19.8,bed)
 }
 const textile=canvasTexture(512,512,(c,w,h)=>{
  c.fillStyle=pick('#2e8fbc','#b43647','#4b3f9c');c.fillRect(0,0,w,h);
  for(let k=0;k<9;k++)for(let j=0;j<9;j++){
   const x=54*k+(j%2?41:14),y=60*j+14;
   star(c,x,y,14,k%3?'#ffe5a1':'#f5f5ff');
   circle(c,x-16,y+23,4,'#a6def9')
  }
  // Raised diamonds on the duvet with alternating shades of batting.
  for(let a=-1;a<6;a++)for(let b=-1;b<11;b++){
   const px=108*a+(b%2)*54,py=60*b+16;
   c.beginPath();c.moveTo(px-54,py);c.lineTo(px,py-60);c.lineTo(px+54,py);c.lineTo(px,py+60);c.closePath();
   const sheen=c.createRadialGradient(px,py,3,px,py,57);
   sheen.addColorStop(0,'#fffae823');sheen.addColorStop(.72,'#151c3305');sheen.addColorStop(1,'#10163254');
   c.fillStyle=sheen;c.fill();
   c.setLineDash([3,3]);c.lineWidth=1.2;c.strokeStyle='#fff5d5a3';c.stroke()
  }
  c.setLineDash([]);clothwork.weave(c,w,h,'#ffc677',8)
 });
 const cloth=texture(textile);cloth.bumpMap=textile;cloth.bumpScale=.035;
 box(27.8,2.1,28,cloth,0,7.65,5.65,bed);
 for(const x of [-13.62,13.62])box(.47,3.9,27.9,cloth,x,5.04,5.65,bed);
 for(const z of [-8,17])bevelBox(27.9,.3,1.9,accent,0,8.8,z,bed);
 box(27.88,.44,.23,accent,0,7,19.68,bed);
 for(const x of [-6,6]){
  clothwork.cloth(sphere(6.2,1.69,5.1,snow,x,8.4,-13,bed)).rotation.y=.07*x;
  plane(13,12,shadow,x,7.39,-13,bed).rotation.x=-PI/2
 }
 for(const o of bed.children)if(o.material===oak)clothwork.wood(o);
 ground(bedX-3,-44,7,5,8.72);
 const table=group(tableX,0,-46);
 ground(tableX,-46,28,24);solid(tableX,-46,16,14);
 bevelBox(16,12,14,oak,0,6,0,table);
 bevelBox(17,.75,15,cream,0,12.34,0,table);
 for(const y of [3.3,8.9]){
  clothwork.cloth(bevelBox(15,5,1,accent,0,y,7,table),1);
  round(.98,.98,.14,navy,0,y,7.58,table).rotation.x=PI/2;
  round(.66,.66,1,gold,0,y,8,table).rotation.x=PI/2
 }
 clothwork.wood(table.children[0]);
 round(3,3.75,.68,gold,0,13,0,table);sphere(2.5,2.8,2.5,accent,0,15.4,0,table);
 round(.42,.42,7,gold,0,18.7,0,table);
 round(3.17,5.41,6.3,light,0,22.45,0,table);
 for(const [h,r] of [[19.38,5.41],[25.53,3.28]])round(r,r,.38,gold,0,h,0,table);
 round(.06,.06,3,oak,3,18.3,1,table);sphere(.44,.52,.44,gold,3,16.7,1,table);
 plane(30,30,bloom,0,22,3,table);disk(7,bloom,0,12.78,0,table);
 plane(52,52,bloom,tableX,20,-66);
 // Backlit framed window facing a layered skyline.
 const view=canvasTexture(768,448,(c,w,h)=>{
  const sky=c.createLinearGradient(0,0,0,h);
  sky.addColorStop(0,pick('#6fb8f2','#994783','#171646'));sky.addColorStop(.72,pick('#fff0c7','#ffbd67','#7774bb'));sky.addColorStop(1,'#ffe2b9');
  c.fillStyle=sky;c.fillRect(0,0,w,h);
  if(v===2)for(let n=0;n<88;n++)circle(c,rnd()*w,rnd()*300,2,'#fff6be');
  ramp(c,570,121,152,'#fff2aebd');circle(c,570,121,53,'#fff8ce');
  for(let k=0;k<3;k++)for(let n=0;n<26;n++){
   const y=258+k*48+75*rnd()-Math.sin(n)*30;
   c.fillStyle=['#9696ae','#646d91','#3b4472'][k];c.fillRect(n*32,y,33,450-y);
   for(let j=0;j<12;j++)if(rnd()>.38){c.fillStyle='#ffe3a8';c.fillRect(n*32+5+j%3*9,y+7+14*Math.floor(j/3),5,8)}
  }
 });
 const windowG=group(-80,0,6);windowG.rotation.y=PI/2;
 plane(66,37,glow(view),0,25,1,windowG);
 for(const x of [-33,-11,11,33])panel(1.3,38,1.8,cream,x,25,1.3,windowG);
 for(const y of [7,23,43])panel(67,1.4,2.5,cream,0,y,1.5,windowG);
 panel(71,1.6,5,cream,0,6,3,windowG);
 for(let k=0;k<6;k++)for(const side of [-1,1]){
  round(.88,1.33,44,accent,(27+k*1.88)*side,23,4+(k%2)*1.3,windowG);
 }
 cast(windowG);
 // Cloth bear with inset muzzle, sewn paw pads and a contrasting bow.
 function bear(x,y,z,size,rotation){
  const g=group(x,y,z);g.rotation.y=rotation;g.scale.setScalar(size);
  const plush=(rx,ry,rz,m,x,y,z)=>{
   const o=sphere(rx,ry,rz,m,x,y,z,g);
   return m===caramel?clothwork.cloth(o,2):m===cream?clothwork.cloth(o):o
  };
  plush(1.66,1.87,1.4,caramel,0,1.94,0);
  plush(1.24,1.31,.33,honey,0,1.75,1.06);
  plush(2.05,1.8,1.62,caramel,0,4.37,0);
  for(const sign of [-1,1]){
   plush(.85,.87,.56,caramel,1.54*sign,5.62,0);plush(.53,.54,.31,honey,1.54*sign,5.62,.36);
   plush(.2,.22,.18,ink,.76*sign,4.58,1.5);plush(.058,.058,.052,snow,.76*sign-.04,4.64,1.67);
   plush(.7,1.17,.67,caramel,1.52*sign,2.05,.34).rotation.z=.43*sign;
   plush(.87,.94,.85,caramel,1.16*sign,.89,1.14);plush(.56,.56,.25,honey,1.16*sign,.85,1.84);
   for(let k=-1;k<=1;k++)mesh(new T.SphereGeometry(.123,6,4),honey,1.16*sign+k*.261,1.42-.09*Math.abs(k),1.81,g);
   plush(.59,.36,.29,candy,.46*sign,3.11,1.36).rotation.z=.27*sign
  }
  plush(.27,.3,.28,gold,0,3.12,1.59);plush(.85,.61,.42,cream,0,3.99,1.56);
  plush(.33,.21,.18,ink,0,4.14,1.94);
  const smile=mesh(new T.TorusGeometry(.22,.034,5,10,PI),ink,0,3.96,1.962,g);smile.rotation.z=PI;
  return g
 }
 bear(bedX-3,8.65,-44,1.33,.21);
 // Bright wooden castle with crenellated towers and pennants.
 function castle(x,z,size,angle){
  const g=group(x,0,z);g.rotation.y=angle;g.scale.setScalar(size);
  for(const s of [-1,1]){
   const x=s*3.25;
   round(1.62,1.62,4.8,cream,x,2.4,0,g);
   round(1.83,1.83,.62,gold,x,4.68,0,g);
   round(.02,1.91,2.67,blue,x,6.28,0,g);
   round(.061,.061,1.37,oak,x,7.97,0,g);
   box(1.19,.67,.11,candy,x+.59,8.34,0,g);
   for(const side of [-1,1])box(.49,1.12,.16,navy,x,3.08,side*1.57,g);
   box(1.32,3.16,2.55,candy,s*1.78,1.58,0,g)
  }
  box(4.58,1.35,2.56,gold,0,3.18,0,g);
  for(let j=-1;j<=1;j++)box(.84,.73,2.55,cream,j*1.52,4.13,0,g);
  return g
 }
 function rocket(x,z,size,angle){
  const g=group(x,0,z);g.rotation.y=angle;g.scale.setScalar(size);
  round(1.58,1.27,4.8,snow,0,3.9,0,g);
  round(.06,1.62,3.1,candy,0,7.85,0,g);
  for(const y of [2,6.3])round(y===2?1.35:1.67,1.45,.46,sea,0,y,0,g);
  round(1,1.3,1.15,navy,0,1.26,0,g);
  for(let j=0;j<4;j++){
   const fin=group(0,0,0,g);fin.rotation.y=j*PI/2;
   box(.52,3.54,1.38,candy,0,1.88,1.58,fin).rotation.x=-.38;
   ring(.65,.18,gold,0,4.52,1.47,fin);sphere(.6,.6,.19,navy,0,4.52,1.46,fin)
  }
  return g
 }
 ground(60,21,32,30);
 const featured=v===0?bear(60,0,21,2.57,-PI/2):v===1?castle(60,21,1.88,-PI/2):rocket(60,21,1.76,-PI/2);
 cast(featured);
 const landmarks=toyLocations[v];
 const [lx,lz,scale]=landmarks;
 if(v===0){bear(lx,0,lz,scale,.35);circ(lx,lz,2.28)}
 if(v===1){castle(lx,lz,scale,.24);solid(lx,lz,9.76*scale,3.41*scale,.24)}
 if(v===2){rocket(lx,lz,scale,.45);circ(lx,lz,1.95)}
 ground(lx,lz,10,8);
 // Bookshelves and a little painted train along the far wall.
 for(const side of [-1,1]){
  const g=group(side===1?74:-68,0,-31);g.rotation.y=side===1?-PI/2:PI/2;
  for(const y of [1,10,19,28])panel(42,1.5,12,cream,0,y,0,g);
  for(const x of [-20,0,20])clothwork.wood(panel(1.25,29,12,oak,x,14,0,g));
  for(let row=0;row<3;row++)for(let col=0;col<2;col++){
   if((col+row)%2){
    panel(16.5,6.1,11,toys[(col+row*2)%5],col*20-10,4.9+row*9,0,g);
    panel(5,1.5,.25,cream,col*20-10,5.8+row*9,5.56,g)
   }else for(let k=0;k<8;k++){
    let x=col*20-18+k*2.27,h=4.6+rnd()*2.6;
    clothwork.book(panel(2.1,h,8.5,toys[(k+row)%5],x,1.83+row*9+h/2,1,g),k+row*3)
   }
  }
 }
 const rainbow=group(83,8.46,24);rainbow.rotation.y=-PI/2;
 for(let j=0;j<5;j++)mesh(new T.TorusGeometry(12+2*j,1.04,7,36,PI),[lilac,blue,sea,gold,candy][j],0,0,0,rainbow,false);
 for(const side of [-1,1])for(let j=-1;j<=1;j++)
  sphere(4,4.5-Math.abs(j)*2,1.9,snow,side*16+j*4.2,1.9,1,rainbow);
 cast(rainbow);
 const train=group(12,0,51);train.rotation.y=-.2;
 for(let n=0;n<7;n++){
  const x=n*8.4-24;
  panel(8,.88,5,navy,x,1.46,0,train);
  panel(7.6,2.55,4.74,toys[n%5],x,3.13,0,train);
  if(n===0){
   panel(3,3.11,4.75,blue,x+2,5.8,0,train);
   panel(4,1,5.7,gold,x+2,7.8,0,train);
   round(1,.71,2,navy,x-2,5.14,0,train)
  }else{
   for(let j=-1;j<=1;j++)panel(1.55,1.3,4.84,cream,x+2.2*j,3.22,0,train)
  }
  for(const side of [-1,1]){
   const plaque=clothwork.letter(plane(1.72,1.87,cream,x,3.17,2.447*side,train),n,true);
   if(side<0)plaque.rotation.y=PI
  }
  for(let j of [-2.11,2.11]){
   round(1.19,1.19,5.6,candy,x+j,1.2,0,train).rotation.x=PI/2;
   round(.53,.53,5.71,gold,x+j,1.2,0,train).rotation.x=PI/2
  }
 }
 ground(12,51,74,14).rotation.z=-.2;
 // Snap-together bricks and toy drums clear of both roads.
 let placed=[];
 for(let j=0;j<460&&placed.length<33;j++){
  const x=rnd()*94-47,z=rnd()*64-32,margin=free(x,z);
  if(margin<2.6||Math.hypot(lx-x,lz-z)<7||Math.abs(x-bedX)<17&&z< -17||placed.some(p=>Math.hypot(p.x-x,p.z-z)<4.7))continue;
  const g=group(x,0,z),yaw=rnd()*PI;
  g.rotation.y=yaw;
  const tall=margin>4&&placed.length%4===1,small=placed.length%3===0;
  if(placed.length%5===2){
   const r=1.31;
   clothwork.label(round(r,r,1.54,accent,0,.83,0,g));
   round(r-.06,r-.06,.13,cream,0,1.65,0,g);
   for(const y of [.22,1.53])round(r+.09,r+.09,.19,gold,0,y,0,g);
   for(let j=0;j<8;j++){
    const peg=group(0,0,0,g);peg.rotation.y=j*PI/4;
    box(.13,1.42,.12,cream,0,.86,r,peg).rotation.z=j%2?.55:-.55
   }
   ground(x,z,4.8);circ(x,z,r+.06);placed.push({x,z});continue
  }
  const w=small?1.64:3.26;
  for(let layer=0;layer<=(tall?1:0);layer++){
   const m=toys[(placed.length+layer+v)%5],y=layer*1.32;
   bevelBox(w,1.32,1.64,m,0,y+.68,0,g);
   for(const side of [-1,1]){
    const badge=clothwork.letter(plane(.89,.89,cream,0,y+.68,.826*side,g),placed.length+layer);
    if(side<0)badge.rotation.y=PI
   }
   for(let s=0;s<(small?1:2);s++)round(.46,.46,.29,m,(small?0:1.64*s-.82),y+1.46,0,g)
  }
  solid(x,z,w,1.64,yaw);placed.push({x,z});ground(x,z,w+2.48,3.97).rotation.z=yaw
 }
 // Each toy occupies at most a single lane. It has a physical body, and
 // the drivers query the same position as the player's collision checks.
 function moving(part,kind,phase){
  const p=sample(part*LEN),g=group(0,0,0),shadow=ground(0,0,3.7,3.7,.093);
  const beach=kind===0,spinner=kind===1,robot=kind===2;
  const r=beach?1.16:spinner?1.08:robot?.97:1.12;
  if(beach){
   for(let j=0;j<8;j++)mesh(new T.SphereGeometry(r,5,11,j*PI/4,PI/4+.001),j%2?cream:toys[j/2],0,0,0,g);
   round(.27,.27,2.31,candy,0,0,0,g)
  }else if(spinner){
   round(r,.07,1.24,candy,0,-.59,0,g);round(.4,r,.46,gold,0,.23,0,g);
   round(.2,.2,.69,sea,0,.68,0,g);
   for(let n=0;n<5;n++){
    let a=n*TAU/5;sphere(.13,.11,.13,navy,Math.sin(a)*.67,.28,Math.cos(a)*.67,g)
   }
  }else if(robot){
   bevelBox(1.4,1.15,1,gold,0,-.06,0,g);bevelBox(1.85,1.12,1.21,sea,0,1.07,0,g);
   for(let n of [-1,1]){
    box(1.56,.56,.08,navy,0,1.1,n*.62,g);
    for(let side of [-1,1])sphere(.17,.17,.12,snow,side*.38,1.13,n*.68,g);
    round(.43,.43,.3,navy,n*.59,-.63,0,g).rotation.z=PI/2
   }
   round(.074,.074,.49,navy,0,1.82,0,g);sphere(.23,.23,.23,candy,0,2.1,0,g)
  }else{
   sphere(.69,.79,.69,sea,0,.18,0,g);round(.71,1.25,.33,lilac,0,.13,0,g);
   round(1.25,.64,.29,navy,0,-.16,0,g);round(.45,.43,.4,sea,0,-.41,0,g);
   for(let j=0;j<8;j++)sphere(.14,.14,.14,gold,1.15*Math.sin(j*PI/4),.02,1.15*Math.cos(j*PI/4),g)
  }
  dynamic.push(g,shadow);register(g,r);
  const heading=Math.atan2(p.dx,p.dz);
  function update(t){
   const angle=t*(.86+v*.14)+phase,offset=Math.sin(angle)*3.73;
   const h=beach?r:spinner?1.19:robot?1.06:1.12+.25*Math.sin(t*4);
   g.position.set(p.x+p.rx*offset,h+.078,p.z+p.rz*offset);
   g.rotation.set(spinner?.2:0,heading+(beach?0:robot?PI*.5:t*7),beach?-offset/r:robot?.07*Math.sin(9*t):spinner?.12:.06,'YXZ');
   shadow.position.set(g.position.x,.093,g.position.z)
  }
  animated.push(update);update(0)
 }
 moving(pick(.575,.365,.114),v,1.81);
 moving(pick(.699,.464,.432),v===2?3:v,.53)

}
