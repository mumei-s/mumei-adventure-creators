'use strict';
(()=>{
const isDemo=new URLSearchParams(location.search).get('demo')==='1';
const manifest=document.getElementById('siteManifest');if(manifest&&isDemo)manifest.href='./manifest-demo.webmanifest?v=49';
const ua=navigator.userAgent||'',android=/Android/i.test(ua),ios=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),edge=/EdgA|EdgiOS|Edg\//i.test(ua);
let pending=window.wakamakoInstallEvent||null;
const button=document.getElementById('installHome'),dialog=document.getElementById('installGuide'),message=document.getElementById('installGuideText'),guideTitle=document.getElementById('installTitle'),retry=document.getElementById('installGuideRetry'),guideShare=document.getElementById('installGuideShare'),chrome=document.getElementById('installGuideChrome');
if(!button||!dialog||!message)return;
const installed=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function label(){const icon=button.querySelector('img');button.replaceChildren(...(icon?[icon]:[]),document.createTextNode(installed()?'追加済み':ios?'ホーム画面に追加':'インストール'))}
function refresh(){label();if(dialog.open){retry.hidden=installed()||!pending;guideShare.hidden=!ios;chrome.hidden=installed()||!android||!edge||!!pending;}}
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();pending=event;refresh()});
window.addEventListener('appinstalled',()=>{pending=null;window.wakamakoInstallEvent=null;const icon=button.querySelector('img');button.replaceChildren(...(icon?[icon]:[]),document.createTextNode('インストール済み'));if(dialog.open)dialog.close()});
if('serviceWorker' in navigator)navigator.serviceWorker.register('./install-worker.js?v=48',{scope:'./',updateViaCache:'none'}).then(reg=>reg.update()).catch(()=>{});
function guide(){guideTitle.textContent=ios?'ホーム画面に追加':'インストール';if(installed())message.textContent='すでにホーム画面から開いています。';
else if(ios)message.textContent='Safariの共有ボタンから「ホーム画面に追加」→「追加」を選んでください。';
else if(android&&edge)message.textContent='Edge右下のメニュー（≡）から「アプリをインストール」または「電話に追加」を選んでください。Edgeでインストール項目が表示されない場合はChromeをお試しください。';
else if(android)message.textContent='Chrome右上のメニュー（︙）から「アプリをインストール」を選んでください。ブラウザによっては「ホーム画面に追加」からインストールを選びます。';
else message.textContent='ブラウザのアドレスバーまたはメニューから「アプリをインストール」を選んでください。';
if(isDemo&&!installed())message.textContent+='\n見本ページのままインストールできます。';
if(!dialog.open)dialog.showModal();refresh()}
async function install(){if(installed()){guide();return}const event=pending||window.wakamakoInstallEvent;if(!event){guide();return}pending=null;window.wakamakoInstallEvent=null;try{if(dialog.open)dialog.close();await event.prompt();const choice=await event.userChoice;if(choice?.outcome!=='accepted')label()}catch{guide()}}
button.addEventListener('click',install);retry.onclick=install;
chrome.onclick=()=>{const u=new URL(location.href);const intent='intent://'+u.host+u.pathname+u.search+u.hash+'#Intent;scheme=https;package=com.android.chrome;end';location.href=intent};
label();
const preview=document.getElementById('sharePreview'), title=document.getElementById('sharePreviewTitle'), shareUrlText=document.getElementById('sharePreviewUrl'), shareStatus=document.getElementById('sharePreviewStatus');
let selectedShare=null;
function shareLink(maker=false){const u=new URL('https://mumei-s.github.io/mumei-adventure-creators/halloween-exhibition/autumn-suki-exhibit/');if(isDemo)u.searchParams.set('demo','1');u.searchParams.set('v','49');if(maker)u.hash='maker';return u.href}
function dataFor(maker=false){return {title:maker?'黄金世代・参戦プロンプトメーカー':'わかまこ企画HP｜黄金世代（仮）',url:shareLink(maker)}}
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
