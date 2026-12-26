import {colours,createFair,spotlight,stalls} from './firework-fair.js';
import {drift,routeMarkers,seedLight,volley,studioBorder} from './fair-art.js';
import {createFootsteps} from './lantern-path.js';
import {streetPoint} from './atelier-walk.js';
import {getTownMap} from './story-data.js';

const today=()=>globalThis.AtelierJourney?.today?.()||new Date(Date.now()+32400000).toISOString().slice(0,10);
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
const byId=id=>colours.find(c=>c.id===id);

export function nightParade({el,button,beginPanel,panel,content,session,notify,closePanel,
 read,profile,mark,eyeCamera,eyeView,motion}){
 const route=createFootsteps({stop:session.stop,notice:notify});
 const world=document.querySelector('.town-world');
 const canvas=el('canvas');
 canvas.id='fair-sky';canvas.setAttribute('aria-hidden','true');
 world.append(canvas);
 const ctx=canvas.getContext('2d');
 const action=button('',open);action.id='fair-open';
 const heading=el('strong'),dots=el('span');
 dots.setAttribute('aria-hidden','true');
 action.append(heading,dots);
 document.getElementById('letter-gallery').before(action);
 let storage;try{storage=localStorage;}catch{}
 let fair=createFair(today(),storage),record=fair.snapshot(),stands=[],current='',points=[];
 let launchedAt=-10,clock=0,stamp=-1,dayCheck=-1,signature='';
 let bounds={width:0,height:0},dpr=1,still='';
 function measure(){
  bounds={width:world.clientWidth,height:world.clientHeight};
  dpr=clamp(window.devicePixelRatio||1,1,1.5);
  canvas.width=Math.round(bounds.width*dpr);canvas.height=Math.round(bounds.height*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);still='';
 }
 function cancel(){route.cancel();}
 function walk(point){
  if(!point)return;
  const {state}=session.snapshot();
  if(point.id&&Math.hypot(point.x-state.position.x,point.z-state.position.z)<.14){
   // A saved avatar can start a new day standing on the selected stall.
   // A deliberate visit counts here too, but simply loading never does.
   pick(state,true);
   return;
  }
  const destination=point.id?point:streetPoint(getTownMap(state.mapId),point);
  if(!destination){notify('道か家をタップしてみよう。');return;}
  route.walk(state,destination);
 }
 function afterClose(fn){
  panel.addEventListener('close',fn,{once:true});closePanel();
 }
 function launch(){
  if(!fair.light())return;
  record=fair.snapshot();launchedAt=clock;
  const hero=byId(record.order[0]);
  globalThis.AtelierJourney?.visit({zone:'halloween',id:'fireworks',
    title:'三色の花火',art:'journey/halloween.webp'});
  notify(hero.shape+'の花火！「記念品」から作品を読んで、ランタンを温室へ。');
 }
 function open(){
  if(route.path().length){cancel();session.stop();return;}
  if(record.order.length===3&&!record.launched){launch();return;}
  guide();
 }
 function guide(){
  beginPanel(record.launched?'花火の記念品':'三色の花火巡り',{kind:'bonfire',eyebrow:'ハロウィンの作家街　✦　今夜のお祭り'});
  const section=el('section',undefined,'fair-guide');
  content.append(section);
  const poster=el('div',undefined,'fair-poster');
  const stage=el('canvas');stage.width=700;stage.height=248;
  stage.setAttribute('aria-label','三色の火種で打ち上がる、かぼちゃ・星の冠・三日月の花火');
  const c=stage.getContext('2d');c.scale(2,2);
  const order=[...record.order.map(byId),...colours.filter(item=>!record.order.includes(item.id))];
  c.scale(1,1.32);volley(c,350,94,2.65,order);
  poster.append(stage,el('strong',record.launched?'今夜の一番星　'+order[0].shape:'火種　'+record.order.length+' / 3'));
  section.append(poster);
  if(record.launched){
   const prize=el('a','花火のランタンを温室に飾る　→','button-link primary');
   prize.href='../../../#garden';
   section.append(prize,button('もう一度、花火を打ち上げる',()=>afterClose(launch)));
  }else{
   section.append(el('p','道の上で光るかぼちゃに近づくと、火種と作家の一篇が見つかります。三色集めて花火を上げると、温室に飾れるランタンがもらえます。'));
   const text=record.order.length?'最初の花火は「'+order[0].shape+'」。':'最初に拾う色で、最初の花火の形が決まります。';
   if(record.order.length<3)section.append(el('p',text+'　道をタップして歩くか、下のボタンで向かおう。','fair-tip'));
  }
  if(record.order.length===3&&!record.launched){
   section.append(button('三色の花火を打ち上げる',()=>afterClose(launch),'primary'));
  }
  const roster=read();
  for(const item of stands){
   if(record.order.includes(item.id))continue;
   const label=button('「'+item.name+'」へ歩く',()=>afterClose(()=>walk(item)),'fair-go');
   label.style.setProperty('--gem',item.colour);
   label.append(el('small',item.shape));
   section.append(label);
  }
  if(record.order.length){
   section.append(el('h3','火種が照らすハロウィン作品'));
   for(const id of record.order){
    const person=spotlight(roster,record.day,id);
    if(!person)continue;
    const item=byId(id),work=person.works[0];
    const card=el('article',undefined,'fair-card');
    card.style.setProperty('--gem',item.colour);
    const title=el('a',undefined,'fair-work');
    title.href=work.url;title.target='_blank';title.rel='noopener noreferrer';
    title.append(el('small',item.name+'　✧　'+person.name),el('strong',work.title),el('span','noteで読む　↗'));
    card.append(title);
    section.append(card);
    mark(person.id,work.url,title,card);
    card.append(button(person.name+'の展示を見る',()=>profile(person.id)));
   }
  }
  section.append(el('p',record.saved?'火種とおすすめの作品は毎日、午前0時（日本時間）に入れ替わります。集めた記録はこのブラウザに残ります。':'このブラウザでは火種を保存できません。今の画面でお楽しみください。','fair-tip'),button('街へ戻る',closePanel));
 }
 function step(state,input,dt,speed,manual){
  if(manual)cancel();
  const vector=route.step(state,input,dt,speed);
  const path=route.path();
  if(path.length&&eyeView()&&motion()){
   // The last segment often runs sideways. Face the entrance on arrival.
   const end=path[path.length-1],{yaw,pitch}=eyeCamera.snapshot();
   const atDoor=state.mapId==='creator-quarter'&&Math.hypot(state.position.x-end.x,state.position.z-end.z)<3&&
    getTownMap(state.mapId).buildings.some(h=>Math.hypot(h.door.x-end.x,h.door.z+.38-end.z)<.2);
   const angle=(atDoor?0:Math.atan2(-vector.x,-vector.z))-yaw;
   const delta=Math.atan2(Math.sin(angle),Math.cos(angle));
   eyeCamera.look(-clamp(delta,-dt*3,dt*3)/.005,atDoor?clamp(pitch,-dt,dt)/.004:0);
  }
  return vector;
 }
 function trigger(x,y,point){
  const hit=points.find(p=>Math.hypot(p.x-x,p.y-y)<Math.max(24,p.r*1.33));
  if(hit){walk(hit.item);return true;}
  if(point)walk(point);
  return false;
 }
 function hud(){
  const count=record.order.length,walking=route.path().length>0;
  const label=walking?'歩行停止':record.launched?'記念品':count===3?'打ち上げる':'花火 '+count+'/3';
  const key=current+label+record.order.join();
  if(key===signature)return;
  signature=key;
  action.hidden=!stands.length&&!walking;
  action.dataset.ready=String(count===3);
  action.dataset.walking=String(walking);
  heading.textContent=label;
  action.setAttribute('aria-label',walking?'自動歩行を止める':record.launched?'花火の記念品と作品を見る':count===3?'三色の花火を打ち上げる':'三色の花火巡り　火種'+count+' / 3');
  dots.replaceChildren();
  for(const item of colours){
   const gem=el('i');gem.style.setProperty('--gem',item.colour);gem.dataset.lit=String(record.order.includes(item.id));
   dots.append(gem);
  }
 }
 function syncDay(snapshot){
  if(snapshot.time>=dayCheck){
   dayCheck=snapshot.time+1;
   const day=today();
   if(record.day!==day){cancel();fair=createFair(day,storage);record=fair.snapshot();current='';launchedAt=-10;still='';}
  }
  if(current!==snapshot.state.mapId){
   current=snapshot.state.mapId;stands=stalls(current,record.day);
   if(!stands.length)launchedAt=-10;
   points=[];still='';
  }
  pick(snapshot.state,snapshot.walking);
 }
 function pick(state,active){
  if(stands.length&&active&&record.order.length<3){
   const item=fair.collect(current,state.position,active);
   if(item){
    record=fair.snapshot();
    const author=spotlight(read(),record.day,item.id);
    notify(record.order.length===3?'三色がそろった！　画面上の「打ち上げる」を押そう。':
      item.name+'の火種　'+record.order.length+'/3　'+(author?'「花火」で'+author.name+'の作品を発見！':'次の色も探そう。'));
   }
  }
 }
 function draw(snapshot,project,zoom,distance){
  const {state,time}=snapshot;
  clock=time;
  syncDay(snapshot);hud();
  if(!bounds.width||!bounds.height)measure();
  const {width:w,height:h}=bounds;
  const moving=motion(),t=moving?clock:0;
  const active=clock-launchedAt<4.6;
  const map=getTownMap(current);
  const fps=active?42:(map.outdoor||snapshot.walking?27:15);
  if(moving&&time-stamp<1/fps)return;
  stamp=time;
  const k=[current,zoom,distance,state.position.x,state.position.z,record.order.length,record.launched,
    eyeView(),eyeCamera.snapshot().yaw,eyeCamera.snapshot().pitch,route.path().length,active].join('/');
  if(!moving&&!snapshot.walking&&still===k)return;
  still=moving?'':k;
  ctx.clearRect(0,0,w,h);points=[];
  if(stands.length){
   const shade=ctx.createLinearGradient(0,0,0,h);
   shade.addColorStop(0,'#33114b25');shade.addColorStop(.65,'#3b1c5803');shade.addColorStop(1,'#160b3159');
   ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
   drift(ctx,w,h,t,current==='creator-quarter'?3:5);
  }
  if(!map.outdoor)studioBorder(ctx,w,h,project,map,t);
  routeMarkers(ctx,project,state.position,route.path(),t);
  for(const [i,item]of stands.entries()){
   const d=Math.hypot(item.x-state.position.x,item.z-state.position.z);
   if(d>19||d<.65)continue;
   const p=project({...item,y:1.05});
   if(!p||p.x<-36||p.x>w+36||p.y<0||p.y>h+36)continue;
   const picked=record.order.includes(item.id);
   const radius=(picked?.59:1)*(eyeView()?clamp(h*.21/d,9,38):21);
   seedLight(ctx,p,radius,item,t+i,picked);
   if(!picked)points.push({...p,item,r:radius});
  }
  if(active)volley(ctx,w,h,moving?clock-launchedAt:2.63,record.order.map(byId));
 }
 function mapGuide(canvas,mapId){
  const map=getTownMap(mapId),c=canvas.getContext('2d');
  const scale=Math.min((canvas.width-20)/map.width,(canvas.height-20)/map.height);
  const left=(canvas.width-map.width*scale)/2,top=(canvas.height-map.height*scale)/2;
  const available=stalls(mapId,record.day).filter(item=>!record.order.includes(item.id));
  if(mapId==='creator-quarter'){
   c.save();c.textAlign='center';c.textBaseline='middle';c.font='bold 24px system-ui';
   for(const [i,house] of map.buildings.entries()){
    const x=left+(house.x+house.w*.5)*scale,y=top+(house.z+house.h*.5)*scale;
    c.fillStyle=house.homePalette?.roof||'#413246';c.beginPath();c.arc(x,y,25,0,Math.PI*2);c.fill();
    c.lineWidth=2;c.strokeStyle='#fada9e';c.stroke();
    c.fillStyle='#fff2c7';c.fillText(String(i+1).padStart(2,'0'),x,y);
   }
   c.restore();
  }
  for(const item of available){
   const p={x:left+item.x*scale,y:top+item.z*scale};
   seedLight(c,p,27,item,0,false);
  }
  const player=session.snapshot().state.position;
  const px=left+player.x*scale,py=top+player.z*scale;
  c.save();c.beginPath();c.moveTo(px,py-18);c.lineTo(px-13,py+13);c.lineTo(px+13,py+13);c.closePath();
  c.fillStyle='#fffbf1';c.fill();c.strokeStyle='#15213c';c.lineWidth=4;c.stroke();c.restore();
  const instruction=el('p','白い三角が現在地。'+(available.length?'かぼちゃか道':'道')+'をタップすると、そこまで歩きます。'+(mapId==='creator-quarter'?'家を押すと玄関まで歩きます。':'')+'方向パッドか「歩行停止」で止まれます。','subtle');
  content.append(instruction);
  canvas.onclick=e=>{
   const rect=canvas.getBoundingClientRect();
   const point={x:((e.clientX-rect.left)*canvas.width/rect.width-left)/scale,z:((e.clientY-rect.top)*canvas.height/rect.height-top)/scale};
   // On narrow screens the 80-tile map has only a few pixels per tile.
   // Resolve near taps to the closest remaining pumpkin, including ties.
   const distance=p=>Math.hypot(p.x-point.x,p.z-point.z);
   const closest=available.slice().sort((a,b)=>distance(a)-distance(b))[0];
   const threshold=18*canvas.width/rect.width/scale;
   const nearestHouse=mapId==='creator-quarter'&&map.buildings.map(h=>({x:h.x+h.w/2,z:h.z+h.h/2})).sort((a,b)=>distance(a)-distance(b))[0];
   const preferHome=nearestHouse&&distance(nearestHouse)<=threshold&&(!closest||distance(nearestHouse)<distance(closest));
   const stop=preferHome?nearestHouse:closest&&distance(closest)<threshold?closest:null;
   afterClose(()=>walk(stop||point));
  };
 }
 return {step,cancel,draw,trigger,measure,mapGuide,guide};
}
