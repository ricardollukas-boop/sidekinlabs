// Each race uses three furniture tops. Straight tangents keep all lanes
// on the same incline until the rear axle reaches the next platform.
function circuit(variant,name,seat,exit,east,west,bridge){
 const points=[[-105,28],[-80,28],[-64,28],[-52,28],[-37,28],[-22,28],[-16,28],
 ...seat,[16,exit],[22,exit],[45,exit],[67,exit],[75,exit],...east,
 [77,-39],[67,-39],[24,-39],[-23,-39],[-52,-39],[-61,-39],...west];
 return {env:'heights',heights:true,variant,name,points,exit,from:'Mesa',to:'Geladeira',bridge,
  desc:'Mesa → Cadeira → Geladeira',ramp:[.454,.527,.409][variant],ramp2:[.933,.87,.893][variant],
  cut:[[.318,.422],[.305,.397],[.305,.383]][variant]}
}
export const climbs=[
 circuit(0,'Escalada da Geladeira',
  [[-5,24],[4,14],[11,11]],11,
  [[87,15],[103,35],[119,33],[126,19],[124,-7],[115,-30],[99,-40]],
  [[-90,-41],[-113,-37],[-124,-22],[-124,4],[-119,21]],
  'Trilho de madeira'),
 circuit(1,'Curva da Torrada',
  [[-8,24],[-4,12],[2,1],[10,-1]],-1,
  [[87,5],[90,26],[103,42],[118,40],[127,25],[123,12],[112,1],[113,-12],[119,-25],[111,-38],[96,-42]],
  [[-88,-40],[-113,-43],[-120,-32],[-112,-20],[-98,-14],[-94,-6],[-98,1],[-110,5],[-122,13],[-122,23],[-115,28]],
  'Esteira de bambu'),
 circuit(2,'Nas Nuvens',
  [[-9,26],[-2,21],[4,20],[10,21]],22,
  [[87,26],[100,38],[118,39],[126,25],[118,14],[98,5],[97,-9],[112,-19],[119,-31],[112,-42],[94,-40]],
  [[-79,-38],[-96,-34],[-114,-38],[-123,-29],[-119,-18],[-108,-6],[-109,4],[-121,15],[-122,24],[-116,29]],
  'Passarela de metal')
];
const clamp=x=>Math.min(1,Math.max(0,x));
// Linear middle, eased transitions. Flat landings extend edge to edge.
function grade(x,a,b){
 const t=clamp((x-a)/(b-a)),h=4/(b-a);
 return (t<h?t*t/(2*h):t>1-h?1-h-(1-t)**2/(2*h):t-h*.5)/(1-h)
}
export function deck(x,z){
 if(z< -25)return 13*grade(x,-52,67);
 return -11*grade(x,-52,-22)+24*grade(x,22,67)
}
export function spanAt(x,z){
 if(z< -25)return x>-52&&x<67?3:0;
 return x> -52&&x< -22?1:x>22&&x<67?2:0
}
// Runoff on the outside of the sharpest landings. Limits and rail mesh
// are both measured on the centre-line spline.
export const guards=[
 [[.391,.445,-1],[.933,.985,-1]],
 [[.382,.441,-1],[.864,.921,1],[.96,.994,-1]],
 [[.398,.462,1],[.896,.948,1]]
];
