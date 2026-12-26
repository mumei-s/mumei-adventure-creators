const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {readFile}=require('node:fs/promises');
const site=process.env.ATELIER_TEST_URL||'http://127.0.0.1:4173/';
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE||'/usr/bin/chromium',args:['--no-sandbox']});
  try{
    const errors=[];
    const mobile=async()=>{
      const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',hasTouch:true});
      p.setDefaultTimeout(10000);
      p.on('pageerror',e=>errors.push(e.message));
      return p;
    };
    const page=await mobile();
    await page.goto(site);
    await page.waitForSelector('.edition');
    assert.equal(await page.locator('.sky.unlocked').count(),0);
    await page.tap('.openMap');
    await page.waitForSelector('.sky.unlocked');
    await page.tap('.conservatory');
    await page.waitForSelector('.plantStage canvas[aria-label]');
    assert.equal(await page.locator('.seedChoices button:disabled').count(),2);
    for(let i=0;i<4;i++)await page.tap('.gardenTools .gold');
    await page.waitForSelector('canvas[aria-label*="黄金のひまわり"]');
    await page.tap('#dismiss');
    await page.waitForSelector('#panel',{state:'hidden'});
    await page.evaluate(()=>{
      for(const [zone,id] of [['city','bouquet'],['halloween','fireworks'],['tower','tower-gift'],['sky','sky-1'],['tower','room-1']]){
        window.AtelierJourney.visit({zone,id,title:id});
      }
      window.AtelierJourney.setResident({name:'無名S note',noteId:'ss_yr'});
    });
    await page.tap('.conservatory');
    assert.equal(await page.locator('button.gift').count(),4);
    await page.locator('button.gift').nth(0).tap();
    await page.locator('button.gift').nth(1).tap();
    await page.waitForSelector('canvas[aria-label*="ランタン"]');
    await page.reload();
    await page.waitForSelector('canvas[aria-label*="ランタン"]');
    assert.equal(await page.locator('.seedChoices button:disabled').count(),1);
    await page.locator('.eventTabs .filter').nth(2).tap();
    const text=await page.getByLabel('窓辺の招待文').inputValue();
    const invite=new URL(text.split('\n').at(-1));
    assert.match(invite.hash,/^#window-0412-[a-f0-9-]{36}$/);
    const [file]=await Promise.all([page.waitForEvent('download'),page.getByText('窓辺の画像を保存',{exact:true}).tap()]);
    const png=await readFile(await file.path());
    assert.equal(png.readUInt32BE(16),1080);
    assert.equal(png.readUInt32BE(20),1240);
    const friend=await mobile();
    await friend.goto(invite.href);
    await friend.waitForSelector('.plantStage canvas[aria-label*="花束"][aria-label*="ランタン"]');
    const link=friend.locator('#panel a[href*="?room="]');
    assert.match(await link.textContent(),/404号室/);
    assert.ok((await link.getAttribute('href')).endsWith(invite.hash.slice(-36)));
    assert.deepEqual(await friend.evaluate(()=>window.AtelierJourney.awards()),{rooms:[],unlocked:[]});
    await friend.goto(site+'#gazette');
    await friend.waitForSelector('#gazette .edition');
    assert.equal(await friend.locator('.edition').count(),8);
    await friend.tap('[data-shelf=kocBooks]');
    await friend.tap('#kocBooks button');
    const draw=friend.locator('.ticketDesk button');
    await draw.tap();
    const url=await friend.locator('.ticketTitle').getAttribute('href');
    await draw.tap();
    assert.notEqual(await friend.locator('.ticketTitle').getAttribute('href'),url);
    assert.deepEqual(errors,[]);
    console.log('PASS garden door, growing, decorations, invitation PNG, isolated visitor, eight articles and KOC draws');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
