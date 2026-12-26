/** Current exhibition records supply identity and work links; homes add only scenery. */
function officialProfile(value,id){try{const url=new URL(value);return url.protocol==='https:'&&url.hostname==='note.com'&&!url.port&&!url.username&&!url.password&&url.pathname.replace(/\/$/,'')===`/${id}`?url.href:null;}catch{return null;}}
function articleURL(value){try{const url=new URL(value);return url.protocol==='https:'&&url.hostname==='note.com'&&!url.port&&!url.username&&!url.password&&/^\/[^/]+\/n\/[a-z0-9]+\/?$/.test(url.pathname)?url.href:null;}catch{return null;}}
export function creatorHomeProfile(archive,creatorId,year){
 const creator=archive?.creators?.find(person=>person.id===creatorId);if(!creator)return null;
 const edition=archive.years?.find(item=>item.year===year)||archive.years?.reduce((latest,item)=>!latest||item.year>latest.year?item:latest,null);
 const works=[],seen=new Set();for(const entry of edition?.entries||[]){
  if(entry.creatorId!==creatorId||entry.visible===false||entry.submissionStatus==='pending')continue;
  for(const item of [...(entry.works||[]),...(entry.links||[])]){const url=articleURL(item.url);if(item.visible===false||!url||seen.has(url))continue;seen.add(url);works.push({title:item.title||entry.title||'参加作品',url,description:item.description||entry.message||'',image:item.image||entry.image||null,imageAlt:item.imageAlt||entry.imageAlt||entry.title||'',introduction:entry.role==='host'||entry.submissionStatus==='introduction'});}
 }
 return {id:creator.id,name:creator.name,avatar:creator.avatar||null,profileURL:officialProfile(creator.profileURL,creatorId),works,pending:!works.some(work=>!work.introduction)};
}

/** Only a reviewed character linked to this exact exhibited work can be a co-star.
 * Profile guests, introductions, and non-interactive extras have no matching cast. */
export function articleCast(roster,person,work,characterId=''){
 if(!roster||!person||person.pending||!work||work.introduction||
    !person.works.some(w=>!w.introduction&&w.url===work.url)||
    !articleURL(work.url)?.startsWith('https://note.com/'+person.id+'/n/'))return [];
 const result=[];
 for(const actor of [roster.hero,...roster.npcs]){
  if(!actor?.ready||!actor.identityReviewed||actor.interactive===false||
     actor.creatorId!==person.id||actor.articleURL!==work.url||
     (characterId&&actor.id!==characterId))continue;
  const {src,sha256,layout}=actor.asset;
  if(!/^assets\/creator-npcs\/[a-z0-9-]+\.webp$/.test(src)||!sha256||
     layout?.columns!==4||layout.rows!==4)continue;
  result.push({
   id:person.id,name:person.name,season:'halloween',characterName:actor.label,
   atlas:true,avatar:'halloween-exhibition/preview/maze/'+src+'?v='+sha256.slice(0,12),
   articles:[{title:work.title,url:work.url,description:work.description||''}]
  });
 }
 return result;
}
