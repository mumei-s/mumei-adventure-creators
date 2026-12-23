// These routes land beside the object, never awarding a star on arrival.
const stops = [
  ['水辺のカフェ','窓辺のしおりを読む','cafe.reading','cafe',['cafe-reading']],
  ['水辺の公園','展望デッキで空の色を変える','park.lookout','park',['park-dusk','park-night']],
  ['中央大通り','工房で乗り物の色を決める','avenueShops.motorcycle','street-avenue',['paint-car','paint-motorcycle','paint-bicycle']],
  ['水鏡の屋敷','琥珀・青緑・藍の順に灯す','mirrorRoom.glass','manor-mirror-room',['sunset-glass']],
  ['運河の遊園地','好きな乗り物で一周する','fair.wheel','fair',['fair-wheel','fair-coach','fair-carousel']],
];
const element=(tag,text,cls)=>{
  const node=document.createElement(tag);
  if(text)node.textContent=text;
  if(cls)node.className=cls;
  return node;
};

export function doorURL(spot,canal) {
  const url=new URL('./',location.href);
  if(canal)url.searchParams.set('area','canal');
  if(spot)url.searchParams.set('spot',spot);
  if(new URL(location.href).searchParams.get('festival')==='1')url.searchParams.set('festival','1');
  if(new URL(location.href).searchParams.get('walker')==='draft')url.searchParams.set('walker','draft');
  return url;
}

export function starChart(album,record) {
  const get=id=>document.getElementById(id);
  const modal=get('canal-atlas'),open=get('stars-open'),finish=get('star-finish');
  const chart=modal.querySelector('svg'),entries=get('star-stops');
  const coordinates=chart.querySelector('polyline').points;
  const stars=stops.map(([label,hint,point,image],index)=>{
    const {x,y}=coordinates.getItem(index);
    const star=document.createElementNS(chart.namespaceURI,'path');
    star.setAttribute('d','M 0 -14 Q 2 -2 13 0 Q 2 2 0 14 Q -2 2 -13 0 Q -2 -2 0 -14');
    star.setAttribute('transform','translate('+x+' '+y+')');
    chart.append(star);
    const item=element('a'),photo=element('img'),text=element('span'),badge=element('b');
    item.href=doorURL(point,index>=2);
    photo.src='./assets/'+image+'.webp';photo.alt='';photo.loading='lazy';photo.decoding='async';
    text.append(element('strong',label),element('small',hint));
    item.append(photo,text,badge);entries.append(item);
    return {item,star,badge};
  });
  const launchId='canal-constellation';
  let previous=-1;
  function update(){
    const earned=new Set((album?.events?.()||[]).filter(event=>event.zone==='city'&&event.date===album.today()).map(event=>event.id));
    const launched=earned.has(launchId);
    let total=0;
    stops.forEach((stop,index)=>{
      const lit=launched||stop[4].some(id=>earned.has(id));
      const {item,star,badge}=stars[index];
      item.classList.toggle('lit',lit);star.classList.toggle('lit',lit);
      badge.textContent=lit?'✦':'›';
      badge.setAttribute('aria-label',lit?'獲得済み':'ここへ行く');
      if(lit)total++;
    });
    open.querySelector('span').textContent=total+'/5';
    open.classList.toggle('complete',total===5);
    if(previous>=0&&total>previous&&document.body.dataset.gameMotion!=='reduced')
      open.animate?.([{scale:1},{scale:1.07,background:'#246457'},{scale:1}],{duration:750});
    previous=total;
    finish.hidden=launched||total<5;
    modal.classList.toggle('launched',launched);
    get('city-magic').classList.toggle('launched',launched);
    get('star-count').textContent=launched?'運河に「星渡りの橋」がかかりました':'今日の星　'+total+' / 5';
    modal.querySelector('.atlas-intro').textContent=launched
      ?'今夜だけの「星渡りの橋」を思い出アルバムに残したよ。好きな場所には何度でも遊びに行けます。'
      :total===5?'５つの星がそろったよ。星灯りを水面へ放とう。'
      :'行き先を選ぶと、すぐそばに着くよ。今日の星を５つ集めて、運河に星灯りを浮かべよう。';
  }
  open.addEventListener('click',()=>{update();modal.showModal();modal.scrollTop=0;});
  finish.addEventListener('click',()=>{
    if(finish.hidden)return;
    record(launchId,'五つの星が結ぶ「星渡りの橋」','./assets/ferris-view.webp');
    update();
    modal.scrollTop=0;
    modal.querySelector('.atlas-top button').focus({preventScroll:true});
  });
  window.addEventListener('atelier:visit',update);
  window.addEventListener('pageshow',update);
  if(!album)open.hidden=true;
  else update();
}

// A small, scene-space drawing layer follows the existing camera. Only redraw
// animated effects at 24 fps. Still mode keeps the route and the destination.
export function waterLights(canvas) {
  const ctx=canvas.getContext('2d');
  let last=-Infinity,seconds=0,prior='',wasMoving=false;
  const TAU=Math.PI*2;
  const gold='#ffda8c',blue='#aafaf3';
  function light(x,y,size,color,alpha){
    ctx.globalAlpha=alpha;
    ctx.fillStyle=color;
    for(const [factor,weight] of [[3,.11],[1.6,.27],[.7,.96]]){
      ctx.globalAlpha=alpha*weight;
      ctx.beginPath();ctx.arc(x,y,size*factor,0,TAU);ctx.fill();
    }
  }
  // Two lanterns, their embers and a pair of bats orbit the crossing into
  // the Halloween district. The gateway only opens on explicit interaction.
  const grin=new Path2D('M-7 0L-4 -4L-2 0Z M2 0L4 -4L7 0Z M-6 2L-2 3L-2 4L0 4L0 3L6 2Q1 9 -6 2Z');
  const wings=new Path2D('M0 1Q-4 -6 -11 -6Q-9 -4 -10 0Q-6 -2 -5 2Q-2 0 0 4Q2 0 5 2Q6 -2 10 0Q9 -4 11 -6Q4 -6 0 1Z');
  function lanterns(t){
    ctx.save();ctx.globalCompositeOperation='source-over';
    for(let side of [-1,1]){
      const phase=t*1.8+side*1.75;
      const x=220+side*(39+Math.sin(phase)*2),y=453+Math.cos(phase)*4;
      for(let i=0;i<9;i++){
        const a=(t*.25+i*.618)%1;
        light(x+Math.cos(phase+i)*6,y-40*a,1,'#ffcf83',1-a);
      }
      light(x,y,9,'#ffb43b',.8);
      ctx.save();ctx.translate(x,y);ctx.rotate(.17*Math.sin(phase));
      ctx.globalAlpha=1;ctx.lineWidth=1;
      ctx.fillStyle='#592541';ctx.fillRect(-1,-10,2,5);
      for(const j of [-1,1,0]){
        ctx.beginPath();ctx.ellipse(j*4,0,5.4,7.4,0,0,TAU);
        ctx.fillStyle=j?'#ee6c17':'#ff9a2e';ctx.fill();
        ctx.strokeStyle=j?'#732542':'#d95723';ctx.stroke();
      }
      ctx.fillStyle='#fff586';ctx.fill(grin);ctx.strokeStyle='#63303c';ctx.stroke(grin);
      ctx.restore();
      const path=t*.94+(side>0?2.4:0);
      ctx.save();ctx.translate(220+Math.sin(path)*46,424+10*Math.sin(2*path));
      ctx.rotate(.22*Math.sin(path*2));ctx.scale(.75,.22+.77*Math.abs(Math.cos(phase*5)));
      ctx.fillStyle='#281532';ctx.fill(wings);
      ctx.restore();
    }
    ctx.restore();
  }
  function streetMap(plan,overview){
    ctx.save();ctx.globalCompositeOperation='source-over';
    ctx.beginPath();
    if(Array.isArray(plan)){
      plan.forEach(([x,y])=>ctx.lineTo(x,y));
      ctx.closePath();ctx.fillStyle='#7cfde0';ctx.globalAlpha=overview ? .19 : .06;ctx.fill();
    }else{
      for(const [a,b] of plan.lanes){
        ctx.moveTo(...plan.points[a]);ctx.lineTo(...plan.points[b]);
      }
    }
    ctx.lineJoin='round';ctx.lineCap='round';
    ctx.strokeStyle='#0c2737';ctx.globalAlpha=overview ? .51 : .28;ctx.lineWidth=overview?10:4;ctx.stroke();
    ctx.strokeStyle=blue;ctx.globalAlpha=overview ? .86 : .7;ctx.lineWidth=overview?3.8:1.6;
    ctx.setLineDash(overview?[4,9]:[1,6]);ctx.stroke();
    ctx.restore();
  }
  function draw(time,scene,position,route,allow,walking,surface,overview){
    if(!ctx)return;
    const signature=scene+' '+allow+' '+canvas.className+' '+overview;
    if(prior===signature&&time-last<40)return;
    const moving=walking||route.length>0;
    if(!allow&&prior===signature&&!moving&&!wasMoving)return;
    if(allow)seconds+=Math.min(.12,(time-last)/1000);
    const t=seconds;
    prior=signature;last=time;wasMoving=moving;
    ctx.clearRect(0,0,1000,667);
    ctx.globalCompositeOperation='lighter';
    if(overview||walking)streetMap(surface,overview);
    if(scene==='tower')lanterns(t);
    if(allow){
      if(['park','canal','fair'].includes(scene)){
        // Narrow reflections along the painted canal banks.
        ctx.fillStyle='#ffdb98';
        for(let i=0;i<48;i++){
          const u=(i*.618)%1;
          const x=(scene==='canal'?910+u*47:scene==='park'?595+u*376:390+u*229);
          const v=(i*.347+t*.072)%1;
          const y=scene==='canal'?185+v*230:scene==='park'?278+v*49+u*19:367+v*32;
          ctx.globalAlpha=.38*Math.sin(v*Math.PI);
          ctx.fillRect(x+Math.sin(t*1.7+i)*3,y,3+4*u,.7);
        }
      }
      if(scene==='fair'){
        for(let i=0;i<24;i++){
          const theta=i/24*TAU;
          light(255+126*Math.cos(theta),192+136*Math.sin(theta),2.2,gold,.45+.42*Math.sin(theta*3-t*3));
        }
      }
      for(let i=0;i<39;i++){
        const u=(i*.6180339)%1,v=(i*.39883+t*(.018+i%3*.004))%1;
        const x=1000*u+13*Math.sin(t*.63+i);
        const y=scene==='fair'?20+240*(1-v):560-360*v;
        const glow=Math.sin(v*Math.PI)*(.38+.29*Math.sin(t*2+i));
        light(x,y,.75+i%3*.33,i%3?gold:blue,glow);
      }
    }
    if(canvas.classList.contains('launched')&&['park','fair','canal'].includes(scene)){
      const [x,y,span]=scene==='canal'?[870,170,99]:scene==='park'?[574,257,362]:[318,344,340];
      for(let i=0;i<=36;i++){
        const u=i/36;
        const wave=allow?Math.sin(t*2+u*3)*3:0;
        light(x+u*span,y-Math.sin(u*Math.PI)*43+wave,i%9===0?5:1.2,gold,.92);
      }
    }
    if(route.length){
      ctx.beginPath();ctx.moveTo(...position);
      for(const point of route)ctx.lineTo(...point);
      ctx.save();
      ctx.globalCompositeOperation='source-over';ctx.lineCap='round';ctx.lineJoin='round';
      ctx.globalAlpha=.64;ctx.strokeStyle='#0a3644';ctx.lineWidth=overview?12:5;ctx.stroke();
      ctx.globalAlpha=1;ctx.strokeStyle=gold;ctx.lineWidth=overview?7:3;
      ctx.setLineDash(overview?[6,9]:[1,8]);ctx.lineDashOffset=-t*16;ctx.stroke();ctx.setLineDash([]);
      ctx.beginPath();ctx.arc(...route.at(-1),(overview?17:8)+Math.sin(t*3)*1.6,0,TAU);
      ctx.stroke();ctx.restore();
      light(...route.at(-1),4,gold,.97);
    }
    ctx.globalAlpha=1;
  }
  return draw;
}

// Paint samples become editable instructions in the existing vehicle studio.
const trim={
  car:['アイボリーの丸いヘッドライト','真鍮のドアハンドル','流れ星を描いた屋根'],
  motorcycle:['琥珀色の丸いランプ','革のサイドバッグ','銀の星を刻んだタンク'],
  bicycle:['真鍮のベルと籐のかご','琥珀色のライトと革のサドル','星形のリフレクター'],
};
export function paintShop(panel,kind,record){
  const ideas=panel.querySelector('input'),sample=element('div',null,'paint-samples');
  const choices=[['月白','#eae2c8'],['深い青緑','#2b867f'],['宵の紫','#8058be']];
  let prior='';
  choices.forEach(([name,color],i)=>{
    const button=element('button',name);
    button.type='button';button.style.setProperty('--paint',color);
    button.setAttribute('aria-pressed','false');
    button.onclick=()=>{
      const text=name+'の車体、'+trim[kind][i];
      const custom=prior&&ideas.value.startsWith(prior)?ideas.value.slice(prior.length).replace(/^、/,''):ideas.value;
      ideas.value=(text+(custom?'、'+custom:'')).slice(0,ideas.maxLength);
      prior=text;ideas.dispatchEvent(new Event('input',{bubbles:true}));
      for(const other of sample.children)other.setAttribute('aria-pressed',String(other===button));
      record('paint-'+kind,name+'の'+({car:'車',motorcycle:'バイク',bicycle:'自転車'})[kind]+'をデザイン','./assets/street-avenue.webp');
    };
    sample.append(button);
  });
  panel.querySelector('label').before(element('small','工房の色見本から選ぶと、下の希望欄に反映されます。'),sample);
  return panel;
}
