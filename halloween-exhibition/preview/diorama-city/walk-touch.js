// Drag anywhere on the street, independent of the handedness of the fixed pad.
// Only one primary pointer owns the floating stick. Native UI gets first pick.
export function bindStreetTouch(view,{blocked,go,change,closeMenu}) {
  const pad=document.createElement('div');
  pad.className='street-stick';pad.hidden=true;
  pad.setAttribute('aria-hidden','true');
  view.append(pad);
  let origin;
  function reset(){
    if(!origin)return;
    const current=origin;origin=null;
    if(current.drag)change(null);
    if(view.hasPointerCapture(current.id))view.releasePointerCapture(current.id);
    pad.hidden=true;
  }
  view.addEventListener('pointerdown',event=>{
    if(!event.isPrimary||event.button!==0||event.target.closest('button,summary,details,a,input,select,[data-resident]'))return;
    if(closeMenu()||blocked()||origin)return;
    view.focus({preventScroll:true});
    origin={x:event.clientX,y:event.clientY,id:event.pointerId,drag:false};
    try{view.setPointerCapture(origin.id);}catch{reset();}
  });
  view.addEventListener('pointermove',event=>{
    if(origin?.id!==event.pointerId)return;
    if(blocked()){reset();return;}
    const x=event.clientX,y=event.clientY,dx=x-origin.x,dy=y-origin.y,len=Math.hypot(dx,dy);
    if(!origin.drag&&len<10)return;
    origin.drag=true;
    const r=Math.min(1,34/(len||1)),rect=view.getBoundingClientRect();
    origin.x=x-dx*r;origin.y=y-dy*r;
    pad.hidden=false;
    pad.style.left=(origin.x-rect.left)+'px';
    pad.style.top=(origin.y-rect.top)+'px';
    pad.style.setProperty('--drag-x',dx*r+'px');
    pad.style.setProperty('--drag-y',dy*r+'px');
    change(len<6?null:[dx/len,dy/len],Math.min(1,.32+len/48));
  });
  view.addEventListener('pointerup',event=>{
    if(origin?.id!==event.pointerId)return;
    const tap=!origin.drag&&!blocked();
    reset();
    if(tap)go(event.clientX,event.clientY);
  });
  for(const type of ['pointercancel','lostpointercapture'])view.addEventListener(type,e=>{
    if(e.pointerId===origin?.id)reset();
  });
  for(const type of ['blur','pagehide','orientationchange'])window.addEventListener(type,reset);
  document.addEventListener('visibilitychange',reset);
  document.addEventListener('atelier:menu-open',reset);
  document.addEventListener('focusin',e=>{if(e.target!==view)reset();});
  return {reset};
}
