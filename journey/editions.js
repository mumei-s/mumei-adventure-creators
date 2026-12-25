// Each location has an authored opening, an incident and a closing line.
// Private notes and manual revisions belong to the author and are never sent.
const ideas=[
 [/コンビニ/, '水辺のコンビニ','ガラス戸が開く音に続いて、焼きたてのパンの匂い。','冷たい飲み物をひとつ買って、外に出た。レシートの端が風に揺れる。','水面を眺めながら、ふたを開けた。'],
 [/メリーゴーラ|木馬/, '木馬の見た景色','金色のたてがみをした木馬に乗った。','ゆっくり回るたびに、さっき見送ってくれた人がまた目の前に現れる。','何度でも手を振るのが、少し楽しくなってきた。'],
 [/水鏡の間|水鏡の縁|色ガラス/, 'ひとしずくの空','水鏡の前で、色ガラスを一枚だけ手に取った。','青いガラスの向こうに、もうひとつの空が広がっている。','水滴がひとつ、雲をいくつも作った。'],
 [/屋敷|案内札/, '門の奥から','古い案内札のすみを、指でなぞる。','雨にぬれた石畳の奥で、玄関の灯りがついた。','扉の向こうから、足音が近づいてくる。'],
 [/ブランコ/, '空に届くまで','両足で地面を強く蹴った。','ブランコが前に出る瞬間だけ、靴の先が空に届く。','降りてからも、鎖の音がまだ耳に残っていた。'],
 [/滑り台|すべり台/, 'てっぺんの特等席','階段を最後の一段までのぼる。','滑り台の上から見ると、いつもの公園がまるで違う。','あっという間に地面に着いて、もう一度階段へ回った。'],
 [/展望デッキ/, '風が通る場所','展望デッキに出ると、風が髪を揺らした。','運河を小さな船が通り過ぎる。橋をくぐるまで、目で追いかけた。','遠くから聞こえる汽笛に、手を振ってみた。'],
 [/作家街|ハロウィン|展示通り|灯芯|宿屋|時計塔|魔女|の家・/, '夜更けの活版屋','店先のタイプライターに、紙が一枚ささっている。','一文字打つたびに、通りの窓がひとつずつ明るくなった。','最後の一軒だけは、朝まで灯りを残しておいた。'],
 [/天空|オーナー|最上階/, '窓いっぱいの夜','エレベーターの扉が開くと、街が足元に広がった。','窓に指を当てると、遠くの灯りがちょうど指先にのる。','あの灯りの下で、誰かも今、一行目を書いているのかもしれない。'],
 [/車寄せ/, '雨が上がるまで','車寄せの端に、雨のしずくが一列に並んでいる。','水たまりをよけた靴に、小さな虹が映った。','待ち合わせの時間まで、もう少しだけここにいよう。'],
 [/地下駐車|立体駐車|ガレージ|車のショールーム/, '助手席の地図','助手席に古い地図が一枚。','知らない道に赤い丸がついていた。カーナビには出てこない、小さな曲がり角だ。','今日は、そこまで行ってみようと思う。'],
 [/バイク|自転車|駐輪|ショップ|大通り/, 'ひとつ先の角まで','出かける前に、ハンドルの上のほこりを払う。','いつもの道を一本外れたら、風の匂いまで変わった。','次の角を曲がる理由は、帰りに考える。'],
 [/管理人/, '四つのモニター','管理人室の小さな画面を眺めていた。','さっきまで空っぽだったロビーに、青い傘が一本増えている。','取りに来る人のために、入口の灯りをつけた。'],
 [/免震|設備|ボイラー/, '足元の仕事','扉を一枚くぐっただけで、街の音が遠くなった。','下の階から、低い音が一定の間隔で響いてくる。','明日ここを通るときは、少しだけ足元を気にしてみたい。'],
 [/ロビー|エントランス|ラウンジ|マンション|Tower/, '真鍮の鍵','自動ドアが開いた瞬間、足元で小さな音がした。','落ちていたのは真鍮の鍵。部屋番号の代わりに星がひとつ刻んである。','いちばん星が見える頃、もう一度ここに来よう。'],
 [/号室|の部屋|アトリエ/, '本棚で見つけた一冊','本棚の背表紙を端から順番に眺める。','気になる一冊を抜き出すと、窓から差した光が、その隙間をちょうど通り抜けた。','次に開くページに、しおりを挟んだ。'],
 [/カフェ|喫茶|パン|市場/, '湯気の向こうに','窓から二つ目の席で、カップを両手で包む。','ガラスに映る街の灯りが、湯気でぼんやりとかすんだ。','冷める前に、今浮かんだ言葉だけ書き留めておく。'],
 [/観覧車|遊園地|メリーゴーランド|馬車/, '空に近い一周','観覧車がてっぺんに差しかかる。','さっき渡ってきた橋が、指でつまめそうなくらい小さく見えた。','地上に戻ったら、もう一度あの橋を歩こう。'],
 [/公園|広場|すべり台|遊具|ベンチ|庭園|温室/, '日なたの特等席','木漏れ日が揺れるたびに、足元の模様が変わる。','いちばん明るいところに、小さな花が一輪だけ咲いていた。','また見つけられるように、目の前の景色を一枚残した。'],
 [/駅|ホーム/, '最終列車の窓','ガラスの屋根に、電車の灯りが走った。','車窓をひとつずつ追いかけたら、最後の一枚に自分の顔が映っていた。','今日はひと駅ぶん、歩いて帰ろう。'],
 [/運河|デッキ|橋|水辺/, '水面にもうひとつの街','橋の上で、欄干に手を置いた。','向こう岸の灯りが水に映っている。船が一隻通るたびに、街が細かくほどけては元に戻る。','水面の街が静かになるまで、ここにいた。'],
 [/近未来|街区|街路|タワー/, '明かりのともる順番','高架を電車が通り過ぎる。','ガラス張りのタワーに空の色が少し残っていて、そこに一つずつ部屋の明かりが増えていく。','最後まで消えなかった夕焼けは、いちばん上の窓にあった。'],
 [/.*/, '扉の向こうの一行','扉に手をかけたら、小さな紙が一枚落ちてきた。','表には街の地図。裏にはまだ何も書かれていない。','最初の一行を、ここから始めてみる。']
];
export function writing(place,scene,style,thought=''){
  const [,title,first,detail,end]=ideas.find(([pattern])=>pattern.test(place));
  const idea=scene?.match(/着想「(.+?)」/)?.[1]||'';
  const own=thought.trim();
  const text=style===1?[idea||first,detail,own,end]:
    style===2?['この景色を見せたくて、'+place+'から手紙を書いています。',idea||first,own||detail,'もしここに来たら、何がいちばん気になったか教えてください。']:
    ['今日の一枚は、'+place+'から。',idea||first,own||detail,'この景色を選んだ理由は、たぶん明日になっても覚えている。'];
  return {title:style===1?title:style===2?place+'からの手紙':place+'で見つけたもの',body:text.filter(Boolean).join('\n\n')};
}
export function lines(text,limit,measure){
  const glyphs=globalThis.Intl?.Segmenter?[...new Intl.Segmenter('ja',{granularity:'grapheme'}).segment(text)].map(x=>x.segment):Array.from(text);
  const out=[];let current='';
  for(const g of glyphs){
    if(g==='\n'){if(current)out.push(current);current='';continue}
    if(current&&measure(current+g)>limit){
      if(/[。．・？！、」』】）…]/.test(g)&&current.length>1){out.push(current+g);current='';continue}
      out.push(current);current='';
    }
    current+=g;
  }
  if(current)out.push(current);
  return out;
}
export function drawTitle(ctx,text,width,height,serif){
  const measure=s=>ctx.measureText(s).width;
  const max=height>300?140:114;
  let size=max,rows;
  for(;size>14;size-=2){
    ctx.font='bold '+size+'px '+serif;
    rows=lines(text,width,measure);
    if(rows.length*size*1.3>height || !rows.every(r=>measure(r)<=width*1.1))continue;
    if(rows.length>1 && !text.includes('\n')){
      if(size>max*.72 && measure(text)<=width/.72 && rows.length===2)continue;
      if(measure(rows.at(-1))<width*.32){
        const balanced=lines(text,Math.ceil(measure(text)/rows.length+size*.63),measure);
        if(balanced.length===rows.length&&balanced.every(r=>measure(r)<=width))rows=balanced;
      }
    }
    break;
  }
  const y=-(rows.length-1)*size*.65;
  rows.forEach((row,i)=>ctx.fillText(row,0,y+i*size*1.3,width));
  return {rows,size};
}
