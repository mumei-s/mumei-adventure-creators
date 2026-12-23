// A program is a destination with its own entry rules, never a roster.
// id is permanent, 'from' and 'until' are optional Japan dates (inclusive).
export const programs=[
  {id:'golden-2026',section:'企画応援',title:'2026年下半期 黄金世代',image:'journey/square.webp',description:'同期の募集記事、サポーターの参加方法、滑り台の思い出を巡る三つの印。',href:'#flags',label:'黄金世代の広場へ'},
  {id:'koc-2026',section:'こあく まこ 主催',title:'キング・オブ・コミュ障2026',image:'journey/koc.webp',description:'大会ガイド、審査員の記事とみんなのエピソード。まだ出会っていない一篇を引いてみよう。',href:'#koc',label:'コミュ障ツールと記事へ'},
  {id:'greenhouse',section:'街の暮らし',title:'窓辺の温室',image:'journey/glasshouse.webp',description:'窓辺で花を育て、集めた宝物を飾る。お気に入りの景色を招待状にしてみよう。',href:'#garden',label:'温室へ'},
  {id:'night-sky',section:'毎日更新',title:'屋上からの挑戦状',image:'observatory/dome.webp',description:'鏡を回して、すべての星と扉を結ぼう。今夜の星図は日本時間の午前0時に切り替わります。',href:'observatory/?chart=daily',label:'日替わりの星図で遊ぶ'},
  {id:'halloween-2026',section:'展示アーカイブ',archive:true,title:'ハロウィン 2026',image:'journey/halloween.webp',description:'当時の参加者の家と仮装作品を保存した別企画です。マンションの入居とは別にご覧いただけます。',href:'halloween-exhibition/preview/?theme=halloween',label:'過去の作品を読む',extra:['作家街の家を訪ねる','halloween-exhibition/preview/town/?area=creators']}
];
export function status(item,day) {
  if(item.archive||item.until&&day>item.until)return 'archive';
  return item.from&&day<item.from?'soon':'now';
}
export function festival({show,make,content,go,action,link,hint}){
  const navigate=(label,url,cls)=>url.startsWith('#')?action(label,()=>go(url.slice(1)),cls):link(label,url,cls);
  function events(){
    show('events','企画の広場');
    const top=make('div','','eventHall');
    top.append(make('strong','時計塔の掲示板'),make('span','好きな企画から、ひとつずつ。'));
    const tabs=make('div','','eventTabs'),list=make('div','','programs');
    const day=window.AtelierJourney.today();
    const choices=[['now','遊べる企画'],['soon','予告'],['archive','過去の企画']];
    function display(selected) {
      list.replaceChildren();tabs.replaceChildren();
      for(const [key,name] of choices){
        const rows=programs.filter(e=>status(e,day)===key);
        if(!rows.length)continue;
        const tab=action(name,()=>display(key),'filter');
        tab.setAttribute('aria-pressed',String(key===selected));tabs.append(tab);
        if(key!==selected)continue;
        for(const entry of rows){
          const card=make('section','','program');
          const photo=make('img');photo.src=entry.image;photo.alt='';
          const info=make('div');
          info.append(make('small',entry.section),make('h3',entry.title));
          if(entry.from||entry.until)info.append(make('small',(entry.from||'')+' 〜 '+(entry.until||'')));
          info.append(make('p',entry.description));
          card.append(photo,info);
          if(key!=='soon'){
            card.append(navigate(entry.label+'　→',entry.href,'sub'));
            if(entry.extra)card.append(navigate(entry.extra[0]+'　→',entry.extra[1],'sub'));
          }
          list.append(card);
        }
      }
    }
    display(choices.find(([key])=>programs.some(p=>status(p,day)===key))[0]);
    content.append(top,tabs,list,action('通常版を見に行く',()=>go('about')));
  }
  function about(){
    show('about','魔法の入口　通常版');
    const top=make('div','','eventHall everyday');
    top.append(make('strong','この街の暮らし方'),make('span','無名S note Atelier'));
    content.append(top,make('p','窓の明かりは、そこに住むクリエイターの目印。気になる部屋を開けて、本棚の一冊から読んでみませんか。'),
      link('作品の宮殿で通常版の紹介を読む　→','halloween-exhibition/preview/?theme=normal','gold'),
      action('住人を探して部屋へ',()=>go('people')),link('屋上で星のパズルに挑戦','observatory/'),
      action('入居の手順を見る',()=>go('resident')),action('共同マガジンに参加する',()=>go('magazine')),
      link('「魔法の入口」固定記事を読む ↗','https://note.com/ss_yr/n/n25eec9b16e76','source'),
      hint('ハロウィンの作品と作家街は過去の企画に残しています。通常版の作品掲載とマンションへの入居も、それぞれ別です。'),
      action('企画の広場へ',()=>go('events')));
  }
  return {events,about};
}
