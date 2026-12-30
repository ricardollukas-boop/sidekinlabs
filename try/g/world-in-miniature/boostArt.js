// Local coordinates run down the shortcut in metres. U goes left to
// right as seen by the driver, V increases in the direction of travel.
const tau=Math.PI*2;
function poly(c,color,points){
 c.beginPath();c.moveTo(...points[0]);
 for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
 c.closePath();c.fillStyle=color;c.fill()
}
function dot(c,x,y,r,color,w=0){
 c.beginPath();c.arc(x,y,r,0,tau);
 if(w){c.lineWidth=w;c.strokeStyle=color;c.stroke()}else{c.fillStyle=color;c.fill()}
}
function bolt(c,x,y,s,color){
 c.save();c.translate(x,y);c.scale(s,s);
 poly(c,color,[[-14,-27],[13,-27],[-3,-6],[18,-6],[-19,31],[-7,6],[-26,6]]);
 c.restore()
}
function chevron(c,x,y,s,color){
 c.save();c.translate(x,y);c.scale(s,s);
 poly(c,color,[[-104,11],[0,-44],[104,11],[104,47],[0,-8],[-104,47]]);
 c.restore()
}
function screw(c,x,y){
 dot(c,x,y,5,'#0a1226');dot(c,x,y,3.5,'#8ba8bf');dot(c,x,y-1,2.32,'#dfecff');
 c.fillStyle='#4b6979';c.fillRect(x-2.5,y-.73,5,1.46)
}
// One atlas is shared by the approach, launch, bullseye and return.
// Independent gutters keep the amber target out of distant mip levels.
const bands=[[0,422],[422,987],[987,1435],[1435,1784],[1784,2048]];
function runway(canvasTexture,lengths,v){
 return canvasTexture(448,2048,(c,w,h)=>{
  let seed=135765;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  const navy='#121b38',white='#f7ffff',mint='#4fffee',lavender='#bb9dff',lemon='#fff460';
  for(const [i,[a,b]] of bands.entries()){
   const tall=b-a,L=lengths[i],land=i===2;
   const ice=land?'#ffc03d':mint,purple=land?'#ffd17c':lavender;
   const core=land?'#ff7712':i===1?['#6232df','#5833cb','#8828d3'][v]:i===3?'#174c87':'#05676d';
   const shadow=land?'#bd2815':i===1?'#221254':'#082341';
   c.save();c.translate(0,a);c.beginPath();c.rect(0,0,w,tall);c.clip();
   const shade=c.createLinearGradient(0,0,w,0);
   for(const [stop,color] of [[0,navy],[.11,shadow],[.38,core],[.62,core],[.89,shadow],[1,navy]])shade.addColorStop(stop,color);
   rect(shade,0,0,w,tall);
   // A stamped metal tread, plus dark panel seams with a bevel.
   for(let j=0;j<=tall/21;j++)for(let k=0;k<=w/20;k++){
    c.save();c.translate(20*k,21*j);c.rotate((j+k)%2?.68:-.68);
    rect('#07142f42',-2,-7,3,14);rect('#ffffff29',.3,-7,1.65,14);c.restore()
   }
   const n=Math.max(1,Math.round(L/2.4));
   for(let k=0;k<n;k++){
    const y=k*tall/n;
    rect('#0618238a',0,y,w,2);rect('#ffffff54',0,y+2,w,1.6);
    for(const x of [62,w-62])for(const yy of [y+12,y+tall/n-12])screw(c,x,yy)
   }
   for(let k=0;k<2;k++){
    c.save();if(k){c.translate(w,0);c.scale(-1,1)}
    rect(navy,0,0,43,tall);
    rect(ice,4,0,6,tall);rect(purple,40,0,5,tall);
    rect(white,47,0,1.9,tall);
    const pitch=tall/Math.max(4,Math.round(L/.52));
    for(let j=0;j<=tall+2;j+=pitch)poly(c,land?'#ffe064':i===1?mint:lavender,[[15,j],[35,j-pitch*.39],[35,j+pitch*.13],[15,j+pitch*.52]]);
    c.restore()
   }
   if(land){
    c.save();c.translate(w*.5,tall*.5);
    for(let k=0;k<4;k++){
     poly(c,white,[[85,-139],[157,-139],[157,-81],[144,-81],[144,-126],[85,-126]]);
     c.rotate(tau*.25)
    }
    dot(c,0,0,121,'#c03c16');dot(c,0,0,115,white,15);
    dot(c,0,0,71,'#ffb421',24);dot(c,0,0,39,white);dot(c,0,0,18,'#eb5015');
    for(let k=0;k<4;k++){rect(white,-7,-154,14,70);c.rotate(tau*.25)}
    c.restore();
    rect(lemon,43,tall-17,w-86,11)
   }else if(i===1){
    const n=Math.max(3,Math.min(5,Math.round(L/1.74)));
    for(let k=0;k<n;k++){
     const y=16+(k+.5)*(tall-30)/n,s=Math.min(1.44,4.74/n);
     c.save();c.translate(w/2,y);c.scale(1.4,s);
     chevron(c,0,1,1.11,'#251c63');chevron(c,0,9,1,mint);
     chevron(c,0,-4,1,white);chevron(c,0,30,.84,'#9e7cff');
     c.restore()
    }
    rect(lemon,42,7,w-84,7);rect(white,42,16,w-84,3)
   }else if(i===0){
    c.save();c.translate(w/2,tall*.5);c.rotate(Math.PI/4);
    rect('#161639',-75,-75,150,150);
    c.strokeStyle=mint;c.lineWidth=7;c.strokeRect(-75,-75,150,150);
    c.strokeStyle=lavender;c.lineWidth=3;c.strokeRect(-67,-67,134,134);c.restore();
    bolt(c,w/2+10,tall*.5+3,2.48,'#e16c22');bolt(c,w/2+10,tall*.5-3,2.48,lemon);
    chevron(c,w/2,62,.9,mint);chevron(c,w/2,tall-52,.76,mint)
   }else{
    for(let j=0;j<3;j++){
     const y=(j+.5)*tall/3;
     chevron(c,w/2,y,.91,navy);chevron(c,w/2,y-8,.88,j%2?lavender:mint)
    }
   }
   for(let k=0;k<5*tall;k++)rect(k%2?'#fff9e926':'#13132a21',w*rand(),tall*rand(),1.4*rand(),2.94*rand());
   c.restore()
  }
 })
}

function finish(canvasTexture,env){
 // The skin beneath the luminous tape is the material of the room.
 return canvasTexture(512,96,(c,w,h)=>{
  const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  if(env==='desk'||env==='living'){
   rect(env==='desk'?'#173961':'#b03930',0,0,w,h);
   rect('#ffe8ac',0,12,w,72);
   for(let i=0;i<17;i++)rect(i%2?'#f5cf88':'#af815a',0,14+i*4,w,1);
   for(let j=0;j<4;j++)rect('#de9f37',52+j*129,0,7,h)
  }else if(env==='kitchen'||env==='bathroom'){
   const tile=env==='bathroom';
   rect(tile?'#358bb7':'#ffe5a2',0,0,w,h);
   for(let i=0;i<16;i++)for(let j=0;j<3;j++){
    const col=(i+j)%2?(tile?'#b5fbfa':'#fff3cf'):(tile?'#3fb0d1':'#ef5044');
    rect(col,i*32+1,j*32+1,30,30);rect('#fff6',i*32+1,j*32+1,30,2)
   }
  }else if(env==='garage'){
   rect('#29384c',0,0,w,h);
   for(let i=0;i<=w;i+=64){
    poly(c,'#ffb334',[[i-56,h],[i,0],[i+35,0],[i-21,h]]);
    screw(c,i+10,16);screw(c,i+10,80)
   }
  }else if(env==='bedroom'){
   const colors=['#e3334a','#ffbd31','#2581ca','#579d52'];
   for(let i=0;i<4;i++){
    rect(colors[i],i*128,0,128,h);rect('#172044',i*128,0,2,h);
    for(let j=0;j<2;j++){
     const x=i*128+32+j*64;
     dot(c,x,51,20,'#17204488');dot(c,x,44,20,'#ffffff95');dot(c,x,47,19,colors[i])
    }
   }
  }else{
   rect('#b97940',0,0,w,h);
   for(let i=0;i<42;i++){
    const y=i*2.3;
    c.beginPath();c.moveTo(0,y);c.bezierCurveTo(175,y+4*Math.cos(i),320,y-6,w,y);
    c.strokeStyle=i%3?'#67321e5a':'#ffdc989d';c.lineWidth=1;c.stroke()
   }
   for(let i=0;i<4;i++){rect('#643920',128*i,0,3,h);screw(c,128*i+11,17);screw(c,128*i+117,78)}
  }
  rect('#11253b',0,0,w,6);rect('#081626',0,h-7,w,7)
 })
}

function badge(canvasTexture,side){
 return canvasTexture(512,154,(c,w,h)=>{
  const gradient=c.createLinearGradient(0,0,w,h);
  gradient.addColorStop(0,'#082a39');gradient.addColorStop(1,'#331a68');
  c.fillStyle=gradient;c.fillRect(0,0,w,h);
  c.strokeStyle='#47fdea';c.lineWidth=7;c.strokeRect(5,5,w-10,h-10);
  c.fillStyle='#8b56ee';c.fillRect(21,h-21,w-42,6);
  c.save();c.translate(side>0?62:w-62,h/2-5);c.scale(-side,1);
  poly(c,'#64ffef',[[-35,19],[1,-17],[-13,-17],[-13,-35],[33,-35],[33,12],[15,12],[15,-3],[-21,33]]);
  c.restore();
  bolt(c,side>0?143:66,72,1.5,'#fff261');
  c.font='italic 900 93px Arial,sans-serif';c.textAlign='center';c.fillStyle='#fffdf1';
  c.fillText('NITRO',side>0?329:240,109,271);
  for(const x of [18,w-18])for(const y of [18,h-18])screw(c,x,y)
 })
}

export function boostArt({T,scene,mesh,mat,canvasTexture,config,cut,box,cyl,sample,LEN}){
 const j=cut.jump;
 if(!j||config.heights)return;
 const {distance:D}=cut,v=config.variant||0;
 const env=config.house?['living','kitchen','garage'][v]:config.env;
 const parts=[[0,j.start],[j.start,j.lip],[j.end,j.flat],[j.flat,j.down],[j.down,D]];
 const atlas=runway(canvasTexture,parts.map(([a,b])=>b-a),v);
 const edgeMap=finish(canvasTexture,env);edgeMap.wrapS=T.RepeatWrapping;
 const skin=new T.MeshStandardMaterial({map:atlas,roughness:.47,bumpMap:atlas,bumpScale:.042,emissiveMap:atlas,emissive:0xffffff,emissiveIntensity:.22});
 const rim=new T.MeshStandardMaterial({map:edgeMap,roughness:.59,metalness:env==='garage'?.45:.025,side:T.DoubleSide});
 const shell=mat(0x172034,.46,.16),metal=mat(0x9eacb9,.31,.47),tip=mat(0xff761d,.36);
 const lamp=color=>new T.MeshBasicMaterial({color,toneMapped:false});
 const ice=lamp(0x69fffa),violet=lamp(0xb68aff),amber=lamp(0xffed7b);
 const first=cut.point(0),yaw=Math.atan2(first.dx,first.dz);
 const at=(d,u=0)=>[first.x+d*first.dx-u*first.rx,first.z+d*first.dz-u*first.rz];
 const height=d=>j.y(d)+.062;
 function block(d,u,y,w,h,l,m){
  const [x,z]=at(d,u);
  const o=box(w,h,l,m,x,y,z,scene,false);o.rotation.y=yaw;return o
 }
 function strip(a,b,from,to,m,UV){
  if(b-a<.001)return;
  const vertices=[],uv=[],index=[];
  const count=Math.ceil((b-a)*5);
  for(let i=0;i<=count;i++){
   const t=i/count,d=i===count?b:a+t*(b-a),y=height(d);
   for(const [s,point] of [from,to].entries()){
    const [u,dy]=point(d,y),[x,z]=at(d,u);
    vertices.push(x,y+dy,z);
    uv.push(...UV(s,t,d))
   }
   const q=2*i;
   if(i<count)index.push(q,q+1,q+2,q+1,q+3,q+2)
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(index);g.computeVertexNormals();
  // These raised decks cast into the static light map once per race.
  mesh(g,m,0,0,0,scene,m===skin||m===rim)
 }
 const flat=(u,y=0)=>()=>[u,y];
 const linear=(s,t)=>[s,t];
 const deck=(a,b,l,r,dy,m)=>strip(a,b,flat(l,dy),flat(r,dy),m,linear);
 const depth=(d,y)=>Math.min(.46,Math.max(.044,y-cut.base));
 for(const [i,[a,b]] of parts.entries()){
  if(b<=a)continue;
  const [top,bottom]=bands[i],glow=i===2?amber:i===1?ice:violet;
  strip(a,b,flat(-2.75),flat(2.75),skin,(s,t)=>[s,1-(bottom-5-t*(bottom-top-10))/2048]);
  if(!i||i===4)continue;
  for(const side of [-1,1]){
   const u=2.75*side;
   strip(a,b,(d,y)=>[u,-depth(d,y)],flat(u),rim,(s,t,d)=>[d/3.4,s]);
   const mid=u-.097*side;
   deck(a,b,mid-.046,mid+.046,.011,glow);
   const band=(b-a)/Math.max(2,Math.ceil((b-a)/1.21));
   for(let d=a+band*.5;d<b;d+=band){
    const mid=u-.26*side;
    deck(d-band*.18,d+band*.18,mid-.05,mid+.05,.012,i===1?violet:ice)
   }
  }
  // A shallow underside. The open sides keep the normal lane readable.
  strip(a,b,(d,y)=>[2.75,-depth(d,y)],(d,y)=>[-2.75,-depth(d,y)],shell,linear)
 }
 // Crossbeams face into the gap but stop at its boundaries.
 for(const [d,step,m] of [[j.lip,-1,ice],[j.end,1,amber]]){
  const y=height(d),x=d+step*.15;
  block(d+step*.0125,0,y-.244,5.49,.42,.023,shell);
  block(d+step*.0007,0,y-.117,5.32,.068,.0012,m);
  for(const sign of [-1,1]){
   const u=2.63*sign;
   block(x,u,y+.042,.245,.171,.248,shell);
   block(x,u,y+.142,.153,.062,.193,m)
  }
 }
 // Soft contact pools sit directly beneath each foot.
 const shade=canvasTexture(128,128,(c,w,h)=>{
  const ramp=c.createRadialGradient(64,64,0,64,64,64);
  for(const [t,a] of [[0,.69],[.29,.54],[.52,.19],[.76,.056],[1,0]])
   ramp.addColorStop(t,'rgba(13,9,28,'+a+')');
  c.fillStyle=ramp;c.fillRect(0,0,w,h)
 });
 const shadeMat=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 function contact(x,z,w,l){
  const m=mesh(new T.PlaneGeometry(w,l),shadeMat,x,cut.base+.048,z,scene,false);
  m.receiveShadow=false;m.rotation.set(-Math.PI/2,yaw,0,'YXZ')
 }
 // Low pairs of feet support the isolated parts, leaving the forks clear.
 const main=[];
 for(let s=0;s<LEN;s+=.84)main.push(sample(s));
 function safe(x,z,r){
  return !main.some(p=>(x-p.x)**2+(z-p.z)**2<r*r)
 }
 for(const d of [j.lip-.73,j.end+.73,j.flat+.52]){
  const h=height(d)-cut.base-.44;
  if(h<.24)continue;
  for(const u of [-1.97,1.97]){
   const [x,z]=at(d,u);
   if(!safe(x,z,5.23))continue;
   contact(x,z,2.5,3.1);
   block(d,u,cut.base+h/2,.41,h,.55,metal);
   block(d,u,cut.base+.128,.81,.256,.97,shell);
   block(d,u,cut.base+h-.139,.704,.28,.94,tip)
  }
 }
 // The sign sits on the fork side of the approach, beyond the kerb.
 let p,x,z;
 for(const back of [4.7,5.9,3.5,7.3,8.8,9.9,11.2,12.4]){
  p=sample(cut.begin-back);x=p.x+j.side*6.24*p.rx;z=p.z+j.side*6.24*p.rz;
  if(safe(x,z,5.32)&&!cut.near(x,z,1.95))break
 }
 const base=cut.base,root=new T.Group();
 root.position.set(x,base,z);root.rotation.y=Math.atan2(-p.dx,-p.dz);scene.add(root);
 contact(x,z,1.8,2);
 box(.63,.22,.58,shell,0,.11,0,root,false);
 box(.15,2.15,.21,metal,0,1.12,0,root,false);
 for(let i=0;i<3;i++)box(.177,.135,.23,i%2?shell:amber,0,1.19+.18*i,0,root,false);
 box(3.71,1.18,.143,shell,0,2.54,0,root,false);
 const face=new T.MeshBasicMaterial({map:badge(canvasTexture,j.side),toneMapped:false});
 mesh(new T.PlaneGeometry(3.62,1.09),face,0,2.54,.079,root,false);
 // A single soft sweep in the lamps acknowledges ignition, with no
 // extra lights in the scene and no repeated flashes on the descent.
 let power=0;
 return (dt,active)=>{
  const target=active?1:0;
  if(!target&&!power)return;
  power+=(target-power)*(1-Math.exp(-dt*(active?8:5)));
  if(power<.001&&!active)power=0;
  skin.emissiveIntensity=.22+.21*power;
  violet.color.setRGB(.47-.28*power,.255+.54*power,1);
  ice.color.setRGB(.14+.46*power,1,.956);
 }
}
