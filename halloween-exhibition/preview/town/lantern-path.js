import {getTownMap,isTownWalkable} from './story-data.js';

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
function open(map,p){
 return isTownWalkable(map,p.x,p.z)&&!map.portals.some(t=>t.openPassage&&distance(p,t)<1.07);
}
// Sample the same swept footprint as manual walking, including the player's
// radius. Automatic routes never step through a map-transfer trigger.
export function openLine(map,start,end){
 const n=Math.ceil(distance(start,end)/.10);
 for(let i=1;i<=n;i++){
  const t=i/n;
  if(!open(map,{x:start.x+(end.x-start.x)*t,z:start.z+(end.z-start.z)*t}))return false;
 }
 return true;
}
function snap(map,p){
 const x=Math.floor(p.x),z=Math.floor(p.z);
 let nearest,best=2.4;
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
  const point={x:x+i+.5,z:z+j+.5},d=distance(p,point);
  if(d<best&&open(map,point)&&openLine(map,p,point)){nearest=point;best=d;}
 }
 return nearest;
}
export function footpath(map,start,end){
 if(!map||!start||!end||!open(map,end))return [];
 if(openLine(map,start,end))return [end];
 const from=snap(map,start),to=snap(map,end);
 if(!from||!to)return [];
 const w=map.width;
 const index=(x,z)=>Math.floor(z)*w+Math.floor(x);
 const center=id=>({x:id%w+.5,z:Math.floor(id/w)+.5});
 const origin=index(from.x,from.z),dest=index(to.x,to.z);
 const parent=new Int16Array(w*map.height).fill(-1);
 // A bounded shortest path search on the real tile map. Only taps invoke it.
 const queue=[origin];parent[origin]=origin;
 for(let head=0;head<queue.length&&parent[dest]<0;head++){
  const node=queue[head],a=center(node);
  for(const [dx,dz] of dirs){
   const b={x:a.x+dx,z:a.z+dz},id=index(b.x,b.z);
   if(parent[id]!==-1||!open(map,b))continue;
   // Adjacent tile centres clear all static corners. A prop or gateway
   // between the two centres may still interrupt the walk.
   if(map.decorations?.some(p=>p.radius>0&&Math.abs(p.x-a.x)<p.radius+1.3&&Math.abs(p.z-a.z)<p.radius+1.3)
     ||map.portals.some(p=>p.openPassage&&distance(a,p)<2.2)){
    if(!openLine(map,a,b))continue;
   }
   parent[id]=node;queue.push(id);
  }
 }
 if(parent[dest]<0)return [];
 const chain=[end];
 for(let node=dest;node!==origin;node=parent[node])chain.push(center(node));
 chain.push(from);chain.reverse();
 const result=[];
 let cursor=start;
 for(let i=0;i<chain.length;){
  while(i+1<chain.length&&openLine(map,cursor,chain[i+1]))i++;
  cursor=chain[i++];result.push(cursor);
 }
 return result;
}

export function createFootsteps({stop,notice}){
 let mapId=null,queue=[],last,bump=0;
 function cancel(){mapId=null;queue=[];bump=0;last=null;}
 function walk(state,point){
  const route=footpath(getTownMap(state.mapId),state.position,point);
  if(!route.length){notice('道が続いていません。道や橋の上を押してみよう。');return false;}
  stop();cancel();mapId=state.mapId;queue=route;
  return true;
 }
 function step(state,input,dt,speed){
  if(mapId!==state.mapId||input.x||input.z){if(queue.length)cancel();return input;}
  if(!queue.length)return input;
  const p=state.position;
  if(last&&distance(last,p)<.00005)bump+=dt;else bump=0;
  last=p;
  if(bump>.32){cancel();stop();notice('ここでひと休み。道を押すと、また歩けます。');return input;}
  while(queue.length&&distance(p,queue[0])<.14){queue.shift();stop();}
  const target=queue[0];if(!target){cancel();return input;}
  // Slow down at corners so momentum doesn't carry the avatar into walls.
  const ratio=Math.min(1/distance(p,target),4.1/speed);
  return {x:(target.x-p.x)*ratio,z:(target.z-p.z)*ratio};
 }
 return {cancel,walk,step,path:()=>queue};
}
