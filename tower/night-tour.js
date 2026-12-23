// A cutaway of the public tower directory. Every lit window resolves to an actual room ID.
export const floorNames = ['木漏れ日','若葉','花の小径','水鏡','潮風','水平線','街灯','時計台','夕空','月影','流れ星','天の川'];
const views = [
  '木漏れ日が差す庭園の回廊','新緑の梢にかかる橋','ピンクの花のアーチ','運河に映る石の橋',
  '海風に舞う白いカーテン','水平線に沈む夕日','青い街に灯る街灯','夕空を見上げる時計台',
  '茜色の雲の上の街','水面に浮かぶ満月','街の空を横切る流星','天の川と山の上の宮殿',
];
export function setFloorImage(element, floor) {
  const index = (floor-1) % views.length;
  element.style.setProperty('--tile-x', (index % 4)*100/3 + '%');
  element.style.setProperty('--tile-y', Math.floor(index/4)*50 + '%');
}
export function visitedSlots() {
  const slots = new Set();
  for (const item of window.AtelierJourney?.events() || []) {
    if (item.zone === 'tower' && /^room-\d+$/.test(item.id)) slots.add(Number(item.id.slice(5)));
  }
  return slots;
}

const select = id => document.getElementById(id);
function part(tag, cls, label='') {
  const element = document.createElement(tag);
  element.className = cls;
  element.textContent = label;
  return element;
}
function action(cls, label, run) {
  const key = part('button',cls,label);
  key.type = 'button';
  key.addEventListener('click',run);
  return key;
}
function display(room) {
  return room.noteId === 'ss_yr' ? '無名S note' : room.avatarName || room.name || room.noteId;
}
export function bindNightTour({formatRoom, enter, travel, visit, showFloor, shared}) {
  const facade = select('facade-floors');
  const deck = select('floor-deck');
  const entrance = select('deck-residents');
  const vacancies = select('deck-vacancies');
  const next = select('next-visit');
  let level = 1, data, table = new Map();
  const floorCount = () => data?.floors || 12;
  const perFloor = () => data?.perFloor || 12;
  const standing = () => facade.querySelector('[aria-pressed=true]');
  const compact = () => deck.getBoundingClientRect().top >= facade.getBoundingClientRect().bottom;
  const onFloor = room => Math.ceil(room.slot/perFloor());

  function arrive(floor, reveal) {
    if (floor < 1 || floor > floorCount()) return;
    travel(floor, () => {
      showFloor(floor, false);
      if (reveal && compact()) {
        deck.querySelector('h2').tabIndex = -1;
        deck.querySelector('h2').focus({preventScroll:true});
        deck.scrollIntoView({block:'nearest'});
      }
    });
  }
  function open(room) {
    travel(onFloor(room), () => {
      if (table.get(room.slot)?.id !== room.id) return;
      if (onFloor(room) !== level) showFloor(onFloor(room), false);
      visit(room);
    });
  }
  function build() {
    const floors = document.createDocumentFragment();
    for (let floor = floorCount(); floor >= 1; floor--) {
      const row = part('div','tower-level');
      const label = floorNames[floor-1] || '住居';
      const key = action('tour-floor','',() => arrive(floor,true));
      key.dataset.index = String(floor);
      key.setAttribute('aria-label', floor+'F '+label+'の階を見る');
      key.setAttribute('aria-pressed', String(level===floor));
      const windows = part('span','window-bank');
      windows.setAttribute('aria-hidden','true');
      key.append(part('span','plate',floor+'F'),windows,part('span','theme-name',label));
      row.append(key);
      setFloorImage(row,floor);
      let occupied = 0;
      for (let unit=1;unit<=perFloor();unit++) {
        const slot = (floor-1)*perFloor()+unit;
        const room = table.get(slot);
        const pane = part('span','tower-window');
        pane.style.setProperty('--angle', ((unit*7+floor*13)%24-12)+'deg');
        windows.append(pane);
        if (!room) continue;
        occupied++;
        pane.classList.add('has-light');
        const lamp = action('lit-window','',()=>open(room));
        lamp.dataset.slot = String(slot);
        lamp.style.setProperty('--unit', String(unit-1));
        const number = formatRoom(slot)+'号室';
        lamp.setAttribute('aria-label',number+' '+display(room)+'を訪ねる');
        lamp.title = number+'　'+display(room);
        lamp.append(part('span','room-hint',number+'　'+display(room)));
        row.append(lamp);
      }
      key.setAttribute('aria-description', occupied ? occupied+'室に入居中' : 'すべて空室');
      floors.append(row);
    }
    facade.style.setProperty('--per-floor', String(perFloor()));
    facade.replaceChildren(floors);
  }

  function selectFloor(floor) {
    if (floor<1 || floor>floorCount()) return;
    level = floor;
    for (const key of facade.querySelectorAll('.tour-floor')) {
      key.setAttribute('aria-pressed',String(Number(key.dataset.index)===level));
    }
    select('deck-title').textContent = level+'F　'+(floorNames[level-1] || '住居')+'の階';
    select('deck-up').disabled = level===floorCount();
    select('deck-down').disabled = level===1;
    const view = select('deck-view');
    setFloorImage(view,level);
    view.setAttribute('aria-label',views[level-1] || 'フロアの眺め');
    vacancies.replaceChildren();
    entrance.replaceChildren();
    deck.querySelector('details').open = false;
    if (!data) {
      entrance.append(part('p','waiting','入居状況はフロア案内で確認できます。'));
      return;
    }
    for (let i=1;i<=perFloor();i++) {
      const slot = (level-1)*perFloor()+i;
      const room = table.get(slot);
      if (room) {
        const key = action('resident-plaque','',()=>open(room));
        key.dataset.slot=String(slot);
        key.append(part('small','',formatRoom(slot)+'号室'),part('strong','',display(room)),part('span','','訪ねる →'));
        entrance.append(key);
      } else {
        const key = action('brass-key',formatRoom(slot),()=>enter(slot));
        key.setAttribute('aria-label',formatRoom(slot)+'号室を選んで入居手続きへ');
        vacancies.append(key);
      }
    }
    const empty = vacancies.childElementCount;
    if (!entrance.childElementCount) {
      entrance.append(part('p','waiting','この階は、最初の住人を待っています。'));
      deck.querySelector('details').open = true;
    }
    select('deck-count').textContent = empty ? '空室から選ぶ　'+empty+'室' : 'この階は満室です';
    updateLights();
  }
  function updateLights() {
    const visited = visitedSlots();
    const rooms = [...table.values()];
    for (const node of document.querySelectorAll('#night-square [data-slot]')) {
      node.classList.toggle('seen',visited.has(Number(node.dataset.slot)));
    }
    const count = rooms.filter(room=>visited.has(room.slot)).length;
    select('tour-score').textContent = '訪ねた部屋　'+count+' / '+rooms.length;
    next.disabled = !rooms.length;
    next.textContent = count === rooms.length && count ? 'もう一周 →' : '次の住人へ →';
  }
  next.onclick = () => {
    const all = [...table.values()].sort((a,b)=>a.slot-b.slot);
    const visited = visitedSlots();
    const ring = [...all.filter(room=>onFloor(room)>=level),...all.filter(room=>onFloor(room)<level)];
    const target = ring.find(room=>!visited.has(room.slot)) || ring.find(room=>onFloor(room)!==level) || ring[0];
    if (target) open(target);
  };
  select('deck-up').onclick = () => arrive(level+1);
  select('deck-down').onclick = () => arrive(level-1);
  select('roof-entry').onclick = () => shared.open('sky');
  select('lobby-entry').onclick = () => shared.open('lobby');
  select('return-facade').onclick = () => {
    standing()?.focus({preventScroll:true});
    select('tower-view').scrollIntoView({block:'center'});
  };
  facade.addEventListener('keydown',event=>{
    if (!event.target.matches('.tour-floor')) return;
    const target = {ArrowUp:1,ArrowDown:-1}[event.key];
    if (!target) return;
    event.preventDefault();
    const number = Number(event.target.dataset.index)+target;
    facade.querySelector('[data-index="'+number+'"]')?.focus();
  });
  window.addEventListener('atelier:visit',updateLights);
  window.addEventListener('pageshow',updateLights);
  window.addEventListener('storage',updateLights);
  return {
    rebuild(catalog,floor) {
      data = catalog;
      table = new Map((data?.rooms || []).map(room=>[room.slot,room]));
      build();
      selectFloor(floor);
    },
    selectFloor
  };
}
