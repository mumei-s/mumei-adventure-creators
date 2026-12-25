import {choices,example,recipe,draw,sheet as atlas,swatches} from './figure.js?v=1';
import {workshop} from './compose.js?v=1';
const trip=window.AtelierJourney;
const memory=new Map();
function keep(key,value){
  memory.set(key,value);
  try{localStorage.setItem('atelier-studio:'+key,JSON.stringify(value));return true;}catch{return false;}
}
function load(key){
  try{return JSON.parse(localStorage.getItem('atelier-studio:'+key))??memory.get(key);}catch{return memory.get(key);}
}
function make(tag,text,cls){
  const node=document.createElement(tag);
  if(text)node.textContent=text;
  if(cls)node.className=cls;
  return node;
}
function control(label,fn,cls){
  const n=make('button',label,cls);n.type='button';n.onclick=fn;return n;
}
export function create({sheet,box,root,scene,mode,signal}){
  let dispose;
  const route=path=>new URL(path,root).href;
  function open(type){
    dispose?.();
    const active=new AbortController();
    dispose=()=>active.abort();
    const avatar=type==='avatar';
    sheet.innerHTML='<section><header><button class="back">‹ 戻る</button><h2></h2><button class="exit">終了</button></header><main></main><footer><output role="status" aria-live="polite"></output><div class="actions"></div></footer></section>';
    const $=sel=>sheet.querySelector(sel), main=$('main'),actions=$('.actions');
    $('h2').textContent=avatar?'アバター工房':'この場所でつくる';
    $('.back').onclick=()=>box.close();
    $('.exit').onclick=()=>{box.close();window.AtelierNav?.end()};
    const say=text=>$('output').textContent=text;
    function download(blob,name){
      if(!blob){say('保存できませんでした。画像をもう一度選んでください。');return}
      const a=make('a');a.href=URL.createObjectURL(blob);a.download=name;
      sheet.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(a.href),60000);
      say('保存先を確認してください。');
    }
    const savePicture=(canvas,name)=>canvas.toBlob(blob=>download(blob,name+'.png'),'image/png');
    const context={$,box,sheet,main,say,actions,control,make,route,open,scene,savePicture,download,keep,load,trip,signal:active.signal};
    if(avatar)wardrobe(context);else workshop(context);
    main.scrollTop=0;
    $('.back').focus({preventScroll:true});
  }
  signal.addEventListener('abort',()=>dispose?.(),{once:true});
  open(mode);
}
function wardrobe({$,box,main,say,actions,control,make,route,open,savePicture,keep,load,signal}){
  const player=trip.profile(),saved=load('avatar');
  const design=recipe(saved?.look||player.design||example);
  main.className='wardrobe';
  main.innerHTML=`
    <div class="mirror">
      <div class="catwalk"><canvas width="480" height="675" role="img" aria-label="歩くアバターの見本"></canvas></div>
      <div class="toggle poses"><button>正面</button><button>横向き</button><button>後ろ</button><button class="play">歩く</button></div>
    </div>
    <div class="custom">
      <div class="intro"><strong>どんな姿で街を歩く？</strong><button class="shuffle">おまかせ</button></div>
      <div class="options"></div>
      <label>呼び名（任意）<input class="name" maxlength="24" placeholder="街で使う名前"></label>
      <div class="subrow"><button class="solo">全身のPNGを保存</button><button class="atlas">歩行シートを保存</button></div>
      <a class="own">自分の絵からつくる・入居する　›</a>
      <p class="fine"></p>
    </div>`;
  $('.catwalk').style.backgroundImage='linear-gradient(#14234950,#29204c36),url("'+route('tower/assets/clockwork-city.webp')+'")';
  const name=$('.name');
  name.value=saved?.name??(player.guest&&player.name!=='ゲスト'?player.name:'');
  $('.own').href=route('tower/#prompt-play');
  $('.fine').textContent=player.guest?'入居前はこのブラウザで使えます。公開登録は行いません。':'お部屋のアバターはそのままです。こちらの姿は作品に使えます。';
  const c=$('.catwalk canvas'),buttons=[...main.querySelectorAll('.poses button')];
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let row=0,walking=!reduced.matches,frame=0,last=0;
  function render(t){
    if(signal.aborted)return;
    if(!t||t-last>=33){
      last=t||0;
      const time=(t||0)/1000;
      draw(c,design,{row,walk:walking,phase:walking?time*6.8:reduced.matches?0:time*2,blink:!reduced.matches&&time>0&&time%4.7<.11});
    }
    if(t)frame=requestAnimationFrame(render);
  }
  function pose(){
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i<3?i===row:walking)));
    buttons[3].textContent=walking?'止める':'歩く';
    render(0);
  }
  buttons.forEach((b,i)=>b.onclick=()=>{if(i===3)walking=!walking;else row=i;pose()});
  signal.addEventListener('abort',()=>cancelAnimationFrame(frame),{once:true});
  pose();frame=requestAnimationFrame(render);
  const groups=[];
  const next=make('div','','next');
  function update(){
    for(const [key,items] of groups)items.forEach((item,i)=>item.setAttribute('aria-pressed',String(i===design[key])));
    render(0);next.replaceChildren();say('');
  }
  for(const [key,label,options] of choices){
    const group=make('div','','pick'),row=make('div','',swatches[key]?'colors':'styles');
    group.append(make('strong',label),row);
    const items=options.map((text,i)=>{
      const chip=control(swatches[key]?'':text,()=>{design[key]=i;update()});
      chip.setAttribute('aria-label',label+'・'+text);chip.title=text;
      if(swatches[key])chip.style.setProperty('--swatch',swatches[key][i]);
      row.append(chip);return chip;
    });
    groups.push([key,items]);$('.options').append(group);
  }
  $('.shuffle').onclick=()=>{for(const [k,,values] of choices)design[k]=Math.floor(Math.random()*values.length);update()};
  name.oninput=()=>next.replaceChildren();
  $('.solo').onclick=()=>{
    const board=make('canvas');board.width=board.height=1280;draw(board,design,{row});savePicture(board,'atelier-avatar');
  };
  $('.atlas').onclick=()=>savePicture(atlas(design,320),'atelier-walk');
  $('.custom').append(next);
  function save(){
    const label=name.value.trim();
    const stored=keep('avatar',{name:label,look:{...design}});
    if(player.guest){
      const avatar=atlas(design).toDataURL('image/webp',.93);
      trip.setGuest({noteId:player.noteId,name:label||'ゲスト',avatar,design:{...design}});
      window.dispatchEvent(new Event('atelier:costume'));
    }
    const ok=stored&&trip.persistent;
    say(!ok?'保存容量が足りません。PNGを保存してください。':player.guest?'この姿を保存しました。':'作品用の姿を保存しました。');
    return ok;
  }
  const wear=control(player.guest?'この姿で歩く':'作品用に保存',()=>{
    if(!save())return;
    next.replaceChildren();
    if(player.guest){
      const enter=make('a','アバターを入居に使う　›');
      enter.href=route('tower/?costume=1#prompt-import');next.append(enter);
      if(location.pathname.includes('/diorama-city/')||location.pathname.includes('/tower/')){box.close();return}
      const street=make('a','近未来街区へ　›','gold');street.href=route('halloween-exhibition/preview/diorama-city/');
      next.prepend(street);main.scrollTop=main.scrollHeight;
      next.scrollIntoView({block:'nearest'});
      say('保存しました。行き先を選んでください。');
    }
  },'gold');
  actions.append(wear,control('この姿で作品を作る',()=>{save();open('create')}));
  update();
}
