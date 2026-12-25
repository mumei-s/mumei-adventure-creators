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
const tag=(type,cls,text='')=>{const el=document.createElement(type);el.className=cls;el.textContent=text;return el;};
function launch(data){
  const cta=tag('button','ink-open','ここで作る');
  cta.type='button';cta.setAttribute('aria-label','ここで作る');
  cta.append(tag('small','','記事・絵・サムネ'));
  cta.addEventListener('click',()=>window.AtelierCreate.open(data));
  return cta;
}
export function bindRoomDesk({controls,room,address,publicRoom}){
  const source={place:address,scene:'星灯りのマンションで、作家の本棚から一冊を手に取る。ガラス窓と夜の街、机に開いたノート。',image:'./assets/story.webp'};
  if(publicRoom && room.noteId){
    source.author=room.noteId==='ss_yr'?'無名S note':room.profile.name||room.noteId;
    source.url='https://note.com/'+room.noteId;
  }
  controls.append(launch(source));
}
export function bindStudio({id,space,stage,controls,details,nav}){
  const [genre,motif,idea,scene,color]=themes[id];
  const image='./assets/'+space.image+'.webp';
  const data={place:space.title,scene:space.scene+scene,image};
  stage.closest('dialog').style.setProperty('--ink-light',color);
  stage.closest('.shared-viewport').style.setProperty('--backdrop','url("./assets/'+space.image+'.webp")');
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
  hook.append(tag('small','',genre+'　・　'+motif),tag('strong','',idea),tag('span','','この場面で記事を書く　›'));
  hook.addEventListener('click',()=>window.AtelierCreate.open({...data,mode:'article',scene:data.scene+'　着想「'+idea+'」'}));
  details.prepend(hook);

  // Anchor light and reflections to the floor instead of the viewport.
  const light=tag('div','scene-light');
  light.setAttribute('aria-hidden','true');
  for(let i=0;i<3;i++)light.append(tag('i',''));
  stage.append(light);
}
