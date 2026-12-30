/* PLOC! | Banco PCM e trilhas por cena. Tempos em segundos. */
(()=>{
  'use strict';
  const cues={tap:[0,.16],soft:[.16,.21],pop:[.37,.26],key:[.63,.81],coin:[1.44,.61],
    slide:[2.05,.38],rise:[2.43,.32],boom:[2.75,.84],hush:[3.59,1.02],
    charge:[4.61,.70],badge:[5.31,1.16],victory:[6.47,2.66],
    thunder:[9.13,1.17],chips:[10.30,.51],front:[10.81,.33],
    echoPop:[11.14,1.12],echoDeep:[12.26,1.29]};
  // O cristal das estrelas é sintetizado à parte para ter uma cauda mais curta
  // que a do teclado do banco, mesmo com cinco notas espaçadas de 56 ms.
  function cristalBuffer(device,rate){
    const b=device.createBuffer(1,Math.round(rate*.164),rate);
    const samples=b.getChannelData(0);
    for(let j=0;j<samples.length;j++){
      const t=j/rate,x=2*Math.PI*659.255*t;
      const env=(1-Math.exp(-t/.0035))*Math.exp(-t/.042)*Math.min(1,(samples.length-j)/(rate*.019));
      samples[j]=.32*env*(Math.sin(x)+.26*Math.sin(2.004*x)*Math.exp(-17*t)+
        .13*Math.sin(3.023*x)*Math.exp(-26*t)+.18*Math.sin(x*.5));
    }
    return b;
  }
  // Transposições de mundos.py. No Polo de Cristal, a oitava de baixo suaviza os agudos.
  const transpose=[0,3,5,-3,-5,0,-5];
  // Uma subdivisão da trilha em segundos. No Bosque, a pulsação é ternária.
  const tick=[21600/4,21000/4,24500/6,20000/4,20160/4,21600/4,20480/4].map(n=>n/44100);
  const stepsOfRain=[[-5,0],[0,4],[2,7],[0,4,9],[4,7,12]];
  // Cada evento contém timbre, atraso, semitons em relação à amostra e intensidade.
  function phrase(kind,n=1,combo=1,wave={}){
    const seq=[],pace=wave.pace||1;
    const root=transpose[wave.world]||0, pulse=tick[wave.world]||tick[0];
    // O cristal está em dó e o sininho metálico em sol. A partitura usa só graus em relação ao dó.
    function chime(degree,time,level){put('coin',time,root+degree-7,level)}
    function put(name,time,pitch=0,gain=1){seq.push([name,time,pitch,gain])}
    function bells(notes,beat,level,offset=0){
      notes.forEach((k,i)=>put('key',offset+i*beat,k,level*(i===notes.length-1?1:.83)));
    }
    switch(kind){
      case 'cristal':{
        // n é o índice da estrela, combo é o total; wave.combo é a sequência de jogadas.
        const row=Math.min(4,Math.max(0,(wave.combo||1)-1));
        const notes=[[0,2,4,7,9],[0,4,7,9,12],[2,4,7,9,14],[4,7,9,12,16],[4,7,12,16,19]][row];
        const degree=combo===1?[0,2,4,7,9][row]:notes[combo===3?n*2:n];
        put('cristal',0,root+degree-4,combo===1?.46:n===combo-1?.40:.29);
        break;
      }
      case 'bonusTime':bells([7,12,16],.074,.49,wave.delay||0);break;
      case 'clock':put('key',0,n<=1?16:9,.26);break;
      case 'ui':put('tap',0,0,.68);break;
      case 'invalid':put('soft',0,0,.62);break;
      case 'pop':{
        const degree=[0,2,4,7,9][Math.max(0,Math.min(4,combo-1))];
        const p=root+degree;
        put('pop',0,p,.92);
        put('key',.014,p,.38);
        if(n>=3)put('pop',.052,p-5,.46);
        // Quatro ou mais já têm a frase do monstrão ou da bomba.
        // Cada degrau do combo tem uma resposta curta. O quinto não se repete em laço.
        if(n===3&&combo>=3&&!wave.repeat){
          const answer=combo===3?[7,9]:combo===4?[9,12]:[7,12];
          put('key',pulse,root+answer[0],.33);
          chime(answer[1],pulse*2,.48);
        }
        break;
      }
      case 'fall':{
        // Uma frase por queda, mesmo com vários grupos simultâneos.
        const step=Math.max(0,Math.min(stepsOfRain.length-1,n-1)), notes=stepsOfRain[step];
        const at=wave.delay??0, top=notes[notes.length-1];
        put('pop',at,root+top,combo>=5 ? .82 : .74);
        bells(notes.map(p=>root+p),.092*pace,.48+.027*step,at+.024*pace);
        if(wave.made==='bomb')put('charge',at+.160*pace,root,.44);
        else if(wave.made==='crown')put('coin',at+.242*pace,root+top-7,.47);
        break;
      }
      case 'finale':{
        // A contagem resolve na dominante, preparando a entrada da fanfarra em dó.
        // A quantidade de bônus colore o motivo sem prolongar a espera.
        put('hush',0,0,.59);
        put('pop',0,-5,.66);
        bells([0,4,7],.143*pace,.53,.046*pace);
        if(n>0)put('pop',.475*pace,7,n>=10 ? .56 : .39);
        put('key',.475*pace,12,.55);
        if(combo>0)put('coin',.617*pace,9,combo>=3 ? .50 : .38);
        put('key',.761*pace,14,.42);
        put('key',.904*pace,7,.52);
        break;
      }
      case 'swap':
        // O encaixe acontece quando as peças terminam de cruzar.
        put(combo==='left'?'slideLeft':'slide',0,combo==='up'?2:combo==='down'?-2:0,.88);
        if(n){
          put('key',wave.delay??.20,4,.63);
          put('coin',(wave.delay??.20)+.064,0,.60);
        }
        break;
      case 'switchPop':{
        const dir=wave.dir;
        put(dir==='left'?'slideLeft':'slide',0,dir==='up'?2:dir==='down'?-2:0,.85);
        for(const [id,dt,p,g] of phrase('pop',n,combo,wave))put(id,(wave.delay??.235)+dt,p,g);
        if(wave.made)for(const [id,dt,p,g] of phrase('makeBomb'))put(id,(wave.delay??.235)+dt,p,g);
        if(wave.double&&!wave.made)chime(12,(wave.delay??.235)+pulse,.44);
        break;
      }
      case 'duo':{
        const start=wave.delay??.365;
        put(wave.dir==='left'?'slideLeft':'slide',0,-1,.71);
        put('key',start*.42,7,.31);
        if(n==='eclipse'){
          put('hush',start,-2,.54);
          put('pop',start,-3,.88);
          bells([0,4,7,12,16,19],.086*pace,.52,start);
          put('coin',start+.41*pace,4,.6);
        }else{
          for(const [sample,dt,p,g] of phrase('explode',wave.amount,combo,wave))put(sample,start+dt,p,g);
          if(n==='cometa')bells([12,7,4,7,12],.097*pace,.46,start+.08);
          else bells([-5,0,7,12],.115*pace,.51,start+.065);
        }
        break;
      }
      case 'giant':{
        // Levare de duas notas, coroa na conclusão da fusão, resposta no contratempo.
        const crown=(wave.delay||0)+.275*pace;
        const step=Math.min(pulse,.124*pace);
        put('key',crown-2*step,root+4,.35);
        put('key',crown-step,root+7,.41);
        put('key',crown,root,.46);
        chime(12,crown,.62);
        chime(9,crown+step,.35);
        chime(12,crown+step*2,.48);
        break;
      }
      case 'sweep':{
        // Um desenho descendente por cor, com a mesma resolução para toda a turma.
        const start=[12,9,14,16,11][n]??12;
        put('hush',0,root,.36);
        put('pop',0,root-5,.9);
        const step=Math.min(pulse*.75,.091*pace);
        bells([start,7,4,0,4,7].map(t=>t+root),step,.43);
        chime(12,step*6,.57);
        break;
      }
      case 'power':
        bells([[7,4,9],[-5,0,-5],[16,12,7],[2,-2,-7],[7,4,0,4],[0,7,12]][n-1],.104*pace,.41,wave.delay??.04);
        put('hush',wave.delay??.04,n===4?-9:3,.3);
        break;
      case 'makeBomb':
        put('charge',.109,0,.92);
        put('coin',.338,5,.68);
        break;
      case 'explode':{
        // Uma explosão com eco por jogada. Cada nova frente só dispara o ataque.
        const deep=combo==='thunder';
        const steps=wave.steps||[0,1,2].slice(0,Math.max(1,n));
        const tune=wave.tune||0, last=steps.length-1, gap=wave.front??.086;
        const strength=Math.min(1,Math.max(.4,(wave.size||11)/11));
        put(deep?'thunder':'boom',0,tune,(deep ? .95 : 1.08)*(last ? .93 : 1));
        for(let j=1;j<=last;j++){
          put('front',steps[j]*gap,(j===last ? -1.3 : 1.25)+tune,j===last ? .66 : .49);
        }
        // Cacos discretos, alinhados à última fileira que desaparece.
        put('chips',gap*(1+steps[last])+.023,(n>1 ? -1 : 0)-tune,(deep ? .22 : .59)*(.68+.32*strength));
        const echo=Math.min(1,Math.max(0,wave.echo??.72));
        if(echo>0)put(deep?'echoDeep':'echoPop',steps[last]*gap+(deep ? .36 : .318),tune,(deep ? .68 : .72)*echo);
        break;
      }
      case 'rise':put('rise',0,0,.66);put('tap',.22*pace,-5,.41);break;
      case 'level':put('badge',.165,0,.95);break;
      case 'clear':
        put('badge',.36,2,.99);put('hush',.63,2,.9);put('coin',.74,2,.67);
        break;
      case 'reuniao':{
        // Asas, carrilhão e resposta de três notas na chegada da família.
        put('hush',0,-1,.52);
        bells([0,4,7,12,11,7,4,7,9,12,16,19],.172,.49,.16);
        [0,7,12].forEach((k,i)=>put('key',2.38+.075*i,k,.41));
        [7,12,16,19].forEach((k,i)=>chime(k,2.95+.193*i,.31));
        put('badge',2.27,0,.49);break
      }
      case 'gameover':
        if(n){
          // A última nota da fanfarra está na 13ª semicolcheia a 105 bpm.
          // O eco dos sinos fecha o compasso durante a cauda dos metais.
          const beat=60/105/4;
          put('victory',.05,0,.95);
          put('key',.05+14*beat,12,.30);
          put('coin',.05+15*beat,9,.36);
          put('coin',.05+16*beat,5,.45);
        }else{
          bells([4,2,0,-5,-12],.153,.52,.125);put('hush',.734,-12,.84)
        }
        break;
    }
    return seq;
  }
  const frames={
    "abertura": 3148959,
    "bonus": 2822400,
    "bosque1": 3072774,
    "bosque2": 3225600,
    "chefeA": 3360000,
    "chefeB": 3072774,
    "chuva": 3024000,
    "classico": 3024000,
    "doce1": 3078982,
    "doce2": 3557647,
    "dupla": 3360000,
    "gelo1": 3229017,
    "gelo2": 3587797,
    "lava1": 2919724,
    "lava2": 3078982,
    "mapa": 2976750,
    "ninho1": 3024000,
    "ninho2": 3288233,
    "ninho3": 3087000,
    "mar1": 3528000,
    "mar2": 3024000,
    "sol1": 3024000,
    "sol2": 2870237,
    "pulso": 3360000,
    "voando": 3528000
  };
  function programa(mode,world,id){
    // A seleção musical não muda a afinação dos efeitos de cada mundo.
    const index=Number(String(id).slice(-1))%2;
    const paisagem=['','doce','bosque','gelo','lava','mar','sol'][world];
    const cor=paisagem+(index?1:2),outra=paisagem+(index?2:1);
    switch(mode){
      case 'timed':return index?['pulso','voando',cor]:['voando','pulso',cor];
      case 'races':return ['dupla'];
      case 'story':case 'daily':case 'extra':return [cor,outra];
      case 'rescue':{
        const i=Number(id.slice(1))-1;
        return ['ninho'+(1+i%3),'ninho'+(1+(i+1)%3),'ninho'+(1+(i+2)%3)];
      }
      case 'proof':return [['bonus','dupla'],['chuva','gelo2'],['dupla','classico'],
        ['classico','lava2'],['bonus','mar1'],['dupla','sol2']][world-1];
      case 'boss':return world%2?['chefeA','chefeB']:['chefeB','chefeA'];
      case 'cascade':return index?['chuva',cor]:[cor,'chuva'];
      case 'pair':return index?['dupla',cor]:[cor,'dupla'];
      case 'duel':return ['dupla','bonus'];
      case 'classic':return ['classico','dupla','chuva'];
      case 'extras':return ['bonus'];
      case 'album':return ['ninho2','ninho3'];
      case 'week':return ['bonus','ninho1'];
      case 'badges':return ['sol1'];
      case 'pairs':return ['lava2'];
      case 'rain':return ['gelo1'];
      case 'map':return ['mapa'];
      default:return ['abertura'];
    }
  }
  if(typeof module!=='undefined'&&module.exports){module.exports={phrase,cues,cristalBuffer,programa,frames};return}
  let song=0,key='',list=[],loopLength=0,onMap=false,sceneId='';
  let timer=0,retryAt=0;
  const positions=new Map();
  const soundLevel=()=>musicLevel*(onMap?.78:1);
  const library=new Map();
  const active=new Set();
  let ctx,fx,music,wall,track,source,bank,decoder;
  let musicLevel=.38,fxLevel=.78,echoLevel=.72,paused=false,away=document.hidden;
  let offset=0,at=0,firstFrame=0,queuedPreview=null;
  const pending={};
  try{
    const Off=window.OfflineAudioContext||window.webkitOfflineAudioContext;
    if(Off)decoder=new Off(2,1,44100);
  }catch(_){}
  function use(num,b){
    if(key!==num)return;
    track=b;
    firstFrame=b.duration-loopLength>.026?1105/44100:0;
    sync()
  }
  function load(name,num=key){
    if(name==='music'&&(!num||!musicLevel))return;
    const path=name==='fx'?'efeitos.wav?v=7':num+'.mp3?v=22';
    if(name==='music'&&library.has(num)){use(num,library.get(num));return}
    if(pending[path]||(!decoder&&!ctx))return;
    pending[path]=true;
    fetch(path).then(r=>{
      if(!r.ok)throw new Error(path);
      return r.arrayBuffer()
    }).then(bytes=>{
      if(name==='music'&&(!list.includes(num)||!musicLevel))return null;
      return (decoder||ctx).decodeAudioData(bytes)
    }).then(b=>{
      if(!b)return;
      if(name==='fx'){
        const samples={};
        for(let [k,[start,len]] of Object.entries(cues)){
          const first=Math.round(start*b.sampleRate),size=Math.round(len*b.sampleRate);
          const buf=(decoder||ctx).createBuffer(b.numberOfChannels,size,b.sampleRate);
          for(let ch=0;ch<b.numberOfChannels;ch++){
            buf.getChannelData(ch).set(b.getChannelData(ch).subarray(first,first+size));
          }
          samples[k]=buf
        }
        samples.cristal=cristalBuffer(decoder||ctx,b.sampleRate);
        const swap=samples.slide;
        samples.slideLeft=(decoder||ctx).createBuffer(2,swap.length,swap.sampleRate);
        for(let i=0;i<2;i++)samples.slideLeft.getChannelData(i).set(swap.getChannelData(1-i));
        bank=samples;
        if(queuedPreview)preview(queuedPreview)
      }else{
        // Guardamos só dois temas decodificados para economizar memória no celular.
        if(!list.includes(num)||!musicLevel)return;
        if(library.size>=2)library.delete([...library.keys()].find(k=>k!==key));
        library.set(num,b);
        use(num,b);
      }
    }).catch(()=>{
      if(ctx&&name==='music'&&num!==key)retryAt=ctx.currentTime+8;
    }).finally(()=>{delete pending[path]});
  }
  // As posições vivem apenas nesta sessão. Não alteramos a partida salva.
  function select(next,finished=false){
    if(next!==key){
      track=null;
      sync(true);
      if(key)positions.set(key,finished?0:offset);
      key=next;
      loopLength=frames[key]/44100;
      offset=positions.get(key)||0;
      if(loopLength-offset<.7)offset=0;
      firstFrame=0;
    }
    if(ctx)ease(music.gain,soundLevel(),.105);
    if(!track&&musicLevel)load('music');
  }
  function scene(mode,num=0,id=0){
    const label=mode+'/'+id+(['map','inicio'].includes(mode)?'':'/'+num);
    onMap=['inicio','map','extras','badges','pairs','rain','races','album','week'].includes(mode);
    song=num;
    if(label!==sceneId){
      const order=programa(mode,num,id);
      if(!order.every(k=>frames[k]))return;
      // Uma fase longa pode já ter passado à segunda faixa.
      if(list.length>1&&order.length>1&&order[0]===key&&mode===sceneId.split('/')[0]){
        order.push(order.shift())
      }
      sceneId=label;list=order;retryAt=0;
      select(list[0]);
      schedule();
    }else if(!track&&musicLevel)load('music');
  }
  // O relógio do áudio para com o aparelho. O temporizador só antecipa
  // a leitura, mantendo o ciclo atual se a próxima faixa ainda não chegou.
  function schedule(){
    clearTimeout(timer);
    if(!source||list.length<2||ctx.state!=='running')return;
    const next=list[(list.indexOf(key)+1)%list.length];
    const left=loopLength-(offset+Math.max(0,ctx.currentTime-at));
    if(left<=.32&&library.has(next)){
      select(next,true);
      return
    }
    if(left<=6.1&&ctx.currentTime>=retryAt&&!library.has(next))load('music',next);
    timer=setTimeout(schedule,left>6.1?(left-6)*1000:Math.max(350,(left-.30)*1000));
  }
  if(decoder)load('fx');
  function ease(param,gain,time=.020){
    const now=ctx.currentTime;
    param.cancelScheduledValues(now);
    param.setTargetAtTime(gain,now,time)
  }
  function sync(changing=false){
    if(!ctx)return;
    const t=ctx.currentTime;
    const should=!!(track&&musicLevel&&!paused&&!away);
    if(!should&&source){
      offset=(offset+Math.max(0,t-at))%loopLength;
      const last=source;
      source=null;
      clearTimeout(timer);
      ease(last.fade.gain,0,changing?.07:.018);
      last.v.stop(t+(changing?.36:.115))
    }
    if(should&&!source){
      const v=ctx.createBufferSource(),fade=ctx.createGain();
      source={v,fade};v.buffer=track;v.loop=true;
      v.loopStart=firstFrame;v.loopEnd=Math.min(firstFrame+loopLength,track.duration);
      v.connect(fade);fade.connect(music);
      fade.gain.setValueAtTime(0,t);fade.gain.linearRampToValueAtTime(1,t+.19);
      v.onended=()=>{v.disconnect();fade.disconnect()};
      at=t;
      v.start(t,offset+firstFrame);schedule()
    }
  }
  function unlock(){
    try{
      if(!ctx){
        const A=window.AudioContext||window.webkitAudioContext;
        if(!A)return;
        ctx=new A({latencyHint:'interactive'});
        ctx.onstatechange=()=>{schedule();controls.onStateChange?.()};
        const limiter=ctx.createDynamicsCompressor();
        limiter.threshold.value=-7;limiter.knee.value=6;limiter.ratio.value=8;
        limiter.attack.value=.003;limiter.release.value=.175;
        wall=ctx.createGain();wall.gain.value=away?0:.94;
        wall.connect(limiter);limiter.connect(ctx.destination);
        fx=ctx.createGain();fx.gain.value=fxLevel;fx.connect(wall);
        music=ctx.createGain();music.gain.value=soundLevel();music.connect(wall);
      }
      if(!bank)load('fx');
      if(!track&&musicLevel)load('music');
      if(ctx.state!=='running')ctx.resume().catch(()=>{});
      sync();
    }catch(_){}
  }
  function mix(m,e,echo=.72){
    musicLevel=m;fxLevel=e;echoLevel=echo;
    if(!ctx)return;
    if(m&&!track)load('music');
    ease(music.gain,soundLevel());
    ease(fx.gain,e,.009);
    if(!e){queuedPreview=null;for(const voice of active)voice.stop(ctx.currentTime+.035)}
    sync()
  }
  function fadeOut(keep=()=>false){
    if(!ctx)return;
    const t=ctx.currentTime;
    for(const voice of active){
      if(keep(voice))continue;
      ease(voice.envelope,0,.012);
      voice.stop(t+.07);
      active.delete(voice)
    }
  }
  function pause(on){
    paused=on;
    if(!on){
      queuedPreview=null;
      fadeOut(v=>v.event==='ui'||v.event==='pop');
    }
    sync();
  }
  function hide(value){
    away=value;
    if(!ctx)return;
    ease(wall.gain,value?0:.94,.012);sync();
    if(value)for(const v of active)v.stop(ctx.currentTime+.068)
  }
  document.addEventListener('visibilitychange',()=>hide(document.hidden));
  window.addEventListener('pagehide',()=>hide(true));
  window.addEventListener('pageshow',()=>hide(document.hidden));
  let lastTop=-Infinity;
  function play(name,...args){
    if(!fxLevel||away||!ctx||ctx.state==='closed')return;
    const now=ctx.currentTime+.005;
    if(name==='cristal'&&(!bank||paused))return;
    if(!bank){
      // O primeiro toque ainda funciona em conexões lentas.
      const v=ctx.createOscillator(),env=ctx.createGain();
      v.frequency.setValueAtTime(265,now);v.frequency.exponentialRampToValueAtTime(523,now+.048);
      env.gain.setValueAtTime(0,now);env.gain.linearRampToValueAtTime(.13,now+.007);
      env.gain.exponentialRampToValueAtTime(.0001,now+.16);
      v.connect(env);env.connect(fx);v.start(now);v.stop(now+.18);
      return
    }
    if(name==='gameover')fadeOut();
    if(['cristal','fall','pop','switchPop','sweep','giant'].includes(name))args[2]={...args[2],world:song};
    if(name==='pop'||name==='switchPop'){
      if(args[1]===5&&args[0]===3){
        args[2].repeat=now-lastTop<3;
        if(!args[2].repeat)lastTop=now;
      }else if(args[1]<5)lastTop=-Infinity;
    }
    if(name==='explode'||name==='duo'){
      fadeOut(v=>v.event!=='explode'&&v.event!=='duo');
      args[2]={...args[2],echo:echoLevel};
    }
    // O acompanhamento dá espaço ao momento de impacto e retorna sem degraus.
    const dip={finale:[.30,1.45*(args[2]?.pace||1)],duo:[.42,(args[2]?.delay||0)+.65],sweep:[.62,.31],explode:[.39,(args[1]==='thunder' ? .36 : .25)+echoLevel*.35],level:[.57,.67],clear:[.43,.77],makeBomb:[.68,.30],gameover:[.25,1.83]}[name];
    if(dip&&source){
      ease(music.gain,soundLevel()*dip[0],.021);
      music.gain.setTargetAtTime(soundLevel(),now+dip[1],.163);
    }
    const moved=(name==='explode'||name==='sweep')&&args[2]?.dir;
    const sequence=phrase(name,...args);
    if(moved){
      for(const note of sequence)note[1]+=args[2].delay||0;
      sequence.unshift([args[2].dir==='left'?'slideLeft':'slide',0,0,.74]);
    }
    for(let [type,delay,semitones,level] of sequence){
      if(active.size>=36)break;
      const voice=ctx.createBufferSource(),amp=ctx.createGain();
      voice.buffer=bank[type];
      voice.playbackRate.value=2**(semitones/12);
      amp.gain.value=level;voice.envelope=amp.gain;voice.event=name;
      voice.connect(amp);amp.connect(fx);
      active.add(voice);voice.onended=()=>{active.delete(voice);voice.disconnect();amp.disconnect()};
      voice.start(now+delay);
    }
  }
  function preview(effect){
    queuedPreview=null;
    if(away||!fxLevel)return;
    if(!bank){queuedPreview=effect;return}
    fadeOut();
    if(effect==='swap')play('swap',true,'right');
    if(effect==='boom'||effect==='thunder')play('explode',1,effect);
    if(effect==='victory')play('gameover',true)
  }
  const controls={unlock,mix,pause,preview,scene,liberado:()=>ctx?.state==='running'};
  for(const k of ['reuniao','clock','bonusTime','cristal','fall','finale','duo','giant','sweep','power','switchPop','ui','invalid','swap','pop','rise','explode','makeBomb','level','clear','gameover']){
    controls[k]=(...args)=>play(k,...args);
  }
  window.Som=controls;
})();
