import * as T from './three.module.min.js';
const tau=Math.PI*2;

// A common texture atlas for the markings and rolling surface. The angular
// coordinate wraps; start every pattern one repeat outside the atlas so
// diagonal grooves continue across its seam.
function treadPattern(style,{line,stripe}){
 const groove=(pts,w)=>{
  line('#5d6066',w+2.4,pts);
  line('#161922',w+1,pts);
  line('#080b10',w*.7,pts)
 };
 const channel=(y,w)=>{
  stripe(y-w/2-1,w+2,'#16191d');stripe(y-w/2,w,'#090c10');
  stripe(y+w/2,1.6,'#595b60')
 };
 if(style===1){
  // Uncut slick with faint bedding streaks, mould parting line and
  // sunken wear indicators. No grooves carried over from trail chassis.
  for(let i=0;i<62;i++)stripe(104+i*1.8,.65,i%3?'#87827713':'#0d0e1821');
  stripe(159.5,1.2,'#7777744d');
  for(let a=60;a<1024;a+=256)for(const y of [121,199]){
   line('#646665',6,[a,y,a+5,y]);
   line('#090b12',5,[a,y,a+5,y])
  }
  return
 }
 if(style===2){
  // Directional rain tread, vee tips face forwards on both tires.
  const pitch=1024/20;
  for(let n=-1;n<=20;n++){
   const x=n*pitch;
   groove([x+38,98,x+32,125,x+22,143,x,160,x+22,177,x+32,195,x+38,222],8.5);
   for(const s of [-1,1]){
    const y=160+s*59;
    groove([x+14,y,x+11,y-s*15,x-3,y-s*34],3.2);
    line('#10141b',2,[x+26,y,x+23,y-s*12])
   }
  }
  for(const y of [128,192])channel(y,7);
  channel(160,4);
  return
 }
 if(style===3){
  // Rally blocks. Offset the inner rows by half a pitch to leave
  // alternating edges in contact as the wheel turns.
  const pitch=1024/24;
  for(let n=-1;n<=24;n++)for(const s of [-1,1]){
   const x=(n+(s<0?.5:0))*pitch,y=160+s*62;
   groove([x,y,x+2,y-s*19,x+10,y-s*33],8);
   groove([x+29,y-s*32,x+24,y-s*46,x+27,y-s*63],7);
   line('#161718',2.7,[x+18,y-s*3,x+16,y-s*16,x+23,y-s*24]);
   line('#181a1c',2.4,[x+10,y-s*41,x+6,y-s*48,x+8,y-s*55]);
  }
  for(const y of [130,190])channel(y,9);
  channel(160,6);
  return
 }
 // Mixed road. A solid centre rib links staggered, siped shoulders.
 for(let x=-32;x<=1056;x+=32)for(const s of [-1,1]){
  const a=x+(s<0?16:0),y=160+s*61;
  groove([a,y,a+6,y-s*23,a+17,y-s*37],5.1);
  line('#12171a',2.3,[a+14,y-s*2,a+20,y-s*17]);
  groove([a-4,y-s*37,a+4,y-s*46,a+17,y-s*53],2.7)
 }
 for(const y of [136,184])channel(y,6.5);
 for(const y of [149,171])channel(y,2)
}

// One continuous texture serves all four wheels. The first strip wraps
// around the outward-facing cheek, the rest runs across the rolling surface.
function moulding(off,gold,ink,style){
 const canvas=document.createElement('canvas');
 canvas.width=1024;canvas.height=256;
 const c=canvas.getContext('2d');
 const rect=(fill,x,y,w,h)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)};
 const stripe=(y,h,fill)=>rect(fill,0,y,1024,h);
 const line=(color,w,points)=>{
  c.beginPath();c.moveTo(points[0],points[1]);
  for(let j=2;j<points.length;j+=2)c.lineTo(points[j],points[j+1]);
  c.lineWidth=w;c.strokeStyle=color;c.stroke()
 };
 const print=ink|| (gold?'#ffdb87':'#e4e7e0');
 rect('#21242b',0,0,1024,256);
 const band=c.createLinearGradient(0,0,0,86);
 for(const [t,k] of [[0,'#1f2228'],[.12,'#292d35'],[.66,'#1e2127'],[.9,'#15191e'],[1,'#1c1e24']])band.addColorStop(t,k);
 rect(band,0,0,1024,86);
 for(let j=0;j<1024;j+=6)rect('#ccd5e313',j,15,1,46);
 for(const y of [6,67,76]){
  stripe(y,1,'#0c0e11');stripe(y+1,1,'#44464d')
 }
 if(style){
  stripe(11,style===2?5:2,print);
  if(style===4)for(let a=0;a<1024;a+=32)rect(print,a,15,17,3);
  if(style===1||style===3)stripe(61,1.75,print)
 }
 for(let i=0;i<2;i++){
  const x=256+512*i;
  // Paired race stencils, balancing dots, and a narrow coloured key line.
  c.textAlign='center';c.textBaseline='middle';c.font='italic 900 35px Arial, sans-serif';
  const word=designs[style]?.label||(off?'TRAIL':'SPRINT');
  c.fillStyle='#101114';c.fillText(word,x,41,137);
  c.fillStyle=print;c.fillText(word,x,39,137);
  if(style){
   // Identification on each cheek survives wheel swaps.
   c.font='bold 21px Arial, sans-serif';
   c.fillText(['','SLICK','CHUVA','RALI','MISTO'][style],x+170,41,79)
  }
  for(const sign of [-1,1]){
   const a=x+sign*102;
   for(let j=0;j<3;j++){
    const b=a+(j-1)*10;
    line(j<2?print:'#a2a9b2',5,[b-4,52,b+5,27])
   }
   if(!style||sign<0)rect(print,sign>0?x+126:x-218,36,92,3.3)
  }
  rect('#676d76',x+239,29,34,3);rect('#676d76',x+239,43,34,3);
  rect('#ff9547',x+251,33,10,9)
 }
 const tread=c.createLinearGradient(0,96,0,224);
 for(const [t,k] of [[0,'#22252c'],[.09,'#30333a'],[.33,'#292c30'],[.55,'#292b2f'],[.86,'#2f3137'],[1,'#1f232a']])tread.addColorStop(t,k);
 rect(tread,0,96,1024,128);
 // Slightly polished contact patch and matte shoulders. Bake the scuff
 // pattern before the grooves, so it also works on the uncut slicks.
 for(let i=0;i<43;i++){
  const y=103+((i*31)%114),x=(i*307)%1024;
  const fill=i%3?'#99a5ae21':'#06091040',len=54+(i*23)%290;
  rect(fill,x,y,len,.9);
  if(x+len>1024)rect(fill,0,y,x+len-1024,.9)
 }
 for(const y of [118,146,181]){
  stripe(y,7,'#c6bda415');stripe(y+2,1.1,'#ecebef1c')
 }
 if(style)treadPattern(style,{stripe,line});
 else {
  const stride=off?32:16;
  for(let i=-stride;i<=1024+stride;i+=stride){
   for(const s of [-1,1]){
    const x=i+(s<0?stride*.5:0);
    const y=s>0?104:216;
    const points=off?[x,y,x+5,y+s*29,x+14,y+s*39,x+18,y+s*51]:[x,y,x+4,y+s*24,x+10,y+s*38];
    c.save();c.translate(1,0);line(off?'#3b4045':'#393d41',off?6:2.8,points);c.restore();
    line(off?'#101319':'#13161c',off?4:1.8,points);
    if(off)line('#181b1e',2,[x+17,y+s*6,x+22,y+s*19])
   }
  }
  for(const y of [137,183]){
   stripe(y-3,6,'#14161b');stripe(y-1.5,3,'#090c0e');stripe(y+3,1,'#393c41')
  }
  stripe(159,2,off?'#14181e':'#191b21');
 }
 let seed=5273;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let j=0;j<5900;j++)rect(j%2?'#a5a49b19':'#10111548',rnd()*1024,rnd()*256,rnd()*2+.44,rnd()+.74);
 const tex=new T.CanvasTexture(canvas);
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=T.RepeatWrapping;tex.anisotropy=4;
 return tex
}

// A profile of axial position, radius and texture row, revolved about X.
// The two seam vertices have identical analytic normals, even at the lip.
function revolution(rows,n,metal=false){
 const pos=[],uv=[],norm=[],colors=[],ix=[],stride=rows.length;
 const tints=metal?rows.map(row=>new T.Color(row[2])):[];
 for(let i=0;i<=n;i++){
  const a=i*tau/n,c=Math.cos(a),s=Math.sin(a);
  for(let j=0;j<stride;j++){
   const [x,r,v]=rows[j],p=rows[Math.max(0,j-1)],q=rows[Math.min(j+1,stride-1)];
   const dx=q[0]-p[0],dr=q[1]-p[1],f=1/Math.hypot(dx,dr);
   pos.push(x,r*c,r*s);norm.push(-dr*f,c*dx*f,s*dx*f);
   if(metal)colors.push(tints[j].r,tints[j].g,tints[j].b);
   else uv.push(1-i/n,1-v/256);
   if(i<n&&j<stride-1){
    const k=i*stride+j;
    if(r)ix.push(k,k+stride,k+1);
    if(rows[j+1][1])ix.push(k+1,k+stride,k+stride+1)
   }
  }
 }
 return geometry(pos,ix,norm,colors,uv)
}
function geometry(pos,ix,norm=[],colors=[],uv=[]){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 if(colors.length)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 if(uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(ix);
 if(norm.length)g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
 else g.computeVertexNormals();
 return g
}
function casing(r,h,rr,n,off,style){
 // The radii at the drains correspond to their atlas rows. Keep the
 // rolling radius and shoulder silhouette consistent between compounds.
 const g=off?.971:.982;
 const base=[[-.59,.996,203],[-.385,.999,186],[-.32,g,183],
  [-.251,.999,179],[0,1,160],[.251,.999,141],[.32,g,137],[.385,.999,134],[.59,.996,117]];
 const shape=[
  [-.963,rr-.018,254],[-1,.769,246],[-.969,.882,237],[-.89,.949,228],[-.76,.984,216]
 ];
 if(!style)shape.push(...base);
 else if(style===1)shape.push([-.603,.997,204],[-.37,.999,187],[0,1,160],[.37,.999,133],[.603,.997,116]);
 else {
  const y=[0,0,32,30,24][style],depth=[0,0,.039,.05,.025][style];
  const side=[[-(y+5)/73,.997,165+y],[-y/73,1-depth,160+y],[-(y-5)/73,.999,155+y]];
  if(style===4)side.unshift([-.60,.997,204]);
  shape.push(...side);
  if(style===4)shape.push([0,1,160]);
  else shape.push([-.054,1,164],[0,1-depth*.65,160],[.054,1,156]);
  for(let j=side.length-1;j>=0;j--){
   const [x,rad,v]=side[j];shape.push([-x,rad,320-v])
  }
 }
 shape.push([.76,.984,104],[.89,.949,95],[.927,.928,91],[.9275,.927,1],[.956,.901,3],
  [.991,.844,19],[1,(.91+rr)*.5,46],[.988,rr+.024,74],[.958,rr-.018,84]);
 return revolution(shape.map(([x,y,v])=>[x*h,y*r,v]),n)
}

// On the left the wheel faces the opposite way. Reverse only the tread
// coordinate to keep the rain chevrons forward and the sidewall legible.
function reverseTread(tire){
 const g=tire.clone(),uv=g.attributes.uv;
 for(let i=0;i<uv.count;i++)if(uv.getY(i)<1-90/256)uv.setX(i,1-uv.getX(i));
 return g
}

// Concave cast spokes with a raised centre rib, broadened shoulders and
// a darker return face. All elements use the same per-vertex metal shader.
function vanes(r,h,R,count,tone,id){
 const p=[],idx=[],rgb=[];
 const blade=id==='rocket',thick=blade||count<7;
 const bright=tone.clone().lerp(new T.Color(0xffefdc),.245);
 const dark=tone.clone().multiplyScalar(.31);
 const sweep=blade?.255:id==='manta'?.121:.058;
 const width=r*(blade?.103:thick?.071:count>8?.041:.053);
 const rows=[[r*.154,.06,.82],[R*.68,-.041,.72],[R*.936,.021,1.26]];
 for(let i=0;i<count;i++){
  for(let k=0;k<3;k++){
   const [rad,depth,f]=rows[k],angle=i*tau/count+sweep*(k-1),w=width*f;
   const c=Math.cos(angle),s=Math.sin(angle),start=p.length/3;
   for(const [dx,t,col] of [[-.083,-.89,dark],[0,-1,tone],[.042,-.29,bright],[.019,.87,tone],[-.083,1,dark]]){
    p.push(h+(depth+dx)*r,c*rad-s*t*w,s*rad+c*t*w);
    rgb.push(col.r,col.g,col.b)
   }
   if(k<2)for(let j=0;j<5;j++){
    const a=start+j,b=start+(j+1)%5;idx.push(a,a+5,b,b,a+5,b+5)
   }
  }
 }
 return geometry(p,idx,[],rgb)
}
function join(pieces){
 const p=[],n=[],c=[],idx=[];
 for(const g of pieces){
  const base=p.length/3;
  p.push(...g.attributes.position.array);
  n.push(...g.attributes.normal.array);
  c.push(...g.attributes.color.array);
  for(const index of g.index.array)idx.push(index+base);
  g.dispose()
 }
 return geometry(p,idx,n,c)
}
// Widths and offsets are fractions of the bead radius, independent of the
// vehicle's suspension. A section runs from the back edge across the bevel,
// face, outer bevel and back. Vary the section radially to forge each spoke.
const designs=[null,
 {label:'ESTRELA',count:5,face:0xdfeaf6,edge:0xffffff,rim:0xceddea,print:'#f0f7ff',wall:0x485466,
  form:[[.20,.05,.172,0],[.61,-.018,.119,0],[.95,.028,.208,0]]},
 {label:'PULSO',count:6,face:0x485362,edge:0x82929d,rim:0x15efff,print:'#4beeff',wall:0x141823,
  form:[[.19,.036,.139,0],[.65,-.06,.109,.081],[.94,-.017,.172,.13]]},
 {label:'OURO',count:12,face:0xffb327,edge:0xffe3a5,rim:0xffc64f,print:'#ffd761',wall:0x8c4010,
  form:[[.245,.021,.047,-.058],[.57,-.038,.052,.064],[.95,.023,.078,.105]]},
 {label:'TURBINA',count:10,face:0xd21424,edge:0xeef3f5,rim:0xff2931,print:'#ff5946',wall:0x4e0a18,
  form:[[.22,.031,.071,-.17],[.52,.011,.148,.009],[.79,.002,.173,.195],[.94,.012,.184,.238]]}
];
function forged(h,R,style){
 const {form,count,face,edge,wall,rim}=designs[style];
 const dark=new T.Color(wall),top=new T.Color(face),cut=new T.Color(edge);
 const steel=new T.Color(0xb4c1cc),cyan=new T.Color(rim).multiplyScalar(1.8);
 const sections=[
  null,
  [[-1,-.096,dark],[-.94,-.015,steel],[-.75,.014,top],[0,.062,cut],[.75,.014,top],[.94,-.015,steel],[1,-.096,dark]],
  [[-1,-.105,dark],[-.96,0,cut],[-.68,.039,top],[.36,.034,top],[.57,.034,cyan],[.81,.024,top],[1,-.085,dark]],
  [[-1,-.092,dark],[-.94,-.009,top],[0,.041,cut],[.94,-.009,top],[1,-.092,dark]],
  [[-1,-.087,dark],[-.95,.061,cut],[-.64,.057,steel],[-.54,.04,top],[.75,.014,top],[1,-.097,dark]]
 ];
 const profile=sections[style],stride=profile.length,p=[],idx=[],rgb=[];
 for(let i=0;i<count;i++)for(let j=0;j<form.length;j++){
  const [radius,height,half,sweep]=form[j],a=i*tau/count+sweep,at=p.length/3;
  const c=Math.cos(a),s=Math.sin(a);
  for(const [u,v,col] of profile){
   p.push(h+R*(height+v),R*(c*radius-s*u*half),R*(s*radius+c*u*half));
   rgb.push(col.r,col.g,col.b)
  }
  if(j+1<form.length)for(let k=0;k<stride;k++){
   const a=at+k,b=at+(k+1)%stride;
   idx.push(a,a+stride,b,b,a+stride,b+stride)
  }
 }
 return geometry(p,idx,[],rgb)
}

function cast(r,h,R,id,count,tone,n,style){
 const silver=0xeff2f3,bowl=0x232832,brake=0x4a525f,steel=0xa1adbc;
 const kit=designs[style];
 const lip=kit?new T.Color(kit.rim).multiplyScalar(style===2?2.4:1):tone.clone().lerp(new T.Color(0xffffec),.36);
 const inner=kit?0x141923:brake;
 const barrel=revolution([
  [-h*.835,0,bowl],[-h*.835,R*.79,bowl],[-h*.99,R*.92,steel],[-h*.991,R*1.06,bowl],
  [h-.04*r,R*1.058,bowl],[h+.035*r,R*1.044,tone],
  [h+.059*r,R,style===2?lip:silver],[h+.042*r,R*.941,lip],
  [h-.025*r,R*.909,style===2?lip:tone],[h-.185*r,R*.886,bowl],
  // Recessed two-tone brake disc with a turned edge behind the spokes.
  [h-.188*r,R*.76,kit?brake:steel],[h-.185*r,R*.72,0xb0b6bf],
  [h-.184*r,R*.49,inner],[h-.195*r,0,bowl]
 ],n,true);
 const hub=revolution([
  [h-.123*r,.202*r,bowl],[h+.032*r,.222*r,tone],[h+.072*r,.194*r,lip],
  [h+.081*r,.162*r,tone],[h+.075*r,.143*r,bowl],[h+.075*r,0,bowl]
 ],16,true);
 const nut=revolution([
  [h+.073*r,.125*r,0x283444],[h+.126*r,.116*r,steel],[h+.149*r,.087*r,silver],
  [h+.151*r,.064*r,0x263342],[h+.151*r,0,0x141b26]
 ],6,true);
 const spokes=kit?forged(h,R,style):vanes(r,h,R,count,tone,id);
 return join([barrel,spokes,hub,nut])
}

export function fitWheels({g,wheels,axles,id,number=1,band,pin,style=0}){
 const off=['pickup','buggy','trail'].includes(id),rival=number>=2&&number<=4;
 const gold=['formula','rally','manta','comet','trail'].includes(id);
 if(number!==1||!Number.isInteger(style)||!designs[style])style=0;
 const kit=designs[style];
 const accent=rival?(number===3?pin:band):null;
 const tone=new T.Color(kit?.face??accent??(gold?0xe5ad4e:id==='rocket'?0xa9e6fa:0xbecbd6));
 const count=({prototype:9,comet:8,rocket:5,manta:10,trail:6})[id]||(off?5:7);
 const rr=kit?(off?.567:id==='rocket'?.675:.638):off?.49:id==='rocket'?.675:.604;
 const texture=moulding(off,gold,kit?.print??(accent?'#'+tone.getHexString():null),style);
 const rubber=new T.MeshStandardMaterial({map:texture,roughness:[.65,.57,.59,.77,.655][style],metalness:.02,envMapIntensity:.76});
 const alloy=new T.MeshStandardMaterial({vertexColors:true,roughness:.203,metalness:.72,envMapIntensity:1.42});
 for(const [z,r,w,x] of axles){
  const tire=casing(r,w/2,rr,rival?28:40,off,style);
  const rim=cast(r,w/2,r*rr,id,count,tone,rival?22:32,style);
  for(const s of [-1,1]){
   const pivot=new T.Group(),wheel=new T.Group();
   pivot.position.set(s*x,r,z);pivot.add(wheel);g.add(pivot);
   // Mirror the meshes, not the pivot: both wheels must roll the same way.
   for(const part of [new T.Mesh(style===2&&s<0?reverseTread(tire):tire,rubber),new T.Mesh(rim,alloy)]){
    if(s<0){
     part.rotation.y=Math.PI;
     // A handed turbine set sweeps the same way on both sides of the car.
     if(style===4&&part.geometry===rim)part.scale.z=-1
    }
    part.castShadow=part.receiveShadow=true;wheel.add(part)
   }
   wheels.push({pivot,wheel,front:z>0,radius:r})
  }
 }
}
