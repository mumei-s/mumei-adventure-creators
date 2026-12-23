// Public article links only. KOC and the seasonal exhibition do not enroll residents.
const guide='https://mumei-s.github.io/koc2026-gallery/';
const articles=[
  ['goldBooks','黄金世代の広場','2026年下半期',
    ['わかモン','黄金世代の旗、立てます！','wakamon_manga','nfc674e88b20f'],
    ['こあく まこ','勝手に黄金世代を名乗ります！','koakumako','n8f01a3b3e5e1'],
    ['無名S note','サポーターしまーす！','ss_yr','ne9bb9e6f773d']],
  ['kocBooks','キング・オブ・コミュ障','K・O・C　2026',
    ['こあく まこ','大会の企画とルール','koakumako','n62c7502a07fa'],
    ['無名S note','審査員からの大会紹介','ss_yr','n568cb8ddcc00'],
    ['無名S note','締切と無名S note賞のお知らせ','ss_yr','n94194b8019c0']],
  ['hallowsBooks','ハロウィン・アトリエ','2026年の記録',
    ['無名S note','ハロウィン企画への招待状','ss_yr','n52be511ec082'],
    ['無名S note','街が完成！ 魔法の入口へ','ss_yr','n15700f2773c6']]
];
const drawKey='atelier-koc-shelf-v1';
let memory,books;
function drawn(){
  if(memory)return memory;
  try{const ids=JSON.parse(localStorage.getItem(drawKey));if(Array.isArray(ids))return ids;}catch{}
  return [];
}
async function collection(){
  if(books)return books;
  const r=await fetch('journey/koc-books.json',{credentials:'omit'});
  if(!r.ok)throw new Error('unavailable');
  const rows=await r.json();
  books=rows.filter(v=>Array.isArray(v)&&/^https:\/\/note\.com\/[\w]+\/n\/n[\da-f]{12}$/.test(v[2]));
  return books;
}
export function library({show,make,content,go,action,link,hint,roster,room,dayNumber,face}){
  function note(data){
    const [author,title,account,id]=data;
    const card=link('','https://note.com/'+account+'/n/'+id,'edition');
    const img=make('img'),caption=make('span');
    img.src='journey/covers/'+id+'.webp';img.alt='';img.loading='lazy';
    caption.append(make('small',author+'　↗'),make('strong',title));card.append(img,caption);
    return card;
  }
  function guideLink(text,path=''){
    const a=link(text,guide+path,'sub');a.target='_blank';a.rel='noopener noreferrer';return a;
  }
  for(const [id,title,tag,...items] of articles){
    const shelf=document.getElementById(id);
    shelf.append(make('small',tag),make('h3',title),...items.map(note));
    if(id==='goldBooks')shelf.append(action('同期・サポーターの参加方法　›',()=>go('flags'),'shelfAction'));
    if(id==='kocBooks'){
      shelf.append(action('コミュ障ツールで一篇引く　›',()=>go('koc'),'shelfAction'));
      const direct=guideLink('大会ガイド・作品一覧 ↗','#works');direct.className='moreLink';shelf.append(direct);
    }
    if(id==='hallowsBooks')shelf.append(
      link('作家街で花火を打ち上げる　›','halloween-exhibition/preview/town/?area=creators','shelfAction'),
      link('仮装作品の展示へ　›','halloween-exhibition/preview/?theme=halloween','moreLink'));
  }
  function updateBooks(){
    if(!roster.length)return;
    const day=dayNumber(),p=roster[day%roster.length];
    const host=document.getElementById('todayBook'),info=make('div');
    const book=make('div','','dailyRead');
    info.append(make('small','今日の本棚　・　'+p.number+'号室'),make('strong',p.name),book);
    const visit=link('部屋を訪ねる　›',room(p.room),'doorLink');
    host.replaceChildren(face(p),info,visit);
    book.append(link('noteを開く ↗','https://note.com/'+p.id,''));
    fetch('tower/published/rooms/'+p.room+'.json',{credentials:'omit',signal:AbortSignal.timeout(8000)}).then(r=>r.json()).then(data=>{
      if(!book.isConnected||data.id!==p.room||data.noteId!==p.id)return;
      const items=(data.profile?.articles||[]).filter(a=>a.title&&a.url?.startsWith('https://note.com/'+p.id+'/n/'));
      const pick=items.find(a=>a.url===data.design?.pin)||items[Math.floor(day/roster.length)%items.length];
      if(pick)book.replaceChildren(link(pick.title+' ↗',pick.url,''));
    }).catch(()=>{});
  }
  function koc(){
    show('koc','コミュ障ツール');
    const art=make('img','','kocBanner');art.src='journey/koc.webp';art.alt='キング・オブ・コミュ障2026';
    const reel=make('div','','ticketDesk'),ticket=make('div','','prizeTicket'),status=make('small');
    ticket.setAttribute('aria-live','polite');
    const draw=action('一篇引いてみる',()=>play(),'gold');
    const log=make('details'),logTitle=make('summary','引いた作品を見返す'),previous=make('div');
    log.append(logTitle,previous);
    const deck=make('div','','editionBox');
    deck.append(...articles[1].slice(3).map(note));
    const tools=make('div','','set');
    tools.append(guideLink('コミュ障ツール本体を開く　↗'),guideLink('大会の作品を一覧で見る　↗','#works'));
    reel.append(ticket,draw,status,log);
    content.append(art,tools,reel,make('h3','大会の企画記事'),deck,hint('抽選はこのブラウザの中だけで楽しめます。審査や投票には影響しません。'));
    function rebuild(ids){
      const byUrl=new Map(books.map(v=>[v[2],v]));
      const valid=ids.filter(u=>byUrl.has(u));
      previous.replaceChildren();
      for(const url of valid.slice().reverse()){
        const [title,author]=byUrl.get(url);
        previous.append(link(author+' ｜ '+title+' ↗',url,'bookSpine'));
      }
      log.hidden=!valid.length;
      status.textContent='引いた作品 '+valid.length+' / '+books.length+'　・　ひと巡りするまで重複なし';
      const last=byUrl.get(valid.at(-1));
      if(last){
        ticket.replaceChildren(make('small','K・O・C　2026　✧　'+last[1]),link(last[0]+'　↗',last[2],'ticketTitle'));
        draw.textContent=valid.length===books.length?'新しい一周を始める':'次の一篇を引く';
      }else ticket.textContent='どんなエピソードに出会えるかな？';
    }
    function play(){
      if(!books?.length)return;
      let ids=drawn().filter(url=>books.some(b=>b[2]===url));
      if(ids.length>=books.length)ids=[];
      const candidates=books.filter(b=>!ids.includes(b[2]));
      ids.push(candidates[Math.floor(Math.random()*candidates.length)][2]);
      memory=ids;
      try{localStorage.setItem(drawKey,JSON.stringify(ids));}catch{}
      rebuild(ids);
      if(!matchMedia('(prefers-reduced-motion:reduce)').matches)ticket.animate([{opacity:.2,transform:'translateY(-12px) rotate(-3deg)'},{opacity:1,transform:'none'}],{duration:420});
    }
    draw.disabled=true;
    collection().then(rows=>{if(!rows.length)throw new Error();draw.disabled=false;rebuild(drawn());})
      .catch(()=>{reel.replaceChildren(hint('抽選の準備ができません。大会の作品一覧からお読みください。'));});
  }
  return {updateBooks,koc};
}
