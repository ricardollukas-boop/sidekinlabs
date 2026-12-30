// Faro Fino — the park. Keep the horizon level while re-composing the edges on resize.
(() => {
  const park = document.getElementById('park');
  if (!park) return;
  const clamp = (a,x,b) => Math.min(b,Math.max(x,a));
  const fg = (name, ...colors) => '<linearGradient id="fp-'+name+'" x1="0" y1="0" x2="0" y2="1">'+colors.map((color,i)=>'<stop offset="'+(i/(colors.length-1))+'" stop-color="'+color+'"/>').join('')+'</linearGradient>';
  const use = (id,x,y,s=1,rot=0,flip=1) =>
    '<use href="#fp-'+id+'" transform="translate('+x+' '+y+') rotate('+rot+') scale('+(s*flip)+' '+s+')"/>';
  const ink = (d,fill,extra='') => '<path d="'+d+'" fill="'+fill+'" '+extra+'/>';
  const crown = `M-208 4C-225-40-200-86-164-98Q-166-147-111-159C-103-206-30-230 14-185Q70-201 99-149C144-148 172-103 159-72C231-36 215 51 162 59Q139 106 76 91Q40 135-13 111Q-79 132-106 85Q-176 100-185 40Q-205 35-208 4Z`;
  const shrub = `M-9 48V-44Q14-145 102-116Q132-164 198-139Q253-122 253-67Q325-60 322 2L351 55Z`;
  const defs = (dusk) => `
  <style>
    #park .fp-cloud-a {animation:fp-float 32s ease-in-out infinite alternate}
    #park .fp-cloud-b {animation:fp-float 38s -18s ease-in-out infinite alternate-reverse}
    #park .fp-butterfly {animation:fp-fly 7s -1s ease-in-out infinite}
    #park .fp-wing {animation:fp-beat .29s ease-in-out infinite alternate}
    @keyframes fp-float {from{transform:translateX(-26px)}to{transform:translateX(42px)}}
    @keyframes fp-beat {from{transform:scaleX(.42)}to{transform:scaleX(1)}}
    @keyframes fp-fly {
      0%,100% {transform:translate(0,0) rotate(10deg)}
      23% {transform:translate(-26px,-21px) rotate(-14deg)}
      57% {transform:translate(12px,-38px) rotate(17deg)}
      80% {transform:translate(26px,-14px) rotate(-2deg)}
    }
    #park .fp-ride{animation:fp-ride 2.4s cubic-bezier(.46,.04,.54,.96) infinite alternate}
    #park .fp-wind{animation:fp-wind 6s ease-in-out infinite}
    #park .fp-ribbon{animation:fp-ribbon 3s ease-in-out infinite alternate}
    #park .fp-floatie{animation:fp-floatie 1.8s ease-in-out infinite alternate}
    #park .fp-stream{animation:fp-stream .85s linear infinite}
    #park .fp-wavelet{animation:fp-wavelet 2s ease-out infinite}
    #park .fp-sparkle{animation:fp-sparkle 3s ease-in-out infinite alternate}
    #park .fp-mote{animation:fp-mote 6s ease-in-out infinite}
    @keyframes fp-ride{from{transform:rotate(-5deg)}to{transform:rotate(6deg)}}
    @keyframes fp-wind{0%,100%{transform:translate(0,0) rotate(-7deg)}35%{transform:translate(-14px,-9px) rotate(-15deg)}70%{transform:translate(4px,8px) rotate(-1deg)}}
    @keyframes fp-ribbon{from{transform:skewX(-4deg)}to{transform:skewX(5deg)}}
    @keyframes fp-floatie{from{transform:translate(-4px,0) rotate(-4deg)}to{transform:translate(5px,4px) rotate(3deg)}}
    @keyframes fp-stream{to{stroke-dashoffset:-47}}
    @keyframes fp-wavelet{0%{opacity:.08;transform:scale(.65)}45%{opacity:1}100%{opacity:0;transform:scale(1.13)}}
    @keyframes fp-sparkle{from{opacity:.58}to{opacity:1}}
    @keyframes fp-mote{0%,100%{opacity:.08;transform:translate(0,0)}35%{opacity:1;transform:translate(-9px,-17px)}70%{opacity:.48;transform:translate(5px,-29px)}}
    @media (prefers-reduced-motion:reduce) {#park svg *{animation:none!important}}
  </style>
  <defs>
    ${fg('sky',...(dusk?['#534a9b','#b077c4','#ff9d91','#ffce8a','#ffecb2']:['#59c5fb','#a1e7ff','#fffeeb']))}
    ${fg('cloudTone',...(dusk?['#ffcaaf','#ffaaa6','#ec92aa']:['#ffffff','#f5feff','#ddf7ff']))}
    ${fg('hill',...(dusk?['#997db8','#dda7b0']:['#7fdbdc','#bfeec8']))}
    ${fg('hill2',...(dusk?['#7f7eb3','#80b499']:['#82d9ae','#b2ea97']))}
    ${fg('leaf',...(dusk?['#cda75a','#70a367','#247779']:['#b7e94f','#72d067','#41b776']))}
    ${fg('leafb',...(dusk?['#72b89c','#368779','#345f80']:['#71d99e','#40be98','#2c9f8a']))}
    ${fg('bush',...(dusk?['#bace63','#6a9a4b','#327966']:['#b7ed55','#77cf49','#31ab74']))}
    ${fg('bush-dark',...(dusk?['#639a58','#285764']:['#78d763','#2aaf6b']))}
    ${fg('wood','#945445','#ce7d49')}
    ${fg('grass',...(dusk?['#ebca6e','#96bc59','#409269','#386876']:['#cdf376','#a4e65c','#78d351']))}
    ${fg('plank','#fffef1','#fff3cf','#efd89d')}
    ${fg('wall','#ffb958','#ffdb80','#ffa143')}
    ${fg('roof','#ff9273','#fa5347','#da3741')}
    ${fg('door','#602e35','#8a4040')}
    <radialGradient id="fp-ball" cx=".34" cy=".2" r=".83"><stop stop-color="#fffc90"/><stop offset=".56" stop-color="#d4ec42"/><stop offset=".84" stop-color="#accb2e"/><stop offset="1" stop-color="#86b62f"/></radialGradient>
    <radialGradient id="fp-dapple"><stop stop-color="#edff8f" stop-opacity=".65"/><stop offset="1" stop-color="#efff8e" stop-opacity="0"/></radialGradient>
    <g id="fp-cloud">
      <path fill="url(#fp-cloudTone)" d="M-183 0Q-208-4-193-21Q-178-36-145-33C-143-83-101-102-64-84C-41-172 80-163 88-75C133-91 162-57 161-30Q211-37 228-11Q234-1 209 1Z"/>
      <path fill="${dusk?'#ffdfaf':'#fff'}" d="M-138-54Q-118-109-63-85Q-48-148 16-146Q76-140 88-74Q125-85 145-61Q117-75 77-59Q70-126 18-125Q-32-130-56-68Q-106-89-138-54"/>
      <ellipse cx="-214" cy="-5" rx="16" ry="6" fill="#fff"/><ellipse cx="124" cy="20" rx="68" ry="6" fill="#fff" opacity=".64"/>
    </g>
    <g id="fp-tree">
      <path fill="url(#fp-wood)" d="M-47 2Q-18-27-24-151L-101-227L-34-185L-26-252H23L15-153L90-209L94-197L21-117Q17-9 49 2Z"/>
      <path fill="#f8af68" d="M-31-3Q-12-53-20-154L-75-208L-11-161L-10-76Q-10-25-18-3Z"/>
      <path d="M3-97l-2 51M-7-76l-1 46" stroke="#97553c" opacity=".45" stroke-width="5"/>
      <g transform="translate(0 -273)">
        <path d="${crown}"/>
        <path fill="#057e69" opacity=".23" d="M-208 4Q-191 21-174 7Q-138 48-80 24Q-33 61 4 26Q65 35 84-8Q150 16 158-40Q192-33 181-59Q234 16 162 59Q139 106 76 91Q40 135-13 111Q-79 132-106 85Q-176 100-185 40Q-205 35-208 4Z"/>
        <path fill="#e2ff91" opacity=".35" d="M-208 4Q-235-64-164-98Q-166-147-111-159C-103-206-30-230 14-185Q72-202 99-149C144-148 172-103 159-72Q147-126 79-124Q60-175 2-149Q-42-188-81-129Q-131-132-138-79Q-203-67-208 4Z"/>
        <g fill="#eaff9a" opacity=".61" transform="rotate(-27)">
          <ellipse cx="37" cy="-157" rx="11" ry="5"/><ellipse cx="14" cy="-151" rx="6" ry="4"/>
          <ellipse cx="-103" cy="-103" rx="15" ry="7"/><ellipse cx="-78" cy="-108" rx="6" ry="4"/>
          <ellipse cx="120" cy="-28" rx="10" ry="5"/><ellipse cx="101" cy="-27" rx="5" ry="3"/>
        </g>
        <path d="M-72-69q-29 1-29-22q23-3 29 22m5-1q-6-25 20-31q8 21-20 31" fill="#fbffac" opacity=".45"/>
        <path d="M33-30q-21 1-22-18q17 0 22 18m5-1q-5-21 16-25q7 17-16 25" fill="#047a55" opacity=".17"/>
      </g>
    </g>
    <g id="fp-post">
      <rect x="-18" y="-95" width="33" height="99" rx="5" fill="#cbab7f"/>
      <path fill="url(#fp-plank)" d="M-16 0V-95Q-16-100-12-103L-4-111Q0-115 4-111L13-103Q16-100 16-95V0Z"/>
      <path fill="none" stroke="#fff" stroke-width="4" d="M-14-12V-97L-1-110L12-99" opacity=".83"/>
      <circle cy="-76" r="2.9" fill="#cfab81"/><circle cy="-29" r="2.9" fill="#caaa75"/>
    </g>
    <g id="fp-hut" stroke-linecap="round" stroke-linejoin="round">
      <ellipse cx="-14" cy="6" rx="163" ry="23" fill="#659921" opacity=".41"/>
      <ellipse cx="4" cy="2" rx="130" ry="12" fill="#497f2c" opacity=".46"/>
      <path fill="#d87d33" d="M-131-15V-138L-52-146V7Z"/>
      <path fill="url(#fp-wall)" d="M-57 5V-132L37-214L132-129V-7Z"/>
      <path fill="none" stroke="#934620" opacity=".36" stroke-width="3" d="M-127-50L-54-33L130-40M-127-87L-54-72L130-76M-127-121L-54-110H130"/>
      <path fill="none" stroke="#ffdc82" opacity=".66" stroke-width="3" d="M-123-83L-53-68L129-72M-122-45L-54-30L132-36M-119-118L-51-107H131"/>
      <path fill="#f7b660" d="M-130-134L-122-133V-16L-130-19Z"/>
      <path fill="#b45c32" d="M-134-31L-53-12L135-23V-7L-53 7L-134-14Z"/>
      <path fill="#fff3ce" d="M-52-132H-39V-10L120-20V-122H132V-8L-53 5Z"/>
      <path fill="#f6ae4e" d="M-65-140L-54-124V4L-65 0Z"/>
      <path fill="#bb5625" opacity=".5" d="M-129-116L-57-103L38-187L132-109V-137L36-216L-56-147L-130-137Z"/>
      <path fill="#a63829" d="M-161-139L-38-245L39-240L161-136L150-120L41-211L-70-122L-154-126Z"/>
      <path fill="url(#fp-roof)" d="M-161-139L-43-245Q-40-249-35-248L39-240L-73-133Z"/>
      <path fill="none" stroke="#b62e3a" opacity=".6" stroke-width="3" d="M-128-167L-39-162M-97-195L-6-193M-68-221L16-219"/>
      <path fill="none" stroke="#ffac80" opacity=".8" stroke-width="4" d="M-127-170L-39-165M-96-198L-6-196M-67-224L16-222M-149-145L-43-242L32-236"/>
      <path fill="none" stroke="#9c322e" stroke-width="28" d="M-73-131L38-231L148-133"/>
      <path fill="none" stroke="#fb4d43" stroke-width="29" d="M-74-137L38-237L149-137"/>
      <path fill="none" stroke="#ffac79" stroke-width="7" d="M-79-144L32-244Q38-248 44-242L155-143"/>
      <path fill="#d58238" d="M-19 0V-57C-19-143 99-140 99-58V-4Z"/>
      <path fill="#ffefc6" d="M-13 1V-55C-13-133 97-130 97-56V-6Z"/>
      <path fill="url(#fp-door)" d="M-3 2V-55C-3-119 86-117 86-55V-4Z"/>
      <path fill="#512935" d="M20-86Q-5-72 6 1L72-4L15-13Z"/>
      <path fill="#a14b34" d="M-3 2L27-14H71L86-4Z"/>
      <g transform="translate(40 -152) rotate(-5)">
        <path id="fp-dogbone" fill="#fff4cb" stroke="#994927" stroke-width="4" d="M-23-9C-31-31-55-12-42 0C-54 15-27 29-23 9H23C28 29 53 16 42 0C54-14 29-30 23-9Z"/>
        <path d="M-38-9Q-31-17-27-7H22" fill="none" stroke="white" stroke-width="4"/>
      </g>
    </g>
    <g id="fp-tennis">
      <ellipse cy="6" rx="57" ry="11" fill="#518e23" opacity=".42"/>
      <circle cy="-37" r="45" fill="url(#fp-ball)" stroke="#80a52a" stroke-width="2"/>
      <g transform="translate(0 -37) rotate(31)">
        <path d="M-44 0Q-5-4-17-41M44 1Q3 0 16 42" fill="none" stroke="#fffce6" stroke-width="5" />
        <ellipse cx="-9" cy="-29" rx="8" ry="5" fill="white" opacity=".48"/>
      </g>
    </g>
    <g id="fp-tuft">
      <path fill="#35953f" d="M-14 1Q-16-8-28-18Q-15-18-5-9Q-7-23 8-31Q2-19 3-10Q14-21 25-18Q14-12 11 0Z"/>
      <path fill="#daff73" d="M-14-1Q-17-11-28-18Q-20-16-12-3ZM-4-8Q-5-22 8-31Q-2-20-4-8"/>
    </g>
    <g id="fp-petal"><ellipse cy="-10.5" rx="5.3" ry="8.8" /></g>
    <g id="fp-flower">
      <path d="M0 3Q-23 4-21-11Q-4-13 0 3M3 4Q3-15 20-14Q23 2 3 4" fill="#42a14f"/>
      <path d="M0 4L0-13" stroke="#379349" stroke-width="3"/>
      <g transform="translate(0 -16)" fill="currentColor">
        ${Array.from({length:7},(_,i)=>use('petal',0,0,1,360*i/7)).join('')}
        <circle cy="1" r="8" fill="#f5a623"/><circle cy="-1" r="7" fill="#ffda45"/><ellipse cx="-2" cy="-4" rx="3" ry="1.5" fill="#fff7a4"/>
      </g>
    </g>
    <g id="fp-leaflet"><path d="M0 0Q-37-23-15-79Q25-52 0 0" fill="currentColor"/><path d="M-15-79Q-12-37 0 0Q16-53-15-79" opacity=".25" fill="#eaff83"/></g>
    <g id="fp-beetle">
      <g class="fp-butterfly">
      <path fill="none" stroke="#743635" stroke-width="1.8" d="M-6-18L0-8L5-19"/>
      <g class="fp-wing">
        <path fill="#f88228" d="M0 1C-28-44-48-13-19 0C-31 15-13 23 0 2C12 24 31 14 20-1C49-15 25-44 0 1"/>
        <path fill="#ffc635" d="M-1 0Q-23-30-27-15Q-26-6-1 0M1 0Q23-30 27-15Q26-6 1 0"/>
        <circle cx="-21" cy="-13" r="3" fill="#fff5c1"/><circle cx="21" cy="-13" r="3" fill="#fff5c1"/>
      </g>
      <ellipse rx="3" ry="10" fill="#8b4d32"/>
      </g>
    </g>

    ${fg('coral','#ff947e','#fa4961','#d92a42')}
    ${fg('pink','#ffdcf2','#ff87c2','#e93786')}
    ${fg('sherbet','#fff6ab','#ffc644','#f67936')}
    ${fg('petal-green','#a5df38','#429b51','#13775e')}
    ${fg('cedar','#ffd777','#f6a64e','#d56835')}
    ${fg('rubber','#92fafa','#4bc7fe','#458ee6','#3360cb')}
    ${fg('surface','#2e91e4','#4bdaf9','#8effec')}
    ${fg('marble','#fff8e8','#ccc9bf','#90a0ac')}
    ${fg('stone','#86919f','#c9c8c6','#94a1b4')}
    <radialGradient id="fp-sun">
      <stop stop-color="#fffbd0" stop-opacity=".97"/><stop offset=".3" stop-color="#ffe29b" stop-opacity=".9"/>
      <stop offset=".59" stop-color="#ffba74" stop-opacity=".43"/><stop offset="1" stop-color="#ffc55e" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="fp-glow">
      <stop stop-color="#ffffc0"/><stop offset=".25" stop-color="#ffe95a" stop-opacity=".8"/>
      <stop offset=".48" stop-color="#ffad25" stop-opacity=".38"/><stop offset="1" stop-color="#ff953b" stop-opacity="0"/>
    </radialGradient>
    <g id="fp-gleam">
      <path d="M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10" fill="#fffeed"/>
    </g>
    <g id="fp-lamp">
      <path d="M0 0V11" stroke="#534260" stroke-width="4"/>
      <rect x="-7" y="6" width="14" height="11" rx="3" fill="#413c68"/>
      <circle r="32" cy="25" fill="url(#fp-glow)" class="fp-sparkle"/>
      <rect x="-9" y="15" width="18" height="23" rx="9" fill="#ffdb67"/>
      <ellipse cy="25" rx="7" ry="9.5" fill="#fffcc5"/>
      <circle r="4.2" cx="-2" cy="22" fill="white"/>
    </g>
    <g id="fp-rose">
      <path fill="#8f303f" opacity=".24" d="M-36 0Q-34-29-1-29Q38-27 37 0Q39 32 0 38Q-32 37-36 0Z"/>
      <path d="M-17-25Q9-49 26-20C48-14 38 17 25 23Q13 37-1 33Q-33 36-35 9Q-44 0-36-14Q-32-25-17-25Z"/>
      <path d="M-35-4Q-32-25-16-23Q-3-36 18-26C2-33-12-18-11-8Q-20-17-35-4M-22 4Q-18-4-11-3Q9 2 17-11Q22 8 0 10Q-13 8-22 4" fill="#fff7d6" opacity=".65"/>
      <path fill="#b81845" opacity=".4" d="M-33-8C-10 13 8 14 20 7Q7 23-10 17Q-30 45-33-8M-6-8Q7-9 5-16Q-7-14-6-8M-4 26Q25 4 34-1Q28 30-4 26"/>
      <path d="M-9-11q4-15 20-8Q0-18-1-13Z" fill="#ffefd0" opacity=".78"/>
    </g>
    <g id="fp-rosas">
      <ellipse cy="-1" rx="162" ry="24" fill="#3b7848" opacity=".28"/>
      <path fill="url(#fp-cedar)" stroke="#be6735" stroke-width="4" d="M-146-67H146L132-5Q0 20-132-5Z"/>
      <path fill="#b65932" opacity=".58" d="M-141-59L-139-35Q0-5 140-35L142-58Z"/>
      <path d="M-97-58L-91-2M-37-54L-31 3M37-52L31 3M97-58L90-3" fill="none" stroke="#a75531" stroke-width="4" opacity=".56"/>
      <path d="M-148-72Q0-43 148-72L148-50Q0-18-148-50Z" stroke="#b66a39" stroke-width="3" fill="#ffbf64"/>
      <path d="M-145-67Q0-37 145-67" fill="none" stroke="#ffe899" stroke-width="6"/>
      <path d="M-147-74Q-139-120-105-110Q-88-145-39-123Q-17-157 25-132Q70-151 94-114Q153-102 147-69Q4-34-147-74" fill="url(#fp-petal-green)"/>
      <g color="#45ae5f">
        ${[[-107,-69,.97,-48],[-82,-78,1.13,-15],[-8,-92,.92,-14],[5,-98,1,48],[69,-85,1,67],[108,-76,.91,71],[104,-68,.72,121],[-103,-70,.66,-117]].map(a=>use('leaflet',...a)).join('')}
      </g>
      <g fill="url(#fp-pink)">${use('rose',-50,-126,.91,-26)}${use('rose',112,-88,.82,12)}</g>
      <g fill="url(#fp-coral)">${use('rose',-108,-99,.92,12)}${use('rose',61,-118,1,21)}${use('rose',-13,-91,1.15,-13)}</g>
      <g color="#9adb32">
        ${[[-58,-54,.69,-80],[-61,-55,.5,-123],[13,-49,.59,68],[71,-59,.63,114],[12,-63,.35,135]].map(a=>use('leaflet',...a)).join('')}
      </g>
      <g color="#fffce7">${use('flower',-67,-58,1.09)}${use('flower',83,-67,.93,17)}${use('flower',20,-113,1,-2)}</g>
      <g fill="url(#fp-sherbet)">${use('rose',39,-72,.78,-8)}${use('rose',-128,-72,.49)}</g>
      <circle cx="-111" cy="-23" r="4" fill="#8a5039"/><circle cx="111" cy="-23" r="4" fill="#8a5039"/>
    </g>
    <g id="fp-duck">
      <ellipse cy="3" rx="49" ry="8" fill="#1365bc" opacity=".25"/>
      <path d="M-44-27L-51-40Q-19-29-14-35C-27-54-9-80 10-75Q38-73 34-47Q33-37 24-31Q51-11 23-1Q-21 9-37-7Q-46-13-44-27Z" fill="url(#fp-sherbet)" stroke="#ed9326" stroke-width="2.7"/>
      <path d="M-30-22Q-22-32-8-28Q6-26 1-12Q-16-2-30-22" fill="#ffb128"/>
      <path d="M-29-22Q-18-32-5-25" stroke="#fff68e" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M29-52Q42-48 52-55Q58-41 35-36Q49-35 50-41Q44-32 30-35Q24-41 29-52Z" fill="#f9782a"/>
      <circle cx="16" cy="-55" r="6" fill="#482b38"/><circle cx="18" cy="-57" r="2.5" fill="white"/>
      <ellipse cx="9" cy="-42" rx="8" ry="4.5" fill="#ff9759"/>
      <path d="M-12-56Q-10-67 1-68" stroke="#fff9c9" stroke-width="5" fill="none" stroke-linecap="round"/>
    </g>
    <g id="fp-piscina">
      <ellipse cx="-7" cy="-7" rx="174" ry="35" fill="#428253" opacity=".32"/>
      <path stroke="#3c7dc8" stroke-width="4" fill="url(#fp-rubber)" d="M-159-72Q-171-61-154-45C-185 23 178 19 154-45Q170-57 159-72Z"/>
      <path stroke="#ecffff" opacity=".77" stroke-width="5" d="M-151-43C-124-3 131-8 151-43" fill="none"/>
      <ellipse cy="-72" rx="165" ry="49" fill="url(#fp-rubber)" stroke="#469adc" stroke-width="4"/>
      <ellipse cy="-78" rx="150" ry="35" fill="url(#fp-surface)" stroke="#a8fbfa" stroke-width="7"/>
      <path d="M-145-73C-107-108 60-113 131-89Q68-111-33-105Q-131-100-145-73" fill="#327dc9"/>
      <path d="M-141-77Q-112-91-68-86M53-69L108-69M-43-59L14-58" fill="none" stroke="#bcfcff" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="19" cy="-81" rx="61" ry="12" fill="#307fc2" opacity=".42"/>
      <g transform="translate(17 -80)">
        <ellipse rx="75" ry="15" fill="none" stroke="#ebffff" class="fp-wavelet" stroke-width="3"/>
        <g class="fp-floatie">${use('duck',0,0,.94,0,-1)}</g>
      </g>
      <path d="M-138-61Q-123-53-84-48M-65-44L-55-43M111-52L117-54" stroke="#eeffff" fill="none" stroke-width="6" stroke-linecap="round"/>
      <g fill="#fff" opacity=".85">
        <path d="M-65-26q14-21 28 0q3 12-12 8q-20 5-16-8"/><circle cx="-66" cy="-39" r="4"/><circle cx="-56" cy="-45" r="4"/><circle cx="-44" cy="-44" r="4"/><circle cx="-35" cy="-38" r="4"/>
        ${use('gleam',87,-87,1.38)}${use('gleam',105,-97,.58)}${use('gleam',-93,-72,.73)}${use('gleam',62,-23,.9)}
      </g>
    </g>
    <g id="fp-bow">
      <path d="M-18-8Q-25-2-20 9L0 3L17 11Q22 1 19-8L0-3Z" stroke="#a94d4b" stroke-width="1.5"/>
      <rect x="-5" y="-5" width="10" height="10" rx="3" fill="#ffefb4"/>
    </g>
    <g id="fp-pipa">
      <g class="fp-wind">
        <g transform="translate(0,91)">
          <g class="fp-ribbon">
            <path d="M0 0C23 68 103 30 106 89Q101 130 156 124" fill="none" stroke="#ae4968" stroke-width="5" stroke-linecap="round"/>
            <g fill="#ff5e61">${use('bow',22,31,1,-37)}${use('bow',145,124,.66,-74)}</g>
            <g fill="#ffce3d">${use('bow',68,47,.86,-64)}</g>
            <g fill="#6196ff">${use('bow',105,87,.76,-7)}</g>
          </g>
        </g>
        <path d="M0-87L79-14L0 101L-79-14Z" fill="#ffda4e" stroke="#ae4556" stroke-linejoin="round" stroke-width="6"/>
        <path d="M0-87L79-14L0-14Z" fill="#ff5b5c"/>
        <path d="M-79-14L0 101V-14Z" fill="#f76291"/>
        <path d="M0-14H79L0 101Z" fill="#34cacd"/>
        <path d="M-77-14H77M0-84V97M-73-16L0-82L75-14" stroke="#fff8d9" fill="none" stroke-width="4"/>
        <path d="M52-5L17 54L36-4ZM50-24L8-73L8-57Z" fill="#fff" opacity=".28"/>
        <circle cy="-14" r="12" fill="#fff8cc"/><circle cy="-14" r="7" fill="#ee9341"/>
      </g>
    </g>
    <g id="fp-cascade">
      <path d="M10-118Q55-183 102-72" fill="none" stroke="#29b5ee" stroke-width="11" stroke-linecap="round"/>
      <path d="M10-118Q55-183 102-72" class="fp-stream" fill="none" stroke="#deffff" stroke-width="5" stroke-linecap="round" stroke-dasharray="20 27"/>
      <path d="M98-74l-8-10M108-73l14-17" fill="none" stroke="#ccffff" stroke-width="4" stroke-linecap="round"/>
      <circle cx="117" cy="-110" r="5" fill="#a1fcff"/>
      <circle cx="80" cy="-156" r="4" fill="#ccfcff"/>
    </g>
    <g id="fp-fonte">
      <ellipse cy="3" rx="159" ry="23" fill="#2a6b4a" opacity=".29"/>
      <path d="M-147-52Q-139-12-125-10C-74 18 110 7 128-12Q147-25 147-54Z" stroke="#74849d" stroke-width="3" fill="url(#fp-stone)"/>
      <path d="M-37-12L-36 1M33-14L31 2M-99-23L-96-6M94-21L93-6M-80-14L-64-12M59-9L75-13" stroke="#758998" stroke-width="4" stroke-linecap="round" fill="none"/>
      <ellipse rx="153" ry="42" cy="-55" fill="url(#fp-marble)" stroke="#899aa8" stroke-width="3"/>
      <ellipse rx="152" ry="33" cy="-57" fill="#fffbe4"/>
      <ellipse rx="136" ry="28" cy="-57" fill="url(#fp-surface)" stroke="#b7b9b8" stroke-width="3"/>
      <ellipse rx="65" ry="16" cy="-55" fill="#2592c9" opacity=".76"/>
      <path d="M-51-53C-51-67-25-64-27-107L30-107C27-59 48-73 50-53Q6-39-51-53" fill="url(#fp-marble)" stroke="#768da3" stroke-width="3"/>
      <path d="M-9-96V-62M12-90L16-67" stroke="#8196a3" stroke-width="4" stroke-linecap="round"/>
      ${use('cascade',0,0)}${use('cascade',0,0,1,0,-1)}
      <path d="M-71-124C-65-58 68-58 71-124Z" fill="url(#fp-marble)" stroke="#899aa8" stroke-width="3"/>
      <ellipse rx="74" ry="17" cy="-124" fill="url(#fp-surface)" stroke="#fcf9e7" stroke-width="7"/>
      <g fill="none" stroke-width="9" stroke="#47dafa" stroke-linecap="round">
        <path id="fp-jet" d="M18-122Q13-159 0-193L-3-124L-15-149L-16-128M-43-114Q-64-114-72-51M40-113Q55-111 66-46"/>
        <use href="#fp-jet" class="fp-stream" stroke="#e4ffff" stroke-width="5" stroke-dasharray="25 22"/>
      </g>
      <g fill="#eaffff">
        <ellipse cx="67" cy="-45" rx="17" ry="4"/><ellipse cx="-72" cy="-51" rx="21" ry="4"/>
        <circle cx="-27" cy="-173" r="6"/><circle cx="-5" cy="-209" r="5"/><circle cx="25" cy="-162" r="4"/>
        <ellipse cx="14" cy="-34" rx="24" ry="3"/>
      </g>
      <g class="fp-sparkle">${use('gleam',-95,-60)}${use('gleam',121,-53,.65)}${use('gleam',33,-135,1.1)}</g>
    </g>
    <g id="fp-balanco">
      <path d="M205 59Q138 17 70 20Q-2 13-84 3L-124-9Q-52-1-16-11L-34-51L8-8Q101-6 223 10Z" fill="url(#fp-wood)" stroke="#764436" stroke-width="3"/>
      <path d="M-92-3Q-8 0 58 1T202 19" stroke="#f9c36d" opacity=".68" stroke-width="5" fill="none"/>
      <g color="#91cf4d">${use('leaflet',-68,-5,.66,-45)}${use('leaflet',-70,-5,.46,30)}${use('leaflet',-80,-6,.57,-89)}</g>
      <g color="#5cb960">${use('leaflet',109,2,.72,-67)}${use('leaflet',102,1,1,-13)}</g>
      <g fill="#ffbd54" stroke="#784932" stroke-width="4"><rect x="-67" y="-10" width="18" height="25" rx="8"/><rect x="46" y="-12" width="18" height="33" rx="8"/></g>
      <g transform="translate(0 9)">
        <g class="fp-ride">
          <path id="fp-ropes" d="M-57 0L-57 232M55 10L55 232" stroke="#854b38" stroke-width="11"/>
          <path d="M-57 0L-57 232M55 10L55 232" stroke="#f9cb6d" stroke-width="5"/>
          <path d="M-57 0L-57 232M55 10L55 232" stroke="#fff7b0" stroke-width="6" stroke-dasharray="7 10"/>
          <rect x="-84" y="226" width="168" height="26" rx="10" fill="url(#fp-cedar)" stroke="#884b32" stroke-width="5"/>
          <rect x="-80" y="226" width="161" height="10" rx="5" fill="#ffe585"/>
          <ellipse cx="-57" cy="229" rx="10" ry="5" fill="#b47037"/><ellipse cx="55" cy="229" rx="10" ry="5" fill="#b47037"/>
          <path d="M-61 214V223M60 218V226" stroke="#e69745" stroke-width="9" stroke-linecap="round"/>
        </g>
      </g>
    </g>
    ${fg('ring-teal','#43e2da','#17afd2','#2870ba')}
    ${fg('ring-gold','#fff589','#ffc655','#ec7339')}
    <g id="fp-stand" stroke-linecap="round" stroke-linejoin="round">
      <rect x="-9.5" y="-121" width="19" height="110" rx="8" stroke="#38608c" stroke-width="4" fill="url(#fp-ring-teal)"/>
      <path d="M-4-99v65" stroke="#b0ffff" stroke-width="3.5"/>
      <rect x="-14" y="-62" width="28" height="14" rx="5" stroke="#a04c36" stroke-width="3" fill="url(#fp-ring-gold)"/>
      <path d="M-26-12L-13-33Q0-39 13-33L26-12Q29-4 10-3H-13Q-30-4-26-12" stroke="#874137" stroke-width="3.8" fill="url(#fp-coral)"/>
      <path d="M-14-3H14M-15-20H14" stroke="#ffcb82" stroke-width="4"/>
      <path d="M-21-11H-7" stroke="#fff9bd" stroke-width="3"/>
    </g>
    <g id="fp-aro">
      <ellipse cy="-5" rx="140" ry="14" fill="#457241" opacity=".22"/>
      <ellipse cy="-6" rx="104" ry="6" fill="#527032" opacity=".22"/>
      ${use('stand',-91,0)}${use('stand',91,0)}
      <g transform="translate(0 -120)" fill="none">
        <circle r="101" cy="2.2" stroke="#3f487a" stroke-width="26"/>
        <circle r="101" stroke="url(#fp-ring-teal)" stroke-width="22"/>
        <circle r="101" stroke="#ff6244" stroke-width="22" pathLength="12" stroke-dasharray="1 1" transform="rotate(-15)"/>
        <circle r="101" stroke="#ffecaf" stroke-width="22" pathLength="12" stroke-dasharray=".14 .86" transform="rotate(-17.1)"/>
        <circle r="108" cy="-.8" stroke="#fff9ce" stroke-width="3.5" opacity=".67"/>
        <circle r="94" stroke="#331956" stroke-width="6" opacity=".16"/>
        <path d="M-83-57Q-65-84-38-93M-29-96L-23-97M40-92Q61-84 74-68" stroke="#fff" stroke-width="5.5" opacity=".76" stroke-linecap="round"/>
      </g>
      <g transform="translate(0 -223)">
        <circle r="18" stroke="#874334" stroke-width="3.5" fill="url(#fp-ring-gold)"/>
        <path d="M-9 5Q0-10 9 5Q11 12 0 9Q-11 12-9 5M-13-3a2.8 3.5 0 1 0 5.6 0a2.8 3.5 0 1 0-5.6 0M-7-8a3 3.6 0 1 0 6 0a3 3.6 0 1 0-6 0M1-8a3 3.6 0 1 0 6 0a3 3.6 0 1 0-6 0M7-3a2.8 3.5 0 1 0 5.6 0a2.8 3.5 0 1 0-5.6 0" fill="#ac4a32"/>
      </g>
    </g>
  </defs>`;
  const known=['rosas','piscina','pipa','fonte','balanco','luzes','aro'];
  let size='', items=new Set(), visit=false, panel=80;
  const has=id=>items.has(id);
  function render(){
    const box=park.getBoundingClientRect?.();
    const w=box?.width||park.clientWidth||innerWidth, h=box?.height||park.clientHeight||innerHeight;
    const ox=box?.left||0, oy=box?.top||0;
    const key=[w,h,ox,oy,visit,visit?panel:0,...items].join('|');
    if(size===key)return;
    size=key;
    // Only the visit is framed between UI bars. One scene unit is 1/1000
    // of the play height. All ground anchors are mapped back to CSS pixels.
    const header=visit?Math.min(74,h*.37):0;
    const field=visit?Math.max(Math.min(98,h*.45),h-header-panel):h;
    const zoom=1000/field, top=header*zoom, H=h*zoom, W=w*zoom, bottom=H-top;
    const dusk=has('luzes'), wide=w>745&&W>990, full=visit||wide;
    const edge=clamp(.46,W/1430,1.14);
    const room=visit?W*.47:Math.max(0,(w-Math.min(520,h*.61))*zoom*.5);
    const k=visit?Math.min(W*.00083,.88):full?clamp(.24,room*.00214,1.06):Math.min(.55,W*.00091);
    const side=visit?W*.156:Math.min(room*.46,W*.161);
    const left=full?side:W*.17;
    const right=W-left;
    const inset=Math.min(w*.164,clamp(47,w*.106,83));
    const layout={left:ox+inset,right:ox+w-inset,top:oy+header+field*(visit ? .388 : .66),bottom:oy+header+field*.962,spots:{}};
    function contact(id,x,y,extra){
      const px=ox+x/zoom,py=oy+header+y/zoom;
      layout.spots[id]={x:visit?clamp(layout.left,px,layout.right):px,y:visit?clamp(layout.top,py,layout.bottom):py,...extra};
    }
    const hutY=visit?483:715, fountainY=visit?566:708, poolY=visit?784:880, rosesY=visit?684:874;
    // The clear aperture on a 360px phone is 96px, just wider than the largest dog.
    // On short landscape screens move the base toward the viewer, keeping room
    // above the badge while leaving the aperture large enough for a jumping pup.
    const hoopScale=visit?Math.min(.84,w*.00151,field*.00254,Math.max(.533,field*.00140))*zoom:k*.74;
    const hoopX=visit?W*.5:left, hoopY=visit?Math.max(462,hoopScale*243+99):874;
    const hoopLift=Math.max(0,120*hoopScale/zoom-29);
    let seed=562811;
    function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
    const s=[`<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 ${-top} ${W} ${H}" preserveAspectRatio="none" style="display:block;width:100%;height:100%;pointer-events:none;stroke:none;fill:#358c66" aria-hidden="true">`,
      defs(dusk),`<rect y="${-top}" width="${W}" height="${top+609}" fill="url(#fp-sky)"/>`];
    if(dusk){
      for(let j=0;j<Math.min(44,W*.036);j++)s.push(`<g opacity=".67">${use('gleam',rand()*W,rand()*278-top*.5,.17+rand()*.33)}</g>`);
      const x=visit?W*.57:W*.78, r=clamp(42,W*.065,88), sy=visit?195:328;
      s.push(`<circle cx="${x}" cy="${sy}" r="${r*4}" fill="url(#fp-sun)"/><circle cx="${x}" cy="${sy}" r="${r}" fill="#fffbc8"/>`);
    }
    s.push('<g class="fp-cloud-a" opacity=".95">',use('cloud',W*.094,176,.86*edge),use('cloud',W*.84,275,.55*edge),'</g>',
      '<g class="fp-cloud-b" opacity=".92">',use('cloud',W*.91,108,.66*edge),use('cloud',W*.235,253,.44*edge),'</g>',
      '<g opacity=".48">',use('cloud',W*.33,342,.86),use('cloud',W*.64,399,1.3),'</g>');
    const shift=visit?-259:0;
    s.push(`<g transform="translate(0 ${shift})">`,
      ink(`M0 366Q${W*.12} 344 ${W*.343} 458T${W*.69} 418T${W} 340V697H0Z`,'url(#fp-hill)'),
      ink(`M0 405Q${W*.12} 389 ${W*.35} 511T${W*.77} 479T${W} 464V706H0Z`,'url(#fp-hill2)'));
    for(let x=-80;x<W+100;x+=39+rand()*30){
      const y=520-55*Math.cos(2*Math.PI*x/W);
      s.push(`<ellipse cx="${x}" cy="${y+65}" rx="${34+rand()*47}" ry="${55+rand()*96}" fill="${dusk?(rand()>.5?'#549282':'#5ba08a'):(rand()>.5?'#69c995':'#72cb96')}"/>`);
    }
    const tree=(x,y,z,shade,flip)=>'<g fill="url(#fp-'+(shade?'leafb':'leaf')+')">'+use('tree',x,y,z,0,flip)+'</g>';
    const shifted=has('balanco');
    const swingX=visit?W*.792:full?W-Math.min(left,278):W*.84;
    s.push(tree(309*edge,575,edge*.49,true,-1),tree(W-edge*309,567,edge*.39,false,1),
      tree(W-165*edge,579,.68*edge,true,-1),tree(171*edge,602,.69*edge,true,1),
      tree(-35*edge,608,.56+.38*edge,false,1),tree(shifted?swingX+157*(.7+.39*k):W+37*edge,595,shifted?.8+.13*k:.4+.46*edge,false,-1));
    for(let x=-30;x<W+80;x+=37+rand()*35){
      s.push(`<circle cx="${x}" cy="${569+rand()*19}" r="${62+rand()*31}" fill="${dusk?(rand()>.58?'#7aa553':'#72a052'):(rand()>.58?'#8ed847':'#87d54a')}"/>`);
    }
    s.push(`<rect width="${W}" y="571" height="${bottom-shift-570}" fill="url(#fp-grass)"/>`,
      `<g opacity="${dusk ? .4 : 1}">`,
      ink(`M0 665Q${W*.37} 567 ${W} 639V705Q${W*.5} 606 0 712Z`,'#f1ff83','opacity=".38"'),
      ink(`M0 740Q${W*.55} 690 ${W} 792V874Q${W*.44} 752 0 853Z`,'#e9fa73','opacity=".28"'),
      ink(`M0 948Q${W*.55} 829 ${W} 886V1000H0Z`,'#73cc51','opacity=".24"'),'</g>');
    const bend=visit?clamp(20,W*.03,49):clamp(28,W*.056,69);
    const baseline=x=>571+bend*(1-2*x/W)**2;
    const scaleAt=x=>clamp(.69,W/950,1)*(.73+.31*(1-2*x/W)**2);
    const rail=y=>`M0 ${baseline(0)-scaleAt(0)*y} Q${W/2} ${2*(baseline(W/2)-scaleAt(W/2)*y)-(baseline(0)-scaleAt(0)*y)} ${W} ${baseline(W)-scaleAt(W)*y}`;
    s.push(`<path d="${rail(0)}" fill="none" stroke="#539330" opacity=".2" stroke-width="17"/>`);
    for(const y of [29,76]){
      s.push(`<path d="${rail(y)}" fill="none" stroke="#d9b880" stroke-width="${24*scaleAt(W/2)}"/><path d="${rail(y+3)}" fill="none" stroke="#fff2c9" stroke-width="${19*scaleAt(W/2)}"/>`);
    }
    for(let x=-10;x<W+26;x+=49*scaleAt(x))s.push(use('post',x,baseline(x),scaleAt(x)));
    s.push('</g>');
    if(has('pipa')){
      const kiteX=visit?W*.213:W*.145;
      const kiteY=visit?(dusk?153:119):(dusk?215:162);
      const kiteK=visit?clamp(.42,W*.00088,.75):clamp(.56,W*.0011,1.09);
      const reelX=visit?W*.308:kiteX, reelY=403;
      if(visit){
        const rope='M'+kiteX+' '+kiteY+'Q'+(kiteX+W*.01)+' 292 '+reelX+' '+(reelY-13);
        s.push(ink(rope,'none','stroke="#8f7467" stroke-width="3.8" opacity=".55"'),ink(rope,'none','stroke="#fffad9" stroke-width="2"'));
        s.push(`<g transform="translate(${reelX} ${reelY}) scale(${kiteK})">
        <ellipse rx="29" ry="6" fill="#376f2b" opacity=".32"/>
        <rect x="-17" y="-24" width="34" height="19" rx="5" fill="#ffe9b6" stroke="#935041" stroke-width="3"/>
        <path d="M-15-26V-4M15-26V-4" stroke="#e85a41" stroke-width="8" stroke-linecap="round"/></g>`);
      }
      contact('pipa',reelX,reelY+8*kiteK,{hitX:ox+kiteX/zoom,hitY:oy+header+kiteY/zoom});
      s.push(use('pipa',kiteX,kiteY,kiteK,-10));
    }

    if(shifted){
      const swingScale=visit?Math.min(W*.00092,.71):clamp(.45,W*.0012,.93);
      const seatY=visit?292:490+shift;
      const y=seatY-249*swingScale;
      s.push(use('balanco',swingX,y,swingScale));
      const ground=visit?392:baseline(swingX)+16;
      if(visit)s.push(`<ellipse cx="${swingX}" cy="${ground}" rx="${90*swingScale}" ry="${11*swingScale}" fill="#4b812c" opacity=".24"/>`);
      contact('balanco',swingX,ground,{
        seatY:oy+header+seatY/zoom,
        radius:249*swingScale/zoom
      });
    }
    s.push('<ellipse cx="27%" cy="790" rx="447" ry="174" fill="url(#fp-dapple)" opacity=".78"/>');
    for(let i=0;i<Math.min(W*.085,250);i++){
      let x=rand()*W,y=baseline(x)+shift+12+rand()*(visit?630:408),r=.17+(y-(visit?350:600))/1300+rand()*.26;
      if(rand()<.4)s.push('<g opacity=".39">'+use('tuft',x,y,r,rand()*14-7)+'</g>');
      else s.push(`<ellipse cx="${x}" cy="${y}" rx="${r*22}" ry="${r*6}" fill="#ecfb90" opacity=".51"/>`);
    }
    function flowers(x,y,t){
      s.push('<g color="#fffff6">',use('flower',x,y,t,14),use('flower',x+41*t,y+11*t,t*.63,-4),'</g>',
        '<g color="#ff956b">',use('flower',x+26*t,y-14*t,t*.72,-15),'</g>');
    }
    if(full){
      const y=hutY;
      s.push(use('hut',left,y,k,-2),use('tuft',left-119*k,y-6,.94*k), use('tuft',left+123*k,y+4,.82*k),use('tuft',left+93*k,y+2,.51*k));
      flowers(left-122*k,y+17,k*.95);
      if(!has('fonte')) flowers(right-68*k,y+17,k*.82);
      // The door is 41 units to the right of the house origin, rotated by -2°.
      const angle=-Math.PI/90;
      contact('casinha',left+k*(41*Math.cos(angle)-16*Math.sin(angle)),y+k*(41*Math.sin(angle)+16*Math.cos(angle)));
      if(visit){
        // During visits the game owns the ball and its physics, including its shadow.
        contact('bola',W*.326,782);
      }else{
        const bx=has('piscina')?right-119*k:right-52*k,by=has('piscina')?y+76:y+110;
        s.push(use('tennis',bx,by,k*.82,4),use('tuft',bx+22*k,by+2,.55*k));
        contact('bola',bx,by);
      }
      if(!dusk)s.push(use('beetle',left+116*k,y-178*k,.8*k,-7));
    }
    if(visit&&has('aro')){
      s.push(use('aro',hoopX,hoopY,hoopScale));
      contact('aro',hoopX,hoopY,{lift:hoopLift});
    }
    if(has('fonte')){
      s.push(use('fonte',right,fountainY,k*.95));
      contact('fonte',right-87*k*.95,fountainY+18*k*.95,{hitX:ox+right/zoom,hitY:oy+header+(fountainY-69*k)/zoom});
    }
    if(has('piscina')){
      s.push(use('piscina',right,poolY,k*.95));
      // Match the ellipse's y=-78 surface offset in the inflatable pool.
      contact('piscina',right-82*k*.95,poolY+15*k*.95,{
        hitX:ox+right/zoom,waterY:oy+header+(poolY-78*k*.95)/zoom
      });
    }
    if(has('rosas')){
      s.push(use('rosas',left,rosesY,k));
      contact('rosas',left+94*k,rosesY+17*k,{hitX:ox+left/zoom,hitY:oy+header+(rosesY-49*k)/zoom});
    }
    flowers(43*edge,visit?948:896,.77*edge);
    flowers(W-115*edge,visit?951:925,.96*edge);
    if(W>860){
      flowers(W-357*edge,946,.79*edge);
      flowers(299*edge,934,.52*edge);
    }
    if(dusk){
      // The dog chases the nearby fireflies rather than floating up to the wire.
      contact('luzes',W*.518,754);
      if(visit){
        for(const [dx,dy,scale] of [[-28,-44,.86],[18,-68,.93],[41,-26,.65]]){
          s.push(`<g transform="translate(${W*.518+dx} ${754+dy}) scale(${scale})"><g class="fp-mote" style="animation-delay:${dy/11}s">
            <circle r="29" fill="url(#fp-glow)"/><circle r="5" fill="#fff9a5"/></g></g>`);
        }
      }
      const z=clamp(.6,W/965,1.25);
      const spans=visit&&W<966?1:2;
      const breadth=W/spans, length=clamp(7,Math.floor(breadth/(z*87)),24);
      for(let j=0;j<spans;j++){
        const x=j*breadth;
        const yt=visit?0:-4, depth=visit?101:108;
        s.push(`<path d="M${x} ${yt}q${breadth*.5} ${depth*2} ${breadth} 0" stroke="#534260" stroke-width="${z*4}" fill="none"/>`);
        for(let i=0;i<length;i++){
          const t=(i+.5)/length;
          s.push(use('lamp',x+t*breadth,yt+depth*4*t*(1-t),z,5*Math.sin(i*78)));
        }
      }
      for(let i=0;i<clamp(11,W/60,34);i++){
        const x=Math.round(rand()*W),y=Math.round(338+rand()*578);
        const r=(rand()*.44+.56)*clamp(.68,W*.001,1.2);
        s.push(`<g transform="translate(${x} ${y}) scale(${r})"><g class="fp-mote" style="animation-duration:${5+rand()*4}s;animation-delay:-${rand()*8}s"><circle r="23" fill="url(#fp-glow)"/><circle r="4" fill="#ffffa1"/></g></g>`);
      }
    }
    function corner(side,scale,Y){
      s.push(`<g transform="translate(${side===1?0:W} ${Y}) scale(${side*scale} ${scale})">`,
        ink(shrub,'url(#fp-bush)'),
        ink('M-9-92Q22-140 102-116Q137-170 198-139Q248-122 253-67Q197-144 111-94Q27-105-9-54Z','#e1fd78','opacity=".45"'));
      for(let j=0;j<7;j++){
        const x=31+34*j;
        s.push('<g color="'+(j%2?'#49bc67':'#63cc5c')+'">'+use('leaflet',x,-49+.0016*(x-135)**2,.76+rand()*.53,-35+rand()*95)+'</g>');
      }
      s.push('<g transform="translate(-24 41) scale(.98 .81)">',ink(shrub,'url(#fp-bush-dark)'),'</g>');
      flowers(74,-71,.89);
      s.push('<g color="#ffdf52">',use('flower',177,-23,.86,-7),use('flower',213,-38,.58,5),'</g>','</g>');
    }
    corner(1,edge,visit?bottom+40:1045);corner(-1,edge*.81,visit?bottom+36:1035);
    park.innerHTML=s.join('')+'</svg>';
    window.parkLayout=layout;
  }
  // ids is the complete set of purchased props. Repeated calls preserve the animation phase.
  window.parkCustomize=(ids=[],parkMode=false,bottomPanelHeight=80)=>{
    panel=Number.isFinite(bottomPanelHeight)?Math.max(0,bottomPanelHeight):80;
    items=new Set(Array.isArray(ids)?known.filter(id=>ids.includes(id)):[]);
    visit=!!parkMode;
    render();
    return window.parkLayout;
  };
  let tick;
  const resize=()=>{cancelAnimationFrame(tick);tick=requestAnimationFrame(render)};
  render();
  window.addEventListener('resize',resize,{passive:true});
  if(window.ResizeObserver)new ResizeObserver(resize).observe(park);
})();
