const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const base=process.env.TOWER_TEST_URL||new URL('/tower/',process.env.TEST_ORIGIN||'http://127.0.0.1:4173').href;
const evidence=process.env.TOWER_EVIDENCE_DIR;

async function solve(page){
  const board=page.locator('.lamp-board');
  if(await board.locator('.lamp-cards').count()){
    const keys=await board.locator('.lamp-tile svg:last-child path').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('d')));
    for(const key of new Set(keys)){
      for(let i=0;i<keys.length;i++)if(keys[i]===key)await board.locator('.lamp-tile').nth(i).click();
    }
  }else if(await board.locator('.lamp-chart').count()){
    const keys=await board.locator('.lamp-legend path').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('d')));
    for(const key of keys)await board.locator('.lamp-node').filter({has:page.locator('path[d="'+key+'"]')}).click();
  }else if(await board.locator('.lamp-pipes').count()){
    const tiles=await board.locator('.lamp-pipe').all();
    for(const tile of tiles){
      const turns=await tile.locator('svg').evaluate(pipe=>parseInt(pipe.style.transform.slice(7))/90);
      const symmetric=await tile.locator('path.rim').evaluate(path=>['M36 0 Q36 36 36 72','M36 72 Q36 36 36 0','M0 36 Q36 36 72 36','M72 36 Q36 36 0 36'].includes(path.getAttribute('d')));
      const cycle=symmetric?2:4;
      for(let i=0;i<(cycle-turns%cycle)%cycle;i++)await tile.click();
    }
  }else{
    const knobs=await board.locator('.lamp-dial').all();
    for(const knob of knobs){
      const [pos,target]=(await knob.textContent()).split(' → ').map(Number);
      for(let n=0;n<(target-pos+5)%5;n++)await knob.click();
    }
  }
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE||'/usr/bin/chromium',args:['--no-sandbox']});
  try{
    const page=await browser.newPage({viewport:{width:360,height:780},reducedMotion:'reduce',serviceWorkers:'block'});
    page.setDefaultTimeout(6000);
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.route('https://**',route=>route.abort());
    const shoot=async name=>{if(evidence)await page.screenshot({path:evidence+'/tower-'+name+'.png'});};
    const {lamps}=await import('../lightworks.js');
    let count=0;
    for(const id of Object.keys(lamps)){
      await page.goto(base+'?space='+id);
      await page.locator('.lamp-start').waitFor();
      if(!count){
        await page.locator('.lamp-marker').click();
        await page.keyboard.press('Escape');
        await page.locator('.lamp-panel').waitFor({state:'detached'});
        assert.ok(await page.locator('#shared-dialog').isVisible());
      }
      await page.locator('.lamp-start').click();
      await shoot(id);
      assert.ok(await page.locator('.lamp-panel').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      await solve(page);
      await page.locator('.lamp-award').waitFor();
      assert.equal(await page.locator('.lamp-clock .window-on').count(),++count);
      assert.equal(await page.locator('.lamp-gold').getAttribute('href'),'../#garden');
      if(count===1)await shoot('prize');
      console.log('PASS',id);
    }
    assert.equal(await page.evaluate(()=>AtelierJourney.events().filter(e=>e.id==='tower-gift').length),1);
    await page.reload();
    await page.locator('.lamp-festival').waitFor();
    await page.locator('.lamp-start').click();
    await page.locator('.lamp-invitation').click();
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
    console.log('PASS tower souvenir, permanent lights, real room invitation, book selection and persistent ribbon');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
