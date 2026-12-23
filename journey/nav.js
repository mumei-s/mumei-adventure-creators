(() => {
  'use strict';
  const script=document.currentScript;
  const home=new URL('../',script.src);
  const local=value=>typeof value==='string'&&value.startsWith(home.href);
  const front=location.pathname===home.pathname||location.pathname===home.pathname+'index.html';
  const apple=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const installed=()=>navigator.standalone===true||matchMedia('(display-mode:standalone)').matches;
  let prompt, busy=false;
  addEventListener('beforeinstallprompt',event=>{event.preventDefault(); prompt=event;});
  addEventListener('appinstalled',()=>{prompt=null;instructions('ホーム画面に追加しました。');});
  if ('serviceWorker' in navigator && (front||location.pathname===home.pathname+'observatory/')) {
    addEventListener('load',()=>navigator.serviceWorker.register(new URL('sw.js',home),{scope:home.href}).catch(()=>{}));
  }

  // Travel only within the consecutive Atelier entries of this tab. Never trap
  // the system Back button or jump across an unrelated site.
  const isDoor=url=>url.pathname===home.pathname||url.pathname===home.pathname+'index.html';
  const entries=()=>{
    const nav=window.navigation;
    if(!nav?.currentEntry) return [];
    const list=nav.entries().slice(0,nav.currentEntry.index+1).reverse();
    const external=list.findIndex(e=>!local(e.url));
    return external<0?list:list.slice(0,external);
  };
  // Older engines cannot reliably tell us where a history jump will land.
  // Replace the current screen on exit instead of guessing an offset.
  const showInstall=front&&location.hash==='#install';
  function jump(key, fallback){
    if(!key)return location.replace(fallback);
    window.navigation.traverseTo(key).committed.catch(()=>location.replace(fallback));
  }
  function end(){
    if(busy)return;
    busy=true;
    for(const media of document.querySelectorAll('audio,video'))media.pause();
    const historyHere=entries();
    const firstDoor=historyHere.slice(1).reverse().find(e=>isDoor(new URL(e.url)));
    try{sessionStorage.setItem('atelier-return-home',String(Date.now()));}catch{}
    if(firstDoor?.key)jump(firstDoor.key,home.href);
    else if(historyHere.length>1) {
      const start=historyHere.at(-1);
      try{sessionStorage.setItem('atelier:exit-target',JSON.stringify({key:start.key,time:Date.now()}));}catch{}
      jump(start.key,home.href);
    }else location.replace(home.href);
    setTimeout(()=>busy=false,1000);
  }
  function settleExit(){
    busy=false;
    try{
      const target=JSON.parse(sessionStorage.getItem('atelier:exit-target'));
      if(target){
        sessionStorage.removeItem('atelier:exit-target');
        if(!front && window.navigation?.currentEntry?.key===target.key && Date.now()-target.time<30000){
          location.replace(home.href);return;
        }
      }
    }catch{}
    if (!front)return;
    try{
      const time=Number(sessionStorage.getItem('atelier-return-home'));
      sessionStorage.removeItem('atelier-return-home');
      if(Date.now()-time<30000) {
        if(location.hash)history.replaceState(null,'',home.href);
        window.dispatchEvent(new Event('atelier:closeGate'));
        for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();
        requestAnimationFrame(()=>scrollTo({top:0,behavior:'instant'}));
      }
    }catch{}
  }
  addEventListener('pageshow',settleExit);
  addEventListener('popstate',settleExit);
  function back(){
    if(box?.open){box.close();return;}
    const list=entries();
    if(list.length>1 || (!window.navigation && history.length>1 && (local(document.referrer)||history.state?.dioramaVenue||history.state?.towerSpace||history.state?.towerRoom))){
      history.back();
    }else if(!front || location.hash) location.replace(home.href);
    else open();
  }
  function go(destination){
    const target=new URL(destination,home);
    const earlier=entries().slice(1).find(e=>e.url===target.href);
    if(earlier)jump(earlier.key,target.href);
    else location.assign(target.href);
  }
  let box, inside;
  function dialog(){
    if(box)return;
    box=document.createElement('dialog');box.id='atelier-guide';box.setAttribute('aria-label','魔法の入口のメニュー');
    const sheet=document.createElement('style');
    sheet.textContent=`
    #atelier-guide{padding:0;width:min(390px,94vw);max-height:88dvh;overflow:auto;margin:auto;color:#fff5df;background:#081a33;border:1px solid #edce91;border-radius:19px;box-shadow:0 20px 90px #000a;line-height:1.7;font-family:system-ui,sans-serif;text-align:left}
    #atelier-guide::backdrop{background:#01071dd1;backdrop-filter:blur(5px)}
    #atelier-guide>section{margin:0;padding:20px;display:grid;gap:12px}
    #atelier-guide h2{margin:0;padding:6px 0 18px;font:600 21px/1.6 serif;color:#ffe3a3;letter-spacing:.04em;text-align:center}
    #atelier-guide p,#atelier-guide li{font-size:15px;margin:0;line-height:1.8}#atelier-guide ol{margin:0;padding:0 0 0 1.55em}#atelier-guide li+li{margin-top:10px}
    #atelier-guide a,#atelier-guide button{position:static;display:block;width:100%;color:#fff7e2;background:#153354;border:1px solid #b1d8ff4d;padding:10px 8px;min-height:45px;font:600 15px/1.6 system-ui;text-align:center;border-radius:10px;box-sizing:border-box;cursor:pointer;text-decoration:none}
    #atelier-guide button.primary{color:#402609;background:linear-gradient(#fff3c6,#eab55d)}
    #atelier-guide .art{margin:-20px -20px 0;padding:30px 16px 0;background:linear-gradient(transparent,#081a33),url("${new URL('journey/calendar.webp',home)}") 67% 43%/cover}
    #atelier-guide .art h2{text-shadow:0 2px 6px #000}
    #atelier-quick{position:fixed;z-index:9901;display:flex;gap:3px;right:8px;bottom:max(8px,env(safe-area-inset-bottom));background:#0b1c36ed;border:1px solid #bd9659;border-radius:14px;box-shadow:0 4px 10px #0006;padding:3px}
    #atelier-quick button{position:static;font:600 13px/1.4 system-ui;min-height:38px;min-width:40px;border:0;background:none;color:#ffdf9f;padding:4px 7px;cursor:pointer}
    `;
    document.head.append(sheet);
    inside=document.createElement('section');box.append(inside);document.body.append(box);
    box.addEventListener('click',e=>{
      if(e.target===box)box.close();
      const action=e.target.closest('[data-command]')?.dataset.command;
      if(action)({close:()=>box.close(),install,back:()=>{box.close();back();},end})[action]();
    });
  }
  function render(title,markup){
    dialog();
    inside.innerHTML='<div class="art"><h2>'+title+'</h2></div>'+markup+'<button type="button" data-command="close">閉じる</button>';
    if(!box.open)box.showModal();box.scrollTop=0;
  }
  function open(){
    render('魔法の入口',(!front?'<button data-command="back">← 戻る</button>':'')+
      '<button class="primary" data-command="install">ホーム画面に追加</button>'+
      '<a href="https://note.com/ss_yr" target="_blank" rel="noopener">無名S note を開く　↗</a>'+
      '<a href="'+home.href+'#events">企画の広場へ</a><button data-command="end">終了して魔法の入口へ</button>');
  }
  function instructions(message=''){
    const guide=apple?['Safariで「共有」を開きます。見当たらないときは「…」から「共有」へ。','「ホーム画面に追加」をタップします。','「Webアプリとして開く」が表示されたらオンにして「追加」をタップ。']
      :/Android/.test(navigator.userAgent)?['Chrome または Edge のメニュー「︙」「…」を開きます。','「ホーム画面に追加」または「アプリをインストール」を選んで追加します。']
      :['ブラウザのアドレス欄のインストールアイコン、またはメニューの「アプリ」を開きます。','「インストール」や「ショートカットを作成」を選びます。'];
    render('ホーム画面に追加',message?'<p>'+message+'</p>':'<ol>'+guide.map(v=>'<li>'+v+'</li>').join('')+'</ol><p>アプリ内で開いているときは、まず端末のブラウザで開いてください。</p>'+(!front?'<a href="'+home.href+'#install">魔法の入口をホームに追加する</a>':''));
  }
  async function install(){
    if(installed())return instructions('アプリで開いています。次回もホームのアイコンからどうぞ。');
    if (prompt){
      const choice=prompt;prompt=null;
      try{await choice.prompt();const result=await choice.userChoice;if(result.outcome==='accepted')return;return instructions('追加をキャンセルしました。');}catch{}
    }
    instructions();
  }
  window.AtelierNav=Object.freeze({back,end,install,open,go});
  addEventListener('DOMContentLoaded',()=>{
    if(script.dataset.quick==='true'){
      dialog();const quick=document.createElement('div');quick.id='atelier-quick';
      quick.innerHTML='<button type="button">← 戻る</button><button type="button">終了</button><button type="button" aria-label="ホーム追加・noteへ">⋯</button>';
      [back,end,open].forEach((fn,i)=>quick.children[i].onclick=fn);document.body.append(quick);
    }
    for(const item of document.querySelectorAll('[data-atelier]')) item.addEventListener('click',()=>window.AtelierNav[item.dataset.atelier]?.());
    if(showInstall){history.replaceState(null,'',home.href);instructions();}
    document.addEventListener('click',event=>{
      if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.shiftKey||event.metaKey||event.altKey)return;
      const a=event.target.closest('a[href]');
      if(!a||a.target||a.download||!local(a.href))return;
      // Reuse a real previous entry for round trips instead of appending A-B-A-B.
      const previous=entries().slice(1).find(e=>e.url===a.href);
      if(previous&&new URL(a.href).pathname!==location.pathname){event.preventDefault();jump(previous.key,a.href);}
    });
  });
})();
