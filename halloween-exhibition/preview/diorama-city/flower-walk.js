import { publicView } from '../../../tower/public-directory.js?v=20261119-review';

// Three colours can be collected in either district. Every destination is a
// real point on a lane. There is no separate participation or reader log.
const places={
  tower:[
    [['plaza','結界広場の東'],['forecourt','マンションの前庭'],['southWest','南西の並木道']],
    [['stationPath','高架駅の手前'],['cafeWalk','カフェの角'],['approach','東の小道']],
    [['northWalk','ショップの前'],['park','水辺の公園前'],['bridge','運河に架かる橋']],
  ],
  canal:[
    [['marketWalk','コンビニの前'],['market','ガラス屋根の市場'],['westMid','高架沿いの通り']],
    [['median','中央大通りの並木'],['crossing','ショップの前'],['south','南の交差点']],
    [['fairGate','遊園地の前'],['waterside','運河の広場'],['eastSouth','東の遊歩道']],
  ],
};
const colours=[
  ['桜色','#ffaabc','#ffdeeb'],['水色','#65cbea','#ccf8ff'],['金色','#ffb832','#fff2c0'],
];
export function dailyFlowers(area,date){
  const day=Math.floor(Date.parse(date)/86400000);
  return places[area].map((options,i)=>options[Math.floor(day/3**i)%options.length]);
}
function svgBloom(colour,fill){
  return '<svg viewBox="-23 -23 46 46" aria-hidden="true">'+
    Array.from({length:6},(_,i)=>'<g transform="rotate('+60*i+')"><path d="M0 2 Q-15 -10 -5 -19 Q-3 -21 0 -18 Q3 -21 5 -19 Q15 -10 0 2" fill="'+colour+'" stroke="'+fill+'" stroke-width="1.2"/><path d="M0 0Q-5 -10 0 -14Q5 -10 0 0" fill="'+fill+'"/></g>').join('')+
    '<circle r="6" fill="#a66a29"/><circle r="4.5" fill="#ffd568"/><circle cx="-1" cy="-1.4" r="2.7" fill="#fff6bd"/></svg>';
}
function make(tag,text,cls){
  const el=document.createElement(tag);
  if(text)el.textContent=text;
  if(cls)el.className=cls;
  return el;
}

export function flowerWalk({album,recordCity,root,world,menu,stop,go,readers}) {
  const flowerButton=document.getElementById('flower-open');
  const flowerKey=document.getElementById('overview-flower');
  if(!album){
    flowerKey.hidden=true;
    return {scene(){},check(){},snap(){},day(){}};
  }
  const field=make('div','','flower-field');
  field.setAttribute('aria-hidden','true');world.append(field);
  const flowers=colours.map(([,colour,fill],i)=>{
    const item=make('div','','wildflower');
    item.innerHTML=svgBloom(colour,fill);
    item.style.setProperty('--shine',colour);
    item.style.animationDelay=-(i*.87)+'s';
    field.append(item);
    return item;
  });
  const modal=make('dialog',null,'flower-journal');
  modal.setAttribute('aria-labelledby','floral-title');
  const close=make('button','閉じる'),title=make('h2','運河の花束');
  title.id='floral-title';
  close.onclick=()=>modal.close();
  const cover=make('header'),story=make('p'),steps=make('div','','flower-options'),shelf=make('section');
  cover.append(title,close);
  modal.append(cover,story,steps,shelf);root.append(modal);
  const note=make('div',null,'flower-cue');
  note.hidden=true;note.setAttribute('role','status');
  flowerButton.after(note);
  let id,area,locations,date,bits=0,indoors=false,timer;
  const storageKey='atelier:canal:flowers-v1';
  function stored(){
    try{
      const entry=JSON.parse(localStorage.getItem(storageKey));
      if(entry?.date===date && Number.isInteger(entry.bits))return entry.bits&7;
    }catch{}
    return 0;
  }
  function refresh(){
    let count=0;
    flowers.forEach((el,i)=>{
      const found=Boolean(bits&1<<i);
      if(found)count++;
      el.hidden=found;
    });
    flowerKey.hidden=indoors||count===3;
    flowerButton.classList.toggle('full',count===3);
    flowerButton.querySelector('span').textContent=count===3?'花束完成':'花束 '+count+'/3';
    flowerButton.setAttribute('aria-label',count===3?'運河の花束を飾る':'花を探す　'+count+' / 3');
  }
  function scene(nextId,nextArea,inside){
    id=nextId;area=nextArea;indoors=inside;
    field.hidden=flowerButton.hidden=flowerKey.hidden=indoors;
    note.hidden=true;
    if(indoors)return;
    const today=album.today();
    if(date!==today){
      date=today;
      const earned=album.events().some(e=>e.zone==='city'&&e.id==='bouquet'&&e.date===date);
      bits=earned?7:stored();
    }else bits|=stored();
    locations=dailyFlowers(id,date).map(([key,label],i)=>{
      const point=area.points[key];
      flowers[i].style.left=point[0]+'px';
      flowers[i].style.top=point[1]+'px';
      return {label,point};
    });
    refresh();
  }
  function check(point){
    if(indoors||!locations||bits===7)return;
    locations.forEach(({point:[x,y]},i)=>{
      if((bits&1<<i)||Math.hypot(x-point[0],y-point[1])>14)return;
      bits|=stored()|(1<<i);
      try{localStorage.setItem(storageKey,JSON.stringify({date,bits}));}catch{}
      refresh();
      note.replaceChildren(make('span',bits===7?'三色の花束が完成！ 「行き先・案内」の「花束完成」から温室へ':colours[i][0]+'の花を拾った！'));
      note.hidden=false;
      clearTimeout(timer);timer=setTimeout(()=>{note.hidden=true;},3000);
      if(bits===7)recordCity('bouquet','運河の花束','./assets/street-market.webp');
    });
  }
  function snap(point,radius){
    if(indoors||!locations)return;
    return locations.find(({point:[x,y]},i)=>!(bits&1<<i)&&Math.hypot(x-point[0],y-point[1])<=radius)?.point;
  }
  let reading;
  async function bookshelf(){
    const people=readers().filter(p=>/^[a-z0-9_]{1,32}$/.test(p.noteId));
    if(!people.length)return;
    const person=people[Math.floor(Date.parse(date)/86400000)%people.length];
    const name=person.noteId==='ss_yr'?'無名S note':person.avatarName||person.name||person.noteId;
    const link=make('a',name+'の部屋へ　→');
    link.href='../../../tower/?room='+encodeURIComponent(person.id);
    const heading=make('small','花束と一緒に、今日の本棚から');
    shelf.replaceChildren(heading,link);
    try{
      if(reading?.id!==person.id)reading={id:person.id,result:publicView('room',{id:person.id})};
      const room=await reading.result;
      if(!link.isConnected||room.id!==person.id||room.noteId!==person.noteId)return;
      const articles=(room.profile?.articles||[]).filter(a=>a.title&&
        typeof a.url==='string'&&a.url.startsWith('https://note.com/'+person.noteId+'/n/')&&
        /^https:\/\/note\.com\/[a-z0-9_]+\/n\/[a-z0-9_-]+$/i.test(a.url));
      const book=articles.find(a=>a.url===room.design?.pin)||articles[0];
      if(!book)return;
      const article=make('a',book.title+' ↗','flower-book');
      article.href=book.url;article.target='_blank';article.rel='noopener';link.before(article);
    }catch{reading=null;}
  }
  function journal(){
    scene(id,area,indoors);
    if(indoors)return;
    stop();menu.open=false;
    story.textContent=bits===7?'花束がアルバムに残りました。温室に飾って、今日の一冊を読んでみませんか。':
      '三色の花を拾うと、温室に飾れる花束と住人の本棚に出会えます。花を選んで歩いてみよう。';
    steps.replaceChildren();shelf.replaceChildren();
    locations.forEach(({point,label},i)=>{
      const found=Boolean(bits&1<<i);
      const [name,colour,fill]=colours[i];
      const btn=make('button');
      const art=make('i');art.innerHTML=svgBloom(colour,fill);
      btn.disabled=found;
      btn.append(art,make('span',name+'の花'),make('small',found?'入手済み ✓':label+'　→'));
      btn.onclick=()=>{modal.close();go(point,label);};
      steps.append(btn);
    });
    if(bits===7){
      const garden=make('a','温室に飾る　→','garden-link');garden.href='../../../#garden';
      steps.append(garden);
      void bookshelf();
    }
    steps.append(make('small','日本時間の午前0時に花の場所が変わります。'));
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;
  }
  flowerButton.hidden=false;
  flowerButton.onclick=journal;
  window.addEventListener('storage',event=>{
    if(event.key!==storageKey||!date)return;
    bits|=stored();refresh();
    if(modal.open)journal();
  });
  function day(){
    if(!area||indoors||album.today()===date)return;
    scene(id,area,false);
    if(modal.open)journal();
  }
  return {scene,check,snap,day};
}
