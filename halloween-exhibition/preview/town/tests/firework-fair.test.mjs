import test from 'node:test';
import assert from 'node:assert/strict';
import {createFair,stalls,spotlight,colours} from '../firework-fair.js';
import {createFootsteps,footpath} from '../lantern-path.js';
import {CREATOR_HOMES} from '../creator-homes.js';
import {initialTownState} from '../town-model.js';
import {createTownSession} from '../controller.js';
import {getTownMap,isTownWalkable} from '../story-data.js';
import {createTownSceneGeometry} from '../world-3d.js';

const day='2026-10-31';
const towns=['creator-quarter','lantern-town'];
function memory(value){
 const data=new Map([['mumei:halloween:fireworks:v1',value]]);
 return {data,getItem:key=>data.get(key),setItem:(key,value)=>data.set(key,value)};
}

test('the fair requires actual walks, shares colours between exhibition streets and keeps the first choice on reload',()=>{
 const storage=memory();
 const fair=createFair(day,storage);
 assert.equal(fair.light(),false);
 const [one,two,three]=stalls(towns[0],day);
 assert.equal(fair.collect(towns[0],one,false),null);
 assert.equal(fair.collect('palace',one,true),null);
 assert.equal(fair.collect(towns[0],three,true).shape,three.shape);
 assert.equal(fair.collect(towns[1],stalls(towns[1],day)[2],true),null);
 const reload=createFair(day,storage);
 reload.collect(towns[1],stalls(towns[1],day)[1],true);
 assert.equal(reload.light(),false);
 reload.collect(towns[0],one,true);
 assert.equal(reload.light(),true);
 assert.equal(reload.light(),true);
 assert.deepEqual(createFair(day,storage).snapshot(),{day,order:[three.id,two.id,one.id],launched:true,saved:true});
 assert.equal(storage.data.size,1);
 assert.deepEqual(createFair('2026-11-01',storage).snapshot().order,[]);
});

test('a broken or unavailable save cannot unlock the prize or stop the game',()=>{
 const broken=memory(JSON.stringify({day,order:['amber','amber','bad'],launched:true}));
 assert.deepEqual(createFair(day,broken).snapshot(),{day,order:['amber'],launched:false,saved:true});
 for(const storage of [memory('invalid'),null,{getItem(){throw Error();},setItem(){throw Error();}}]){
  const fair=createFair(day,storage);
  assert.equal(fair.snapshot().saved,false);
  for(const point of stalls(towns[0],day))fair.collect(towns[0],point,true);
  assert.equal(fair.light(),true);
 }
});

test('the three recommendations rotate evenly through the supplied exhibition roster',()=>{
 const people=Array.from({length:16},(_,i)=>i),counts=people.map(()=>0);
 assert.equal(spotlight([],day,'mint'),null);
 for(let i=1;i<=16;i++){
  const date='2026-10-'+String(i).padStart(2,'0');
  const featured=colours.map(c=>spotlight(people,date,c.id));
  assert.equal(new Set(featured).size,3);
  for(const creator of featured)counts[creator]++;
 }
 assert.ok(counts.every(n=>n===3));
});

for(const mapId of towns)test(mapId+' supports every picking order with the real collision, inertia and speed controls',()=>{
 const map=getTownMap(mapId),targets=stalls(mapId,day);
 for(const speed of [1.525,6.1])for(const indices of [[0,1,2],[0,2,1],[1,2,0],[1,0,2],[2,0,1],[2,1,0]]){
  const state={...initialTownState(),mapId,position:{...map.spawn}};
  const session=createTownSession({state});
  const route=createFootsteps({stop:session.stop,notice:text=>assert.fail(JSON.stringify({text,indices,speed,position:session.snapshot().state.position}))});
  const fair=createFair(day,memory());
  for(const index of indices){
   const target=targets[index];
   assert.ok(route.walk(session.snapshot().state,target),target.name);
   for(let tick=0;route.path().length&&tick<1200;tick++){
    const v=route.step(session.snapshot().state,{x:0,z:0},.05,speed);
    const snap=session.tick(.05,{...v,speed});
    assert.equal(snap.state.mapId,mapId);
    const {x,z}=snap.state.position;
    assert.ok(isTownWalkable(map,x,z));
    fair.collect(mapId,snap.state.position,snap.walking);
   }
   assert.equal(route.path().length,0);
   assert.ok(fair.snapshot().order.includes(target.id));
   assert.equal(fair.snapshot().order[0],targets[indices[0]].id);
  }
  assert.equal(fair.light(),true);
 }
});

test('manual movement immediately takes control and a tap cannot target a wall or passage',()=>{
 const map=getTownMap('creator-quarter');
 const state={mapId:map.id,position:{...map.spawn}};
 const route=createFootsteps({stop(){},notice:assert.fail});
 route.walk(state,stalls(map.id,day)[0]);
 const input={x:-1,z:0};
 assert.equal(route.step(state,input,.03,3),input);
 assert.equal(route.path().length,0);
 assert.deepEqual(footpath(map,state.position,{x:0,z:0}),[]);
 for(const p of map.portals.filter(p=>p.openPassage))assert.deepEqual(footpath(map,state.position,p),[]);
});

test('the actual painted garlands stay inside the 17-home geometry budget',()=>{
 const c=new Proxy({measureText:text=>({width:text.length*13}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,key)=>o[key]??(()=>{})});
 const makeCanvas=(width,height)=>({width,height,getContext:()=>c});
 const town=createTownSceneGeometry(getTownMap('creator-quarter'),{makeCanvas});
 assert.ok(town.root.children.some(item=>item.material?.map?.image?.width===1280));
 assert.ok(town.root.children.length<380,town.root.children.length+' batches');
 let count=0;
 for(const item of town.root.children)if(item.geometry&&!item.name.startsWith('ground-')){
  count+=(item.geometry.index?.count||item.geometry.attributes.position.count)/3*(item.isInstancedMesh?item.count:1);
 }
 assert.ok(count<45000,count+' triangles');
 town.dispose();
});

test('each exhibition doorway has a route to every firework stall',()=>{
 const map=getTownMap('creator-quarter'),session=createTownSession();
 for(const home of CREATOR_HOMES){
  assert.ok(session.visitCreatorHome(home.creatorId));
  const state=session.snapshot().state;
  for(const target of stalls(map.id,day)){
   const route=footpath(map,state.position,target);
   assert.ok(route.length,home.creatorName+' → '+target.name);
   assert.deepEqual(route.at(-1),target);
  }
 }
});
