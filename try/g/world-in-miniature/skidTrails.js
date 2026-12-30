// UVs run in metres along each rear tire. Only the mask changes between
// compounds. Tire marks share the current particle atlas and ink draw call.
import {Color,Vector3} from './three.module.min.js';

const unit=x=>Math.min(1,Math.max(0,x));
const rubber=new Color(0x100d11),dirt=new Color(0x482915),rain=new Color(0x163d53),mud=new Color(0x321f12);
const life=[4.9,5.2,1.62,3.7],shade=[rubber,dirt,rain,mud];
const periods=[.78,.86,.87,1.08,.87];
const seam=(phase,width)=>unit((Math.abs(phase-Math.round(phase))-width)*28);
const channel=(x,at,width)=>unit((Math.abs(x-at)-width)*23);

// Write into rows 0,4,5,6,7. Rows 1–3 are the existing smoke, light and jet masks.
export function printMasks(bytes,n){
 let seed=19451;
 const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const u=(i+.5)/n,y=(j+.5)*2/n-1,x=Math.abs(y);
  const edge=unit((.99-x)*5.2);
  const grit=edge*(.74+.22*random()+.04*Math.sin(40*y+3*Math.cos(6.283*u)));
  const index=(j*n+i)*4+3,offset=n*n*4;
  const spine=.32+.68*channel(x,.34,.056);
  const stock=spine*(.71+.29*seam(u*3+x*.64,.11));
  const slick=.91+.09*Math.cos(y*31+.9*Math.sin(6.283*u));
  const drain=(.22+.78*channel(x,.51,.065))*(.63+.37*channel(x,0,.036))*(.25+.75*seam(u*3+x*.89,.146));
  const blocks=(.33+.67*channel(x,.49,.063))*(.19+.81*seam(u*4+(x>.49?.4:0)+(y<0?.53:0)+x*.23,.125));
  const allRoad=spine*(.4+.6*seam(3*u+(y<0?.47:0)+x*.5,.115));
  bytes[index]=255*grit*stock;
  bytes[index+4*offset]=255*grit*slick;
  bytes[index+5*offset]=255*grit*drain;
  bytes[index+6*offset]=255*grit*blocks;
  bytes[index+7*offset]=255*grit*allRoad
 }
}

export function skidTrails({ink,player,trackKey,track,route,elevation,LEN,W=9,style=0,isRival=false,capacity}){
 const marks=Array.from({length:capacity},()=>({
  edges:[new Vector3(),new Vector3(),new Vector3(),new Vector3()],
  born:0,power:0,linked:false,kind:0,u:0,v:0
 }));
 const garden=trackKey==='garden';
 const wheel=player.wheels.find(w=>!w.front);
 const casing=wheel?.wheel?.children[0]?.geometry;
 if(casing&&!casing.boundingBox)casing.computeBoundingBox();
 const half=casing?.boundingBox?.max.x||.194;
 const w=half*.96,spacing=isRival?.56:.234,period=periods[style]||periods[0];
 const row=style>=1&&style<=4?3+style:0;
 let head=0,count=0,active=false;
 function reset(){head=count=0;active=false}
 function stop(){active=false}

 // A flat ribbon would float above steps, bridge entrances, gaps or ramps.
 // Leave these unprinted, and break the strip across each discontinuity.
 function printable(a,b,groundY){
  if(player.sprint||player.flight||player.onSteps||player.inCut)return false;
  if(route?.house&&Math.abs(player.g.position.x)<16.4)return false;
  const s=player.lastS;
  if(track&&LEN){
   const n=track[Math.round(s*track.length/LEN)%track.length];
   if(!n)return false;
   const edge=W*.5-w;
   if(Math.abs((a.x-n.x)*n.rx+(a.z-n.z)*n.rz)>edge||
      Math.abs((b.x-n.x)*n.rx+(b.z-n.z)*n.rz)>edge)return false
  }
  if(elevation&&(Math.abs(elevation(s-2.35)-groundY)>.035||Math.abs(elevation(s+2.35)-groundY)>.035))return false;
  return true
 }
 function mark(time,a,b,side,groundY,power,wet){
  if(!printable(a,b,groundY)){stop();return}
  const last=marks[(head+capacity-1)%capacity],p=last.edges;
  const kind=(garden?1:0)+(wet?2:0);
  let l=0,r=0;
  if(active){
   l=Math.hypot(a.x-(p[0].x+p[1].x)*.5,a.z-(p[0].z+p[1].z)*.5);
   r=Math.hypot(b.x-(p[2].x+p[3].x)*.5,b.z-(p[2].z+p[3].z)*.5);
   if(Math.max(l,r)<spacing)return;
   if(Math.max(l,r)>2.65||Math.abs(groundY+.088-p[0].y)>.055||kind!==last.kind)stop()
  }
  const m=marks[head];
  for(let i=0;i<4;i++){
   m.edges[i].copy(i<2?a:b).addScaledVector(side,i%2?w:-w);
   m.edges[i].y=groundY+.088
  }
  m.kind=kind;m.born=time;m.linked=active;
  m.power=power*(isRival?.28:wet?.48:garden?.61:.54)*(active?1:.24);
  m.u=active?last.u%1+l/period:0;m.v=active?last.v%1+r/period:0;
  head=(head+1)%capacity;count=Math.min(count+1,capacity);active=true
 }
 function draw(time){
  let prev=null,alpha=0;
  for(let j=count;j>0;j--){
   const m=marks[(head-j+capacity)%capacity],age=(time-m.born)/(isRival?1.16:life[m.kind]);
   if(age>=1){
    if(j===count)count--;
    prev=null;continue
   }
   const fade=unit((1-age)/.51),strength=m.power*fade*fade*(3-2*fade);
   if(prev&&m.linked){
    const a=prev.edges,b=m.edges,tint=shade[m.kind];
    ink.print(a[0],a[1],b[0],b[1],row,tint,alpha,strength,prev.u%1,m.u);
    ink.print(a[2],a[3],b[2],b[3],row,tint,alpha,strength,prev.v%1,m.v)
   }
   alpha=strength;prev=m
  }
 }
 return {reset,stop,mark,draw,get count(){return count}}
}
