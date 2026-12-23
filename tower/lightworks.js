// Each lamp is one playable spot. The private atelier is never required to finish the tower.
export const lamps = {
  lobby:        {name:'鍵の落とし物', clue:'鍵の札をそろえると、住人から招待状が届くよ。', icon:'key',     spot:[65,30], game:'match', deck:['key','bell','moon'], glow:'#ffcb6d'},
  sky:          {name:'窓辺の星図', clue:'夜空の印を結んで、窓辺に星座を浮かべよう。',   icon:'star',    spot:[42,30], game:'trace', route:[0,4,6,7,3], glow:'#acdaff'},
  concierge:    {name:'夜の郵便仕分け', clue:'封筒の印をそろえて、今夜の郵便を仕分けよう。',icon:'letter', spot:[43,36], game:'match', deck:['letter','pen','book','star'], glow:'#85ffe1'},
  driveway:     {name:'雨粒の道', clue:'雨上がりの玄関に、しずくの道を描こう。',     icon:'rain',    spot:[56,41], game:'trace', route:[5,1,0,4,3,7], glow:'#96dbff'},
  bicycle:      {name:'車輪の調律', clue:'隣り合う歯車を回して、車輪の印をそろえよう。',   icon:'wheel',   spot:[45,37], game:'dial',  target:[3,1,4], glow:'#b9f196'},
  motorcycle:   {name:'点火回路', clue:'火花が出口まで届くように、回路をつなごう。',     icon:'bolt',    spot:[50,37], game:'pipe',  path:[0,1,2,5,4,3,6,7,8], glow:'#ffb87c'},
  parking:      {name:'誘導灯の道', clue:'順番に灯りをつけて、地下の帰り道を照らそう。',   icon:'arrow',   spot:[44,38], game:'trace', route:[6,3,1,2,4,8,5], glow:'#ffe482'},
  parkingTower: {name:'昇降機の配線', clue:'上へ下へ、昇降機の電気の道をつなごう。', icon:'lift',    spot:[53,39], game:'pipe',  path:[0,3,6,7,4,1,2,5,8], glow:'#60ecde'},
  boiler:       {name:'湯気の通り道', clue:'管を回して、ボイラーの熱を上の階へ届けよう。', icon:'steam',   spot:[55,37], game:'pipe',  path:[0,3,6,7,8,5,4,1,2], glow:'#ff9d70'},
  seismic:      {name:'ゆれを静める', clue:'模型の針を金の印に合わせて、ゆれを静めよう。', icon:'wave',    spot:[60,43], game:'dial',  target:[2,4,1,3], glow:'#96d5ff'},
};
const spots = Object.keys(lamps);
const starPoints=[[42,41],[142,33],[258,37],[59,120],[158,104],[260,114],[39,189],[145,184],[247,183]];
const symbols = {
  key: ['鍵','M19 10a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM10.5 13.5 3 21m1.8-1.8 2 2m.3-4.3 2 2M15 9h.2'],
  bell: ['鈴','M3 18q3-3 3-8a6 6 0 1 1 12 0q0 5 3 8H3ZM10 21q2 2 4 0M12 2v2M7 14h10'],
  moon: ['月','M12 2a10 10 0 1 0 10 12Q9 16 12 2ZM18 2v7m-3-3h6'],
  star: ['星','M12 1q1 10 11 11-10 1-11 11Q11 13 1 12 11 11 12 1ZM4 4l1 1m14 14 1 1M20 4l-1 1M4 20l1-1'],
  letter: ['手紙','M2 5h20v14H2zM2 5l10 9L22 5M2 19l7-7m6 0 7 7'],
  pen: ['万年筆','M3 21l4-12 9-4 3 3-4 9-12 4Zm0 0 8-8m1-3 2 2m3-9 4 4'],
  book: ['本','M12 7q-5-4-10-2v14q5-2 10 2 5-4 10-2V5q-5-2-10 2v14M5 9l4 1m6 0 4-1'],
  rain: ['しずく','M12 2C9 7 5 11 5 15a7 7 0 1 0 14 0q0-3-7-13ZM8 14q0 4 4 4'],
  wheel: ['車輪','M2 12a10 10 0 1 0 20 0 10 10 0 0 0-20 0Zm0 0h20M12 2v20M5 5l14 14M5 19 19 5'],
  bolt: ['稲妻','M14 2 4 14h7l-1 8 10-13h-7z'],
  arrow: ['矢印','M2 12h19m-7-7 7 7-7 7M4 7h5M4 17h5'],
  lift: ['昇降機','M4 3h16v18H4zM9 10l3-4 3 4m-6 4 3 4 3-4'],
  steam: ['湯気','M5 15c5-5-4-6 1-11m5 11c5-5-4-6 1-11m5 11c5-5-4-6 1-11M2 17q10 8 20 0'],
  wave: ['波','M1 12h5l2-7 4 14 4-14 2 7h5M4 22h16'],
};
function node(tag,cls='',text=''){
  const item=document.createElement(tag);
  item.className=cls;item.textContent=text;
  return item;
}
function svg(name,attrs){
  const item=document.createElementNS('http://www.w3.org/2000/svg',name);
  for(const [key,val] of Object.entries(attrs))item.setAttribute(key,val);
  return item;
}
function icon(id){
  const item=svg('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-linecap':'round','stroke-linejoin':'round','stroke-width':1.6,'aria-hidden':true});
  item.append(svg('path',{d:symbols[id][1]}));return item;
}
function action(cls,label,click){
  const button=node('button',cls,label);button.type='button';button.addEventListener('click',click);return button;
}
function link(cls,label,href){
  const item=node('a',cls,label);item.href=href;return item;
}
function shuffle(values){
  for(let n=values.length-1;n>0;n--){
    const k=Math.floor(Math.random()*(n+1));
    [values[k],values[n]]=[values[n],values[k]];
  }
  return values;
}
function panel(title,signal){
  const dialog=node('dialog','lamp-panel');
  dialog.setAttribute('aria-label',title);
  const bar=node('header','lamp-bar'),body=node('div','lamp-body');
  bar.append(action('lamp-close','← 戻る',()=>dialog.close()),node('strong','',title));
  const end=action('lamp-end','終了',()=>{
    if(window.AtelierNav?.end)window.AtelierNav.end();
    else location.assign('../');
  });
  end.title='遊びを終了して魔法の入口へ戻る';
  bar.append(end);
  dialog.append(bar,body);
  document.body.append(dialog);
  const dispose=()=>{dialog.close();dialog.remove();};
  signal.addEventListener('abort',dispose,{once:true});
  dialog.addEventListener('close',()=>{
    signal.removeEventListener('abort',dispose);dialog.remove();
  },{once:true});
  dialog.showModal();
  return {dialog,bar,body};
}

function pairs(board,guide,feedback,win,{deck}){
  guide.textContent='札を２枚ずつめくって、同じ絵をペアにしよう。';
  const items=shuffle([...deck,...deck]);
  const grid=node('div','lamp-cards');
  grid.style.setProperty('--columns',String(deck.length));board.append(grid);
  let open=[],matched=0;
  const count=()=>matched+' / '+deck.length+' 組';
  feedback.textContent=count();
  items.forEach((id,i)=>{
    const label=(i+1)+'枚目';
    const tile=action('lamp-tile','',()=>{
      if(tile.dataset.face==='fixed'||(open.length===1&&open[0]===i))return;
      if(open.length===2){
        for(const n of open){
          const back=grid.children[n];
          back.dataset.face='down';back.setAttribute('aria-label',(n+1)+'枚目をめくる');
        }
        open=[];
      }
      open.push(i);tile.dataset.face='up';tile.setAttribute('aria-label',label+'・'+symbols[id][0]);
      if(open.length===1){feedback.textContent=symbols[id][0]+'と同じ絵はどこ？';return;}
      if(items[open[0]]!==id){feedback.textContent='違う絵だね。次の札をめくろう';return;}
      for(const n of open)grid.children[n].dataset.face='fixed';
      open=[];matched++;feedback.textContent='そろった！　'+count();
      if(matched===deck.length)win();
    });
    tile.dataset.face='down';tile.setAttribute('aria-label',label+'をめくる');
    tile.append(icon('star'),icon(id));grid.append(tile);
  });
}

function trace(board,guide,feedback,win,{route}){
  guide.textContent='上のお手本を見て、左から順に同じ印を結ぼう。';
  const legend=node('div','lamp-legend'),chart=node('div','lamp-chart');
  const sky=svg('svg',{viewBox:'0 0 300 225','aria-hidden':true});
  const points=starPoints;
  const names=shuffle(['star','rain','key','letter','wheel','moon','book','bolt','bell']);
  sky.append(svg('polyline',{points:route.map(n=>points[n].join(',')).join(' '),class:'lamp-guide'}));
  chart.append(sky);board.append(legend,chart);
  for(const n of route)legend.append(icon(names[n]));
  let step=0;
  const next=()=>{
    legend.children[step].classList.add('current');
    feedback.textContent='次は「'+symbols[names[route[step]]][0]+'」　'+step+' / '+route.length;
  };
  next();
  points.forEach(([x,y],n)=>{
    const star=action('lamp-node','',()=>{
      if(n!==route[step]){
        if(!star.classList.contains('lit'))feedback.textContent='次は「'+symbols[names[route[step]]][0]+'」を探してね';
        return;
      }
      if(step){
        const [a,b]=points[route[step-1]];
        sky.append(svg('line',{x1:a,y1:b,x2:x,y2:y,pathLength:1}));
      }
      star.classList.add('lit');legend.children[step].classList.replace('current','lit');
      if(++step===route.length)win();else next();
    });
    star.append(icon(names[n]));star.setAttribute('aria-label',symbols[names[n]][0]);
    star.style.left=x/3+'%';star.style.top=y/2.25+'%';chart.append(star);
  });
}

// Clockwise directions. A pipe needs two open ends, and only the live path is illuminated.
const sides=['上','右','下','左'];
const delta=[-3,1,3,-1];
export function solvedPipes(path){
  return path.reduce((pieces,n,i)=>{
    const before=i===0?3:delta.indexOf(path[i-1]-n);
    const after=i===path.length-1?1:delta.indexOf(path[i+1]-n);
    pieces[n]=[before,after];return pieces;
  },[]);
}
export function flow(pieces,goal){
  let pos=0,from=3;
  const lit=new Set();
  while(!lit.has(pos)&&pieces[pos]?.includes(from)){
    lit.add(pos);
    const dir=pieces[pos].find(d=>d!==from);
    if(dir===1&&pos%3===2)return {lit,complete:pos===goal&&lit.size===pieces.length};
    if(dir===3&&pos%3===0)break;
    pos+=delta[dir];from=(dir+2)%4;
  }
  return {lit,complete:false};
}
function pipes(board,guide,feedback,win,{path}){
  guide.textContent='パネルを押して回転。左の入口から右の出口へ、９枚全部につなげよう。';
  const pieces=solvedPipes(path),goal=path.at(-1);
  const grid=node('div','lamp-pipes');
  board.append(grid);
  pieces.forEach((piece,n)=>{
    const rotations=n===0?0:Math.floor(Math.random()*3)+(n===1?1:0);
    const tile=action('lamp-pipe','',()=>{rotate(1);render();});
    if(!n||n===goal)tile.dataset.port=n?'出口':'入口';
    const pipe=svg('svg',{viewBox:'0 0 72 72','aria-hidden':true});
    const end=['36 0','72 36','36 72','0 36'];
    const d='M'+end[piece[0]]+' Q36 36 '+end[piece[1]];
    for(const cls of ['rim','tube','water'])pipe.append(svg('path',{d,class:cls}));
    tile.append(pipe);grid.append(tile);
    let turns=0;
    function rotate(k){
      turns+=k;
      pieces[n]=piece.map(side=>(side+turns)%4);
      tile.setAttribute('aria-label',(n+1)+'枚目 '+pieces[n].map(i=>sides[i]).join('と')+'。右に回す');
      pipe.style.transform='rotate('+turns*90+'deg)';
    }
    rotate(rotations);
  });
  function render(){
    const {lit,complete}=flow(pieces,goal);
    [...grid.children].forEach((tile,n)=>tile.classList.toggle('lit',lit.has(n)));
    feedback.textContent='通ったパネル　'+lit.size+' / 9 枚';
    if(complete)win();
  }
  // Keep the inlet connected at the start and ensure a fresh board always needs a move.
  if(flow(pieces,goal).complete)grid.children[1].click();
  else render();
}

function dials(board,guide,feedback,win,{target}){
  guide.textContent='つまみを押すと針が１つ進み、右隣の針も動くよ。左から順に金色の目印に合わせよう。';
  const grid=node('div','lamp-dials'),values=target.map(()=>0);
  grid.style.setProperty('--columns',String(target.length));
  board.append(grid);
  target.forEach((value,i)=>{
    const dial=action('lamp-dial','',()=>{
      for(let j=i;j<Math.min(i+2,values.length);j++)values[j]=(values[j]+1)%5;
      render();
    });
    const ring=svg('svg',{viewBox:'0 0 100 100','aria-hidden':true});
    for(let k=0;k<5;k++)ring.append(svg('circle',{cx:50,cy:12,r:value===k?6:3,transform:'rotate('+72*k+' 50 50)',fill:value===k?'#ffda8a':'#82a2bd'}));
    ring.append(svg('path',{d:'M45 50L50 13 55 50 50 56Z',fill:'currentColor'}));
    dial.append(ring,node('span'));grid.append(dial);
  });
  function render(){
    let score=0;
    [...grid.children].forEach((dial,i)=>{
      const ok=values[i]===target[i];
      if(ok)score++;
      dial.classList.toggle('lit',ok);
      dial.querySelector('path').setAttribute('transform','rotate('+72*values[i]+' 50 50)');
      dial.querySelector('span').textContent=values[i]+' → '+target[i];
      dial.setAttribute('aria-label',(i+1)+'番のつまみ、現在'+values[i]+'、目標'+target[i]);
    });
    feedback.textContent='目印に合った針　'+score+' / '+values.length+' 本';
    if(score===target.length)win();
  }
  render();
}

const games={match:pairs,trace,pipe:pipes,dial:dials};
const saveKey='atelier.tower.lamps.v1';
let sessionLights=[];
function readLights(){
  try{
    const ids=JSON.parse(localStorage.getItem(saveKey)||'[]');
    if(Array.isArray(ids))return spots.filter(id=>ids.includes(id)||sessionLights.includes(id));
  }catch{/* Play without storage. */}
  return sessionLights;
}
function light(id){
  sessionLights=[...new Set([...readLights(),id])];
  try{localStorage.setItem(saveKey,JSON.stringify(sessionLights));return true;}
  catch{return false;}
}

// Distribute invitations across all floors in Tokyo date order, including quiet rooms.
export function rotatingGuests(rooms,space,now=Date.now()){
  if(!rooms.length)return [];
  const day=Math.floor((now+9*3600000)/86400000);
  const offset=(day+spots.indexOf(space))%rooms.length;
  return rooms.slice(offset).concat(rooms.slice(0,offset));
}

export function paintDirectory(){
  const lights=readLights();
  for(const stop of document.querySelectorAll('.facility-stop[data-space]')){
    const id=stop.dataset.space;
    if(!(id in lamps))continue;
    const lit=lights.includes(id);
    stop.classList.toggle('has-lamp',lit);
    stop.querySelector('small').textContent=(lit?'✓ 点灯　':'✦ ')+lamps[id].name;
  }
  const counter=document.getElementById('lamp-count');
  if(counter)counter.textContent=lights.length+' / '+spots.length+' 点灯';
}

function atmosphere(stage,id,glow){
  const layer=node('div','lamp-air');
  // Let taps leave a short-lived ripple on the actual floor. The stage is camera-scaled.
  const ripple=node('i','lamp-ripple');
  ripple.setAttribute('aria-hidden','true');
  stage.append(ripple);
  stage.addEventListener('click',event=>{
    if(event.target.closest('button')||document.body.dataset.gameMotion==='reduced')return;
    const rect=stage.getBoundingClientRect();
    ripple.style.left=(event.clientX-rect.left)/rect.width*100+'%';
    ripple.style.top=(event.clientY-rect.top)/rect.height*100+'%';
    ripple.getAnimations().forEach(animation=>animation.cancel());
    ripple.animate([
      {transform:'translate(-50%,-50%) scale(.12)',opacity:1},
      {transform:'translate(-50%,-50%) scale(1.4)',opacity:0},
    ],{duration:640,easing:'ease-out'});
  });
  layer.setAttribute('aria-hidden','true');
  stage.style.setProperty('--lamp',glow);
  layer.dataset.scene=id;
  for(let i=0;i<18;i++){
    const spark=node('i');
    spark.style.left=((17+i*37)%99)+'%';
    spark.style.top=((11+i*23)%70)+'%';
    spark.style.setProperty('--delay',(-i*.81)+'s');
    spark.style.setProperty('--rate',(4+i%5)+'s');
    layer.append(spark);
  }
  // Leave the exact constellation just drawn by the player in the window or floor.
  const route=lamps[id]?.route;
  if(route){
    const map=svg('svg',{viewBox:'0 0 300 225',class:'lamp-constellation',fill:'none'});
    map.append(svg('polyline',{points:route.map(n=>starPoints[n].join(',')).join(' '),stroke:'currentColor','stroke-width':2.5,pathLength:1}));
    for(const n of route){
      const [cx,cy]=starPoints[n];
      map.append(svg('circle',{cx,cy,r:6,fill:'#fffded'}),svg('circle',{cx,cy,r:10,stroke:'currentColor'}));
    }
    layer.append(map);
  }
  stage.append(layer);
  return layer;
}

function clock(lights){
  const face=node('div','lamp-clock');
  const drawing=svg('svg',{viewBox:'0 0 280 164',fill:'none',stroke:'#f5cf8e','aria-hidden':true});
  drawing.append(
    svg('path',{d:'M0 155h280M14 150h252M74 148V78h132v70M68 78h144l-28-19H96ZM104 140V51l36-44 36 44v89ZM103 55Q140 75 177 55',fill:'#14243d'}),
    svg('path',{d:'M94 55L140 4l46 51-46-28ZM99 125h82v7H99ZM82 140h116v6H82Z',fill:'#995e2d'}),
    svg('circle',{cx:140,cy:76,r:41,fill:'#132238'}),
    svg('circle',{cx:140,cy:76,r:34,fill:'#23405d'}),
    svg('circle',{cx:140,cy:76,r:27,fill:'#12223e'}),
  );
  spots.forEach((name,i)=>{
    const x=i<5?39+i*12:241-(i-5)*12,y=81+(i%5)*14;
    const lit=lights.includes(name);
    drawing.append(
      svg('path',{d:'M'+x+' '+y+' v-7 a4 4 0 0 1 8 0 v7Z',class:lit?'window-on':'window-off',fill:lit?lamps[name].glow:'#081735'}),
      svg('circle',{cx:140,cy:45,r:2.4,fill:lit?lamps[name].glow:'#192643',transform:'rotate('+36*i+' 140 76)'}),
    );
  });
  const hand=svg('g',{transform:'rotate('+36*lights.length+' 140 76)'});
  hand.append(svg('path',{d:'M140 55V76L125 85','stroke-width':3,'stroke-linecap':'round',class:'lamp-hands'}));
  drawing.append(hand,svg('circle',{cx:140,cy:76,r:3,fill:'#fff3b1'}));
  face.append(drawing);return face;
}

export function bindLamp({stage,controls,details,id,signal,getCatalog,player,visit,next,spaces}){
  const task=lamps[id];
  const layer=atmosphere(stage,id,task?.glow||'#ffe7a7');
  if(!task)return;
  const launch=action('lamp-start','',play);
  const ticket=action('lamp-ticket','',play);
  const lampTitle=node('b'),lampNote=node('small');
  ticket.style.setProperty('--lamp',task.glow);
  ticket.append(icon(task.icon),lampTitle,lampNote);
  details.prepend(ticket);
  const marker=action('lamp-marker','',event=>{event.stopPropagation();play();});
  marker.addEventListener('pointerdown',event=>event.stopPropagation());
  marker.style.left=task.spot[0]+'%';marker.style.top=task.spot[1]+'%';
  marker.append(icon(task.icon));
  stage.append(marker);
  const hint=controls.querySelector('.world-control-hint');
  hint.querySelector('strong').replaceWith(launch);
  hint.querySelector('span').textContent='床タップで移動';
  function update(){
    const lights=readLights(),lit=lights.includes(id);
    layer.classList.toggle('lamp-on',lit);
    layer.classList.toggle('lamp-festival',lights.length===spots.length);
    marker.classList.toggle('lit',lit);
    const label=lit?'点灯記録':'遊ぶ';
    lampTitle.textContent=lit?'点灯した時計台を見る →':task.clue;
    lampNote.textContent='点灯 '+lights.length+' / 10　'+(!lights.length?'最初の灯りで温室に飾れる時計台を獲得':lights.length===spots.length?'全館点灯！ 光の雨を楽しもう':'あと'+(spots.length-lights.length)+'個で全館に光の雨');
    marker.setAttribute('aria-label',task.name+'・'+label);
    marker.title=task.name+'・'+label;
    launch.replaceChildren(icon(task.icon),node('b','',label),node('small','',task.name));
    launch.classList.toggle('lit',lit);
    paintDirectory();
  }
  update();
  window.addEventListener('storage',event=>{if(event.key===saveKey)update();},{signal});

  function play(){
    const {dialog,bar,body}=panel(task.name,signal);
    dialog.style.setProperty('--lamp',task.glow);
    const count=node('small');bar.lastChild.before(count);
    const tally=()=>{count.textContent='灯り '+readLights().length+' / '+spots.length;};
    tally();
    function start(){
      const board=node('div','lamp-board'),guide=node('p','lamp-instruction'),status=node('p','lamp-status');
      status.setAttribute('role','status');
      const note=node('p','lamp-note',readLights().length?'灯りを10個集めると、館内に光の雨が降ります。':'最初の点灯で、窓辺の温室に飾れる時計台をもらえます。');
      body.replaceChildren(guide,board,status,note);
      dialog.scrollTop=0;
      games[task.game](board,guide,status,win,task);
      function win(){
        const saved=light(id);
        window.AtelierJourney?.visit({zone:'tower',id:'tower-gift',title:'マンションの記念品',art:'tower/assets/'+spaces[id].image+'.webp'});
        tally();update();
        status.textContent='✦　'+spaces[id].title+'、点灯！';
        board.inert=true;
        const timer=setTimeout(()=>{if(dialog.open)prize(saved);},580);
        dialog.addEventListener('close',()=>clearTimeout(timer),{once:true});
      }
    }
    function prize(saved=true){
      const lights=readLights();
      const remaining=spots.find(n=>!lights.includes(n));
      const title=node('h3','lamp-award',remaining?'時計台に灯りがともった！':'全館点灯！ 光の雨が降り出した');
      title.tabIndex=-1;
      const home=link('lamp-gold','時計台を温室に飾る →','../#garden');
      const rack=node('div','lamp-rack');
      for(const key of spots){
        const lamp=icon(lamps[key].icon);
        if(lights.includes(key))lamp.classList.add('lit');
        rack.append(lamp);
      }
      const playerId=player()?.id;
      const resident=rotatingGuests((getCatalog()?.rooms||[]).filter(r=>r.id!==playerId),id)[0];
      body.replaceChildren(clock(lights),title,rack,home);
      if(resident){
        const label=resident.avatarName||(resident.noteId==='ss_yr'?'無名S note':resident.name)||resident.noteId;
        const invitation=action('lamp-invitation','',()=>{dialog.close();visit(resident.id);});
        invitation.append(icon('letter'),node('small','','今夜の招待状　部屋の本を引いてみよう'),node('b','',label+'の部屋へ →'));
        body.append(invitation);
      }
      const buttons=node('div','lamp-actions');
      buttons.append(action('lamp-link','もう一度遊ぶ',start));
      if(remaining)buttons.append(action('lamp-link','次は'+spaces[remaining].title+' →',()=>{dialog.close();next(remaining);}));
      body.append(buttons,node('p','lamp-note',saved?'点灯記録はこのブラウザに保存されます。':'保存できないため、点灯記録はこのページを離れると消えます。'));
      dialog.scrollTop=0;title.focus({preventScroll:true});
    }
    if(readLights().includes(id))prize();else start();
  }
}

// Each book opens an actual public article. A local ribbon records a deliberate choice,
// independently of the resident's pinned article, visit stamp or server-side profile.
export function bindBooks({room,stage,articles,signal,remember}){
  const books=room.profile.articles.filter(item=>/^https:\/\/note\.com\/[\w-]+\/(?:n|m)\/[\w-]+(?:[?#].*)?$/i.test(item.url));
  const hue=Number(room.design.world?.hue)||room.slot*47%360;
  const layer=atmosphere(stage,'library','hsl('+hue+' 95% 81%)');
  if(!books.length)return;
  const key='atelier.tower.ribbon.'+room.id;
  let ribbon='';
  try{ribbon=localStorage.getItem(key)||'';}catch{/* Temporary reading list. */}
  const cards=[...articles.querySelectorAll('.article-card')];
  const pages=shuffle([...books]);
  const seal=action('lamp-book','',event=>{event.stopPropagation();open();});
  function paint(){
    const marked=cards.find(card=>card.href===ribbon);
    for(const card of cards)card.classList.toggle('lamp-marked',card===marked);
    seal.replaceChildren(icon('book'),node('b','',marked?'しおりを開く':'一冊ひく'));
    layer.classList.toggle('lamp-on',Boolean(marked));
  }
  seal.addEventListener('pointerdown',event=>event.stopPropagation());
  const scene=stage.closest('.registered-viewport')||stage;
  scene.append(seal);
  paint();

  function open(){
    const {dialog,body}=panel('部屋の小さな本棚',signal);
    dialog.style.setProperty('--lamp','hsl('+hue+' 84% 80%)');
    const start=pages.findIndex(entry=>entry.url===ribbon);
    const shelf=node('div','lamp-shelf'),page=node('div','lamp-page');
    const feedback=node('p','lamp-note');feedback.setAttribute('role','status');
    const byline=node('p','lamp-author','@'+room.noteId+' の本棚から、背表紙を選ぼう。');
    body.append(byline,shelf,page,feedback);
    pages.forEach((book,i)=>{
      const spine=action('lamp-spine','',()=>read(i));
      spine.append(icon(['star','moon','key','bell','letter'][i%5]),node('b','',String(i+1).padStart(2,'0')));
      spine.style.setProperty('--hue',String((hue+i*81)%360));
      spine.style.setProperty('--rise',(i*13%22)+'px');
      spine.setAttribute('aria-label',(i+1)+'冊目を開く');
      shelf.append(spine);
    });
    function read(index){
      const book=pages[index];
      for(const [i,spine] of [...shelf.children].entries())spine.setAttribute('aria-pressed',String(i===index));
      shelf.children[index].scrollIntoView({block:'nearest',inline:'nearest'});
      const enter=link('lamp-gold','noteで読む ↗',book.url);
      enter.target='_blank';enter.rel='noopener';
      enter.addEventListener('click',()=>remember(enter.href));
      const mark=action('lamp-link','',()=>{
        ribbon=ribbon===enter.href?'':enter.href;
        let saved=true;
        try{if(ribbon)localStorage.setItem(key,ribbon);else localStorage.removeItem(key);}catch{saved=false;}
        paint();refresh();
        feedback.textContent=saved?(ribbon?'この部屋に戻ると、しおりの本から開きます。':'しおりを外しました。'):'保存できないため、しおりはこの部屋を出ると消えます。';
      });
      const refresh=()=>{mark.textContent=ribbon===enter.href?'しおりを外す':'しおりを挟む';};
      refresh();
      const sheet=node('div','lamp-sheet');
      sheet.append(node('small','',book.url===room.design.pin?'住人の選んだ一冊':'第 '+(index+1)+' 冊'),node('h3','',book.title));
      if(book.date)sheet.append(node('time','',book.date));
      const buttons=node('div','lamp-actions');buttons.append(enter,mark);
      page.replaceChildren(sheet,buttons);
      feedback.textContent='しおりは部屋ごとに１冊、このブラウザに残せます。';
    }
    read(Math.max(0,start));
  }
}
