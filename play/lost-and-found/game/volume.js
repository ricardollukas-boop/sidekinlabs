/* Local 3D renderer. Orthographic depth raster, per-pixel lighting, ambient
   occlusion and soft contact shadows. Reuse each projected mesh while at rest. */
const Volume=(()=>{
const {min,max,abs,sqrt,cos,sin}=Math;
let proj=new Float32Array(1),depth=new Float32Array(1),rgba=new Uint32Array(1);
const spread=1.42;
// Shade only the frontmost material at each sample. The grain is tied to
// the model's local coordinates, so it follows the user's hand as it turns.
let nx=new Float32Array(1),ny=new Float32Array(1),nz=new Float32Array(1);
const grain=new Float32Array(65536);
for(let i=0,s=829;i<grain.length;i++){
 s=(Math.imul(s,1664525)+1013904223)>>>0;grain[i]=(s>>>16)/32768-1
}
const noise=(x,y)=>grain[((x|0)&255)|(((y|0)&255)<<8)];
const frac=v=>v-Math.floor(v);
const clip=c=>min(255,max(0,c));
function shade(model,m,co,si,N,quality){
 const b=depth,col=rgba,S=N/spread,inv=1/S,mid=(N-1)*.5;
 const reach=max(2,Math.round(N*.030)),r2=max(1,Math.round(reach*.44));
 const dx=-.58*co-.81*si,dy=.58*si-.81*co;
 const offset=(r)=>Math.round(r*dx)+Math.round(r*dy)*N;
 const d1=offset(r2),d2=offset(reach),d3=offset(1.74*reach);
 const oc=[-1,1,-N,N,-r2-r2*N,r2-r2*N,r2*N-r2,r2*N+r2,-reach,reach,-reach*N,reach*N];
 let furry=false;
 for(let row=0,at=0;row<N;row++){
  let Y=(row-mid)*inv;
  for(let px=0;px<N;px++,at++){
   const c=col[at];if(!c)continue;
   let i=nx[at],k=ny[at],h=nz[at];
   const invN=1/(sqrt(i*i+k*k+h*h)||1);
   i*=invN;k*=invN;h*=invN;
   const mat=c>>>24,R=c>>16&255,G=c>>8&255,B=c&255;
   const z=b[at],X=(px-mid)*inv,Z=z*inv;
   const U=m[0]*X+m[3]*Y+m[6]*Z,V=m[1]*X+m[4]*Y+m[7]*Z,W=m[2]*X+m[5]*Y+m[8]*Z;
   const u=U+.56*W+1.7,v=V-.38*W+1.3;
   let n=0,gloss=1,pearl=0,metal=0;
   const nap=mat===6;
   if(mat===2||mat===7||mat===3){
    const thread=noise(u*141,v*145);
    if(mat===2){
     // Interlocked fine warp and weft, on top of slower variations in the dye.
     const a=frac((u+.28*v)*48),b=frac((v-.28*u)*46);
     n=(a*(1-a)+b*(1-b)-.336)*.52+.069*thread+.028*noise(u*31,v*33);
     pearl=7;gloss=.16
    }else if(mat===7){n=.087*thread+.04*noise(u*44,v*41);gloss=.21;pearl=8}
    else {n=.062*thread+.055*noise(u*37,v*42);gloss=.47}
   }else if(nap){
    // Tufts and short guard hairs. Slightly coarser at the silhouette.
    const f=noise(u*94,v*78),g=noise((u-.29*v)*162,(v+.18*u)*140);
    n=.105*f+.105*g+.063*noise(u*47,v*34)+.031*noise(u*24,v*13);
    gloss=.035;pearl=12;furry=true
   }else if(mat===8){
    const x=U,y=.952*V+.301*W,w=.952*W-.301*V;
    const a=Math.atan2(w,x),p=(sqrt(x*x+w*w)*.64-y*.74)*40;
    const s=frac(p+.035*Math.sin(a*59));
    const rib=frac(a*12+Math.floor(p)*.51+s*.38);
    n=(s*(1-s)-.168)*.87+(rib*(1-rib)-.168)*.73+noise(u*124,v*130)*.052;gloss=.21;pearl=4
   }else if(mat===10){
    const line=Math.sin(v*219+Math.sin(12*u)*1.7+Math.sin(u*4+v*32));
    n=line*.050+noise(u*19,v*156)*.054;gloss=.37
   }else if(mat===11){n=noise(u*12,v*132)*.044;gloss=.73;pearl=14}
   else if(mat===4||mat===5)metal=1;
   const lam=-.435*i-.645*k+.625*h;
   const rim=1-max(0,h),edge=rim*rim;
   const side=max(0,.83*i-.556*k),bounce=max(0,.2*i+.93*k);
   let sp=max(0,-.246*i-.362*k+.899*h);
   sp*=sp;sp*=sp;sp*=sp;const lobe=sp*sp;
   // Large key above the counter, warm travelling edge and reflected sky.

   let lum=.575+.506*max(0,lam)+.09*h-.116*k+.021*i +.033*max(0,-i);
   lum+=(.044*Z-.075*Y-.039*X)+n;
   let shine=gloss*(28*lobe+68*lobe*lobe*lobe)+pearl*sp;
   let warm=(10+36*side)*edge+19*bounce*bounce;
   let cool=side*side*(12+45*rim)+bounce*6;
   if(nap){
    warm+=rim*(22+56*side+33*max(0,lam))*(1+n*1.9);
    lum+=.006*max(0,-k);cool*=.58
   }else if(mat===11){
    shine+=max(0,1-abs(.23+i*.76+k*.66)*4)*23*h
   }else if(metal){
    const gold=mat===4;
    // Reflected skylight and horizon on polished metal.
    const horizon=k*.85+i*.19-.42*Y+.09*X;
    const stripe=max(0,1-abs(horizon+.18)*5),line=max(0,1-abs(horizon-.38)*12);
    lum=.78+.30*lam-.19*horizon-.246*max(0,1-abs(horizon-.13)*6)+.09*rim;
    shine+=stripe*stripe*79+line*52+side*side*36+edge*39;
    warm+=gold?19+max(0,-k)*24:3;
    cool*=gold?.25:1.25
   }else if(mat===9){
    const stripe=max(0,1-abs(k+i*.42+.12-.52*Y)*7);
    shine+=stripe*stripe*22+edge*34+125*lobe*lobe*lobe*lobe;
    cool+=stripe*13+max(0,-k)*20+max(0,i)*10;
    lum*=.88+.12*h
   }
   let shadow=1,contour=1;
   if(quality){
    let blocked=0;const len=reach*1.14;
    for(let j=0;j<12;j++){
     const d=b[at+oc[j]]-z;
     if(d>(j<4?1.67:len))blocked+=j<4?.051:.039
    }
    const shade=(b[at+d1]-z>.95*r2?.083:0)+(b[at+d2]-z>reach*.98?.071:0)+(b[at+d3]-z>reach*1.55?.042:0);
    shadow=1-min(.48,blocked+shade);
    const cliff=z-min(b[at-1],b[at+1],b[at-N],b[at+N]);
    if(cliff>S*.036)contour=nap?.9:.81;
   }
   shadow*=contour;
   const shadeR=.87*shadow+.13,shadeG=shadow,shadeB=.89*shadow+.11;
   if(nap||mat===2||mat===7)lum-=.084*max(0,lum-.68)*max(R,G,B)/255;
   const red=(R*lum+shine+warm+cool*.44+3.1)*shadeR;
   const green=(G*(.984*lum+.014)+shine*.965+warm*.76+cool*.91+1.5)*shadeG;
   const blue=(B*(.934*lum+.058)+shine*.925+warm*.47+cool+4.3)*shadeB;
   col[at]=0xff000000|(clip(blue)<<16)|(clip(green)<<8)|clip(red);
   if(nap)nz[at]=-1
  }
 }
 if(furry&&quality){
  // Extend the silhouette with individual tufts. This also keeps a real
  // alpha outline on the movable piece for picking.
  const length=N/160;
  for(let i=N*4;i<N*(N-4);i++){
   if(nz[i]!==-1||b[i]===-1e3)continue;
   const f=grain[i&65535],t=grain[(i*43)&65535];
   const step=Math.round((nx[i]*co+ny[i]*si+.45*f)*length)+N*Math.round((ny[i]*co-nx[i]*si+.42*t)*length);
   const j=i+step;
   if(step&&(!col[j]||b[j]<b[i]-S*.09)&&f>-.74)col[j]=((175+67*t)<<24)|(col[i]&0xffffff)
  }
 }
 return col
}

function raster(model,rx,ry,angle,N,occlude=true){
 const p=model.p,faces=model.i,colors=model.c;
 if(proj.length<p.length)proj=new Float32Array(p.length+2400);
 if(depth.length<N*N){depth=new Float32Array(N*N);rgba=new Uint32Array(N*N);nx=new Float32Array(N*N);ny=new Float32Array(N*N);nz=new Float32Array(N*N)}
 depth.fill(-1e3,0,N*N);rgba.fill(0,0,N*N);
 const axbuf=nx,aybuf=ny,azbuf=nz,q=proj,b=depth,col=rgba,m=Atelier.rotation(rx,ry,0),size=N/spread;
 // Keep the key light fixed in screen space even as the object spins.
 let co=cos(angle),si=sin(angle);
 for(let i=0;i<p.length;i+=6){
  const x=p[i],y=p[i+1],z=p[i+2],u=p[i+3],v=p[i+4],w=p[i+5];
  q[i]=N*.5-.5+size*(m[0]*x+m[1]*y+m[2]*z);q[i+1]=N*.5-.5+size*(m[3]*x+m[4]*y+m[5]*z);
  q[i+2]=size*(m[6]*x+m[7]*y+m[8]*z);
  const ax=m[0]*u+m[1]*v+m[2]*w,ay=m[3]*u+m[4]*v+m[5]*w;
  q[i+3]=co*ax-si*ay;q[i+4]=si*ax+co*ay;q[i+5]=m[6]*u+m[7]*v+m[8]*w
 }
 for(let fi=0,j=0;fi<faces.length;fi+=3,j++){
  const a=faces[fi]*6,c=faces[fi+1]*6,d=faces[fi+2]*6;
  const n1=q[a+5],n2=q[c+5],n3=q[d+5];if(n1<=0&&n2<=0&&n3<=0)continue;
  const x=q[a],y=q[a+1],x2=q[c],y2=q[c+1],x3=q[d],y3=q[d+1];
  let l=max(0,Math.ceil(min(x,x2,x3))),r=min(N-1,max(x,x2,x3)|0),t=max(0,Math.ceil(min(y,y2,y3))),end=min(N-1,max(y,y2,y3)|0);
  if(l>r||t>end)continue;
  let det=(x2-x)*(y3-y)-(x3-x)*(y2-y);if(abs(det)<1e-5)continue;
  let ux=(y3-y)/det,uy=(x-x3)/det,vx=(y-y2)/det,vy=(x2-x)/det;
  let uu=(l-x)*ux+(t-y)*uy,vv=(l-x)*vx+(t-y)*vy;
  const z=q[a+2],uz=q[c+2]-z,vz=q[d+2]-z,cn=colors[j]|(model.mat[j]<<24);
  const nx=q[a+3],ny=q[a+4],dx=q[c+3]-nx,ex=q[d+3]-nx,dy=q[c+4]-ny,ey=q[d+4]-ny;
  for(let py=t;py<=end;py++,uu+=uy,vv+=vy){
   let u=uu,v=vv,at=py*N+l;
   for(let px=l;px<=r;px++,u+=ux,v+=vx,at++){
    if(u<-.00002||v<-.00002||u+v>1.00002)continue;
    let zz=z+uz*u+vz*v;if(zz<=b[at])continue;
    let i=nx+dx*u+ex*v,k=ny+dy*u+ey*v,h=n1+(n2-n1)*u+(n3-n1)*v;
    if(h<-.07)continue;
    b[at]=zz;col[at]=cn;axbuf[at]=i;aybuf[at]=k;azbuf[at]=h
   }
  }
 }
 return shade(model,m,co,si,N,occlude)
}
function tile(id,x,y,a,side=184,detail=true,shadow=false,old=null){
 const reuse=old&&old.side===side;
 const canvas=reuse?old.canvas:document.createElement('canvas');
 if(!reuse)canvas.width=canvas.height=side;
 const ctx=canvas.getContext('2d'),im=reuse?old.im:ctx.createImageData(side,side);
 const pixels=raster(Atelier.get(id),x,y,a,side,detail);
 new Uint32Array(im.data.buffer).set(pixels.subarray(0,side*side));
 ctx.putImageData(im,0,0);
 if(shadow){
  const scale=side/184,co=cos(a),si=sin(a);
  if(detail){
  ctx.shadowColor='rgba(35,9,20,.53)';ctx.shadowBlur=scale*3.9;
  ctx.shadowOffsetX=(co*1.4+si*2.6)*scale;ctx.shadowOffsetY=(co*2.6-si*1.4)*scale;
  ctx.drawImage(canvas,0,0);
  }
  ctx.shadowColor=detail?'rgba(45,12,6,.48)':'rgba(39,16,18,.69)';ctx.shadowBlur=scale*(detail?7.3:5);
  ctx.shadowOffsetX=(co*5+si*10)*scale;ctx.shadowOffsetY=(co*10-si*5)*scale;
  ctx.drawImage(canvas,0,0)
 }
 return {canvas,side,mask:im.data,x,y,a,detail,im}
}
function contains(t,dx,dy,diameter){
 const n=t.side,k=n/(diameter*spread),x=Math.floor(n*.5+dx*k),y=Math.floor(n*.5+dy*k);
 return x>=0&&x<n&&y>=0&&y<n&&t.mask[(y*n+x)*4+3]>100
}
const batch=async(ids,progress)=>{
 let start=performance.now();
 for(let i=0;i<ids.length;i++){
   Atelier.get(ids[i]);if(performance.now()-start>16){progress?.((i+1)/ids.length);await new Promise(r=>setTimeout(r,0));start=performance.now()}
 }
};
return {tile,contains,batch,spread}
})();
