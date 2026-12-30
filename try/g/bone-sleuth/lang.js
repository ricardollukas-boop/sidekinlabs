'use strict';
// Faro Fino · idiomas. Português, inglês e espanhol, escolhidos no Menu.
// Sem escolha, segue o celular: português, espanhol ou, em qualquer outro caso, inglês.
// tx(pt,en,es) devolve o texto do idioma atual. {0}, {1}... recebem os valores seguintes.
const LANGS={pt:'Português',en:'English',es:'Español'};
const LANG=(()=>{
 let own=null;try{own=localStorage.getItem('sk_lang')}catch(e){}
 if(own&&Object.hasOwn(LANGS,own))return own;
 if(typeof navigator==='undefined')return 'pt';
 const nav=navigator.languages?.[0]||navigator.language||'en';
 return /^pt/i.test(nav)?'pt':/^es/i.test(nav)?'es':'en'
})();
const LOCALE={pt:'pt-BR',en:'en-US',es:'es'}[LANG];
const tx=(pt,en,es,...v)=>{
 const s=LANG==='en'?en:LANG==='es'?es:pt;
 return v.length?s.replace(/\{(\d)\}/g,(_,n)=>v[+n]):s
};
const GAME_NAME=tx('Faro Fino','Bone Sleuth','Buen Olfato');
if(typeof window!=='undefined')window.SK_LANG=LANG;
function setLanguage(code){
 if(!Object.hasOwn(LANGS,code))return;
 try{localStorage.setItem('sk_lang',code)}catch(e){}
 if(code!==LANG)location.replace(location.pathname+'?lang='+code)
}
if(typeof navigator!=='undefined'&&document.documentElement){
 document.documentElement.lang=LOCALE;document.title=GAME_NAME+' · Sidekin Labs';
 const label=(sel,text)=>document.querySelector(sel)?.setAttribute('aria-label',text);
 label('h1',GAME_NAME);label('#sound',tx('Som','Sound','Sonido'));label('#help','Menu');
 label('#activities',tx('Atividades','Activities','Actividades'));
 label('#wood',tx('Quintal','Backyard','Patio'));
 label('#phase',tx('Escolher fase','Choose level','Elegir nivel'));
 label('#hearts',tx('Bônus de corações','Heart bonus','Bono de corazones'));
 label('#coach',tx('Guia da fase','Level guide','Guía del nivel'));
 label('#undo',tx('Desfazer','Undo','Deshacer'));
 document.querySelector('#undo')?.setAttribute('title',tx('Desfazer','Undo','Deshacer'));
 label('#place',tx('Osso','Bone','Hueso'));label('#mark',tx('Riscar','Mark','Tachar'));label('#hint',tx('Dica','Hint','Ayuda'));
 label('#mypark',tx('Meu parque','My park','Mi parque'));
 document.querySelector('#coachOff').textContent=tx('Ocultar guia','Hide guide','Ocultar guía')
}
