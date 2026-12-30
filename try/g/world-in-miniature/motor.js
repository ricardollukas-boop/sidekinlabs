// Sidekin Labs • procedural miniature powertrains. All sources are made in memory.
// A cycle spans two crank revolutions. Firing times, collector delays, valve
// noise and the damping of the resonant body are different on each vehicle.
const engines = {
  comet:     {hz:26, fire:[0,.96,2,3.03,4,4.98,6,7.05], tube:.0064, ring:375, bite:.50, high:1250, box:[8,12.2,16.9,21.7,27.8], idle:.335, power:1.48},
  rocket:    {hz:43, fire:[0,.97,2,2.97,4,4.97], tube:.0031, ring:655, bite:.76, high:2020, box:[7.7,12,16,20.3,24.8,30.6], idle:.335, power:1.56},
  manta:     {hz:38, fire:[0,1.04,2,3.04], tube:.0043, ring:488, bite:.66, high:1600, box:[7,11.6,15.9,20.1,23.6,28.8], idle:.38, power:1.60},
  formula:   {hz:41, fire:[0,1,2,3,4,5],     tube:0.0035, ring:610, bite:.86, high:1930, box:[7.6,12.0,16.4,20.7,25.2,30], idle:.345, power:1.56},
  trail:     {hz:30, fire:[0,.98,2,3.03], tube:.0061, ring:369, bite:.58, high:1360, box:[7,11.7,16.2,20.8,25.4,30], idle:.405, power:1.65},
  rally:     {hz:32, fire:[0,1,2,3],         tube:0.0057, ring:410, bite:.62, high:1430, box:[7,11.3,15.6,20.2,25], idle:.405, power:1.63},
  buggy:     {hz:36, fire:[0,1.08,2],        tube:0.0046, ring:490, bite:.72, high:1620, box:[6.6,10.2,14.7,19.3,23.4],idle:.475,power:1.65},
  pickup:    {hz:22, fire:[0,.97,2,3.04,4,5,5.96,7], tube:0.0073, ring:310, bite:.32, high:1030, box:[8.1,13.4,18.8,23.5],idle:.31,power:1.43},
  gt:        {hz:31, fire:[0,1,2,3,4,5,6,7], tube:0.0042, ring:525, bite:.66, high:1690, box:[8.3,12.9,17.7,22.1,27.4], idle:.32,power:1.55},
  prototype: {hz:39, fire:[0,.93,2,2.93,4,4.93], tube:0.0039, ring:560, bite:.78, high:1820, box:[8.3,12.5,16.3,20,24.2,29],idle:.365,power:1.6}
};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const TAU=Math.PI*2, SR=24000;
function rng(seed){
  let n=seed|0;
  return ()=>{ n=(Math.imul(1664525,n)+1013904223)|0; return n/2147483648 };
}
function normalize(samples,level){
  let sum=0,power=0;
  for(let x of samples)sum+=x;
  const avg=sum/samples.length;
  for(let i=0;i<samples.length;i++){samples[i]-=avg;power+=samples[i]**2}
  const k=level/Math.sqrt(power/samples.length+.0000001);
  for(let i=0;i<samples.length;i++){
    let x=samples[i]*k;
    samples[i]=x/Math.sqrt(1+x*x);
  }
  return samples;
}
function generateEngine(p){
  const size=2*SR, exhaust=new Float32Array(size), induction=new Float32Array(size);
  const rand=rng(Math.round(p.ring*131)), cyl=p.fire.length;
  const cycles=Math.round(2*p.hz*(cyl>4?.74:.88)),spacing=size/(cycles*cyl);
  // Two uneven banks and a compact collector. Small changes in timing,
  // pressure and pulse length keep the firing order without a fixed whistle.
  const weights=cyl===8?[1,.34,.7,.39,.45,.99,.34,.71]:
    cyl===6?[1,.41,.59,.93,.61,.33]:[1,.42,.86,.49];
  const echo=Math.round(SR*p.tube);
  let drift=0;
  for(let c=0;c<cycles;c++){
    drift=.81*drift+.157*rand();
    for(let j=0;j<cyl;j++){
      const offset=Math.round((c*cyl+p.fire[j]+(j%2)*.237+drift+.084*rand())*spacing+size)%size;
      const gain=weights[j]*(1+.31*rand()),delay=echo+Math.round(spacing*(j%2)*.24);
      const pitch=(96+.083*p.ring)*(1+.155*rand()),decay=.988+.004*rand();
      const w=TAU*pitch/SR,b=2*Math.cos(w)*decay,k=decay*decay;
      // Short upper exhaust resonance keeps the rev sweep audible on small speakers.
      const overtone=w*(2.52+.19*rand()),db=2*Math.cos(overtone)*.984;
      let mid1=0,mid2=-Math.sin(overtone),y=0,z=-Math.sin(w),gas=0,slow=0,pressure=0;
      for(let n=0;n<450;n++){
        const i=(offset+n)%size;
        // Fresh band-limited airflow for every combustion event. Reusing
        // a short noise sample here turns the intake into a pitched buzzer.
        gas+=.29*(rand()-gas);slow+=.045*(gas-slow);
        pressure+=.22*(gas-slow-pressure);
        const decayLeft=1-n/450,puff=pressure*decayLeft*decayLeft*decayLeft;
        const pulse=gain*(y+(.39+.55*p.bite)*mid1+(1.12+p.bite)*puff);
        const nextMid=db*mid1-.968256*mid2;mid2=mid1;mid1=nextMid;
        exhaust[i]+=pulse;
        exhaust[(i+delay)%size]-=.32*pulse;
        exhaust[(i+delay*2)%size]+=.14*pulse;
        induction[i]+=gain*puff;
        const next=b*y-k*z;z=y;y=next;
      }
    }
  }
  // A rounded body resonance below the intake adds weight on acceleration.
  // Warm up the filters from the tail to preserve the seam of both loops.
  let rumble=0,mid=0,body=0,high=0;
  for(let i=-900;i<size;i++){
    const n=i<0?size+i:i;
    mid+=.143*(exhaust[n]-mid);rumble+=.016*(mid-rumble);
    body+=.17*(induction[n]-body);high+=.033*(body-high);
    if(i>=0){exhaust[i]=mid-rumble;induction[i]=body-high}
  }
  return [normalize(exhaust,.247),normalize(induction,.218)];
}
// Sound of rolling and sliding rubber, with a narrow, wandering resonance.
// No white-noise source is routed directly to the speakers.
function surfaceLoop(kind){
  const n=SR*2,data=new Float32Array(n), rand=rng(3389+kind*112);
  let a=0,b=0,c=0,y=0,y2=0;
  for(let i=-900;i<n;i++){
    const x=rand(); a+=(x-a)*.22; b+=(a-b)*.031; c+=(b-c)*.009;
    const t=i/SR;
    const freq=kind===1?610+66*Math.sin(13*t)+32*Math.sin(41*t):180+43*Math.sin(17*t);
    const f=TAU*freq/SR, r=kind===1?.988:.939;
    const next=2*r*Math.cos(f)*y-r*r*y2+(a-b)*f*.042;
    y2=y;y=next;
    if(i>=0)data[i]=(kind===1?y+.10*(a-b):y*.50+1.6*(b-c))*(.76+.08*Math.sin(t*32)+.10*Math.sin(t*19));
  }
  if(kind===2)for(let j=0;j<315;j++){
    const off=Math.floor(Math.abs(rand())*n),v=Math.pow(rand(),4);
    for(let k=0;k<180;k++)data[(off+k)%n]+=v*Math.exp(-k/26)*(.11*rand()+.23*Math.sin(.29*k));
  }
  return spliceLoop(data);
}
// Intake rush under boost. Two smoothed streams feed a moving resonance,
// keeping the air behind the engine note without adding high-frequency hiss.
function airLoop(){
  const data=new Float32Array(2*SR),rand=rng(9212);
  let fast=0,mid=0,slow=0,y=0,y2=0;
  for(let i=-900;i<data.length;i++){
    fast+=(rand()-fast)*.23;mid+=(fast-mid)*.105;slow+=(mid-slow)*.029;
    const t=i/SR,f=TAU*(347+55*Math.sin(t*4)+17*Math.sin(t*29))/SR;
    const next=1.947*Math.cos(f)*y-.9735**2*y2+(mid-slow)*f*.05;
    y2=y;y=next;
    if(i>=0)data[i]=(.72*y+mid-slow)*(.92+.055*Math.sin(13*t)+.045*Math.sin(26.3*t));
  }
  return spliceLoop(data);
}
function spliceLoop(data){
  // Smoothly splice the first and last few milliseconds of the random bed.
  const n=data.length;
  const fade=300;
  for(let i=0;i<fade;i++)data[i]=data[n-fade+i]*(1-i/fade)+data[i]*i/fade;
  return normalize(data.subarray(0,n-fade),.21);
}
// Small wheel contacts excite damped resonances in the bridge deck.
// The thin ruler flexes, the thick board absorbs vibration more quickly,
// and the metal ladder carries a pair of higher, longer ringing modes.
function deckLoop(variant){
  const modes=[
    [[128,.024,1],[277,.016,.67],[467,.011,.34]],
    [[93,.012,1],[191,.009,.69],[338,.008,.48]],
    [[161,.025,.76],[402,.033,.62],[696,.022,.36]]
  ][variant];
  const rand=rng(1281+variant),n=SR*1.5;
  const force=new Float32Array(n),out=new Float32Array(n);
  for(let j=0;j<460;j++)force[Math.floor((rand()+1)*n/2)]+=rand()**3;
  const joints=[5,3,11][variant];
  for(let j=0;j<joints;j++){
    const k=Math.round((j+.16)*n/joints);
    force[k]+=1.6+.27*rand();
    force[k+Math.round(.038*SR)]+=.74;
  }
  for(const [hz,decay,strength] of modes){
    const angle=TAU*hz/SR,r=Math.exp(-1/(decay*SR)),c=2*r*Math.cos(angle);
    const gain=strength*Math.sin(angle);
    let prev=0,prev2=0;
    for(let i=-SR/4;i<n;i++){
      const y=c*prev-r*r*prev2+gain*force[i<0?i+n:i];
      if(i>=0)out[i]+=y;
      prev2=prev;prev=y;
    }
  }
  return normalize(out,.2);
}
function treadHit(){
  const a=new Float32Array(Math.round(.117*SR));
  for(let i=0;i<a.length;i++){
    const t=i/SR;
    const tire=Math.sin(TAU*(97*t+.64*(1-Math.exp(-136*t))))*Math.exp(-36*t);
    const wood=(.46*Math.sin(TAU*233*t)+.27*Math.sin(TAU*396*t))*Math.exp(-65*t);
    a[i]=(tire+wood)*(1-Math.exp(-590*t))*Math.min(1,(a.length-1-i)/240);
  }
  return a;
}
// Brush roller, fan and the muffled suction inside the cleaner. The roller
// slightly loads the motor on each turn. There is no open noise channel.
function cleanerLoop(){
  const a=new Float32Array(SR+300),rand=rng(4781);
  let x=0,y=0,z=0;
  for(let i=-600;i<a.length;i++){
    const t=TAU*i/SR,brush=Math.sin(7*t+.16*Math.sin(3*t));
    const shaft=114*t+.39*brush+.48*Math.sin(2*t);
    x+=(rand()-x)*.16;y+=(x-y)*.084;z+=(y-z)*.019;
    if(i>=0)a[i]=.19*Math.sin(shaft)+.105*Math.sin(2*shaft+.6)+
      .054*Math.sin(5*shaft)+(.89+.15*brush)*(y-z)*2.6;
  }
  return spliceLoop(a);
}
function hitSound(kind){
  const rand=rng(819+kind.length+kind.charCodeAt(0)),wet=kind==='splash';
  const dur=wet?.37:kind==='metal'?.43:kind==='shift'?.11:.24;
  const out=new Float32Array(Math.round(dur*SR));
  let a=0,b=0;
  for(let i=0;i<out.length;i++){
    const t=i/SR; a+=(rand()-a)*.36;b+=(a-b)*.095;
    if(wet){
      out[i]=(.65*(a-b)+.18*b)*Math.exp(-9*t)*(1-Math.exp(-350*t));
    }else{
      let y=0;
      for(let k=0;k<3;k++){
        const u=t-[0,.015,.042][k];if(u<0)continue;
        const ringing=kind==='metal';
        const body=Math.sin(TAU*(98*u+1.15*(1-Math.exp(-u*115))))*Math.exp(-32*u);
        const shell=.48*Math.sin(TAU*(ringing?393:247)*u)*Math.exp(-(ringing?15:57)*u)+.29*Math.sin(TAU*(ringing?1220:735)*u)*Math.exp(-(ringing?23:95)*u);
        y+=(body+shell+2.4*(a-b)*Math.exp(-96*u))*[1,.45,.17][k];
      }
      out[i]=y;
    }
  }
  if(wet)for(let j=0;j<22;j++){
    const start=Math.floor(Math.abs(rand())*SR*.22),f=180+Math.abs(rand())*600;
    for(let k=0;k<1250;k++)out[start+k]+=.036*Math.sin(TAU*f*(1+k/3500)*k/SR)*Math.exp(-k/320);
  }
  normalize(out,.16);
  for(let k=0;k<250;k++)out[out.length-k-1]*=k/250;
  return out;
}

// Short, original one-shots. Each buffer is generated once on first use.
// Values are duration, playback gain and the minimum gap between repeats.
const cues={
  coin:[.245,.154,.049], jump:[.255,.21,.16], land:[.29,.32,.12],
  buy:[.39,.19,.14], reward:[.86,.235,.48], boost:[.365,.26,.25],
  stage:[.48,.154,.32], champion:[1.88,.264,.98],
  cat:[.374,.073,.96],swipe:[.218,.151,.28],
  vacuum:[.158,.058,.72],step:[.259,.147,.155],
  drop:[.316,.123,.24],bounce:[.187,.169,.115],paws:[.186,.088,.168],
  launch:[.466,.237,.31],floor:[.554,.301,.36],touchdown:[.328,.265,.22]
};
const nearby={cat:'cat',swipe:'cat',paws:'cat',vacuum:'vacuum',step:'walk',drop:'drop',bounce:'drop'};
function makeCue(kind){
  const a=new Float32Array(Math.ceil(SR*cues[kind][0]));
  const rand=rng(1274+kind.charCodeAt(0));
  // A damped mode, with a frequency transient at the start of each strike.
  function mode(delay,hz,volume,decay,attack=.003,bend=0,relax=.018){
    const start=Math.round(delay*SR),end=Math.min(a.length,start+Math.ceil(decay*SR*6.5));
    // Sustained podium bells use a fixed-frequency resonator so their long
    // tails need only multiplies and adds after each strike.
    if(kind==='champion'&&decay>.04){
      const w=TAU*hz/SR,k=2*Math.cos(w),rise=Math.exp(-1/(SR*attack)),fall=Math.exp(-1/(SR*decay));
      let y=0,prev=-Math.sin(w),edge=1;
      for(let i=start;i<end;i++){
        a[i]+=y*volume*(1-edge);
        const next=k*y-prev;prev=y;y=next;
        volume*=fall;edge*=rise;
      }
      return;
    }
    for(let i=start;i<end;i++){
      const t=(i-start)/SR,phase=hz*t+bend*relax*(1-Math.exp(-t/relax));
      a[i]+=volume*Math.sin(TAU*phase)*(1-Math.exp(-t/attack))*Math.exp(-t/decay);
    }
  }
  function chime(delay,hz,volume,decay){
    mode(delay,hz,volume,decay,.0026,8);
    mode(delay,hz*2.012,volume*.29,decay*.46,.0015,13);
    mode(delay,hz*2.687,volume*.125,decay*.28,.001);
    mode(delay,hz*.5,volume*.31,decay*.52,.003);
  }
  // Brief band-limited mechanical detail. Fade both ends of the impulse.
  function friction(delay,duration,strength,fc1,fc2,target=a){
    const start=Math.round(delay*SR),count=Math.round(duration*SR);
    let fast=0,slow=0;
    for(let i=0;i<count&&start+i<target.length;i++){
      const u=i/count,cutoff=fc1+(fc2-fc1)*u;
      fast+=(rand()-fast)*cutoff;slow+=(fast-slow)*cutoff*.33;
      target[start+i]+=(fast-slow)*strength*Math.sin(Math.PI*u)*(1-u);
    }
  }
  if(kind==='launch'){
    // Two tires clearing the lip, then a gust climbing through the chassis.
    mode(0,98,.61,.029,.002,122,.01);
    mode(.041,153,.34,.023,.002,97,.017);
    friction(.005,.414,2.7,.04,.253);
    mode(.023,264,.31,.137,.064,-162,.152);
    mode(.061,443,.14,.117,.052,-252,.121);
    for(let i=1;i<a.length;i++)a[i]=.31*a[i]+.69*a[i-1];
  }else if(kind==='floor'){
    // A shell skittering over hard tile. Each successive contact is lower
    // and softer, with a short ceramic reflection between bounces.
    for(const [when,level,hz] of [[0,.9,192],[.086,.55,158],[.188,.39,118],[.28,.23,88]]){
      mode(when,hz*.69,level,.052,.0018,123,.015);
      mode(when,hz*2.31,level*.56,.033,.001,48);
      mode(when+.007,936,level*.23,.041,.0013,21);
      friction(when,.053,level*1.95,.38,.129);
    }
    mode(.033,102,.32,.114,.04,290,.129);
    for(let i=1;i<a.length;i++)a[i]=.48*a[i]+.52*a[i-1];
  }else if(kind==='touchdown'){
    // Compression on the front and rear axles and a brief upward shimmer.
    mode(0,83,.94,.045,.0017,84,.011);
    mode(.002,231,.46,.021,.0017,83);
    mode(.056,101,.64,.035,.0025,117,.016);
    friction(.007,.111,1.34,.21,.061);
    mode(.109,142,.22,.04,.006,-34);
    mode(.081,493.88,.255,.068,.009,-18);
    mode(.137,739.99,.228,.057,.008,-15);
  }else if(kind==='drop'){
    // A small release click gives way to a descending, airy whoop.
    mode(0,363,.36,.014,.0014,137,.007);
    friction(0,.042,.95,.28,.084);
    mode(.009,169,.57,.119,.038,315,.115);
    mode(.016,347,.145,.08,.024,579,.113);
    friction(.012,.291,1.9,.059,.16);
    for(let i=1;i<a.length;i++)a[i]=.27*a[i]+.73*a[i-1];
  }else if(kind==='bounce'){
    // A hollow object hitting a hard floor, with a brief flex of its shell.
    mode(0,111,.74,.039,.0019,81,.012);
    mode(.001,282,.43,.026,.0011,54,.011);
    mode(.002,613,.17,.014,.0016,79,.008);
    friction(0,.041,1.03,.36,.086);
    mode(.026,171,.12,.029,.005,-32,.013);
  }else if(kind==='paws'){
    // One bound in a single buffer. The two front contacts are nearly
    // together, followed by the softer push of the hind legs.
    for(const [when,hz,level] of [[0,146,.66],[.027,164,.44],[.1,121,.53],[.121,138,.31]]){
      mode(when,hz,level,.014,.003,55,.009);
      friction(when,.042,level*1.45,.21,.063);
    }
    for(let i=1;i<a.length;i++)a[i]=.32*a[i]+.68*a[i-1];
  }else if(kind==='step'){
    // A soft heel landing, the sole flexing, then a quieter toe strike.
    mode(0,79,.8,.046,.004,62,.017);
    mode(.004,171,.33,.029,.002,73,.012);
    friction(.003,.073,1.6,.26,.065);
    mode(.082,106,.35,.032,.005,42);
    friction(.061,.145,1.08,.073,.18);
  }else if(kind==='cat'){
    // A closed-mouth trill. A low flutter modulates the vocal folds while
    // the mouth opens briefly, introducing a second, nasal resonance.
    let phase=0,wobble=0;
    for(let i=0;i<a.length;i+=2){
      const u=i/a.length,t=i/SR,shape=Math.sin(Math.PI*u);
      const trill=Math.sin(TAU*(22*t+8*t*t)),open=shape*shape;
      wobble+=(rand()-wobble)*.021;
      const hz=232+133*open+48*u+9*trill+47*wobble;
      phase+=2*TAU*hz/SR;
      const voice=Math.sin(phase)+(.18+.36*open)*Math.sin(2*phase+.32)+
        .21*Math.sin(3*phase+.7)+.08*Math.sin(4*phase);
      a[i]=shape*(.64+.35*trill)*(voice+.61*wobble);
      if(i)a[i-1]=.5*(a[i-2]+a[i]);
    }
    friction(.011,.16,.85,.078,.112);
  }else if(kind==='swipe'){
    // Air displaced on the downstroke, then soft paw pads against the floor.
    friction(0,.156,1.74,.041,.186);
    friction(.089,.122,1.24,.25,.048);
    mode(.103,114,.54,.025,.002,89,.013);
    mode(.127,245,.19,.012,.002,62,.009);
    for(let i=1;i<a.length;i++)a[i]=.34*a[i]+.66*a[i-1];
  }else if(kind==='vacuum'){
    mode(0,662,.62,.044,.013,-26,.012);
    mode(.003,1324,.082,.028,.012,-52,.012);
  }else if(kind==='coin'){
    chime(0,806,.57,.046);chime(.042,1209,.46,.042);
    mode(.002,1570,.13,.012,.0007,160);
  }else if(kind==='jump'){
    mode(0,94,.66,.027,.003,66);
    mode(.02,322,.29,.085,.039,-184,.12);
    friction(.005,.226,1.85,.039,.235);
  }else if(kind==='boost'){
    // A valve snap, pressure pulse and a rising, muffled roar.
    friction(0,.049,1.3,.34,.11);
    mode(.002,79,.84,.052,.002,104,.018);
    mode(.019,203,.4,.109,.032,-128,.11);
    mode(.022,413,.18,.085,.028,-261,.106);
    friction(.008,.346,2.55,.065,.245);
  }else if(kind==='land'){
    // Rubber front wheels, second axle, then a softer suspension rebound.
    for(const [when,level] of [[0,1],[.042,.57],[.125,.17]]){
      mode(when,87,.92*level,.053,.0018,88,.016);
      mode(when,185,.51*level,.023,.0023,128,.022);
      mode(when,375,.25*level,.012,.0017,44,.013);
      friction(when,.059,1.6*level,.33,.075);
    }
  }else if(kind==='buy'){
    // Two ratchet clicks and a pair of ringing metal plates.
    for(const t of [0,.037]){
      mode(t,243,.58,.019,.001,260,.008);
      mode(t,827,.31,.016,.0009,84);
      friction(t,.025,1.1,.48,.13);
    }
    chime(.064,587,.46,.062);chime(.123,880,.63,.075);
  }else if(kind==='stage'){
    // A soft swish and two felt strikes between rounds.
    friction(0,.18,.96,.067,.18);
    chime(.018,440,.54,.058);chime(.114,660,.58,.078);
    mode(.105,220,.32,.092,.013);
  }else if(kind==='champion'){
    // Confetti pop, then a small scattering of paper.
    mode(0,89,.65,.04,.002,144,.023);
    friction(0,.103,2.05,.49,.124);
    for(let j=0;j<27;j++)friction(.024+.43*rand()**2,.011,.42,.73,.31);
    for(const [time,hz,level] of [[.046,440,.49],[.149,554.37,.47],
        [.253,659.26,.48],[.427,880,.59],[.47,1318.51,.20]]){
      chime(time,hz,level,time<.42?.122:.22);
    }
    mode(.385,220,.43,.254,.025);
    mode(.411,329.63,.27,.225,.03);
    // Stagger the individual applause rhythms. Each clap has two palm
    // transients and a softer, delayed reflection from the stands.
    const claps=Array.from({length:7},()=>{
      const sample=new Float32Array(960);
      friction(0,.023,1,.61+.06*rand(),.28,sample);
      friction(.007,.033,.74,.46,.21,sample);
      let low=0;
      for(let i=0;i<sample.length;i++)sample[i]=low+=(sample[i]-low)*.62;
      return sample;
    });
    for(let j=0;j<37;j++){
      const period=.266+.081*rand(),level=.49+.24*rand();
      for(let time=.265+.155*rand();time<1.77;time+=period+.028*rand()){
        const v=level*Math.min(1,time*3,(1.77-time)*1.9),start=Math.floor(time*SR);
        const clap=claps[Math.floor(.5*claps.length*(1+rand()))];
        const echo=start+Math.round((.049+.017*rand())*SR);
        for(let i=0;i<clap.length;i++){
          const x=v*clap[i];
          a[start+i]+=x;a[echo+i]+=.26*x;
        }
      }
    }
    // A band of distant cheering swells behind the chime, then falls away.
    let prev=0,prev2=0;
    for(let i=0;i<a.length;i++){
      const t=i/SR,arc=Math.sin(Math.PI*i/a.length);
      const f=TAU*(412+231*arc+32*Math.sin(13*t))/SR;
      const y=1.948*Math.cos(f)*prev-.974**2*prev2+rand()*f;
      prev2=prev;prev=y;
      a[i]+=.043*y*arc*arc;
    }
  }else if(kind==='reward'){
    for(const [delay,hz,level,tail] of [[0,392,.59,.097],[.089,494,.53,.101],
        [.167,587,.55,.12],[.278,784,.68,.145],[.306,1175,.24,.12]]){
      chime(delay,hz,level,tail);
      mode(delay,hz*.5,.39*level,tail*1.37,.012);
    }
    mode(.254,196,.47,.128,.023);
  }
  // Guaranteed zero endpoints, including when a cue is pitch-shifted.
  let peak=0;
  for(let i=0;i<a.length;i++){
    a[i]*=Math.min(1,i/10,(a.length-1-i)/360);
    peak=Math.max(peak,Math.abs(a[i]));
  }
  for(let i=0;i<a.length;i++)a[i]*=.86/Math.max(peak,.001);
  return a;
}

export function makeMotor(){
  let ac,bus,drive,limiter,muted=false,disposed=false,unavailable=false;
  let rearTires,air,gapSound;
  let bridge,tread,step=-1,treadTime=-1;
  let cleaner,foot=1;
  const roomSounds=new Map();
  let lastState='',lastTime=0,lastSlip=false,lastSpeed=0,lastSurface='',lastHit=-1,load=0,nextVoice=0;
  const samples=new Map(), voices=[], surfaces=[];
  const param=(p,value,seconds=.05)=>p.setTargetAtTime(value,ac.currentTime,seconds);
  const buffer=(key,create)=>{
    if(!samples.has(key)){
      const a=create(),b=ac.createBuffer(1,a.length,SR);
      b.getChannelData(0).set(a);
      samples.set(key,b);
    }
    return samples.get(key);
  };
  function init(){
    if(disposed||unavailable)return;
    if(!ac){
      try{
        const Context=globalThis.AudioContext||globalThis.webkitAudioContext;
        if(!Context){unavailable=true;return}
        ac=new Context({latencyHint:'interactive'});
        bus=ac.createGain();bus.gain.value=muted?0:.83;
        drive=ac.createGain();drive.gain.value=0;
        limiter=ac.createDynamicsCompressor();
        limiter.threshold.value=-12;limiter.knee.value=8;
        limiter.ratio.value=5;limiter.attack.value=.002;limiter.release.value=.13;
        drive.connect(bus);bus.connect(limiter);limiter.connect(ac.destination);
        for(let i=0;i<3;i++)surfaces.push(layer(buffer('surface'+i,()=>surfaceLoop(i)),drive));
      }catch{unavailable=true;return}
    }
    if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().catch(()=>{});
  }
  function layer(buf,destination,offset=0){
    const source=ac.createBufferSource(),amp=ac.createGain();
    source.buffer=buf;source.loop=true;amp.gain.value=0;
    source.connect(amp);amp.connect(destination);source.start(0,offset);
    return {source,amp};
  }
  function mixLayer(layer,volume,rate,delay=.06,glide=.062){
    param(layer.amp.gain,volume,delay);
    param(layer.source.playbackRate,rate,glide);
  }
  function releaseContact(sound){
    param(sound.amp.gain,0,.009);
    sound.source.stop(ac.currentTime+.05);
  }
  function endGap(){
    if(gapSound){releaseContact(gapSound);gapSound=null}
  }
  function quietCrossing(){
    if(bridge){releaseContact(bridge);bridge=null}
    if(tread){releaseContact(tread);tread=null}
  }
  function mixRoom(life){
    // The caller passes proximity as the cue gain. Follow a departing car
    // through the tail without applying that distance attenuation twice.
    for(const [kind,sound] of roomSounds){
      const distance=life?.[nearby[kind]]||0;
      if(distance<=0){
        releaseContact(sound);roomSounds.delete(kind);
      }else param(sound.amp.gain,Math.min(sound.level,distance*cues[kind][1]),.029);
    }
    const near=life?.active?clamp(life.vacuum||0):0;
    if(near>.01){
      if(!cleaner){
        cleaner=layer(buffer('cleaner',cleanerLoop),drive);
        cleaner.source.playbackRate.value=.81;
      }
      mixLayer(cleaner,.093*near,.94+.075*near,.056);
    }else if(cleaner){
      releaseContact(cleaner);cleaner=null;
    }
  }
  function contactAudio(crossing,speed,grounded,t){
    const next=crossing?.kind==='stairs'?crossing.step:-1;
    const down=next>step;
    step=next;
    const moving=grounded&&speed>1;
    const variant=crossing?.kind==='bridge'&&moving?crossing.variant:-1;
    if(bridge&&bridge.variant!==variant){releaseContact(bridge);bridge=null}
    if(variant>=0){
      if(!bridge){
        bridge=layer(buffer('deck'+variant,()=>deckLoop(variant)),drive);
        bridge.variant=variant;
      }
      const f=clamp((speed-1)/24);
      mixLayer(bridge,(variant===2?.102:.125)*Math.sqrt(f),.64+.63*f,.032);
    }
    // Only a change of tread triggers an impact. Never catch up missed
    // steps after a pause, a jump or a slow frame.
    if(down&&moving&&t-treadTime>.044){
      if(tread)releaseContact(tread);
      treadTime=t;
      const source=ac.createBufferSource(),amp=ac.createGain();
      const f=clamp((speed-1)/20);
      source.buffer=buffer('tread',treadHit);
      source.playbackRate.value=.87+.19*f+.044*Math.sin(step*2.48);
      amp.gain.value=.127*Math.sqrt(f)*(1+.074*Math.sin(step*1.95));
      source.connect(amp);amp.connect(drive);
      tread={source,amp};
      source.onended=()=>{if(tread?.source===source)tread=null};
      source.start();
    }
  }
  function makeVoice(model,i){
    const p=engines[model],filter=ac.createBiquadFilter();
    filter.type='lowpass';filter.Q.value=-3.2;
    let pan=null;
    if(i&&ac.createStereoPanner){
      pan=ac.createStereoPanner();filter.connect(pan);pan.connect(drive);
    }else filter.connect(drive);
    if(!samples.has(model+'0')){
      const audio=generateEngine(p);
      for(let j=0;j<2;j++)buffer(model+j,()=>audio[j]);
    }
    const motor=layer(samples.get(model+'0'),filter,i*.43);
    const intake=i?null:layer(samples.get(model+'1'),filter);
    // An overdrive above each car's original final ratio leaves room for
    // faster straights and for a tuned engine running under boost.
    const gears=[...p.box,p.box[p.box.length-1]*1.27];
    return {model,p,motor,intake,filter,pan,gears,gear:0,shift:-2,pull:0,previous:null,dist:null,pressure:0,tires:null,jet:null};
  }
  function stopVoice(v){
    if(!v)return;
    for(const l of [v.motor,v.intake,v.tires,v.jet])if(l){
      param(l.amp.gain,0,.015);
      l.source.stop(ac.currentTime+.08);
    }
  }
  // Both layers follow the car through its existing low-pass and stereo pan.
  // Keep sources through brief gaps between bends, then free idle voices.
  function rivalLayer(voice,key,level,rate,offset,t){
    let sound=voice[key];
    if(level<.0008){
      if(!sound)return;
      if(!sound.quietUntil){
        param(sound.amp.gain,0,key==='tires'?.025:.055);
        sound.quietUntil=t+.85;
      }else if(t>sound.quietUntil){
        sound.source.stop();voice[key]=null;
      }
      return;
    }
    if(!sound){
      const data=key==='tires'?samples.get('surface1'):buffer('air',airLoop);
      sound=voice[key]=layer(data,voice.filter,offset);
    }
    sound.quietUntil=0;
    mixLayer(sound,level,rate,.04);
  }
  function hit(kind,gain,rate=1){
    if(!ac||muted||unavailable||disposed)return;
    const out=ac.createGain(),source=ac.createBufferSource();
    out.gain.value=gain;
    source.buffer=buffer(kind,()=>hitSound(kind));
    source.playbackRate.value=rate;
    source.connect(out);out.connect(bus);source.start();
  }
  // Retain the original numeric API for contact, launch and finish cues.
  function effect(freq=160,vol=.10,dur=.14,type='triangle'){
    if(!ac||muted||unavailable||disposed)return;
    if(freq<180){
      if(ac.currentTime-lastHit<.075)return;
      lastHit=ac.currentTime;
      const heavy=lastSurface==='garage'||freq===105;
      hit(heavy?'metal':'impact',clamp(vol*3.2,.21,.7)*(.48+.52*clamp(lastSpeed/10)),(.94+Math.random()*.13)*(freq===80?.74:1));
      return;
    }
    // Short starting light ticks and a springy double click at the finish.
    const finish=freq===530,go=freq>=650;
    const trigger=buffer('signal'+freq+'-'+dur,()=>{
      const d=new Float32Array(Math.round(SR*dur)),r=rng(901);
      for(let i=0;i<d.length;i++){
        let t=i/SR;
        for(const delay of finish?[0,.134,.246]:[0]){
          const s=t-delay;if(s<0)continue;
          const f=freq*(1+delay*1.48),k=TAU*f*s;
          const click=1.4*r()*Math.exp(-460*s);
          const bell=Math.sin(k)+.27*Math.sin(2.03*k)+.18*Math.sin(3.8*k);
          d[i]+=(click+bell)*Math.exp(-s*(finish?18:go?19:36))*Math.min(1,s*780);
        }
      }
      for(let j=0;j<120;j++)d[d.length-1-j]*=j/120;
      return d;
    });
    const out=ac.createGain(),src=ac.createBufferSource();
    out.gain.value=vol*.85;src.buffer=trigger;src.connect(out);out.connect(bus);src.start();
  }
  const cueTimes=new Map();
  let coinStep=0;
  function cue(kind,intensity=1){
    if(disposed||muted||unavailable||!Object.prototype.hasOwnProperty.call(cues,kind)||!Number.isFinite(intensity)||intensity<=0)return;
    const room=Object.prototype.hasOwnProperty.call(nearby,kind);
    const gapCue=kind==='launch'||kind==='touchdown'||kind==='floor';
    if((room||gapCue)&&(lastState!=='race'||intensity<=.01))return;
    if(!ac)init();
    if(!ac||unavailable)return;
    const [,level,gap]=cues[kind],t=ac.currentTime;
    const delta=t-(cueTimes.get(kind)??-2);
    if(delta<gap)return;
    cueTimes.set(kind,t);
    let pitch=1,amp=level*clamp(intensity,0,1.4);
    if(room){
      if(kind==='step'){foot=-foot;pitch=1+.042*foot+.037*(Math.random()-.5)}
      else if(kind!=='vacuum')pitch=.95+Math.random()*.085;
    }else if(gapCue){
      pitch=kind==='launch'?.93+.12*clamp(lastSpeed/35):1.04-.082*clamp(intensity);
    }else if(kind==='coin'){
      coinStep=delta<.62?(coinStep+1)%5:0;
      pitch=[1,1.122,1.26,1.335,1.189][coinStep];
      if(delta<.14)amp*=.72;
    }else if(kind==='land'||kind==='jump'){
      pitch=(kind==='land'?1.13-.14*clamp(intensity):.97+.07*clamp(lastSpeed/20))*(.974+Math.random()*.052);
    }
    const src=ac.createBufferSource(),out=ac.createGain();
    src.buffer=buffer('cue-'+kind,()=>makeCue(kind));
    src.playbackRate.value=pitch;
    out.gain.value=amp;
    if(gapCue){
      endGap();
      gapSound={source:src,amp:out};
      src.onended=()=>{if(gapSound?.source===src)gapSound=null};
    }else if(room){
      const old=roomSounds.get(kind);
      if(old)releaseContact(old);
      roomSounds.set(kind,{source:src,amp:out,level:amp});
      src.onended=()=>{if(roomSounds.get(kind)?.source===src)roomSounds.delete(kind)};
    }
    src.connect(out);out.connect(room||gapCue||kind==='boost'?drive:bus);src.start();
  }
  function setMuted(value){
    muted=!!value;
    if(muted&&ac){quietCrossing();mixRoom(null);endGap()}
    if(bus)param(bus.gain,muted?0:.83,.025);
  }
  function update({state,player,racers,slip=0,steer=0,input={},trackKey,airborne=false,drift=0,boost=0,crossing,life}){
    if(!ac||unavailable||disposed)return;
    const t=ac.currentTime,dt=clamp(t-lastTime,.001,.17);
    lastTime=t;lastSurface=trackKey;
    const active=(state==='race'||state==='count');
    const changing=lastState!==state;
    if(state!=='race'&&gapSound)endGap();
    if(life||cleaner||roomSounds.size)mixRoom(state==='race'&&!muted?life:null);
    if(state!=='race'||trackKey!=='house'||!crossing){
      quietCrossing();
      if(state!=='pause'){step=-1;treadTime=-1}
    }else contactAudio(crossing,Math.abs(player.speed),!airborne&&!muted,t);
    if(changing){
      param(drive.gain,active?1:0,active?.07:.024);
      if(state==='menu'||state==='finish'){
        while(voices.length>1)stopVoice(voices.pop());
      }
      if(state==='count'){
        for(const voice of voices)if(voice){voice.gear=0;voice.shift=-2;voice.pull=0;voice.previous=null;voice.dist=null;voice.pressure=0}
        lastSlip=false;load=0;
      }
      lastState=state;
    }
    if(!active||muted)return;
    while(voices.length>racers.length)stopVoice(voices.pop());
    if(changing&&racers.length===1){
      lastSlip=false;load=0;
      if(voices[0]){voices[0].gear=0;voices[0].shift=-2;voices[0].previous=null;voices[0].pull=0}
    }
    const gas=!!input.gas,brake=!!input.brake;
    const speed=Math.abs(player.speed);
    const slide=!airborne&&state==='race'?clamp(drift||0)*clamp((speed-2)/7):0;
    const nitro=state==='race'?clamp(boost||0):0;
    load+=((gas&&!brake?1:brake&&player.speed<0?.41:0)-load)*(1-Math.exp(-dt/(gas?.066:.115)));
    for(let index=0;index<racers.length;index++){
      const car=racers[index],own=car===player;
      const model=Object.prototype.hasOwnProperty.call(engines,car.model)?car.model:'rally';
      let voice=voices[index];
      if(!voice||voice.model!==model){
        // Spread cold synthesis across the countdown, giving the driver
        // immediate priority. Restarts reuse all cached sound buffers.
        if(!own&&t<nextVoice)continue;
        stopVoice(voice);voice=voices[index]=makeVoice(model,index);
        nextVoice=t+.14;
      }
      const {motor,intake,p,filter,pan,gears}=voice;
      let v=Math.abs(car.speed),distance=1,doppler=1;
      let thrust=nitro,skid=slide;
      if(!own){
        const pos=car.g.position,listener=player.g.position;
        const dx=pos.x-listener.x,dz=pos.z-listener.z,d=Math.hypot(dx,dz,(pos.y||0)-(listener.y||0));
        distance=1/(1+(d/9)**2);
        if(voice.dist!==null)doppler=1+clamp((voice.dist-d)/dt/235,-.095,.095);
        voice.dist=d;
        if(pan)param(pan.pan,clamp((-dx*Math.cos(player.angle)+dz*Math.sin(player.angle))/Math.max(4,d),-.9,.9),.085);
        thrust=state==='race'?clamp(car.boost||0):0;
        skid=state==='race'&&!car.airborne?clamp(car.drift||0)*clamp((v-2)/7):0;
        // A brief rush of pressure marks the onset, without replaying the
        // driver's boost cue. Tire and air detail fade before the motor does.
        const attack=Math.max(0,thrust-voice.pressure);
        voice.pressure+=(thrust-voice.pressure)*(1-Math.exp(-dt/.17));
        const near=distance*Math.sqrt(distance)*clamp((20-d)/8);
        const onGrass=trackKey==='garden';
        rivalLayer(voice,'tires',near*skid*(onGrass?.027:.058)*(1-.3*slide),
          (.68+.24*clamp(v/21)+.14*skid+.021*index)*doppler,index*.37,t);
        rivalLayer(voice,'jet',near*(.046*thrust+.042*attack)*(1-.32*nitro),
          (.78+.51*clamp(v/30)+.19*thrust+.024*index)*doppler,index*.51,t);
      }
      // As the car settles at cruising speed the exhaust recedes even
      // when the accelerator stays down. Smooth out tire and frame jitter.
      const acceleration=voice.previous===null?0:(v-voice.previous)/dt;
      voice.previous=v;
      const demand=clamp(acceleration/8);
      voice.pull+=(demand-voice.pull)*(1-Math.exp(-dt/(demand>voice.pull?.093:.36)));
      const pull=voice.pull;
      // Up- and downshift bands are separated to avoid hunting near a corner.
      const before=voice.gear;
      while(voice.gear<gears.length-1&&v>gears[voice.gear])voice.gear++;
      while(voice.gear>0&&v<gears[voice.gear-1]*.79)voice.gear--;
      if(before!==voice.gear&&t-voice.shift>.18){
        voice.shift=t;
        if(own&&!airborne&&before<voice.gear&&load>.28)hit('shift',.046,.99+.034*voice.gear);
      }
      const shift=clamp((t-voice.shift)/.17);
      const ratio=v/gears[voice.gear],torque=Math.max(own?load:clamp(.19+v/32),thrust);
      const idle=p.idle+.007*Math.sin(t*8+index);
      const revs=ratio<=.96?ratio:.96+.175*(1-Math.exp(-5.71*(ratio-.96)));
      const rpm=Math.max(idle,revs*p.power)
        +torque*((1-clamp(v/6))*.31+.055)+(own&&airborne?.09+.155*torque:own&&slip>0?.07:0);
      const micro= .0039*Math.sin(t*6.5+index)+.0027*Math.sin(t*12.37+.5*index);
      const rate=rpm*doppler*(.953+.047*shift)*(1+micro)*(1+.12*thrust+.056*skid*torque);
      const vGain=own?.125+.038*torque+.111*pull*torque+.014*thrust:(.038+.018*torque)*distance;
      const rollOff=own?1:.43+.32*distance;
      param(filter.frequency,Math.min(1710,240+p.high*(.135+torque*.183+rate*.116+.222*pull+.062*thrust))*rollOff,.114);
      mixLayer(motor,vGain*(.62+.38*shift),rate,shift<1?.038:.07,.097);
      if(intake)mixLayer(intake,(.017+torque*(.025+.016*p.bite+.014*pull)+.035*nitro)*(.42+.58*shift),rate,.059,.097);
    }
    const offroad=trackKey==='garden', rolling=airborne?0:clamp(speed/21);
    const corner=clamp((Math.abs(steer)-.47)*2)*clamp((speed-10)/8);
    const sliding=airborne?0:clamp((slip>0?.48:0)+(brake?clamp((speed-3)/9)*.91:0)+corner*.4+slide*.9);
    mixLayer(surfaces[0],rolling*(offroad?.026:.06),.49+rolling*.85);
    mixLayer(surfaces[1],sliding*(offroad?.045:.116),.78+rolling*.28+.012*Math.sin(t*28)+slide*(.08+.09*corner),.029);
    mixLayer(surfaces[2],offroad?rolling*.095+slide*.068:0,.7+rolling*.48);
    // The rear axle breaks loose at a different pitch. Reuse the existing
    // tire buffer out of phase, with independent speed and pressure changes.
    if(slide&&!rearTires)rearTires=layer(samples.get('surface1'),drive,.73);
    if(rearTires)mixLayer(rearTires,slide*(offroad?.048:.108)*(.83+.17*corner),
      .53+.22*rolling+.15*slide+.031*Math.sin(t*17),airborne?.013:.038);
    const rush=clamp((speed-22)/19);
    if((nitro||rush)&&!air)air=layer(buffer('air',airLoop),drive);
    if(air)mixLayer(air,nitro*(.052+.063*clamp(speed/34))+(1-nitro)*rush*.047,
      .72+.59*clamp(speed/39)+.21*nitro,nitro?.053:.098);
    if(!airborne&&slip>0&&!lastSlip){
      if(trackKey==='garage')hit('shift',.105,.83);
      else hit('splash',offroad?.22:.29,offroad?.75:1.04);
    }
    lastSlip=!airborne&&slip>0;lastSpeed=speed;
  }
  function dispose(){
    disposed=true;
    if(!ac)return;
    quietCrossing();mixRoom(null);endGap();
    if(ac.state!=='closed')ac.close().catch(()=>{});
    samples.clear();voices.length=0;surfaces.length=0;ac=null;bus=null;air=rearTires=null;
  }
  return {init,setMuted,update,effect,cue,dispose};
}
