import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {articleCast,creatorHomeProfile} from '../creator-home-profile.js';
import {compileCharacterRoster} from '../../maze/creator-runtime.js';
import {CREATOR_HOMES} from '../creator-homes.js';

const load=path=>JSON.parse(fs.readFileSync(new URL(path,import.meta.url),'utf8'));
const archive=load('../../data/archive.json');
const roster=compileCharacterRoster(archive,load('../../maze/data/creator-characters.json'));
const profile=id=>creatorHomeProfile(archive,id,roster.year);
const heroes=[roster.hero,...roster.npcs];

test('each Halloween collaboration is linked to the exact article and canonical local atlas',()=>{
 const matched=new Set();
 for(const home of CREATOR_HOMES){
  const person=profile(home.creatorId);
  for(const work of person.works){
   const actors=articleCast(roster,person,work);
   if(work.introduction){assert.deepEqual(actors,[]);continue;}
   assert.ok(actors.length,person.name);
   for(const actor of actors){
    matched.add(actor.id);
    assert.equal(actor.season,'halloween');
    assert.equal(actor.id,person.id);
    assert.equal(actor.name,person.name);
    assert.ok(actor.atlas);
    assert.deepEqual(actor.articles.map(a=>a.url),[work.url]);
    const source=heroes.find(h=>h.creatorId===person.id&&h.label===actor.characterName&&h.articleURL===work.url);
    assert.ok(source);
    assert.equal(actor.avatar,'halloween-exhibition/preview/maze/'+source.asset.src+'?v='+source.asset.sha256.slice(0,12));
    assert.notEqual(source.interactive,false);
   }
  }
 }
 assert.equal(matched.size,16);
 assert.equal(matched.has('grand_daisy8632'),false);
});

test('talking to one of two characters keeps that character and never guesses a substitute',()=>{
 const person=profile('fond_holly3483'),work=person.works[0];
 assert.equal(articleCast(roster,person,work).length,2);
 for(const actor of heroes.filter(h=>h.creatorId===person.id)){
  const result=articleCast(roster,person,work,actor.id);
  assert.deepEqual(result.map(r=>r.characterName),[actor.label]);
 }
 assert.deepEqual(articleCast(roster,person,work,'iris'),[]);
 assert.deepEqual(articleCast(roster,person,profile('ss_yr').works[0]),[]);
 assert.deepEqual(articleCast(roster,person,{...work,introduction:true}),[]);
 assert.deepEqual(articleCast(roster,profile('grand_daisy8632'),work),[]);
 assert.deepEqual(articleCast(roster,{...person,works:[]},work),[]);
});
