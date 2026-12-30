// Local materials are drawn into the lane, so the grain follows every bend.
export const roomKerb={
 living:['#bd4028','#307673','#a92c38'],
 bedroom:['#ef4782','#546de4','#a844ed'],
 bathroom:['#079fc1','#e65b54','#4575e0']
};
export function paintRoomLane(c,w,h,room,variant,rnd){
 const warm=room==='living',tiles=room==='bathroom';
 c.fillStyle=(warm?['#ac7340','#8c6346','#754831']:tiles?['#396a81','#536779','#305d73']:['#36405b','#34445b','#302958'])[variant];
 c.fillRect(0,0,w,h);
 if(warm){
  for(let i=0;i<8;i++){
   const x=i*32;
   c.fillStyle=i%2?'#f7cc8c1c':'#4b1d1024';c.fillRect(x,0,32,h);
   for(let j=0;j<32;j++){
    c.beginPath();const a=x+3+rnd()*26,f=.01+rnd()*.026;
    for(let y=0;y<=h;y+=8)c.lineTo(a+Math.sin(y*f+i)*1.48+Math.sin(y*.01)*.7,y);
    c.lineWidth=.22+rnd()*.8;c.strokeStyle=j%3?'#5227103b':'#ffdaa844';c.stroke()
   }
   // A faint flattened knot under the varnish. Board joints stay aligned
   // with the original slats, including the wrap from bottom to top.
   for(let n=0;n<3;n++){
    const cy=70+((i*337+variant*99)%880),cx=x+11+((i*3)%10);
    c.beginPath();c.ellipse(cx,cy,1.22+n*1.51,8+n*8,.035,0,Math.PI*2);
    c.strokeStyle='#64371549';c.lineWidth=.9;c.stroke()
   }
   const glint=c.createLinearGradient(x,0,x+32,0);
   glint.addColorStop(0,'#40241422');glint.addColorStop(.09,'#ffecd328');
   glint.addColorStop(.46,'#ffead10c');glint.addColorStop(1,'#402a1914');
   c.fillStyle=glint;c.fillRect(x,0,32,h);
   for(let y=(i%3)*112;y<h;y+=512){
    c.fillStyle='#2c120968';c.fillRect(x,y,32,2);
    c.fillStyle='#ffebac63';c.fillRect(x,y+2,32,1)
   }
   c.fillStyle='#44231766';c.fillRect(x,0,1,h);
   c.fillStyle='#e6bb7388';c.fillRect(x+1,0,1,h)
  }
 }else if(tiles){
  // Glazed ceramic, narrow grout and glazed highlights.
  for(let y=0;y<h;y+=128)for(let x=0;x<w;x+=64){
   const g=c.createLinearGradient(x,y,x+64,y+128);
   g.addColorStop(0,'#ebfbff32');g.addColorStop(.58,'#c1f5ff04');g.addColorStop(1,'#0b2b4840');
   c.fillStyle=g;c.fillRect(x,y,64,128);
   c.strokeStyle='#c8e1dd73';c.lineWidth=1;c.strokeRect(x+.5,y+1,63,126);
   c.strokeStyle='#112941ae';c.strokeRect(x+1.5,y+3,62,124);
   c.fillStyle='#eeffff46';c.fillRect(x+3,y+4,58,1.34);c.fillRect(x+2,y+4,1,120);
   c.fillStyle='#061e3836';c.fillRect(x+60,y+6,2,118);
   c.fillRect(x+4,y+123,58,2)
  }
  for(const x of [34,222])for(let y=0;y<h;y+=32){
   c.beginPath();c.arc(x,y+15,5,0,Math.PI*2);c.lineWidth=1.35;c.strokeStyle='#d5feff88';c.stroke()
  }
 }else{
  for(let j=0;j<h;j+=4){c.fillStyle='#130f2422';c.fillRect(0,j,w,1)}
  for(let x=0;x<w;x+=4){c.fillStyle='#ffeaf811';c.fillRect(x,0,1,h)}
  // Paired, alternating stitches pick up the weave of the toy mat.
  for(const x of [28,228]){
   c.fillStyle='#0c0b2344';c.fillRect(x-1,0,3,h);
   for(let y=0;y<h;y+=12){
    c.fillStyle='#141022cc';c.fillRect(x-.6,y+2,2.5,8);
    c.fillStyle='#ffeed49d';c.fillRect(x-1,y+1,1.83,6)
   }
  }
  for(let y=0;y<h;y+=128){
   for(const x of [36,220]){
    c.fillStyle=variant===0?'#ffadbaab':variant===1?'#c4dfffab':'#fed681cd';
    c.beginPath();for(let i=0;i<10;i++){
     const r=i%2?3:6.3,t=(i/5-.5)*Math.PI;
     c.lineTo(x+Math.cos(t)*r,y+42+Math.sin(t)*r*1.5)
    }
    c.fill();c.fillStyle='#fff6e382';c.fillRect(x-1,y+78,2,44)
   }
  }
 }
 for(let j=0;j<9000;j++){c.fillStyle=j%2?'#00000018':'#ffffee18';c.fillRect(rnd()*w,rnd()*h,rnd()*1.4+.3,rnd()*2.3+.2)}
 for(const x of [63,107,149,193]){
  const g=c.createLinearGradient(x-9,0,x+9,0);
  g.addColorStop(0,'#18162300');g.addColorStop(.5,'#15132530');g.addColorStop(1,'#18162300');
  c.fillStyle=g;c.fillRect(x-9,0,18,h)
 }
 const shade=c.createLinearGradient(0,0,w,0);
 for(let [k,v] of [[0,.54],[.12,.03],[.5,0],[.88,.03],[1,.54]])shade.addColorStop(k,'rgba(0,0,0,'+v+')');
 c.fillStyle=shade;c.fillRect(0,0,w,h)
}
