import {count,level,trace} from './mirrors.js';
const $=s=>document.querySelector(s), trip=window.AtelierJourney;
const text=(s,t)=>{$(s).textContent=t;};
const key='atelier:observatory:v1';
const toneSeries=[523.25,659.25,783.99,1046.5,1318.51,1568,2093];
const html=(tag,value,cls='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=value;return n;};
const svg=(point,inside)=>'<g transform="translate('+point.map(v=>v*100+50).join(' ')+')">'+inside+'</g>';
const modes=['右上がり','右下がり','通り抜け'];
const where=p=>'左から'+(p[0]+1)+'列目、上から'+(p[1]+1)+'段目';
let board,angles,past,moveCount,active,context,sound=false,store={},persist=true,finishTimer,hintCount;
try{store=JSON.parse(localStorage.getItem(key))||{};if(typeof store!=='object'||Array.isArray(store))store={};}catch{}
function save(){
  store.active=active;
  store[board.id]={angles,past:past.slice(-80),moves:moveCount,best:store[board.id]?.best,hints:hintCount,cleared:!!store[board.id]?.cleared};
  for(const k of Object.keys(store))if(k.startsWith('night-')&&k!=='night-'+trip.today())delete store[k];
  try{localStorage.setItem(key,JSON.stringify(store));}catch{persist=false;}
}
function chime(index,delay=0){
  if(!sound||!context)return;
  const time=context.currentTime+delay;
  const gain=context.createGain(),osc=context.createOscillator();
  osc.frequency.value=toneSeries[index%7];
  gain.gain.setValueAtTime(.001,time);gain.gain.exponentialRampToValueAtTime(.065,time+.015);
  gain.gain.exponentialRampToValueAtTime(.0001,time+.78);
  osc.connect(gain).connect(context.destination);osc.start(time);osc.stop(time+.8);
}
$('#sound').onclick=async()=>{
  try{context??=new (window.AudioContext||window.webkitAudioContext)();await context.resume();sound=!sound;
    text('#sound',sound?'音 ON':'音 OFF');$('#sound').setAttribute('aria-pressed',String(sound));chime(1);
  }catch{text('#sound','音なし');}
};
function clearScene(){
  clearTimeout(finishTimer);document.body.classList.remove('won');
  if($('#sheet').open)$('#sheet').close();
}
function load(index,restart=false){
  clearScene();
  active=index;board=level(index,trip.today());
  const memo=store[board.id];
  const valid=a=>Array.isArray(a)&&a.length===board.initial.length&&a.every(i=>[0,1,2].includes(i));
  const resume=!restart&&valid(memo?.angles)&&!trace(board,memo.angles).win;
  angles=resume?memo.angles.slice():board.initial.slice();
  past=resume&&Array.isArray(memo.past)?memo.past.filter(valid):[];
  moveCount=resume?Number(memo.moves)||0:0;hintCount=resume?Number(memo.hints)||0:0;
  text('#title',(index===count?'✦ ':String(index+1).padStart(2,'0')+'　')+board.title);
  text('#story',board.story);
  const nodes=$('#mirrors');nodes.replaceChildren();
  const sparkles=Array.from({length:95},(_,i)=>'<circle cx="'+(i*131%699)+'" cy="'+(i*401%697)+'" r="'+(i%3+.3)+'" fill="#c9eaff" opacity="'+(.12+(i%5)*.09)+'"/>').join('');
  $('#lamps').innerHTML=sparkles+board.walls.map(p=>svg(p,'<path d="M0-23L24-9 19 14 0 23-24 8-19-15Z" fill="#24324c" stroke="#667895" stroke-width="3"/><path d="M0-23L7-5 24-9M7-5L0 23" fill="none" stroke="#556885" stroke-width="3"/>')).join('');
  board.mirrors.forEach(({point:[x,y]},i)=>{
    const el=html('button','','mirror');
    el.style.left=(x+.5)*100/7+'%';el.style.top=(y+.5)*100/7+'%';
    el.innerHTML='<i></i><b></b>';el.onclick=()=>turn(i);
    nodes.append(el);
  });
  save();paint();
}
function turn(i){
  if(document.body.classList.contains('won'))return;
  past.push(angles.slice());angles[i]=(angles[i]+1)%3;
  moveCount++;chime(i+1);paint(true);
}
function paint(check=false){
  const ray=trace(board,angles);
  const line=ray.path.map(p=>p.map(k=>k*100+50).join(',')).join(' ');
  document.querySelectorAll('#light polyline').forEach(n=>n.setAttribute('points',line));
  $('#sockets').innerHTML=svg(board.start,'<circle r="32" fill="#ffb445" filter="url(#glow)"/><circle r="28" stroke="#f7d666" stroke-width="3" fill="#9e4915"/><circle r="17" fill="#fffcbe"/>'+Array.from({length:12},(_,i)=>'<path d="M0 -32V-42" stroke="#ffd472" stroke-width="4" transform="rotate('+i*30+')"/>').join(''))+
    svg(board.goal,(ray.arrived?'<circle r="39" fill="#71eaff" filter="url(#glow)"/>':'')+'<use href="#door"/>')+
    board.stars.map((p,i)=>svg(p,(ray.lit.has(i)?'<circle r="27" fill="#ffae42" filter="url(#glow)"/>':'')+'<use href="#star" fill="'+(ray.lit.has(i)?'#fff7b4':'#9ae5fe')+'"/>')).join('');
  document.querySelectorAll('.mirror').forEach((m,i)=>{
    m.className='mirror pos'+angles[i];const p=board.mirrors[i].point;
    m.setAttribute('aria-label',where(p)+'の鏡　'+modes[angles[i]]);
    m.classList.toggle('lit',ray.path.some(q=>p.toString()===q.toString()));
  });
  text('#stars','✦ '+ray.lit.size+' / '+board.stars.length);text('#moves',moveCount+' 手');
  text('#hint',ray.win?'扉がひらきました！':ray.arrived?'残りの星も光の道に通そう。':ray.loop?'光が輪になったよ。向きを変えよう。':moveCount?'すべての星を通って、光を青い扉へ。':'金色の枠の鏡を押して、光を星に通そう。');
  $('#undo').disabled=!past.length;
  if(check&&ray.win){
    const memo=store[board.id];const best=memo?.best;
    if(!hintCount)memo.best=Math.min(best||Infinity,moveCount);
    memo.cleared=true;document.body.classList.add('won');
    trip.visit({zone:'sky',id:board.id,title:'天文台の星図「'+board.title+'」',art:'observatory/dome.webp'});
    [0,1,2,4,5].forEach((n,i)=>chime(n,i*.11));
    finishTimer=setTimeout(reward,matchMedia('(prefers-reduced-motion: reduce)').matches?0:860);
  }
  text('#record',store[board.id]?.best?'最短 '+store[board.id].best+' 手':'');
  text('#charts span',Array.from({length:count},(_,i)=>store['sky-'+(i+1)]?.cleared).filter(Boolean).length+' / '+count);
  save();
  if(!persist)text('#story','この端末では進み具合を保存できません。');
}
function show(head,sub){
  clearTimeout(finishTimer);
  $('#inside').replaceChildren(html('h2',head),html('p',sub));
  if(!$('#sheet').open)$('#sheet').showModal();
}
function option(label,fn,cls=''){
  const el=html('button',label,cls);
  el.onclick=fn;$('#inside').append(el);
}
function reward(){
  show('✦　'+board.title+'　✦',moveCount+'手で完成。'+(hintCount?'ヒントを使った回は最短記録に含みません。':'今までの最短は'+store[board.id].best+'手です。'));
  if(active<count)option(active===count-1?'今夜の星図に挑む':'次の星図へ',()=>load(active+1),'brass');
  const photo=html('a','記念の絵はがきをつくる　→');photo.href='../#photo-'+board.id;$('#inside').append(photo);
  option('もう一度挑戦',()=>load(active,true));option('ほかの星図を選ぶ',charts);
}
function charts(){
  show('星図を選ぶ','六つの星図と、毎日変わる一問。途中の手順もこのブラウザに残ります。');
  for(let i=0;i<=count;i++){
    const entry=level(i,trip.today()),m=store[entry.id];
    const label=(i===count?'日替わり':String(i+1).padStart(2,'0'))+'　'+entry.title;
    option(label+'　'+(m?.cleared?'✦ 完成':m?.moves?'続きから':'◇'),()=>load(i),i===active?'brass':'');
  }
}
$('#undo').onclick=()=>{if(!past.length)return;clearScene();angles=past.pop();moveCount=Math.max(0,moveCount-1);paint();};
$('#retry').onclick=()=>load(active,true);
$('#help').onclick=()=>{
  if(document.body.classList.contains('won')){reward();return;}
  const i=board.solution.findIndex((a,i)=>angles[i]!==a);
  if(i<0)return;
  hintCount++;save();
  document.querySelectorAll('.mirror').forEach((el,n)=>el.classList.toggle('help',n===i));
  text('#hint',where(board.mirrors[i].point)+'を「'+modes[board.solution[i]]+'」に。');
};
$('#charts').onclick=$('#mobileCharts').onclick=charts;
$('#close').onclick=()=>$('#sheet').close();
$('#rules').onclick=()=>show('鏡の使い方','金色の太陽から出る光を、水色の星すべてに通して青い扉へ。鏡を押すたび「／ → ＼ → 素通り」の順で切り替わります。岩にぶつかると光が止まります。ヒントを使わずに解くと最短記録に残ります。');
load(new URL(location.href).searchParams.get('chart')==='daily'?count:Number.isInteger(store.active)&&store.active>=0&&store.active<=count?store.active:0);
