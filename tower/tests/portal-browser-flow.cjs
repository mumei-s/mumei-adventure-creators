const assert = require('node:assert/strict');
const {readFile} = require('node:fs/promises');
const {chromium} = require('playwright');
const site = process.env.ATELIER_TEST_URL || 'http://127.0.0.1:4173/';

async function portal(page) {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(16000);
  await page.route('https://*.supabase.co/**', route => route.fulfill({
    json:{floors:12,perFloor:12,rooms:[],residents:[]},headers:{'access-control-allow-origin':'*'}
  }));
  const pick = text => page.locator('.pickList > *').filter({hasText:text});
  const btn = name => page.getByRole('button',{name,exact:true});
  const checkLayout = async () => {
    await page.locator('#content img').evaluateAll(imgs => Promise.all(imgs.map(img=>img.decode())));
    const bad = await page.locator('html,#panel,#content,.pickList>*,.pickList span').evaluateAll(els =>
      els.filter(el => el.scrollWidth > el.clientWidth+1 || (el.tagName==='SPAN' && el.clientWidth<120))
        .map(el => [el.className,el.clientWidth,el.scrollWidth]));
    assert.deepEqual(bad, []);
  };
  await page.goto(site);
  assert.equal(await page.locator('#title').textContent(),'魔法の入口');
  assert.equal(await page.locator('#traveler').textContent(),'自分の設定');
  assert.equal(await page.evaluate(()=>window.AtelierJourney.profile().avatar),new URL('tower/published/media/1a8aed3e-bf97-42ac-bcb7-c2e4703b8a55/avatar-1.img',site).href);
  await page.evaluate(()=>localStorage.setItem('atelier-starlight-v1:guest',JSON.stringify({
    name:'旅人',avatar:window.AtelierJourney.home+'halloween-exhibition/preview/maze/assets/creator-npcs/owner-black-cat-walk.webp'
  })));
  await page.reload();
  assert.equal(await page.evaluate(()=>window.AtelierJourney.profile().avatar),new URL('tower/published/media/1a8aed3e-bf97-42ac-bcb7-c2e4703b8a55/avatar-1.img',site).href);
  await page.locator('#portrait canvas').waitFor();
  assert.equal(await page.locator('#portrait canvas').count(),1);
  await page.locator('#start').click();
  assert.match(await page.locator('.notePaper').innerText(),/扉をひらいたあなたへ/);
  await page.locator('#dismiss').click();
  assert.equal(await page.locator('#atlas :is(a,button):visible').count(),3);
  await page.locator('#allPlaces').click();
  for(const [width,height] of [[320,680],[390,844],[820,1180],[1440,960]]) {
    await page.setViewportSize({width,height});
    const pins = await page.locator('#atlas :is(a,button)').evaluateAll(els => {
      const box = document.querySelector('#atlas').getBoundingClientRect();
      return els.map(el => el.getBoundingClientRect()).filter(r =>
        r.left>=box.left-1 && r.right<=box.right+1 && r.bottom<=box.bottom+1 && r.top>=box.top-1).length;
    });
    assert.equal(pins,8,'map labels at '+width+'px');
    await page.locator('.guideButton').click();
    await checkLayout();
    await pick('黄金世代').click();
    await checkLayout();
    await page.locator('#dismiss').click();
  }
  await page.setViewportSize({width:360,height:780});
  await page.locator('[data-panel="people"]').click();
  await page.getByLabel('名前・note ID・号室').fill('無名　Ｓnote');
  await page.locator('#matches .neighbor').getByText('無名S note',{exact:true}).waitFor();
  await page.locator('#dismiss').click();
  await page.locator('.introJoin').click();
  await pick('街に自分の部屋を持つ').click();
  await checkLayout();
  await page.locator('#content .deskForm input').waitFor();
  assert.equal(await page.locator('#content .twoFiles').getAttribute('href'),new URL('tower/#prompt-import',site).href);
  await page.click('#content .joinShare summary');
  assert.equal(await page.locator('#content .joinShare button').count(),2);
  await page.locator('.back').click();
  await pick('共同マガジン').click();
  assert.equal(await page.locator('#content a.gold').getAttribute('href'),'https://note.com/ss_yr/n/n25eec9b16e76');
  await page.locator('.back').click();
  await pick('まずは遊んでみる').click();
  await page.waitForURL(new URL('#city',site).href);
  await page.locator('#expandMap').click();
  await btn('地名を隠す').click();
  assert.equal(await page.locator('.mainPin').isVisible(),false);
  await btn('地名を表示').click();
  await page.locator('#larger').click();
  await page.locator('#smaller').click();
  await page.locator('#wide .mainPin').click();
  assert.equal(await page.locator('#wide').isVisible(),false);
  for(const name of ['同期として参加','サポーターとして参加']) {
    await pick(name).click();
    await checkLayout();
    assert.equal(await page.locator('#content a[href="https://note.com/ss_yr/n/ne9bb9e6f773d"]').count(),1);
    assert.equal(await page.locator('#content a[href*="dokisei-roster/"]').count(),1);
    await page.locator('.back').click();
  }
  await pick('あの日の滑り台').click();
  await btn('待ち合わせの招待状をつくる').click();
  const select = page.getByLabel('待ち合わせ場所');
  for(const id of ['slide','bench','wheel']) {
    await select.selectOption(id);
    assert.ok((await page.getByLabel('招待文').inputValue()).includes('#meet-'+id));
  }
  await page.locator('.back').click();
  for(const [index,key] of ['playground-slide','park-bench','fair-wheel'].entries()) {
    await checkLayout();
    assert.equal(await page.locator('.pickList .stamped').count(),index);
    await page.locator('.pickList a').nth(index).click();
    await page.waitForFunction(()=>document.querySelector('#visit')?.disabled===false && document.querySelector('#scene-load-status').hidden);
    await page.locator('#visit').click();
    if (key==='fair-wheel') await btn('乗る').click();
    await page.waitForFunction(id=>window.AtelierJourney.events().some(e=>e.id===id && e.zone==='city'),key);
    if(await page.locator('dialog[open]').count()) await page.keyboard.press('Escape');
    await page.getByRole('link',{name:'黄金世代の広場に戻る'}).click();
    await pick('あの日の滑り台').click();
  }
  await page.reload();
  await btn('黄金の広場で記念撮影').click();
  await page.getByRole('img',{name:'黄金世代の広場の絵はがき'}).waitFor();
  const [download] = await Promise.all([page.waitForEvent('download'),btn('画像を保存').click()]);
  const png = await readFile(await download.path());
  assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1600,900]);
  assert.deepEqual(errors,[]);
}
(async()=>{
  const browser = await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE || '/usr/bin/chromium',args:['--no-sandbox']});
  try {
    await portal(await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'block'}));
    console.log('PASS magic portal, participation, golden plaza, three city stamps and reunion PNG');
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
