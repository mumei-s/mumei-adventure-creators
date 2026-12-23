/* Keep the gallery, its theme controls and the shared journey in one entrance. */
(() => {
  'use strict';
  const root = document.getElementById('theater');
  const magic = document.getElementById('mode-normal');
  const halloween = document.getElementById('mode-halloween');
  if (!root || !magic || !halloween) return;

  const key = 'magic-entrance:theme:v1';
  const defaultTitle = '無名S note / 🎃Halloween Atelier / 魔法の入口🚪';
  const magicTitle = '無名S note / Atelier / 魔法の入口🚪';
  const textNode = () => document.querySelector('#site-title > strong');
  const status = document.getElementById('palace-scene-title');
  const note = document.querySelector('.palace-scene-note');
  const originalNote = note?.textContent || '';

  magic.textContent = '通常版';
  halloween.textContent = 'ハロウィン';
  let updateRoutes = () => {};
  magic.setAttribute('aria-label', '通常版の入口');
  halloween.setAttribute('aria-label', 'ハロウィン展示の入口');

  let theme = 'fantasy';
  try {
    if (localStorage.getItem(key) === 'halloween') theme = 'halloween';
  } catch { /* A blocked local store must not disable navigation. */ }

  const search = new URLSearchParams(location.search);
  const requestedTheme = search.get('theme') || (search.get('mode')==='halloween'||search.get('return')==='palace'?'halloween':'');
  if (requestedTheme === 'normal') theme = 'fantasy';
  if (requestedTheme === 'halloween') theme = 'halloween';

  const apply = (next, persist = true) => {
    theme = next === 'halloween' ? 'halloween' : 'fantasy';
    root.dataset.homeTheme = theme;
    const isHalloween = theme === 'halloween';
    magic.setAttribute('aria-pressed', String(!isHalloween));
    halloween.setAttribute('aria-pressed', String(isHalloween));
    const heading = textNode();
    if (heading) heading.textContent = isHalloween ? '🎃Halloween Atelier' : 'Atelier';
    const subtitle = document.querySelector('#site-title > small');
    if (subtitle) subtitle.textContent = '魔法の入口🚪';
    if (status) status.textContent = isHalloween ? '星あかりのハロウィン宮殿' : '魔法の入口';
    if (note) note.textContent = isHalloween ? originalNote : '扉の向こうで、物語が待っています。';
    document.title = isHalloween ? defaultTitle : magicTitle;
    updateRoutes(isHalloween);
    document.getElementById('palace-gate').setAttribute('aria-label',isHalloween?'大きな門をひらいて、ハロウィン展示へ入る':'大きな門をひらいて、通年の企画紹介と本棚へ入る');
    const image = document.getElementById('palace-image');
    const source = image?.parentElement?.querySelector('source');
    const prefix = isHalloween ? 'palace' : 'palace-normal';
    const desktop = `./assets/palace/${prefix}-desktop.webp`;
    const portrait = `./assets/palace/${prefix}-phone.webp`;
    if (source && source.getAttribute('srcset') !== portrait) source.setAttribute('srcset', portrait);
    if (image && image.getAttribute('src') !== desktop) image.setAttribute('src', desktop);
    if (persist) {
      try { localStorage.setItem(key, theme); } catch { /* Optional. */ }
      const url = new URL(location.href);
      if (url.searchParams.has('theme') || url.searchParams.has('creator')) {
        url.searchParams.set('theme', isHalloween ? 'halloween' : 'normal');
        url.searchParams.delete('creator');
        url.searchParams.delete('door');
        history.replaceState(null, '', url);
      }
    }
  };

  // Select the entrance here; theater.js opens the corresponding collection
  // after the existing gate animation. Returning always restores this gate.
  let restoringArchive = false;
  function restoreArchive() {
    if (root.dataset.mode !== 'normal') return;
    restoringArchive = true;
    try { halloween.click(); } finally { restoringArchive = false; }
  }
  magic.addEventListener('click', event => {
    if(root.dataset.palaceState==='gallery'&&root.dataset.mode==='halloween'){
      event.preventDefault();event.stopImmediatePropagation();
      document.getElementById('palace-return').click();
      apply('fantasy');
      return;
    }
    if (root.dataset.palaceState !== 'palace') {
      queueMicrotask(() => apply('fantasy'));
      return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
    restoreArchive();
    apply('fantasy');
  }, true);
  halloween.addEventListener('click', () => {
    if (!restoringArchive) queueMicrotask(() => apply('halloween'));
  }, true);

  apply(theme, false);
  const titleObserver = new MutationObserver(() => {
    const expected = theme === 'halloween' ? '🎃Halloween Atelier' : 'Atelier';
    if (textNode()?.textContent !== expected) apply(theme, false);
  });
  titleObserver.observe(document.getElementById('site-title'), { childList: true, subtree: true });
  window.addEventListener('pagehide', () => titleObserver.disconnect(), { once: true });
  // Move the original live controls; retain their handlers, count and lifecycle.
  // Show the active collection's shortcuts beside the shared actions.
  function arrangeTravelHeader() {
    const header = root.querySelector('.masthead');
    const routes = document.getElementById('palace-world-links');
    const open = document.createElement('button');
    open.type = 'button';
    open.textContent = 'メニュー';
    open.setAttribute('aria-haspopup', 'dialog');
    open.setAttribute('aria-controls', 'palace-menu');
    const menu = document.createElement('dialog');
    menu.id = 'palace-menu';
    menu.setAttribute('aria-label', '宮殿メニュー');
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = '← 閉じる';
    close.className = 'palace-menu-close';
    const settings = header.querySelector('.visitor-settings-trigger');
    const options = document.createElement('div');
    options.className = 'palace-options';
    options.append(settings, document.getElementById('year-open'), document.getElementById('app-exit'));
    const moveCounter = () => {
      const counter = document.getElementById('castle-visit-counter');
      if (!counter) return false;
      options.append(counter);
      return true;
    };
    if (!moveCounter()) {
      const watcher = new MutationObserver(() => { if (moveCounter()) watcher.disconnect(); });
      watcher.observe(header, {childList:true, subtree:true});
      window.addEventListener('pagehide', () => watcher.disconnect(), {once:true});
    }
    const creatorDistrict = document.getElementById('palace-creators-entrance');
    const note = header.querySelector('.note-return-panel');
    menu.append(close, creatorDistrict, header.querySelector('.creative-world-links'), note, options);
    document.body.append(menu);
    open.addEventListener('click', () => menu.showModal());
    menu.addEventListener('click', event => {
      if (event.target.closest('a,button')) menu.close();
    }, true);

    const top = document.createElement('div');
    top.id = 'journey-heading';
    const themeSwitch = header.querySelector('.mode-switch');
    themeSwitch.append(magic, halloween);
    top.append(header.querySelector('.brand'), themeSwitch, open);
    header.prepend(top);
    header.querySelector('.palace-toolbar').hidden = true;
    const link = (href, text) => {
      const item = document.createElement('a');
      item.href = href;
      item.textContent = text;
      return item;
    };
    const home = globalThis.AtelierJourney?.home || new URL('../../', location.href).href;
    const actionExit=document.getElementById('app-exit');
    actionExit.addEventListener('click',event=>{
      if(!window.AtelierNav)return;
      event.preventDefault();
      event.stopImmediatePropagation();
      window.AtelierNav.end();
    },true);
    menu.insertBefore(link(home+'#join','初めての方へ・入居と参加方法'),creatorDistrict);
    menu.insertBefore(link(home+'#events','これからの企画・企画一覧'),creatorDistrict);
    menu.insertBefore(link(home+'observatory/','天文台へ'),creatorDistrict);
    menu.insertBefore(link(home+'tower/','マンションへ'),creatorDistrict);
    creatorDistrict.textContent='ハロウィンの作家街へ';
    note.target='_blank';note.rel='noopener noreferrer';note.textContent='無名S noteへ';
    menu.insertBefore(link(home+'#flags','2026年下半期 黄金世代の広場'),creatorDistrict);
    const street = document.getElementById('palace-town-entrance');
    const maze = document.getElementById('palace-maze-entrance');
    maze.textContent = '宮殿の地下';
    const events=link(home+'#events','企画一覧');
    const tower=link(home+'tower/','マンション');
    const observatory=link(home+'observatory/','天文台');
    const album=link(home+'#album','アルバム');
    album.setAttribute('aria-label','思い出アルバム');
    header.querySelector('.brand').href=home;
    header.querySelector('.brand').setAttribute('aria-label','魔法の入口へ');
    updateRoutes=seasonal=>{
      const title=seasonal?'ハロウィンの作家街':'通常の街';
      maze.textContent=seasonal?'宮殿の地下':'ハロウィンの地下迷宮へ';
      const href=seasonal?'./town/?return=theatre':'./diorama-city/';
      for(const button of [street,document.getElementById('town-entrance')]){
        button.href=href;
        button.setAttribute('aria-label',title+'へ');
        button.textContent=seasonal?'作家街':'街';
      }
      if(menu.dataset.collection!==(seasonal?'halloween':'normal')){
        menu.dataset.collection=seasonal?'halloween':'normal';
        routes.replaceChildren(events,street,tower,seasonal?maze:observatory,album);
        if(!seasonal)menu.insertBefore(maze,creatorDistrict);
      }
      document.getElementById('year-open').hidden=!seasonal;
    };
    updateRoutes(theme==='halloween');

    const actions=document.createElement('nav');
    actions.id='palace-actions';actions.setAttribute('aria-label','基本操作');
    function action(text,handler){
      const item=document.createElement('button');item.type='button';item.textContent=text;
      item.addEventListener('click',handler);actions.append(item);
    }
    action('戻る',()=>{
      const current=document.querySelector('dialog[open]');
      if(current){current.close();return;}
      if(root.dataset.palaceState==='gallery'){document.getElementById('palace-return').click();return;}
      if(window.AtelierNav)window.AtelierNav.back();else location.assign(home);
    });
    action('終了',()=>{
      if(window.AtelierNav)window.AtelierNav.end();else document.getElementById('app-exit').click();
    });
    action('ホーム画面に追加',()=>{
      if(window.AtelierNav)window.AtelierNav.install();
      else document.getElementById('atelier-install-open')?.click();
    });
    const author=link('https://note.com/ss_yr','noteへ');author.target='_blank';author.rel='noopener noreferrer';
    actions.append(author);
    header.append(actions);
    header.classList.add('journey-header');
  }
  function arrangeControls() {
    const settings = document.querySelector('.visitor-preferences');
    const roster = document.getElementById('list-open');
    if (!settings || !roster || !document.getElementById('app-exit')
        || !root.querySelector('.visitor-settings-trigger')) return false;
    if (roster.parentElement !== settings) settings.append(roster);
    arrangeTravelHeader();
    return true;
  }
  if (!arrangeControls()) {
    const controlsObserver = new MutationObserver(() => {
      if (arrangeControls()) controlsObserver.disconnect();
    });
    controlsObserver.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('pagehide', () => controlsObserver.disconnect(), { once: true });
  }
  let dayResidents;
  function prepareDayResidents() {
    if (root.dataset.theaterReady !== 'ready' || root.dataset.homeTheme !== 'fantasy' || dayResidents) return;
    dayResidents = import('./palace-day-residents.js?v=20261108-normal1')
      .then(module => module.initPalaceDayResidents(root))
      .catch(() => { dayResidents = null; });
  }
  const residentObserver = new MutationObserver(prepareDayResidents);
  residentObserver.observe(root, { attributes: true, attributeFilter: ['data-theater-ready', 'data-home-theme'] });
  prepareDayResidents();
  window.addEventListener('pagehide', () => residentObserver.disconnect(), { once: true });
  // A visitor with the former normal-mode preference should land at the same
  // gate, without deleting the normal-mode collection or other preferences.
  let readyHandled = false;
  function afterReady() {
    if (root.dataset.theaterReady !== 'ready') return;
    if (readyHandled) return;
    readyHandled = true;
    restoreArchive();
    apply(theme, false);
    observer?.disconnect();
  }
  const observer = typeof MutationObserver === 'function'
    ? new MutationObserver(afterReady) : null;
  observer?.observe(root, { attributes: true, attributeFilter: ['data-theater-ready'] });
  afterReady();
  window.addEventListener('pagehide', () => observer?.disconnect(), { once: true });

  // Extend the existing Settings > Home add dialog; never add a TOP button.
  const canonical = document.querySelector('link[rel="canonical"]')?.href
    || new URL('./', location.href).href;
  function attachCopy() {
    const guide = document.querySelector('dialog.pwa-guide');
    if (!guide) return false;
    if (guide.querySelector('.entrance-url-copy')) return true;
    const section = document.createElement('section');
    section.className = 'entrance-url-copy';
    section.style.cssText = 'margin:10px 0;padding:8px 0;border-top:1px solid currentColor';
    const label = document.createElement('label');
    label.textContent = '正規URL';
    label.htmlFor = 'entrance-canonical-url';
    const url = document.createElement('input');
    url.id = 'entrance-canonical-url';
    url.type = 'text';
    url.readOnly = true;
    url.value = canonical;
    url.style.cssText = 'display:block;box-sizing:border-box;width:100%;min-width:0;margin:5px 0;padding:8px;font-size:12px';
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.textContent = '正規URLをコピー';
    copy.style.cssText = 'min-height:44px;padding:7px 12px';
    const feedback = document.createElement('p');
    feedback.setAttribute('role', 'status');
    feedback.setAttribute('aria-live', 'polite');
    feedback.style.cssText = 'margin:4px 0 0;font-size:12px';
    copy.addEventListener('click', async () => {
      try {
        if (!navigator.clipboard?.writeText) throw new Error('clipboard unavailable');
        await navigator.clipboard.writeText(canonical);
        feedback.textContent = '正規URLをコピーしました。';
      } catch {
        url.focus();
        url.select();
        let copied = false;
        try { copied = document.execCommand('copy'); } catch { /* unsupported */ }
        feedback.textContent = copied ? '正規URLをコピーしました。' : 'URLを選択しました。長押しでコピーできます。';
      }
    });
    section.append(label, url, copy, feedback);
    const steps = guide.querySelector('.pwa-steps');
    if (steps) steps.before(section);
    else guide.append(section);
    return true;
  }
  if (!attachCopy() && typeof MutationObserver === 'function') {
    const watcher = new MutationObserver(() => {
      if (attachCopy()) watcher.disconnect();
    });
    watcher.observe(document.body, {childList:true});
    window.addEventListener('pagehide', () => watcher.disconnect(), {once:true});
  }
})();
