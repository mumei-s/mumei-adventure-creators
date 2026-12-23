import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../journey/conservatory.js',import.meta.url));
const {parseGarden,encodeWindow,decodeWindow,place,closeEnough}=await import('data:text/javascript;base64,'+source.toString('base64'));

test('a guest can only grow flowers and display gifts they have earned',()=>{
  const guest={rooms:[],unlocked:[]};
  assert.deepEqual(parseGarden(null,guest),{seed:0,growth:[0,0,0],slots:[0,0]});
  const supplied={seed:2,growth:[4,3,1],slots:[1,2]};
  assert.deepEqual(parseGarden(supplied,guest),{seed:0,growth:[4,0,0],slots:[0,0]});
  assert.deepEqual(parseGarden(supplied,{rooms:[1],unlocked:[2]}),{seed:0,growth:[4,3,0],slots:[0,2]});
  assert.deepEqual(parseGarden(supplied,{rooms:[1,3,6],unlocked:[1,2]}),supplied);
  assert.deepEqual(parseGarden({...supplied,slots:[2,2]},{...guest,unlocked:[2]}).slots,[2,0]);
});
test('moving a gift swaps positions and the public window never includes local fields',()=>{
  const room='01234567-abcd-abcd-abcd-0123456789ab';
  const state={seed:1,growth:[0,4,1],slots:[1,4],name:'Private',draft:'Not shared'};
  place(state,4,0);
  const code=encodeWindow(state,room);
  assert.equal(code,'#window-1441-'+room);
  assert.deepEqual(decodeWindow(code.slice(1)),{seed:1,stage:4,slots:[4,1],room});
  for(const bad of ['window-4480','window-1411','window-2404-X','window-0201-../','window-0501']){
    assert.equal(decodeWindow(bad),null);
  }
  place(state,0,1);
  assert.equal(encodeWindow(state),'#window-1440');
  assert.ok(closeEnough(.46,.32));
  assert.equal(closeEnough(.47,.32),false);
});
test('KOC shelf covers the published edition of 59 distinct articles',async()=>{
  const rows=JSON.parse(await readFile(new URL('../journey/koc-books.json',import.meta.url),'utf8'));
  assert.equal(rows.length,59);
  assert.equal(new Set(rows.map(r=>r[2])).size,rows.length);
  for(const [title,name,url] of rows){
    assert.ok(title && name);
    assert.match(url,/^https:\/\/note\.com\/[\w]+\/n\/n[\da-f]{12}$/);
  }
});
