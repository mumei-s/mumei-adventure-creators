'use strict';
function makerShareUrl(href){
 const base='https://mumei-s.github.io/mumei-adventure-creators/halloween-exhibition/autumn-suki-exhibit/';
 const query=String(href).split('#')[0].split('?')[1]||'';
 return base+(query.split('&').includes('demo=1')?'?demo=1&v=39':'?v=39')+'#maker';
}
function mountMakerShare(button,status,copyFn){
 if(!button||!status)return;
 button.addEventListener('click',async()=>{
 if(typeof window.openWakamakoShare==='function'){window.openWakamakoShare(true);return}
 const url=makerShareUrl(location.href);
 status.textContent='';
 if(typeof navigator.share==='function'){
  try{await navigator.share({title:'黄金世代・参戦プロンプトメーカー',url});return}
  catch(e){if(e&&e.name==='AbortError')return}
 }
 try{await copyFn(url);status.textContent='共有リンクを用意しました。コピーして送ってください。'}
 catch(e){status.textContent='共有リンク：'+url}
 });
}
