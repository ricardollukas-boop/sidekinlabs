// The emergency lane fits inside the shortcut opening. The car and the
// section vertices use the same absolute height function, including houses
// whose landing happens below the elevation of the start line.
export function boostReturn({T,scene,canvasTexture,config,cut,dynamic}){
 const root=new T.Group();
 root.visible=false;root.name='Atalho · Rampa de retorno';
 scene.add(root);dynamic.push(root);
 const j=cut.jump;
 if(!j)return root;
 const start=j.lip+.15,len=j.end-start,q=cut.point(start/cut.distance);
 // Local +Z is always uphill. Texture V increases from the bottom up.
 root.position.set(q.x,cut.base,q.z);
 root.rotation.y=Math.atan2(q.dx,q.dz);
 const Y=z=>j.floor(Math.min(j.end,start+z))-cut.base+.06;
 const amber=0xff9f18,navy=0x1a273b;
 const steel=new T.MeshStandardMaterial({color:navy,roughness:.5,metalness:.34});
 const edge=new T.MeshStandardMaterial({color:amber,roughness:.39,metalness:.15});
 const lens=new T.MeshBasicMaterial({color:0xffefab,toneMapped:false});
 const map=canvasTexture(384,448,(c,w,h)=>{
  // Moulded antiskid panels, metal fasteners and reflective stripes.
  const ink='#101926',hazard='#ffae1d';
  function rect(x,y,a,b,color){c.fillStyle=color;c.fillRect(x,y,a,b)}
  function dot(x,y,r,color){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()}
  const g=c.createLinearGradient(0,0,w,0);
  for(const [t,color] of [[0,ink],[.22,'#29374c'],[.5,'#3a485d'],[.78,'#29374c'],[1,ink]])g.addColorStop(t,color);
  rect(0,0,w,h,g);
  for(let y=0;y<h;y+=8){
   rect(0,y,w,2,'#0b1a2b86');rect(0,y+2,w,1,'#ffffff19')
  }
  for(const flip of [0,1]){
   c.save();if(flip){c.translate(w,0);c.scale(-1,1)}
   rect(0,0,14,h,'#ff7a14');rect(17,0,36,h,ink);rect(57,0,5,h,'#fff4d3');
   for(let y=-56;y<h;y+=56){
    c.fillStyle=hazard;
    c.beginPath();c.moveTo(17,y+21);c.lineTo(53,y);c.lineTo(53,y+28);c.lineTo(17,y+49);c.closePath();c.fill()
   }
   for(let y=26;y<h;y+=224){
    dot(79,y,9,ink);dot(79,y,7,'#aebdcc');dot(79,y,4,'#3b4752');
    rect(77,y-2,4,4,ink)
   }
   c.restore()
  }
  for(const y of [0,224]){
   rect(10,y,w-20,4,ink);rect(53,y+4,w-106,1,'#bbc7ce')
  }
  function arrow(y,color){
   c.beginPath();c.moveTo(83,y+74);c.lineTo(192,y);c.lineTo(301,y+74);
   c.lineTo(301,y+126);c.lineTo(192,y+54);c.lineTo(83,y+126);c.closePath();
   c.fillStyle=color;c.fill()
  }
  for(const [y,col] of [[79,'#fffef0'],[184,'#fffef0'],[289,hazard]]){
   arrow(y+9,ink);arrow(y,col)
  }
 });
 map.wrapT=T.RepeatWrapping;map.repeat.y=Math.max(1,Math.round(len/5.9));
 const rubber=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.024,roughness:.58,metalness:.08});
 function add(g,mat){
  const o=new T.Mesh(g,mat);o.receiveShadow=!mat.isMeshBasicMaterial;
  root.add(o);return o
 }
 // Profiled edges run continuously around the hinge. Build each strip in
 // one piece to avoid seams at the transition from floor to climbing lane.
 const samples=Math.max(36,Math.ceil(len/.14));
 const profile=Array.from({length:samples+1},(_,i)=>{
  const z=len*i/samples;
  return {z,y:Y(z),height:.11+.22*Math.min(1,z*.72,(len-z)*.95)}
 });
 function strip(x0,h0,x1,h1,m){
  const positions=[],uv=[],ids=[];
  for(let i=0;i<=samples;i++){
   const p=profile[i],k=i*2;
   positions.push(x0,h0(p),p.z,x1,h1(p),p.z);
   uv.push(0,p.z/len,1,p.z/len);
   if(i<samples)ids.push(k,k+1,k+2,k+2,k+1,k+3)
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ids);g.computeVertexNormals();
  return add(g,m)
 }
 const top=p=>p.y,lower=()=>.003,rim=p=>p.y+p.height;
 strip(2.55,top,-2.55,top,rubber).name='Faixa de subida';
 const box=new T.BoxGeometry(),stud=new T.CylinderGeometry(.065,.085,.064,8);
 for(const side of [-1,1]){
  const wall=(x0,a,x1,b,m)=>side===1?strip(x0,a,x1,b,m):strip(-x1,b,-x0,a,m);
  wall(2.55,lower,2.55,top,steel);
  wall(2.55,top,2.55,rim,edge);
  wall(2.55,rim,2.38,rim,edge);
  wall(2.38,rim,2.38,top,edge);
  const n=Math.ceil(len/1.92);
  for(let k=0;k<n;k++){
   const z=(k+.5)*len/n,y=Y(z),x=side*2.465;
   const height=.11+.22*Math.min(1,z*.72,(len-z)*.95);
   const post=add(box,steel);
   post.scale.set(.207,height+.06,.18);post.position.set(x,y+height*.5,z);
   add(stud,lens).position.set(x,y+height+.052,z);
   if(y>.42){
    const rib=add(box,edge);rib.scale.set(.075,y-.16,.126);
    rib.position.set(side*2.55,y*.5,z)
   }
  }
 }
 return root
}
