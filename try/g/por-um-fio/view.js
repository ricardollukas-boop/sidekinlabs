'use strict';
function Builder(c,img){
 const {min,max,sin,cos,PI,abs,sqrt,atan2}=Math,TAU=PI*2,k=Lift.clip;
 const save=()=>c.save(),back=()=>c.restore(),at=(x,y)=>c.translate(x,y);
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 function line(x,y,u,v,d,col){c.strokeStyle=col;c.lineWidth=d;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
 function circle(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
 function poly(pos,col){c.beginPath();c.moveTo(pos[0],pos[1]);for(let j=2;j<pos.length;j+=2)c.lineTo(pos[j],pos[j+1]);c.closePath();c.fillStyle=col;c.fill()}
 function grad(x,y,u,v,...colors){const g=c.createLinearGradient(x,y,u,v);colors.forEach((q,i)=>g.addColorStop(i/(colors.length-1),q));return g}
 function glow(x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');circle(x,y,r,g)}
 function stripes(x,y,w,h,hue='#fdb426',step=10){
   save();rect(x,y,w,h,'#13191d');c.beginPath();c.rect(x,y,w,h);c.clip();
   for(let s=x-h;s<x+w+step;s+=step*2)poly([s,y+h,s+step,y+h,s+step+h*.72,y,s+h*.72,y],hue);
   line(x,y,x+w,y,1,'#fff7');back()
 }
 function girder(x,y,xx,yy,d,col){
   line(x+1,y+d*.19,xx+1,yy+d*.19,d+1,'#131413ca');line(x,y,xx,yy,d,col);
   line(x,y-d*.38,xx,yy-d*.38,max(.6,d*.17),'#fffad67a')
 }
 let seed=174;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 const dust=Array.from({length:130},()=>[rnd(),rnd(),rnd(),rnd()]);
 let W=0,H=0,M={},v={};
 function layout(w,h,top,bottom,cut,low){
   W=w;H=h;
   const lean=w/h>=1.06,small=h<565&&lean;
   const ht=h-top-bottom;
   const cap=lean?min(w*.365,ht*.497,547):min(w*.84,ht*.57,490);
   const width=lean?max(min(193,w*.4),cap):cap;
   const play=lean?k(ht*.102,43,94):k(w*.168,53,min(ht*.095,87));
   const sub=lean?k(ht*.074,36,68):k(w*.128,45,min(ht*.072,64));
   const gap=k(play*.167,8,16),rows=play+sub*2+gap*2;
   let mx=lean?min(w*.127,w*.305-width*.5):(w-width)/2;
   let my=h-bottom-(lean?ht*.058:max(15,ht*.037))-rows;
   let lw=lean?width*1.03:min(w*.53,ht*.32),lx=lean?mx-.023*lw:w*.044;
   let ly=lean?my-lw*.951-min(43,ht*.052):top+max(68,ht*.123);
   if(small){
     lw=min(lw,(my-top-59)*1.04);lx=mx+(width-lw)/2;ly=top+max(51,(my-top-lw*.95)*.76);
   }
   const x=lean?w*.683:w*.651;
   let size=lean?min(h*.612,w*.408):min(w*(h/w>2?.678:.643),ht*.386);
   if(!lean&&h/w<1.39){
     size=min(w*.468,(my-top-69)*.8);lw=min(w*.457,(my-top-80)*.84);
     ly=(my+top+58-lw*.93)*.5;lx=w*.04;
   }
   const y=lean?(h-size)*.422:my-size-max(17,h*.036);
   M={lean,width,play,sub,gap,mx,my,lw,lx,ly,x:!lean&&h/w<1.39?w*.723:x,y,size};
   const beam=k(h*.044,19,43),rail=cut+beam+5,hb=max(80,low-rail-(small?22:40));
   const sx=min(w*.975/1000,hb/514);
   v={cut,low,beam,rail,sx,x0:w/2-500*sx,sy:hb/558,small};
   return M;
 }
 function rope(x,y,X,Y,w,bright){
   const a=atan2(Y-y,X-x)-PI/2,l=Math.hypot(X-x,Y-y);
   save();at(x,y);c.rotate(a);
   rect(-w*.5,0,w,l,grad(-w*.5,0,w*.5,0,'#0c1016',bright?'#b79c70':'#555a58','#222930','#080d10'));
   if(w>2.6)for(let i=0;i<l-2;i+=5)line(-w*.48,i,w*.39,i+2,.85,'#0007');
   back()
 }
 function skyline(t,g){
   if(!g){
     for(let i=0;i<6;i++){
       const x=-W*.2+W*1.5*((.38+t*.013)%1)+sin(i*11.5)*W*.049;
       const y=H*(.293+.022*cos(i*2.3)+.011*sin(t*.53+i*.22)),s=k(.004*W,2,7)*(.68+abs(sin(i))*.4),a=sin(5*t+i*1.24)*s;
       save();at(x,y);c.beginPath();c.moveTo(-s,-a*.7);c.quadraticCurveTo(-s*.44,-s*.35,0,0);c.quadraticCurveTo(s*.46,-s*.35,s,-a*.7);c.strokeStyle='#141d22aa';c.lineWidth=.85;c.stroke();back()
     }
     for(let i=0;i<34;i++){
       const [x,y,r,z]=dust[i];const xx=W*((x+.009*t*(1+z))%1),yy=H*(1-(y+t*.028*(r+.25))%1);
       if(yy<H*.3)continue;
       save();c.globalAlpha=(.27+.22*sin(t*1.7+i))*(yy/H);
       if(i%4===0)glow(xx,yy,6,'#ff7c1199');
       line(xx,yy,xx-r*2,yy+2+r,1.7*r+.26,'#ffc55f');back()
     }
   }else{
     if(g.job.weather==='snow'||g.job.weather==='blizzard'){
   const dense=g.job.weather==='blizzard';
   const dir=sin(g.t*.55)*45+(dense?114:32);
   for(const [x,y,r,z] of dust){
     let xx=(x*W+t*dir*(.5+r)+sin(t*.8+z*44)*13+W*200)%(W+9)-5;
     const yy=(y*H+t*(41+z*84))%(H+8)-4;
     if(dense)line(xx,yy,xx-2-z*6,yy-2-z*4,1+r,'#e0f8ffa5');
     else circle(xx,yy,.6+r*1.6,'#f3fbffba')
   }
 }
 if(abs(g.gust)>2){
   save();c.globalAlpha=k(abs(g.gust)/18,0,1)*.67;
   const dir=g.gust>0?1:-1;
   for(const [x,y,r,z] of dust.slice(0,21)){
     const xx=((x*W+(t*(185+r*345))%(W+92))%(W+92))-46,Y=y*H;
     const X=dir===1?xx:W-xx;
     line(X,Y,X-dir*(14+30*z),Y,1.1+r,grad(X,Y,X-dir*(14+30*z),Y,'#f0feff','#cdf3ff00'));
   }
   back()
 }
 if(g.job.weather==='rain'||g.job.weather==='sea'){
   if(t%9.42<.14)rect(0,0,W,H,'#acf1ff1a');
   c.beginPath();
   for(const [x,y,r,z] of dust){
     const xx=((x*W+t*(61+z*95))%(W+36))-18,yy=(y*H+t*(390+z*342))%(H+80);
     c.moveTo(xx,yy);c.lineTo(xx-4-r*3,yy-14-r*15)
   }
   c.lineWidth=1;c.strokeStyle='#afddff72';c.stroke()
 }
   }
 }
 function home(t){
   const {x,y,size}=M;skyline(t);
   const arc=sin(t*1.04+.41)*.036+sin(t*.47)*.015;
   const lift=cos(t*1.23)*size*.006;
   const narrow=!M.lean&&H/W>=1.39;
   const shift=M.lean?arc*(size+y):arc*size*.62;
   const X=(narrow?min(x,W*.937-size*.545):x)+shift,Y=y+lift;
   for(const s of [-.044,.035]){
     const px=X+size*s;rope(x+size*s,-8,px,Y+size*.065,max(2.9,size*.012),true)
   }
   save();at(X,Y);c.rotate(M.lean?-arc*.84-.044+.014*cos(2.2*t):-.016-.45*arc+.008*cos(2.2*t));
   c.drawImage(size<830?(img.medium||img.hook):img.hook,-size*.494,0,size,size);back();
   if(M.lean)glow(X-size*.412,Y+size*.723,size*.17,'#ffb45038')
 }
 function beam(g){
   const {cut,rail,beam:h,sx,x0}=v,x=x0+g.x*sx;
   const col=g.rig.color,cell=h*1.6;
   rect(0,cut,W,h,'#12212c69');
   if([1,3,5].includes(g.rig.id)){
     rect(0,cut+3,W,h-6,grad(0,cut,0,cut+h,col,g.rig.id===3?'#146960':'#345268','#0e2636'));
     const split=g.rig.id===1?110:g.rig.id===3?67:90;
     for(let a=0;a<W+split;a+=split){
       rect(a,cut+4,split*.96,h*.59,'#08111c5a');
       rect(a+3,cut+6,split*.91,h*.34,col+'85');
       line(a+2,cut+2,a+2,cut+h-4,3,col);
       circle(a+6,cut+6,1.4,'#ffdc97');
       if(g.rig.id===3)line(a+6,cut+h-6,a+22,cut+h-6,3,'#fcffdc')
     }
   }else for(let a=-.5*cell;a<W+cell;a+=cell){
     girder(a,cut+3,a+cell*.5,cut+h-3,h*.145,col);
     girder(a+cell*.5,cut+h-3,a+cell,cut+3,h*.145,col);
     if(g.rig.id===2)girder(a,cut+h-3,a+cell,cut+3,h*.075,'#ba4827');
     if(g.rig.id===4)line(a+cell*.5,cut+3,a+cell*.5,cut+h-2,3,col);
     line(a,cut+3,a,cut+h-3,1.5,'#302918');
     circle(a+cell*.5,cut+h-3,1.5,'#382908')
   }
   rect(0,cut,W,3,col);rect(0,rail-9,W,6,col);rect(0,rail-6,W,4,'#311d10aa');
   line(0,rail-2,W,rail-2,2,'#121824');
   const b=k(h*2.35,49,98);
   save();at(x,rail-2);c.scale(b/83,b/83);
   for(const u of [-28,28]){
     circle(u,-9,8,'#121b20');circle(u,-9,4,'#68717a');circle(u,-9,1.8,'#101621')
   }
   rect(-39,-8,78,14,'#09151c');rect(-37,-7,74,10,col);stripes(-32,-6,64,8,g.rig.id===5?'#ffbd31':col,7);
   rect(-15,4,30,9,'#0c1319');rect(-12,5,24,6,'#2b383d');
   for(let s of [-1,1]){
      const xx=s*36,l=.62+.38*sin(g.t*9);c.globalAlpha=l;glow(xx,4,14,'#ff8e00b0');circle(xx,3,2.5,'#ffdd70')
   }
   back();
 }
 function body(g,x,y,w,angle,flying){
   const f=g.load,h=f.h/f.w*w,top=f.hook/f.w*w;
   save();at(x,y);c.rotate(angle);c.lineJoin='round';
   if(!f.cut){
     if(flying){
       c.beginPath();c.rect(-w*.53,-h*1.32,w*1.06,h*1.34);c.clip()
     }
     c.drawImage(w<458?(img.box||img.hook):img.hook,-w*.5,-top,w,top)
   }else{
     const p=-top+w*.255,r=w*.5;
     if(!flying)for(const a of [-1,1]){
        const end=a*r*.91;
        rope(a*w*.022,p,end,-h*.13,max(1.8,w*.013),true);
        rope(a*w*.014,p,end*.9,-h*.17,max(1.05,w*.008),false);
     }
     c.drawImage(img[f.sheet||'loads'],...f.cut,-r,-h,w,h+1);
     if(!flying){
       c.drawImage(img.hook,470,0,300,447,-w*.089,-top,w*.178,w*.265);
       for(const a of [-1,1])rope(a*w*.022,p,a*r*.91,-h*.134,max(1.15,w*.009),'light');
     }
     if(g.job.type==='pool'){
       const dy=h*.13*g.water;
       poly([-.415*w,-.68*h+dy,.415*w,-.68*h-dy,.36*w,-.8*h-dy,-.36*w,-.8*h+dy],'#39cdeb78');
       line(-.4*w,-.683*h+dy,.4*w,-.683*h-dy,1.5,'#c6faffbf');
       if(abs(g.water)>.16)for(let j=0;j<7;j++){
         const f0=(g.t*1.7+j/7)%1;
         const a=g.water>0?1:-1;
         circle(a*w*(.45+.24*f0),-h*(.69+sin(PI*f0)*.54-f0*f0),.9+1.5*(1-f0),'#94f5ff')
       }
     }
   }
   back()
 }
 function traffic(g){
   const a=g.air,{x0,sx,rail,sy}=v;
   const x=x0+sx*a.x,y=rail+a.y*sy,drone=a.kind==='drone';
   const w=a.w*sx,top=y-a.h*sy*.48,low=y+a.h*sy*.48+max(0,sy-sx)*g.load.h;
   const near=abs(a.x-g.cx)<(a.w+g.load.w)*.64;
   save();
   const z=k(sx,.36,1.4);
   if(!drone){
     const cableX=x0+a.x0*sx,cableY=rail+a.y0*sy-w*.61;
     const angle=a.rise*sy/(a.range*sx);
     const span=a.range*sx;
     const X1=cableX-span,X2=cableX+span,Y1=cableY-span*angle,Y2=cableY+span*angle;
     line(X1,Y1,X2,Y2,max(2,z*5),'#101d24');
     line(X1,Y1-1,X2,Y2-1,max(.9,z*1.5),'#b5c1c6');
     for(const [u,b] of [[X1,Y1],[X2,Y2]]){
       girder(u,b,u,rail,3.5*z,'#4b5b70');circle(u,b,z*8,'#101d29');
       circle(u,b,z*4,'#dd9a39')
     }
   }
   // The striped clearance envelope includes the gap above the sling base on tall screens.
   const alert=.64+.3*sin(g.t*7);
   rect(x-w*.5,top,w,low-top,near?'#ff4a333b':'#ff553321');
   c.setLineDash([4,4]);c.lineWidth=1.2;c.strokeStyle='#ff8073cf';
   c.strokeRect(x-w*.5,top,w,low-top);c.setLineDash([]);
   for(const t of [-1,1]){
     const s=x+t*w*.5;
     for(const b of [top,low]){
       line(s,b,s-t*min(10,w*.25),b,2,'#ff4227');line(s,b,s,b+(b===top?1:-1)*6,2,'#ff4227')
     }
   }
   at(x,y);c.scale(sx,sx);
   if(drone){
     for(const t of [-1,1]){
       girder(0,1,36*t,-7,7,'#f35c35');
       rect(36*t-6,-16,12,11,'#172432');rect(36*t-4,-15,8,3,'#fea341');
       save();at(36*t,-17);c.scale(1,.17);
       circle(0,0,19,'#f0fdff90');
       c.rotate(g.t*49*t);line(-19,0,19,0,3.6,'#061225');back();
       line(t*8,3,t*16,18,3,'#11212e');line(7*t,18,21*t,18,3.2,'#132431')
     }
     poly([-23,-7,-10,-14,12,-14,23,-7,16,9,-16,9],grad(0,-13,0,9,'#fff4df','#dd371c','#70140d'));
     rect(-15,-6,30,8,'#172330');circle(0,6,10,'#121d23');circle(0,6,6,'#83d7fa');circle(1,5,4,'#152e43');
   }else{
     line(0,-58,0,-30,6,'#132331');
     circle(0,-57,7,'#101f2b');circle(0,-57,3,'#b4c0bf');
     poly([-34,-34,34,-34,42,-24,42,24,35,32,-35,32,-42,24,-42,-24],'#111f2a');
     rect(-38,-28,76,53,grad(0,-28,0,26,'#ff9d64','#dc2e17','#8b1c17'));
     rect(-41,-31,82,7,'#e3581f');rect(-38,7,76,4,'#ffd892');
     for(const x0 of [-34,-10,14]){
       rect(x0,-21,20,25,'#111f2c');
       rect(x0+2,-19,16,21,grad(x0,-19,x0+18,2,'#c2ebff','#589ac2','#193548'));
     }
     line(-32,26,32,26,4,'#061b25');
     stripes(-21,15,42,7,'#ffde68',6)
   }
   for(const t of [-1,1]){
     const xx=(drone?39:40)*t;
     glow(xx,0,23,'#ff3817d8');circle(xx,0,5.6,'#f21d0e');
     c.globalAlpha=alert;circle(xx,0,3.5,'#fff7db');c.globalAlpha=1
   }
   back()
 }
 function pontoon(x,y,w,g){
   const d=k(w*.165,21,57),t=g.t;
   save();at(x,y);
   poly([-w*.5,4,w*.5,4,w*.44,d,-w*.43,d],grad(0,5,0,d,'#355469','#101f2a','#ab3524','#581f17'));
   for(const i of [-.34,-.17,0,.17,.34]){
     circle(i*w,d*.58,d*.19,'#06141b');circle(i*w,d*.58,d*.09,'#425667');
   }
   for(let n=0;n<2;n++){
     c.beginPath();
     for(let i=-10;i<W+13;i+=5){
       const yy=d*.84+sin((i-x)*.06+t*1.6+n)*3+cos(i*.12-t*3)*1.6+6*n;
       if(i===-10)c.moveTo(i-x,yy);else c.lineTo(i-x,yy);
     }
     c.strokeStyle=n?'#9feeff83':'#c6fff9cb';c.lineWidth=1.8;c.stroke();
     c.lineTo(W-x,H);c.lineTo(-10-x,H);c.fillStyle=grad(0,d-4,0,d+36,'#0b6986c9','#0c344ff2');c.fill();
   }
   back()
 }
 function shutter(x,y,w,h,b){
   const r=x-w*.5;
   rect(r,y,w,h,grad(r,0,r+w,0,'#0c1c26','#76301e','#cd492d','#702210','#121b22'));
   for(let j=10;j<h;j+=14)line(r+2,y+j,r+w-2,y+j,2,'#11273495');
   for(const q of [-1,1])rect(x+q*w*.414-w*.04,y+8,w*.08,h,'#9baaa8');
   const d=min(w*.46,28),t=(b.y-b.y0)/b.amp;
   for(let j=0;j<2;j++){
     const top=y+31+j*d*.55,dy=(t<0?1:-1)*d*.28;
     line(x-d*.57,top,x,top+dy,max(2,d*.21),'#ffdf99');
     line(x+d*.57,top,x,top+dy,max(2,d*.21),'#ffdf99')
   }
 }
 function tower(x,y,w,h,j,g){
   const target=j===-1,move=target&&g.job.move>0||!target&&g.blocks[j].amp>0;
   const size=k(w/8,9,24),d=k(w*.08,7,19);
   const cold=g.job.weather==='night'||g.job.weather==='rain';
   const left=x-w*.5,right=x+w*.5;
   const amber=g.rig.color;
   save();
   const cap=target?'#65ffc4':'#ff4b39';
   if(target&&g.job.wave)pontoon(x,y,w,g);
   else if(!target&&g.blocks[j].kind==='gate')shutter(x,y,w,h,g.blocks[j]);
   else if(move){
     const r=target?g.job.move*v.sx:0;
     const mid=target?v.x0+g.job.tx*v.sx:x;
     if(target){
       const rw=w+2*r;
       rect(mid-rw*.5,y+24,rw,10,'#14212b');line(mid-rw*.5,y+25,mid+rw*.5,y+25,2,'#a18e65');
       for(const s of [-1,1])rect(mid+s*rw*.36-6,y+33,12,h,'#081720');
       for(let a=0;a<4;a++)rect(left+w*(.19+.19*a)-2,y+6,4,18,'#5b5447')
     }else{
       rect(left+w*.13,y+7,w*.74,h,'#142532');
       for(const s of [-1,1])rect(x+s*w*.29-w*.05,y,w*.1,h,grad(x+s*w*.29-w*.05,y,x+s*w*.29+w*.05,y,'#484b49','#a8a391','#505559'));
       for(let i=16;i<h;i+=24)line(left+w*.21,y+i,left+w*.21,y+i+11,2,'#cf853a')
     }
   }else{
     const slab=target?k(w*.29,27,73):k(w*.55,36,68);
     rect(left+3,y+8,w-6,h,grad(left,y,right,y,'#283845','#0f202a','#071923'));
     if(target){
       let cols=max(3,Math.floor(w/26));
       for(let a=0;a<cols;a++){
         const xx=left+4+(w-8)*a/cols,cw=(w-8)/cols;
         rect(xx+1,y+8,cw-2,h,grad(xx,y,xx+cw,y+slab*1.4,'#63838a','#334c56','#142834','#091522'));
         for(let b=0;b<h/slab;b++){
           if(sin(a*3.8+b*11.7)>.28)rect(xx+3,y+slab*b+17,cw*.48,slab*.4,cold?'#f7bb7070':'#f3d59327')
         }
         rect(xx,y+8,1,h,'#060c14');
       }
       for(let i=12;i<h;i+=slab){
         rect(left+1,y+i,w-2,4,'#0c1f2a');line(left+2,y+i,right-2,y+i,1,'#6e7271')
       }
     }else{
       const sep=k(w*.9,34,90);
       for(let i=10;i<h;i+=sep){
         girder(left+5,y+i,right-5,y+i+sep,4,'#5a666d');girder(left+5,y+i+sep,right-5,y+i,3,'#42505a');
         rect(left+1,y+i,w-2,4,'#172832');
       }
       for(const s of [-1,1])rect(x+s*(w*.5-5)-2,y+6,4.5,h,'#414a4b');
     }
   }
   if(!target&&g.blocks[j].slide){
     const b=g.blocks[j],s=v.sx*b.slide;
     const x0=v.x0+b.x0*v.sx;
     line(x0-s,y-14,x0+s,y-14,1.4,'#ffb372cc');
     for(const q of [-1,1]){
       const ex=x0+s*q;
       line(ex,y-14,ex-5*q,y-20,2,'#ffdca1');line(ex,y-14,ex-5*q,y-8,2,'#ffdca1');
     }
   }
   const width=d+3;
   rect(left,y,w,width,grad(left,y,left,y+width,'#c4c6b2','#5a615e','#212b2d','#151a1e'));
   stripes(left+2,y+3,w-4,d-1,target?'#fbb525':'#e9512c',k(d*.62,4,13));
   for(const u of [left+4,right-4]){
     const ht=target?size*.93:size*.88;
     rect(u-1.5,y-ht,3,ht,'#0a1421');
     glow(u,y-ht,11,cap+'a1');circle(u,y-ht,2.4,cap)
   }
   if(target){
     const zone=k(w*.39,45,90);
     rect(left,y-zone,w,zone,grad(0,y-zone,0,y,'#2aff9800','#28ffab24','#12fd9c60'));
     for(const s of [-1,1]){
       let xx=x+s*(w/2-1);
       line(xx,y,xx,y-zone*.5,3.2,cap);line(xx,y-zone*.5,xx-s*11,y-zone*.5,2.5,cap);
       line(xx,y,xx-s*11,y,3,cap)
     }
     line(left,y,right,y,4,cap);
     for(let z=0;z<2;z++){
       const p=sin(g.t*5.4),dy=y-10-z*9+p*3;
       line(x-9,dy-5,x,dy,3,cap);line(x+9,dy-5,x,dy,3,cap);
     }
     glow(x,y,w*.25,'#62ffc84f');
   }else{
     line(left,y,right,y,2,cap);glow(x,y,w*.45,'#ff350542')
   }
   back()
 }
 function harbor(g){
   const {sx,sy,rail,x0}=v,t=g.t;
   const q=x0+(g.quayX+174)*sx,y=rail+g.quayY*sy;
   const x=x0+(g.shipX-295)*sx,d=rail+g.shipY*sy,b=631*sx;
   const water=d+b*.088,z=y+sx*71;
   save();
   // Quay wall, mooring posts, rubber fenders and tide marks.
   rect(0,y,q,z-y,grad(0,y,0,z,'#bdb1a3','#625659','#393e49','#192837','#0c2132'));
   const pitch=max(23,72*sx);
   for(let u=q-pitch*.5;u>-pitch;u-=pitch){
     rect(u-pitch*.5,y,2,z-y,'#19242b');
     line(u-pitch*.5+2,y,u-pitch*.5+2,z,1,'#ffedca50');
     rect(u-pitch*.28,y+2,pitch*.56,z-y-3,grad(u-pitch*.3,0,u+pitch*.28,0,'#16202b','#4a4a4c','#121e2b','#07151f'));
     for(let i=0;i<3;i++){
       const dy=y+(z-y)*(.35+i*.21);
       line(u-pitch*.24,dy,u+pitch*.23,dy,pitch*.063,'#07121c')
     }
   }
   const lip=max(6,14*sx);
   rect(0,y,q,lip+2,grad(0,y,0,y+lip,'#eed6ad','#827d7a','#302d2b'));
   stripes(0,y+1,q,lip*.8,'#ffa813',max(6,sx*13));
   line(0,y,q,y,1.7,'#ffe7be');
   for(const p of [q-15*sx,q-329*sx]){
     rect(p-8*sx,y-21*sx,16*sx,21*sx,'#161f2b');
     rect(p-13*sx,y-23*sx,26*sx,8*sx,'#ed9335');
     rect(p-14*sx,y-25*sx,28*sx,3*sx,'#ffc868')
   }
   // The deck anchor is 65.9% of the way down the transparent freighter.
   rect(x+b*.04,water-2,b*.95,b*.103,grad(0,water,0,water+b*.103,'#051626d6','#210f164d','#081a2d00'));
   c.drawImage(img.ship,x,d-b*.219,b,b/3);
   const lampX=x+b*.893,lampY=d-b*.205;
   glow(lampX,lampY,5+6*sx,'#ff5533a1');circle(lampX,lampY,1.6,'#fff6da');
   for(let i=0;i<3;i++){
     const p=(t*.26+i*.33)%1;
     glow(x+b*(.931-p*.11),d-b*(.16+p*.114),b*(.018+.04*p),'#1c223833')
   }
   // Broken reflections on the water track the heave of the hull.
   for(let n=0;n<96;n++){
     const [r,h,u,a]=dust[n],dock=n<26;
     const f=(r+.018*t*(.45+h))%1;
     const xx=dock?f*q:x+(f*.9+.058)*b,yy=(dock?z:water)+u*u*b*.093+sin(r*64+t*3)*1.9;
     const len=(6+h*35)*sx;
     c.globalAlpha=(1-u*.75)*(.67+.25*sin(t*2+r*25));
     line(xx-len,yy,xx+len*.2,yy,1.2+a*sx,dock||u<.2?'#b3eaff':n%3?'#e1743c':'#1a3658')
   }
   back()
 }
 function landing(g,tx,ty){
   const w=g.job.pad*v.sx,a=w*.5,h=k(w*.3,29,88),col='#76ffd0';
   save();at(tx,ty);
   rect(-a,-h,w,h,grad(0,-h,0,0,'#42e4ba00','#3efbba21','#33ffbb7b'));
   line(-a,1,a,1,6,'#0c4439');line(-a,0,a,0,3,col);
   for(const s of [-1,1]){
     const xx=s*a;
     line(xx,0,xx,-h*.62,4,'#07342c');line(xx,0,xx,-h*.62,2.6,col);
     line(xx,-h*.62,xx-s*10,-h*.62,2.6,col);
     glow(xx,0,15,'#4fffd9b9');circle(xx,0,2,'#faffea')
   }
   const d=k(w*.08,7,16);
   for(let i=0;i<2;i++){
     const y=-(i+.81)*d+sin(4.1*g.t)*2.5;
     for(const s of [-1,1]){
       line(0,y,s*d,y-.5*d,4,'#0d342b');line(0,y,s*d,y-.5*d,2.7,col)
     }
   }
   back()
 }
 function slungCargo(g,x,y,angle,eye,release){
   const {sx}=v,f=g.load,w=f.w*sx,h=f.h*sx;
   save();at(x,y);c.rotate(angle);
   if(f.cut){
     c.drawImage(img[f.sheet||'loads'],...f.cut,-w/2,-h,w,h+1);
     if(release<1){
       c.globalAlpha=1-release;
       for(const s of [-1,1]){
         rope(0,-eye,w*.456*s,-h*.14,max(1.7,w*.014),true);
         rope(w*.021*s,-eye,w*.391*s,-h*.18,max(1.05,w*.009),false)
       }
     }
   }else{
     // Crop above the sling when the hook is empty, above the roof after delivery.
     const height=f.hook*sx,tu=407+240*release,th=height*(1254-tu)/1254;
     c.drawImage(img.hook,0,tu,1254,1254-tu,-w/2,-th,w,th)
   }
   c.globalAlpha=1-release;
   const r=k(sx*12,4.5,11);
   circle(0,-eye,r+1.5,'#182639');circle(0,-eye,r,'#fdb129');circle(0,-eye,r*.55,'#1c232a');
   if(g.picking){
     const radius=k(g.job.catchRadius*sx,11,23);
     glow(0,-eye,radius*1.65,'#ffcc2d99');
     c.beginPath();c.arc(0,-eye,radius,0,TAU);
     c.lineWidth=4;c.strokeStyle='#301a03aa';c.stroke();
     c.lineWidth=2.5;c.strokeStyle='#ffdc52';c.stroke();
     for(let i of [-1,1])line(i*radius,-eye,i*(radius+5),-eye,2.5,'#fff3b3')
   }
   back()
 }
 function dockScene(g,t){
   const {sx,sy,x0,rail}=v,j=g.job,over=g.done,ok=over?.ok,empty=g.picking;
   const x=x0+g.cx*sx,y=rail+g.cy*sy,tx=x0+sx*g.aim,ty=rail+g.deck*sy;
   const w=g.load.w*sx,eye=g.load.hook*sx-(g.load.cut?w*.255:g.load.hook*sx*407/1254);
   const fail=over&&!ok&&over.why!=='time',release=ok?k((t-.09)*2.1,0,1):0;
   const drop=fail?k(t*1.6,0,1):0,angle=empty?0:g.tilt*(1-release);
   const ox=empty?tx:x,oy=empty||ok?ty:y;
   const hx=x+sin(angle)*eye,hy=y-cos(angle)*eye;
   const hook=min(k(w*(g.load.cut?.268:.325),38,86),max(13,hy-rail-3));
   const top=max(rail+3,hy-hook-(release*.75+drop)*155*sy);
   save();skyline(g.t,g);
   if(fail&&t<.32)at(sin(112*t)*4*(1-t/.32),sin(83*t)*6*(1-t/.32));
   harbor(g);
   for(const [i,b] of g.blocks.entries()){
     const xx=x0+b.x*sx,yy=rail+b.y*sy;
     tower(xx,yy,b.w*sx,H-yy,i,g)
   }
   if(!empty&&!over)landing(g,tx,ty);
   if(!over){
     const start=empty?hy:y,stop=empty?ty-eye:ty;
     if(start<stop-4){
       const col=empty?'#ffe481':g.aligned?'#70ffcf':'#ffe2a0';
       save();c.setLineDash([5,5]);
       line(x,start,x,stop,3.3,'#142337b0');line(x,start,x,stop,1.6,col);back();
       line(x-6,stop,x+6,stop,2.3,col)
     }
   }
   if(empty||g.seated||ok||g.aligned&&g.gap<60)rect(ox-w*.47,oy-1,w*.94,4,'#0008');
   slungCargo(g,ox+drop*sx*g.vx*.24,oy+drop*drop*H*.35,angle+drop*.65,eye,release);
   for(const s of [-1,1])rope(x0+sx*g.x+s*4,rail,hx+s*hook*.11,top+hook*.17,max(1.45,w*.013),true);
   if(empty)glow(hx,top+hook*.34,hook*.65,'#ffbb3875');
   c.drawImage(img.hook,470,0,300,405,hx-hook*.37,top,hook*.74,hook);
   beam(g);
   if(!empty&&g.t-g.hookedAt<.46&&!over){
     const age=(g.t-g.hookedAt)/.46;
     c.globalAlpha=1-age;
     glow(hx,hy,28+age*19,'#84ffccdf');
     for(let i=0;i<10;i++){
       const a=i*TAU/10,r=age*27;
       line(hx+r*cos(a),hy+r*sin(a),hx+(r+7)*cos(a),hy+(r+7)*sin(a),2,'#fff9bf')
     }
   }
   if(over&&over.why!=='time')sparks(t,x,y,w,ok);
   back();
   return {tx,ty,x,y}
 }
 function sparks(t,x,y,w,ok){
   const {sx}=v;
     for(let i=0;i<58;i++){
       const [a,b,d,s]=dust[i],m=max(.7,sx);
       const X=x+w*(a-.5)+t*(a-.5)*m*592,Y=y-(b+.15)*t*m*251+t*t*253*m;
       save();c.globalAlpha=k(1-t*1.35,0,1);
       if(d>.8)glow(X,Y,9,ok?'#36ffb5ce':'#ff6a00eb');
       line(X,Y,X+(a-.5)*10,Y-5+b*7,1+s*2,ok?'#a9ffdc':i%3?'#ffaf2f':'#ffe89c');back()
     }
 }
 function scene(g,t){
   if(g.job.transfer)return dockScene(g,t);
   const {sx,sy,x0,rail,low}=v,j=g.job,end=g.done,ok=end?.ok;
   const et=end?t:0,fail=end&&!ok&&end.why!=='time';
   const drop=fail?min(1,et*1.35):0,opening=ok?min(1,et*1.75):0;
   const x=x0+sx*g.cx,y=rail+g.cy*sy,w=sx*g.load.w,tx=x0+sx*g.aim,ty=rail+g.deck*sy;
   skyline(g.t,g);save();
   if(fail&&t<.32)at(sin(112*t)*4*(1-t/.32),sin(83*t)*6*(1-t/.32));
   const trolley=x0+sx*g.x;
   const top=g.load.hook*sx;
   const angle=ok?g.tilt*(1-opening):g.tilt;
   const hx=x+sin(angle)*top,hy=y-cos(angle)*top;
   const offset=g.load.cut?.027:.043;
   if(!end||!fail){
     for(const a of [-1,1])rope(trolley+a*4,rail,hx+a*w*offset,hy+w*.044,max(1.42,w*.012),true)
   }else{
     const py=hy-(.7*drop*H);
     for(const a of [-1,1])rope(trolley+a*4,rail,hx+a*w*offset,py,max(1.42,w*.012),true);
     if(py>rail)c.drawImage(img.hook,470,0,300,447,hx-w*.09,py,w*.18,w*.25)
   }
   for(const [i,b] of g.blocks.entries()){
     let yy=rail+b.y*sy;
     tower(x0+b.x*sx,yy,b.w*sx,H-yy,i,g)
   }
   if(g.air)traffic(g);
   if(!end){
     if(y<ty-5){
       save();c.setLineDash([4,5]);line(x,y,x,ty,1.6,g.aligned?'#70ffcfeb':'#ffdf8eeb');back();
       line(x-6,ty,x+6,ty,2.1,g.aligned?'#6affcc':'#ffcc4c');
     }
   }
   tower(tx,ty,j.pad*sx,H-ty,-1,g);
   if(g.aligned&&g.gap<142){save();c.globalAlpha=k(1-g.gap/142,0,1);rect(x-w*.5,ty,w,4,'#030807b0');back()}
   beam(g);
   const fx=x+drop*(sx*g.vx*.26+(g.dx>0?1:-1)*w*.28);
   const fy=y+drop**2*H*.62;
   if(fail&&j.type==='glass'){
     for(let n=0;n<28;n++){
       const [a,b,r,d]=dust[n];
       const xx=x+w*(a-.5)+drop*(a-.5)*w*1.5,yy=fy-w*.25-drop*(b-.28)*w*1.5;
       poly([xx,yy,xx+w*(.03+r*.13),yy+d*19,xx+w*.025,yy+w*.17],n%2?'#96dceaa7':'#ffffffaa');
     }
   }else body(g,fx,fy,w,angle+drop*(g.dx>0?1:-1)*.9,fail);
   if(end&&end.why!=='time'){
     sparks(t,x,y,w,ok)
   }
   back();return {tx,ty,y,x};
 }
 function model(rig,w,h){
   const crops=[[51,0,706,345],[857,0,650,334],[61,345,668,337],[812,351,694,326],[95,694,565,323],[788,684,741,334]];
   const cut=crops[rig.id],s=min(w*.91/cut[2],h*.91/cut[3]);
   const b=cut[2]*s,d=cut[3]*s;
   save();
   for(let i=0;i<w;i+=38)line(i,0,i,h,1.2,'#73b5eb16');
   for(let i=0;i<h;i+=38)line(0,i,w,i,1.2,'#73b5eb16');
   glow(w*.5,h*.64,h*.7,rig.color+'36');
   line(w*.08,h*.95,w*.92,h*.95,2,rig.color+'8c');
   c.drawImage(img.machines,...cut,(w-b)*.5,h*.95-d,b,d);
   back()
 }
 function frame(mode,g,t){
   c.clearRect(0,0,W,H);c.imageSmoothingQuality='low';
   if(mode==='home')home(t);
   else return scene(g,t);
 }
 return {layout,frame,model};
}
if(typeof module!=='undefined')module.exports=Builder;
