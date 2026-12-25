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
      const bad=await dialog.locator('main,header,footer,.preview,.painting,.subject,button,input[type=range]').evaluateAll(all=>all.filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+1).map(n=>n.className));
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
    const host=new URL('tower/published/media/1a8aed3e-bf97-42ac-bcb7-c2e4703b8a55/avatar-1.img',base).href;
    const palace=async format=>{
      assert.equal(await p.locator('.shutters').count(),1);
      assert.equal(await p.locator('.sky.unlocked').count(),0);
      assert.ok((await p.locator('.skyArt').evaluate(i=>i.currentSrc)).endsWith('/palace/palace-normal-'+format+'.webp'));
      assert.equal(await p.locator('.shutters i').count(),2);
      assert.ok(await p.locator('.shutters i').evaluateAll((leaves,format)=>leaves.every(i=>getComputedStyle(i).backgroundImage.includes('/palace/gate-'+format+'.webp')),format));
      assert.ok(await p.locator('.magicDoor').evaluate(n=>{const r=n.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===n}));
    };
    await palace('phone');
    await p.setViewportSize({width:1280,height:820});
    await palace('desktop');
    await p.setViewportSize({width:344,height:688});
    await p.evaluate(()=>{
      localStorage.setItem('atelier-starlight-v1:guest',JSON.stringify({name:'花あかり',avatar:'data:image/webp;base64,AAAA',design:{style:3}}));
    });
    await p.reload();
    await p.waitForSelector('.hostExample canvas');
    const guest=await p.evaluate(()=>AtelierJourney.profile());
    assert.equal(guest.name,'花あかり');assert.equal(guest.avatar,host);
    assert.ok(guest.guest&&!guest.design&&!guest.noteId);
    await p.tap('#makeAvatar');
    await p.waitForURL(new URL('tower/#prompt-play',base).href);
    await p.waitForSelector('#prompt-dialog[open] #prompt-write');
    await p.fill('#prompt-id','my_original');
    const text=await p.inputValue('#prompt-text');
    assert.ok(text.includes('my_original')&&text.includes('アバター')&&text.includes('部屋'));
    assert.ok(!text.includes('avatar-1.img'));
    await p.goto(base);
    await p.waitForSelector('.edition');
    await p.tap('.magicDoor');
    await p.waitForSelector('.sky.unlocked');
    await p.tap('#createFromCity');
    await dialog.locator('.actions .gold:enabled').waitFor();
    await fit();
    assert.equal(await dialog.locator('.subject').textContent(),'無名Sのアバター');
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
    const frame=p.locator('#district[data-walker-state=ready] #citizen canvas:not(.pose-frame)').first();
    await frame.waitFor();
    assert.deepEqual(await frame.evaluate(c=>[c.width,c.height]),[240,240]);
    assert.equal(await p.locator('#citizen img').getAttribute('src'),host);
    assert.equal(await p.locator('#citizen img').isVisible(),false);
    assert.equal(await p.textContent('#walker-name'),'ビジター');
    assert.equal(await p.isVisible('#shop-directory'),false);
    assert.equal(await p.evaluate(()=>AtelierJourney.profile().guest),true);
    assert.deepEqual(errors,[]);
    console.log('PASS original palace gate, host guest walk, resident prompt, cover, artwork and local article recovery');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
