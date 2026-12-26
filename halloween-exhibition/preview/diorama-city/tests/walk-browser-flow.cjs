const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE||'/usr/bin/chromium',args:['--no-sandbox']});
  const base=process.env.CITY_URL||'http://127.0.0.1:4173/halloween-exhibition/preview/diorama-city/';
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block'});
    const errors=[];
    page.setDefaultTimeout(13500);
    page.on('pageerror',e=>errors.push(e.message));
    async function ready(query=''){
      await page.goto(base+query);
      await page.waitForSelector('#district[data-walker-state=ready]');
      await page.waitForFunction(()=>document.querySelector('#scene-load-status').hidden);
    }
    const rest=()=>page.waitForFunction(()=>!document.querySelector('#district[data-marching]'));
    const x=()=>page.locator('#citizen').evaluate(n=>parseFloat(n.dataset.position));
    await ready();
    const pad=await page.locator('#pad-dock .walk-pad').boundingBox();
    assert.ok(Math.abs(pad.x+pad.width/2-195)<1 && pad.y+pad.height>820);
    assert.ok(!(await page.locator('#shop-directory').isVisible()));
    assert.equal(await page.locator('#stars-open').isVisible(),false);
    assert.equal(await page.locator('#flower-open').isVisible(),false);
    assert.ok(await page.locator('#create-avatar').isVisible());
    assert.ok(await page.locator('#street-create').isVisible());
    const start=await x();
    // A dragged finger should steer from an arbitrary spot, and stop on lift.
    const touch=await page.context().newCDPSession(page);
    const slide=(type,x)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:510}]:[]});
    await slide('touchStart',110);
    await slide('touchMove',170);
    await page.waitForSelector('.street-stick:visible');
    await page.waitForFunction(x=>parseFloat(document.querySelector('#citizen').dataset.position)>x+10,start);
    await slide('touchEnd');
    await page.waitForSelector('.street-stick[hidden]',{state:'attached'});
    const stopped=await x();
    await page.waitForTimeout(180);
    assert.equal(await x(),stopped);
    await page.tap('#destination-menu summary');
    await page.tap('#stars-open');
    await page.locator('#canal-atlas[open] form button').tap();
    await page.tap('#destination-menu summary');
    await page.tap('#quick-stops [data-stop=tower]');
    await page.waitForSelector('#district[data-marching]');
    await page.tap('#visit');
    await rest();
    assert.ok(await x()<480);
    console.log('PASS drag, lift to stop, manual stop on an automatic walk');
    // Use real street coordinates to pick one flower. Continue from the journal
    // after switching districts, allowing pickups on the way to a destination.
    await ready('?area=canal');
    await page.tap('#camera');
    const flower=page.locator('.wildflower:visible').first();
    const box=await flower.boundingBox();
    await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
    await page.waitForFunction(()=>document.querySelectorAll('.wildflower[hidden]').length>0);
    await rest();
    await ready();
    const collected=await page.locator('.wildflower[hidden]').count();
    assert.ok(collected>=1);
    for(let i=collected;i<3&&await page.locator('.wildflower:visible').count();i++){
      await page.tap('#destination-menu summary');
      await page.tap('#flower-open');
      await page.locator('.flower-options button:enabled').first().tap();
      await rest();
    }
    await page.tap('#destination-menu summary');
    await page.tap('#flower-open.full');
    await page.waitForSelector('.flower-journal a.flower-book');
    assert.equal(await page.locator('.flower-journal .garden-link').getAttribute('href'),'../../../#garden');
    const reward=()=>page.evaluate(()=>AtelierJourney.events().filter(e=>e.id==='bouquet'&&e.zone==='city'));
    assert.equal((await reward()).length,1);
    assert.equal((await reward())[0].title,'運河の花束');
    await page.tap('.flower-journal .garden-link');
    await page.locator('.gifts button.gift').filter({hasText:'運河の花束'}).tap();
    await page.waitForSelector('.plantStage canvas[aria-label*="運河の花束"]');
    await ready('?area=canal');
    await page.tap('#destination-menu summary');
    await page.tap('#flower-open.full');
    assert.equal(await page.locator('.flower-options button:disabled').count(),3);
    assert.equal((await reward()).length,1);
    await page.tap('.flower-journal header button');
    await page.tap('#camera');
    await page.tap('#street-shops [data-shop=motorcycle]');
    await page.waitForSelector('#city-world[data-venue=avenueShops]');
    assert.equal(await page.locator('#flower-open').isVisible(),false);
    assert.deepEqual(errors,[]);
    console.log('PASS street pickup, journal, persistent reward and featured article, shop access');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
