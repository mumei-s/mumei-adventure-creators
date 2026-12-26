const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.env.CITY_URL||'http://127.0.0.1:4173/halloween-exhibition/preview/diorama-city/';
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE||'/usr/bin/chromium',args:['--no-sandbox']});
  try{
    const page=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});
    page.setDefaultTimeout(10000);
    const errors=[],requests=[];
    page.on('pageerror',err=>errors.push(err.message));
    page.on('request',req=>requests.push(new URL(req.url()).pathname));
    const lists=()=>requests.filter(path=>path.endsWith('/published/list.json')).length;
    await page.clock.install();
    async function arrive(query){
      await page.goto(base+query);
      await page.waitForSelector('#district[data-walker-state=ready]');
      await page.evaluate(()=>{
        const studio=window.AtelierCreate;
        window.AtelierCreate={...studio,collab(data){window.handoff=data;return studio.collab(data);}};
      });
    }
    async function selectResident(id){
      const roster=page.locator('#street-roster');
      await roster.waitFor();
      const box=await roster.boundingBox();
      assert.ok(box.x>=0&&box.x+box.width<=320);
      await roster.locator('select').selectOption(id);
      await roster.locator('button').tap();
      await page.locator('dialog.resident-talk .talk-collab').tap();
      const maker=page.locator('#atelier-maker');
      await maker.locator('.actions .gold:enabled').waitFor();
      assert.deepEqual(await maker.locator('canvas').evaluate(c=>[c.width,c.height]),[1920,1080]);
      assert.match(await maker.locator('.collab .cast').textContent(),/×.*無名S/);
      await maker.locator('.back').tap();
      const {person,place,scene,image}=await page.evaluate(()=>window.handoff);
      assert.equal(person.room,id);
      assert.match(person.id,/^[a-z0-9_]+$/);
      assert.ok(person.name);
      assert.equal(new URL(person.avatar).origin,new URL(base).origin);
      assert.ok(new URL(person.avatar).pathname.includes('/'+id+'/avatar-'));
      assert.ok(scene);
      return {place,image};
    }
    await arrive('?spot=cafe.counter');
    assert.equal(lists(),0,'A direct venue visit does not load the directory');
    await page.tap('#destination-menu summary');
    for(const name of ['door-guide','city-info','walking-guide']){
      await page.tap('.guide-pages [aria-controls="'+name+'"]');
      assert.equal(await page.locator('.guide-page:visible').count(),1);
      assert.ok(await page.locator('#'+name).isVisible());
      assert.ok(await page.locator('#venue-guide').evaluate(n=>n.scrollWidth===n.clientWidth));
    }
    const directory=page.waitForResponse('**/tower/published/list.json');
    await page.tap('#street-refresh');
    const {rooms}=await (await directory).json();
    const id=rooms.find(room=>room.avatarMode==='custom'&&room.avatarVersion&&room.noteId!=='ss_yr').id;
    const cafe=await selectResident(id);
    assert.match(cafe.place,/水辺のカフェ/);
    assert.equal(cafe.image,new URL('assets/cafe.webp',base).href);
    assert.equal(lists(),1);
    await page.tap('#leave-venue');
    await page.waitForSelector('#city-world:not([data-venue])');
    const street=await selectResident(id);
    assert.match(street.place,/近未来街区/);
    assert.equal(street.image,new URL('assets/district-detailed.webp',base).href);
    assert.ok(await page.locator('.location').evaluateAll(nodes=>nodes.filter(n=>getComputedStyle(n).visibility==='visible').length<=2));
    await page.clock.fastForward(25000);
    await page.evaluate(()=>{window.dispatchEvent(new Event('focus'));document.dispatchEvent(new Event('visibilitychange'));});
    assert.equal(lists(),1,'No polling on the street, when leaving the cafe or returning to the app');
    await page.tap('#destination-menu summary');
    await page.tap('#street-refresh');
    await page.waitForSelector('#street-refresh:enabled',{state:'attached'});
    assert.equal(lists(),2,'Manual refresh requests one public directory');
    assert.deepEqual(errors,[]);
    console.log('PASS venue invitation, public resident and scene handoff, grouped guide and no polling');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
