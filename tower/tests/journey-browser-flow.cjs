const assert = require('node:assert/strict');
const {readFile} = require('node:fs/promises');
const {chromium} = require('playwright');
const site = process.env.ATELIER_TEST_URL || 'http://127.0.0.1:4173/';

async function journey(browser, viewport) {
  const page = await browser.newPage({viewport, reducedMotion:'reduce', serviceWorkers:'block'});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(15000);
  // Keep the Tokyo date and the daily riddle stable across page navigations.
  await page.clock.setFixedTime(new Date('2026-12-23T03:00:00Z'));
  const button = name => page.getByRole('button', {name, exact:true});
  const events = () => page.evaluate(() => window.AtelierJourney.events());
  async function checkWidth(selector) {
    const overflow = await page.locator(selector).evaluate(el => el.scrollWidth - el.clientWidth);
    assert.ok(overflow <= 1, selector + ' overflows by ' + overflow + 'px at ' + viewport.width);
  }

  await page.goto(site);
  await page.locator('#neighbors .neighbor').first().waitFor();
  await page.locator('.skyArt').evaluate(image => image.decode());
  await checkWidth('html');
  assert.deepEqual(await events(), []);
  await page.locator('#person').click();
  await page.getByLabel('街で使う名前',{exact:true}).fill('星あつめ');
  assert.equal(await page.locator('.choices button').count(),0);
  await button('名前を保存して遊ぶ').click();
  assert.equal(await page.locator('#traveler').textContent(), '星あつめ');
  await checkWidth('#panel');
  await page.locator('.stops a[href*="tower/?room="]').click();
  await page.locator('#room-content .room-host').waitFor();
  const visits = await events();
  assert.deepEqual(visits.map(item => item.zone), ['tower']);
  assert.match(visits[0].id, /^room-\d+$/);
  assert.equal(await page.evaluate(() => {
    const trip = window.AtelierJourney, player = trip.profile();
    return player.guest && player.name === '星あつめ' && player.avatar.endsWith('/tower/published/media/1a8aed3e-bf97-42ac-bcb7-c2e4703b8a55/avatar-1.img');
  }), true);

  await page.locator('#room-content a[href="../#album"]').click();
  await page.waitForURL(new URL('#album', site).href);
  await page.locator('#postcard').waitFor();
  const companions = page.getByLabel('一緒に写るキャラクター', {exact:true});
  await companions.selectOption({index:0});
  await companions.selectOption({index:1});
  const friend = await companions.evaluate(el => el.selectedOptions[0].textContent.replace(/^一緒に写る\s*/, ''));
  assert.ok(friend);
  const second = page.getByLabel('もう一人一緒に写るキャラクター', {exact:true});
  const firstId = await companions.inputValue();
  assert.equal(await second.locator('option[value="'+firstId+'"]').count(), 0);
  await second.selectOption({index:1});
  const secondFriend = await second.evaluate(el => el.selectedOptions[0].textContent);
  assert.notEqual(friend, secondFriend);
  const [download] = await Promise.all([page.waitForEvent('download'), button('画像を保存').click()]);
  const png = await readFile(await download.path());
  assert.equal(png.subarray(0,8).toString('hex'), '89504e470d0a1a0a');
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1600,900]);
  await button('note用にコピー').click();
  const draft = await page.getByLabel('note用の街の記録').inputValue();
  assert.ok(draft.includes('星あつめ') && draft.includes(friend) && draft.includes(secondFriend));
  await checkWidth('#panel');

  // Other browser flows exercise those two destinations. Use their public event interface here.
  await page.evaluate(() => {
    window.AtelierJourney.visit({zone:'city', id:'fixture-city', title:'運河の街'});
    window.AtelierJourney.visit({zone:'halloween', id:'fixture-halloween', title:'宮殿の展示'});
  });
  await button('街の手紙と集めた灯り').click();
  await page.locator('.stops a.done').nth(2).waitFor();
  for (const letter of 'ひかり') await button(letter).click();
  await button('配達記念の絵はがきへ').waitFor();
  const completed = await events();
  assert.deepEqual(completed.map(item => item.zone), ['post','halloween','city','tower']);
  assert.ok(completed.every(item => item.date === '2026-12-23'));
  await page.reload();
  await button('配達記念の絵はがきへ').waitFor();
  assert.deepEqual(await events(), completed);
  await button('閉じる').click();
  for (const size of [{width:320,height:680},{width:844,height:390},{width:820,height:1180}]) {
    await page.setViewportSize(size);
    await checkWidth('html');
    await checkWidth('#start');
    assert.ok(await page.locator('#start span').evaluate(el=>el.getBoundingClientRect().height < parseFloat(getComputedStyle(el).fontSize)*1.9));
  }
  assert.deepEqual(errors, []);
  await page.close();
}

(async () => {
  const browser = await chromium.launch({
    executablePath:process.env.BROWSER_EXECUTABLE || '/usr/bin/chromium', args:['--no-sandbox']
  });
  try {
    for (const viewport of [{width:390,height:844}, {width:1440,height:960}]) await journey(browser, viewport);
    console.log('PASS journey guest, tower visit, companion PNG and daily letter on mobile and desktop');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
