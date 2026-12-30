// From the landing to a second room below it, and back over a portable bridge.
// Straight tangents at both thresholds keep the two edges of the track flush.
function tour(variant,name,from,to,down,up,underX,underZ,east,west,ramp,ramp2,cut,bridge,furniture){
 const points=[[-45,down],[-31,down],[-21,down],[-14,down],[0,down],[14,down],[21,down],[30,down],
 ...east,[30,up],[21,up],[14,up],[0,up],[-14,up],[-21,up],[-30,up],...west];
 return {env:'house',house:true,variant,name,from,to,down,up,underX,underZ,points,ramp,ramp2,cut,bridge,furniture,desc:from+' → '+to}
}
export const tours=[
 tour(0,'Ponte de Régua','Quarto','Sala',25,-25,75,0,
  [[44,30],[64,28],[74,17],[75,9],[75,0],[75,-10],[70,-27],[56,-32],[43,-27]],
  [[-46,-32],[-64,-33],[-78,-24],[-82,-7],[-75,9],[-64,20]],
  .246,.773,[.721,.909],'Régua de madeira','Mesa de centro'),
 tour(1,'Café a Todo Vapor','Sala','Cozinha',18,-28,80,-7,
  [[40,25],[48,35],[64,35],[77,27],[80,10],[80,2],[80,-7],[80,-17],[72,-31],[55,-35],[42,-30]],
  [[-43,-20],[-54,-6],[-63,-6],[-75,-16],[-83,-16],[-88,-6],[-80,14],[-66,24],[-55,23]],
  .466,.714,[.172,.324],'Tábua de cozinha','Banco da cozinha'),
 tour(2,'Reta da Oficina','Escritório','Garagem',28,-17,73,7,
  [[44,22],[54,27],[66,28],[73,18],[73,7],[73,-4],[79,-17],[82,-30],[71,-38],[56,-36],[44,-23]],
  [[-45,-23],[-56,-35],[-72,-36],[-84,-28],[-84,-13],[-72,-4],[-65,6],[-66,20],[-59,29]],
  .210,.452,[.724,.876],'Escada de alumínio','Bancada de ferramentas')
];
