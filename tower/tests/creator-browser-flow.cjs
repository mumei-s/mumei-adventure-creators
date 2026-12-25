const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {readFile}=require('node:fs/promises');
const base=process.env.ATELIER_TEST_URL||'http://127.0.0.1:4173/';
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE||'/usr/bin/chromium',args:['--no-sandbox']});
  const errors=[];
  try{
    const p=await browser.newPage({viewport:{width:344,height:688},hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});
    p.setDefaultTimeout(12500);
    p.on('pageerror',e=>errors.push(e.message));
    const dialog=p.locator('#atelier-maker');
    async function exportFile(button,width,height){
      const [file]=await Promise.all([p.waitForEvent('download'),button.tap()]);
      const bytes=await readFile(await file.path());
      if(width)assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[width,height]);
      return bytes;
    }
    async function fit(){
      const bad=await dialog.locator('main,header,footer,.custom,.preview,.options,button,input[type=range]').evaluateAll(all=>all.filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+1).map(n=>n.className));
      assert.deepEqual(bad,[]);
      assert.ok(await dialog.evaluate(n=>n.getBoundingClientRect().left>=0&&n.getBoundingClientRect().right<=innerWidth));
    }
    await p.goto(new URL('directory.html#battle',base).href);
    await p.waitForURL(new URL(base).href);
    await p.waitForSelector('.edition');
    assert.equal(await p.locator('a[href="directory.html"]').count(),0);
    await p.goto(new URL('#battle',base).href);
    await p.reload();
    assert.equal(await p.locator('.magicDoor').count(),1);
    await p.waitForSelector('.edition');
    assert.ok((await p.locator('.skyArt').getAttribute('src')).endsWith('library-hall.webp'));
    assert.equal(await p.locator('.shutters').count(),1);
    assert.equal(await p.locator('.sky.unlocked').count(),0);
    await p.tap('#makeAvatar');
    await dialog.locator('.poses').waitFor();
    await fit();
    await dialog.getByLabel('髪型・ポニー').tap();
    await dialog.getByLabel('髪色・薄桜').tap();
    await dialog.locator('.name').fill('花あかり');
    await exportFile(dialog.locator('.atlas'),1280,1280);
    await dialog.getByText('この姿で歩く',{exact:true}).tap();
    await dialog.locator('.next .gold').waitFor();
    assert.equal(await p.evaluate(()=>AtelierJourney.profile().design.style),3);
    await dialog.locator('.back').tap();
    await dialog.waitFor({state:'detached'});
    assert.equal(await p.locator('.sky.unlocked').count(),0);
    await p.tap('.magicDoor');
    await p.waitForSelector('.sky.unlocked');
    await p.tap('#createFromCity');
    await dialog.locator('.actions .gold:enabled').waitFor();
    await fit();
    await dialog.locator('[data-bind=title]').fill('窓から見る星空');
    const cover=await exportFile(dialog.locator('.actions .gold'),1920,1080);
    await dialog.locator('[data-mode=art]').tap();
    const art=await exportFile(dialog.locator('.actions .gold'),1920,1080);
    assert.equal(cover.equals(art),false);
    await dialog.locator('[data-mode=article]').tap();
    await dialog.locator('[data-bind=thought]').fill('星の色が今日はすこし違う。');
    await dialog.locator('.rewrite').tap();
    assert.match((await exportFile(dialog.getByText('テキスト保存'))).toString(),/星の色が今日はすこし違う/);
    await dialog.locator('[data-bind=body]').fill('自分で編集した記事');
    await dialog.locator('.back').tap();
    await dialog.waitFor({state:'detached'});
    await p.tap('#createFromCity');
    await dialog.locator('[data-mode=article]').tap();
    assert.equal(await dialog.locator('[data-bind=body]').inputValue(),'自分で編集した記事');
    await dialog.locator('.back').tap();
    await dialog.waitFor({state:'detached'});
    await p.goto(new URL('halloween-exhibition/preview/diorama-city/',base).href);
    await p.waitForSelector('#district[data-walker-state=ready] #citizen canvas[data-figure]');
    assert.equal(await p.textContent('#walker-name'),'花あかり');
    assert.equal(await p.isVisible('#shop-directory'),false);
    assert.equal(await p.evaluate(()=>AtelierJourney.profile().guest),true);
    assert.deepEqual(errors,[]);
    console.log('PASS single gate, custom avatar walk, 4x4 PNG, cover, artwork and local article recovery');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
