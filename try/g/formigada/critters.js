// All insects share a three-pair articulated tripod gait. Cache the lit poses for mobile.
import {scarves} from './levels.js';
import {skins} from './skins.js';
const cache=new Map, tau=Math.PI*2;
export const canvas=(w,h=w)=>{const el=document.createElement('canvas'); el.width=w;el.height=h;return el};
let c;
function ellipse(x,y,a,b,fill,angle=0,edge=null,line=1) {
  c.beginPath();c.ellipse(x,y,a,b,angle,0,tau);
  c.fillStyle=fill;c.fill();
  if(edge){c.strokeStyle=edge;c.lineWidth=line;c.stroke()}
}
function line(points,color,width) {
  c.beginPath();c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function bez(x,y,a,b,u,v,i,j,color,w) {
  c.beginPath();c.moveTo(x,y);c.bezierCurveTo(a,b,u,v,i,j);
  c.lineWidth=w;c.strokeStyle=color;c.stroke();
}
function ball(x,y,w,h,palette,outline) {
  c.save();c.translate(x,y);c.scale(w,h);
  const grd=c.createRadialGradient(-.32,-.45,.02,.0,-.1,1.07);
  [0,.35,.67,.9,1].forEach((k,i)=>grd.addColorStop(k,palette[i]));
  ellipse(0,0,1,1,grd,0,outline,.054);
  c.restore();
}
const copper=['#ffce74','#ff8245','#ee4925','#af211e','#ee6934'];
const mahogany=['#ff9663','#de4935','#be2e23','#73212a','#df5140'];
const plum=['#a4b4ff','#6365ae','#363360','#231932','#6f618e'];
const blue=['#a1ebf5','#518ac7','#26457f','#251a49','#516ca6'];
const gold=['#fff690','#ffcc47','#fa9a19','#a45119','#f4a827'];
function legs(t,big,red,wasp,style) {
  const ink=style?.ink||(red?'#62231e':'#281936');
  const shine=style?.face?.[2]||(red?'#d45a2c':wasp?'#a36b26':'#6f65a4');
  for(const side of [-1,1])for(let j=-1;j<=1;j++) {
    const phase=t+Math.PI*(j+(side+1)/2);
    const lift=Math.max(0,Math.sin(phase));
    const step=Math.cos(phase)*(big?7:9);
    const hip=9*j-(big?5:0);
    const ky=side*(big?24:18)+lift*side*2, kx=hip+j*7+step*.48+lift*1.5;
    const fx=hip+15*j+step, fy=side*((big?38:27)+4*(1-Math.abs(j))-3*lift);
    const ps=[hip,side*6,kx,ky,fx,fy,fx+3,fy+side*.7];
    line(ps,ink,big?5.8:4.6);line(ps,shine,2);
    ellipse(kx,ky,2.5,2.7,ink);ellipse(kx-.4,ky-.65,1.25,1.25,shine);
  }
}
function eye(x,y,r,kind) {
  ellipse(x,y,r,r*.80,kind==='bad'?'#ffda70':'#fff8d8',0,'#68271e',1.3);
  ellipse(x+r*.31,y,r*.72,r*.74,kind==='bad'?'#241043':'#5a2718');
  ellipse(x+r*.48,y,r*.49,r*.58,'#200f1a');
  ellipse(x+r*.15,y-r*.3,r*.27,r*.25,'#fff'); 
}
function collar(s,t){
  const cols=scarves[s].colors;
  const f=c.createLinearGradient(-34,-22,6,15);
  const points=s===5?['#ff5585','#ffe35a','#4fd996','#49c4ff','#c483fd','#f56bad']:
    [cols[2],cols[1],cols[0],cols[1],cols[2]];
  points.forEach((k,i)=>f.addColorStop(i/(points.length-1),k));
  const off=Math.sin(t)*3;
  c.beginPath();
  c.moveTo(6,-10);c.bezierCurveTo(-6,-20,-14,-13,-29,-24+off);
  c.lineTo(-24,-17+off);c.lineTo(-34,-16+off);c.bezierCurveTo(-15,-7,-12,-13,6,-5);
  c.fillStyle=f;c.fill();c.strokeStyle=cols[2];c.lineWidth=.8;c.stroke();
  ellipse(6,0,8.4,17.5,f,0,cols[2],1.25);
  ellipse(3,-12,5.4,4,cols[1],.6,cols[2]);
  bez(0,-10,-4,-15,-16,-14,-26,-18+off,cols[0],1.5);
}
function detail(path,fill,edge,w=1.4){
  const shape=new Path2D(path);
  c.fillStyle=fill;c.fill(shape);c.strokeStyle=edge;c.lineWidth=w;c.stroke(shape);
}
function gleam(x,y,r,fill='#fff'){
  c.save();c.translate(x,y);c.scale(r,r);c.beginPath();
  c.moveTo(0,-1);c.quadraticCurveTo(.12,-.14,.8,0);c.quadraticCurveTo(.13,.08,0,1);
  c.quadraticCurveTo(-.12,.14,-.8,0);c.quadraticCurveTo(-.13,-.08,0,-1);
  c.fillStyle=fill;c.fill();c.restore();
}
function petal(x,y,r,color) {
  for(let k=0;k<5;k++){
    const a=k*tau/5-.25,u=Math.cos(a)*r*.55,v=Math.sin(a)*r*.55;
    ellipse(x+u,y+v,r*.58,r*.44,'#fff8d9',a,color,1);
    ellipse(x+u*.8,y+v*.8,r*.41,r*.2,'#ffb1c8',a);
  }
  ball(x,y,r*.31,r*.31,gold,'#a5472a');
}
function crystal(x,y,s,golden=false){
  c.save();c.translate(x,y);c.scale(s/9,s/9);
  detail('M0 -11 L8 -1 L3 8 L-5 8 L-9 1Z', golden?'#c91948':'#57e8ff',golden?'#9d3513':'#082f89',1.65);
  detail('M0 -11 L0 0 L-9 1Z',golden?'#ff8b9b':'#fff', 'transparent');
  detail('M0 0 L8 -1 L3 8Z',golden?'#8e1456':'#2671db', 'transparent');
  line([-8,.6,0,.3,.25,-10.3],'#f8ffffaf',.85);
  gleam(1,-4,4.5);c.restore();
}
function snowflake(x,y,r){
  c.save();c.translate(x,y);c.scale(r/10,r/10);
  for(const [col,weight] of [['#267aa3',3.8],['#e9ffff',2]]){
    for(let i=0;i<6;i++){
      line([0,0,0,-10],col,weight);
      line([-2.7,-8.3,0,-6,2.7,-8.3],col,weight);c.rotate(tau/6);
    }
  }
  c.restore();
}
function berryPin(x,y,r){
  c.save();c.translate(x,y);c.scale(r/10,r/10);
  detail('M0 -3 Q-12 -5 -12 -13 Q1 -13 0 -3 M0 -5 Q4 -16 13 -12 Q11 -4 0 -5',
    '#9eee5b','#315626');
  const berry=['#ffd4f0','#fd72be','#ca2a78','#78215a','#ed4f76'];
  for(const [x,y] of [[0,7],[4,2],[-4,2],[-7,-4],[7,-4],[0,-4]])
    ball(x,y,4.45,4.35,berry,'#522053');
  c.restore();
}
function markings(k,t) {
  if(k===8)for(const x of [-34,-26,-18])bez(x,-12,x+5,-5,x-5,5,x,12,'#eafffb',1.8);
  if(k===9){detail('M-22 -9 A9 9 0 1 0 -20 7 A7 7 0 0 1 -22 -9Z','#fff2a8','#59669c',1);gleam(-36,-5,3.4);gleam(-34,6,2.6)}
  if(k===10){detail('M-40 0 Q-28 -13 -14 0 Q-28 13 -40 0Z','#8bef9f','#1c6a3c',1.2);line([-38,0,-16,0],'#f2fff0',1.3)}
  if(k===11)for(const [x,y] of [[-34,-4],[-27,6],[-22,-6],[-31,3]])ellipse(x,y,2.6,2.2,'#ff7a1c',.4,'#ffd34a',1);
  if(k===12){gleam(-27,0,10,'#ffffff');for(let i=0;i<5;i++){const a=t*.4+i*tau/5;ellipse(-27+10*Math.cos(a),9*Math.sin(a),1.5,1.5,'#ffffffd0')}}
  if(k===6){berryPin(-27,0,8.8);gleam(-33,-3,4)}
  if(k===7)snowflake(-27,0,11);
  if(k===1){
    detail('M-27 9 C-50 -5 -31 -15 -26 -5 C-19 -14 -8 -5 -27 9Z','#fff0d3','#91133f',.9);
    for(const y of [-8,8])ellipse(-35,y,1.5,1.5,'#ffb5df');
  }
  if(k===2) {
    for(const x of [-26,-19])bez(x,-13,x-9,-6,x+4,4,x-2,13,'#36e7ff',2);
    crystal(-29,-1,8.55);
  }
  if(k===3) {
    detail('M-38 -3 Q-24 -17 -13 1 Q-29 12 -38 -3Z','#abef50','#146a3d');
    line([-35,-3,-21,0,-15,1],'#f9ffac',1.4);
    for(const x of [-28,-23])line([x-4,-6,x,0,x-4,3],'#528d32',1.18);
  }
  if(k===4) {
    line([-34,6,-26,-1,-20,6,-18,-5],'#93eaff',1.35);
    for(const [x,y] of [[-34,6],[-20,6],[-18,-5]])gleam(x,y,3.5,'#ffe977');
    gleam(-27,-2,10,'#ffbf42');gleam(-27,-2,6+Math.sin(t),'#fffde3');
    for(let i=0;i<9;i++)ellipse(-26+14*Math.cos(i*2.2),10*Math.sin(i*2.2),1,1,'#dcfafc');
  }
  if(k===5){
    for(const x of [-32,-20]) {
      bez(x,-13,x+4,0,x+4,5,x,13,'#863119cc',4.1);
      bez(x-1,-13,x+3,0,x+3,5,x-1,13,'#fff271',2.15);
    }
    crystal(-26,-1,6.2,true);
  }
}
function crest(k,t){
  if(k===8){
    c.save();c.translate(12,-17);c.rotate(-.2+.06*Math.sin(t));
    detail('M0 -14 C3 -5 5 -4 14 -4 C7 2 6 4 9 13 C2 8 -2 8 -9 13 C-6 4 -7 2 -14 -4 C-5 -4 -3 -5 0 -14Z','#ff9a4d','#9c3b1a',1.8);
    for(let i=0;i<5;i++){const a=-Math.PI/2+i*tau/5;ellipse(6*Math.cos(a),6*Math.sin(a),1.3,1.3,'#fff0c4')}ellipse(0,0,1.7,1.7,'#fff0c4');c.restore();
  }
  if(k===9){
    detail('M20 -30 A13 13 0 1 0 24 -11 A10.5 10.5 0 0 1 20 -30Z','#fff2a8','#8a6a1c',1.7);
    gleam(24,-24,4.5+1.8*Math.sin(t),'#ffffff');gleam(3,-29,2.8,'#ffe98a');
  }
  if(k===10){
    detail('M12 -10 Q-6 -10 -8 -26 Q11 -27 12 -10','#5fd98a','#176a3e');detail('M12 -10 Q10 -25 27 -29 Q28 -12 12 -10','#9bf0a8','#176a3e');
    line([-5,-23,12,-10,24,-26],'#effff0',1.5);ball(12,-11,5,5,['#ffe0a8','#ff9a3c','#e86a1a','#9c3d0c','#ff8a2e'],'#7a300c');
  }
  if(k===11){
    const f=Math.sin(t)*2;
    detail('M12 -8 C-2 -10 -1 -22 6 -27 C6 -21 9 -20 10 -22 C10 -30 '+(15+f)+' -36 '+(18+f)+' -39 C18 -31 28 -26 26 -17 C25 -11 20 -8 12 -8Z','#ff7a1c','#9c2408',1.7);
    detail('M13 -9 C6 -11 7 -18 11 -21 C12 -17 15 -19 16 -26 C21 -20 21 -11 13 -9Z','#ffe25a','transparent');
  }
  if(k===12){
    c.save();c.translate(13,-17);c.rotate(-.12);
    detail('M-14 7 L-17 -9 L-8 -4 L-4 -16 L2 -5 L10 -14 L10 -2 L18 -6 L13 8 Q0 12 -14 7Z','#ffe07a','#6b3bc4',1.8);
    for(const [x,y,f] of [[-9,2,'#ff6ea8'],[0,3,'#6fe3ff'],[9,2,'#a8ff8a']])ellipse(x,y,2.7,2.7,f,0,'#5a2a8a',.8);
    gleam(-4,-17,4.5+2*Math.sin(t));gleam(17,-7,3+1.5*Math.cos(t),'#e9d4ff');c.restore();
  }
  if(k===6){berryPin(12,-16,11.4);gleam(4,-20,5+Math.sin(t))}
  if(k===7){
    detail('M3 -12 Q-1 -19 5 -30 Q19 -26 25 -14Z','#2c99c1','#165181',1.65);
    bez(4,-14,12,-18,18,-18,22,-14,'#fff8e6',5.5);
    ball(5,-30,5.3,5.3,skins[7].face,'#165181');
    snowflake(14,-20,4.8);
  }
  if(k===1)petal(12,-16,10.6,'#bf2859');
  if(k===2) {
    crystal(14,-17,9.6);
    for(const x of [3,24])ball(x,-17,3.9,4,skins[2].face,'#0365a1');
    gleam(14,-26,4.2+1.9*Math.cos(t),'#ceffff');
  }
  if(k===3){
    detail('M13 -10 Q-3 -11 -6 -28 Q14 -27 13 -10','#3fca4b','#186a39');
    detail('M10 -13 Q7 -27 25 -31 Q24 -13 10 -13','#beec4a','#196725');
    line([-4,-25,11,-11,22,-27],'#e5ff91',1.85);
    ball(11,-12,4.5,4.5,gold,'#bf7839');
  }
  if(k===4) {
    detail('M6 -11 Q-2 -24 14 -30 Q5 -21 20 -14 Q15 -7 6 -11Z','#fff08b','#bc5c13');
    gleam(18,-22,8+1*Math.cos(t),'#fff7c7');
    gleam(5,-5,2.8,'#89faff');
  }
  if(k===5) {
    c.save();c.translate(15,-17);c.rotate(-.14);
    detail('M -11 6 L-15 -9 L-7 -5 L0 -16 L7 -5 L15 -9 L11 6 Q0 9 -11 6Z','#ffcf3b','#793213',1.85);
    line([-11,3,-12,-6,-6,-3,0,-13,6,-3,12,-6],'#fff7be',2);
    bez(-11,4,-5,7,5,7,11,4,'#ff9325',4);
    crystal(0,0,5.1,true);
    for(const x of [-15,0,15])ball(x,x?-9:-16,2.37,2.37,gold,'#82321d');
    gleam(0,-16,3.5+2*Math.sin(t));c.restore();
  }
}
function ant(s,t,k) {
  const style=skins[k],ink=style.ink||'#782521',face=style.face||copper,back=style.back||mahogany;
  legs(t,false,true,false,style);
  c.save();c.translate(0,1.2*Math.sin(t));c.rotate(.04*Math.sin(t));
  ball(-25,0,18,15,back,ink);
  if(k)markings(k,t);
  else bez(-28,-14,-24,-9,-24,8,-28,14,'#9c241f99',1.5);
  bez(-33,-10,-31,-13,-27,-13,-25,-13,'#ffd491bb',1.3);
  ball(-13,0,6,7,back,ink);
  ball(-1,0,12,12,face,ink);
  if(s!==-1)collar(s,t);
  const wiggle=Math.sin(t+.5)*3;
  for(const z of [-1,1]){
    const b=29*z+wiggle;
    bez(27,z*9,48,12*z,54,28*z+wiggle,47,b,ink,3.0);
    ellipse(46,b,3,2.8,ink);
    if(k===4)gleam(46,b,5.8,'#fff287');
    else if(k)ball(46,b,3.45,3.65,k===1||k===5?gold:k===6?skins[1].face:face,ink);
    ellipse(45,b-1,1.2,1.1,face[0]);
  }
  ball(22,0,18.6,21,face,ink);
  ellipse(16,-6,3.5,2.05,face[0],-.3);ellipse(21,-8,1,1,face[0]);
  for(const k of [-1,1]){
    eye(29,12.9*k,8.4,'good');
    ellipse(34,8*k,2.4,.84,face[1],k*.5);
  }
  if(k && s!==-1)crest(k,t);
  bez(37,-3.4,39,-2,39,2,37,3.4,ink,1.25);c.restore();
}
function beetle(king,t) {
  legs(t,true,false);
  const edge='#211b3e';
  c.translate(0,Math.sin(t));
  ball(18,0,19,22,king?plum:blue,edge);
  for(let side of [-1,1]){
    bez(31,side*11,46,side*18,47,side*6,43,side*4,edge,5);
    eye(30,side*12,6.3,'bad');
  }
  ball(-7,0,30.5,29,king?plum:blue,edge);
  line([-36,0,18,0],'#1e234e',2.3);line([-35,-1.8,16,-1.8],'#a3c0f494',1.2);
  for(let s of [-1,1]){
    bez(0,s*27,-14,s*32,-31,s*19,-33,s*9,king?'#e7a3ff':'#8ccbdd',1.5);
    ellipse(-4,16*s,6,5,king?'#ffc14a':'#7fe0f3',-.33*s);
    ellipse(-18,11*s,4.5,4,king?'#ffd768':'#84d9fc');
  }
  ball(12,0,11,24,king?plum:blue,edge);
  if(king) {
    c.save();c.translate(5,0);c.rotate(Math.PI/2);
    const form=new Path2D('M -14 11 L -20 -10 L -9 -4 L 0 -17 L 9 -4 L 20 -10 L 14 11 Z');
    c.fillStyle='#ffcd3a'; c.fill(form); c.lineWidth=2.3;c.strokeStyle='#743121';c.stroke(form);
    line([-12,7,12,7],'#f79421',3);ellipse(0,1,4,4,'#e7374f');
    for(const x of [-19,0,19])ellipse(x,x?-10:-17,2.7,3,'#fff9a1');
    c.restore();
  }
}
function wasp(t) {
  legs(t,false,false,true);
  const ink='#472232';
  line([-25,0,-44,0],ink,3);
  ball(-16,0,23,16,gold,ink);
  for(let x of [-25,-12])bez(x,-12,x+4,-7,x+4,7,x,12,ink,6);
  ball(4,0,12,15,plum,ink);ball(23,0,14,17,gold,ink);
  for(let s of [-1,1]) {
    bez(27,s*8,41,s*10,36,s*19,44,s*24,ink,2.5);eye(29,s*10,7,'bad');
    const w=13+Math.cos(t)*5;
    ellipse(-7,s*(8+w),10,w+6,'#c4eeffb6',s*.52,'#faffffb8',1.1);
    ellipse(3,s*(13+w),12,w+8,'#e5fcffb6',s*.19,'#faffffdd',1.25);
    line([6,s*10,4,s*20,3,s*(16+w)],'#fff9',1.3);
  }
}
const casca=['#ffd9a6','#ff8a4d','#e8442f','#9c1c2b','#f0673c'],cascaRei=['#e9c4ff','#a259d8','#6a2bb0','#35106b','#8a45c9'];
const barata=['#ffcf8a','#b96a2c','#83401b','#47200f','#a35a26'],barataRainha=['#ffb3c0','#a83250','#701a3c','#380b24','#8d2a4c'];
const verde=['#f7ffb0','#a9e24b','#5cb82f','#26712a','#8bd043'],verdeRei=['#ffe9a0','#f0a62e','#c96a17','#74330e','#e08d26'];
function coroa(x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);c.rotate(Math.PI/2);
  detail('M -14 11 L -20 -10 L -9 -4 L 0 -17 L 9 -4 L 20 -10 L 14 11 Z','#ffcd3a','#743121',2.3);
  line([-12,7,12,7],'#f79421',3);ellipse(0,1,4,4,'#e7374f');for(const x of [-19,0,19])ellipse(x,x?-10:-17,2.7,3,'#fff9a1');c.restore();
}
// O caranguejo anda de lado: o corpo fica atravessado em relação ao caminho.
function caranguejo(rei,t){
  c.rotate(Math.PI/2);
  const pal=rei?cascaRei:casca,ink=rei?'#2a0b52':'#6d1420',cl=pal[2];
  for(const s of [-1,1])for(let j=0;j<3;j++){
    const f=Math.sin(t+j*2.1+(s>0?0:Math.PI)),x=14*j-20,ps=[x,s*14,x-3+f*4,s*(29+j*1.5),x-9+f*7,s*(39-j*2+f)];
    line(ps,ink,6);line(ps,pal[1],2.6);
  }
  for(const s of [-1,1]){
    const a=Math.sin(t*1.0+s)*2;
    line([16,s*19,30,s*31+a,37,s*27+a],ink,8.5);line([16,s*19,30,s*31+a,37,s*27+a],cl,4.4);
    c.save();c.translate(41,s*23+a);c.rotate(-s*.45);
    detail('M-8 -9 Q8 -16 16 -4 L5 -2 L17 3 Q8 14 -8 8 Q-13 0 -8 -9Z',cl,ink,2.2);
    bez(-4,-6,3,-10,8,-8,11,-5,pal[0],2);c.restore();
  }
  ball(-3,0,25,30,pal,ink);
  bez(-16,-18,-24,-7,-24,7,-16,18,pal[3],1.6);
  for(const [x,y] of [[-10,-11],[-14,0],[-10,11]])ellipse(x,y,3,3.4,pal[0]+'b0');
  ellipse(6,-15,5,3,'#ffffff9c',.4);
  for(const s of [-1,1]){line([16,s*8,27,s*10],ink,5);eye(29,s*10.5,7.4,'bad')}
  bez(21,-5,24,-2,24,2,21,5,ink,1.6);
  if(rei)coroa(-6,0,.86);
}
function baratinha(rainha,t){
  const pal=rainha?barataRainha:barata,ink=rainha?'#2c0719':'#34150a';
  legs(t,true,true,false,{ink,face:[0,0,pal[1]]});
  for(const s of [-1,1])bez(31,s*6,46,s*10,52,s*(24+3*Math.sin(t+s)),44,s*(35+3*Math.sin(t+s)),ink,2.2);
  ball(24,0,12,14,pal,ink);
  for(const s of [-1,1])eye(30,s*8,5.4,'bad');
  ball(-10,0,35,20,pal,ink);
  line([-44,0,12,0],ink,1.8);
  for(const s of [-1,1]){bez(8,s*3,-8,s*13,-26,s*14,-40,s*5,pal[3],1.6);bez(4,s*13,-8,s*17,-20,s*16,-30,s*12,pal[0]+'b5',2.2)}
  ball(9,0,12,19,pal,ink);ellipse(10,-8,5,3,'#ffffff80',.4);
  if(rainha)coroa(-14,0,.86);
}
function lagarta(rei,t){
  const pal=rei?verdeRei:verde,ink=rei?'#59230a':'#1c4a1f';
  for(let j=4;j>=0;j--){
    const x=-36+j*13,y=4*Math.sin(t-j*1.05),r=14.5-(4-j)*.9+1.1*Math.sin(t*1-j);
    for(const s of [-1,1])ellipse(x,y+s*(r-1),3.6,4.6,ink);
    ball(x,y,12.4,r,pal,ink);
    ellipse(x,y,3.4,3.8,rei?'#7b2410':'#ffe25a');
    line([x-2,y-r+2,x-4,y-r-5],ink,1.5);line([x-2,y+r-2,x-4,y+r+5],ink,1.5);
  }
  const y=3*Math.sin(t-5.2);
  for(const s of [-1,1]){bez(30,y+s*8,40,y+s*9,44,y+s*15,43,y+s*21,ink,2.4);ball(43,y+s*22,3.6,3.6,casca,ink)}
  ball(27,y,17,18,rei?['#ffd1b0','#f0703a','#cf3d22','#7b1a18','#e85b30']:['#fff2a0','#ffc23c','#f09120','#a04d10','#ffae33'],ink);
  for(const s of [-1,1]){eye(33,y+s*8.5,6.8,'bad');line([27,y+s*15,37,y+s*12],ink,2)}
  bez(42,y-3,44,y-1,44,y+1,42,y+3,ink,1.6);
  if(rei)coroa(17,y,.8);
}
// Silhueta escura e macia do mesmo quadro, usada como sombra no chão.
const sombras=new Map;
export function sombra(type,phase,skin=0){
  const n=((Math.floor(phase*14)%14)+14)%14,t=type>=0?-1:type,key=(skin>0?1:0)*1024+192+t*16+n;
  let s=sombras.get(key);
  if(!s){
    const a=pose(t,phase,skin?skin:0);s=canvas(80);const k=s.getContext('2d');
    k.globalAlpha=.34;for(const [x,y] of [[-1.5,0],[1.5,0],[0,-1.5],[0,1.5],[0,0]])k.drawImage(a,x,y,80,80);
    k.globalAlpha=1;k.globalCompositeOperation='source-in';k.fillStyle='#240c12';k.fillRect(0,0,80,80);sombras.set(key,s);
  }
  return s;
}
let renderPixels=0;
export function pose(type,phase,skin=0,scale=1){
  const n=((Math.floor(phase*14)%14)+14)%14, key=skin*1024+scale*192+type*16+n;
  let art=cache.get(key);
  if(!art){
    art=canvas(160*scale);c=art.getContext('2d');
    c.scale(scale,scale);
    c.translate(80,80);c.scale(1.4,1.4);
    c.lineCap=c.lineJoin='round';
    const t=n*tau/14;
    if(type===-4)wasp(t);
    else if(type<=-9)lagarta(type===-10,t);
    else if(type<=-7)baratinha(type===-8,t);
    else if(type<=-5)caranguejo(type===-6,t);
    else if(type<-1)beetle(type===-3,t);
    else ant(type,t,skin);
    cache.set(key,art);
    renderPixels+=art.width*art.height;
    while(renderPixels>12582912){
      const oldest=cache.keys().next().value;
      renderPixels-=cache.get(oldest).width**2;
      cache.delete(oldest);
    }
  }
  return art;
}
