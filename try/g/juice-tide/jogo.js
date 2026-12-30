const icons={
 bulb:'<path d="M10 22c0-5-5-5-5-12a11 10 0 1 1 22 0c0 7-5 7-5 12zm1 3h10v3H11zm2 5h6a4 3 0 0 1-6 0" fill="#fff9cc"/><path d="M13 19v-4l-3-5 6 2 6-2-3 5v4" fill="none" stroke="#ef9714" stroke-width="2" stroke-linecap="round"/>',
 pause:'<rect x="7" y="5" width="6" height="22" rx="2"/><rect x="19" y="5" width="6" height="22" rx="2"/>',
 sound:'<path d="M2 13q0-2 2-2h4l7-6q2-1 2 1v20q0 2-2 1l-7-6H4q-2 0-2-2z"/><path d="M21 10q6 6 0 12m4-16q10 10 0 20" fill="none" stroke="white" stroke-linecap="round" stroke-width="3.3"/>',
 mute:'<path d="M2 13q0-2 2-2h4l7-6q2-1 2 1v20q0 2-2 1l-7-6H4q-2 0-2-2z"/><path d="M21 12l8 8m-8 0 8-8" fill="none" stroke="white" stroke-linecap="round" stroke-width="3.2"/>',
 undo:'<path d="M14 4Q14 2 12 3L1 12Q0 13 1 14L12 23Q14 24 14 22V17Q26 17 27 28Q28 31 30 27Q34 10 14 10Z"/>',
 swap:'<path d="M3 8h16V4q0-2 2-1l9 7q1 1 0 2l-9 7q-2 1-2-1v-4H3q-2 0-2-3t2-3M29 24H13v4q0 2-2 1l-9-7q-1-1 0-2l9-7q2-1 2 1v4h16q2 0 2 3t-2 3"/>',
 book:'<path d="M1 5q7-3 14 1v22q-7-4-14-1zm16 1q7-4 14-1v22q-7-3-14 1z"/><path d="M5 11q3-1 6 0M5 16q3-1 6 0M21 11q3-1 6 0M21 16q3-1 6 0" fill="none" stroke="#379547" stroke-width="2" stroke-linecap="round"/>',
 stall:'<path d="M5 3h22l4 9q0 7-7.5 3-4 4-7.5 0-4 4-7.5 0Q1 19 1 12zM4 18h4v8h16v-8h4v11H4z"/><path d="M11 4L9 12m12-8 2 8" fill="none" stroke="#ff7940" stroke-width="3"/>'
};
function svg(k){return '<svg viewBox="0 0 32 32" fill="white" aria-hidden="true">'+icons[k]+'</svg>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',svg(el.dataset.icon)));
let homeBack=false,ready=false,audioOn=true,modal='',last=0,acc=0,pid=null,lastTick=-1,saveTick=0,finishAt=0,toastId,mem=true;
const key='mare.sucos.save.v1';
let game=new Game();
let recovered=false;
try{
 const current=localStorage.getItem(key);
 if(current){
  let loaded=false;
  try{const data=JSON.parse(current);loaded=game.load(data);if(loaded)audioOn=data.sound!==false}catch(_){}
  if(!loaded){
   const prior=localStorage.getItem(key+'.ok');
   recovered=true;
   if(prior){try{const data=JSON.parse(prior);if(game.load(data))audioOn=data.sound!==false}catch(_){}}
  }
 }
}catch(_){mem=false}
function save(){
 if(!ready||game.s.shot)return;
 storeGame(game)
}
function storeGame(source){
 try{
  const serialized=JSON.stringify({state:source.s,previous:source.previous,sound:audioOn});
  const prior=localStorage.getItem(key);
  if(!recovered&&prior&&prior!==serialized){
   try{localStorage.setItem(key+'.ok',prior)}catch(_){}
  }
  localStorage.setItem(key,serialized);
  mem=true
 }catch(_){mem=false}
}
// A WebView may be discarded after a fold or app switch. Settle a private
// copy, so the checkpoint is playable even when Android kills us mid-shot.
// The active scene keeps its exact position if the process survives.
function saveOnHide(){
 if(!ready)return;
 if(!game.s.shot&&!launch){save();return}
 try{
  const copy=new Game();
  copy.s=JSON.parse(JSON.stringify(game.s));copy.previous=game.previous;
  if(launch){
   for(let j=0;j<launch.ticks;j++)copy.step();
   copy.fire(launch.a,launch.p)
  }
  for(let j=0;j<720&&copy.s.shot;j++)copy.step();
  if(!copy.s.shot)storeGame(copy)
 }catch(_){mem=false}
}
function toast(msg){clearTimeout(toastId);$('message').textContent=msg;$('message').style.opacity=1;toastId=setTimeout(()=>$('message').style.opacity=0,1900)}
function picture(k){
 // Only encode previews put in the DOM. The board uses the original canvases.
 const spr=sprites[k];
 if(!spr.url)spr.url=spr.toDataURL('image/webp',.93);
 return '<span class="pic" role="img" aria-label="'+drinks[k]+'" style="width:100%;height:100%;background:center/contain no-repeat url('+spr.url+')"></span>'
}
function fruitDisplay(k,inCup){
 return '<span class="fruit'+(inCup?' in':'')+'"><img alt="'+fruitNames[k]+(inCup?' no copo':'')+'" src="'+fruitPics[k]+'"></span>'
}
// Each prop owns its paint IDs, including when two menus show the same item.
function gearIcon(id) {
  const key='gear7-'+(gearIcon.serial=(gearIcon.serial||0)+1)+'-';
  const ink='#442748', ocean='#13476b', brown='#8b4119', white='#fff';
  let defs='', body='';
  const paint=(name,colors,axis='v')=>{
    const radial=axis==='r', tag=radial?'radialGradient':'linearGradient';
    const pos=radial?'cx="35%" cy="22%" r="79%"':axis==='h'?'x2="1" y2="0"':axis==='d'?'x2=".45" y2="1"':'x2="0" y2="1"';
    defs+='<'+tag+' id="'+key+name+'" '+pos+'>'+colors.split(' ').map((c,i,a)=>'<stop offset="'+i/(a.length-1)+'" stop-color="#'+c+'"/>').join('')+'</'+tag+'>';
    return 'url(#'+key+name+')';
  };
  const attr=(f,s,w,o)=>' fill="'+(f||'none')+'"'+(s?' stroke="'+s+'" stroke-width="'+w+'"':'')+(o<1?' opacity="'+o+'"':'')+'/>';
  const path=(d,f,s,w=3,o=1)=>body+='<path d="'+d+'"'+attr(f,s,w,o);
  const line=(d,c=white,w=2.6,o=1)=>path(d,null,c,w,o);
  const oval=(x,y,rx,ry,f,s,w=3,o=1)=>body+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'"'+attr(f,s,w,o);
  const disc=(x,y,r,...args)=>oval(x,y,r,r,...args);
  const group=t=>body+='<g transform="'+t+'">';
  const end=()=>body+='</g>';
  const flash=(x,y,s=1)=>{
    group('translate('+x+' '+y+') scale('+s+')');
    path('M0-9Q1-1 7 0Q1 1 0 9Q-1 1-7 0Q-1-1 0-9Z','#fffdea','#ffb513',1.4); end();
  };
  const gold=paint('a','ffffbc ffe969 ffbb11 ed7211','d');
  const band=paint('b','df7010 ffd52c fffbbc ffc62c f68d06 ffd138','h');
  const glass=paint('c','79ddec e7fffc b3f9ff 70dbee 379bce','h');
  const teal=paint('t','76ffed 14e2d4 05adbd 08739c','r');
  defs+='<radialGradient id="'+key+'shade"><stop stop-color="#48203b" stop-opacity=".48"/><stop offset="1" stop-color="#492542" stop-opacity="0"/></radialGradient>';
  oval(48,85,id==='blender'||id==='jar'?35:47,9,'url(#'+key+'shade)');
  if(id==='ice'){
    const cube=(x,y,r,s)=>{
      group('translate('+x+' '+y+') rotate('+r+') scale('+s+')');
      path('M-14-7Q-14-10-11-11L0-15Q2-16 5-14L13-9Q15-8 15-5L14 7Q14 10 11 11L1 15Q-1 16-4 14L-12 10Q-14 9-14 6Z',glass,'#2379a5',2.7);
      path('M-12-8L2-13L13-7L-1-2Z','#edffff');
      path('M-1 0L13-5L12 8L-2 14Z','#389de3',null,0,.67);
      line('M-11-6L-2-2L11-6M-2-2L-3 9',white,2.5);
      line('M-10-2v5','#fff',2.6); end();
    };
    path('M10 39L8 21Q8 14 16 14H80Q87 14 87 22L85 38Z',teal,ink,3.7);
    path('M14 36V22Q14 19 19 19H76Q81 19 81 23V36Z','#146389','#96fff0',2);
    path('M7 42L14 30Q16 27 21 27H75Q80 27 82 30L89 42L81 55H14Z','#144a6d',ink,3);
    path('M9 43H87L82 76Q81 84 74 84H22Q15 84 14 76Z',teal,ink,3.7);
    path('M12 49H85L83 58H13Z','#016693',null,0,.6);
    line('M17 58L19 73Q19 78 25 78H30','#aaffed',3.2);
    line('M78 63L76 74Q76 78 71 78H65','#03658c',4);
    cube(31,30,-22,1.06); cube(62,27,16,1.04); cube(46,36,-5,.94);
    path('M9 41H87Q91 41 91 46L90 49Q89 53 85 53H11Q6 53 6 49L5 46Q5 41 9 41Z',glass,ink,3.4);
    line('M10 44H85',white,3.4);
    for(const x of [21,75]){
      group('translate('+x+' 0)');
      path('M-6 46Q-6 44-4 44H4Q6 44 6 46L5 57Q5 59 2 59H-2Q-5 59-5 57Z',gold,brown,2.2);
      line('M-3 47H3','#fffdd7',2); line('M-2 55H2',brown,2); end();
    }
    for(const [y,c,w] of [[69,'#006894',4.8],[67,white,3.2]]){
      for(let a=0;a<360;a+=60){
        group('translate(48 '+y+') rotate('+a+')');
        line('M0 0V-12M-3.4-9L0-6L3.4-9',c,w); end();
      }
    }
    flash(43,14,.9);
  } else if(id==='blender'){
    const coral=paint('red','ffbe4b ff6932 f52f24 b81740','r');
    const pink=paint('pink','ffb1be ff597f fe155a bd155a','d');
    path('M63 21H75Q87 21 84 34L81 45Q79 53 68 53H60L61 44H69Q73 44 74 40L76 33Q77 29 73 29H64Z',glass,ink,3.4);
    line('M70 24H76Q83 24 81 32',white,2.2);
    path('M16 17H69L62 53Q61 60 52 61H35Q27 61 26 53L21 27L14 21Q11 17 16 17Z',glass,ink,3.6);
    path('M25 28C38 19 48 36 63 27L59 51Q59 56 53 56H35Q30 56 30 51Z',pink,'#b91951',1.8);
    path('M25 28C37 18 47 36 63 27C56 39 32 28 25 28Z','#ffd3d0');
    line('M54 39H59M55 45H58M55 33H60','#8d1849',2.1);
    line('M28 22L32 43M33 48L33.5 50',white,3.4,.85);
    disc(40,36,2.5,'#ffbfc2'); disc(45,42,1.7,'#ffbfc2');
    path('M34 13L36 8Q37 5 41 5H50Q54 5 55 8L56 13Z',gold,ink,2.9);
    path('M18 18Q17 11 27 11H61Q70 11 70 18L69 20H19Z',coral,ink,3.2);
    line('M24 15H43','#ffe5a6',2.4);
    path('M27 57Q24 59 23 65L18 77Q15 86 24 86H66Q74 86 71 77L65 63Q63 57 59 57Z',coral,ink,3.7);
    path('M26 54H63V60Q62 63 59 63H30Q26 63 26 59Z',band,ink,2.9);
    path('M20 79H70L71 82Q72 86 66 86H23Q18 86 19 82Z',band,ink,2.7);
    line('M30 66Q28 66 26 73','#ffda94',3.4);
    disc(45,73,10.1,gold,ink,2.6);
    disc(45,73,6.3,teal,ocean,1.9);
    line('M45 73L48 69',white,2.4);
    disc(60,72,2.5,'#ffff98',brown,1.3);
    flash(17,35,.72);
  } else if(id==='press'){
    const fruit=paint('peel','fffd85 ffbb0d ff8100 ef4100','r');
    const juice=paint('juice','ffef58 ffb10d ff7200');
    const green=paint('lime','f3ff85 a3ec2a 45bd24 128354','r');
    path('M68 51H82Q91 51 88 61L86 70Q84 76 75 76H64L65 69H74Q78 69 79 65L80 61Q81 58 77 58H68Z',glass,ink,3.3);
    path('M10 45H76L72 74Q71 85 62 85H32Q23 85 21 76L16 55L8 49Q5 45 10 45Z',glass,ink,3.6);
    path('M21 59Q31 55 45 59T70 58L68 74Q67 81 61 81H32Q26 81 25 75Z',juice,'#c56511',1.7);
    line('M25 60Q33 58 42 61T67 60','#ffffa1',2.6);
    line('M23 54L27 70M28.5 75L29 76',white,3.8,.88);
    line('M61 66H66M61 73H65',brown,2.2);
    oval(46,46,36,10,green,ink,3.5);
    oval(46,44,30,7,'#187947','#e8ff7b',2.5);
    path('M28 45L37 28Q46 15 55 28L64 45Q48 53 28 45Z',gold,brown,2.6);
    line('M35 44L41 33M46 46V32M57 44L51 33','#fffdec',3.7);
    group('rotate(-15 46 30)');
    path('M20 32C21 0 70 0 72 32Q73 35 68 36Q45 41 24 36Q19 35 20 32Z',fruit,brown,3.2);
    path('M21 31Q45 36 71 31Q73 36 68 37Q44 42 24 37Q20 36 21 31Z','#fff5b4',brown,2.1);
    line('M28 24Q32 17 39 16','#fffcb1',3.5);
    disc(61,24,1.8,'#ed6403'); disc(57,27,1.2,'#ed6403');
    end();
    path('M54 13Q62 0 81 7Q74 21 54 13Z',green,'#305823',2.3);
    line('M57 13L70 9','#eaff7a',1.9);
    path('M16 28Q4 26 10 15Q19 19 16 28Z',gold,brown,1.8);
    disc(8,34,3.3,gold,brown,1.6);
    flash(80,32,.82);
  } else if(id==='jar'){
    const coin=(x,y,s,a)=>{
      group('translate('+x+' '+y+') rotate('+a+') scale('+s+')');
      disc(0,1,16,band,'#84331c',2.6);
      disc(0,-1,15,gold,'#ab5006',1.6);
      disc(0,-1,11.6,'#ffae09','#fff5a1',1.9);
      path('M0-11L3-5L10-4L5 1L6 8L0 5L-6 8L-5 1L-10-4L-3-5Z','#fff989','#c15a00',1.9);
      line('M-12-8Q-9-14-3-14','#fff',2.1); end();
    };
    path('M25 25H71L70 34C69 40 81 39 81 53L79 74Q78 86 67 86H29Q18 86 17 74L15 53C15 39 27 40 26 34Z',glass,ink,3.6);
    path('M29 35H67Q65 40 72 45Q77 49 76 58L74 74Q73 81 66 81H30Q23 81 22 74L20 56Q19 48 26 43Q31 40 29 35Z','#4c9ac0','#ebffff',2);
    path('M29 38H67Q65 40 72 45Q76 48 75 58Q49 68 21 59Q19 49 26 44Q31 40 29 38Z','#9bf4eb');
    coin(33,65,.76,-30); coin(62,66,.8,15);
    coin(38,53,.75,-15); coin(62,52,.69,20);
    coin(48,62,1.06,3);
    line('M25 46Q19 49 21 59L22 67M23 73L24 75',white,3.9,.92);
    line('M73 48Q78 54 74 68','#e9ffff',3.4,.86);
    path('M22 24H74V31Q74 35 69 35H27Q22 35 22 31Z',band,ink,2.9);
    oval(48,24,26,6,glass,ink,2.8);
    oval(48,24,21,3.5,ocean);
    coin(48,15,.76,-17);
    path('M26 25Q48 31 70 25L69 29Q49 34 27 29Z',band);
    line('M27 26Q40 30 68 27','#fffec5',2);
    flash(78,19,1.05); flash(13,34,.76); flash(66,66,.84);
  } else if(id==='tray'){
    const pink=paint('berry','ff9ebb ff355f eb1754 be1345','d');
    const orange=paint('oj','fff372 ffbd0c ff8705 ef4413','d');
    const green=paint('green','edff7e 8ee81b 109a35','d');
    path('M5 67Q4 85 48 86Q92 85 91 67Z',band,ink,3.6);
    oval(48,67,43,14,gold,ink,3.3);
    oval(48,67,37,10,'#ce600b','#fff49b',2.1);
    oval(48,67,33,7,'#833738',null,0,.68);
    const drink=(x,y,s,angle,juice,surface,fruit,peel,straw)=>{
      group('translate('+x+' '+y+') rotate('+angle+') scale('+s+')');
      path('M-17-46L-12-5Q-11 2 0 2T12-5L17-46Z',glass,ink,3.3);
      path('M-13-40L-9-6Q0 0 9-6L13-40Z',juice);
      line('M-12-40Q0-35 12-40',surface,3.3);
      oval(0,-46,17,4.6,glass,ink,2.9);
      oval(0,-46,14,2.7,juice);
      const bend='M3-46L9-61L19-64';
      line(bend,ink,6.4); line(bend,straw,3.9); line('M7-54L8-57',white,2.8);
      line('M-10-37L-8-22M-7-17V-15',white,3.1,.92);
      line('M-6-4Q0-2 7-4',white,2);
      disc(3,-30,2.8,surface); disc(6,-23,1.5,surface);
      disc(-13,-47,10.7,fruit,peel,2.4);
      disc(-13,-47,8,fruit,'#fffbc3',1.9);
      for(let a=0;a<180;a+=60){
        group('rotate('+a+' -13 -47)');
        line('M-13-55V-39','#fffcba',1.6); end();
      }
      end();
    };
    drink(62,65,.89,5,orange,'#fff681',green,'#326825','#ff426a');
    drink(32,71,.97,-7,pink,'#ffbdb5',orange,brown,'#38e7d1');
    line('M12 72Q18 77 38 78','#fffec6',2.3);
    flash(78,52,.93); flash(56,82,.83);
  } else return '';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round"><defs>'+defs+'</defs>'+body+'</svg>';
}

// The balance already includes tips. Nothing to transfer between wallets.
// Beach selection and travel. Prices are paid once in coins earned in play.
const mapSymbol='<svg viewBox="0 0 40 36" aria-hidden="true"><path d="M2 8l12-5 12 5 12-5v26l-12 5-12-5-12 5z" fill="#ffe189" stroke="#fffad2" stroke-width="2" stroke-linejoin="round"/><path d="M3 25L14 13l12 9 11-7v13l-11 5-12-5-11 5z" fill="#30cabb"/><path d="M14 4v24l12 5V8z" fill="#864214" opacity=".3"/><path d="M23 3a8 8 0 0 0-8 8c0 5 8 13 8 13s8-8 8-13a8 8 0 0 0-8-8z" stroke="#fffcd7" stroke-width="1.7" fill="#ff4d24"/><circle cx="23" cy="11" r="3.15" fill="#fff7ce"/></svg>';
const shoreTips=[
 'Rebata nas laterais e aproveite a abertura entre as barreiras.',
 'As pranchas cruzam o balcão na diagonal. Espere o caminho abrir antes de soltar.',
 'As boias giram em volta das âncoras. Elas devolvem o copo com força, então experimente puxar menos.',
 'Os troncos giram na correnteza e amortecem o impacto. Mire no espaço entre as pontas.'
];
// The forecast is an inspection view. It never changes the active clock.
const skyNames={sun:'Sol',rain:'Chuva',breeze:'Vento forte',cloud:'Nublado',dusk:'Pôr do sol'};
const skyMode=w=>w.rain>.04?'rain':w.cloud>.47?'cloud':w.sunset>.36?'dusk':Math.round(Math.abs(w.wind))>=18?'breeze':'sun';
const windNumber=w=>Math.round(Math.abs(w.wind));
const skyTime=w=>{
 const mins=Math.floor(w.minute+.00001);
 return String(Math.floor(mins/60)).padStart(2,'0')+':'+String(mins%60).padStart(2,'0')
};
const windCaption=w=>windNumber(w)?'Vento de '+windNumber(w)+' km/h para a '+(w.wind>0?'direita':'esquerda'):'Sem vento';
function skyGlyph(mode){
 const sun='<path stroke="#ffec80" stroke-width="3" stroke-linecap="round" d="M18 2v3m0 24v3M3 17h3m24 0h3M7 6l2 2m18 18 2 2M7 28l2-2M27 8l2-2"/><circle cx="18" cy="17" r="9.6" fill="#ffb014" stroke="#fff78f" stroke-width="2"/><path d="M10 16Q13 5 24 12L17 15l-7 4Z" fill="#ffdf31"/><path d="M12 14Q14 11 17 11" stroke="#fffbd1" stroke-width="2.3" fill="none" stroke-linecap="round"/>';
 const cloud='<path fill="#b2e9ff" stroke="#fff" stroke-width="1.8" d="M7 21C0 21 0 10 8 10C9-1 25 0 26 10C35 7 37 21 29 21Z"/><path fill="white" d="M5 18C2 15 5 11 10 12C11 3 20 2 24 10C16 7 19 17 5 18Z"/>';
 const wind='<path d="M3 14h19q7 0 6-5c-1-4-7-4-8 0M6 20h23q5 0 5-5M3 26h16q8 0 5 5" stroke="#f2ffff" fill="none" stroke-width="3.2" stroke-linecap="round"/>';
 const content=mode==='sun'?sun:mode==='dusk'?'<g transform="translate(0 4)">'+sun+'</g><path fill="#f66c28" stroke="#ffffb0" stroke-width="1.75" d="M7 22a11 11 0 0 1 22 0Z"/><path d="M2 23h32M7 28h21M13 32h11" stroke="#ffdea1" stroke-width="2.5" stroke-linecap="round"/>':mode==='breeze'?'<g transform="translate(0 -2) scale(.56)">'+sun+'</g>'+wind:mode==='rain'?cloud+'<path d="M10 25l-3 6M19 25l-3 7M28 25l-3 6" stroke="#77ecff" stroke-width="3.4" stroke-linecap="round"/>':'<g transform="translate(0 5)">'+cloud+'</g>';
 return '<svg viewBox="0 0 36 36" aria-hidden="true">'+content+'</svg>'
}
function breezeArrow(w){
 if(windNumber(w)===0)return '<svg aria-hidden="true" viewBox="0 0 35 18"><circle cx="17.5" cy="9" r="4" fill="currentColor"/></svg>';
 return '<svg aria-hidden="true" viewBox="0 0 35 18" style="transform:scaleX('+Math.sign(w.wind)+')"><path d="M1 5H15M5 13h11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" opacity=".74"/><path d="M8 7H21L18 1Q17.7 0 19 0L34 8Q35 9 34 10L19 18Q17.7 18 18 17L21 11H8Q5 9 8 7" fill="currentColor"/></svg>'
}
let dialCache='';
function updateSkyDial(w){
 const el=$('weather'),mode=skyMode(w),time=skyTime(w),speed=windNumber(w);
 const code=mode+'/'+time+'/'+Math.sign(w.wind)*speed;
 if(dialCache===code)return;
 dialCache=code;
 if(el.dataset.mode!==mode){
  el.dataset.mode=mode;
  $('skyIcon').innerHTML=skyGlyph(mode)
 }
 $('timeNow').textContent=time;
 const windCode=''+(speed*Math.sign(w.wind));
 if(el.dataset.wind!==windCode){
  el.dataset.wind=windCode;$('wxVane').innerHTML=breezeArrow(w);
  $('windNow').textContent=speed;el.classList.toggle('gust',speed>=18)
 }
 el.setAttribute('aria-label','Previsão do dia · '+time+' · '+skyNames[mode]+' · '+windCaption(w))
}
const views9=new Map();
function viewOfBeach(id,w){
 const mood=w.cloud>.5?'rain':w.sunset>.5?'dusk':'noon';
 const key=id+mood;
 if(!views9.has(key)){
  if((id===2&&mood==='dusk')||(id!==2&&mood==='noon'))return coastPics[id];
  const pic=document.createElement('canvas');pic.width=806;pic.height=403;
  coastLayer(pic.getContext('2d'),id,mood,0,0,806,!id?448:403);
  views9.set(key,pic.toDataURL('image/webp',.91))
 }
 return views9.get(key)
}
function forecastTimes(s){
 const w=weatherAt(s);
 const sample=p=>skyAt(s.island,s.day,p*weatherSpan);
 let gust=null,bright=null;
 for(let j=0;j<=160;j++){
  const x=sample(j/200);
  if(x.cloud>.45||x.rain>.03)continue;
  if(!gust||Math.abs(x.wind)>Math.abs(gust.wind))gust=x;
  if(!bright||Math.abs(x.wind)<Math.abs(bright.wind))bright=x
 }
 return [w,...[bright,gust,sample(w.peak),sample(.935)].sort((a,b)=>a.minute-b.minute)]
}
function forecastView(s,choice=0){
 const beach=beaches[s.island];
 const hours=forecastTimes(s),w=hours[choice],mode=skyMode(w),speed=windNumber(w);
 const tab=(x,i)=>'<button data-do="clock-'+i+'" aria-pressed="'+(i===choice)+'" aria-label="'+(i?skyTime(x):'Agora')+', '+skyNames[skyMode(x)]+', '+windCaption(x)+'"><b>'+(i?skyTime(x):'Agora')+'</b><span>'+skyGlyph(skyMode(x))+'</span><small>'+breezeArrow(x)+windNumber(x)+'</small></button>';
 const line=speed<5?'Com pouco vento, o copo segue quase em linha reta.':(speed>=18?'Mire mais ':'Mire um pouco ')+(w.wind>0?'à esquerda':'à direita')+' para compensar o vento. Quanto mais longo o percurso, maior o desvio.';
 return '<div class="storeTop"><h2>'+beach.name+'</h2><button aria-label="Fechar previsão" data-do="close">×</button></div>'+
  '<div class="previewSky"><div class="vista"><canvas id="wideSky" width="820" height="410"></canvas></div>'+
  '<div class="localTime"><span>'+skyGlyph(mode)+'</span><div><b>'+skyNames[mode]+'</b><small>Dia '+s.day+' · '+skyTime(w)+'</small></div></div></div>'+
  '<div class="skyBody"><h3>Previsão do dia</h3><div class="timeCards">'+hours.map(tab).join('')+'</div>'+
  '<div class="windNote"><b>'+breezeArrow(w)+windCaption(w)+'</b><p>'+line+'</p></div>'+
  '<p class="wxNote">A linha pontilhada já mostra a curva do copo. A direção e a força do vento se mantêm durante cada lançamento.</p>'+
  '<button class="action go" data-do="close">Voltar ao balcão</button></div>'
}
function paintForecast(s,i){
 const wx=forecastTimes(s)[i],canvas=$('wideSky'),c=canvas.getContext('2d');
 skyBlend(c,s.island,wx,0,0,820,s.island?410:459);
 const pane=canvas.parentNode;
 if(wx.rain>.04){
  pane.classList.add('showers');
  pane.style.setProperty('--rainSkew',Math.round(-wx.wind*.69)+'deg');
 }
}

const mapCard=(id,b,s)=>{
 const here=s.island===id,open=!!(s.pass&1<<id),local=here?s:s.voyages[id];
 const wx=local?weatherAt({...local,island:id}):skyAt(id,1,0);
 const label=here?'Aqui':open?'Viajar':'<i class="coin"></i>'+b.cost;
 const status=here?'current':open?'unlocked':s.cash>=b.cost?'afford':'';
 const line=local?'Dia '+local.day+' · '+(local.won?'Concluído':local.done+'/'+local.targets.length+' pedidos'):b.region;
 return '<button data-do="beach-'+id+'" class="postcard '+status+'"><img class="coastPhoto" alt="" src="'+viewOfBeach(id,wx)+'">'+
  '<span class="mapSky">'+skyGlyph(skyMode(wx))+skyTime(wx)+'</span>'+
  '<span class="route"><small>'+line+'</small><b>'+b.name+'</b><span class="fruitTags">'+b.fruit.map(f=>'<img alt="" src="'+fruitPics[f]+'">').join('')+(id?b.fruit.map(f=>fruitNames[f]).join(' e '):'Barraca inicial')+'</span></span>'+
  '<span class="fare">'+label+'</span></button>'
};
function mapPage(s){
 return '<div class="storeTop"><h2>Praias</h2><span class="wallet"><i class="coin"></i>'+s.cash+'</span><button aria-label="Fechar mapa" data-do="close">×</button></div>'+
 '<div class="itinerary">'+beaches.map((b,i)=>mapCard(i,b,s)).join('')+'</div>'+
 '<div class="mapMessage">Escolha uma praia. As filas ficam pausadas enquanto você viaja.</div>'
}
function shorePage(id,s){
 const b=beaches[id],home=s.island===id,open=!!(s.pass&1<<id),local=home?s:s.voyages[id];
 const deficit=b.cost-s.cash;
 const wx=local?weatherAt({...local,island:id}):skyAt(id,1,0);
 const action=home?'Continuar':open?'Viajar':deficit>0?'Faltam '+deficit+(deficit===1?' moeda':' moedas'):'Abrir e viajar · '+b.cost+' moedas';
 const list=b.ids.length?b.ids:[9,15,12];
 const headline=local?'Dia '+local.day+' · '+local.done+'/'+local.targets.length+' pedidos':b.region+' · Nova barraca';
 return '<div class="storeTop"><h2>'+b.name+'</h2><span class="wallet"><i class="coin"></i>'+s.cash+'</span><button aria-label="Fechar" data-do="close">×</button></div>'+
  '<div class="shoreView"><img class="coastPhoto" src="'+viewOfBeach(id,wx)+'" alt=""><div class="hosts">'+b.faces.slice(0,3).map(f=>'<img src="'+facePics[f]+'" alt="">').join('')+'</div>'+
  '<div class="stationName">'+b.kiosk+'</div></div>'+
  '<div class="details"><div class="over">'+headline+'</div>'+
  '<p class="localRule"><b>'+b.obstacle+'</b>'+shoreTips[id]+'</p>'+
  '<div class="locals">'+list.map(k=>'<div><span>'+picture(k)+'</span><div><b>'+drinks[k]+'</b><small>'+recipes[k-9][1].map(f=>fruitNames[f]).join(' + ')+'</small></div></div>').join('')+'</div></div>'+
  '<div class="mapChoice"><button class="action go" data-do="go-'+id+'" '+(!open&&deficit>0?'disabled':'')+'>'+action+'</button>'+
  '<button class="plain" data-do="atlas">Voltar ao mapa</button></div>'
}
function sailTo(id){
 const s=game.s;if(s.shot)return;
 if(id===s.island)return pressed('close');
 const newPlace=!(s.pass&1<<id);
 if(newPlace&&!game.unlock(id))return;
 if(!game.travel(id))return;
 const state=game.s;
 som.play('serve',.78);tutorial=state.first&&state.day===1;
 menuShow(state.won?'win':state.lost?'lost':'');
 if(!modal){
  const el=$('reward');el.textContent=beaches[id].name+' · Dia '+state.day;
  el.hidden=false;el.classList.remove('show');void el.offsetWidth;el.classList.add('show')
 }
}

$('mapIcon').innerHTML=mapSymbol;
const shopTabs=[['gear','Equipar'],['fruit','Frutas'],['book','Receitas'],['bar','Balcão']];
let storeTab='gear',storeFlash='',shopScroll=0;
function canImprove(s){
 return equipment.some(e=>!hasGear(s,e.id)&&s.cash>=e.cost)||
  market.some((f,i)=>!(s.fruits&1<<i)?s.cash>=f.cost:!(s.book&1<<i)&&s.cash>=f.premium)
}
function stallStage(s){
 const {rank,count,next}=stallRank(s);
 const available=equipment.filter(e=>hasGear(s,e.id));
 const stock=[0,2,3,...market.map((f,i)=>i+40).filter(k=>s.fruits&(1<<(k-40)))];
 if(s.island)stock.push(...beaches[s.island].fruit);
 const offerings=stock.slice(-4);
 const glasses=available.length?[0,3]:[0,2,3,1];
 const title=s.island?beaches[s.island].kiosk:['Pé na areia','Quiosque','Brisa do mar','Praia dourada','Paraíso tropical'][rank-1];
 return '<div class="kiosk coast'+s.island+' rank'+rank+'"><div class="landscape"></div><div class="awning"></div>'+
 '<div class="level"><b><span>★</span> Nível '+rank+' · '+title+'</b><em>'+(next?(next-count===1?'Falta 1 melhoria':'Faltam '+(next-count)+' melhorias'):'Nível máximo')+'</em></div>'+
 '<div class="shelf"><div class="crate">'+offerings.map(k=>'<img alt="" src="'+fruitPics[k]+'">').join('')+'</div>'+
 '<div class="tools">'+available.map(e=>gearIcon(e.id)).join('')+'</div>'+
 '<div class="menuGlasses">'+glasses.map((k,j)=>'<span>'+picture(s.island&&j<2?beaches[s.island].ids[j]:j===0&&s.fruits?specials(s).slice(-1)[0]:k)+'</span>').join('')+'</div></div></div>'
}
function marketView(s){
 let content='';
 const row=(id,image,name,detail,price,status='',locked=false)=>{
  const ready=status&&status!=='Usar'&&!locked;
  const text=status||'<i class="coin"></i>'+price;
  return '<div class="offer" data-sku="'+id+'"><div class="itemArt">'+image+'</div><div class="about"><b>'+name+'</b><small>'+detail+'</small></div>'+
  '<button class="purchase '+(ready?'installed':locked?'requires':price>s.cash?'saveUp':'')+'" data-do="'+id+'" '+(ready?'disabled ':'')+
  'aria-label="'+(status?status+' · ': 'Comprar ')+name+(!status?' por '+price+' moedas':'')+'">'+text+'</button></div>'
 };
 const tip={gear:'Os equipamentos ficam na barraca todos os dias.',fruit:'Cada fruta vem com uma receita de dois sabores.',book:'Aprenda sucos de três frutas para vender por mais.',bar:'Escolha a cor do balcão ou compre uma troca extra.'};
 if(storeTab==='gear'){
  content=equipment.map(e=>row('get-'+e.id,gearIcon(e.id),e.name,e.help,e.cost,hasGear(s,e.id)?'✓ Ativo':'')).join('')
 }else if(storeTab==='fruit'){
  content=market.map((f,i)=>{
   const have=s.fruits&1<<i;
   return row('get-fruit'+i,'<img src="'+fruitPics[40+i]+'" alt="">',f.name,
    (have?'Liberou ':'Inclui ')+f.pair[0]+'<br>'+f.pair[1].map(k=>fruitNames[k]).join(' + '),f.cost,have?'✓ Ativa':'')
  }).join('')
 }else if(storeTab==='book'){
  content=market.map((f,i)=>{
   const locked=!(s.fruits&1<<i);
   return row(locked?'see-'+i:'get-recipe'+i,picture(f.trioId),f.trio[0],
    f.trio[1].map(k=>fruitNames[k]).join(' + ')+(locked?'<em>Falta '+f.name.toLowerCase()+'</em>':''),f.premium,
    locked?'Ver fruta':s.book&1<<i?'✓ Ativa':'',locked)
  }).join('')
 }else{
  content=themes.map((row,i)=>i===0&&s.island?[...finishes[s.island],0]:row).map(([name,c1,c2,c3,c4,cost],i)=>row('buy'+i,'<span class="finish" style="background:linear-gradient(145deg,'+c1+','+c2+','+c4+')"></span>',name,
   'Cor do balcão',s.owned&1<<i?0:cost,s.style===i?'Em uso':(s.owned&1<<i)?'Usar':'')).join('');
  if(!s.won)content+=row('swapbuy','<span class="finish">'+svg('swap')+'</span>','Troca extra','Só para o dia atual.',15,s.swaps>=4?'Limite':'')
 }
 return '<div class="storeTop"><h2>Sua barraca</h2><span class="wallet"><i class="coin"></i>'+s.cash+'</span><button aria-label="Fechar a barraca" data-do="close">×</button></div>'+
  stallStage(s)+'<nav class="tabRow" aria-label="Loja">'+shopTabs.map(([id,name])=>'<button aria-pressed="'+(id===storeTab)+'" data-do="tab-'+id+'">'+name+'</button>').join('')+'</nav>'+
  '<div class="storeNote '+(storeFlash?'flash':'')+'" role="status">'+(storeFlash||tip[storeTab])+'</div>'+
  '<div class="offers">'+content+'</div>'+
  '<div class="leave"><button class="showAtlas" data-do="atlas">Praias</button><button data-do="close">'+(s.won?'Fechar':'Continuar')+'</button></div>'
}
function openMarket(tab='gear',msg='',scroll=0){
 storeTab=tab;storeFlash=msg;shopScroll=scroll;menuShow('shop')
}
function transaction(id){
 const s=game.s,scroll=$('modal').querySelector('.offers').scrollTop,prior=stallRank(s);
 const notice=msg=>openMarket(storeTab,msg,scroll);
 const short=price=>notice((price-s.cash===1?'Falta 1 moeda':'Faltam '+(price-s.cash)+' moedas')+'. Sirva mais sucos para comprar.');
 let msg='';
 if(id.startsWith('get-')){
  const sku=id.slice(4),gear=equipment.find(e=>e.id===sku),entry=market[Number(sku.slice(-1))];
  const premium=sku.startsWith('recipe');
  const cost=gear?gear.cost:premium?entry.premium:entry.cost;
  if(s.cash<cost)return short(cost);
  if(!game.buy(sku))return;
  const title=gear?gear.name:entry[premium?'trio':'pair'][0];
  msg=gear?'✓ '+title+' na barraca!':('✓ '+title+(s.won?' entra amanhã!':' entrou na fila!'));
  if(stallRank(s).rank>prior.rank)msg='Nível '+stallRank(s).rank+'! '+msg.slice(2)
 }else{
  const n=id==='swapbuy'?-1:Number(id.slice(3));
  if(n<0&&(s.won||s.swaps>=4))return;
  const cost=n<0?15:(s.owned&1<<n)?0:themes[n][5];
  if(s.cash<cost)return short(cost);
  s.cash-=cost;
  if(n<0){s.swaps++;msg='✓ Mais uma troca para hoje.'}
  else{s.owned|=1<<n;s.style=n;msg='✓ Balcão '+(n===0&&s.island?finishes[s.island][0]:themes[n][0])+' em uso.'}
  if(cost)game.previous=null
 }
 som.play('serve',.62);som.tip(12);
 buildScene();refresh();save();notice(msg)
}

function mixCatalog(){
 const list=[...beaches[game.s.island].ids,...Array.from({length:12},(_,i)=>9+i),...specials(game.s)];
 return '<details class="mixOffers"><summary>Ver as '+list.length+' receitas de sucos mistos</summary>'+list.map(k=>[...recipes[k-9],k]).map(([name,parts,id])=>'<div class="flavour"><span>'+picture(id)+'</span><b>'+name+'<small>'+parts.map(k=>fruitNames[k]).join(' + ')+'</small></b></div>').join('')+'</details>'
}
function bankText(num){return num===2?'2 tabelas':num===1?'1 tabela':'2 iguais'}
function fruitWithArticle(k){return ([0,40,41,71,73].includes(k)?'a ':'o ')+fruitNames[k].toLowerCase()}
function instructions(){
 const s=game.s,reb=needBank(s),mix=recipeOf(s),off=s.queue[0]!==baseOf(s);
 const tip=$('tip');tip.classList.toggle('bank',!!reb||!!lesson||!!mix);
 let copy='';
 if(lesson){
  const a=lesson.angle;
  const how=Math.abs(a)<.008?'em linha reta':Math.round(Math.abs(a)*180/PI)+'° à '+(a>0?'direita':'esquerda');
  copy='Mire '+how+' com '+Math.round(lesson.power*100)+'% de força';
 }else if(mix){
  const left=missing(s).map(fruitWithArticle);
  if(reb)copy='Rebata na lateral e acerte '+left.join(' ou ');
  else if(s.misses>=2)copy='Toque em Dica e solte quando a mira ficar verde';
  else if(s.parts.length>1)copy='Falta '+left.join(' e ')+'. Lance a mistura!';
  else if(left.length===2)copy='Acerte '+left.join(' ou ')+' primeiro';
  else if(tutorial)copy='Puxe para baixo e acerte '+left[0];
  else copy=fruitNames[s.parts[0]]+' + '+fruitNames[missing(s)[0]]+' • Solte no verde';
 }else if(off)copy='Toque em Voltar para usar '+drinks[orderOf(s)];
 else if(s.misses>=2)copy='Toque no pedido para ver uma dica';
 else if(reb)copy=reb===2?'Rebata 2 vezes nas laterais antes de juntar':'Rebata na lateral antes de juntar';
 else if(tutorial)copy='Puxe para baixo e acerte o copo igual';
 else if(s.day===1&&orderOf(s)===2&&!s.misses)copy='Puxe para a direita para mirar à esquerda';
 tip.textContent=copy;
 tip.style.opacity=copy&&!s.shot&&!s.won&&!s.lost&&!holding&&!launch&&!hover?1:0;
}
const cards=[0,1,2].map(i=>$('guest'+i));
const clockIcon='<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round"><circle cx="10" cy="10" r="8.5"/><path d="M10 5v5l3 2"/></svg>';
function showRule(text,style='lit'){
 const el=cards[game.s.active];
 el.dataset.key='';
 el.querySelector('.gFruit').innerHTML='<b class="badge '+style+'">'+text+'</b>'
}
function showCustomers(){
 const s=game.s;
 cards.forEach((el,i)=>{
  const g=s.guests[i];
  el.hidden=!g;if(!g){el.dataset.key='';return}
  const k=s.targets[g.index],ks=recipes[k-9]?.[1],active=s.active===i;
  const parts=active?s.parts:g.rack?.parts||[ks?.[0]];
  const id=[s.island,s.day,k,g.index,g.who,active,...parts].join('-');
  if(el.dataset.key===id)return;
  const bank=s.banks[g.index];
  const content=ks?ks.map(z=>fruitDisplay(z,parts.includes(z))).join(''):'<b class="badge '+(bank?'bank':'')+'">'+bankText(bank)+'</b>';
  el.innerHTML='<b class="gTitle">'+drinks[k]+'</b><span class="selection"><span class="gGlass">'+picture(k)+'</span><span class="gFruit">'+content+'</span></span>'+
    '<span class="meter"><span class="fill"></span></span><span class="timing"><span class="timeLeft">'+clockIcon+'<b></b></span><span class="bonus"></span></span><i class="cursor"></i>';
  el.setAttribute('aria-pressed',String(active));
  el.dataset.key=id;el.dataset.reading='';
  el.classList.remove('pop');
  if(active||Number(el.dataset.identity)!==g.index){void el.offsetWidth;el.classList.add('pop')}
  el.dataset.identity=g.index
 });
 countdown(true)
}
function countdown(force=false){
 const s=game.s;
 if(!force&&s.ticks>=lastTick&&s.ticks-lastTick<8)return;
 lastTick=s.ticks;
 s.guests.forEach((g,i)=>{
  if(!g||(!force&&s.shot&&s.delivered&&i===s.active))return;
  const el=cards[i],left=remaining(s,g),secs=Math.ceil(left),ratio=left/g.limit;
  el.querySelector('.fill').style.transform='scaleX('+ratio+')';
  const bonus=guestTip(s,g),k=s.targets[g.index],reading=secs+'-'+bonus+'-'+s.gear;
  if(el.dataset.reading===reading)return;
  el.dataset.reading=reading;
  el.classList.toggle('rush',ratio<=.24);
  el.classList.toggle('lastSeconds',secs>0&&secs<=8);
  el.classList.toggle('warn',ratio<=.5&&ratio>.24);
  el.querySelector('.timeLeft b').textContent=secs+'s';
  el.querySelector('.bonus').textContent=bonus?'Gorjeta +'+bonus:'Sem gorjeta';
  el.setAttribute('aria-label',drinks[k]+', '+valueAt(s,g.index)+' moedas. Paciência de '+secs+' segundos. Gorjeta de '+bonus+' moedas. '+(s.active===i?'Ver receita.':'Atender.'))
 });
 if(!s.shot&&Math.abs(s.ticks-saveTick)>=480){saveTick=s.ticks;save()}
}
function showCash(cash){
 const field=$('money');
 field.textContent=cash;
 field.style.fontSize=Math.min(19,86/String(cash).length)+'em';
}
function showPayment({pay,tip,offset=0}){
 countdown(true);
 const el=$('reward');
 el.innerHTML='<i class="coin"></i> +'+pay+(tip?' &nbsp;·&nbsp; Gorjeta +'+tip:' &nbsp;·&nbsp; Sem gorjeta');
 if(offset)el.innerHTML='<i class="coin"></i> +'+(pay+tip)+' · '+offset+' já usadas';
 el.hidden=false;el.classList.remove('show');void el.offsetWidth;el.classList.add('show');
 showCash(game.s.cash);
 if(tip)som.tip(tip)
}
$('reward').onanimationend=()=>{$('reward').hidden=true};
function refresh(){
 const s=game.s,n=s.targets.length,mix=recipeOf(s);
 showCash(s.cash);$('day').textContent='Dia '+s.day;
 $('shop').classList.toggle('upgrade',canImprove(s));
 $('progress').setAttribute('aria-label','Praias · '+beaches[s.island].name+' · Dia '+s.day+' · '+s.done+' de '+n+' pedidos');
 $('progress').classList.toggle('visit',beaches.some((b,i)=>!(s.pass&1<<i)&&s.cash>=b.cost));
 $('dots').classList.toggle('many',n>8);
 $('dots').innerHTML=n>8?s.done+'/'+n:s.targets.map((_,j)=>'<i class="'+(j<s.done?'done':j===s.done?'current':'')+'"></i>').join('');
 showCustomers();
 const alt=!mix&&s.queue[0]!==orderOf(s)&&!s.shot;
 const needs=mix?missing(s):[];
 $('nextglass').classList.toggle('double',needs.length>1);
 $('nextglass').innerHTML=needs.length?needs.map(picture).join(''):picture(s.queue[s.shot?0:1]);
 $('nextLabel').textContent=needs.length?(needs.length>1?'Alvos':'Alvo'):s.done===n-1&&!s.shot&&!alt?'Reserva':'Próximo';
 const sw=$('swap');
 if(!!mix!==sw.classList.contains('advice')){
  sw.classList.toggle('advice',!!mix);
  sw.querySelector('svg').outerHTML=svg(mix?'bulb':'swap');
 }
 $('nSwap').hidden=!!mix;
 $('swapLabel').textContent=mix?'Dica':alt?'Voltar':'Trocar';
 $('swap').setAttribute('aria-label',mix?'Dica de mira':alt?'Voltar ao sabor pedido':'Trocar com o próximo copo');
 $('sound').innerHTML=svg(audioOn?'sound':'mute');$('sound').setAttribute('aria-pressed',audioOn);
 $('nSwap').textContent=s.swaps;$('nRedo').textContent=s.undos;
 $('redo').disabled=s.shot||!game.previous||s.undos<1||s.won;
 $('swap').disabled=s.shot||(!mix&&!alt&&s.swaps<1)||s.won||s.lost;
 instructions();
}
function event(name,b,extra){
 if(name==='day'){departing=null;$('reward').hidden=true;saveTick=b.ticks;arrivals.fill(gtime-.16);aim=0;force=1;fx=[];liquidFX=[];lesson=null;finishAt=0;refresh();buildScene();save();return}
 if(name==='replace'){returns.set(b,{...extra,at:gtime});return}
 if(name==='return'){
  fx.push({type:'recover',x:b.x,y:b.y,k:b.k,t:gtime,d:.24});return
 }
 if(name==='slide'){som.play('slide',.22+.66*extra,b.k,Math.sin(aim)*.22);return}
 if(name==='glass'||name==='wood'||name==='pin'){
  const vol=clamp(extra.v/1130,.044,1),pan=clamp((b.x-300)/345,-1,1);
  if(name==='wood'&&extra.nx&&b.fired&&needBank(game.s)&&!game.s.delivered){
   const s=game.s;
   showRule(Math.min(needBank(s),s.bounces)+' / '+needBank(s),s.bounces>=needBank(s)?'lit':'bank');
   fx.push({type:'ring',x:b.x,y:b.y,k:b.k,t:gtime,d:.28})
  }
  som.play(name,vol*(extra.merge?.76:1),b.k,pan);
  spill(b,extra,name);
  if(vol>.33&&gtime-splatClock>.087){
   splatClock=gtime;som.play('splash',vol*(name==='glass'?.42:.81),b.k,pan)
  }
  return
 }
 if(name==='merge'){
  burst(b,extra);som.play('merge',.57,extra.mixed?extra.parts.length:extra.combo-1,b.x/450-.65);
  if(extra.mixed&&!extra.serve){
   showRule(extra.parts.length+' de '+recipeOf(game.s).length);
   try{navigator.vibrate?.(9)}catch{}
  }
  if(extra.serve){
    departing={seat:extra.seat,at:gtime+(extra.mixed?.39:.26)};
    const served=game.s;
    setTimeout(()=>{if(!modal&&!document.hidden&&game.s===served)som.play('serve',.79)},280);
    try{navigator.vibrate?.(14)}catch{};
    showRule('Pronto!');showPayment(extra);
  }
  return
 }
 if(name==='settle'){
  if(b.delivered&&departing)arrivals[departing.seat]=gtime;
  departing=null;aim=0;force=1;hover=false;save();refresh();
  if(!b.delivered&&!b.picked&&b.blocked)toast(needBank(b)===2?'Faça dois rebotes nas laterais primeiro.':'Acerte uma lateral antes de juntar.');
  if(b.lost||b.won)finishAt=gtime+(b.won?.68:.22);
 }
}
function setAudio(on){
 audioOn=on;som.enabled(on);if(on)som.start();
 $('sound').innerHTML=svg(on?'sound':'mute');$('sound').setAttribute('aria-pressed',on);
 save()
}
function cancel(){holding=false;pid=null;aim=0;pull=stretchSound=0;force=1;hover=false;if(ready)instructions()}
const policy="<h2>Política de privacidade</h2>\n<p class=\"date\">Maré de Sucos para Android · 20 de dezembro de 2026</p>\n<p>Maré de Sucos é um jogo da Sidekin Labs. Não pede cadastro e funciona sem conexão. O jogo é gratuito e exibe anúncios do Google AdMob quando há internet.</p>\n<h3>O que fica no aparelho</h3>\n<p>O progresso de cada praia, os pedidos, as moedas, as melhorias e as preferências de som e de idioma ficam salvos só neste aparelho. A Sidekin Labs não recebe essas informações. As moedas e as gorjetas existem somente no jogo e não valem dinheiro real.</p>\n<h3>Anúncios</h3>\n<p>Para mostrar e medir os anúncios, o Google AdMob pode coletar o identificador de publicidade do aparelho, a localização aproximada, as interações com os anúncios e dados de diagnóstico. Onde a lei exige, o jogo pede o seu consentimento antes. Os vídeos premiados são opcionais.</p>\n<h3>Compra opcional</h3>\n<p>A compra única “Remover anúncios” é processada pelo Google Play. A Sidekin Labs não recebe os dados do seu cartão.</p>\n<h3>Recursos do Android</h3>\n<p>O jogo usa o WebView do Android para exibir o conteúdo que vem dentro do aplicativo e a vibração do aparelho para sinalizar ações, quando disponível. Não pede acesso aos contatos, à localização exata, à câmera, ao microfone ou aos arquivos pessoais.</p>\n<h3>Como apagar seus dados</h3>\n<p>O progresso fica no aparelho até você limpar os dados do aplicativo ou desinstalá-lo. Nas configurações do Android, abra Aplicativos, Maré de Sucos, Armazenamento e Limpar dados. A exclusão é permanente. Para redefinir o identificador de publicidade, use as configurações de anúncios do Google no aparelho.</p>\n<h3>Contato</h3>\n<p>Dúvidas ou pedidos de exclusão: <b>hello@sidekinpets.com</b>. A política completa está em ricardollukas-boop.github.io/sidekinlabs/mare-de-sucos/privacidade.html</p>\n";
function menuShow(which){
 cancel();modal=which;if(which)save();
 if(which==='home')homeBack=true;else if(!which)homeBack=false;
 $('overlay').hidden=!which;$('hud').inert=!!which;
 if(!which){$('modal').textContent='';last=0;return}
 const s=game.s,box=$('modal'),target=orderOf(s),mix=recipeOf(s),buttons=(name,txt,style='')=>'<button class="action '+style+'" data-do="'+name+'">'+txt+'</button>';
 let close=buttons('close','Continuar','go'),t='';
 if(which.startsWith('clock-')){
  t=forecastView(s,Number(which.slice(6)))
 }else if(which==='atlas'){
  t=mapPage(s)
 }else if(which.startsWith('shore-')){
  t=shorePage(Number(which.slice(6)),s)
 }else if(which==='home'){
  const fresh=s.first&&s.day===1&&!s.done&&!s.shots;
  t='<div class="homeArt"><div class="landscape"></div><h1>Maré de Sucos</h1></div><div class="over">Sidekin Labs</div>'+
   '<p>'+beaches[s.island].name+'</p><p class="bill"><b>Dia '+s.day+'</b><b><i class="coin"></i> '+s.cash+'</b></p>'+
   buttons('play',fresh?'Jogar':'Continuar','go')+
   '<div class="compact">'+buttons('atlas','Praias')+buttons('shop','Barraca','warm')+'</div>'+
   buttons('help','Como jogar')+buttons('audio',audioOn?'Som ligado':'Som desligado');
 }else if(which==='pause'){
  t='<div class="over">Sidekin Labs</div><h2>'+beaches[s.island].kiosk+'</h2><p>'+beaches[s.island].name+' · Dia '+s.day+' · '+s.done+' de '+s.targets.length+' pedidos</p><p class="bill"><b>Gorjetas +'+s.tip+'</b><b>Dia +'+s.earned+'</b></p>'+close+(s.shot?'':buttons('atlas','Mapa de praias')+buttons('arrange','Reorganizar o balcão'))+buttons('help','Como jogar')+buttons('home','Menu inicial')+(document.fullscreenEnabled?buttons('full',document.fullscreenElement?'Sair da tela cheia':'Tela cheia'):'')+
  (s.shot?'':'<button class="plain" data-do="restart">Recomeçar o dia</button>')+'<p class="quiet">'+(mem?'Progresso salvo neste dispositivo.':'Não foi possível salvar o progresso neste dispositivo.')+'</p>';
  const due=Math.max(0,(s.replayDue||0)-(s.replayOffset||0));
  if(due)t+='<p class="quiet">Desconto do reinício ainda pendente de '+due+' moedas.</p>';
 }else if(which==='privacy'){
  t='<section class="legal">'+policy+'</section>'+buttons('privacyBack','Voltar','go');
 }else if(which==='help'){
  t='<h2>Como jogar</h2><p><b>Escolha um cliente</b> tocando no rosto ou no pedido. A borda dourada indica quem você está atendendo. Pode trocar de cliente entre lançamentos e continuar sua mistura depois.</p><p class="bankTip"><b>Gorjetas</b> começam a diminuir para todos assim que você toca no balcão ou troca de cliente. Quanto mais rápido servir, mais moedas ganha. Quando a barra esvazia, o cliente ainda paga o valor do suco. Os menus pausam o tempo.</p><p><b>Toque no relógio</b> para ver a previsão da praia. O tempo avança com o atendimento. A seta indica para onde o vento empurra o copo. Para compensar, mire no sentido contrário. A linha pontilhada já inclui esse desvio.</p><p><b>Toque em Praias</b> para abrir outra barraca. Você paga uma vez e pode voltar quando quiser. As moedas e os equipamentos acompanham você. Os pedidos e o tempo de espera ficam guardados em cada praia.</p><p><b>Na Barraca</b>, gaste o saldo das vendas e gorjetas. Cada fruta inclui uma receita de duas frutas e permite comprar uma de três. Novidades entram na fila do dia ou no próximo dia, se você já fechou. Os equipamentos ficam ativos todos os dias.</p><p>Nos pedidos simples, junte dois copos do mesmo sabor. Nos mistos, o primeiro ingrediente já está no estilingue. Acerte as outras frutas marcadas em dourado, uma por lançamento, em qualquer ordem.</p><p>'+shoreTips[s.island]+' Segure a mira e solte quando ela ficar verde. Se errar, você mantém o que já misturou.</p><p>Puxe para baixo e solte. Quanto mais esticar, mais longe o copo vai. Para mirar à direita, puxe à esquerda. Para cancelar, volte ao ponto de partida.</p><p class="bankTip"><b>Tabela</b> é um rebote na borda esquerda ou direita. A barreira desvia o copo, mas só as laterais iluminadas contam. A mira fica verde quando o caminho leva ao pedido.</p><p>Nos desafios de tabela, o copo lançado volta se você errar. Nos demais pedidos, ele fica no balcão. O limite é de 22 copos.</p><p>Nos pedidos simples, Trocar permite jogar com o próximo sabor. Voltar cancela a troca. Toque no pedido para ver uma dica de mira.</p>'+close;
 }else if(which==='restart'){
  t='<h2>Recomeçar o dia?</h2><p>Você volta ao primeiro pedido do dia '+s.day+'. As melhorias ficam com você. Os ganhos de hoje saem do saldo. O que já gastou será descontado das próximas vendas.</p>'+buttons('again','Recomeçar','warm')+buttons('close','Voltar');
 }else if(which==='recipe'&&mix){
  const left=missing(s).map(fruitWithArticle);
  const guide=left.length===2?'Acerte as duas frutas que faltam, uma por vez. A primeira mistura volta ao estilingue.':s.parts.length===2?'A mistura voltou ao estilingue. Acerte '+left[0]+' para completar o suco.':'Lance o copo de '+fruitNames[s.parts[0]].toLowerCase()+' e acerte '+left[0]+'.';
  t='<div class="mixedDemo"><span>'+picture(target)+'</span><div><div class="over">Suco misto</div><h2>'+drinks[target]+'</h2></div></div>'+
   '<div class="fruitRow">'+mix.map(k=>'<div>'+fruitDisplay(k,s.parts.includes(k))+'<b>'+fruitNames[k]+'</b></div>').join('<span class="plus">+</span>')+'</div>'+
   '<p>'+guide+'</p><p class="bankTip">'+(needBank(s)?'Rebata em uma lateral a cada lançamento. ':'')+''+shoreTips[s.island]+' Solte quando a mira ficar verde.</p>'+
   '<div class="compact">'+close+buttons('hint','Dica de mira','warm')+'</div>'+mixCatalog();
 }else if(which==='recipe'){
  const b=needBank(s),alt=s.queue[0]!==target;
  const icon='<span>'+picture(target)+'</span>';
  const bankHelp=b===2?'Rebata duas vezes nas laterais antes de juntar os copos. Pode usar a mesma lateral duas vezes.':b?'Rebata uma vez na lateral esquerda ou direita antes de juntar os copos.':'Acerte o outro copo de '+drinks[target]+' no círculo dourado.';
  t='<div class="over">Pedido simples</div><h2>'+drinks[target]+'</h2>'+
   '<div class="recipeDemo">'+icon+' + '+icon+' = '+icon+'</div>'+
   '<p>Junte dois copos de '+drinks[target]+' para servir o cliente.</p>'+
   '<p class="bankTip">'+bankHelp+(b?' Só as bordas douradas contam.':'')+'</p>'+
   '<div class="compact">'+close+buttons('hint',alt?'Usar pedido':'Dica de mira','warm')+'<button class="plain" data-do="arrange">Reorganizar o balcão</button></div>'+
   '<b class="ord">Sabores da barraca</b><div class="recipes">'+drinks.slice(0,9).map((name,k)=>'<div class="recipe '+(k===target?'wanted':s.seen&(1<<k)?'':'locked')+'"><div style="width:44px;height:47px">'+picture(k)+'</div>'+name+'</div>').join('')+'</div>'+mixCatalog();
 }else if(which==='arrange'){
  t='<h2>Reorganizar o balcão?</h2><p>Os copos voltam às posições iniciais deste pedido. Você mantém os pedidos entregues, as moedas e as melhorias.</p>'+buttons('resetRack','Reorganizar','go')+buttons('close','Voltar');
 }else if(which==='shop'){
  t=marketView(s);
 }else if(which==='win'){
  t='<div class="over">Dia '+s.day+' concluído</div><h2>'+(s.day===12?'Mestre dos sucos!':'Todos servidos!')+'</h2><div style="display:flex;justify-content:center;gap:3px;flex-wrap:wrap;margin:13px 0">'+s.targets.map(k=>'<div style="width:49px;height:54px">'+picture(k)+'</div>').join('')+'</div><p>'+s.done+' pedidos em '+s.shots+' lançamentos</p><p><i class="coin" style="font-size:14px"></i> +'+s.earned+' moedas</p><p class="quiet">Inclui <b>'+s.tip+' em gorjetas</b> e 15 moedas por fechar o dia.'+(s.day===12?' A barraca agora continua com novos pedidos sem fim.':'')+'</p>'+buttons('next','Jogar o dia '+(s.day+1),'go')+'<button class="action warm" data-do="winshop">Melhorar a barraca</button>'+buttons('atlas','Mapa de praias');
 }else if(which==='lost'){
  t='<div class="over">Dia '+s.day+'</div><h2>Balcão cheio!</h2><p>Você serviu '+s.done+' de '+s.targets.length+' pedidos. Procure juntar pares em sequência para liberar espaço.</p>'+(game.previous&&s.undos>0?buttons('undo','Desfazer lançamento','go'):'')+buttons('again','Tentar o dia novamente');
 }
 if(['home','pause','won','win','lost'].includes(which))t+='<button class="plain policyLink" data-do="privacy">Política de privacidade</button><small class="ver">Maré de Sucos · 1.0.3</small>';
 if(which==='recipe'){
  const bonus=guestTip(s,s.guests[s.active]),bill='<p class="bill"><b>Suco +'+orderValue(s)+'</b><b>'+(bonus?'Gorjeta +'+bonus:'Sem gorjeta')+'</b></p>';
  t=t.replace('<div class="compact">',bill+'<div class="compact">')
 }
 box.classList.toggle('outlook',which.startsWith('clock-'));
 box.classList.toggle('atlas',which==='atlas');
 box.classList.toggle('home',which==='home');
 box.classList.toggle('shore',which.startsWith('shore-'));
 box.classList.toggle('store',which==='shop');box.innerHTML=t;box.scrollTop=0;
 try{window.dispatchEvent(new CustomEvent('mare-tela',{detail:{tela:which,dia:s.day}}))}catch(_){}
 if(which.startsWith('clock-'))paintForecast(s,Number(which.slice(6)));
 if(which==='home')box.querySelector('.landscape').style.backgroundImage='url("'+viewOfBeach(s.island,weatherAt(s))+'")';
 if(which==='shop'){
  box.querySelector('.landscape').style.backgroundImage='url("'+viewOfBeach(s.island,weatherAt(s))+'")';
  box.querySelector('.offers').scrollTop=shopScroll
 }
}
function restore(){
 if(game.undo()){lesson=null;$('reward').hidden=true;arrivals.fill(-10);departing=null;cancel();fx=[];liquidFX=[];finishAt=0;refresh();save()}
}
function pressed(k){
 const s=game.s;
 if(k==='privacyBack'||(modal==='privacy'&&k==='close'))return menuShow(homeBack?'home':s.won?'win':s.lost?'lost':'pause');
 if(k==='close'){if(modal==='home')return;menuShow(homeBack?'home':s.won?'win':s.lost?'lost':'');return}
 if(k==='play'){homeBack=false;menuShow(s.won?'win':s.lost?'lost':'');return}
 if(k==='audio'){setAudio(!audioOn);save();menuShow('home');return}
 if(k==='shop')return openMarket();
 if(k.startsWith('beach-'))return menuShow('shore-'+Number(k.slice(6)));
 if(k.startsWith('go-'))return sailTo(Number(k.slice(3)));
 if(k==='resetRack'){
  if(s.shot||s.won||s.lost)return;
  if(!s.shot&&s.queue[0]!==baseOf(s))game.swap();
  game.startDay(s.day,true);menuShow('');return
 }
 if(k==='hint'){
  if(s.queue[0]!==baseOf(s)){game.swap();refresh();save()}
  lesson=game.suggestion();menuShow('');instructions();
  if(!lesson&&recipeOf(s)){toast('Aguarde a barreira passar e tente de novo.');return}
  if(!lesson){menuShow('arrange');$('modal').querySelector('p').textContent='Não encontrei um caminho livre. Você pode voltar às posições iniciais deste pedido sem perder entregas, moedas ou melhorias.'}
  return
 }
 if(k==='full'){
  try{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('Tela cheia indisponível neste navegador.'))}catch(_){toast('Tela cheia indisponível neste navegador.')}
  menuShow('');return
 }
 if(k==='next'&&game.s.won&&game.s.day>=3)return SKDEMO.end();
 if(k==='next'||k==='again'){
  if(k==='again'){game.restartDay()}else if(s.won){game.startDay(s.day+1)}
  menuShow('');return
 }
 if(k==='undo'){restore();menuShow('');return}
 if(k==='winshop')return openMarket();
 if(k.startsWith('tab-'))return openMarket(k.slice(4));
 if(k.startsWith('see-')){
  const i=Number(k.slice(4));
  openMarket('fruit','Compre '+market[i].name+' para liberar esta receita.');
  const row=$('modal').querySelector('[data-sku="get-fruit'+i+'"]');
  row.classList.add('look');row.scrollIntoView({block:'nearest'});return
 }
 if(k==='swapbuy'||k.startsWith('buy')||k.startsWith('get-'))return transaction(k);
 menuShow(k)
}
$('modal').onclick=e=>{let b=e.target.closest('[data-do]');if(!b||b.disabled)return;som.play('tap',.37);pressed(b.dataset.do)};
$('overlay').onclick=e=>{if(e.target===$('overlay'))pressed('close')};
function ui(id,fn){
 $(id).onclick=()=>{if(!ready||modal||launch||holding)return;som.start();som.play('tap',.44);if(id==='sound')return fn();
 if(game.s.shot||finishAt){if(id==='pause'&&game.s.shot&&!game.s.won)menuShow('pause');return}
 cancel();fn()}
}
ui('weather',()=>menuShow('clock-0'));
ui('progress',()=>menuShow('atlas'));ui('pause',()=>menuShow('pause'));ui('sound',()=>setAudio(!audioOn));
ui('menu',()=>menuShow('recipe'));ui('shop',()=>openMarket());ui('bank',()=>openMarket());
cards.forEach((el,seat)=>ui(el.id,()=>{
 if(game.s.active===seat){menuShow('recipe');return}
 if(game.select(seat)){
  lesson=null;fx=[];liquidFX=[];hover=false;aim=0;force=1;
  clearTimeout(toastId);$('message').style.opacity=0;refresh();save()
 }
}));
ui('redo',restore);
ui('swap',()=>{if(recipeOf(game.s)){pressed('hint');return}if(game.swap()){lesson=null;fx=[];refresh();save()}else toast('Os próximos copos são iguais.')});
let downX,downY;
const pointerPos=e=>{let b=canvas.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top}};
function available(){let s=game.s;return ready&&!modal&&!launch&&!s.shot&&!s.won&&!s.lost&&!finishAt}
// Both the pull and the optional practice marker use the actual viewport.
function gestureScale(y){
 const dead=10*u,travel=Math.min(u*101,bh*.205)-dead;
 const range=Math.min(dead+PULL_GAIN*travel,Math.max(dead+travel*.8,hh-y-17*u));
 return {dead,range,aspect:(bh/H)*1.094/(bw/W*.98)}
}
function practicePoint(home,a,power){
 const {dead,range,aspect}=gestureScale(home.y);
 const len=dead+(range-dead)*power;
 const turn=Math.atan2(Math.sin(a)/aspect,Math.cos(a));
 return {x:home.x-Math.sin(turn)*len,y:home.y+Math.cos(turn)*len}
}
function point(e){
 const q=pointerPos(e),dy=q.y-downY,dx=q.x-downX;
 const {dead,range,aspect}=gestureScale(downY),distance=Math.hypot(dx,dy);
 if(dy<5*u||distance<12*u){aim=0;pull=force=0;return}
 let a=clamp(Math.atan2(-dx*aspect,dy),-1.14,1.14);
 force=clamp((distance-dead)/(range-dead),0,1);
 // Larger early movement, with a firmer stop as the rubber tightens.
 const travelRatio=clamp(distance/range,0,1);
 pull=travelRatio*(1+.14*(1-travelRatio));
 // Subtle snap only to a reachable identical glass, never through another cup.
 let best=.028;
 for(let cup of game.s.p){
  if(game.s.parked||cup.k!==game.s.queue[0])continue;
  const theta=Math.atan2(cup.x-300,L-cup.y),diff=Math.abs(a-theta);
  if(diff<best&&Math.abs(theta)<=1.14&&!needBank(game.s)&&game.trace(theta,force).target===cup){best=diff;a=theta}
 }
 // A suggested line shouldn't be lost to one pixel of touch noise on a narrow display.
 if(lesson&&Math.abs(a-lesson.angle)<.015&&Math.abs(force-lesson.power)<.025){
  a=lesson.angle;force=lesson.power
 }
 aim=a;
 const stage=force>=.995?3:force>=.71?2:force>.08?1:0;
 if(stage>stretchSound){
  stretchSound=stage;
  som.play('pull',stage===1?.43:stage===2?.78:1,game.s.queue[0],Math.sin(aim)*-.14);
  if(stage>1&&e.pointerType==='touch'){try{navigator.vibrate?.(stage===3?15:6)}catch{}}
 }else if(stage===0)stretchSound=0;
}
canvas.onpointerdown=e=>{
 if(!available()||pid!==null||e.button>0)return;
 const q=pointerPos(e);
 if(q.y<startY-4*u||Math.abs(q.x-mid)>bw*.56||q.y>startY+bh+6*u)return;
 e.preventDefault();
 try{canvas.setPointerCapture(e.pointerId)}catch(_){return}
 pid=e.pointerId;
 game.s.started=true;downX=q.x;downY=q.y;holding=true;aim=0;force=pull=0;stretchSound=0;hover=false;$('tip').style.opacity=0;som.start();
};
canvas.onpointermove=e=>{if(holding&&pid===e.pointerId&&available())point(e)};
function release(a,p,tension){
 const k=game.s.queue[0];
 const ticks=chargeTicks(k,a,p,tension);
 launch={a,p,tension,start:gtime,duration:ticks*DT,ticks};
 tutorial=false;lesson=null;holding=false;pid=null;hover=false;$('tip').style.opacity=0;
 som.play('release',.24+.76*p,k,Math.sin(a)*.2);
}
canvas.onpointerup=e=>{
 if(pid!==e.pointerId||!holding)return;
 point(e);
 if(!available()||pull===0){
  if(!pull&&!stretchSound)toast('Puxe para baixo e solte para lançar.');
  cancel();return
 }
 release(aim,force,pull)
};
canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(pid===e.pointerId)cancel()};
window.addEventListener('blur',()=>{if(holding)cancel()});
window.addEventListener('keydown',e=>{
 if(!ready||e.repeat&&e.code==='Space')return;
 if(e.key==='Escape'){if(holding){cancel();return}modal?pressed('close'):available()&&menuShow('pause');return}
 if(!available()||holding||e.target?.closest?.('button'))return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){hover=true;aim=clamp(aim+(e.key==='ArrowRight'?.024:-.024),-1.14,1.14)}
 if(e.key==='ArrowUp'||e.key==='ArrowDown'){hover=true;force=clamp(force+(e.key==='ArrowUp'?.05:-.05),.05,1)}
 if(e.code==='Space'){e.preventDefault();som.start();release(aim,force,force)}
});
let pendingLayout=false;
function needLayout(){
 if(!ready)return;
 if(holding)cancel();
 pendingLayout=true
}
window.addEventListener('resize',needLayout);
if(typeof ResizeObserver==='function')new ResizeObserver(needLayout).observe(canvas);
window.addEventListener('pagehide',()=>{saveOnHide();som.suspend(true);last=0});
window.addEventListener('pageshow',()=>{som.suspend(document.hidden);last=0;needLayout()});
document.addEventListener('visibilitychange',()=>{
 cancel();som.suspend(document.hidden);last=0;
 if(document.hidden)saveOnHide();else needLayout()
});
document.addEventListener('contextmenu',e=>e.preventDefault());
function loop(ms){
 if(pendingLayout&&!document.hidden){
  pendingLayout=false;resize();
  if(modal)scene()
 }
 const elapsed=last?Math.max(0,(ms-last)/1000):0,dt=Math.min(elapsed,.07);last=ms;
 if(ww&&hh&&!modal&&!document.hidden){
  // A slow rendering frame must not stop patience while the counter is idle.
  const s=game.s;
  if(s.started&&!s.won&&!s.lost&&!s.shot&&elapsed>dt){
   s.ticks+=(elapsed-dt)/DT;
   if(!launch&&!holding)s.weatherClock=islandClock(s,elapsed-dt)
  }
  gtime+=dt;acc+=dt;
  aimPhase=(aimPhase+dt*(holding?38+23*force:37))%14;
  while(acc>=DT){
   game.step();acc-=DT;
   if(launch&&--launch.ticks===0){
    const released=launch;launch=null;relaxAt=gtime;recoil=released.p;recoilAngle=released.a;
    if(game.fire(released.a,released.p))refresh();
    cancel()
   }
  }
  countdown();scene();
  if(finishAt&&gtime>=finishAt){
   finishAt=0;let won=game.s.won;som.play(won?'win':'fail',.88);menuShow(won?'win':'lost')
  }
 }
 som.weather(lightNow,!!modal||document.hidden);
 requestAnimationFrame(loop);
}
async function boot(){
 try{
 await Promise.all(sheets.map(a=>a.decode?Promise.race([a.decode(),new Promise(ok=>{const t=setInterval(()=>{if(a.complete&&a.naturalWidth){clearInterval(t);setTimeout(ok,1200)}},150)})]):new Promise((ok,fail)=>{
  if(a.complete)return a.naturalWidth?ok():fail(new Error('Imagem indisponível'));
  a.onload=ok;a.onerror=fail
 })));
 makeSprites();prepareCoasts();
 game.emit=event;tutorial=game.s.first&&game.s.day===1;ready=true;som.enabled(audioOn);resize();refresh();scene();save();
 if(recovered){toast('O progresso mais recente não pôde ser lido.');recovered=false}
 menuShow('home');
 $('loading').style.opacity=0;$('loading').style.pointerEvents='none';setTimeout(()=>$('loading').hidden=true,350);requestAnimationFrame(loop)
 }catch(e){ready=false;console.error(e.message,e.stack);$('status').textContent='Toque para tentar abrir a barraca novamente.';$('loading').onclick=()=>location.reload()}
}
// Only fixed lifecycle calls from the container. No Java bridge is exposed.
window.mareBack=()=>{
 if(!ready)return false;
 if(holding){cancel();return true}
 if(modal==='home'||modal==='pause'||modal==='win'||modal==='lost'){saveOnHide();return false}
 if(modal==='help'&&homeBack)menuShow('home');
 else if(modal==='help'||modal==='restart')menuShow('pause');
 else if(modal.startsWith('shore-'))menuShow('atlas');
 else if(modal)pressed('close');
 else if(!finishAt&&!game.s.won&&!launch)menuShow('pause');
 return true
};
// Sidekin Labs: vídeo premiado credita moedas; a camada de anúncios consulta a tela aberta.
window.mareBonus=n=>{n=Math.round(n);if(!ready||!(n>0&&n<=500))return false;game.s.cash+=n;showCash(game.s.cash);save();return game.s.cash};
window.mareTela=()=>({janela:modal||'',pronto:ready});
window.mareSleep=()=>{
 if(!ready)return;
 cancel();saveOnHide();som.suspend(true);last=0;
 if(!modal&&!launch&&!game.s.won&&!game.s.lost&&!finishAt)menuShow('pause');
};
window.mareWake=()=>{last=0;som.suspend(document.hidden);needLayout()};
boot();
