/* Faro Fino · configuração das camadas da Sidekin Labs (carregada antes delas).
   Idioma, Mais jogos, Remover anúncios, Privacidade e Sair ficam no Menu do jogo (sidekin-faro.js).
   Depois de trocar o idioma a página recarrega com ?lang=..; nesse caso a abertura não se repete. */
window.SK_VERSION='1.1.1';
window.SK_MORE_BTN=false;
window.SK_GOOD=false;
try{if(/[?&]lang=/.test(location.search))window.__sidekinLabOpening=true}catch(e){}
