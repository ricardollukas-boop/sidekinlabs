import {kitchenFinish,garageFinish} from './benchFinish.js';
import {gardenFence} from './gardenFence.js';
import {gardenFinish} from './gardenFinish.js';
import {climbs} from './heights.js';
import {furnish} from './furnish.js';
import {skyways} from './skyways.js';
import {tours} from './houseRoutes.js';
import {crossRooms} from './crossRooms.js';
import {crossings} from './crossings.js';
import {tunnels} from './tunnels.js';
import {living,livingRoutes} from './living.js';
import {bedroom,bedroomRoutes} from './bedroom.js';
import {bathroom,bathroomRoutes} from './bathroom.js';
// Original track layouts and miniature-scale environments.
export const TRACKS={
 heights:{label:'Alturas',...climbs[0],accent:'#ff9951',road:'#32465a',palette:0xe2d6bc,fall:false},
 house:{label:'Casa',...tours[0],accent:'#c4ed55',road:'#394452',palette:0xd4dce2,fall:false},
 living:{label:'Sala',name:'Copa da Sala',...livingRoutes[0],accent:'#ffae48',road:'#865431',palette:0xe5c5a6,fall:false},
 bedroom:{label:'Quarto',name:'Copa do Quarto',...bedroomRoutes[0],accent:'#ff83cb',road:'#463660',palette:0xb1b6e2,fall:false},
 bathroom:{label:'Banheiro',name:'Copa do Banheiro',...bathroomRoutes[0],accent:'#57dfff',road:'#28637c',palette:0xc8eff3,fall:true},
 desk:{label:'Escrivaninha',name:'Circuito da escrivaninha',desc:'Ventilador, lápis e café',accent:'#cbdc62',points:[[-23,22],[-7,25],[8,21],[23,24],[37,18],[52,18],[67,25],[89,24],[104,17],[108,4],[100,-6],[86,-9],[74,-20],[61,-24],[47,-19],[31,-15],[17,-24],[3,-22],[-17,-24],[-35,-13],[-38,5],[-31,17]],road:'#3c464b',ramp:0.06,rampHeight:2.05,palette:0xb9cad0,fall:true},
 kitchen:{label:'Cozinha',name:'Grande cozinha',desc:'Frutas rolando e água no balcão',accent:'#ffb05b',points:[[-26,22],[-10,24],[0,14],[11,16],[25,24],[38,18],[49,6],[62,7],[76,21],[93,24],[106,14],[106,-5],[95,-21],[78,-23],[62,-15],[43,-21],[26,-12],[15,-23],[-4,-25],[-22,-20],[-38,-8],[-38,7],[-32,17]],road:'#b09b7f',ramp:0.205,rampHeight:1.25,palette:0xd2dfdc,fall:true},
 garage:{label:'Garagem',name:'Oficina dos gigantes',desc:'Pneus, óleo e peças soltas',accent:'#f8ca57',points:[[-26,23],[-6,25],[13,25],[33,18],[49,20],[63,12],[78,17],[95,18],[107,7],[104,-11],[90,-22],[77,-16],[66,-6],[51,-10],[33,-16],[17,-24],[4,-20],[-4,-9],[-16,-13],[-29,-22],[-39,-11],[-38,6],[-33,17]],road:'#303840',ramp:0.055,rampHeight:2.8,palette:0xabb5bf,fall:false},
 garden:{label:'Jardim',name:'Trilha do jardim',desc:'Lama, pedras e aspersores',accent:'#aad37f',points:[[-25,23],[-7,23],[6,15],[20,22],[35,15],[49,16],[66,25],[81,20],[88,9],[103,3],[108,-10],[98,-22],[77,-24],[61,-13],[48,-5],[32,-17],[14,-24],[-4,-23],[-19,-15],[-32,-20],[-40,-8],[-34,6],[-35,15]],road:'#85664b',ramp:0.225,rampHeight:1.45,palette:0xbad9e2,fall:false}
};
export const roomRoutes={living:livingRoutes,bedroom:bedroomRoutes,bathroom:bathroomRoutes};
const rooms={living,bedroom,bathroom};
export function buildEnvironment(e){
 if(e.trackKey==='heights'){furnish(e);skyways(e);return}
 if(e.trackKey==='house'){crossRooms(e);crossings(e);tunnels(e);return}
 if(rooms[e.trackKey])return rooms[e.trackKey](e);
 const {T,V,scene,mat,mesh,box,cyl,ball,pebble=ball,group,canvasTexture,rnd,materials,bevelBox,circ,solid,register,trackKey,config,track,sample,LEN,W,animated,dynamic,slippery,windZones}=e;
 const variant=config.variant===1?1:config.variant===2?2:0;
 const choose=(a,b,c)=>[a,b,c][variant];
 const M=mat, white=materials.white,black=materials.black,steel=M(0x9aa9ae,.31,.65),metal=M(0x444f53,.37,.48);
 function plane(w,d,m,x,y,z,rot=0,parent=scene){const o=mesh(new T.PlaneGeometry(w,d),m,x,y,z,parent,false);o.rotation.x=-Math.PI/2;o.rotation.z=rot;return o}
 function stoneTex(base,paints,w=768,h=768){return canvasTexture(w,h,(c,w,h)=>{c.fillStyle=base;c.fillRect(0,0,w,h);for(let i=0;i<65000;i++){c.fillStyle=paints[i%paints.length];c.fillRect(rnd()*w,rnd()*h,.6+rnd()*2.6,.6+rnd()*2.2)}for(let i=0;i<180;i++){c.strokeStyle=paints[i%paints.length];c.lineWidth=.5+rnd()*1.9;let x=rnd()*w,y=rnd()*h;c.beginPath();c.moveTo(x,y);c.lineTo(x+8+rnd()*35,y-5+rnd()*10);c.stroke()}})}
 function tiledTex(base,line,tiles=6){return canvasTexture(1024,1024,(c,w,h)=>{c.fillStyle=line;c.fillRect(0,0,w,h);for(let i=0;i<tiles;i++)for(let j=0;j<tiles;j++){let sz=w/tiles;let g=c.createLinearGradient(i*sz,j*sz,(i+1)*sz,(j+1)*sz);g.addColorStop(0,base[0]);g.addColorStop(1,base[(i+j)%2+1]);c.fillStyle=g;c.fillRect(i*sz+2,j*sz+2,sz-4,sz-4);for(let k=0;k<450;k++){c.fillStyle=k%2?'#ffffff10':'#38444c08';c.fillRect(i*sz+rnd()*sz,j*sz+rnd()*sz,1+rnd()*2,1)}}})}
 function textured(tex,rough=.8,bump=.075){return new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:bump,roughness:rough,envMapIntensity:.45})}
 function roomWall(w,d,h,color,x,z){box(w,h,d,M(color,.86),x,h/2-18,z,scene,false)}
 function tube(points,r,mt,parent=scene){return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),32,r,9,false),mt,0,0,0,parent)}
 function torus(r,th,m,x,y,z,parent=scene,rx=0,ry=0){let o=mesh(new T.TorusGeometry(r,th,10,32),m,x,y,z,parent);o.rotation.set(rx,ry,0);return o}
 function decal(w,h,fn,parent,x,y,z,rotX=0){let tex=canvasTexture(512,256,fn),o=mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tex,roughness:.62,side:T.DoubleSide}),x,y,z,parent,false);o.rotation.x=rotX;return o}
 function emptyFor(x,z,r=1){return track.every(a=>Math.hypot(a.x-x,a.z-z)>W/2+r+1.3)}
 function safeCirc(x,z,r){if(emptyFor(x,z,r)){circ(x,z,r);return true}return false}
 function safeRect(x,z,w,d,rot=0){let ca=Math.cos(rot),sa=Math.sin(rot);if(track.some(a=>{let dx=a.x-x,dz=a.z-z;return Math.abs(dx*ca-dz*sa)<w*.5+W/2+1.05&&Math.abs(dx*sa+dz*ca)<d*.5+W/2+1.05}))return false;solid(x,z,w,d,rot);return true}
 function puddleAt(part,off,r,clr,slip=.85){let p=sample(LEN*part),x=p.x+p.rx*off,z=p.z+p.rz*off,texture=canvasTexture(256,256,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#ffffffd6';c.beginPath();for(let k=0;k<72;k++){let a=k*Math.PI/36,rr=98+6*Math.sin(a*5)+7*Math.sin(a*3+.7)+4*Math.cos(a*9);let x=w/2+Math.cos(a)*rr,y=h/2+Math.sin(a)*rr*.86;k?c.lineTo(x,y):c.moveTo(x,y)}c.closePath();c.fill();c.strokeStyle='#ffffffbd';c.lineWidth=3;c.stroke()});let o=plane(r*2.5,r*2.25,new T.MeshPhysicalMaterial({map:texture,color:clr,roughness:.13,transparent:true,opacity:.78,metalness:.25,clearcoat:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),x,elevationAt(p.s)+.095,z,.4);slippery.push({x,z,r,slip});return o}
 function elevationAt(s){if(typeof e.elevation==='function')return e.elevation(s);let d=Math.abs((s-config.ramp*LEN+LEN/2+LEN)%LEN-LEN/2);return d<8.5?config.rampHeight*(1-d/8.5):0}
 function movingOnTrack(part,amp,r,make,phase=0,rate=.82){
   const o=make(),p=sample(LEN*part),floor=elevationAt(p.s);
   const shadow=plane(r*3.4,r*3.4,shade,p.x,floor+.094,p.z);
   const slope=Math.atan2(elevationAt(p.s+.15)-elevationAt(p.s-.15),.3);
   shadow.rotation.set(-Math.PI*.5-slope,Math.atan2(p.dx,p.dz),0,'YXZ');
   shadow.renderOrder=1;dynamic.push(o,shadow);register(o,r);
   function update(t){
     const off=Math.sin(t*rate+phase)*amp;
     o.position.set(p.x+p.rx*off,floor+r*.93,p.z+p.rz*off);
     shadow.position.set(o.position.x,floor+.094,o.position.z);
     o.rotation.set(off*.7,Math.atan2(p.dx,p.dz),off*.51)
   }
   animated.push(update);update(0);return o
 }
 function hazard(part,lane,r,make){let p=sample(LEN*part),x=p.x+p.rx*lane,z=p.z+p.rz*lane;let g=make(x,z);g.position.y+=elevationAt(p.s);register(g,r);return g}
 // Small repeated props share geometry and draw calls, with independent orientation and color.
 function field(geo,material,items,cast=false){
   if(!items.length)return;
   const batch=new T.InstancedMesh(geo,material,items.length),pose=new T.Object3D(),tint=new T.Color();
   items.forEach(([x,y,z,rx,ry,rz,u,v,w,color],i)=>{
     pose.position.set(x,y,z);pose.rotation.set(rx,ry,rz,'YXZ');pose.scale.set(u,v,w);pose.updateMatrix();batch.setMatrixAt(i,pose.matrix);
     if(color!==undefined)batch.setColorAt(i,tint.set(color));
   });
   batch.receiveShadow=true;batch.castShadow=cast;scene.add(batch);dynamic.push(batch);return batch;
 }
 function margin(x,z){
   let d=Infinity;for(const p of track){const a=p.x-x,b=p.z-z;d=Math.min(d,a*a+b*b)}
   return Math.sqrt(d)-W*.5;
 }
 const contact=canvasTexture(96,96,(c,w,h)=>{
   const g=c.createRadialGradient(48,48,3,48,48,48);
   g.addColorStop(0,'rgba(35,21,8,.70)');g.addColorStop(.53,'rgba(34,22,12,.48)');g.addColorStop(.8,'rgba(26,23,6,.15)');g.addColorStop(1,'rgba(29,20,8,0)');
   c.fillStyle=g;c.fillRect(0,0,w,h)
 });
 const shade=new T.MeshBasicMaterial({map:contact,transparent:true,depthWrite:false,opacity:.77});
 function grounded(x,z,w,d,rot=0){plane(w,d,shade,x,.008,z,rot)}
 const backdrop=M(0xd7dad7,.9);
 if(trackKey==='kitchen'){
  const finish=kitchenFinish(e);
  // Rali Matinal continues 68 units east. Anchor the original west edge
  // and preserve the physical scale of the stone, tile and floor textures.
  const extension=variant===0?68:0,mid=extension/2;
  function clearView(g,halfX,halfY,halfZ){
    g.userData={halfX,halfY,halfZ,center:V(g.position.x,g.position.y+halfY,g.position.z)};
    e.occluders.push(g);dynamic.push(g)
  }
  const cabinet=choose(0x608388,0xb04d42,0x254867),panel=choose(0x86a8a6,0xcd6e57,0x416f8c);
  const cupboard=M(cabinet,.59),cabinetDoor=M(panel,.55),cream=M(0xfff5dc,.21);
  const tileColors=choose(['#dbe4dc','#c8dbd5','#f2efe2'],['#f3dcc4','#dfb390','#f5cd9e'],['#8da8bd','#7792a5','#acbac9']);

  // Polished stone worktop, tile backsplash, full kitchen cabinets & refrigerator.
  const marble=canvasTexture(1536,1024,(c,w,h)=>{c.fillStyle=choose('#d9d7cb','#e2c399','#868d97');c.fillRect(0,0,w,h);for(let i=0;i<14000;i++){let v=rnd();c.fillStyle=v>.5?'#fffaf018':'#889eaa13';c.fillRect(rnd()*w,rnd()*h,1+rnd()*7,1+rnd()*5)}for(let j=0;j<50;j++){let y=rnd()*h,cx=rnd()*w;c.strokeStyle=j%3?'#8c9a9f26':'#a6aaa64c';c.lineWidth=.7+rnd()*4;c.beginPath();c.moveTo(-30,y);for(let x=0;x<w+60;x+=30)c.lineTo(x,y+Math.sin(x*.008+j)*15+Math.sin(x*.021+j)*5+x*.17*Math.sin(j));c.stroke()}finish.marble(c,w,h)});
  if(extension){marble.wrapS=T.MirroredRepeatWrapping;marble.repeat.x=(96+extension)/96}
  box(96+extension,1.7,68,textured(marble,.31,.082),mid,-.89,0);
  const tile=tiledTex(tileColors,'#95a7a1',7);
  if(extension){tile.wrapS=T.RepeatWrapping;tile.repeat.x=(185+extension)/185}
  box(185+extension,58,1.8,textured(tile,.45,.045),mid,19,-53);
  let floor=tiledTex(['#bfc4bc','#9fa9a4','#d4d5cd'],'#7d8984',9);floor.wrapS=floor.wrapT=T.RepeatWrapping;floor.repeat.set(4*(235+extension)/235,4);plane(235+extension,200,textured(floor,.63),mid,-20,0);
  for(const x of (extension?[-36,-12,12,36,59.4,82,104.6]:[-36,-12,12,36])){
    const w=x>48?22:23.5;
    box(w,18,29,cupboard,x,-10,17);
    box(w-1,12,.5,cabinetDoor,x,-10,31.76);
    box(w-1,4.5,.5,cabinetDoor,x,-2.6,31.76);
    box(8,.5,.8,steel,x,-2.8,32.42);box(8,.5,.8,steel,x,-7.0,32.42);
  }
  box(185+extension,18,2,M(0xe6e7de,.88),mid,44,-53);box(2,75,130,backdrop,-75,15,3);box(2,75,130,backdrop,79+extension,15,3);
  for(const x of (extension?[-44,-16,12,40,68,96]:[-44,-16,12,40])){box(26,23,10,cupboard,x,37,-46);box(24,21,.65,cabinetDoor,x,37,-40.7);box(.65,6,1,steel,x+9,32,-39.7)}
  const fridge=group(65+extension,-20,-37);bevelBox(26,48,23,M(0xd4d9db,.25,.5),0,24,0,fridge);box(25.7,.36,23.2,black,0,32,0,fridge);box(.7,14,1.45,steel,-9,22,12.3,fridge);box(.7,7,1.45,steel,-9,39,12.3,fridge);box(4,4,.12,M(0x93c7cd),6,39,11.8,fridge);
  const oven=group(-65,-20,-9);box(23,22,25,M(0xa9b0b3,.27,.5),0,11,0,oven);box(19,12,.3,materials.glass,0,8,12.7,oven);box(19,.7,.9,steel,0,15,13,oven);for(let i=0;i<5;i++)cyl(.82,.82,.5,black,-8+i*4,18,13.2,oven).rotation.x=Math.PI/2;
  // Dining nook. The player looks toward this window from the launch grid.
  const nook=group(0,-20,66);nook.rotation.y=Math.PI;
  const panelSpan=extension?72:0;
  box(151+panelSpan,79,2,backdrop,-panelSpan/2,39,0,nook,false);
  box(150+panelSpan,19,1,cupboard,-panelSpan/2,9.4,1.5,nook,false);
  for(let x=-72-panelSpan;x<=72;x+=6)box(.76,19,.6,cabinetDoor,x,9.4,2,nook,false);
  box(150+panelSpan,1.3,1.25,cream,-panelSpan/2,19.2,2,nook,false);
  const view=canvasTexture(768,416,(c,w,h)=>{
    const sky=c.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,choose('#80c6ed','#f4a354','#243659'));
    sky.addColorStop(.67,choose('#fff9e0','#fff7ba','#c38087'));sky.addColorStop(1,'#ebbb7a');
    c.fillStyle=sky;c.fillRect(0,0,w,h);
    const sun=c.createRadialGradient(204,149,12,204,149,145);
    sun.addColorStop(0,'#fffde3');sun.addColorStop(.18,'#fffbdc');sun.addColorStop(.2,'#ffefac88');sun.addColorStop(1,'#ffe39100');
    c.fillStyle=sun;c.fillRect(0,0,w,h);
    for(let k=0;k<3;k++){
      c.fillStyle=['#9eadac','#70889a','#426575'][k];c.beginPath();c.moveTo(0,h);
      for(let x=0;x<=w;x+=12)c.lineTo(x,245+38*k+25*Math.sin(.017*x+k)+18*Math.sin(.011*x+5*k));
      c.lineTo(w,h);c.closePath();c.fill();
    }
    for(let j=0;j<29;j++){
      const x=27*j,y=307+36*Math.sin(j*42);
      c.fillStyle=variant===2?'#24394b':'#526060';c.fillRect(x,y,26,h-y);
      for(let a=0;a<9;a++)if((j*31+a*7)%4>0){c.fillStyle=variant===2?'#fbd676':'#a9cabf';c.fillRect(x+4+a%3*7,y+8+Math.floor(a/3)*14,4,7)}
    }
    for(let j=0;j<120;j++){
      c.fillStyle=choose(['#3d7563','#749650','#a1b956'],['#934c28','#db8946','#c99840'],['#182e3b','#183f48','#324756'])[j%3];
      c.beginPath();c.arc((j*91)%w,380+42*Math.sin(j*.615),19+11*Math.cos(j),0,6.29);c.fill()
    }
  });
  const landscape=new T.MeshBasicMaterial({map:view,toneMapped:false});
  for(const offset of (extension?[0,-94]:[0])){
    const pane=mesh(new T.PlaneGeometry(68,36),landscape,offset-4,37.5,1.29,nook,false);
    if(offset){
      // Share the sky, cropping the second pane so it doesn't repeat the sun.
      const uv=pane.geometry.attributes.uv;
      for(let k=0;k<uv.count;k++)uv.setX(k,.46+.54*uv.getX(k));
    }
    for(const x of [-38,-15.33,7.33,30])box(1.4,37,1.7,cream,offset+x,37.5,2.12,nook,false);
    for(const y of [19.5,37,55.5])box(70,1.35,1.7,cream,offset-4,y,2.12,nook,false);
    box(73,1.7,5.8,cream,offset-4,19.4,4.1,nook,false);
  }
  for(let j=0;j<9;j++){
    const x=(j<5?-30:5)+2.4*j,r=1.1+.21*(j%3);
    cyl(r,r*.73,2.7,cabinetDoor,x,21.6,4.8,nook,14);
    for(let k=0;k<5;k++){
      const a=2.4*k;
      const sprig=mesh(new T.SphereGeometry(1,7,5),M(k%2?0x4e8553:0x7eae4c),x+Math.sin(a)*.71,24.23,4.8+Math.cos(a)*.71,nook,false);
      sprig.scale.set(.52,1.9+.54*Math.cos(j+k),.33);sprig.rotation.set(.3+.12*k,a,0,'YXZ')
    }
  }
  // Painted chairs, turned supports and slatted backs above the counter edge.
  for(let i=0;i<(extension?5:3);i++){
    const chair=group(-34+i*34,-20,46+2*Math.cos(2.4*i));chair.rotation.y=(i%3-1)*.17;
    bevelBox(17,1.55,15,cabinetDoor,0,12.7,0,chair);
    for(let a of [-1,1]){
      cyl(.72,.5,12.6,cupboard,a*7.3,6.3,-6,chair,12);
      cyl(.72,.57,28,cupboard,a*7.3,14,6.45,chair,12);
    }
    for(let n=-2;n<3;n++)cyl(.38,.43,13.8,cabinetDoor,n*2.4,20.6,6.45,chair,8);
    bevelBox(16,3.3,1.6,cupboard,0,27.25,6.45,chair)
  }
  // Sink and faucet behind the worktop.
  const sink=group(-25,0,-35);box(23,.55,11,steel,0,.275,0,sink);box(19,.12,8,metal,0,.56,0,sink);tube([[4,.6,-3],[4,8,-3],[4,12,-.5],[4,12,3],[4,9,3]],.53,steel,sink);cyl(.7,.7,.5,steel,4,.8,-3,sink);box(3,.32,.5,steel,6,1,-3,sink);
  // Heavy polished saucepan, its handle and lid.
  function pan(x,z,r,col){let g=group(x,0,z),m=M(col,.28,.64);cyl(r,r*.92,4.9,m,0,2.45,0,g,48);torus(r,.19,steel,0,4.9,0,g,Math.PI/2);cyl(r*.97,r*.97,.22,M(0xaab8b7,.26,.45),0,5.05,0,g,48);cyl(.72,.87,.55,black,0,5.45,0,g);for(let side of [-1,1]){let h=torus(1.3,.26,black,side*(r+.3),3.7,0,g,0,Math.PI/2);h.scale.y=.72;}return g}
  if(safeCirc(-21,1,6.4)){grounded(-21,1,16,16);pan(-21,1,5.6,0x687c7d)}
  else if(emptyFor(-45,-28,4.8)){grounded(-45,-28,12,12);pan(-45,-28,4.8,0x687c7d)}
  function fruit(x,z,r,color,parent=scene){let g=group(x,r*.91,z,parent);let f=ball(r,finish.fruit(color),0,0,0,g);f.scale.y=.92;cyl(.07,.09,.35,M(0x72533b),0,r*.94,0,g,10);return g}
  if(safeCirc(12,-3,6.1)){grounded(12,-3,13,13);let bowl=group(12,0,-3);let pt=[new T.Vector2(0,0),new T.Vector2(3.5,.12),new T.Vector2(4.7,.9),new T.Vector2(5.8,3),new T.Vector2(5.6,3.25),new T.Vector2(4.9,2.5),new T.Vector2(3.0,.35),new T.Vector2(0,.3)];mesh(new T.LatheGeometry(pt,40),M(0x88aa99,.34),0,0,0,bowl);for(let i=0;i<6;i++){let a=i*2.399;fruit(Math.cos(a)*2.85,Math.sin(a)*2.85,1.65,i%2?0xf39a32:0xc85145,bowl).position.y+=1.3}fruit(0,0,1.5,0x9fc460,bowl).position.y+=3.2}
  // Toaster, bread slices, jar and stacked plates.
  if(safeRect(-7,-6,9,5,.15)){
    grounded(-7,-6,14,8);
    const toaster=group(-7,0,-6);toaster.rotation.y=.15;
    bevelBox(9,4.5,5,M(0xc8d2d6,.29,.6),0,2.25,0,toaster);
    const bread=group(0,4.65,0,toaster);
    for(const z of [-1.2,1.2]){
      box(7.1,.07,.73,black,0,4.51,z,toaster);
      bevelBox(5.45,3.2,.47,M(0xc79562,.9),0,0,z,bread);
      bevelBox(5.1,2.94,.49,finish.pastry(0xf4d8a4),0,.01,z,bread)
    }
    dynamic.push(bread);
    animated.push(t=>{
      const sec=(t+1.76)%5.8;
      bread.position.y=4.21+Math.max(0,sec*(.98-sec))*8.1;
      bread.rotation.z=.064*Math.sin(sec*6)*Math.max(0,1-sec)
    });
    for(let i=0;i<4;i++)box(.12,1.25,.08,metal,-3.7+i*.3,1.35,2.53,toaster);
    box(.3,.7,.8,black,4.61,3.1,0,toaster)
  }
  if(safeCirc(25,3,4.5)){grounded(25,3,12,12);let plates=group(25,0,3);for(let i=0;i<4;i++){cyl(4.4,3.4,.43,i%2?M(0x86a7aa,.43):white,0,.3+i*.46,0,plates,40);torus(4.02,.14,M(0x9db5b1,.43),0,.48+i*.46,0,plates,Math.PI/2)}}
  const milkX=extension?109:44,milkZ=extension?28:-25;
  if(emptyFor(milkX,milkZ,3.2)){
    const carton=group(milkX,-.02,milkZ);
    if(extension){carton.rotation.y=-2.45;clearView(carton,4.35,6.5,4.35)}
    bevelBox(7,13,5,M(0xe3d6a3),0,6.5,0,carton);decal(6.8,11.9,(c,w,h)=>{c.fillStyle='#6d9b8b';c.fillRect(0,0,w,h);c.fillStyle='#f8efd6';c.fillRect(0,50,w,155);c.fillStyle='#5d775c';c.font='bold 66px Georgia';c.textAlign='center';c.fillText('MILK',w/2,140);c.font='24px sans-serif';c.fillText('FRESH',w/2,185)},carton,0,6.5,2.54);circ(milkX,milkZ,3.2);grounded(milkX,milkZ,9,8,carton.rotation.y)
  }
  // Breakfast island. Porcelain bowl, milk, stainless spoon and spilled cereal.

  const loops=[],crumbShadows=[],colors=[0xf6ad3c,0xe95d51,0x87b648,0xc879c7,0xf9cf66,0xd9703a];
  function loop(x,y,z,tilt=0,random=rnd){
    const sc=.75+.46*random();
    loops.push([x,y+.108*sc,z,Math.PI*.5+tilt,random()*6.28,.10*random(),sc,sc,sc,colors[Math.floor(random()*colors.length)]]);
    crumbShadows.push([x+.025,y+.012,z-.03,-Math.PI*.5,0,0,1.04*sc,.93*sc,1]);
  }
  const bx=-7.8,bz=5.8,porcelain=M(0xfff5dc,.21);
  if(variant>0&&safeCirc(bx,bz,4.1)){
    grounded(bx,bz,11,11);
    const tray=group(bx,0,bz),pastry=finish.pastry(0xd88943),sugar=M(0xe9ae6b,.77);
    cyl(4.1,3.3,.4,porcelain,0,.22,0,tray,36);torus(4.03,.126,cupboard,0,.45,0,tray,Math.PI*.5);
    if(variant===1){
      // Confectionery window. Three doughnuts, glossy icing caps and sugar strands.
      for(let i=0;i<3;i++){
        const x=i===0?-.34:.14,z=.26*Math.cos(i*2.3),y=1.29+i*1.72;
        const ring=torus(2.025,.886,pastry,x,y,z,tray,Math.PI*.5);
        const icing=M([0x662f24,0xea9c37,0xec6089][i],.24);
        const top=torus(2.025,.9,icing,x,y+.15,z,tray,Math.PI*.5);
        top.scale.z=.91;
        for(let j=0;j<36;j++){
          const a=j*2.4,r=2.04+.48*Math.sin(j*4.13);
          const piece=box(.35,.10,.11,M(colors[(j+i)%6]),x+r*Math.cos(a),y+.99-(r-2)**2*.63,z+r*Math.sin(a),tray,false);
          piece.rotation.y=a*3.37
        }
      }
    }else{
      // Pancakes with softened edges, caramel, butter and blueberries.
      for(let j=0;j<6;j++){
        const x=.17*Math.sin(j*5),z=.12*Math.cos(j*3),y=.77+.605*j;
        cyl(3.06,3.02,.62,pastry,x,y,z,tray,40);
        torus(2.894,.264,sugar,x,y,z,tray,Math.PI*.5);
      }
      const syrup=M(0x984316,.19);
      ball(1,syrup,0,4.09,0,tray).scale.set(2.88,.13,2.44);
      for(let j=0;j<5;j++){
        const a=j*.84;
        ball(1,syrup,Math.cos(a)*3.04,3.56,Math.sin(a)*3.04,tray).scale.set(.31,.89,.32);
        ball(1,syrup,Math.cos(a)*2.59,4.075,Math.sin(a)*2.59,tray).scale.set(.63,.105,.62)
      }
      bevelBox(1.55,.47,1.5,M(0xffdc70,.36),-.2,4.4,.3,tray).rotation.y=-.48;
      for(let j=0;j<7;j++)ball(.374,M(0x38345a,.43),1.65*Math.cos(j*.45),4.48,1.65*Math.sin(j*.45),tray);
    }
  }
  if(variant===0&&safeCirc(bx,bz,4.1)){
    grounded(bx,bz,10.6,10.6);
    const rimPoints=[[0,0],[1.65,0],[1.8,.11],[1.8,.24],[2.46,.48],[3.14,1.14],[3.76,2.08],[4.10,3.39],[4.03,3.52],[3.89,3.50],[3.56,2.18],[2.94,1.28],[2.38,.67],[1.7,.47],[0,.47]];
    mesh(new T.LatheGeometry(rimPoints.map(p=>new T.Vector2(...p)),44),porcelain,bx,0,bz);
    torus(4.02,.085,M(0x1b838d,.32),bx,3.50,bz,scene,Math.PI*.5);
    torus(4.01,.038,M(0x1b838d,.32),bx,3.12,bz,scene,Math.PI*.5);
    cyl(3.707,3.64,.12,M(0xfffcdf,.15),bx,2.75,bz,scene,44);
    for(let i=0;i<74;i++){const r=.38*Math.sqrt(i),a=i*2.39996;loop(bx+Math.cos(a)*r,2.800+rnd()*.072,bz+Math.sin(a)*r,(rnd()-.5)*.87)}
    const spoon=group(bx+2.65,2.83,bz-.25);spoon.rotation.z=.91;
    bevelBox(7,.14,.44,steel,2.35,0,0,spoon);ball(1,steel,5.41,0,0,spoon).scale.set(.94,.099,.43);
  }
  function cerealBox(x,z,yaw,brand,primary,contrast){
    if(!safeRect(x,z,7.8,3.6,yaw))return;
    const g=group(x,0,z),m=M(primary,.64);g.rotation.y=yaw;if(variant===1)g.scale.y=.72;
    if(extension)clearView(g,4.3,5.8,3.75);
    grounded(x,z,12.8,6.4,yaw);bevelBox(7.8,11.6,3.55,m,0,5.8,0,g);
    const label=canvasTexture(384,576,(c,w,h)=>{
      const band=c.createLinearGradient(0,0,w,h);band.addColorStop(0,contrast);band.addColorStop(.48,primary);band.addColorStop(1,contrast);
      c.fillStyle=band;c.fillRect(0,0,w,h);c.fillStyle='#fff1b71b';
      for(let i=0;i<19;i++){let a=i*Math.PI*2/19;c.beginPath();c.moveTo(192,345);c.lineTo(192+620*Math.cos(a),345+620*Math.sin(a));c.lineTo(192+620*Math.cos(a+.13),345+620*Math.sin(a+.13));c.fill()}
      c.textAlign='center';c.fillStyle='#fff4cd';c.font='900 21px system-ui';c.fillText('B O M   D I A',192,47);
      c.save();c.translate(192,124);c.rotate(-.096);c.font='1000 italic 91px system-ui';c.lineJoin='round';c.lineWidth=19;c.strokeStyle='#2a263c';c.strokeText(brand,0,15,333);
      c.lineWidth=8;c.strokeStyle='#fff9e7';c.strokeText(brand,0,12,333);c.fillStyle='#ffd352';c.fillText(brand,0,12,333);c.restore();
      c.fillStyle='#fffbe2';c.font='800 27px system-ui';c.fillText('ANELZINHOS',192,192);
      c.fillStyle='#fbf2e1';c.beginPath();c.arc(192,333,143,0,Math.PI);c.fill();c.fillStyle='#edd5af';c.beginPath();c.ellipse(192,333,143,48,0,0,Math.PI*2);c.fill();
      for(let i=0;i<63;i++){const a=i*2.39996,r=15.9*Math.sqrt(i);c.beginPath();c.ellipse(192+Math.cos(a)*r,328+Math.sin(a)*r*.31,12,10,a,0,Math.PI*2);c.lineWidth=10;c.strokeStyle='#'+colors[i%colors.length].toString(16);c.stroke()}
      for(let i=0;i<8;i++){c.beginPath();c.ellipse(28+43*i,243+Math.sin(i*2.3)*22,14,11,i,0,Math.PI*2);c.lineWidth=10;c.strokeStyle='#'+colors[(i+2)%colors.length].toString(16);c.stroke()}
      c.fillStyle='#ffedac';c.fillRect(0,504,w,72);c.fillStyle='#562634';c.font='bold 25px system-ui';c.fillText('CEREAL DE MILHO',w*.5,550);
    });
    const art=new T.MeshStandardMaterial({map:label,roughness:.71});
    for(const side of [-1,1]){
      const face=mesh(new T.PlaneGeometry(7.76,11.55),art,0,5.79,1.79*side,g,false);if(side<0)face.rotation.y=Math.PI;
      box(.025,7.25,2.57,porcelain,side*3.91,5.45,0,g,false);
      for(let j=0;j<16;j++)box(.03,j%5===0?.17:.075,1.53+.68*rnd(),M(0x29434d),side*3.93,8.54-j*.4,0,g,false);
    }
    box(7.38,.03,.046,M(0x573f37),0,11.61,0,g,false);
  }
  cerealBox(-41,-26,.63,'ZUM!','#cf362c','#fc8343');
  cerealBox(extension?59:31,extension?-28:-26,-.51,'FLIK','#1375ad','#40b4ad');
  // A small folded checked napkin and cream pitcher in the middle of the island.
  const cloth=canvasTexture(256,256,(c,w,h)=>{c.fillStyle='#fff6d9';c.fillRect(0,0,w,h);c.fillStyle='#cd4c4180';for(let j=0;j<256;j+=32){c.fillRect(j,0,16,h);c.fillRect(0,j,w,16)}});
  if(emptyFor(1.2,-7.5,3.9)) {
  const linen=group(1.2,0,-7.5);linen.rotation.y=-.23;
  box(6.5,.18,8.1,textured(cloth,.97,.06),0,.085,0,linen);
  cyl(1.9,1.6,3.65,M(0x4c93a3,.28),0,2,0,linen);torus(1.81,.108,porcelain,0,3.84,0,linen,Math.PI/2);
  cyl(1.76,1.76,.05,M(0x572b1c,.23),0,3.857,0,linen);
  torus(.99,.21,M(0x4c93a3,.28),1.87,2.2,0,linen);circ(1.2,-7.5,1.97);grounded(1.2,-7.5,10,11,-.23);
  }
  if(extension){
    const enamel=M(0xca312a,.22,.24),coffee=M(0x572b1c,.23),chrome=M(0xd7e0e5,.23,.76);
    const timber=finish.pin,berry=M(0x313852,.37);
    const lathe=(g,x,y,z,profile,m,n=24)=>mesh(new T.LatheGeometry(profile.map(q=>new T.Vector2(...q)),n),m,x,y,z,g);
    const ring=(g,x,y,z,r,t,m)=>mesh(new T.TorusGeometry(r,t,6,24),m,x,y,z,g);
    const oval=(g,x,y,z,w,h,d,m)=>mesh(new T.SphereGeometry(1,12,8),m,x,y,z,g).scale.set(w,h,d);
    // Breakfast clock between the two windows.
    const clock=group(-51,41,2,nook);
    cyl(7.6,7.6,1.8,enamel,0,0,0,clock,40).rotation.x=Math.PI/2;
    cyl(6.8,6.8,.2,porcelain,0,0,.95,clock,40).rotation.x=Math.PI/2;
    for(let i=0;i<12;i++){
      const a=Math.PI*i/6;
      box(i%3?.25:.48,i%3?.78:1.28,.13,metal,5.65*Math.sin(a),5.65*Math.cos(a),1.1,clock).rotation.z=-a;
    }
    for(const [a,r] of [[3.88,3.45],[1.58,5.1]])
      box(.45,r,.17,metal,r*.5*Math.sin(a),r*.5*Math.cos(a),1.19,clock).rotation.z=-a;
    cyl(.53,.53,.42,enamel,0,0,1.26,clock,12).rotation.x=Math.PI/2;

    // Cherry enamel stand mixer. Separate the motor from its steel bowl so
    // the looped wires and batter are visible from both sides of the bend.
    if(safeRect(84,-2,13.5,8.1,.32)){
      const mixer=group(84,0,-2);mixer.rotation.y=.32;
      grounded(84,-2,20,12,.32);
      clearView(mixer,7.7,6.9,5.8);
      bevelBox(11.6,.98,6.42,enamel,.41,.54,0,mixer);
      cyl(3.62,3.77,1,enamel,-2.85,.54,0,mixer,24);
      cyl(2.73,2.9,.26,black,-2.85,1.13,0,mixer,24);
      lathe(mixer,4.24,.93,0,[[2.46,0],[2.04,.76],[1.64,2.28],[1.68,6.8],[2.1,8.65]],enamel);
      cyl(1.72,1.72,.42,steel,4.24,7.45,0,mixer,24);
      const motor=lathe(mixer,0,10.31,0,[[0,-5.48],[1.48,-5.48],[2.09,-5.08],[2.41,-4.36],[2.41,3.84],[2.27,4.93],[1.88,5.65],[1.24,6.17],[0,6.2]],enamel,28);
      motor.rotation.z=-Math.PI/2;
      cyl(1.03,1.03,.53,chrome,-5.61,10.31,0,mixer,18).rotation.z=Math.PI/2;
      for(const side of [-1,1]){
        box(8.31,.63,.1,chrome,-.25,10.25,2.38*side,mixer);
        box(3.27,.19,.17,black,1.42,10.26,2.45*side,mixer);
        oval(mixer,1.21,10.26,2.59*side,.42,.28,.31,black);
        for(let i=0;i<5;i++)box(.086,.6,.13,metal,2.48+.29*i,11.42,2.08*side,mixer).rotation.x=-.49*side;
      }
      const bowl=group(-2.85,1.22,0,mixer);
      lathe(bowl,0,0,0,[[0,0],[2.3,0],[2.55,.45],[3.2,1.28],[3.61,2.6],[3.79,4.64],[3.68,4.72],[3.5,4.46],[3.37,3.46],[0,3.46]],chrome,32);
      ring(bowl,0,4.66,0,3.76,.15,steel).rotation.x=Math.PI/2;
      cyl(3.49,3.41,.31,porcelain,0,3.63,0,bowl,28);
      cyl(.33,.33,1.86,steel,0,6.17,0,bowl,16);
      cyl(1.12,1.02,.68,chrome,0,6.72,0,bowl,20);
      for(let i=0;i<3;i++){
        const wire=ring(bowl,0,4.21,0,1.22,.082,steel);
        wire.scale.y=1.34;wire.rotation.y=i*Math.PI/3;
      }
    }

    // Octagonal moka pot, two cups and a folded gingham cloth.
    const linenMat=textured(cloth,.97,.06);
    if(safeCirc(55,23,3.35)){
      const moka=group(55,0,23);moka.rotation.y=-.31;
      clearView(moka,4.2,4.9,3.1);
      grounded(55,23,13,11,-.31);
      box(6.45,.17,8.4,linenMat,0,.075,0,moka);
      lathe(moka,0,.16,0,[[2.55,0],[2.64,.27],[1.74,3.18],[2.66,3.49],[2.21,7.21],[.59,7.97],[0,7.97]],steel,8);
      cyl(1.91,1.96,.39,black,0,3.14,0,moka,8);
      cyl(2.31,2.31,.16,metal,0,7.25,0,moka,8);
      cyl(.64,.41,.8,black,0,8.26,0,moka,8);
      cyl(.75,.48,2.03,steel,-2.45,6.31,0,moka,5).rotation.z=.58;
      tube([[2,6.84,0],[3.82,6.67,0],[4.03,5.22,0],[3.73,3.74,0]],.39,black,moka);
      for(const [x,z,yaw] of [[49,21,.56],[61,24,-1.15]]){
        if(!safeCirc(x,z,2.7))continue;
        const cup=group(x,0,z);cup.rotation.y=yaw;
        grounded(x,z,7.7,7.7);
        cyl(2.73,2.11,.31,porcelain,0,.16,0,cup,24);
        ring(cup,0,.31,0,2.6,.087,cupboard).rotation.x=Math.PI/2;
        cyl(1.79,1.15,2.11,cupboard,0,1.36,0,cup,24);
        ring(cup,1.84,1.51,0,.78,.18,cupboard);
        ring(cup,0,2.42,0,1.73,.093,porcelain).rotation.x=Math.PI/2;
        cyl(1.66,1.66,.055,coffee,0,2.41,0,cup,24);
        ring(cup,0,2.45,0,1.55,.082,timber).rotation.x=Math.PI/2;
      }
    }

    // Stack of pancakes with blueberry topping and a melting butter pat.
    if(safeCirc(43,-6,4.48)){
      const plate=group(43,0,-6),batter=finish.pastry(0xdf9c50),syrup=M(0x95411a,.19);
      grounded(43,-6,12,12);
      cyl(4.48,3.75,.37,porcelain,0,.21,0,plate,28);
      ring(plate,0,.4,0,4.21,.126,cupboard).rotation.x=Math.PI/2;
      for(let i=0;i<5;i++)
        lathe(plate,.15*Math.cos(i*3),.39+i*.69,.16*Math.sin(i*2),[[0,0],[2.99,0],[3.26,.22],[3.25,.48],[3.01,.73],[0,.73]],batter);
      oval(plate,.12,3.89,-.07,3.22,.17,2.82,syrup);
      for(const a of [-.42,.16,.8,2.5,3.7]){
        const x=Math.cos(a),z=Math.sin(a);
        oval(plate,2.85*x,3.86,2.85*z,.61,.14,.59,syrup);
        oval(plate,3.21*x,3.36,3.21*z,.23,.65,.24,syrup);
      }
      bevelBox(1.64,.46,1.33,M(0xffdc70,.36),-.41,4.24,.29,plate).rotation.y=.46;
      for(let j=0;j<7;j++)oval(plate,1.95*Math.cos(j*.48),4.22,1.95*Math.sin(j*.48),.4,.37,.4,berry);
    }
    // Ingredients beside the mixer stay below the car's sight line.
    if(safeRect(69,-4,8.5,5.7,-.19)){
      const eggs=group(69,0,-4);eggs.rotation.y=-.19;
      grounded(69,-4,12,8,-.19);
      bevelBox(8.5,.33,5.7,cabinetDoor,0,1.13,0,eggs);
      for(const x of [-2.74,0,2.74])for(const z of [-1.38,1.38]){
        cyl(1.31,.91,1.2,cabinetDoor,x,.61,z,eggs,8);
        cyl(1.17,1.17,.06,cupboard,x,1.31,z,eggs,8);
        if(x<0&&z>0)continue;
        oval(eggs,x,1.65,z,1.08,1.48,1.08,porcelain);
      }
    }
    if(safeCirc(91,11,3.88)){
      const dish=group(91,0,11),orange=finish.fruit(0xf39a32),apple=finish.fruit(0xc85145);
      grounded(91,11,11,11);
      cyl(3.88,3.05,.51,porcelain,0,.26,0,dish,24);
      ring(dish,0,.51,0,3.76,.1,cupboard).rotation.x=Math.PI/2;
      for(let k=0;k<6;k++){
        const x=2.26*Math.cos(k*Math.PI/3),z=2.26*Math.sin(k*Math.PI/3);
        if(k%2)oval(dish,x,1.76,z,1.32,1.3,1.32,orange);
        else for(let j=0;j<4;j++)
          oval(dish,x+.54*Math.sin(j*1.57),.92,z+.54*Math.cos(j*1.57),.43,.42,.42,berry);
      }
      oval(dish,0,2.54,0,1.41,1.38,1.41,apple);
      cyl(.1,.13,.53,coffee,0,4.1,0,dish,8).rotation.z=.31;
    }

    // Wooden utensils in the corner beside the fridge.
    if(safeCirc(108,-27,2.96)){
      const crock=group(108,0,-27);
      clearView(crock,5.7,6.9,4.6);
      grounded(108,-27,8.6,8.6);
      cyl(2.94,2.7,5.67,cupboard,0,2.85,0,crock,24);
      cyl(2.63,2.63,.06,metal,0,5.69,0,crock,24);
      for(const y of [1,4.9,5.46])ring(crock,0,y,0,2.73+y*.045,.11,porcelain).rotation.x=Math.PI/2;
      for(let i=-1;i<=1;i++){
        const spoon=group(i*.58,2.7,.54*i,crock);spoon.rotation.set(-.27*i,i-.31,.31*i);
        cyl(.26,.2,8,timber,0,4,0,spoon,10);
        if(i!==1)oval(spoon,0,8.55+i*.62,0,1.05,1.64,.29,timber);
        else{
          box(2.15,.84,.34,timber,0,7,0,spoon);
          for(let j=-1;j<=1;j++)box(.61,2.94,.34,timber,j*.77,8.76,0,spoon);
        }
      }
    }
  }
  const centers=[[-6,5],[-42,-23],[30,-26],[9,28],[-22,12],[18,11],[38,25],[-41,24]];
  for(let k=0;k<305;k++){
    const p=centers[k%centers.length],x=p[0]+(rnd()-.5)*15,z=p[1]+(rnd()-.5)*12;
    if(Math.abs(x)>47.45||Math.abs(z)>33.38||margin(x,z)<.76||Math.hypot(x-bx,z-bz)<3.9)continue;
    loop(x,0,z);
  }
  for(let i=0;i<117;i++){const x=-16+(rnd()-.5)*56,z=36+rnd()*16;loop(x,-19.99,z)}
  if(extension){
    const scatter=[[48,-9],[66,-25],[67,27],[94,10],[80,-13],[106,28]],random=finish.random;
    for(let k=0;k<94;k++){
      const [a,b]=scatter[k%scatter.length],x=a+(random()-.5)*12,z=b+(random()-.5)*9;
      if(margin(x,z)>.76&&z<33.5)loop(x,0,z,0,random)
    }
  }
  field(new T.TorusGeometry(.249,.108,5,11),finish.pastry(0xffffff),loops);
  // Small clusters of crumbs outside the lane. Reuse the cereal shadow batch.
  const crumbs=[],clusters=extension?198:119;
  for(let i=0;i<clusters;i++){
    const p=sample(LEN*(i+.31)/clusters),off=(W/2+1.24+2.6*finish.random())*(i%2?1:-1);
    for(let j=0;j<4;j++){
      const x=p.x+p.rx*off+finish.random()-.5,z=p.z+p.rz*off+finish.random()-.5;
      if(x< -47.6||x>47.6+extension||Math.abs(z)>33.6||margin(x,z)<.45)continue;
      const r=.044+finish.random()*.108;
      crumbs.push([x,r*.4,z,0,i*.873+j,0,r*1.28,r*.66,r,colors[(i+j)%6]]);
      crumbShadows.push([x+.01,.01,z,-Math.PI*.5,0,0,4.4*r,3.7*r,1])
    }
  }
  field(new T.OctahedronGeometry(1),M(0xffefd7,.91),crumbs);
  const shadowField=field(new T.PlaneGeometry(),shade,crumbShadows);if(shadowField)shadowField.receiveShadow=false;
  // Loose fruit, rolling pin and sponge: unique dynamic hazards.
  movingOnTrack(.28,3.7,1.25,()=>{let g=group(0,0,0);let a=ball(1.25,finish.fruit(0xffda36),0,0,0,g);
   const pos=a.geometry.attributes.position;
   for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),tip=(y/1.25)**12;
    pos.setXYZ(i,x*(1-.28*tip),y*(1+.078*tip),z*(1-.28*tip))
   }
   a.geometry.computeVertexNormals();a.rotation.z=Math.PI*.5;a.scale.set(.89,1.04,.94);
   return g},.5,1.03);
  movingOnTrack(.78,3.2,1.25,()=>{let g=group(0,0,0);let core=cyl(.94,.94,3.4,finish.pin,0,0,0,g,28);core.rotation.z=Math.PI/2;for(let side of [-1,1]){let h=cyl(.36,.36,1.6,finish.grip,side*2.1,0,0,g,20);h.rotation.z=Math.PI/2}return g},2,.64);
  hazard(.48,-2.8,1.38,(x,z)=>{let g=group(x,0,z);bevelBox(2.1,.72,2.9,finish.pastry(0xffda55),0,.36,0,g);box(2.1,.16,2.9,finish.pastry(0x41735a),0,.8,0,g);return g});
  puddleAt(.18,2.2,2.4,0xb9dbdd,.95);puddleAt(variant===0?.916:.87,-1.7,2.1,0x9fc0c6,.85);
 }
 else if(trackKey==='garage'){
  const finish=garageFinish(e);
  // Extend the workshop only for the opening race. Leave the original door,
  // workbench and western cabinets in place, with the same concrete tile size.
  const extension=variant===0?78:0;
  const enamel=M(choose(0xefae24,0xc63624,0x349cc0),.34,.29);
  const pickupPaint=M(choose(0x246179,0xbb3020,0x41569c),.29,.47);
  const garageTint=choose('#7a8182','#877469','#515f72');
  const concrete=stoneTex(garageTint,['#bcc4c425','#424b4c22','#4d56551b']);finish.concrete(concrete);concrete.wrapS=concrete.wrapT=T.RepeatWrapping;concrete.repeat.set(2+extension/90,2);
  plane(180+extension,140,textured(concrete,.9,.15),extension*.5,-.015,0);
  roomWall(165+extension,2,78,0x939b9b,extension*.5,-56);roomWall(2,140,78,0x7d8789,-71,0);roomWall(2,140,78,0x949b9b,75+extension,0);
  // Segmented garage door, safety striped floor and giant tool wall.
  let door=group(25,0,-54);box(79,49,1.1,M(0xa0abae,.46,.4),0,24.5,0,door);for(let y=4;y<48;y+=6.0){box(79,.21,.6,M(0x4d5a60,.63),0,y,.66,door);box(78,.9,.15,M(0xc5d0d2,.41,.4),0,y+.75,.62,door)}for(let x of [-39,39])box(.7,49,.9,metal,x,24.5,.8,door);box(6,1.7,.75,black,0,5.5,1,door);
  let peg=group(-49,10,-42);box(34,30,1.3,M(0x875c3e,.8),0,15,0,peg);for(let i=0;i<18;i++)for(let j=0;j<15;j++){let d=cyl(.12,.12,.05,black,-15.5+i*1.8,2+j*1.8,.68,peg,8);d.rotation.x=Math.PI/2;}
  function wrench(g,len,col=steel){let m=col;bevelBox(.75,.28,len,m,0,0,0,g);torus(1.15,.31,m,0,0,len/2,g,Math.PI/2);let jaw=torus(1.2,.31,m,0,0,-len/2,g,Math.PI/2);return g}
  for(let i=0;i<5;i++){let g=group(-12+i*6,14,.9,peg);g.rotation.x=Math.PI/2;g.rotation.z=.1*(i-2);wrench(g,7+i*.72)}
  const bench=group(-52,0,-38);
  Object.assign(bench.userData,{halfX:16.65,halfY:8.3,halfZ:8.1,center:V(-52,8.2,-38)});
  e.occluders.push(bench);dynamic.push(bench);
  if(variant===2)bench.scale.y=.72;box(33,2.6,16,M(0x8b6343,.68),0,15,0,bench);for(let x of [-14,14])for(let z of [-6,6])box(2,14,2,metal,x,7,z,bench);box(28,1.6,13,metal,0,3,0,bench);
  // Full-sized vintage cab with chrome rims, grille bars, a separate bed and livery.
  const fullcar=extension?group(133,0,-2):group(58,0,32);
  fullcar.rotation.y=extension?-.12:Math.PI-.08;
  grounded(fullcar.position.x,fullcar.position.z,31,54,extension?-.12:-.08);
  if(extension){
    Object.assign(fullcar.userData,{halfX:14,halfY:9.5,halfZ:21.1,center:V(133,9.5,-2)});
    e.occluders.push(fullcar);dynamic.push(fullcar);
    for(const side of [-1,1]){
      box(1.1,.08,15.5,white,side*3.1,18.79,1.65,fullcar);
      bevelBox(1.6,.48,12.8,steel,side*10.35,5.5,0,fullcar);
    }
  }
  bevelBox(20,5.5,37,pickupPaint,0,8,0,fullcar);
  bevelBox(17.8,7.8,15,pickupPaint,0,14.5,1.65,fullcar);
  bevelBox(18.5,.84,15.6,pickupPaint,0,18.35,1.65,fullcar);
  bevelBox(18.4,1.14,9.45,pickupPaint,0,10.73,13.65,fullcar);
  const tinted=M(0x203847,.19,.26);
  box(16.7,5.6,.38,tinted,0,14.77,9.14,fullcar);box(15.8,4.9,.38,tinted,0,14.77,-5.85,fullcar);
  box(16,.96,.17,tinted,0,10.74,18.56,fullcar);
  box(13,3.59,.25,black,0,8.35,18.6,fullcar);
  for(let q=0;q<5;q++)box(12.5,.22,.16,steel,0,6.86+q*.71,18.78,fullcar);
  for(let end of [-1,1])bevelBox(21.6,1.4,1.87,steel,0,5.41,end*18.8,fullcar);
  box(17,.29,11.6,metal,0,10.89,-12,fullcar);
  for(let q=-4;q<=4;q++)box(.62,.19,11.2,black,q*1.75,11.06,-12,fullcar);
  for(const side of [-1,1]){
    box(1.1,.12,9.34,white,side*3.1,11.34,13.65,fullcar);
    box(.29,5.36,6.5,tinted,side*8.93,14.72,5.22,fullcar);
    box(.29,5.36,6.3,tinted,side*8.93,14.72,-1.87,fullcar);
    box(.18,.66,36,white,side*10.01,10.18,0,fullcar);
    box(.2,.57,2.22,steel,side*10.08,9.11,-2.96,fullcar);
    bevelBox(1.6,1.5,12.5,pickupPaint,side*9.08,11.21,-12.15,fullcar);
    box(2.46,.27,.43,steel,side*10.12,12.78,7.5,fullcar);
    bevelBox(.95,1.65,1.96,pickupPaint,side*11.42,13.39,7.5,fullcar);
    box(2,2.77,.24,M(0xa71b21,.22),side*8,8.53,-18.5,fullcar);
    cyl(1.49,1.49,.33,steel,side*8,8.75,18.65,fullcar,24).rotation.x=Math.PI*.5;
    cyl(1.22,1.22,.35,white,side*8,8.75,18.79,fullcar,24).rotation.x=Math.PI*.5;
    for(const zz of [-12,12]){
      const tire=group(side*10.19,5.13,zz,fullcar);
      cyl(5.14,5.14,3.37,materials.rubber,0,0,0,tire,32).rotation.z=Math.PI*.5;
      cyl(3.48,3.48,3.49,metal,0,0,0,tire,32).rotation.z=Math.PI*.5;
      torus(3.33,.19,steel,side*1.78,0,0,tire,0,Math.PI*.5);
      cyl(1.25,1.25,3.8,steel,0,0,0,tire,16).rotation.z=Math.PI*.5;
      for(let n=0;n<8;n++){
        const a=n*Math.PI*.25;
        box(.22,.62,2.2,steel,side*1.79,Math.sin(a)*2,Math.cos(a)*2,tire).rotation.x=-a;
        cyl(.16,.16,.2,black,side*1.95,Math.sin(a)*.8,Math.cos(a)*.8,tire,6).rotation.z=Math.PI*.5
      }
    }
  }
  function tyre(x,z,r,count=1){let g=group(x,0,z);for(let j=0;j<count;j++){let h=r*.55,ring=torus(r*.72,r*.28,finish.tread,0,h/2+j*h,0,g,Math.PI/2);ring.scale.z=.95;}return g}
  if(safeCirc(-21,5,5.2)){tyre(-21,5,5,3);grounded(-21,5,15.4,15.4)}else if(emptyFor(-48,-24,5))tyre(-48,-24,5,3);
  if(safeCirc(20,-5,4.8)){tyre(20,-5,4.6,2);grounded(20,-5,14.2,14.2)}
  const toolChest=group(7,0,4);if(safeRect(7,4,10,6,.12)){grounded(7,4,17,11,.12);toolChest.rotation.y=.12;bevelBox(10,6.4,6,M(0xbb4039,.42,.18),0,3.2,0,toolChest);for(let j=0;j<3;j++){box(9.55,1.55,.28,M(0xd25748,.35,.22),0,1.4+j*1.7,3.06,toolChest);box(5.7,.18,.48,steel,0,1.4+j*1.7,3.34,toolChest)}box(4.9,.36,.65,black,0,6.6,0,toolChest)}
  function socket(x,z,r=.85){let g=group(x,0,z);let ring=torus(r*.75,r*.22,steel,0,r*.36,0,g,Math.PI/2);cyl(r*.52,r*.52,.07,black,0,.07,0,g,6);return g}
  for(let i=0;i<8;i++){let x=-13+rnd()*24,z=9+rnd()*4;if(emptyFor(x,z,.9))socket(x,z,.73+rnd()*.4)}
  const wrenchG=group(-24,.22,15);wrenchG.rotation.y=.7;if(emptyFor(-24,15,3.5))wrench(wrenchG,6.5);
  for(let i=0;i<4;i++){let g=group(41+i*2.7,0,extension?-39:-30);bevelBox(2.25,5.3,2.25,M([0x9c493a,0xf0bc50,0x3c7982,0x627177][i],.5),0,2.65,0,g);cyl(.6,.6,.46,black,0,5.5,0,g);box(1.95,2,.07,white,0,2.6,1.16,g);}
  // Painted service bay markings, oil-stained concrete and a low trolley of tools.

  const marking=canvasTexture(512,64,(c,w,h)=>{
    c.fillStyle=choose('#e4ac28','#fd5f35','#69d9ee');c.fillRect(0,0,w,h);c.fillStyle='#292e30';
    for(let x=-96;x<570;x+=64){c.beginPath();c.moveTo(x,0);c.lineTo(x+32,0);c.lineTo(x+88,64);c.lineTo(x+56,64);c.fill()}
    for(let i=0;i<1400;i++){c.fillStyle='#898c88a6';c.fillRect(rnd()*w,rnd()*h,1+rnd()*5,1+rnd()*1.6)}
  });
  marking.wrapS=T.RepeatWrapping;marking.repeat.x=4;
  const stripe=textured(marking,.95,.015);
  for(const z of [-36,36]){plane(70,1.5,stripe,0,.017,z);plane(58,.17,M(0xd6c18b),0,.019,z+Math.sign(z)*1.46)}
  const fluorescent=new T.MeshBasicMaterial({color:choose(0xffedc3,0xffd9a1,0xc5f1ff)});
  for(let i=0;i<4;i++){
    let x=-7.2+i*21.5;
    bevelBox(17.3,6,.5,metal,x,35,-52.98,scene);
    box(16.6,5.2,.19,fluorescent,x,35,-52.67,scene,false);
    box(16.7,.27,.28,metal,x,35,-52.48,scene,false);box(.27,5.4,.28,metal,x,35,-52.48,scene,false);
  }
  const decalTex=canvasTexture(512,240,(c,w,h)=>{
    c.fillStyle='#25323f';c.fillRect(0,0,w,h);c.fillStyle='#f1c75b';c.fillRect(0,9,w,8);c.fillRect(0,220,w,8);
    c.fillStyle='#ffedc2';c.font='1000 italic 83px system-ui';c.textAlign='center';c.fillText('SIDEKIN',256,114);
    c.fillStyle='#f3bf58';c.font='bold 40px system-ui';c.fillText('G A R A G E',256,176);
    for(let j=0;j<4;j++)for(let k=0;k<5;k++){c.fillStyle=(j+k)%2?'#fff5e0':'#25323f';c.fillRect(106+j*17,188+k*5,17,5);c.fillRect(336+j*17,188+k*5,17,5)}
  });
  const signMat=new T.MeshStandardMaterial({map:decalTex,roughness:.47,metalness:.18});
  mesh(new T.PlaneGeometry(21,9.85),signMat,25,19,-52.95,scene,false);
  function oilTin(x,z,rot=0){
    if(!safeCirc(x,z,2.7))return;
    let g=group(x,0,z);g.rotation.y=rot;grounded(x,z,7.9,7.9);
    cyl(2.42,2.42,6.5,M(0x9e4130,.46,.31),0,3.28,0,g,28);
    cyl(2.46,2.46,2.32,M(0xf3d182,.51,.2),0,3.28,0,g,28);
    for(let y of [.17,2.06,4.55,6.48])torus(2.42,.102,steel,0,y,0,g,Math.PI*.5);
    cyl(2.38,2.38,.09,metal,0,6.55,0,g,28);cyl(.39,.43,.18,steel,1.62,6.68,0,g,8);
    mesh(new T.PlaneGeometry(2.6,1.2),signMat,0,3.31,2.48,g,false);
  }
  oilTin(-12,-26,.28);oilTin(-6,-27,-.24);oilTin(23,6,-.45);
  const scars=canvasTexture(512,512,(c,w,h)=>{
    c.clearRect(0,0,w,h);
    for(let i=0;i<48;i++){
      c.lineWidth=.6+1.2*rnd();c.strokeStyle='#231e1166';c.beginPath();
      c.arc(85,412,269+rnd()*21+(i%2)*57,-2.34,.26);c.stroke();
    }
    for(let i=0;i<4000;i++){c.clearRect(rnd()*w,rnd()*h,1+rnd()*7,.3+rnd()*1.5)}
  });
  const skidMat=new T.MeshBasicMaterial({map:scars,transparent:true,opacity:.35,depthWrite:false});
  plane(18,18,skidMat,-8,.019,3,.17);plane(19,19,skidMat,21,.019,6,-1.92);
  const steelBits=[];
  for(let i=0;i<76;i++){
    const x=13+(rnd()-.5)*24,z=9+(rnd()-.5)*10;
    if(margin(x,z)<.75)continue;
    const r=.26+rnd()*.27;steelBits.push([x,r*.32,z,0,rnd()*Math.PI,0,r,r*.63,r,[0x9cabb3,0x7e8c92,0x82868c][i%3]]);
  }
  const fasteningShade=[];
  for(let i=0;i<48;i++){
    const p=sample(LEN*(i+.67)/48),off=(W/2+1.5+2.3*finish.random())*(i%2?1:-1);
    const x=p.x+p.rx*off,z=p.z+p.rz*off;
    if(margin(x,z)<1)continue;
    const radius=.24+.21*finish.random();
    steelBits.push([x,radius*.32,z,0,finish.random()*6.28,0,radius,radius*.63,radius,0xc5cbd1])
  }
  for(const [x,y,z,,,,r] of steelBits)fasteningShade.push([x,.011,z,-Math.PI/2,0,0,3.6*r,3.6*r,1]);
  field(finish.fastener,M(0xffffff,.33,.58),steelBits,true);
  field(new T.PlaneGeometry(),shade,fasteningShade);
  // Service wall. Numbered bays, moving shop fan and an open organizer.
  const bay=group(0,0,63);bay.rotation.y=Math.PI;
  box(160+extension,60,2,M(0x53616a,.7),-extension*.5,29.7,0,bay,false);
  for(let x=-72-Math.floor(extension/8)*8;x<=72;x+=8)box(.31,56,.23,metal,x,28,1.09,bay,false);
  for(let y of [2.9,18.5])box(154+extension,1.9,.23,enamel,-extension*.5,y,1.24,bay,false);
  for(let q=0;q<3;q++){
    const cabinet=group(-14+q*16,0,5,bay);
    bevelBox(15.73,13,7,metal,0,6.8,0,cabinet);
    for(let j=0;j<4;j++){
      box(14.98,2.65,.43,enamel,0,2.45+j*2.98,3.43,cabinet);
      box(9.7,.24,.49,steel,0,3.43+j*2.98,3.66,cabinet)
    }
    box(15.96,1,7.8,black,0,13.63,0,cabinet)
  }
  for(let j=0;j<10;j++){
    const x=11+(j%5)*2.85;
    cyl(.98,.98,3.34,[steel,enamel,pickupPaint][j%3],x,15.8,3.6+Math.floor(j/5)*2.56,bay,12);
    cyl(.61,.61,.61,black,x,17.66,3.6+Math.floor(j/5)*2.56,bay,12)
  }
  const stamp=canvasTexture(512,216,(c,w,h)=>{
    c.fillStyle='#1d2328';c.fillRect(0,0,w,h);c.fillStyle=choose('#ffbf48','#ff6043','#7ad9ff');
    c.fillRect(0,0,w,7);c.fillRect(0,h-7,w,7);
    c.font='900 italic 124px sans-serif';c.textAlign='center';c.fillText('BOX 0'+(variant+1),256,151,467)
  });
  mesh(new T.PlaneGeometry(25,10.5),new T.MeshStandardMaterial({map:stamp}),4,27,1.72,bay,false);
  const fan=group(32,0,9,bay);fan.rotation.y=-.32;
  bevelBox(12,.94,6,metal,0,.53,0,fan);
  for(let d of [-1,1]){
    box(.69,10.4,.83,steel,d*8.48,5.6,0,fan).rotation.z=-d*.24;
    torus(8.23,.41,enamel,0,10.96,d*1.86,fan)
  }
  const rotor=group(0,10.96,0,fan);dynamic.push(rotor);
  for(let j=0;j<6;j++){
    const a=j*Math.PI/3;
    const blade=mesh(new T.SphereGeometry(1,12,6),metal,4.29*Math.cos(a),4.29*Math.sin(a),0,rotor,false);
    blade.scale.set(3.8,1.81,.24);blade.rotation.set(.31,0,a+.19,'ZXY');
  }
  for(let j=0;j<10;j++)box(.101,16.22,.17,steel,0,10.96,2.21,fan,false).rotation.z=j*Math.PI*.1;
  for(let r of [3,5.6,7.1])torus(r,.088,steel,0,10.96,2.22,fan);
  cyl(1.68,1.68,.76,enamel,0,10.96,2.35,fan,20).rotation.x=Math.PI*.5;
  animated.push(t=>{rotor.rotation.z=t*4.45});
  grounded(-32,54,20,11);
  if(extension){
    // A second service area on the far side of the long runs.
    for(const side of [-1,1]){
      plane(80,1.5,stripe,75,.017,side*36);
      plane(80,.17,M(0xd6c18b),75,.019,side*37.46);
    }
    plane(72,1.5,stripe,116,.017,0,Math.PI/2);
    plane(19,19,skidMat,70,.019,4,1.87);plane(18,18,skidMat,104,.019,-9,-.6);
    // Roll-up door and the packing rails on either side of the tire racks.
    const shutter=group(106,0,-53.6);
    box(78,45,1.2,metal,0,22.5,0,shutter,false);
    for(let y=2;y<45;y+=4)box(76,3.7,.34,steel,0,y,.64,shutter,false);
    for(const side of [-1,1]){
      box(1.6,45,2.2,pickupPaint,side*38,22.5,.8,shutter,false);
      box(1.8,9,2.3,enamel,side*38,4.5,.81,shutter,false);
      box(26,4.2,.21,fluorescent,side*17,35,.89,shutter,false);
      for(let i=-1;i<=1;i++)box(.37,4.3,.3,metal,side*17+6.5*i,35,1,shutter,false);
    }
    decal(26,12,(c,w,h)=>{
      c.fillStyle='#213849';c.fillRect(0,0,w,h);
      c.fillStyle='#ffbf43';c.fillRect(0,9,w,12);c.fillRect(0,h-21,w,12);
      c.textAlign='center';c.font='900 italic 117px system-ui';c.fillStyle='#fff6df';
      c.fillText('PNEUS',w/2,149,441);
      for(let j=0;j<20;j++)for(let k=0;k<2;k++)if((j+k)%2)c.fillRect(56+j*20,175+k*20,20,20);
    },shutter,0,22,1.1);
    for(const x of [79,96,113]){
      box(16.7,.75,9,pickupPaint,x,1.1,-46,scene,false);
      for(const s of [-1,1])box(.5,9,1.1,metal,x+8.2*s,4.5,-49,scene,false);
      for(let i=-1;i<=1;i++){
        const tire=mesh(new T.TorusGeometry(3.05,1.18,7,20),finish.tread,x+i*4.82,5.74,-46);
        tire.rotation.y=Math.PI/2;tire.scale.z=1.86;
      }
      grounded(x,-46,23,15);
    }
    mesh(new T.PlaneGeometry(27,12.6),signMat,-88,26,1.7,bay,false);
    // Socket set in a recessed carrier, next to a ratchet with a rubber grip.
    const red=M(0x9e4130,.46,.31);
    if(safeRect(41,3,13.5,7.5,-.2)){
      const kit=group(41,0,3);kit.rotation.y=-.2;grounded(41,3,20,12,-.2);
      bevelBox(13.5,.9,7.5,red,0,.45,0,kit);
      box(12.9,.13,6.9,black,0,.92,0,kit);
      for(const s of [-1,1])box(1.19,.75,.3,steel,s*3.7,.57,3.77,kit);
      for(let j=0;j<7;j++){
        const x=-5.13+j*1.7,r=.42+j*.064,h=.81+j*.12;
        cyl(r,r,h,steel,x,1+h*.5,-1.6,kit,12);
        cyl(r*.72,r*.72,.04,black,x,1+h,-1.6,kit,6);
      }
      cyl(1.12,1.12,.62,steel,-4.46,1.33,1.36,kit,16);
      cyl(.51,.51,.3,metal,-4.46,1.77,1.36,kit,6);
      box(6.5,.44,.68,steel,-.49,1.31,1.36,kit);
      bevelBox(4.92,.78,1.08,enamel,3.37,1.4,1.36,kit);
      for(let i=0;i<5;i++)box(.3,.83,1.12,black,1.76+i*.77,1.4,1.36,kit);
    }

    // Hydraulic trolley jack inside the turn around the pickup.
    if(safeRect(88,0,13.6,6.6,-.31)){
      const jack=group(88,0,0);jack.rotation.y=-.31;grounded(88,0,23,11,-.31);
      box(12.7,.66,4.2,metal,0,.89,0,jack);
      for(const s of [-1,1]){
        bevelBox(13.55,1.51,.49,red,0,1.43,2.08*s,jack);
        for(const x of [-5.24,5.24]){
          cyl(1.08,1.08,.89,black,x,1.08,2.81*s,jack,16).rotation.x=Math.PI*.5;
          cyl(.47,.47,.98,steel,x,1.08,2.81*s,jack,8).rotation.x=Math.PI*.5;
        }
        box(7.5,.93,.48,enamel,.68,2.7,s*1.3,jack).rotation.z=.34;
      }
      cyl(1.64,1.53,.52,metal,4.15,4.04,0,jack,16);
      cyl(1.37,1.37,.17,black,4.15,4.35,0,jack,16);
      cyl(.63,.63,4.1,steel,-.14,2.15,0,jack,12).rotation.z=-1.2;
      const arm=group(-4.86,1.58,0,jack);arm.rotation.z=1.04;
      cyl(.34,.34,7.8,red,0,3.9,0,arm,12);
      cyl(.47,.47,2.64,black,0,7.15,0,arm,12);
      for(const s of [-1,1])cyl(.49,.49,.17,enamel,0,7.15+s*1.19,0,arm,12);
    }

    if(safeCirc(60,-24,5.1)){tyre(60,-24,5,2);grounded(60,-24,15,15)}
    oilTin(48,-23,-.43);oilTin(52,-29,.13);
    // Horizontal air tank and coiled hose, well behind the shoulder.
    const air=group(64,0,42);air.rotation.y=Math.PI;grounded(64,42,25,13);
    cyl(3.48,3.48,12.5,red,0,4.19,0,air,24).rotation.z=Math.PI*.5;
    for(const s of [-1,1]){
      const cap=mesh(new T.SphereGeometry(3.48,16,8),red,6.25*s,4.19,0,air);
      cap.scale.x=.51;
      cyl(3.58,3.58,.39,steel,5.8*s,4.19,0,air,24).rotation.z=Math.PI*.5;
      cyl(1.23,1.23,6,black,5.1*s,1.23,0,air,16).rotation.x=Math.PI*.5;
      cyl(.52,.52,6.2,steel,5.1*s,1.23,0,air,8).rotation.x=Math.PI*.5;
    }
    bevelBox(7,2.1,4,metal,-1.8,8.24,0,air);
    for(let j=0;j<6;j++)box(.32,1.93,3.9,steel,-4.45+j*.95,8.57,.17,air);
    cyl(.34,.34,2.4,steel,3.71,8.21,0,air,10);
    cyl(1.27,1.27,.73,metal,3.71,9.85,.07,air,20).rotation.x=Math.PI*.5;
    cyl(1.06,1.06,.17,white,3.71,9.85,.43,air,20).rotation.x=Math.PI*.5;
    box(.16,1.2,.13,red,4,10.12,.55,air).rotation.z=-.75;
    mesh(new T.PlaneGeometry(5.7,2.3),signMat,-1,4.17,3.5,air,false);
    for(const x of [7.31,7.94,8.57])mesh(new T.TorusGeometry(3.37,.32,7,20),enamel,x,3.71,0,air).rotation.y=Math.PI*.5;
  }
  // Roll a loose tire across a straight and slide on oil; avoid metal sockets.
  movingOnTrack(.32,3.4,1.35,()=>{let g=group(0,0,0);torus(.92,.39,finish.tread,0,0,0,g);cyl(.61,.61,.33,steel,0,0,0,g).rotation.x=Math.PI/2;for(let i=0;i<5;i++){let a=i*Math.PI*2/5,b=box(.1,1.05,.4,black,0,0,0,g);b.rotation.z=a}return g},1,.81);
  movingOnTrack(variant===0?.884:.83,3.1,1.1,()=>{let g=group(0,0,0);let n=mesh(finish.nut,steel,0,0,0,g);n.scale.set(1.15,.65,1.15);n.rotation.x=Math.PI/2;return g},.1,.73);
  hazard(.57,2.8,1.36,(x,z)=>{let g=group(x,0,z);let n=mesh(finish.nut,steel,0,.38,0,g);n.scale.set(1.34,.76,1.34);return g});puddleAt(.25,-2.1,2.6,0x342c24,1.0);puddleAt(.69,2.1,2.15,0x38312a,.9);
 }
 else {
  // Garden landscape. Textured loam, patio border, fence, tall lush greenery.
  // Extend only the east end of the first garden. Keep the west end and
  // texture density fixed, and end the fence on a full 4.2-unit board.
  const extension=variant===0?63:0,midX=extension*.5;
  const timber=choose(0xcbab76,0xf2d8b6,0xab6240);
  const crowns=choose([0x3c693a,0x5e8e35,0x729c46],[0xcf7291,0xf7a9ad,0xffc8bb],[0x8d4828,0xda6731,0xf0a73c]);
  const turf=canvasTexture(1024,768,(c,w,h)=>{
    c.fillStyle=choose('#607c37','#759145','#667130');c.fillRect(0,0,w,h);
    for(let i=0;i<1500;i++){const x=rnd()*w,y=rnd()*h,r=13+rnd()*48,g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,i%2?'#8c9d3e58':'#263d1845');g.addColorStop(1,'#617c3800');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
    for(let i=0;i<48000;i++){const x=rnd()*w,y=rnd()*h;
      c.strokeStyle=['#e1cf5e52','#4361239b','#a4bd4a47','#2d451f63'][i%4];
      c.beginPath();c.moveTo(x,y);c.lineTo(x+rnd()*6-3,y+1+rnd()*6);c.stroke()}
  });
  turf.wrapS=turf.wrapT=T.RepeatWrapping;turf.repeat.set(2+extension/71.5,2);plane(143+extension,100,textured(turf,.97,.10),midX,-.015,0);
  const lawn=stoneTex('#69864d',['#9eac5d32','#38562e30','#7e9d5d3d']);lawn.wrapS=lawn.wrapT=T.RepeatWrapping;lawn.repeat.set(4+extension/57.5,4);plane(230+extension,180,textured(lawn,.99,.09),midX,-.07,0);
  const patio=tiledTex(['#b4a58a','#b3a686','#c6b99c'],'#736b54',8);patio.wrapS=patio.wrapT=T.RepeatWrapping;patio.repeat.set(2+extension/80,1);plane(160+extension,17,textured(patio,.84,.12),midX,.015,50);
  gardenFence({T,canvasTexture,box,mesh,group,variant,timber,scene,mat,extension});
  const {clay,earth,foliage,leaves:potLeaves,blade}=gardenFinish(T,canvasTexture,variant);
  const frondGeo=new T.SphereGeometry(1,10,6);
  function frond(r,m,x,y,z,parent){let g=mesh(frondGeo,m,x,y,z,parent);g.scale.setScalar(r);return g}
  // Tree crowns never come closer than the fence. Share a lighter
  // silhouette here to leave room for detail near the longer driving line.
  const canopy=extension?new T.SphereGeometry(1,14,8):null;
  function tree(x,z,scale=1){
    const g=group(x,0,z);
    cyl(1.25*scale,2.1*scale,20*scale,M(0x795640,.99),0,10*scale,0,g,14);
    for(let i=0;i<7;i++){
      const a=i*2.399,r=(3.0+rnd()*4)*scale,h=20*scale+rnd()*7*scale;
      const args=[M(crowns[i%3],.95),Math.cos(a)*r,h,Math.sin(a)*r,g];
      const crown=canopy?mesh(canopy,...args):ball(5.8*scale,...args);
      crown.scale.set(1.12,.91,1.18);
      if(canopy)crown.scale.multiplyScalar(5.8*scale)
    }
    return g
  }
  tree(-60,-62,1.5);tree(10,-61,1.4);tree(55,-60,1.7);tree(63,57,1.6);
  tree(-14,59,1.47);tree(24,59,1.24);tree(-51,60,1.6);tree(85+extension,1,1.42);tree(-84,-2,1.54);
  if(extension){
    tree(109,-61,1.42);tree(116,57,1.52);
  }
  // Clustered foliage and flowers in front of the wooden border.
  const hedge=[],rosebuds=[];
  const hedgeCount=43+Math.floor(extension/3.1);
  for(let j=0;j<2*hedgeCount+(extension?25:0);j++){
    const east=j>=2*hedgeCount;
    const x=east?130+Math.sin(.73*j):(j%hedgeCount)*3.1-65;
    const z=east?(j-2*hedgeCount-12)*3.2:(j<hedgeCount?-1:1)*(43.7+1.3*Math.sin(.92*j));
    const h=2.2+2.8*(.5+.5*Math.sin(1.8*j));
    hedge.push([x,1.15,z,0,j,0,2.9,h,3.1,choose([0x2a6735,0x558039,0x457634],[0x668f40,0x538747,0x6b9c4b],[0x487632,0x689039,0x587136])[j%3]]);
    for(let i=0;i<9;i++){
      const a=i*2.39996+j,d=.43+.203*i;
      rosebuds.push([x+Math.cos(a)*d,1.14+h*Math.sqrt(1-d*d/8.41),z+Math.sin(a)*d,0,a,0,.46,.43,.51,choose([0xfc9e46,0xfed755,0xffe39b],crowns,[0xf57032,0xf7ad29,0xd53f25])[j%3]])
    }
  }
  field(new T.SphereGeometry(1,10,6),foliage,hedge);
  field(extension?new T.OctahedronGeometry(1):new T.IcosahedronGeometry(1,0),M(0xffffff,.74),rosebuds);
  // A painted bird house and perching rail on the fence.
  for(const [x,z] of [[-23,-43],[27,43],[-48,43]]){
    const birdhouse=group(x,0,z);birdhouse.rotation.y=z>0?Math.PI:0;
    const roof=M(choose(0xa93d2b,0x2c7290,0x304149),.79);
    cyl(.5,.63,8,M(0xb78253),0,4,0,birdhouse,12);
    bevelBox(5,5,4,white,0,10.5,0,birdhouse);
    bevelBox(6.3,.49,5.3,roof,0,8.1,0,birdhouse);
    for(let a of [-1,1])box(4.37,.45,5.5,roof,a*1.5,13.7,0,birdhouse).rotation.z=-a*.76;
    box(3.5,3.5,3.98,white,0,12.99,0,birdhouse).rotation.z=Math.PI*.25;
    cyl(.95,.95,.1,black,0,11.2,2.05,birdhouse,24).rotation.x=Math.PI*.5;
    cyl(.2,.2,1.62,roof,0,9.34,2.61,birdhouse,10).rotation.x=Math.PI*.5;
  }
  // Garden planters are real 3D objects with stems and leaves.
  function plant(x,z,r,flower=false){grounded(x,z,3.1*r,3.1*r);let g=group(x,0,z),pot=clay;cyl(r,r*.73,r*1.37,pot,0,r*.685,0,g,32);cyl(r*1.07,r*1.07,r*.15,M(0xc3875e,.82),0,r*1.36,0,g,32);cyl(r*.92,r*.92,.13,earth,0,r*1.44,0,g,32);for(let i=0;i<11;i++){let a=i*2.399,rp=r*(.28+rnd()*.4),h=r*(1.25+rnd()*1.1);let leaf=group(Math.cos(a)*rp,r*1.45,Math.sin(a)*rp,g);leaf.rotation.y=-a;leaf.rotation.z=(i%2?1:-1)*(.34+rnd()*.60);cyl(.065*r,.07*r,h,M(0x50743b),0,h/2,0,leaf,8);let l=mesh(blade,potLeaves[i%3],0,h*.76,0,leaf);l.scale.set(r*.28,h*.57,r*.08);l.rotation.y=.18*Math.sin(4*i+.7*x);if(flower&&i%3===0){let f=group(0,h,0,leaf);for(let k=0;k<6;k++){let angle=k*Math.PI/3;let petal=frond(r*.17,M(i%2?0xf4c650:0xe18b67,.61),Math.cos(angle)*r*.33,0,Math.sin(angle)*r*.33,f);petal.scale.multiply(new T.Vector3(1.7,.45,.9));petal.rotation.y=-angle}frond(r*.18,M(0x674e31),0,.12*r,0,f)}}return g}
  for(let [x,z,r] of [[-18,4,4],[17,-3,4.5],[0,3,3.2],[26,5,3.4],[-42,-30,3], [42,-29,3.5],[-47,27,2.8],[43,27,3.8]])if(safeCirc(x,z,r+1)){const plantGroup=plant(x,z,r,true);if(variant===1&&x===43)plantGroup.scale.y=.61}
  const pond=extension&&emptyFor(73,0,10);
  const nearPond=(x,z)=>pond&&((x-73)/9.6)**2+(z/6.6)**2<1;
  if(extension){
    // Folded paper pinwheel. All four painted sails and their ivory trim
    // rotate as a single mesh. Only the axle and the stake cast static shade.
    const stand=group(124,0,6);
    stand.rotation.y=-1.79;
    grounded(124,6,8,8);
    cyl(2.34,1.62,2.95,clay,0,1.475,0,stand,24);
    cyl(2.42,2.42,.33,M(0xc3875e,.82),0,2.96,0,stand,24);
    cyl(2.19,2.19,.12,earth,0,3.1,0,stand,24);
    cyl(.21,.31,8.2,M(0xb78253),0,7.05,0,stand,10);
    cyl(.25,.25,2.9,steel,0,10.8,1,stand,10).rotation.x=Math.PI*.5;
    const paper=[],pigments=[];
    const edging=new T.Color(0xfff3d4);
    function point(a,x,y,z,c,b){
      paper.push(x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),z);
      pigments.push(c.r*b,c.g*b,c.b*b)
    }
    for(let i=0;i<4;i++){
      const a=i*Math.PI*.5;
      const ink=new T.Color([0xef2643,0x04a5c4,0xffb512,0x4260da][i]);
      // Outer corner, straight edge, then the curl back towards the hub.
      const fold=[[5.95,0,.03,1],[3,2.95,.05,.98],[2,3.8,.49,.86],
        [1.28,4,.98,.74],[.73,3.54,1.46,.62],[.33,2.37,1.64,.56],[.1,.54,1.35,.45]];
      for(let j=1;j<fold.length;j++){
        const p=fold[j-1],q=fold[j];
        for(const [u,v,col] of [[0,.79,ink],[.79,.86,edging],[.86,1,ink]]){
          for(const [r,s] of u?[[p,u],[p,v],[q,v],[p,u],[q,v],[q,u]]:[[p,u],[p,v],[q,v]])
            point(a,r[0]*s,r[1]*s,.62*(1-s)+r[2]*s,col,r[3]);
        }
      }
    }
    const sails=new T.BufferGeometry();
    sails.setAttribute('position',new T.Float32BufferAttribute(paper,3));
    sails.setAttribute('color',new T.Float32BufferAttribute(pigments,3));
    sails.computeVertexNormals();
    const wheel=mesh(sails,new T.MeshStandardMaterial({vertexColors:true,roughness:.42,side:T.DoubleSide}),0,10.8,.59,stand,false);
    frond(.83,white,0,10.8,1.89,stand).scale.z=.36;
    frond(.47,M(0xf5a631,.48),0,10.8,2.24,stand);
    dynamic.push(wheel);
    animated.push(t=>{wheel.rotation.z=.79*t+.33*Math.sin(t*.86)});

    // Sunflowers face the road at three points around the far bend. The
    // petal whorls, leaves and seed disks share one batch, stems another.
    const blooms=[],stems=[];
    function sunflower(x,z,h,yaw){
      const k=h*.118;
      if(!emptyFor(x,z,3*k))return;
      grounded(x,z,4.8*k,4.8*k);
      stems.push([x,h*.5,z,0,0,0,.16*k,h,.16*k]);
      for(let i=0;i<5;i++){
        const a=yaw+i*2.4,d=k*(1.26-i*.08);
        blooms.push([x+Math.sin(a)*d,h*(.19+i*.118),z+Math.cos(a)*d,-.42,a,0,
          d*.54,.18*k,d*1.21,[0x466c2c,0x759932,0x83ad34][i%3]])
      }
      for(let j=0;j<19;j++){
        const a=j*Math.PI*2/19,d=(j%2?1.58:1.37)*k;
        blooms.push([x-Math.cos(yaw)*Math.sin(a)*d,h+Math.cos(a)*d,z+Math.sin(yaw)*Math.sin(a)*d,
          0,yaw,a,.384*k,1.05*k,.123*k,[0xffac14,0xffde33,0xffbd0d][j%3]])
      }
      for(const [d,r,col] of [[-.24,1.06,0x689135],[0,.98,0x984715],[.13,.82,0x562610]]){
        blooms.push([x+Math.sin(yaw)*d*k,h,z+Math.cos(yaw)*d*k,0,yaw,0,r*k,r*k,.35*k,col])
      }
    }
    for(const args of [
      [122,16,9.1,-1.82],[119,13,6.3,-1.36],[123,32,8.5,-2.04],[117,31,5.6,-1.75],
      [119,-26,7.2,-.83],[122,-31,10,-.68],[116,-33,5.8,-.71],
      [69,38,6.7,-2.93],[64,39,8.3,-3.45],[59,37,5.4,-3.05],
      [84,-37,7.7,.3],[89,-39,6.5,-.2],[92,-36,4.7,.25]
    ])sunflower(...args);
    // Low pond inside the bend. The lily pads and water are decorative,
    // leaving the traction model and steering untouched.
    if(pond){
      const water=canvasTexture(256,256,(c,w,h)=>{
        const g=c.createRadialGradient(117,114,5,128,128,128);
        g.addColorStop(0,'#67c8c9');g.addColorStop(.58,'#2a959c');
        g.addColorStop(.85,'#1d686f');g.addColorStop(1,'#163a38');
        c.fillStyle=g;c.fillRect(0,0,w,h);
        for(let i=0;i<71;i++){
          c.beginPath();c.lineWidth=1+i%3*.29;
          c.strokeStyle=i%3?'#acf6f338':'#15505442';
          c.arc(130+47*Math.sin(i*2),117+51*Math.cos(i*.9),6+(i*37)%52,i*2.4,i*2.4+.67);
          c.stroke()
        }
      });
      const surface=mesh(new T.CircleGeometry(1,40),new T.MeshStandardMaterial({
        map:water,roughness:.22,metalness:.14,envMapIntensity:.57
      }),73,.17,0,scene,false);
      surface.rotation.x=-Math.PI*.5;
      surface.scale.set(8,5,1);
      grounded(73,0,21,15);
      for(let i=0;i<34;i++){
        const a=i*Math.PI/17,k=.87+.16*Math.sin(i*4.1);
        blooms.push([73+8*Math.cos(a),.17,5*Math.sin(a),.32*Math.sin(i),-a,0,
          k,k*.49,1.04*k,[0x88755b,0xa89c84,0xbda788,0x827e70][i%4]])
      }
      const pads=[];
      for(const [x,z,r,flower] of [[68,-.4,1.34,1],[69.3,-2,.83],[70,2.1,.94],
         [76,1.9,1.41,1],[78.2,.35,1.08],[75,-2.1,.85],[77.1,-2,.69]]){
        pads.push([x,.22,z,-Math.PI*.5,x,0,r,r,1,flower?0x77ab37:0x43813d]);
        if(!flower)continue;
        for(let i=0;i<12;i++){
          const a=i*Math.PI/6,d=i%2?.38:.28;
          blooms.push([x+Math.sin(a)*d,.41,z+Math.cos(a)*d,i%2?-.32:-.73,a,0,.17,.11,.36,
            i%2?0xed69a5:0xffe0e9])
        }
        blooms.push([x,.53,z,0,0,0,.25,.18,.25,0xffb625])
      }
      field(new T.CircleGeometry(1,15,.25,5.83),M(0xffffff,.81),pads);
    }
    field(new T.CylinderGeometry(.73,1,1,6),M(0x54812c),stems);
    field(new T.SphereGeometry(1,7,4),M(0xffffff,.81),blooms);
  }
  // Watering can with handle, tapered nozzle, and green hose.
  if(safeCirc(-13,-6,4.0)){let can=group(-13,0,-6);cyl(3.65,3.3,4.8,M(0x55958a,.47,.13),0,2.4,0,can,36);torus(2.8,.33,M(0x55958a,.47),0,5.4,0,can);tube([[2.7,1,0],[4.4,2.6,0],[7,4.9,0]],.48,M(0x55958a,.47),can);let head=cyl(1.0,.45,.68,steel,7,4.95,0,can);head.rotation.z=Math.PI*.28;circ(-13,-6,3.65)}
  // Sprinkler head and rotating water droplets near the dirt circuit.
  const sprayAt=variant===2?.465:.40;
  let sp=sample(LEN*sprayAt),sx=sp.x-sp.rx*(W/2+4.0),sz=sp.z-sp.rz*(W/2+4.0),sprinkler=group(sx,0,sz);cyl(1.2,1.5,.35,M(0x303d37),0,.175,0,sprinkler);cyl(.55,.63,1.1,M(0x557260,.42,.25),0,.85,0,sprinkler);let rotor=group(0,1.5,0,sprinkler);box(3.7,.22,.22,M(0x647a65,.5),0,0,0,rotor);for(let side of [-1,1])box(.31,.32,.35,M(0xcead53),side*1.85,0,0,rotor);
  const dropMat=new T.MeshBasicMaterial({color:0xbcebf0,transparent:true,opacity:.65,depthWrite:false});let drops=new T.InstancedMesh(new T.SphereGeometry(.09,6,5),dropMat,60);scene.add(drops);const dummy=new T.Object3D();
  animated.push(t=>{rotor.rotation.y=t*1.7;for(let k=0;k<60;k++){let frac=(t*.8+k/60)%1,a=t*1.7+k*.23,dist=1.8+frac*8.4;dummy.position.set(sx+Math.cos(a)*dist,1.55+6.9*frac*(1-frac),sz+Math.sin(a)*dist);dummy.scale.set(1,1.6,1);dummy.updateMatrix();drops.setMatrixAt(k,dummy.matrix)}drops.instanceMatrix.needsUpdate=true});dynamic.push(rotor,drops);circ(sx,sz,1.45);
  const hoseEnd=extension?[[124,.17,-5],[131,.2,-16]]:[[47,.2,5],[49,.3,-22]];
  tube([[sx,0.4,sz],[sx+3,.17,sz+2],[sx+5,.17,sz-4],...hoseEnd],.16,M(0x3f7355,.8));
  // Folded blades with deep green roots, irregular gold tips and a light breeze.
  const bladePos=[],bladeColor=[];
  for(let i=0;i<(extension?5:6);i++){
    const a=i*2.39996,dx=Math.sin(a),dz=Math.cos(a),x=dx*.16,z=dz*.16;
    const h=.56+rnd()*.76,bend=.17+rnd()*.28,width=.061+rnd()*.07;
    const l=[x-dz*width,0,z+dx*width],r=[x+dz*width,0,z-dx*width],
          m=[x+dx*bend*.37-dz*width*.57,h*.65,z+dz*bend*.37+dx*width*.57],
          n=[x+dx*bend*.37+dz*width*.57,h*.65,z+dz*bend*.37-dx*width*.57],
          tip=[x+dx*bend,h,z+dz*bend];
    bladePos.push(...l,...r,...m,...m,...r,...n,...m,...n,...tip);
    const root=[.19,.27,.12],mid=[.68,.79,.52],end=[1,.99,.71];
    bladeColor.push(...root,...root,...mid,...mid,...root,...mid,...mid,...mid,...end);
  }
  const bladeGeo=new T.BufferGeometry();
  bladeGeo.setAttribute('position',new T.Float32BufferAttribute(bladePos,3));
  bladeGeo.setAttribute('color',new T.Float32BufferAttribute(bladeColor,3));bladeGeo.computeVertexNormals();
  const bladeMat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,emissive:0x142006});
  const gust={value:0};
  bladeMat.onBeforeCompile=shader=>{
    shader.uniforms.grassTime=gust;
    shader.vertexShader='uniform float grassTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n transformed.x += position.y * position.y * .063 * sin(grassTime + instanceMatrix[3].z * .29 + instanceMatrix[3].x * .13);');
  };
  animated.push(t=>{gust.value=t*1.7});
  const blades=[],palette=choose([0x98bb39,0x81a438,0x849e2c,0x678d31,0xc5c352,0xbed153],
    [0x8aca48,0x78b54b,0x8aa730,0x5d9445,0xced961,0xbada69],
    [0x91ab3a,0x838d2e,0x84a446,0x658946,0xc8b84f,0xceab48]);
  function clump(x,z,scale,side){
    const near=margin(x,z);if(near<.58||z>40.9||nearPond(x,z))return;
    const shade=Math.sin(x*.42+z*.34)*Math.sin(z*.26);
    const wid=(.76+.85*rnd())*Math.min(1,near*.82);
    const h=scale*(.75+.48*rnd()+shade*.18)*Math.min(1,near/1.85);
    blades.push([x,-.026,z,0,rnd()*6.28,0,wid,h,wid,palette[Math.min(5,Math.max(0,Math.floor(rnd()*4.1+shade*1.7+(side?1:0))))]]);
  }
  for(let i=0;i<(extension?5100:4000);i++)clump(midX+(rnd()-.5)*(119+extension),(rnd()-.5)*85,1.27,false);
  const vergeCount=extension?1970:1420;
  for(let side of [-1,1])for(let i=0;i<vergeCount;i++){
    const p=sample((i+rnd())*LEN/vergeCount),d=side*(W/2+.61+Math.pow(rnd(),1.7)*4.8);
    clump(p.x+p.rx*d,p.z+p.rz*d,1.22,true);
  }
  field(bladeGeo,bladeMat,blades);
  // Low wild daisies and broad paired leaves along the verge.
  const petals=[],stalks=[],leaves=[],hearts=[];
  const flowerPalette=choose([0xfff1bf,0xfffae5,0xffcc27,0xff9860,0xfff8d7],
    [0xf48399,0xffb7dc,0xee619b,0xffe9ee,0xc594f3],
    [0xed9f28,0xffda57,0xe9522d,0xed763a,0xfaf0cc]);
  const bloomCount=extension?164:117;
  for(let i=0;i<bloomCount;i++){
    const p=sample((i+rnd())*LEN/bloomCount),d=(rnd()<.5?1:-1)*(W*.5+2.1+rnd()*8);
    const x=p.x+p.rx*d,z=p.z+p.rz*d;
    if(margin(x,z)<1.55||nearPond(x,z))continue;
    const h=1.04+rnd()*1.12,a=i*2.39996,col=flowerPalette[i%5];
    stalks.push([x,h/2,z,0,0,0,.042,h,.042]);
    for(let j=0;j<2;j++){let ang=a+j*Math.PI;
      leaves.push([x+Math.sin(ang)*.3,h*.61,z+Math.cos(ang)*.3,-.53,ang,0,.14,.034,.51,0x8fb753]);
    }
    if(i%3===2)continue;
    for(let j=0;j<7;j++){
      let ang=a+j*Math.PI*2/7;
      petals.push([x+Math.sin(ang)*.24,h+.065,z+Math.cos(ang)*.24,-.24,ang,0,.122,.048,.265,col]);
    }
    hearts.push([x,h+.065,z,0,a,0,.175,.112,.175]);
  }
  field(new T.CylinderGeometry(.63,1,1,4),M(0x54812c),stalks);
  field(new T.SphereGeometry(1,5,3),M(0xffffff,.81),leaves);
  field(new T.SphereGeometry(1,6,3),M(0xffffff,.73),petals,true);
  field(new T.SphereGeometry(1,7,4),M(0xf6a927),hearts);
  // Butterflies. Two independently hinged wings and a narrow body per insect.
  const wingPattern=canvasTexture(112,144,(c,w,h)=>{
    c.clearRect(0,0,w,h);
    function lobe(cx,cy,rx,ry,tilt){
      c.fillStyle='#302329';c.beginPath();c.ellipse(cx,cy,rx,ry,tilt,0,Math.PI*2);c.fill();
      c.fillStyle=choose('#f8891f','#64c6ff','#ffdf65');c.beginPath();c.ellipse(cx,cy,rx*.82,ry*.82,tilt,0,Math.PI*2);c.fill();
      c.fillStyle='#fff9da';
      for(let i=0;i<8;i++){
        const a=i*.72;
        c.beginPath();c.arc(cx+.89*(rx*Math.cos(a)*Math.cos(tilt)-ry*Math.sin(a)*Math.sin(tilt)),cy+.89*(rx*Math.cos(a)*Math.sin(tilt)+ry*Math.sin(a)*Math.cos(tilt)),2.1,0,Math.PI*2);c.fill()
      }
    }
    lobe(39,100,35,34,.13);lobe(57,53,61,35,-.64);
    c.fillStyle='#302329';c.fillRect(0,57,10,41);
    for(const [x,y] of [[24,39],[42,19],[69,10],[101,33],[77,63],[66,89],[53,121],[24,128]]){
      c.lineWidth=2;c.strokeStyle='#3f2435';c.beginPath();c.moveTo(5,81);c.quadraticCurveTo(x*.7,66+(.15*y),x,y);c.stroke()
    }
  });
  const wingMat=new T.MeshBasicMaterial({map:wingPattern,side:T.DoubleSide,alphaTest:.45});
  const wingGeo=new T.PlaneGeometry(.92,1.3);wingGeo.rotateX(-Math.PI*.5);wingGeo.translate(.46,0,0);
  const wings=new T.InstancedMesh(wingGeo,wingMat,18),bodies=new T.InstancedMesh(new T.SphereGeometry(1,7,4),black,9);
  scene.add(wings,bodies);dynamic.push(wings,bodies);
  const wingPose=new T.Object3D(),bodyPose=new T.Object3D();
  const flowerSpots=hearts.length?hearts:[[0,2,7]];
  function flutter(t){
    for(let i=0;i<9;i++){
      const [x,y,z]=flowerSpots[i*19%flowerSpots.length],a=t*(.63+.039*i)+2.4*i;
      const r=2.05+1.86*Math.cos(a*.61+i);
      const flap=.32+.83*Math.sin(t*(20+i*.62)+i);
      bodyPose.position.set(x+r*Math.sin(a),y+1.12+.8*Math.cos(a*1.61)+.21*Math.sin(6*a),z+r*Math.cos(a));
      bodyPose.rotation.set(.29*Math.sin(2*a),a+Math.PI*.5,.21*Math.sin(3*a),'YXZ');
      bodyPose.scale.set(.07,.072,.45);bodyPose.updateMatrix();bodies.setMatrixAt(i,bodyPose.matrix);
      for(let side=0;side<2;side++){
        wingPose.position.copy(bodyPose.position);
        wingPose.rotation.set(bodyPose.rotation.x,bodyPose.rotation.y,bodyPose.rotation.z+(side?flap:Math.PI-flap),'YXZ');
        wingPose.updateMatrix();wings.setMatrixAt(i*2+side,wingPose.matrix)
      }
    }
    wings.instanceMatrix.needsUpdate=bodies.instanceMatrix.needsUpdate=true
  }
  flutter(0);wings.frustumCulled=bodies.frustumCulled=false;animated.push(flutter);
  // Garden boulders and flower boxes beyond the driving area.
  for(let i=0;i<(extension?81:58);i++){let x=midX+(rnd()-.5)*(100+extension),z=(rnd()-.5)*72;if(!emptyFor(x,z,1.1)||nearPond(x,z))continue;let g=pebble(.4+rnd()*.75,M([0x9c9180,0x807f73,0xb1a593][i%3],.98),x,.24,z);g.scale.set(1.2,.59,.85)}
  grounded(-52,1,17,17);const basket=group(-52,0,1);cyl(5.6,4.4,7,M(0xa1926b,.99),0,3.5,0,basket,24);for(let j=0;j<7;j++)torus(4.5+j*.14,.11,M(0xc3b58b),0,j+.45,0,basket,Math.PI/2);
  // Soccer ball crossing the path and scattered stones; wet mud near sprinkler.
  movingOnTrack(.11,3.7,1.4,()=>{
    const g=group(0,0,0),patchMat=M(0x2f383b),patchGeo=new T.CylinderGeometry(.438,.448,.085,5);
    ball(1.4,M(0xf0ebd7,.64),0,0,0,g);
    const axis=V(0,1,0),phi=1.61803399;
    for(let a of [-1,1])for(let b of [-phi,phi])for(const v of [V(0,a,b),V(a,b,0),V(b,0,a)]){
      v.normalize();const patch=mesh(patchGeo,patchMat,v.x*1.36,v.y*1.36,v.z*1.36,g);patch.quaternion.setFromUnitVectors(axis,v)
    }
    return g
  },.2,.64);
  for(let [part,off] of [[.58,2.6],[choose(.88,.82,.86),-2.7]])hazard(part,off,1.22,(x,z)=>{let g=group(x,0,z);let rock=ball(1.42,M(0x8d8c7c,.95),0,.64,0,g);rock.scale.set(1,.68,.76);return g});
  puddleAt(sprayAt,0,2.8,0x645d3b,1.15);puddleAt(.71,2.3,2.4,0x776444,.95);
 }
}
