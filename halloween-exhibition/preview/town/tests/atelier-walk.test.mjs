import test from 'node:test';
import assert from 'node:assert/strict';
import {dragDirection,moodFor,streetPoint} from '../atelier-walk.js';
import {getTownMap,isTownWalkable,TOWN_MAPS} from '../story-data.js';
import {createTownSession} from '../controller.js';
import {createTownEyeCamera} from '../eye-camera.js';
import {createFootsteps} from '../lantern-path.js';
import {CREATOR_HOMES} from '../creator-homes.js';

test('the holiday studio receives only the current location and its public credit',()=>{
 const places=new Set(),openingLines=new Set();
 for(const map of Object.values(TOWN_MAPS)){
  const people=map.creatorHome?[{id:map.creatorHome.creatorId,works:[{url:'https://note.com/exhibit/n/n123456789abc'}]}]:[];
  const scene=moodFor({mapId:map.id,position:map.spawn},people);
  assert.ok(scene.place&&scene.scene);
  places.add(scene.place);
  if(!map.creatorHome){assert.equal(scene.author,undefined);continue;}
  assert.ok(scene.scene.includes(map.creatorHome.homeLabel));
  const idea=scene.scene.match(/着想「(.+?)」/)?.[1];
  assert.ok(idea&&!idea.includes(map.creatorHome.homeLabel));
  openingLines.add(idea);
  assert.equal(scene.author,map.creatorHome.creatorName);
  assert.equal(scene.url,people[0].works[0].url);
 }
 assert.equal(places.size,Object.keys(TOWN_MAPS).length);
 assert.equal(openingLines.size,CREATOR_HOMES.length);
});

test('diagonal pad movement and screen drag give consistent directions without a speed boost',()=>{
 const eye=createTownEyeCamera();
 for(const [direction,x,z]of [['forward-right',1,-1],['back-left',-1,1],['forward-left',-1,-1],['back-right',1,1]]){
  const pad=eye.input({direction}),drag=dragDirection(50*x,50*z);
  assert.equal(Math.sign(pad.x),x);assert.equal(Math.sign(pad.z),z);
  assert.ok(Math.abs(Math.hypot(pad.x,pad.z)-1)<1e-6);
  assert.ok(Math.abs(drag.x-pad.x)<1e-6&&Math.abs(drag.z-pad.z)<1e-6);
 }
 assert.deepEqual(dragDirection(2,-8),{x:0,z:0});
 const right=eye.input({direction:'forward-right',eye:true,dt:.04});
 assert.ok(right.x>0&&right.z<0);
});

test('a tap on a prop finds pavement and a tap on a house walks to its actual front door',()=>{
 const map=getTownMap('creator-quarter');
 const tree=map.decorations.find(p=>p.kind==='autumnTree');
 const edge=streetPoint(map,tree);
 assert.ok(isTownWalkable(map,edge.x,edge.z));
 assert.equal(streetPoint(map,{x:NaN,z:NaN}),null);
 for(const [i,b] of CREATOR_HOMES.entries()){
  const session=createTownSession();
  session.visitCreatorQuarter();
  const point=streetPoint(map,{x:b.x+b.w/2,z:b.z+b.h/2});
  const route=createFootsteps({stop:session.stop,notice:assert.fail});
  assert.ok(route.walk(session.snapshot().state,point));
  for(let frame=0;route.path().length&&frame<1500;frame++){
   const dt=frame%2?.033:.05,speed=i%2?7.30:3.65;
   const vector=route.step(session.snapshot().state,{x:0,z:0},dt,speed);
   const {state}=session.tick(dt,{...vector,speed});
   assert.ok(isTownWalkable(map,state.position.x,state.position.z));
  }
  assert.equal(route.path().length,0);
  assert.equal(session.target()?.creatorId,b.creatorId);
  assert.equal(moodFor(session.snapshot().state).author,b.creatorName);
 }
});
