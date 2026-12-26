const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const site = process.env.ATELIER_TEST_URL || 'http://127.0.0.1:4173/';

async function rooftop(browser){
  const page = await browser.newPage({
    viewport:{width:390,height:844}, reducedMotion:'reduce', serviceWorkers:'block',
    userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile Safari/604.1'
  });
  page.setDefaultTimeout(12000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>addEventListener('beforeinstallprompt',e=>{
    e.preventDefault();e.stopImmediatePropagation();
  }));
  await page.goto(site);
  const rooms=(await (await page.request.get(site+'tower/published/list.json')).json()).rooms;
  await page.locator('#neighbors .neighbor').first().waitFor();
  assert.equal(await page.locator('#neighbors .neighbor').count(),Math.min(6,new Set(rooms.map(r=>r.noteId)).size));
  const cdp=await page.context().newCDPSession(page);
  const manifest=await cdp.send('Page.getAppManifest');
  assert.equal(JSON.parse(manifest.data).display,'standalone');
  assert.equal(await page.locator('.access a').getAttribute('href'),'https://note.com/ss_yr');
  await page.click('.access [data-atelier="install"]');
  assert.match(await page.innerText('#atelier-guide'),/Safari.*共有/s);
  await page.click('[data-command="close"]');
  const depth=()=>page.evaluate(()=>navigation.currentEntry.index);
  const first=await depth();
  await page.click('.access [data-panel="events"]');
  await page.getByRole('button',{name:'過去の企画'}).click();
  assert.match(await page.innerText('.programs'),/ハロウィン/);
  await page.getByRole('button',{name:'通常版を見に行く'}).click();
  assert.equal(await depth(),first+1);
  await page.click('#previous');
  await page.waitForSelector('[data-screen="events"]');
  await page.goBack();
  await page.waitForSelector('#panel',{state:'hidden'});
  assert.equal(await depth(),first);
  await page.click('.keepsList a');
  await page.waitForSelector('#mirrors .mirror');
  await page.click('[data-atelier="back"]');
  await page.waitForURL(site);
  await page.click('.keepsList a');
  const mirror=page.locator('#mirrors .mirror').first();
  await mirror.click();
  await page.reload();
  await page.waitForSelector('.mirror.pos2');
  await page.click('#undo');
  assert.equal(await page.innerText('#moves'),'0 手');
  await mirror.click();
  await mirror.click();
  await page.waitForSelector('#sheet[open]');
  assert.match(await page.innerText('#inside'),/2手で完成/);
  await page.click('#inside a');
  await page.waitForSelector('#postcard');
  assert.match(await page.locator('#postcard').getAttribute('aria-label'),/白鳥の羽/);
  await page.click('#dismiss');
  await page.click('.access [data-panel="events"]');
  await page.click('a[href*="chart=daily"]');
  await page.waitForSelector('#mirrors .mirror');
  assert.match(await page.innerText('#title'),/今夜の星図/);
  for(const [width,height] of [[320,640],[812,375],[1280,900]]){
    await page.setViewportSize({width,height});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'width '+width);
  }
  await page.click('[data-atelier="end"]');
  await page.waitForURL(site);
  await page.waitForSelector('#panel',{state:'hidden'});
  assert.equal(await depth(),first);
  assert.deepEqual(errors,[]);
  await page.close();
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE||'/usr/bin/chromium',args:['--no-sandbox']});
  try{await rooftop(browser);console.log('PASS observatory, calendar, installation guide and single exit');}
  finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
