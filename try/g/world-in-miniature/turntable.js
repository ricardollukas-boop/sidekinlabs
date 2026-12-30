import * as T from './three.module.min.js';

// Small brushed-aluminium turntable only used in the car inspector.
export function turntable(){
 const stage=new T.Group(),n=768,h=n/2,full=Math.PI*2;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=n;
 const c=canvas.getContext('2d');c.translate(h,h);
 const ring=(r,w,col,a=0,b=full)=>{
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(0,0,r,a,b);c.stroke()
 };
 const g=c.createRadialGradient(0,0,8,0,0,h);
 g.addColorStop(0,'#405164');g.addColorStop(.73,'#354254');
 g.addColorStop(.94,'#253446');g.addColorStop(1,'#151d2b');
 c.fillStyle=g;c.fillRect(-h,-h,n,n);
 for(let i=0;i<760;i++){
  const a=i*1.61;
  ring(i*.5,.66,i%3?'#cbddef15':'#01152b24',a,a+2+(i%14)*.245)
 }
 for(const r of [312,342,374]){
  ring(r,3.5,'#101923');ring(r+2.6,1.2,'#6e8195')
 }
 for(let j=0;j<12;j++){
  const a=j*full/12;ring(363,3,'#768a9a',a+.02,a+full/12-.02);
  if(j%3===0)ring(363,5,'#efb934',a+.02,a+.21);
  ring(356,8,'#0a1324',a-.008,a+.008);ring(356,4,'#92a3ae',a-.005,a+.005)
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const face=new T.Mesh(new T.CircleGeometry(2.46,112),new T.MeshStandardMaterial({map:tex,roughness:.49,metalness:.35}));
 face.rotation.x=-Math.PI*.5;face.position.y=-.004;stage.add(face);
 const rim=new T.Mesh(new T.LatheGeometry([[2.26,-.192],[2.408,-.157],[2.432,-.129],[2.432,-.079],[2.47,-.068],[2.47,-.018],[2.45,-.004]].map(v=>new T.Vector2(...v)),112),
  new T.MeshStandardMaterial({color:0x45505d,roughness:.24,metalness:.82}));
 stage.add(rim);
 const led=new T.Mesh(new T.CylinderGeometry(2.434,2.434,.016,112,1,true),new T.MeshBasicMaterial({color:0xffbb26,toneMapped:false}));
 led.position.y=-.09;stage.add(led);
 return stage
}

// Bound the whole rotation with a stack of rings. Unlike a world bounding
// box, these limits do not zoom in and out as the user spins the model.
export function silhouette(model){
 const bins=new Map(),v=new T.Vector3();
 model.updateMatrixWorld(true);
 model.traverse(o=>{
  if(!o.isMesh||o.material.transparent)return;
  const a=o.geometry.attributes.position;
  for(let i=0;i<a.count;i++){
   v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);
   const k=Math.ceil(v.y*32);
   bins.set(k,Math.max(bins.get(k)||0,Math.hypot(v.x,v.z)))
  }
 });
 return [[0,2.47],[-.192,2.47],...Array.from(bins,([k,r])=>[k/32,r])]
}
export function inspectView(camera,rings,tilt,clearance){
 const co=Math.cos(tilt),si=Math.sin(tilt);
 const tan=Math.tan(camera.fov*Math.PI/360);
 const hi=1/(tan*.92),lo=1/(tan*clearance);
 const hScale=co*hi+si,lScale=-co*lo+si;
 let top=-Infinity,bottom=-Infinity,wide=0;
 const xScale=Math.hypot(1/(tan*camera.aspect*.922),co);
 for(const [y,r] of rings){
  top=Math.max(top,hScale*y+r*Math.abs(co-si*hi));
  bottom=Math.max(bottom,lScale*(y-.032)+r*(co+si*lo));
  wide=Math.max(wide,si*y+xScale*r)
 }
 const target=Math.max(.28,Math.min(.72,(top-bottom)/(hScale-lScale)));
 const dist=Math.max(7.12,10.65/camera.aspect,top-target*hScale,bottom-target*lScale,wide-target*si);
 const centre=Math.max(target,Math.min(.68,(bottom-dist)/lScale));
 camera.position.set(Math.sin(.554)*dist*co,si*dist+centre,Math.cos(.554)*dist*co);
 camera.lookAt(0,centre,0)
}
