/* Física, filas e regras. O eixo longitudinal aponta para o hospital. */
(function(root){
'use strict';
const {min,max,abs,hypot,sin,cos,PI,sign,floor,round}=Math;
const cap=(x,a,b)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t);
const LANE=68, SIGNAL_TIME=.385, BRIDGE_TIME=.415, RUSH_AT=3, BRAKE_LIMIT=2.5;
function rng(seed){let n=seed>>>0;return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)}
// Nome, cenário, clima, largada e pico em km/h, folga das filas e sequência.
// A folga pertence ao mapa e não muda quando se ajusta a velocidade.
const routes=[
 ['Primeira sirene', 'Centro histórico',0,50,62,0,'ambasbadsbambsb'],
 ['Hora do rush', 'Avenida Central',0,55,69,0,'bbsadbsbtdbdabdsb'],
 ['Desvio na chuva','Distrito Neon',1,60,76,0,'bxbsdxbtdsbxdbaxbsd'],
 ['Ponte do cais','Margem Norte',0,65,83,7,'bpdabspbtdxspdbtdpsb'],
 ['Pista de gelo','Colina Branca',2,70,90,15,'absdtxbdpsdtxdbsaxbtd'],
 ['Último ônibus','Terminal Leste',1,75,97,28,'dtshdbxthbsphdbtxbshtb'],
 ['Na contramão do tempo','Avenida Central',0,80,104,41,'htsdbhsdpbdtxdhxsapbthd'],
 ['Alerta de nevasca','Colina Branca',2,85,111,52,'xdsbthxsphxdpbthdtxbhbsd'],
 ['Plantão da madrugada','Distrito Neon',1,90,118,60,'dxshptdhsdxhpstxhdptxsbhdp'],
];
const campaign=routes.length;
// As seis rotas independentes ficam disponíveis mesmo no primeiro plantão.
routes.push(
 ['Orla das Palmeiras','Praia do Sol',0,95,125,0,'mbmsadmbspambdsmabm'],
 ['Parque do Lago','Jardim Botânico',0,101,134,0,'asmdbsmmadbxmbsdmspmb'],
 ['Feira Central','Mercado Municipal',0,108,144,0,'bmsmdsdbmsxmsdmsmbtbdsm'],
 ['Cais dos Gigantes','Terminal de Cargas',0,116,155,26,'mpdtbmsthpmdpbtxmhsptmhd'],
 ['Marina Neon','Baía das Luzes',1,125,168,35,'mbsxmdpmxbsmtbxpsmhdsmpbxm'],
 ['Serra do Gelo','Vale dos Pinheiros',2,135,184,52,'mxdpmbstmdhbpxmdtxsmphbsmdb']
);
// Amplitude, comprimento da curva, fase e pares de paisagens por trecho.
// 0 praia, 1 jardim, 2 porto, 3 feira, 4 neon, 5 marina, 6 rio, 7 vila, 8 centro.
const plans=[
 [73,1390,-.84,['31','83','18','38']], [81,1310,1.18,['83','13','88','31']],
 [80,1350,-1.17,['48','84','54','85']], [94,1500,-.44,['23','22','12','20']],
 [91,1380,1.96,['76','68','67','78']], [74,1170,1.15,['84','85','54','88']],
 [90,1280,2.32,['18','82','13','31']], [99,1410,-1.85,['67','77','86','66']],
 [86,1200,-.41,['54','84','55','48']],
 [90,1690,-1.25,['10','30','10','30']], [101,1435,.18,['11','10','11','31']],
 [70,1120,-1.46,['33','13','38','33']], [98,1610,2.64,['22','02','22','21']],
 [87,1310,-1.59,['45','54','45','48']], [104,1460,.74,['67','76','66','67']]
];
function path(s){
 const [amplitude,wave,offset,zones]=plans[s.id>=0?s.id:[9,13,14][s.sky]];
 const spans=[];let past=0;
 function curve(z){
   if(!s.loop&&s.dist>0){
     const left=s.dist-z;
     if(left<156)z=s.dist-156;
     else if(left<256)z=s.dist-156-(left-156)*(left-156)/200;
     else z+=50;
   }else z+=50;
   let b=z-past;
   for(const mid of spans){
     const d=z-mid;
     if(d<=-178)break;
     b-=d>=178?296:d< -118?(d+178)**2/120:d>118?296-(178-d)**2/120:148+d;
   }
   const q=b*PI*2/wave+offset;
   return amplitude*(.85*sin(q)+.15*sin(q*2.08+.48)+.08*sin(q*.37-.91))
 }
 return {curve,zones,add:z=>spans.push(z+50),trim:z=>{while(spans.length&&spans[0]<z-1300){spans.shift();past+=296}}}
}
const missions=routes.map(([name,zone,sky,startKmh,peakKmh,clearance,list],id)=>
 ({name,zone,sky,startKmh,peakKmh,clearance,list,id}));
// Dez unidades da pista equivalem a um metro. A física usa unidades por segundo.
const toSpeed=kmh=>kmh/.36;
function cruising(s){
 const {startKmh,peakKmh}=s.route;
 // A sequência dá pontos imediatamente. O ganho de velocidade entra aos poucos.
 const adrenaline=s.rush?smooth(cap((s.time-s.rushStart)/2.6,0,1)):0;
 // O modo sem fim avança uma faixa de velocidade a cada quatro passagens.
 if(s.loop){
   const level=min(missions.length-1,s.passed/4);
   const lo=missions[floor(level)],hi=missions[min(lo.id+1,missions.length-1)];
   const speed=r=>mix(r.startKmh,r.peakKmh,adrenaline);
   return toSpeed(mix(speed(lo),speed(hi),level-lo.id))
 }
 const progress=smooth(cap(s.z/(s.dist*.8),0,1));
 return toSpeed(mix(startKmh,peakKmh,.35*progress+.65*adrenaline))
}
const widths=[56,47,47,48,49,46,49,47,52,52,51,46,29,34,30,34],lens=[110,90,89,87,94,89,99,91,150,161,106,90,64,69,61,67];
const isBig=id=>id===8||id===9;
// As dimensões mudam apenas o desenho. A frente usa a mesma referência
// para os nove modelos e a lógica de frenagem é comum a todos.
const services=['Ambulâncias','Polícia','Bombeiros'];
const fleet=[
 // chave, família, nome curto, nome completo, quadro, largura, comprimento, giroflex, posição do farol
 ['classica',0,'Clássica','Resgate clássico',[44,8,226,429],63,113,.36,.14,1],
 ['uti',0,'UTI móvel','UTI móvel',[88,6,239,480],61,123,.285,.166,.98],
 ['suporte',0,'Suporte','Suporte avançado',[465,11,223,471],57,121,.337,.182,1.035],
 ['patrulha',1,'Patrulha 21','Patrulha 21',[844,15,230,471],55,108,.448,.169,1],
 ['ronda',1,'SUV','Ronda SUV',[1225,6,235,481],58,117,.408,.181,.965],
 ['esportiva',1,'Esportiva 07','Esportiva 07',[84,525,246,475],55,104,.444,.154,1.035],
 ['bomba',2,'Autobomba','Autobomba',[456,509,245,499],62,134,.042,.186,1],
 ['escada',2,'Autoescada','Autoescada',[842,510,234,495],64,145,.038,.214,.96],
 ['picape',2,'Picape 4×4','Resgate 4×4',[1206,512,272,499],62,116,.345,.157,1.043]
].map(([key,group,short,name,frame,w,h,bar,spacing,pitch],index)=>Object.freeze({
 key,group,short,name,frame,w,h,bar,spacing,pitch,index,
 image:index?'plantao':'frota',cover:index?'modelo'+index:'capa',
 siren:['siren','patrol','fire'][group],service:services[group]
}));
function unit(key){return fleet.find(v=>v.key===key)||fleet[0]}
function make(id=0,opt={},emit=()=>{}){
 const loop=id===-1,day=id===-2,seed=opt.seed??(9987+id*329),rnd=rng(seed),pick=a=>a[floor(rnd()*a.length)];
 const spec=loop?{name:'Plantão sem fim',zone:'Sobrevivência',sky:seed%3,list:'',startKmh:missions[0].startKmh,peakKmh:missions.at(-1).peakKmh,id}:day?{name:'Desafio do dia',zone:'Rota diária',sky:seed%3,list:Array.from({length:22},(_,i)=>i?pick('bmsxhdbptds'):pick('ab')).join(''),startKmh:75,peakKmh:125,clearance:24,id}:missions[id];
 const s={id,seed,sky:spec.sky,route:spec,loop,day,scene:'go',time:0,clock:0,life:3,score:0,combo:0,bestCombo:0,passed:0,moves:0,errors:0,focus:0,energy:55,uses:0,perfect:0,
  rush:false,rushStart:0,burst:0,topSpeed:0,z:0,v:toSpeed(spec.startKmh),events:[],next:0,dist:0,length:0,shake:0,warning:0,skid:0,boost:0,hold:null,brake:null,finish:0,toast:null,points:[],miss:null,flash:0,brakeTime:0};
 s.unit=unit(opt.vehicle);
 s.path=path(s);
 const sound=(n,side=0)=>emit('fx',n,side);
 let prev=0,prevHalf=0,serial=0;
 function tip(text,t=1.25,color='#f8faff'){s.toast={text,t,max:t,color}}
 function newEvent(k,i){
   let side=rnd()<.5?1:-1,heavy=k==='h'||k==='t',type=k==='p'?'bridge':k==='s'?'signal':k==='x'?'wreck':'jam';
   let half=type==='bridge'?130:type==='signal'?112:heavy?109:67;
   // As sequências de toques precisam de mais asfalto que as filas simples.
   const tight=loop?cap((i*3.3-10)/60,0,1):spec.clearance/60;
   const extra=(k==='h'?113:k==='d'||k==='t'?56:k==='x'?28:k==='p'||k==='s'?36:0)
     +tight*('dht'.includes(k)?59:'ps'.includes(k)?24:0);
   let space=i?prevHalf+half+max(66,115-max(0,id)*4-rnd()*32)+extra:410;
   let z=prev+space;prev=z;prevHalf=half;
   if(k==='p')s.path.add(z);
   let ev={index:i,k,type,z,side,half,list:[],done:false,passed:false,missed:false,wait:0,delay:0,state:0,hold:0,tip:0,lights:rnd()*5,hero:null,affected:false};
   let models=[1,2,3,4,5,6,7,10,11,12,14];
   const add=(lane,offset=0,model=pick(models))=>{
    if(i===0&&lane!==0&&model===2)model=lane>0?1:4;
    let car={id:serial++,x:lane*LANE,lane,orig:lane,offset,model,len:lens[model],w:widths[model],moving:false,from:lane,t:0,rot:0,signal:0,blink:0,bump:0,progress:0,complete:false};
    ev.list.push(car);return car
   };
   if(type==='jam'||type==='wreck'){
    const hero=heavy?(k==='h'?9:8):type==='wreck'?6:k==='m'?12+(i+max(0,id))%4:i===0?2:i%5===2?12+(i+1)%4:pick(models);
    ev.hero=add(0,0,hero);
    if(type==='wreck')ev.hero.rot=-.196*side;
    const short=()=>pick([1,2,3,4,5,7,11,13,15]);
    const outer=(l,off=0)=>add(2*l,off,short());
    if(k==='d'||k==='t'||k==='h'){
      if(k==='h'){add(side,-52,short());add(side,52,short())}
      else add(side,round((rnd()-.5)*18));
      add(-side,0,k==='t'||k==='h'?pick([6,8,10]):short());
      outer(-side,0)
    }else{
      if(k!=='a')add(-side,round((rnd()-.5)*32));
      if(rnd()<.68||i===0)outer(-side,round((rnd()-.5)*22));
      if(rnd()<.58||i===0)outer(side,round((rnd()-.5)*22))
    }
   }
   ev.limit=type==='signal'?144:type==='bridge'?157:62+ev.hero.len*.5;
   s.events.push(ev);
   return ev
 }
 function endless(){
   while(prev<s.z+1900){
    let i=s.events.length+s.next;
    let k=!i?'b':pick(i<5?'abbds':i<12?'bdsbtxpd':'hpdstxdhmtpd');
    if(s.events.at(-1)?.k===k&&'xpsh'.includes(k))k='d';
    newEvent(k,i)
   }
 }
 if(loop)endless();else{
   [...spec.list].forEach((v,i)=>newEvent(v,i));
   s.length=spec.list.length;s.dist=prev+prevHalf+370
 }
 // Pessoas e ciclistas avançam no tempo da partida, independentemente da câmera.
 // O sinal ou a ponte à frente delimitam o ponto de espera de cada um.
 s.locals=[];
 let block=-7;
 const streetRandom=rng(seed+7857);
 function local(side,z,bike,key,pair=false){
   if(!loop&&z>s.dist-195)return;
   const who=abs(key*37+side*131+seed),d=streetRandom();
   let stop=side===1&&!loop?s.dist-204:side*Infinity;
   for(const e of s.events){
     if(e.hero)continue;
     const gap=e.type==='bridge'?(bike?167:142):(bike?138:119),delta=(e.z-z)*side;
     if(abs(delta)<gap)return;
     if(delta>=gap&&delta<side*(stop-z)+gap)stop=e.z-side*gap;
   }
   const speed=(bike?48+11*d:13+7*d)*(s.sky===2?.86:1);
   const x=side*(bike?186.5:pair?208:215+4*cos(key*16));
   s.locals.push({z,side,x,bike,who,pair,stop,speed,walk:0,still:false})
 }
 function neighbors(dt){
   const limit=s.z+1430;
   while(block*103<limit){
     for(let side of [-1,1]){
       const at=block*103+side*26+12*sin(9*block);
       local(side,at,false,block,(block+side)%5===0);
       if((block+side)%3===0)local(side,at+24,true,block+42)
     }
     block++
   }
   let count=0;
   for(const a of s.locals)if(a.z>=s.z-715&&a.z<=s.z+1900)s.locals[count++]=a;
   s.locals.length=count;
   // Cada coluna nasce ordenada. Percorrer do primeiro ao último evita
   // que uma bicicleta ou uma pessoa pare sobre quem já espera no sinal.
   for(const side of [-1,1]){
     let bike=null,foot=null;
     for(let i=side>0?count-1:0;i>=0&&i<count;i-=side){
       const a=s.locals[i];
       if(a.side!==side)continue;
       const lead=a.bike?bike:foot;
       let left=(a.stop-a.z)*side;
       if(lead){
         const gap=a.bike?62:((side>0?lead:a).pair?42:24);
         left=min(left,(lead.z-a.z)*side-gap)
       }
       const step=min(max(0,left),a.speed*dt*cap(left/17,.08,1));
       a.z+=step*side;
       a.walk+=step/a.speed;
       a.still=left<.36;
       if(a.bike)bike=a;else foot=a
     }
   }
 }
 neighbors(0);

 function front(){return s.events.find(e=>!e.done)}
 function inReach(e){return !!e&&!e.done&&s.scene==='go'&&e.z>s.z&&e.z-s.z<930}
 function can(ev,car,dir){
   if(!car||car.complete||car.moving||ev.done||!dir)return false;
   let lane=car.lane+dir;
   if(abs(lane)>2||abs(lane)<=abs(car.lane))return false;
   return !ev.list.some(o=>o!==car&&o.lane===lane&&abs(o.offset-car.offset)<(car.len+o.len)*.5+4)
 }
 function choice(e,a){return can(e,a,e.side)?e.side:can(e,a,-e.side)?-e.side:0}
 function target(e){
   if(s.scene!=='go'||!e||e.done||e.wait>0||e.hero?.moving)return null;
   if(!e.hero)return e;
   if(choice(e,e.hero))return e.hero;
   return e.list.find(a=>a!==e.hero&&choice(e,a))||null
 }
 function error(e,car,txt){
   e.tip=.86;if(car)car.bump=.265;
   if(!s.miss||s.miss.t<.46){s.errors++;s.miss={t:.75};tip(txt,1,'#ffcc79')}
   return false
 }
 function register(e){
   if(e.done)return;
   e.done=true;e.tip=0;e.opened=s.time;
   if(s.brake===e){s.brake=null;s.brakeTime=0}
   s.passed++;s.combo=e.missed?0:s.combo+1;s.bestCombo=max(s.combo,s.bestCombo);
   // Vale o instante do comando. A duração do movimento não penaliza a pontuação.
   let margin=e.z-(e.commandZ??s.z)-e.limit;
   let perfect=!e.missed&&margin>=105;
   if(perfect)s.perfect++;
   let extra=({h:145,t:80,d:66,p:65,s:52,x:50})[e.k]||0;
   if(s.combo===RUSH_AT){s.rush=true;s.rushStart=s.time;s.burst=.76;sound('rush')}
   let pts=e.missed?30:100+extra+min(8,max(0,s.combo-1))*15+(perfect?55:0);
   if(s.rush)pts=round(1.5*pts);
   s.score+=pts;s.energy=min(100,s.energy+(e.missed?7:perfect?22:17));
   s.points.push({text:'+'+pts,good:perfect,z:e.z,life:.86});
   if(!e.missed)s.boost=.48;
 }
 function act(e,car=null,dir=0,swiped=false){
   if(!inReach(e)||e.wait>0)return false;
   if(e.type==='signal'){e.wait=SIGNAL_TIME;e.commandZ=s.z;e.state=1;e.pressed=s.time;s.moves++;return true}
   if(e.type==='bridge'){s.hold=e;e.commandZ=s.z;e.tip=.48;sound('motor');return true}
   if(!car||car.moving||car.complete||e.hero.moving)return false;
   if(e.type==='wreck'&&car===e.hero&&!swiped)return error(e,car,'Arraste o veículo avariado');
   let d=dir||choice(e,car);
   if(!can(e,car,d))return error(e,car,choice(e,e.hero)?'Use a faixa livre':'Abra espaço ao lado');
   if(car===e.hero)e.commandZ=s.z;
   // Se há dois carros curtos ao lado do ônibus, os dois cedem na mesma manobra.
   let row=e.k==='h'&&car!==e.hero?e.list.filter(a=>a.lane===car.lane):[car];
   if(row.some(a=>!can(e,a,d)))return error(e,car,'Abra espaço ao lado');
   for(const a of row){
     a.moving=true;a.from=a.lane;a.lane+=d;a.signal=d;a.t=0;
     a.dur=e.type==='wreck'?.239:isBig(a.model)?.241:s.sky===2?.209:.181;
     if(row.length>1&&a.offset>0)a.dur-=.021;
     a.start=a.rot;a.blink=1.35;a.bump=0
   }
   e.tip=0;
   s.moves++;s.miss=null;s.toast=null;sound(e.type==='wreck'?'tow':'move',d);
   return true
 }
 function release(){if(s.hold&&!s.hold.done&&s.hold.hold<.25)tip('Segure até a ponte fechar');s.hold=null}
 function focus(){
   if(s.scene!=='go'||s.focus>0)return false;
   if(s.energy<100){tip('Abra mais passagem para carregar o foco',1.5);return false}
   s.uses++;s.energy=0;s.focus=3.4;return true
 }
 function brake(e){
   s.life--;s.combo=0;s.rush=false;s.boost=s.burst=0;s.brake=e;s.brakeTime=0;e.missed=true;
   s.skid=1;s.warning=.92;s.shake=7;s.v=0;sound('brake');
   if(!s.life){s.scene='lost';s.finish=1.31;s.hold=null}
   else tip('Frenagem de emergência',.96,'#ffd0ba')
 }
 function tick(step){
   if(s.scene==='done')return;
   s.clock+=step;
   for(let k of ['warning','skid','flash','focus','boost','burst'])s[k]=max(0,s[k]-step);
   s.shake=max(0,s.shake-23*step);
   if(s.toast&&(s.toast.t-=step)<=0)s.toast=null;
   if(s.miss&&(s.miss.t-=step)<=0)s.miss=null;
   for(let f of s.points)f.life-=step;
   if(s.points.length)s.points=s.points.filter(f=>f.life>0);
   if(s.scene!=='go'){
     if((s.finish-=step)<=0){let win=s.scene==='won';s.scene='done';emit('end',win)}
     return
   }
   let dt=step*(s.focus>0?.32:1);s.time+=dt;neighbors(dt);
   for(let e of s.events){
    if(e.z<s.z-480||e.z>s.z+1100)continue;
    e.tip=max(0,e.tip-step);
    if(e.type==='signal'&&e.approach===undefined)e.approach=s.time;
    if(e.done&&!e.passed&&e.z-s.z<49){
      e.passed=true;if(s.v>100&&s.focus<=0)sound(s.rush&&s.v>235?'fly':'roll',e.hero?.lane||e.side)
    }
    if(e.type==='bridge'&&!e.done){
      if(e===s.hold){
        e.hold=min(1,e.hold+step/BRIDGE_TIME);
        if(e.hold===1){s.hold=null;e.state=2;s.moves++;register(e);sound('lock')}
      }else e.hold=max(0,e.hold-step*.259);
    }
    if(e.type==='signal'&&e.wait>0){
      e.wait=max(0,e.wait-step);if(e.wait===0){e.state=2;register(e)}
    }
    for(let a of e.list){
      a.bump=max(0,a.bump-step);a.blink=max(0,a.blink-step);
      if(!a.moving)continue;
      let t=min(1,a.t+=step/a.dur),f=smooth(t);
      a.progress=f;a.x=mix(a.from,a.lane,f)*LANE;
      a.rot=a.start*(1-f)+sin(PI*t)*a.signal*(isBig(a.model)?.147:.296);
      a.creep=smooth(t)*(a.orig===0?(e.type==='wreck'?9:39):e.k==='h'?5:18);
      if(t>=1){
        a.moving=false;a.complete=true;a.rot=0;
        if(a===e.hero)register(e)
      }
    }
   }
   let next=front();
   let targetV=cruising(s);
   const gap=next?next.z-s.z-next.limit:10000;
   const opening=next&&(next.hero?.moving||next.wait>0||next===s.hold);
   if(s.brake){
    s.brakeTime+=dt;
    if(s.brakeTime>=BRAKE_LIMIT&&!opening)brake(s.brake);
    return
   }
   if(next&&gap<35&&!opening)targetV*=.74+.26*cap(gap/35,0,1);
   if(!loop&&s.dist-s.z<155)targetV=min(targetV,66+2.32*(s.dist-s.z));
   s.v=mix(s.v,targetV,min(1,dt*(s.v<180?15:9.5)));
   // Em uma abertura já iniciada, distribua a aproximação pelo tempo restante.
   if(opening&&gap>0){
     const left=next.hero?.moving?(1-next.hero.t)*next.hero.dur:next.wait||(1-next.hold)*BRIDGE_TIME;
     // O gesto conclui em um passo inteiro. Arredondar para cima evita um
     // quadro parado antes da liberação, especialmente em alta velocidade.
     const ticks=max(1,Math.ceil(left/step)),need=gap/((ticks+.05)*dt);
     // Freia em poucos quadros, sem degrau: a velocidade não cai toda de uma vez.
     if(s.v>need)s.v=ticks<2?need:max(0,s.v-(s.v-need)*min(1,max(dt*20,1.6/ticks)));
     s.v=min(s.v,gap/dt*.98);
   }
   if(next&&s.z+dt*s.v>=next.z-next.limit){
     s.z=next.z-next.limit;
     if(opening){s.v=0;return}
     brake(next);return
   }
   s.topSpeed=max(s.topSpeed,s.v);
   s.z+=dt*s.v;
   if(loop){
     while(s.events[0]?.z<s.z-640){s.events.shift();s.next++}
     s.path.trim(s.z);endless()
   }else if(s.z>=s.dist){
     s.z=s.dist;s.scene='won';s.v=0;s.finish=1.45;s.score+=s.life*200
   }
 }
 function stars(){return (s.passed===s.length&&!loop)?(1+(s.life===3?1:0)+(s.perfect>=Math.ceil(s.length*.56)?1:0)):0}
 return {s,front,can,choice,target,act,tick,release,focus,stars}
}
root.Pista={services,fleet,unit,missions,campaign,make,lens,widths,cap,mix,rng,smooth,LANE,isBig,SIGNAL_TIME,BRIDGE_TIME,RUSH_AT,BRAKE_LIMIT};
})(globalThis);
