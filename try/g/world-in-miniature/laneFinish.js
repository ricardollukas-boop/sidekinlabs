// Road paint is cached for the race. Keep its random stream local: changing
// a scratch or a fastener should never move props or change a rival's line.
function stream(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
function band(c,x,w,h,stops){
 const g=c.createLinearGradient(x,0,x+w,0);
 for(const [k,col] of stops)g.addColorStop(k,col);
 c.fillStyle=g;c.fillRect(x,0,w,h)
}
function spot(c,x,y,r,color,s=1){
 c.beginPath();c.ellipse(x,y,r,r*s,0,0,Math.PI*2);c.fillStyle=color;c.fill()
}
function fastener(c,x,y,r,s=1){
 spot(c,x,y+.63,r*1.22,'#ffefd684',s);
 spot(c,x,y,r*1.23,'#141827c4',s);
 spot(c,x,y-.18,r*.85,'#81909a',s);
 spot(c,x-.25,y-r*.23,r*.60,'#c5cacc',s);
 c.fillStyle='#2e353c';c.fillRect(x-r*.56,y-.48,r*1.12,.96)
}
function line(c,x,y,X,Y,w,col){
 c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);
 c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
// Accumulated rubber follows the lane UVs through bends. Varying the
// centres and tapering both ends keeps each tyre pass soft at a tile join.
function rubber(c,rnd,v,amount){
 c.save();c.globalAlpha=amount;c.lineCap='round';
 const sign=v===1?-1:1;
 for(const [origin,start,length,drift] of [[90,55,592,sign*25],[168,294,631,-sign*23],[126,669,300,-sign*17]]){
  const center=origin+rnd()*9-4.5;
  for(let k=0;k<16;k++){
   const dx=(rnd()+rnd()+rnd()-1.5)*10,skew=drift+(rnd()-.5)*9;
   const y=start+rnd()*length*.29,L=length*(.44+rnd()*.53);
   const width=k<3?10-rnd()*3:1.1+rnd()*2.4;
   const opacity=k<3?.048:.024+rnd()*.041;
   const grad=c.createLinearGradient(0,y,0,y+L);
   for(const [t,a] of [[0,0],[.17,.46],[.51,1],[.84,.61],[1,0]])
    grad.addColorStop(t,'rgba(16,13,24,'+(opacity*a)+')');
   c.strokeStyle=grad;c.lineWidth=width;
   for(const side of [-1,1]){
    const x=center+dx+side*24.3;
    c.beginPath();c.moveTo(x,y);
    c.bezierCurveTo(x-skew*.2,y+L*.29,x+skew*.94,y+L*.64,x+skew,y+L);c.stroke()
   }
  }
 }
 c.restore()
}
// A single small printed inspection mark on each shoulder. The soft white
// pigment is quiet enough to sit below the centre dashes and the pickups.
function stamp(c,x,y,v){
 c.save();c.translate(x,y);
 c.fillStyle='#e3eee694';
 for(let k=0;k<4;k++)for(let i=0;i<2;i++)if((i+k)%2===0)c.fillRect(i*4-4,k*5,4,5);
 for(let k=0;k<=v;k++)c.fillRect(-3,26+k*4,6,2.2);
 c.restore()
}
export function finishLane(c,w,h,room,variant=0){
 let seed=501817+variant;
 for(const k of room||'desk')seed=Math.imul(seed,33)^k.charCodeAt(0);
 const rnd=stream(seed),garden=room==='garden',wood=room==='living',tile=room==='bathroom',cloth=room==='bedroom';
 const polished=tile||room==='kitchen';
 c.save();c.scale(w/256,h/1024);
 // Gentle transverse rolloff on the moulding. Leave the painted kerb
 // and the centreline to their own surfaces.
 band(c,0,256,1024,[[0,'#12122841'],[.12,'#11162432'],[.19,'#ffe1a914'],[.32,'#fdf0dd07'],[.49,'#fff4e617'],[.63,'#ffffff02'],[.82,'#eef8ff14'],[.9,'#0c142d31'],[1,'#19121e47']]);
 for(const x of [63,108,148,193]){
  band(c,x-13,26,1024,[[0,'#17101a00'],[.32,'#20131a0d'],[.67,'#15142418'],[.81,'#d3e3ee0a'],[1,'#faffff00']]);
 }
 rubber(c,rnd,variant,cloth?.7:garden?.94:tile?.72:1);
 // Fine lengthwise scoring is confined to the travelled bands. A few
 // lighter streaks expose the base pigment rather than adding more dirt.
 for(let j=0;j<195;j++){
  const x=[65,110,146,191][j%4]+(rnd()-.5)*21,y=rnd()*975,L=4+rnd()*42;
  line(c,x,y,x+1.7*rnd()-1,y+L,rnd()*.72+.28,j%3?'#15142320':'#fff1d822')
 }
 for(let j=0;j<175;j++){
  const side=j%2===0,x0=side?28:228,s=side?1:-1;
  const x=x0+s*(rnd()**2*26),y=rnd()*1024;
  line(c,x,y,x+s*(1+rnd()*3.7),y+2+rnd()*10,.4+rnd()*1.06,j%3?'#13142532':'#f7f3d535')
 }
 if(garden){
  // Compacted dust, stray grit and brighter freshly exposed stones.
  for(let j=0;j<1350;j++){
   const x=(j%2?28:228)+(j%2?1:-1)*Math.pow(rnd(),3)*76;
   const y=rnd()*1024,r=.42+rnd()**4*1.44;
   c.fillStyle='#48251d50';c.fillRect(x-r*.5,y,r,1.65*r);
   c.fillStyle=j%3?'#efbc8058':'#ffddaf88';c.fillRect(x-r*.5,y-r*.51,r,r*.66)
  }
 }else if(polished){
  for(let j=0;j<38;j++){
   const x=33+rnd()*191,y=rnd()*1024,r=rnd()**2*2.43+.61;
   spot(c,x,y,r,'#18203326',1.39);spot(c,x-.21,y-.56,r*.76,'#e6ffff26',1.29);
   spot(c,x-r*.36,y-r*.54,r*.3,'#fffbee72')
  }
 }else if(!wood&&!cloth){
  // Fine impressed diamond grain in workshop rubber and desk plastic.
  c.beginPath();
  for(let i=0;i<23;i++)for(let j=0;j<90;j++){
   const x=31+8.65*i,y=6+j*11.38,d=(i+j)%2?1.27:-1.27;
   c.moveTo(x-d,y-2);c.lineTo(x+d,y+2)
  }
  c.lineWidth=1.05;c.strokeStyle=room==='garage'?'#e4ecff15':'#e4ecff0c';c.stroke()
 }
 // Paired joint pins and indexing ticks stay just inside both edge lines.
 for(const side of [1,-1]){
  const x=side===1?29:227;
  for(let j=0;j<4;j++){
   const y=j*256+7.2;
   if(!cloth&&!tile)fastener(c,x+side*3.5,y,2.19,1.52);
   if(!cloth&&!tile&&!wood){
    c.fillStyle='#efe8d679';c.fillRect(x+side*5.1,y+8,1.2,19);
    for(let k=0;k<3;k++)c.fillRect(x,y+8+k*5,side*(k?3:5),1.8)
   }
  }
  if(!tile&&!cloth)stamp(c,x+side*8,side>0?132:644,variant)
 }
 c.restore()
}

export function finishKerb(c,w,h){
 const rnd=stream(19840176);
 c.save();c.scale(w/64,h/256);
 // Recessed lips, transverse tread and a darker expansion joint between
 // each pair of alternating blocks. The centre stays clear at long range.
 band(c,0,64,256,[[0,'#11152399'],[.06,'#1e152155'],[.09,'#fffdf194'],[.2,'#fff0cd17'],[.41,'#fffef00b'],[.73,'#170d1926'],[.88,'#ffe8c638'],[.96,'#20172359'],[1,'#150e1fa1']]);
 for(let i=0;i<2;i++){
  const y=i*128;
  c.fillStyle='#150d1c99';c.fillRect(1,y,62,1.8);
  c.fillStyle='#fff4d564';c.fillRect(3,y+3,58,1.41);
  for(let j=0;j<7;j++){
   const ty=y+11+16*j;
   line(c,7,ty,55,ty+1,1.55,'#2b172139');
   line(c,7,ty+2,55,ty+3,.96,'#fff8e350')
  }
  for(const x of [12.7,51.3])fastener(c,x,y+17.8,2.71,.76)
 }
 for(let i=0;i<112;i++){
  const x=(i%2?6:58)+(i%2?1:-1)*rnd()**2*18,y=rnd()*256;
  const length=.7+Math.pow(rnd(),2)*11;
  line(c,x,y,x+(rnd()-.5)*3.2,y+length,.4+rnd()**2*1.65,i%3?'#2b18244a':'#fff8da78')
 }
 for(let j=0;j<26;j++){
  const x=6+52*rnd(),y=j%2?128:0;
  c.fillStyle='#372b3070';c.fillRect(x,y,1+rnd()*3,1+rnd()**2*5);
  c.fillStyle='#f8e6c680';c.fillRect(x+.33,y+3,1.5,1.73)
 }
 c.restore()
}

// No additional texture sample. vMapUv is already in the orientation of
// the bend and remains continuous when the road is merged into the scene.
export function satinLane(material,room){
 const finish={garden:.9,living:.51,bedroom:.71,bathroom:.34,kitchen:.49,garage:.61,desk:.54,house:.53};
 material.roughness=finish[room]??.57;
 const previous=material.onBeforeCompile;
 material.onBeforeCompile=function(shader,renderer){
  if(previous)previous.call(this,shader,renderer);
  shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   #ifdef USE_MAP
    float laneCentre = abs(vMapUv.x - 0.5);
    float laneRadius = min(abs(laneCentre - 0.076), abs(laneCentre - 0.252));
    float lanePolish = 1.0 - smoothstep(0.008, 0.071, laneRadius);
    float laneGrain = clamp(0.18 - diffuseColor.g, -0.2, 0.14);
    roughnessFactor = clamp(roughnessFactor * (1.0 - 0.17 * lanePolish)
      + 0.12 * laneGrain + 0.063 * smoothstep(0.32, 0.41, laneCentre), 0.26, 0.975);
   #endif
  `)
 };
 return material
}
