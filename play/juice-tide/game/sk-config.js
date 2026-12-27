/* Maré de Sucos · configuração das camadas da Sidekin Labs (carregada antes delas).
   O menu do jogo é a tela de Pausa: Idioma, Mais jogos, Remover anúncios e Sair ficam lá (sidekin-mare.js).
   Por isso o botão automático de idioma e o de "Mais jogos" ficam desligados.
   Depois de trocar o idioma o jogo recarrega com ?lang=..; nesse caso a abertura não se repete. */
window.SK_LANG_BTN={host:'#skLangHost'};
window.SK_MORE_BTN=false;
window.SK_GOOD=false;
try{if(/[?&]lang=/.test(location.search))window.__sidekinLabOpening=true}catch(e){}
window.SK_SEPS=[' + '];
