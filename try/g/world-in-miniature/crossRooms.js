// The two playable slabs end at the stairwell. All furniture coordinates are
// local to a room centred on its own floor, including the downstairs props.
const pairs=[['bedroom','lounge'],['lounge','kitchen'],['study','garage']];
const palettes={
 bedroom:['#d5a07e','#b1806a','#484177','#9d6685','#ffd29a'],
 lounge:['#bc8354','#9a5e40','#165967','#b04935','#e9bc7d'],
 kitchen:['#efe0ca','#b2cbc0','#276053','#48938b','#e7b845'],
 study:['#987051','#704633','#2c4056','#417382','#dcb07a'],
 garage:['#687281','#565e69','#334354','#d43426','#f4b939']
};

export function crossRooms(e){
 const {scene,T,mat,mesh,group,canvasTexture,track,W,LEN,sample,config,cut,elevation,
  sun,ambient,fill,dynamic,animated,register,circ,solid}=e;
 const v=config.variant,pi=Math.PI,half=pi/2;
 let seed=38771+v;
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 sun.color.set([0xffe6c4,0xffedbd,0xffc58c][v]);sun.intensity=[3.14,3.34,2.66][v];
 sun.position.set(v===1?34:-36,66,v===2?-33:28);
 ambient.intensity=[1.62,1.52,1.49][v];ambient.color.set(v===2?0xb9cfff:0xd4e6ff);
 ambient.groundColor.set([0x795257,0x906142,0x6b5672][v]);
 fill.color.set([0xbaddff,0xcfecff,0x91caff][v]);fill.intensity=v===2?1.69:1.12;
 scene.fog.near=95;scene.fog.far=236;scene.fog.color.set([0xdabec5,0xf6dcc3,0xb3bdd9][v]);
 const ink=mat(0x172333),coal=mat(0x161618,.88),wood=mat(0xa96943),darkwood=mat(0x54362e);
 const cream=mat(0xffeac7),white=mat(0xf7f6e8),red=mat(0xe94331),sky=mat(0x358eb0),lake=mat(0x197671);
 const mint=mat(0x88b9a5),mango=mat(0xffb729),pink=mat(0xd86e8f),purple=mat(0x605690),leaf=mat(0x426a3e);
 const brass=mat(0xd99843,.32,.5),steel=mat(0xabc1c7,.32,.51);
 const glow=new T.MeshBasicMaterial({color:0xffe2a0,toneMapped:false});
 const toys=[red,sky,mango,lake,cream,pink,purple];
 const boxGeo=new T.BoxGeometry(1,1,1),bubble=new T.SphereGeometry(1,10,7);
 function b(p,x,y,z,w,h,d,m){
  const o=mesh(boxGeo,m,x,y,z,p,false);o.scale.set(w,h,d);
  return m===wood||m===darkwood?wrap(o,m===wood?oak:walnut,false,h>w*1.8):o
 }
 function egg(p,x,y,z,w,h,d,m){
  const o=mesh(bubble,m,x,y,z,p,false);o.scale.set(w,h,d);return o
 }
 function cyl(p,x,y,z,r,h,m,foot=r,n=14){
  return mesh(new T.CylinderGeometry(r,foot,h,n),m,x,y,z,p,false)
 }
 function hoop(p,x,y,z,r,th,m,vertical=false){
  const o=mesh(new T.TorusGeometry(r,th,5,24),m,x,y,z,p,false);if(!vertical)o.rotation.x=half;return o
 }
 function plane(p,x,y,z,w,h,m,flat=false){
  const o=mesh(new T.PlaneGeometry(w,h),m,x,y,z,p,false);if(flat)o.rotation.x=-half;return o
 }
 function soft(p,x,y,z,w,h,d,r,m){
  const g=new T.BoxGeometry(w,h,d,3,3,3),a=g.attributes.position,n=g.attributes.normal;
  const max=new T.Vector3(w/2-r,h/2-r,d/2-r),min=max.clone().negate();
  const vertex=new T.Vector3(),near=new T.Vector3();
  for(let i=0;i<a.count;i++){
   vertex.fromBufferAttribute(a,i);
   if(Math.abs(vertex.x)<w*.42)vertex.x=Math.sign(vertex.x)*max.x;
   if(Math.abs(vertex.y)<h*.42)vertex.y=Math.sign(vertex.y)*max.y;
   if(Math.abs(vertex.z)<d*.42)vertex.z=Math.sign(vertex.z)*max.z;
   near.copy(vertex).clamp(min,max);vertex.sub(near).normalize();n.setXYZ(i,vertex.x,vertex.y,vertex.z);
   vertex.multiplyScalar(r).add(near);a.setXYZ(i,vertex.x,vertex.y,vertex.z)
  }
  const o=mesh(g,m,x,y,z,p,false);return m===wood?wrap(o,oak):o
 }
 function stain(rgb){
  const map=canvasTexture(96,96,c=>{
   const g=c.createRadialGradient(48,48,1,48,48,48);
   for(const [q,a] of [[0,.85],[.52,.45],[1,0]])g.addColorStop(q,'rgba('+rgb+','+a+')');
   c.fillStyle=g;c.fillRect(0,0,96,96)
  });
  return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})
 }
 const shade=stain('26,12,19'),pool=stain('255,165,72');
 function shadow(p,x,z,w,d,y=.011){return plane(p,x,y,z,w,d,shade,true)}
 function polygon(c,col,...xy){
  c.fillStyle=col;c.beginPath();c.moveTo(xy[0],xy[1]);
  for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);c.fill()
 }
 function disk(c,x,y,r,col){
  c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*pi);c.fill()
 }
 function star(c,x,y,r,col){
  const pts=[];for(let i=0;i<10;i++){
   const a=pi*i/5,q=i%2?r*.44:r;pts.push(x+Math.sin(a)*q,y-Math.cos(a)*q)
  }
  polygon(c,col,...pts)
 }
 // Paint the bindings, veneer and upholstery once. Insets leave room for
 // bilinear filtering around each patch when the camera is at road level.
 let patina=2473;
 const grain=()=>((patina=Math.imul(patina,1664525)+1013904223>>>0)/4294967296);
 const atlas=canvasTexture(1536,1024,c=>{
  function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function ramp(x,y,w,h,colors,vert=false){
   const g=c.createLinearGradient(x,y,x+(vert?0:w),y+(vert?h:0));
   colors.forEach((col,k)=>g.addColorStop(k/(colors.length-1),col));rect(x,y,w,h,g)
  }
  function line(x,y,w,h,col,lw=1){
   c.lineWidth=lw;c.strokeStyle=col;c.strokeRect(x,y,w,h)
  }
  const names=['ÓRBITA','VENTO','PISTA 7','MARÉS','ROTAS','A LUA','CURVAS','ARTE','TURBO','SERRA',
               'ATLAS','CÉU AZUL','MOTORES','OS ASTROS','BOX 12','VIAGEM','O MAR','ESTRELAS','COPA','VOLTAS'];
  const colors=['#13605d','#ce4834','#283c5f','#df9a37','#824465','#33849d','#9b3428','#efcb92','#285955','#473668'];
  for(let i=0;i<20;i++){
   c.save();c.translate(i%10*72,i<10?0:256);
   const color=colors[(i*3+Math.floor(i/10)*6)%10],foil=color==='#efcb92'?'#702c25':'#ffde90';
   rect(0,0,72,256,color);
   ramp(0,0,72,256,['#120d238c','#220e2917','#ffffff20','#ffffff0c','#22121036','#231322ad']);
   ramp(0,0,72,256,['#20152080','#13152600','#17102400','#1c121605','#150e1b80'],true);
   for(const y of [13,19,215,237])rect(7,y,58,y===19||y===215?4:1.6,foil);
   if(i%3===1)rect(10,60,52,146,'#1d243868');
   if(i%3===0)line(14,58,44,143,foil,1.7);
   if(i%2)star(c,36,40,12,foil);
   else{disk(c,36,40,10,foil);disk(c,40,38,8,color)}
   c.textAlign='center';
   c.font='bold 13px sans-serif';c.fillStyle=foil;c.fillText(String(i+1).padStart(2,'0'),36,233);
   c.translate(36,130);c.rotate(-half);c.font='bold '+(i%4?'22px serif':'21px sans-serif');
   c.fillStyle='#371a1a';c.fillText(names[i],0,9,128);
   c.fillStyle=foil;c.fillText(names[i],1,7,128);c.restore()
  }
  rect(720,0,48,512,'#dec9a4');
  for(let i=0;i<48;i+=2)rect(720+i,0,1,512,i%6?'#5c391747':'#ffefbf');
  // Finished oak and the shadowed back panels of the bookcases.
  for(let s=0;s<2;s++){
   const y=192*s;
   ramp(768,y,768,192,s?['#271a1e','#65392b','#432623']:['#9f5934','#cb8854','#a35f3d','#b77247'],true);
   for(let k=0;k<140;k++){
    const v=y+4+grain()*184,shift=grain()*8;
    c.beginPath();c.moveTo(768,v);
    c.bezierCurveTo(1082,v+shift,1165,v-shift,1536,v);
    c.strokeStyle=k%4?'#55261c25':'#ffda972e';c.lineWidth=.4+grain()*1.22;c.stroke()
   }
   for(let i=0;i<4;i++){
    const u=846+grain()*604,v=y+20+grain()*139;
    for(let k=1;k<6;k++){
     c.beginPath();c.ellipse(u,v,11*k,k*1.86,.012,0,2*pi);c.strokeStyle='#5122102b';c.stroke()
    }
   }
  }
  for(let i=0;i<2;i++){
   const x=768+i*384;
   ramp(x,384,384,128,i?['#ffabbd','#e29097','#c9707c']:['#fff5d8','#f1d4ad','#d3986c'],true);
   for(const k of [14,18,22])line(x+k,384+k,384-2*k,128-2*k,k===18?'#fff1d6b0':'#71261861',2);
   disk(c,x+192,450,23,'#582d3477');disk(c,x+192,448,20,'#f0b264');
   disk(c,x+192,448,16,'#9c5827')
  }
  // Quilted cotton, with contrasting stitches inside each pieced square.
  for(let i=0;i<4;i++){
   const x=i*384,palette=[['#54417f','#735798'],['#186765','#307975'],['#943626','#be5037'],['#dac6ad','#fff2df']][i];
   rect(x,512,384,512,palette[0]);
   for(let a=0;a<4;a++)for(let b=0;b<5;b++){
    const u=x+a*96,v=512+b*102;
    if(!i){
     rect(u,v,96,102,palette[(a+b)%2]);
     line(u+2,v+2,92,98,'#311f6066',3);
     c.setLineDash([3,4]);line(u+7,v+7,82,88,'#ffedce91',1.3);c.setLineDash([]);
     star(c,u+22,v+20,8,'#fff2cbab');star(c,u+78,v+82,4,'#f5c184aa')
    }
   }
   if(i)ramp(x,512,384,512,[palette[0],palette[1],palette[1],palette[0]],true);
   for(let j=0;j<384;j+=4)rect(x+j,512,1,512,'#fff7cd2b');
   for(let j=0;j<512;j+=4)rect(x,512+j,384,1,'#17121e29');
   for(let j=0;j<1800;j++)rect(x+grain()*381,512+grain()*509,1.5,2.3,j%2?'#fff7e32e':'#2614231e');
   line(x+12,524,360,488,'#2c112948',4);line(x+16,528,352,480,'#fff5d871',2)
  }
 });
 const finish=new T.MeshStandardMaterial({map:atlas,bumpMap:atlas,bumpScale:.017,roughness:.66,envMapIntensity:.36});
 const oak=[768,0,768,192],walnut=[768,192,768,192],clothPatch=i=>[384*i,512,384,512];
 function wrap(obj,area,spine=false,vertical=false){
  const geometry=obj.geometry===boxGeo?boxGeo.clone():obj.geometry,uv=geometry.attributes.uv;
  for(let i=0;i<uv.count;i++){
   const face=i>>2;
   let [x,y,w,h]=area;
   if(spine){
    if(face===2||face===3)[x,y,w,h]=[720,0,48,512];
    else if(face!==4){x+=3;w=13}
   }
   const u=uv.getX(i),v=uv.getY(i);
   uv.setXY(i,(x+3+(vertical?v:u)*(w-6))/1536,1-(y+3+(vertical?u:1-v)*(h-6))/1024)
  }
  obj.geometry=geometry;obj.material=finish;return obj
 }
 // Paint the warp, pile and grime into the floor itself. This keeps the
 // material continuous all the way to the stair lip without z-fighting.
 function flooring(room){
  const [light,dark,blue,edge,accent]=palettes[room],stone=room==='kitchen'||room==='garage';
  const map=canvasTexture(1024,1152,(c,w,h)=>{
   c.fillStyle=stone?'#555d62':'#5a3925';c.fillRect(0,0,w,h);
   if(stone){
    const garage=room==='garage',size=garage?256:128;
    for(let j=0;j<9;j++)for(let i=0;i<8;i++){
     const x=i*size,y=j*size;
     const g=c.createLinearGradient(x,y,x+size,y+size);
     g.addColorStop(0,(i+j)%2?light:dark);g.addColorStop(1,(i+j)%3?light:dark);
     c.fillStyle=g;c.fillRect(x+2,y+2,size-4,size-4);c.fillStyle='#ffffff60';c.fillRect(x+3,y+3,size-6,2);
     if(!garage)polygon(c,blue,x,y-15,x+15,y,x,y+15,x-15,y)
    }
   }else{
    for(let j=0;j<24;j++)for(let i=-1;i<3;i++){
     const x=i*448+(j%3)*149,y=j*48;
     const g=c.createLinearGradient(x,y,x,y+48);
     g.addColorStop(0,dark);g.addColorStop(.17,light);g.addColorStop(.82,light);g.addColorStop(1,dark);
     c.fillStyle=g;c.fillRect(x+1,y+1,447,47);
     c.fillStyle=grain()>.53?'#69291315':'#ffe89d1c';c.fillRect(x+2,y+2,445,44);
     if(grain()<.57){
      const x0=x+62+grain()*320,y0=y+15+grain()*18;
      for(let a=0;a<6;a++){
       c.strokeStyle='#64291238';c.lineWidth=.8;
       c.beginPath();c.ellipse(x0,y0,5+a*8,.6+a*1.56,.006*a,0,2*pi);c.stroke()
      }
     }
     for(let k=0;k<44;k++){
      const px=x+randRange(228),py=y+3+randRange(41);
      c.strokeStyle=k%3?'#562c1724':'#ffdcaa3c';c.lineWidth=rnd()+.32;
      c.beginPath();c.moveTo(px,py);c.bezierCurveTo(px+76,py+randRange(3),px+110,py-randRange(4),px+randRange(210),py);c.stroke()
     }
    }
   }
   if(room==='garage'){
    for(const y of [86,h-102]){
     c.fillStyle='#353839';c.fillRect(0,y,w,20);
     for(let x=0;x<=w;x+=44)polygon(c,accent,x,y,x+23,y,x+10,y+20,x-13,y+20)
    }
    for(let i=0;i<15;i++){
     c.beginPath();c.arc(768,369,380+i*1.83,.51,2.39);c.strokeStyle='#1b17132b';c.lineWidth=1.7;c.stroke()
    }
    for(let i=0;i<160;i++)disk(c,rnd()*w,rnd()*h,rnd()*23+2,'#29202012')
   }else if(room!=='kitchen'){
    c.save();c.translate(512,576);c.rotate(room==='study'?-.085:.061);
    c.shadowColor='#302531bb';c.shadowBlur=12;
    c.fillStyle=blue;c.fillRect(-375,-409,750,818);c.shadowBlur=0;
    for(const d of [12,24,63,73]){
     c.strokeStyle=d===24?edge:accent;c.lineWidth=d===24?11:3;c.strokeRect(-375+d,-409+d,750-2*d,818-2*d)
    }
    for(let i=-6;i<=6;i++)for(const side of [-1,1]){
     const x=i*51,y=side*363;
     polygon(c,accent,x-13,y,x,y-10,x+13,y,x,y+10)
    }
    if(room==='study'){
     for(let i=-15;i<=15;i++){
      c.fillStyle=i%5?'#badadb4a':'#badadb99';c.fillRect(i*20,-337,1,674);c.fillRect(-301,i*20,602,1)
     }
     for(let i=0;i<7;i++){
      c.strokeStyle='#c7e8d686';c.lineWidth=3;
      c.beginPath();c.arc(-56,-105,53+i*28,0,2*pi);c.stroke()
     }
    }else if(room==='bedroom'){
     for(let i=0;i<74;i++)star(c,rnd()*540-270,rnd()*590-295,rnd()*14+6,i%2?accent:edge);
     disk(c,0,0,158,accent);disk(c,68,-37,139,blue)
    }else{
     for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)for(const d of [54,41,30,17]){
      const x=i*116,y=j*129;polygon(c,d===54?edge:d===30?accent:blue,x-d,y,x,y-d,x+d,y,x,y+d)
     }
    }
    // Woven backing, bound edges and individually cut tassels.
    for(const side of [-1,1]){
     for(let x=-370;x<=370;x+=3){
      const size=6+grain()*6;
      c.fillStyle=x%2?'#563a37ad':'#f1c38ed7';c.fillRect(x,409*side,1.8,size*side)
     }
     for(let y=-6;y<=6;y++){
      const v=y*53;
      polygon(c,accent,side*339,v-14,side*349,v,side*339,v+14,side*329,v);
      polygon(c,edge,side*339,v-6,side*344,v,side*339,v+6,side*334,v)
     }
    }
    c.strokeStyle='#ffffce9c';c.lineWidth=1.8;c.setLineDash([4,4]);
    c.strokeRect(-368,-402,736,804);c.strokeRect(-294,-328,588,656);c.setLineDash([]);
    for(let x=-374;x<375;x+=3){
     c.fillStyle=x%2?'#26163220':'#ffeac815';c.fillRect(x,-408,1,816)
    }
    for(let y=-405;y<409;y+=4){
     c.fillStyle='#150d261d';c.fillRect(-374,y,748,1)
    }
    const sheen=c.createLinearGradient(-374,-396,370,359);
    sheen.addColorStop(0,'#16102450');sheen.addColorStop(.55,'#fff0b709');sheen.addColorStop(1,'#22142745');
    c.fillStyle=sheen;c.fillRect(-374,-408,748,816);
    c.restore()
   }
   c.save();c.translate(0,138);c.transform(1,.27,-.32,1,0,0);
   c.fillStyle=room==='garage'?'#83a8ec21':'#ffd9942d';
   for(let i=0;i<5;i++)for(let j=0;j<2;j++)c.fillRect(180*i,179*j,164,161);
   c.restore();
   for(let i=0;i<39500;i++){c.fillStyle=i%2?'#160c1325':'#ffeee224';c.fillRect(rnd()*w,rnd()*h,1.7,2.9)}
  });
  return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.056,roughness:room==='kitchen'?.38:.81,envMapIntensity:.29})
 }
 function randRange(max){return rnd()*max}
 const occupied=[];
 const sides=[-1,1];
 function roomGroup(side,x,z,rot=0){
  const g=group(x,side<0?0:-12,z);g.rotation.y=rot;return g
 }
 function island(x,z,w,d,h,angle=0){
  const side=Math.sign(x),q=roomGroup(side,x,z,angle);q.position.y+=h/2;
  const dx=Math.abs(Math.cos(angle))*w+Math.abs(Math.sin(angle))*d;
  const dz=Math.abs(Math.sin(angle))*w+Math.abs(Math.cos(angle))*d;
  Object.assign(q.userData,{halfX:dx/2,halfZ:dz/2,halfY:h/2,height:h});
  if(e.occluders){e.occluders.push(q);dynamic.push(q)}
  occupied.push({x,z,w:dx/2,d:dz/2});
  if(Math.abs(x)<96&&Math.abs(z)<48)solid(x,z,w,d,angle);
  const body=group(0,-h/2,0,q);shadow(body,0,0,w*1.45,d*1.46);return body
 }
 function open(x,z,r){
  if(Math.abs(x)-r<18||Math.abs(x)+r>95||Math.abs(z)+r>46)return false;
  if(x>0&&Math.abs(x-config.underX)<12+r&&Math.abs(z-config.underZ)<9+r)return false;
  if(occupied.some(t=>Math.abs(x-t.x)<t.w+r+.65&&Math.abs(z-t.z)<t.d+r+.65))return false;
  if(cut.near(x,z,r+1.06))return false;
  return track.every(t=>(x-t.x)**2+(z-t.z)**2>(W/2+r+1.5)**2)
 }
 // Glass reflections and a layered landscape painted for the window and
 // screens. Only two textures per course, shared by all framed displays.
 function landscape(night){
  const map=canvasTexture(768,416,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h);
   g.addColorStop(0,night?'#1a1946':'#258fc3');g.addColorStop(.7,night?'#ea5e91':'#ffce89');g.addColorStop(1,'#17364e');
   c.fillStyle=g;c.fillRect(0,0,w,h);disk(c,515,151,night?64:96,'#ffe7a8');
   if(night){for(let i=0;i<62;i++)disk(c,w*rnd(),rnd()*137,1+1.6*rnd(),'#ffe9b7')}
   for(let i=0;i<3;i++){
    c.beginPath();c.moveTo(0,h);
    for(let x=0;x<=w;x+=11)c.lineTo(x,211+46*i+35*Math.sin(x*.018+i)+34*Math.cos(x*.029)-18*rnd());
    c.lineTo(w,h);c.fillStyle=(night?['#6b4075','#4b325f','#261838']:['#6c8993','#366f74','#134250'])[i];c.fill()
   }
   for(let i=0;i<22;i++){
    const x=i*37,y=276+rnd()*91;c.fillStyle=night?'#17213c':'#1b4151';c.fillRect(x,y,41,h-y);
    for(let j=0;j<11;j++)if(rnd()>.38){c.fillStyle='#ffd168';c.fillRect(x+6+j%3*10,y+11+Math.floor(j/3)*12,5,6)}
   }
   polygon(c,'#ffffff14',0,0,444,0,274,h,0,h)
  });
  return new T.MeshBasicMaterial({map,toneMapped:false})
 }
 const daylight=landscape(v===2),screen=landscape(v!==2);
 function palm(p,x,z,s){
  const q=group(x,0,z,p);q.scale.setScalar(s);shadow(q,0,0,14,14);
  cyl(q,0,2.7,0,3.96,5.4,wood,3.21);hoop(q,0,5.14,0,3.81,.38,cream);cyl(q,0,5.4,0,3.48,.2,darkwood);
  for(let i=0;i<13;i++){
   const a=i*2.399,r=2+i%4*.87;
   const o=egg(q,r*Math.sin(a),10+i%5,r*Math.cos(a),1.59,6+i%4,.66,i%2?leaf:mint);
   o.rotation.set(.29+r*.12,a,.08,'YXZ')
  }
 }
 let spine=0;
 function books(p,x,y,z,n,w,h){
  for(let i=0;i<n;i++){
   const xx=x+w*i,hh=h*(.76+.23*rnd());
   const id=(spine*7+(spine>>3)*3)%20;spine++;
   const deep=w*2.83,front=z+deep*.5-.54*grain();
   wrap(b(p,xx,y+hh/2,front-deep*.5,w*(.87+.095*grain()),hh,deep,finish),
    [72*(id%10),id<10?0:256,72,256],true);
   shadow(p,xx,front-1,w*1.5,3.44,y-.006)
  }
 }
 function display(p,x,y,z,w,h){
  soft(p,x,y,z,w,h,1.04,.34,coal);plane(p,x,y,z+.55,w-.95,h-1.02,screen);
  b(p,x,y-h*.5+.16,z+.56,.66,.14,.09,glow)
 }
 function lampshade(p,x,y,z){
  cyl(p,x,y+.31,z,2.36,.62,brass);cyl(p,x,y+4.6,z,.21,9,brass);
  cyl(p,x,y+9.6,z,2.69,5.6,glow,3.78,24);hoop(p,x,y+6.8,z,3.74,.13,brass)
 }
 function shelf(q,width){
  b(q,0,12,-4.56,width,24,1,darkwood);
  for(const side of sides)b(q,side*(width/2-.62),12,0,1.24,24,10,wood);
  for(let j=0;j<4;j++){
   const y=1+j*7.5;
   b(q,0,y,0,width,.87,10,wood);
   b(q,0,y-.26,5.04,width-.25,.12,.13,darkwood);
   b(q,0,y+.24,5.04,width-.25,.074,.13,brass);
   if(j<3)shadow(q,0,1,width*1.28,7,y+.438)
  }
  for(let j=0;j<3;j++)books(q,-width/2+2.7,j*7.5+1.45,1.82,Math.floor((width-3)/1.98)-j,1.98,6.43)
 }
 function tyre(p,x,y,z,r){
  const q=group(x,y,z,p);q.scale.setScalar(r);
  cyl(q,0,0,0,1,.54,coal,1,22);
  for(const k of [-.21,.21])hoop(q,0,k,0,.905,.10,ink);
  cyl(q,0,.26,0,.66,.08,steel,.66,20);cyl(q,0,.31,0,.52,.044,ink);
  for(let i=0;i<3;i++)b(q,0,.346,0,.174,.045,1.06,steel).rotation.y=pi*i/3;
  cyl(q,0,.4,0,.182,.14,coal)
 }
 // Small screen-printed racing posters and matching model catalogues.
 // The wall and the trackside books share three portrait illustrations.
 const prints=new T.MeshStandardMaterial({roughness:.57,map:canvasTexture(768,320,c=>{
  for(let j=0;j<3;j++){
   c.save();c.translate(256*j,0);c.beginPath();c.rect(0,0,256,320);c.clip();
   const [sky,land,paint]=[['#3187a0','#13374b','#e44729'],['#e25532','#5a203b','#ffbc35'],['#443473','#1a2245','#13c5c0']][j];
   const pale='#fff0c5';
   c.fillStyle=sky;c.fillRect(0,0,256,320);
   disk(c,j===1?157:96,128,64,'#ffd269');
   if(j===2){disk(c,74,110,53,sky);for(let i=0;i<24;i++)star(c,9+(i*47)%235,70+(79*i)%75,2+i%4,pale)}
   polygon(c,land,0,147,43,107,90,158,168,97,256,164,256,320,0,320);
   polygon(c,pale,132,125,168,97,199,121,173,112,165,118,161,110);
   for(let k=0;k<5;k++)polygon(c,k===2?paint:pale,0,238+k*10,256,190+k*7,256,192+k*7,0,246+k*10);
   c.save();c.translate(128,212);c.rotate(-.176);
   polygon(c,paint,-106,-31,-62,-36,-26,-65,24,-65,53,-42,99,-28,112,-13,109,-5,-102,-5);
   polygon(c,land,-52,-36,-21,-58,20,-58,42,-39);
   polygon(c,pale,-94,-25,100,-20,97,-15,-91,-17);
   for(const x of [-62,67]){disk(c,x,-8,25,'#10172a');disk(c,x,-8,16,pale);disk(c,x,-8,11,land)}
   c.restore();
   c.textAlign='center';c.font='italic 900 38px sans-serif';c.fillStyle=pale;
   c.fillText(['SERRA','POENTE','NOITE'][(v+j)%3],128,51,217);
   c.font='bold 18px sans-serif';c.fillText('MINI GP   /   0'+(j+1),128,297);
   c.strokeStyle=pale;c.lineWidth=3;c.strokeRect(8,8,240,304);c.restore()
  }
 })});
 function print(p,x,y,z,w,h,id,flat=false){
  const o=plane(p,x,y,z,w,h,prints,flat),uv=o.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setX(i,(id+.01+.98*uv.getX(i))/3);
  return o
 }
 function backWall(p,room){
  const cold=room==='garage',tone={bedroom:purple,lounge:lake,kitchen:mint,study:wood,garage:ink}[room];
  b(p,0,23,0,98,65,2,tone);b(p,0,1.7,1.21,98,3.5,.6,cream);
  if(cold){
   b(p,0,19,1.8,53,39,1.39,coal);
   for(let k=0;k<12;k++)b(p,0,1.7+k*3.13,2.68,50.1,2.925,.3,steel);
   b(p,0,38,2.9,55,.66,.76,red);
   for(let j=-1;j<=1;j++)b(p,j*16,26.69,2.95,14.8,2.41,.37,ink)
  }else{
   plane(p,0,24,1.33,58,32,daylight);
   for(const x of [-29,-10,10,29])b(p,x,24,2.13,.96,33,1.6,cream);
   for(const y of [8,21,40])b(p,0,y,2.13,59,.86,1.6,cream);
   b(p,0,7.47,3.82,62,1.04,6,wood);
   for(const s of sides)for(let j=0;j<6;j++)
    cyl(p,s*(25.9+j*2.17),23,5.91+Math.sin(j),1.58,38,room==='bedroom'?pink:cream,1.9,10)
  }
 }
 function floor(side,room){
  const p=roomGroup(side,55*side,0);
  // Thick cutaway fascia and narrow ash inlay on the stair-side edge.
  b(p,0,-1.42,0,82,2.81,96,wood);
  plane(p,0,0,0,82,96,flooring(room),true);
  b(p,-side*40.56,-.47,0,.88,.949,96,cream);
  b(p,-side*40.68,-1.64,0,.58,.37,96,darkwood);
  b(p,11.9*side,-6.13,0,105.75,6.48,162,darkwood);
  b(p,11.9*side,-2.99,0,105.75,.4,162,room==='garage'?ink:wood);
  for(const s of sides){
   const wall=group(10*side,0,s*80,p);wall.rotation.y=s>0?pi:0;
   if(s<0)backWall(wall,room);
   else{
    b(wall,0,26,0,114,66,2,room==='garage'?ink:cream);
    b(wall,0,1.63,1.1,112,4,.76,wood);
    for(let i=-1;i<=1;i++){
     const x=i*21;b(wall,x,24,1.45,18,24,.85,wood);
     plane(wall,x,24,1.91,17,23,white);print(wall,x,24,2,15,20,(i+1+(side<0?1:0))%3);
    }
   }
  }
  const end=group(64.6*side,0,0,p);end.rotation.y=-side*half;
  b(end,0,24,0,161,61,2,room==='kitchen'?mint:cream);b(end,0,3,1.24,161,7,.6,wood);
  b(end,0,7,1.7,161,.5,.51,darkwood);
  const hutch=group(0,-2.74,9,end);
  if(room==='garage'||room==='kitchen'){
   const enamel=room==='garage'?red:lake;
   for(let j=-2;j<=2;j++){
    const x=j*16.5;
    b(hutch,x,7.9,0,16.25,15.8,13,enamel);b(hutch,x,16,0,16.5,1.09,14,cream);
    for(let k=0;k<4;k++){
     b(hutch,x,2.47+k*3.68,6.69,15.6,3.3,.54,room==='garage'?red:mint);
     b(hutch,x,3+k*3.68,7.19,6,.38,.51,steel)
    }
    if(room==='garage'){
     b(hutch,x,24,-5,16.4,13,1.3,ink);
     for(let k=-1;k<=1;k++){
      const q=group(x+4.5*k,23,-4.05,hutch);
      b(q,0,0,0,.63,6.5,.39,steel);hoop(q,0,4,0,1.09,.37,steel,true);
      b(q,0,-2.15,0,.99,3.46,.61,k?red:mango)
     }
    }else{
     b(hutch,x,31,-1,16,11.5,11,cream);
     b(hutch,x-6,30,4.8,.51,4,.53,brass);
     for(let k=-1;k<=1;k++){cyl(hutch,x+4*k,18.7,2,1.7,4.36,k?mint:white);cyl(hutch,x+4*k,21,2,1.78,.57,wood)}
    }
   }
   b(hutch,0,32,-4,82,1.46,4,ink);b(hutch,0,31.6,4.52,78,.62,1,glow)
  }else{
   for(let j=-1;j<=1;j++)shelf(group(j*29.4,0,0,hutch),29);
   for(const k of sides)lampshade(hutch,k*30,24,0)
  }
  palm(p,-side*7.5,-62,1.31);
  palm(p,side*21,61,1.12);
  return p
 }
 const [up,down]=pairs[v];
 floor(-1,up);floor(1,down);
 // Each centrepiece occupies a measured pocket between two branches of the
 // route. The bounds are centred in world space for camera occlusion tests.
 function sofa(x,z,ang,width){
  const q=island(x,z,width,12.8,12,ang),cloth=v===0?lake:red;
  for(const s of sides)for(const k of sides)cyl(q,s*(width*.5-1.8),.63,k*4.9,.55,1.31,wood,.4);
  const padded=(...args)=>wrap(soft(...args),clothPatch(v+1));
  padded(q,0,2.19,0,width,2.37,12.63,.81,cloth);
  for(const s of sides){
   padded(q,s*(width/2-1.3),4.78,.3,2.55,4.83,11.98,1.11,cloth);
   const cx=s*(width-5.55)/4;
   padded(q,cx,4.12,-1.24,(width-5.7)/2,2.27,10,.89,cloth);
   padded(q,cx,7.62,4.12,(width-5.7)/2,8.05,3.2,1.3,cloth).rotation.x=.11;
   for(const j of sides)egg(q,cx+j*1.87,9.36,2.67,.21,.21,.21,ink);
   const pillow=group(s*(width*.5-5.41),7.42,.02,q);pillow.rotation.set(.38,s*.23,s*.26);
   soft(pillow,0,0,0,5.49,5.44,2.4,1.08,s<0?cream:mango);
   soft(pillow,0,0,-1.19,2.67,2.67,.25,.11,s<0?red:lake).rotation.z=pi/4;
   soft(pillow,0,0,-1.32,1.29,1.29,.08,.03,cream).rotation.z=pi/4
  }
  const t=roomGroup(Math.sign(x),x,-64);
  b(t,0,1.47,0,51,7.84,10,wood);b(t,0,1.43,5.09,18,5.73,.23,darkwood);
  b(t,0,.1,5.42,15,1.6,.78,ink);b(t,5,.1,5.9,2,.3,.25,glow);
  for(const side of sides){
   const x=side*17;
   b(t,x,1.5,5.12,14.7,6.03,.31,darkwood);
   for(let i=0;i<15;i++)b(t,x+i*.95-6.65,1.53,5.36,.67,5.64,.31,wood);
   b(t,x-side*5.6,2,5.62,.29,1.75,.34,brass);
   for(let i=0;i<4;i++)b(t,side*6.2-i*.46,.22,5.85,.16,.17,.06,i?red:glow)
  }
  b(t,0,5.59,0,52,.75,10.72,cream);
  display(t,0,18,-.4,37,20.8);
  for(const s of sides){
   b(t,s*11,7.1,0,1.1,3.44,1.72,coal).rotation.z=s*.35;
   b(t,s*21.9,10.62,0,5.4,9.65,4.82,coal);
   for(const y of [8.91,12.82]){
    cyl(t,s*21.9,y,2.56,1.82,.34,ink).rotation.x=half;
    hoop(t,s*21.9,y,2.86,1.54,.13,brass,true);
    cyl(t,s*21.9,y,2.82,1.41,.24,coal,1.45,18).rotation.x=half;
    egg(t,s*21.9,y,2.99,.51,.51,.18,steel)
   }
  }
 }
 const plushLow=new T.SphereGeometry(1,6,4);
 function rabbit(p,x,y,z,k){
  const detail=(x,y,z,w,h,d,m)=>{
   const o=mesh(plushLow,m,x,y,z,q,false);o.scale.set(w,h,d);return o
  };
  const q=group(x,y,z,p);q.scale.setScalar(k);
  if(k>1)shadow(q,0,.33,6.96,5.47,-.035);
  egg(q,0,1.81,0,1.89,2.03,1.41,cream);
  if(k>1)detail(0,1.53,1.19,1.03,.97,.33,white);
  egg(q,0,4.14,0,2.07,1.94,1.82,cream);
  for(const s of sides){
   for(let j=0;j<2;j++)egg(q,s*.98,6.66,.59*j,.64-.29*j,1.84-.41*j,j?.15:.65,j?pink:cream).rotation.z=-s*.15;
   egg(q,s*.76,4.44,1.68,.218,.254,.183,ink);
   if(k>1){
    detail(s*.76-.05,4.524,1.834,.059,.063,.046,white);
    detail(s*.34,3.78,1.718,.42,.327,.19,white);
    detail(s*.21,3.66,1.917,.177,.044,.03,darkwood).rotation.z=s*.33;
    detail(s*1.65,1.96,.78,.52,.98,.54,cream).rotation.z=s*.29;
    detail(s*1.29,.71,2.011,.57,.47,.138,pink);
    detail(s*.394,2.66,1.525,.43,.31,.24,red).rotation.z=s*.28;
   }
   egg(q,s*1.21,3.87,1.44,.31,.17,.18,pink);
   egg(q,s*1.29,.71,.82,.94,.82,1.27,cream)
  }
  if(k>1)detail(0,2.68,1.756,.23,.22,.16,mango);
  egg(q,0,3.98,1.849,.29,.21,.2,pink);hoop(q,0,2.72,0,1.57,.24,red)
 }
 if(v===0){
  const q=island(-35,1,21,27,11.1);
  soft(q,0,1.96,0,21,3.1,27,1,wood);
  wrap(soft(q,0,5.51,-12.65,21,10.7,1.7,.66,purple),clothPatch(0));
  for(const s of sides)for(const j of [-1,0,1]){
   egg(q,s*4.9+j*2.33,8.2,-11.78,.14,.14,.11,brass);
   egg(q,s*4.9+j*2.33,8.2,-13.53,.14,.14,.11,brass)
  }
  soft(q,0,3.87,.39,20.65,2.3,25.47,1.02,cream);
  wrap(soft(q,0,5.03,4.84,20.95,2.49,17.5,1.12,purple),clothPatch(0));
  soft(q,0,6.09,-2.36,20.65,.91,3.26,.35,pink);
  for(let i=-1;i<=1;i++)for(let j=0;j<3;j++){
   const x=i*5.94+(j%2?1:-1),z=1.31+j*4.41;
   cyl(q,x,6.302,z,1.19,.065,j%2?pink:glow,1.19,16);
   cyl(q,x+.41,6.341,z+.1,1,.063,purple,1,16)
  }
  for(const s of sides)wrap(soft(q,s*4.86,5.74,-8.43,9.39,2.47,5.94,1.1,white),clothPatch(3)).rotation.x=-.11;
  rabbit(q,4,6.16,.6,.56);
  const dresser=roomGroup(-1,-54,61,pi);
  b(dresser,0,3,0,38,11.48,14,wood);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   wrap(b(dresser,i*12.5,3+j*3.57,7.21,12.1,3.31,.55,j?cream:pink),[j?768:1152,384,384,128]);
   cyl(dresser,i*12.5,3+j*3.57,7.53,.61,.12,darkwood,.64,16).rotation.x=half;
   egg(dresser,i*12.5,3+j*3.57,7.67,.47,.47,.43,brass)
  }
  rabbit(dresser,7,8.81,0,1.46);lampshade(dresser,-12,8.81,0);
  shadow(dresser,-12,0,9,8,8.77);
  b(dresser,0,8.68,6.99,37.8,.113,.12,brass);
  sofa(41,2,pi,30)
 }else if(v===1){
  sofa(-32,-2,-half,22);
  const q=island(43,-6,26,15,12.2);
  b(q,0,2.88,0,25,5.75,14,lake);
  for(let j=-1;j<=1;j++)for(const s of sides){
   b(q,j*8.34,3,7.03*s,8.1,5.43,.28,mint);
   b(q,j*8.34,4.52,7.24*s,3.3,.32,.37,brass)
  }
  soft(q,0,6.28,0,26,1.02,15,.35,cream);
  // Oak cutting board, a lemon half and an enamel kettle.
  const board=group(-5.6,6.84,.34,q);board.rotation.y=.22;
  soft(board,0,.26,0,10.3,.5,9,.2,wood);
  cyl(board,-2,.875,-1.7,1.54,.8,mango);cyl(board,-2,1.31,-1.7,1.45,.06,cream);
  cyl(board,-2,1.35,-1.7,1.27,.06,mango);for(let i=0;i<4;i++)b(board,-2,1.4,-1.7,2.65,.04,.078,cream).rotation.y=i*.785;
  egg(board,1,1.96,1.92,2.05,1.53,1.52,mango);egg(board,2.59,3.27,1.85,1.04,.18,.52,leaf).rotation.z=.56;
  const pot=group(5.9,6.77,-.63,q);
  egg(pot,0,1.87,0,3.2,2.12,3.2,red);
  cyl(pot,0,3.71,0,1.87,.54,cream,2.21);egg(pot,0,4.19,0,.54,.43,.54,coal);
  hoop(pot,3.17,1.89,0,1.56,.28,coal,true);
  cyl(pot,-3.21,2.72,0,.52,3.59,red,1.23).rotation.z=.87;
  const fridge=roomGroup(1,62,65,pi);
  soft(fridge,0,15,0,24,35,15,1.34,steel);
  for(const [y,h] of [[22,20.55],[4.65,13.34]])soft(fridge,0,y,8,23.58,h,2,.73,white);
  for(let k=0;k<7;k++)b(fridge,7-rnd()*13,12+rnd()*17,9.49,2,.8,.76,toys[k]).rotation.z=rnd()-.5;
  b(fridge,-9,16,9.76,.85,16,1.14,steel)
 }else{
  const q=island(-36,4,29,17,16.41);
  for(const i of sides)b(q,i*11,3.19,0,4.7,6.31,15,darkwood);
  soft(q,0,6.41,0,29,1.2,17,.45,wood);
  display(q,0,12.08,-5.74,15,8.46);
  b(q,0,7.73,-5.7,1.11,1.6,2,steel);b(q,0,7.15,-5.7,5,.26,3.1,steel);
  b(q,0,7.26,2,13.6,.51,5.24,ink);
  for(let i=0;i<11;i++)for(let j=0;j<4;j++)b(q,i*1.19-5.95,7.65,.2+j*1.21,1,.23,.95,i||j?cream:red);
  egg(q,9,7.61,2,1.3,.82,1.88,steel);
  cyl(q,-10.7,8.93,-3,1.68,4,lake);
  for(let i=0;i<7;i++)cyl(q,-11+i*.15,11,-3+Math.cos(i),.19,7+i*.23,toys[i],.19,6).rotation.z=.25-i*.084;
  const chest=island(39,3,24,13,10.3);
  soft(chest,0,3.98,0,23.8,7.54,12.72,.66,red);
  for(const s of sides)for(let j=0;j<4;j++){
   b(chest,0,1.49+j*1.66,6.27*s,22.1,1.47,.36,ink);
   b(chest,0,1.82+j*1.66,6.48*s,17.33,.32,.18,steel)
  }
  b(chest,0,7.87,0,24,.47,13,coal);
  const spanner=group(-3.4,8.34,-.3,chest);spanner.rotation.y=.33;
  b(spanner,0,0,0,10,.43,1.34,steel);
  for(const j of sides)hoop(spanner,5*j,0,0,1.61,.52,steel);
  for(let i=0;i<3;i++)cyl(chest,8,8.83,i*3-3,1,1.39,steel,1,6);
  const rack=roomGroup(1,48,60);
  for(let i=-1;i<=1;i++)for(let j=0;j<4;j++)tyre(rack,13*i,-1+j*3.97,0,6.76)
 }
 // Keep low landmarks near the bends. The same placement test excludes
 // every shortcut sample and the entire footprint of the drive-through.
 for(const side of sides){
  const room=side<0?up:down;
  let made=0;
  for(let i=0;i<95&&made<7;i++){
   const x=side*(20+rnd()*70),z=rnd()*80-40;
   const r=1.56+rnd()*.9;
   if(!open(x,z,r))continue;
   const p=roomGroup(side,x,z,rnd()*pi);
   const tone=toys[(i+v)%7];
   shadow(p,0,0,r*3.47,r*3.47);
   if(room==='garage')tyre(p,0,r*.32,0,r);
   else if(room==='kitchen'||room==='lounge'&&made%2){
    egg(p,0,r*.72,0,r,r*.74,r*.8,i%2?mango:red);
    egg(p,r*.48,r*1.42,0,r*.59,.17,r*.24,leaf).rotation.z=.31;
    cyl(p,0,r*1.5,0,r*.071,r*.43,darkwood,r*.09,7).rotation.z=.19;
    egg(p,0,r*1.44,0,r*.19,r*.05,r*.19,darkwood)
   }else if(room==='study'||room==='lounge'){
    for(let j=0;j<3;j++){
     const volume=group(0,j*.41,0,p);volume.rotation.y=.09*j;
     b(volume,0,.24,0,r*1.4,.34,r*1.49,cream);
     b(volume,0,.421,0,r*1.47,.082,r*1.57,j===2?tone:ink);
     wrap(b(volume,-r*.7,.23,0,.11,.41,r*1.54,tone),[(i+j)%10*72,j%2*256,72,256],false,true);
     if(j===2)print(volume,0,.47,0,r*1.3,r*1.46,(i+v)%3,true)
    }
    b(p,.22,1.34,0,.5,.12,1.82,glow).rotation.y=.19
   }else{
    soft(p,0,r*.58,0,r*1.35,r*1.17,r*1.35,.28,tone);
    for(let k=0;k<4;k++)cyl(p,(k%2-.5)*r*.59,r*1.19,(Math.floor(k/2)-.5)*r*.59,r*.21,r*.19,tone)
   }
   circ(x,z,r);occupied.push({x,z,w:r,d:r});made++
  }
 }
 // A different moving hazard on each level. Only flat, full-width
 // stretches away from the jump lips, thresholds and tunnels are used.
 function moving(f,kind,r,speed){
  const p=sample(LEN*f),y=elevation(p.s),q=group(p.x,y,p.z),yaw=Math.atan2(p.dx,p.dz);
  const under=shadow(scene,p.x,p.z,3.42*r,3.42*r,y+.09);
  const rolling=kind!=='top';
  if(kind==='top'){
   cyl(q,0,-.45,0,r,1.12,pink,.17);cyl(q,0,.32,0,r*.57,.49,sky,r);
   cyl(q,0,.78,0,.19,.73,mango);hoop(q,0,.092,0,r,.079,cream);
   for(let k=0;k<4;k++)egg(q,Math.sin(k*half)*r,.04,Math.cos(k*half)*r,.14,.14,.14,glow)
  }else if(kind==='marker'||kind==='sweet'){
   const candy=kind==='sweet',m=candy?pink:sky;
   cyl(q,0,0,0,.61,2.39,m).rotation.x=half;
   for(const s of sides){
    cyl(q,0,0,s*.83,.634,.21,cream).rotation.x=half;
    cyl(q,0,0,s*1.37,candy?.49:.64,.56,candy?mango:ink,candy?.14:.64).rotation.x=s*half
   }
  }else if(kind==='wheel'){
   tyre(q,0,0,0,r);
   q.rotation.order='YZX';q.rotation.x=half
  }else{
   egg(q,0,0,0,r,r,r,kind==='lemon'?mango:red);
   if(kind==='lemon')egg(q,0,r,0,.29,.19,.66,leaf);
   else for(let j=0;j<7;j++)hoop(q,0,0,0,r,.043,cream).rotation.set(j*.68,j*.2,j*1.34)
  }
  const axis=kind==='marker'||kind==='sweet'?.65:kind==='top'?1.05:r;
  function tick(t){
   const d=Math.sin(t*speed+f*10)*3.35;
   q.position.set(p.x+p.rx*d,y+axis+.076,p.z+p.rz*d);
   under.position.set(q.position.x,y+.097,q.position.z);
   q.rotation.order='YZX';q.rotation.y=yaw+(rolling?0:t*4);
   q.rotation.z=rolling?-d/axis:.13
  }
  register(q,r);dynamic.push(q,under);animated.push(tick);tick(0)
 }
 if(!v){moving(.478,'yarn',1.19,.94);moving(.841,'top',1.27,.73)}
 if(v===1){moving(.241,'lemon',1.22,.83);moving(.889,'sweet',1.31,1.03)}
 if(v===2){moving(.382,'wheel',1.32,.77);moving(.794,'marker',1.27,.95)}
}
