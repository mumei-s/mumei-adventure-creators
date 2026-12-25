// Shared in-page studio. Keep artwork, edits and exports in the browser.
(()=>{
  'use strict';
  const root=new URL('./',document.currentScript.src),trip=window.AtelierJourney;
  const art=()=>import(new URL('journey/figure.js?v=1',root));
  let modal;
  function present(mode,scene={}){
    if(modal?.open)return;
    const box=document.createElement('dialog');
    box.id='atelier-maker';
    box.setAttribute('aria-label',mode==='avatar'?'アバター工房':'この場所でつくる');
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
      if(['#avatar','#create'].includes(location.hash))history.replaceState(history.state,'',location.pathname+location.search);
      alert(false);
    },{once:true});
    box.addEventListener('click',e=>{if(e.target===box)box.close()});
    document.body.append(box);modal=box;box.showModal();alert(true);
    const link=document.createElement('link');link.rel='stylesheet';
    link.href=new URL('journey/workbench.css?v=1',root);
    const style=new Promise((resolve,reject)=>{link.onload=resolve;link.onerror=reject});
    shadow.append(link);
    Promise.all([import(new URL('journey/workbench.js?v=1',root)),style]).then(([app])=>{
      if(!box.open)return;
      const sheet=document.createElement('div');wait.replaceWith(sheet);
      app.create({sheet,box,root,scene,mode,signal:abort.signal});
    }).catch(error=>{
      console.warn('Atelier',error);
      wait.textContent='工房を開けませんでした。閉じてから通信を確認してください　×';
      shadow.replaceChildren(wait);
    });
  }
  function walker(image){
    const visitor=image.src===new URL('tower/assets/resident.webp',root).href;
    if(!visitor&&(!image.src.startsWith('data:image/')||!trip?.profile().design||image.src!==trip.profile().avatar))return null;
    const canvas=document.createElement('canvas');
    canvas.className=image.className.replace('visitor-art','').replace('sprite-atlas-source','').trim();
    canvas.width=192;canvas.height=270;
    canvas.setAttribute('role','img');canvas.setAttribute('aria-label',image.alt||'アバター');
    canvas.setAttribute('data-figure','');
    image.style.visibility='hidden';image.after(canvas);
    let last=[0,false],pose,prev='',row=0,flip=false;
    const reduced=matchMedia('(prefers-reduced-motion:reduce)');
    function update(distance,walking,dx,dy){
      last=[distance,walking,dx,dy];
      if(!pose)return;
      if(dx||dy){
        const dir=(Math.round(Math.atan2(dx||0,dy||0)*4/Math.PI)+8)%8;
        row=[0,0,1,2,3,2,1,0][dir];flip=dir>0&&dir<4;
      }
      const t=performance.now(),motion=walking&&!reduced.matches;
      const phase=motion?Math.round(distance*6)*Math.PI/12:reduced.matches?0:Math.floor(t/80)*.17;
      const blink=!motion&&!reduced.matches&&t%3950<125;
      const key=[phase,row,flip,blink,motion].join();
      if(key===prev)return;
      prev=key;pose({phase,row,flip,blink,walk:motion});
    }
    const ready=art().then(({draw,recipe,example})=>{
      const design=visitor?example:recipe(trip.profile().design);
      pose=options=>draw(canvas,design,options);
      image.hidden=true;update(...last);return true;
    }).catch(()=>{canvas.remove();image.style.visibility='';image.hidden=false;return false;});
    return Object.assign(update,{ready});
  }
  window.AtelierCreate=Object.freeze({open:scene=>present('create',scene),avatar:()=>present('avatar'),walker});
  function launchHash(){
    if(location.hash==='#avatar')present('avatar');
    else if(location.hash==='#create')present('create');
  }
  addEventListener('hashchange',launchHash);
  if(document.readyState==='loading')addEventListener('DOMContentLoaded',launchHash);else launchHash();
})();
