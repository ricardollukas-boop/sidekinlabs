import {climbs} from './heights.js';
import {tours} from './houseRoutes.js';
import {TRACKS,roomRoutes} from './tracks.js';

// Fractions are arclengths on the closed centre line. A cut goes from the
// first fraction to the second, in the normal direction of the race.
function original(env,name,ramp2,ramp3,cut){
 const {points,ramp}=TRACKS[env];
 return {env,variant:0,extended:true,name,points,ramp,ramp2,ramp3,cut};
}
function variant(env,index,name,points,ramp,ramp2,cut){
 return {env,variant:index,name,points,ramp,ramp2,cut};
}
export const routes={
 desk:original('desk','Volta da Caneta',0.29,0.74,[0.839651,0.958428]),
 kitchen:original('kitchen','Rali Matinal',0.54,0.68,[0.842445,0.966238]),
 garage:original('garage','Oficina Gigante',0.405,0.615,[0.808699,0.933196]),
 garden:original('garden','Trilha do Orvalho',0.49,0.645,[0.818851,0.940607]),
 desk2:variant('desk',1,'Dunas de Papel',
  [[-22,22],[-10,26],[2,21],[13,10],[24,18],[35,19],[39,9],[34,-3],[34,-17],[24,-23],[5,-23],[-12,-22],[-28,-21],[-39,-8],[-37,8]],
  .41,.60,[.08,.285]),
 kitchen2:variant('kitchen',1,'Serra do Açúcar',
  [[-24,24],[-2,24],[15,21],[32,24],[40,15],[33,5],[18,2],[12,-7],[19,-16],[21,-23],[10,-26],[-6,-21],[-24,-24],[-39,-12],[-32,-2],[-37,14]],
  .11,.68,[.325,.53]),
 garage2:variant('garage',1,'Chicane de Aço',
  [[-24,23],[1,23],[16,14],[26,19],[35,11],[39,-3],[41,-16],[29,-25],[13,-23],[7,-9],[-3,1],[-15,-7],[-25,-23],[-39,-17],[-41,2],[-35,18]],
  .12,.87,[.51,.715]),
 garden2:variant('garden',1,'Vale das Flores',
  [[-25,22],[-8,25],[3,15],[3,-2],[15,-7],[20,8],[29,20],[39,13],[38,-4],[29,-20],[9,-24],[-8,-18],[-28,-24],[-39,-13],[-30,-2],[-37,11]],
  .31,.46,[.69,.885]),
 desk3:variant('desk',2,'Sprint de Grafite',
  [[-23,23],[-5,25],[12,20],[28,24],[39,16],[36,7],[25,-2],[28,-12],[31,-21],[22,-24],[0,-21],[-17,-23],[-32,-18],[-34,-4],[-39,7],[-31,16]],
  .11,.61,[.39,.555]),
 kitchen3:variant('kitchen',2,'Vórtice de Leite',
  [[-27,22],[-12,24],[3,23],[12,11],[26,17],[38,12],[37,-6],[31,-19],[20,-25],[9,-21],[-4,-24],[-20,-20],[-14,-6],[-21,3],[-32,-3],[-40,3],[-38,16]],
  .08,.37,[.67,.865]),
 garage3:variant('garage',2,'Pistão Turbo',
  [[-22,24],[-2,22],[9,13],[21,22],[34,22],[40,9],[33,-4],[19,-7],[11,-19],[-6,-26],[-25,-24],[-38,-16],[-39,-4],[-24,-2],[-19,5],[-29,12],[-34,19]],
  .1,.64,[.74,.945]),
 garden3:variant('garden',2,'Labirinto Verde',
  [[-27,22],[-8,24],[9,25],[22,17],[35,21],[41,9],[34,-2],[14,-2],[9,-11],[15,-21],[6,-27],[-8,-25],[-12,-9],[-22,-3],[-33,-13],[-41,-8],[-39,9]],
  .4,.17,[.665,.865])
};

for(const [env,layouts] of Object.entries(roomRoutes)){
 layouts.forEach((layout,variant)=>{
  routes[env+(variant?variant+1:'')]={...layout,env,variant,room:true}
 })
}

tours.forEach((r,i)=>{routes['house'+(i?i+1:'')]=r});

climbs.forEach((r,i)=>{routes['heights'+(i?i+1:'')]=r});

// Reserve the inside of the bend for the elevated shortcut. Do not change
// route keys, main racing lines, lap records or cup progression.
const splits={
 desk2:[.66,.885], kitchen2:[.345,.505],
 desk3:[.165,.405], kitchen3:[.565,.745], garage3:[.27,.42], garden3:[.65,.82],
 living:[.665,.855], living2:[.46,.65], living3:[.37,.52],
 bedroom:[.153,.398], bedroom2:[.506,.682],
 bathroom:[.665,.866], bathroom2:[.105,.29], house3:[.724,.881]
};
for(const [key,cut] of Object.entries(splits))routes[key].cut=cut;
