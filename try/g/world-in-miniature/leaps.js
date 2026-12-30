import {deck} from './heights.js';
const unit=x=>Math.min(1,Math.max(0,x));
const mix=(a,b,t)=>a+(b-a)*t;
export function jumpSpecs(config){
 const i=config.variant;
 return [
  {id:0,x:-52,end:-22,z:28,from:2.2,to:-11,kmh:[60,64,68][i]},
  {id:1,x:43,end:67,z:config.exit,from:7.5,to:13,kmh:[65,69,72][i]}
 ]
}
export function gap(x,z){return z> -25&&((x> -52&&x< -22)||(x>43&&x<67))}
// Inside the gap this is only the datum used for the map and camera.
// The vehicle follows its own trajectory until both axles are back on track.
export function profile(x,z){
 if(z< -25)return deck(x,z);
 if(x< -52)return z>15?2.2*unit((x+63)/11)**2:0;
 if(x< -22)return mix(2.2,-11,(x+52)/30);
 if(x<=22)return -11;
 if(x<=43){
  const u=x-22;
  return -11+18.5*(u<3?u*u/6:u-1.5)/19.5
 }
 return mix(7.5,13,unit((x-43)/24))
}
// The floor lane bends back on itself. Height is a function of horizontal
// distance, so the car and the slats agree exactly up to the final hinge.
export function recoveryRoads(config){
 return jumpSpecs(config).map(j=>{
  const x0=j.id?48:-44,x1=j.id?60:-30,r=(x1-x0)/2;
  const z0=j.z,bottom=j.id?-23.5:-6,R=j.end-x1;
  const a=z0-bottom,b=a+Math.PI*r,c=b+z0-R-bottom,L=c+R*Math.PI/2;
  const pad=5,blend=6,scale=(j.to+32)/(L-pad-blend);
  function rise(s){
   const d=Math.max(0,s-pad),back=Math.max(0,L-s);
   if(d<blend)return -32+scale*d*d/(2*blend);
   if(back<blend)return j.to-scale*back*back/(2*blend);
   return -32+scale*(d-blend*.5)
  }
  function get(s){
   s=unit(s/L)*L;
   let x=x0,z=z0-s,dx=0,dz=-1;
   if(s>=c){
    const v=(s-c)/R;dx=Math.sin(v);dz=Math.cos(v);
    x=j.end-R*dz;z=z0-R+R*dx
   }else if(s>=b){
    x=x1;z=bottom+s-b;dz=1
   }else if(s>=a){
    const v=(s-a)/r;dx=Math.sin(v);dz=-Math.cos(v);
    x=x0+r+r*dz;z=bottom-r*dx
   }
   return {x,z,dx,dz,y:rise(s),s}
  }
  return {length:L,get,jump:j}
 })
}
