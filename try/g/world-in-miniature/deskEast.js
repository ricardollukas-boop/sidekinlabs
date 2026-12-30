// The second half of the desk is a scale-model workbench. Every prop shares
// one atlas, including the metal trim, painted panels and technical drawing.
// The scene merger can batch everything except the camera cutaways together.
export function deskEast({T,scene,group,mesh,canvasTexture,solid,circ,fadeProp}){
 const colors=['#172739','#ffeabf','#f2ab1c','#db402a','#137e8a','#b8c6c6','#455772','#8a4d31',
  '#70a24d','#7a5395','#db6e84','#ea7127','#d6a66d','#3553a1','#9caaab','#333638'];
 const blueprint=[4,68,504,440],badge=[520,72,240,240],label=[518,329,500,168];
 const ink=canvasTexture(1024,512,c=>{
  function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function disk(x,y,r,col){c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=col;c.fill()}
  function title(word,x,y,size,col,max){c.fillStyle=col;c.font='italic 900 '+size+'px sans-serif';c.textAlign='center';c.fillText(word,x,y,max)}
  const [navy,ivory,gold,red,teal]=colors;
  rect(0,0,1024,512,ivory);
  colors.forEach((v,i)=>rect(64*i,0,64,64,v));
  rect(12,76,488,424,'#235075');
  for(let i=0;i<40;i++){
   rect(12+i*12,76,1,424,'#aadeeb36');
   if(i<36)rect(12,76+i*12,488,1,'#aadeeb36')
  }
  c.strokeStyle=ivory;c.lineWidth=1.7;c.strokeRect(26,90,460,396);
  for(const side of [-1,1]){
   const s=side*149;
   c.beginPath();c.ellipse(270,286+s*.55,45,82,0,0,2*Math.PI);c.stroke();
   c.strokeRect(232,286+s,70,side*12);c.strokeRect(108,286+s*.19,28,side*37)
  }
  c.beginPath();c.ellipse(246,286,152,27,0,0,2*Math.PI);c.stroke();
  c.strokeRect(384,223,5,126);c.strokeRect(36,98,112,40);
  title('ASA 45',90,127,24,ivory,104);title('ESCALA   1/32',395,470,16,ivory,156);
  for(let j=0;j<8;j++)for(let k=0;k<2;k++)if((j+k)%2)rect(392+10*j,102+k*10,10,10,ivory);
  disk(640,192,125,navy);disk(640,192,108,ivory);disk(640,192,98,red);disk(640,192,85,ivory);
  title('45',634,228,110,navy,138);
  rect(512,323,512,180,navy);rect(526,338,484,150,ivory);rect(534,346,468,134,teal);
  rect(534,449,468,10,gold);rect(534,459,468,11,red);
  title('ATELIÊ   45',771,430,94,ivory,403)
 });
 const m=new T.MeshStandardMaterial({map:ink,roughness:.42,envMapIntensity:.55});
 function put(g,geo,x,y,z,col){
  const [u,v,w,h]=Array.isArray(col)?col:[64*col+32,32,0,0],uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(u+w*uv.getX(i))/1024,1-(v+h*(1-uv.getY(i)))/512);
  return mesh(geo,m,x,y,z,g)
 }
 const pi=Math.PI;
 function part(g,x,y,z,a=0){const p=group(x,y,z,g);p.rotation.y=a;return p}
 const block=(g,x,y,z,w,h,d,c)=>put(g,new T.BoxGeometry(w,h,d),x,y,z,c);
 const tube=(g,x,y,z,top,bottom,h,c,n=20)=>put(g,new T.CylinderGeometry(top,bottom,h,n),x,y,z,c);
 function oval(g,x,y,z,w,h,d,c,n=14){
  const o=put(g,new T.SphereGeometry(1,n,8),x,y,z,c);o.scale.set(w,h,d);return o
 }
 function sheet(g,x,y,z,w,d,c){
  const plane=put(g,new T.PlaneGeometry(w,d),x,y,z,c);plane.rotation.x=-pi/2;return plane
 }
 // A yellow stunt biplane on a low walnut base. The lower wing, braced
 // upper wing and open cockpit are separate parts even seen from below.
 const base=part(scene,63,0,0,-.07);
 block(base,0,.28,0,20.6,.56,21.6,7);
 block(base,0,.58,0,20.3,.12,21.3,12);
 sheet(base,0,.65,0,20,21,blueprint);
 solid(63,0,20.6,21.6,-.07);
 const model=part(scene,63,0,0,-.07);
 fadeProp(model,10,4,11,4);
 const plane=part(model,0,3.34,0);plane.rotation.z=.14;
 oval(plane,.3,0,0,7.35,1.2,1.18,2,26);
 tube(plane,-3.2,0,0,1.2,.31,9.6,2).rotation.z=-pi/2;
 oval(plane,-7.2,.91,0,1.3,1.62,.11,3).rotation.z=.31;
 oval(plane,-7,0,0,1.63,.16,4,2);
 oval(plane,-.8,1.03,0,1.17,.42,.72,0);
 oval(plane,.27,1.43,0,.28,.51,.79,5);
 for(const side of [-1,1]){
  const leg=block(plane,3,-1.25,side*1.29,.27,2.51,.21,0);leg.rotation.x=-side*.63;
  const wheel=tube(plane,3,-2.24,side*2,.89,.89,.54,15);wheel.rotation.x=pi/2;
  tube(plane,3,-2.24,side*2,.42,.42,.59,5).rotation.x=pi/2;
  tube(plane,3,-2.24,side*2,.2,.2,.63,3).rotation.x=pi/2;
  const stamp=put(plane,new T.CircleGeometry(.78,24),-2,0,side*1.14,badge);
  stamp.rotation.y=side>0?-.09:pi+.09;
  for(const h of [-.73,3.03]){
   const x=h<0?1.65:2.29;
   if(side>0)block(plane,x,h,0,4,.35,15,2);
   block(plane,x,h,side*7.97,4,.36,.94,3);
   block(plane,x,h,side*8.68,4,.35,.48,1);
   oval(plane,x,h,side*8.9,2,.18,1.61,2);
   if(h>0)put(plane,new T.CircleGeometry(1.34,24),x,h+.185,side*5.43,badge).rotation.x=-pi/2
  }
  for(const z of [1.52,6.65]){
   for(const dir of [-1,1])block(plane,2+dir*1.18,1.15,side*z,.17,3.88,.16,0).rotation.z=-.16;
   block(plane,2,1.15,side*z,.068,4.8,.068,5).rotation.z=-.68
  }
 }
 tube(plane,5.65,0,0,1.15,1.17,1.32,3).rotation.z=pi/2;
 tube(plane,6.45,0,0,1.09,1.09,.39,0).rotation.z=pi/2;
 tube(plane,6.93,0,0,.15,.15,.84,5).rotation.z=pi/2;
 const prop=part(plane,7.3,0,0);prop.rotation.x=.62;
 oval(prop,0,0,0,.16,4,.29,0);
 for(const side of [-1,1])oval(prop,0,side*3.64,0,.142,.47,.16,3);
 oval(prop,.25,0,0,.71,.58,.58,3);
 block(plane,-7,-.76,0,.2,1.38,.2,0);
 tube(plane,-7,-1.38,0,.35,.35,.24,15).rotation.x=pi/2;
 // A ribbed enamel brush pot, with staggered brush lengths and wet tips.
 const cup=part(scene,94,0,8);
 circ(94,8,3.87);fadeProp(cup,6,10.7,6,10.7);
 tube(cup,0,4,0,3.78,3.48,8,4,36);
 for(const y of [.28,.61,7.38,7.89])tube(cup,0,y,0,3.53+y*.045,3.53+y*.045,.21,5,36);
 tube(cup,0,8.04,0,3.53,3.53,.12,0,36);
 for(let n=0;n<2;n++)put(cup,new T.CylinderGeometry(3.8,3.66,3.1,20,1,true,n*pi-1.16,2.32),0,4.3,0,label);
 for(let i=0;i<9;i++){
  const a=i*2.4,shaft=part(cup,Math.sin(a)*2.18,7,Math.cos(a)*2.18,a);
  shaft.rotation.x=.13+i%3*.07;shaft.rotation.order='YXZ';
  const h=5+i%4*1.43,col=[3,2,13,4,8,9,11,10,1][i];
  tube(shaft,0,h*.5,0,.31,.21,h,col,9);
  tube(shaft,0,h+.85,0,.44,.32,1.74,5,10);
  tube(shaft,0,h+.35,0,.395,.395,.14,14,10);
  oval(shaft,0,h+2.5,0,.47,1.2,.45,7,10);
  oval(shaft,0,h+3.34,0,.36,.75,.33,col,10)
 }
 const palette=part(scene,82,0,11,.24);
 solid(82,11,12,9,.24);
 const board=tube(palette,0,.26,0,4.5,4.5,.52,12,34);board.scale.x=1.34;
 for(let i=0;i<9;i++){
  const a=.22+i*.64;
  oval(palette,Math.cos(a)*4.35,.58,Math.sin(a)*3,.95,.47,.81,[3,11,2,8,4,13,9,10,1][i])
 }
 oval(palette,1,.53,0,1.24,.08,.72,4);oval(palette,.17,.59,.25,.92,.08,.56,1);
 // Lacquered pencil tin with staggered sharpened tips.
 const tin=part(scene,102,0,-23,.15);
 solid(102,-23,21,12,.15);
 block(tin,0,.28,0,21,.56,12,4);block(tin,0,.63,0,20.68,.15,11.7,0);
 for(const s of [-1,1]){
  block(tin,s*10.42,1,0,.16,1.12,12,5);block(tin,0,1,s*5.92,21,1.12,.16,5)
 }
 for(let i=0;i<12;i++){
  const col=[3,11,2,8,4,13,6,9,10,12,7,1][i];
  const p=part(tin,-.45+(i%3)*.27,1.1,(i-5.5)*.93);
  tube(p,0,0,0,.42,.42,16.8,col,6).rotation.z=-pi/2;
  tube(p,8.97,0,0,.13,.42,1.14,12,6).rotation.z=-pi/2;
  tube(p,9.78,0,0,0,.14,.5,col,6).rotation.z=-pi/2;
  tube(p,-8.09,0,0,.43,.43,.16,2,6).rotation.z=-pi/2
 }
 block(tin,-2.9,1.61,0,4,.16,12,4);
 sheet(tin,-2.9,1.7,0,10.9,3.63,label).rotation.z=pi/2;
 // Screw-top gouache jars, painter's tape and two sticks of pastel.
 function paint(holder,x,z,col){
  const g=part(holder,x-holder.position.x,0,z-holder.position.z);
  circ(x,z,1.87);
  tube(g,0,1.86,0,1.77,1.77,3.72,col);
  tube(g,0,1.81,0,1.8,1.8,1.99,1);
  tube(g,0,2.54,0,1.81,1.81,.23,0);
  tube(g,0,3.86,0,1.51,1.77,.28,col);
  tube(g,0,4.35,0,1.87,1.87,.84,0,24);
  tube(g,0,4.8,0,1.5,1.5,.11,col);
  for(let i=0;i<3;i++)put(g,new T.CylinderGeometry(1.825,1.825,1.45,10,1,true,2*pi*i/3-.39,.78),0,1.55,0,badge)
 }
 for(const [x,z,jars] of [
  [47,5,[[45,3,3],[49,5,2],[45,7,4]]],
  [87,-26,[[85,-25,13],[89,-23,3],[87,-29,2]]],
  [110,-11,[[110,-11,8]]]
 ]){
  const holder=part(scene,x,0,z);
  fadeProp(holder,jars.length===1?1.9:3.9,2.45,jars.length===1?1.9:4.9,2.45);
  for(const p of jars)paint(holder,...p)
 }
 function tape(x,z,r,n){
  circ(x,z,r);
  const g=part(scene,x,0,z);
  for(let i=0;i<n;i++){
   const rings=[[r-.79,0],[r,0],[r,1.44],[r-.79,1.44],[r-.79,0]].map(v=>new T.Vector2(...v));
   put(g,new T.LatheGeometry(rings,28),0,.02+1.46*i,0,[2,4,3][i]);
   put(g,new T.LatheGeometry([new T.Vector2(r-.81,1.43),new T.Vector2(r-.81,0)],28),0,.02+1.46*i,0,1)
  }
 }
 tape(51,29,3.38,2);tape(46,-4,3.55,2);
 const chalk=part(scene,105,0,29,.29);solid(105,29,16,4,.29);
 for(let i=0;i<2;i++){
  const bar=part(chalk,i?1:-1,.88,i?1:-1);
  tube(bar,0,0,0,.83,.83,14,i?4:3,14).rotation.z=pi/2;
  tube(bar,0,0,0,.854,.854,10,1,14).rotation.z=pi/2;
  for(const x of [-4.5,4.5])tube(bar,x,0,0,.876,.876,.44,0,14).rotation.z=pi/2
 }
}
