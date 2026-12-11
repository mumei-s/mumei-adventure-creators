'use strict';
(()=>{
const isDemo=new URLSearchParams(location.search).get('demo')==='1';
const manifest=document.getElementById('siteManifest');if(manifest&&isDemo)manifest.href='./manifest-demo.webmanifest?v=30';
let pending=null;
const button=document.getElementById('installHome'),dialog=document.getElementById('installGuide'),message=document.getElementById('installGuideText');
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();pending=event});
window.addEventListener('appinstalled',()=>{pending=null;if(button){const icon=button.querySelector('img');button.replaceChildren(...(icon?[icon]:[]),document.createTextNode('追加済み'))}});
if('serviceWorker' in navigator)navigator.serviceWorker.register('./install-worker.js').catch(()=>{});
if(!button||!dialog||!message)return;
const installed=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function guide(){if(installed()){message.textContent='すでにホーム画面から開いています。';}
else if(/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)){message.textContent='Safariでこのページを開き、下の「共有する」またはSafariの共有ボタンから「ホーム画面に追加」→「追加」を選んでください。共有メニューに表示されない場合はSafariの共有ボタンを使ってください。';}
else{message.textContent='ブラウザのメニュー（︙または…）から「ホーム画面に追加」「アプリをインストール」などを選んでください。表示されない場合はChromeまたはEdgeでこのページを開いてください。';}
if(isDemo&&!installed())message.textContent+='\n見本を追加する場合は、見本のURL（?demo=1）を開いたまま追加してください。';
dialog.showModal()}
button.addEventListener('click',async()=>{if(installed()||!pending){guide();return}const event=pending;pending=null;try{await event.prompt();await event.userChoice}catch{guide()}});
const preview=document.getElementById('sharePreview'), title=document.getElementById('sharePreviewTitle'), shareUrlText=document.getElementById('sharePreviewUrl'), shareStatus=document.getElementById('sharePreviewStatus');
let selectedShare=null;
function shareLink(maker=false){const u=new URL('https://mumei-s.github.io/mumei-adventure-creators/halloween-exhibition/autumn-suki-exhibit/');if(isDemo)u.searchParams.set('demo','1');u.searchParams.set('v','44');if(maker)u.hash='maker';return u.href}
function dataFor(maker=false){return {title:maker?'黄金世代・参戦プロンプトメーカー':'わかまこ企画HP',url:shareLink(maker)}}
function openShare(maker=false){selectedShare=dataFor(maker);title.textContent=selectedShare.title;shareUrlText.textContent=selectedShare.url;document.getElementById('sharePreviewMode').textContent=isDemo?'見本ページ':'本番ページ';shareStatus.textContent='';document.getElementById('shareNative').hidden=typeof navigator.share!=='function';if(!preview.open)preview.showModal()}
async function copyLink(data){try{await navigator.clipboard.writeText(data.url);shareStatus.textContent='URLをコピーしました。'}catch{const d=document.getElementById('copyDialog'),field=document.getElementById('copyText');if(preview.open)preview.close();if(dialog.open)dialog.close();field.value=data.url;if(!d.open)d.showModal();field.select()}}
async function nativeShare(data){if(typeof navigator.share==='function'){try{await navigator.share(data);return}catch(e){if(e?.name==='AbortError')return}}if(!preview.open)openShare(false);await copyLink(data)}
window.openWakamakoShare=openShare;
document.getElementById('shareHome').onclick=()=>openShare(false);
document.getElementById('shareNative').onclick=()=>{if(selectedShare)nativeShare(selectedShare)};
document.getElementById('shareCopy').onclick=()=>{if(selectedShare)copyLink(selectedShare)};
document.getElementById('sharePreviewClose').onclick=()=>preview.close();
document.getElementById('installGuideShare').onclick=()=>nativeShare(dataFor(false));
document.getElementById('installClose').onclick=()=>dialog.close();
})()
