const {chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE,headless:true,args:['--no-sandbox']});try{
const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
const path='http://127.0.0.1:4173/halloween-exhibition/autumn-suki-exhibit/';
await page.route('https://slamzhgsawfnmwlejgqp.supabase.co/functions/v1/golden2026-note-card**',r=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'},body:JSON.stringify({profileUrl:'https://note.com/ss_yr/portal',profile:{title:'Demo',description:'Demo profile',image:''},articleUrl:'https://note.com/ss_yr/n/n60c07768f8e0',article:{title:'Demo article',image:''}})}));
await page.goto(path+'?demo=1&v=46#directory');await page.locator('#supportCards .directory-creator-card').waitFor();
for(const id of ['peerRoster','seniorRoster','supportRoster'])assert.equal(await page.locator('#'+id).isVisible(),true,id);
assert.equal(await page.locator('#supportCards .directory-creator-card').first().getAttribute('href'),'https://note.com/ss_yr/portal');
for(const id of ['cards','seniorCards','supportCards'])assert.equal(await page.locator('#'+id+' .directory-person').count(),12,id+' slots');
assert.equal(await page.locator('#supportCards .directory-slide').first().evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length),3);
await page.locator('#skyMode').selectOption('dark');assert.equal(await page.locator('body').getAttribute('data-sky'),'dark');await page.locator('#skyMotion').click();assert.equal(await page.locator('body').getAttribute('data-sky-motion'),'off');
await page.goto(path+'?demo=1&v=46#account');await page.locator('#codeNoteId').fill('ss_yr');await page.locator('#codeInput').fill('123456');await page.locator('#codeLoginForm button[type=submit]').click();await page.locator('#join').waitFor();assert.equal(await page.locator('#noteid').inputValue(),'ss_yr');assert.equal(await page.locator('#role').inputValue(),'support');assert.equal(await page.locator('#newPassword').getAttribute('maxlength'),'6');assert.deepEqual(errors,[]);
console.log('mobile roster, portal URL, modes, and demo login passed');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});