import {safeURL} from './data-model.js';

const dayInJapan = () => Math.floor((Date.now() + 9 * 3600000) / 86400000);
const validNote = (url, id) => {
  const link = safeURL(url);
  return link && new URL(link).origin === 'https://note.com'
    && new URL(link).pathname.startsWith('/' + id + '/n/');
};

const publicText = value => typeof value==='string' ? value.trim() : '';
const roomPattern=/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;
async function read(home,path,signal) {
  const response=await fetch(new URL('tower/published/'+path,home),{signal,credentials:'omit'});
  if(!response.ok)throw Error('Room unavailable');
  return response.json();
}

// A room is a guest bookshelf, never a formal application to the exhibition.
// Fetch only publicly published snapshots and check that both identities match.
export async function readShelf(home,entry,signal) {
  if(!roomPattern.test(entry.towerRoom))return entry;
  const detail=await read(home,'rooms/'+entry.towerRoom+'.json',signal);
  if(detail.id!==entry.towerRoom||detail.noteId!==entry.creatorId)return entry;
  const profile=detail.profile||{}, design=detail.design||{};
  const articles=new Map();
  for(const item of Array.isArray(profile.articles)?profile.articles:[]){
    if(!publicText(item?.title)||!validNote(item.url,entry.creatorId))continue;
    articles.set(item.url,{title:item.title,url:item.url,image:safeURL(item.image,{image:true})});
  }
  const shelf=[...articles.values()].sort((a,b)=>Number(b.url===design.pin)-Number(a.url===design.pin));
  const featured=shelf[0];
  const name=publicText(profile.name)||entry.resident.name;
  const title=publicText(design.title);
  return {...entry,loaded:true,
    resident:{...entry.resident,name,bio:publicText(profile.description),avatar:entry.resident.avatar||safeURL(profile.photo,{image:true})},
    roomTitle:title,message:publicText(design.welcome),
    title:featured?.title||title||name+'の本棚',image:featured?.image,
    links:shelf.map(book=>({title:book.title,url:book.url,pinned:book.url===design.pin})),
    submissionStatus:featured?'submitted':'profile'
  };
}

export async function residentDoors(home,requested,signal) {
  const {rooms}=await read(home,'list.json',signal);
  const valid=(Array.isArray(rooms)?rooms:[]).filter(room=>roomPattern.test(room?.id)&&/^[a-z0-9_]+$/i.test(room.noteId));
  const shelves=valid.map(room=>({
    creatorId:room.noteId,doorId:'tower-'+room.id,towerRoom:room.id,
    resident:{id:room.noteId,name:publicText(room.name)||room.noteId,avatar:safeURL(room.photo,{image:true}),profileURL:'https://note.com/'+room.noteId},
    title:publicText(room.title)||'マンションの本棚',theme:'forest',submissionStatus:'profile',tags:['入居者の本棚'],
  }));
  // Keep the entire menu accessible, even when only one shelf loads. Limit
  // speculative reads to the first six shelves. Other shelves load on selection.
  const preferred=shelves.findIndex(entry=>entry.creatorId===requested);
  const start=preferred>=0?preferred:0;
  const queue=[...shelves.slice(start),...shelves.slice(0,start)].slice(0,6);
  await Promise.all(queue.map(async entry=>{
    try{Object.assign(entry,await readShelf(home,entry,signal));}
    catch{ /* The public profile and room are still usable. */ }
  }));
  return shelves;
}

export function visitExhibit(entry, person, mode) {
  if (!person || person.provisional || entry.visible === false || !['submitted','published','guide'].includes(entry.submissionStatus)) return;
  const item = [...(entry.works || []), ...(entry.links || [])].find(work => work.visible !== false && validNote(work.url, person.id));
  if (!item) return;
  const seasonal = mode === 'halloween';
  globalThis.AtelierJourney?.visit({
    zone:seasonal ? 'halloween' : 'palace', id:'creator-' + person.id + '-' + new URL(item.url).pathname.split('/').pop(),
    title:entry.title, name:person.name, url:item.url,
    art:seasonal?'halloween-exhibition/preview/assets/palace/magic-courtyard.webp':entry.guide==='support'?'journey/square.webp':'journey/palace.webp'
  });
}

export function createInvitation({root, findEntries, creator, visit, addRooms}) {
  const area = document.getElementById('palace-invitation');
  const feature = document.getElementById('invited-work');
  const another = document.getElementById('change-invitation');
  const query = new URLSearchParams(location.search);
  const wanted = query.get('creator');
  let requested = wanted;
  let selection, offset = 0, directory, roomsReady = false;
  const currentTheme = () => root.dataset.homeTheme === 'halloween' ? 'halloween' : 'normal';

  function display() {
    const mode = currentTheme();
    const eligible = findEntries(mode).filter(entry => ['submitted','published','guide','profile'].includes(entry.submissionStatus)
      && entry.visible !== false && !creator(entry)?.provisional && entry.role !== 'host');
    const door = query.get('door');
    const waitingForRoom = mode==='normal' && !roomsReady && door?.startsWith('tower-');
    const direct = !waitingForRoom && requested && (eligible.find(entry=>entry.creatorId===requested&&entry.doorId===door)
      ||eligible.find(entry => entry.creatorId === requested));
    selection = direct || eligible[((mode==='normal'?0:dayInJapan()) + offset) % eligible.length];
    if (!selection && mode === 'normal' && !roomsReady) {
      root.classList.remove('has-invitation');
      area.hidden = true;
      return;
    }
    if (!selection) {
      // On an offline return, draw an invitation to a real, cached creator
      // profile without presenting it as a newly published work.
      const people = findEntries(mode).filter(entry => !creator(entry)?.provisional && entry.visible !== false && entry.role !== 'host');
      selection = people[(dayInJapan() + offset) % people.length];
      another.hidden = people.length < 2;
    } else {
      another.hidden = eligible.length < 2;
    }
    area.hidden = !selection;
    root.classList.toggle('has-invitation', Boolean(selection));
    if (!selection) return;
    const person = creator(selection);
    const portrait = document.getElementById('invited-portrait');
    const image = safeURL(person.avatar, {image:true});
    portrait.hidden = !image;
    portrait.onerror = () => { portrait.hidden = true; };
    if (image) portrait.src = image;
    const heading = document.getElementById('invited-name');
    heading.textContent = (selection.towerRoom ? '入居者の本棚　' : selection.guide ? '主催者の企画紹介　' : mode==='normal' ? '通年の作品　' : 'ハロウィン展示　') + person.name;
    document.getElementById('invited-title').textContent = selection.submissionStatus === 'pending' ? '作者の紹介を見る' : selection.title;
    feature.setAttribute('aria-label', heading.textContent + '　' + document.getElementById('invited-title').textContent);
    if (direct && root.dataset.palaceState === 'palace') {
      requested = null;
      visit(direct, mode);
    }
  }

  function refresh(options) {
    if(options?.retry===true)directory=null;
    if (currentTheme() === 'normal' && !directory) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4500);
      directory = residentDoors(globalThis.AtelierJourney?.home || new URL('../../',location.href).href, wanted, controller.signal)
        .then(rooms => addRooms(rooms))
        .catch(() => addRooms([],true)) // The built-in exhibition remains usable offline.
        .finally(() => { clearTimeout(timer); roomsReady = true; display(); });
    }
    display();
  }
  feature.addEventListener('click', () => {
    if (selection) visit(selection, currentTheme());
  });
  another.addEventListener('click', () => { requested = null; offset++; display(); });
  new MutationObserver(refresh).observe(root, {attributes:true, attributeFilter:['data-home-theme']});
  return refresh;
}
