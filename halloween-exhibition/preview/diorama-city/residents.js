import { avatarImageUrl } from '../../../tower/avatar-travel.js?v=20261225-guest';
import { residentWalkers } from '../../../tower/resident-walkers.js?v=20261119-scene';
import { residentCollab, talkToResident } from '../../../tower/resident-talk.js?v=20261226-collab';
import { publicView } from '../../../tower/public-directory.js?v=20261119-review';
import { exteriorHeight } from './camera.js?v=studio1';

export function streetResidents(layer,menu,{refreshButton,sceneInfo,closeMap,cue}){
  const select=menu.querySelector('select'),talk=menu.querySelector('button');
  let area,venue=false,rooms=[],page=0,rotation=0,paintTime=0,signature='';
  let requested=false,pending=false,invited=false;
  let directory=[],exclude='',borrowed='';
  const groupSize=5;
  let viewer=[-100,-100];
  function pathFor(i){
    const lanes=area.lanes;
    const [from,to]=lanes[(i*Math.floor(lanes.length/groupSize)+page+2)%lanes.length];
    return [area.points[from],area.points[to]];
  }
  const actors=residentWalkers(layer,pathFor,(node,x,y)=>{
    node.classList.toggle('passing',Math.abs(viewer[0]-x)<31&&Math.abs(viewer[1]-y)<42);
    const h=exteriorHeight(y);node.style.left=x+'px';node.style.top=y+'px';
    node.style.height=h+'px';node.style.width=h*.85+'px';node.style.zIndex=String(Math.round(y));
  });
  function paint(){
    layer.hidden=venue;menu.hidden=(venue&&!invited)||!rooms.length;
    if(venue||!area){actors.set([]);return;}
    const n=Math.max(1,Math.ceil(rooms.length/groupSize));page=page%n;
    // Keep the host in the public directory and conversation menu while a
    // visitor is wearing the same artwork. Draw only one copy on the street.
    const shown=rooms.slice(page*groupSize,(page+1)*groupSize);
    actors.set(borrowed?shown.filter(r=>avatarImageUrl(r.id,r.avatarVersion)!==borrowed):shown);
  }
  function updateTalk(){
    const person=rooms.find(room=>room.id===select.value);
    talk.textContent=person&&residentCollab(person,{})?'話す・コラボ絵':'話しかける';
  }
  function updateRoster(){
    const list=directory.filter(r=>r.id!==exclude);
    const sig=JSON.stringify([borrowed,list]);if(signature===sig)return;
    signature=sig;rooms=list;const old=select.value;
    select.replaceChildren(...rooms.map(r=>new Option(r.avatarName||(r.noteId==='ss_yr'?'無名S note':r.name)||r.noteId,r.id)));
    if(rooms.some(r=>r.id===old))select.value=old;
    updateTalk();
    paint();
  }
  // The directory is a static snapshot. Changing scenery, returning from note
  // or leaving the tab open must not start a new download.
  async function refresh(){
    if(pending)return;
    requested=pending=refreshButton.disabled=true;
    try{
      const data=await publicView('list');
      directory=data.rooms;updateRoster();
      return true;
    }catch{return false;} // Keep the last good list.
    finally{pending=refreshButton.disabled=false;}
  }
  refreshButton.addEventListener('click',async()=>{
    if(pending)return;
    closeMap();
    invited=venue;
    const ok=(venue&&rooms.length) || await refresh();
    if(!ok)cue('住人を読み込めませんでした。行き先・案内からもう一度お試しください。');
    else if(!rooms.length)cue('今は話せる住人がいません。');
    else{
      paint();
      select.focus({preventScroll:true});
      cue('名前を選んで住人に話しかけてみよう。');
    }
  });
  function greet(id){
    const room=rooms.find(r=>r.id===id);if(!room)return;
    const home=new URL('../../../tower/',import.meta.url);home.searchParams.set('room',id);
    select.value=id;
    updateTalk();
    closeMap();
    talkToResident(room,{roomUrl:home.href,...sceneInfo()});
  }
  layer.addEventListener('click',e=>{const node=e.target.closest('[data-resident]');if(node){e.stopPropagation();greet(node.dataset.resident);}});
  select.addEventListener('change',()=>{page=Math.floor(rooms.findIndex(r=>r.id===select.value)/groupSize);rotation=0;updateTalk();paint();});
  talk.addEventListener('click',()=>greet(select.value));
  return {
    readers(){return rooms;},
    setPlayer(actor){exclude=actor.id||'';borrowed=actor.visitor?actor.source:'';updateRoster();},
    scene(next,indoors){
      area=next;venue=indoors;invited=false;page=0;rotation=0;
      refreshButton.textContent=venue?'ここで住人とコラボ':'住人を更新';
      paint();
      if(!indoors&&!requested)void refresh();
    },
    tick(player,seconds,mayMove){if(!venue&&rooms.length){
      viewer=player;
      if(mayMove)rotation+=seconds;
      paintTime+=seconds;
      if(rotation>=24&&rooms.length>groupSize){rotation=0;page++;paint();}
      if(paintTime>=.075){actors.tick(paintTime,mayMove);paintTime=0;}
    }},
  };
}
