const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const base=process.env.TOWER_TEST_URL||new URL('/tower/',process.env.TEST_ORIGIN||'http://127.0.0.1:4173').href;
const evidence=process.env.TOWER_EVIDENCE_DIR;

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE||'/usr/bin/chromium',args:['--no-sandbox']});
  try{
    const page=await browser.newPage({viewport:{width:360,height:780},reducedMotion:'reduce',serviceWorkers:'block'});
    page.setDefaultTimeout(6000);
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.route('https://**',route=>route.abort());
    const shoot=async name=>{if(evidence)await page.screenshot({path:evidence+'/tower-'+name+'.png'});};
    const {lamps}=await import('../lightworks.js');
    for(const id of Object.keys(lamps)){
      await page.goto(base+'?space='+id);
      await page.locator('.shared-stage[data-space="'+id+'"]').waitFor();
      await page.locator('#shared-controls .ink-open').waitFor();
      assert.equal(await page.locator('.lamp-marker,.lamp-start,.lamp-ticket,.lamp-panel,#lamp-count').count(),0);
      await shoot(id);
    }
    assert.equal(await page.evaluate(()=>AtelierJourney.events().filter(e=>e.id==='tower-gift').length),0);
    await page.goto(base+'?space=lobby');
    const guest=page.locator('.lounge-guest').first();
    await guest.waitFor();
    await guest.click();
    await page.locator('.resident-talk[open]').waitFor();
    await page.getByRole('button',{name:'部屋の話をする',exact:true}).click();
    await page.getByRole('button',{name:'この住人の部屋へ',exact:true}).click();
    await page.locator('.lamp-book').waitFor();
    await shoot('library');
    await page.locator('.lamp-book').click();
    await page.locator('.lamp-spine').last().click();
    const book=await page.locator('.lamp-page a').getAttribute('href');
    assert.match(book,/^https:\/\/note\.com\//);
    await page.locator('.lamp-page .lamp-link').click();
    await shoot('book');
    await page.reload();
    assert.equal(await page.locator('.article-card.lamp-marked').getAttribute('href'),book);
    await page.locator('.lamp-book').click();
    assert.equal(await page.locator('.lamp-page a').getAttribute('href'),book);
    assert.deepEqual(errors,[]);
    console.log('PASS puzzle-free facilities, lobby visit, book selection and persistent ribbon');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
