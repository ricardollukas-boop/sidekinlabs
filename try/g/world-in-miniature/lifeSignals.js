// Both faces carry the same pictogram. Local +Z is the direction of travel.
function warningFace(c,w,h,cat){
 c.save();c.scale(w/384,h/384);
 const ink='#141821';
 function circle(x,y,r,col){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill()
 }
 function poly(fill,...xy){
  c.beginPath();c.moveTo(xy[0],xy[1]);
  for(let n=2;n<xy.length;n+=2)c.lineTo(xy[n],xy[n+1]);
  c.closePath();c.fillStyle=fill;c.fill()
 }
 const yellow=c.createLinearGradient(64,20,255,365);
 for(const [at,col] of [[0,'#ffed91'],[.31,'#ffda2d'],[.78,'#ffb40c'],[1,'#ff9122']])yellow.addColorStop(at,col);
 c.fillStyle=yellow;c.fillRect(0,0,384,384);
 c.beginPath();c.moveTo(192,19);c.lineTo(365,192);c.lineTo(192,365);c.lineTo(19,192);c.closePath();
 c.strokeStyle=ink;c.lineWidth=12;c.lineJoin='round';c.stroke();
 if(cat){
  // Pointed ears, cheek whiskers and a raised paw read at toy-car scale.
  c.beginPath();c.moveTo(117,179);c.lineTo(122,108);c.lineTo(166,142);
  c.quadraticCurveTo(192,137,217,142);c.lineTo(262,108);c.lineTo(267,179);
  c.quadraticCurveTo(285,235,192,244);c.quadraticCurveTo(99,235,117,179);
  c.fillStyle=ink;c.fill();
  for(const side of [-1,1]){
   c.save();c.translate(192,190);c.scale(side,1);
   poly(ink,51,-5,108,-15,108,-6,51,2);
   poly(ink,52,6,101,13,98,22,52,13);
   c.beginPath();c.moveTo(14,4);c.quadraticCurveTo(32,8,45,-15);
   c.quadraticCurveTo(19,-11,14,4);c.fillStyle='#ffe670';c.fill();
   c.restore()
  }
  poly('#ffd24b',182,208,202,208,192,218);
  for(const [x,y] of [[160,270],[179,256],[204,256],[224,270]])circle(x,y,9,ink);
  c.beginPath();c.moveTo(171,293);c.quadraticCurveTo(191,254,213,293);
  c.quadraticCurveTo(220,309,192,303);c.quadraticCurveTo(165,309,171,293);c.fillStyle=ink;c.fill()
 }else{
  // The brush, front impact band and raised lidar puck distinguish the vacuum.
  c.lineCap='round';c.lineWidth=11;c.strokeStyle=ink;
  for(const side of [-1,1]){
   c.save();c.translate(192,192);c.scale(side,1);
   c.beginPath();c.moveTo(57,33);c.lineTo(86,63);c.moveTo(54,37);c.lineTo(55,87);
   c.moveTo(73,46);c.lineTo(93,27);c.stroke();c.restore()
  }
  const oval=(x,y,rx,ry,fill)=>{
   c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill()
  };
  oval(192,213,92,53,ink);c.fillStyle=ink;c.fillRect(100,182,184,33);
  oval(192,189,92,54,'#ffe473');oval(192,180,92,51,ink);
  oval(192,154,36,21,'#ffd141');oval(192,145,27,15,ink);
  c.fillRect(165,131,54,16);oval(192,131,27,13,ink);
  c.fillStyle='#ffdb47';c.fillRect(175,193,34,9);
  circle(192,294,8,ink);c.fillStyle=ink;c.fillRect(180,274,24,9)
 }
 // Embossed fixing screws just inside the corners.
 for(const y of [61,329]){
  circle(192,y,7,'#8b670b');circle(192,y-1.7,5.7,'#fff4c6');
  c.fillStyle='#77572a';c.fillRect(188,y-3,8,2.6)
 }
 c.restore()
}
function studs(c,w,h){
 c.save();c.scale(w/1024,h/156);
 // Low, inset reflectors leave most of the racing line visible.
 for(let i=0;i<13;i++){
  const x=11+78*i;
  c.fillStyle='#19181a';c.fillRect(x,56,66,52);
  c.fillStyle='#995220';c.fillRect(x+4,60,58,43);
  c.fillStyle='#ffb31b';c.fillRect(x+4,60,58,34);
  c.fillStyle='#fff5b4';c.fillRect(x+5,61,56,8);
  c.fillStyle='#ffa815';c.fillRect(x+9,117,48,8)
 }
 for(const x of [44,122,902,980]){
  c.beginPath();c.moveTo(x-29,39);c.lineTo(x,14);c.lineTo(x+29,39);
  c.strokeStyle='#2c2721';c.lineWidth=22;c.stroke();
  c.strokeStyle='#ffcc2d';c.lineWidth=13;c.stroke()
 }
 c.restore()
}

export function makeSignal(T,kind,canvasTexture){
 const root=new T.Group(),tilt=.276,center=1.30;
 root.name=kind==='cat'?'Sinal • gato':'Sinal • aspirador';
 const ink=0x18212e,steel=0x9caeba,amber=0xffab18;
 // Cast the rubber foot, post, reflector frame and fasteners in one draw.
 const pos=[],normal=[],rgb=[];
 function cast(geometry,x,y,z,col,angle=0){
  const g=geometry.index?geometry.toNonIndexed():geometry;
  if(angle)g.rotateX(angle);
  g.translate(x,y,z);
  const color=new T.Color(col),p=g.attributes.position,n=g.attributes.normal;
  for(let i=0;i<p.count;i++){
   pos.push(p.getX(i),p.getY(i),p.getZ(i));normal.push(n.getX(i),n.getY(i),n.getZ(i));
   rgb.push(color.r,color.g,color.b)
  }
  if(g!==geometry)g.dispose();
  geometry.dispose()
 }
 const box=(x,y,z,w,h,d,col)=>cast(new T.BoxGeometry(w,h,d),x,y,z,col);
 const cyl=(y,z,rt,rb,h,col)=>cast(new T.CylinderGeometry(rt,rb,h,12),0,y,z,col);
 box(0,.059,0,1.015,.118,.64,ink);
 box(0,.154,0,.904,.072,.533,amber);
 box(0,.214,0,.839,.05,.455,ink);
 for(const x of [-.30,.30]){
  cast(new T.CylinderGeometry(.055,.059,.027,6),x,.249,0,steel);
  box(x,.154,0,.119,.074,.545,ink)
 }
 cyl(.314,0,.128,.197,.174,ink);cyl(.513,0,.077,.077,.338,steel);
 cyl(.465,0,.082,.082,.087,amber);
 box(0,.633,-.078,.187,.099,.27,ink);
 // Chamfered edges pick up the room lights. Tilt the sign up towards the camera.
 const edge=new T.Shape();
 edge.moveTo(-.046,.727);edge.lineTo(.046,.727);edge.lineTo(.727,.046);edge.lineTo(.727,-.046);
 edge.lineTo(.046,-.727);edge.lineTo(-.046,-.727);edge.lineTo(-.727,-.046);edge.lineTo(-.727,.046);edge.closePath();
 const border=new T.ExtrudeGeometry(edge,{depth:.065,bevelSegments:1,bevelSize:.023,bevelThickness:.016});
 cast(border.translate(0,0,-.0325),0,center,0,ink,tilt);
 cyl(2.026,.201,.126,.123,.079,ink);cyl(2.069,.201,.099,.119,.021,steel);
 const frame=new T.BufferGeometry();
 for(const [name,arr] of [['position',pos],['normal',normal],['color',rgb]])frame.setAttribute(name,new T.Float32BufferAttribute(arr,3));
 const stand=new T.Mesh(frame,new T.MeshStandardMaterial({vertexColors:true,roughness:.37,metalness:.29}));
 stand.castShadow=stand.receiveShadow=true;root.add(stand);

 const decal=canvasTexture(384,384,(c,w,h)=>warningFace(c,w,h,kind==='cat'));
 const panel=new T.ShapeGeometry(edge),pts=panel.attributes.position,uv=panel.attributes.uv;
 for(let j=0;j<pts.count;j++)uv.setXY(j,.5+pts.getX(j)/1.527,.5+pts.getY(j)/1.527);
 const print=new T.MeshBasicMaterial({map:decal,toneMapped:false});
 for(const side of [-1,1]){
  const face=new T.Mesh(panel,print);
  face.rotation.order='XYZ';face.rotation.set(tilt,side<0?Math.PI:0,0);
  face.position.set(0,center-side*.052*Math.sin(tilt),side*.052*Math.cos(tilt));root.add(face)
 }
 // Amber lens, flat top and a local, additive bloom. No extra point lights.
 const lamp=new T.MeshBasicMaterial({color:0xff9921,toneMapped:false});
 const lens=new T.Mesh(new T.LatheGeometry([[0,0],[.098,0],[.095,.112],[.078,.148],[.048,.157],[0,.157]].map(p=>new T.Vector2(...p)),14),lamp);
 lens.position.set(0,2.08,.201);root.add(lens);
 const halo=canvasTexture(64,64,c=>{
  const glow=c.createRadialGradient(32,32,0,32,32,32);
  for(const [f,col] of [[0,'#fffceb'],[.27,'#ffc659d9'],[.45,'#ff940a85'],[1,'#ff580000']])glow.addColorStop(f,col);
  c.fillStyle=glow;c.fillRect(0,0,64,64)
 });
 const bloom=new T.MeshBasicMaterial({map:halo,transparent:true,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending});
 const flash=new T.Mesh(new T.PlaneGeometry(.55,.43),bloom);
 flash.position.set(0,2.13,.083);flash.rotation.set(.31,Math.PI,0);root.add(flash);
 const paint=new T.MeshBasicMaterial({map:canvasTexture(1024,156,studs),transparent:true,
   depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const strip=new T.Mesh(new T.PlaneGeometry(8.5,1.3).rotateX(-Math.PI/2),paint);
 strip.renderOrder=1;strip.name=root.name+' • marcadores';
 function update(t,danger=0){
  const d=Math.max(0,Math.min(1,danger));
  const pulse=.5+.5*Math.cos(t*10.2);
  const level=d*(.38+.62*pulse*pulse);
  lamp.color.setRGB(.80+level*.2,.14+.61*level,.014+.21*level);
  flash.visible=d>.01;bloom.opacity=.88*level;
  paint.opacity=.42+d*.29+.26*level
 }
 update(0,0);return {root,strip,update}
}
