/* Motion in the distance, registered to the original paintings. No canvas loop. */
const Scenery=(()=>{
 let layer;
 const series=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const gradient=(id,colors,horizontal=false)=>`<linearGradient id="sc${id[0].toUpperCase()+id.slice(1)}" x1="0" y1="0" x2="${+horizontal}" y2="${+!horizontal}">${colors.split(' ').map((c,i,a)=>`<stop offset="${i/(a.length-1)}" stop-color="#${c}"/>`).join('')}</linearGradient>`;
 const sun=`<defs><radialGradient id="scShine"><stop stop-color="#fff"/><stop offset=".12" stop-color="#fffbe0"/><stop offset=".37" stop-color="#ffe87a" stop-opacity=".74"/><stop offset="1" stop-color="#ffbe42" stop-opacity="0"/></radialGradient></defs>`;
 const light=(x,y,r,delay=0,kind='pulse')=>`<circle class="sc-${kind}" cx="${x}" cy="${y}" r="${r}" style="animation-delay:-${delay}s" fill="url(#scShine)"/>`;
 // Profiles of travellers, set in the distance behind the speaking customer.
 // The two hips are half a stride apart. The knees flex in the return swing
 // and the arm on the suitcase stays back, anchored to the trolley handle.
 function traveller(n,night){
  const shade=n?'#843445':'#10416a';
  const coat='url(#scCoat'+n+')',skin='url(#scSkin'+n+')',bag='url(#scCase'+n+')',hair='url(#scHair'+n+')';
  const paint=gradient('coat'+n,n?'892844 d34c2d f6933d ffe192':'12365c 006d87 18b9af ffc555',true)
    +gradient('case'+n,n?'145171 10afab 158197 145171':'933135 ff8e47 ec5732 79213e',true)
    +gradient('skin'+n,n?'833631 cc7753 fcc17f':'ca6742 fda56d ffe3ab',true)
    +gradient('hair'+n,n?'893c25 4a2930 2a2135':'eb8c3e 8a3d22 50243c');
  const foot=(other=false)=>`<g transform="translate(${other?4:-3} 66)"><g class="sc-stride${other?' sc-opposite':''}">
    <path d="M-6 -3Q-1 -7 7 -3L5 24H-5Z" fill="${other?'#30263a':'#34405b'}"/>
    <g transform="translate(0 23)"><g class="sc-knee${other?' sc-opposite':''}">
     <path d="M-5 -2H5L4 22H-4Z" fill="${other?'#30263a':'#34405b'}"/>
     <path d="M-4 21H4L7 24Q13 24 12 28H-5Z" fill="#472633"/><path d="M-5 27H12" stroke="#e2ad72" stroke-width="1.7"/>
    </g></g></g></g>`;
  return `<defs>${paint}</defs><g opacity="${night?.86:.97}">
   <ellipse cx="-9" cy="118" rx="42" ry="4" fill="#3d2034" opacity=".28"/>
   <g transform="translate(-23 63) rotate(-20)">
    <path d="M-6 21V0H6V21" fill="none" stroke="#443344" stroke-width="3"/>
    <rect x="-12" y="16" width="26" height="34" rx="5" fill="${bag}" stroke="#562e35" stroke-width="2"/>
    <path d="M-9 19V45H11" stroke="#542237" stroke-width="3" opacity=".47" fill="none"/>
    <path d="M0 21V44M6 21V44" stroke="#fff3c6" opacity=".45" stroke-width="2"/>
    <rect x="4" y="16" width="7" height="10" rx="2" fill="#ffe68a"/><circle cx="9" cy="52" r="4" fill="#312334"/><circle cx="9" cy="52" r="1.7" fill="#c7a471"/>
   </g>
   <g class="sc-gait">
    ${foot(true)}${foot()}
    <g transform="translate(4 39)"><g class="sc-arm">
     <path d="M0 0L0 14L9 29" stroke="${shade}" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
     <circle cx="10" cy="30" r="4.5" fill="${skin}"/>
    </g></g>
    <path d="M-6 23H6V37H-6Z" fill="${skin}"/>
    <path d="M-15 7Q-6 -3 7 4Q15 7 14 16L17 20L14 21Q14 32 -1 28L-10 24Z" fill="${skin}" stroke="#703133" stroke-width="1.3"/>
    <path d="M-11 24Q-22 13 -12 4Q-3 -6 10 2Q19 1 16 9Q11 12 6 8Q6 14 -1 17L-4 24Z" fill="${hair}"/>
    <path d="M-13 10Q-10 4 -1 4" fill="none" stroke="#ffd982" stroke-width="2.5" opacity=".53"/>
    <circle cx="10" cy="16" r="1.8" fill="#342134"/><circle cx="10.5" cy="15.5" r=".64" fill="#fff"/><path d="M14 23Q11 25 9 22M7 13L11 12" fill="none" stroke="#843426" stroke-width="1.2" stroke-linecap="round"/><ellipse cx="6" cy="20" rx="3" ry="1.8" fill="#e97254" fill-opacity=".62"/><circle cx="-1" cy="20" r="3.4" fill="${skin}"/>
    ${n?'<path d="M-14 10Q-8 -2 7 1L14 10L22 13H-15Z" fill="#19456b"/><path d="M-13 8L15 8" stroke="#ffb443" stroke-width="2"/>':'<circle cx="-15" cy="13" r="8" fill="url(#scHair0)"/><circle cx="0" cy="23" r="1.9" fill="#ffe98a"/><path d="M-14 6L-9 16" stroke="#ffe187" stroke-width="3"/>'}
    <path d="M-12 41Q-11 32 -5 30H8Q16 37 13 46L12 61L16 70Q1 76 -16 70L-12 56Z" fill="${coat}" stroke="${shade}" stroke-width="2"/>
    <path d="M11 36Q16 40 12 48V60L15 68" fill="none" stroke="#ffdf9e" stroke-width="2"/>
    <path d="M-9 30Q-2 34 9 29L10 35L5 37L6 52L-1 48V37L-10 35Z" fill="#ffbc3d" stroke="#b2603a" stroke-width=".9"/><path d="M-9 31Q-2 35 8 30M0 43L5 45" stroke="#ffed98" stroke-width="2.2" fill="none"/>
    <path d="M-7 40L-11 53L-21 62" fill="none" stroke="${shade}" stroke-linecap="round" stroke-linejoin="round" stroke-width="10"/>
    <path d="M-5 40L-10 54L-18 61" fill="none" stroke="#ffd685" stroke-width="1.6" stroke-linecap="round" opacity=".71"/><path d="M-20 56L-16 62" stroke="#ffbe56" stroke-width="2.4"/><circle cx="-22" cy="62" r="4" fill="${skin}"/>
   </g>
  </g>`
 }
 function people(i,night){
  // The pavement is nearer the camera in the coach terminal.
  const [floor,size]=[[273,1.19],[303,1.45],[227,1.08]][i];
  return series(2,n=>{
   const scale=size*(n?1.08:1);
   const stride=(n?1.04:.94)/scale;
   const t=+(stride*16.4).toFixed(2);
   return `<g transform="translate(${n?960:0} ${floor+n*14}) scale(${n?-1:1} 1)">
    <g class="sc-walk" style="--travel:${t*2}s;--step:${n?1.04:.94}s;--start:${n?t*.84:-t*.18}s">
     <g transform="scale(${scale}) translate(0 -118)">${traveller(n,night)}</g>
    </g></g>`
  })
 }
 const plane=()=>`
 <defs>${gradient('silver','ffffff fff7ef eeeff4 669abe 2a638a')}${gradient('wing','fff8da bbd4eb 2d6888')}${gradient('tail','f94825 fc9154 c52d1b')}
 <clipPath id="scAperture"><path d="M284 102L323 98V105L294 105L308 156H282Z M328 96L376 93V157L328 105Z M381 93L431 92V151H382Z M437 92H479V152H437Z M484 91H526V151H484Z M532 92H575V149H532Z M580 95H632V136H580Z M637 97L681 101V136H672V121H651V136H637Z
 M386 55L431 49V87L386 88Z M437 49H480V86H437Z M484 49H526V86H484Z M531 49L575 53V87H531Z M580 54L632 59V89L580 87Z M638 60L669 80L681 95L638 90Z"/></clipPath></defs>
 <defs><g id="scJet">
 <path d="M6 22L0 0L9 1L29 20Z" fill="url(#scTail)"/><path d="M8 11L14 9L24 17H12Z" fill="#ffd05a"/>
 <path d="M60 18L43 2L51 1L84 18Z" fill="url(#scWing)"/>
 <path d="M1 19L27 15H107Q118 15 125 23Q130 27 118 30Q112 32 100 32H44Q22 29 1 22Z" fill="url(#scSilver)" stroke="#5082b3" stroke-width=".8"/>
 <path d="M29 26L122 27Q73 33 29 26Z" fill="#079ca4"/>
 <path d="M110 17L116 18L121 22L111 21Z" fill="#415a7b"/>
 <path d="M29 21H104" stroke="#234f79" stroke-width="2.8" stroke-dasharray="1.4 4" stroke-linecap="round"/>
 <path d="M16 24L1 28L7 30L30 25ZM61 25L28 46L42 45L90 26Z" fill="url(#scWing)" stroke="#59829c" stroke-width=".7"/>
 <path d="M54 34Q69 29 75 32L76 40Q64 42 54 37Z" fill="url(#scTail)"/>
 <ellipse cx="75" cy="36" rx="2.8" ry="4.9" fill="#365978" stroke="#edf1eb" stroke-width="1.6"/>
 ${light(29,45,4,0,'nav')}${light(7,1,3,0,'nav')}</g></defs>
 <g clip-path="url(#scAperture)">
  <g class="sc-run sc-takeoff"><use href="#scJet"/></g>
  <g transform="translate(960 0) scale(-1 1)"><g class="sc-run sc-landing">
   <use href="#scJet"/><path d="M50 32V39H55M108 31V38" stroke="#314662" stroke-width="2"/>
   <circle cx="50" cy="39" r="2.5" fill="#1e2848"/><circle cx="108" cy="38" r="2" fill="#1e2848"/>
  </g></g>
 </g>
 ${light(660,134,6,1,'nav')}${light(141,66,28)}${light(820,66,28,1.5)}`;
 const wheel=x=>`<g transform="translate(${x} 105)">
 <circle r="19" fill="#2b2832" stroke="#141828" stroke-width="3"/><circle r="12" fill="url(#scHub)" stroke="#a07d65" stroke-width="2"/>
 ${series(6,i=>`<circle r="1.6" cx="8" fill="#534553" transform="rotate(${60*i})"/>`)}
 <circle r="4" fill="url(#scHub)"/></g>`;
 const bus=()=>`
 <defs>${gradient('shuttle','fff9be ffcd7d f47a29 d24022 963c2e')}${gradient('hub','fddfbe 9ba3b2 f5cda8 65586a')}
 ${gradient('window','171c3c 264561 896363 302b3e')}${gradient('sweep','43fff7 148387 00616c 103b56')}
 <clipPath id="scLane"><path d="M179 116H894V180L888 196V239L867 259L844 284L193 289V225H212L246 185L224 184L179 195Z"/></clipPath></defs>
 ${light(667,230,27)}${light(716,224,17,.2)}${light(228,47,27,.6)}${light(441,244,7,1.4)}
 <g clip-path="url(#scLane)"><g class="sc-run sc-arrival">
 <ellipse cx="142" cy="118" rx="144" ry="11" fill="#532e31" opacity=".45"/>
 <path d="M29 7Q39 0 68 1L254 7Q271 7 274 26L276 98Q276 109 263 109L20 113Q2 113 2 99V75Q9 24 29 7Z" fill="url(#scShuttle)" stroke="#814438" stroke-width="2"/>
 <path d="M31 10Q48 3 79 6L255 12Q269 13 269 28L270 65L6 71Q13 22 31 10Z" fill="#1d2d4a"/>
 <path d="M32 18L65 16L57 61L11 63Q15 29 32 18Z" fill="url(#scWindow)"/>
 <path d="M47 64L25 55M28 64L15 58" stroke="#1b2535" stroke-width="1.8"/>
 <path d="M37 9L66 9V13H36Z" fill="#c57645"/><path d="M40 11H65" stroke="#ffdc8d" stroke-width="1.5" stroke-dasharray="3 1"/>
 <path d="M47 17L62 16L37 62H20Z" fill="#fbe3bc" opacity=".38"/>
 ${series(6,i=>`<g transform="translate(${104+27*i} 16)"><rect width="24" height="43" rx="3" fill="url(#scWindow)"/><path d="M1 5H22" stroke="#ffe6ac" stroke-width="2"/><path d="M2 30Q8 18 13 31L22 31V40H2Z" fill="#633e44"/><path d="M15 7H22L10 41H2Z" fill="#8bddea" opacity=".18"/></g>`)}
 <path d="M38 6L147 8L227 12L264 15" fill="none" stroke="#f8dcaa" stroke-width="1.5"/>
 <path d="M6 71L275 65L275 106L10 111Q1 108 4 92Z" fill="url(#scSweep)"/>
 <path d="M4 72L275 65L275 70L4 78Z" fill="#fff5ca"/>
 <path d="M58 72L275 65L274 76Q152 65 56 90Z" fill="#ffce6d"/>
 <path d="M59 74L274 69" stroke="#dd7945" stroke-width="3"/>
 <path d="M71 14L100 14L100 103L62 104L63 48Z" fill="#162338" stroke="#825345" stroke-width="1"/>
 <path d="M74 18H83V87H67L68 48ZM86 18H97V87H86Z" fill="url(#scWindow)"/>
 <path d="M7 102L51 101L63 107H258" stroke="#ecd0ac" stroke-width="4" fill="none"/>
 <path d="M67 21L59 23L57 35" stroke="#263851" stroke-width="3" fill="none"/><rect x="53" y="29" width="9" height="18" fill="url(#scHub)" stroke="#543438" rx="4"/>
 <path d="M112 80H192V99H112ZM145 80V99M175 80V99M238 80H259V99H238Z" stroke="#0b485d" fill="none"/>
 <path d="M127 84h5m25 0h5m21 0h5M245 84h8m-8 4h8m-8 4h8m-8 4h8" stroke="#ffc376" stroke-width="1.6" fill="none"/>
 <path d="M3 91H38L34 98H6Z" fill="#163748"/><path d="M8 94H35" stroke="#7d8a92"/>
 <path d="M86 92H95M259 83V93" stroke="#fc7636" stroke-width="4"/>
 <path d="M3 81L15 82M40 82L54 81" stroke="#ffffdb" stroke-width="6"/>
 ${light(13,83,14)}${light(45,82,14,.7)}
 ${wheel(52)}${wheel(217)}
 </g></g>
`;
 // The local service uses the near track, between the bench and the express.
 // The tops of the platform furniture and archway form the foreground mask.
 const local=night=>{
  const glass=night?'ffeb95 ffca59 c15522':'d2f9fa 82bdcf 4c7891';
  const cabin=night?'ffd077 ce6f32 913a2c':'fff6bd fcc66d d98942';
  const mask=night?
   'M149 34H829V230H807V195L792 174L772 154L751 148L735 182L710 205L282 214V174H178L177 160L143 146Z':
   'M199 30H799V217L783 169L759 155L743 166L729 170L719 209L324 209L321 181L302 171H242L227 152L213 145L200 147Z';
  const wheels=x=>`<g transform="translate(${x} 92)">
   <rect x="-24" y="-5" width="48" height="7" fill="#3c3341"/>
   ${series(2,k=>`<circle cx="${k*32-16}" r="7" stroke="#594051" fill="#231f34" stroke-width="2"/><circle cx="${k*32-16}" r="3.5" fill="#995f42"/>`)}
   </g>`;
  const pane=(x,i)=>`<g transform="translate(${x} 20)">
    <rect width="30" height="33" rx="6" fill="url(#scGlass)" stroke="#633138" stroke-width="2"/>
    <path d="M3 11H29M15 2V31" stroke="#764139" stroke-width="1.5"/>
    ${i%3!==1?'<circle cx="21" cy="20" r="4.7" fill="#563442"/><path d="M12 31Q18 18 26 26L28 31Z" fill="#563442"/>':''}
    <path d="M2 11L15 2H26L2 26Z" fill="#fff9c7" opacity=".38"/>
    <path d="M-1 34H31" stroke="#fff4a7" stroke-width="2"/>
   </g>`;
  return `<defs>
   ${gradient('glass',glass)}${gradient('cabin',cabin)}${gradient('express',night?'bb5535 94323b 46223d':'fa5835 b42732 68253d')}${gradient('visor','71778d 2e374d 151d34')}${gradient('local',night?'36b7ae 10606b 0f3746':'7bddbb 079692 1e5361')}
   <clipPath id="scPlatform"><path d="${mask}"/></clipPath>
   <g id="scCarriage">
    ${wheels(40)}${wheels(197)}
    <rect x="-6" y="17" width="248" height="69" fill="#2b2339"/>
    <rect y="4" width="236" height="85" rx="6" fill="url(#scCabin)" stroke="#5a3542" stroke-width="2"/>
    <path d="M-2 15Q-1 0 14 0H224Q236 0 238 15Z" fill="url(#scVisor)"/>
    <path d="M2 15H234" stroke="#fff7bd" stroke-width="2"/>
    <path d="M1 59H235V84H1Z" fill="url(#scExpress)"/>
    <path d="M1 63H235M1 82H235" stroke="#ffcd52" stroke-width="1.4"/>
    ${series(5,k=>pane(9+37*k,k))}
    <rect x="194" y="18" width="34" height="70" rx="4" fill="url(#scLocal)" stroke="#412637" stroke-width="2"/>
    <rect x="200" y="23" height="29" width="22" rx="4" fill="url(#scGlass)"/>
    <path d="M216 60H223M197 83H226" stroke="#ffce67" stroke-width="2.5"/>
    <path d="M1 90H235" stroke="#251d33" stroke-width="4"/>
   </g>
   </defs>
   <g clip-path="url(#scPlatform)">
    <g transform="matrix(1 .064 0 1 0 82)">
     <g class="sc-run sc-express">
      <path d="M-6 97H910V103H-9Z" fill="#332532" opacity=".7"/>
      ${series(3,k=>`<use href="#scCarriage" x="${176+242*k}"/>`)}
      ${wheels(57)}${wheels(129)}
      <path d="M0 80Q0 63 15 51L39 18Q53 1 74 0H163Q170 1 170 11V81Q170 90 164 90H16Q0 89 0 80Z" fill="url(#scLocal)" stroke="#1a3347" stroke-width="2"/>
      <path d="M12 55L38 17Q51 1 72 0H163Q170 1 170 12V16H60L36 59Z" fill="url(#scVisor)"/>
      <path d="M16 49L38 20L51 18L33 48Z" fill="url(#scGlass)"/>
      <path d="M42 46L60 21H80V45Z" stroke="#173e4a" stroke-width="3" fill="url(#scGlass)"/>
      ${pane(90,0)}${pane(128,2)}
      <path d="M1 70Q17 80 68 63L170 60M6 84Q29 87 62 79H170" fill="none" stroke="#ffdd86" stroke-width="3"/>
      <path d="M21 75L34 75L25 83Z" fill="#ffcc52"/>
      <path d="M4 90H155" stroke="#2a1e37" stroke-width="4"/>
      <circle cx="27" cy="61" r="6" fill="#fff4af" stroke="#965731" stroke-width="2"/>
      ${light(27,61,night?30:16)}${light(12,60,night?17:8)}
     </g>
    </g>
   </g>`
 }
 const rail=night=>{
 const x=night?628:608,y=night?62:78;
 const smoke=series(4,i=>`<g class="sc-puff" style="animation-delay:-${1.3*i}s"><ellipse rx="11" ry="7" fill="#fff7ef"/><circle cx="-10" cy="-4" r="7" fill="#ffecdd"/><circle cx="9" cy="-3" r="6" fill="#fffdf1"/></g>`);
 return `<g transform="translate(${x} ${y})" opacity="${night?.44:.76}">${smoke}</g>
 ${light(night?669:649,night?126:133,night?34:21)}
 ${night?light(98,116,19,.5)+light(914,116,18,1.7)+light(407,68,24,.1):''}
 ${local(night)}`
 };
 const water=(y,w)=>series(18,i=>`<ellipse cx="${480-w/2+(i*47%101)*w/100}" cy="${y+i*17%66}" rx="${4+i%4*3}" ry="${.7+i%2*.8}" fill="#fffedd" class="sc-wave" style="animation-delay:-${i*.49}s"/>`);
 const flock=()=>`<g class="sc-flock">${series(3,i=>`<g transform="translate(${i*35} ${i%2*21})"><path class="sc-flap" style="animation-delay:-${i*.25}s" d="M-14 -6Q-8 -8 0 -2Q5 -10 15 -8Q7 -6 0 2Q-8 -5 -14 -6" fill="#fcfeff" stroke="#47749d" stroke-width=".9"/></g>`)}</g>`;
 function detail(i,night){
  switch(i){
   case 0:return plane();
   case 1:return bus();
   case 2:return rail(night);
   case 3:return water(273,335)+flock()+light(220,103,22)+light(845,102,18,2);
   case 4:return light(800,138,24)+light(151,131,22,1.6)+light(472,214,26,2.6,'flash')+light(511,328,11,.6,'flash');
   case 5:return series(16,n=>light(481+149*Math.cos(Math.PI*n/8),153+149*Math.sin(Math.PI*n/8),16,n*.22,'wheel'))+light(481,153,43);
   case 6:return series(9,n=>light(401+n*20,61-n%3*12,11+n%4*4,n*.69,'flash'))+light(939,164,30)+light(88,177,32,1.6);
   case 7:return series(21,n=>light(136+(163*n%699),168+(17*n%83),10+3*(n%5),.43*n,'flash'));
   case 8:return flock()+water(216,291)
  }
  return ''
 }
 function stop(){layer?.remove();layer=null}
 function show(index,night=false){
  stop();
  const host=document.querySelector('.terminal');
  if(!host?.insertBefore||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const h=[370,370,260,426,425,414,414,424,424][index]||426;
  const node=layer=document.createElement('div');
  node.setAttribute('aria-hidden','true');node.className='sc-distant';
  node.style.setProperty('--sceneW',960/h*100+'cqh');node.style.setProperty('--sceneH',h/960*100+'cqw');
  node.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 ${h}" preserveAspectRatio="none">${sun}${detail(index,night)}${index<3?people(index,night):''}</svg>`;
  const pass=e=>{
   if(e.target.classList.contains('sc-run')&&!document.hidden&&node===layer&&typeof Som!=='undefined')Som.pass?.(index,e.target.classList.contains('sc-landing')?'landing':'departure')
  };
  if(index<3){node.addEventListener('animationstart',pass);node.addEventListener('animationiteration',pass)}
  host.insertBefore(node,host.querySelector('.lights'));
 }
 return {show,stop}
})();
