// The folding ramps are separate dynamic groups. They stay out of the
// normal race and the baked shadow map, including their floor markings.
export function returnRoad({T,scene,dynamic,canvasTexture},roads){
 const color=(color,roughness=.51,metalness=.15)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const ink=color(0x203047),steel=color(0x8194a6,.33,.56),cream=color(0xfff3d7,.36);
 const up=new T.Vector3(0,1,0),vector=new T.Vector3();
 const tube=new T.CylinderGeometry(1,1,1,6,1,true),brick=new T.BoxGeometry();
 const shade=new T.MeshBasicMaterial({map:canvasTexture(96,96,c=>{
  const g=c.createRadialGradient(48,48,0,48,48,48);
  g.addColorStop(0,'#201225e3');g.addColorStop(.46,'#23132793');g.addColorStop(1,'#23132700');
  c.fillStyle=g;c.fillRect(0,0,96,96)
 }),transparent:true,depthWrite:false});
 function chevron(c,x,y,w,h,d,paint){
  c.fillStyle=paint;c.beginPath();
  c.moveTo(x-w,y+h);c.lineTo(x,y);c.lineTo(x+w,y+h);
  c.lineTo(x+w,y+h+d);c.lineTo(x,y+d);c.lineTo(x-w,y+h+d);c.closePath();c.fill()
 }
 return roads.map(({length,get},index)=>{
  const root=new T.Group();
  root.name=index?'Retorno · Geladeira':'Retorno · Cadeira';
  root.visible=false;scene.add(root);dynamic.push(root);
  const ramp=index?'#00aba7':'#fc7124',mark=index?'#71ffe3':'#ffcb40',dark=index?'#145455':'#992c1a';
  const edge=color(ramp,.34,.18),bulb=new T.MeshBasicMaterial({color:index?0xbffff4:0xffed99,toneMapped:false});
  const floor=-32,start=get(0);
  function add(g,m,x=0,y=0,z=0){
   const o=new T.Mesh(g,m);o.position.set(x,y,z);o.receiveShadow=!m.isMeshBasicMaterial;
   root.add(o);return o
  }
  function box(p,w,h,d,yaw,m){
   const o=add(brick,m,p.x,p.y,p.z);o.scale.set(w,h,d);o.rotation.y=yaw
  }
  function beam(a,b,r,m){
   vector.subVectors(b,a);
   const o=add(tube,m,(a.x+b.x)*.5,(a.y+b.y)*.5,(a.z+b.z)*.5);
   o.scale.set(r,vector.length()+.014,r);o.quaternion.setFromUnitVectors(up,vector.normalize())
  }
  function plane(x,y,z,w,h,m){
   const o=add(new T.PlaneGeometry(w,h),m,x,y,z);o.rotation.x=-Math.PI/2;return o
  }
  // Landing mat. Its long horizontal arrows feed the centre of the climb.
  const x0=index?44:-51,x1=index?66:-23,padW=x1-x0;
  const pad=canvasTexture(1024,384,(c,w,h)=>{
   c.fillStyle='#1c2b40';c.fillRect(0,0,w,h);
   c.fillStyle='#26394c';for(let y=0;y<h;y+=6)c.fillRect(0,y,w,2);
   c.strokeStyle=ramp;c.lineWidth=12;c.strokeRect(7,7,w-14,h-14);
   c.strokeStyle=mark;c.lineWidth=3;c.strokeRect(21,21,w-42,h-42);
   const x=(start.x-x0)*w/padW;
   c.fillStyle=dark;c.fillRect(x-w*3.89/padW,0,w*7.78/padW,h-24);
   const r=w*3.9/padW;
   for(let i=-1;i<=1;i+=2){
    for(let j=0;j<4;j++){
     c.fillStyle=j%2?mark:'#fff4ce';
     c.fillRect(x+i*(r-21)-6,4+j*45,12,28)
    }
    for(let j=0;j<12;j++){
     const xx=x+i*(r+54+j*73);
     if(xx<61||xx>w-61)continue;
     c.save();c.translate(xx,192);c.rotate(-i*Math.PI*.5);
     chevron(c,0,-36,86,47,27,j%2?mark:ramp);c.restore()
    }
   }
   for(let j=0;j<3;j++)chevron(c,x,72+j*79,r*.65,48,33,j?'#fff7db':mark)
  });
  plane((x0+x1)*.5,floor+.017,start.z,padW,10,new T.MeshStandardMaterial({map:pad,roughness:.79}));
  // Rubber traction strips, moulded edge channels, fasteners and printed
  // double arrows. The V axis of the texture is uphill along the road.
  const roadMap=canvasTexture(512,640,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,w,0);
   for(const [k,col] of [[0,'#141927'],[.17,'#2d394e'],[.55,'#38465b'],[.84,'#2c394a'],[1,'#101623']])g.addColorStop(k,col);
   c.fillStyle=g;c.fillRect(0,0,w,h);
   for(let y=0;y<h;y+=10){
    c.fillStyle='#1723377f';c.fillRect(0,y,w,3);
    c.fillStyle='#deedff26';c.fillRect(0,y+3,w,1)
   }
   for(const k of [0,1]){
    c.save();if(k){c.translate(w,0);c.scale(-1,1)}
    c.fillStyle=ramp;c.fillRect(0,0,60,h);
    c.fillStyle=dark;c.fillRect(0,0,27,h);c.fillRect(55,0,6,h);
    c.fillStyle='#fff4da';c.fillRect(66,0,7,h);
    c.fillStyle='#0e162365';c.fillRect(73,0,16,h);
    for(let y=0;y<h;y+=80){
     c.fillStyle=mark;c.beginPath();c.moveTo(27,y+22);c.lineTo(55,y);c.lineTo(55,y+37);c.lineTo(27,y+59);c.closePath();c.fill();
     c.fillStyle='#dbf0ff38';c.fillRect(92,y+9,3,58)
    }
    c.restore()
   }
   for(let k=0;k<2;k++){
    const y=178+128*k;
    chevron(c,256,y+13,129,83,57,'#111c32');
    chevron(c,256,y,129,83,57,k?mark:'#fff5d9');
    chevron(c,256,y+3,127,82,5,'#ffffff85')
   }
   for(const x of [106,406]){
    for(const [r,col] of [[10,'#1a2435'],[7,'#c3cedb'],[4,'#475168']]){
     c.fillStyle=col;c.beginPath();c.arc(x,554,r,0,Math.PI*2);c.fill()
    }
   }
   c.fillStyle='#162132';c.fillRect(0,h-7,w,5);
   c.fillStyle='#bde8ff77';c.fillRect(0,h-2,w,2)
  });
  roadMap.wrapT=T.RepeatWrapping;
  roadMap.repeat.y=Math.max(1,Math.round(length/9.35));
  const rubber=new T.MeshStandardMaterial({map:roadMap,roughness:.58,bumpMap:roadMap,bumpScale:.028,envMapIntensity:.55});
  // Build the full cross-section from the physics spline. Each row uses
  // the same tangent for both edges, even at the tightest part of the bend.
  const n=Math.ceil(length/.48);
  const rows=Array.from({length:n+1},(_,j)=>get(j===n?length:length*j/n));
  function at(q,d=0,h=0){
   return new T.Vector3(q.x+q.dz*d,q.y+.04+h,q.z-q.dx*d)
  }
  function strip(left,h0,right,h1,m){
   const positions=[],uv=[],faces=[];
   for(let j=0;j<=n;j++){
    const q=rows[j],a=at(q,left,h0),b=at(q,right,h1);
    positions.push(a.x,a.y,a.z,b.x,b.y,b.z);
    uv.push(0,j/n,1,j/n);
    if(j<n){const k=2*j;faces.push(k,k+1,k+2,k+2,k+1,k+3)}
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(faces);
   g.computeVertexNormals();return add(g,m)
  }
  // Subdivide the width too. A single diagonal across a steep hairpin
  // would lift the middle of one triangle above the suspension profile.
  const pos=[],uv=[],tri=[];
  const cols=8,steps=Math.ceil(length/.23);
  for(let j=0;j<=steps;j++){
   const q=get(j*length/steps);
   for(let i=0;i<=cols;i++){
    const u=i/cols,p=at(q,3.9-7.8*u);
    pos.push(p.x,p.y,p.z);uv.push(u,j/steps);
    if(j<steps&&i<cols){
     const k=j*(cols+1)+i,b=k+cols+1;
     tri.push(k,k+1,b,b,k+1,b+1)
    }
   }
  }
  const road=new T.BufferGeometry();
  road.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  road.setAttribute('uv',new T.Float32BufferAttribute(uv,2));road.setIndex(tri);
  road.computeVertexNormals();add(road,rubber).name='Pista de subida';
  strip(-3.78,-.85,3.78,-.85,ink);
  for(const side of [-1,1]){
   const wall=(x0,y0,x1,y1,m)=>side===1?strip(x0,y0,x1,y1,m):strip(-x1,y1,-x0,y0,m);
   wall(3.9,-.22,3.9,0,edge);
   wall(3.9,-.33,3.9,-.22,cream);
   wall(3.9,-.75,3.9,-.33,edge);
   wall(3.78,-.85,3.9,-.75,ink);
   // The first six metres are open for the car to align after landing.
   const m=Math.max(1,Math.round((length-6.4)/3.48));
   for(let j=0;j<=m;j++){
    const s=6.1+(length-6.4)*j/m,q=get(s);
    const d=3.73*side,yaw=Math.atan2(q.dx,q.dz);
    box(at(q,d,.33),.29,1.06,.33,yaw,edge);
    box(at(q,d,.91),.35,.21,.38,yaw,ink);
    box(at(q,d,1.066),.31,.105,.32,yaw,bulb);
    if(j===m)break;
    const step=(length-6.4)/m;
    let a=q;
    for(let k=1;k<=3;k++){
     const b=get(s+step*k/3);
     beam(at(a,d,.85),at(b,d,.85),.105,cream);
     beam(at(a,d,.26),at(b,d,.26),.141,edge);a=b
    }
   }
  }
  // Fold-out trestles with weighted feet and steel cross-bracing. Keep
  // both pairs of feet inside the plan view of the ramp, away from the
  // adjacent lane of the hairpin and the landing mat.
  const count=Math.max(1,Math.floor((length-7)/10.5));
  for(let i=0;i<count;i++){
   const s=8.4+(length-15)*i/Math.max(1,count-1),q=get(s);
   if(q.y-floor<1.41||Math.abs(q.z-start.z)<7.5)continue;
   const yaw=Math.atan2(q.dx,q.dz);
   const foot=(side,h)=>{
    const a=at(q,side*2.7);a.y=floor+h;return a
   };
   const height=q.y-floor-1.07;
   box(at(q,0,-.947),7,.46,.78,yaw,ink);
   for(const side of [-1,1]){
    const f=foot(side,.031);
    plane(f.x,f.y,f.z,4.7,4.7,shade);
    box(foot(side,.136),1.47,.272,1.64,yaw,ink);
    box(foot(side,.4),.97,.32,1.12,yaw,edge);
    beam(foot(side,.35),foot(side,height),.257,steel);
    if(height>1.6)beam(foot(side,height-.62),foot(side,height+.04),.367,edge)
   }
   if(height<3.5)continue;
   const tiers=Math.ceil(height/8.2);
   for(let k=0;k<tiers;k++){
    const lo=.59+(height-.91)*k/tiers,hi=.59+(height-.91)*(k+1)/tiers;
    beam(foot(1,lo),foot(-1,hi),.12,edge);
    beam(foot(-1,lo),foot(1,hi),.12,edge);
    if(k){
     beam(foot(1,lo),foot(-1,lo),.167,ink);
     for(const side of [-1,1])beam(foot(side,lo-.21),foot(side,lo+.21),.321,cream)
    }
   }
  }
  return root
 })
}
