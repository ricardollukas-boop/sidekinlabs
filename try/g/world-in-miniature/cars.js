import {drawSticker,drawBanner} from './stickers.js';
import {fitWheels} from './wheels.js';
import {roomProbe,polish} from './enamel.js';
// Cast miniature vehicles. Y is vertical, the nose points down local +Z.
import * as T from './three.module.min.js';
const pi=Math.PI,V=(...a)=>new T.Vector3(...a),mk=(color,roughness,metalness,props={})=>new T.MeshStandardMaterial({color,roughness,metalness,...props});
const white=0xfff9ea,amber=0xffb92e,red=0xfa432a,metal=0xa9b8bf,brass=0xe4ad51,black=0x151c26,carbon=0x28313e;
function texture(size,draw,height=size){
 const c=document.createElement('canvas');c.width=size;c.height=height;draw(c.getContext('2d'),size);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
// Merge by material once in local space. Fixed decals use the same atlas.
function finish(target,batches){
 for(const [m,list] of batches){
  let n=0,nidx=0;
  for(const geo of list){n+=geo.attributes.position.count;nidx+=geo.index?geo.index.count:geo.attributes.position.count}
  const result=new T.BufferGeometry(),ix=new(n>65535?Uint32Array:Uint16Array)(nidx),attrs=['position','normal','color','uv'];
  for(const k of attrs){let sz=k==='uv'?2:3;if(k==='color'&&!m.vertexColors)continue;result.setAttribute(k,new T.BufferAttribute(new Float32Array(n*sz),sz))}
  let base=0,index=0;
  for(const geo of list){
   for(const [k,a] of Object.entries(result.attributes)){if(geo.attributes[k])a.array.set(geo.attributes[k].array,base*a.itemSize)}
   if(geo.index){for(let i=0;i<geo.index.count;i++)ix[index++]=geo.index.array[i]+base}
   else for(let i=0;i<geo.attributes.position.count;i++)ix[index++]=i+base;
   base+=geo.attributes.position.count;geo.dispose()
  }
  result.setIndex(new T.BufferAttribute(ix,1));const model=new T.Mesh(result,m);
  model.receiveShadow=true;model.castShadow=!m.map||m.map===m.emissiveMap;target.add(model)
 }
 batches.clear()
}
// Four moulded lens profiles plus the narrow running lights. Diffuse and
// emissive layers share the same mip chain, so braking lights the actual LEDs.
let opticsSource;
function lensMaterial(head,stop){
 if(!opticsSource){
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=128;
  const c=canvas.getContext('2d');
  const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  function band(x,y,w,h,colors){
   const g=c.createLinearGradient(0,y,0,y+h);
   colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
   rect(g,x,y,w,h)
  }
  function lens(x,y,r){
   const g=c.createRadialGradient(x,y,0,x,y,r);
   for(const [t,color] of [[0,'#ffffff'],[.23,'#fcffff'],[.47,'#bacfee'],[.64,'#7087a3'],
     [.7,'#2e435b'],[.75,'#6a82a0'],[.78,'#ffffff'],[.88,'#eefbff'],[.9,'#5f6b81'],[1,'#1e232a']])g.addColorStop(t,color);
   c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,2*pi);c.fill();
   c.strokeStyle='#ffffffbf';c.lineWidth=r*.12;c.beginPath();c.arc(x,y,r*.55,-2.72,-1.01);c.stroke()
  }
  rect('#252a31',0,0,256,128);
  const chrome=['#dadfe4','#54647a','#313640','#9cacc1','#edf6ff','#363a40'];
  band(0,0,128,64,chrome);
  lens(32,32,28);lens(94,32,28);lens(160,32,32);
  for(const y of [7,54])rect('#eaf6ff',9,y,110,3);
  // Recessed banks of prism cells and the light guide above them.
  for(const [x,y,w,cols,rows] of [[192,0,64,3,3],[0,64,128,7,2]]){
   rect('#631927',x,y,w,64);
   band(x+3,y+3,w-6,58,['#f59b96','#ffdbd7','#ab5353','#913d4b','#e98075','#fdbeab','#ad6875']);
   rect('#8c3647',x+6,y+10,w-12,44);
   const dx=(w-12)/cols,dy=44/rows;
   for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const u=x+7+i*dx,v=y+11+j*dy;
    band(u,v,dx-2,dy-2,['#fa9989','#ffe9d8','#ffffff','#ffa581']);
    rect('#fff9f3',u+dx*.27,v+dy*.31,dx*.36,dy*.33)
   }
   rect('#fff0ed',x+7,y+5,w-14,3)
  }
  band(128,64,128,64,chrome);
  band(128,74,128,44,['#a6c6ec','#edf7ff','#ffffff','#f8f9ff','#abbdce']);
  for(let i=0;i<9;i++)rect('#74869895',132+i*14,74,1.5,44);
  opticsSource=canvas
 }
 const atlas=new T.CanvasTexture(opticsSource);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=2;
 for(const m of [head,stop]){
  m.map=m.emissiveMap=atlas;m.roughness=.153;m.envMapIntensity=1.24
 }
}
function lensCoords(geo,stop){
 const {uv,position:p}=geo.attributes,shape=geo.type;
 const {width:w,height:h,depth:d,radiusTop:r}=geo.parameters;
 const ball=shape==='SphereGeometry',circle=shape==='CylinderGeometry'&&r>.055;
 const vertical=shape==='BoxGeometry'&&h>w;
 const narrow=shape==='TorusGeometry'||shape==='CylinderGeometry'&&!circle||Math.max(w,h,d)>2.8*Math.min(w,h);
 const [x,y,width]=stop?(narrow||ball?[0,64,128]:[192,0,64]):circle||ball?[128,0,64]:narrow?[128,64,128]:[0,0,128];
 if(ball)geo.computeBoundingBox();
 for(let i=0;i<uv.count;i++){
  let u=uv.getX(i),v=uv.getY(i);
  if(ball){u=.5+.5*p.getX(i)/geo.boundingBox.max.x;v=.5+.5*p.getY(i)/geo.boundingBox.max.y}
  else if(vertical){const t=u;u=v;v=1-t}
  uv.setXY(i,(x+1.5+u*(width-3))/256,1-(y+1.5+(1-v)*61)/128)
 }
}
function rounded(w,h,d,r){
 if(!r)return new T.BoxGeometry(w,h,d);
 r=Math.min(w*.495,h*.495,d*.495,r);
 // Pull the inner loops up to the start of each bevel. On long parts
 // this keeps the painted face flat and concentrates the highlight at the
 // rounded edge, with no additional vertices. Preserve round cross sections.
 const bevel=(x,size)=>Math.abs(x)<size*.4?Math.sign(x)*Math.max(Math.abs(x),size/2-r):x;
 const geo=new T.BoxGeometry(w,h,d,4,4,4),p=geo.attributes.position,n=geo.attributes.normal,high=V(w/2-r,h/2-r,d/2-r),low=high.clone().negate();
 for(let i=0;i<p.count;i++){
  const a=V(bevel(p.getX(i),w),bevel(p.getY(i),h),bevel(p.getZ(i),d));
  const b=a.clone().clamp(low,high),dir=a.sub(b).normalize();a.copy(b).addScaledVector(dir,r);
  p.setXYZ(i,a.x,a.y,a.z);n.setXYZ(i,dir.x,dir.y,dir.z)
 }
 return geo
}
function shellGeo(rows,power){
 let p=[],ix=[],N=28;
 const pow=a=>Math.sign(a)*Math.pow(Math.abs(a)<1e-7?0:Math.abs(a),power);
 for(let j=0;j<rows.length;j++){
  const [z,w,base,top,tw=w]=rows[j];
  for(let i=0;i<N;i++){
   let a=i*2*pi/N,y=pow(Math.cos(a)),u=.5+.5*y;
   p.push(pow(Math.sin(a))*(w+(tw-w)*u),base+(top-base)*u,z);
   if(j){let a=(j-1)*N+i,b=(j-1)*N+(i+1)%N;ix.push(a,a+N,b,b,a+N,b+N)}
  }
 }

 for(let end of [0,1]){
  const r=end?rows[rows.length-1]:rows[0],q=end?(rows.length-1)*N:0,start=p.length/3;
  p.push(0,(r[2]+r[3])/2,r[0]);
  for(let i=0;i<N;i++)p.push(...p.slice((q+i)*3,(q+i)*3+3));
  for(let i=0;i<N;i++){let a=start+1+i,b=start+1+(i+1)%N;ix.push(start,end?b:a,end?a:b)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g
}
// Rivals retain their markings even when a paint clash changes the body colour.
// The number tile and matching wing strip occupy the same atlas as the player.
function drawLivery(c,slot,number,accent){
 const ink='#101728',cream='#fff8e6',gold='#ffcf31';
 function shape(fill,...p){
  c.fillStyle=fill;c.beginPath();c.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  c.closePath();c.fill()
 }
 function type(size,x,y,width,fill){
  c.font='italic 900 '+size+'px Arial, "DejaVu Sans", sans-serif';c.textAlign='center';c.textBaseline='middle';
  c.fillStyle=fill;c.fillText(number,x,y,width)
 }
 if(slot===2){
  // Double chevrons and a shield.
  shape(ink,15,12,241,12,241,182,128,247,15,182);
  shape(cream,23,20,233,20,233,177,128,235,23,177);
  shape('#eb442a',24,24,232,24,232,43,24,43);
  shape(ink,34,169,128,198,222,169,128,221);
  type(141,127,112,168,ink)
 }else if(slot===3){
  // Checkerboard band with contrasting race-gold digits.
  shape(cream,28,20,250,20,228,236,6,236);
  shape(ink,35,27,241,27,221,229,15,229);
  for(let j=0;j<2;j++)for(let i=0;i<14;i++)if((i+j)%2===0){
   c.fillStyle=cream;c.fillRect(39+i*14,32+j*14,14,14)
  }
  type(151,125,139,172,gold)
 }else{
  // A split lightning flash and clipped corners.
  shape(ink,0,137,83,9,248,9,229,110,255,110,169,247,4,247,27,137);
  shape(accent,16,131,87,18,237,18,218,118,240,118,164,238,15,238,38,131);
  shape(cream,102,24,224,24,178,42,74,42);
  type(148,126,130,171,ink)
 }
 c.fillStyle=ink;c.fillRect(0,288,256,64);
 for(const side of [1,-1]){
  c.save();if(side===-1){c.translate(256,0);c.scale(-1,1)}
  if(slot===2){
   for(const x of [-9,24,57])shape(cream,x,288,x+19,288,x+39,320,x+19,352,x,352,x+20,320)
  }else if(slot===3){
   for(let j=0;j<4;j++)for(let i=0;i<5;i++)if((i+j)%2===0){c.fillStyle=gold;c.fillRect(i*16,288+j*16,16,16)}
  }else{
   shape(accent,0,288,45,288,28,316,96,299,52,352,0,352,26,329,0,335)
  }
  c.restore()
 }
 type(70,124,324,62,slot===3?gold:cream)
}
// Clip the continuous body shell back to the inner mudguard. On the
// production coupe the original paint used to show through the front spokes.
// Work on triangles once so shadow and colour passes have the same silhouette.
function wheelOpenings(rows,power,r,axle,lift){
 const src=shellGeo(rows,power),p=src.attributes.position,n=src.attributes.normal;
 const positions=[],normals=[],radius=r+.018,centre=r-lift;
 function vertex(i){return [p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i)]}
 let faces=[];
 for(let i=0;i<src.index.count;i+=3)faces.push([0,1,2].map(k=>vertex(src.index.getX(i+k))));
 src.dispose();
 for(const z of [-axle,axle])for(const s of [-1,1]){
  const planes=[[s,0,0,-.64],[0,0,1,-z+radius],[0,0,-1,z+radius]];
  for(let i=1;i<18;i++){
   const a=i*Math.PI/18,c=Math.cos(a),q=Math.sin(a);
   planes.push([0,-q,-c,radius+centre*q+z*c])
  }
  const result=[];
  for(const tri of faces){
   if(tri.every(v=>v[0]*s<=.64)||tri.every(v=>v[1]>=centre+radius)||
      tri.every(v=>v[2]<z-radius)||tri.every(v=>v[2]>z+radius)){result.push(tri);continue}
   let poly=tri;
   for(const [x,y,t,w] of planes){
    if(poly.length<3)break;
    const distance=v=>x*v[0]+y*v[1]+t*v[2]+w;
    const keep=[],next=[];
    let prev=poly[poly.length-1],last=distance(prev);
    for(const v of poly){
     const d=distance(v);
     if((d<0)!==(last<0)){
      const a=last/(last-d),u=prev.map((f,i)=>f+a*(v[i]-f));
      next.push(u);keep.push(u)
     }
     (d<0?keep:next).push(v);prev=v;last=d
    }
    if(keep.length>2)result.push(keep);
    poly=next
   }
  }
  faces=result
 }
 for(const face of faces)for(let i=2;i<face.length;i++){
  for(const v of [face[0],face[i-1],face[i]]){
   positions.push(v[0],v[1],v[2]);
   const l=1/Math.max(1e-8,Math.hypot(v[3],v[4],v[5]));
   normals.push(v[3]*l,v[4]*l,v[5]*l)
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));return geo
}
export function buildCar(id,color,number=1,probe=roomProbe(),kit={}){
 const choice=key=>number===1&&Number.isInteger(kit?.[key])&&kit[key]>=1&&kit[key]<=4?kit[key]:0;
 const wingStyle=choice('wing'),stripeStyle=choice('stripes'),decalStyle=choice('decal');
 const g=new T.Group(),wheels=[],batch=new Map(),sides=[-1,1],trail=id==='trail',off=id==='buggy'||id==='pickup'||trail;
 const paint=polish(new T.MeshPhysicalMaterial({color,metalness:.46,roughness:.254,clearcoat:.85,clearcoatRoughness:.145,envMapIntensity:1.29,vertexColors:true}),probe),brakeLight=mk(0xed1624,.16,.19,{emissive:0xff1008,emissiveIntensity:.29});
 const body=mk(0xffffff,.49,.14,{vertexColors:true}),trim=mk(0xffffff,.196,.68,{vertexColors:true,envMapIntensity:1.34}),glass=polish(mk(0x193449,.146,.59,{envMapIntensity:1.15,vertexColors:true}),probe,true),rubber=mk(0xffffff,.62,.024,{vertexColors:true,envMapIntensity:.84});
 const lamp=mk(0xfff9d9,.19,.21,{emissive:0xffe4a4,emissiveIntensity:.5});
 lensMaterial(lamp,brakeLight);
 const raceNumber=([45,12,38,76][number-1]??number).toString().padStart(2,'0');
 const rival=number>=2&&number<=4;
 const flash=paint.color.g>.38?0xff75ac:0x44f5e5;
 const band=number===2?white:number===3?0x101728:flash;
 const pin=number===2?black:number===3?0xffcf31:0x251344;
 if(rival)glass.color.setHex([0,0,0x25405c,0x2f4252,0x453879][number]);
 function add(o,m,x,y,z,rot=null){
  let c;
  if(typeof m==='number'){c=m;m=body}
  if(Array.isArray(m)){c=m[1];m=m[0]}
  if(c!=null){let rgb=new T.Color(c),data=new Float32Array(o.attributes.position.count*3);for(let i=0;i<data.length;i+=3){data[i]=rgb.r;data[i+1]=rgb.g;data[i+2]=rgb.b}o.setAttribute('color',new T.BufferAttribute(data,3))}
  if(m===lamp||m===brakeLight)lensCoords(o,m===brakeLight);
  if(rot){if(rot.isQuaternion)o.applyQuaternion(rot);else o.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...rot)))}
  o.translate(x,y,z);if(!batch.has(m))batch.set(m,[]);batch.get(m).push(o)
 }
 const box=(x,y,z,w,h,d,m,r=0,rot)=>add(rounded(w,h,d,r),m,x,y,z,rot);
 function egg(x,y,z,a,b,c,m,rot){
  // The speedster has many small oval lamps and cockpit fittings.
  const small=id==='manta'&&Math.max(a,b,c)<.31;
  add(new T.SphereGeometry(1,small?14:20,small?9:12).scale(a,b,c),m,x,y,z,rot)
 }
 const cyl=(x,y,z,r,h,m,rot=[0,0,0],n=18)=>add(new T.CylinderGeometry(r,r,h,n),m,x,y,z,rot);
 function rod(a,b,r,m,n=8){let d=V(...b).sub(V(...a)),p=V(...a).addScaledVector(d,.5);cyl(p.x,p.y,p.z,r,d.length(),m,new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),n)}
 function curve(p,r,m){add(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(v=>V(...v))),p.length*3,r,7,false),m,0,0,0)}
 function loft(rows,m,power=.46,x=0){add(shellGeo(rows,power),m,x,0,0)}
 // A single decal texture for number roundels and the rear wing lettering.
 const sticker=mk(0xffffff,.46,.1,{alphaTest:.35,map:texture(256,(c,n)=>{
  if(decalStyle){
   drawSticker(c,decalStyle);
   c.save();c.translate(0,288);drawBanner(c,decalStyle);c.restore();return
  }
  if(rival){drawLivery(c,number,raceNumber,flash===0xff75ac?'#ff75ac':'#44f5e5');return}
  c.clearRect(0,0,n,n);c.beginPath();c.arc(128,128,125,0,2*pi);c.fillStyle='#102036';c.fill();c.beginPath();c.arc(128,128,121,0,2*pi);c.fillStyle='#fff9e9';c.fill();
  c.font='italic 900 138px Arial, "DejaVu Sans", sans-serif';c.fillStyle='#d32d25';c.textAlign='center';c.textBaseline='middle';c.fillText(raceNumber,122,139);
  c.font='italic 900 50px Arial, "DejaVu Sans", sans-serif';c.fillStyle='#fff9e9';
  c.fillText('SIDEKIN',124,321,202);
  c.fillStyle='#ffd04d';
  for(const x of [3,232])for(let i=0;i<4;i++)c.fillRect(x+10*(i%2),296+10*i,10,10);
 },384)});
 function decal(x,y,z,w,h,rot,v,dv){
  const plane=new T.PlaneGeometry(w,h),uv=plane.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setY(i,v+uv.getY(i)*dv);
  add(plane,sticker,x,y,z,rot)
 }
 const num=(x,y,z,d,rot=[-pi/2,0,0])=>decal(x,y,z,d,d,rival&&rot[0]<-1?[rot[0],0,pi]:rot,1/3,2/3);
 const badge=(x,y,z,w,rot=[0,pi,0])=>decal(x,y,z,w,w*.25,rot,1/12,1/6);
 // Apply the film directly to the UVs of the selected panels before batching.
 // Nose, shoulders and roof follow the exact shell and sit under the number.
 const customBands=!rival&&Number.isInteger(stripeStyle)&&stripeStyle>=1&&stripeStyle<=4;
 const masked=new Set();
 function film(offset,width,side=false){
  if(!customBands)return;
  const geo=batch.get(paint)[batch.get(paint).length-1],p=geo.attributes.position;
  const uv=new T.BufferAttribute(new Float32Array(2*p.count),2);
  for(let i=0;i<p.count;i++){
   const x=side?p.getY(i):Math.abs(p.getX(i));
   uv.setXY(i,.5+(x-offset)*.75/width,p.getZ(i)*.75/width)
  }
  geo.setAttribute('uv',uv);masked.add(geo)
 }
 function stripe(rows,offset,width,m){
  if(customBands)return;
  const points=[],idx=[];
  for(let j=0;j<rows.length;j++){let r=rows[j],c=typeof offset==='function'?offset(r[0]):offset;points.push(c-width/2,r[3]+.006,r[0],c+width/2,r[3]+.006,r[0]);let b=j*2;if(j)idx.push(b-2,b,b-1,b,b+1,b-1)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setIndex(idx);geo.computeVertexNormals();add(geo,m,0,0,0)
 }
 function teamStripe(rows,width){
  const first=rows[0][0],span=rows[rows.length-1][0]-first;
  const mid=z=>number===2?0:number===3?-.44*width:width*(.33-Math.abs((z-first)/span-.5)*1.36);
  if(number===2){
   for(const s of sides)stripe(rows,s*width*.36,width*.45,band);
   stripe(rows,0,width*.16,pin)
  }else{
   stripe(rows,mid,width,band);
   stripe(rows,z=>mid(z)+width*.74,width*.22,pin)
  }
 }
 // Narrow painted roof rails can share the opaque trim batch.
 function rails(span,top,z,d){
  for(const s of sides){
   add(new T.PlaneGeometry(span*.084,d),band,s*span*.389,top,z,[-pi/2,0,0]);
   add(new T.PlaneGeometry(span*.023,d),pin,s*span*.32,top,z,[-pi/2,0,0])
  }
 }
 const swapWing=!rival&&Number.isInteger(wingStyle)&&wingStyle>=1&&wingStyle<=4;
 function wing(y,z,w,d,formula=false){
  if(swapWing)return;
  for(const s of sides){
   box(s*w*.485,y+.04,z,.053,formula?.36:.22,d+.13,rival?band:formula?amber:paint,.019,[-.12,0,0]);
   box(s*w*.485,y+.04,z,.061,.038,d*.78,rival?pin:white,0,[-.16,0,0]);
   box(s*w*.26,y-.245,z-.02,.062,.52,.12,black,.015,[.25,0,0])
  }
  box(0,y,z,w,.085,d,paint,.036,[.14,0,0]);box(0,y+.022,z-d*.44,w*.965,.064,.052,black);
  // Face the graphics towards the chase camera, just above the wing skin.
  const length=rival?Math.min(w*.84,d*3.68):Math.min(w*.54,d*2.28);
  box(0,y+.043,z+.029,length+(rival?.04:.18),.012,d*.75,0x101d33,0,[.14,0,0]);
  badge(0,y+.055,z+(rival?.009:.031),length,[-pi/2+.14,0,pi]);
  for(const s of sides){
   if(!rival)box(s*w*.375,y+.048,z,.123,.014,d+.004,formula?0xffdb62:white,0,[.14,0,0]);
   if(!rival)box(s*w*.424,y+.049,z,.029,.012,d,amber,0,[.14,0,0]);
   if(formula)box(s*w*.485,y+.077,z-d*.605,.052,.188,.035,brakeLight)
  }
  if(formula)box(0,y-.10,z+.047,w-.05,.058,d*.75,carbon,.018,[.15,0,0])
 }
 function driver(y,z,scale=1){
  const f=scale;
  egg(0,y,z,.216*f,.236*f,.228*f,rival?band:amber);
  egg(0,y+.016*f,z+.055*f,.222*f,.135*f,.227*f,black);
  egg(0,y+.016*f,z+.07*f,.216*f,.11*f,.223*f,glass);
  egg(0,y-.103*f,z+.068*f,.209*f,.078*f,.184*f,rival?pin:amber);
  // Colours follow the actual helmet curvature, including the rear stripe.
  {
   const cap=new T.SphereGeometry(1,20,12),pos=cap.attributes.position;
   const colors=new T.BufferAttribute(new Float32Array(pos.count*3),3);
   const edge=new T.Color(rival?pin:0x142438),top=new T.Color(rival?band:amber),pip=new T.Color(white);
   for(let i=0;i<pos.count;i++){
    const u=Math.abs(pos.getX(i));
    const k=u<.24?edge:!rival&&u<.365?pip:top;
    colors.setXYZ(i,k.r,k.g,k.b)
   }
   cap.setAttribute('color',colors);
   add(cap.scale(.197*f,.115*f,.208*f),body,0,y+.133*f,z-.002*f)
  }
  for(const s of sides){cyl(s*.215*f,y+.016*f,z+.058*f,.038*f,.024*f,[trim,metal],[0,0,pi/2],12)}
 }
 // The nozzle centres also anchor the two independent streams of nitro.
 g.userData.exhaust=[];
 function exhaust(x,y,z,r=.091){
  g.userData.exhaust.push([x,y,z]);
  const tube=[pi/2,0,0];
  cyl(x,y,z+.145,r*.91,.243,[trim,0x596474],tube,16);
  cyl(x,y,z+.058,r,.103,[trim,0xbdcbd3],tube,20);
  cyl(x,y,z+.013,r*.82,.023,0x080d14,tube,20);
  // Bluing on the rolled exhaust lips, from the inner soot to polished steel.
  const rim=new T.TorusGeometry(r*.879,r*.116,4,20),n=rim.attributes.normal;
  const tint=new T.BufferAttribute(new Float32Array(n.count*3),3);
  const hues=[0x748dab,0x9f7341,0x333848,0xe4edfa,0x748dab].map(v=>new T.Color(v));
  for(let j=0;j<n.count;j++){
   const col=hues[Math.floor(j/21)];tint.setXYZ(j,col.r,col.g,col.b)
  }
  rim.setAttribute('color',tint);add(rim,trim,x,y,z+.007)
 }
 function diffuser(z,y,spread){
  box(0,y,z,2*spread+.13,.125,.267,black,0,[-.16,0,0]);
  box(0,y-.027,z-.14,2*spread,.127,.033,0x080c12,0,[-.16,0,0]);
  for(let i=-3;i<=3;i++){
   const x=i*spread/3;
   box(x,y-.02,z-.029,.027,.204,.305,carbon,0,[-.16,0,0]);
   box(x,y-.042,z-.184,.028,.187,.011,[trim,0x617081],0,[-.16,0,0])
  }
 }
 let axles;
 // The championship editions share the same hub, suspension and
 // contact-shadow pipeline. The mudguard undersides follow the tyre arcs.
 function quarters(side,axle,peak,w,style,lip){
  const [z,r]=axle,rows=[],gap=r+.038;
  for(let i=0;i<=12;i++){
   const angle=i*pi/12,u=-Math.cos(angle),rise=Math.sin(angle);
   const cap=peak-(style==='classic'?.112:style==='wedge'?.095:.203)*u*u;
   const base=r+gap*rise;
   rows.push([z+gap*u,w*(1-.08*u*u),base,Math.max(base+.042,cap),w*(1-.09*u*u)])
  }
  const edge=style==='classic'?.946:style==='wedge'?.903:.87;
  rows.unshift([z-gap-.165,w*.64,style==='manta'?.32:.267,peak-.307]);
  rows.push([z+gap+.134,w*.63,style==='manta'?.318:.26,peak-.333]);
  loft(rows,paint,style==='classic'?.33:style==='wedge'?.237:.769,side*edge);
  if(style!=='classic'){
   // The inner wheelhouse keeps the far-side sidewall hidden under the hood.
   cyl(side*.77,r,z,r-.005,.044,black,[0,0,pi/2],24)
  }
  if(lip){
   const hoop=new T.TorusGeometry(gap+.012,.021,5,24,pi+.17);
   add(hoop,lip,side*(edge+w*.933),r,z,[0,pi/2,-.085])
  }
  return rows
 }
 if(id==='comet'){
  // Fastback with flared arches, a reverse scoop, quad lamps and ducktail.
  axles=[[-1.187,.41,.39,.955],[1.174,.386,.35,.945]];
  const cream=rival?band:0xffefcf,ink=rival?pin:0x202531,chrome=[trim,0xd9d9cf];
  const tub=[
   [-1.886,.89,.307,.898],[-1.757,.973,.231,.934],[-1.632,.975,.212,.955],
   [-1.526,.78,.2,.949],[-1.19,.741,.202,.939],[-.812,.785,.197,.921],
   [-.711,.949,.206,.922],[.696,.951,.203,.907],[.805,.79,.208,.888],
   [1.159,.754,.208,.861],[1.543,.785,.207,.829],[1.647,.939,.218,.813],
   [1.838,.89,.248,.789],[1.897,.857,.33,.751]
  ];
  loft(tub,paint,.255);film(.411,.246);
  const cabin=[[-1.428,.646,.872,.944],[-1.26,.75,.895,1.032,.69],
   [-.685,.824,.891,1.378,.66],[-.547,.839,.884,1.422,.67],
   [.095,.839,.882,1.421,.671],[.238,.827,.871,1.369,.673],
   [.78,.787,.823,.942,.733],[.839,.723,.826,.9]];
  loft(cabin,glass,.34);
  box(0,1.419,-.218,1.378,.106,.872,paint,.052);film(.487,.224);
  num(0,1.482,-.222,.698);
  if(rival){rails(1.39,1.48,-.218,.795);teamStripe(tub.slice(7),.242)}
  else for(const s of sides){
   stripe(tub.slice(7),s*.304,.176,ink);stripe(tub.slice(7),s*.426,.033,cream);
   if(!customBands)box(s*.517,1.475,-.218,.099,.014,.799,ink)
  }
  // Rear glass louvers, with a narrow gap between each slat.
  for(let i=0;i<6;i++){
   const z=-1.277+i*.102,y=1.042+i*.061;
   box(0,y,z,1.216-i*.009,.041,.092,black,0,[-.25,0,0])
  }
  for(const s of sides){
   for(const axle of axles)quarters(s,axle,axle[0]<0?1.011:.926,.203,'classic',ink);
   rod([s*.659,1.384,.172],[s*.791,.898,.78],.054,paint);
   rod([s*.663,1.382,-.596],[s*.808,.915,-1.289],.097,paint);
   rod([s*.695,1.388,-.324],[s*.845,.89,-.342],.028,chrome);
   rod([s*.809,.922,-1.257],[s*.829,.909,.719],.019,chrome);
   box(s*.952,.292,-.004,.12,.163,1.514,ink,.02);
   box(s*.953,.432,-.008,.043,.133,1.445,customBands?paint:cream);film(.432,.132,true);
   box(s*.953,.534,-.009,.044,.034,1.465,ink);
   box(s*.943,.824,-.439,.034,.04,.207,chrome);
   num(s*.981,.626,-.043,.452,[0,s*pi/2,0]);
   rod([s*.783,.899,.521],[s*1.013,1.056,.574],.026,chrome);
   egg(s*1.027,1.073,.58,.111,.071,.112,paint);
   cyl(s*1.026,1.074,.498,.064,.011,chrome,[pi/2,0,0],14);
   for(let j=0;j<3;j++){
    const x=s*(.545+.101*j);
    box(x,.676,-1.929,.074,.191,.044,brakeLight,.018,[0,0,s*.16]);
    box(x,.553,-1.925,.061,.025,.043,j===2?amber:cream)
   }
   for(let k=0;k<2;k++){
    const x=s*(.508+k*.263);
    cyl(x,.608,1.934,.136,.051,chrome,[pi/2,0,0],22);
    cyl(x,.608,1.967,.111,.031,k?lamp:0xffc52f,[pi/2,0,0],22);
   }
   exhaust(s*.608,.278,-2,.102)
  }
  box(0,.62,1.887,1.822,.363,.084,ink,.031);
  box(0,.396,1.896,1.913,.077,.086,chrome,.029);
  for(let i=-2;i<=2;i++)box(0,.608+i*.047,1.936,.702,.017,.021,0x414c57);
  box(0,.238,1.827,2.023,.098,.304,ink,.03);
  box(0,.906,1.136,.398,.113,.519,paint,.047,[.084,0,0]);
  box(0,.899,.889,.321,.057,.03,ink);
  box(0,.643,-1.885,1.791,.328,.056,ink,.024);
  box(0,.434,-1.891,1.915,.091,.097,chrome,.036);
  badge(0,.67,-1.922,.761);
  if(!swapWing)box(0,.969,-1.791,1.975,.122,.246,paint,.036,[.365,0,0]);
  if(!swapWing)box(0,1.059,-1.892,1.954,.04,.081,ink,0,[.365,0,0]);
  box(0,.338,-1.784,1.834,.096,.206,ink,.018)
 }
 else if(id==='rocket'){
  // Offset-cut shoulders, canopy, swept fins and twin shrouded turbines.
  axles=[[-1.19,.399,.406,.952],[1.237,.358,.331,.945]];
  const night=0x191835,ice=rival?band:0x8af6fd;
  if(!rival){glass.color.setHex(0x402252);lamp.color.setHex(0x8dfaff);lamp.emissive.setHex(0x48ecff)}
  const wedge=[[-1.847,.913,.229,.82],[-1.706,.988,.152,.888],
   [-1.578,.79,.147,.864],[-1.228,.738,.148,.836],[-.78,.771,.139,.805],
   [-.557,.947,.137,.797],[.14,.926,.134,.718],[.757,.805,.145,.61],
   [1.22,.738,.15,.553],[1.63,.815,.148,.418],[1.79,.876,.153,.362],
   [1.934,.416,.156,.313]];
  loft(wedge,paint,.239);film(.234,.202);
  const screen=[[-1.36,.31,.775,.868],[-.87,.682,.703,1.165,.535],
    [-.589,.754,.689,1.29,.572],[-.429,.75,.68,1.321,.593],
    [.059,.763,.62,1.317,.583],[.313,.741,.547,1.23,.652],
    [1.079,.673,.452,.642,.568],[1.147,.597,.461,.556]];
  loft(screen,glass,.339);
  box(0,1.315,-.183,1.154,.076,.702,customBands?paint:night,.035);film(.43,.173);
  num(0,1.361,-.183,.619);
  if(rival)rails(1.134,1.359,-.182,.651);
  else if(!customBands)for(const s of sides)box(s*.478,1.353,-.185,.08,.012,.627,ice);
  // Slatted turbine cover descends behind the canopy.
  for(let i=0;i<5;i++)box(0,.899+i*.073,-1.32+i*.137,.99-i*.047,.049,.087,night,0,[-.36,0,0]);
  for(const s of sides){
   quarters(s,axles[0],1.004,.237,'wedge',0);
   const fore=quarters(s,axles[1],.831,.211,'wedge',0);film(.906,.157);
   stripe(fore.slice(2,-2),s*.901,.057,ice);
   const fin=[[-1.906,.074,.765,1.271,.024],[-1.709,.105,.81,1.243,.043],
    [-1.152,.122,.81,1.142,.051],[-.74,.125,.736,.949,.078],[-.562,.09,.674,.812]];
   loft(fin,paint,.257,s*.869);
   stripe(fin,s*.87,.03,ice);
   box(s*.868,1.092,-1.904,.094,.283,.025,brakeLight);
   rod([s*.546,1.301,.135],[s*.712,.56,1.125],.037,night);
   rod([s*.566,1.309,-.477],[s*.717,.788,-1.036],.058,paint);
   box(s*.951,.215,-.008,.163,.144,1.778,night,0,[0,s*.043,0]);
   box(s*1.031,.204,-.012,.019,.041,1.681,ice,0,[0,s*.043,0]);
   box(s*.963,.485,-.481,.085,.389,.423,night,.034,[-.402,0,0]);
   for(let i=0;i<3;i++)box(s*1.01,.456,-.584+i*.123,.011,.299,.026,ice,0,[-.402,0,0]);
   num(s*.95,.514,.214,.43,[0,s*pi/2,0]);
   rod([s*.686,.684,.494],[s*1.027,.798,.568],.025,carbon);
   box(s*1.024,.823,.571,.229,.086,.159,night,.032,[0,s*.24,0]);
   box(s*1.024,.838,.649,.195,.031,.021,ice,0,[0,s*.24,0]);
   // LED blades turn up the outside edge of each headlight.
   box(s*.742,.479,1.701,.551,.082,.123,night,.031,[.28,s*.251,s*.108]);
   box(s*.742,.496,1.759,.503,.037,.052,lamp,0,[.28,s*.251,s*.108]);
   rod([s*.98,.526,1.68],[s*1.067,.703,1.443],.032,lamp,7);
   box(s*.692,.294,1.863,.409,.067,.079,black,0,[.19,s*.24,.06]);
   box(s*.681,.195,1.795,.692,.081,.293,night,0,[.102,s*.23,0]);
   box(s*.65,.155,1.921,.669,.022,.055,ice,0,[.102,s*.23,0]);
   const x=s*.601;
   cyl(x,.54,-1.906,.253,.164,night,[pi/2,0,0],12);
   add(new T.TorusGeometry(.205,.025,6,24),lamp,x,.54,-1.994);
   exhaust(x,.54,-2.038,.156);
   box(s*.652,.811,-1.868,.573,.063,.067,brakeLight,0,[0,0,s*.102]);
   box(s*.992,.506,-1.843,.065,.303,.079,brakeLight,0,[0,0,-s*.267])
  }
  for(const s of sides)stripe(wedge.slice(7),z=>s*(.425-.264*(z-.757)),.054,ice);
  box(0,.2,1.94,.883,.083,.14,night,.032);
  box(0,.514,-1.846,1.984,.521,.098,night,.038);
  box(0,.774,-1.908,.736,.054,.04,brakeLight);
  badge(0,.519,-1.901,.606);
  diffuser(-1.796,.21,.872)
 }
 else if(id==='manta'){
  // Open speedster. Four teardrop nacelles flow into the waist beneath
  // a single wraparound visor and a long tail fairing behind the driver.
  axles=[[-1.228,.382,.381,.942],[1.177,.357,.346,.929]];
  const ivory=rival?band:0xfff2d1,accent=rival?pin:0xe8ab49,chrome=[trim,0xdce8e7];
  if(!rival)glass.color.setHex(0x185061);
  const silk=[[-1.921,.46,.264,.589],[-1.783,.789,.195,.694],
   [-1.603,.796,.171,.712],[-1.213,.742,.153,.714],[-.906,.713,.149,.691],
   [-.628,.833,.143,.67],[-.116,.91,.141,.681],[.429,.904,.15,.669],
   [.863,.797,.171,.635],[1.143,.729,.183,.592],[1.538,.743,.198,.492],
   [1.828,.693,.207,.386],[1.945,.424,.227,.307]];
  loft(silk,paint,.549);film(.393,.189);
  if(rival)teamStripe(silk.slice(8),.201);
  else{
   stripe(silk.slice(8),0,.178,ivory);
   for(const s of sides)stripe(silk.slice(8),s*.122,.023,accent)
  }
  const tail=[[-1.838,.076,.591,.728],[-1.499,.218,.616,.871],[-1.065,.335,.637,1.022],
   [-.813,.371,.61,1.137],[-.651,.36,.599,1.149],[-.511,.284,.58,1.031]];
  loft(tail,paint,.744);film(.11,.102);
  stripe(tail,.001,.072,ivory);
  egg(0,.685,-.108,.437,.129,.793,0x12353a);
  egg(0,.749,-.118,.376,.096,.599,black);
  egg(0,.833,-.446,.312,.247,.142,0x663420);
  curve([[-.29,.756,-.448],[-.247,1.103,-.471],[0,1.209,-.484],[.247,1.103,-.471],[.29,.756,-.448]],.029,chrome);
  driver(.973,-.126,1.015);
  for(const s of sides){
   egg(s*.211,.845,-.018,.081,.092,.194,ivory,[-.143,-s*.28,0]);
   egg(s*.145,.882,.123,.073,.062,.081,0xa53b27);
   const aft=quarters(s,axles[0],.939,.263,'manta',0);film(.87,.143);
   const bow=quarters(s,axles[1],.86,.244,'manta',0);film(.87,.143);
   stripe(aft.slice(2,-2),s*.865,.073,ivory);
   stripe(bow.slice(2,-2),s*.865,.073,ivory);
   const flank=[[-.945,.144,.412,.779],[-.707,.201,.312,.705],[-.389,.169,.214,.601],
    [.21,.145,.189,.537],[.711,.21,.328,.734],[.913,.211,.411,.782]];
   loft(flank,paint,.683,s*.827);
   box(s*.948,.233,.027,.042,.047,1.137,chrome);
   for(let j=0;j<3;j++)box(s*1.003,.466,-.571+j*.091,.023,.195,.029,0x15383a,0,[-.36,0,0]);
   num(s*.989,.398,.128,.337,[0,s*pi/2,0]);
   rod([s*.668,.635,.274],[s*.829,.817,.358],.017,chrome);
   egg(s*.847,.836,.351,.102,.069,.103,ivory);
   cyl(s*.847,.839,.267,.053,.023,chrome,[pi/2,0,0],13);
   // Oval lamp housings follow the shoulders rather than the low nose.
   egg(s*.821,.519,1.649,.197,.147,.19,chrome,[.42,0,0]);
   egg(s*.82,.548,1.695,.17,.124,.188,lamp,[.43,0,0]);
   egg(s*.628,.354,1.818,.082,.037,.052,amber);
   egg(s*.754,.51,-1.73,.26,.149,.132,0x12333b);
   egg(s*.76,.539,-1.809,.223,.081,.088,brakeLight);
   rod([s*.549,.546,-1.85],[s*.197,.554,-1.937],.029,brakeLight);
   exhaust(s*.354,.318,-1.988,.089);
  }
  // Low smoked speed screen with polished upper rim.
  const screen=[[.308,.424,.676,.831],[.345,.406,.642,.914],[.399,.362,.636,.907],[.536,.317,.638,.806],[.623,.212,.62,.687]];
  loft(screen,glass,.603);
  curve([[-.4,.696,.249],[-.301,.847,.319],[0,.932,.318],[.301,.847,.319],[.4,.696,.249]],.018,chrome);
  add(new T.TorusGeometry(.162,.018,5,22),0x813b1f,0,.842,.153,[-.429,0,0]);
  num(0,.543,1.393,.507,[-1.316,0,0]);
  egg(0,.278,1.919,.44,.109,.081,0x102127);
  box(0,.281,2.003,.578,.018,.018,chrome);
  box(0,.22,-1.828,1.14,.071,.21,carbon,.032);
  box(0,.451,-1.898,.567,.158,.077,black,.029);
  badge(0,.451,-1.942,.524)
 }
 else if(id==='formula'){
  axles=[[-1.19,.438,.515,.919],[1.155,.39,.41,.945]];
  // Tapered tub, suspended nose, bolted side pods, floor and split wing.
  box(0,.219,-.27,1.64,.075,1.53,black,.03);
  const hull=[[-1.69,.16,.35,.59],[-1.43,.3,.23,.644],[-.99,.37,.215,.696],[-.67,.415,.22,.811],[-.24,.445,.23,.785],[.18,.427,.23,.77],[.46,.463,.24,.759],[.74,.422,.254,.712],[1.1,.386,.258,.66],[1.54,.338,.233,.568],[1.86,.284,.206,.482],[1.94,.265,.219,.459]];
  loft(hull,paint,.55);film(.105,.127);
  const nose=hull.slice(6);
  if(rival)teamStripe(nose,.172);
  else{stripe(nose,0,.116,0xffda65);stripe(nose,.082,.014,amber);stripe(nose,-.082,.014,amber)}
  box(0,.331,1.929,.551,.267,.111,0xffdc87,.066);
  box(0,.331,1.981,.465,.19,.029,black,.014);
  for(let i=-2;i<=2;i++)box(0,.331+i*.032,1.998,.415,.01,.008,carbon);
  // Exposed miniature V8 with scalloped chrome headers.
  box(0,.707,-1.017,.518,.283,.657,carbon,.04);
  // Ribbed centre cover between the intake stacks, visible in chase view.
  box(0,.856,-1.002,.216,.046,.547,[trim,0x536278]);
  for(const x of [-.067,0,.067])box(x,.884,-1.002,.018,.012,.482,[trim,x?metal:brass]);
  for(let sign of sides)for(let k=0;k<4;k++){
   let z=-.699-k*.145;
   const p=sign*.20;
   cyl(p,.851,z,.068,.121,[trim,metal],[0,0,-.35*sign],12);
   cyl(p+sign*.021,.917,z,.073,.037,[trim,metal],[0,0,-.35*sign],12);
   cyl(p+sign*.028,.935,z,.056,.014,black,[0,0,-.35*sign],12);
   curve([[.195*sign,.75,z],[.344*sign,.768,z],[.463*sign,.652,z-.049],[.428*sign,.561,z-.178],[sign*.301,.524,-1.414]],.043,[trim,metal]);
  }
  box(0,.92,-.444,.459,.368,.107,black,.047);
  egg(0,.788,-.092,.322,.103,.451,black);driver(.985,-.159);
  curve([[-.277,.786,-.459],[-.241,1.162,-.477],[0,1.31,-.495],[.241,1.162,-.477],[.277,.786,-.459]],.032,[trim,metal]);
  egg(0,.754,.281,.282,.125,.14,glass);
  add(new T.TorusGeometry(.144,.019,6,26),black,0,.864,.122,[-.55,0,0]);
  for(const s of sides){egg(s*.199,.86,-.027,.087,.064,.169,white,[-.09,s*-.284,0]);egg(s*.132,.891,.103,.072,.055,.068,red)}
  for(const s of sides){
   const pod=[[-.878,.06,.29,.42],[-.696,.18,.235,.59],[-.50,.286,.243,.67],[-.12,.29,.25,.675],[.333,.28,.255,.657],[.522,.25,.27,.643],[.55,.212,.29,.62]];
   loft(pod,paint,.26,s*.531);film(.586,.205);
   stripe(pod.slice(1),s*.57,rival?.153:.046,rival?band:amber);
   box(s*.54,.466,.555,.38,.205,.036,0x050912,.017);
   for(const k of [-1,0,1])box(s*.54,.466+k*.047,.577,.333,.018,.027,[trim,0x657486],0,[.35,0,0]);
   box(s*.814,.35,-.063,.019,.048,.875,white);
   num(s*.825,.478,-.134,.42,[0,s*pi/2,0]);
   box(s*.817,.265,-.082,.045,.055,1.10,rival?band:amber,.01);
   for(const z of [-1.175,1.17]){
    for(const h of [.50,.295])for(const k of [-1,1])rod([s*.184,h,z+k*.31],[s*.88,h+(k*.03),z],.029,[trim,metal]);
    rod([s*.35,.574,z-.195],[s*.725,.306,z],.031,[trim,metal])
   }
   rod([s*.336,.74,.32],[s*.556,.892,.29],.019,black);
   egg(s*.588,.894,.30,.109,.067,.078,[trim,metal]);
   box(s*.588,.894,.253,.142,.065,.012,[trim,metal]);
   for(const y of [.325,.507])rod([s*.323,y,1.47],[s*.891,y-.056,1.159],.023,[trim,metal]);
   rod([s*.41,.568,.844],[s*.741,.32,1.18],.029,[trim,metal]);
   // Curved collectors link the polished header banks to the twin outlets.
   rod([s*.301,.524,-1.395],[s*.27,.53,-1.675],.076,[trim,0x8c8177],12);
   exhaust(s*.27,.53,-1.82,.098);
   rod([s*.32,.329,-1.524],[s*.217,.538,-1.408],.035,black);
   box(s*.365,.339,-1.59,.27,.135,.134,black,.034);
   box(s*.365,.354,-1.662,.23,.081,.027,brakeLight);
   box(s*.365,.394,-1.634,.23,.013,.059,red);
   box(s*.474,.801,-1.513,.06,.17,.13,carbon);
   rod([s*.464,.799,-1.498],[s*.16,.634,-1.352],.036,[trim,metal])
  }
  wing(1.137,-1.515,1.915,.433,true);
  box(0,.203,-1.466,1.13,.072,.571,black,.016,[-.13,0,0]);
  for(let i=-3;i<=3;i++){
   box(i*.145,.225,-1.555,.029,.181,.398,carbon,0,[-.125,0,0]);
   box(i*.145,.2,-1.755,.03,.171,.009,[trim,0x68737f],0,[-.125,0,0])
  }
  box(0,.391,-1.694,.164,.113,.047,brakeLight,.015);
  num(0,.687,.989,.457,[-1.418,0,0]);
 }
 else if(id==='buggy'){
  axles=[[-1.152,.488,.47,.942],[1.20,.445,.398,.98]];
  const frame=[[-1.891,.295,.36,.656],[-1.32,.56,.309,.727],[-.725,.654,.264,.829],[.135,.692,.267,.823],[.609,.57,.31,.799],[1.225,.387,.42,.702],[1.583,.354,.42,.562]];
  loft(frame,paint,.4);film(.147,.177);
  if(rival)teamStripe(frame.slice(3),.219);else stripe(frame.slice(3),0,.17,white);
  box(0,.329,-.064,1.27,.075,2.627,carbon,.028);box(0,.641,-.159,1.02,.396,1.209,black,.068);
  for(const s of sides){
   curve([[s*.57,.725,-1.1],[s*.53,1.375,-.534],[s*.466,1.432,-.344],[s*.465,1.429,.136],[s*.482,1.335,.289],[s*.531,.731,.753]],.046,carbon);
   rod([s*.55,.76,.606],[s*.516,1.378,-.525],.037,[trim,metal]);
   rod([s*.574,.739,-.691],[s*.516,1.378,-.525],.038,carbon);
   box(s*.689,.673,-.058,.028,.105,1.025,customBands?paint:rival?band:amber);film(.673,.104,true);
   num(s*.704,.567,-.10,.465,[0,s*pi/2,0]);
   for(const z of [-1.15,1.18]){
    rod([s*.22,.616,z+.169],[s*.948,.474,z],.036,metal);
    rod([s*.22,.309,z-.225],[s*.958,.386,z],.043,black);
    rod([s*.36,.882,z-.059],[s*.803,.336,z+.091],.036,[trim,metal]);
    for(let i=1;i<8;i++){let t=i/10;let a=V(s*.36,.882,z-.059),b=V(s*.803,.336,z+.091),axis=b.clone().sub(a).normalize(),k=a.lerp(b,t);cyl(k.x,k.y,k.z,.065,.025,amber,new T.Quaternion().setFromUnitVectors(V(0,1,0),axis),9)}
   }
   box(s*.462,.464,1.602,.105,.25,.125,black,.034);box(s*.406,.655,1.507,.165,.153,.217,lamp,.055);
   box(s*.435,.659,-1.735,.293,.145,.118,carbon,.022);
   box(s*.435,.676,-1.796,.25,.074,.028,brakeLight);
   rod([s*.459,.778,-1.456],[s*.445,.58,-1.828],.046,[trim,metal]);
   if(!swapWing)rod([s*.415,.783,-1.468],[s*.49,1.134,-1.505],.032,black);
   exhaust(s*.29,.51,-1.963,.096)
  }
  rod([-.617,.36,-1.829],[.617,.36,-1.829],.058,black);
  rod([-.54,.729,-1.699],[.54,.729,-1.699],.033,[trim,metal]);
  for(const z of [-.533,.128])rod([-.528,1.413,z],[.528,1.413,z],.043,carbon);
  rod([-.635,.421,1.666],[.635,.421,1.666],.068,black);
  box(0,1.465,-.152,1.087,.088,.822,paint,.023);film(.426,.14);num(0,1.516,rival?-.188:-.146,.671);
  if(rival)rails(1.087,1.513,-.152,.768);
  box(0,1.518,.242,1.02,.134,.136,black,.025);for(let i=-2;i<=2;i++)box(i*.188,1.53,.312,.145,.087,.053,lamp,.019);
  driver(1.042,-.103,1.13);
  box(0,.795,-1.237,.87,.261,.547,[trim,metal],.064);
  for(let i=-3;i<=3;i++)box(.106*i,.942,-1.22,.049,.06,.432,carbon);
  wing(1.177,-1.565,1.637,.447);
 }
 else if(id==='prototype'){
  axles=[[-1.22,.373,.342,.949],[1.203,.363,.335,.936]];
  const hull=[[-1.832,.985,.18,.621],[-1.532,1.049,.193,.609],[-.751,1.04,.161,.565],[0,.885,.159,.544],[.867,1.035,.157,.518],[1.439,1.046,.17,.432],[1.889,.784,.149,.264],[1.955,.458,.142,.205]];
  loft(hull,paint,.472);film(.36,.157);
  for(const s of sides){
   let f=[[-1.852,.183,.385,.719],[-1.585,.269,.444,.822],[-1.20,.311,.466,.884],[-.813,.312,.462,.796],[-.508,.265,.415,.582],[.197,.205,.344,.557],[.613,.305,.344,.668],[1.039,.33,.407,.855],[1.378,.316,.389,.849],[1.683,.303,.285,.691],[1.842,.222,.175,.454]];
   loft(f,paint,.56,s*.779);film(.777,.215);stripe(f,s*.777,rival?.145:.063,rival?band:white);
   if(rival)stripe(f.slice(1,-1),s*.882,.032,pin);
   box(s*.815,.604,1.762,.357,.063,.259,glass,.027,[.791,0,0]);for(let j=0;j<3;j++)box(s*(.715+j*.094),.635,1.796,.049,.045,.187,lamp,.014,[.8,0,0]);
   for(let j=0;j<4;j++)box(s*.817,.708+j*.049,.702+j*.095,.31,.046,.04,black,.01,[.384,0,0]);
   box(s*.878,.419,-.036,.058,.127,.84,black,.019);box(s*.992,.194,-.014,.118,.063,1.22,amber,.024);
   box(s*.767,.578,-1.86,.455,.09,.052,brakeLight,.016);box(s*.588,.276,-1.788,.084,.223,.311,black);
   rod([s*.463,.576,.378],[s*.628,.909,.493],.023,black);
   egg(s*.654,.921,.484,.097,.046,.143,rival?band:amber);
   exhaust(s*.246,.485,-2,.098);
   box(s*.769,.455,-1.86,.452,.039,.047,brakeLight);
   for(let i=0;i<4;i++)box(s*.437,.603+i*.014,-1.265+i*.089,.278,.034,.044,black,0,[.28,0,0]);
  }
  box(0,.473,-1.847,1.16,.267,.073,0x121a26);
  box(0,.475,-1.897,.143,.133,.036,brakeLight);
  diffuser(-1.808,.264,.717);
  let dome=[[-1.442,.12,.556,.69],[-.965,.284,.537,.859],[-.529,.432,.505,1.054],[-.216,.46,.47,1.12],[.116,.464,.471,1.104],[.373,.435,.477,1.032],[.625,.412,.46,.857],[.966,.25,.408,.615],[1.106,.192,.393,.538]];
  loft(dome,glass,.804);stripe(dome.slice(0,6),0,.083,rival?band:white);
  loft([[-1.66,.048,.607,.797],[-.649,.069,.767,1.081],[-.166,.074,.778,1.125]],paint);
  num(0,.497,1.365,.511,[-1.413,0,0]);
  stripe(hull.slice(4),.307,.052,rival?band:amber);stripe(hull.slice(4),-.307,.052,rival?band:amber);
  box(0,.128,1.593,2.132,.079,.789,black,.032);
  box(0,.152,-1.577,2.073,.114,.739,black,.041);
  wing(1.045,-1.68,2.194,.334);
 }
 else {
  const pickup=id==='pickup',gt=id==='gt',r=pickup?.476:gt?.36:trail?.463:.386,z=pickup?1.25:1.145;
  const lift=trail?.139:0;
  axles=[[-z,r,off?.448:.362,off?.951:.891],[z,r,off?.447:.33,off?.951:.89]];
  const base=pickup?.416:gt?.184:.255,waist=pickup?1.115:gt?.824:.998;
  let hull=pickup?
    [[-1.92,.883,.459,1.012],[-1.8,.927,.402,1.074],[-.39,.934,.389,1.049],[.937,.93,.397,1.124],[1.655,.927,.411,1.083],[1.859,.863,.429,1.035]]:
    gt?[[-1.827,.833,.238,.846],[-1.68,.986,.177,.936],[-1.245,1.019,.161,.934],[-.731,.993,.166,.816],[-.126,.924,.154,.767],[.784,.99,.163,.788],[1.187,1.014,.186,.761],[1.609,.959,.193,.684],[1.861,.833,.188,.55],[1.925,.656,.208,.467]]:
    [[-1.76,.821,.285,.954],[-1.536,.948,.248,1.052],[-.957,.963,.229,1.013],[.686,.958,.224,1.016],[1.492,.939,.237,.947],[1.754,.853,.232,.857]];
  add(wheelOpenings(hull,pickup?.245:.333,r,z,lift),paint,0,0,0);film(trail?.423:gt?.286:.331,gt?.211:.249);
  for(const k of sides)cyl(0,r-lift,z*k,r+.012,1.298,black,[0,0,pi/2],28);
  const roof=pickup?1.737:gt?1.223:1.596;
  const glazing=pickup?[[-.378,.78,.928,1.122],[-.307,.847,1.007,1.635,.715],[-.211,.861,1.005,roof,.699],[.566,.867,.976,roof,.713],[.978,.853,.939,1.113,.779]]:
   gt?[[-1.451,.578,.749,.923],[-1.096,.704,.744,1.02,.627],[-.69,.819,.743,1.17,.648],[-.418,.822,.72,roof,.651],[.124,.791,.732,roof,.617],[.395,.768,.722,1.16,.656],[.869,.782,.712,.886,.699],[1.012,.679,.662,.774]]:
   [[-1.524,.744,.941,1.134],[-1.306,.843,.929,1.533,.683],[-1.118,.854,.948,roof,.694],[.339,.876,.93,roof,.705],[.802,.871,.937,1.095,.734],[.911,.804,.945,1.002]];
  loft(glazing,glass,.353);
  let rz=pickup?.164:gt?-.127:-.398,rd=pickup?.876:gt?.942:1.621,rw=pickup?1.419:gt?1.22:1.457;
  box(0,roof-.012,rz,rw,.092,rd,paint,.044);film(gt?.451:.505,gt?.193:.25);
  const hood=hull.slice(gt?5:3);
  if(trail){
   // Steel expedition basket. A low-mounted spare leaves the headlamps clear.
   const deck=roof+.11,z0=-.47,bronze=[trim,0xe1a343],tyre=[rubber,0x1c232d];
   for(const k of sides){
    for(const v of sides)box(k*.55,deck-.043,z0+v*.492,.096,.126,.125,black);
    rod([k*.632,deck,z0-.625],[k*.632,deck,z0+.625],.038,black);
    rod([k*.632,deck+.13,z0-.625],[k*.632,deck+.13,z0+.625],.034,carbon);
    for(let j=-1;j<=1;j++)rod([k*.632,deck,z0+j*.625],[k*.632,deck+.143,z0+j*.625],.029,black);
    rod([-.63,deck+.13,z0+k*.625],[.63,deck+.13,z0+k*.625],.035,carbon);
    stripe(hood,k*.354,.157,rival?band:black);
    stripe(hood,k*.47,.034,rival?pin:amber);
   }
   for(let j=-2;j<=2;j++)box(0,deck,z0+j*.295,1.277,.047,.093,black);
   const y=deck+.171;
   cyl(0,y,z0,.437,.263,tyre,null,32);
   for(let j=0;j<26;j++){
    const a=2*pi*j/26;
    box(.44*Math.sin(a),y,z0+.44*Math.cos(a),.067,.23,.04,[rubber,0x283038],0,[0,a,.125*(j%2?-1:1)])
   }
   cyl(0,y+.134,z0,.256,.024,bronze,null,24);
   cyl(0,y+.151,z0,.21,.013,black,null,24);
   for(let j=0;j<3;j++)box(0,y+.158,z0,.42,.023,.047,bronze,0,[0,j*pi/3,0]);
   cyl(0,y+.175,z0,.079,.039,[trim,metal],null,8);
   for(const k of sides){
    rod([k*.526,deck+.124,z0-.448],[k*.334,y+.141,z0-.244],.023,amber);
    rod([k*.334,y+.141,z0-.244],[k*.334,y+.141,z0+.244],.023,amber);
    rod([k*.334,y+.141,z0+.244],[k*.526,deck+.124,z0+.448],.023,amber)
   }
   box(0,deck+.12,.258,1.243,.239,.146,black,.034);
   for(let k=-2;k<=2;k++){
    cyl(k*.234,deck+.119,.334,.104,.072,bronze,[pi/2,0,0],12);
    cyl(k*.234,deck+.119,.374,.083,.028,lamp,[pi/2,0,0],12)
   }
   box(0,deck+.094,-1.116,1.064,.195,.058,black,.019);
   badge(0,deck+.094,-1.149,.689);
   num(0,.981,1.221,.549,[-pi/2+.088,0,0])
  }else if(rival){
   // Keep the number behind the rally intake and off the light bar.
   num(0,roof+.041,pickup||gt?rz:-.842,gt?.722:pickup?.673:.645);
   rails(rw,roof+.039,rz,rd-.079);
   teamStripe(hood,.302);
   if(!gt){
    const a=glazing[0],b=glazing[1],angle=Math.atan2(b[3]-a[3],b[0]-a[0]);
    const h=.12*(b[3]-a[3]),depth=.12*(b[0]-a[0]);
    add(new T.PlaneGeometry(1.075,Math.hypot(h,depth)),band,0,b[3]-1.2*h+.005,b[0]-1.2*depth-.004,[-pi/2-angle,0,pi])
   }
  }else{
   num(0,roof+.04,pickup||gt?rz:-.842,pickup||gt?Math.min(.667,rd*.73):.595);
   stripe(hood,gt?-.284:0,gt?.176:.19,white);stripe(hood,gt?-.151:.145,.046,amber)
  }
  for(const s of sides){
   const x=s*.725;
   rod([x,roof-.022,rz+rd*.465],[s*.827,waist,gt?.936:pickup?.941:.83],gt?.046:.06,paint);
   rod([x,roof-.023,rz-rd*.455],[s*.805,waist,gt?-1.29:pickup?-.352:-1.496],gt?.067:.088,paint);
   if(!gt)rod([x,roof-.01,rz-.21],[s*.873,.974,rz-.215],.046,carbon);
   box(s*(gt?.952:.974),base+.305,.03,.042,.162,1.09,customBands?paint:rival?band:white,.015);film(base+.305,.147,true);
   num(s*(gt?.98:1.0),base+.331,.016,.495,[0,s*pi/2,0]);
   box(s*.951,base+.044,.008,.136,.143,1.759,rival?pin:carbon,.037);
   for(const dir of sides){
    const arc=new T.TorusGeometry(r+(trail?.106:.065),(pickup||trail)?.072:.054,6,25,pi*1.06);
    add(arc,(pickup||trail)?carbon:paint,s*(pickup?.971:trail?1.085:.986),r-lift,z*dir,[0,pi/2,-.094]);

   }
   rod([s*.78,waist+.046,.506],[s*1.029,waist+.167,.513],.036,black);box(s*1.028,waist+.176,.532,.207,.114,.155,rival?band:paint,.052);box(s*1.028,waist+.174,.452,.16,.072,.016,[trim,metal]);
   if(pickup){
    box(s*.741,.829,-1.923,.203,.362,.093,black,.031);
    box(s*.741,.862,-1.972,.161,.244,.036,brakeLight);
    box(s*.741,.776,-1.994,.16,.045,.016,white);
    box(s*.74,.678,-1.963,.151,.05,.031,amber);
    box(s*.722,.47,-1.93,.233,.152,.163,carbon);
    exhaust(s*.53,.49,-2.05,.099)
   }else if(gt){
    box(s*.637,.662,-1.837,.442,.164,.083,black,.036);
    for(let k=-1;k<2;k++)box(s*(.637+k*.127),.661,-1.883,.077,.128,.026,brakeLight,0,[0,0,-s*.31]);
    box(s*.656,.44,-1.842,.377,.101,.052,carbon);
    exhaust(s*.51,.306,-1.996,.09)
   }else{
    box(s*.633,.782,-1.777,.443,.187,.093,black,.039);
    box(s*.633,.806,-1.832,.383,.083,.023,brakeLight);
    box(s*.515,.729,-1.83,.153,.044,.022,white);
    box(s*.743,.729,-1.83,.163,.044,.022,amber);
    if(trail){
     // Rock sliders, stiff mud flaps, tow lugs and the raised front bull bar.
     box(s*.927,.189,-1.66,.394,.343,.056,0xdb4422,0,[-.172,0,0]);
     rod([s*1.041,.196,-.66],[s*1.041,.196,.66],.064,black);
     for(const u of sides)rod([s*.87,.295,u*.472],[s*1.04,.193,u*.472],.039,[trim,metal]);
     curve([[s*.805,.331,1.815],[s*.939,.401,1.918],[s*.787,.558,1.974],[s*.441,.62,1.987],[s*.388,.894,1.967],[s*.297,.919,1.954],[0,.919,1.954]],.044,black);
     box(s*.437,.296,-1.924,.148,.135,.117,red,.032);
     box(s*.423,.35,1.961,.112,.092,.081,red,.022)
    }else box(s*.878,.265,-1.536,.35,.311,.043,0xa52018,0,[-.172,0,0]);
    exhaust(s*.49,.35,-1.901,.089)
   }
  }
  if(pickup){
   box(0,1.078,-1.109,1.664,.037,1.362,black,.018);
   if(rival){
    // A race cover carries a large marking visible over the tailgate.
    box(0,1.103,-1.108,1.51,.042,1.31,paint);
    rails(1.51,1.129,-1.108,1.289);
    num(0,1.133,-1.191,.934)
   }else if(customBands){
    box(0,1.103,-1.108,1.51,.042,1.31,paint,.018);film(.505,.25)
   }else for(let i=-4;i<=4;i++)box(i*.161,1.103,-1.108,.046,.042,1.263,carbon);
   for(const s of sides){box(s*.851,1.118,-1.119,.151,.209,1.515,paint,.034);rod([s*.763,1.195,-.552],[s*.763,1.69,-.552],.046,metal);rod([s*.763,1.652,-.552],[s*.763,1.169,-1.107],.046,metal)}
   rod([-.766,1.69,-.552],[.766,1.69,-.552],.053,metal);
   for(let i=-2;i<=2;i++){cyl(i*.267,1.795,-.517,.117,.131,black,[pi/2,0,0]);cyl(i*.267,1.795,-.441,.087,.038,lamp,[pi/2,0,0])}
   box(0,.777,1.872,1.224,.451,.071,black,.03);
   for(let i=-2;i<=2;i++)box(0,.777+i*.072,1.916,1.018,.023,.037,[trim,metal]);
   for(let s of sides)box(s*.734,.824,1.865,.266,.205,.082,lamp,.036);
   box(0,.481,1.901,1.987,.224,.181,carbon,.066);
   // Ribbed bed, inset tailgate, step bumper and brushed metal handle.
   box(0,.794,-1.926,1.155,.31,.039,black,.019);
   badge(0,.784,-1.951,.85);
   box(0,.992,-1.927,.286,.058,.056,[trim,metal]);
   box(0,.604,-1.939,1.761,.081,.135,[trim,0x81919b]);
   box(0,.466,-1.919,.828,.164,.178,carbon,.048);
   for(let s of sides)box(s*.851,1.227,-1.104,.106,.019,1.436,black)
  }else if(gt){
   wing(1.254,-1.59,2.01,.343);
   box(0,.637,-1.837,.919,.185,.057,black);
   box(0,.684,-1.872,.843,.037,.025,brakeLight);
   box(0,.489,-1.853,.481,.122,.048,carbon);
   badge(0,.491,-1.882,.428);
   if(rival)teamStripe(hull.slice(0,4),.302);
   else{stripe(hull.slice(0,4),-.284,.176,white);stripe(hull.slice(0,4),-.151,.046,amber)}
   diffuser(-1.737,.221,.294);
   for(const s of sides){box(s*.699,.668,1.614,.434,.109,.417,glass,.042,[.417,s*.223,0]);for(let j=0;j<3;j++)box(s*(.578+j*.117),.688,1.695,.058,.085,.256,lamp,.025,[.429,s*.202,0]);box(s*.718,.317,1.872,.32,.132,.12,black,.051)}
   box(0,.316,1.926,.913,.156,.019,black);box(0,.149,1.727,1.967,.067,.519,carbon,.029)
  }else{
   box(0,.612,1.773,1.644,.431,.074,carbon,.033);
   for(let s of sides){box(s*.64,.695,1.824,.354,.169,.082,lamp,.04);box(s*.641,.523,1.818,.273,.061,.044,amber)}
   for(let i=-1;i<=1;i++){cyl(i*.295,.594,1.852,.137,.151,black,[pi/2,0,0]);cyl(i*.295,.594,1.93,.114,.021,lamp,[pi/2,0,0])}
   if(trail){
    box(0,.311,1.834,1.83,.158,.193,black,.041);
    box(0,.24,1.829,.859,.184,.106,[trim,metal],.019,[-.447,0,0]);
    box(0,.288,-1.825,1.768,.169,.176,black,.037);
    rod([-.788,.478,-1.892],[.788,.478,-1.892],.042,black);
    for(let k=-2;k<=2;k++)box(k*.145,.257,1.896,.058,.077,.011,black,0,[-.447,0,0]);
    if(!swapWing)box(0,1.533,-1.293,1.398,.085,.145,carbon,.031);
    if(!swapWing)box(0,1.537,-1.37,.671,.046,.027,brakeLight)
   }else{
    box(0,.275,1.778,1.826,.126,.178,black,.049);
    if(!swapWing)box(0,1.582,-1.397,1.621,.085,.347,paint,.032,[.13,0,0])
   }
   box(0,.782,-1.778,.913,.184,.08,black);
   badge(0,.782,-1.823,.636);
   box(0,.432,-1.774,1.698,.194,.083,carbon,.024);
   box(0,.512,-1.82,1.628,.031,.039,[trim,metal]);
   if(!trail){
    box(0,1.35,-1.418,.541,.04,.038,brakeLight);
    if(rival)badge(0,1.636,-1.396,1.188,[-pi/2+.13,0,pi]);
    else if(!swapWing) for(const s of sides)box(s*.553,1.629,-1.4,.169,.019,.341,white,0,[.13,0,0]);
    box(0,1.671,-.29,.558,.151,.427,paint,.06);box(0,1.675,-.076,.432,.069,.026,black,.012)
   }
  }
  // Raise only the chassis, keeping the wheel contact patches on the road.
  if(lift)for(const list of batch.values())for(const geo of list)geo.translate(0,lift,0)
 }
 // Each mounting pad follows its own deck, including the raised expedition roof.
 if(swapWing){
  // half spacing, seat height, mount Z, wing Z, lowest blade height, span
  const [seatX,seatY,seatZ,z,low,span]={
   formula:  [.474,.843,-1.512,-1.57,1.067,2.06],
   rally:    [.548,1.608,-1.159,-1.496,1.754,1.89],
   pickup:   [.846,1.215,-1.536,-1.655,1.417,2.114],
   buggy:    [.353,.876,-1.434,-1.617,1.114,1.928],
   gt:       [.46,.893,-1.536,-1.636,1.104,2.061],
   prototype:[.43,.587,-1.616,-1.69,.953,2.183],
   comet:    [.479,.921,-1.63,-1.707,1.129,2.004],
   rocket:   [.46,.847,-1.57,-1.623,1.352,2.061],
   manta:    [.439,.634,-1.59,-1.668,1.014,1.956],
   trail:    [.52,1.722,-1.17,-1.51,1.925,1.958]
  }[id];
  const gtWing=wingStyle===1,pulse=wingStyle===2,twin=wingStyle===3;
  const titanium=[trim,0xe5f2ff],slate=[trim,0x405066],jet=0x111723;
  const accent=gtWing?titanium:pulse?0x00e8ff:twin?0xffc21b:0xf32931;
  const y=low+(gtWing?0:pulse?.17:twin?.119:.278);
  const width=span*(gtWing?.936:pulse?.985:twin?1:1.039);
  // The foil has a rounded leading edge, fine trailing edge and angled tips.
  function blade(h,depth,breadth,chord,sweep,curl,material){
   const path=[[-.50,.03],[-.43,-.007],[-.21,-.033],[.235,-.061],[.444,-.065],
    [.50,-.039],[.486,-.011],[.338,.001],[.034,.033],[-.34,.077],[-.5,.067]].reverse();
   const coords=[],idx=[],n=path.length;
   const sections=[-1,-.96,-.87,-.69,-.46,-.24,0,.24,.46,.69,.87,.96,1];
   for(let j=0;j<sections.length;j++){
    const u=sections[j],k=u*u,bend=k*k;
    for(let i=0;i<n;i++){
     const [f,rise]=path[i];
     coords.push(u*breadth*.5,rise*chord/.377+curl*bend,f*chord*(1-.14*k)-sweep*k);
     if(j){
      const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n;
      idx.push(a,b,a+n,b,b+n,a+n)
     }
    }
   }
   for(let j=1;j<n-1;j++){
    const q=(sections.length-1)*n;
    idx.push(0,j+1,j,q,q+j,q+j+1)
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));geo.setIndex(idx);
   geo.computeVertexNormals();add(geo,material,0,h,depth)
  }
  // Bevelled aluminium profiles extruded across the car.
  function sidePart(x,h,depth,w,outline,m){
   const section=new T.Shape();
   outline.forEach(([u,v],i)=>i?section.lineTo(-u,v):section.moveTo(-u,v));section.closePath();
   const part=new T.ExtrudeGeometry(section,{depth:w,steps:1,bevelThickness:.006,bevelSize:.006,bevelSegments:1});
   part.translate(0,0,-w*.5);part.rotateY(pi/2);add(part,m,x,h,depth)
  }
  const sweep=gtWing?.152:pulse?.056:twin?.02:.026;
  const curl=gtWing?.095:pulse?.052:0;
  const depth=gtWing?.301:pulse?.359:twin?.324:.41;
  blade(y,z,width,depth,sweep,curl,gtWing?titanium:pulse?slate:twin?jet:accent);
  function rib(x,w,m){
   const pts=[],idx=[];
   for(const [f,rise] of [[-.5,.067],[-.34,.077],[.034,.033],[.338,.001],[.486,-.011]]){
    const j=pts.length/3;
    for(const a of [x-w*.5,x+w*.5]){
     const k=(2*a/width)**2;
     pts.push(a,y+rise*depth/.377+curl*k*k+.004,z+f*depth*(1-.14*k)-sweep*k)
    }
    if(j)idx.push(j-2,j,j-1,j,j+1,j-1)
   }
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(idx);
   geo.computeVertexNormals();add(geo,m,0,0,0)
  }
  if(twin)blade(y+.166,z-.091,width,.252,.02,0,accent);
  for(const s of sides){
   const x=s*seatX,t=2*seatX/width,postZ=z-sweep*t*t;
   const a=seatZ-postZ,drop=seatY-y+.009;
   box(x,seatY,seatZ,.11,.068,.193,jet);
   sidePart(x,y,postZ,.059,[[-.068,-.003],[.061,-.015],[a+.084,drop],[a-.08,drop],[a*.64-.052,drop*.65]],slate);
   rod([x,seatY+.017,seatZ-.053],[x,y-.015,postZ-.039],.017,titanium,6);
   const tip=s*(width*.5-.009),h=y+curl,d=z-sweep;
   if(gtWing){
    sidePart(tip,h,d,.036,[[-.14,.076],[.052,.042],[.147,-.015],[.102,-.075],[-.14,-.04]],jet);
    rib(x,.049,slate);
   }else{
    const edge=pulse?[[-.25,.204],[.006,.155],[.243,-.01],[.148,-.128],[-.108,-.124],[-.271,.056]]
     :twin?[[-.251,.249],[.09,.166],[.194,.026],[.15,-.09],[-.234,-.074]]
     :[[-.256,.193],[.127,.153],[.23,.063],[.212,-.136],[-.067,-.136],[-.256,-.025]];
    sidePart(tip,h,d,.043,edge,pulse?accent:twin?jet:white);
    const outer=tip+s*.029;
    if(pulse){
     sidePart(outer,h,d,.006,[[-.205,.144],[.057,.034],[-.031,.008],[-.22,.061]],jet);
     rib(s*width*.342,.097,accent);
     rib(s*width*.405,.028,accent)
    }else if(twin){
     for(let k=0;k<3;k++)box(outer,h+.054,d-.134+.082*k,.012,.16,.043,accent,0,[-.405,0,0]);
     rib(s*.405*width,.047,accent)
    }else{
     sidePart(outer,h,d,.006,[[-.245,.141],[.172,.051],[.099,-.018],[-.247,.047]],accent);
     for(let k=0;k<2;k++)rib(s*width*(.356+.069*k),k?.031:.125,white)
    }
    cyl(outer+s*.009,h-.032,d+.071,.023,.012,titanium,[0,0,pi/2],8)
   }
  }
  if(!gtWing&&!twin&&!pulse){
   box(0,y+.043,z+.017,1.044,.017,.28,jet,0,[.178,0,0]);
   badge(0,y+.055,z+.02,.955,[-pi/2+.178,0,pi])
  }
  const lensY=y+depth*.101,lensZ=z-depth*.502;
  box(0,lensY,lensZ,.52,.061,.044,jet);
  box(0,lensY,lensZ-.026,.419,.033,.019,brakeLight)
 }
 // Cast bodywork and its softened contact shadow. Tire groups keep local X spin.
 // Unmarked paint meshes use UV zero in the merged buffer. The film texture
 // wraps down the car but not across it. No overlapping planes or extra pass.
 if(customBands)for(const part of batch.get(paint))if(!masked.has(part))part.deleteAttribute('uv');
 finish(g,batch);
 if(customBands){
  const map=texture(128,c=>{
   const fill=(x,w,col,y=0,h=128)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
   const dark='#101627',snow='#fffef5';
   fill(16,96,dark);
   if(stripeStyle===1){
    fill(24,80,snow)
   }else if(stripeStyle===2){
    fill(21,6,'#6ffff6');fill(69,29,'#05f2fa');fill(94,4,'#b2ffff')
   }else if(stripeStyle===3){
    fill(20,88,'#f32712');fill(20,54,'#ff8720');fill(20,27,'#ffdb3e');fill(104,4,'#ffdfae')
   }else{
    for(let i=0;i<3;i++)for(let j=0;j<4;j++)
     if((i+j)%2===0)fill(19+30*i,30,snow,j*32,32)
   }
  });
  map.wrapT=T.RepeatWrapping;paint.map=map;
  const oldFinish=paint.onBeforeCompile,key=paint.customProgramCacheKey();
  paint.customProgramCacheKey=()=>key+'//stripes';
  paint.onBeforeCompile=function(shader,renderer){
   oldFinish.call(this,shader,renderer);
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
    vec4 panelFilm=texture2D(map,vMapUv);
    float filmMask=1.-smoothstep(.405,.49,abs(vMapUv.x-.5));
    diffuseColor.rgb=mix(diffuseColor.rgb,panelFilm.rgb,panelFilm.a*filmMask);
   `)
  }
 }
 // Bake small-scale occlusion and a sky gradient into body and window vertices.
 // The material tint remains editable, and these details cost no extra passes.
 for(const part of g.children){
  const window=part.material===glass;
  if(!window&&part.material!==paint)continue;
  const {position:p,normal:n,color:c}=part.geometry.attributes;
  for(let i=0;i<p.count;i++){
   const up=n.getY(i),y=p.getY(i),slope=Math.max(0,up);
   const x=Math.abs(p.getX(i)),z=p.getZ(i);
   if(window){
    const light=.16+.72*slope+.28*y;
    c.setXYZ(i,.59*light,.96*light,1.18*light)
   }else{
    const lift=Math.min(1,Math.max(0,(y-.14)*1.92));
    let ao=.57+.44*lift+.21*Math.min(0,up);
    // Contact shading at wheel arches follows each car's actual axle layout.
    for(const [cz,r,w,cx] of axles){
     const gap=Math.hypot(y-r,z-cz)-r;
     const sideGap=Math.max(0,Math.abs(x-cx)-w*.5);
     const contact=Math.max(0,1-4.8*sideGap-4.1*Math.max(0,gap));
     ao*=1-.34*contact*contact
    }
    c.setXYZ(i,ao*(1.03-.018*slope),ao*(.98+.05*slope),ao*(.97+.105*slope))
   }
  }
 }
 const shade=texture(128,(c,n)=>{
  function patch(x,z,w,d,a){
   c.save();c.translate(n*(.5+x/3.76),n*(.5+z/5.19));c.scale(w*n/3.76,d*n/5.19);
   const blur=c.createRadialGradient(0,0,.15,0,0,1);
   blur.addColorStop(0,'rgba(0,0,0,'+a+')');blur.addColorStop(.58,'rgba(0,0,0,'+a*.65+')');
   blur.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=blur;c.fillRect(-1,-1,2,2);c.restore()
  }
  patch(0,0,1.78,2.55,.79);patch(0,0,1.02,2.34,.52);
  for(const [z,r,w,x] of axles)for(const sign of sides)patch(x*sign,z,w*1.1,r*1.49,.94)
 });
 const shadow=new T.Mesh(new T.PlaneGeometry(3.76,5.19),new T.MeshBasicMaterial({map:shade,transparent:true,opacity:.82,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1.8}));
 shadow.rotation.x=-pi/2;shadow.position.y=.085;g.add(shadow);
 fitWheels({g,wheels,axles,id,number,band,pin,style:choice('wheels')});
 return {g,paint,wheels,brakeLight}
}
