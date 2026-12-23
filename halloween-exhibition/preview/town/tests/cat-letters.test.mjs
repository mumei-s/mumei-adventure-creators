import test from 'node:test';
import assert from 'node:assert/strict';
import {letterIn} from '../cat-letters.js';
import {CREATOR_HOMES} from '../creator-homes.js';
import {getTownMap} from '../story-data.js';

test('every exhibition has its own town letter on a real furnishing, independent of reading progression',()=>{
 const titles=new Set(),stories=new Set();
 for(const home of CREATOR_HOMES){
  const map=getTownMap(home.interiorId),before=JSON.stringify(map);
  const {title,story,position,item}=letterIn(map);
  assert.ok(item.label&&map.furniture.includes(item));
  assert.ok(position.x>item.x&&position.x<item.x+item.w);
  assert.ok(position.z>item.z&&position.z<item.z+item.h);
  assert.equal(JSON.stringify(map),before);
  titles.add(title);stories.add(story);
 }
 assert.equal(titles.size,CREATOR_HOMES.length);
 assert.equal(stories.size,CREATOR_HOMES.length);
});
