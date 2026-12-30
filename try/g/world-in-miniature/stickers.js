// Same vector art for the catalogue, roundel atlas and rear-wing team strip.
// Paths are drawn directly, with no external fonts, SVGs or texture requests.
const cream='#fff8e8',ink='#10162d',pink='#ff4075';
function tools(c){
 const fill=(color,stroke,width=1)=>{
  c.fillStyle=color;c.fill();
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
 };
 const polygon=(color,...p)=>{
  c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  c.closePath();fill(color)
 };
 const disc=(x,y,r,color)=>{
  c.beginPath();c.arc(x,y,r,0,2*Math.PI);fill(color)
 };
 const grade=(y0,y1,...colors)=>{
  const g=c.createLinearGradient(0,y0,0,y1);
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
 };
 // A light die-cut keyline and a fine dark outer edge stay visible on
 // both pearl-white and midnight paint. Rounded joins limit corner bleed.
 const cut=color=>{
  c.closePath();fill(color,ink,23);fill(color,cream,16);fill(color,ink,6)
 };
 return {polygon,fill,disc,grade,cut}
}

function raio(c,{polygon,cut,grade}){
 c.beginPath();c.moveTo(24,47);c.lineTo(127,17);c.lineTo(232,47);c.lineTo(220,124);
 c.quadraticCurveTo(213,189,128,239);c.quadraticCurveTo(43,190,36,123);cut(ink);
 polygon('#384573',34,54,128,27,222,54,209,129,191,168,130,211,66,166,46,130);
 polygon('#1e2549',38,81,128,109,219,75,211,130,186,180,128,227,68,178,45,131);
 for(let i=0;i<3;i++){
  const y=76+i*19;
  polygon('#ffd447',38+i*3,y,95-i*9,y,88-i*9,y+10,40+i*3,y+10);
  polygon('#ffd447',171-i*4,y+49,210-i*5,y+49,206-i*6,y+59,165-i*4,y+59)
 }
 const bolt=[126,42,194,42,145,104,191,104,91,214,117,139,68,139];
 c.beginPath();c.moveTo(bolt[0],bolt[1]);
 for(let i=2;i<bolt.length;i+=2)c.lineTo(bolt[i],bolt[i+1]);
 c.closePath();c.strokeStyle=ink;c.lineWidth=14;c.stroke();
 polygon(grade(45,196,'#fff589','#ffda20','#ff9518'),...bolt);
 polygon('#ff9c13',91,214,147,123,97,123,169,42,194,42,145,104,191,104);
 polygon('#fffed9',126,42,169,42,131,52,68,139)
}
function chama(c,{fill,cut,grade}){
 c.beginPath();c.moveTo(138,16);
 c.bezierCurveTo(147,75,55,67,69,147);
 c.quadraticCurveTo(50,137,44,100);
 c.bezierCurveTo(6,156,38,232,117,238);
 c.bezierCurveTo(195,246,251,186,215,116);
 c.quadraticCurveTo(214,143,192,153);
 c.bezierCurveTo(217,96,191,45,138,16);
 cut(grade(55,220,'#ff6d20','#ec2424','#a7123f'));
 c.beginPath();c.moveTo(158,54);
 c.bezierCurveTo(155,114,79,108,87,177);
 c.quadraticCurveTo(57,166,52,148);
 c.bezierCurveTo(57,251,200,266,207,163);
 c.quadraticCurveTo(194,183,168,184);
 c.bezierCurveTo(173,158,204,121,158,54);
 fill(grade(64,226,'#ff8b21','#ffda23','#ff8914'));
 c.beginPath();c.moveTo(142,126);
 c.bezierCurveTo(143,168,83,170,115,213);
 c.bezierCurveTo(91,206,85,200,79,195);
 c.bezierCurveTo(100,233,165,242,180,195);
 c.bezierCurveTo(150,219,167,164,142,126);fill('#fff7a8');
 c.beginPath();c.moveTo(142,37);c.quadraticCurveTo(110,68,95,95);
 c.quadraticCurveTo(147,56,142,37);fill(cream)
}
function poente(c,{disc,polygon,cut,grade}){
 c.beginPath();c.arc(128,128,111,0,Math.PI*2);cut('#251844');
 disc(128,128,106,grade(30,225,'#722873','#412353','#171730'));
 c.save();c.clip();
 disc(128,128,84,grade(40,166,'#ffe466','#ff7250','#ff227b'));
 c.fillStyle='#60236c';
 for(let i=0;i<5;i++)c.fillRect(40,90+i*14,176,2+i*1.24);
 for(const [x,y,r] of [[69,58,10],[188,66,7],[33,124,6],[207,97,9]]){
  polygon(cream,x,y-r,x+2,y-2,x+r,y,x+2,y+2,x,y+r,x-2,y+2,x-r,y,x-2,y-2)
 }
 polygon('#e493ff',10,172,57,115,89,138,127,88,164,134,186,112,250,168,245,228,7,228);
 polygon('#382870',12,173,56,121,89,149,127,98,168,146,187,119,244,175,235,236,12,236);
 polygon(cream,83,149,127,88,157,126,131,112,133,128,114,119);
 polygon('#aa7aff',11,174,57,115,50,138,74,137,31,181);
 polygon('#ae83fc',101,172,132,133,151,151,186,114,171,148,192,139,219,172);
 polygon('#201437',13,184,66,157,103,178,163,145,196,169,241,154,239,241,16,241);
 polygon(pink,64,222,154,168,181,168,126,184,161,185,108,219);
 polygon('#ffc35c',80,228,149,187,113,186,149,176,138,183,160,185,109,220);
 c.restore()
}
function cobra(c,{polygon,cut,fill,disc,grade}){
 c.beginPath();c.moveTo(51,230);c.lineTo(64,201);
 c.bezierCurveTo(70,174,12,144,24,89);
 c.bezierCurveTo(35,40,97,9,159,26);
 c.lineTo(192,44);c.lineTo(228,60);c.lineTo(236,92);
 c.lineTo(210,111);c.lineTo(199,153);c.lineTo(171,124);
 c.lineTo(140,118);c.lineTo(156,152);c.lineTo(204,174);c.lineTo(179,206);
 c.lineTo(137,203);c.lineTo(131,235);cut(ink);
 c.beginPath();c.moveTo(64,219);c.bezierCurveTo(104,173,20,136,36,85);
 c.quadraticCurveTo(67,24,144,34);c.lineTo(185,52);c.lineTo(128,71);
 c.quadraticCurveTo(80,77,89,116);c.lineTo(121,181);c.lineTo(120,224);
 fill(grade(36,210,'#c9fc32','#40db51','#00a488'));
 polygon('#008d72',57,58,109,47,84,66,115,62,73,107,86,150,51,111);
 polygon('#9df63b',74,82,108,37,158,41,221,67,227,88,201,102,137,100,106,125,93,113,117,85);
 polygon('#31d040',156,75,221,67,227,86,201,101,159,97,129,103);
 polygon(ink,81,54,188,66,163,94,119,87);
 polygon('#ffb31d',110,66,171,71,152,84,127,79);
 polygon(ink,139,65,147,68,143,86);
 polygon(ink,206,74,217,75,213,86,207,84);
 polygon('#ff4660',124,130,145,160,178,177,140,169);
 polygon('#8af348',109,136,140,173,192,177,174,195,132,191,115,171);
 polygon(cream,174,109,207,107,195,140);
 polygon(cream,147,109,164,111,164,128);
 polygon(cream,154,41,211,65,170,58);
 for(let j=0;j<3;j++)polygon(ink,44+7*j,111+23*j,65+9*j,119+23*j,74+9*j,135+23*j)
}
const art=[null,raio,chama,poente,cobra];
export function drawSticker(c,id){
 if(!Number.isInteger(id)||!art[id])return;
 c.save();c.lineJoin='round';c.lineCap='round';art[id](c,tools(c));c.restore()
}

const teams=[null,['RAIO','#ffc619'],['CHAMA','#ff5e2c'],['POENTE',pink],['COBRA','#73ee3e']];
export function drawBanner(c,id){
 if(!Number.isInteger(id)||!teams[id])return;
 const [label,accent]=teams[id],{polygon}=tools(c);
 c.save();c.beginPath();c.rect(0,0,256,64);c.clip();
 c.fillStyle=ink;c.fillRect(0,0,256,64);
 for(const x of [-13,5,223,241]){
  polygon(x===5||x===223?accent:cream,x+21,0,x+34,0,x+13,64,x,64)
 }
 c.fillStyle=cream;c.textAlign='center';c.textBaseline='middle';
 c.font='italic 900 52px Arial, "DejaVu Sans", sans-serif';
 c.fillText(label,127,34,174);c.restore()
}
