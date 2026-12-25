import {roster, completeRoster, room} from './people.js?v=3';
import {festival} from './events.js?v=4';
import {life} from './garden.js';
import {library} from './gazette.js';
import {areas, portrait, postcard, diary, download} from './album.js?v=3';
import {community} from './participate.js?v=4';
import {bindMap,city} from './map.js?v=4';

const trip = window.AtelierJourney;
const $ = selector => document.querySelector(selector);
const panel = $('#panel'), content = $('#content');
const district = 'halloween-exhibition/preview/diorama-city/';
const gallery = 'halloween-exhibition/preview/';
let rosterReady = false, loadingError = false;
const ready = completeRoster().catch(()=>{loadingError=true;}).finally(()=>{rosterReady = true;});
const profileIcon=$('#portrait svg').cloneNode(true);
let currentPanel = '', renderId = 0;
const dayNumber = () => Math.floor(Date.parse(trip.today())/86400000);
const {dateMessage,adventure} = trip;
function make(tag,text,cls) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (cls) element.className = cls;
  return element;
}
function action(label,fn,cls='sub') {
  const button = make('button',label,cls);
  button.type = 'button';
  button.addEventListener('click',fn);
  return button;
}
function link(label,url,cls='sub') {
  const a = make('a',label,cls);
  a.href = url;
  if (url.startsWith('https://note.com/')) {
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  }
  return a;
}
function group(...children) {
  const box = make('div','','row');
  box.append(...children);
  return box;
}
const hint = text => make('p',text,'hint');
const portraits = new WeakMap();
const visible = 'IntersectionObserver' in window ? new IntersectionObserver(entries=>{
  for (const {target,isIntersecting} of entries) {
    if (isIntersecting && target.isConnected) void portrait(target,portraits.get(target));
    if (isIntersecting || !target.isConnected) visible.unobserve(target);
  }
}) : null;
function face(person) {
  const badge = make('span','✦','face');
  badge.setAttribute('aria-hidden','true');
  if (person.avatar && visible) {
    portraits.set(badge,person);
    visible.observe(badge);
  } else if (person.avatar) void portrait(badge,person);
  return badge;
}
function traveler() {
  return trip.profile();
}
function show(id,title) {
  currentPanel = id;
  panel.dataset.screen=id;
  renderId++;
  $('#panelTitle').textContent = title;
  content.replaceChildren();
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
  $('#dismiss').focus({preventScroll:true});
}
let trail=[];
function go(id) {
  if (!panels[id]) return;
  if(panel.open&&currentPanel&&panels[currentPanel]&&currentPanel!==id){
    const index=trail.indexOf(id);
    if(index>=0)trail=trail.slice(0,index);else trail.push(currentPanel);
  }
  const method=!panel.open && !history.state?.atelierSheet?'pushState':'replaceState';
  history[method]({atelierSheet:true,hasBase:method==='pushState'||history.state?.hasBase===true},'','#'+id);
  panels[id]();
}
function close(unwind=true) {
  trail=[];
  if(unwind && history.state?.hasBase && panel.open){
    panel.close();currentPanel='';refresh();history.back();return;
  }
  if (panel.open) panel.close();
  history.replaceState(null,'',location.pathname+location.search);
  currentPanel = '';
  refresh();
}
function refresh() {
  updateGarden();
  const player = traveler();
  $('#traveler').textContent = player.guest && player.name==='ゲスト' ? '自分の設定' : player.name;
  const portraitSlot=$('#portrait').cloneNode(false);
  portraitSlot.append(profileIcon.cloneNode(true));
  $('#portrait').replaceWith(portraitSlot);
  if(player.avatar) void portrait(portraitSlot,player);
  const quest = adventure();
  $('#progress').textContent = quest.reward ? '今日の配達完了　✦' : '手紙の灯り　'+quest.count+' / 3';
  $('#start span').textContent = quest.reward ? '配達記念の絵はがき' : quest.count===3 ? '手紙の謎を解く' : quest.count ? '手紙の続きをひらく' : '街の手紙をひらく';
  $('#quick').textContent = trip.events().length ? '思い出アルバムを見る　›' : '絵はがきをつくる　›';
}
function letter() {
  show('letter','街の住人からの手紙');
  const quest = adventure();
  if (quest.reward) {
    content.append(make('div',quest.story[3],'notePaper'),hint('今日の配達は完了。次の手紙は日本時間の午前0時に届きます。'),
      action('配達記念の絵はがきへ',()=>album(quest.reward),'gold'),action('ほかの作者を訪ねる',()=>go('people')));
    return;
  }
  const player = trip.profile();
  const paper = make('div','','notePaper');
  paper.append(make('p',player.guest && player.name==='ゲスト'?'扉をひらいたあなたへ':player.name+'さんへ'),make('p','雨にぬれて、手紙の大切なところが三文字だけ消えてしまいました。運河の街、マンションの一室、天文台を巡って、消えた言葉を見つけてください。'),make('small','星灯りの街の住人より'));
  content.append(paper);
  const stops = make('div','','stops');
  content.append(stops);
  const doors = roster.filter(person=>person.room && person.id!==player.noteId);
  const seed = Array.from(player.noteId || player.name).reduce((n,c)=>n+c.codePointAt(0),quest.day);
  const resident = doors[seed%doors.length];
  const tripStops = [
    ['town','運河のカフェへ','窓辺の読書席に立ち寄る',district+'?area=canal&spot=cafe.reading'],
    ['tower',resident ? resident.number+'号室　'+resident.name : 'マンションへ','部屋を訪ねる',resident ? room(resident.room) : 'tower/?space=sky'],
    ['sky','屋上の天文台へ','星図を一つ完成させる','observatory/']
  ];
  const {code} = quest;
  tripStops.forEach(([image,label,help,path],i)=>{
    const found = quest.found[i];
    const destination = link('',path,found?'done':'');
    const art = make('img'); art.src=image==='sky'?'observatory/dome.webp':'journey/'+image+'.webp';art.alt='';
    const labelBox = make('span');
    labelBox.append(make('strong',label),make('small',found ? '灯りを発見　'+found.title : help));
    destination.append(art,labelBox,make('i',found?'「'+code[i]+'」':'→'));
    stops.append(destination);
  });
  if (quest.count===3) puzzle(quest,code);
  else content.append(hint('行く順番は自由です。寄り道でも、同じエリアで見つけた灯りなら使えます。集めたら「魔法の入口」に戻ってください。'),
    group(action('名前と姿を選ぶ',()=>go('profile')),action('絵はがきをつくる',()=>go('album'))));
  if (!trip.persistent) content.append(hint('このブラウザでは次回まで記録を保存できない場合があります。'));
}
function puzzle(quest,code) {
  const answer = make('h3','○　○　○');
  const row = group();
  const choices = [];
  const message = make('p',quest.story[1]);
  message.setAttribute('role','status');
  content.append(make('h3','三文字を並べて、手紙を届けよう'),message,answer,row);
  function reset() {
    choices.length=0;
    answer.textContent='○　○　○';
    for (const child of row.children) child.disabled=false;
  }
  for (const char of code) {
    const key = action(char,()=>{
      choices.push(char);
      key.disabled=true;
      answer.textContent=choices.join('　');
      if (choices.length!==3) return;
      if (choices.join('')!==quest.story[0]) {
        message.textContent='もう一度。'+quest.story[1];
        reset();return;
      }
      if (quest.day!==dayNumber()) {letter();return;}
      trip.visit({zone:'post',id:'letter-'+trip.today(),title:quest.story[2],art:district+'assets/'+quest.story[4]+'.webp'});
      refresh();
      letter();
    },'gold');
    row.append(key);
  }
  content.append(action('並べ直す',reset));
}

function profile(afterSave) {
  show('profile','名前と姿を選ぶ');
  const player = traveler();
  if (!player.guest) {
    const title = make('div','','tip');
    title.append(face(player),make('h3',player.name));
    content.append(title,hint('マンションで本人確認したキャラクターを使っています。'),link('マンションへ','tower/','gold'),action('今日の手紙へ',()=>go('letter')));
    return;
  }
  const name = make('input'); name.maxLength=24;name.value=['ゲスト','灯守','庭師','司書'].includes(player.name)?'':player.name;name.placeholder='ニックネーム（任意）';
  const label=make('label','街で使う名前');label.append(name);
  const id=make('input');id.maxLength=32;id.value=player.noteId;id.placeholder='例　ss_yr';id.autocapitalize='none';id.spellcheck=false;
  const handle=make('label','note ID（任意）');handle.append(id);
  const options = make('div','','choices');
  let selected=player.avatar;
  for (const outfit of trip.outfits) {
    const button=action('',()=>{
      selected=outfit.avatar;
      for (const other of options.children) other.setAttribute('aria-pressed',String(other===button));
    },'');
    button.setAttribute('aria-pressed',String(outfit.avatar===selected));
    const icon=face({...outfit,atlas:true});
    if(!outfit.avatar) icon.replaceChildren(profileIcon.cloneNode(true));
    button.append(icon,make('span',outfit.label));
    options.append(button);
  }
  const form=make('form','','set');
  const save=make('button','この姿で遊ぶ','gold');
  form.append(action('髪や服を選んでアバターをつくる',()=>window.AtelierCreate.avatar()),options,label,handle,hint('登録なしで遊べます。IDはこの端末で行き先を選ぶために使います。入居の本人確認はマンションで行えます。'),save);
  id.oninput=()=>id.setCustomValidity('');
  form.onsubmit=e=>{
    e.preventDefault();
    const noteId=id.value.trim().replace(/^@/,'').toLowerCase();
    if (noteId && !/^[a-z0-9_]{1,32}$/.test(noteId)) {
      id.setCustomValidity('英数字とアンダーバーでnote IDを入力してください。');id.reportValidity();return;
    }
    trip.setGuest({noteId,name:name.value.trim()||noteId,avatar:selected,design:selected===player.avatar?player.design:null});
    refresh();
    if(typeof afterSave==='function') {history.replaceState(history.state,'','#album');afterSave();}
    else go('letter');
  };
  content.append(form,action('自分の部屋をつくる',()=>go('resident')));
}

function neighbor(person) {
  const button=action('',()=>detail(person),'neighbor');
  const info=make('span');
  info.append(make('strong',person.name),make('small',person.number+'号室'));
  button.append(face(person),info);
  return button;
}
function detail(person) {
  show('creator','クリエイターを訪ねる');
  const heading=make('div','','tip');
  heading.append(face(person),make('h3',person.name));
  const options=make('div','','set routeLinks');
  options.append(link('マンション・'+person.number+'号室へ　→',room(person.room),'gold'));
  options.append(link('noteプロフィール ↗','https://note.com/'+person.id));
  content.append(heading,options);
  const shelf=make('section','','bookshelf');
  shelf.append(hint('本棚を開いています…'));content.append(shelf);
  fetch('tower/published/rooms/'+person.room+'.json',{credentials:'omit',signal:AbortSignal.timeout(7000)})
    .then(r=>r.json()).then(data=>{
      if(!shelf.isConnected||data.noteId!==person.id)return;
      shelf.replaceChildren();
      if(person.title)shelf.append(make('h3',person.title));
      if(data.profile?.description)shelf.append(make('p',data.profile.description));
      const books=(data.profile?.articles||[]).filter(a=>a.title&&a.url?.startsWith('https://note.com/'+person.id+'/n/')).slice(0,3);
      if(books.length)shelf.append(make('h3',person.name+'の本棚'));
      for(const a of books)shelf.append(link(a.title+'　↗',a.url,'bookSpine'));
    }).catch(()=>shelf.replaceChildren(hint('本棚を取得できません。プロフィールから作品をご覧ください。')));
  if (person.avatar) content.append(action('一緒に絵はがきに登場',()=>album(null,person)));
  content.append(action('ほかの作者を探す',()=>go('people')));
}
function people() {
  show('people','マンションの住人');
  const query=make('input');
  query.type='search';query.placeholder='名前・note ID・号室';query.setAttribute('aria-label',query.placeholder);
  const result=make('div');result.id='matches';
  const draw=()=>{
    const normalize=field=>field.normalize('NFKC').replace(/\s+/g,'').replace(/^@/,'').toLowerCase();
    const key=normalize(query.value);
    const found=roster.filter(actor=>[actor.name,actor.id,actor.number?actor.number+'号室':''].some(field=>normalize(field).includes(key)));
    result.replaceChildren(...found.map(neighbor));
    if (!found.length) result.append(hint(!rosterReady?'読み込み中…':loadingError?'住人を読み込めませんでした。少し経ってから再度開いてください。':'該当する住人が見つかりません。'));
  };
  query.oninput=draw;
  content.append(query,result);draw();
  ready.then(draw);
}

function album(preselected,friend) {
  show('album','思い出アルバム');
  const view=renderId;
  if (!rosterReady) {
    content.append(hint('街の仲間を呼んでいます…'));
    ready.then(()=>{if (panel.open && view===renderId) album(preselected,friend);});
    return;
  }
  const player=traveler();
  const opening={zone:'studio',id:'gate',date:trip.today(),title:'魔法の入口',art:'journey/door.webp'};
  const entries=trip.events();
  const selected=preselected ? entries.find(item=>item.id===preselected.id && item.date===preselected.date && item.zone===preselected.zone) : null;
  const current=preselected?.zone==='studio' ? preselected : friend ? opening : selected || entries.find(e=>e.zone!=='halloween') || opening;
  if(current.id==='festival') content.append(make('p','三つの印を集めた記念に。好きな仲間を2人まで選べます。','challenge'));
  const slot=make('div');
  const status=make('p');status.id='status';status.setAttribute('role','status');
  const stamp=make('input');stamp.maxLength=36;stamp.placeholder='絵はがきにひとこと（任意）';stamp.setAttribute('aria-label',stamp.placeholder);
  const guests=make('select');guests.setAttribute('aria-label','一緒に写るキャラクター');
  guests.add(new Option(player.avatar?'自分だけで写る':'風景だけを写す',''));
  const cast=current.zone==='halloween'?[]:roster.filter(person=>person.avatar && player.avatar!==new URL(person.avatar,trip.home).href);
  for (const person of cast) guests.add(new Option('一緒に写る　'+person.name,person.id));
  const match=friend||(player.avatar && cast.find(person=>current.url?.startsWith('https://note.com/'+person.id+'/n/') || current.id==='house-'+person.id || (person.number && current.title===person.number+'号室')));
  if (match && cast.includes(match)) guests.value=match.id;
  const extra=make('select');extra.setAttribute('aria-label','もう一人一緒に写るキャラクター');
  function updateCast() {
    const previous=extra.value;
    extra.replaceChildren(new Option('もう一人追加する（任意）',''));
    extra.hidden=!guests.value;
    if (extra.hidden) return;
    for (const person of cast) if (person.id!==guests.value) extra.add(new Option(person.name,person.id));
    if (previous && previous!==guests.value) extra.value=previous;
  }
  updateCast();
  const names=make('input');names.type='checkbox';names.checked=true;
  const toggle=make('label','','tip');toggle.append(names,'キャラクター名を入れる');
  const save=action('画像を保存',async()=>{
    try {await download(board,current);status.textContent='絵はがきをPNGで書き出しました。';}
    catch {status.textContent='画像を保存できません。もう一度お試しください。';}
  },'gold');
  const draft=make('textarea');draft.readOnly=true;draft.rows=6;draft.hidden=true;draft.setAttribute('aria-label','note用の街の記録');
  const share=action('note用にコピー',async()=>{
    const text=diary(current,entries,player,companions(),names.checked,stamp.value.trim());
    draft.value=text;draft.hidden=false;
    try {await navigator.clipboard.writeText(text);status.textContent='街の記録をコピーしました。';}
    catch {draft.focus();draft.select();status.textContent='下の文章を選択してコピーしてください。';}
  });
  let board,revision=0;
  function companions() {return [guests.value,extra.value].map(id=>cast.find(person=>person.id===id)).filter(Boolean);}
  async function redraw() {
    const version=++revision;
    save.disabled=true;draft.hidden=true;
    status.textContent='絵はがきの準備中…';
    try {
      const fresh=await postcard(current,player,companions(),names.checked,stamp.value.trim());
      if (view!==renderId || version!==revision) return;
      board=fresh;board.id='postcard';board.setAttribute('role','img');board.setAttribute('aria-label',current.title+'の絵はがき');
      slot.replaceChildren(board);save.disabled=false;status.textContent='';
    } catch {if (version===revision) status.textContent='画像を準備できませんでした。もう一度開いてください。';}
  }
  guests.onchange=()=>{updateCast();void redraw();};
  stamp.oninput=extra.onchange=names.onchange=redraw;
  if(current.zone==='halloween'){
    guests.hidden=true;
    content.append(hint('ハロウィン企画で残した記録です。通常の住人は候補に含めていません。'));
  }
  content.append(slot,stamp,guests,extra,toggle,group(save,share),status,draft);
  if(player.guest && !player.avatar) {
    content.append(action('自分の姿も入れたい方へ',()=>profile(()=>album(current,friend))));
  }
  if (current.url) content.append(link('この作品をnoteで開く ↗',current.url));
  if (current.zone==='post') content.append(make('div',dateMessage[Math.floor(Date.parse(current.date)/86400000)%dateMessage.length][3],'notePaper'));
  content.append(action('街の手紙と集めた灯り',()=>go('letter')),action('黄金世代の広場と三つの印',()=>go('flags')),make('h3','街の記録'),hint('訪問先はこのブラウザに最大320件残ります。絵はがきは画像で保存できます。'));
  const list=make('div','','set');
  content.append(list);
  let items=[];
  const tabs=make('div','','eventTabs');
  list.before(tabs);
  function filter(archive){
    list.replaceChildren();tabs.replaceChildren();limit=0;
    for(const [name,isArchive] of [['通常の街',false],['ハロウィン',true]]){
      const button=action(name,()=>filter(isArchive),'filter');
      button.setAttribute('aria-pressed',String(isArchive===archive));tabs.append(button);
    }
    items=[opening,...entries].filter(item=>(item.zone==='halloween')===archive);
    if(!items.length)list.append(hint('この企画の記録はまだありません。'),link('ハロウィンの展示へ',gallery+'?theme=halloween'));
    more();
  }
  if(current.id==='festival') content.append(action('黄金世代の広場に戻る',()=>go('flags')));
  else if (['playground-slide','park-bench','fair-wheel'].every(id=>entries.some(e=>e.zone==='city'&&e.id===id))) {
    content.insertBefore(action('黄金の広場で記念撮影',()=>go('festivalPhoto'),'gold'),list);
  }
  let limit=0;
  function more() {
    const page=items.slice(limit,limit+12);
    limit+=page.length;
    for (const item of page) {
      const button=action('',()=>{
        album(item);
      },'postRow');
      const img=make('img');img.loading='lazy';img.alt='';img.src=trip.artFor(item);
      img.onerror=()=>{img.onerror=null;img.src='journey/town.webp';};
      const title=make('span');title.append(make('small',item.date+'　'+areas[item.zone]),make('strong',item.title));
      button.setAttribute('aria-current',String(current===item));
      button.append(img,title);list.append(button);
    }
    if (limit<items.length) {
      const next=action('続きを見る',()=>{next.remove();more();});list.append(next);
    }
  }
  filter(current.zone==='halloween');void redraw();
}
function openGazette(){
  close(false);
  history.replaceState(null,'','#gazette');
  $('#gazette').scrollIntoView();
}
$('#showGazette').onclick=openGazette;
function menu() {
  show('menu','街の案内');
  const routes=make('div','','set');
  routes.append(action('窓辺の温室と宝物',()=>go('garden')),action('コミュ障ツールと大会記事',()=>go('koc')),link('ハロウィンの作家街で花火を上げる',gallery+'town/?area=creators'),action('企画の本棚',openGazette));
  routes.append(action('通常版の紹介',()=>go('about')),action('企画の広場',()=>go('events')),link('星灯りの天文台','observatory/'),action('ホーム画面に追加',()=>window.AtelierNav.install()),link('無名S note を開く ↗','https://note.com/ss_yr'));
  routes.append(action('入居と参加方法',()=>go('join')),action('黄金世代の広場',()=>go('flags')),action('街の地図をひらく',openCity),action('街の住人からの手紙',()=>go('letter')),action('名前と姿を選ぶ',()=>go('profile')),action('思い出アルバム',()=>go('album')),action('作者・部屋を探す',()=>go('people')));
  for (const a of document.querySelectorAll('.places a')) routes.append(link(a.querySelector('strong').textContent+'　→',a.href));
  routes.append(link('水辺のカフェ',district+'?spot=cafe.counter'),link('地下駐車場','tower/?space=parking'),link('イラスト作成ツール','halloween/'),link('共同マガジン 魔法の入口 ↗','https://note.com/ss_yr/m/m642b82518aeb'),link('AI CREATIVE WORKS SELECT ↗','https://mumei-s.github.io/ai-creative-works-select/'),link('カード対戦の体験版','directory.html'));
  content.append(routes);
}
function openCity() {
  close(false);
  city();
}
bindMap();
const shared={show,make,content,go,action,link,hint,ready,roster,room,face,dayNumber};
const {garden,invitation,updateGarden}=life(shared);
const {koc,updateBooks}=library(shared);
const panels={garden,koc,people,profile,menu,letter,album,...festival({show,make,content,go,action,link,hint}),...community({show,make,content,go,action,link,hint,album,map:openCity})};
function route() {
  const id=location.hash.slice(1);
  if(id==='avatar'||id==='create')return;
  if(id.startsWith('window-')){invitation(id);return;}
  if(id.startsWith('photo-')){
    album(trip.events().find(e=>e.zone==='sky'&&e.id===id.slice(6)));return;
  }
  if (id==='city'||id==='gazette') {
    if (panel.open) panel.close();
    currentPanel='';
    $('#'+id).scrollIntoView();
  } else if (Object.hasOwn(panels,id)) panels[id]();
  else close(false);
}
for (const button of document.querySelectorAll('[data-panel]')) button.onclick=()=>go(button.dataset.panel);
$('#dismiss').onclick=close;
$('#previous').onclick=()=>{
  if(currentPanel==='creator')return go('people');
  const back=trail.pop();
  if(!back)return close();
  history.replaceState(history.state,'','#'+back);
  panels[back]();
};
panel.addEventListener('cancel',event=>{event.preventDefault();close();});
panel.addEventListener('click',event=>{if(event.target===panel) {
  const {top,left,right,bottom}=panel.getBoundingClientRect();
  if (event.clientX<left||event.clientX>right||event.clientY<top||event.clientY>bottom) close();
}});
window.addEventListener('hashchange',route);
window.addEventListener('pageshow',e=>{if(e.persisted) {refresh();updateBooks();route();}});
window.addEventListener('storage',e=>{
  if (e.key?.startsWith('atelier-starlight-v1:')) {
    refresh();
    if (currentPanel==='letter') letter();
    if (currentPanel==='rally' || currentPanel==='flags') panels[currentPanel]();
  }
});
function neighbors() {
  if(!roster.length){$('#neighbors').replaceChildren(link(loadingError?'マンションで住人を探す':'入居方法を確認する','tower/'));return;}
  const start=dayNumber()%roster.length;
  const sample=[...roster.slice(start),...roster.slice(0,start)].slice(0,6);
  $('#neighbors').replaceChildren(...sample.map(neighbor));
}
for (let i=0;i<30;i++) {
  const dot=make('i');
  dot.style.cssText='left:'+(5+Math.random()*90)+'%;top:'+(12+Math.random()*73)+'%;width:'+(1+Math.random()*2)+'px;aspect-ratio:1;animation-delay:-'+Math.random()*6+'s';
  $('#glimmers').append(dot);
}
refresh();
if (location.hash) route();
ready.then(()=>{
  neighbors();updateBooks();
  if (currentPanel==='letter') letter();
});
$('#makeAvatar').onclick=$('#wardrobe').onclick=()=>window.AtelierCreate.avatar();
$('#makeWork').onclick=()=>window.AtelierCreate.open();
$('#createFromCity').onclick=()=>window.AtelierCreate.open({place:'星灯りの運河',image:'journey/atlas.webp',scene:'時計塔と街の運河。金色の灯りを映す水の中に、もう一つの街が見える。'});
let renderSamples=()=>{};
window.addEventListener('atelier:costume',()=>{
  refresh();renderSamples();
  if(currentPanel==='profile'&&panel.open)profile();
});
import('./figure.js?v=1').then(({example,recipe,draw})=>{
  const left=$('.doorSample canvas:first-child'),right=$('.doorSample canvas:last-child');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let here=false,frame=0,last=0,d;
  const sample=recipe({detail:3,style:0,hair:3,dye:2,skin:1,suit:3});
  function paint(time){
    if(!time||time-last>=55){
      const play=!reduced.matches,phase=play?time*.0065:0;
      draw(left,sample,{row:1,phase,walk:play,flip:true});
      draw(right,d,{phase:phase+1.5,walk:play,blink:play&&time>0&&time%3900<110});
      last=time;
    }
    if(here&&!reduced.matches)frame=requestAnimationFrame(paint);
  }
  function schedule(){
    cancelAnimationFrame(frame);
    here=document.visibilityState==='visible'&&!document.querySelector('dialog[open]')&&left.getBoundingClientRect().top<innerHeight&&left.getBoundingClientRect().bottom>0;
    paint(0);
  }
  renderSamples=()=>{const user=trip.profile();d=user.design?recipe(user.design):example;schedule()};
  renderSamples();
  if(window.IntersectionObserver)new IntersectionObserver(schedule).observe(left);
  addEventListener('atelier:maker',schedule);
  document.addEventListener('visibilitychange',schedule);
  panel.addEventListener('toggle',schedule);
  reduced.addEventListener('change',schedule);
});
