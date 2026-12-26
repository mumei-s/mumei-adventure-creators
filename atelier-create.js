// Shared in-page studio. Keep artwork, edits and exports in the browser.
(()=>{
  'use strict';
  const root=new URL('./',document.currentScript.src);
  const promptURL=new URL('tower/#prompt-play',root);
  let modal;
  function present(scene={},collab=false){
    if(modal?.open)return;
    const box=document.createElement('dialog');
    box.id='atelier-maker';
    box.setAttribute('aria-label',collab?'コラボ絵をつくる':'この場所でつくる');
    const host=document.createElement('div');
    box.append(host);
    const shadow=host.attachShadow({mode:'open'});
    const skin=document.createElement('link');
    skin.rel='stylesheet';skin.href=new URL('journey/studio-shell.css?v=1',root);
    document.head.append(skin);
    const wait=document.createElement('button');
    wait.textContent='工房を開いています…　×';
    Object.assign(wait.style,{width:'100%',padding:'26px',background:'none',color:'inherit',border:'0'});
    wait.onclick=()=>box.close();shadow.append(wait);
    const alert=open=>window.dispatchEvent(new CustomEvent('atelier:maker',{detail:{open}}));
    const onLeave=()=>{if(box.open)box.close()};
    const abort=new AbortController();
    addEventListener('pagehide',onLeave,{signal:abort.signal});
    box.addEventListener('close',()=>{
      abort.abort();box.remove();skin.remove();if(modal===box)modal=null;
      if(location.hash==='#create')history.replaceState(history.state,'',location.pathname+location.search);
      alert(false);
    },{once:true});
    box.addEventListener('click',e=>{if(e.target===box)box.close()});
    document.body.append(box);modal=box;box.showModal();alert(true);
    const link=document.createElement('link');link.rel='stylesheet';
    link.href=new URL('journey/workbench.css?v=3',root);
    const style=new Promise((resolve,reject)=>{link.onload=resolve;link.onerror=reject});
    shadow.append(link);
    Promise.all([import(new URL('journey/workbench.js?v=3',root)),style]).then(([app])=>{
      if(!box.open)return;
      const sheet=document.createElement('div');wait.replaceWith(sheet);
      return app.create({collab,sheet,box,root,scene,signal:abort.signal});
    }).catch(error=>{
      console.warn('Atelier',error);
      wait.textContent='工房を開けませんでした。閉じてから通信を確認してください　×';
      shadow.replaceChildren(wait);
    });
  }
  window.AtelierCreate=Object.freeze({open:scene=>present(scene),collab:scene=>present(scene,true),avatar:()=>location.assign(promptURL.href)});
  function launchHash(){
    if(location.hash==='#avatar')location.replace(promptURL.href);
    else if(location.hash==='#create')present();
  }
  addEventListener('hashchange',launchHash);
  if(document.readyState==='loading')addEventListener('DOMContentLoaded',launchHash);else launchHash();
})();
