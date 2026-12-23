import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
async function source(path){
  return import('data:text/javascript;base64,'+(await readFile(new URL('../'+path,import.meta.url))).toString('base64'));
}
const {count,level,trace}=await source('observatory/mirrors.js');
const {programs,status}=await source('journey/events.js');

test('Six charts and all 32 rotations of the daily puzzle are solvable',()=>{
  const daily=new Set();
  for(let i=0;i<count+32;i++){
    const day=new Date(Date.UTC(2026,11,i+1)).toISOString().slice(0,10);
    const chart=level(Math.min(i,count),day);
    const initial=trace(chart,chart.initial);
    assert.equal(initial.win,false);
    const points=[chart.start,chart.goal,...chart.stars,...chart.walls,...chart.mirrors.map(m=>m.point)];
    assert.equal(new Set(points.map(String)).size,points.length);
    assert.ok(points.flat().every(n=>n>=0&&n<=6));
    const solved=trace(chart,[...chart.solution,...chart.initial.slice(chart.solution.length)]);
    assert.ok(solved.win,chart.id);
    assert.equal(solved.lit.size,chart.stars.length);
    if(i>=count)daily.add(JSON.stringify(points));
  }
  assert.equal(daily.size,32);
});

test('The event calendar keeps past exhibitions separate and includes both endpoint dates',()=>{
  assert.equal(programs.length,new Set(programs.map(p=>p.id)).size);
  const date='2026-12-23';
  const exhibit=programs.find(p=>p.id==='halloween-2026');
  assert.equal(status(exhibit,date),'archive');
  const sample={from:'2026-12-24',until:'2026-12-25'};
  assert.equal(status(sample,date),'soon');
  assert.equal(status(sample,sample.from),'now');
  assert.equal(status(sample,sample.until),'now');
  assert.equal(status(sample,'2026-12-26'),'archive');
});
