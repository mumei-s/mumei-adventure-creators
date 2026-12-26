// Optional starting points. These use Tower's own backdrops, never a visitor's
// saved avatar or another creator's uploaded room image.
const themes={
  lobby:['玄関の小さな物語','真鍮の鍵','夜のロビー。自動ドアの先で何かが光った。','鍵の持ち主を待つラウンジの窓辺。暖色の輪形照明と大理石の反射。','#f4cf90'],
  sky:['青い時間のエッセイ','街の灯り','この街を初めて上から見た日のこと。','青い宵のパノラマ窓に灯りが映る。街の奥へ流れる光の列。','#a3e1fb'],
  concierge:['小さな発見','四つの画面','同じ時刻、四つの画面に映った小さな出来事。','木のカウンターに残る光と、四つのモニターで同時に動く街。','#95e6d4'],
  driveway:['雨の日の一コマ','水たまり','待ち合わせまで、あと五分。','雨がやんだ瞬間、石畳の水たまりに街の灯りが映る。','#b5dbff'],
  bicycle:['寄り道日記','自転車のベル','帰り道、自転車のベルが短く鳴った。','木陰に止めた一台の自転車、ハンドルとベルに夕日が差す。','#b3ead3'],
  parking:['ドライブの思い出','助手席','助手席に広げたのは、昔使っていた地図。','静かな地下駐車場。助手席に開いた地図、遠くへ伸びる誘導灯。','#ffcc94'],
  parkingTower:['街の夜景','ヘッドライト','屋上で車を止め、古い地図を開いてみた。','立体駐車場の開口部から深い青の街へ、続いていく光の軌跡。','#c8b7f7'],
  motorcycle:['出発の朝','ヘルメット','誰も起きていない時間に、そっとエンジンをかけた。','金色の街灯が光るボディと、出発前のヘルメット。','#ffcc99'],
  boiler:['裏方の仕事','温度計','朝のシャワーを支える、地下の小さな音。','温度計と配管に反射する暖かなライト。奥で水蒸気がほどける。','#ffaf88'],
  seismic:['建物の舞台裏','積層ゴム','足元でこの建物を支えているもの。','手すりの先の黒い積層ゴムと銀色のダンパー。静かに差す見学通路の光。','#b6dbff'],
  owner:['創作の原点','机のノート','この机で最初に書いた一行。','最上階の大窓に映る夜景。見開きのノートと真鍮のペン。','#f3dc9c']
};

// Date changes on the next visit. No clock timer, requests or saved history.
const nextLines = {
  lobby:['真鍮の鍵に、私の名前が刻まれていた。','拾った鍵で開く扉は、どこにも見当たらない。'],
  sky:['窓の下で、街の灯りがひとつずつ目を覚ます。','運河に映る街の方が、少しだけ明るかった。'],
  concierge:['どのモニターにも、同じ青い傘が映っていた。','画面のすみで、小さな手がこちらに振られた。'],
  driveway:['水たまりの中にだけ、満月が残っていた。','雨のにおいが消える前に、伝えたいことがある。'],
  bicycle:['ベルを二度鳴らす。あの頃の合図だ。','いつもの自転車で、知らない橋を渡ってみた。'],
  parking:['助手席の地図に、見覚えのない赤い丸がある。','助手席を空けたまま走る、最後の夜だ。'],
  parkingTower:['川向こうの灯りが、ゆっくりと橋を渡ってきた。','遠くの車列を見送ってから、鍵を回した。'],
  motorcycle:['ヘルメットに、夜明けの空が映り込んだ。','二つ目のヘルメットに、小さな手紙が入っていた。'],
  boiler:['細い配管をたどると、誰かの朝につながる。','温度計の針が動いた。街が起きる時間だ。'],
  seismic:['揺れを受け止めるものは、街の底に隠れている。','橋を一本、地下に架けるとしたら。'],
  owner:['書き直す前の一行が、今も忘れられない。','机の上に残ったのは、最初のノート一冊だ。']
};
function todaysLine(id,first){
  const day=Math.floor((Date.now()+9*3600000)/86400000);
  return [first,...nextLines[id]][day%3];
}

// Tiny engravings are drawn once, in the colour of each room's light.
const engravings={
  lobby:'M61 20a14 14 0 1 0-20 20 14 14 0 1 0 20-20ZM53 24a5 5 0 1 0 1 1M39 37 12 64l5 5 5-5 5 5 5-5-5-5 5-5 5 5 5-5-5-5 9-9M31 39l12 12',
  sky:'M9 61h62M14 57V43h8v14m3 0V30h9v27m3 0V38h7v19m3 0V24h10v33m-5-33V13m8 44V34h7v23M21 17q-3 12 10 11a10 10 0 0 1-10-11ZM13 66h27m5 0h14',
  concierge:'M11 20h58v35H11ZM39 20v35M11 37h58M32 55l-3 7h22l-3-7M22 62h35M16 32l6-6 4 4 4-2 4 4m12 16h15m-15-5h8M17 42h16v8H17ZM44 31h20m-16-4h10',
  driveway:'M39 11c-4 9-15 18-15 28a15 15 0 0 0 30 0c0-9-10-18-15-28ZM30 39q0 8 8 9M21 45C-15 63 96 63 58 45M15 48C-21 70 99 71 66 48',
  bicycle:'M8 51a13 13 0 1 0 26 0 13 13 0 1 0-26 0M46 51a13 13 0 1 0 26 0 13 13 0 1 0-26 0M21 51l12-18h20L40 51H21ZM40 51 29 26h-5 11M59 51 50 22h8q8 0 5 6M37 51h6m-3 0 3 5h4',
  parking:'M11 25l19-7 20 7 19-7v37l-19 7-20-7-19 7ZM30 18v37m20-30v37M16 49l8-14 14 9 5-8 10 4 9-11m-4 0h5v5',
  parkingTower:'M8 57h64M16 57 21 41h38l5 16M12 40h56M18 40l5-15h34l5 15M14 24h52M24 49h9m14 0h9M27 32h26m-32 30h38',
  motorcycle:'M13 38C14 21 28 12 42 13c17 1 27 14 25 34L52 60H18l-5-6V38ZM15 34h33a5 5 0 0 1 0 10L15 49ZM40 13 23 27h18m17 5 6-1M42 39h3M23 54h8M8 66h58',
  boiler:'M18 39a22 22 0 1 0 44 0 22 22 0 1 0-44 0M23 40a17 17 0 1 1 34 0M40 39l11-12M37 39a3 3 0 1 0 6 0 3 3 0 1 0-6 0M40 22v5m-15 5 4 2m5 16h12M33 60v6h14v-6',
  seismic:'M12 20h56v6H12ZM12 56h56v6H12ZM22 26v30m36-30v30M16 32h48M16 50h48M7 41h18l4-5 6 9 5-12 6 14 6-6h21',
  owner:'M9 22q16-5 31 3 14-7 31-3v39q-15-4-31 3-14-7-31-3ZM40 25v39M16 30l17 3m-17 5 17 3M16 46l12 2M50 50l3-13 19-26 5 4-19 28ZM53 37l5 6'
};
function engraving(id){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 80 80');
  svg.setAttribute('aria-hidden','true');
  const line=document.createElementNS(svg.namespaceURI,'path');
  line.setAttribute('d',engravings[id]);
  svg.append(line);return svg;
}

const tag=(type,cls,text='')=>{const el=document.createElement(type);el.className=cls;el.textContent=text;return el;};
function launch(data){
  const cta=tag('button','ink-open','ここで作る');
  cta.type='button';cta.setAttribute('aria-label','ここで作る');
  cta.append(tag('small','','記事・絵・サムネ'));
  cta.addEventListener('click',()=>window.AtelierCreate.open(data));
  return cta;
}
export function bindRoomDesk({controls,room,address,publicRoom,setting}){
  const source={...setting,place:address};
  if(publicRoom && room.noteId){
    source.author=room.noteId==='ss_yr'?'無名S note':room.profile.name||room.noteId;
    source.url='https://note.com/'+room.noteId;
  }
  controls.append(launch(source));
}
export function bindStudio({id,space,stage,controls,details,nav}){
  const [genre,motif,first,scene,color]=themes[id];
  const idea=todaysLine(id,first);
  const image='./assets/'+space.image+'.webp';
  const data={place:space.title,scene:space.scene+scene,image};
  stage.closest('dialog').style.setProperty('--ink-light',color);
  stage.closest('dialog').style.setProperty('--backdrop','url("./assets/'+space.image+'.webp")');
  // Leave the pad centred in its own uninterrupted hit zone.
  const shortcuts=tag('div','ink-shortcuts');
  const route=tag('button','ink-route','館内移動　›');
  route.type='button';
  route.addEventListener('click',()=>{
    const dialog=stage.closest('dialog');
    if(dialog.dataset.info==='closed')dialog.querySelector('#shared-info').click();
    nav.querySelector('[aria-current]')?.focus({preventScroll:true});
    nav.scrollIntoView({block:'start',behavior:'instant'});
  });
  shortcuts.append(launch(data),route);
  controls.append(shortcuts);

  const hook=tag('button','ink-idea');
  hook.type='button';
  hook.append(engraving(id),tag('small','',genre+'　・　'+motif),tag('strong','',idea),tag('span','','この場面で記事を書く　›'));
  hook.addEventListener('click',()=>window.AtelierCreate.open({...data,mode:'article',scene:data.scene+'　着想「'+idea+'」'}));
  details.prepend(hook);

  // Anchor light and reflections to the floor instead of the viewport.
  const light=tag('div','scene-light');
  light.setAttribute('aria-hidden','true');
  for(let i=0;i<3;i++)light.append(tag('i',''));
  stage.append(light);
}
