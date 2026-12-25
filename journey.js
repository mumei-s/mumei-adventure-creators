// Loaded by each district. The album never reads a room key or sends visits to a server.
(() => {
  'use strict';
  const home = new URL('./', document.currentScript.src).href;
  const prefix = 'atelier-starlight-v1:';
  const preview = 'halloween-exhibition/preview/';
  const backdrops = {
    sky: 'observatory/dome.webp',
    tower: 'tower/assets/sky-lounge.webp',
    city: preview + 'diorama-city/assets/street-market.webp',
    halloween: preview + 'assets/palace/magic-courtyard.webp',
    palace: preview + 'assets/palace/palace-interior.webp',
    maze: preview + 'maze/assets/rpg/battle-library.webp',
    studio: 'journey/door.webp',
    post: preview + 'diorama-city/assets/ferris-view.webp',
  };
  const outfits = [
    ['指定なし', ''],
    ['灯守', 'rpg/lantern-keeper-atlas.webp'],
    ['司書', 'residents/resident-archivist-walk.webp'],
    ['庭師', 'residents/resident-gardener-walk.webp'],
  ].map(([label,path]) => ({label,avatar:path ? home + preview + 'maze/assets/' + path : ''}));
  const memory = new Map();
  let storage, persistent = false;
  for (const type of ['localStorage', 'sessionStorage']) {
    try {
      const candidate = window[type];
      candidate.setItem(prefix+'probe', '1');
      candidate.removeItem(prefix+'probe');
      storage = candidate;
      persistent = type === 'localStorage';
      break;
    } catch { /* The next store can still work in private mode. */ }
  }
  const clean = (text,limit) => typeof text === 'string' ? Array.from(text.trim().replace(/[\u0000-\u001f]+/g,' ')).slice(0,limit).join('') : '';
  const today = () => new Date(Date.now()+9*3600000).toISOString().slice(0,10);
  function read(key) {
    if (memory.has(key)) return memory.get(key);
    try { return JSON.parse(storage?.getItem(prefix + key) || 'null'); }
    catch { return null; }
  }
  function save(key,value) {
    try {
      if (storage) {
        storage.setItem(prefix + key,JSON.stringify(value));
        memory.delete(key);
        return;
      }
    } catch { /* Keep new entries available on this page when full. */ }
    memory.set(key,value);
  }
  function localImage(path) {
    if (typeof path !== 'string' || !path) return '';
    try {
      const url = new URL(path,home);
      if (!url.href.startsWith(home)) return '';
      const asset = url.href.slice(home.length).split(/[?#]/)[0];
      return /^(?:observatory|tower\/(?:assets|published\/media)|halloween-exhibition\/preview|journey)\/[a-z0-9_./-]+\.(?:webp|jpe?g|png|avif|img)$/i.test(asset) ? asset : '';
    } catch { return ''; }
  }
  function artFor(event) {
    return home + (localImage(event?.art) || backdrops[event?.zone] || 'journey/door.webp');
  }
  function entry(data) {
    if (!data || !Object.hasOwn(backdrops,data.zone)) return null;
    const id = clean(data.id,120);
    let title = clean(data.title,160);
    if (data.zone==='city' && id.startsWith('letter-')) title=title.replace(/^黒猫の手紙「/,'街の手紙「');
    if (!id || !title || !/^\d{4}-\d{2}-\d{2}$/.test(data.date)) return null;
    const url = typeof data.url === 'string' && /^https:\/\/note\.com\/[\w-]+\/(?:n|m)\/[\w-]+(?:[?#].*)?$/i.test(data.url) ? data.url.split(/[?#]/)[0] : '';
    // Old home and reading visits belong to the Halloween exhibition.
    const zone=data.zone==='city' && /^(?:town$|house-|read-|letter-)/.test(id)?'halloween':data.zone;
    if(zone==='halloween'&&id==='town')title='ハロウィンの作家街を歩いた';
    return {zone,id,title,name:clean(data.name,48),url,art:localImage(data.art),date:data.date};
  }
  // One entry per destination per day, most recent first.
  function events() {
    const records = read('events');
    return Array.isArray(records) ? records.slice(0,320).map(entry).filter(Boolean) : [];
  }
  const dateMessage = [
    ['しおり','読みかけの本で、続きのページを教えてくれるもの。','星のしおり','窓辺の本に、星型のしおりが挟まっていた。裏には、まだ行ったことのない番地がひとつ。', 'cafe'],
    ['あかり','日が沈むころ、街の窓にともるもの。','水面を渡る灯り','最後の一軒に灯がともった。対岸の窓に向かって手を振ると、屋根裏部屋の明かりが二度またたいた。','street-deck'],
    ['てがみ','封筒に入れて、切手を貼って、大切な人へ。','宛名のない手紙','開いた封筒から花びらが舞った。最後の一枚だけが、次の誰かへ宛てた便せんになった。','park'],
    ['きって','封筒の隅に貼る小さな絵。','空までの切符','古い切手をかざすと、観覧車の最後の一席に明かりがついた。今夜は空まで配達だ。','ferris-view'],
    ['とびら','鍵で開ける、部屋の入り口。','真夜中の合鍵','閉店後の商店街。小さな金色の鍵がひとりでに回り、秘密の画廊が姿を現した。','street-avenue'],
    ['つばさ','鳥が空を飛ぶとき、左右に広げるもの。','月まで飛んだ封筒','封筒の両端がふわりと開いた。宛先は月。橋の上には、封をしたときの赤い蝋がひとかけら。','street-canal-plaza'],
    ['ひかり','窓に差し込み、影をつくるもの。','夜明け前の花市場','ガラスの天井に、一筋の金色が差し込んだ。かばんを開くと、昨日はつぼみだった花が咲いていた。','street-market']
  ];
  function adventure(list = events()) {
    const last = list.find(item=>item.zone==='post');
    const recent = list.filter(item=>!last || item.date>last.date);
    const found = [
      recent.find(item=>item.zone==='city'),
      recent.find(item=>item.zone==='tower'),
      recent.find(item=>['sky','palace','maze','halloween'].includes(item.zone))
    ];
    const day = Math.floor(Date.parse(today())/86400000);
    const story = dateMessage[day%dateMessage.length];
    const code = [story[0][2],story[0][0],story[0][1]];
    return {day,found,code,count:found.filter(Boolean).length,story,reward:last?.date===today()?last:null};
  }
  function announce(item,previous) {
    if (item.zone==='post' || !document.body) return;
    const before=adventure(previous);
    if (before.reward) return;
    const index = item.zone==='city' ? 0 : item.zone==='tower' ? 1 : 2;
    if (before.found[index]) return;
    const badge = document.createElement('div');
    badge.setAttribute('role','status');
    badge.textContent = '✦　「'+before.code[index]+'」を発見　'+(before.count+1)+' / 3'
      + (before.count===2?'　手紙の謎を解こう':'');
    badge.style.cssText='position:fixed;z-index:99999;top:max(12dvh,env(safe-area-inset-top));left:50%;transform:translateX(-50%);background:#0b1935f5;color:#ffdf96;border:1px solid #edc583;border-radius:22px;padding:11px 16px;font:600 14px/1.5 system-ui;text-align:center;box-shadow:0 6px 22px #07122670;max-width:94vw;width:max-content;pointer-events:none';
    // The door or room can open a modal in the same frame. Show the clue above it.
    requestAnimationFrame(()=>{
      const host = document.querySelector('dialog[open]') || document.body;
      host.append(badge);
    });
    setTimeout(()=>badge.remove(),3600);
  }
  // Keep earned items even when the rolling photo album eventually fills up.
  const trophies = { 'city:bouquet':1, 'halloween:fireworks':2, 'tower:tower-gift':3 };
  function awards(list=events()){
    const record=read('windowsill')||{};
    const unlocked=new Set((Array.isArray(record.unlocked)?record.unlocked:[]).filter(i=>[1,2,3,4].includes(i)));
    const rooms=new Set((Array.isArray(record.rooms)?record.rooms:[]).filter(i=>/^room-\d+$/.test(i)));
    for(const item of list){
      const itemId=item.zone==='sky'?4:trophies[item.zone+':'+item.id];
      if(itemId)unlocked.add(itemId);
      if(item.zone==='tower' && /^room-\d+$/.test(item.id))rooms.add(item.id);
    }
    return {unlocked:[...unlocked],rooms:[...rooms]};
  }
  function visit(data) {
    const item = entry({...data,date:today()});
    if (!item) return false;
    const list = events();
    const found = list.findIndex(row => row.date === item.date && row.zone === item.zone && row.id === item.id);
    if (found !== -1) {
      if (!list[found].url && item.url) {
        list[found] = item;
        save('events',list);
      }
      return false;
    }
    save('windowsill',awards([item,...list]));
    save('events',[item,...list.slice(0,319)]);
    announce(item,list);
    window.dispatchEvent(new CustomEvent('atelier:visit',{detail:item}));
    return true;
  }
  function person(data,resident) {
    const noteId = /^[a-z0-9_]{1,32}$/.test(data?.noteId || '') ? data.noteId : '';
    const fallback = outfits.find(item=>item.avatar && item.avatar===data?.avatar)?.label || 'ゲスト';
    const previous = clean(data?.name,28);
    const name = (!resident && ['旅人','見習い黒猫'].includes(previous) ? '' : previous) || noteId || fallback;
    let avatar = outfits.find(outfit => outfit.avatar === data?.avatar)?.avatar || '';
    if (resident) {
      const source = localImage(data?.avatar);
      if (source) avatar = home + source;
      else if (/^https:\/\/assets\.st-note\.com\/production\/uploads\/images\//.test(data?.avatar)) avatar = data.avatar;
    }
    return {noteId,name,avatar,atlas:resident ? data?.atlas === true : Boolean(avatar),guest:!resident};
  }
  function profile() {
    const resident = read('resident');
    if(resident?.noteId)return person(resident,true);
    const saved=read('guest'), guest=person(saved,false);
    if(saved?.design && typeof saved.avatar==='string' && saved.avatar.length<1100000 &&
        /^data:image\/(?:webp|png);base64,[a-zA-Z0-9+/]+=*$/.test(saved.avatar)){
      return {...guest,design:saved.design,avatar:saved.avatar,atlas:true};
    }
    return guest;
  }
  function setResident(data) {
    save('resident', data ? person(data,true) : null);
  }
  function setGuest(data) {
    const guest=person(data,false);
    if(data?.design && data.avatar?.startsWith('data:image/')){
      guest.design=data.design;guest.avatar=data.avatar;guest.atlas=true;
    }
    save('guest',guest);
  }
  window.AtelierJourney = Object.freeze({
    home,today,visit,events,awards,artFor,outfits,profile,setResident,setGuest,adventure,dateMessage,
    get persistent() { return persistent && !memory.size; }
  });
})();
