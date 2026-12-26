import { bindStreetTouch } from './walk-touch.js';
import { flowerWalk } from './flower-walk.js?v=20261226-trails';
import {doorURL,starChart,waterLights,paintShop} from './canal-magic.js?v=20261226-trails';
import { decodeArtwork } from '../../../tower/public-directory.js?v=20261119-review';
import {streetResidents} from './residents.js?v=20261226-trails';
import { areaFor, firstScene, sceneArt } from './scene-entry.js?v=studio1';
import { canWalkFloorSegment, facilityRoute } from '../../../tower/facility-floors.js?v=20261118-city2';
import { makeWalkPad, bindWalking } from './walk-controls.js?v=202611181820';
import { avatarSnapshot, hostWalker, autoResidentWalker } from './host-avatar.js?v=20261225-guest';
import { applyDistrictLight } from './scene-time.js?v=1';
import { distance, streetAreas, walkable, walkingRoute, canWalk, snapGround, steer, landmarkAt } from './paths.js?v=studio1';
import { districtTraffic } from './traffic.js?v=202611181820';
import { cafeStory, venues, venueSpawn, venueFloor, venueWalkable } from './venues.js?v=20261118-city2';
import { vehicleStudio } from '../../../tower/vehicle-studio.js?v=20261119-scene';
import { bindActivities, createCityVisit, playgroundPose } from './district-activities.js?v=20261223-water3';
import { bindSpotIllustration } from './spot-illustration.js?v=20261204-article-confirm';
import { districtCamera, exteriorHeight } from './camera.js?v=studio1';
import { TOWER_API, OWNER_STORAGE, readWalkDraft, draftTraveler, visitor, residentTraveler, hasRoomKey, createPlayerSession } from '../../../tower/avatar-travel.js?v=20261225-guest';
import { initGameShell } from '../../../tower/game-shell.js?v=20261223-night';

const gameShell=initGameShell({page:'city'});

const el=id=>document.getElementById(id);
const root=el('district'), view=el('city-view'), world=el('city-world'), citizen=el('citizen');
const pad=makeWalkPad(), clock=el('clock'), dialog=el('place-dialog'), visit=el('visit');
let paintAvatar=()=>{};
const drawTraffic=districtTraffic(el('transit'));
let currentUrl=new URL(location.href);
// Old shared links still open their destination. The local player comes from this device.
if(currentUrl.searchParams.has('resident')){
  currentUrl.searchParams.delete('resident');
  history.replaceState(history.state,'',currentUrl);
}
if(currentUrl.searchParams.get('festival')==='1'){
  const festival=document.querySelector('.return-links .return');
  festival.href='../../../#flags';festival.textContent='← 黄金広場';
  festival.setAttribute('aria-label','黄金世代の広場に戻る');
  view.append(festival);
}
let areaId=areaFor(currentUrl);
let area=streetAreas[areaId], places=area.places;
const arrival=currentUrl.searchParams.get('arrival');
function arrivalPoint(key) {
  return Object.hasOwn(area.arrivals,key) ? area.arrivals[key] : (areaId==='canal' ? area.arrivals.station : area.arrivals.gate);
}
let spawn=arrivalPoint(arrival);
const towerHome=new URL('../../../tower/?from=diorama', location.href);
let owner;
try {owner=JSON.parse(localStorage.getItem(OWNER_STORAGE));} catch {}
const album=globalThis.AtelierJourney;
const player=createPlayerSession(()=>owner,undefined,({noteId,name,source,atlas})=>
  album?.setResident({noteId,name,avatar:source,atlas}));
// Only the explicit walk from a room preview may use an unpublished image.
const localDraft=currentUrl.searchParams.get('walker')==='draft' ? readWalkDraft() : null;
const onDraft=(!hasRoomKey(owner) || localDraft?.noteId===owner.noteId) ? localDraft : null;
window.addEventListener('storage',event=>{if(event.key===OWNER_STORAGE || event.key===null) location.reload();});
const visitTower=new URL(towerHome);
if (onDraft) {
  visitTower.searchParams.set('resume','walk');
  visitTower.hash='prompt-import';
}
let position=[...spawn], stride=0, vector=null, route=[], active=true, transition=false, overview=false;
let camera={x:0,y:0,scale:1};
let lighting='auto', lightLevel=.3, lastLight=-Infinity, lastTraffic=-Infinity, trafficSeconds=0;
let frame=0, lastTick=0, nearby='', priorTarget='';
let venueId='', venue=null, directions=[], motion=null;
let scenePending=false, sceneRequest=0, currentBackdrop;
const visits=new Map();
const spotStatus=el('place-note'), placeLink=el('place-link');
const controls=el('locations'), guide=el('venue-guide');
const defaultStreetAlt=el('city-plate').alt;
const direct=el('direct-guides');
const activityDialog=el('activity-dialog'), spotDialog=el('spot-dialog'), spotButton=el('spot-prompt');
const motionControls=el('motion-controls'), pump=el('pump-swing');
const reflections=el('mirror-reflections'), destinations=el('destination-menu');
const seatedFrame=document.createElement('canvas');
seatedFrame.className='pose-frame';
seatedFrame.setAttribute('aria-hidden','true');
seatedFrame.hidden=true;
citizen.append(seatedFrame);
const actorFrame=()=>citizen.querySelector('canvas:not(.pose-frame):not([hidden]), img:not([hidden])');
let visitStorage;
try { visitStorage=window.sessionStorage; } catch { /* A private walk still works in memory. */ }
const traveller=onDraft ? 'draft.'+onDraft.noteId : hasRoomKey(owner) ? owner.id : 'guest';
function recordCity(id,title,image){
  album?.visit({zone:'city',id,title,art:'halloween-exhibition/preview/diorama-city/'+image.replace(/^\.\//,'')});
}
starChart(album,recordCity);
const sparkle=waterLights(el('city-magic'));
// Give each stopping point its own opening sentence in the writing studio.
const localLines={
  'cafe.counter':'カップの持ち手をこちらに向けて、そっと置いてくれた。',
  'cafe.reading':'誰かの置き忘れたしおりを、コーヒーの横に並べてみた。',
  'park.bench':'ベンチに腰を下ろすと、膝のあたりまで水の光が届いた。',
  'park.lookout':'展望デッキから見下ろすと、白い船が橋の下に隠れるところだった。',
  'park.playground':'遠くでブランコの鎖がきしむ。あの音を聞くと、少しだけ走りたくなる。',
  'playground.swing':'鎖をぎゅっと握って、かかとで砂を蹴る。',
  'playground.slide':'青い滑り台の階段を、心の中で数えながらのぼった。',
  'market.drinks':'冷蔵ケースの曇ったガラスに、指先で小さな丸を描いた。',
  'market.snacks':'おやつの棚で、子どもの頃に好きだった包み紙を見つけた。',
  'market.register':'レジに並んでいるあいだも、窓の外を行く船が気になった。',
  'avenueShops.car':'ショールームで運転席に座って、両手でハンドルを握ってみる。',
  'avenueShops.bicycle':'自転車のベルを試しに鳴らすと、店の奥で誰かが返事をした。',
  'avenueShops.motorcycle':'ヘルメットをかぶると、工房の音がふっと遠くなった。',
  'fair.wheel':'ゴンドラがてっぺんに近づくにつれて、ふたりとも静かになった。',
  'fair.carousel':'白い木馬の背中で、音楽が始まるのを待った。',
  'manor.plaque':'古い案内札の文字は、いちばん下の一行だけかすれていた。',
  'manor.doorway':'重い扉の向こうで、小さな色ガラスが光を集めていた。',
  'mirrorRoom.glass':'三枚の色ガラスのうち、一枚だけひんやりと冷たい。',
  'mirrorRoom.reflection':'水盤の底に見えた雲を、指先でつついてみた。',
};
const activityTitles={
  'cafe.counter':'水辺のカフェでコーヒーを一杯','cafe.reading':'窓辺に残されたしおり',
  'park.bench':'水盤のそばでひと休み','park.dusk':'展望デッキからの夕景','park.night':'展望デッキからの夜景',
  'playground.swing':'運河沿いのブランコ','playground.slide':'青い滑り台',
  'market.register':'水辺のコンビニでお買い物','manor.plaque':'屋敷の古い案内札','mirrorRoom.glass':'水鏡に灯した三色のガラス',
  'fair.wheel':'観覧車から見た運河','fair.carousel':'メリーゴーラウンドの白い木馬','fair.coach':'灯りの下の馬車席',
};
// A shared gesture ties the illustration to the scenery, leaving the two
// characters' appearance and voice to the resident and article references.
const sharedScenes={
  tower:'花びらの舞う石畳で一枚の地図を広げ、次に行く建物を二人で探す。',
  canal:'街路樹の灯りの下、一人が運河を指さし、もう一人が船の明かりを目で追う。',
  cafe:'カウンター越しに一人が湯気の立つカップを差し出し、もう一人が両手で受け取る。',
  'cafe.reading':'窓を走る電車の光を背に、開いた本から顔を上げ、向かいの相手にしおりを見せる。',
  park:'水盤のそばの木のベンチに二人で腰掛け、水の反射が足元を行き来する。',
  'park.lookout':'デッキの欄干から、一人が見つけた白い船を二人で見送る。',
  'park.playground':'並木の向こうに揺れるブランコを見つけ、先を歩く一人が振り向いて手招きする。',
  playground:'シャボン玉を追いながら、隣り合う二台のブランコで足を伸ばす。',
  'playground.slide':'青い滑り台を滑り降りた一人と、横で待っていた相手がハイタッチする。',
  market:'おやつの棚で、互いにそっくりな包みを選んだことに気づいて笑い合う。',
  'market.drinks':'冷蔵棚の曇ったガラスに一人が小さな丸を描き、相手がその丸をのぞき込む。',
  'market.register':'窓に運河の光が映るレジで、買ったばかりの飲み物を一本ずつ分ける。',
  avenueShops:'木の作業台で二人が塗装の色見本を並べ、工房のバイクと見比べる。',
  'avenueShops.car':'一人がショールームの車の運転席に座り、開いた窓から相手に顔を向ける。',
  'avenueShops.bicycle':'一人が自転車のハンドルを支え、もう一人がベルを鳴らしてみる。',
  fair:'ランタンが昇る夜空を背景に、二人で観覧車の一番高いゴンドラを見上げる。',
  'fair.carousel':'白い木馬に乗って手を振る一人と、柵の外からその瞬間を写真に収める相手。',
  manor:'濡れた石畳に映るランプのそば、古い案内札の小さな文字を二人で読み解く。',
  'manor.doorway':'屋敷の扉を押さえて振り返る一人と、明るい玄関へ一歩踏み出す相手。',
  mirrorRoom:'窓の光に二枚の色ガラスを重ねて、二人で新しい色を見つける。',
  'mirrorRoom.reflection':'一人が指先で水盤に触れ、二人の映り込みが波紋でほどける瞬間。',
};
const journey=createCityVisit(visitStorage,traveller,(district,point)=>{
  const title=activityTitles[district+'.'+point];
  if(title)recordCity(district+'-'+point,title,point==='wheel'?'./assets/ferris-view.webp':venues[district].image);
});
const activities=bindActivities(activityDialog,{
  journey,recordCity,
  openArticle:()=>openSpot(true),
  motionAllowed:gameShell.motionAllowed,
  avatar:pose=>{
    paintAvatar(stride,false,pose==='saddle'?-1:0,pose==='saddle'?0:1);
    return avatarSnapshot(actorFrame(),pose,{host:activeSpotActor?.host===true});
  },
  status:text=>cue(text),
});
const showSpotPrompt=bindSpotIllustration(spotDialog);
const blocked=()=>transition || scenePending ||
  (Boolean(root.dataset.walkerState)&&root.dataset.walkerState!=='ready') ||
  Boolean(motion) || Boolean(document.querySelector('dialog[open]'));
document.addEventListener('atelier:menu-open',()=>{destinations.open=false;stopWalking();});
window.addEventListener('atelier:maker',event=>{
  if(!event.detail?.open)return;
  stopWalking();destinations.open=false;
});
// Give feedback for actions and errors, but never cover the scene with
// permanent instructions while a pointer or key is in use.
let cueTimer;
function cue(text,delay=3200){
  spotStatus.textContent=text;
  spotStatus.classList.add('cue');clearTimeout(cueTimer);
  cueTimer=setTimeout(()=>spotStatus.classList.remove('cue'),delay);
}

function warmDestination(place) {
  if(!place || navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType || ''))return;
  const source=place.venue ? venues[place.venue].image : place.cross ? streetAreas[place.cross.area].image : place.image;
  if(source)sceneArt(source,'low');
}

async function loadBackdrop(id, source, alt) {
  const request=++sceneRequest;
  currentBackdrop={id,source,alt};
  const message=el('scene-load-status'), retry=el('retry-scene');
  const item=sceneArt(source,'high'), image=item.image, previous=el(id);
  if(previous!==image){
    image.className=previous.className;
    image.width=previous.width; image.height=previous.height;
    image.id=id;
    image.hidden=false;
    const slot=previous.closest('picture') || previous;
    slot.replaceWith(item.frame);
  }
  image.alt=alt;
  message.textContent='風景を読み込んでいます…';
  message.hidden=item.decoded;
  retry.hidden=true;
  scenePending=!item.decoded;
  updateVisit();
  function arrive(){
    if(request!==sceneRequest)return;
    message.hidden=true;
    if(id==='venue-plate'&&venue)recordCity(venueId,venue.title,source);
  }
  if(item.decoded)return arrive();
  let timer;
  try {
    await Promise.race([item.ready,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('timeout')),12000);})]);
    arrive();
  } catch {
    if(request!==sceneRequest)return;
    item.discard();
    message.textContent='風景を読み込めませんでした。再読み込みできます。';
    retry.hidden=false;
  } finally {
    clearTimeout(timer);
    if(request===sceneRequest){scenePending=false;updateVisit();}
  }
}
el('retry-scene').addEventListener('click',()=>{
  if(currentBackdrop)void loadBackdrop(currentBackdrop.id,currentBackdrop.source,currentBackdrop.alt);
});

function showStreet() {
  if(!el('shopfront-art').hasAttribute('src'))el('shopfront-art').src='./assets/shopfronts.webp';
  streetPeople.scene(area,false);
  flowers.scene(areaId,area,false);
  void loadBackdrop('city-plate',area.image,area.alt || defaultStreetAlt);

}
function setAreaInfo() {
  el('district-title').textContent=area.title;
  world.dataset.area=areaId;
  document.title=area.title+'｜Atelier Tower';
}
setAreaInfo();

const streetPeople=streetResidents(el('street-residents'),el('street-roster'),{
  refreshButton:el('street-refresh'),cue,
  closeMap(){destinations.open=false;stopWalking();},
  sceneInfo(){
    const point=(venue?.spots ?? places)[nearby];
    const setting=venue || area;
    const place=[setting.title,point?.label].filter(Boolean).join('・');
    const gesture=sharedScenes[venueId+'.'+nearby] || sharedScenes[venueId||areaId];
    const scene=[point?.alt || setting.alt || defaultStreetAlt,gesture].filter(Boolean).join('。');
    return {place,scene,image:new URL(point?.image||setting.image,location.href).href};
  },
});
let activeSpotActor=null, walkerRequest=0;
async function chooseWalker() {
  const request=++walkerRequest;
  let actor=draftTraveler(onDraft) || visitor, keyNotice='';
  citizen.hidden=true;
  root.dataset.walkerState='loading';
  updateVisit();
  el('retry-walker').hidden=true;
  if(!onDraft && hasRoomKey(owner)){
    el('walker-name').textContent='部屋の鍵を確認中…';
    try{
      const room=await player.load();
      if(room) actor=residentTraveler(room);
      else keyNotice='部屋の鍵を確認できません。本人の部屋で鍵を再発行できます。';
    }catch{throw new Error('部屋の鍵を確認できませんでした。');}
  }
  if(request!==walkerRequest)return;
  activeSpotActor=actor;
  streetPeople.setPlayer(actor);
  showSpotPrompt.updateActor(actor);
  const image=new Image();
  image.alt=actor.name;image.draggable=false;
  if(actor.custom && actor.source.startsWith(TOWER_API))image.crossOrigin='anonymous';
  image.src=actor.source;
  let timer;
  try{
    await Promise.race([decodeArtwork(image),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('walker')),12000);})]);
  }finally{clearTimeout(timer);}
  if(request!==walkerRequest)return;
  citizen.replaceChildren(image,seatedFrame);
  paintAvatar=actor.host ? hostWalker(image) : autoResidentWalker(image,{atlas:actor.atlas});
  paintAvatar(stride,false);
  if(paintAvatar.ready){
    try{
      const visible=await Promise.race([paintAvatar.ready,new Promise(resolve=>{timer=setTimeout(()=>resolve(false),12000);})]);
      if(!visible)throw new Error('歩行画像を準備できませんでした。');
    }finally{clearTimeout(timer);}
  }
  if(request!==walkerRequest)return;
  el('walker-name').textContent=actor.name+(keyNotice?' · '+keyNotice:'');
  const link=el('walker-room'),home=new URL(visitTower);
  if(actor.id)home.searchParams.set('room',actor.id);
  else if(!onDraft){home.search='';home.hash='prompt-play';}
  link.href=home.href;link.textContent=actor.id?'自分の部屋に戻る':onDraft?'部屋の下見に戻る':'自分のアバターをつくる';
  root.dataset.walkerState='ready';
  updateVisit();
  citizen.hidden=false;
  el('retry-walker').hidden=!keyNotice;
}

function failedWalker() {
  root.dataset.walkerState='error';
  updateVisit();
  el('walker-name').textContent='アバターを読み込めませんでした';
  cue('アバターを読み込めませんでした。「行き先・案内」の「街の情報」で再読み込みできます。',5600);
  el('retry-walker').hidden=false;
}
el('retry-walker').addEventListener('click',()=>void chooseWalker().catch(failedWalker));

el('pad-dock').append(pad);
const quick=el('quick-stops'),shopDoor=el('shop-directory');
function quickStops(){
  const targets=directions;
  quick.replaceChildren();
  const intro=document.createElement('strong');intro.textContent=(venue?.title||area.title)+'で行き先を選ぶ';
  quick.append(intro);
  for(const [id,p] of targets){
    const button=document.createElement('button');
    button.type='button';
    button.textContent=({tower:'マンション',shops:'ショップ前',avenue:'中央大通り'})[id]||p.label;
    button.dataset.stop=id;button.dataset.headTo=id;
    button.addEventListener('click',()=>{
      destinations.open=false;
      if(id===nearby&&!route.length){openPlace();return;}
      warmDestination(p);goTo(p.point);
    });
    quick.append(button);
  }
  quick.append(shopDoor);
}
const mapLabels={
  tower:'マンション',shops:'お店',gate:'時空の門',park:'公園',waterfront:'デッキ',
  canalGate:'運河へ',marketGate:'高架の先',stationGate:'高架へ',bridgeGate:'橋へ',
  canopy:'市場',avenue:'お店',market:'コンビニ',manor:'屋敷',waterside:'水辺',fair:'遊園地',southCourt:'回遊広場',
};
function renderLocations() {
  lastLabelFrame='';
  directions=Object.entries(venue?.spots ?? places);
  controls.replaceChildren();quickStops();
  for (const [id,place] of directions) {
    const pin=document.createElement('button');
    pin.type='button';
    pin.className='location';
    pin.dataset.location=id;
    pin.textContent=place.label;
    pin.setAttribute('aria-label',place.label);
    if(!venue)pin.dataset.short=mapLabels[id]||place.label;
    const leader=document.createElement('i');leader.className='map-leader';pin.append(leader);
    pin.style.left=place.sign[0]+'px';
    pin.style.top=place.sign[1]+'px';
    pin.addEventListener('click',()=>{
      if (nearby===id&&!route.length) openPlace();
      else {warmDestination(place);goTo(place.point);}
    });
    pin.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')warmDestination(place);},{once:true});
    controls.append(pin);
  }
  guide.setAttribute('aria-label',`${venue?.title ?? area.title}の行き先`);
  direct.replaceChildren();
  const shortcuts=document.createElement('div');
  shortcuts.className='direct-doors';
  for(const [label,place,canal] of [
    ['運河の広場','street.waterside',true],['遊園地','fair.wheel',true],['コンビニ','market.snacks',true],
    ['水鏡の屋敷','manor.plaque',true],['水辺のカフェ','cafe.counter',false],['遊具広場','playground.swing',false],
    ['水辺のデッキ','street.waterfront',false],['水辺の公園','park.bench',false],
  ]){
    const link=document.createElement('a');
    link.textContent=label;link.href=doorURL(place,canal);shortcuts.append(link);
  }
  const heading=document.createElement('strong');heading.textContent='魔法の扉でひとっとび';
  direct.append(heading,shortcuts);
  for(const [label,href] of [['黄金世代の広場へ','../../../#flags'],['マンションへ','../../../tower/?from=diorama'],['天文台で遊ぶ','../../../observatory/'],['企画の広場へ','../../../#events'],['思い出アルバム','../../../#album'],['ハロウィンの作家街へ','../town/?arrival=future-gate'],['ハロウィンの宮殿へ','../?theme=halloween']]){
    const link=document.createElement('a');
    link.textContent=label;
    link.href=href;
    direct.append(link);
  }
}

let lastLabelFrame='';
function placeSigns(width,height) {
  const {x,y,scale}=camera;
  const frame=[width,height,x|0,y|0,scale,position[0]|0,position[1]|0,nearby,overview,view.dataset.target].join(':');
  if(lastLabelFrame===frame)return;
  lastLabelFrame=frame;
  const header=el('overview-title');
  header.hidden=!overview||y<131;
  el('overview-key').hidden=!overview||y<101;
  if(!header.hidden)header.textContent='行き先をタップして移動';
  const foot=position[1]*scale+y,playerX=position[0]*scale+x;
  const head=foot-actorHeight(position[1])*scale;
  const occupied=[[playerX-21,head-17,playerX+21,foot+9]];
  // Don't cover a shop door or a collectible. The map and street share the
  // same hit targets, independently of the scene's scale.
  if(!venue){
    const [sx,sy]=areaId==='canal'?[640,306]:[655,288];
    occupied.push([x+scale*(sx-95),y+scale*(sy-15),x+scale*(sx+95),y+scale*(sy+15)]);
    for(const item of world.querySelectorAll('.wildflower:not([hidden])')){
      const fx=x+parseFloat(item.style.left)*scale,fy=y+parseFloat(item.style.top)*scale;
      occupied.push([fx-15,fy-24,fx+15,fy+14]);
    }
  }
  const pins=Array.from(controls.children);
  const sizes=pins.map(pin=>[pin.offsetWidth,pin.offsetHeight]);
  // Keep the walking view clear. The overview and the guide show the full map.
  let remaining=overview?pins.length:width<600?2:4;
  const ordered=[...pins.keys()];
  if(!overview)ordered.sort((a,b)=>distance(position,directions[a][1].point)-distance(position,directions[b][1].point));
  for(const index of ordered){
    const pin=pins[index];
    if(!overview&&(!remaining||pin.classList.contains('near')||
        (view.dataset.target&&!pin.classList.contains('bound')))){
      pin.style.visibility='hidden';continue;
    }
    const [w,h]=sizes[index],{sign}=directions[index][1];
    const cx=x+sign[0]*scale,cy=y+sign[1]*scale;
    let visible=false;
    if(cx>=0&&cx<=width&&cy>=0&&cy<=height){
      const middle=Math.min(width-w/2-5,Math.max(w/2+5,cx));
      const top=Math.min(height-h-56,Math.max(height<250?6:56,cy-h));
      // Closest unoccupied label slot first. Farther destinations are always
      // available from 行き先, even on the smallest landscape displays.
      const rows=overview?[0,-1,1,-2,2,-3,3]:[0,-1,1];
      for(const row of rows){
        const left=middle-w/2,t=top+row*(h+4);
        if(t<5||t+h>height-55)continue;
        if(t<54&&(left<182||left+w>width-94))continue;
        if(occupied.some(([a,b,c,d])=>left<c+2&&left+w>a-2&&t<d+2&&t+h>b-2))continue;
        occupied.push([left,t,left+w,t+h]);
        pin.style.transform='translate(-50%,-100%) translate('+Math.round(middle-cx)+'px,'+Math.round(t+h-cy)+'px)';
        const leader=pin.lastElementChild;
        const drop=cy-(t+h);
        leader.hidden=!overview||Math.abs(drop)<h*.9;
        if(!leader.hidden){
          leader.style.height=(drop>0?drop:Math.max(0,-drop-h))+'px';
          leader.style.top=drop>0?'100%':'auto';
          leader.style.bottom=drop>0?'auto':'100%';
        }
        visible=true;remaining--;break;
      }
    }
    pin.style.visibility=visible?'':'hidden';
  }
}
function centerCamera(elapsed=1) {
  const width=view.clientWidth,height=view.clientHeight;
  if (!width || !height) return;
  const focus=motion?.pose ?? position;
  const target=districtCamera({width,height,position:focus,overview,inside:Boolean(venue)});
  if (view.dataset.scale && camera.scale===target.scale &&
      Math.abs(target.x-camera.x)<.02 && Math.abs(target.y-camera.y)<.02) {placeSigns(width,height);return;}
  const follow=1-Math.exp(-Math.max(0,elapsed)*16);
  camera={x:camera.x+(target.x-camera.x)*follow,y:camera.y+(target.y-camera.y)*follow,scale:target.scale};
  world.style.transform=`translate(${camera.x.toFixed(2)}px,${camera.y.toFixed(2)}px) scale(${camera.scale.toFixed(4)})`;
  world.style.setProperty('--world-scale',String(camera.scale));
  world.style.setProperty('--marker-scale',String(1/camera.scale));
  view.dataset.scale=camera.scale.toFixed(4);
  placeSigns(width,height);
}

function showPlaceLink(link=venue?.link) {
  placeLink.hidden=!link;
  if (!link) {placeLink.removeAttribute('href');return;}
  placeLink.textContent=link.label;
  placeLink.href=link.href;
}

// The scenery may decode before the walking sprite. Keep the action unavailable
// until openPlace can actually accept the first tap.
function updateVisit() {
  visit.disabled=scenePending || root.dataset.walkerState!=='ready' || Boolean(motion) || (!nearby&&!album);
}
function updateLocation() {
  const closest=directions.reduce((best,[id,place])=>{
    const gap=distance(position,place.point);
    return gap<best.distance ? {id,distance:gap} : best;
  },{id:'',distance:Infinity});
  nearby=closest.distance<=(venue ? 55 : 46) ? closest.id : '';
  if (nearby===priorTarget||route.length) return;
  spotStatus.classList.remove('cue');
  priorTarget=nearby;
  const place=(venue?.spots ?? places)[nearby];
  el('place-name').textContent=place?.label ?? '';
  spotStatus.textContent=nearby==='tower' ? '見学室とフロア案内はマンションの中にあります。' :
    venue?.note ?? '道をタップで自動歩行。画面をなぞると自由に歩けます。';
  visit.textContent=place?.action ?? '星図から選ぶ';
  updateVisit();
  spotButton.hidden=!(place || venue);
  for (const pin of controls.children) pin.classList.toggle('near',pin.dataset.location===nearby);
  for (const item of quick.querySelectorAll('[data-stop]'))
    item.setAttribute('aria-current',String(item.dataset.stop===nearby));
  showPlaceLink();
}

function actorHeight(y) {
  return venue ? venue.scale[0]+(y-451)*venue.scale[1] : exteriorHeight(y);
}

function drawWalker(point,dx,dy,moving=false,groundY=point[1]) {
  citizen.style.left=point[0]+'px';
  citizen.style.top=point[1]+'px';
  citizen.dataset.position=point.map(n=>n.toFixed(1)).join(',');
  citizen.style.setProperty('--actor-height',`${actorHeight(groundY).toFixed(1)}px`);
  paintAvatar(stride,moving,dx,dy);
}
function paint(dx=0,dy=0,moving=false) {
  drawWalker(position,dx,dy,moving);
  updateLocation();
}
function clearStep(start,end){
  return venue?canWalkFloorSegment(venueFloor(venue),start,end):canWalk(start,end,area);
}
function steerTo(start,direction,step) {
  return steer(start,direction,step,area,venue?.floorPolygon,clearStep);
}
let routeName='',total=0,sticking=1;
function leftToWalk() {
  return route.reduce((sum,point,i)=>sum+distance(point,i?route[i-1]:position),0);
}
function reportWalk(){
  if(!route.length){
    if(!view.dataset.target)return;
    delete view.dataset.target;delete root.dataset.marching;
    el('walk-meter').hidden=true;
    spotButton.disabled=Boolean(motion);
    priorTarget=null;updateLocation();
    for(const item of [...controls.children,...quick.children])item.classList.remove('bound');
    return;
  }
  const meter=el('walk-meter');
  const fraction=Math.min(100,Math.floor(100*(1-leftToWalk()/total)));
  if(meter.value!==fraction)meter.value=fraction;
  if(el('place-name').textContent!==routeName)el('place-name').textContent=routeName;
  const label='自動で移動中。方向パッドで自由に歩けます。';
  if(spotStatus.textContent!==label)spotStatus.textContent=label;
  if(visit.textContent!=='立ち止まる')visit.textContent='立ち止まる';
  spotButton.disabled=true;visit.disabled=false;
}
function stopWalking(){
  steering.reset();movement.reset();
  route=[];vector=null;
  reportWalk();
}
function goTo(point,title) {
  if(blocked())return;
  const next=venue?facilityRoute(venueFloor(venue),position,point):walkingRoute(position,point,area);
  if(!next.length)return;
  stopWalking();
  if(distance(position,point)<.2){if(!venue)flowers.check(position);return;}
  route=next;total=leftToWalk();
  const target=directions.find(([,p])=>distance(p.point,point)<1);
  routeName=title||target?.[1].label||'指定した場所';
  view.dataset.target=target?.[0]||'floor';
  root.dataset.marching='true';
  el('walk-meter').hidden=false;
  for(const item of [...controls.children,...quick.children]){
    item.classList.toggle('bound',Boolean(target)&&(item.dataset.stop||item.dataset.location)===target[0]);
  }
  reportWalk();run();
}
function walkVector(value,weight=1) {
  vector=value;sticking=weight;
  if(vector){
    route=[];reportWalk();run();
  }
}
const movement=bindWalking(root,pad,{
  blocked,change:walkVector,
  step(direction) {
    // A tap advances in small valid steps. It must never take an automatic
    // detour around a building, even if the floor on the far side is close.
    let next=position;
    for(let i=0;i<6;i++)next=steerTo(next,direction,3);
    if(next!==position&&clearStep(position,next))goTo(next);
  },
});
const flowers=flowerWalk({
  root,world,menu:destinations,album,recordCity,
  readers:()=>streetPeople.readers(),stop:stopWalking,go:goTo,
});
const steering=bindStreetTouch(view,{
  blocked,change:walkVector,
  closeMenu(){if(!destinations.open)return false;destinations.open=false;return true;},
  go(x,y){
    const bounds=view.getBoundingClientRect();
    const point=[(x-bounds.left-camera.x)/camera.scale,(y-bounds.top-camera.y)/camera.scale];
    const reach=Math.min(42,25/camera.scale);
    const flower=flowers.snap(point,Math.max(14,22/camera.scale));
    if(flower){goTo(flower,'花の咲く場所');return;}
    // A tap on the lens approaches it. Only its action button changes towns.
    if(!venue&&areaId==='tower'&&Math.hypot((point[0]-220)/38,(point[1]-449)/39)<1){
      goTo(places.gate.point);
      return;
    }
    if(distance(position,point)<Math.min(22,14/camera.scale)){stopWalking();return;}
    let target;
    for(const [,place] of directions){
      if(distance(point,place.point)<=reach&&(!target||distance(point,place.point)<distance(point,target.point)))target=place;
    }
    if(target){warmDestination(target);goTo(target.point);return;}
    const inside=venue?venueWalkable(point,venue):walkable(point,area);
    if(!inside&&!venue){
      const building=places[landmarkAt(areaId,point)];
      if(building){warmDestination(building);goTo(building.point);return;}
    }
    const aim=inside?point:snapGround(point,area,venue?.floorPolygon,Math.min(94,94/camera.scale));
    if(aim)goTo(aim);
    else{
      stopWalking();
      cue('「全景」で光る道や建物をタップしてみよう。',2200);
      const cursor=el('outside-path');
      cursor.style.left=x-bounds.left+'px';cursor.style.top=y-bounds.top+'px';
      cursor.hidden=false;
      clearTimeout(cursor.timer);cursor.timer=setTimeout(()=>{cursor.hidden=true;},900);
    }
  },
});
function finishMotion(exit) {
  const current=motion;
  const restoreFocus=motionControls.contains(document.activeElement);
  motion=null;
  motionControls.hidden=true;
  delete view.dataset.playing;
  updateVisit();
  spotButton.disabled=false;
  delete citizen.dataset.seated;
  seatedFrame.hidden=true;
  citizen.style.removeProperty('--actor-tilt');
  if (exit) position=exit;
  paint(0,1);
  if (restoreFocus) view.focus({preventScroll:true});
  spotStatus.textContent=current.kind==='swing' ? 'ブランコから降りました。運河のほうから風が吹いてきます。' :
    current.kind==='bench' ? 'ベンチから立ち上がりました。' : '滑り台から降りました。';
}

function startMotion(kind) {
  motion={kind, started:0, elapsed:0, origin:[...position], pumpTimes:[]};
  if (!gameShell.motionAllowed()) {
    finishMotion(playgroundPose(motion,motion.started+10000).exit);
    return;
  }
  visit.disabled=true;
  spotButton.disabled=true;
  motionControls.hidden=false;
  view.dataset.playing=kind;
  pump.hidden=kind!=='swing';
  pump.disabled=false;
  spotStatus.textContent=kind==='swing' ? 'ブランコに乗りました。「もうひとこぎ」で振れ幅が大きくなります。' :
    kind==='bench' ? 'ベンチに腰をかけました。' :
    '階段を上って、青い滑り台をすべります。';
  (kind==='swing' ? pump : el('end-motion')).focus({preventScroll:true});
}

function animateMotion(time) {
  const { pose, seated, tilt=0, facing, done, exit, groundY }=playgroundPose(motion,time);
  if (done) {finishMotion(exit);return;}
  if (motion.pose && !seated) stride+=distance(motion.pose,pose)/13;
  motion.pose=pose;
  citizen.dataset.seated=String(Boolean(seated));
  citizen.style.setProperty('--actor-tilt',tilt+'deg');
  drawWalker(pose,...facing,!seated,groundY);
  if (seated && seatedFrame.hidden) {
    const poseImage=avatarSnapshot(actorFrame(),'sit',{host:activeSpotActor?.host===true});
    if (poseImage) {
      seatedFrame.dataset.poseArt=poseImage.dataset.poseArt;
      seatedFrame.width=poseImage.width;
      seatedFrame.height=poseImage.height;
      seatedFrame.getContext('2d').drawImage(poseImage,0,0);
      seatedFrame.hidden=false;
    }
  }
}

let streetDistance=0;
function run() {
  if (!frame && active && !document.hidden) frame=requestAnimationFrame(tick);
}
function tick(time) {
  frame=0;
  if (!active || document.hidden) {lastTick=0;return;}
  const elapsed=lastTick ? Math.min(.12,(time-lastTick)/1000) : .016;
  lastTick=time;
  if (time-lastLight>650) {
    const update=applyDistrictLight(root,lighting);
    lightLevel=update.night;
    root.style.setProperty('--deep-night',String(Math.max(0,(lightLevel-.72)/.28)));
    clock.textContent=update.time;
    lastLight=time;flowers.day();
  }
  if(!venue)streetPeople.tick(position,elapsed,gameShell.motionAllowed()&&!document.querySelector('dialog[open]'));
  if(!venue&&areaId==='tower'){
    const drive=gameShell.motionAllowed()&&!document.querySelector('dialog[open]');
    if(drive)trafficSeconds+=elapsed;
    if((drive||lastTraffic===-Infinity)&&time-lastTraffic>34){
      drawTraffic(trafficSeconds,lightLevel);
      lastTraffic=time;
    }
  }
  if (motion) {
    if (!gameShell.motionAllowed()) finishMotion(playgroundPose(motion,10000).exit);
    else if (!document.querySelector('dialog[open]')) {
      motion.elapsed+=elapsed;
      animateMotion(motion.elapsed*1000);
    }
  }
  else if (!blocked() && (vector || route.length)) {
    const target=route[0];
    const direction=vector || [target[0]-position[0],target[1]-position[1]];
    const length=Math.hypot(...direction);
    // Integrate short substeps on slow devices. A hand-controlled turn follows
    // the edge, while an automatic route always uses its validated segment.
    const speed=(vector?128*sticking:venue?185:182)*gameShell.preferences.speed;
    const step=Math.min(elapsed*speed,vector ? Infinity : length);
    const start=position;
    if(vector){
      const parts=Math.ceil(step/3);
      for(let i=0;i<parts;i++)position=steerTo(position,direction,step/parts);
    }else if(length-step<.01){position=[...target];route.shift();}
    else position=position.map((n,i)=>n+direction[i]*step/length);
    const dx=position[0]-start[0],dy=position[1]-start[1];
    const advance=Math.hypot(dx,dy);
    if(!venue&&advance)flowers.check(position);
    if(!venue&&streetDistance<60){
      streetDistance+=advance;
      if(streetDistance>=60)recordCity('walk-'+areaId,area.title+'を散策',area.image);
    }
    stride+=advance/(venue ? 13 : Math.max(8,actorHeight(position[1])*.25));
    // Plant both feet on the arrival frame, even when animation is paused.
    paint(dx,dy,advance>0 && Boolean(vector || route.length));
  } else {
    paintAvatar(stride,false);
  }
  reportWalk();
  sparkle(time,venueId||areaId,position,route,gameShell.motionAllowed()&&!document.querySelector('dialog[open]'),Boolean(vector),venue?.floorPolygon||area,overview);
  centerCamera(elapsed);
  run();
}

function setCamera(whole) {
  overview=whole;
  view.dataset.camera=overview?'overview':'walk';
  el('camera').setAttribute('aria-pressed',String(overview));
  el('camera').textContent=overview?'歩く視点へ':'全景を見る';
  centerCamera();
}

function changeVenue(id, districtArrival) {
  destinations.open=false;
  if (id===venueId && !districtArrival) return;
  if (motion) finishMotion();
  for (const open of [dialog,activityDialog,spotDialog,el('shop-dialog'),el('bookmark')]) if (open.open) open.close();
  if(!districtArrival)visits.set(areaId+':'+venueId,{position:[...position],overview});
  stopWalking();
  venueId=id;
  venue=venues[id] ?? null;
  const last=districtArrival || visits.get(areaId+':'+id);
  position=[...(last?.position ?? (venue ? venueSpawn : spawn))];
  el('district-scene').hidden=Boolean(venue);
  el('venue-plate').hidden=!venue;
  if (venue) {
    streetPeople.scene(area,true);
    flowers.scene(areaId,area,true);
    void loadBackdrop('venue-plate',venue.image,venue.alt);
    if(id==='mirrorRoom')activities.restoreGlass(showReflections);
    world.dataset.venue=id;
  } else {
    delete world.dataset.venue;
    showStreet();
  }
  const leave=el('leave-venue');
  leave.hidden=!venue;
  shopDoor.hidden=Boolean(venue);
  leave.textContent=venue?.parent==='manor' ? '← 屋敷の外に戻る' : venue?.parent ? '← 公園に戻る' : '← 街に戻る';
  el('district-title').textContent=venue?.title ?? area.title;
  view.setAttribute('aria-label',`${venue?.title ?? area.title}。方向パッド、矢印キー、床のタップで歩けます。`);
  priorTarget=null;
  renderLocations();
  setCamera(last?.overview ?? false);
  paint(0,-1);
  if (window.scrollY) window.scrollTo(0,0);
  view.focus({preventScroll:true});
}

function switchDistrict(url, saved) {
  areaId=areaFor(url);
  streetDistance=0;
  currentUrl=url;
  area=streetAreas[areaId];
  places=area.places;
  spawn=arrivalPoint(url.searchParams.get('arrival'));
  setAreaInfo();
  lastTraffic=-Infinity;
  changeVenue('',saved || {position:spawn,overview:false});
}

function enterVenue(id) {
  history.pushState({dioramaVenue:id},'');
  changeVenue(id);
}

const shops=el('shop-dialog');
shopDoor.addEventListener('click',()=>{
  destinations.open=false;
  shops.querySelector('img').src='./assets/shopfronts.webp';
  stopWalking();shops.showModal();
});
function enterShop(event){
  const door=event.target.closest('[data-shop]');
  if(!door)return;
  const kind=door.dataset.shop,shop=venues.avenueShops.spots[kind];
  if(!shop?.vehicle)return;
  if(shops.open)shops.close();
  history.replaceState({...history.state,streetReturn:{position:[...position],overview}},'');
  const url=new URL(location.href);url.searchParams.set('spot','avenueShops.'+kind);
  history.pushState({dioramaVenue:'avenueShops',shop:kind},'',url);
  currentUrl=url;changeVenue('avenueShops');
  position=[...shop.point];paint(0,-1);centerCamera();
}
shops.addEventListener('click',enterShop);
el('street-shops').addEventListener('click',enterShop);

function setLighting(mode) {
  lighting=mode;
  el('lighting').textContent='光景 '+{auto:'自動',dusk:'夕景',night:'夜景'}[lighting];
  lastLight=lastTraffic=-Infinity;
  run();
}

function openPlace() {
  if(blocked())return;
  if(route.length){stopWalking();return;}
  if(!nearby){el('stars-open').click();return;}
  stopWalking();
  const place=(venue?.spots ?? places)[nearby];
  if (place.venue) {
    enterVenue(place.venue);
    return;
  }
  if (venue) {
    if (place.vehicle) {
      recordCity('shop-'+place.vehicle,place.label,venue.image);
      activities.openVehicle(place.label,paintShop(vehicleStudio(place.vehicle,{id:activeSpotActor?.noteId}),place.vehicle,recordCity),place.vehicle);
      return;
    }
    if (!(place.ride || nearby==='lookout')) journey.remember(venueId,nearby);
    if (place.shelf) activities.openShelf(place.shelf,place.label,()=>goTo(venue.spots.register.point));
    if (place.ride) activities.openRide(place.ride,place.label);
    if (place.motion) startMotion(place.motion);
    if (place.lamp) activities.openGlass(place.label,showReflections);
    if (place.reflection)cue(activities.reflectionStatus());
    if (place.description) showDescription(place);
    if (nearby==='counter') activities.openLatte(()=>goTo(venue.spots.reading.point));
    if (nearby==='counter') spotStatus.textContent='コーヒーを受け取りました。窓辺の読書席に、誰かのしおりが置いてあります。';
    if (nearby==='reading') {
      spotStatus.textContent='しおりの裏に、小さく部屋番号が書かれていました。マンションの掲示板に手がかりがありそうです。';
      showPlaceLink(cafeStory);
      const lastRead=album?.events().find(event=>event.zone==='halloween'&&event.id.startsWith('read-')&&event.url);
      if(lastRead){
        const author=new URL(lastRead.url).pathname.split('/')[1];
        el('bookmark-message').textContent=lastRead.name+'のハロウィン作品に挟んだしおり。別企画の作家街や宮殿に戻れます。';
        el('bookmark-palace').href='../?theme=halloween&creator='+encodeURIComponent(author);
      }
      el('bookmark-tower').href=cafeStory.href;
      el('bookmark').showModal();
    }
    if (nearby==='bench'&&motion?.kind==='bench') spotStatus.textContent='ベンチに座って水盤に映る光を眺めています。右奥のデッキからは街全体を見渡せます。';
    if (nearby==='lookout') {
      setLighting(lighting==='night'?'dusk':'night');
      journey.remember('park',lighting);
      cue(lighting==='night' ? '夜景。窓明かりと駅の光が運河に映っています。' : '夕景。塔の向こうに夕方の空が残っています。');
    }
    return;
  }
  if (place.link || place.cross) {
    const destination=place.cross ? new URL(currentUrl) : new URL(nearby==='tower' ? visitTower : place.link,location.href);
    if (place.cross) {
      destination.searchParams.delete('spot');
      if (place.cross.area==='tower') destination.searchParams.delete('area');
      else destination.searchParams.set('area',place.cross.area);
      destination.searchParams.set('arrival',place.cross.arrival);
    }
    if(place.cross){
      history.replaceState({...history.state,streetReturn:{position:[...position],overview}},'');
      history.pushState({dioramaVenue:''},'',destination);
      switchDistrict(destination);
    } else {
      transition=true;
      const veil=el('passage');
      veil.textContent=nearby==='gate'?'ハロウィンの作家街へ':'Atelier Towerへ';
      veil.hidden=false;
      location.assign(destination);
    }
    return;
  }
  showDescription(place);
}

function showReflections(colors) {
  [...reflections.children].forEach((ray,index)=>ray.style.setProperty('--glass-light',colors[index]));
  reflections.hidden=false;
}

function showDescription(place) {
  if(!venue&&place.image)recordCity('street-'+nearby,place.label,place.image);
  el('place-title').textContent=place.label;
  el('place-description').textContent=place.description;
  const image=dialog.querySelector('.place-image');
  image.src=place.image || venue?.image || area.image;
  image.alt=place.alt || venue?.alt || place.label;
  dialog.showModal();
}

function openSpot(article=false) {
  if (transition || motion || document.querySelector('dialog[open]')) return;
  const place=(venue?.spots ?? places)[nearby];
  const setting=venues[place?.venue] ?? venue;
  const label=setting && place && !place.venue ? `${setting.title}・${place.label}` : setting?.title ?? place?.label;
  if (!label) return;
  stopWalking();
  const scene=place?.scene ?? (place?.venue ? setting.scene : place?.description) ?? setting?.scene ??
    `雨上がりの${place.label}。街の灯りを受けた石畳を歩く主人公を斜め前から描く。`;
  const href=new URL(currentUrl.pathname,currentUrl);
  if (areaId==='canal') href.searchParams.set('area',areaId);
  href.searchParams.set('spot',place?.venue || [venueId || 'street',nearby].filter(Boolean).join('.'));
  const card=setting?.card ? new URL(setting.card,location.href) : href;
  if (setting?.card && venue && nearby && !place?.venue) card.searchParams.set('point',nearby);
  const settingId=place?.venue || venueId;
  const experience=journey.experience(settingId,place?.venue ? '' : nearby==='lookout' ? '' : nearby);
  const articleScene=place?.articleScene || setting?.articleScene || place?.description || setting?.alt || label;
  showSpotPrompt({
    label, scene, experience, articleScene, article:article===true,
    href:card.href, id:activeSpotActor?.noteId || '',
    vehicles:activeSpotActor?.vehicles,vehiclePlace:place?.vehicle,
    occupied:Boolean(activeSpotActor?.id && player.room?.id===activeSpotActor.id),
    avatarSource:activeSpotActor?.custom||activeSpotActor?.profile||activeSpotActor?.host ? activeSpotActor.source : null,
    backgroundUrl:new URL(place?.image||setting?.image||area.image,location.href).href,
  });
}

visit.addEventListener('click',openPlace);
spotButton.addEventListener('click',()=>openSpot());

// The prompt studio keeps its two-illustration workflow. The quick creator
// also works between stops and uses the location where the player stopped.
el('street-create').addEventListener('click',()=>{
  destinations.open=false;
  stopWalking();
  if(!window.AtelierCreate){
    if(!spotButton.hidden&&!spotButton.disabled)openSpot(true);
    else cue('制作画面を読み込めません。通信を確認して再読み込みしてください。');
    return;
  }
  const point=(venue?.spots ?? places)[nearby];
  const setting=venues[point?.venue] || venue;
  const label=setting && point && !point.venue ? setting.title+'・'+point.label : setting?.title || point?.label || area.title;
  const scene=point?.articleScene || point?.description ||
    [setting?.articleScene,point?.scene].filter(Boolean).join(' ') ||
    setting?.alt || area.alt || defaultStreetAlt;
  const image=point?.image || setting?.image || area.image;
  const line=localLines[venueId+'.'+nearby];
  window.AtelierCreate.open({place:label,scene:line?scene+' 着想「'+line+'」':scene,image});
});
el('place-create').addEventListener('click',()=>{dialog.close();openSpot();});
pump.addEventListener('click',()=>{
  if (motion?.kind!=='swing') return;
  if(motion.dismount||motion.pumpTimes.length>=5||motion.elapsed>=4.9+motion.pumpTimes.length*.45)return;
  motion.pumpTimes.push(motion.elapsed);
  pump.disabled=motion.pumpTimes.length>=5;
});
el('end-motion').addEventListener('click',()=>{
  if(!motion||motion.dismount)return;
  if(!gameShell.motionAllowed()){finishMotion();return;}
  motion.dismount={at:motion.elapsed,from:motion.pose??position};
  pump.disabled=true;
});
el('close-map').addEventListener('click',()=>{destinations.open=false;view.focus({preventScroll:true});});
el('stars-open').addEventListener('click',()=>{destinations.open=false;stopWalking();});
document.addEventListener('pointerdown',event=>{
  if(destinations.open&&!destinations.contains(event.target)&&!view.contains(event.target))destinations.open=false;
});
el('leave-venue').addEventListener('click',()=>{
  if (history.state?.dioramaVenue && !history.state.inline) history.back();
  else {
    const target=venue?.parent || '';
    const url=new URL(location.href);
    if(target)url.searchParams.set('spot',target);else url.searchParams.delete('spot');
    history.replaceState({dioramaVenue:target,inline:true},'',url);currentUrl=url;
    changeVenue(target);
  }
});
window.addEventListener('popstate',event=>{
  const url=new URL(location.href);
  if(areaFor(url)!==areaId){switchDistrict(url,event.state?.streetReturn);return;}
  currentUrl=url;
  const target=Object.hasOwn(venues,event.state?.dioramaVenue) ? event.state.dioramaVenue : '';
  changeVenue(target,target ? undefined : event.state?.streetReturn);
  if(target==='avenueShops' && Object.hasOwn(venues.avenueShops.spots,event.state.shop)){
    position=[...venues.avenueShops.spots[event.state.shop].point];paint(0,-1);centerCamera();
  }
});
root.addEventListener('keydown',event=>{
  if (!event.repeat && !event.target.closest('button,a,dialog,summary,select') && ['e','enter'].includes(event.key.toLowerCase())) {
    event.preventDefault();
    openPlace();
  }
});
const guideButtons=guide.querySelectorAll('.guide-pages [aria-controls]');
function showGuide(id){
  for(const button of guideButtons){
    const page=el(button.getAttribute('aria-controls'));
    page.hidden=page.id!==id;
    button.setAttribute('aria-pressed',String(!page.hidden));
  }
  guide.scrollTop=0;
}
for(const button of guideButtons)button.addEventListener('click',()=>showGuide(button.getAttribute('aria-controls')));
destinations.addEventListener('toggle',()=>{
  if(destinations.open){stopWalking();showGuide(root.dataset.walkerState==='error'?'city-info':'walking-guide');}
});
el('camera').addEventListener('click',()=>setCamera(!overview));
el('lighting').addEventListener('click',()=>setLighting({auto:'dusk',dusk:'night',night:'auto'}[lighting]));
document.addEventListener('visibilitychange',()=>{
  if (document.hidden) {stopWalking();cancelAnimationFrame(frame);frame=lastTick=0;}
  else run();
});
window.addEventListener('pagehide',()=>{
  active=false;
  stopWalking();
  cancelAnimationFrame(frame);
  frame=lastTick=0;
});
window.addEventListener('pageshow',()=>{
  active=true;
  transition=false;
  el('passage').hidden=true;
  run();
});
const resize=new ResizeObserver(()=>centerCamera());
resize.observe(view);
renderLocations();
setCamera(false);
if(firstScene.id){
  position=[...firstScene.entrance];
  if(firstScene.inline)history.replaceState({dioramaVenue:firstScene.id,inline:true},'');
  changeVenue(firstScene.id);
} else showStreet();
if(firstScene.point){position=[...firstScene.point];centerCamera();}
if(document.activeElement===document.body)view.focus({preventScroll:true});
paint(0,arrival==='tower' ? -1 : 0);
void chooseWalker().catch(failedWalker);
run();
