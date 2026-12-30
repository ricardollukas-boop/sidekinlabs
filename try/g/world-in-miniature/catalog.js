// IDs are stable across saves. Zero always restores the factory part.
export const catalog=[
 {key:'wheels',label:'Rodas',icon:'pneus',angle:-.86,tilt:.19,
  parts:[['Estrela',50],['Pulso',85],['Ouro',125],['Turbina',160]]},
 {key:'decal',label:'Adesivos',icon:'kitTag',angle:-.68,tilt:.34,
  parts:[['Raio',25],['Chama',40],['Poente',55],['Cobra',70]]},
 {key:'stripes',label:'Faixas',icon:'kitStripe',angle:.04,tilt:.63,
  parts:[['Clássica',35],['Pulso',55],['Retrô',75],['Xadrez',95]]},
 {key:'wing',label:'Aerofólios',icon:'kitWing',angle:-1.98,tilt:.32,
  parts:[['Asa GT',70],['Pulso',100],['Duplo',140],['GP',175]]}
].map(slot=>({...slot,parts:[['De fábrica',0],...slot.parts].map(([name,cost],id)=>({id,name,cost}))}));
const slotFor=key=>catalog.find(slot=>slot.key===key);
function valid(key,n){
 return Number.isInteger(n)&&n>=0&&n<(slotFor(key)?.parts.length??0)
}

export function collection(fleet,source){
 // A purchase belongs to the whole collection; fitment belongs to one car.
 const owned=Object.create(null),fitted=Object.create(null);
 for(const {key,parts} of catalog){
  const saved=source?.owned?.[key];
  owned[key]=parts.filter(({id})=>id&&Array.isArray(saved)&&saved.includes(id)).map(p=>p.id)
 }
 const owns=(key,n)=>valid(key,n)&&(n===0||owned[key].includes(n));
 for(const {id} of fleet){
  const options={};
  for(const {key} of catalog){
   const n=source?.fitted?.[id]?.[key];
   options[key]=owns(key,n)?n:0
  }
  fitted[id]=options
 }
 function price(key,n){
  return !valid(key,n)?null:owns(key,n)?0:slotFor(key).parts[n].cost
 }
 return {
  save:{owned,fitted},owns,price,
  outfit:id=>({...fitted[id]}),
  install(id,key,n){
   if(!valid(key,n)||!fitted[id])return;
   if(!owns(key,n))owned[key].push(n);
   fitted[id][key]=n
  }
 }
}
