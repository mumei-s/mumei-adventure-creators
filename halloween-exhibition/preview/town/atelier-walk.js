import {CREATOR_HOMES} from './creator-homes.js';
import {getTownMap,isTownWalkable} from './story-data.js';

const settings={
 'candle-shop':'月糸の灯芯を巻いた木の棚。窓から漏れる琥珀色の光と細い影。',
 'workshop':'真鍮の星歯車、調律盤、磨きかけの部品が並ぶ小さな工房。',
 'library':'古い本が詰まった棚、運河と時計塔の記録、机を照らすランタン。',
 'inn':'木の床、旅の荷物、窓辺の三日月形の飾り。暖かな宿の一室。',
 'clocktower':'歯車の影が重なる大時計、明かりの漏れる文字盤と夜の作家街。'
};
// Short fictional openings for the exhibited sets, independent of creator texts.
const openings={
 lantern:'ランタンの下で、招待状の裏に返事を書き始めた。',
 'bat-wing':'赤い制作台に、羽の生えた小さなタイプライターが降りてきた。',
 'wave-star':'窓を開けると潮の匂いがした。絵筆を置いて、波の音を文字にしてみた。',
 candy:'台所で見つけた角砂糖には、ひと粒ずつ違う文字が刻んであった。',
 'open-book':'庭の見える机には、最後の一行だけが空いた本がある。',
 'bread-loaf':'パンの焼ける匂いがしたら、今日の日記を書く時間だ。',
 'twin-stars':'紺の机で一行、桃色の机で一行。ふたつの手紙を交互に書いた。',
 'moon-cat':'午前零時、望遠鏡をのぞくと月の裏側に小さな活字が見えた。',
 'cat-leaf':'庭を向いた机で、若葉に似た色のインクを選んだ。',
 flower:'温室で本を開くと、しおりのカモミールから手紙の続きがこぼれた。',
 hedgehog:'小物棚のはりねずみから、一本だけペンを借りた。',
 shiba:'仕事机の画面に、足跡の形をしたカーソルが点滅している。',
 'woven-diamond':'すみれ色の糸を織り機に通すと、編み目の中に言葉が浮かんだ。',
 'three-stars':'星が三つ並ぶ鍵盤で、音の代わりに文字を打ってみた。',
 'iris-flower':'花窓の影がキャンバスに落ちた。その輪郭に沿って、物語を書き始めた。',
 lion:'上映が終わると、獅子の影がスクリーンに白い字幕をひとつ残した。',
 'pumpkin-book':'かぼちゃの灯りを近づけると、白紙の本に細い罫線が現れた。'
};
export function moodFor(state,people=[]){
 const {mapId,position:{x,z}}=state;
 const map=getTownMap(mapId);
 const home=map.creatorHome||(mapId==='creator-quarter'&&CREATOR_HOMES.find(h=>Math.hypot(h.door.x-x,h.door.z-z)<3));
 if(home){
  const author=home.creatorName;
  const creator=people.find(p=>p.id===home.creatorId);
  const motif=map.creatorHome?map.furniture.map(f=>f.label).filter(Boolean).slice(0,4).join('、'):'家の扉、街灯、通りに伸びる木の影';
  const atm=map.creatorHome?'室内':'玄関前';
  const idea=map.creatorHome&&openings[home.motif]||home.homeLabel+'の前で、封筒にそっと宛名を書いた。';
  return {place:author+'の家・'+atm,scene:'ハロウィン企画の展示「'+home.homeLabel+'」。'+motif+'。外壁は'+home.homePalette.wall+'、屋根は'+home.homePalette.roof+'、縁飾りは'+home.homePalette.trim+'。着想「'+idea+'」',author,...(creator?.works?.[0]?.url?{url:creator.works[0].url}:{})};
 }
 let place=map.name,scene=settings[mapId];
 if(mapId==='creator-quarter'){
  place='ハロウィンの展示通り';
  scene='秋の夜の石畳、灯りが続く17軒の家、風に揺れる金とすみれ色の旗。';
  if(z>74)scene+='広場の入口には光る環と門。';
  else if(x<22||x>57)scene+='木々の隙間から小さな窓明かりが見える並木道。';
 }else if(mapId==='lantern-town'){
  [place,scene]=z>33&&x>42?['月映し庭園','星明かりを映す泉と木々、秋の花と風に揺れる葉。']:
   x<20&&z>13&&z<28?['月麦市場','焼きたてのパン、にぎわう店先、ランタンに照らされる看板。']:
   Math.abs(x-32)<6&&z>21?['作家街の運河','石橋、運河の細い波紋、月光に溶ける石畳と風景。']:
   z<15?['宮殿前の広場','宮殿の門、紫の夜空、門から伸びる灯りの道と遠くの人影。']:
   [map.name,'秋の街路樹や時計塔、柔らかい窓明かりと石畳の通り。'];
 }
 return {place,scene:'ハロウィン企画の夜。'+(scene||'街角に揺れる小さな灯り。')};
}

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function streetPoint(map,point){
 if(!point||!Number.isFinite(point.x)||!Number.isFinite(point.z))return null;
 const {x,z}=point;
 // A rooftop tap leads to the entrance, never into the building.
 const home=map.id==='creator-quarter'&&CREATOR_HOMES.find(b=>x>=b.x-.35&&x<=b.x+b.w+.35&&z>=b.z-.5&&z<=b.z+b.h+.5);
 if(home)return {...home.door,z:home.door.z+.38};
 const allowed=p=>isTownWalkable(map,p.x,p.z)&&!map.portals.some(t=>t.openPassage&&distance(t,p)<1.1);
 if(allowed(point))return point;
 // Nearest clear bit of pavement for taps on a prop or verge. Keep sharp
 // boundaries on the other side of water and at map-transfer triggers.
 if(x<0||z<0||x>map.width||z>map.height)return null;
 let best=1.45,result=null;
 for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
  const p={x:x+i*.32,z:z+j*.32},d=distance(p,point);
  if(d<best&&allowed(p)){best=d;result=p;}
 }
 return result;
}

export function dragDirection(dx,dy){
 const length=Math.hypot(dx,dy);
 if(length<=10)return {x:0,z:0};
 const speed=Math.min(1,(length-10)/29);
 return {x:speed*dx/length,z:speed*dy/length};
}
