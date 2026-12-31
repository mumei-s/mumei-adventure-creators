import { mediaUrl, setArtworkSource } from './public-directory.js?v=20261119-review';
import { residentWalkers } from './resident-walkers.js?v=20261119-scene';
import { displayVehicle, garageVehiclePose, vehicleBays } from './vehicle-display.js?v=20261121-garage-lines';
import { roomStage } from './world.js?v=20270101-lounge';
import { facilityFloors, facilityActorHeight } from './facility-floors.js?v=20261121-garage-view';
import { visitor, residentTraveler, hasRoomKey, avatarImageUrl } from './avatar-travel.js?v=20261225-guest';
import { autoResidentWalker } from '../halloween-exhibition/preview/diorama-city/host-avatar.js?v=20261225-guest';

import { bindStudio } from './atelier-scenes.js?v=20261226-collab';
import { talkToResident } from './resident-talk.js?v=20261226-collab';

import { vehicleStudio } from './vehicle-studio.js?v=20261119-scene';

export const sharedSpaces = {
  owner: { title:'オーナーズ・アトリエ', floor:14, image:'panorama-suite', note:'天空ラウンジの一つ上にある、タワーオーナーの専用室です。', scene:'天空ラウンジより上のオーナーズ・アトリエ。大きな窓と作品、運河都市のパノラマ。' },
  sky: { title:'天空ラウンジ', floor:13, image:'sky-lounge', note:'住居階の上に広がる大空間。窓辺の席と中央の広場を自由に歩けます。', scene:'吹き抜けの巨大な天空ラウンジ。窓一面に運河都市、真鍮の照明とゆったり集えるソファ。' },
  lobby: { title:'エントランス・ラウンジ', floor:1, image:'entrance-lounge', note:'自動ドアの先に広がる１階のラウンジ。管理人室と各階へつながっています。', scene:'自動ドアを抜けた高級タワーの大きなエントランス。ラウンジの奥にエレベーター、窓辺にゆったりしたソファ。' },
  concierge: { title:'管理人室', floor:1, image:'concierge', note:'防犯モニターでエントランス、車寄せ、地下駐車場、駐輪場のゲーム内風景を確認できます。', scene:'木と真鍮のコンシェルジュ室。防犯モニターにエントランスと地下駐車場の風景が映る。' },
  driveway: { title:'車寄せ', floor:0, image:'driveway', note:'街からタワーへ続く車寄せ。雨上がりの床に玄関の灯りが映っています。', scene:'ブルーアワーのタワー車寄せ。大きな庇と石床、ガラスのエントランス。' },
  bicycle: { title:'駐輪コート', floor:0, image:'bicycle-court', note:'号室ごとの自転車区画。ここで自分の自転車をつくって登録できます。', scene:'青い時間のガラスと青銅の駐輪コート。登録した自転車を号室の区画に置く。' },
  parking: { title:'地下駐車場', floor:-1, image:'garage', note:'号室と同じ番号の専用区画。車両画像を登録すると自分の区画に展示されます。', scene:'高級タワーの広い地下駐車場。間接照明、コンクリートの柱、号室に対応した専用区画。' },
  parkingTower: { title:'立体駐車場', floor:0, image:'parking-decks', note:'タワーの車寄せに面した立体駐車場。地下とは別に、号室ごとの車両を登録できます。', scene:'運河都市のタワーに併設された立体駐車場。青い時間の車寄せと、号室ごとの愛車。' },
  motorcycle: { title:'バイク置き場', floor:0, image:'motorcycle-bays', note:'自転車と分かれたバイクの専用区画。号室に合わせて愛車を置けます。', scene:'高級タワーの屋根付きバイク置き場。ガラスと青銅、足元の間接照明。' },
  boiler: { title:'ボイラー・設備室', floor:-2, image:'plant-room', note:'見学通路から給湯ボイラー、配管、空調設備を眺められます。案内ボタンで設備を調べられます。', scene:'タワー地下のボイラー室。ステンレスの配管と給湯タンクが並び、見学用の手すりから設備を眺める。' },
  seismic: { title:'免震構造・見学回廊', floor:-3, image:'seismic-gallery', note:'建物を支える免震層の見学回廊。積層ゴムとダンパーの動きを模型演出で確認できます。', scene:'地下免震層のガラス見学回廊。大きな積層ゴム支承とダンパー、連続する基礎構造。' },
};
export const floorLabel = floor => floor < 0 ? `B${-floor}` : floor === 0 ? 'G' : `${floor}F`;
export function parkingNumber(slot, perFloor=12) {
  return Number.isInteger(slot)&&slot>0 ? `${Math.floor((slot-1)/perFloor)+1}${String((slot-1)%perFloor+1).padStart(2,'0')}` : '';
}
export function vehicleImageUrl(room,kind,version) {
  return mediaUrl(room,kind,version);
}
const make=(tag,css='',text='')=>{const item=document.createElement(tag);item.className=css;item.textContent=text;return item;};
const action=(text,call,css='button outline')=>{const item=make('button',css,text);item.type='button';item.addEventListener('click',call);return item;};
const kinds={car:'車',motorcycle:'バイク',bicycle:'自転車'};

export function bindSharedSpaces({getCatalog,refreshCatalog,onLounge,getOwner,getTraveler:getActor,loadPlayer,loadOwner,loadFacilities,saveVehicle,setEngineer,setManager,enterTower,visitRoom,illustrate,travel}) {
  const dialog=document.getElementById('shared-dialog');
  const content=document.getElementById('shared-content');
  const title=document.getElementById('shared-title');
  const details=document.getElementById('shared-details');
  const message=document.getElementById('shared-status');
  const dock=document.getElementById('shared-controls');
  const nav=document.getElementById('shared-nav');
  const doors=document.getElementById('entrance-doors');
  let controller, current='', doorTimer=0, facilities=[], session=null;
  const savedVersions=new Map(),pendingUpdates=new Map();
  let facilitiesLoaded=false, facilitiesRequest=null;
  const announce=text=>{message.textContent=text;};
  const levelFor=id=>id==='sky'?(getCatalog()?.floors??12)+1:id==='owner'?(getCatalog()?.floors??12)+2:sharedSpaces[id].floor;
  const facilitySpaces=['concierge','parking','parkingTower','bicycle','motorcycle','boiler'];
  function cancelDoors(){
    clearTimeout(doorTimer);
    doors.hidden=true;
  }
  function entrance(done) {
    cancelDoors();
    if(document.body.dataset.gameMotion==='reduced'||matchMedia('(prefers-reduced-motion: reduce)').matches){done();return;}
    doors.hidden=false;
    doors.classList.remove('doors-open');
    void doors.offsetWidth;
    doors.classList.add('doors-open');
    doorTimer=setTimeout(()=>{doors.hidden=true;done();},850);
  }
  function hideSpace(){
    session=null;
    cancelDoors();
    controller?.abort();
    controller=null;
    if(dialog.open)dialog.close();
  }
  function removeSpaceFromUrl(){
    const url=new URL(location.href);
    if(!url.searchParams.has('space'))return;
    url.searchParams.delete('space');
    const state={...history.state};
    delete state.towerSpace;
    history.replaceState(state,'',url);
  }
  function goBack(){
    const hasPreviousSpaceEntry=history.state?.towerSpace===true;
    hideSpace();
    if(hasPreviousSpaceEntry)history.back();
    else removeSpaceFromUrl();
  }
  function recordFacility(room){
    if((savedVersions.get(room.id)??0)>room.version)return;
    savedVersions.set(room.id,room.version);
    const person={id:room.id,slot:room.slot,name:room.profile.name,noteId:room.noteId,version:room.version,
      avatarMode:room.design.avatarMode,avatarVersion:room.avatarVersion,avatarName:room.design.avatarName,world:room.design.world,photo:room.profile.photo,
      engineer:room.design.engineer===true,manager:room.design.manager===true,transport:room.design.transport??{}};
    // A request begun before this write may still return its older public snapshot.
    if(facilitiesRequest)pendingUpdates.set(room.id,person);
    facilities=facilities.filter(item=>item.id!==room.id).concat(person);
    session?.refresh?.();
  }
  // Finish caching even if the visitor is in the lift when the response arrives.
  function readFacilities(){
    if(facilitiesRequest)return facilitiesRequest;
    facilitiesRequest=loadFacilities().then(data=>{
      if(!Array.isArray(data.residents))throw new Error('invalid_facilities');
      const merged=new Map(data.residents.map(person=>[person.id,person]));
      for(const local of facilities){
        if(!savedVersions.has(local.id))continue;
        if((merged.get(local.id)?.version??0)<savedVersions.get(local.id))merged.set(local.id,local);
        else savedVersions.delete(local.id);
      }
      for(const local of pendingUpdates.values())merged.set(local.id,local);
      facilities=[...merged.values()];
      facilitiesLoaded=true;
    }).finally(()=>{
      facilitiesRequest=null;
      pendingUpdates.clear();
    });
    return facilitiesRequest;
  }
  function meetResident(room,id){
    const space=sharedSpaces[id];
    const visit=()=>{hideSpace();visitRoom(room.id);};
    talkToResident(room,{parent:dialog,visit,place:space.title,scene:space.scene,
      image:new URL('./assets/'+space.image+'.webp',import.meta.url).href});
  }
  function guests(stage) {
    onLounge?.();
    const lounge=make('section','lounge-directory');
    const tools=make('div','guest-tools');
    const search=make('input','guest-search');
    search.type='search';search.placeholder='名前・号室で探す';
    search.setAttribute('aria-label','ラウンジで住人を探す');
    const links=make('div','guest-links');
    const count=make('output','guest-count');
    const pages=make('div','guest-pages');
    let start=0,lastCatalog,lastPlayer,capacity=0;
    const back=action('‹ 前へ',()=>turn(-1));
    const next=action('次へ ›',()=>turn(1));
    const reload=action('名簿更新',async()=>{
      reload.disabled=true;reload.textContent='更新中';
      const ok=await refreshCatalog?.();
      reload.disabled=false;reload.textContent=ok?'更新済み':'再試行';
      if(ok){start=0;paint();}
    },'quiet guest-reload');
    tools.append(make('strong','','住人の部屋へ'),count,reload);
    pages.append(back,next);
    lounge.append(tools,make('p','guest-tip','人物をタップすると、会話やコラボ絵を楽しめます。'),search,links,pages);details.prepend(lounge);
    const normalize=text=>text.normalize('NFKC').toLowerCase().replace(/号室|[\s@]/g,'');
    const id=stage.dataset.space;
    const viewport=stage.closest('.shared-viewport');
    const strip=make('div','lounge-strip');
    const join=viewport.querySelector('.lobby-entry');
    if(join)strip.append(join);
    const status=make('output','lounge-page');
    const turn=by=>{
      if(!total)return;
      const n=Math.ceil(total/capacity);
      start=((Math.floor(start/capacity)+by+n)%n)*capacity;
      stage.dispatchEvent(new Event('tower:regroup'));paint();
    };
    const before=action('‹',()=>turn(-1),'lounge-turn');
    const after=action('›',()=>turn(1),'lounge-turn');
    before.setAttribute('aria-label','前の住人');after.setAttribute('aria-label','次の住人');
    const pager=make('div','lounge-pager');
    pager.append(before,status,after);strip.append(pager);viewport.append(strip);
    let total=0;
    // Measure the visible part of the scene at the entrance. Guests stay on
    // that floor when the visitor walks; only a resize or a new group lays them out.
    function layout(){
      const frame=viewport.getBoundingClientRect(),scene=stage.getBoundingClientRect();
      if(!frame.width||!scene.width||!scene.height)return;
      const left=Math.max(frame.left+2,scene.left),right=Math.min(frame.right-2,scene.right);
      const top=Math.max(strip.getBoundingClientRect().bottom+2,scene.top);
      const bottom=Math.min(frame.bottom-6,scene.bottom-3);
      const w=right-left,h=bottom-top;
      if(w<40||h<60)return;
      const scale=stage.offsetWidth/scene.width;
      const font=Math.max(9,Math.min(14,w/30,h/25));
      const labelH=font*2.35+6;
      const artH=Math.max(22,Math.min(h*.5-labelH-5,w*(capacity===6?.212:.32),176));
      const points=capacity===6?[[.22,1],[.13,.5],[.375,.5],[.78,1],[.625,.5],[.87,.5]]:
        [[.205,1],[.22,.5],[.78,.5],[.795,1]];
      stage.querySelectorAll('.lounge-guest').forEach((el,i)=>{
        const [u,v]=points[i];
        const width=Math.min(artH,w*(capacity===6?.215:.30));
        const feet=top+h*v-labelH-2;
        el.style.left=(left+w*u-scene.left)*scale+'px';
        el.style.top=(feet-scene.top)*scale+'px';
        el.style.height=artH*scale+'px';
        el.style.width=width*scale+'px';
        el.style.zIndex=String(21+Math.round(100*(feet-scene.top)/scene.height));
        const label=el.querySelector('small');
        label.style.fontSize=font*scale+'px';
        label.style.maxWidth=Math.min(w*(capacity===6?.226:.33),158)*scale+'px';
        label.style.padding=(2*scale)+'px '+(4*scale)+'px';
      });
    }
    // Trim only the transparent margin on the displayed still, never the saved sheet.
    function fitArtwork(button,image){
      if(!button.isConnected||button.querySelector('.guest-art'))return;
      const src=button.querySelector('canvas:not([hidden])')||image;
      const w=src.naturalWidth||src.width,h=src.naturalHeight||src.height;
      if(!w||!h||src.hidden||src.style.visibility==='hidden')return;
      try{
        const out=make('canvas','guest-art'),ctx=out.getContext('2d',{willReadFrequently:true});
        const k=Math.min(1,420/Math.max(w,h));
        const W=out.width=Math.max(1,Math.round(w*k)),H=out.height=Math.max(1,Math.round(h*k));
        ctx.drawImage(src,0,0,W,H);
        const data=ctx.getImageData(0,0,W,H).data;
        let x0=W,y0=H,x1=-1,y1=-1;
        for(let y=0;y<H;y++)for(let x=0;x<W;x++){
          if(data[(y*W+x)*4+3]<12)continue;
          x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);
        }
        if(x1<x0||y1<y0)return;
        x0=Math.max(0,x0-1);y0=Math.max(0,y0-1);
        out.width=Math.min(W,x1+2)-x0;out.height=Math.min(H,y1+2)-y0;
        ctx.drawImage(src,0,0,w,h,-x0,-y0,W,H);
        out.setAttribute('aria-hidden','true');src.hidden=true;button.prepend(out);
      }catch{ /* Cross-origin profile photos keep their original proportions. */ }
    }
    function paint(){
      stage.querySelectorAll('.lounge-guest').forEach(guest=>guest.remove());
      links.replaceChildren();
      const q=normalize(search.value);
      const pool=(lastCatalog?.rooms??[]).filter(room=>room.id!==lastPlayer&&
        (!q||normalize([parkingNumber(room.slot,lastCatalog.perFloor),room.name,room.avatarName,room.noteId].join(' ')).includes(q)));
      const all=pool.filter(room=>q||lastPlayer||avatarImageUrl(room.id,room.avatarVersion)!==visitor.source)
        .sort((a,b)=>(Date.parse(b.joinedAt)||0)-(Date.parse(a.joinedAt)||0)||a.slot-b.slot);
      total=all.length;
      start=Math.max(0,Math.min(start,Math.floor((all.length-1)/capacity)*capacity));
      const rooms=all.slice(start,start+capacity);
      count.textContent=rooms.length?(start+1)+'–'+(start+rooms.length)+' / '+all.length+'人':'0人';
      lounge.hidden=!q&&!all.length;
      pages.hidden=pager.hidden=all.length<=capacity;
      status.textContent=(1+Math.floor(start/capacity))+' / '+Math.ceil(total/capacity);
      status.setAttribute('aria-label',count.textContent);
      back.disabled=start===0;next.disabled=start+capacity>=all.length;
      if(!rooms.length&&q)links.append(make('p','muted','一致する住人がいません。'));
      rooms.forEach((room,index)=>{
        const visit=()=>{hideSpace();visitRoom(room.id);};
        const number=parkingNumber(room.slot,lastCatalog.perFloor);
        const label=room.avatarName || (room.noteId==='ss_yr'?'無名S note':room.name) || room.noteId;
        const link=action('',visit);
        link.title=number+'号室 '+label;
        link.append(make('span','',number),make('strong','',label));
        links.append(link);
        if(!room.avatarVersion&&!room.photo)return;
        if(!lastPlayer&&avatarImageUrl(room.id,room.avatarVersion)===visitor.source)return;

        const guest=action('',()=>meetResident(room,id),'lounge-guest');
        guest.setAttribute('aria-label',number+'号室 '+label+'に話しかける');
        guest.title=link.title;
        guest.addEventListener('pointerdown',event=>event.stopPropagation());
        const image=make('img');
        image.alt=label;
        if(room.avatarVersion)image.crossOrigin='anonymous';
        setArtworkSource(image,room.avatarVersion ? avatarImageUrl(room.id,room.avatarVersion) : room.photo);
        const badge=make('small','',number+'号室');
        const short=room.avatarName||label.split(/[｜|]/).filter(Boolean).pop()?.trim()||label;
        badge.append(make('b','',short));
        guest.append(image,badge);
        stage.append(guest);
        if(room.avatarVersion){
          autoResidentWalker(image,{atlas:room.world?.atlas===true})(0,false);
          const fit=()=>requestAnimationFrame(()=>fitArtwork(guest,image));
          if(image.complete&&image.naturalWidth)fit();
          else image.addEventListener('load',fit,{once:true});
        }
      });
      layout();
    }
    search.addEventListener('input',()=>{start=0;stage.dispatchEvent(new Event('tower:regroup'));paint();});
    const refresh=()=>{
      const catalog=getCatalog(),playerId=getActor()?.id;
      const size=viewport.clientWidth<680?4:6;
      if(catalog===lastCatalog&&playerId===lastPlayer&&size===capacity)return;
      start=Math.floor(start/size)*size;capacity=size;
      lastCatalog=catalog;lastPlayer=playerId;
      paint();
    };
    const resize=new ResizeObserver(()=>{refresh();layout();});
    resize.observe(viewport);
    const modeObserver=new MutationObserver(()=>requestAnimationFrame(layout));
    modeObserver.observe(dialog,{attributes:true,attributeFilter:['data-camera']});
    controller.signal.addEventListener('abort',()=>modeObserver.disconnect(),{once:true});
    controller.signal.addEventListener('abort',()=>resize.disconnect(),{once:true});
    return refresh;
  }
  function cameras(stage) {
    const feeds=[['エントランス','entrance-lounge'],['車寄せ','driveway'],['地下駐車場','garage'],['駐輪場','bicycle-court']];
    const wall=make('div','concierge-wall-screens');
    wall.setAttribute('aria-hidden','true');
    for(const [,image] of feeds){
      const screen=make('img');screen.alt='';screen.decoding='async';screen.src=`./assets/monitors/${image}.webp`;
      wall.append(screen);
    }
    stage.append(wall);
    const clocks=new Set();
    function makeFeeds(container,expanded=false){
      for(const [name,image] of feeds){
        const panel=make('span','security-feed');
        const photo=make('img');photo.alt=name;photo.decoding='async';photo.src=`./assets/${expanded?'':'monitors/'}${image}.webp`;
        const time=make('time');
        panel.append(photo,make('span','',name),time);
        container.append(panel);clocks.add(time);
      }
      update();
    }
    function update(){
      const stamp='REC '+new Date().toLocaleTimeString('ja-JP',{timeZone:'Asia/Tokyo'});
      for(const clock of clocks)clock.textContent=stamp;
    }
    function enlarge(){
      const viewer=make('dialog','camera-viewer');
      viewer.setAttribute('aria-label','管理人室の防犯モニター');
      const close=action('← 管理人室に戻る',()=>viewer.close());
      const grid=make('div','camera-grid');
      viewer.append(close,grid);dialog.append(viewer);
      makeFeeds(grid,true);viewer.showModal();
      const dismiss=()=>viewer.close();
      const signal=controller.signal;
      viewer.addEventListener('close',()=>{
        signal.removeEventListener('abort',dismiss);
        for(const clock of grid.querySelectorAll('time'))clocks.delete(clock);
        viewer.remove();
      },{once:true});
      signal.addEventListener('abort',dismiss,{once:true});
    }
    const bank=action('',event=>{event.stopPropagation();enlarge();},'security-bank');
    bank.setAttribute('aria-label','防犯モニター4画面を拡大');
    makeFeeds(bank);stage.closest('.shared-viewport').append(bank);
    const timer=setInterval(update,1000);controller.signal.addEventListener('abort',()=>clearInterval(timer),{once:true});
    details.append(action('防犯モニター4画面を拡大',enlarge),make('p','muted','ゲーム内の風景を使った防犯カメラ演出です。実際のカメラには接続しません。'));
  }
  const roles={
    manager:{title:'タワー管理人',join:'管理人になる',leave:'管理人を辞める',joined:'タワー管理人になりました。',left:'タワー管理人を辞めました。',save:setManager},
    engineer:{title:'タワー技術部',join:'タワー技術部に参加する',leave:'技術部から退部する',joined:'タワー技術部に参加しました。',left:'技術部から退部しました。',save:setEngineer},
  };
  function viewer(titleText,returnText){
    const popup=make('dialog','facility-viewer');
    popup.setAttribute('aria-label',titleText);
    const heading=make('h3','',titleText),head=make('header');
    head.append(heading,action(returnText,()=>popup.close()));
    popup.append(head);dialog.append(popup);
    const signal=controller.signal,close=()=>popup.close();
    signal.addEventListener('abort',close,{once:true});
    popup.addEventListener('close',()=>{signal.removeEventListener('abort',close);popup.remove();},{once:true});
    return {popup,heading};
  }
  function rolePanel(stage,role){
    const spec=roles[role],view=session,owner=getOwner();
    const manager=role==='manager',floor=facilityFloors[view.id];
    const waypoints=manager?[
      [[.32,.72],[.43,.67]],[[.47,.69],[.56,.76]],[[.61,.79],[.74,.75]],
      [[.20,.85],[.38,.80]],[[.75,.90],[.88,.81]],
    ]:[
      [[.34,.76],[.53,.70]],[[.59,.73],[.78,.63]],[[.75,.68],[.90,.61]],
      [[.17,.87],[.35,.80]],[[.48,.84],[.65,.78]],[[.65,.93],[.87,.82]],
    ];
    const people=residentWalkers(stage,i=>waypoints[i],(node,x,y)=>{
      const h=facilityActorHeight(floor,y);
      node.style.left=x*100+'%';node.style.top=y*100+'%';node.style.height=h*100+'%';
      node.style.width=h*85/floor.aspect+'%';node.style.zIndex=String(21+Math.round(y*100));
    });
    let page=0,last='',busy=false,toggle,members=[],frame=0,previous=0,round=0;
    const panel=make('div','service-roster'),roster=make('p','muted'),pages=make('div','staff-pages');
    const pageText=make('span');
    const step=by=>{page+=by;round=0;paint();};
    pages.append(action('前の班',()=>step(-1)),pageText,action('次の班',()=>step(1)));
    panel.append(make('p','',manager?'管理人は5人まで。参加すると自分のアバターが管理人室を巡回し、来訪者にも見えます。':'技術部は人数制限なし。参加すると自分のアバターがこの設備室を巡回します。人数が増えると巡回する班が交代します。'),roster,pages);
    details.append(panel);
    function paint(){
      const playerId=getActor()?.id;
      const others=members.filter(person=>person.id!==playerId && person.appearanceReady);
      const pageCount=Math.max(1,Math.ceil(others.length/waypoints.length));
      page=(page%pageCount+pageCount)%pageCount;pages.hidden=pageCount===1;
      pageText.textContent=(page+1)+' / '+pageCount+' 班';
      people.set(others.slice(page*waypoints.length,(page+1)*waypoints.length));
      for(const walker of stage.querySelectorAll('.public-walker')){
        const room=getCatalog()?.rooms.find(item=>item.id===walker.dataset.resident);
        if(!room || walker.hasAttribute('role'))continue;
        walker.setAttribute('role','button');
        walker.setAttribute('aria-label',(room.avatarName||room.name||room.noteId)+'に話しかける');
        walker.tabIndex=0;
        walker.addEventListener('pointerdown',event=>event.stopPropagation());
        walker.addEventListener('click',event=>{event.stopPropagation();meetResident(room,view.id);});
        walker.addEventListener('keydown',event=>{
          if(event.key==='Enter'||event.key===' '){event.preventDefault();walker.click();}
        });
      }
      const self=stage.querySelector('.world-resident');let badge=self.querySelector('.role-self');
      if(members.some(person=>person.id===playerId)){
        if(!badge)self.append(make('small','role-self',manager?'管理人 · あなた':'技術部 · あなた'));
      }else badge?.remove();
    }
    function tick(now){
      if(controller?.signal.aborted||view!==session)return;
      if(now-previous>=60){
        const seconds=previous?Math.min(.2,(now-previous)/1000):0;previous=now;
        const moving=!document.hidden && document.body.dataset.gameMotion!=='reduced'&&!matchMedia('(prefers-reduced-motion: reduce)').matches
          && !dialog.querySelector('dialog[open]');
        if(moving){
          people.tick(seconds,true);
          if(!pages.hidden&&(round+=seconds)>=18){round=0;page++;paint();}
        }
      }
      frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);controller.signal.addEventListener('abort',()=>cancelAnimationFrame(frame),{once:true});
    function refresh(){
      const ready=view.facilityStatus==='ready',catalog=getCatalog();
      const byId=new Map((catalog?.rooms||[]).map(room=>[room.id,room]));
      members=facilities.filter(person=>person[role]).sort((a,b)=>a.slot-b.slot).map(person=>({...byId.get(person.id),...person,
        appearanceReady:byId.has(person.id)||Boolean(person.avatarMode||person.avatarVersion||person.photo)}));
      const names=members.map(person=>person.name||person.noteId).join('、');
      roster.textContent=spec.title+' · '+(ready?(manager?members.length+' / 5人':members.length+'人')+'　'+(names||'参加者募集中'):view.facilityStatus==='error'?'名簿の取得に失敗しました':'名簿を確認中…');
      const playerId=getActor()?.id;
      const signature=JSON.stringify([playerId,members]);
      if(signature!==last){last=signature;paint();}
      if(toggle){
        const joined=members.some(person=>person.id===playerId),full=manager&&!joined&&members.length>=5;
        toggle.disabled=busy||!ready||full;
        toggle.textContent=joined?spec.leave:full?'管理人は満員です（5 / 5人）':spec.join;
        toggle.setAttribute('aria-pressed',String(joined));
      }
    }
    if(owner?.id){
      toggle=action(spec.join,async()=>{
        if(busy||view!==session||view.facilityStatus!=='ready')return;
        const desired=!facilities.find(person=>person.id===owner.id)?.[role];
        busy=true;refresh();
        try{
          const room=await loadOwner();
          if(view!==session)return;
          if(getOwner()?.id!==room.id||!room.isOwner)throw new Error('owner_required');
          const updated=await spec.save(room,desired);
          recordFacility(updated);
          if(view===session)announce(updated.design[role]?spec.joined:spec.left);
        }catch(error){
          if(view===session){
            announce(error.code==='manager_full'?'管理人は5人までです。空きができると参加できます。':error.code==='conflict'?'部屋が更新されました。もう一度お試しください。':'参加情報を保存できませんでした。接続と部屋の鍵を確認してください。');
            void view.syncFacilities?.();
          }
        }finally{busy=false;if(view===session)refresh();}
      });details.append(toggle);
    }else{
      details.append(action(manager?'入居して管理人に参加':'入居して技術部に参加',()=>{hideSpace();removeSpaceFromUrl();enterTower();}));
    }
    return refresh;
  }
  function equipment(stage,id) {
    const viewport=stage.closest('.shared-viewport');
    if(id==='boiler'){
      const instruments=[
        ['ボイラーを見る','給湯ボイラー','銀色の給湯タンクで温めたお湯が、断熱配管を通って住居階へ送られます。','50% 40%'],
        ['配管をたどる','循環配管','天井の往きと戻りの配管をたどると、床の循環ポンプにつながります。','60% 13%'],
        ['空調を調べる','空調設備','左の熱交換器と空調機が、共用部の空気を整えています。','17% 48%'],
      ];
      function inspect(index){
        const {popup,heading}=viewer('ボイラー・設備室のイラスト','← 設備室に戻る');
        const frame=make('div','equipment-frame'),image=make('img','equipment-art'),description=make('p'),choices=make('div','equipment-choices');
        image.src=new URL('./assets/plant-room.webp',import.meta.url).href;
        frame.append(image);popup.append(frame,description,choices);
        function select(i){
          const [,title,copy,focus]=instruments[i];
          heading.textContent=title;image.alt='ボイラー・設備室の'+title;image.style.transformOrigin=focus;
          description.textContent=copy;
          [...choices.children].forEach((button,j)=>button.setAttribute('aria-pressed',String(i===j)));
        }
        instruments.forEach(([label],i)=>choices.append(action(label,()=>select(i))));
        select(index);popup.showModal();
      }
      const gauges=make('div','plant-gauges');
      for(const [label,value] of [['給湯','62°C'],['循環','稼働中'],['空調','運転中']])gauges.append(make('span','',label+' '+value));
      stage.append(gauges);
      viewport.append(action('設備のイラストを見る',()=>inspect(0),'facility-action'));
      instruments.forEach(([label],i)=>details.append(action(label,()=>inspect(i))));
      return rolePanel(stage,'engineer');
    }
    function showSeismicArt(){
      const {popup}=viewer('免震構造のイラスト','← 見学回廊に戻る');
      const imageName=sharedSpaces.seismic.image+'.webp';
      const full=new URL('./assets/'+imageName,import.meta.url);
      const preview=new URL('./assets/thumbs/'+imageName,import.meta.url);
      const frame=make('div','seismic-art-frame'),image=make('img','equipment-art');
      const description=make('p'),choices=make('div','equipment-choices');
      const status=make('p','seismic-art-status');status.setAttribute('role','status');
      const views=[
        ['回廊全景','ガラス越しに、柱を支える黒い積層ゴム支承と、その間をつなぐ水平のダンパーが見えます。','50% 50%'],
        ['積層ゴム支承','左手前の黒い円筒が積層ゴム支承です。建物の重さを支えながら、横方向に変形して揺れを伝わりにくくします。','16% 46%'],
        ['ダンパー','中央の水平な装置がダンパーです。建物と地盤の相対的な動きを抑え、揺れのエネルギーを吸収します。','47% 42%'],
      ];
      image.width=1536;image.height=1024;image.decoding='async';
      let variant;
      const loadFull=(retrying=false)=>{
        const source=new URL(full);
        if(retrying)source.searchParams.set('retry',String(Date.now()));
        variant='full';image.hidden=false;retry.hidden=true;
        status.textContent='イラストを読み込んでいます…';image.src=source.href;
      };
      const retry=action('イラストを再読み込み',()=>loadFull(true));
      image.addEventListener('load',()=>{
        status.textContent=variant==='preview'?'縮小版を表示しています。原寸版は再読み込みできます。':'';
        retry.hidden=variant!=='preview';
      });
      image.addEventListener('error',()=>{
        if(variant==='full'){
          variant='preview';status.textContent='縮小版を読み込んでいます…';image.src=preview.href;return;
        }
        image.hidden=true;retry.hidden=false;
        status.textContent='免震構造のイラストを読み込めませんでした。再読み込みできます。';
      });
      function select(index){
        const [label,caption,focus]=views[index];
        frame.dataset.focus=index===0?'overview':'detail';
        image.alt='免震見学回廊：'+label;image.style.transformOrigin=focus;
        description.textContent=caption;
        [...choices.children].forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
      }
      views.forEach(([label],i)=>choices.append(action(label,()=>select(i))));
      frame.append(image);popup.append(frame,description,choices,status,retry);
      select(0);loadFull();popup.showModal();
    }
    const overlay=make('div','seismic-tools'),model=make('div','isolation-model');
    model.hidden=true;model.setAttribute('aria-label','免震模型。建物側と地盤側の動きの違い');
    model.append(make('span','isolation-building','建物'),make('span','isolation-bearing','免震支承'),make('span','isolation-ground','地盤'));
    let timer=0;
    const play=action('免震の動きを見る',()=>{
      clearTimeout(timer);
      overlay.classList.remove('isolation-demo');model.hidden=false;void model.offsetWidth;
      overlay.classList.add('isolation-demo');play.textContent='もう一度再生';
      announce('下の地盤が大きく動き、支承が変形して上の建物の動きを小さくする模型です。');
      timer=setTimeout(()=>{overlay.classList.remove('isolation-demo');model.hidden=true;play.textContent='免震の動きをもう一度見る';},5200);
    },'facility-action');
    const seismicActions=make('div','seismic-actions');
    seismicActions.append(action('免震構造のイラストを見る',showSeismicArt,'facility-action'),play);
    overlay.append(seismicActions,model);viewport.append(overlay);
    controller.signal.addEventListener('abort',()=>clearTimeout(timer),{once:true});
  }
  function parking(stage,id){
    const owner=getOwner(),view=session;
    const parkingSpace={parking:'garage',parkingTower:'parkingTower',bicycle:'bicycle',motorcycle:'motorcycle'}[id];
    const vehicleKind=id==='bicycle'?'bicycle':id==='motorcycle'?'motorcycle':'car';
    const maker=make('details','vehicle-maker');
    maker.append(make('summary','','自分の'+kinds[vehicleKind]+'をつくる'),vehicleStudio(vehicleKind,{
      id:getActor()?.noteId,space:id,
      onRegister:()=>{maker.open=false;registration.scrollIntoView({block:'center'});registration.focus({preventScroll:true});},
    }));
    const registration=make('div','vehicle-registration');
    registration.id='vehicle-registration';registration.tabIndex=-1;
    details.append(maker);
    const list=make('div','parking-grid');
    const floors=make('select');floors.setAttribute('aria-label','駐車区画の階を選ぶ');
    const caption=make('p','parking-section');
    const tools=make('div','garage-tools'),all=action('みんなの車両を並べる',lineup);
    const shortcut=action('車両一覧',lineup,'tower-list');
    dock.querySelector('.world-control-hint').prepend(shortcut);
    function lineup(){
      allRooms=true;featuredSlot=0;selectionRevision++;redraw();
      const {popup,heading}=viewer('みんなの'+kinds[vehicleKind]+'　全'+entries.length+'台','閉じる');
      popup.classList.add('lineup');
      const grid=make('div','vehicle-wall');
      for(const entry of entries){
        const tile=action('',()=>enlarge(entry),'vehicle-tile');
        const photo=make('img');
        photo.alt='';photo.loading='lazy';
        if(vehicleKind==='motorcycle'&&entry.facing==='right')photo.style.transform='scaleX(-1)';
        setArtworkSource(photo,entry.url);
        tile.append(photo,make('b','',parkingNumber(entry.slot,per)+'号室'),make('span','',entry.name));
        grid.append(tile);
      }
      popup.append(grid);popup.showModal();
    }
    const prev=action('前の展示区画',()=>changeGroup(-1)),next=action('次の展示区画',()=>changeGroup(1));
    tools.append(all,prev,next);
    let selectionRevision=0,ownLabel,featuredSlot=0,allRooms=true,entries=[],scope=[],per=12,signature='';
    const bays=vehicleBays[id];
    function currentGroup(){return Math.max(0,Math.floor(scope.findIndex(e=>e.slot===featuredSlot)/bays.length));}
    function changeGroup(by){
      const count=Math.ceil(scope.length/bays.length);
      if(!count)return;
      featuredSlot=scope[((currentGroup()+by+count)%count)*bays.length].slot;
      paintVehicles();
    }
    function enlarge(entry){
      featuredSlot=entry.slot;paintVehicles();
      const {popup,heading}=viewer('駐車車両の拡大展示','← 駐車区画に戻る');
      const photo=make('div','vehicle-portrait'),image=make('img'),nav=make('div','vehicle-switcher');
      photo.append(image);popup.append(photo,nav);
      let selected=entry;
      const display=person=>{
        selected=person;featuredSlot=person.slot;
        if(!scope.some(e=>e.slot===featuredSlot)){allRooms=true;redraw();}else paintVehicles();
        heading.textContent=parkingNumber(person.slot,per)+'号室 · '+person.name+'の'+kinds[vehicleKind];
        image.style.transform=vehicleKind==='motorcycle'&&person.facing==='right'?'scaleX(-1)':'';image.alt=heading.textContent;setArtworkSource(image,person.url);
        displayVehicle(person.url).then(src=>{if(selected===person)image.src=src;});
      };
      function step(by){const i=entries.findIndex(e=>e.slot===selected.slot);if(entries.length)display(entries[(i+by+entries.length)%entries.length]);}
      nav.append(action('← 前の車両',()=>step(-1)),action('次の車両 →',()=>step(1)));
      nav.hidden=entries.length<2;
      display(entry);popup.showModal();
    }
    function paintVehicles(){
      stage.querySelectorAll('.parked-vehicle').forEach(item=>item.remove());
      const group=currentGroup(),groupCount=Math.ceil(scope.length/bays.length);
      const sharing=scope.slice(group*bays.length,(group+1)*bays.length);
      prev.hidden=next.hidden=groupCount<2;
      all.setAttribute('aria-pressed',String(allRooms));
      caption.textContent=sharing.length?((allRooms?'全階':'この階')+' '+scope.length+'台中 '+(group*bays.length+1)+'〜'+(group*bays.length+sharing.length)+'台目')+'　'+sharing.map(e=>parkingNumber(e.slot,per)+'号室').join('・')+'　車両をタップすると拡大できます。':'この展示区画にはまだ車両がありません。';
      sharing.forEach((entry,index)=>{
        const parked=action('',event=>{event.stopPropagation();enlarge(entry);},'parked-vehicle');
        const label=parkingNumber(entry.slot,per)+'号室 · '+entry.name+'の'+kinds[vehicleKind];
        parked.setAttribute('aria-label',label+'を拡大');parked.title=label;parked.dataset.slot=entry.slot;
        const img=make('img');img.alt=label;img.draggable=false;
        const place=({u,v,width,flip})=>{
          parked.style.setProperty('--face',flip?'-1':'1');
          parked.style.left=u*100+'%';parked.style.top=v*100+'%';parked.style.width=width*100+'%';
          parked.style.zIndex=String(20+Math.round(v*100));
        };
        if(id==='parking'){
          const align=(ratio)=>{
            const pose=garageVehiclePose(index,entry.facing,entry.version,ratio);
            place(pose);
            parked.style.setProperty('--garage-axle-x',pose.anchorX*100+'%');
            parked.style.setProperty('--garage-axle-y',pose.anchorY*100+'%');
            parked.style.setProperty('--garage-skew',pose.skew+'deg');
          };
          align();
          img.addEventListener('load',()=>align(img.naturalHeight/img.naturalWidth),{once:true});
        }else{
          const [u,v,width,direction]=bays[index+(id==='motorcycle'&&sharing.length<=2?1:0)];
          place({u,v,width,flip:entry.facing!==direction});
        }
        parked.append(img);stage.append(parked);
        displayVehicle(entry.url).then(src=>{if(parked.isConnected)img.src=src;});
      });
      [...list.querySelectorAll('.bay-view')].forEach(button=>button.setAttribute('aria-pressed',String(sharing.some(e=>String(e.slot)===button.dataset.slot))));
    }
    let facing,faceSave;
    function redraw(){
      const catalog=getCatalog(),count=catalog?.floors??12;per=catalog?.perFloor??12;
      const ownSlot=catalog?.rooms?.find(room=>room.id===owner?.id)?.slot;
      if(ownLabel)ownLabel.textContent=ownSlot?'自分の'+parkingNumber(ownSlot,per)+'号室に登録':'自分の号室に登録';
      const prior=Number(floors.value)||1;
      if(floors.options.length!==count+1){
        floors.replaceChildren(new Option('全階の登録車両','all'));
        for(let n=1;n<=count;n++)floors.append(new Option(n+'階の号室',String(n)));
      }
      const showAllBays=allRooms&&(!owner?.id||selectionRevision>0);
      floors.value=showAllBays?'all':String(Math.min(count,!selectionRevision&&ownSlot?Math.ceil(ownSlot/per):prior));
      const start=showAllBays?1:(Number(floors.value)-1)*per+1;
      entries=facilities.filter(person=>person.transport?.[parkingSpace]).map(person=>{
        const item=person.transport[parkingSpace];
        const resident=catalog?.rooms?.find(room=>room.id===person.id);
        // This published motorcycle faces left despite its original upload metadata.
        const facing=item.version==='dfcbe9c37aac98a1f9f12bbc'?'left':item.facing;
        return {slot:person.slot,id:person.id,name:resident?.avatarName||person.avatarName||(person.noteId==='ss_yr'?'無名S note':person.name)||person.noteId,facing:facing||(vehicleKind==='car'?'left':'right'),version:item.version,url:vehicleImageUrl(person.id,parkingSpace,item.version)};
      }).sort((a,b)=>a.slot-b.slot);
      shortcut.disabled=all.disabled=!entries.length;
      shortcut.textContent=entries.length?'車両一覧 '+entries.length+'台':view.facilityStatus==='loading'?'読込中':view.facilityStatus==='error'?'取得失敗':'登録なし';
      scope=allRooms?entries:entries.filter(e=>e.slot>=start&&e.slot<start+per);
      const own=entries.find(e=>e.id===owner?.id);
      if(facing&&facing.dataset.edited!=='true')facing.value=own?.facing||(vehicleKind==='car'?'left':'right');
      if(faceSave)faceSave.hidden=!own;
      list.replaceChildren();
      for(const slot of (showAllBays?entries.map(e=>e.slot):Array.from({length:per},(_,i)=>start+i))){
        const room=catalog?.rooms?.find(item=>item.slot===slot),number=parkingNumber(slot,per),entry=entries.find(e=>e.slot===slot);
        const bay=make('div','parking-bay');bay.dataset.slot=String(slot);bay.append(make('strong','',number+'号室'));
        if(entry){
          const img=make('img');img.alt=number+'号室の'+kinds[vehicleKind];if(vehicleKind==='motorcycle'&&entry.facing==='right')img.style.transform='scaleX(-1)';setArtworkSource(img,entry.url);img.loading='lazy';
          const show=action('実景で見る・拡大',()=>enlarge(entry),'bay-view');show.dataset.slot=slot;
          show.setAttribute('aria-label',number+'号室の'+kinds[vehicleKind]+'を実景で見る・拡大');
          bay.append(img,make('span','vehicle-owner',entry.name),show);
        }else bay.append(make('span','muted',!catalog?'入居状況確認中':!room?'空室':view.facilityStatus==='ready'?'車両未登録':view.facilityStatus==='error'?'車両情報なし':'車両確認中'));
        list.append(bay);
      }
      paintVehicles();
    }
    function draw(){
      const next=JSON.stringify([getCatalog()?.floors,getCatalog()?.rooms?.map(r=>[r.slot,r.id]),facilities.map(p=>[p.slot,p.name,p.transport?.[parkingSpace]]),view.facilityStatus,selectionRevision]);
      if(next!==signature){signature=next;redraw();}
    }
    floors.addEventListener('change',()=>{allRooms=floors.value==='all';featuredSlot=0;selectionRevision++;draw();});
    details.append(tools,floors,caption,list,registration);
    if(!owner?.id){registration.append(make('p','muted','自分の部屋に入居すると、保存した画像を号室の区画に登録できます。'));
      const enter=make('a','button outline','自分の部屋をつくる');enter.href='./#prompt-play';registration.append(enter);
      return draw;}
    const form=make('form','vehicle-upload');
    ownLabel=make('strong','vehicle-slot-label');
    const kind=make('select');kind.setAttribute('aria-label','登録する車両');
    kind.append(new Option(kinds[vehicleKind],parkingSpace));
    const label=make('label','','自分の車両画像（透過PNG推奨）');
    const file=make('input');file.type='file';file.accept='image/png,image/webp,image/jpeg';label.append(file);
    const save=make('button','button primary','号室の区画に保存');save.type='submit';
    const faceLabel=make('label','','元画像で車両の前が向いている方向');
    facing=make('select');facing.append(new Option('左向き','left'),new Option('右向き','right'));faceLabel.append(facing);
    facing.addEventListener('change',()=>{facing.dataset.edited='true';});
    faceSave=action('登録済み車両の向きを更新',()=>void store(null,true));
    const remove=action('自分の区画から車両を外す',()=>void store(null));
    form.append(ownLabel,kind,label,faceLabel,save,faceSave,remove);registration.append(form);
    let busy=false;
    async function store(image,facingOnly=false){
      if(busy)return;
      const revision=selectionRevision;
      busy=true;save.disabled=remove.disabled=true;announce('車両を保存しています…');
      try{
        const room=await loadOwner();
        if(view!==session)return;
        if(getOwner()?.id!==room.id||!room.isOwner)throw new Error('owner_required');
        const updated=await saveVehicle(room,kind.value,image,facing.value,facingOnly);
        if(view===session){
          if(selectionRevision===revision){
            featuredSlot=updated.slot;allRooms=true;floors.value=String(Math.ceil(updated.slot/(getCatalog()?.perFloor??12)));
          }
          delete facing.dataset.edited;file.value='';
        }
        recordFacility(updated);
        if(view!==session)return;
        const number=parkingNumber(updated.slot,getCatalog()?.perFloor);
        announce(facingOnly?number+'号室の車両の向きを更新しました。':image?`${number}号室の車両を保存しました。`:`${number}号室の車両を外しました。`);
      }catch(error){if(view===session)announce(error.qualityMessage || (error.code==='conflict'?'部屋が更新されました。もう一度保存できます。':'車両を保存できませんでした。画像と部屋の鍵を確認してください。'));}
      finally{busy=false;save.disabled=remove.disabled=false;}
    }
    form.addEventListener('submit',event=>{event.preventDefault();if(!file.files[0]){announce('保存する車両画像を選んでください。');return;}void store(file.files[0]);});
    return draw;
  }
  function render(id,verifiedRoom){
    const space=sharedSpaces[id],view=session;
    const traveler=residentTraveler(verifiedRoom) || getActor();
    const room={id:'showroom',sharedSpace:id,profile:{name:space.title,articles:[]},
      design:{title:space.title,theme:'cinema',light:'natural',avatarMode:'resident'},draftInterior:{source:`./assets/${space.image}.webp`}};
    const loadTraveler=hasRoomKey(getOwner()) && !traveler ? async()=>residentTraveler(await loadPlayer()) || visitor : null;
    const onTraveler=actor=>{if(actor.id && view===session){illustrate.updateActor(actor);view.refresh?.();}};
    const scene=roomStage(room,visitor.source,{traveler:traveler || visitor,loadTraveler,onTraveler,signal:controller.signal,inputRoot:dialog,preparedInterior:view.interior});
    const stage=scene.querySelector('.world-stage');stage.classList.add('shared-stage');stage.dataset.space=id;
    view.facilityStatus=facilitiesLoaded?'ready':'loading';
    details.replaceChildren(make('p','',space.note));
    const controls=scene.querySelector('.world-control-dock');
    dock.hidden=false;dock.replaceChildren(controls);content.replaceChildren(scene);

    if(id==='lobby'||id==='driveway'){
      const join=()=>{hideSpace();removeSpaceFromUrl();enterTower();};
      const entry=action('ここから入居する',join,'facility-action lobby-entry');
      stage.closest('.shared-viewport').append(entry);
      details.prepend(make('p','','「ここから入居する」でアバターと部屋を作れます。２枚ができたら空室を選び、本人確認に進みます。'));
    }
    const hint=controls.querySelector('.world-control-hint');
    hint.querySelector('strong').remove();
    if(id==='lobby'||id==='sky'){
      hint.prepend(action('住人一覧',()=>{
        if(dialog.dataset.info==='closed')dialog.querySelector('#shared-info').click();
        details.querySelector('.lounge-directory').scrollIntoView({block:'start'});
      },'tower-list'));
    }
    if(id==='lobby'||id==='sky')view.refresh=guests(stage);
    if(id==='concierge'){cameras(stage);view.refresh=rolePanel(stage,'manager');}
    if(['parking','parkingTower','bicycle','motorcycle'].includes(id))view.refresh=parking(stage,id);
    if(id==='boiler'||id==='seismic')view.refresh=equipment(stage,id);
    view.refresh?.();
    if(location.hash==='#vehicle-registration' && details.querySelector('.vehicle-registration')){
      if(dialog.dataset.info==='closed')document.getElementById('shared-info').click();
      const registration=details.querySelector('.vehicle-registration');
      registration.focus({preventScroll:true});registration.scrollIntoView({block:'center'});
    }
    if(facilitySpaces.includes(id)){
      // A single snapshot serves every floor until the visitor asks for a refresh.
      const signal=controller.signal;
      const refresh=action('駐車区画・名簿を更新',()=>view.syncFacilities(),'quiet facility-refresh');
      details.append(refresh);
      view.syncFacilities=async()=>{
        if(view!==session||signal.aborted||refresh.disabled)return;
        refresh.disabled=true;
        try{
          await readFacilities();
          if(view!==session||signal.aborted)return;
          view.facilityStatus='ready';
          view.refresh?.();
          refresh.textContent='駐車区画・名簿を更新';
        }catch{
          if(view!==session||signal.aborted)return;
          view.facilityStatus=facilitiesLoaded?'ready':'error';
          view.refresh?.();
          refresh.textContent='更新できませんでした。もう一度試す';
        }finally{
          refresh.disabled=false;
        }
      };
      if(!facilitiesLoaded || facilitiesRequest)void view.syncFacilities();
    }
    const create=action('ここでイラスト・note記事をつくる',()=>{
      const actor=getActor();
      const href=new URL(location.href);href.search='';href.searchParams.set('space',id);href.hash='';
      illustrate({label:space.title,scene:space.scene,articleScene:space.scene,href:href.href,id:actor?.noteId,
        vehicles:actor?.vehicles,vehiclePlace:id==='parking'?'garage':id,
        avatarSource:actor?.custom||actor?.profile||actor?.host ? actor.source : undefined,
        backgroundUrl:new URL(`./assets/${space.image}.webp`,location.href).href,occupied:Boolean(actor?.id)});
    });
    details.append(create);
    bindStudio({id,space,stage,controls,details,nav});
    const outside=make('details','outside-routes');
    outside.append(make('summary','','アルバム・街の行き先'));
    const places=make('nav','lounge-routes');
    places.setAttribute('aria-label','街の行き先');
    for(const [label,url] of [['思い出アルバム','../#album'],['星灯りの天文台','../observatory/'],['企画一覧','../#events'],['魔法の入口','../']]){
      const link=make('a','quiet',label+' →');
      link.href=url;places.append(link);
    }
    outside.append(places);details.append(outside);
    if(id==='owner'){
      const link=make('a','button outline','無名S noteの作品を読む ↗');link.href='https://note.com/ss_yr';link.target='_blank';link.rel='noopener';details.append(link);
    }
    window.AtelierJourney?.visit({
      zone:'tower', id:'space-'+id, title:floorLabel(levelFor(id))+' '+space.title,
      art:'tower/assets/'+space.image+'.webp',
    });
  }
  function open(id,animate=true,restore=false){
    if(!Object.hasOwn(sharedSpaces,id))return;
    cancelDoors();
    const view={id,arrived:false};
    session=view;
    // Start the selected floor while the doors or lift are still moving.
    if(id!=='owner'){
      view.interior=new Image();
      view.interior.fetchPriority='high';
      view.interior.decoding='async';
      view.interior.src='./assets/'+sharedSpaces[id].image+'.webp';
      view.interior.decode().catch(()=>{});
    }
    const arrive=()=>{
      if(session!==view)return;
      controller?.abort();controller=new AbortController();current=id;view.arrived=true;
      const level=levelFor(id);
      travel.setFloor(level);
      title.textContent=`${floorLabel(level)} · ${sharedSpaces[id].title}`;announce('');
      for(const link of nav.children){
        if(link.dataset.destination===id)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
      }
      if(!restore){
        const url=new URL(location.href);
        if(url.searchParams.get('space')!==id||url.searchParams.has('room')){
          url.searchParams.delete('room');
          url.searchParams.set('space',id);
          history.pushState({towerSpace:true},'',url);
        }
      }
      if(!dialog.open)dialog.showModal();
      centerDestination();
      content.closest('.shared-scroll').scrollTop=0;
      nav.parentElement.scrollTop=0;
      if(id!=='owner'){render(id);return;}
      // The server validates the resident's key before returning isOwner.
      const gate=make('div','owner-door');
      const notice=make('p','','ここから先はタワーオーナー専用です。');
      gate.append(notice,action('天空ラウンジへ戻る',()=>open('sky')));
      content.replaceChildren(gate);details.replaceChildren();dock.replaceChildren();dock.hidden=true;
      const owner=getOwner();
      if(!owner?.id||(owner.noteId&&owner.noteId!=='ss_yr'))return;
      notice.textContent='オーナーの鍵を確認しています…';
      void loadOwner().then(room=>{
        if(session!==view)return;
        if(room.isOwner===true&&room.id===getOwner()?.id&&room.noteId==='ss_yr'){
          render(id,room);
        }else notice.textContent='オーナーの鍵を確認できませんでした。';
      }).catch(()=>{if(session===view)notice.textContent='オーナーの鍵を確認できませんでした。接続を確かめて開き直してください。';});
    };
    if(id==='lobby'&&animate){if(dialog.open)dialog.close();entrance(arrive);}
    else if(animate)travel(levelFor(id),arrive);
    else arrive();
  }
  function centerDestination(){
    const active=nav.querySelector('[aria-current="location"]');
    if(active && nav.clientWidth){
      const box=active.getBoundingClientRect();
      nav.scrollLeft+=box.left-nav.getBoundingClientRect().left+(box.width-nav.clientWidth)/2;
    }
  }
  const shortcuts=document.querySelector('.shared-shortcuts');
  // Tiny previews are enough behind the game. Sharpen the wide cards when they become visible.
  const showPhotograph=typeof IntersectionObserver==='undefined' ? null : new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting || dialog.open)continue;
      const photo=target.querySelector('img');
      const original='./assets/'+sharedSpaces[target.dataset.space].image+'.webp';
      if(photo.clientWidth>240 && photo.getAttribute('src')!==original){
        const preview=photo.src;
        photo.addEventListener('error',()=>{photo.src=preview;},{once:true});
        photo.src=original;
      }
      showPhotograph.unobserve(target);
    }
  });
  const stops=[
    ['lobby','住人に会う'],['sky','空から街を眺める'],['concierge','モニターをのぞく'],
    ['driveway','雨上がりの玄関へ'],['bicycle','自転車を飾る'],['motorcycle','バイクを並べる'],
    ['parking','車を見学する'],['parkingTower','愛車を登録する'],['boiler','配管をたどる'],
    ['seismic','免震装置を動かす'],['owner','オーナー専用']
  ];
  for(const [id,caption] of stops){
    const space=sharedSpaces[id];
    const card=action('',()=>open(id),'facility-stop');
    card.dataset.space=id;
    const image=make('img');
    image.loading='lazy';image.alt='';
    image.src='./assets/'+(id==='owner'?'':'thumbs/')+space.image+'.webp';
    card.append(image,make('span','level'),make('strong','',space.title),make('small','',caption));
    shortcuts.append(card);
    showPhotograph?.observe(card);
  }

  function refreshNav(){
    for(const item of nav.children){
      const id=item.dataset.destination;
      item.textContent=`${floorLabel(levelFor(id))} ${sharedSpaces[id].title}`;
    }
    for(const card of shortcuts.children){
      card.querySelector('.level').textContent=floorLabel(levelFor(card.dataset.space));
    }
    if(session?.arrived)title.textContent=`${floorLabel(levelFor(current))} · ${sharedSpaces[current].title}`;
  }
  for(const id of Object.keys(sharedSpaces)){
    const item=action('',()=>open(id),'shared-nav-button');
    item.dataset.destination=id;nav.append(item);
  }
  refreshNav();
  document.getElementById('shared-back').addEventListener('click',goBack);
  dialog.addEventListener('cancel',event=>{
    if(event.target!==dialog)return;
    event.preventDefault();
    goBack();
  });
  document.getElementById('shared-info').addEventListener('click',event=>{
    const open=dialog.dataset.info==='closed';dialog.dataset.info=open?'open':'closed';
    event.currentTarget.setAttribute('aria-expanded',String(open));event.currentTarget.textContent=open?'案内をしまう':'案内を開く';
    if(open)centerDestination();
  });
  document.getElementById('shared-exit').addEventListener('click',()=>{hideSpace();entrance(()=>{
    const destination=new URL('../halloween-exhibition/preview/diorama-city/?arrival=tower',location.href);
    location.assign(destination);
  });});
  function restoreSpace(){
    const url=new URL(location.href);
    const id=url.searchParams.get('space');
    if(!url.searchParams.has('room')&&Object.hasOwn(sharedSpaces,id)){
      if(!dialog.open||!session?.arrived||session.id!==id)open(id,false,true);
    }else hideSpace();
  }
  window.addEventListener('popstate',restoreSpace);
  window.addEventListener('pageshow',event=>{if(event.persisted)restoreSpace();});
  const initial=new URL(location.href);
  if(!initial.searchParams.has('room')&&Object.hasOwn(sharedSpaces,initial.searchParams.get('space')))restoreSpace();
  else if(initial.searchParams.get('from')==='diorama'&&!initial.searchParams.has('room')){
    const clean=new URL(initial);
    clean.searchParams.delete('from');
    history.replaceState(history.state,'',clean);
    if(!['#prompt-play','#prompt-import'].includes(initial.hash))open('lobby');
  }
  return {open,refresh(){refreshNav();if(dialog.open&&session?.arrived)session.refresh?.();}};
}
