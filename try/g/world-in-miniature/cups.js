// Cup progression is separate from the single-race route locks.
export const points=[10,7,4,2];
export const cups=[
 {name:'Copa Estreante',accent:'#49e5d1',tracks:['desk','kitchen','garage','garden'],prizes:[300,180,100,50]},
 {name:'Copa Desafio',accent:'#ff7748',tracks:['kitchen2','garden2','desk2','garage2'],prizes:[600,350,200,100]},
 {name:'Copa dos Mestres',accent:'#aa8aff',tracks:['garage3','desk3','kitchen3','garden3'],prizes:[1000,600,350,180]},
 {name:'Copa da Sala',accent:'#ffae48',tracks:['living','living2','living3'],prizes:[550,300,170,80],reward:'comet'},
 {name:'Copa do Quarto',accent:'#ff83cb',tracks:['bedroom','bedroom2','bedroom3'],prizes:[700,400,230,110],reward:'rocket'},
 {name:'Copa do Banheiro',accent:'#57dfff',tracks:['bathroom','bathroom2','bathroom3'],prizes:[900,500,280,130],reward:'manta'},
 {name:'Copa da Casa',accent:'#c4ed55',tracks:['house','house2','house3'],prizes:[1250,750,400,200],reward:'trail'},
 {name:'Copa das Alturas',accent:'#ff9951',tracks:['heights','heights2','heights3'],prizes:[1500,900,500,250],standalone:true}
];
export const validGrid=order=>Array.isArray(order)&&order.length===4&&
 [1,2,3,4].every(n=>order.includes(n));
export function gridFor(index,car,color,fleet){
 // Keep all V8 opponent identities intact when the garage grows.
 const rest=fleet.filter(m=>m.id!==car&&m.cup==null);
 const rival=fleet.find(m=>m.cup===index&&m.id!==car);
 const grid=[{number:1,car,color,name:'Você'}];
 const rgb=color.slice(1).match(/../g).map(x=>parseInt(x,16));
 for(let i=0;i<3;i++){
  const model=rival&&i===2?rival:rest[(i+index*2)%rest.length];
  let paint=['#ed4237','#f1bb13','#8f49d5'][i];
  const distance=paint.slice(1).match(/../g).reduce((s,x,j)=>s+(rgb[j]-parseInt(x,16))**2,0);
  if(distance<125**2)paint=['#18986d','#168cf0','#1dc4db'][i];
  grid.push({number:i+2,car:model.id,name:model.name,color:paint})
 }
 return grid
}
// Recompute the entire table from the immutable finishing orders.
// Countback is wins, second places, third places, then most recent finish.
export function standings(grid,results){
 const rows=grid.map(driver=>{
  const places=results.map(order=>order.indexOf(driver.number)+1);
  const tally=points.map((_,i)=>places.filter(p=>p===i+1).length);
  const scores=places.map(n=>points[n-1]);
  return {...driver,places,tally,scores,total:scores.reduce((a,b)=>a+b,0)}
 });
 return rows.sort((a,b)=>{
  if(a.total!==b.total)return b.total-a.total;
  for(let n=0;n<3;n++)if(a.tally[n]!==b.tally[n])return b.tally[n]-a.tally[n];
  if(results.length)return a.places[a.places.length-1]-b.places[b.places.length-1];
  return a.number-b.number
 })
}
