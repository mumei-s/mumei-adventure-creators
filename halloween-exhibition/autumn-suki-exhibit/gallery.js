"use strict";
const $=s=>document.querySelector(s);
const grid=$("#grid"), search=$("#search"), more=$("#more"), status=$("#status"), random=$("#random"), screen=$("#screen"), theater=$("#theater"), swipe=$("#swipe"), featured=$("#featured"), featuredGrid=$("#featured-grid"), hostGrid=$("#host-grid");
const STEP=12, NORMALIZE=s=>s.normalize("NFKC").toLowerCase(), NOTE="https://note.com", CDN="https://assets.st-note.com/production/uploads/images/";
const viewAll=$("#view-all"), people=$("#all-people");
const seenKey="autumn-suki-2026:watched:v1", film=$("#film-track"), reduce=matchMedia("(prefers-reduced-motion: reduce)");
let namesOnly=false, watched=new Set(), byAuthor=new Map(), buttons=new Map();
function readSeen(raw){try{const a=JSON.parse(raw||"[]");return new Set(Array.isArray(a)?a.filter(s=>typeof s==="string"&&/^n[0-9a-f]+$/.test(s)):[]);}catch{return new Set();}}
function setSeen(keys){const all=keys.every(k=>watched.has(k));for(const k of keys)all?watched.delete(k):watched.add(k);try{localStorage.setItem(seenKey,JSON.stringify([...watched]));}catch{$("#seen-note").textContent="このブラウザは保存を許可していないため、「見たよ」はページを閉じると消えます。";}syncSeen();}
function paintSeen(btn){const {keys,title}=btn.seenInfo;const n=keys.filter(k=>watched.has(k)).length,all=n===keys.length;btn.textContent=keys.length>1?(all?"✓ 全件確認済":n?"見た "+n+"/"+keys.length:"全件見たよ"):(all?"✓ 見たよ":"見たよ");btn.setAttribute("aria-pressed",String(all));btn.setAttribute("aria-label",title+"："+(all?"見たよを外す":keys.length>1?"全記事を見たよにする":"見たよを付ける"));}
function updateSeenButton(btn,items,title){btn.seenInfo={keys:items.map(x=>x.key),title};paintSeen(btn);return btn;}
function seenButton(items,title){const b=el("button","seen-button");b.type="button";b.addEventListener("click",()=>setSeen(b.seenInfo.keys));return updateSeenButton(b,items,title);}
function syncSeen(){document.querySelectorAll(".seen-button").forEach(b=>{if(b.seenInfo)paintSeen(b)});}
try{watched=readSeen(localStorage.getItem(seenKey));}catch{}
window.addEventListener("storage",e=>{if(e.key===seenKey||e.key===null){watched=readSeen(e.newValue);syncSeen();}});
const markFilter=$("#mark-filter"), reviewMemo=$("#review-memo"), markStorage=$("#mark-storage");
const markKeys={favorite:"autumn-suki-2026:favorite:v1",candidate:"autumn-suki-2026:candidate:v1"};
const markState={favorite:readMark("favorite"),candidate:readMark("candidate")};
const markNames={favorite:"お気に入り",candidate:"審査候補"};
function readMark(kind){try{return readSeen(localStorage.getItem(markKeys[kind]))}catch{return new Set()}}
function markMode(){return markFilter.value==="candidate"&&!reviewMemo.checked?"all":markFilter.value}
function matchesMark(x,mode=markMode()){return mode==="all"||Boolean(markState[mode]?.has(x.key));}
function paintMark(b){const {x,kind}=b.markInfo,active=markState[kind].has(x.key),label=markNames[kind];
 b.textContent=kind==="favorite"?(active?"★":"☆"):(active?"✓ 審査候補":"審査候補");b.hidden=kind==="candidate"&&!reviewMemo.checked;
 b.setAttribute("aria-pressed",String(active));b.setAttribute("aria-label",x.title+"："+label);b.title=label;
}
function refreshMarks(){document.querySelectorAll(".article-mark").forEach(b=>paintMark(b));}
function toggleMark(kind,key){const set=markState[kind];set.has(key)?set.delete(key):set.add(key);
 try{localStorage.setItem(markKeys[kind],JSON.stringify([...set]));}catch{markStorage.hidden=false;markStorage.textContent="このブラウザではメモを一時表示します。ページを閉じると消えます。";}
 refreshMarks();
 if(markMode()===kind){const focus=document.activeElement;update();if(focus&&!focus.isConnected)markFilter.focus();}
}
function articleMarks(x){const row=el("div","article-marks");for(const kind of Object.keys(markKeys)){const b=el("button","article-mark mark-"+kind);b.type="button";b.markInfo={x,kind};paintMark(b);b.addEventListener("click",()=>toggleMark(kind,x.key));row.append(b);}return row;}
markFilter.addEventListener("change",()=>{limit=STEP;update();});
reviewMemo.addEventListener("change",()=>{const option=markFilter.querySelector('[value="candidate"]');option.hidden=option.disabled=!reviewMemo.checked;
 if(!reviewMemo.checked&&markFilter.value==="candidate"){markFilter.value="all";limit=STEP;update();}refreshMarks();
});
window.addEventListener("storage",e=>{const kinds=Object.keys(markKeys).filter(kind=>e.key===null||e.key===markKeys[kind]);if(!kinds.length)return;for(const kind of kinds)markState[kind]=readMark(kind);refreshMarks();if(markMode()!=="all")update();});
$("#screen-seen").addEventListener("click",e=>{if(e.currentTarget.seenInfo)setSeen(e.currentTarget.seenInfo.keys);});
function buildFilm(){
const people=new Set(), frames=[];
const list=[...pinned,...entries].filter(x=>{if(people.has(x.handle))return false;people.add(x.handle);return true;});
const frag=document.createDocumentFragment();
for(const x of list){
 const a=el("a","film-frame");a.href=x.url;a.setAttribute("aria-label",x.name+"の作品： "+x.title);
 a.append(el("span","film-fallback",x.name));frag.append(a);frames.push({a,cover:x.cover,queued:false});
}
film.append(frag);
let visible=typeof IntersectionObserver!=="function", frameID=0, loadID=0, manualTill=0, activePointers=new Set();
let mouseInput=false, keyboardInput=false, last=null, nextX=null;
const fineHover=matchMedia("(any-hover: hover) and (any-pointer: fine)");
const speeds={slow:36,normal:72,fast:130}, speedSelect=$("#film-speed");
const queue=[];
let inflight=0;
function drain(){
 while(inflight<5&&queue.length){
  const {a,cover}=queue.shift();
  const img=el("img");img.alt="";img.loading="eager";img.decoding="async";img.fetchPriority="low";img.referrerPolicy="no-referrer";img.hidden=true;
  const thumb=imageVariant(cover,filmThumbWidth(),82);
  let attempts=0;
  inflight++;
  function settle(ok){
   if(ok)img.hidden=false;else img.remove();
   inflight--;drain();
  }
  img.onload=()=>settle(true);
  img.onerror=()=>{
   if(++attempts===1){setTimeout(()=>{img.src=thumb+"&retry=1";},450);return;}
   if(attempts===2){img.src=cover;return;}
   settle(false);
  };
  a.append(img);img.src=thumb;
 }
}
function preload(){
 loadID=0;
 if(!visible||document.hidden||!frames.length||!film.clientWidth)return;
 const first=frames[0].a.offsetLeft, stride=(frames[1]?.a.offsetLeft??first+1)-first;
 if(stride<1)return;
 const left=Math.max(0,Math.floor((film.scrollLeft-first)/stride));
 const right=Math.min(frames.length-1,Math.ceil((film.scrollLeft+film.clientWidth-first)/stride));
 const ahead=Math.max(7,Math.ceil(1100/stride));
 // Prioritize the current screen, then preload forward and a little behind.
 function enqueue(i){const f=frames[i];if(!f?.cover||f.queued)return;f.queued=true;queue.push(f);}
 for(let i=left;i<=right+ahead;i++)enqueue(i);
 for(let i=left-1;i>=Math.max(0,left-3);i--)enqueue(i);
 // Large touch jumps must not wait behind previously queued, off-screen work.
 for(let i=queue.length-1;i>=0;i--){
  const x=queue[i], offset=x.a.offsetLeft;
  if(offset<film.scrollLeft-4*stride||offset>film.scrollLeft+film.clientWidth+(ahead+2)*stride){
   x.queued=false;queue.splice(i,1);
  }
 }
 queue.sort((a,b)=>Math.abs(a.a.offsetLeft-film.scrollLeft)-Math.abs(b.a.offsetLeft-film.scrollLeft));
 drain();
}
function requestLoad(){if(visible&&!document.hidden&&!loadID)loadID=requestAnimationFrame(preload);}
function wake(){
 if(visible&&!document.hidden&&!frameID)frameID=requestAnimationFrame(advance);
 requestLoad();
}
function reset(){last=null;nextX=null;manualTill=0;activePointers.clear();wake();}
function advance(now){
 frameID=0;
 if(!visible||document.hidden)return;
 const allowed=!document.querySelector("dialog[open]")&&!document.body.classList.contains("paused")&&
  !(mouseInput&&fineHover.matches&&film.matches(":hover"))&&!(keyboardInput&&film.contains(document.activeElement))&&
  activePointers.size===0&&now>=manualTill;
 if(!allowed){last=null;nextX=null;}
 else{
  const dt=last===null?0:Math.min(now-last,50);last=now;
  const end=Math.max(0,film.scrollWidth-film.clientWidth);
  if(end){
   if(nextX===null||Math.abs(nextX-film.scrollLeft)>2)nextX=Math.max(0,film.scrollLeft);
   nextX=Math.min(end,nextX+dt*(speeds[speedSelect.value]||speeds.normal)/1000);
   if(film.scrollLeft>=end-1&&nextX>=end)nextX=0;
   film.scrollLeft=Math.floor(nextX);
  }
 }
 frameID=requestAnimationFrame(advance);
}
if(typeof IntersectionObserver==="function")new IntersectionObserver(([e])=>{
 visible=e.isIntersecting;if(!visible){last=null;nextX=null;}else wake();
}).observe(film);
const hold=()=>{manualTill=performance.now()+3000;};
document.addEventListener("pointerdown",e=>{mouseInput=e.pointerType==="mouse";keyboardInput=false;},{capture:true,passive:true});
film.addEventListener("pointermove",e=>{if(e.pointerType==="mouse"&&e.buttons===0)mouseInput=true;},{passive:true});
film.addEventListener("pointerdown",e=>{activePointers.add(e.pointerId);hold();},{passive:true});
for(const event of ["pointerup","pointercancel"])window.addEventListener(event,e=>{if(activePointers.delete(e.pointerId))hold();},{passive:true});
document.addEventListener("keydown",()=>{keyboardInput=true;},{capture:true});
film.addEventListener("wheel",hold,{passive:true});
film.addEventListener("scroll",requestLoad,{passive:true});
if(typeof ResizeObserver==="function")new ResizeObserver(()=>{last=null;nextX=null;wake();}).observe(film);
else window.addEventListener("resize",()=>{last=null;nextX=null;wake();});
document.addEventListener("visibilitychange",reset);
window.addEventListener("pageshow",reset);
window.addEventListener("pagehide",()=>{mouseInput=false;activePointers.clear();});
for(const dialog of document.querySelectorAll("dialog"))dialog.addEventListener("close",reset);
wake();
}
let entries=[], pinned=[], shown=[], limit=STEP, picked="", room=[], pos=0, finger, previousFocus=null;
function el(tag,cls,value){const t=document.createElement(tag);if(cls)t.className=cls;if(value)t.textContent=value;return t}
function imageVariant(src,width,quality){return src+"?fit=bounds&width="+width+"&format=webp&quality="+quality;}
function filmThumbWidth(){
 const width=film.querySelector(".film-frame")?.clientWidth||192;
 return width*Math.min(window.devicePixelRatio||1,2)<=272?256:384;
}
function addImage(target,src,mode="lazy"){if(!src)return;const img=el("img");img.alt="";img.loading=mode;img.decoding="async";img.referrerPolicy="no-referrer";img.fetchPriority=mode==="lazy"?"low":"auto";
 if(mode==="lazy"){
  img.sizes="(max-width: 36rem) 45vw, (max-width: 56rem) 47vw, (max-width: 76rem) 31vw, 405px";
  img.srcset=[320,480,720,960].map(w=>imageVariant(src,w,87)+" "+w+"w").join(", ");
  img.addEventListener("error",()=>{img.removeAttribute("srcset");img.removeAttribute("sizes");img.addEventListener("error",()=>img.remove(),{once:true});img.src=src;},{once:true});
  img.src=imageVariant(src,480,87);
 }else{
  img.addEventListener("error",()=>img.remove(),{once:true});img.src=src;
 }
 target.append(img);
}
function card(x,special=false){const a=el("a","card"+(picked===x.url?" picked":""));a.href=x.url;a.dataset.handle=x.handle;
const media=el("div","media");media.setAttribute("aria-hidden","true");addImage(media,x.cover);
const copy=el("div","card-copy");if(special)copy.append(el("span","badge",x.role));if(x.published){const date=el("time","date",new Intl.DateTimeFormat("ja-JP",{timeZone:"Asia/Tokyo",dateStyle:"medium"}).format(new Date(x.published)));date.setAttribute("datetime",x.published);copy.append(date);}copy.append(el("p","creator",x.name),el(special?"h4":"h3",null,x.title),el("small",null,"noteで作品を見る"));a.append(media,copy);const tile=el("div","tile");const marks=articleMarks(x);marks.append(seenButton([x],x.title));tile.append(a,marks);return tile;}
function namesView(keys){const list=keys.length||markMode()!=="all"?shown:[...pinned,...shown];
const seen=new Set(), groups=[["主催",[]],["神7",[]],["参加者",[]]];
for(const x of list){if(seen.has(x.handle))continue;seen.add(x.handle);groups[x.role==="主催"?0:x.role==="神7"?1:2][1].push(x);}
const frag=document.createDocumentFragment();
for(const [title,items] of groups){if(!items.length)continue;const section=el("section","name-group"),heading=el("h3",null,title),ul=el("ul","names-grid");for(const x of items){const item=el("li"),a=el("a",null,x.name);a.href=x.url;item.append(a,seenButton(byAuthor.get(x.handle)||[x],x.name));ul.append(item);}section.append(heading,ul);frag.append(section);}
people.replaceChildren(frag);status.textContent=seen.size?seen.size+"人を名前で表示中":(markMode()==="all"?"見つかりませんでした。名前やタイトルの一部でお試しください。":"条件に合うメモ付きの作品はありません。");}
function update(reset=true){const keys=NORMALIZE(search.value).trim().split(/\s+/).filter(Boolean);
const scoped=keys.length>0||markMode()!=="all";
shown=(scoped?[...pinned,...entries.filter(x=>!x.role)]:entries.filter(x=>!x.role)).filter(x=>keys.every(k=>x.index.includes(k))&&matchesMark(x));
featured.hidden=namesOnly||scoped||!pinned.length;$("#participants-head").hidden=namesOnly||scoped;
grid.hidden=namesOnly;people.hidden=!namesOnly;
screen.disabled=random.disabled=!(shown.length||!scoped&&pinned.length);
if(namesOnly){more.hidden=true;namesView(keys);return;}
if(reset)grid.replaceChildren();const batch=document.createDocumentFragment();for(const x of shown.slice(grid.children.length,limit))batch.append(card(x));grid.append(batch);
status.textContent=shown.length?(scoped?shown.length+"件。":"作品一覧 ") + Math.min(limit,shown.length)+"件を表示中":(markMode()==="all"?"見つかりませんでした。名前やタイトルの一部でお試しください。":"条件に合うメモ付きの作品はありません。");more.hidden=shown.length<=limit;}
function currentPool(){return NORMALIZE(search.value).trim()||markMode()!=="all"?shown:[...pinned,...shown];}
function openScreen(pool,index){if(!pool.length)return;room=pool;pos=index;previousFocus=document.activeElement;renderFrame(0);theater.showModal();document.body.classList.add("in-theater");}
function renderFrame(direction){const x=room[pos];const media=$("#screen-media");media.replaceChildren();addImage(media,x.cover,"eager");$("#screen-name").textContent=x.name;$("#screen-title").textContent=x.title;$("#position").textContent=(pos+1)+" / "+room.length;$("#watch").href=x.url;updateSeenButton($("#screen-seen"),[x],x.title);const marks=articleMarks(x);$("#screen-marks").replaceChildren(...marks.children);
swipe.classList.remove("screen-forward","screen-back");if(direction){requestAnimationFrame(()=>{if(theater.open)swipe.classList.add(direction>0?"screen-forward":"screen-back")});}
$("#prev").disabled=pos===0;$("#next").disabled=pos===room.length-1;}
function step(d){const i=pos+d;if(i<0||i>=room.length)return;pos=i;renderFrame(d);}
function swipeDirection(dx,dy){return Math.abs(dx)>=48&&Math.abs(dx)>=Math.abs(dy)*1.35?(dx<0?1:-1):0}
swipe.addEventListener("pointerdown",e=>{if(e.isPrimary&&e.pointerType!=="mouse")finger={id:e.pointerId,x:e.clientX,y:e.clientY}});
swipe.addEventListener("pointerup",e=>{if(!finger||finger.id!==e.pointerId)return;const d=swipeDirection(e.clientX-finger.x,e.clientY-finger.y);finger=null;if(d)step(d)});
swipe.addEventListener("pointercancel",()=>{finger=null});
theater.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();step(e.key==="ArrowRight"?1:-1)}});
theater.addEventListener("close",()=>{document.body.classList.remove("in-theater");previousFocus?.focus();finger=null;});
$("#close").addEventListener("click",()=>theater.close());$("#prev").addEventListener("click",()=>step(-1));$("#next").addEventListener("click",()=>step(1));
screen.addEventListener("click",()=>openScreen(currentPool(),0));
viewAll.addEventListener("click",()=>{namesOnly=!namesOnly;viewAll.setAttribute("aria-pressed",String(namesOnly));viewAll.textContent=namesOnly?"カードに戻す":"全員一覧";update();});
search.addEventListener("input",()=>{limit=STEP;picked="";update();});
more.addEventListener("click",()=>{const old=grid.children.length;limit+=STEP;update(false);grid.children[old]?.querySelector("a")?.focus();});
random.addEventListener("click",()=>{const pool=currentPool();const rest=pool.filter(x=>x.url!==picked);const options=rest.length?rest:pool;if(!options.length)return;const x=options[Math.floor(Math.random()*options.length)];picked=x.url;openScreen(pool,pool.indexOf(x));});
function start(){try{const data=JSON.parse($("#exhibit-data").textContent);const accounts=new Set();
entries=data.rows.filter(e=>Array.isArray(e)&&/^[\w.-]+$/.test(e[0])&&/^n[0-9a-f]+$/.test(e[1])&&!accounts.has(e[0])&&accounts.add(e[0])).map(([handle,key,name,title,cover])=>({handle,key,url:NOTE+"/"+handle+"/n/"+key,name,title,cover:/^\d+\/[\w.-]+\.(png|webp|jpe?g|gif)$/i.test(cover||"")?CDN+cover:"",index:NORMALIZE([name,handle,title].join(" "))}));
if(!entries.length)throw Error("empty");const mapRow=([handle,key,name,title,cover,published])=>({handle,key,url:NOTE+"/"+handle+"/n/"+key,name,title,cover:/^\d+\/[\w.-]+\.(png|webp|jpe?g|gif)$/i.test(cover||"")?CDN+cover:"",published,index:NORMALIZE([name,handle,title].join(" "))});
const hosts=data.host.map(mapRow).map(x=>({...x,role:"主催"}));entries=entries.filter(x=>x.handle!=="ai_naoyuki");
const byHandle=new Map(entries.map(x=>[x.handle,x]));const judges=data.pin.filter(([h])=>h!=="ai_naoyuki").map(([handle,role])=>byHandle.has(handle)?Object.assign(byHandle.get(handle),{role}):null).filter(Boolean);
pinned=[...hosts,...judges];entries=[...hosts,...entries];for(const x of entries){if(!byAuthor.has(x.handle))byAuthor.set(x.handle,[]);byAuthor.get(x.handle).push(x);}buildFilm();for(const x of hosts)hostGrid.append(card(x,true));for(const x of judges)featuredGrid.append(card(x,true));
$("#stats").textContent=new Set(entries.map(x=>x.handle)).size+"人・"+entries.length+"記事掲載";$("#snapshot").textContent="マガジン取得日（日本時間）："+new Intl.DateTimeFormat("ja-JP",{timeZone:"Asia/Tokyo",dateStyle:"medium"}).format(new Date(data.updated));$(".controls").hidden=false;$("#marks-toolbar").hidden=false;reviewMemo.checked=false;markFilter.value="all";update();
}catch{status.classList.add("error");const link=el("a",null,"企画マガジンで作品を見る");link.href=NOTE+"/ai_naoyuki/m/ma1a87b1b24ca";status.replaceChildren("一覧を読み込めませんでした。",link);}}
function rollHost(direction){const width=hostGrid.querySelector(".card")?.getBoundingClientRect().width||200;hostGrid.scrollBy({left:direction*(width+16),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});}
$("#host-prev").addEventListener("click",()=>rollHost(-1));$("#host-next").addEventListener("click",()=>rollHost(1));
const motion=$("#motion");
const speedKey="autumn-suki-2026:film-speed:v1";
function pref(key){try{return localStorage.getItem(key);}catch{return null;}}
function storePref(key,value){try{localStorage.setItem(key,value);}catch{}}
const speed=$("#film-speed");const savedSpeed=pref(speedKey);if(["slow","normal","fast"].includes(savedSpeed))speed.value=savedSpeed;
speed.addEventListener("change",()=>storePref(speedKey,speed.value));
function setMotion(paused){document.body.classList.toggle("paused",paused);motion.setAttribute("aria-pressed",String(paused));motion.textContent=paused?"再生":"停止";motion.setAttribute("aria-label",paused?"フィルムを再生":"フィルムを停止");}
setMotion(reduce.matches);
motion.addEventListener("click",()=>setMotion(!document.body.classList.contains("paused")));
reduce.addEventListener?.("change",e=>setMotion(e.matches));
start();

const installApp=$("#install-app"), installHelp=$("#install-help");
let installPrompt=null;
const installed=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
installApp.hidden=installed();
window.addEventListener("beforeinstallprompt",event=>{event.preventDefault();installPrompt=event;installApp.hidden=false;});
window.addEventListener("appinstalled",()=>{installPrompt=null;installApp.hidden=true;});
$("#install-close").addEventListener("click",()=>installHelp.close());
installApp.addEventListener("click",async()=>{
 if(installPrompt){const p=installPrompt;installPrompt=null;try{await p.prompt();const choice=await p.userChoice;if(choice?.outcome==="accepted")installApp.hidden=true;return;}catch{}}
 $("#install-note").textContent="端末やブラウザによって、追加する場所が違います。";
 installHelp.showModal();
});
if("serviceWorker" in navigator&&window.isSecureContext&&/\.github\.io$/.test(location.hostname))window.addEventListener("load",()=>{navigator.serviceWorker.register("./sw.js",{scope:"./"}).catch(()=>{});},{once:true});
