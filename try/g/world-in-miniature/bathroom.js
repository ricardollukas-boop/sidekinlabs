import {basins,towels as towelPositions,trays} from './roomMap.js';
// Each course wraps a different washbasin on the tiled vanity.
export const bathroomRoutes=[
 {name:'Lagoa dos Patinhos',desc:'Patinhos e poças de espuma',
  points:[[-24,23],[-5,24],[13,20],[29,22],[39,13],[38,-5],[31,-19],[19,-24],[3,-21],[-11,-25],[-27,-22],[-38,-11],[-35,2],[-38,14]],
  ramp:.105,ramp2:.54,cut:[.665,.851]},
 {name:'Curva do Sabonete',desc:'Sabonetes soltos e piso molhado',
  points:[[-24,24],[-8,24],[3,16],[7,4],[18,3],[25,17],[34,21],[40,10],[37,-5],[26,-20],[13,-25],[-7,-23],[-26,-25],[-37,-14],[-30,1],[-36,14]],
  ramp:.42,ramp2:.635,cut:[.085,.29]},
 {name:'Expresso da Espuma',desc:'Bombas de banho e curvas ensaboadas',
  points:[[-25,23],[-7,24],[8,22],[17,10],[31,17],[40,9],[39,-5],[31,-19],[16,-25],[3,-20],[-3,-7],[-12,-2],[-21,-11],[-28,-21],[-38,-15],[-36,0],[-39,14]],
  ramp:.084,ramp2:.707,cut:[.345,.536]}
];

export function bathroom(e){
 const {T,V,scene,mat,mesh,box,cyl,group,canvasTexture,rnd,bevelBox,circ,solid,register,
   config,track,sample,LEN,W,animated,dynamic,slippery,elevation,sun,ambient,fill}=e;
 const variant=config.variant||0,choose=(a,b,c)=>[a,b,c][variant],tau=Math.PI*2;
 const cream=mat(0xfff9e8,.22),ceramic=mat(0xe8f8f9,.18),metal=mat(0xcad6df,.17,.89),
  gold=mat(0xe5b671,.28,.64),ink=mat(0x172c3c,.29),coral=mat(0xff6658,.35),
  honey=mat(0xffbb2c,.31),mint=mat(0x4ed7bd,.26),blue=mat(0x377ccc,.29),
  pink=mat(0xffacb6,.38),orange=mat(0xf57021,.27),teal=mat(0x18878d,.35),
  leaf=mat(0x418675,.55),lightleaf=mat(0x90c96e,.5),purple=mat(0xac80dc,.32),
  wood=mat(choose(0xc5804b,0x8e4e45,0x644279),.51),trim=choose(teal,coral,purple);
 sun.color.set(choose(0xfff1d8,0xffd7a0,0xffddce));sun.intensity=choose(2.97,2.88,2.38);
 ambient.color.set(choose(0xdaeeff,0xfceeff,0xc5ceff));ambient.groundColor.set(0x9b9286);
 ambient.intensity=1.74;fill.color.set(choose(0xa1dffa,0xffdfb8,0x97c6ff));
 fill.intensity=choose(.8,.73,1.38);
 const tiny=new T.SphereGeometry(1,7,5),spots=new T.SphereGeometry(1,10,7),large=new T.SphereGeometry(1,18,11);
 function oval(g,m,x,y,z,a,b,c,detail=false){
   const o=mesh(detail?large:Math.max(a,b,c)<.73?tiny:spots,m,x,y,z,g);o.scale.set(a,b,c);return o
 }
 function ring(g,m,x,y,z,r,t,stretch=1,segments=24){
   const o=mesh(new T.TorusGeometry(r,t,5,segments),m,x,y,z,g);
   o.scale.x=stretch;o.rotation.x=-Math.PI/2;return o
 }
 function turn(g,m,points,n=32){
   return mesh(new T.LatheGeometry(points.map(a=>new T.Vector2(...a)),n),m,0,0,0,g)
 }
 function pipe(g,m,pts,r,n=20){
   return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),n,r,10),m,0,0,0,g)
 }
 function sheet(g,m,x,y,z,w,h,flat=false){
   const o=mesh(new T.PlaneGeometry(w,h),m,x,y,z,g,false);
   if(flat)o.rotation.x=-Math.PI/2;
   return o
 }
 const shade=new T.MeshBasicMaterial({map:canvasTexture(80,80,c=>{
   const a=c.createRadialGradient(40,40,1,40,40,40);
   a.addColorStop(0,'#17323cbe');a.addColorStop(.61,'#12334a68');a.addColorStop(1,'#0d2d4200');
   c.fillStyle=a;c.fillRect(0,0,80,80)
 }),transparent:true,depthWrite:false});
 function contact(x,z,w,d,y=.009){return sheet(scene,shade,x,y,z,w,d,true)}
 // Glazed tiles with coloured grout, a hand-painted fan motif and irregular highlights.
 function tile(colors,wall){
   const tex=canvasTexture(768,768,(c,w,h)=>{
     c.fillStyle=colors[0];c.fillRect(0,0,w,h);
     for(let i=0;i<6;i++)for(let j=0;j<6;j++){
       const x=i*128,y=j*128;
       const g=c.createLinearGradient(x,y,x+34,y+137);
       g.addColorStop(0,colors[1]);g.addColorStop(.08,colors[2]);g.addColorStop(.64,colors[(i+j)%2+2]);g.addColorStop(1,colors[3]);
       c.fillStyle=g;c.fillRect(x+1.4,y+1.4,125.2,125.2);
       c.fillStyle='#ffffff66';c.fillRect(x+3,y+3,122,2);
       c.fillStyle='#36485121';c.fillRect(x+3,y+123,122,2);
       if(wall?j===4:(i+j)%3===0){
         c.strokeStyle=wall?'#fffbdec4':'#fffdee66';c.lineWidth=3;
         for(let k=0;k<5;k++){
           c.beginPath();c.arc(x+64,y+84,13+11*k,Math.PI,2*Math.PI);c.stroke()
         }
         c.fillStyle=wall?'#ffdc85':'#ffefbd';c.beginPath();c.arc(x+64,y+84,6,0,tau);c.fill()
       }
     }
     for(let i=0;i<12500;i++){c.fillStyle=i%2?'#ffffff15':'#1036520d';c.fillRect(rnd()*w,rnd()*h,2,1)}
   });
   tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(wall?3.6:2,wall?1.8:1.42);
   return new T.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.07,roughness:wall?.34:.29})
 }
 const work=tile(choose(['#73979e','#feffff','#d8f8f0','#badcdd'],
   ['#af8478','#fff6ea','#ffe6ca','#ebb998'],['#677795','#e3f4ff','#c0d4ed','#9daacb']));
 const walls=tile(choose(['#477d86','#bdeef1','#5db8bc','#389498'],
   ['#946353','#ffd5ab','#eb9c74','#cb735d'],['#4d5680','#c0caff','#818bc7','#5b619e']),true);
 sheet(scene,work,0,-.015,0,96,68,true);
 bevelBox(96,1.7,68,cream,0,-.90,0,scene);box(96,.17,68,gold,0,-1.38,0);
 box(94,18,66,wood,0,-10.8,0);
 for(let x=-36;x<=36;x+=24)for(const y of [-6,-15]){
   bevelBox(23.5,8.45,.6,trim,x,y,33.25,scene);box(7,.55,.85,gold,x,y+1,33.8)
 }
 sheet(scene,work,0,-20,0,175,150,true);
 function wall(x,z,rot,w){
   const g=group(x,-20,z);g.rotation.y=rot;
   sheet(g,walls,0,40,0,w,80);box(w,2,1.6,cream,0,1,1,g,false);
   for(let y of [19,20.3,52])box(w,.5,.55,y===20.3?gold:cream,0,y,.31,g,false);
   return g
 }
 const back=wall(0,-67,0,174),front=wall(0,78,Math.PI,174);
 const left=wall(-78,5,Math.PI/2,146),right=wall(86,5,-Math.PI/2,146);
 // Mirror with a defocused reflection of the opposite casement.
 const mirror=canvasTexture(512,256,(c,w,h)=>{
   const wash=c.createLinearGradient(0,0,0,h);
   wash.addColorStop(0,'#e1f6ff');wash.addColorStop(.45,'#a8c3cd');wash.addColorStop(1,'#6093a2');
   c.fillStyle=wash;c.fillRect(0,0,w,h);
   for(let i=0;i<3;i++)for(let j=0;j<2;j++){
     c.fillStyle='#ffffefa8';c.fillRect(303+50*i,22+86*j,46,82)
   }
   for(const x of [40,116,387]){
     c.fillStyle='#ffffff45';c.beginPath();c.moveTo(x+130,0);c.lineTo(x+190,0);c.lineTo(x+48,h);c.lineTo(x-12,h);c.fill()
   }
 });
 bevelBox(84,41,1.4,gold,0,45,1.2,back);
 sheet(back,new T.MeshStandardMaterial({map:mirror,metalness:.33,roughness:.19}),0,45,1.93,81.5,38.5);
 const lamp=new T.MeshStandardMaterial({color:0xffefce,emissive:0xffdfaf,emissiveIntensity:.78});
 for(const x of [-47,47]){
   box(3.2,16,2,gold,x,45,1.4,back);
   for(const y of [39,45,51])oval(back,lamp,x,y,3.8,2.5,2.5,2.5)
 }
 const windowTex=canvasTexture(384,256,(c,w,h)=>{
   const sky=c.createLinearGradient(0,0,0,h);
   sky.addColorStop(0,choose('#62bcff','#e97458','#293979'));sky.addColorStop(.76,choose('#fff4cf','#fff6b0','#ed97ae'));
   c.fillStyle=sky;c.fillRect(0,0,w,h);c.fillStyle='#fff4c9';c.beginPath();c.arc(96,104,35,0,tau);c.fill();
   for(let i=0;i<120;i++){
     c.fillStyle=choose(['#86c588','#429782','#207464'],['#e7905d','#cb604e','#89445d'],['#5c5f95','#393b72','#25344e'])[Math.floor(i/40)];
     c.beginPath();c.arc(rnd()*w,171+Math.floor(i/40)*34+28*rnd(),24*rnd()+8,0,tau);c.fill()
   }
 });
 const view=new T.MeshBasicMaterial({map:windowTex,toneMapped:false});
 function windowFrame(g,x){
   sheet(g,view,x,45,1,54,37);
   for(const a of [-27,-9,9,27])box(1.3,39,2,cream,x+a,45,1.6,g,false);
   for(const y of [26,45,64])box(56,1.34,2.1,cream,x,y,1.7,g,false);
   box(59,1.7,7,cream,x,25.4,3.9,g,false)
 }
 windowFrame(front,-7);windowFrame(right,-10);
 function plant(g,x,y,z,s){
   const p=group(x,y,z,g);p.scale.setScalar(s);
   cyl(2.4,1.86,4,cream,0,2,0,p,22);cyl(2.2,2.2,.12,wood,0,4,0,p,18);ring(p,gold,0,3.7,0,2.38,.09);
   for(let j=0;j<14;j++){
     const a=j*2.4,t=j/14;
     oval(p,j%3?leaf:lightleaf,Math.sin(a)*(2-t),5.5+2*t,Math.cos(a)*(2-t),.87,2.5+1.25*t,.34).rotation.set(1.14-t,a,0,'YXZ')
   }
 }
 plant(front,12,26.25,4,1.25);plant(right,-28,26.25,4,1.45);
 // Tub and rounded enamel bowls have a continuous lip and inset water.
 // Soft bands follow the actual round surfaces. The cotton and enamel
 // finishes share their texture between all colourways in a room.
 function bands(stops,roughness,metalness=0){
  return new T.MeshStandardMaterial({roughness,metalness,map:canvasTexture(8,128,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h);
   for(const [p,col] of stops)g.addColorStop(p,col);
   c.fillStyle=g;c.fillRect(0,0,w,h)
  })})
 }
 const rubber=bands([[0,'#fff29a'],[.27,'#ffda48'],[.61,'#ffbd1c'],[1,'#ee8520']],.28);
 const cotton=canvasTexture(128,128,(c,w,h)=>{
  c.fillStyle='#e8e3db';c.fillRect(0,0,w,h);
  for(let j=0;j<h;j+=4)for(let i=0;i<w;i+=4){
   const x=i+(j%8?1:0),y=j+Math.cos(i*7.4+j*8.3)*.51;
   c.fillStyle='#b0a9a2';c.fillRect(x,y+2,2,2);
   c.fillStyle='#fffdf9';c.fillRect(x,y,3,2)
  }
 });
 cotton.wrapS=cotton.wrapT=T.RepeatWrapping;cotton.repeat.set(2,2);
 const terry=new Map([trim,pink,cream].map(m=>[m,new T.MeshStandardMaterial({
  color:m.color,map:cotton,bumpMap:cotton,bumpScale:.067,roughness:.93
 })]));
 // Reflected window and shallow caustics projected onto the bowl in plan.
 const pool=canvasTexture(256,256,(c,w,h)=>{
  const depth=c.createRadialGradient(119,104,4,128,128,133);
  for(const [p,col] of [[0,'#91f4f2'],[.53,'#5adfef'],[.86,'#27b9d6'],[1,'#146a99']])depth.addColorStop(p,col);
  c.fillStyle=depth;c.fillRect(0,0,w,h);
  for(let i=0;i<53;i++){
   const x=128+Math.sin(i*2.4)*16*Math.sqrt(i),y=128+Math.cos(i*2.4)*16*Math.sqrt(i);
   c.beginPath();c.ellipse(x,y,17+i%7,9+i%8,i*.62,i*.39,i*.39+3.18);
   c.lineWidth=.82+i%4*.56;c.strokeStyle='#eaffff4f';c.stroke()
  }
  c.fillStyle='#eaffff60';c.transform(1,-.17,-.3,.68,28,32);
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)c.fillRect(34+i*22,57+j*41,19,37)
 });
 const water=new T.MeshStandardMaterial({map:pool,bumpMap:pool,bumpScale:.024,roughness:.14,metalness:.21});
 const poolSurface=large.clone(),{position,uv}=poolSurface.attributes;
 for(let i=0;i<uv.count;i++)uv.setXY(i,.5+.5*position.getX(i),.5+.5*position.getZ(i));
 function basin(g,w,d,h){
   const shell=turn(g,ceramic,[[0,0],[.73,0],[.81,.06],[.91,.25],[.99,.79],[1,.94],[.98,.99],[.94,1],[.91,.95],[.88,.72],[.76,.32],[0,.24]],48);
   shell.scale.set(w,h,d);
   mesh(poolSurface,water,0,h*.784,0,g).scale.set(w*.903,.095,d*.903);
   ring(g,cream,0,h*.788,0,d*.88,.062,w/d,48)
 }
 function faucet(g,x,y,z,s){
   const p=group(x,y,z,g);p.scale.setScalar(s);
   cyl(.89,1.15,.46,metal,0,.23,0,p);pipe(p,metal,[[0,.24,0],[0,5.22,0],[0,7,1.55],[0,6.79,3.6],[0,5.51,4]],.5);
   cyl(.64,.62,.62,metal,0,5.55,4,p);cyl(.48,.48,.13,ink,0,5.22,4,p);
   for(let i of [-1,1]){
     cyl(.85,1.04,1.24,metal,i*2.65,.62,0,p);cyl(.51,.61,.77,gold,i*2.65,1.5,0,p);
     for(const r of [0,Math.PI/2])bevelBox(2.48,.43,.49,metal,i*2.65,1.81,0,p).rotation.y=r;
     cyl(.43,.47,.29,i===1?blue:coral,i*2.65,2.13,0,p,16)
   }
 }
 function duck(g,x,y,z,s,rot){
   const p=group(x,y,z,g);p.rotation.y=rot;p.scale.setScalar(s);
   oval(p,rubber,0,.71,-.14,1.21,.81,1.44,true);
   oval(p,rubber,0,1.76,.53,.95,.96,.96,true);
   oval(p,rubber,0,1,-1.25,.62,.43,.67).rotation.x=.65;
   for(let a of [-1,1]){
     oval(p,rubber,1.01*a,.89,-.21,.32,.44,.88).rotation.x=.27;
     oval(p,ink,.49*a,1.92,1.32,.139,.162,.106);
     oval(p,cream,.49*a-.037,1.97,1.397,.057,.057,.04)
   }
   oval(p,orange,0,1.51,1.43,.59,.13,.41);
   oval(p,orange,0,1.66,1.44,.64,.14,.46);return p
 }
 const tub=group(66,-17,-1);tub.rotation.y=Math.PI/2;
 basin(tub,26,11,14);faucet(tub,12,13,-10,1.7);duck(tub,-4,10.86,2,3.4,-.55);
 for(const x of [-17,17])for(const z of [-5,5])oval(tub,gold,x,-1.4,z,1.88,1.94,1.88);
 for(let j=0;j<44;j++){
   const a=j*2.4,r=.38+rnd()*1.12;
   oval(tub,cream,19*Math.cos(a),10.98+.42*r,7*Math.sin(a),r,r,r)
 }
 // Towel bars and neatly striped hanging towels.
 for(const [g,x] of [[front,-52],[front,51],[right,42],[left,-46],[left,44]]){
   box(27,.87,1,metal,x,43,3,g);
   for(const k of [-1,1])box(1,1,3,metal,x+k*12,43,1.6,g);
   for(let i=0;i<2;i++){
     const t=group(x-5.5+11*i,43,3.1,g);
     bevelBox(10.7,22-i*4,1.84,terry.get(i?pink:trim),0,-10+2*i,0,t);
     for(const d of [0,1,3])box(10.7,.5,1.97,cream,0,-19+d+i*4,0,t)
   }
 }
 // The sink changes position and proportion so that the road can weave
 // around it. The round ends share the same collision profile as the bowl.
 const [sx,sz,w,d]=basins[variant];
 const sink=group(sx,0,sz),level=2.32;
 contact(sx,sz,w*2.73,d*2.73);basin(sink,w,d,2.95);
 for(let a of [-1,0,1])circ(sx+(w-d)*a,sz,d);
 faucet(sink,0,0,-d-1.3,1.12);
 solid(sx,sz-d-1.3,8.4,2);
 const stream=mat(0x92eafa,.15,.16);
 cyl(.3,.41,3.52,stream,0,4.09,-d+3.18,sink,12);
 for(let j of [0,1,2])ring(sink,ceramic,0,level+.11,-d+3.18,.71+j*.59,.055);
 const bob=duck(sink,-w*.26,level,.72,choose(1.92,1.63,1.33),.88);
 dynamic.push(bob);animated.push(t=>{bob.position.y=level+.11*Math.sin(t*3);bob.rotation.set(.065*Math.cos(2*t),.85+.24*Math.sin(t),.062*Math.sin(t*2))});
 const pearl=bands([[0,'#cce9ff'],[.19,'#fffaff'],[.42,'#c9f6ff'],[.58,'#f9ceff'],
   [.68,'#fff7cf'],[.82,'#a8ecfb'],[1,'#6a8db8']],.119,.17);
 function sud(x,y,z,r,g=scene){
   oval(g,pearl,x,y,z,r,r*.88,r);oval(g,cream,x-r*.4,y+r*.64,z+.23*r,r*.24,r*.16,r*.24)
 }
 for(let j=0;j<54;j++){
   const a=j*2.4,f=rnd()*.21+.58;
   sud(w*f*Math.cos(a),level+.14,d*f*Math.sin(a),.22+.62*rnd(),sink)
 }
 // Simple art shared by the wall products and the pump bottles.
 const label=new T.MeshStandardMaterial({roughness:.38,map:canvasTexture(192,256,(c,w,h)=>{
   c.fillStyle='#fffae2';c.fillRect(0,0,w,h);c.fillStyle='#18897e';c.beginPath();c.arc(96,68,43,0,tau);c.fill();
   c.fillStyle='#fffae2';c.beginPath();c.ellipse(94,69,14,32,.74,0,tau);c.fill();
   c.fillStyle='#165068';c.textAlign='center';c.font='bold 54px Georgia';c.fillText('brisa',96,163);
   c.font='bold 16px sans-serif';c.fillText('ESPUMA DE BANHO',96,194,161);
   c.fillStyle='#eb947a';c.fillRect(0,219,w,13);
   c.strokeStyle='#b27a3a';c.lineWidth=2;c.strokeRect(7,7,w-14,h-14);
   c.strokeStyle='#ffffff8f';c.lineWidth=3;
   for(let j=0;j<3;j++){
    c.beginPath();c.arc(97,68,35+j*4,3.7,4.7);c.stroke()
   }
   c.strokeStyle='#27887b';c.lineWidth=1.7;
   for(let j=0;j<9;j++){
    c.beginPath();c.arc(19+j*20,18+7*Math.sin(j*3),2+j%4,0,tau);c.stroke()
   }
 })});
 function pump(g,x,y,z,s,m,rot){
   const p=group(x,y,z,g);p.scale.setScalar(s);p.rotation.y=rot;
   turn(p,m,[[0,0],[1.74,0],[2,.22],[2,5.1],[1.85,5.55],[.82,6.21],[.8,6.52],[0,6.52]],24);
   mesh(new T.CylinderGeometry(2.016,2.016,3.45,14,1,true,-.72,1.44),label,0,2.91,0,p);
   cyl(.94,.94,.66,gold,0,6.57,0,p,16);cyl(.31,.31,.81,cream,0,7.2,0,p,14);
   bevelBox(2.8,.37,.72,cream,.74,7.67,0,p);box(.37,.33,.71,cream,1.95,7.41,0,p)
 }
 function brush(g,x,y,z,s,m,r){
   const p=group(x,y,z,g);p.rotation.z=r;p.scale.setScalar(s);
   oval(p,m,0,4.1,0,.56,4.1,.34);oval(p,cream,0,4.22,.21,.42,2.94,.19);
   cyl(.26,.43,4.7,m,0,8,0,p,12);
   bevelBox(1.08,3.2,.49,m,0,11,0,p);
   for(let i=0;i<8;i++)for(let j of [-1,0,1]){
     const h=i===7||i===0?1.05:.86;
     box(.28,.31,h,j===0?mint:i%4===0?blue:cream,.3*j,9.8+i*.347,.21+h/2,p,false)
   }
 }
 function tumbler(g,x,y,z,s){
   const p=group(x,y,z,g);p.scale.setScalar(s);
   turn(p,trim,[[0,0],[1.77,0],[2.21,5.36],[2.13,5.49],[1.98,5.43],[1.6,.42],[0,.42]],24);
   ring(p,gold,0,5.19,0,2.173,.08);
   brush(p,-.3,0,-.55,1,coral,.206);brush(p,.62,0,.39,.91,mint,-.196)
 }
 // Shelves beyond the vanity stay clear of both chase camera distances.
 for(let i=0;i<2;i++){
   const y=23+i*19;
   box(55,1,9,wood,0,y,5,left);box(55,.4,.1,gold,0,y,9.58,left);
   for(let n=0;n<5;n++)pump(left,-21+6*n,y+.5,5,1+.27*Math.sin(n*3+i),[pink,trim,blue,honey,mint][n],.18*n);
   plant(left,18,y+.5,5,1.42)
 }
 plant(back,-59,0,10,4.6);plant(front,51,0,12,3.65);
 const [cx,cz]=choose([23,-1],[14,-10],[-19,10]);
 contact(cx,cz,6.5,6.5);circ(cx,cz,1.95);tumbler(scene,cx,0,cz,.88);
 const [px,pz]=choose([-16,-7],[-16,12],[-11,-19]);
 for(let i=0;i<2;i++){
   const x=px+i*4.7,s=i?.71:.93;
   contact(x,pz,6,6);circ(x,pz,2*s);pump(scene,x,0,pz,s,i?pink:mint,.33-i*.74)
 }
 function towelRoll(g,x,y,z,m){
   cyl(1.76,1.76,9,terry.get(m),x,y,z,g,24).rotation.z=Math.PI/2;
   for(const side of [-1,1]){
     const end=group(x+4.51*side,y,z,g);end.rotation.z=Math.PI/2;
     for(let r of [.58,1.25,1.69])ring(end,cream,0,0,0,r,.068);
     cyl(1.81,1.81,.24,cream,x+3.53*side,y,z,g,24).rotation.z=Math.PI/2
   }
 }
 const [tx,tz]=towelPositions[variant];
 const towels=group(tx,0,tz);contact(tx,tz,15,11);solid(tx,tz,9,7);
 towelRoll(towels,0,1.76,-1.79,trim);towelRoll(towels,0,1.76,1.79,pink);
 towelRoll(towels,0,4.74,0,cream);
 // A large soft bar in a slotted dish, loose swabs and bath beads.
 function soap(p,m,s=1){
   p.scale.setScalar(s);
   oval(p,m,0,.62,0,1.57,.66,1.12,true);ring(p,cream,0,1.219,0,.37,.033,1.6)
 }
 const [ax,az]=trays[variant];
 const tray=group(ax,0,az);solid(ax,az,7,4.8);contact(ax,az,10,8);
 bevelBox(7,.46,4.8,ceramic,0,.23,0,tray);
 for(let i=-3;i<=3;i++)bevelBox(.39,.32,4.2,cream,i*.86,.55,0,tray);
 soap(group(0,.71,0,tray),coral,1.82);
 function margin(x,z){
   let min=Infinity;
   for(const q of track)min=Math.min(min,(q.x-x)**2+(q.z-z)**2);
   return Math.sqrt(min)-W*.5
 }
 const occupied=[[sx,sz,w],[px+2,pz,4.7],[cx,cz,2.3],[ax,az,4.1],[tx,tz,6.3]];
 for(let i=0;i<220;i++){
   const x=91*rnd()-45.5,z=63*rnd()-31.5,k=i<74?0:1;
   const r=k?.7:3.4;
   if(margin(x,z)<r+1||Math.abs(x)+r>48||Math.abs(z)+r>34||occupied.some(([a,b,R])=>Math.hypot(a-x,b-z)<R+r))continue;
   occupied.push([x,z,r]);
   if(k){
     const s=.27+rnd()*.32;
     oval(scene,[mint,pink,blue,honey,purple][i%5],x,s,z,s,s,s);
     contact(x,z,3*s,3*s)
   }else{
     const stick=group(x,.34,z);stick.rotation.y=rnd()*tau;
     cyl(.11,.11,5.25,i%2?mint:pink,0,0,0,stick,8).rotation.z=Math.PI/2;
     for(let a of [-1,1])oval(stick,cream,a*2.66,0,0,.75,.34,.34)
   }
 }
 // A translucent film of soapy water. The tyre physics use the same
 // centre and radius as the decal, including the foam at the edge.
 const spill=new T.MeshStandardMaterial({map:canvasTexture(192,192,c=>{
   c.beginPath();
   for(let j=0;j<=90;j++){
     const a=j*tau/90,r=82+6*Math.sin(5*a)+5*Math.sin(3*a+.8);
     c.lineTo(96+r*Math.cos(a),96+r*Math.sin(a))
   }
   c.closePath();
   const film=c.createLinearGradient(24,14,153,164);
   for(const [t,color] of [[0,'#5ee2dbb9'],[.27,'#72effebf'],[.41,'#adebffdc'],[.47,'#7addeebf'],
     [.7,'#31bce9ce'],[.85,'#9da4f3ca'],[1,'#38e8ffba']])film.addColorStop(t,color);
   c.fillStyle=film;c.fill();c.strokeStyle='#1b75b79e';c.lineWidth=7;c.stroke();
   c.strokeStyle='#e0ffffdc';c.lineWidth=3.5;c.stroke();
   c.lineWidth=3;
   for(let i=0;i<19;i++){
     const a=i*2.4;c.beginPath();c.arc(96+62*Math.cos(a),96+62*Math.sin(a),2+rnd()*7,0,tau);c.stroke()
   }
   c.beginPath();c.arc(94,100,49,3.3,4.32);c.stroke()
 }),transparent:true,depthWrite:false,roughness:.18,metalness:.16});
 const patches=choose([[.184,-1.82,2.09],[.465,1.9,2.2],[.888,1.74,1.84]],
  [[.141,1.8,2.3],[.548,-1.7,2.02],[.757,1.58,2.19]],
  [[.23,1.65,2.16],[.465,-1.97,2.05],[.653,1.83,2.1],[.843,-1.95,1.78]]);
 for(const [t,off,r] of patches){
   const p=sample(LEN*t),x=p.x+p.rx*off,z=p.z+p.rz*off;
   sheet(scene,spill,x,.119,z,2.36*r,2.36*r,true);
   slippery.push({x,z,r,slip:.65+.05*variant});
   for(let i=0;i<13;i++){
     const a=i*2.4,q=r*(.71+.27*rnd());sud(x+q*Math.cos(a),.144,z+q*Math.sin(a),.075+.19*rnd())
   }
 }
 function move(t,type,phase,rate){
   const p=sample(t*LEN),m=group(0,0,0),floor=elevation(p.s),r=type===0?1.21:type===1?1.32:1.08;
   if(type===0)duck(m,0,0,0,.93,.6);
   if(type===1)soap(m,phase>2?mint:pink);
   if(type===2){
     oval(m,purple,0,0,0,r,r,r,true);ring(m,cream,0,0,0,r-.039,.078);
     for(let i of [-1,1])ring(m,pink,0,.35*i,0,r-.1,.067)
   }
   const shadow=contact(p.x,p.z,4.7,4.7,floor+.108);dynamic.push(m,shadow);register(m,r);
   function update(time){
     const wave=Math.sin(time*rate+phase),off=wave*3.32;
     const x=p.x+p.rx*off,z=p.z+p.rz*off;
     m.position.set(x,floor+.081+(type===2?r:0),z);
     shadow.position.set(x,floor+.108,z);
     m.rotation.set(type===0?.075*Math.cos(time*4):0,Math.atan2(-p.dx,-p.dz)+(type===1?off*.29:wave*.61),
       type===2?off/r:type===0?.09*Math.sin(time*4.1):0,'YXZ')
   }
   update(0);animated.push(update)
 }
 for(const a of choose([[.344,0,.69,.82],[.781,0,2.96,.74]],
    [[.214,1,.35,1.04],[.489,0,2,.81],[.858,1,3.2,.88]],
    [[.306,2,.86,1.14],[.595,2,2,.87],[.904,1,3.1,.9]]))move(...a)
}
