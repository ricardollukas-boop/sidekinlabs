// A compact, box-projected reflection probe. Project the viewing ray onto
// the four walls, ceiling and actual course plan. One shared map per race,
// with no extra renders of the scene when the car moves.
import * as T from './three.module.min.js';

const colours={
 studio:  ['#182131','#050912','#30435e','#0b1220','#d4ecff'],
 desk:    ['#b08258','#402943','#526374','#30264b','#ffdfbb'],
 kitchen: ['#c2b69e','#20675a','#eee3bb','#174645','#fff7bc'],
 garage:  ['#656e80','#b52019','#294763','#132633','#9de6ff'],
 garden:  ['#5a8221','#28571b','#94d7ff','#233617','#d2ffff'],
 bedroom: ['#7b5b97','#5b3966','#ffbfac','#584997','#ffe4cd'],
 living:  ['#9f6843','#1c4953','#edb584','#365956','#ffecc3'],
 bathroom:['#87bed2','#3b7685','#ebfeff','#267486','#bfeaff'],
 house:   ['#946b62','#685179','#e9a776','#264961','#ffe3c9'],
 heights: ['#bc9765','#136970','#f7c372','#407176','#fffae7']
};
export function roomProbe(key='studio',variant=0,track=[],width=9){
 const extent=key==='studio'?[5.6,3.6,5]:key==='house'?[108,33,77]:key==='heights'?[150,40,80]:[61,28,47];
 // The longer courses add a 68-unit wing to just one side of the room.
 // Keep the projected ray and the floor plan in the same local coordinates.
 const centerX=extent[0]===61 && track.some(p=>p.x>61) ? 34 : 0;
 extent[0]+=centerX;
 const [sx,sy,sz]=extent,canvas=document.createElement('canvas');
 canvas.width=1024;canvas.height=256;
 const ctx=canvas.getContext('2d');
 const [ground,wall,top,dark,accent]=colours[key]||colours.studio;
 const studio=key==='studio',garden=key==='garden',cool=key==='garage'||key==='bathroom';
 const lit=studio?'#ffffff':['#fffceb','#ffdead','#cddfff'][variant];
 const rect=(col,x,y,w,h)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)};
 function grad(x,y,w,h,a,b){
  const g=ctx.createLinearGradient(x,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);
  rect(g,x,y,w,h)
 }
 function panels(x,y,w,h,n,m,col){
  rect(dark,x-2,y-3,w+4,h+6);grad(x,y,w,h,col,lit);
  for(let j=1;j<n;j++)rect(dark,x+w*j/n-1,y,2,h);
  for(let j=1;j<m;j++)rect(dark,x,y+h*j/m-1,w,2)
 }
 // Bake the soft penumbra and bright core of strip lights into the
 // existing map. The highlight then sweeps across curved panels at speed.
 function strip(x,y,w,h,c){
  const g=ctx.createLinearGradient(x,y,x,y+h);
  for(const [t,a] of [[0,'00'],[.3,'35'],[.43,'a0'],[.5,'fa'],[.56,'b8'],[.66,'2e'],[1,'00']])g.addColorStop(t,c+a);
  rect(g,x,y,w,h)
 }
 function leaves(x,y,w,h,count){
  for(let i=0;i<count;i++){
   let u=x+w*(.5+.5*Math.sin(i*194.77)),v=y+h*(.5+.5*Math.sin(i*55.26));
   ctx.fillStyle=['#29552a','#466f27','#82aa38','#173a29','#b6c75e'][i%5];
   ctx.beginPath();ctx.ellipse(u,v,4+i%17,2+i%10,i*.456,0,Math.PI*2);ctx.fill()
  }
 }
 // Four panoramic side walls. Their bottom edges meet the course map.
 for(let i=0;i<4;i++){
  const x=i*256;
  grad(x,0,256,128,top,wall);
  if(studio){
   rect('#030711',x,87,256,41);
   strip(x,93,256,16,'#a3ceff');
   panels(x+18,17,29,71,1,1,i%2?accent:'#fff0ce');
   panels(x+61,12,6,76,1,1,accent);
   panels(x+109,10,122,29,3,1,i%2?'#fff2d4':accent);
   strip(x+100,42,146,22,i%2?'#ffdb96':'#cceaff');
   strip(x+109,62,119,9,'#9dc7ff')
  }else if(garden){
   grad(x,0,256,78,'#8acff9',lit);
   rect('#8e663c',x,71,256,57);
   for(let j=0;j<16;j++)rect('#d59c65',x+16*j,68,13,49);
   leaves(x+1,66,235,64,140);
   strip(x+17,32+i*2,109,15,'#fcfbea')
  }else{
   const a=(i+variant)%2===0;
   panels(x+(a?17:97),12,139,63,a?3:2,2,cool?'#91e5ff':'#cee7ff');
   const edge=a?169:10;
   for(let j=0;j<3;j++){
    rect(dark,x+edge,16+29*j,74,28);
    for(let k=0;k<5;k++)rect([wall,accent,dark,'#8e4736',top][(j+k+i)%5],x+edge+4+13*k,23+29*j,11,19)
   }
   rect(dark,x,81,256,47);strip(x,81,256,9,accent);
   for(let j=0;j<7;j++)rect(wall,x+2+j*36,89,34,36)
  }
 }
 // Ceiling luminaires, or patches of sky through leaves.
 grad(0,128,512,128,dark,top);
 if(garden){
  grad(0,128,512,128,'#e4fcff','#83b6ff');
  leaves(0,130,140,120,132);leaves(370,168,140,80,180)
 }else if(studio){
  rect('#060a14',0,128,512,128);
  panels(69,141,26,104,1,1,'#a1cfff');panels(103,141,8,104,1,1,'#e7f4ff');
  panels(162,147,175,18,3,1,'#ffdfbd');panels(181,219,183,8,1,1,accent);
  panels(392,136,48,96,1,2,accent);
  strip(135,180,239,18,'#abd4ff');strip(147,196,214,8,'#fcfaf1')
 }else{
  for(let i=0;i<4;i++){
   const x=23+i*126;
   panels(x,139,79,104,cool?2:1,3,cool?accent:lit);
   ctx.save();ctx.translate(x+96,145);ctx.rotate(Math.PI/2);
   strip(0,-10,92,20,accent);ctx.restore()
  }
 }
 // Track and curbs under the sill line. Respect the world axes at every bend.
 rect(ground,512,128,512,128);
 if(track.length){
  ctx.save();ctx.translate(768,192);ctx.scale(256/sx,64/sz);ctx.translate(-centerX,0);
  ctx.beginPath();track.forEach(({x,z},i)=>i?ctx.lineTo(x,z):ctx.moveTo(x,z));ctx.closePath();
  // Alternate curb colours underneath the doors.
  for(const [w,col,dash] of [[width+1.5,'#c42c16',[]],[width+1.5,'#fff5e0',[2,2]],
    [width,'#efddba',[]],[width-1.2,garden?'#835633':'#222636',[]]]){
   ctx.setLineDash(dash);ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()
  }
  ctx.restore()
 }else{
  grad(512,128,512,128,'#0c1724','#6b778b');rect('#070e14',558,152,440,84)
 }
 const map=new T.CanvasTexture(canvas);
 map.colorSpace=T.SRGBColorSpace;map.minFilter=T.LinearMipmapLinearFilter;
 map.userData.coatCenter=centerX;
 return {map,box:new T.Vector3(sx,sy,sz),studio}
}

// The clear top coat catches the lights; the pearl base stays saturated.
// This supplements the broad PMREM reflection with the nearby room, correcting
// for the paint's position within it. No planar reflection glued to the camera.
export function polish(material,probe,glass=false){
 material.coatAtlas=probe.map; // picked up by disposeTree along with the other maps
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{
   coatCenter:{value:probe.map.userData.coatCenter||0},probeBox:{value:probe.box},coatAtlas:{value:probe.map},
   coatMix:{value:new T.Vector3(glass?1:0,probe.studio?1:0,glass?.43:.29)}
  });
  shader.vertexShader='uniform float coatCenter;\nvarying vec3 enamelPoint;\nvarying vec3 panelPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   panelPoint = position;
   enamelPoint = (modelMatrix * vec4(position, 1.0)).xyz;
   enamelPoint.x -= coatCenter;
   enamelPoint.y -= modelMatrix[3].y;
  `);
  shader.fragmentShader=`varying vec3 enamelPoint;
   varying vec3 panelPoint;
   uniform sampler2D coatAtlas;
   uniform vec3 probeBox,coatMix;
   vec3 localReflection(vec3 direction) {
    vec3 origin=clamp(enamelPoint/probeBox,vec3(-0.97,0.005,-0.97),vec3(0.97));
    vec3 d=direction/probeBox;
    vec3 target=mix(vec3(-1.0,0.0,-1.0),vec3(1.0),step(vec3(0.0),d));
    vec3 times=abs(target-origin)/max(abs(d),vec3(0.000001));
    float t=min(times.x,min(times.y,times.z));
    vec3 hit=clamp(origin+d*t,vec3(-1.,0.,-1.),vec3(1.));
    vec2 uv;
    if(times.y<=min(times.x,times.z)){
     uv=vec2((d.y<0.0?.75:.25)+hit.x*.247,.25-hit.z*.239);
    }else{
     float wall=times.z<=times.x?(d.z>0.0?0.5:2.5):(d.x>0.0?1.5:3.5);
     float f=times.z<=times.x?hit.x*sign(d.z):-hit.z*sign(d.x);
     uv=vec2(wall*.25+f*.122,.51+hit.y*.48);
    }
    return texture2D(coatAtlas,uv,0.26).rgb;
   }
  `+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 eyeDir=normalize(vViewPosition);
   float facing=clamp(dot(eyeDir,normal),0.,1.);
   float rimF=1.0-facing;
   float edge=rimF*rimF;
   vec3 ray=inverseTransformDirection(reflect(-eyeDir,normal), viewMatrix);
   vec3 roomLight=localReflection(ray);
   float glaze=coatMix.x;
   float lux=1.;
   #ifdef MINI_ROOM_LIGHT
    lux=0.53+0.64*miniSun;
   #endif
   float luma=dot(roomLight,vec3(.25,.64,.11));
   float sparkle=smoothstep(.57,.97,luma);
   float Fresnel=coatMix.z+edge*(.48+.28*rimF);
   float gain=mix(.85,1.13,coatMix.y)*lux;
   vec3 lacquer=roomLight*(.54+.74*sparkle)*gain;
   vec3 baseGloss=outgoingLight;
   // Compress only very bright studio highlights, leaving colour under them.
   vec3 peakGloss=max(baseGloss-0.58,vec3(0.0));
   baseGloss-=(peakGloss-peakGloss/(1.+peakGloss*.72))*coatMix.y;
   vec3 undercoat=baseGloss*(.87-.18*glaze+.105*facing-.16*edge);
   // Fine pearl inclusions follow the object, fading out before aliasing.
   float closeUp=1.-smoothstep(.007,.032,length(fwidth(panelPoint)));
   vec3 cell=fract(floor(panelPoint*96.)*vec3(.1031,.11369,.13787));
   cell+=dot(cell,cell.yzx+19.19);
   float pearl=fract((cell.x+cell.y)*cell.z);
   undercoat+=diffuseColor.rgb*(pearl-.45)*(.13*closeUp)*(1.-glaze);
   outgoingLight=undercoat+lacquer*Fresnel+vec3(.047,.114,.19)*edge*lux;
   #include <opaque_fragment>
  `)
 };
 return material
}
