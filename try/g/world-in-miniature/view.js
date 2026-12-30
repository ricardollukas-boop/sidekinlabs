import * as T from './three.module.min.js';
export function fmt(t){const d=Math.floor(t*10);return Math.floor(d/600)+':'+String(Math.floor(d/10)%60).padStart(2,'0')+'.'+(d%10)}
export function disposeTree(root){
 const objects=new Set();root.traverse(o=>{
 if(o.geometry)objects.add(o.geometry);
 if(o.isInstancedMesh)objects.add(o);
 if(o.shadow)objects.add(o.shadow);
 if(o.material)for(const m of [].concat(o.material)){objects.add(m); for(const k in m)if(m[k]?.isTexture)objects.add(m[k])}
 });
 objects.forEach(o=>o.dispose());root.clear()
}
export function initRenderer(){
const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.09;
function canvasTexture(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),8);return t}
const reflection=canvasTexture(1024,512,(c,w,h)=>{let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#d4dde8');g.addColorStop(.39,'#8d9ca7');g.addColorStop(.50,'#b8bcc0');g.addColorStop(.65,'#565047');g.addColorStop(1,'#393530');c.fillStyle=g;c.fillRect(0,0,w,h);let r=c.createRadialGradient(250,180,12,250,180,170);r.addColorStop(0,'rgba(255,250,233,1)');r.addColorStop(.45,'rgba(230,234,227,.85)');r.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=r;c.fillRect(50,0,400,350);c.fillStyle='#f7f6eb';c.fillRect(180,110,130,114);c.fillStyle='#f2e2c2';c.fillRect(705,95,70,140)});reflection.mapping=T.EquirectangularReflectionMapping;const pmrem=new T.PMREMGenerator(renderer);const target=pmrem.fromEquirectangular(reflection);pmrem.dispose();reflection.dispose();
return {renderer,env:target.texture};
}
