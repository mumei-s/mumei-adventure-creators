const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.env.TOWER_TEST_URL||new URL('tower/',process.env.ATELIER_TEST_URL||'http://127.0.0.1:4173/').href;

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE||'/usr/bin/chromium',args:['--no-sandbox']});
  try{
    const page=await browser.newPage({viewport:{width:320,height:640},serviceWorkers:'block',reducedMotion:'reduce',hasTouch:true});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.setDefaultTimeout(10000);
    await page.route(/^https:/,route=>route.abort());
    // A full tower, including long names, isolated from real resident data.
    const rooms=Array.from({length:144},(_,i)=>({
      slot:i+1,id:'cab00000-beef-4000-abcd-'+String(i+1).padStart(12,'0'),
      noteId:'test_'+(i+1),name:'長い名前の入居者の見本'.repeat(3)+(i+1),photo:new URL('assets/resident.webp',base).href
    }));
    const pattern=new URL('published/list.json',base).href;
    await page.route(pattern,r=>r.fulfill({json:{floors:12,perFloor:12,rooms}}));
    await page.goto(base+'?space=lobby');
    await page.waitForSelector('.guest-count');
    const count=()=>page.locator('#shared-content .lounge-guest').count();
    assert.equal(await count(),4);
    assert.match(await page.locator(".lounge-guest small").first().textContent(),/^101号室長い名前/);
    const arrows=page.locator('.lounge-turn');
    assert.equal(await page.locator('.lounge-page').textContent(),'1 / 36');
    await arrows.first().click();
    assert.match(await page.locator('.lounge-guest small').last().textContent(),/^1212号室/);
    await arrows.last().click();
    const first=await page.locator('.guest-links button').first().getAttribute('title');
    await page.locator('.guest-pages button').last().click();
    assert.notEqual(await page.locator('.guest-links button').first().getAttribute('title'),first);
    const search=page.locator('.guest-search');
    await search.fill('１２１２号室');
    assert.equal(await count(),1);
    assert.match(await page.locator('.guest-links span').textContent(),/^1212$/);
    await search.fill('');
    for(const [width,height] of [[320,640],[320,880],[344,688],[344,768],[360,740],[390,844],[844,390],[1360,830]]){
      await page.setViewportSize({width,height});
      const result=await page.evaluate(async()=>{
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        const pad=document.querySelector('#shared-controls .walk-pad').getBoundingClientRect();
        const cols=['#shared-dialog','#shared-nav','#shared-details','.guest-links','#move-in','.desk-actions','#shared-controls','.ink-shortcuts'];
        return {bad:cols.filter(sel=>{const e=document.querySelector(sel);return e.scrollWidth>e.clientWidth+1;}),
          centered:Math.abs(pad.left+pad.width/2-innerWidth/2)<2,
          bottom:pad.bottom<=innerHeight};
      });
      assert.deepEqual(result,{bad:[],centered:true,bottom:true},width+'px '+JSON.stringify(result));
      assert.ok((await count())<=(width<680?4:6));
      if(width<440){
        const bounds=await page.evaluate(()=>{
          const view=document.querySelector('.shared-viewport').getBoundingClientRect();
          const bar=document.querySelector('.lounge-strip').getBoundingClientRect();
          return Array.from(document.querySelectorAll('.lounge-guest'),guest=>{
            const art=guest.getBoundingClientRect(),label=guest.querySelector('small').getBoundingClientRect();
            return [art.height,art.top-bar.bottom,label.left-view.left,view.right-label.right,view.bottom-label.bottom];
          });
        });
        for(const [size,...margins] of bounds)assert.ok(size>=65&&margins.every(v=>v>=-1),width+'px '+JSON.stringify(bounds));
      }
      if(width<=860){
        const fits=await page.evaluate(()=>{
          const actions=[...document.querySelectorAll('.desk-actions .button')];
          const root=document.documentElement,original=root.style.fontSize;
          try{
            return actions.length===3&&['100%','150%','200%'].every(size=>{
              root.style.fontSize=size;
              const panel=document.querySelector('#move-in').getBoundingClientRect();
              return actions.every((button,i)=>{
                const r=button.getBoundingClientRect();
                return r.left>=Math.max(0,panel.left)&&r.right<=Math.min(innerWidth,panel.right)
                  &&button.scrollWidth<=button.clientWidth+1&&(!i||r.top>actions[i-1].getBoundingClientRect().bottom);
              });
            });
          }finally{root.style.fontSize=original}
        });
        assert.ok(fits,'Check-in buttons must stack inside the panel at '+width+'px');
      }
    }
    // A new registration is available without another static build.
    const newest={...rooms[143],slot:145,id:'cab00000-beef-4000-abcd-000000000145',noteId:'new_test',joinedAt:'2027-01-01T00:00:00Z'};
    await page.route('**/creator-tower?view=list',route=>route.fulfill({headers:{'access-control-allow-origin':'*'},json:{rooms:[rooms[0],newest]}}));
    await page.locator('.guest-reload').click();
    await page.waitForFunction(()=>document.querySelector('.lounge-guest small')?.textContent.startsWith('1301号室'));
    await page.locator('.ink-route').click();
    await page.locator('[data-destination=sky]').click();
    await page.waitForSelector('.shared-stage[data-space=sky]');
    await page.unroute(pattern);
    // A previous customizer link must never prefill a generated character.
    await page.evaluate(()=>localStorage.setItem('atelier-starlight-v1:guest',JSON.stringify({avatar:'data:image/webp;base64,AA==',design:{style:2}})));
    await page.goto(base+'?costume=1#prompt-import');
    await page.waitForSelector('#prompt-dialog[open] #prompt-write');
    assert.equal(await page.locator('#generated-avatar-preview').isVisible(),false);
    assert.match(await page.textContent('#prompt-title'),/アバターと部屋/);
    assert.equal(await page.locator('#copy-room-only').isVisible(),false);
    assert.equal(await page.inputValue('#generated-avatar'),'');
    assert.equal(new URL(page.url()).hash,'#prompt-play');
    assert.deepEqual(errors,[]);
    console.log('PASS tower check-in, legacy link and original prompt and resident paging in a full 144-room tower across six viewports');
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
