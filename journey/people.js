// A room is the only source of residency. Exhibition submissions and
// avatars must never be promoted, even when the account IDs coincide.
export const roster=[];
export const room=id=>'tower/?room='+encodeURIComponent(id);
export const roomNumber=(slot,perFloor=12)=>(Math.floor((slot-1)/perFloor)+1)*100+(slot-1)%perFloor+1;
export async function completeRoster() {
  const request=await fetch('tower/published/list.json',{credentials:'omit',cache:'no-cache',signal:AbortSignal.timeout(7000)});
  if(!request.ok)throw new Error('directory unavailable');
  const building=await request.json();
  if(!Array.isArray(building.rooms))throw new Error('directory unavailable');
  const residents=new Map();
  for(const entry of building.rooms){
    if(!/^[a-z0-9_]{1,32}$/.test(entry.noteId)||!/^[a-f0-9-]{36}$/.test(entry.id)||!Number.isInteger(entry.slot)||entry.slot<1)continue;
    const name=entry.noteId==='ss_yr'?'無名S note':entry.avatarName||entry.name||entry.noteId;
    const person={id:entry.noteId,name,room:entry.id,number:roomNumber(entry.slot,building.perFloor),title:entry.title||''};
    if(entry.avatarMode==='custom' && entry.avatarVersion && /^\d+$/.test(entry.avatarVersion)){
      person.avatar='tower/published/media/'+entry.id+'/avatar-'+entry.avatarVersion+'.img';
      person.atlas=Boolean(entry.world?.atlas);
    }
    residents.set(person.id,person);
  }
  roster.splice(0,roster.length,...residents.values());
}
