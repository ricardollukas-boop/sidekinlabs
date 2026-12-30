'use strict';
// The simulation runs in a fixed 20 m wide space. Art and touch controls scale independently.
const Lift=(()=>{
 const dt=1/120,world=1000,px=50;
 const {sin,cos,abs,min,max,sign,sqrt,PI}=Math;
 const clip=(v,l,h)=>max(l,min(v,h));
 const approach=(v,to,delta)=>v+clip(to-v,-delta,delta);
 const freight={
   box:{name:'Contêiner',w:216,h:94,mass:'2,4 t',wind:1,damp:1,limit:79,side:79,hook:218},
   car:{name:'Carro clássico',w:220,h:81,mass:'1,6 t',wind:.9,damp:.92,limit:53,side:64,hook:202,cut:[29,117,779,294]},
   glass:{name:'Vidro',w:185,h:74,mass:'840 kg',wind:1.27,damp:1.03,limit:42,side:56,hook:189,cut:[858,88,798,324]},
   pool:{name:'Piscina',w:239,h:88,mass:'3,2 t',wind:1.04,damp:.86,limit:57,side:62,hook:217,cut:[21,578,794,302]},
   iron:{name:'Vigas de aço',w:249,h:80,mass:'4,8 t',wind:.61,damp:.78,limit:68,side:68,hook:219,cut:[859,612,796,269]}
 };
 Object.assign(freight,{
   boat:{name:'Lancha',w:245,h:77,mass:'1,9 t',wind:1.24,damp:1,limit:63,side:64,hook:218,sheet:'cargo',cut:[34,91,705,224]},
   pipes:{name:'Tubos de concreto',w:215,h:96,mass:'6,2 t',wind:.51,damp:.79,limit:69,side:54,hook:222,drive:.85,sheet:'cargo',cut:[825,27,658,290]},
   digger:{name:'Escavadeira',w:213,h:98,mass:'5,7 t',wind:.67,damp:.83,limit:68,side:62,hook:221,drive:.87,sheet:'cargo',cut:[57,347,660,303]},
   rail:{name:'Vagão',w:260,h:97,mass:'8,1 t',wind:.77,damp:.87,limit:61,side:63,hook:228,drive:.82,sheet:'cargo',cut:[778,366,749,285]},
   power:{name:'Gerador',w:201,h:95,mass:'3,6 t',wind:.87,damp:1.09,limit:56,side:61,hook:209,sheet:'cargo',cut:[52,677,665,318]},
   sat:{name:'Satélite',w:242,h:98,mass:'720 kg',wind:1.36,damp:1.04,limit:39,side:46,hook:225,sheet:'cargo',cut:[770,680,748,316]}
 });
 const regions=[{name:'Centro',sky:'sky'},{name:'Porto',sky:'harbor'},{name:'Serra',sky:'alps'},{name:'Navios',sky:'terminal'}],perArea=12;
 const rigs=[
   {id:0,name:'Atlas 40',color:'#ffad14',price:0,drive:1,damp:1,wind:1,label:'Equilíbrio entre força e precisão.',stats:[3,3,3]},
   {id:1,name:'Vetor 60',color:'#54cfec',price:1150,drive:1.16,damp:1.33,wind:.93,label:'Deslocamento rápido e freio reforçado.',stats:[5,4,3]},
   {id:2,name:'Titã 90',color:'#ee6848',price:2850,drive:1.04,damp:1.65,wind:.63,label:'Contrapeso pesado para ventos fortes.',stats:[4,5,5]},
   {id:3,name:'Maré 75',color:'#39d6ac',price:1650,drive:1.01,damp:1.32,wind:.91,lift:1.31,heave:true,label:'Iça mais rápido. Em Precisão, a descida acompanha o movimento da balsa e do navio.',stats:[3,4,3]},
   {id:4,name:'Aranha 35',color:'#ce8cff',price:2300,drive:.94,damp:1.53,wind:.82,brake:1.38,slow:22,fineDrive:55,label:'Freio rápido e descida mais lenta em Precisão para proteger cargas frágeis.',stats:[2,5,4]},
   {id:5,name:'Polar 120',color:'#ffe5aa',price:4900,drive:1.11,damp:1.72,wind:.47,lift:1.12,heavy:true,label:'Atravessa rajadas com estabilidade e mantém a velocidade com cargas pesadas.',stats:[4,5,5]}
 ];
 // name, freight, start x, initial length, target x/y, slack each side, wind, par, time,
 // hazards [x, width, top, lift amplitude, angular velocity], movement and weather
 const jobs=[
   ['Primeira entrega','box',224,308,735,550,59,6,19,65,[],0,'sun'],
   ['No vão','iron',793,349,228,528,53,11,21,58,[[512,116,429]],0,'sun'],
   ['Peça única','glass',173,383,776,547,46,13,24,58,[[483,92,337]],0,'haze'],
   ['Garagem suspensa','car',793,330,266,520,46,16,24,54,[[542,100,386]],64,'night'],
   ['Água nas alturas','pool',195,390,770,559,46,15,26,55,[[505,115,346]],0,'sun'],
   ['Turno da noite','box',800,407,243,545,41,20,25,51,[[528,135,356,67,1.19]],0,'night'],
   ['Entre torres','iron',183,379,640,537,37,22,28,54,[[396,67,343],[877,80,409]],0,'rain'],
   ['Vaga estreita','car',821,399,253,554,36,25,26,47,[[485,85,320],[67,49,451]],0,'haze'],
   ['Vento cruzado','glass',177,334,717,525,33,24,29,50,[[429,115,335,72,1.06]],80,'rain'],
   ['Borda infinita','pool',804,399,279,547,32,26,31,51,[[556,90,335,56,1.47]],73,'night'],
   ['Frente fria','box',169,414,701,559,30,32,31,47,[[356,72,324,69,1.26],[895,52,439]],0,'rain'],
   ['Por um fio','glass',815,406,284,558,27,32,34,52,[[521,91,318,95,1.38],[681,46,387]],63,'rain'],
   // The harbor. The deck follows the waves. Gates and aerial traffic cross the route.
   ['Primeira maré','boat',178,384,752,513,50,12,23,61,[[451,86,359]],0,'harbor',{wave:16}],
   ['Dique seco','pipes',824,387,248,521,42,16,24,57,[[518,81,337,34,1.24,73]],0,'harbor'],
   ['Voo rasante','power',179,390,777,547,44,15,25,60,[],0,'sea',{air:['drone',488,315,55,137,1.01]}],
   ['Na balsa','digger',813,401,240,511,43,15,25,59,[[514,97,379]],56,'harbor',{wave:18}],
   ['Comporta','box',158,395,788,522,39,18,28,56,[[499,91,301,149,.8,0,'gate']],0,'sea'],
   ['Carga expressa','rail',823,405,238,547,37,19,27,56,[[540,77,354,69,1.15,47]],0,'harbor',{gust:13}],
   ['Vela ao vento','boat',171,372,757,507,40,22,29,55,[[464,73,313,43,1.3]],59,'sea',{wave:21,gust:14}],
   ['Passagem livre','pipes',839,380,212,552,36,21,30,56,[[394,60,408],[633,57,367]],0,'harbor',{air:['drone',500,316,52,146,0.83]}],
   ['Cais de vidro','glass',193,385,755,525,34,18,31,56,[[464,69,338,97,1.14,78]],43,'sea',{wave:14}],
   ['Canal estreito','digger',803,405,212,535,37,23,32,53,[[570,66,314,138,.94,0,'gate'],[387,46,396,48,1.13]],0,'harbor',{gust:-15}],
   ['Contra a maré','power',173,416,767,511,32,26,34,55,[],72,'sea',{wave:22,air:['drone',472,292,44,134,0.93]}],
   ['Porto fechado','boat',817,382,219,517,31,28,35,54,[[535,88,292,147,.84,34,'gate']],57,'sea',{wave:22,gust:-16}],
   // High-altitude freight. The gondola travels on a diagonal between two points.
   ['Pico nevado','digger',169,398,766,535,49,14,24,63,[[485,99,355]],0,'alps',{air:['cabin',473,309,121,84,0.76]}],
   ['Estação polar','rail',811,406,218,539,41,18,26,56,[[548,106,316,62,1.17,56]],0,'snow',{gust:14}],
   ['Sinal do céu','sat',177,382,786,533,44,15,28,61,[[385,60,365],[566,61,327,47,1.03]],0,'alps'],
   ['No desfiladeiro','power',820,399,226,517,40,21,27,55,[[498,90,342,129,.89,0,'gate']],46,'snow'],
   ['Linha de gelo','pipes',163,373,778,521,37,20,29,57,[[516,76,405]],58,'alps',{air:['cabin',499,278,132,-100,0.79]}],
   ['Túnel de vento','car',822,402,235,535,36,20,32,55,[[553,88,322,78,.94,59]],57,'blizzard',{gust:22}],
   ['Hotel no topo','pool',187,399,751,534,36,19,33,57,[[451,79,339,45,1.21]],0,'alps',{air:['drone',500,314,60,-144,0.71]}],
   ['Rota suspensa','rail',822,385,214,533,32,26,33,55,[[510,71,357,67,1.44]],0,'snow',{air:['cabin',500,338,108,-123,0.81],gust:13}],
   ['Céu de cristal','glass',175,378,795,541,32,22,34,54,[[437,81,305,137,.9,0,'gate'],[589,44,365]],53,'blizzard',{gust:-14}],
   ['No precipício','digger',820,392,209,548,30,27,35,54,[[610,64,310,122,.78,0,'gate'],[429,71,337,70,1.19,40]],0,'snow',{air:['drone',500,286,60,-144,0.81]}],
   ['Último trem','rail',181,388,770,549,29,29,36,54,[[440,105,319,90,.74,51]],60,'alps',{air:['cabin',500,314,108,123,0.62],gust:15}],
   ['Acima das nuvens','sat',805,392,222,542,28,27,38,56,[[512,89,302,149,.89,0,'gate']],47,'blizzard',{air:['cabin',500,338,108,123,0.92],gust:15}]
 ].map(([name,type,start,len,tx,ty,tol,wind,par,clock,blocks,move,weather,{air=null,wave=0,gust=0}={}],i)=>({
   air,wave,gust,region:Math.floor(i/perArea),
   i,name,type,load:freight[type],start,len,tx,ty,tol,wind,par,clock,blocks,move,weather,fee:i<12?260+i*45:650+Math.floor((i-12)/2)*40,
   pad:freight[type].w+tol*2,centerLimit:Math.round(tol*.78)
 }));
 // Cargo starts on a deck. Six outbound voyages alternate with six inbound ones.
 // The first two are available immediately, with the hook above the pickup point.
 const berth={quay:180,ship:666,pierY:470,deckY:445};
 const voyages=[
   ['Embarque','box',0,54,6,10,8,[]],
   ['Desembarque','digger',0,51,8,13,12,[]],
   ['Rota clássica','car',142,46,11,12,18,[[403,46,377]]],
   ['Aço em terra','iron',-172,43,15,16,17,[[411,54,364,38,1.23]]],
   ['Mar aberto','boat',205,40,17,19,20,[[397,51,349,53,.99]]],
   ['Carga pesada','pipes',-145,38,20,18,19,[[416,64,324,109,.83,0,'gate']]],
   ['Novo motor','power',248,36,21,19,22,[[411,57,328,51,1.15,35]],12],
   ['Frágil','glass',-220,35,18,22,24,[[418,58,338,101,1.04,0,'gate']]],
   ['Ferrovia','rail',262,34,23,21,21,[[405,49,344,71,1.12]],-14],
   ['Maré alta','box',-247,31,23,25,27,[[407,53,312,108,.92,43,'gate']],16],
   ['Fora de órbita','sat',310,30,22,22,28,[[393,45,326,75,1.26,36]]],
   ['Último turno','boat',-291,28,26,25,30,[[419,57,304,116,.89,38,'gate']],-15]
 ];
 voyages.forEach(([name,type,offset,tol,wind,swell,drift,blocks,gust=0],n)=>{
   const inbound=n%2===1,i=jobs.length,load=freight[type];
   const start=(inbound?berth.ship:berth.quay)+offset;
   const tx=inbound?berth.quay:berth.ship,ty=inbound?berth.pierY:berth.deckY;
   jobs.push({i,name,type,load,region:3,transfer:true,inbound,start,len:271,tx,ty,tol,wind,swell,drift,blocks,gust,
     wave:0,move:0,weather:'terminal',fee:930+60*n,par:31+n*2,clock:88+n*2,
     pad:load.w+2*tol,centerLimit:Math.round(tol*.78),catchRadius:Math.round(tol*.83)})
 });
 function gustAt(j,t){
   // Short bursts with a calm gap between them.
   const pulse=max(0,sin(1.18*t+j.i*.31));
   return j.gust*pulse*pulse;
 }
 function windAt(j,t){
   const p=j.i*1.74;
   return gustAt(j,t)+j.wind*(.61*sin(.89*t+p+.4)+.26*sin(1.53*t+2*p)+.3*cos(.46*t-p)+.12*sin(2.82*t+p));
 }
 const modes=[
   {name:'Assistido',note:'Mais tempo, menos vento e área de pouso maior.'},
   {name:'Normal',note:'Vento, prazos e precisão originais de cada missão.'},
   {name:'Perito',note:'Prazos e alvos menores. Adicional de 30% na entrega.'}
 ];
 function mission(i,level=1){
   const base=jobs[i];
   if(level===1)return base;
   const easy=level===0;
   const tol=Math.round(base.tol*(easy?1.28:.84));
   return {...base,tol,pad:base.load.w+tol*2,centerLimit:Math.round(tol*.78),
     catchRadius:base.transfer?Math.round(tol*.83):undefined,
     wind:base.wind*(easy?.62:1.08),gust:base.gust*(easy?.65:1.07),
     clock:Math.ceil(base.clock*(easy?1.32:.82)),par:Math.ceil(base.par*(easy?1.25:.93))};
 }
 const count=(s,test)=>s.stars.filter((a,i)=>a&&test(jobs[i],a)).length;
 const medals=[
   ['estreia','Primeiro turno','Conclua a primeira entrega.',1,120,s=>count(s,()=>true)],
   ['perfeita','Na mosca','Ganhe três estrelas em uma fase.',1,180,s=>count(s,(_,n)=>n===3)],
   ['volta','Ida e volta','Complete um embarque e um desembarque.',2,260,s=>new Set(jobs.filter(j=>j.transfer&&s.stars[j.i]).map(j=>j.inbound)).size],
   ['porto','Mestre da maré','Conclua as 12 fases do Porto.',12,550,s=>count(s,j=>j.region===1)],
   ['cidade','Mestre de obras','Conclua as 12 fases do Centro.',12,450,s=>count(s,j=>j.region===0)],
   ['serra','Nas alturas','Conclua as 12 fases da Serra.',12,600,s=>count(s,j=>j.region===2)],
   ['navios','Capitão do cais','Conclua as 12 fases de Navios.',12,650,s=>count(s,j=>j.region===3)],
   ['cargas','De tudo um pouco','Entregue os 11 tipos de carga.',11,520,s=>new Set(jobs.filter(j=>s.stars[j.i]).map(j=>j.type)).size],
   ['frota','Frota completa','Tenha os seis guindastes na garagem.',6,720,s=>s.owned.length],
   ['perito','Sangue frio','Vença cinco fases diferentes no modo Perito.',5,640,s=>s.expert.length],
   ['mapa','Mapa completo','Conclua todas as fases.',48,1000,s=>count(s,()=>true)],
   ['lenda','Por um fio','Colete todas as estrelas.',144,1800,s=>s.stars.reduce((a,b)=>a+b,0)]
 ];
 function awards(s){
   return medals.map(([id,name,desc,goal,bonus,score])=>{
     const n=min(goal,score(s)),done=n===goal,taken=s.claimed.includes(id);
     return {id,name,desc,goal,bonus,n,done,taken,ready:done&&!taken}
   })
 }
 function claim(s,id){
   const a=awards(s).find(m=>m.id===id);
   if(!a?.ready)return 0;
   s.paid+=a.bonus;s.claimed.push(a.id);return a.bonus
 }
 class Run{
   constructor(i=0,rig=0,level=1){
     this.level=modes[level]?level:1;
     const j=mission(i,this.level);this.job=j;this.load=j.load;this.picking=!!j.transfer;this.seated=false;this.hookedAt=null;this.cleared=!j.transfer;this.rig=rigs[rig];
     this.x=j.start;this.v=0;this.l=j.len;this.dl=0;this.a=0;this.omega=0;
     this.x0=this.x;this.y0=this.l;this.t=0;this.fine=false;this.live=false;this.done=null;
     this.water=0;this.dw=0;this.spill=0;this.speed=0;this.vx=0;this.vy=0;
     this.blocks=j.blocks.map(([x,w,y,amp=0,hz=0,slide=0,kind='mast'])=>({x,x0:x,w,y,y0:y,amp,hz,slide,kind}));
     if(j.air){
       const [kind,x0,y0,range,rise,hz]=j.air;
       this.air={kind,x0,y0,range,rise,hz,w:kind==='cabin'?94:112,h:kind==='cabin'?69:49};
     }
     this.env();this.calc();
   }
   env(){
     const j=this.job,t=this.t,rate=j.i===11?.69:.54;
     this.wind=windAt(j,t);
     this.aim=j.tx+j.move*sin(t*rate);this.track=j.move*rate*cos(t*rate);
     this.gust=gustAt(j,t);
     this.deck=j.ty+j.wave*sin(t*.98);this.deckSpeed=j.wave*.98*cos(t*.98);
     if(j.transfer){
       const rate=.78+j.swell*.009;
       this.shipX=berth.ship+j.drift*sin(t*.52);
       this.shipY=berth.deckY+j.swell*sin(t*rate);
       this.quayX=berth.quay;this.quayY=berth.pierY;
       this.srcX=j.inbound?this.shipX:this.quayX;this.srcY=j.inbound?this.shipY:this.quayY;
       this.dstX=j.inbound?this.quayX:this.shipX;this.dstY=j.inbound?this.quayY:this.shipY;
       const onShip=this.picking===j.inbound;
       this.aim=this.picking?this.srcX:this.dstX;this.deck=this.picking?this.srcY:this.dstY;
       this.srcSpeed=j.inbound?j.swell*rate*cos(t*rate):0;
       this.track=onShip?j.drift*.52*cos(t*.52):0;
       this.deckSpeed=onShip?j.swell*rate*cos(t*rate):0;
     }
     for(const b of this.blocks){
       b.y=b.y0+b.amp*sin(t*b.hz);
       b.x=b.x0+b.slide*sin(t*.85);
     }
     const a=this.air;
     if(a){
       a.x=a.x0+a.range*sin(t*a.hz);
       a.y=a.y0+a.rise*sin(t*a.hz+(a.kind==='drone'?1.2:0));
     }
   }
   calc(){
     this.cx=this.x+this.l*sin(this.a);
     this.cy=this.l*cos(this.a);
     this.tilt=-.46*this.a+.09*this.water;
     this.dx=this.cx-this.aim;
     this.gap=this.deck-this.cy;
     this.aligned=abs(this.dx)<=(this.picking?this.job.catchRadius:this.job.tol);
     this.side=abs(this.vx-this.track);
     this.speed=max(0,this.vy-this.deckSpeed);
     this.fast=!this.picking&&this.speed>this.load.limit;
     this.sway=this.side>(this.picking?80:this.load.side)||abs(this.a)>.218;
     this.safe=this.aligned&&!this.fast&&!this.sway;
   }
   finish(why){
     if(this.done)return;
     const j=this.job,ok=why==='ok';
     const center=abs(this.dx)*2<=j.centerLimit;
     const quick=this.t<=j.par;
     const stars=ok?1+Number(center)+Number(quick):0;
     const amount=ok?Math.round((j.fee+(center?100:0)+(quick?80:0))*(this.level===2?1.3:1)):0;
     this.done={why,ok,stars,amount,quick,center,time:this.t,dx:abs(this.dx),speed:this.speed,side:this.side};
   }
   // Before lift-off the sling follows the source deck, including its vertical motion.
   seat(){
     this.picking=false;this.seated=true;this.cleared=false;
     this.env();this.x=this.srcX;this.l=this.srcY;
     this.v=this.dl=this.a=this.omega=this.vx=this.vy=0;this.calc();
   }
   catchEye(winch){
     // A missed approach stops at the eye. The player can trim left or right and lower again.
     if(this.gap>0.5)return;
     if((winch>0||winch===0&&this.dl>0)&&this.aligned&&this.side<=80){
       this.hookedAt=this.t;this.seat();return
     }
     this.l=this.deck/cos(this.a);
     this.dl=min(this.dl,0);this.vy=this.deckSpeed;
     this.calc()
   }
   step(ax=0,winch=0){
     if(this.done||!this.live)return;
     this.t+=dt;this.env();
     const g=1640,j=this.job,f=this.load,rig=this.rig,slow=this.fine;
     if(this.seated){
       this.seat();
       if(this.t>=j.clock){this.finish('time');return}
       if(winch>=0)return;
       this.seated=false
     }
     if(j.transfer&&!this.cleared&&!this.picking)ax=0;
     const before=this.v;
     const maxV=(slow?rig.fineDrive||53:211*rig.drive)*(rig.heavy?1:f.drive||(j.type==='iron'?.89:1));
     const restrict=f.w*.51;
     const prev=this.x;
     this.v=approach(this.v,ax*maxV,(ax?515:810*(rig.brake||1))*(slow?.95:1)*dt);
     this.x=clip(this.x+dt*this.v,restrict,world-restrict);
     this.v=(this.x-prev)/dt;
     const accel=(this.v-before)/dt;
     const oldLen=this.l;
     const climb=winch<0&&!slow?(rig.lift||1):1;
     const match=rig.heave&&slow&&winch>0?this.deckSpeed:0;
     const cable=winch*(slow?(rig.slow||31):137*climb)+match;
     this.dl=approach(this.dl,cable,dt*(winch===0?530*(rig.brake||1):winch<0?329*climb:242));
     this.l=clip(this.l+this.dl*dt,f.hook+22,727);
     this.dl=(this.l-oldLen)/dt;
     // Forced pendulum with a translating pivot, changing radius, damping and air drag.
     const force=this.wind*(this.picking?2:6.4)*f.wind*rig.wind+this.water*86;
     const damping=(this.picking?3.7:slow?1.96:1.04)*f.damp*rig.damp;
     const angular=((force-accel)*cos(this.a)-g*sin(this.a))/this.l-(damping+2*this.dl/this.l)*this.omega;
     this.omega+=angular*dt;
     this.a+=this.omega*dt;
     if(j.type==='pool'){
       this.dw+=dt*(-18*this.water-1.09*this.dw+this.omega*2.35+clip(accel,-800,800)*.003);
       this.water=clip(this.water+dt*this.dw,-.84,.84);
       this.spill=clip(this.spill+dt*max(0,abs(this.water)+.52*abs(this.a)-.23)*2.7,0,1);
       if(this.spill>=1){this.finish('water');return}
     }
     this.vx=this.v+this.dl*sin(this.a)+this.omega*this.l*cos(this.a);
     this.vy=this.dl*cos(this.a)-this.omega*this.l*sin(this.a);
     this.calc();
     if(this.t>=j.clock){this.finish('time');return}
     const hw=f.w*.485;
     if(j.transfer){
       if(this.picking){this.catchEye(winch);return}
       if(!this.cleared){
         if(this.srcY-this.cy>=72)this.cleared=true;
         else{
           if(winch>=0&&this.cy>=this.srcY)this.seat();
           return
         }
       }
       // Contact with the actual source, the receiving deck, or open water.
       if(abs(this.cx-this.srcX)<160+hw&&this.cy>=this.srcY){
         if(abs(this.cx-this.srcX)<j.catchRadius&&this.vy-this.srcSpeed<=f.limit&&!this.sway)this.seat();
         else this.finish('origin');
         return
       }
     }
     for(const b of this.blocks){
       const overlap=hw+b.w*.5-abs(this.cx-b.x);
       if(overlap>0&&this.cy+abs(this.tilt)*hw*.7>b.y+1){this.finish(b.kind==='gate'?'gate':b.slide?'slider':'tower');return}
     }
     const a=this.air;
     if(a&&abs(this.cx-a.x)<hw+a.w*.48&&this.cy>a.y-a.h*.48&&this.cy-f.h<a.y+a.h*.48){
       this.finish(a.kind);return
     }
     if(this.cy>=this.deck){
       const contact=abs(this.dx)<j.pad*.5+hw;
       if(contact){
         if(this.cy>this.deck+6||!this.aligned)this.finish('edge');
         else if(this.fast)this.finish('hard');
         else if(this.sway)this.finish('swing');
         else this.finish('ok');
       }else if(this.cy>=this.deck+48)this.finish('miss');
     }
   }
 }
 const initial=()=>({paid:0,rig:0,level:1,claimed:[],expert:[],owned:[0],stars:Array(jobs.length).fill(0),best:Array(jobs.length).fill(null),mute:false,region:0});
 const allowed=(s,i)=>Number.isInteger(i)&&i>=0&&i<jobs.length&&(i%perArea===0||i===37||s.stars[i-1]>0);
 function next(s){
   const start=s.region*perArea;
   for(let n=0;n<jobs.length;n++){
     const i=(n+start)%jobs.length;
     if(!s.stars[i])return i;
   }
   return start+perArea-1
 }
 function restore(s){
   const p=initial();
   if(!s||!Array.isArray(s.stars)||!Array.isArray(s.best))return p;
   p.stars=p.stars.map((_,i)=>clip(Math.floor(+s.stars[i]||0),0,3));
   p.best=p.best.map((_,i)=>Number.isFinite(+s.best[i])&&s.best[i]>0?+s.best[i]:null);
   p.owned=rigs.filter(r=>!r.id||Array.isArray(s.owned)&&s.owned.includes(r.id)).map(r=>r.id);
   p.rig=p.owned.includes(s.rig)?s.rig:0;p.paid=clip(+s.paid||0,0,99999999);p.mute=!!s.mute;
   p.level=Number.isInteger(s.level)&&modes[s.level]?s.level:1;
   p.claimed=medals.map(a=>a[0]).filter(id=>Array.isArray(s.claimed)&&s.claimed.includes(id));
   p.expert=jobs.map(j=>j.i).filter(i=>p.stars[i]&&Array.isArray(s.expert)&&s.expert.includes(i));
   if(Number.isInteger(s.region)&&regions[s.region])p.region=s.region;
   return p
 }
 function award(s,r){
   const d=r.done;if(!d?.ok||d.awarded||r.trial)return;
   const i=r.job.i;d.awarded=true;d.newBest=!s.best[i]||s.best[i]>d.time;
   s.region=r.job.region;s.stars[i]=max(s.stars[i],d.stars);s.paid+=d.amount;
   if(r.level===2&&!s.expert.includes(i))s.expert.push(i);
   if(d.newBest)s.best[i]=d.time;
 }
 function equip(s,id){
   const r=rigs[id];if(!r)return false;
   if(!s.owned.includes(id)){
     if(s.paid<r.price)return false;
     s.paid-=r.price;s.owned.push(id);
   }
   s.rig=id;return true;
 }
 return {dt,px,world,clip,Run,modes,mission,awards,claim,jobs,rigs,freight,initial,windAt,allowed,award,equip,next,regions,perArea,restore};
})();
if(typeof module!=='undefined')module.exports=Lift;
