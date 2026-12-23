import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {createTownSession} from '../controller.js';
import {CREATOR_HOMES,getCreatorHome} from '../creator-homes.js';
import {getTownMap} from '../town-model.js';
import {createReadingJourney} from '../reading-journey.js';
import {creatorHomeProfile} from '../creator-home-profile.js';
import {createCityVisit} from '../../diorama-city/district-activities.js';
import {travelerFrames} from '../traveler-art.js';
import {playerPose} from '../../maze/rpg-art.js';

const source=readFileSync(new URL('../app.js',import.meta.url),'utf8');
const archive=JSON.parse(readFileSync(new URL('../../data/archive.json',import.meta.url),'utf8'));
const people=CREATOR_HOMES.map(home=>creatorHomeProfile(archive,home.creatorId));
const invitation=source.slice(source.indexOf('const entryURL='),source.indexOf('async function boot('));
const interaction=source.slice(source.indexOf('function applyInteraction('),source.indexOf('function contextTarget('));
function travel(query,readingJourney=createReadingJourney({people,storage:null})){
 const events=[],session=createTownSession(),location=new URL('https://example.test/preview/town/'+query);
 const context={URL,location,history:{replaceState(_,__,url){location.href=url;}},session,readingJourney,getCreatorHome,getTownMap,
  eyeCamera:{sync(){}},renderer:null,panel:{close(){}},clearInput(){},notify(){},AtelierJourney:{visit:event=>events.push(event)}};
 vm.runInNewContext(invitation+interaction+';followInvitation();',context);
 return {...context,events};
}

test('featured home links stop at the actual door and only entering earns a house stamp',()=>{
 for(const home of CREATOR_HOMES){
  const trip=travel('?creator='+home.creatorId);
  assert.equal(trip.session.target().id,home.id);
  assert.equal(trip.location.search,'');
  assert.equal(trip.events.length,0);
  trip.applyInteraction(trip.session.interact(home.id));
  assert.equal(trip.events.length,1);
  assert.equal(trip.events[0].zone,'halloween');
  assert.equal(trip.events[0].id,'house-'+home.creatorId);
  assert.equal(trip.events[0].title,home.homeLabel);
  assert.equal(trip.events[0].name,home.creatorName);
 }
 assert.equal(travel('?creator=unknown').session.snapshot().state.mapId,'lantern-town');
});

test('the cafe bookmark chooses an unread home using the local reading journal',()=>{
 const journal=createReadingJourney({people,storage:null});
 const first=journal.snapshot().selected;
 journal.openArticle(first.id,first.works[0].url);
 journal.markRead(first.id,first.works[0].url);
 const {session,location,events}=travel('?invitation=cafe',journal);
 assert.notEqual(session.target().creatorId,first.id);
 assert.equal(session.target().creatorId,journal.snapshot().selected.id);
 assert.equal(journal.snapshot().readCount,1);
 assert.equal(location.search,'');
 assert.equal(events.length,0);
});

test('town walking counts actual locomotion once, never idle frames or teleports',()=>{
 let visits=0;
 const session=createTownSession({onWalk:()=>visits++});
 for(let i=0;i<45;i++)session.tick(.05,{});
 session.visitCreatorHome(CREATOR_HOMES[0].creatorId);
 assert.equal(visits,0);
 for(let i=0;i<45;i++)session.tick(.05,{x:1,z:0});
 assert.equal(visits,1);
});

test('city activity callbacks ignore empty purchases, invalid points and restored history',()=>{
 const records=[],data=new Map();
 const storage={getItem:key=>data.get(key),setItem:(key,value)=>data.set(key,value)};
 const visit=()=>createCityVisit(storage,'guest',(...pair)=>records.push(pair.join('.')));
 const trip=visit();
 trip.remember('fair','missing');
 trip.pay();trip.add('緑茶');
 assert.equal(records.length,0);
 trip.pay();trip.setGlass(['amber','teal','indigo']);
 trip.remember('fair','wheel');trip.remember('cafe','reading');
 visit();
 assert.deepEqual(records,['market.register','mirrorRoom.glass','fair.wheel','cafe.reading']);
});

test('guest walking art uses native RPG directions and takes precedence over a preloaded rig',()=>{
 const {image,layout}=travelerFrames({width:1024,height:1024},{guest:true,atlas:true});
 const art={images:{playerAtlas:image},playerLayout:layout,travelerAtlas:true,rigs:{get:()=>({}),battle:()=>({})}};
 for(const battle of [true,false]){
  const pose=playerPose(art,'right',true,Math.PI,{battle});
  assert.equal(pose.image,image);
  assert.deepEqual(pose.frame,[512,512,256,256]);
 }
});

test('exhibition back closes a panel or returns to the plaza before leaving, and exit always saves',()=>{
 const calls=[],nodes={},session=createTownSession();
 const context={
  session,getTownMap,ready:true,panel:{open:true},
  $:id=>nodes[id]??={},
  document:{querySelectorAll:selector=>[nodes[selector]={}]},
  prepareExit(){calls.push('save');},
  closePanel(){context.panel.open=false;calls.push('close');},
  returnToTown(){session.returnToTown();calls.push('plaza');},
  AtelierNav:{install(){calls.push('install');},back(){calls.push('back');},end(){calls.push('end');}},
 };
 const navigation=source.slice(source.indexOf('function leaveExhibition('),source.indexOf("window.addEventListener('blur'"));
 vm.runInNewContext(navigation,context);
 session.visitCreatorHome(CREATOR_HOMES[0].creatorId);
 session.interact(CREATOR_HOMES[0].id);
 nodes['town-back'].onclick();nodes['town-back'].onclick();nodes['town-back'].onclick();
 assert.deepEqual(calls,['close','plaza','save','back']);
 context.panel.open=true;
 nodes['[data-town-install]'].onclick();nodes['[data-town-end]'].onclick();
 assert.deepEqual(calls.slice(4),['install','save','end']);
});
