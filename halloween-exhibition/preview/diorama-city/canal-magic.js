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
  // A transit lens with a moving scan line belongs to the everyday plaza.
  // The seasonal town owns its decorations, including the fireworks.
  function transitLens(t){
    ctx.save();ctx.translate(220,449);
    ctx.scale(.89,1);
    ctx.globalCompositeOperation='source-over';
    ctx.lineWidth=.85;
    for(const [r,count,angle] of [[41,48,t*.16],[32,6,-t*.31]]){
      ctx.save();ctx.rotate(angle);ctx.strokeStyle=r===41?'#9afffe':'#e9fbff';
      ctx.beginPath();
      for(let i=0;i<count;i++){
        const a=i*TAU/count;ctx.moveTo(r*Math.cos(a),r*Math.sin(a));
        ctx.arc(0,0,r,a,a+TAU/count*(i%4?.57:.88));
      }
      ctx.globalAlpha=.85;ctx.stroke();ctx.restore();
    }
    ctx.beginPath();ctx.arc(0,0,30,0,TAU);ctx.clip();
    ctx.fillStyle='#073d50';ctx.globalAlpha=.48;ctx.fillRect(-32,-32,64,64);
    const line=(t*.19%1)*76-38;
    for(let i=0;i<17;i++){
      const y=i*3.75-30;
      ctx.globalAlpha=.1+.6*Math.exp(-((line-y)**2)/14);
      ctx.fillStyle=blue;ctx.fillRect(-32,y,64,.65);
    }
    ctx.globalAlpha=.88;ctx.strokeStyle='#befefc';ctx.lineWidth=1.15;
    ctx.beginPath();
    ctx.moveTo(-9,12);ctx.lineTo(-9,-4);ctx.arc(0,-4,9,Math.PI,TAU);
    ctx.lineTo(9,12);ctx.closePath();ctx.stroke();
    ctx.beginPath();ctx.moveTo(-7,11);ctx.lineTo(-7,-4);ctx.arc(0,-4,7,Math.PI,TAU);
    ctx.lineTo(7,11);ctx.stroke();
    light(3.5,3,1.5,gold,1);
    ctx.restore();
  }
  // Small details follow the actual counter, windows and foliage of each plate.
  function ambience(scene,t){
    ctx.save();
    if(scene==='cafe'){
      for(const [x,y] of [[42,140],[155,148],[264,151],[381,263],[929,267]])
        light(x,y,10,gold,.29+.09*Math.sin(x+t));
      for(let i=0;i<3;i++){
        const phase=t*2.5+i*1.7;
        ctx.beginPath();ctx.moveTo(270+7*i,286);
        ctx.bezierCurveTo(270+7*i+Math.sin(phase)*18,262,251+8*i,254,274+7*i+Math.sin(phase*.8)*14,224);
        ctx.strokeStyle='#fff6e5';ctx.lineWidth=2;ctx.globalAlpha=.13+.06*Math.cos(phase);ctx.stroke();
      }
    }else if(['park','playground','avenueShops','canal'].includes(scene)){
      const pink=scene==='playground'||scene==='canal';
      ctx.fillStyle=pink?'#ffd5eb':'#ffe89b';
      for(let i=0;i<26;i++){
        const y=(i*.287+t*(.05+.02*(i%3)))%1;
        const x=(i*.618+(y*.11)+.022*Math.sin(i+9*y))%1;
        ctx.globalAlpha=.8*Math.sin(Math.PI*y);
        ctx.beginPath();ctx.ellipse(x*1000,32+y*554,3.2,1.35,4*i+9*y,0,TAU);ctx.fill();
      }
    }else if(scene==='manor'||scene==='mirrorRoom'){
      const interior=scene==='mirrorRoom';
      for(let j=0;j<6;j++){
        ctx.globalAlpha=.18;ctx.fillStyle=j%2?'#99caff':'#f7c68f';
        const x=interior?376+90*j:[132,357,446,558,710,756][j];
        const y=interior?372:481;
        for(let i=0;i<10;i++){
          const a=(t*.21+i*.1)%1;
          const width=Math.sin(a*Math.PI)*12;
          ctx.fillRect(x+Math.sin(t*3+i+j)*3-width,y+56*a,width*2,.95);
        }
      }
    }else if(scene==='market'){
      const sweep=t*.13%1;
      for(const x of [43,116,173]){
        ctx.globalAlpha=.21*Math.sin(sweep*Math.PI);
        ctx.fillStyle='#f8e8ab';
        ctx.beginPath();ctx.moveTo(x-60+125*sweep,85);ctx.lineTo(x-79+125*sweep,445);
        ctx.lineTo(x-71+125*sweep,445);ctx.lineTo(x-52+125*sweep,85);ctx.fill();
      }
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
    if(scene==='tower')transitLens(t);
    if(allow&&!overview)ambience(scene,t);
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
