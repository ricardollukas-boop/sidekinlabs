// Hand-printed surfaces shared across the room. The pattern generator is
// independent from the sequence that places toys and moving obstacles.
export function roomTextiles({T,canvasTexture,config}){
 const bedroom=config.env==='bedroom',v=config.variant;
 let seed=72931+v;
 const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function weave(c,w,h,stitch,hem=10){
  c.save();
  for(let i=0;i<w;i+=4){
   c.fillStyle='#ffefda21';c.fillRect(i,0,1,h);
   c.fillStyle='#14122115';c.fillRect(i+2,0,1,h)
  }
  for(let i=0;i<h;i+=4){
   c.fillStyle='#32102720';c.fillRect(0,i,w,1);
   c.fillStyle='#ffe8cd0d';c.fillRect(0,i+2,w,1)
  }
  if(hem){
   c.lineWidth=5;c.strokeStyle='#22173442';c.strokeRect(hem,hem,w-2*hem,h-2*hem);
   c.setLineDash([4,3]);c.lineWidth=1.5;c.strokeStyle=stitch;
   c.strokeRect(hem+3,hem+3,w-2*hem-6,h-2*hem-6)
  }
  c.restore()
 }
 function board(c,x,y,w,h){
  for(let i=0;i<6;i++){
   const px=x+w*(.12+rng()*.76),py=y+h*(.2+rng()*.6);
   for(let j=1;j<=6;j++){
    c.beginPath();c.ellipse(px,py,w*j*.017,h*j*.008,.016*j,0,2*Math.PI);
    c.strokeStyle='#7135132b';c.lineWidth=.75;c.stroke()
   }
  }
 }
 const main=bedroom?['#129c9a','#d33348','#8663db'][v]:['#17717a','#ba5430','#46467f'][v];
 const covers=['#174968','#e8502b','#087575','#803653','#db9a35','#52367e','#6d873d','#be3538'];
 const map=canvasTexture(1024,1024,c=>{
  const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  const line=(x,y,w,h,col,width)=>{c.strokeStyle=col;c.lineWidth=width;c.strokeRect(x,y,w,h)};
  const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()};
  function gradient(x,y,w,h,colors,vertical=true){
   const g=c.createLinearGradient(x,y,x+(vertical?0:w),y+(vertical?h:0));
   colors.forEach((cl,i)=>g.addColorStop(i/(colors.length-1),cl));rect(x,y,w,h,g)
  }
  gradient(0,0,512,256,bedroom?['#95502d','#ce8951','#ac6743','#e4a46e']:['#76361f','#a45c38','#9a5238','#bc7551']);
  for(let j=0;j<264;j++){
   const y=3+rng()*250;
   c.beginPath();c.moveTo(0,y);
   c.bezierCurveTo(116,y-2-rng()*6,299,y+4*rng(),512,y+rng()*3-1);
   c.strokeStyle=j%3?'#3d1a151f':'#ffd8884a';c.lineWidth=.4+rng()*.97;c.stroke()
  }
  board(c,0,0,512,256);
  // Flax cushion, upholstery and either teddy fur or mustard velvet.
  for(let k=0;k<3;k++){
   c.save();c.translate(k===1?0:512,k?256:0);
   const shade=['#f7ebd0',main,bedroom?'#bd7338':'#ec9a27'][k];
   rect(0,0,512,256,shade);
   gradient(0,0,512,256,['#2919224b','#ffffff19','#ffe6ba08','#21112b53']);
   for(let i=0;i<6300;i++){
    const long=k===2&&bedroom;
    rect(rng()*508,rng()*250,1+rng(),long?4.7:1.9,i%3?'#fff1b628':'#27102332')
   }
   weave(c,512,256,'#ffefbf94',k===2&&bedroom?0:20);
   if(k===2&&bedroom){
    for(const x of [128,384]){
     rect(x,0,2,256,'#4821164f');
     for(let y=0;y<256;y+=7)rect(x-4,y,8,2,'#ffd48489')
    }
   }
   c.restore()
  }
  const titles=['LUA','A PISTA','PILOTOS','CIRCUITO','O SOL','VENTO','AVENTURA','OCEANO'];
  c.textAlign='center';
  for(let i=0;i<8;i++){
   c.save();c.translate(i*72,512);
   rect(0,0,72,256,covers[i]);
   gradient(0,0,72,256,['#29191bbf','#34213400','#ffffff21','#3127200a','#2d1a2588'],false);
   for(const y of [16,23,195,235,241])rect(6,y,60,y===23?5:2,'#ffdb8c');
   dot(36,215,13,'#ffd780');dot(41,211,11,covers[i]);
   c.translate(36,110);c.rotate(-Math.PI/2);
   c.font='bold 23px serif';c.fillStyle='#3a172e';c.fillText(titles[i],0,10,145);
   c.fillStyle='#fff2bb';c.fillText(titles[i],0,8,145);c.restore()
  }
  rect(576,512,64,256,'#f2daad');
  for(let i=578;i<640;i+=3)rect(i,512,1,256,'#7a412d61');
  // Printed enamel around the drum or popcorn bowl.
  rect(640,512,384,256,bedroom?main:'#d42f35');
  for(let i=0;i<12;i++)rect(640+32*i,512,14,256,bedroom?'#ffdf933b':'#fff1c9');
  for(const y of [522,747])rect(640,y,384,9,'#ffb53e');
  for(const x of [736,928]){
   dot(x,640,65,'#fffbce');dot(x,640,59,bedroom?'#153c62':'#a42435');
   dot(x,640,54,bedroom?main:'#db3a39');c.fillStyle='#fff7dd';c.font='900 29px sans-serif';
   c.fillText(bedroom?'♪':'PIPOCA',x,651,98)
  }
  // A pocket racing annual printed upright on the coffee table.
  gradient(0,768,352,256,['#e25229','#ffbe55','#492641']);
  dot(246,868,64,'#ffe79b');
  for(let j=0;j<3;j++){
   c.fillStyle=['#a44c39','#652c3a','#172a3e'][j];c.beginPath();c.moveTo(0,1024);
   for(let x=0;x<353;x+=8)c.lineTo(x,892+29*j+13*Math.sin(x*.023+j)+8*rng());
   c.lineTo(352,1024);c.fill()
  }
  c.fillStyle='#fffad6';c.font='italic 900 44px sans-serif';c.fillText('MINI GP',112,828,186);
  c.font='bold 15px sans-serif';c.fillText('EDIÇÃO DE CORRIDA',177,1001);
  for(let i=0;i<6;i++){
   const x=352+i*112;rect(x,768,112,128,covers[i]);
   line(x+9,777,94,110,'#ffd681',3);rect(x+15,783,82,98,'#fff1d1');
   c.fillStyle=covers[i];c.font='900 74px sans-serif';c.fillText('ABC123'[i],x+56,858);
   rect(x,896,112,128,covers[i]);line(x+7,903,98,114,'#ffdb8e',3);
   c.fillStyle='#ffe6b5';c.font='bold 23px sans-serif';c.fillText(String(i+1).padStart(2,'0'),x+56,967)
  }
 });
 const finish=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.022,roughness:.68,envMapIntensity:.37});
 // Only bind previously untextured pieces. Extruded geometry has world-unit
 // UVs, so derive planar coordinates from the normal for those pieces.
 function apply(o,region,book=false){
  const g=o.geometry,{position,normal,uv}=g.attributes,extruded=g.type==='ExtrudeGeometry';
  if(extruded)g.computeBoundingBox();
  for(let i=0;i<uv.count;i++){
   let u=uv.getX(i),v=uv.getY(i),[x,y,w,h]=region;
   if(extruded){
    const {min,max}=g.boundingBox;
    const a=(position.getX(i)-min.x)/(max.x-min.x),b=(position.getY(i)-min.y)/(max.y-min.y),d=(position.getZ(i)-min.z)/(max.z-min.z);
    u=Math.abs(normal.getX(i))>.65?d:a;v=Math.abs(normal.getY(i))>.65?1-d:b
   }
   if(book){
    if(Math.abs(normal.getY(i))>.7)[x,y,w,h]=[576,512,64,256];
    else if(normal.getZ(i)<.8)w=14
   }
   // SphereGeometry offsets the polar seam by half a segment. Keep those
   // duplicate vertices inside the patch, away from adjacent motifs.
   u=Math.min(1,Math.max(0,u));v=Math.min(1,Math.max(0,v));
   if(g.type==='CylinderGeometry'&&region[0]===640&&Math.abs(normal.getY(i))>.93){
    x=643;y=520;w=12;h=46
   }
   uv.setXY(i,(x+3+u*(w-6))/1024,1-(y+3+(1-v)*(h-6))/1024)
  }
  o.material=finish;return o
 }
 return {weave,board,wood:o=>apply(o,[0,0,512,256]),book:(o,i)=>apply(o,[(i%8)*72,512,72,256],true),
  cloth:(o,k=0)=>apply(o,[[512,0,512,256],[0,256,512,256],[512,256,512,256]][k]),
  label:o=>apply(o,[640,512,384,256]),annual:o=>apply(o,[0,768,352,256]),
  letter:(o,k,n=false)=>apply(o,[352+(k%6)*112,n?896:768,112,128])}
}
