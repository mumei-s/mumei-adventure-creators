// The magazine, the organizers’ note thread and the Tower have separate entry paths.
export const support='https://note.com/ss_yr/n/ne9bb9e6f773d';
export const stops=[
  ['slide','青い滑り台','遊具広場で「滑り台で滑る」を押そう。','playground.slide','playground','滑るのは誰が一番？'],
  ['bench','水辺のベンチ','「ベンチでひと休み」を選んで、水面を眺めよう。','park.bench','park','最近書いた、お気に入りの記事は？'],
  ['wheel','運河の観覧車','「観覧車に乗る」→「乗る」で一周したら、印がもらえます。','fair.wheel','ferris-view','てっぺんから次に行きたい場所を探そう。']
];
const district='halloween-exhibition/preview/diorama-city/';
const site={
  organizer:'https://note.com/wakamon_manga/n/nfc674e88b20f',
  mako:'https://note.com/koakumako/n/n8f01a3b3e5e1',
  list:'https://yumenomirai00-collab.github.io/dokisei-roster/?v=3',
  guide:'https://note.com/ss_yr/n/n25eec9b16e76'
};
const trip=window.AtelierJourney;
const stagePath=key=>district+'?'+(key==='fair.wheel'?'area=canal&':'')+'spot='+key+'&festival=1';
export function community({show,make,content,go,action,link,hint,album,map}) {
  const jump=(title,route,cls='sub')=>action(title,()=>go(route),cls);
  const back=(route='join',text='参加方法に戻る')=>jump('← '+text,route,'back');
  function pic(url,cls='scenePic') {
    const img=make('img','',cls);img.src=url;img.alt='';
    return img;
  }
  function menu(...items) {
    const list=make('div','','pickList');
    for(const [img,title,help,path,done] of items) {
      const open=typeof path==='function' ? action('',path,'') : path.startsWith('#') ? jump('',path.slice(1),'') : link('',path,'');
      const copy=make('span');
      copy.append(make('strong',title),make('small',help));
      open.append(pic(img.includes('/')?img:'journey/'+img+'.webp','thumbnail'),copy,make('b',done?'✓':'›'));
      if (done) open.className='stamped';
      list.append(open);
    }
    return list;
  }
  function steps(...items) {
    const list=make('ol','','steps');
    for (const line of items) list.append(make('li',line));
    return list;
  }
  function join(){
    show('join','参加方法');
    content.append(make('p','見るだけ、遊ぶだけなら登録は不要です。','guideCopy'),
      menu(['square','黄金世代の企画に参加','2026年7〜12月に始めた同期も、ほかの世代のサポーターもこちら。','#flags'],
        ['tower','街に自分の部屋を持つ','どの世代のnoteクリエイターも入居できます。','#resident'],
        ['town','まずは遊んでみる','登録なしで運河の街や遊園地へ。',map],
        ['palace','共同マガジンに参加','「魔法の入口🚪」の参加希望を伝える方法。','#magazine']),
      jump('通常版の遊び方を見る','about'),jump('街で使う名前とアバター','profile'),
      hint('企画へのコメント、街への入居、共同マガジンの参加は、それぞれ別の手続きです。'));
  }
  function resident(){
    show('resident','自分の部屋をつくる');
    content.append(pic('journey/tower.webp'),make('h3','部屋を、作品への入口に。'),
      make('p','公開した部屋と本棚は、街の「今日の本棚」で順番に紹介します。読者は部屋を訪ねると花の種をもらえます。自分で育てた花と部屋の行き先を添えた招待状も作れます。','guideCopy'),
      jump('入居する前に温室で遊ぶ','garden'),
      make('p','noteを始めた月は問いません。入居にはnoteのクリエイターIDと、アバターと部屋の画像が各1枚必要です。','guideCopy'),
      steps('「入居用の画像を準備する」でnote IDを入力し、プロンプトをコピー。','自分のキャラ画像と一緒にChatGPTへ。アバターと部屋の画像を1枚ずつ保存。','空室を選び、画像を2枚登録。画面の案内に従って、noteの自己紹介欄に一時コードを入れて本人確認。'),
      link('入居用の画像を準備する　→','tower/#prompt-play','gold'),
      link('もう2枚ある方は空室を選ぶ　→','tower/#prompt-import'),
      link('住人の部屋を見学する','tower/'),hint('入居した部屋は公開されます。公開してよい画像をお使いください。'),back());
  }
  function magazine(){
    show('magazine','共同マガジンへの参加');
    content.append(pic('journey/palace.webp'),make('h3','魔法の入口🚪'),
      steps('noteの通知設定で「クリエイターからの招待・プレゼント」をオンにする。','下の固定記事でルールを確認し、コメント欄に参加希望と書く。','招待が届いたらnoteで参加する。'),
      link('固定記事を開く ↗',site.guide,'gold'),link('マガジンを読む ↗','https://note.com/ss_yr/m/m642b82518aeb'),back());
  }
  function flags(){
    show('flags','黄金世代の広場');
    const count=checkpoints().length;
    content.append(pic('journey/square.webp'),make('h3','2026年下半期 黄金世代'),
      make('p','わかモンさんとこあく まこさんの同期企画を、無名S noteがこの街で応援しています。','guideCopy'),
      menu(['atlas','同期として参加','2026年7〜12月にnoteを始めた方。','#classmates'],
           ['fair','サポーターとして参加','ほかの時期に始めた方も、応援やコラボで参加できます。','#support'],
           [district+'assets/playground.webp','あの日の滑り台　'+count+' / 3','サポーター記事の舞台で遊んで、広場の記念写真を撮ろう。','#rally',count===3]),
      jump('どの世代も歓迎　マンションに入居する','resident','gold'),
      link('無名S noteのサポーター記事を読む ↗',support,'source'),
      link('かなえさんの同期名簿を見る ↗',site.list,'source'),back());
  }
  function cohort(supporting){
    show(supporting?'support':'classmates',supporting?'サポーターとして参加':'同期として参加');
    content.append(pic('journey/square.webp'),make('p',supporting?'2026年下半期以外に始めた方も。応援したい人の記事を読んだり、一緒に街で遊んだり。':'2026年7〜12月にnoteを始めた方へ。まずは「同期です！」の一言でも参加できます。','guideCopy'),
      make('h3',supporting?'応援の気持ちを届けよう':'同期に見つけてもらおう'),
      make('p',supporting?'下の募集記事のどちらかで、サポーターとして応援したい気持ちをコメントしてみましょう。':'どちらかの募集記事にコメントを。世代名のアイデアや、同期に読んでほしい記事のURLも自由に添えられます。','guideCopy'),
      link('わかモンさんの募集記事 ↗',site.organizer,'gold'),
      link('こあく まこさんの募集記事 ↗',site.mako),
      link('かなえさんの同期名簿を見る ↗',site.list,'source'),
      link('無名S noteのサポーター記事を読む ↗',support,'source'),
      jump('街での待ち合わせに誘う','rally'),jump('自分の部屋もつくる','resident'),
      hint('ここでボタンを押しても、コメントの投稿や名簿への登録、入居は行われません。'),back('flags','広場に戻る'));
  }
  function checkpoints(){
    const visits=trip.events();
    return stops.filter(stop=>visits.some(item=>item.zone==='city' && item.id===stop[3].replace('.','-')));
  }
  function rally(){
    show('rally','あの日の滑り台');
    const collected=checkpoints();
    const clear=collected.length===stops.length;
    content.append(make('p','無名S noteと仲間たちが遊んだ青い滑り台へ。ベンチでひと息ついたら、今度は夜の観覧車へ行こう。','guideCopy'),
      link('元になったサポーター記事を読む ↗',support,'source'),
      make('p',clear?'三つの印がそろいました！':'集めた印　'+collected.length+' / 3','challenge'));
    if (clear) content.append(jump('黄金の広場で記念撮影','festivalPhoto','gold'));
    content.append(menu(...stops.map(stop=>[district+'assets/'+stop[4]+'.webp',stop[1],collected.includes(stop)?'印を獲得しました。もう一度遊ぶ':stop[2],stagePath(stop[3]),collected.includes(stop)])),
      hint('遊んだら「黄金広場」で戻ってね。順番は自由。三つの印で限定の写真が開きます。印は今のブラウザに残ります。'),
      jump('待ち合わせの招待状をつくる','invitation'),back('flags','広場に戻る'));
  }
  function invitation(){
    show('invitation','待ち合わせの招待状');
    const choose=make('select');choose.setAttribute('aria-label','待ち合わせ場所');
    stops.forEach(([id,name])=>choose.add(new Option(name,id)));
    const draft=make('textarea');draft.rows=6;draft.setAttribute('aria-label','招待文');
    const status=hint('文章は自由に編集できます。コピーしてから、ご自分で送ってください。');status.setAttribute('role','status');
    const photo=pic(district+'assets/playground.webp');
    function write(){
      const [id,name,,,,question]=stops[choose.selectedIndex];
      photo.src=district+'assets/'+stops[choose.selectedIndex][4]+'.webp';
      draft.value='「魔法の入口🚪」で一緒に遊ぼう！\n待ち合わせは、'+name+'。'+question+'\n\n'+trip.home+'#meet-'+id+'\n\n#2026年下半期黄金世代';
    }
    choose.onchange=write;write();
    content.append(photo,choose,draft,action('招待文とリンクをコピー',async()=>{
       try{await navigator.clipboard.writeText(draft.value);status.textContent='招待文をコピーしました。';}
       catch{draft.focus();draft.select();status.textContent='上の文章を選択してコピーしてください。';}
    },'gold'),status,hint('同じ場所で各自が遊べるリンクです。相手のキャラがリアルタイムで現れる機能はありません。'),back('rally','遊びに戻る'));
  }
  function meet([,title,help,key,image,question]){
    show('meet','待ち合わせの招待状');
    content.append(pic(district+'assets/'+image+'.webp'),make('h3',title+'で待ち合わせ'),make('p',question),make('p',help),link('登録せずにここで遊ぶ　→',stagePath(key),'gold'),jump('黄金世代の広場へ','flags'),jump('参加方法をみる','join'));
  }
  function festivalPhoto(){
    if (checkpoints().length!==3) {rally();return;}
    album({zone:'studio',date:trip.today(),id:'festival',title:'黄金世代の広場',art:'journey/square.webp'});
  }
  return {join,resident,magazine,flags,support:()=>cohort(true),classmates:()=>cohort(false),rally,festivalPhoto,invitation,...Object.fromEntries(stops.map(stop=>['meet-'+stop[0],()=>meet(stop)]))};
}
