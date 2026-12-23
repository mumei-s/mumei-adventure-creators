import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lamps, solvedPipes, flow, rotatingGuests } from '../lightworks.js';

test('all ten games are public, with no owner-only prerequisite',()=>{
  assert.equal(Object.keys(lamps).length,10);
  assert.ok(!('owner' in lamps));
  for(const task of Object.values(lamps)){
    if(task.path){
      assert.deepEqual([...task.path].sort(),[0,1,2,3,4,5,6,7,8]);
      const pieces=solvedPipes(task.path);
      const solution=flow(pieces,task.path.at(-1));
      assert.ok(solution.complete);
      assert.deepEqual([...solution.lit],task.path);
      for(let i=0;i<pieces.length;i++){
        const broken=pieces.slice();
        broken[i]=broken[i].map(d=>(d+1)%4);
        assert.ok(!flow(broken,task.path.at(-1)).complete);
      }
    }else if(task.target){
      const needles=task.target.map(()=>0);
      for(const [n,v] of task.target.entries()){
        const moves=(v-needles[n]+5)%5;
        for(let k=n;k<=n+1&&k<needles.length;k++)needles[k]=(needles[k]+moves)%5;
      }
      assert.deepEqual(needles,task.target);
    }else if(task.route){
      assert.ok(task.route.every(n=>Number.isInteger(n)&&n>=0&&n<9));
      assert.equal(new Set(task.route).size,task.route.length);
    }else{
      assert.ok(task.deck.length>=3);
      assert.equal(new Set(task.deck).size,task.deck.length);
    }
  }
});

test('a new writer gets the same turn as the first one, with rotation at Tokyo midnight',()=>{
  const sample=Array.from({length:144},(_,i)=>i);
  const day=Date.parse('2026-12-24T00:00:00+09:00');
  const visit=time=>rotatingGuests(sample,'lobby',time)[0];
  assert.notEqual(visit(day-1),visit(day));
  assert.equal(visit(day),visit(day+86399999));
  assert.equal(new Set(sample.map(i=>visit(day+i*86400000))).size,144);
  assert.deepEqual(rotatingGuests([],'lobby',day),[]);
});
