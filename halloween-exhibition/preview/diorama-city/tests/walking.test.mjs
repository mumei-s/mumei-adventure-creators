import test from 'node:test';
import assert from 'node:assert/strict';
import {streetAreas,walkingRoute,walkable,canWalk,snapGround,steer} from '../paths.js';
import {dailyFlowers} from '../flower-walk.js';

test('a narrow break in the road cannot be crossed between two valid positions',()=>{
  const road={points:{a:[0,0],b:[23.4,0],c:[25.5,0],d:[50,0]},lanes:[['a','b',1],['c','d',1]]};
  assert.equal(canWalk(road.points.a,road.points.d,road),false);
  assert.deepEqual(walkingRoute(road.points.a,road.points.d,road),[]);
  assert.equal(canWalk(road.points.a,road.points.b,road),true);
});

test('horizontal steering follows the narrow angled bridge and stops at the far end',()=>{
  const area=streetAreas.tower,clear=(a,b)=>canWalk(a,b,area);
  let p=area.points.bridgeFoot;
  for(let n=0;n<90;n++){
    const next=steer(p,[1,0],2,area,null,clear);
    assert.ok(walkable(next,area)&&clear(p,next));
    p=next;
  }
  assert.ok(Math.hypot(p[0]-747,p[1]-335)<8.01);
});

test('slightly missed taps can be corrected to the kerb but distant water is not a target',()=>{
  const area=streetAreas.canal;
  assert.ok(walkable(snapGround([275,553],area,null,20),area));
  assert.equal(snapGround([390,365],area,null,20),null);
  assert.deepEqual(snapGround([48,4],null,[[10,10],[55,10],[55,25],[10,25]],18),[48,10]);
});

test('both districts have three reachable flowers every day of the 27-day rotation',()=>{
  for(const [id,area] of Object.entries(streetAreas)){
    const points=new Set(),sequences=new Set();
    for(let i=0;i<27;i++){
      const day=new Date(Date.UTC(2026,11,24+i)).toISOString().slice(0,10);
      const names=dailyFlowers(id,day).map(([name])=>name);
      assert.equal(new Set(names).size,3);
      for(const name of names)points.add(area.points[name]);
      sequences.add(names.join('/'));
    }
    assert.equal(sequences.size,27);
    for(const from of [...Object.values(area.arrivals),...points])for(const to of points){
      const route=walkingRoute(from,to,area);
      assert.deepEqual(route.at(-1),to);
      route.forEach((p,i)=>assert.ok(canWalk(i?route[i-1]:from,p,area)));
    }
  }
});
