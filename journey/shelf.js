// Only load the selected public room. Share in-flight reads with the home page
// and never store account keys or non-public API responses.
const pending=new Map();
const root=new URL('../tower/published/rooms/',import.meta.url);
export function shelfFor(person) {
  const room=person.room;
  if(!/^[a-f0-9-]{36}$/.test(room))return Promise.reject(new Error('部屋が見つかりません。'));
  const key=room+'/'+person.id;
  if(!pending.has(key)){
    if(pending.size>=12)pending.delete(pending.keys().next().value);
    const read=fetch(new URL(room+'.json',root),{credentials:'omit',signal:AbortSignal.timeout(8000)})
      .then(r=>{if(!r.ok)throw new Error('本棚を読み込めませんでした。');return r.json()})
      .then(data=>{
        if(data.id!==room||data.noteId!==person.id)throw new Error('住人と本棚が一致しません。');
        return data;
      }).catch(e=>{pending.delete(key);throw e});
    pending.set(key,read);
  }
  return pending.get(key);
}
