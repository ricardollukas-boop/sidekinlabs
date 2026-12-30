'use strict';
// Ilustrações do campo em unidades do tabuleiro. Só o mundo em jogo é montado.
const Cenarios=(()=>{
// Órbita Doce. O açúcar gira sobre a haste, as nuvens viajam em planos
// distintos e o caminho de calda liga as colinas ao primeiro plano.
function orbitaDoce(){
  const estrelas=Array.from({length:40},(_,i)=>{
    const x=(23+317*i)%691,y=(47+173*i)%314;
    return '<circle cx="'+x+'" cy="'+y+'" r="'+(1+i%4*.5)+'" opacity="'+(.24+.14*(i%4))+'"/>';
  }).join('');
  return `
  <style>
    @keyframes od1Nuvem{from{transform:translateX(-24px)}to{transform:translateX(30px)}}
    @keyframes od1Brilho{0%,100%{opacity:.35;transform:scale(.72)}48%{opacity:1;transform:scale(1.16)}}
    @keyframes od1Doce{to{transform:rotate(360deg)}}
    .od1Alto{animation:od1Nuvem 17s ease-in-out -9s infinite alternate}
    .od1Baixo{animation:od1Nuvem 12s ease-in-out -5s infinite alternate-reverse}
    .od1Brilho{animation:od1Brilho 4.2s ease-in-out infinite}
    .od1Giro{animation:od1Doce 62s linear infinite}
  </style>
  <defs>
    <linearGradient id="od1Sky" x2=".04" y2="1">
      <stop stop-color="#4426b5"/><stop offset=".16" stop-color="#7d4ce8"/>
      <stop offset=".32" stop-color="#fa8dce"/><stop offset=".48" stop-color="#ffbbad"/>
      <stop offset=".7" stop-color="#983dd5"/><stop offset="1" stop-color="#5821a1"/>
    </linearGradient>
    <radialGradient id="od1Heaven"><stop stop-color="#ffe1ac" stop-opacity=".87"/><stop offset="1" stop-color="#ff83dd" stop-opacity="0"/></radialGradient>
    <linearGradient id="od1Cotton" x2="0" y2="1">
      <stop stop-color="#fff7e4"/><stop offset=".28" stop-color="#ffdcf2"/><stop offset=".7" stop-color="#f4a7ea"/><stop offset="1" stop-color="#bf74ef"/>
    </linearGradient>
    <linearGradient id="od1Cream" x2=".12" y2="1">
      <stop stop-color="#fffbd9"/><stop offset=".5" stop-color="#ffebdd"/><stop offset=".88" stop-color="#ff9fcb"/><stop offset="1" stop-color="#ff69a7"/>
    </linearGradient>
    <linearGradient id="od1Berry" x1=".15" x2=".6" y2=".93">
      <stop stop-color="#ff9ebd"/><stop offset=".26" stop-color="#fa4e91"/><stop offset=".64" stop-color="#cd2681"/><stop offset="1" stop-color="#7221a4"/>
    </linearGradient>
    <linearGradient id="od1Gum" x1=".26" x2=".79" y2=".98">
      <stop stop-color="#b6f4ff"/><stop offset=".32" stop-color="#48c9fb"/><stop offset=".78" stop-color="#7451da"/><stop offset="1" stop-color="#4c269d"/>
    </linearGradient>
    <radialGradient id="od1Cherry" cx=".34" cy=".18" r=".87">
      <stop stop-color="#ffb6a6"/><stop offset=".43" stop-color="#ff456f"/><stop offset=".8" stop-color="#d62377"/><stop offset="1" stop-color="#922478"/>
    </radialGradient>
    <linearGradient id="od1Stick"><stop stop-color="#a7449c"/><stop offset=".26" stop-color="#fff4db"/><stop offset=".61" stop-color="#ffe4da"/><stop offset="1" stop-color="#ad62b4"/></linearGradient>
    <linearGradient id="od1Hills" x2="0" y2="1">
      <stop stop-color="#de71e7"/><stop offset=".45" stop-color="#8e42d6"/><stop offset="1" stop-color="#3a1885"/>
    </linearGradient>
    <g id="od1Cloud">
      <path fill="url(#od1Cotton)" d="M-110 12Q-99-12-66-10C-67-46-21-59 0-35C27-62 73-36 65-9Q99-10 110 17Q90 33 77 26Q48 47 14 31Q-24 52-52 32Q-83 39-110 12Z"/>
      <path fill="#fffdf0" opacity=".67" d="M-80-3Q-78-8-66-10C-67-46-21-59 0-35Q-46-51-55-3Q-67-8-80-3M4-36Q49-65 65-9Q49-40 4-36"/>
      <path fill="#9951e3" opacity=".23" d="M-91 21Q-63 33-44 16Q-28 30-6 20Q11 37 26 17Q57 33 83 10L101 22Q91 30 75 26Q48 47 14 31Q-24 52-52 32Q-83 38-91 21"/>
    </g>
    <path id="od1Star" fill="#fff7d3" d="M0-12Q1-2 9 0Q1 1 0 12Q-1 1-9 0Q-1-2 0-12"/>
    <g id="od1Sweet">
      <rect x="-9" y="18" width="18" height="245" rx="8" fill="url(#od1Stick)"/>
      <path d="M-7 61l14-8v13l-14 8ZM-7 98l14-8v13l-14 8ZM-7 135l14-8v13l-14 8ZM-7 172l14-8v13l-14 8Z" fill="#eb6098"/>
      <circle cy="6" r="64" fill="#a2237b"/>
      <circle r="63" fill="url(#od1Cherry)" stroke="#ffbfc3" stroke-width="3"/>
      <g class="od1Giro" fill="none" stroke-width="12.5">
        <use href="#od1Swirl" stroke="#a91c69" y="2.3"/>
        <use href="#od1Swirl" stroke="url(#od1Cream)"/>
      </g>
      <path d="M-51-14Q-46-35-26-46M-17-49l5-1" fill="none" stroke="#fff" stroke-width="6" opacity=".88"/>
      <path d="M-54 24Q0 67 57-7Q56 38 21 51Q-24 67-54 24" fill="#870c75" opacity=".16"/>
    </g>
    <path id="od1Swirl" d="M-1 2C8 9 17-7 4-14C-12-21-30-1-16 18C3 41 39 19 31-12C20-50-39-44-47-3C-55 40-6 73 34 42"/>
    <g id="od1Drop">
      <path fill="url(#od1Gum)" d="M-50 1Q-58 0-54-17L-41-67Q-34-99 1-100Q33-100 41-71L55-18Q60-4 49 1Q-15 15-50 1"/>
      <path fill="none" stroke="#d5fcff" opacity=".78" stroke-width="9" d="M-27-53Q-24-75-8-79"/>
      <g fill="#ffd5ed" opacity=".73">
        <circle cx="7" cy="-58" r="3"/><circle cx="28" cy="-43" r="3.5"/><circle cx="25" cy="-20" r="3"/>
        <circle cx="-15" cy="-35" r="3.5"/><circle cx="-36" cy="-15" r="3"/><circle cx="4" cy="-15" r="2.5"/>
      </g>
    </g>
    <g id="od1Hill">
      <path d="M-148 222Q-89-1 1 0Q88-2 161 222Z" fill="url(#od1Berry)"/>
      <path id="od1Cap" d="M-107 112Q-51-9 1-4Q55-8 109 107C120 132 100 136 92 116Q83 88 74 108C70 125 51 126 49 108Q45 90 35 104L32 129Q28 151 13 138C5 133 14 90-7 101Q-13 103-18 117Q-32 138-43 114C-46 83-61 95-68 109Q-78 122-82 111Q-87 95-96 117Q-105 128-107 112Z"/>
      <use href="#od1Cap" fill="#9c1768" opacity=".46" y="9"/>
      <use href="#od1Cap" fill="url(#od1Cream)"/>
      <path d="M-52 39Q-17-1 13 5" fill="none" stroke="#fffdf1" stroke-width="7"/>
      <g fill="none" stroke-width="8">
        <path d="M-66 79l8-7M19 31l-8 6M43 79l9-4" stroke="#5ddaf6"/>
        <path d="M-38 62l12 6M34 48l9 6M12 91l6-6" stroke="#fa5185"/>
        <path d="M-11 45l-4 8M67 84l6-7M-33 96l9-7" stroke="#ab63f4"/>
      </g>
    </g>
  </defs>
  <path fill="url(#od1Sky)" d="M0 0H700V900H0Z"/>
  <ellipse cx="340" cy="358" rx="483" ry="345" fill="url(#od1Heaven)"/>
  <g fill="#fff1fc">${estrelas}</g>
  <g class="od1Alto" opacity=".74">
    <use href="#od1Cloud" transform="translate(12 98) scale(1.2 .83)"/>
    <use href="#od1Cloud" transform="translate(535 74) scale(.63 .46)"/>
    <use href="#od1Cloud" transform="translate(232 147) scale(.43 .32)"/>
  </g>
  <g fill="none" opacity=".4" stroke-width="13">
    <path stroke="#ff397c" d="M135 323Q331-41 562 305"/>
    <path stroke="#ffad60" d="M142 334Q331-26 555 316"/>
    <path stroke="#fff8bd" d="M149 345Q331-11 548 327"/>
    <path stroke="#73fbed" d="M156 356Q331 4 541 338"/>
    <path stroke="#9190ff" d="M163 367Q331 19 534 349"/>
  </g>
  <g class="od1Baixo">
    <use href="#od1Cloud" transform="translate(130 237) scale(1.1 .94)"/>
    <use href="#od1Cloud" transform="translate(683 164) scale(1.17 .92)"/>
    <use href="#od1Cloud" transform="translate(450 264) scale(.72 .52)"/>
  </g>
  <g opacity=".72">
    <path fill="#e791eb" d="M0 284Q57 200 124 288Q206 182 270 312Q360 249 418 323Q528 179 600 266Q665 188 700 257V511H0Z"/>
    <use href="#od1Drop" transform="translate(185 330) scale(.68 .94)"/>
    <use href="#od1Drop" transform="translate(411 364) scale(.48 .75)"/>
    <use href="#od1Sweet" transform="translate(463 230) rotate(13) scale(.46)"/>
  </g>
  <path d="M0 353Q82 257 190 319T360 347Q442 304 523 324Q610 264 700 313V910H0Z" fill="url(#od1Hills)"/>
  <use href="#od1Sweet" transform="translate(79 167) rotate(-14) scale(.96)"/>
  <use href="#od1Sweet" transform="translate(616 125) rotate(15) scale(.83)"/>
  <use href="#od1Hill" transform="translate(558 220) scale(1.12 1.06)"/>
  <use href="#od1Hill" transform="translate(39 270) scale(1.26 .94)"/>
  <use href="#od1Drop" transform="translate(691 344) rotate(9) scale(.88 1.14)"/>
  <use href="#od1Drop" transform="translate(171 441) rotate(12) scale(.9)"/>
  <path d="M-5 390Q85 361 203 396Q358 439 444 385Q616 305 705 414V910H-5Z" fill="url(#od1Hills)"/>
  <path d="M293 403C435 430 536 427 415 475S115 540 298 597Q551 657 651 900H-10C-39 618 35 569 318 509Q592 449 293 403Z" fill="url(#od1Cream)" opacity=".57"/>
  <path d="M0 510Q133 572 229 696T700 668V910H0Z" fill="url(#od1Hills)"/>
  <use href="#od1Drop" transform="translate(27 618) scale(1.45)"/>
  <use href="#od1Hill" transform="translate(680 545) scale(1.46)"/>
  <path d="M0 643Q124 587 262 795Q483 854 700 663V910H0Z" fill="#4e249a"/>
  <g transform="translate(164 91)"><use class="od1Brilho" href="#od1Star"/></g>
  <g transform="translate(542 166)"><use class="od1Brilho" href="#od1Star" style="animation-delay:-1.6s"/></g>
  <g transform="translate(282 224) scale(.7)"><use class="od1Brilho" href="#od1Star" style="animation-delay:-2.3s"/></g>
  <g transform="translate(661 213) scale(.82)"><use class="od1Brilho" href="#od1Star" style="animation-delay:-.9s"/></g>
  <g transform="translate(355 55) scale(.6)"><use class="od1Brilho" href="#od1Star" style="animation-delay:-2.8s"/></g>`;
}

function bosqueLunar(){return `
<style>
@keyframes bq2vento{from{transform:rotate(-2.5deg)}to{transform:rotate(3deg)}}
@keyframes bq2voo{0%,100%{transform:translate(0,0);opacity:.6}28%{transform:translate(18px,-19px);opacity:1}54%{transform:translate(29px,3px);opacity:.46}78%{transform:translate(3px,14px);opacity:.9}}
@keyframes bq2luz{0%,100%{opacity:.46}55%{opacity:1}}
@media(prefers-reduced-motion:no-preference){
.bq2copa{transform-box:fill-box;transform-origin:50% 100%;animation:bq2vento 4s ease-in-out infinite alternate}
.bq2cipo{transform-box:fill-box;transform-origin:50% 0%;animation:bq2vento 3s ease-in-out -2s infinite alternate-reverse}
.bq2voo{animation:bq2voo 9s ease-in-out infinite}
.bq2pisca{animation:bq2luz 4.1s ease-in-out -1.5s infinite}
}
</style>
<defs>
<linearGradient id="bq2ceu" x2="0" y2="1">
<stop stop-color="#101751"/><stop offset=".19" stop-color="#235496"/><stop offset=".41" stop-color="#43c4cb"/><stop offset=".66" stop-color="#176092"/><stop offset="1" stop-color="#141840"/>
</linearGradient>
<radialGradient id="bq2ar"><stop stop-color="#a9fff8" stop-opacity=".64"/><stop offset="1" stop-color="#4fffea" stop-opacity="0"/></radialGradient>
<radialGradient id="bq2brilho"><stop stop-color="#ffffb3"/><stop offset=".15" stop-color="#fff97b" stop-opacity=".6"/><stop offset="1" stop-color="#fcff43" stop-opacity="0"/></radialGradient>
<linearGradient id="bq2lua" x2="0" y2="1"><stop stop-color="#fffde2"/><stop offset="1" stop-color="#89ffff"/></linearGradient>
<linearGradient id="bq2morro" x2=".08" y2="1">
<stop stop-color="#60ebbf"/><stop offset=".12" stop-color="#21a5ac"/><stop offset=".43" stop-color="#19548f"/><stop offset="1" stop-color="#131449"/>
</linearGradient>
<linearGradient id="bq2mata" x2=".24" y2=".89"><stop stop-color="#98efab"/><stop offset=".31" stop-color="#33c3a0"/><stop offset=".83" stop-color="#117786"/><stop offset="1" stop-color="#155181"/></linearGradient>
<linearGradient id="bq2tronco" x2="1" y2="0"><stop stop-color="#11153e"/><stop offset=".67" stop-color="#213665"/><stop offset="1" stop-color="#246687"/></linearGradient>
<radialGradient id="bq2folha" cx=".69" cy="1" r=".97"><stop stop-color="#2fc199"/><stop offset=".42" stop-color="#14798c"/><stop offset="1" stop-color="#102557"/></radialGradient>
<linearGradient id="bq2musgo" x2=".12" y2="1"><stop stop-color="#5de99e"/><stop offset=".12" stop-color="#189687"/><stop offset=".45" stop-color="#105476"/><stop offset="1" stop-color="#142353"/></linearGradient>
<linearGradient id="bq2chapeu" x2=".27" y2="1"><stop stop-color="#fff485"/><stop offset=".52" stop-color="#bbf573"/><stop offset="1" stop-color="#4bc795"/></linearGradient>
<path id="bq2astro" d="M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10" fill="#c7fffe"/>
<g id="bq2vaga"><circle r="25" fill="url(#bq2brilho)"/><circle r="3.6" fill="#ffffae"/></g>
<path id="bq2longe" d="M-4 0V-37C-45-42-28-74-24-90C-15-143 15-139 23-95C25-72 46-49 4-37V0Z"/>
<g id="bq2sal">
<path d="M-18 7Q-4-21-10-98H9Q4-25 18 7" fill="#174e74"/>
<g class="bq2copa">
<path d="M-50-109C-45-127-44-204-5-207C41-210 39-140 51-119C80-68 47-43 20-48Q4-39-20-47C-64-44-74-77-50-109" fill="url(#bq2mata)"/>
<path d="M-48-76Q-32-63-20-83Q0-61 12-87Q30-77 32-101Q52-83 52-116Q93-46 20-48Q0-39-20-47Q-57-44-61-83" fill="#075a77" opacity=".48"/>
<path d="M-8-42Q-7-67-36-88Q-17-84-5-71L-2-137L5-84Q18-101 34-103Q14-85 9-70L7-41" fill="#19607a"/>
<path d="M-30-148Q-21-184-7-188M-34-134L-35-131" stroke="#ccffbc" stroke-width="7" fill="none" opacity=".56"/>
<path fill="#218c81" d="M0-117Q21-118 24-142Q3-137 0-117M-2-98Q-28-102-26-124Q-7-116-2-98"/>
<g fill="#d2ffa6"><circle cx="12" cy="-164" r="3"/><circle cx="19" cy="-155" r="2"/><circle cx="-39" cy="-108" r="2.6"/></g>
</g></g>
<g id="bq2galho">
<path d="M-35 423Q49 318 23 209Q-3 87-21 72V-22H127C79 26 46 102 69 166Q75 198 125 145Q101 207 77 218Q66 309 124 398Z" fill="url(#bq2tronco)"/>
<path d="M124 398Q60 344 72 224Q45 343 86 394M62 157Q34 79 83 21Q11 55 62 157M27 244Q37 294 12 340Q55 316 27 244" fill="#168b91" opacity=".52"/>
<path d="M56 284Q33 220 52 212Q62 207 55 243Q51 225 46 227Q47 250 56 284" fill="#111940"/>
<g class="bq2cipo">
<path d="M103 50Q89 105 120 148M168 0Q183 74 212 85Q225 89 217 110" fill="none" stroke="#125373" stroke-width="4"/>
<path d="M120 140Q94 127 79 133Q103 161 120 140M109 121Q103 91 126 88Q133 112 109 121M119 142Q146 151 138 177Q114 166 119 142M213 90Q179 96 175 72Q200 68 213 90M219 107Q200 115 206 138Q230 123 219 107" fill="#23a98b"/>
<path d="M223 91Q229 67 251 69Q244 91 223 91M106 109Q79 102 83 86Q106 91 106 109" fill="#58d79e"/>
</g>
<path d="M-25 167Q12 172 30 121Q66 125 84 84Q127 96 142 54Q181 78 212 42Q262 59 285-13H-25" fill="url(#bq2folha)"/>
<path d="M-25 124Q19 136 25 80Q47 91 63 54Q127 64 131 11Q179 37 192-11H-25" fill="#10234f" opacity=".61"/>
<path d="M2 158Q22 145 30 121Q69 120 84 84Q123 93 142 54Q185 74 212 42" stroke="#75f9b3" stroke-width="4" fill="none" opacity=".42"/>
</g>
<g id="bq2fungo">
<path d="M-17 0Q-18-13-10-47H11Q11-19 18 0Z" fill="#82dbb5"/>
<path d="M-11-37L-15-21Q-6-33 12-30L11-40" fill="#208c91"/>
<ellipse cy="-42" rx="42" ry="9" fill="#237d81"/>
<path d="M-45-41C-48-58-21-91-3-91C17-91 47-64 44-41Q41-36 10-41Q-9-44-29-40Q-42-36-45-41" fill="url(#bq2chapeu)"/>
<path d="M-30-64Q-21-78-10-80" stroke="#fffcd3" fill="none" stroke-width="5"/>
<g fill="#ffffc7"><circle cx="11" cy="-69" r="7"/><circle cx="26" cy="-55" r="4"/><circle cx="-16" cy="-57" r="5"/></g>
</g>
<path id="bq2tufo" d="M-31-21Q-7-25-2-8Q-11-34-2-48Q11-41 7-14Q15-35 34-34Q31-9 11 1L-6 7Z" fill="#187778"/>
</defs>
<g stroke-linecap="round" stroke-linejoin="round">
<rect width="700" height="900" fill="url(#bq2ceu)"/>
<ellipse cx="392" cy="361" rx="321" ry="218" fill="url(#bq2ar)"/>
<circle cx="519" cy="131" r="138" fill="url(#bq2ar)"/>
<path d="M534 78A53 53 0 1 0 568 151A44 44 0 0 1 534 78" fill="url(#bq2lua)"/>
<g class="bq2pisca">
<use href="#bq2astro" x="555" y="112"/><use href="#bq2astro" x="446" y="151"/><use href="#bq2astro" x="306" y="65"/><use href="#bq2astro" x="132" y="202"/><use href="#bq2astro" x="257" y="170"/>
</g>
<path stroke="#c0f3ff" stroke-width="4" stroke-dasharray=".1 81" opacity=".72" fill="none" d="M180 55L448 25L459 95L258 142L314 220L547 191"/>
<path d="M415 185Q435 173 469 177Q493 147 527 181Q573 170 585 185M172 213Q192 199 215 202Q236 181 260 207Q304 201 310 213" fill="#7cedf4" opacity=".25"/>
<g fill="#2b8da5" opacity=".72">
<use href="#bq2longe" transform="translate(208 333) scale(1.17)"/><use href="#bq2longe" x="267" y="354"/><use href="#bq2longe" x="464" y="371"/><use href="#bq2longe" x="510" y="341"/>
<path d="M0 369Q130 269 257 321T501 318Q588 263 700 340V900H0"/>
</g>
<g opacity=".8"><use href="#bq2sal" transform="translate(525 392) rotate(4) scale(.75)"/><use href="#bq2sal" transform="translate(251 393) rotate(-7) scale(.65)"/></g>
<path d="M0 350Q97 289 219 329Q316 376 366 364Q563 310 700 346V900H0" fill="url(#bq2morro)"/>
<use href="#bq2sal" transform="translate(134 359) rotate(7) scale(1.02 1.23)"/>
<use href="#bq2sal" transform="translate(591 383) rotate(-8) scale(.95 1.03)"/>
<path d="M391 355Q335 372 417 384T503 428L435 470H330Q475 415 381 399T391 355" fill="#8cfff2" opacity=".34"/>
<path d="M0 346Q152 316 268 426Q395 466 511 380Q607 311 700 347V900H0" fill="url(#bq2musgo)"/>
<use href="#bq2galho"/>
<use href="#bq2galho" transform="translate(700 0) scale(-.71 .7)"/>
<path d="M0 293Q19 269 48 290Q87 273 107 308Q201 302 239 400Q383 565 490 416Q548 338 587 355Q660 300 700 340V900H0" fill="url(#bq2musgo)"/>
<use href="#bq2fungo" transform="translate(62 344) rotate(-12) scale(.96)"/>
<use href="#bq2fungo" transform="translate(111 365) rotate(14) scale(.57)"/>
<use href="#bq2fungo" transform="translate(637 383) rotate(11) scale(1.2)"/>
<use href="#bq2fungo" transform="translate(579 400) rotate(-13) scale(.71)"/>
<path d="M0 331Q31 318 60 341Q142 328 193 413Q264 423 274 511Q523 521 533 404Q647 335 700 392V900H0" fill="url(#bq2musgo)"/>
<use href="#bq2tufo" x="16" y="350"/><use href="#bq2tufo" x="171" y="389"/><use href="#bq2tufo" x="674" y="404"/>
<g stroke="#72efc1" fill="none" opacity=".5" stroke-width="4">
<path d="M51 347Q118 325 160 381M579 382Q603 365 649 373M34 368L46 369M61 364L64 365M123 382L124 382M625 389L633 391"/>
</g>
<g opacity=".56">
<use href="#bq2tufo" transform="translate(88 536) scale(1.55) rotate(-33)"/>
<use href="#bq2fungo" transform="translate(580 572) scale(.97) rotate(12)"/>
<use href="#bq2fungo" transform="translate(524 578) scale(.52) rotate(-12)"/>
</g>
<path d="M0 470Q50 468 133 559Q238 625 361 612Q497 510 604 543Q648 472 700 499V900H0" fill="url(#bq2tronco)" opacity=".6"/>
<path d="M0 551Q117 573 185 677Q407 807 545 713Q600 614 700 613V900H0" fill="#101f4c" opacity=".68"/>
<path fill="#132052" d="M0 760Q90 694 222 779Q366 866 506 794Q577 749 700 757V900H0"/>
<path fill="#0e1a49" d="M0 704Q41 731 47 802Q42 721 81 688Q112 737 87 788Q129 724 162 734Q156 806 96 827Q273 840 321 900H0ZM700 678Q635 704 626 782Q596 727 555 723Q556 791 597 813Q504 788 413 900H700Z"/>
<g class="bq2voo">
<use href="#bq2vaga" x="146" y="257"/><use href="#bq2vaga" x="307" y="305"/><use href="#bq2vaga" x="588" y="224"/><use href="#bq2vaga" x="504" y="425"/>
</g>
<g class="bq2voo" style="animation-duration:11s;animation-delay:-6s;animation-direction:reverse">
<use href="#bq2vaga" x="51" y="170"/><use href="#bq2vaga" x="197" y="318"/><use href="#bq2vaga" x="434" y="238"/><use href="#bq2vaga" x="628" y="322"/>
</g>
</g>`}

function poloCristal(){return `
<style>
@keyframes pc3Light {from{opacity:.64;transform:translate(-23px,6px)}to{opacity:1;transform:translate(28px,-10px)}}
@keyframes pc3Wink {0%,56%,100%{opacity:.18;transform:scale(.46)}66%{opacity:1;transform:scale(1.13)}74%{opacity:.5;transform:scale(.75)}81%{opacity:.89;transform:scale(.96)}}
@keyframes pc3Flurry {0%{transform:translate(0,-220px)}26%{transform:translate(-11px,-163px)}54%{transform:translate(2px,-101px)}78%{transform:translate(9px,-48px)}100%{transform:translate(0,0)}}
.pc3Boreal{animation:pc3Light 9s ease-in-out infinite alternate}
.pc3Flake{animation:pc3Flurry 12s linear infinite}
.pc3Glint{animation:pc3Wink 5.7s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
</style>
<defs>
  <linearGradient id="pc3Sky" x2="0" y2="1">
    <stop stop-color="#171459"/><stop offset=".32" stop-color="#2f4da4"/>
    <stop offset=".68" stop-color="#508fe1"/><stop offset="1" stop-color="#bfafff"/>
  </linearGradient>
  <linearGradient id="pc3Veil" x1=".5" x2=".37" y2="1">
    <stop stop-color="#68ffd7" stop-opacity="0"/>
    <stop offset=".52" stop-color="#40f4e8" stop-opacity=".1"/>
    <stop offset=".94" stop-color="#5bffdf" stop-opacity=".62"/>
    <stop offset="1" stop-color="#55fcd4" stop-opacity=".19"/>
  </linearGradient>
  <linearGradient id="pc3Veil2" x2=".2" y2="1">
    <stop stop-color="#9063fd" stop-opacity="0"/><stop offset=".77" stop-color="#a585ff" stop-opacity=".52"/>
    <stop offset="1" stop-color="#ffbaff" stop-opacity=".83"/>
  </linearGradient>
  <linearGradient id="pc3Mountain" x2=".17" y2="1">
    <stop stop-color="#93c4ff"/><stop offset=".35" stop-color="#6988ea"/><stop offset="1" stop-color="#353295"/>
  </linearGradient>
  <linearGradient id="pc3Snow" x2=".14" y2=".94">
    <stop stop-color="#f0ffff"/><stop offset=".54" stop-color="#abf3ff"/><stop offset="1" stop-color="#67a8f7"/>
  </linearGradient>
  <linearGradient id="pc3Shore" x2=".02" y2="1">
    <stop stop-color="#66befb"/><stop offset=".24" stop-color="#4274d5"/><stop offset="1" stop-color="#23216e"/>
  </linearGradient>
  <linearGradient id="pc3River" x2=".14" y2="1">
    <stop stop-color="#56bce5"/><stop offset=".32" stop-color="#3958bd"/><stop offset=".68" stop-color="#4544ad"/><stop offset="1" stop-color="#201c6d"/>
  </linearGradient>
  <linearGradient id="pc3Prism" x1=".27" x2=".8" y2="1">
    <stop stop-color="#c9ffff"/><stop offset=".23" stop-color="#4feae8"/><stop offset=".56" stop-color="#3087ed"/>
    <stop offset=".8" stop-color="#664eea"/><stop offset="1" stop-color="#352a95"/>
  </linearGradient>
  <radialGradient id="pc3Halo">
    <stop stop-color="#d8ffff" stop-opacity=".94"/><stop offset=".26" stop-color="#43fffa" stop-opacity=".52"/>
    <stop offset="1" stop-color="#54c3ff" stop-opacity="0"/>
  </radialGradient>
  <g id="pc3Flash">
    <circle r="32" fill="url(#pc3Halo)"/>
    <path d="M-21 0Q-2-2 0-27Q2-2 21 0Q2 2 0 27Q-2 2-21 0" fill="#fff"/>
    <path d="M-9-10L0-4L10-10L4 0L9 10L0 4L-10 10L-4 0Z" fill="#fff" opacity=".71"/>
  </g>
  <g id="pc3Peak">
    <path d="M-168 196Q-98 140-22 18Q-1-16 20 16Q122 168 163 196Z" fill="url(#pc3Mountain)"/>
    <path d="M-11 30L-46 133L-4 102L-36 190L116 178L160 196Q98 136 16 15Z" fill="#4a3fbd" opacity=".57"/>
    <path d="M-82 106Q-46 54-22 18Q-1-16 20 16L77 96L50 80Q36 67 35 81Q34 97 21 82L-2 63L-21 90Q-32 104-33 82Q-36 66-49 79Z" fill="url(#pc3Snow)"/>
    <path d="M0 8L-18 51L-20 38L-42 65Q-17 12 0 8" fill="#ffffff" opacity=".92"/>
    <path d="M3 15L26 63L30 52L52 73Z" fill="#7596ef" opacity=".65"/>
  </g>
  <g id="pc3Pillar" stroke-linejoin="round">
    <path d="M-27 2L-33-114L-5-178Q-1-186 5-178L36-122L24 0Z" fill="url(#pc3Prism)" stroke="#a9faff" stroke-width="2.5"/>
    <path d="M-32-114L0-180L-12-120L3-109L-16-96Z" fill="#deffff"/>
    <path d="M0-178L35-122L3-109L-12-120Z" fill="#79fafa"/>
    <path d="M0-178L12-130L35-122L3-109L-12-120Z" fill="#28c3f1"/>
    <path d="M-32-114L-16-96L-10 0L-27 0Z" fill="#84fcff" opacity=".52"/>
    <path d="M3-109L35-122L24-1L-2 0Z" fill="#3447cd" opacity=".69"/>
    <path d="M-2 0L0-56L29-73L24-1Z" fill="#a269f7" opacity=".55"/>
    <path d="M-30-68L33-104L31-85L-30-50ZM-30-44L11-66L-30-39" fill="#f8ffff" opacity=".27"/>
    <path d="M-12-120L2-110L-8-77L-8-103Z" fill="#e6ffff" opacity=".86"/>
    <path d="M-26-115L-19-132M-16-140L-15-143" fill="none" stroke="#fff" stroke-linecap="round" stroke-width="4"/>
  </g>
  <g id="pc3Gems">
    <ellipse cy="-109" rx="134" ry="177" fill="url(#pc3Halo)"/>
    <use href="#pc3Pillar" transform="translate(-10 -5) rotate(-29) scale(.7)"/>
    <use href="#pc3Pillar" transform="translate(24 0) rotate(26) scale(.73)"/>
    <use href="#pc3Pillar" transform="rotate(-6)"/>
    <use href="#pc3Pillar" transform="translate(-29 4) rotate(-41) scale(.38)"/>
    <use href="#pc3Pillar" transform="translate(26 3) rotate(9) scale(.42)"/>
    <path d="M-85 12Q-69-13-40-10Q-12-32 17-16Q54-27 91 12Z" fill="url(#pc3Snow)"/>
  </g>
  <path id="pc3Powder" d="M12 10h.1M66 72h.1M189 35h.1M238 152h.1M307 117h.1M401 46h.1M463 211h.1M550 75h.1M593 154h.1M684 101h.1M122 187h.1M375 198h.1M620 26h.1" stroke-linecap="round"/>
  <g id="pc3Flakes" stroke="#f0ffff" fill="none">
    <use href="#pc3Powder"/><use href="#pc3Powder" y="220"/><use href="#pc3Powder" y="440"/>
    <use href="#pc3Powder" y="660"/><use href="#pc3Powder" y="880"/><use href="#pc3Powder" y="1100"/>
  </g>
</defs>
<rect width="700" height="398" fill="url(#pc3Sky)"/>
<g class="pc3Boreal">
  <path d="M-52-90H756V19C596 5 574 50 485 87C384 129 330 85 218 134Q26 208-52 126Z" fill="url(#pc3Veil)"/>
  <path d="M-54-104H773V127C599 106 575 169 412 149C296 135 205 36 54 94L-54 132Z" fill="url(#pc3Veil2)" opacity=".53"/>
  <path d="M-43 151C113 232 247 128 339 126C235 137 110 213-43 151M386 102C566 90 586 6 747 20C599 19 568 96 386 102" fill="#aefff6" opacity=".62"/>
  <path d="M16 142L37-38L37 149ZM50 148L62-58L59 152ZM87 154L115-53L91 154ZM124 147L139-44L143 144ZM483 87L516-67L494 83ZM507 76L542-36L510 75ZM543 58L559-44L551 55ZM572 42L604-56L576 42Z" fill="#a2ffe6" opacity=".10"/>
</g>
<g opacity=".61">
  <use href="#pc3Flash" transform="translate(156 49) scale(.46)"/>
  <use href="#pc3Flash" transform="translate(284 95) scale(.29)"/>
  <use href="#pc3Flash" transform="translate(445 37) scale(.35)"/>
  <use href="#pc3Flash" transform="translate(546 118) scale(.53)"/>
</g>
<g fill="#b9caff" opacity=".56">
  <path d="M0 257L96 174L162 237L222 206L259 236Q285 207 316 180Q327 171 338 184L401 246L506 196L665 145L705 227V418H0Z"/>
</g>
<use href="#pc3Peak" transform="translate(154 141) scale(1.23 1.31)"/>
<use href="#pc3Peak" transform="translate(384 222) scale(-.85 .79)"/>
<use href="#pc3Peak" transform="translate(534 168) scale(-1.04 1.15)"/>
<path d="M-9 226Q31 165 92 241Q132 286 201 266Q242 256 314 307Q391 340 493 274Q539 250 575 272Q649 224 710 250V912H-9Z" fill="url(#pc3Shore)"/>
<path d="M-8 223Q31 162 92 238Q132 283 201 263Q242 253 314 304Q224 263 192 278Q138 308 66 236Q34 201-8 245M433 301Q524 239 575 270Q649 222 710 248V271Q645 232 577 290Q541 261 433 301" fill="url(#pc3Snow)"/>
<use href="#pc3Gems" transform="translate(53 291) scale(.86 1.10)"/>
<use href="#pc3Gems" transform="translate(646 325) scale(-1.02 1.32)"/>
<g transform="translate(34 97)"><use class="pc3Glint" href="#pc3Flash"/></g>
<g transform="translate(660 98) scale(1.22)"><use class="pc3Glint" href="#pc3Flash" style="animation-delay:-2.6s"/></g>
<g transform="translate(592 212) scale(.54)"><use class="pc3Glint" href="#pc3Flash" style="animation-delay:-1.3s"/></g>
<path d="M-12 267Q50 240 120 304Q157 289 196 328Q293 303 350 322Q405 297 482 315Q560 319 593 288Q654 256 708 292V914H-12Z" fill="url(#pc3Shore)"/>
<path d="M-12 267Q50 240 120 304Q157 289 196 328Q293 303 350 322Q405 297 482 315Q560 319 593 288Q654 256 708 292V315Q653 284 608 306Q536 340 480 329Q431 314 364 338Q275 320 194 343Q150 310 115 326Q60 270-12 300Z" fill="url(#pc3Snow)"/>
<path d="M325 317C464 318 512 357 349 387C114 433 653 454 550 556C461 630 156 673 319 771Q474 820 705 841V910H133C-21 730 128 642 344 545C491 478 19 432 291 373Q470 343 325 317" fill="url(#pc3River)"/>
<path d="M335 319C466 322 498 355 349 386Q224 407 389 438Q254 409 374 385C517 353 454 324 335 319M291 373Q105 412 322 474Q49 408 291 373M217 612Q344 576 459 537Q422 565 217 612" fill="#90edff" opacity=".75"/>
<path d="M321 354L403 347L390 353ZM306 366L368 362L342 368ZM262 401L320 395L310 401ZM408 499L523 487L477 501ZM99 754L233 735L254 741Z" fill="#dafdff" opacity=".39"/>
<use href="#pc3Gems" transform="translate(94 436) rotate(-5) scale(.62)"/>
<use href="#pc3Gems" transform="translate(635 595) scale(-.84 .91)"/>
<path d="M0 395Q68 453 147 417Q256 478 135 598Q37 676 0 848ZM700 550Q549 568 458 705Q525 784 700 775Z" fill="url(#pc3Shore)"/>
<path d="M0 395Q68 453 147 417Q183 439 188 462Q155 430 140 440Q60 470 0 428M700 550Q549 568 458 705Q566 591 700 589" fill="url(#pc3Snow)"/>
<use class="pc3Flake" href="#pc3Flakes" stroke-width="4" opacity=".65"/>
<g transform="translate(700 -67) scale(-1 1)"><use class="pc3Flake" href="#pc3Flakes" stroke-width="7" opacity=".55" style="animation-duration:7.5s"/></g>
`}

// Vulcão Estelar · as faixas mais claras descem pelos canais de lava.
function vulcaoEstelar(){return `
<style>
@keyframes ve4Stream{to{stroke-dashoffset:-106}}
@keyframes ve4Ash{0%{transform:translate(0,0) scale(.52);opacity:0}24%{opacity:.34}65%{opacity:.19}100%{transform:translate(54px,-122px) scale(1.45);opacity:0}}
@keyframes ve4Sparks{0%{transform:translateY(22px);opacity:0}32%{opacity:.9}77%{opacity:.55}100%{transform:translate(12px,-65px);opacity:0}}
@keyframes ve4Glow{to{opacity:.48}}
.ve4Melt{animation:ve4Stream 4.9s linear infinite;stroke-dasharray:15 38 4 49}
.ve4Fume{animation:ve4Ash 8s ease-out infinite}
.ve4Rise{animation:ve4Sparks 5.6s ease-in infinite}
.ve4Shimmer{animation:ve4Glow 3.4s ease-in-out infinite alternate}
@media(prefers-reduced-motion:reduce){.ve4Melt,.ve4Fume,.ve4Rise,.ve4Shimmer{animation:none}.ve4Fume{opacity:0}}
</style>
<defs>
<linearGradient id="ve4Sky" x2="0" y2="1">
 <stop stop-color="#331550"/><stop offset=".12" stop-color="#762162"/><stop offset=".27" stop-color="#d04363"/><stop offset=".39" stop-color="#fa7c3d"/><stop offset=".6" stop-color="#bb315a"/><stop offset="1" stop-color="#321041"/>
</linearGradient>
<radialGradient id="ve4Heat">
 <stop stop-color="#ffdb63" stop-opacity=".91"/><stop offset=".43" stop-color="#ff8332" stop-opacity=".59"/><stop offset="1" stop-color="#ff5926" stop-opacity="0"/>
</radialGradient>
<radialGradient id="ve4Planet" cx=".28" cy=".86" r=".88">
 <stop stop-color="#ffb465"/><stop offset=".52" stop-color="#e95d68"/><stop offset=".82" stop-color="#b3386d"/><stop offset="1" stop-color="#662365"/>
</radialGradient>
<linearGradient id="ve4Rock" x1=".33" y1="0" x2=".49" y2="1">
 <stop stop-color="#ff9355"/><stop offset=".26" stop-color="#c83c50"/><stop offset=".64" stop-color="#82244f"/><stop offset="1" stop-color="#461348"/>
</linearGradient>
<linearGradient id="ve4Lava" x2=".15" y2="1">
 <stop stop-color="#ffe86d"/><stop offset=".29" stop-color="#ffb42a"/><stop offset=".72" stop-color="#ff7326"/><stop offset="1" stop-color="#ff5025"/>
</linearGradient>
<linearGradient id="ve4River" x2="0" y2="1">
 <stop stop-color="#ff9632"/><stop offset=".26" stop-color="#f64025"/><stop offset=".58" stop-color="#b42751"/><stop offset="1" stop-color="#4d1a51"/>
</linearGradient>
<linearGradient id="ve4Ridge" x2="0" y2="1">
 <stop stop-color="#a33354"/><stop offset=".4" stop-color="#5a1950"/><stop offset="1" stop-color="#281342"/>
</linearGradient>
<linearGradient id="ve4Smoke" x2=".23" y2="1">
 <stop stop-color="#d883a1"/><stop offset=".58" stop-color="#f8937b"/><stop offset="1" stop-color="#ffcb80"/>
</linearGradient>
<path id="ve4Puff" d="M-31 6Q-44-2-30-14Q-20-22-11-18Q-3-41 18-30Q29-26 29-12Q44-12 45 1Q43 13 22 12H-17Q-29 12-31 6Z" fill="url(#ve4Smoke)"/>
<path id="ve4Star" d="M0-11Q2-2 9 0Q2 2 0 11Q-2 2-9 0Q-2-2 0-11Z" fill="#ffeab0"/>
<g id="ve4Embers" fill="#ffcf68">
 <path d="M-12 2q-6-8 3-13q2 9-3 13M27-29q-2-9 5-12q1 8-5 12"/>
 <circle cx="5" cy="-24" r="2.7"/><circle cx="24" cy="12" r="2"/><circle cx="-23" cy="-17" r="1.8"/>
</g>
<g id="ve4Boulder">
 <path fill="url(#ve4Ridge)" d="M-52 10Q-42-39-13-42Q20-49 36-24L57 10Z"/>
 <path fill="#df4653" d="M-45-11Q-36-42-5-43Q23-46 36-24Q6-43-10-31L-24-26L-20-31Z"/>
 <path fill="#3c1242" d="M-47 8Q-7-3 16-26L46 1L51 9Z" opacity=".6"/>
</g>
</defs>
<g stroke-linecap="round" stroke-linejoin="round">
<path fill="url(#ve4Sky)" d="M0 0H700V900H0Z"/>
<ellipse fill="url(#ve4Heat)" cx="243" cy="327" rx="322" ry="158"/>
<g fill="#ffe7a9" opacity=".65">
 <circle cx="25" cy="56" r="2.3"/><circle cx="64" cy="35" r="1.9"/><circle cx="189" cy="77" r="2.7"/>
 <circle cx="254" cy="29" r="1.8"/><circle cx="340" cy="129" r="1.9"/><circle cx="452" cy="140" r="2.1"/>
 <circle cx="471" cy="37" r="2.5"/><circle cx="512" cy="66" r="1.7"/><circle cx="654" cy="89" r="2.7"/>
 <circle cx="662" cy="162" r="2"/><circle cx="258" cy="135" r="2"/><circle cx="311" cy="63" r="1.6"/>
 <circle cx="571" cy="19" r="1.4"/><circle cx="376" cy="32" r="1.8"/><circle cx="389" cy="179" r="1.4"/>
</g>
<g class="ve4Shimmer">
 <use href="#ve4Star" transform="translate(153 41) scale(.85)"/>
 <use href="#ve4Star" transform="translate(416 86) scale(.69)"/>
 <use href="#ve4Star" transform="translate(623 52) scale(.72)"/>
 <use href="#ve4Star" transform="translate(210 152) scale(.62)"/>
 <use href="#ve4Star" transform="translate(29 173) scale(.58)"/>
</g>
<g transform="translate(95 113) rotate(-19)">
 <circle r="87" fill="url(#ve4Heat)" opacity=".47"/>
 <ellipse rx="82" ry="14" fill="none" stroke="#fd9280" stroke-width="5"/>
 <circle r="47" fill="url(#ve4Planet)"/>
 <path d="M-47 0Q-18 20 18 7T43-17Q42-7 38-1Q15 26-47 9ZM-9-46Q-23-34-38-27Q-25-43-9-46" fill="#ffada3" opacity=".44"/>
 <path d="M-82 0C-82 18 82 18 82 0" fill="none" stroke="#ffba81" stroke-width="6"/>
 <path d="M-53 11Q-40 14-19 14" fill="none" stroke="#ffeb99" stroke-width="3"/>
 <circle cx="-8" cy="-22" r="7" fill="#862356" opacity=".38"/>
 <circle cx="7" cy="-28" r="3.5" fill="#862356" opacity=".38"/>
 <circle cx="-68" cy="-31" r="5" fill="#fb9782"/>
</g>
<g fill="#ffb28b" opacity=".3">
 <path d="M0 213V198Q12 185 39 191Q68 153 104 193Q120 185 141 203L196 211Z"/>
 <path d="M238 213Q258 210 280 200Q310 166 346 204Q364 201 377 214Z"/>
 <path d="M353 184Q385 178 412 181L449 186Z"/>
 <path d="M604 148Q618 139 633 140Q655 124 677 133Q684 114 700 114V151Z"/>
</g>
<path d="M0 270Q55 227 77 241Q122 201 153 237L186 270Q214 248 244 263Q267 245 285 264Q320 223 337 228Q354 229 368 249Q403 241 440 281Q639 230 700 187V388H0Z" fill="#e8736b" opacity=".86"/>
<path d="M0 263Q44 253 89 268Q120 255 156 273Q177 239 205 237Q229 238 258 285Q276 301 314 309Q350 269 379 280L434 301Q628 242 700 206V421H0Z" fill="#ca4962"/>
<path d="M181 249Q208 225 229 253L252 285Q236 278 222 260L217 266L202 246Z" fill="#ff955e"/>
<ellipse cx="551" cy="160" rx="188" ry="167" fill="url(#ve4Heat)"/>
<g transform="translate(544 125)" fill="url(#ve4Smoke)">
 <use href="#ve4Puff" transform="translate(21 -35) scale(.9)" opacity=".16"/>
 <use href="#ve4Puff" transform="translate(49 -66) scale(1.17)" opacity=".13"/>
 <use href="#ve4Puff" class="ve4Fume" opacity=".2"/>
 <use href="#ve4Puff" class="ve4Fume" style="animation-delay:-4s" opacity=".2"/>
</g>
<!-- Versantes e crateras -->
<path d="M244 381Q290 343 344 312Q417 270 455 212Q477 175 487 152Q494 139 544 138Q594 138 601 155Q616 206 651 244Q672 267 700 283V405Z" fill="url(#ve4Rock)"/>
<path d="M477 175Q453 240 381 294L399 275Q351 325 309 333Q414 272 455 212Z" fill="#ff8154" opacity=".69"/>
<path d="M523 194Q478 283 452 311L469 305L397 376L487 358L540 280L506 301Q539 247 542 212L564 274L563 315L611 364L628 359L588 272L569 184Z" fill="#69184b" opacity=".54"/>
<path d="M589 161Q611 227 640 256L626 250Q648 299 700 326V283Q622 231 601 155Z" fill="#72214f" opacity=".64"/>
<path d="M560 220L569 274L565 296L552 264L544 279L549 234Z" fill="#e74b3f" opacity=".6"/>
<path d="M490 149Q474 179 459 206Q472 204 486 186Q496 177 494 194Q494 206 486 220C474 244 451 246 432 266Q413 296 390 305L344 352L391 349Q403 321 424 315C456 299 447 283 471 269C490 259 508 252 512 225C519 206 524 203 530 203Q539 203 539 186Q541 165 553 178Q567 191 572 214C574 230 588 232 589 248Q590 266 600 278Q616 299 613 276Q604 254 605 240Q607 226 591 208Q584 191 590 186Q594 183 604 202Q616 218 611 196L598 151Z" fill="url(#ve4Lava)" stroke="#f2522c" stroke-width="3"/>
<g fill="none" stroke="#ffe16a" class="ve4Melt" stroke-width="6">
 <path d="M508 167C508 183 512 199 497 226S461 246 444 274Q438 293 403 308L370 342"/>
 <path d="M570 171Q576 214 594 228Q600 243 599 256L605 272" stroke-width="4"/>
</g>
<ellipse cx="544" cy="151" rx="59" ry="17" fill="#ff9430"/>
<ellipse cx="544" cy="150" rx="51" ry="12" fill="#fff38b"/>
<ellipse cx="545" cy="151" rx="39" ry="7" fill="#ffac21"/>
<ellipse cx="543" cy="151" rx="91" ry="60" fill="url(#ve4Heat)" class="ve4Shimmer"/>
<path d="M519 147Q514 134 510 130C503 117 524 115 519 147ZM543 134Q527 108 539 98C556 85 557 117 543 134ZM564 143Q565 117 576 123C586 132 572 137 564 143" fill="url(#ve4Lava)"/>
<use href="#ve4Embers" transform="translate(521 104)" opacity=".75"/>
<g class="ve4Rise"><use href="#ve4Embers" x="557" y="107"/><use href="#ve4Embers" x="74" y="295"/></g>
<g class="ve4Rise" style="animation-delay:-2.8s"><use href="#ve4Embers" x="457" y="232"/><use href="#ve4Embers" x="627" y="224"/></g>
<!-- Vale incandescente -->
<path d="M0 253Q71 208 127 276Q180 335 206 316Q231 306 247 313Q286 359 376 379H0Z" fill="url(#ve4Rock)"/>
<path d="M0 259Q54 223 105 261Q129 284 146 304Q96 275 73 265L70 278L35 252Z" fill="#912452" opacity=".7"/>
<path d="M0 313Q107 260 180 344Q269 386 353 337L422 323Q475 290 534 307Q617 302 700 343V582H0Z" fill="url(#ve4Ridge)"/>
<path d="M0 364Q91 352 175 368Q283 382 346 340L404 311Q438 320 386 345Q307 374 398 390Q539 413 700 381V900H0Z" fill="url(#ve4River)"/>
<path d="M0 381Q104 348 200 390Q298 391 342 360Q339 389 386 399Q280 393 212 409Q131 380 0 395ZM419 406Q530 431 700 397V413Q569 434 419 406Z" fill="#ffab37" opacity=".78"/>
<use href="#ve4Boulder" transform="translate(487 406) scale(.87)"/>
<use href="#ve4Boulder" transform="translate(418 389) scale(.42)"/>
<use href="#ve4Boulder" transform="translate(122 363) scale(.62)"/>
<path d="M0 414Q116 401 217 442Q306 478 463 430Q607 387 700 416V642Q646 550 523 556Q362 533 441 507Q461 493 377 499Q148 571 0 531Z" fill="url(#ve4Ridge)"/>
<path d="M0 416Q86 394 202 435Q311 476 464 426Q617 381 700 413V424Q625 395 498 431Q352 479 249 459Q136 410 0 428Z" fill="#ff693f"/>
<use href="#ve4Boulder" transform="translate(119 567) scale(1.43)"/>
<use href="#ve4Boulder" transform="translate(537 556) scale(.73)"/>
<path d="M0 472Q97 537 150 551Q218 572 290 632Q451 676 617 574Q671 561 700 521V900H0Z" fill="url(#ve4Ridge)"/>
<path d="M0 624L61 579Q135 558 210 667Q347 710 412 686Q542 706 700 614V900H0Z" fill="#301441"/>
<path d="M0 753Q65 695 152 724Q279 827 453 737Q544 688 573 705Q652 706 700 662V900H0Z" fill="#210f37"/>
<g stroke-width="4" fill="none" opacity=".65">
 <path stroke="#ffc754" d="M58 378Q109 362 175 377M203 381H223M279 371Q321 367 349 348M532 417Q602 422 677 405"/>
 <path stroke="#f87636" d="M406 516Q359 543 532 564M478 592Q518 585 544 582M151 551L188 565M356 614Q373 622 398 621"/>
 <path stroke="#89204e" d="M228 571Q275 610 294 607M636 582Q656 577 700 544M0 492L21 507M539 642Q588 630 603 613"/>
</g>
<path fill="#59204c" d="M0 625Q66 535 164 623L189 650L156 638Q84 571 0 654M539 674Q630 657 700 612V656Q650 649 618 674L630 658Z"/>
</g>`}

// Mar de Neon • as correntes de água e os peixes se movem em planos distintos.
function marNeon(){return `
<style>
.mn5Light{animation:mn5Glimmer 10s ease-in-out infinite alternate}
.mn5Surface{animation:mn5Tide 8s ease-in-out infinite alternate}
.mn5School{animation:mn5Drift 32s linear -9s infinite}
.mn5Gold{animation:mn5Swim 26s linear -6s infinite}
.mn5Fin{animation:mn5Flap 1.15s ease-in-out infinite alternate}
.mn5Weeds{animation:mn5Wave 5s ease-in-out infinite alternate}
.mn5Air{animation:mn5Rise 15s linear -6s infinite}
@keyframes mn5Glimmer{from{opacity:.52;transform:translateX(-18px)}to{opacity:.92;transform:translateX(20px)}}
@keyframes mn5Tide{to{transform:translate(-64px,5px)}}
@keyframes mn5Wave{from{transform:skewX(-2deg)}to{transform:skewX(3deg)}}
@keyframes mn5Drift{0%{transform:translateX(288px)}26%{transform:translate(36px,-19px)}51%{transform:translate(-204px,8px)}78%{transform:translate(-464px,-11px)}100%{transform:translate(-676px,3px)}}
@keyframes mn5Swim{0%{transform:translateX(-199px)}26%{transform:translate(68px,16px)}52%{transform:translate(333px,-23px)}78%{transform:translate(599px,7px)}100%{transform:translate(823px,-6px)}}
@keyframes mn5Flap{0%,50%,100%{transform:scaleX(.68) rotate(-6deg)}25%,75%{transform:scaleX(1) rotate(5deg)}}
@keyframes mn5Rise{0%{opacity:0;transform:translate(0,312px)}13%{opacity:.88;transform:translate(6px,236px)}35%{transform:translate(-9px,108px)}60%{transform:translate(9px,-37px)}80%{opacity:.75;transform:translate(-7px,-154px)}100%{opacity:0;transform:translate(4px,-271px)}}
@media(prefers-reduced-motion:reduce){.mn5Air,.mn5Fin,.mn5Weeds,.mn5Gold,.mn5School,.mn5Surface,.mn5Light{animation:none}}
</style>
<defs>
 <linearGradient id="mn5Sea" x2="0" y2="1">
  <stop stop-color="#19d9e9"/><stop offset=".12" stop-color="#0891cf"/><stop offset=".42" stop-color="#2557b8"/><stop offset=".74" stop-color="#302989"/><stop offset="1" stop-color="#130d49"/>
 </linearGradient>
 <radialGradient id="mn5Pool" cx=".2" cy="0" r=".82">
  <stop stop-color="#bcfff6" stop-opacity=".72"/><stop offset=".51" stop-color="#00dcf0" stop-opacity=".12"/><stop offset="1" stop-color="#141075" stop-opacity=".28"/>
 </radialGradient>
 <linearGradient id="mn5Ray" x2="0" y2="1">
  <stop stop-color="#c4ffff" stop-opacity=".43"/><stop offset="1" stop-color="#6efeff" stop-opacity="0"/>
 </linearGradient>
 <linearGradient id="mn5Shelf" x2=".06" y2="1">
  <stop stop-color="#4484d5"/><stop offset=".25" stop-color="#3246ab"/><stop offset=".68" stop-color="#2c227f"/><stop offset="1" stop-color="#17104e"/>
 </linearGradient>
 <linearGradient id="mn5Coral" x2=".15" y2="1">
  <stop stop-color="#ffc0ac"/><stop offset=".36" stop-color="#fc70bc"/><stop offset=".8" stop-color="#b73cc6"/><stop offset="1" stop-color="#8133b1"/>
 </linearGradient>
 <linearGradient id="mn5Kelp" x2=".2" y2="1">
  <stop stop-color="#98ffdc"/><stop offset=".3" stop-color="#15dfca"/><stop offset=".62" stop-color="#1198c6"/><stop offset="1" stop-color="#3243a2"/>
 </linearGradient>
 <radialGradient id="mn5Glass" cx=".42" cy=".31" r=".7">
  <stop stop-color="#c9ffff" stop-opacity=".25"/><stop offset=".60" stop-color="#34daf7" stop-opacity=".05"/><stop offset="1" stop-color="#9dfff2" stop-opacity=".57"/>
 </radialGradient>
 <linearGradient id="mn5Mango" x2="0" y2="1">
  <stop stop-color="#fff3b6"/><stop offset=".44" stop-color="#ffb65b"/><stop offset="1" stop-color="#f85b91"/>
 </linearGradient>
 <g id="mn5Bubble">
  <circle r="13" fill="url(#mn5Glass)" stroke="#97fff4" stroke-width="1.7"/>
  <path d="M-9-3Q-7-8-2-9" fill="none" stroke="#f1ffff" stroke-width="3.3"/><circle cx="4" cy="-8" r="1.6" fill="#fff"/>
 </g>
 <g id="mn5Chain">
  <use href="#mn5Bubble"/><use href="#mn5Bubble" transform="translate(17 -30) scale(.52)"/>
  <use href="#mn5Bubble" transform="translate(12 -52) scale(.26)"/><use href="#mn5Bubble" transform="translate(-9 27) scale(.36)"/>
 </g>
 <g id="mn5Fish">
  <path fill="currentColor" d="M-15-5Q-10-21-22-25C-28-30 1-34 8-17L8-10M-18 8Q-9 27 3 22L8 11"/>
  <path fill="inherit" d="M-26-3C-9-31 23-27 33-4Q36 1 31 7C19 24-13 24-26 4Z"/>
  <path fill="#fffaec" opacity=".84" stroke="none" d="M6-20Q-5-1 7 18L14 16Q4 0 15-16ZM-14-13Q-20 0-13 13L-7 16Q-14 0-6-18Z"/>
  <path fill="currentColor" stroke="none" d="M0 2Q-12-2-14 6Q-6 14 0 2"/>
  <circle cx="20" cy="-4" r="5.3" fill="#15295f" stroke="#fff2dd" stroke-width="2"/>
  <circle cx="21" cy="-6" r="1.55" fill="#fff" stroke="none"/>
 </g>
 <path id="mn5Tail" d="M0-3Q-28-30-22-11Q-17 0-23 13Q-24 23 0 3Z"/>
 <path id="mn5Minnow" d="M-11 1Q0-10 12 0Q2 9-11 1L-20 8Q-16 0-20-7Z"/>
 <g id="mn5Leaf">
  <path d="M0 1C-31-36 1-91-14-126C-21-148-5-131 3-116C27-71-9-48 11-3Z" fill="url(#mn5Kelp)"/>
  <path d="M-8-118Q6-92-4-61Q-1-101-8-118" fill="#d2fff0" opacity=".6"/>
 </g>
 <g id="mn5Leaves">
  <use href="#mn5Leaf" transform="rotate(-27) scale(1.2 .82)"/>
  <use href="#mn5Leaf" transform="rotate(27) scale(1 .79)"/>
  <use href="#mn5Leaf"/><use href="#mn5Leaf" transform="rotate(48) scale(.9 .53)"/>
 </g>
 <path id="mn5Stem" fill="none" d="M0 6Q-12-33 3-71Q11-91 4-120M-4-33Q-39-37-30-74M-31-51Q-52-49-56-72M6-81Q32-77 38-104M28-85Q47-79 53-93M7-102Q-15-98-18-120M-4-48Q21-45 25-62"/>
 <g id="mn5Fan">
  <use href="#mn5Stem" stroke="#37287a" stroke-width="21" opacity=".49"/>
  <use href="#mn5Stem" stroke="url(#mn5Coral)" stroke-width="16"/>
  <path d="M-21-121l2 6M-35-74l-1 6M-59-73l3 5M0-121l1 6M33-104l-2 6M51-96l-6 5M20-62l-2 4" fill="none" stroke="#ffdeca" opacity=".78" stroke-width="4"/>
 </g>
</defs>
<g stroke-linejoin="round" stroke-linecap="round">
<path fill="url(#mn5Sea)" d="M0 0H700V900H0Z"/>
<path fill="url(#mn5Pool)" d="M0 0H700V900H0Z"/>
<g class="mn5Light" fill="url(#mn5Ray)">
 <path d="M79 0H133L22 473H-122ZM162 0H188L165 396H108ZM216 0H298L438 509H243ZM533 0H570L337 441H263ZM648 0H706L580 477H411Z"/>
</g>
<g class="mn5Surface">
 <path d="M-12 48Q31 15 87 31T179 22Q222 7 297 28T427 26Q463 8 542 32T686 33Q736 15 790 40V-4H-12Z" fill="#95fff3" opacity=".47"/>
 <path d="M-14 51Q32 15 87 31T179 22Q222 7 297 28T427 26Q463 8 542 32T686 33Q736 15 790 40" fill="none" stroke="#ccfff7" stroke-width="5" opacity=".66"/>
 <path d="M16 67Q47 39 97 57T199 55Q153 83 91 63Q49 51 16 67M340 59Q382 59 420 47T532 53Q488 44 435 53T340 59M590 66Q667 74 733 47Q675 83 590 66" fill="#b8fff7" opacity=".58"/>
</g>
<g fill="#17458f" opacity=".45">
 <use href="#mn5Minnow" transform="translate(84 113) scale(.72)"/><use href="#mn5Minnow" x="120" y="101"/>
 <use href="#mn5Minnow" transform="translate(154 119) scale(.86)"/><use href="#mn5Minnow" x="103" y="129"/>
 <use href="#mn5Minnow" transform="translate(348 345) scale(-1.1 1.1)"/><use href="#mn5Minnow" transform="translate(390 319) scale(-.78 .78)"/>
 <use href="#mn5Minnow" transform="translate(395 359) scale(-1 1)"/>
</g>
<path d="M-24 209Q65 192 106 260Q165 220 201 309Q268 288 273 373Q351 360 402 460Q449 407 526 400Q496 280 573 257Q609 193 714 210V910H-24Z" fill="#173787" opacity=".34"/>
<g fill="#313e9c" opacity=".5">
 <use href="#mn5Stem" transform="translate(146 345) scale(.66)" stroke="#204390" stroke-width="15"/>
 <use href="#mn5Stem" transform="translate(569 390) scale(-.95 .95)" stroke="#173786" stroke-width="16"/>
</g>
<g class="mn5School" opacity=".84" color="#0063aa" fill="#6de2ee" stroke="#235188" stroke-width="3.3">
 <g transform="translate(559 157) scale(-.82 .82)"><g transform="translate(-25)"><g class="mn5Fin"><use href="#mn5Tail"/></g></g><use href="#mn5Fish"/></g>
 <g transform="translate(615 122) scale(-.57 .57)"><g transform="translate(-25)"><g class="mn5Fin"><use href="#mn5Tail"/></g></g><use href="#mn5Fish"/></g>
 <g transform="translate(636 173) scale(-.51 .51)"><g transform="translate(-25)"><g class="mn5Fin"><use href="#mn5Tail"/></g></g><use href="#mn5Fish"/></g>
</g>
<g class="mn5Gold" color="#ea618d" fill="url(#mn5Mango)" stroke="#493d84" stroke-width="3.8">
 <g transform="translate(137 235) rotate(-7)"><g transform="translate(-25)"><g class="mn5Fin"><use href="#mn5Tail"/></g></g><use href="#mn5Fish"/></g>
 <g transform="translate(76 192) scale(.68)"><g transform="translate(-25)"><g class="mn5Fin"><use href="#mn5Tail"/></g></g><use href="#mn5Fish"/></g>
</g>
<g transform="translate(29 359) rotate(11)"><g class="mn5Weeds"><use href="#mn5Leaves" transform="scale(1.23 1.5)"/></g></g>
<use href="#mn5Fan" transform="translate(71 380) rotate(14) scale(.86)"/>
<use href="#mn5Fan" transform="translate(676 367) rotate(-12) scale(-1.1 1.27)"/>
<g transform="translate(623 390) rotate(-17)"><g class="mn5Weeds"><use href="#mn5Leaves" transform="scale(-1 1)"/></g></g>
<path fill="url(#mn5Shelf)" stroke="#288fcb" stroke-width="7" d="M-15 323Q24 313 50 341Q106 320 134 384Q205 374 201 431Q256 427 292 506Q346 606 451 519Q469 459 517 464Q519 403 587 409Q610 343 648 360Q674 327 718 337V924H-15Z"/>
<path fill="#20196c" opacity=".65" d="M-16 378Q27 344 93 393Q134 386 147 439T215 490Q280 593 337 656Q361 626 406 622Q431 562 490 574Q535 509 560 505Q568 439 612 444Q644 383 720 384V910H-16Z"/>
<g opacity=".87">
 <use href="#mn5Leaves" transform="translate(75 706) rotate(27) scale(1.4)"/>
 <use href="#mn5Fan" transform="translate(165 771) rotate(-17) scale(1.33)"/>
 <use href="#mn5Leaves" transform="translate(542 805) rotate(-30) scale(1.45 1.6)"/>
 <use href="#mn5Fan" transform="translate(633 706) rotate(-3) scale(1.35)"/>
</g>
<path d="M-10 619Q23 625 70 672Q140 637 152 729Q224 702 274 774Q319 757 386 798Q452 771 495 780Q545 689 584 739Q606 634 710 660V910H-10Z" fill="url(#mn5Shelf)" stroke="#3e5ac2" stroke-width="7"/>
<path d="M-18 713Q62 663 124 765Q193 747 227 814Q265 779 302 834Q395 874 498 813Q563 785 583 794Q602 725 712 719V910H-18Z" fill="#161353"/>
<g opacity=".72">
 <use href="#mn5Leaves" transform="translate(70 906) rotate(22)"/>
 <use href="#mn5Leaves" transform="translate(680 941) rotate(-22) scale(-1.6 1.7)"/>
 <use href="#mn5Fan" transform="translate(522 905) scale(-.8 .65)"/>
</g>
<g transform="translate(105 225)"><g class="mn5Air"><use href="#mn5Chain"/></g></g>
<g transform="translate(568 223) scale(.84)"><g class="mn5Air" style="animation-delay:-11s"><use href="#mn5Chain"/></g></g>
<g transform="translate(483 308) scale(.53)"><g class="mn5Air" style="animation-delay:-4s"><use href="#mn5Chain"/></g></g>
<g transform="translate(214 548) scale(.73)"><g class="mn5Air" style="animation-delay:-8s"><use href="#mn5Chain"/></g></g>
</g>`}

// Brilho do poente, luas em órbita e um palácio entre as nuvens.
function coroaSolar(){
  const stars=Array.from({length:81},(_,i)=>{
    const x=(83*i+17*i*i+37)%699,y=(67*i+11*i*i+23)%283;
    return `<circle cx="${x}" cy="${y}" r="${.9+i%4*.41}"/>`;
  }).join('');
  const rays=Array.from({length:12},(_,i)=>`<use href="#cs6ray" transform="rotate(${i*30})"/>`).join('');
  return `
<style>
.cs6sun{transform-origin:0 0;animation:cs6turn 110s linear infinite}
.cs6small{animation:cs6orbit 54s ease-in-out infinite alternate}
.cs6planet{animation:cs6orbit 47s -21s ease-in-out infinite alternate-reverse}
.cs6tw{animation:cs6pulse 4.4s ease-in-out infinite alternate}
.cs6tw2{animation:cs6pulse 3.8s -3.3s ease-in-out infinite alternate}
.cs6meteor{opacity:0;animation:cs6shoot 16s -9s linear infinite}
.cs6bank{animation:cs6wind 23s -6s ease-in-out infinite alternate}
@keyframes cs6turn{to{transform:rotate(360deg)}}
@keyframes cs6orbit{0%{transform:translate(-16px,10px) rotate(-7deg)}50%{transform:translate(4px,-7px) rotate(1deg)}100%{transform:translate(29px,-15px) rotate(6deg)}}
@keyframes cs6pulse{from{opacity:.34}to{opacity:.94}}
@keyframes cs6wind{from{transform:translateX(-18px)}to{transform:translateX(15px)}}
@keyframes cs6shoot{0%,77%{opacity:0;transform:translate(560px,-17px)}79%{opacity:.9}84%,100%{opacity:0;transform:translate(232px,134px)}}
</style>
<defs>
 <linearGradient id="cs6sky" x2="0" y2="1">
  <stop stop-color="#301365"/><stop offset=".13" stop-color="#742379"/>
  <stop offset=".25" stop-color="#c0437d"/><stop offset=".4" stop-color="#ff916a"/>
  <stop offset=".51" stop-color="#ffb865"/><stop offset=".75" stop-color="#702064"/><stop offset="1" stop-color="#251354"/>
 </linearGradient>
 <radialGradient id="cs6halo">
  <stop stop-color="#fff79f"/><stop offset=".32" stop-color="#ffbc45" stop-opacity=".94"/><stop offset=".56" stop-color="#ff9235" stop-opacity=".48"/><stop offset="1" stop-color="#f24960" stop-opacity="0"/>
 </radialGradient>
 <radialGradient id="cs6disc" cx=".45" cy=".6" r=".65">
  <stop stop-color="#ff9630"/><stop offset=".68" stop-color="#ffd341"/><stop offset=".89" stop-color="#fff37c"/><stop offset=".98" stop-color="#fffcc8"/>
 </radialGradient>
 <radialGradient id="cs6world" cx=".28" cy=".24" r=".85">
  <stop stop-color="#522390"/><stop offset=".43" stop-color="#833ca9"/><stop offset=".77" stop-color="#c064c3"/>
  <stop offset=".91" stop-color="#ff929c"/><stop offset="1" stop-color="#ffe98b"/>
 </radialGradient>
 <linearGradient id="cs6ring" x1=".2" y1=".1" x2=".75" y2="1">
  <stop stop-color="#9888ff"/><stop offset=".5" stop-color="#ffd4c5"/><stop offset="1" stop-color="#ffdf67"/>
 </linearGradient>
 <linearGradient id="cs6cloud" x1=".51" y1="0" x2=".48" y2="1">
  <stop stop-color="#fff095"/><stop offset=".12" stop-color="#ffb46e"/><stop offset=".44" stop-color="#fa6c84"/>
  <stop offset="1" stop-color="#9f2a73"/>
 </linearGradient>
 <linearGradient id="cs6near" x2="0" y2="1">
  <stop stop-color="#ff9566"/><stop offset=".16" stop-color="#c24482"/><stop offset=".45" stop-color="#812970"/><stop offset="1" stop-color="#441957"/>
 </linearGradient>
 <linearGradient id="cs6front" x2=".15" y2="1">
  <stop stop-color="#912c6c"/><stop offset=".55" stop-color="#501e69"/><stop offset="1" stop-color="#240f46"/>
 </linearGradient>
 <linearGradient id="cs6trail">
  <stop stop-color="#fff8a7"/><stop offset="1" stop-color="#ffbc8d" stop-opacity="0"/>
 </linearGradient>
 <path id="cs6shine" d="M0-11Q1-1 8 0Q1 1 0 11Q-1 1-8 0Q-1-1 0-11Z" fill="#fff1bf"/>
 <path id="cs6ray" d="M-15-80 Q-7-95 -3-130 Q-1-141 2-132 Q9-95 15-80 M16-81 Q24-93 27-111 Q29-97 32-79" fill="#ffe46b"/>
 <g id="cs6saturn">
  <g stroke="url(#cs6ring)" fill="none">
   <ellipse rx="98" ry="22" stroke-width="9"/><ellipse rx="113" ry="29" stroke-width="2"/>
  </g>
  <circle r="59" fill="url(#cs6world)" stroke="#ffaac4" stroke-width="1.5"/>
  <path d="M-56-17Q-25 2 57-11L57 5Q-6 19-58-3Z M-52-28Q-8-12 49-25Q-16-6-54-23Z M-45-37Q-15-28 25-37Q-19-25-45-37Z" fill="#e5a7ff" opacity=".38"/>
  <path d="M-56 10Q-20 33 55 19L48 29Q-19 45-56 10" fill="#602391" opacity=".59"/>
  <path d="M-32 44Q28 62 57-2Q52 32 27 45Q-4 60-32 44" fill="#ffbb9e" opacity=".63"/>
  <path d="M-98 0A98 22 0 0 0 98 0" stroke="url(#cs6ring)" stroke-width="9" fill="none"/>
  <path d="M-113 0A113 29 0 0 0 113 0" stroke="#ffdc9e" stroke-width="2.3" fill="none"/>
  <path d="M-73 13Q-28 24 62 17" fill="none" stroke="#fff9dc" stroke-width="3" opacity=".77"/>
  <circle cx="89" cy="18" r="3.8" fill="#fffac9"/>
 </g>
 <g id="cs6moon">
  <circle r="24" fill="url(#cs6world)"/>
  <path d="M-16 18C-1 23 23 4 20-12A24 24 0 0 1-16 18" fill="#ffdea3"/>
  <g fill="#673079" opacity=".6"><circle r="5" cx="-9" cy="-6"/><circle r="3" cx="-1" cy="10"/><circle r="2" cx="7" cy="-10"/></g>
 </g>
 <g id="cs6billow">
  <path d="M-143 22Q-149-6-112-7Q-102-43-65-36C-59-60-40-85-8-78Q24-76 32-43Q65-54 78-17Q112-21 119 2Q155 4 146 24Q141 35 99 30Q82 57 41 41Q19 65-26 48Q-63 58-82 35Q-136 49-143 22Z" fill="url(#cs6cloud)"/>
  <path d="M-121-3Q-101-8-97-18Q-91-31-62-29 Q-51-75-13-73 M8-68Q25-57 29-37Q51-45 65-29 M83-13Q107-11 113 1" fill="none" stroke="#fff5b9" stroke-width="5" stroke-linecap="round" opacity=".68"/>
  <path d="M-128 26Q-96 31-87 9Q-65 31-42 16Q-13 35 7 20Q39 38 64 11Q78 29 105 20Q87 47 48 29Q29 54-23 38Q-58 48-82 26Q-110 37-128 26" fill="#ae3371" opacity=".31"/>
 </g>
 <g id="cs6spire">
  <path d="M-14 23L-12-33H12L14 23Z" fill="#ae3872"/>
  <path d="M-14-31C-26-44-4-55 0-65C5-53 24-44 15-31Z" fill="url(#cs6cloud)"/>
  <path d="M0-60V-73M-17-30H17" stroke="#ffe491" stroke-width="3.4"/>
  <path d="M-5-3V-13Q-4-20 0-20Q5-18 5-13V-3Z" fill="#ffdf91"/>
 </g>
</defs>
<rect width="700" height="900" fill="url(#cs6sky)"/>
<circle cx="534" cy="194" r="295" fill="url(#cs6halo)" opacity=".85"/>
<g fill="#ffd8b8" opacity=".71">${stars}</g>
<g class="cs6tw"><use href="#cs6shine" x="229" y="57"/><use href="#cs6shine" x="36" y="172"/><use href="#cs6shine" x="651" y="88"/><use href="#cs6shine" x="316" y="185"/></g>
<g class="cs6tw2"><use href="#cs6shine" x="82" y="46"/><use href="#cs6shine" x="209" y="172"/><use href="#cs6shine" x="413" y="58"/><use href="#cs6shine" x="377" y="239"/></g>
<g class="cs6meteor"><path d="M0-3L126-63L0 3Z" fill="url(#cs6trail)"/><use href="#cs6shine"/></g>
<g transform="translate(531 192)">
 <g opacity=".38"><g class="cs6sun">${rays}</g></g>
 <circle r="98" stroke="#ffe46f" stroke-width="2" opacity=".56" fill="none"/>
 <circle r="89" fill="url(#cs6disc)" stroke="#fffdac" stroke-width="6"/>
 <path d="M-85-6Q-60-68 0-75Q67-72 85-7Q65-85 0-86Q-75-83-85-6" fill="#ffffd6" opacity=".81"/>
 <path d="M-73 34Q-34 23-8 38T66 35Q36 60-9 45Q-41 33-73 34 M-61 51Q-43 42-14 54T38 57Q0 78-21 60Q-41 48-61 51" fill="#f75540" opacity=".23"/>
</g>
<g transform="translate(129 123)"><g class="cs6planet">
 <use href="#cs6saturn" transform="rotate(-22)"/>
 <use href="#cs6moon" transform="translate(92 64) scale(.52)"/>
</g></g>
<g transform="translate(292 222)">
 <g class="cs6small"><use href="#cs6moon" transform="rotate(-31) scale(.87)"/><use href="#cs6moon" transform="translate(42 -26) scale(.27)"/></g>
</g>
<path d="M0 222Q49 201 89 254Q92 234 118 243Q141 211 169 239Q197 231 210 263Q286 248 318 309Q357 290 381 306Q419 272 447 277Q485 251 527 267Q554 241 573 253Q625 176 700 232V498H0Z" fill="#ffc46a" opacity=".41"/>
<g opacity=".65">
 <use href="#cs6billow" transform="translate(380 313) scale(.8 .45)"/>
 <use href="#cs6billow" transform="translate(590 270) scale(.93 .28)"/>
 <use href="#cs6billow" transform="translate(52 214) scale(.68 .2)"/>
</g>
<g transform="translate(143 321)" opacity=".85">
 <use href="#cs6spire" transform="translate(-52 5) scale(.71 .79)"/>
 <use href="#cs6spire" transform="translate(55 8) scale(.68 .86)"/>
 <use href="#cs6spire" transform="translate(-31 -7) scale(.94 1.1)"/>
 <use href="#cs6spire" transform="translate(27 -3) scale(.9 1.06)"/>
 <use href="#cs6spire" transform="scale(1.35 1.53)"/>
 <use href="#cs6shine" y="-113"/>
</g>
<path d="M0 299Q77 244 120 326Q136 310 155 329Q205 299 249 348Q338 323 363 365Q416 307 466 341Q518 260 569 303Q626 216 700 277V566H0Z" fill="url(#cs6cloud)"/>
<g class="cs6bank">
 <use href="#cs6billow" transform="translate(15 302) scale(.96 1.04)"/>
 <use href="#cs6billow" transform="translate(148 353) scale(.83 .55)"/>
 <use href="#cs6billow" transform="translate(673 268) scale(.97 .86)"/>
 <use href="#cs6billow" transform="translate(526 315) scale(.76 .52)"/>
 <use href="#cs6billow" transform="translate(355 355) scale(.56 .32)"/>
</g>
<path d="M0 367Q69 311 120 386Q210 360 245 415Q301 392 366 454Q404 380 492 407Q508 353 576 371Q612 310 700 344V750H0Z" fill="url(#cs6near)"/>
<use href="#cs6billow" transform="translate(54 445) scale(1.12 .9)" opacity=".61"/>
<use href="#cs6billow" transform="translate(631 471) scale(1.21 .99)" opacity=".65"/>
<path d="M0 438Q57 406 111 481Q168 457 193 529Q255 480 332 592Q432 516 470 549Q500 496 552 512Q618 402 700 453V900H0Z" fill="url(#cs6front)"/>
<path d="M0 580Q71 542 130 667Q197 616 266 707Q384 652 443 706Q505 601 584 636Q599 549 700 569V900H0Z" fill="#3f185b" opacity=".7"/>
<path d="M0 738Q59 682 111 770Q204 738 238 805Q459 766 519 823Q540 735 626 760Q657 696 700 699V900H0Z" fill="#241246"/>
`;
}


  const scenes=[orbitaDoce,bosqueLunar,poloCristal,vulcaoEstelar,marNeon,coroaSolar];
  function paint(host,world,cols){
    const key=String(world||1);
    if(host.dataset.view!==key){
      host.innerHTML='<svg viewBox="0 0 700 900" preserveAspectRatio="none" focusable="false" stroke-linejoin="round" stroke-linecap="round">'+scenes[Number(key)-1]()+'</svg>';
      host.dataset.view=key;
    }
    // A faixa escura acompanha a pilha de peças. Uma coluna isolada
    // pode subir até o limite sem apagar o céu das outras seis.
    const heights=cols.map(c=>c.length).sort((a,b)=>a-b);
    const top=Math.max(0,9-(heights[4]+heights[5])/2);
    const horizon=((top-1.4)*100/9).toFixed(2)+'%';
    if(host.style.getPropertyValue('--linha')!==horizon)host.style.setProperty('--linha',horizon);
  }
  return {paint};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Cenarios;
