// Both launch pads use the same mathematical surface as the tyres.
// Canvas +Y faces back down the ramp. World +X is the direction of travel.
import {profile} from './leaps.js';

function plate(canvasTexture,v,landing,long){
 const h=landing?448:long?1536:640;
 return canvasTexture(512,h,(c,w,h)=>{
  let seed=0x89a234;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const accent=landing?'#ffae23':['#2ceef2','#adff3e','#63bdff'][v];
  const deep=landing?'#b4310d':['#03498a','#006453','#4632aa'][v];
  const mid=landing?'#ff6a10':['#1377c1','#0a9475','#684ee8'][v];
  const navy='#102139',white='#fffad9';
  const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  function poly(color,points){
   c.fillStyle=color;c.beginPath();c.moveTo(...points[0]);for(let j=1;j<points.length;j++)c.lineTo(...points[j]);
   c.closePath();c.fill()
  }
  function circle(x,y,r,color,sw=0){
   c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=c.strokeStyle=color;
   if(sw){c.lineWidth=sw;c.stroke()}else c.fill()
  }
  const tone=c.createLinearGradient(0,0,w,0);
  for(const [t,col] of [[0,navy],[.15,deep],[.46,mid],[.55,mid],[.85,deep],[1,navy]])tone.addColorStop(t,col);
  rect(tone,0,0,w,h);
  // Moulded tread, panel seams and recessed fasteners.
  for(let i=0;i<22;i++)for(let j=0;j<h/30;j++){
   c.save();c.translate(i*24,j*30);c.rotate((i+j)%2?.68:-.68);
   rect('#08162f35',-1,-9,3,19);rect('#fffaff2c',1,-8,1.5,17);c.restore()
  }
  const tiles=landing?2:long?8:4;
  for(let i=0;i<tiles;i++){
   const y=i*h/tiles;
   rect('#07273c7a',0,y,w,2);rect('#fff8ee6d',0,y+2,w,1.5);
   for(const x of [74,w-74])for(const yy of [y+14,y+h/tiles-14]){
    circle(x,yy,5,'#051524ab');circle(x,yy,3,'#bac5cb');rect(navy,x-1.8,yy-.7,3.6,1.4)
   }
  }
  for(let i=0;i<2;i++){
   c.save();if(i){c.translate(w,0);c.scale(-1,1)}
   rect(navy,0,0,54,h);
   rect(accent,2,0,5,h);
   rect(accent,46,0,6,h);
   rect(white,56,0,3,h);
   for(let y=0;y<h+60;y+=56)poly('#ffd042',[[10,y],[42,y-23],[42,y+4],[10,y+27]]);
   c.restore()
  }
  if(landing){
   // A warm, high-contrast target remains visible even in the night scene.
   c.save();c.translate(w/2,h/2);
   for(let i=0;i<4;i++){
    poly(white,[[104,-178],[178,-178],[178,-102],[164,-102],[164,-164],[104,-164]]);
    c.rotate(Math.PI*.5)
   }
   circle(0,0,122,'#94280855');
   circle(0,0,116,white,13);circle(0,0,76,'#ffb131',20);
   circle(0,0,38,white);circle(0,0,17,'#ed5311');
   for(let i=0;i<4;i++){rect(white,-6,-153,12,66);c.rotate(Math.PI*.5)}
   c.restore();
   rect(accent,53,h-14,w-106,14)
  }else{
   for(let i=0,n=long?7:3;i<n;i++){
    const y=54+i*(h-70)/n;
    c.save();c.translate(w/2,y);
    for(const [dy,col,size] of [[-14,'#12365484',87],[1,accent,80],[10,white,44],[91,'#fde842',12]]){
     poly(col,[[-156,dy+76],[0,dy],[156,dy+76],[156,dy+76+size],[0,dy+size],[-156,dy+76+size]])
    }
    c.restore()
   }
   rect('#ffaf0f',52,0,w-104,20);rect(white,52,15,w-104,5)
  }
  for(let i=0;i<h*6;i++)rect(i%2?'#fffeec26':'#0b0b192b',rand()*w,rand()*h,rand()*1.9,rand()*3.3)
 })
}

export function jumpArt(e){
 const {T,mesh,mat,canvasTexture,box,cyl,scene,config}=e;
 const v=config.variant;
 const frame=mat(0x1a293e,.45,.21),metal=mat(0x8eacc2,.29,.62);
 const trim=mat([0x06a1c7,0x18ae74,0x6942cd][v],.34,.17),orange=mat(0xff6310,.38,.1);
 const stripe=mat(0xffcf32,.34,.12);
 const led=color=>new T.MeshBasicMaterial({color,toneMapped:false});
 const guide=led([0x71fbff,0xc3ff68,0x9bf8ff][v]),amber=led(0xffdb57),white=led(0xfffadd);
 const sides=[-1,1];
 const touchMap=plate(canvasTexture,v,true,false);
 const painted=map=>new T.MeshStandardMaterial({map,roughness:.52,metalness:.06,bumpMap:map,bumpScale:.05,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.16});
 const touchMat=painted(touchMap);
 const unit=new T.Vector3(0,1,0),dir=new T.Vector3();
 function tube(x,y,z,X,Y,Z,r,m){
  dir.set(X-x,Y-y,Z-z);
  const o=cyl(r,r,dir.length(),m,(x+X)/2,(y+Y)/2,(z+Z)/2,scene,8);
  o.quaternion.setFromUnitVectors(unit,dir.normalize());o.castShadow=false
 }
 function block(x,y,z,w,h,d,m){
  return box(w,h,d,m,x,y,z,scene,false)
 }
 // Each strip is a closed sweep with independent edge normals. The upper
 // and lower heights can taper independently along the launch plate.
 function sweep(a,b,z,w,top,base,m){
  // Keep long straights to a single quad. Curves split only where the
  // actual midpoint deviates from the chord by over 2.5 mm.
  const points=[],uv=[],ids=[],xs=[a];
  function split(l,r){
   const m=(l+r)/2;
   if(r-l>.083&&(Math.abs(top(m)-(top(l)+top(r))*.5)>.0025||
                 Math.abs(base(m)-(base(l)+base(r))*.5)>.0025)){
    split(l,m);split(m,r)
   }else xs.push(r)
  }
  split(a,b);
  const n=xs.length-1;
  for(let i=0;i<=n;i++){
   const x=xs[i],t=(x-a)/(b-a),y=top(x),lo=base(x);
   const l=z-w*.5,r=z+w*.5;
   points.push(x,y,l,x,y,r, x,lo,r,x,lo,l, x,lo,l,x,y,l, x,y,r,x,lo,r);
   for(let s=0;s<4;s++){
    uv.push(0,t,1,t);
    if(i<n){const j=8*i+2*s;ids.push(j,j+1,j+8,j+1,j+9,j+8)}
   }
  }
  for(const i of [0,n]){
   const j=points.length/3,k=i*24;
   points.push(...points.slice(k,k+12));
   uv.push(0,1,1,1,1,0,0,0);
   if(i===0)ids.push(j,j+3,j+1,j+1,j+3,j+2);
   else ids.push(j,j+1,j+3,j+1,j+2,j+3)
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(ids);geo.computeVertexNormals();
  mesh(geo,m,0,0,0,scene,false)
 }
 function place(a,b,z,landing,high=false){
  const surface=x=>profile(x,z);
  const plus=k=>x=>surface(x)+k;
  const edge=landing?orange:trim,bar=landing?amber:guide;
  const y=surface(a),tip=surface(b);
  // The entry plate cantilevers from the rounded edge of the furniture.
  // Its bright front face reads as a landing even from the chair below.
  sweep(a,b,z,10.52,plus(.032),landing?plus(-.43):high?plus(-1.08):()=>-.092,frame);
  const skin=landing?touchMat:painted(plate(canvasTexture,v,false,high));
  sweep(a,b,z,9.4,plus(landing?.084:.078),plus(.043),skin);
  if(landing){
   block(a+.3,y-.477,z,.72,1.07,10.94,frame);
   block(a-.065,y-.411,z,.09,.754,10.78,orange);
   block(a-.119,y-.15,z,.04,.132,10.33,amber);
   for(let j=-5;j<=5;j++){
    const m=j%2?white:stripe;
    block(a-.128,y-.552,z+j*.89,.044,.369,.51,m).rotation.x=.43
   }
  }else{
   block(b-.067,tip-.5,z,.201,.85,10.67,frame);
   block(b+.05,tip-.462,z,.06,.356,10.59,stripe);
   if(high){
    // The long take-off is a miniature scaffold rooted on the kitchen
    // floor. Its furthest point is behind the actual launch edge.
    const p=36.7,head=surface(p)-.88,foot=-31.5;
    for(const s of sides){
     const q=z+4.34*s;
     block(p,(foot+head)/2,q,1.024,head-foot,1.03,metal);
     block(p,foot,q,4.03,1,3.18,frame);
     block(p,foot+1.35,q,1.56,2.07,1.56,trim);
     for(let i=1;i<=4;i++)block(p,foot+(head-foot)*i/5,q,1.16,.43,1.17,frame);
     tube(p,head-10,q,b-.64,tip-1.22,q,.34,metal);
     tube(p,head-14,q,24.12,surface(24.12)-.81,q,.32,trim);
     tube(p,foot+3,q,p,head-1,z-4.34*s,.26,frame)
    }
   }
  }
  for(const s of sides){
   const q=z+s*5.035;
   // All raised geometry lies outside the 9.4 m driving area.
   sweep(a,b,q,.661,plus(.225),plus(-.305),edge);
   sweep(a,b,q,.53,plus(.278),plus(.22),frame);
   sweep(a,b,q,.28,plus(.297),plus(.277),bar);
   const count=landing?4:high?12:6;
   for(let i=0;i<count;i++){
    const x=a+(b-a)*(i+.5)/count;
    sweep(x-.139,x+.139,q,.664,plus(.31),plus(-.335),metal);
    sweep(x-.092,x+.092,q,.42,plus(.346),plus(.302),white)
   }
   // The shaped corner pods carry a contrasting lens and a light strip
   // facing the oncoming cars. No sign or lamp hangs over the lane.
   for(const x of [a+.62,b-.72]){
    const yy=surface(x);
    const r=landing?1.08:.85;
    const dome=t=>r-.48*Math.min(1,Math.abs((t-x)/.54)**2);
    sweep(x-.54,x+.54,q,.646,t=>surface(t)+dome(t),plus(.29),frame);
    sweep(x-.49,x+.49,q,.385,t=>surface(t)+dome(t)+.034,t=>surface(t)+dome(t)-.073,bar);
    block(x-.55,surface(x-.54)+.47,q,.042,.236,.421,white);
    const lens=cyl(.186,.244,.224,white,x,yy+r+.124,q,scene,12);
    lens.castShadow=false
   }
   if(!landing){
    const yLow=high?plus(-.86):x=>surface(x)*.16;
    sweep(a+.17,b-.19,z+5.262*s,.048,x=>yLow(x)+.103,yLow,trim);
    sweep(a+.17,b-.19,z+5.276*s,.05,plus(-.444),plus(-.56),stripe)
   }
  }
 }
 place(-63,-52,28,false);
 place(-22,-14.7,28,true);
 place(22,43,config.exit,false,true);
 place(67,74.3,config.exit,true)
}
