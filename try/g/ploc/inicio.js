'use strict';
const Palco=(()=>{
  const $=s=>document.querySelector(s),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const host=$('#inicio'),friend=$('.mascote canvas'),light=$('.ondaLuz'),dust=$('.poeira');
  const group=[...host.querySelectorAll('[data-amigo]')];
  const notes=[2,0,4],masks=[0,0,3,4,2,4,1];
  let outfit=0,world=-1,timeout,pulse,bounce,next=0,blink=0;
  function paint(face,k,pose,big=false){
    if(face===friend&&outfit){Album.draw(face,outfit,pose);return}
    const c=face.getContext('2d');c.clearRect(0,0,face.width,face.height);
    c.drawImage((big?Arte.giants:Arte.atlas)[k][pose],0,0,face.width,face.height)
  }
  function drawBuddy(b,pose=0){
    const k=Number(b.dataset.amigo);
    if(k===0&&outfit)Album.draw(b.firstElementChild,outfit,pose);
    else paint(b.firstElementChild,k,pose,k===0)
  }
  function choose(i,name){
    outfit=i;
    const lead=group.find(b=>b.dataset.amigo==='0');
    drawBuddy(lead);lead.setAttribute('aria-label','Ouvir '+name);
    host.dataset.buddy=i;
    paint(friend,masks[world]||0,0)
  }
  group.forEach(b=>{
    drawBuddy(b);
    b.onclick=()=>{
      const k=Number(b.dataset.amigo);
      Som.unlock();Som.cristal(0,1,{combo:notes[k]+1});
      clearTimeout(b.returnTime);drawBuddy(b,k===0?2:3);
      if(!reduced){
        b.fun?.cancel();
        b.fun=b.animate([{transform:'none'},{transform:'scale(1.09,.88)',offset:.16},
          {transform:'translateY(-17%) scale(.97,1.05) rotate(5deg)',offset:.46},{transform:'scale(1.04,.95)',offset:.82},{transform:'none'}],
        {duration:550,easing:'ease-out'});
      }
      b.returnTime=setTimeout(()=>drawBuddy(b),620)
    }
  });
  if(!reduced){
    const tick=()=>{
      if(!host.hidden&&!host.inert&&!document.hidden){
        const b=group[blink%3];
        drawBuddy(b,blink%4===0?3:1);blink++;
        clearTimeout(b.returnTime);b.returnTime=setTimeout(()=>drawBuddy(b),blink%4===1?470:138)
      }
      setTimeout(tick,1950+Math.random()*1100)
    };setTimeout(tick,1600)
  }
  for(let i=0;i<16;i++){
    const a=document.createElement('i'),size=2+i%4;
    a.style.cssText='left:'+(i%2?99-(i*13)%22:1+(i*13)%19)+'%;top:'+(21+(i*37)%77)+'%;width:'+size+'px;height:'+size+'px;--period:'+(6+i%6)+'s;--skip:-'+(i*.94)+'s';
    dust.append(a)
  }
  function landscape(w){
    if(world===w)return;
    world=w;const path='paisagem'+(w||1)+'.svg';
    $('.paisagem').src=path;
    $('.mascote img').src=w?'mundo'+w+'.svg':'planet.svg';
    clearTimeout(timeout);bounce?.cancel();pulse?.cancel();next=0;
    paint(friend,masks[w],0)
  }
  function react(color,t,rate){
    if(reduced||t<next)return;
    next=t+1400*rate;
    const delay=Math.max(0,t-performance.now());
    light.style.setProperty('--light',color);
    pulse?.cancel();bounce?.cancel();
    pulse=light.animate([{opacity:0,transform:'scale(.72)'},{opacity:.34,offset:.4},{opacity:0,transform:'scale(1.28)'}],{delay,duration:1140*rate,easing:'ease-out'});
    bounce=friend.animate([{transform:'none'},{transform:'scale(1.08,.89)',offset:.18},{transform:'translateY(-30%) rotate(-14deg)',offset:.51},{transform:'scale(1.06,.93)',offset:.8},{transform:'none'}],{delay,duration:810*rate});
    clearTimeout(timeout);
    timeout=setTimeout(()=>{paint(friend,masks[world],2);timeout=setTimeout(()=>paint(friend,masks[world],0),650*rate)},delay);
  }
  function sound(mix){
    const song=$('#tema'),fx=$('#efeito'),locked=!mix.musicOff&&!Som.liberado();
    song.classList.toggle('espera',locked);
    song.setAttribute('aria-pressed',String(!mix.musicOff));
    song.setAttribute('aria-label',locked?'Ouvir música':mix.musicOff?'Ativar música':'Desligar música');
    fx.setAttribute('aria-pressed',String(!mix.soundOff));
    fx.setAttribute('aria-label',mix.soundOff?'Ativar efeitos':'Silenciar efeitos');
    fx.querySelector('use').setAttribute('href',mix.soundOff?'#mute':'#volume')
  }
  function show(stage,resume,mix){
    $('body').classList.add('naCapa','onMap');host.inert=false;host.hidden=false;
    $('#partir span').textContent=resume?'Continuar':'Jogar';
    $('#partir').classList.toggle('long',!!resume);
    $('.subfase').innerHTML='<b>'+Rota.label(stage)+'</b> · '+stage.name;
    sound(mix);
  }
  function hide(){host.hidden=true;host.inert=true;document.body.classList.remove('naCapa')}
  return {landscape,react,sound,show,hide,choose}
})();
