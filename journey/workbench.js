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
export async function create({collab,sheet,box,root,scene={},signal}){
  const route=path=>new URL(path,root).href;
  sheet.innerHTML='<section><header><button class="back">‹ 戻る</button><h2>この場所でつくる</h2><button class="exit">終了</button></header><main></main><footer><output role="status" aria-live="polite"></output><div class="actions"></div></footer></section>';
  const $=sel=>sheet.querySelector(sel), main=$('main'),actions=$('.actions');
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
  if(collab)$('h2').textContent='コラボ絵をつくる';
  const start=collab?(await import('./collab.js?v=1')).collaborate:(await import('./compose.js?v=3')).workshop;
  if(signal.aborted)return;
  await start({$,main,say,actions,control,make,route,scene,savePicture,download,keep,load,trip,signal});
  $('.back').focus({preventScroll:true});
}
