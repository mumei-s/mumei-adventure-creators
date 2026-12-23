import {drawCreatorHome2D} from './creator-home-painter.js';
import {CREATOR_HOMES} from './creator-homes.js';
import {getTownMap} from './story-data.js';

// Fictional notes discovered in each exhibition. No note is attributed
// to a participating creator or to an Atelier Tower resident.
const letters={
 'lantern-cat':[2,'一枚目の招待状','最初の一枚は、宛名を書かずに飾り棚へ。今夜、扉を開けてくれたあなたに届くように。'],
 devil:[3,'羽のある絵の具','赤い絵の具が一滴、イーゼルを離れて夜空へ。明日の朝、東の空に赤い羽を見つけたら、ここから飛び立った色です。'],
 tide:[0,'汐風の封筒','波を描いた絵の裏に、貝殻の切手を貼りました。耳を寄せてみてください。まだ描いていない海の音がします。'],
 candy:[0,'星の焼き上がり','オーブンの窓に一番星が映ったら、焼き上がりの合図。三日月のクッキーを二枚、向かい合わせて満月にどうぞ。'],
 story:[5,'余白の庭','原稿の最後は一行だけ空けておきます。夕方になると庭の葉っぱの影が届いて、物語の続きが読めるのです。'],
 bread:[3,'観察日記の続き','夜明け前、生地の高さは指一本ぶん。日が昇るころには二本ぶん。次のページに、焼きたての香りを閉じ込めておきました。'],
 companions:[2,'ふたつ星の机','向かいの机に星を一つ置いたら、こちらの机にも一つ。二つの光の間に架かった細い橋を渡って、この手紙が届きます。'],
 moon:[2,'一分だけの月','午前零時に望遠鏡をのぞくと、月の海を小舟が一艘、横切ります。次の便は明日の同じ時刻に。'],
 'cat-garden':[0,'若葉の傘','今朝、鉢の隅で生まれた小さな芽が、雨を受けて傘を開きました。明日はどんな形の影を落とすでしょう。'],
 chamomile:[4,'眠らない花','本を閉じても、一輪だけ起きています。栞を挟んだところから、あと一行だけ読んであげてください。'],
 hedgehog:[0,'針の星座','小物棚に並ぶ針の頭を、金の糸で結んでみました。空にはない星座です。名前を一つ、考えてもらえませんか。'],
 shiba:[4,'昼寝の相談','クッションに耳を当てると、寝言の会議が聞こえます。今日の議題は、どの日だまりが一番あたたかいか。'],
 'violet-knit':[0,'夕焼けの織り機','窓から伸びたすみれ色の光を、最後の一段に織り込みました。今夜は空とおそろいのマフラーで散歩に出ませんか。'],
 trio:[0,'三つ目の音','鍵盤で二つ、音を鳴らしたら、少し待ってみてください。三つ目の音は窓をたたく夜風が奏でます。'],
 iris:[3,'窓の向こうの花','鉢から一枚、花びらが舞い上がって、スケッチの白いところにぴたり。今日、この部屋に窓が一つ増えました。'],
 lion:[2,'最後のひとこま','上映が終わったら、カメラの奥ものぞいてみてください。朝日を浴びた獅子のたてがみが、まだ風に揺れています。'],
 'pumpkin-library':[3,'かぼちゃの貸出券','飾り棚のかぼちゃが口を開けたら、貸出券を一枚どうぞ。お好きな物語を一冊。返却は次の満月まで。'],
};
export function letterIn(map){
 const [index,title,story]=letters[map.homeTheme];
 const item=map.furniture[index];
 return {title,story,item,position:{x:item.x+item.w/2,z:item.z+item.h/2,y:1.2}};
}

function paintHouse(canvas,home){
 const c=canvas.getContext('2d');
 const dusk=c.createLinearGradient(0,0,0,282);
 dusk.addColorStop(0,'#1d2a50');dusk.addColorStop(.58,home.homePalette.roof);
 dusk.addColorStop(.86,'#d7a573');dusk.addColorStop(1,'#33384c');
 c.fillStyle=dusk;c.fillRect(0,0,560,282);
 c.fillStyle='#fff0bd';c.beginPath();c.arc(415,63,26,0,Math.PI*2);c.fill();
 for(let i=0;i<92;i++)c.fillRect((i*449)%560,(i*211)%137,1+i%3,1+i%3);
 for(let i=0;i<26;i++){
  const x=i*23,y=147+Math.sin(i*6)*21;
  c.fillStyle='#241f3d';c.fillRect(x,y,22,250-y);c.beginPath();c.moveTo(x-3,y);
  c.lineTo(x+8,y-22-i%4*7);c.lineTo(x+26,y);c.fill();
  c.fillStyle='#d9aa72';for(let j=0;j<6;j++)if((j+i)%3)c.fillRect(x+4+j%2*10,y+8+Math.floor(j/2)*15,4,8);
 }
 c.fillStyle='#232937';c.fillRect(0,240,560,42);
 c.translate(140,246);c.scale(.874,.874);
 drawCreatorHome2D(c,{...home,x:0,z:-5,door:{x:3.5,z:.5}},{tile:320/7});
}

export function createTownLetters({beginPanel,content,el,button,visitCreatorHome,showCreatorHome,showCreatorHomes,closePanel,showHelp}){
 const gallery=document.getElementById('letter-gallery'),seal=document.getElementById('letter-seal');
 const square=document.getElementById('golden-square');
 const key='mumei:town:cat-letters:v1';
 const found=new Set();
 try{
  const records=JSON.parse(localStorage.getItem(key));
  if(Array.isArray(records))for(const home of CREATOR_HOMES)if(records.includes(home.creatorId))found.add(home.creatorId);
 }catch{}
 const href=(label,path)=>{const a=el('a',label);a.href=path;return a;};
 const plaza=()=>href('黄金世代の広場','../../../#flags');
 const join=()=>href('世代を問わず参加する','../../../#join');
 let current=null;
 function next(from){return CREATOR_HOMES.slice(from).concat(CREATOR_HOMES.slice(0,from)).find(home=>!found.has(home.creatorId))||CREATOR_HOMES[from%CREATOR_HOMES.length];}
 function show(home=next(0),opening=false){
  const index=CREATOR_HOMES.indexOf(home),map=getTownMap(home.interiorId),letter=letterIn(map),inside=current===home.creatorId&&found.has(current);
  beginPanel(inside?letter.title:opening?'星灯りの街へようこそ':'街の手紙',{kind:'letters',eyebrow:'街の手紙　／　'+found.size+'通開封 ・ 全'+CREATOR_HOMES.length+'通'});
  const panel=el('section',undefined,'letters-panel');
  const slide=el('div',undefined,'letters-slide');
  const turn=delta=>show(CREATOR_HOMES[(index+delta+CREATOR_HOMES.length)%CREATOR_HOMES.length]);
  const prev=button('‹',()=>turn(-1)),forward=button('›',()=>turn(1));
  prev.setAttribute('aria-label','前の家');forward.setAttribute('aria-label','次の家');
  slide.append(portrait(home),prev,forward);
  const picked=found.has(home.creatorId);
  panel.append(slide,el('h3',home.creatorName+'の家'),el('small',(picked?'開封済み　':'')+home.homeLabel+'　·　'+(index+1)+' / '+CREATOR_HOMES.length));
  panel.append(el('p',picked?letter.story:'この家の「'+letter.item.label+'」に一通の手紙が届いています。中に入って、光る封筒をタップしてみよう。'));
  if(inside||picked){
   panel.append(button('作者と作品を見る',()=>showCreatorHome(home.creatorId),'primary'));
   if(inside&&found.size<CREATOR_HOMES.length)panel.append(button('次の家を選ぶ',()=>show(next(index+1))));
   if(inside&&found.size===CREATOR_HOMES.length)panel.append(el('p','全ての手紙がそろった夜、窓の灯りが一つにつながりました。今度はあなたの作品を飾ってみませんか。'),href('自分の作品を飾るには','../../../#join'));
  }
  if(inside){
   const copy=button('この家の招待リンクをコピー',async()=>{
    const url=new URL('./?creator='+encodeURIComponent(home.creatorId),location.href);
    try{
     await navigator.clipboard.writeText(url.href);
     copy.textContent='招待リンクをコピーしました';
    }catch{
     const input=el('input');input.readOnly=true;input.value=url.href;
     input.setAttribute('aria-label','この家の招待リンク');
     copy.replaceWith(input);input.focus();input.select();
    }
   });
   panel.append(copy);
  }
  if(!inside)panel.append(button('この家の玄関へ',()=>visitCreatorHome(home.creatorId),'primary'));
  const actions=el('nav');actions.append(button('家を一覧で探す',showCreatorHomes),button('街を自由に歩く',closePanel));
  panel.append(actions);
  const invite=el('aside');
  invite.append(el('strong','2026年下半期黄金世代'),el('p','同期の企画を無名S noteが応援。街の家は作品展示用です。マンションの入居はどの世代でも。'),plaza(),join());
  panel.append(invite,href('思い出アルバムを見る','../../../#album'),button('歩き方・操作方法',showHelp));
  content.append(panel);
 }
 function portrait(home){
  const painting=el('canvas',undefined,'letter-portrait');
  painting.width=560;painting.height=282;painting.setAttribute('aria-label',home.homeLabel+'の外観');
  paintHouse(painting,home);
  return painting;
 }
 gallery.onclick=()=>show(CREATOR_HOMES.find(home=>home.creatorId===current)||next(0));
 seal.onclick=()=>{
  const home=CREATOR_HOMES.find(item=>item.creatorId===current);
  if(!home)return;
  const {title}=letterIn(getTownMap(home.interiorId));
  found.add(current);
  try{localStorage.setItem(key,JSON.stringify([...found]));}catch{}
  globalThis.AtelierJourney?.visit({zone:'city',id:'letter-'+current,title:'街の手紙「'+title+'」',name:home.creatorName,art:'halloween-exhibition/preview/assets/palace/host-invitation.webp'});
  show(home);
 };
 let last='';
 function position(map,project,position){
  const outside=map.id==='lantern-town'||map.id==='creator-quarter';
  const fromHouses=map.id==='lantern-town'&&position.z>22;
  const plazaPoint=outside&&(fromHouses?{x:24.5,z:37,y:1.5}:{x:map.spawn.x,z:map.spawn.z+(map.id==='lantern-town'?6:-6),y:1.05});
  const near=outside&&Math.hypot(position.x-plazaPoint.x,position.z-plazaPoint.z)<13;
  const pin=near&&project(plazaPoint);
  const visible=pin&&pin.x>74&&pin.x<square.parentElement.clientWidth-74&&pin.y>90&&pin.y<square.parentElement.clientHeight-126;
  square.hidden=!visible;
  if(visible){square.style.left=Math.round(pin.x)+'px';square.style.top=Math.round(pin.y)+'px';}
  const id=map.creatorHome?.creatorId||null;
  if(current!==id){
   current=id;
   seal.hidden=!id;
   if(id)seal.setAttribute('aria-label',letterIn(map).item.label+'の手紙を読む');
  }
  const count=String(found.size);
  if(last!==count){
   gallery.hidden=false;
   gallery.textContent='街の手紙　'+count+' / '+CREATOR_HOMES.length;
   last=count;
  }
  if(!id)return;
  const p=project(letterIn(map).position);
  if(!p)return;
  seal.dataset.opened=String(found.has(id));
  seal.style.left='clamp(26px,'+Math.round(p.x)+'px,100% - 26px)';
  seal.style.top='clamp(76px,'+Math.round(p.y)+'px,100% - 66px)';
 }
 function welcome(){
  try{
   if(localStorage.getItem('mumei:town:letters-intro:v1'))return;
   localStorage.setItem('mumei:town:letters-intro:v1','shown');
  }catch{}
  show(next(0),true);
 }
 return {show,position,welcome,portrait};
}
