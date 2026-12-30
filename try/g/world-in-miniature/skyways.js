import {deck,guards} from './heights.js';
import {jumpArt} from './jumpArt.js';
// The load-bearing spans share their height profile with the suspension.
// Two launch ramps lead up to a long return viaduct above the chair.
export function skyways(e){
 const {T,V,config,mat,box,mesh,cyl,sample,LEN,scene,canvasTexture}=e,v=config.variant;
 const cream=mat(0xffedc9,.65),ink=mat(0x233144,.52,.13),alloy=mat(0xa7b5c3,.36,.65);
 const red=mat(0xc34231,.51);
 const wood=mat(0x824526,.58),steel=mat(0x516073,.43,.4);
 const lens=new T.MeshStandardMaterial({color:0xffe2a1,emissive:0xff942f,emissiveIntensity:.62,roughness:.22});
 const axis=V(0,1,0),direction=V();
 function link(a,b,r,m,n=7){
  direction.subVectors(b,a);
  const o=cyl(r,r,direction.length(),m,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,scene,n);
  o.quaternion.setFromUnitVectors(axis,direction.normalize());return o
 }
 function print(n){
  const map=canvasTexture(384,768,(c,w,h)=>{
   const alloy=v===2;
   const base=alloy?'#647383':v===0?'#a56337':'#d8a75d';
   c.fillStyle=base;c.fillRect(0,0,w,h);
   if(alloy){
    for(let i=0;i<12;i++)for(let j=0;j<21;j++){
     c.save();c.translate(i*34,j*38);c.rotate((i+j)%2?.7:-.7);
     c.fillStyle='#333d51';c.fillRect(-3,-13,6,27);c.fillStyle='#9daab4';c.fillRect(-3,-13,3,25);c.restore()
    }
   }else{
    const grain=49;
    for(let j=0;j<265;j++){
     const x=192+194*Math.sin(j*3.509);c.beginPath();c.lineWidth=(j%7)*.42;
     c.strokeStyle=j%3?'#5e2b0c17':'#fffcca1e';c.moveTo(x,0);
     c.bezierCurveTo(x+Math.sin(j)*9,h*.15,x+Math.sin(j*1.3)*6,h*.82,x,h);c.stroke()
    }
    for(let y=0;y<h;y+=grain){
     c.fillStyle='#35190d32';c.fillRect(0,y,w,5);
     c.fillStyle='#ffedc953';c.fillRect(0,y+4,w,2)
    }
   }
   for(let s of [0,1]){
    c.fillStyle='#2c222257';c.fillRect(s?w-29:0,0,29,h);
    c.fillStyle='#f8e1a9';c.fillRect(s?w-35:30,0,5,h);
    for(let j=0;j<16;j++){
     c.fillStyle=j%2?'#fcce52':'#293643';c.fillRect(s?w-20:4,48*j,16,48)
    }
   }
   for(let j=0;j<2;j++){
    const x=192,y=188+390*j;
    c.save();c.translate(x,y);c.scale(.84,.88);
    for(let i=0;i<2;i++){
     c.fillStyle=i?'#fff1ca':'#334359';
     c.beginPath();c.moveTo(-91,36);c.lineTo(0,-20);c.lineTo(91,36);c.lineTo(91,9);c.lineTo(0,-48);c.lineTo(-91,9);c.closePath();c.fill();c.translate(0,42)
    }
    c.restore()
   }
  });
  map.wrapT=T.RepeatWrapping;map.repeat.y=n;
  return new T.MeshStandardMaterial({map,roughness:.63,bumpMap:map,bumpScale:.043,side:T.DoubleSide})
 }
 // Low, flexible toy rails follow the outside of fast bends.
 for(const [lo,hi,side] of guards[v]){
  const n=Math.ceil((hi-lo)*LEN/.6);
  const post=i=>{
   const q=sample((lo+(hi-lo)*i/n)*LEN);
   const d=5.66*side;return V(q.x+q.rx*d,deck(q.x,q.z),q.z+q.rz*d)
  };
  for(let i=0;i<n;i++){
   const a=post(i),b=post(i+1),l=a.distanceTo(b),x=(a.x+b.x)/2,z=(a.z+b.z)/2;
   const yaw=Math.atan2(b.x-a.x,b.z-a.z);
   box(.35,.76,l+.056,Math.floor(i/5)%2?red:cream,x,a.y+.38,z,scene,false).rotation.y=yaw;
   box(.42,.14,l+.081,ink,x,a.y+.81,z,scene,false).rotation.y=yaw;
   if(i%10===0)cyl(.11,.145,.13,lens,a.x,a.y+.94,a.z,scene,7)
  }
 }
 jumpArt(e);
 {
  const a=-52,b=67,z=-39,len=b-a,base=v===2?steel:wood;
  const intervals=Math.ceil(len*2),Y=x=>deck(x,z);
  function skin(lo,hi,offset,rise,material){
   const xyz=[],uv=[],ids=[];
   for(let i=0;i<=intervals;i++){
    const t=i/intervals,x=a+len*t,y=Y(x);
    xyz.push(x,y+offset,z+lo,x,y+rise,z+hi);
    uv.push(0,1-t,1,1-t);
    if(i<intervals){const q=i*2;ids.push(q,q+1,q+2,q+1,q+3,q+2)}
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setIndex(ids);g.computeVertexNormals();
   const m=material.clone();m.side=T.DoubleSide;
   mesh(g,m,0,0,0,scene,false)
  }
  skin(-5.23,5.23,.018,.018,base);
  skin(-3.59,3.59,.078,.078,print(8));
  for(const side of [-1,1]){
   const r=side*5.22;
   skin(r,r,-1.27,.02,base);
   skin(side*4.54,side*5.22,.042,.042,base);
   const n=Math.round(len/4.7),rail=alloy;
   let last;
   for(let i=0;i<=n;i++){
    const x=a+len*i/n,y=Y(x),q=z+4.98*side;
    const post=V(x,y+.87,q);
    cyl(.155,.226,.92,i%3?rail:ink,x,y+.47,q,scene,8);
    cyl(.182,.182,.14,i%3?cream:lens,x,y+.992,q,scene,8);
    if(last)link(last,post,.101,rail);
    last=post
   }
   // A triangulated frame below the long return span. Only its lights
   // and thin guard rails are above wheel height.
   let old=null;
   for(let i=0;i<=16;i++){
    const x=a+len*i/16,q=z+4.62*side;
    const node=V(x,Y(x)-(i%2?5.4:1),q);
    if(old)link(old,node,.28,base);
    if(i%2===0&&i<16){
     const next=x+len/8;link(node,V(next,Y(next)-1,q),.25,ink)
    }
    if(i===3||i===13){
     const h=node.y+32;
     box(1.26,h,1.46,base,x,-32+h*.5,q);box(3.25,1.05,2.91,ink,x,-31.47,q);
     link(node,V(x,-26,z-4.62*side),.24,rail)
    }
    old=node
   }
  }
  skin(-5.21,5.21,-1.26,-1.26,base)
 }
}
