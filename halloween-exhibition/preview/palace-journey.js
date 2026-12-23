import {safeURL} from './data-model.js';

const dayInJapan = () => Math.floor((Date.now() + 9 * 3600000) / 86400000);
const validNote = (url, id) => {
  const link = safeURL(url);
  return link && new URL(link).origin === 'https://note.com'
    && new URL(link).pathname.startsWith('/' + id + '/n/');
};

// Keep the public directory lightweight as the building fills up. Never request
// private room data or a full set of room images for the gate.
export async function residentDoors(home, requested, signal) {
  async function read(path) {
    const response = await fetch(new URL('tower/published/' + path, home), {signal, credentials:'omit'});
    if (!response.ok) throw Error('Room unavailable');
    return response.json();
  }
  const {rooms} = await read('list.json');
  const eligible = rooms.filter(room => /^[\da-f-]{36}$/i.test(room.id) && /^[a-z0-9_]+$/i.test(room.noteId));
  if (!eligible.length) return [];
  const target = eligible.findIndex(room => room.noteId === requested);
  const start = target < 0 ? dayInJapan() % eligible.length : target;
  const rotation = [...eligible.slice(start), ...eligible.slice(0, start)].slice(0, 6);
  const results = await Promise.allSettled(rotation.map(async room => {
    const detail = await read('rooms/' + room.id + '.json');
    if (detail.id !== room.id || detail.noteId !== room.noteId) return null;
    const articles = detail.profile?.articles?.filter(article => article.title && validNote(article.url, room.noteId));
    if (!articles?.length) return null;
    const article = articles[dayInJapan() % articles.length];
    return {
      creatorId:room.noteId, doorId:'tower-' + room.id, towerRoom:room.id,
      resident:{id:room.noteId, name:room.name || room.noteId, avatar:room.photo, profileURL:'https://note.com/' + room.noteId},
      title:article.title, image:article.image, theme:'forest', submissionStatus:'submitted',
      links:[{title:'入居者の作品をnoteで読む', url:article.url}]
    };
  }));
  return results.flatMap(result => result.status === 'fulfilled' && result.value ? [result.value] : []);
}

export function visitExhibit(entry, person, mode) {
  if (!person || person.provisional || entry.visible === false || entry.submissionStatus !== 'submitted') return;
  const item = [...(entry.works || []), ...(entry.links || [])].find(work => work.visible !== false && validNote(work.url, person.id));
  if (!item) return;
  const seasonal = mode === 'halloween';
  globalThis.AtelierJourney?.visit({
    zone:seasonal ? 'halloween' : 'palace', id:'creator-' + person.id + '-' + new URL(item.url).pathname.split('/').pop(),
    title:entry.title, name:person.name, url:item.url,
    art:'halloween-exhibition/preview/assets/palace/' + (seasonal ? 'magic-courtyard.webp' : 'palace-interior.webp')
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
    const eligible = findEntries(mode).filter(entry => entry.submissionStatus === 'submitted'
      && entry.visible !== false && !creator(entry)?.provisional && entry.role !== 'host');
    const direct = requested && eligible.find(entry => entry.creatorId === requested);
    selection = direct || eligible[(dayInJapan() + offset) % eligible.length];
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
    heading.textContent = (selection.towerRoom ? 'マンションからの招待状　' : '今日の招待状　') + person.name;
    document.getElementById('invited-title').textContent = selection.submissionStatus === 'submitted' ? selection.title : '作者の紹介を見る';
    feature.setAttribute('aria-label', heading.textContent + '　' + document.getElementById('invited-title').textContent);
    if (direct && root.dataset.palaceState === 'palace') {
      requested = null;
      visit(direct, mode);
    }
  }

  function refresh() {
    if (currentTheme() === 'normal' && !directory) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4500);
      directory = residentDoors(globalThis.AtelierJourney.home, wanted, controller.signal)
        .then(rooms => addRooms(rooms))
        .catch(() => {}) // The built-in exhibition remains usable offline.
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
