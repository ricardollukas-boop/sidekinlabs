// Keep the catalogue IDs stable so every previously installed rim also
// selects its tyre. The factory set is the neutral reference throughout.
const introductory=new Set(['desk','kitchen','garage','garden']);
export const lapsFor=key=>introductory.has(key)?5:3;
export function recordKey(key,laps=lapsFor(key)){
 return 'mini-best-'+key+(laps===3?'':'-'+laps+'laps')+(laps===5&&introductory.has(key)?'-long':'')
}
const surfaces=[
 {name:'Seco',tyre:1},
 {name:'Molhado',tyre:2},
 {name:'Terra',tyre:3},
 {name:'Misto',tyre:4}
];
const surfaceIndex={desk:0,kitchen:1,garage:0,garden:2,living:0,bedroom:3,bathroom:1,house:3,heights:3};
export const terrain=key=>surfaces[surfaceIndex[key.replace(/[23]$/,'')]??3];

// Grip percentages on dry, wet, dirt and mixed circuits. Water/oil
// patches and dirt beyond the edge are treated independently below.
export const tyres=[
 {name:'Original',grip:[0,0,0,0],rough:0,slip:1,mud:1},
 {name:'Slick',grip:[23,-6,-8,3],rough:-3,slip:1.08,mud:1.10},
 {name:'Chuva',grip:[5,26,3,7],rough:2,slip:.49,mud:.82},
 {name:'Rali',grip:[1,4,29,9],rough:23,slip:.87,mud:.46},
 {name:'Misto',grip:[12,13,14,21],rough:12,slip:.72,mud:.68}
];
// Maximum lateral response at 72 km/h and change in top speed.
// A low drag single element trades support for speed on straights.
export const wings=[
 {name:'Original',load:0,speed:0},
 {name:'Retas',load:10,speed:1},
 {name:'Equilíbrio',load:18,speed:0},
 {name:'Curvas',load:32,speed:-3},
 {name:'Circuito',load:26,speed:-1}
];
export function setupFor(base,kit,key){
 const tyre=tyres[kit?.wheels]||tyres[0],foil=wings[kit?.wing]||wings[0];
 const surface=terrain(key),gain=tyre.grip[surface.tyre-1];
 const offGrip=base.grip*(1+tyre.grip[2]/100);
 const patchGain=surface.tyre===3?tyre.grip[2]:tyre.grip[1];
 const water=surface.tyre===3?tyre.mud:tyre.slip;
 return {...base,tyre,foil,gain,surface,
  top:base.top*(1+foil.speed/100),
  acc:base.acc*(1+gain*.0025),
  brake:base.brake*(1+Math.round(gain*.5)/100),
  grip:base.grip*(1+gain/100),turn:base.turn*(1+gain*.0026),
  rough:Math.min(.99,base.rough*(1+tyre.rough/100)),
  mud:Math.min(1.12,base.mud*water),
  patchGrip:base.grip*(1+patchGain/100),offGrip
 }
}
// Saturate above 20 m/s so a nitro burst cannot lock the car to a line.
// No wing force in the air, on a stationary car, or while reversing.
export function support(stats,speed,airborne=false){
 return airborne||speed<=0?0:stats.foil.load*.01*Math.min(1,speed*speed/400)
}
