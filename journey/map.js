const find=selector=>document.querySelector(selector);
const atlas=find('#atlas'), wide=find('#wide'), viewport=find('#viewport');
const page=find('#city'), sky=find('.sky');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let zoom=1,revealTimer,settleTimer;
function resetGate(){
  clearTimeout(revealTimer);
  clearTimeout(settleTimer);
  sky.classList.remove('unlocked','entering');
}
function magnify(factor){
  const scale=Math.max(1,Math.min(3,zoom*factor)),oldWidth=viewport.scrollWidth;
  const centerX=(viewport.scrollLeft+viewport.clientWidth/2)/oldWidth;
  const centerY=(viewport.scrollTop+viewport.clientHeight/2)/viewport.scrollHeight;
  zoom=scale;
  atlas.style.width=(zoom*100)+'%';
  viewport.scrollLeft=centerX*viewport.scrollWidth-viewport.clientWidth/2;
  viewport.scrollTop=centerY*viewport.scrollHeight-viewport.clientHeight/2;
  find('#smaller').disabled=zoom<=1.001;
  find('#larger').disabled=zoom>=2.999;
}
function restore(){
  if (wide.open) wide.close();
  document.body.classList.remove('noPins');
  const button=find('#wide .pinToggle');
  button.setAttribute('aria-pressed','true');
  button.textContent='地名を隠す';
  page.querySelector('.mapQuick').before(atlas);
  atlas.style.removeProperty('width');
  zoom=1;
}
export function city(){
  if (wide.open) restore();
  if (sky.classList.contains('entering'))return;
  window.history.replaceState(null,'','#city');
  sky.classList.add('entering','unlocked');
  const reveal=()=>{
    find('#mapTitle').focus({preventScroll:true});
    page.scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
    settleTimer=setTimeout(()=>sky.classList.remove('entering'),reduced.matches?0:750);
  };
  revealTimer=setTimeout(reveal,reduced.matches?0:1150);
}
export function bindMap(){
  addEventListener('pagehide',resetGate);
  window.addEventListener('atelier:closeGate',resetGate);
  for(let i=0;i<39;i++){
    const dot=document.createElement('i');
    dot.style.cssText='left:'+(5+Math.random()*90)+'%;top:'+(6+Math.random()*85)+'%;animation-delay:-'+Math.random()*4+'s';
    atlas.querySelector('.shimmer').append(dot);
  }
  for(const button of document.querySelectorAll('.pinToggle'))button.onclick=()=>{
    const hide=document.body.classList.toggle('noPins');
    for(const toggle of document.querySelectorAll('.pinToggle')){
      toggle.setAttribute('aria-pressed',String(!hide));
      toggle.textContent=hide?'地名を表示':'地名を隠す';
    }
  };
  for(const button of document.querySelectorAll('[data-map]'))button.onclick=city;
  const all=find('#allPlaces');
  all.onclick=()=>{
    const short=atlas.classList.toggle('essentials');
    all.textContent=short?'全8か所':'3か所に絞る';
    all.setAttribute('aria-expanded',String(!short));
  };
  find('#expandMap').onclick=()=>{
    viewport.append(atlas);wide.showModal();magnify(innerWidth<700?2:1.32);
    viewport.scrollTo((viewport.scrollWidth-viewport.clientWidth)/2,(viewport.scrollHeight-viewport.clientHeight)/2);
  };
  wide.addEventListener('cancel',event=>{event.preventDefault();restore();});
  atlas.querySelector('.mainPin').addEventListener('click',restore);
  find('#mapClose').onclick=restore;
  find('#smaller').onclick=()=>magnify(1/1.4);
  find('#larger').onclick=()=>magnify(1.4);
}
