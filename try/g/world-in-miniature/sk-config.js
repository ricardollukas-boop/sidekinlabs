/* Mundo em Miniatura · configuração das camadas da Sidekin Labs (carregada antes delas).
   Idioma, Mais jogos, Remover anúncios e Sair ficam na janela Opções do menu inicial (sidekin-mini.js).
   Por isso o botão automático de "Mais jogos" fica desligado e o de idioma entra dentro dessa janela.
   Depois de trocar o idioma o jogo recarrega com ?lang=..; nesse caso a abertura não se repete. */
window.SK_LANG_BTN={host:'#skLangHost',cls:'plain'};
window.SK_MORE_BTN=false;
window.SK_GOOD=false;
/* Separador extra da camada de idiomas: trajetos ("Mesa → Cadeira → Geladeira"). */
window.SK_SEPS=[' → '];
try{if(/[?&]lang=/.test(location.search))window.__sidekinLabOpening=true}catch(e){}
