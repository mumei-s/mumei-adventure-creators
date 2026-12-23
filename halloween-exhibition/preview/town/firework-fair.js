// Two sets of fair stalls, shared colours. The story lamps and the house
// letters are not used as currency for this independent daily game.
export const colours=[
 {id:'amber',colour:'#ffad4e',rim:'#f37028',name:'琥珀',shape:'かぼちゃ'},
 {id:'mint',colour:'#64f7db',rim:'#1fafa1',name:'翡翠',shape:'星の冠'},
 {id:'orchid',colour:'#eda9ff',rim:'#ab68e2',name:'紫水晶',shape:'三日月'}
];
const streets={
 'lantern-town':[[31.5,12.5],[24.5,20.5],[40.5,27.5]],
 'creator-quarter':[[40.5,77.5],[27.5,66.5],[47.5,66.5]]
};
export function stalls(mapId,day){
 const offset=Math.floor(Date.parse(day)/86400000)%3;
 return (streets[mapId]||[]).map(([x,z],i)=>({...colours[(i+offset)%3],x,z}));
}
export function spotlight(people,day,id){
 if(!people.length)return null;
 const index=colours.findIndex(item=>item.id===id);
 const first=Math.floor(Date.parse(day)/86400000);
 return people[(first+index*Math.max(1,Math.floor(people.length/3)))%people.length];
}
export function createFair(day,storage){
 const key='mumei:halloween:fireworks:v1';
 const order=[];
 let launched=false,saved=Boolean(storage);
 try{
  const previous=JSON.parse(storage?.getItem(key)||'null');
  if(previous?.day===day&&Array.isArray(previous.order)){
   for(const id of previous.order)if(colours.some(c=>c.id===id)&&!order.includes(id))order.push(id);
   launched=order.length===3&&previous.launched===true;
  }
 }catch{saved=false;}
 const snapshot=()=>({day,order:[...order],launched,saved});
 function save(){
  try{storage.setItem(key,JSON.stringify({day,order,launched}));saved=true;}catch{saved=false;}
 }
 function collect(mapId,position,walking){
  if(!walking||!position||order.length===3)return null;
  const found=stalls(mapId,day).find(p=>!order.includes(p.id)&&Math.hypot(p.x-position.x,p.z-position.z)<.93);
  if(found){order.push(found.id);save();}
  return found||null;
 }
 function light(){
  if(order.length!==3)return false;
  if(!launched){launched=true;save();}
  return true;
 }
 return {snapshot,collect,light};
}
