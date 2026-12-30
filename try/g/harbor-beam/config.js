/* Fio de Luz / Harbor Beam · configuração das camadas da Sidekin Labs (carregada antes delas) */
window.SK_VERSION='1.4.0';
window.SK_MORE_BTN=false; /* Mais jogos já está no menu inicial */
window.SK_GOOD=false;     /* a avaliação é pedida só depois de um bom resultado (ponte.js) */
/* idioma: o escolhido no menu; sem escolha, segue o aparelho */
(function(){var l='';try{l=localStorage.getItem('sk_lang')||''}catch(e){}if(!/^(pt|en|es)$/.test(l)){var n=(navigator.languages&&navigator.languages[0])||navigator.language||'en';l=/^pt/i.test(n)?'pt':/^es/i.test(n)?'es':'en'}
window.SK_LANG=l;document.documentElement.lang=l==='pt'?'pt-BR':l})();
