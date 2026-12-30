/* Sidekin Labs · /try/ · lista de jogos (comercial real + 20 s do jogo de verdade + tela de baixar).
   video: {lang} vira en, pt ou es.  caps: [segundo, texto] na ordem em que aparecem no comercial. */
window.SK_TRY_GAMES = [
  {
    id: 'sugar-rush-jump',
    pkg: 'com.sidekin.docefuga',
    icon: '../sugar-rush-jump.png',
    game: '../play/sugar-rush-jump/game/index.html',
    video: 'media/sugar-rush-jump-{lang}.mp4',
    poster: 'media/sugar-rush-jump.jpg',
    name: { en: 'Sugar Rush Jump', pt: 'Sugar Rush Jump', es: 'Sugar Rush Jump' },
    tag: {
      en: 'The jar is filling up. Jump!',
      pt: 'O pote está enchendo. Pule!',
      es: 'El frasco se está llenando. ¡Salta!'
    },
    /* how: fica vazio porque o próprio jogo mostra a dica de como jogar na primeira partida */
    caps: {
      en: [[0, "You're a sugar cube. The jar is filling up!"], [5.5, 'Grab the umbrella and fly'], [11.5, 'Unlock new skins as you climb'], [16.5, 'Every drink brings a new danger']],
      pt: [[0, 'Você é um torrão de açúcar. O pote está enchendo!'], [5.5, 'Pegue o guarda-chuva e voe'], [11.5, 'Libere skins novas enquanto sobe'], [16.5, 'Cada bebida traz um perigo novo']],
      es: [[0, 'Eres un terrón de azúcar. ¡El frasco se está llenando!'], [5.5, 'Toma el paraguas y vuela'], [11.5, 'Desbloquea aspectos nuevos al subir'], [16.5, 'Cada bebida trae un peligro nuevo']]
    },
    more: {
      en: 'The full game has four drinks, the escape through the lid, Endless Mode and the leaderboard.',
      pt: 'O jogo completo tem quatro bebidas, a fuga pela tampa, o Modo Infinito e o ranking.',
      es: 'El juego completo tiene cuatro bebidas, el escape por la tapa, el Modo Infinito y el ranking.'
    }
  }
];
