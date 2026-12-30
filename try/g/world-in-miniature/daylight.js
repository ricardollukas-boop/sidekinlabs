// Light from the windows is fixed in the room, so the stripes of sun travel
// across the paint as a car passes through them. The same texture holds the
// soft contact shadows at floor level, independent of the viewing angle.
const unit=t=>Math.min(1,Math.max(0,t));
const fade=t=>{t=unit(t);return t*t*(3-2*t)};
function exposure(T,room,variant,extended){
 const house=room==='house',tall=room==='heights';
 const span=extended?256:house?232:tall?308:144,depth=house||tall?156:116;
 const w=extended?896:tall||house?768:512,h=384,dx=w/span,dz=h/depth;
 const data=new Uint8Array(4*w*h);
 const outdoor=room==='garden',garage=room==='garage';
 const windows={
  desk:[[-16,-9,43,50,.32],[30,20,22,42,.32]],
  kitchen:[[-24,16,37,46,-.42],[22,-14,36,36,-.42]],
  garage:[[-30,4,20,57,.31],[16,-4,27,62,.31]],
  bedroom:[[11,-16,52,39,.54],[-25,20,29,32,.54]],
  living:[[26,10,42,47,-.31],[-23,-8,41,53,-.31]],
  bathroom:[[-17,8,48,51,.24],[32,-14,26,42,.24]],
  house:[[-58,-12,53,59,-.33],[-42,30,39,23,-.33],[50,7,58,63,-.33],[70,-33,30,22,-.33]],
  heights:[[-98,21,66,55,.2],[-47,-35,48,30,.2],[0,2,50,53,.2],[49,-30,40,41,.2],[94,18,54,60,.2]]
 };
 if(extended&&windows[room]){
  const [left,right]=windows[room];
  windows[room].push([61,-14,30,48,left[4]],[97,14,28,57,right[4]])
 }
 // A cool skylight, a golden afternoon and the last light of the day.
 const panes=(windows[room]||[]).map(([x,z,a,b,r],i)=>{
  const angle=r+[0,.26,-.23][variant];
  return {x:x+[0,4,-4][variant],z:z+[0,-6,7][variant],a:a*.5,b:b*.5,
   c:Math.cos(angle),s:Math.sin(angle),m:i%2?.96:1}
 });
 for(let iy=0;iy<h;iy++){
  const z=(iy+.5-h*.5)/dz;
  for(let ix=0;ix<w;ix++){
   const x=(ix+.5-w*.5)/dx;
   let l=0;
   if(outdoor){
    // Overlapping tree crowns break up the afternoon sun on the soil.
    const s=x*.24+.19*z+variant*2,t=z*.31-x*.15;
    const canopy=Math.sin(s*.5+Math.sin(t*.34))+.63*Math.sin(.59*t+.44*s)+.48*Math.cos(t*.5);
    const leaves=.19*Math.sin(3.4*s+Math.cos(t))+.135*Math.sin(s*2.9-5*t)+.09*Math.cos(6*s+t);
    l=.08+.92*fade(.83+.54*canopy+leaves)
   }else{
    for(let k=0;k<panes.length;k++){
     const p=panes[k],u=(x-p.x)*p.c+(z-p.z)*p.s,v=(z-p.z)*p.c-(x-p.x)*p.s;
     const border=Math.min(p.a-Math.abs(u),p.b-Math.abs(v));
     if(border< -10)continue;
     const glow=fade((border+10)/15);
     const sun=fade((border+1.76)/3.52);
     const upright=garage?1:.32+.68*fade((Math.abs(u+p.a*.13)-.23)/1.42);
     const bar=garage?.21+.79*fade((Math.abs(((v+81)%9)-4.5)-.2)/1.5):.4+.6*fade((Math.abs(v-p.b*.17)-.26)/1.36);
     l=Math.max(l,(.19*glow+.81*sun*bar*upright)*p.m)
    }
   }
   const idx=4*(iy*w+ix);
   data[idx]=Math.round(l*255);data[idx+3]=255
  }
 }
 // Rasterize each footprint only within its own small projected bounds.
 // Keep its height separately for stair landings and furniture tops.
 function foot(x,z,floor,a,b,angle,strength,oval){
  const co=Math.cos(angle),si=Math.sin(angle);
  const r=Math.min(2.5,.43+Math.min(a,b)*.42),soft=1/r;
  const wx=Math.abs(co)*a+Math.abs(si)*b+r,wz=Math.abs(si)*a+Math.abs(co)*b+r;
  const x0=Math.max(0,Math.floor((x-wx)*dx+w*.5)),x1=Math.min(w,Math.ceil((x+wx)*dx+w*.5));
  const z0=Math.max(0,Math.floor((z-wz)*dz+h*.5)),z1=Math.min(h,Math.ceil((z+wz)*dz+h*.5));
  for(let j=z0;j<z1;j++){
   const v=(j+.5-h*.5)/dz-z;
   for(let i=x0;i<x1;i++){
    const u=(i+.5-w*.5)/dx-x,tx=u*co+v*si,tz=v*co-u*si;
    const d=oval?(Math.sqrt(tx*tx/(a*a)+tz*tz/(b*b))-1)*Math.min(a,b):Math.max(Math.abs(tx)-a,Math.abs(tz)-b);
    const alpha=255*strength*fade(1-(d*soft+.15)),idx=4*(j*w+i);
    if(alpha>data[idx+1]){data[idx+1]=alpha;data[idx+2]=Math.round(alpha*unit((floor+36)/56))}
   }
  }
 }
 const texture=new T.DataTexture(data,w,h,T.RGBAFormat);
 texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipMapLinearFilter;
 texture.generateMipmaps=true;texture.needsUpdate=true;
 return {foot,texture,scale:new T.Vector2(1/span,1/depth)}
}

// Use the unmerged, local object bounds for footprint shape and orientation.
// Walls, shelf backs and the slabs themselves do not eclipse entire rooms.
export function bakeDaylight({T,scene,sun,trackKey,variant,extended,baseY,staticMeshes,occluders}){
 const {foot,texture,scale}=exposure(T,trackKey,variant,extended);
 const centre=new T.Vector3(),size=new T.Vector3(),axes=new T.Vector3();
 function stamp(object){
  if(!object.isMesh||object.isInstancedMesh)return;
  const g=object.geometry,m=object.material;
  if(!g?.attributes.position||m?.transparent||!m?.isMeshStandardMaterial
    ||g.type==='PlaneGeometry'||g.type==='BufferGeometry'||g.attributes.position.count>2800)return;
  if(!g.boundingBox)g.computeBoundingBox();
  g.boundingBox.getCenter(centre).applyMatrix4(object.matrixWorld);
  axes.setFromMatrixScale(object.matrixWorld);
  g.boundingBox.getSize(size).multiply(axes);
  const {x,y,z}=centre,ground=baseY(x,z);
  if(Math.max(size.x,size.z,size.y)>43||y+size.y*.5<ground+.105||size.lengthSq()<.12)return;
  const e=object.matrixWorld.elements;
  if(size.y>.155&&size.x*size.z>.13)object.castShadow=true;
  const low=y-size.y*.5-ground;
  if(Math.abs(e[5])<.985*axes.y||low>1.9||low< -1.4||size.x<.23||size.z<.23||size.y<.14)return;
  const strength=unit(.5+size.y*.18)*unit(1-low*.39);
  const oval=g.type==='CylinderGeometry'||g.type==='SphereGeometry'||g.type==='LatheGeometry';
  foot(x,z,ground,size.x*.5,size.z*.5,Math.atan2(e[2],e[0]),strength,oval)
 }
 for(const m of staticMeshes)stamp(m);
 for(const o of occluders)o.traverse(stamp);
 const axis=new T.Vector2((sun.position.x-sun.target.position.x)/sun.position.y,sun.position.z/sun.position.y);
 const shade=trackKey==='garden'?.38:trackKey==='garage'?.58:.49;
 const intensity=new T.Vector2(shade,[1.65,1.82,1.64][variant]);
 const materials=new Set();
 // Keep the individual paint, rubber and grass programs when wrapping them.
 const lighting=T.ShaderChunk.lights_fragment_begin.replace(
  'getDirectionalLightInfo( directionalLight, directLight );',
  `getDirectionalLightInfo( directionalLight, directLight );
   #if UNROLLED_LOOP_INDEX == 0
    directLight.color *= mix(miniLevels.x, miniLevels.y, miniSun);
   #endif`);
 function attach(){
  scene.traverse(o=>{
   if(!o.isMesh)return;
   const m=o.material;
   if(!(m?.isMeshStandardMaterial||m?.isMeshLambertMaterial)||materials.has(m))return;
   materials.add(m);
   const base=m.customProgramCacheKey(),original=m.onBeforeCompile;
   m.customProgramCacheKey=()=>base+'//roomLight';
   m.onBeforeCompile=function(shader,renderer){
    original.call(this,shader,renderer);
    Object.assign(shader.uniforms,{miniMapField:{value:texture},miniScale:{value:scale},
     miniProject:{value:axis},miniLevels:{value:intensity}});
    shader.vertexShader='varying vec3 miniWorld;\n'+shader.vertexShader.replace('#include <worldpos_vertex>',`
     #include <worldpos_vertex>
     #if defined( USE_ENVMAP ) || defined( USE_SHADOWMAP )
      miniWorld = worldPosition.xyz;
     #else
      miniWorld = (modelMatrix * vec4(transformed,1.0)).xyz;
     #endif`);
    shader.fragmentShader=`#define MINI_ROOM_LIGHT
     varying vec3 miniWorld;
     uniform sampler2D miniMapField;
     uniform vec2 miniScale,miniProject,miniLevels;
    `+shader.fragmentShader.replace('#include <lights_fragment_begin>',`
     vec2 miniUV = miniWorld.xz * miniScale + 0.5;
     float miniSun = texture2D(miniMapField,miniUV-miniProject*miniWorld.y*miniScale).r;
     vec2 miniMask = texture2D(miniMapField,miniUV).gb;
     float miniGround = 56.0*miniMask.y/max(miniMask.x,0.004)-36.0;
     float miniAO = miniMask.x*(1.0-smoothstep(0.12,1.68,abs(miniWorld.y-miniGround)));
     `+lighting).replace('#include <aomap_fragment>',`
      #include <aomap_fragment>
      vec3 miniSky = mix(vec3(0.82,0.91,1.06),vec3(1.07,1.02,0.96), miniSun);
      reflectedLight.indirectDiffuse *= miniSky*(1.0-0.56*miniAO);
      reflectedLight.directDiffuse *= 1.0-0.30*miniAO;
      reflectedLight.indirectSpecular *= 1.0-0.46*miniAO;
     `)
   }
  })
 }
 return {attach,dispose(){texture.dispose();materials.clear()}}
}
