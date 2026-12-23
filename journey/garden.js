import {flowers,gifts,parseGarden,encodeWindow,decodeWindow,place,closeEnough,drawWindow} from './conservatory.js';
const trip=window.AtelierJourney;
const storeKey='atelier:glasshouse:1';
let temporary;
function awards(){return trip.awards?.()||{rooms:[],unlocked:[]};}
function read(){
  let raw=temporary;
  try{raw=temporary||JSON.parse(localStorage.getItem(storeKey));}catch{}
  return parseGarden(raw,awards());
}
function save(data){
  try{localStorage.setItem(storeKey,JSON.stringify(data));temporary=null;}
  catch{temporary=data;}
}
const identity=(user,people)=>people.find(p=>!user.guest&&user.noteId===p.id);
const $=id=>document.getElementById(id);
export function life({show,make,content,go,action,link,hint,ready,roster,room}){
  function updateGarden(){
    const saved=read(),badges=awards();
    $('sprout').textContent=saved.growth[saved.seed]===4?'花が咲いた！ 招待状をつくる　›':saved.growth[saved.seed]?'水やりの続きをする　›':'最初の種をまく　›';
    $('prizeCount').textContent='宝物 '+badges.unlocked.length+' / 4　　飾り方を見る　›';
  }
  function view(){
    const stage=make('div','','plantStage'),art=make('canvas');
    art.width=art.height=1080;art.setAttribute('role','img');
    stage.append(art);
    for(let i=0;i<13;i++){
      const dot=make('i');dot.style.cssText='left:'+(10+(i*17)%81)+'%;top:'+(21+(i*31)%43)+'%;animation-delay:-'+i*.34+'s';stage.append(dot);
    }
    let revision=0;
    function refresh(snapshot){
      const version=++revision;
      stage.classList.toggle('lantern',snapshot.slots.includes(2));
      return drawWindow(art,snapshot,()=>version===revision)
        .catch(()=>{if(version===revision)stage.replaceChildren(hint('絵を読み込めません。通信を確認して温室を開き直してください。'));});
    }
    return {stage,art,refresh};
  }
  function invitation(id){
    const other=decodeWindow(id);
    show('invitation','窓辺の招待状');
    if(!other){
      content.append(hint('この招待状をひらけません。'),action('自分の温室をひらく',()=>go('garden'),'gold'));return;
    }
    const windowScene=view();
    const invite=make('div','','set');
    content.append(windowScene.stage,invite,action('自分の温室で育ててみる',()=>go('garden')),link('マンションのほかの部屋へ','tower/'));
    windowScene.refresh(other);
    ready.then(()=>{
      const host=roster.find(p=>p.room===other.room);
      if(host)invite.append(make('h3',host.name+'の本棚へ'),link(host.number+'号室を訪ねる　→',room(host.room),'gold'));
      else invite.append(hint(other.room?'紹介先の部屋が見つかりません。':'こんな窓辺を作ってみました。'));
      invite.append(hint('招待状は作成時の景色です。あなたの宝物や花はそのまま残ります。'));
    });
  }
  function garden(){
    show('garden','窓辺の温室');
    const state=read(),earned=awards(),scene=view();
    const tabs=make('div','','eventTabs'),tools=make('div','','gardenTools'),note=make('p','','gardenTip');
    note.setAttribute('role','status');
    const tabNames=['花を育てる','飾る '+earned.unlocked.length+'/4','招待状'];
    const record=make('small','','gardenRecord');
    const notice=make('div','','gardenNotice');
    const leads=make('div','','gardenLeads');
    const bulb=make('strong','住人の部屋に、次の種があります。');
    leads.append(bulb,link('部屋を訪ねる　›','tower/',''),action('入居のメリットと手順　›',()=>go('resident'),''));
    content.append(scene.stage,record,tabs,tools,note,notice,leads);
    let section=0,side=0;
    function repaint(){
      save(state);updateGarden();
      const {slots,seed,growth}=state;
      record.textContent='訪ねた部屋 '+earned.rooms.length+'　✦　開花 '+growth.filter(x=>x===4).length+' / 3　✦　宝物 '+earned.unlocked.length+' / 4';
      if(temporary||!trip.persistent)notice.textContent='保存できる期間が限られます。招待状の画像を保存しておいてください。';
      else notice.textContent='花と宝物はこのブラウザに保存されます。';
      bulb.textContent=earned.rooms.length>=3?'すべての種がそろいました！':earned.rooms.length?'あと'+(3-earned.rooms.length)+'室、違う部屋を訪ねるとダリアの種が届きます。':'最初の部屋を訪ねると、空色の花の種が届きます。';
      return scene.refresh({slots,seed,stage:growth[seed]});
    }
    function tab(i,message=''){
      section=i;
      [...tabs.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      tools.replaceChildren();note.textContent=message;
      if(i===0)grow();else if(i===1)decorate();else share();
    }
    function grow(){
      const choose=make('div','','seedChoices');
      flowers.forEach(({name,need},i)=>{
        const open=earned.rooms.length>=need;
        const btn=action('',()=>{state.seed=i;repaint();tab(0);},'seed');
        btn.append(make('span',name),make('small',open?(state.growth[i]===4?'開花':state.growth[i]?'成長中':'種あり'):need+'室訪問で入手'));
        btn.setAttribute('aria-pressed',String(state.seed===i));btn.disabled=!open;
        choose.append(btn);
      });
      tools.append(choose);
      const i=state.seed,level=state.growth[i];
      if(level===4){
        tools.append(action('咲いた花と一緒に宝物を飾る　›',()=>tab(1),'gold'));return;
      }
      if(level===0){
        tools.append(action(flowers[i].name+'の種をまく',()=>{state.growth[i]=1;repaint();tab(0,'芽が出た！ 水やりを3回成功させると花が咲きます。');},'gold'));return;
      }
      const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
      const target=[0,.32,.72,.47][level];
      const track=make('div','','waterTrack'),mark=make('i'),drop=make('b');
      mark.style.left=(target-.145)*100+'%';track.append(mark,drop);
      const start=performance.now();
      const period=1600-level*125;
      const where=()=>1-Math.abs((performance.now()-start)/period%2-1);
      function tick(){
        if(!track.isConnected||!track.closest('dialog')?.open)return;
        drop.style.left=where()*100+'%';requestAnimationFrame(tick);
      }
      if(!reduced)requestAnimationFrame(tick);
      else {track.hidden=true;}
      const pour=action('水をあげる　'+(level-1)+' / 3',()=>{
        if(!reduced&&!closeEnough(where(),target)){
          note.textContent='もう一度。水滴が金色の帯に重なったら押してみよう。';return;
        }
        state.growth[i]++;
        repaint();
        if(!reduced)scene.art.animate([{filter:'brightness(1.46)'},{filter:'none'}],{duration:610});
        tab(0,['','','葉っぱが増えました！','つぼみが3つ。あと一度！',flowers[i].name+'が咲きました！'][state.growth[i]]);
      },'gold');
      if(!reduced)tools.append(hint('水滴が金色の帯に重なった瞬間に「水をあげる」を押そう。'));
      tools.append(track,pour);
    }
    function decorate(){
      const sides=make('div','','slotChoices');
      for(let i=0;i<2;i++){
        const b=action((i?'右':'左')+'側を飾る',()=>{side=i;tab(1);},'seed');
        b.setAttribute('aria-pressed',String(i===side));sides.append(b);
      }
      const list=make('div','','gifts');
      for(let i=1;i<gifts.length;i++){
        const data=gifts[i],open=earned.unlocked.includes(i);
        const item=open?action('',()=>{place(state,i,side);repaint();side=1-side;tab(1,data.name+'を飾りました。');},'gift'):link('',data.href,'gift locked');
        const icon=make('i','','relic r'+i),copy=make('span');
        const on=state.slots.indexOf(i);
        copy.append(make('strong',data.name),make('small',open?(on===-1?'飾る　＋':(on?'右':'左')+'側に展示中'):data.hint+'　›'));
        item.append(icon,copy);list.append(item);
      }
      const remove=action('選んだ側を空ける',()=>{place(state,0,side);repaint();tab(1);});
      remove.disabled=!state.slots[side];
      tools.append(sides,list,remove);
    }
    async function share(){
      const current=make('div','','set');
      tools.append(current);
      await ready;
      if(!current.isConnected||section!==2)return;
      const host=identity(trip.profile(),roster);
      const href=new URL(encodeWindow(state,host?.room),trip.home).href;
      const text=(host?host.name+'の'+host.number+'号室へ、遊びに来ませんか？':'窓辺の温室に遊びに来ませんか？')+'\n魔法の入口🚪\n'+href;
      const field=make('textarea');field.rows=4;field.readOnly=true;field.value=text;field.setAttribute('aria-label','窓辺の招待文');
      const copy=action('招待文とURLをコピー',async()=>{
        try{await navigator.clipboard.writeText(text);note.textContent='招待文をコピーしました。noteに貼り付けて使えます。';}
        catch{field.focus();field.select();note.textContent='招待文を選択しました。コピーして使ってください。';}
      },'gold');
      const download=action('窓辺の画像を保存',async()=>{
        await repaint();
        if(!current.isConnected||!scene.art.isConnected)return;
        const paper=document.createElement('canvas');paper.width=1080;paper.height=1240;
        const ctx=paper.getContext('2d');
        ctx.fillStyle='#081731';ctx.fillRect(0,0,1080,1240);ctx.drawImage(scene.art,0,0);
        ctx.textAlign='center';ctx.fillStyle='#ffda89';ctx.font='600 38px serif';
        ctx.fillText('魔法の入口　✦　窓辺の温室',540,1145);
        ctx.fillStyle='#f9eed7';ctx.font='34px serif';
        ctx.fillText(host?host.name+'　・　'+host.number+'号室':'星灯りの街　・　無名S note Atelier',540,1204,1000);
        const a=document.createElement('a');
        a.download='atelier-window.png';a.href=paper.toDataURL('image/png');a.click();
        note.textContent='絵に部屋へのリンクは入りません。招待文も一緒にお使いください。';
      });
      current.append(hint(host?'この窓辺と、あなたの公開中の部屋への行き先が入ります。':'この窓辺の景色を贈れます。入居後に自分の部屋を開いた端末では、部屋への案内も付きます。'),field,copy,download);
      if(!host)current.append(action('部屋を持つには',()=>go('resident')));
    }
    tabNames.forEach((name,i)=>tabs.append(action(name,()=>tab(i),'filter')));
    let seen=state.slots;
    try{
      const key=storeKey+':seen';
      const items=JSON.parse(localStorage.getItem(key));
      if(Array.isArray(items))seen=items;
      localStorage.setItem(key,JSON.stringify(earned.unlocked));
    }catch{}
    const hasNew=earned.unlocked.some(i=>!seen.includes(i));
    repaint();
    tab(hasNew?1:0,hasNew?'手に入れた宝物を選んで、窓辺の左右に飾ろう。':!state.growth[state.seed]?'最初の種はどなたでも。植えたら、水をあげてみよう。':'');
  }
  return {garden,invitation,updateGarden};
}
