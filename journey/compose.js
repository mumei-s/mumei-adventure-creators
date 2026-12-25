import {character,palace} from './album.js?v=4';
import {writing,drawTitle} from './editions.js?v=1';

const serif='"Yu Mincho","Hiragino Mincho ProN","Noto Serif CJK JP",serif';
const sans='"Hiragino Sans",Meiryo,"Noto Sans CJK JP",sans-serif';
function loadImage(url){
  const img=new Image();img.src=url;
  return img.decode().then(()=>img);
}
function picture(c,img,w,h,focus){
  const factor=Math.max(w/img.width,h/img.height);
  const x=(w-img.width*factor)*focus;
  c.drawImage(img,x,(h-img.height*factor)*.5,img.width*factor,img.height*factor);
}
function weather(c,style,seed){
  let value=seed+1;
  const random=()=>{value=Math.imul(1664525,value)+1013904223>>>0;return value/4294967296};
  c.save();
  if(style===1){
    c.fillStyle='#2b173024';c.fillRect(0,0,1920,1080);
    c.globalCompositeOperation='screen';
    for(let i=0;i<94;i++){
      const x=random()*1920,y=random()*1080,r=8+random()*50;
      const glow=c.createRadialGradient(x,y,1,x,y,r);
      glow.addColorStop(0,'#fffcdbbe');glow.addColorStop(.1,'#ffd16a85');glow.addColorStop(1,'#ffaf3500');
      c.fillStyle=glow;c.fillRect(x-r,y-r,2*r,2*r);
      if(i%6===0){
        c.fillStyle='#ffffe9ea';c.beginPath();
        for(let j=0;j<8;j++){
          const a=j*Math.PI/4,length=j%2?r*.07:r*.63;
          c.lineTo(x+Math.cos(a)*length,y+Math.sin(a)*length*1.45);
        }
        c.fill();
      }
    }
  }else if(style===2){
    c.fillStyle='#210d462a';c.fillRect(0,0,1920,1080);
    for(let i=0;i<56;i++){
      c.save();c.translate(random()*1920,random()*1080);
      c.rotate(random()*6);const r=3+random()*23;c.scale(r,r);
      c.fillStyle=i%3?'#ffcbebd9':'#fe8ca9c4';
      c.fill(new Path2D('M0 0 C-.93 -.2 -1 -1 -.18 -1.6 L.03 -1.36 L.28 -1.59 Q1 -.57 0 0'));
      c.restore();
    }
  }else if(style===3){
    c.fillStyle='#0715474d';c.fillRect(0,0,1920,1080);
    c.strokeStyle='#d0f8ff66';c.lineWidth=2;
    c.beginPath();
    for(let i=0;i<680;i++){
      const x=random()*1920,y=random()*1080,h=random()*46;
      c.moveTo(x,y);c.lineTo(x-8,y+h);
    }
    c.stroke();
  }
  c.restore();
}
function lettering(c,state){
  const left=state.format!==1;
  const dark=state.format!==2;
  const g=c.createLinearGradient(left?0:960,0,left?1590:960,left?0:1080);
  if(state.format===0){g.addColorStop(0,'#050c21ed');g.addColorStop(.47,'#091531bd');g.addColorStop(1,'#06163400');}
  if(state.format===1){g.addColorStop(0,'#06163300');g.addColorStop(.55,'#050e2759');g.addColorStop(1,'#031125eb');}
  if(dark){c.fillStyle=g;c.fillRect(0,0,1920,1080)}
  else{
    c.fillStyle='#fff8eaf2';c.fillRect(82,88,980,904);
    c.strokeStyle='#9b6b37';c.lineWidth=2;c.strokeRect(102,108,940,864);
  }
  c.save();
  c.fillStyle=dark?'#ffe09b':'#795020';c.textAlign=left?'left':'center';c.textBaseline='middle';
  c.font='600 50px '+sans;
  const x=left?168:960,y=left?225:571;
  c.fillText(state.label,x,y,left?815:1550);
  if(state.label){
    c.lineWidth=4;c.strokeStyle=c.fillStyle;c.beginPath();
    c.moveTo(left?x:x-150,y+65);c.lineTo(left?x+220:x+150,y+65);c.stroke();
  }
  c.font='600 49px '+sans;
  c.fillText(state.by,x,left?859:944,left?800:1510);
  if(dark){c.shadowColor='#03081ade';c.shadowBlur=19;c.shadowOffsetY=4}
  c.fillStyle=dark?'#fffbed':'#142341';
  c.translate(x,left?545:787);
  drawTitle(c,state.title,left?(dark?982:810):1550,left?443:267,state.format===1?sans:serif);
  c.restore();
}
function compose(canvas,state,image,actor,cover){
  const c=canvas.getContext('2d');
  const w=1920,h=1080;
  c.fillStyle='#19233f';c.fillRect(0,0,w,h);
  picture(c,image,w,h,state.focus);
  weather(c,state.weather,state.seed);
  if(actor){
    const maxH=h*.86*state.size;
    const factor=Math.min(maxH/actor.height,w*.7/actor.width);
    const width=actor.width*factor,height=actor.height*factor;
    const x=(w-width)*state.x,top=(h-height)*state.y;
    c.save();
    c.fillStyle='#08101c60';c.beginPath();
    c.ellipse(x+width*.5,top+height*.987,width*.42,height*.027,0,0,Math.PI*2);c.fill();
    c.imageSmoothingQuality='high';
    c.shadowColor='#120e20a6';c.shadowBlur=27;c.shadowOffsetY=12;
    c.drawImage(actor,x,top,width,height);c.restore();
  }
  if(cover)lettering(c,state);
}
export function workshop({main,$,actions,make,control,say,route,scene,savePicture,download,keep,load,signal,trip}){
  const festival=location.pathname.includes('/preview/town/');
  const place=scene.place||(festival?'ハロウィンの作家街':'魔法の入口');
  const detail=scene.scene||'花の咲く石段と、金色の飾りが輝く宮殿の大門。';
  const initial=writing(place,detail,1);
  const key='draft:'+place.slice(0,100);
  const draft=load(key)||{};
  const player=trip.profile();
  const validLink=/^https:\/\/note\.com\/[a-z0-9_]+(?:\/n\/n[\da-f]+)?(?:[?#].*)?$/i.test(scene.url||'');
  let mode=scene.mode||'cover',bg,extra,actor,dirty=false,revert=null;
  const state={title:initial.title,label:place,by:'',body:initial.body,style:1,format:0,
    weather:1,x:.84,y:.83,size:.76,focus:.5,seed:1,thought:'',visible:true,...draft};
  main.innerHTML=`
  <div class="preview">
    <div class="toggle tabs"><button data-mode="article">記事</button><button data-mode="art">イラスト</button><button data-mode="cover">サムネ</button></div>
    <div class="painting"><canvas width="1920" height="1080" role="img" aria-label="作品のプレビュー"></canvas><span>風景を準備中…</span></div>
    <small class="place"></small>
    <div class="subrow quick"><small class="subject"></small><button class="reframe"></button></div>
  </div>
  <div class="custom">
    <label class="headline">タイトル<input data-bind="title" maxlength="72"></label>
    <div class="texttools">
      <label>書き残したいひとこと<input data-bind="thought" maxlength="350" placeholder="ここで感じたことや出来事"></label>
      <div class="subrow"><select class="kind" aria-label="記事の種類"><option>写真日記</option><option>短い物語</option><option>手紙</option></select><button class="rewrite">下書きを作る</button><button class="undo" hidden>元に戻す</button></div>
      <label>本文（自由に編集できます）<textarea data-bind="body" rows="8" maxlength="16000"></textarea></label>
      <label class="cite"><input class="source" type="checkbox">紹介先を末尾に添える</label>
      <a class="note" href="https://note.com/" target="_blank" rel="noopener noreferrer">noteを開く　↗</a>
      <p class="fine">下書きはこの場所ごとにブラウザ内に保存します。内容を確認してからnoteに貼り付けてください。</p>
    </div>
    <div class="arttools">
      <div class="labels">
        <div class="toggle layouts"><button>夜の光</button><button>映画風</button><button>白い紙</button></div>
        <div class="subrow"><label>小見出し<input data-bind="label" maxlength="50"></label><label>署名<input data-bind="by" maxlength="32" placeholder="任意"></label></div>
      </div>
      <label>仕上げ</label><div class="toggle effects"><button>そのまま</button><button>星明かり</button><button>花びら</button><button>雨</button></div>
      <div class="subrow"><label class="check"><input type="checkbox" class="show">人物を入れる</label><button class="shuffle">光や花の配置</button></div>
      <div class="sliders"><label>大きさ<input type="range" min="25" max="116" aria-label="人物の大きさ" data-scale="size"></label><label>左右<input type="range" min="0" max="100" aria-label="人物の左右位置" data-scale="x"></label><label>上下<input type="range" min="0" max="100" aria-label="人物の上下位置" data-scale="y"></label></div>
      <details class="uploads"><summary>自分の画像を使う・背景の調整</summary>
        <label>背景の位置<input type="range" min="0" max="100" data-scale="focus"></label>
        <div class="subrow"><label class="file">背景を選ぶ<input type="file" accept="image/png,image/jpeg,image/webp" class="background"></label>
        <label class="file">人物を選ぶ<input type="file" accept="image/png,image/jpeg,image/webp" class="figure"></label></div>
        <button class="reset">元の風景と人物に戻す</button>
        <p class="fine">利用できる権利のある画像を選んでください。画像は送信されず、この画面を閉じると解除されます。</p>
      </details>
      <details class="prompt"><summary>ChatGPTで新しく描く</summary>
        <textarea aria-label="イラスト作成用プロンプト" rows="5" readonly></textarea>
        <div class="subrow"><button>プロンプトをコピー</button><a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">ChatGPTを開く ↗</a></div>
        <p class="fine">人物を描くときは、コピーした文と一緒に参考画像をChatGPTに添付してください。この画面の画像は自動で送信されません。</p>
      </details>
    </div>
  </div>`;
  const canvas=$('canvas'),stage=$('.painting'),locationLabel=$('.place');
  let original;
  const fallback=()=>festival?loadImage(route('journey/writers-lane.webp')):palace();
  function backdrop(){
    if(!scene.image)return fallback();
    const image=new URL(scene.image,document.baseURI);
    if(!image.href.startsWith(trip.home)||image.pathname.endsWith('/journey/door.webp'))return fallback();
    return loadImage(image.href).catch(fallback);
  }
  function paint(){
    if(signal.aborted)return;
    const subject=state.visible?(extra||actor):null;
    const pending=state.visible&&!extra&&actor===undefined;
    png.disabled=share.disabled=!bg||pending;
    $('.sliders').hidden=!subject;
    $('.subject').textContent=!state.visible?'風景のみ':extra?'選んだ人物画像':pending?'人物を読み込み中…':
      !actor?'人物画像を読み込めません':player.guest?'無名Sのアバター':'登録したアバター';
    if(!bg)return;
    compose(canvas,state,bg,subject,mode==='cover');
    stage.querySelector('span').hidden=true;
    $('.prompt textarea').value='次の条件で完成イラストを1枚、横16対9で描いてください。\n場所は「'+place+'」。'+detail+'\n'+(state.visible?'人物画像があれば、本人の顔立ち、髪、服、体格、画風を保ち、自然な動作で描く。人物画像がなければ、景色を主役にする。':'人物を描かない。')+'\n'+['自然光','星の光と小さな光の粒','風に舞う花びら','雨上がりの光の反射'][state.weather]+'。'+(state.thought?'着想は「'+state.thought+'」。':'')+(mode==='cover'?'左側に見出しを入れる空間を残す。':'')+'文字、ロゴ、透かしは入れない。';
  }
  function save(){
    dirty=!keep(key,{...state});
    say(dirty?'下書きを保存できません。コピーか画像保存をお使いください。':'');
    paint();
  }
  async function copy(text,field){
    try{await navigator.clipboard.writeText(text);say('コピーしました。');}
    catch{
      const area=field||make('textarea');
      if(!field){area.value=text;$('.texttools').append(area)}
      area.focus();area.select();say('選択した文章をコピーしてください。');
    }
  }
  const png=control('PNGを保存',()=>{if(bg)savePicture(canvas,mode==='cover'?'atelier-cover':'atelier-art')},'gold');
  const share=control('画像を共有',()=>canvas.toBlob(async blob=>{
    try{
      const file=new File([blob],'atelier.png',{type:'image/png'});
      if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file]});
      else download(blob,'atelier.png');
    }catch(e){if(e.name!=='AbortError')download(blob,'atelier.png')}
  }));
  const story=()=>[state.title,state.body,validLink&&state.cite?[scene.author,scene.url].filter(Boolean).join('\n'):''].filter(Boolean).join('\n\n');
  const article=control('記事をコピー',()=>copy(story()),'gold');
  const txt=control('テキスト保存',()=>download(new Blob([story()],{type:'text/plain;charset=utf-8'}),'atelier.txt'));
  function select(){
    for(const item of main.querySelectorAll('[data-mode]'))item.setAttribute('aria-pressed',String(item.dataset.mode===mode));
    const prose=mode==='article';
    $('.headline').hidden=mode==='art';$('.texttools').hidden=!prose;
    $('.arttools').hidden=prose;$('.labels').hidden=mode!=='cover';
    $('.quick').hidden=prose;stage.hidden=prose;
    locationLabel.textContent=place+(prose?'　｜　下書き':'　｜　1920 × 1080');
    $('.reframe').textContent=mode==='cover'?'文字なしにする':'サムネにする';
    $('.undo').hidden=!revert;
    actions.replaceChildren(...(prose?[article,txt]:navigator.canShare?[png,share]:[png,control('記事を書く',()=>change('article'))]));
    paint();
  }
  const change=next=>{mode=next;select();main.scrollTop=0;$('.custom').scrollTop=0;say('')};
  for(const b of main.querySelectorAll('[data-mode]'))b.onclick=()=>change(b.dataset.mode);
  $('.reframe').onclick=()=>change(mode==='cover'?'art':'cover');
  $('.source').checked=Boolean(state.cite);$('.source').onchange=e=>{state.cite=e.target.checked;save()};
  if(!validLink)$('.cite').hidden=true;
  else $('.cite').append(make('small',scene.author||scene.url));
  $('.kind').value=String(state.style);
  // The visible label may be translated, so keep the numeric index.
  $('.kind').selectedIndex=state.style;
  $('.kind').onchange=e=>{state.style=e.target.selectedIndex;save()};
  function inputs(){
    for(const input of main.querySelectorAll('[data-bind]')){
      const k=input.dataset.bind;
      input.value=state[k];input.oninput=()=>{state[k]=input.value;save()};
    }
  }
  $('.rewrite').onclick=()=>{
    revert={title:state.title,body:state.body};$('.undo').hidden=false;
    Object.assign(state,writing(place,detail,state.style,state.thought));inputs();save();
  };
  $('.undo').onclick=()=>{if(revert)Object.assign(state,revert);revert=null;$('.undo').hidden=true;inputs();save()};
  $('.show').checked=state.visible;
  $('.show').onchange=e=>{state.visible=e.target.checked;save()};
  for(const [selector,key] of [['.effects','weather'],['.layouts','format']]){
    const buttons=[...$(selector).children],sync=()=>buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===state[key])));
    buttons.forEach((b,i)=>b.onclick=()=>{state[key]=i;sync();save()});sync();
  }
  $('.shuffle').onclick=()=>{if(!state.weather){$('.effects button:nth-child(2)').click()}state.seed++;save()};
  for(const slider of main.querySelectorAll('[data-scale]')){
    const k=slider.dataset.scale;
    slider.value=state[k]*100;slider.oninput=()=>{state[k]=+slider.value/100;save()};
  }
  $('.prompt button').onclick=()=>copy($('.prompt textarea').value,$('.prompt textarea'));
  for(const kind of ['background','figure']){
    const input=$('.'+kind);
    input.onchange=async()=>{
      const file=input.files[0];if(!file)return;
      if(!/^image\/(?:webp|png|jpeg)$/.test(file.type)||file.size>18000000){say('18MB以下のPNG・JPEG・WebPを選んでください。');return}
      const url=URL.createObjectURL(file);
      try{
        const image=kind==='figure'?await character({avatar:url}):await loadImage(url);
        if(signal.aborted)return;
        if(!image)throw new Error('image');
        if(kind==='background')bg=image;
        else{extra=image;state.visible=$('.show').checked=true}
        select();say('選んだ画像はこの画面だけで使います。');
      }catch{say('読み込めない画像です。別の画像を選んでください。')}
      finally{URL.revokeObjectURL(url);input.value=''}
    };
  }
  $('.reset').onclick=()=>{bg=original;extra=null;select();say('')};
  inputs();select();
  // Use the same registered art and the same single frame as the album.
  // A visitor borrows the host's appearance, never the host's byline.
  character(player).catch(()=>null).then(frame=>{
    if(signal.aborted)return;
    actor=frame||null;
    // A walking sheet has much smaller frames than a standalone illustration.
    // Position the first frame on the path, clear of the gate and its railing.
    if(actor&&!extra){
      if(!draft.size){
        state.size=Math.max(.25,Math.min(.76,Math.round(200*actor.height/(1080*.86))/100));
        $('[data-scale=size]').value=state.size*100;
      }
      if(!scene.image&&!festival&&draft.x==null&&actor.width<actor.height*.5){
        state.x=.69;
        $('[data-scale=x]').value=state.x*100;
      }
    }
    paint();
  });
  backdrop().then(image=>{
    if(signal.aborted)return;
    if(!image)throw new Error('backdrop');
    original=image;
    if(!bg)bg=image;
    select();
  }).catch(()=>{stage.querySelector('span').textContent='背景を選び直してください。'});
}
