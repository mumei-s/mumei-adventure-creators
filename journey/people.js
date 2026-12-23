import {CREATOR_HOMES} from '../halloween-exhibition/preview/town/creator-homes.js';
const gallery = 'halloween-exhibition/preview/';
const sprites = {
  ss_yr:'owner-lantern',koakumako:'koakumako-base-devil',n_kazumai55633:'minato-shio-witch',
  mama_ca:'mama-avatar-pair',naemotion:'naemo-masquerade',imota14:'takechi-bread-avatar',
  fond_holly3483:'yamakon-navy-figure',tenkai_notes:'tenkai-moon-robed-avatar',
  soh_style_work:'marimo',clever_hare2654:'chamomile-flower-avatar',glossy_guppy6230:'tantan-avatar-hedgehogs',
  aihan_days:'aihan-avatar-shiba',cheeky_rhino7031:'lokiron-avatar',grand_daisy8632:'cna-star-twintails',
  real_hyena9474:'iris',airoumu_rin:'rin-rai-lion',dandy_snake880:'doyle-halloween-boy',
};
export const exhibit = id => gallery+'?theme=halloween&creator='+encodeURIComponent(id);
export const house = id => gallery+'town/?creator='+encodeURIComponent(id);
export const room = id => 'tower/?room='+encodeURIComponent(id);
export const roomNumber = slot => (Math.floor((slot-1)/12)+1)*100+(slot-1)%12+1;
export const roster = CREATOR_HOMES.map(home=>({
  id:home.creatorId,name:home.creatorName,house:home.homeLabel,
  avatar:gallery+'maze/assets/creator-npcs/'+sprites[home.creatorId]+'-walk.webp',atlas:true
}));

async function load(path) {
  const response = await fetch(path,{credentials:'omit',signal:AbortSignal.timeout(6000)});
  if (!response.ok) throw new Error('unavailable');
  return response.json();
}

export async function completeRoster() {
  const [exhibits,building] = await Promise.allSettled([
    load(gallery+'data/archive.json'),load('tower/published/list.json')
  ]);
  const byId = new Map(roster.map(person=>[person.id,person]));
  for (const year of exhibits.value?.years || []) {
    for (const piece of year.entries) {
      const person = byId.get(piece.creatorId);
      if (!person || piece.submissionStatus!=='submitted' || piece.visible===false) continue;
      const article = piece.links.find(link=>link.url.startsWith('https://note.com/'+person.id+'/n/'));
      if (article) person.work = {title:piece.title,url:article.url};
    }
  }
  for (const entry of building.value?.rooms || []) {
    if (!/^[a-z0-9_]{1,32}$/.test(entry.noteId) || !/^[a-f0-9-]{36}$/.test(entry.id) || !Number.isInteger(entry.slot)) continue;
    let person = byId.get(entry.noteId);
    if (!person) {
      person = {id:entry.noteId,name:entry.avatarName || entry.name || entry.noteId};
      byId.set(person.id,person);
      roster.push(person);
    }
    person.room = entry.id;
    person.number = roomNumber(entry.slot);
    if (entry.avatarVersion && /^\d+$/.test(entry.avatarVersion)) {
      person.avatar = 'tower/published/media/'+entry.id+'/avatar-'+entry.avatarVersion+'.img';
      person.atlas = Boolean(entry.world?.atlas);
    }
  }
}
