/* Small mesh builder for the 3D objects. +x right, +y down, +z toward the customer. */
const Atelier=(()=>{
const {sin,cos,sqrt,max,min,PI,abs}=Math,TAU=2*PI;
const mult=(a,b)=>{
 const t=[];
 for(let j=0;j<9;j+=3)for(let i=0;i<3;i++)t.push(a[j]*b[i]+a[j+1]*b[i+3]+a[j+2]*b[i+6]);
 return t
};
function rotation(x,y,z){
 const a=cos(x),b=sin(x),c=cos(y),d=sin(y),e=cos(z),f=sin(z);
 return [c*e,d*b*e-a*f,d*a*e+b*f,c*f,d*b*f+a*e,d*a*f-b*e,-d,c*b,c*a]
}
const dot=(m,j,x,y,z)=>m[j]*x+m[j+1]*y+m[j+2]*z;
const norm=(x,y,z)=>{const k=1/(sqrt(x*x+y*y+z*z)||1);return[x*k,y*k,z*k]};
const asHex=c=>{let h=String(c).replace('#','');if(h.length===3)h=h.replace(/./g,ch=>ch+ch);return parseInt(h,16)};
function build(id){
 let M=rotation(0,0,0),X=0,Y=0,Z=0;
 const pts=[],idx=[],paints=[],materials=[];
 const finish={enamel:1,cloth:2,leather:3,gold:4,steel:5,fur:6,felt:7,straw:8,glass:9,wood:10,satin:11};
 let current=1;
 function mat(name,fn){
  const old=current;current=finish[name]||0;fn();current=old
 }
 function local(x,y,z,m,fn){
  const sm=M,sx=X,sy=Y,sz=Z;
  X+=dot(M,0,x,y,z);Y+=dot(M,3,x,y,z);Z+=dot(M,6,x,y,z);
  M=mult(M,m);fn();M=sm;X=sx;Y=sy;Z=sz
 }
 function group(x,y,z,a,b,c,fn){local(x,y,z,rotation(a,b,c),fn)}
 function point(x,y,z,u,v,w){
  const n=pts.length/6;
  pts.push(X+dot(M,0,x,y,z),Y+dot(M,3,x,y,z),Z+dot(M,6,x,y,z),dot(M,0,u,v,w),dot(M,3,u,v,w),dot(M,6,u,v,w));
  return n
 }
 function tri(a,b,c,color){idx.push(a,b,c);paints.push(color);materials.push(current)}
 function quad(a,b,c,d,color){tri(a,b,c,color);tri(c,d,a,color)}
 function grid(w,h,cc,element){
  const t=asHex(cc),q=pts.length/6;
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
   element(i,j);
   if(i&&j){let l=q+j*(w+1)+i;quad(l-w-2,l-w-1,l,l-1,t)}
  }
 }
 function box(x,y,z,w,h,d,r,c){
  const half=[w/2,h/2,d/2],v=min(max(0,r),...half)*.9999;
  const dims=half.map(l=>l-v),s=max(w,h,d);
  const count=v<.003?1:v<s*.09?3:v<s*.27?5:7;
  const range=half.map(l=>{
   if(count===1)return [-l,l];
   let a=[];for(let i=0;i<count>>1;i++)a.push(-l+i*v/((count>>1)-1||1));
   if(count===3)a[0]=-l;
   if(count===3)return [-l,-l+v,l-v,l];
   if(count===5)return [-l,-l+v*.54,-l+v,l-v,l-v*.54,l];
   return [-l,-l+v*.36,-l+v*.72,-l+v,l-v,l-v*.72,l-v*.36,l]
  });
  for(let a=0;a<3;a++)for(let sign of [-1,1]){
   const b=(a+1)%3,e=(a+2)%3;
   grid(count,count,c,(i,j)=>{
    const p=[0,0,0];p[a]=sign*half[a];p[b]=range[b][i];p[e]=range[e][j];
    let n=[0,0,0];
    if(count===1)n[a]=sign;
    else{
     const closest=p.map((val,k)=>max(-dims[k],min(dims[k],val)));
     n=norm(p[0]-closest[0],p[1]-closest[1],p[2]-closest[2]);
     for(let k=0;k<3;k++)p[k]=closest[k]+v*n[k]
    }
    point(x+p[0],y+p[1],z+p[2],n[0],n[1],n[2])
   })
  }
 }
 function ball(x,y,z,u,v,w,c){
  const big=max(u,v,w),n=big>.45?20:big>.18?14:big>.075?10:8;
  grid(n,n/2+1,c,(i,j)=>{
   let t=j*PI/(n/2+1),a=i*TAU/n,dx=cos(a)*sin(t),dy=sin(a)*sin(t),dz=cos(t);
   point(x+dx*u,y+dy*v,z+dz*w,...norm(dx/(u||.001),dy/(v||.001),dz/(w||.001)))
  })
 }
 function disk(x,y,z,r,d,c){
  const n=r>.42?24:r>.19?18:r>.09?12:9;
  let f=min(.035,r*.14,d*.26),side=[[r-f,-d/2,0,-1],[r,-d/2+f,1,0],[r,d/2-f,1,0],[r-f,d/2,0,1]];
  if(f<.005)side=[[r,-d/2,1,0],[r,d/2,1,0]];
  grid(n,side.length-1,c,(i,j)=>{
   let [rr,h,a,b]=side[j],co=cos(TAU*i/n),si=sin(TAU*i/n);
   point(x+rr*co,y+rr*si,z+h,a*co,a*si,b)
  });
  for(let sign of [-1,1]){
   const zt=z+sign*d/2,k=point(x,y,zt,0,0,sign),t=asHex(c),r1=side[0][0];
   for(let i=0;i<=n;i++){point(x+r1*cos(i*TAU/n),y+r1*sin(i*TAU/n),zt,0,0,sign);if(i)tri(k,k+i,k+i+1,t)}
  }
 }
 function rod(x,y,z,a,b,c,r,color){
  const dx=a-x,dy=b-y,dz=c-z,l=Math.hypot(dx,dy,dz);
  if(l<.00001)return;
  const u=dx/l,v=dy/l,w=dz/l;
  let [i,j,k]=abs(w)>.95?norm(w,0,-u):norm(v,-u,0);
  local((x+a)*.5,(y+b)*.5,(z+c)*.5,[i,v*k-w*j,u,j,w*i-u*k,v,k,u*j-v*i,w],()=>disk(0,0,0,r,l,color))
 }
 function tube(path,r,c){
  for(let i=0;i<path.length;i++){
   if(i)rod(...path[i-1],...path[i],r,c);
   ball(...path[i],r,r,r,c)
  }
 }
 function ring(x,y,z,rx,ry,r,c){
  const n=max(rx,ry)>.34?24:16;
  grid(n,8,c,(i,j)=>{
   let x1=cos(TAU*i/n),y1=sin(TAU*i/n),a=cos(TAU*j/8),b=sin(TAU*j/8);
   point(x+(rx+r*a)*x1,y+(ry+r*a)*y1,z+r*b,a*x1,a*y1,b)
  })
 }
 function poly(points,z,d,c){
  const points2=points.filter(([x,y],i)=>Math.hypot(x-points[(i+1)%points.length][0],y-points[(i+1)%points.length][1])>.00001);
  let t=asHex(c),len=points2.length;
  if(len<3)return;
  const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  if(points2.reduce((s,p,i)=>s+cross([0,0],p,points2[(i+1)%len]),0)<0)points2.reverse();
  const ids=points2.map((p,i)=>i);
  const k=pts.length/6;
  for(let s of [1,-1])for(let p of points2)point(...p,z+s*d/2,0,0,s);
  for(let i=0;i<len;i++){
   const p=points2[i],q=points2[(i+1)%len],n=norm(q[1]-p[1],p[0]-q[0],0);
   quad(point(...p,z+d/2,...n),point(...q,z+d/2,...n),point(...q,z-d/2,...n),point(...p,z-d/2,...n),t)
  }
  while(ids.length>=3){
   let n=ids.length,ok=false;
   for(let j=0;j<n;j++){
    const a=ids[(j+n-1)%n],b=ids[j],c=ids[(j+1)%n],p=points2[a],q=points2[b],r=points2[c];
    if(cross(p,q,r)<=.000001)continue;
    if(ids.some(i=>i!==a&&i!==b&&i!==c&&cross(p,q,points2[i])>=0&&cross(q,r,points2[i])>=0&&cross(r,p,points2[i])>=0))continue;
    tri(k+a,k+b,k+c,t);tri(k+len+a,k+len+b,k+len+c,t);
    ids.splice(j,1);ok=true;break
   }
   if(!ok)break
  }
 }
 // A low-poly swept cord. Adjacent rings share vertices and normals.
 function cord(path,r,c,segments=6){
  if(path.length<2)return;
  const count=path.length;
  let t=[0,0,1],col=asHex(c),closed=Math.hypot(...path[0].map((x,i)=>x-path[count-1][i]))<1e-6;
  for(let j=0;j<count;j++){
   const a=path[j?j-1:(closed?count-2:0)],b=path[j+1<count?j+1:(closed?1:j)],p=path[j];
   let [u,v,w]=norm(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
   let d=t[0]*u+t[1]*v+t[2]*w;
   if(abs(d)>.999){t=abs(u)<.8?[1,0,0]:[0,1,0];d=t[0]*u+t[1]*v}
   t=norm(t[0]-d*u,t[1]-d*v,t[2]-d*w);
   const l=v*t[2]-w*t[1],m=w*t[0]-u*t[2],n=u*t[1]-v*t[0];
   for(let i=0;i<segments;i++){
    const cs=cos(TAU*i/segments),sn=sin(TAU*i/segments);
    const x=t[0]*cs+l*sn,y=t[1]*cs+m*sn,z=t[2]*cs+n*sn;
    const k=point(p[0]+x*r,p[1]+y*r,p[2]+z*r,x,y,z);
    if(j){const prev=i?k-1:k+segments-1;quad(prev-segments,k-segments,k,prev,col)}
   }
  }
 }
 function stitch(path,r,c,step=.085){
  let offset=0;
  for(let j=1;j<path.length;j++){
   const a=path[j-1],b=path[j],x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],d=Math.hypot(x,y,z);
   if(d<.0001)continue;
   const at=t=>[a[0]+x*t/d,a[1]+y*t/d,a[2]+z*t/d];
   for(;offset<d;offset+=step)cord([at(offset),at(min(d,offset+step*.52))],r,c,5);
   offset-=d
  }
 }
 const kit={box,ball,rod,tube,ring,disk,poly,group,mat,cord,stitch};
 for(let f of [modelBodas,modelBags,modelPlush,modelToys,modelTech,modelWear]){
  f(id,kit);if(pts.length)break
 }
 if(!pts.length)throw Error('Modelo ausente '+id);
 let lo=[1e5,1e5,1e5],hi=[-1e5,-1e5,-1e5];
 for(let i=0;i<pts.length;i+=6)for(let j=0;j<3;j++){lo[j]=min(lo[j],pts[i+j]);hi[j]=max(hi[j],pts[i+j])}
 const q=1/max(hi[0]-lo[0],hi[1]-lo[1],(hi[2]-lo[2])*.85);
 for(let i=0;i<pts.length;i+=6)for(let j=0;j<3;j++)pts[i+j]=(pts[i+j]-(lo[j]+hi[j])/2)*q;
 return {id,mat:new Uint8Array(materials),p:new Float32Array(pts),i:new Uint32Array(idx),c:new Uint32Array(paints),thickness:q*(hi[2]-lo[2])}
}
const bank=new Map();
function get(id){if(!bank.has(id))bank.set(id,build(id));return bank.get(id)}
return {get,rotation};
})();
