// Only the placement, blossom and its growth stage travel in an invitation.
// Visitors cannot apply the display to their own collection or change it.
export const flowers=[
  {name:'黄金のひまわり',need:0,colors:['#fff5a4','#ffbd32','#e26616']},
  {name:'空色のクレマチス',need:1,colors:['#d3fffc','#61cdef','#4353b8']},
  {name:'夕焼けのダリア',need:3,colors:['#fff4d8','#fa7b9b','#b61c58']}
];
export const gifts=[
  {name:'空けておく'},
  {name:'運河の花束',hint:'運河の街で花を3色集める',href:'halloween-exhibition/preview/diorama-city/'},
  {name:'花火のランタン',hint:'ハロウィンの作家街で花火を上げる',href:'halloween-exhibition/preview/town/?area=creators'},
  {name:'小さな時計台',hint:'マンション共用部の遊びを1つクリア',href:'tower/?space=lobby'},
  {name:'月のスノードーム',hint:'天文台の星図を1つ完成させる',href:'observatory/'}
];
export function parseGarden(value,awards){
  const growth=flowers.map((f,i)=>f.need<=awards.rooms.length&&[1,2,3,4].includes(value?.growth?.[i])?value.growth[i]:0);
  const seed=flowers[value?.seed]?.need<=awards.rooms.length&&Number.isInteger(value.seed)?value.seed:0;
  const slots=[0,1].map(i=>awards.unlocked.includes(value?.slots?.[i])?value.slots[i]:0);
  if(slots[0]===slots[1])slots[1]=0;
  return {growth,slots,seed};
}
export function encodeWindow(state,room){
  return '#window-'+[state.seed,state.growth[state.seed],...state.slots].join('')+(room?'-'+room:'');
}
export function decodeWindow(id){
  const code=/^window-([0-2])([0-4])([0-4])([0-4])(?:-([a-f0-9-]{36}))?$/.exec(id);
  if(!code||(+code[3]&&code[3]===code[4]))return null;
  return {seed:+code[1],stage:+code[2],slots:[+code[3],+code[4]],room:code[5]};
}
export function place(state,item,side){
  const other=1-side;
  if(item&&state.slots[other]===item)state.slots[other]=state.slots[side];
  state.slots[side]=item;
}
export function closeEnough(time,goal){return Math.abs(time-goal)<=.145;}
const pics=new Map();
async function asset(name){
  if(pics.has(name))return pics.get(name);
  const img=new Image();img.src=new URL(name,import.meta.url).href;
  await img.decode();pics.set(name,img);return img;
}
const tau=Math.PI*2;
export async function drawWindow(canvas,{seed,stage,slots},current=()=>true){
  const [glass,art]=await Promise.all([asset('glasshouse.webp'),slots.some(Boolean)?asset('keepsakes.webp'):null]);
  if(!current())return;
  const g=canvas.getContext('2d');
  canvas.width=canvas.height=1080;g.scale(1.08,1.08);
  g.drawImage(glass,0,0,1000,1000);
  function oval(x,y,w,h,fill,rotation=0){
    g.beginPath();g.ellipse(x,y,w,h,rotation,0,tau);g.fillStyle=fill;g.fill();
  }
  function paint(body,fill,stroke,width=1){
    const p=new Path2D(body);
    if(fill){g.fillStyle=fill;g.fill(p)}
    if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke(p)}
  }
  function gradient(x1,y1,x2,y2,colors){
    const grad=g.createLinearGradient(x1,y1,x2,y2);
    colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));return grad;
  }
  const shadow=x=>{
    g.save();g.translate(x,769);g.scale(1,.16);
    const shade=g.createRadialGradient(0,0,0,0,0,159);
    shade.addColorStop(0,'#260f0bde');shade.addColorStop(1,'#25120c00');
    oval(0,0,160,160,shade);g.restore();
  };
  slots.forEach((item,i)=>{
    if(!item)return;
    const x=i?808:192,side=art.width/2,n=item-1;
    const size=[0,295,280,345,278][item];
    shadow(x);
    g.save();g.shadowColor='#37191664';g.shadowBlur=12;g.shadowOffsetY=8;
    // The painted cutouts have slightly different baselines on the atlas.
    const y=[0,.98,.983,.995,.986][item];
    g.drawImage(art,(n%2)*side+1,Math.floor(n/2)*side+1,side-2,side-2,x-size/2,769-size*y,size,size);
    g.restore();
  });
  shadow(500);
  const gold=gradient(390,680,606,690,['#743b16','#ffda75','#fff5c7','#cf8232','#87431a']);
  const pot=gradient(400,675,590,700,['#092f3f','#15687c','#69c0bd','#197689','#114063','#081b33']);
  paint('M406 638 L425 744 Q500 783 575 744 L594 638Z',pot,gold,7);
  paint('M420 720 Q500 754 580 720 M429 752 Q500 787 571 752',null,gold,6);
  for(let i=-2;i<=2;i++){
    g.save();g.translate(500+i*30,698-i*i*2);g.rotate(.13*i);
    paint('M0 -20 Q7 -6 12 0 Q3 10 0 21 Q-4 7 -12 0 Q-4 -8 0 -20Z',gold);
    oval(0,0,4,9,'#11717b');g.restore();
  }
  oval(500,641,103,29,gold);oval(500,638,94,21,'#40221b');
  for(let i=0;i<34;i++)oval(500+Math.sin(i*33)*76,638+Math.cos(i*7)*11,2+i%4,2,['#ae7233','#74462c','#9b5d33'][i%3]);
  function leaf(x,y,angle,scale){
    g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);
    paint('M0 0 Q20 -49 103 -27 Q62 19 0 0Z',gradient(0,-37,5,4,['#f2ed8c','#7ab549','#16856a','#0d473a']),'#24382c',1.6);
    paint('M1 0 Q46 -25 102 -27 M36 -14 L55 -30 M49 -20 L72 -12',null,'#e5ff9f91',2);g.restore();
  }
  function flower(x,y,scale,turn){
    g.save();g.translate(x,y);g.rotate(turn);g.scale(scale,scale);
    const colors=flowers[seed].colors;
    g.shadowColor='#fae87578';g.shadowBlur=16;oval(0,0,56,56,colors[2]);g.shadowBlur=0;
    const petals=[16,7,13][seed],layers=[2,1,4][seed];
    for(let layer=0;layer<layers;layer++){
      g.save();g.rotate(.31*layer);g.scale(1-.17*layer,1-.17*layer);
      for(let i=0;i<petals;i++){
        g.rotate(tau/petals);
        g.save();g.scale(seed===1?1.95:1,.96+.06*Math.sin(i*14));
        paint('M0 -8 C-27 -28 -13 -78 0 -92 C18 -72 29 -20 0 -8Z',gradient(-12,-90,18,-20,colors),colors[2],1.25);
        paint('M0 -74 Q-2 -45 0 -26',null,colors[0]+'99',1.3);g.restore();
      }
      g.restore();
    }
    const middle=[35,21,17][seed];
    oval(0,0,middle,middle,seed?'#faaf37':'#72360e');
    for(let i=0;i<72;i++){
      const a=i*2.4,r=(middle-2)*Math.sqrt(i/72);
      oval(Math.cos(a)*r,Math.sin(a)*r,1.7,2,i%3===1?'#ffea80':seed?'#c68515':'#bd6e26');
    }
    g.restore();
  }
  if(stage){
    const h=[0,38,113,168,212][stage];
    const stem=(x,y,lean)=>{
      const line='M500 639 Q'+(500+lean)+' '+(y+60)+' '+x+' '+y;
      paint(line,null,'#184932',13);paint(line,null,'#87b650',6);
    };
    stem(507,639-h,-15);
    leaf(496,636-h*.6,-.21,stage*.15+.32);
    leaf(496,636-h*.6,Math.PI+.61,stage*.19+.31);
    if(stage>=2){
      leaf(500,626,.38,.88);leaf(500,632,Math.PI+.12,.95);
      leaf(500,601,.1,1.22);leaf(500,607,Math.PI+.47,1.22);
    }
    if(stage>=3){
      stem(401,522,-74);stem(598,529,65);
      if(stage===3){
        for(const [x,y] of [[507,472],[401,522],[598,529]]){
          oval(x,y,22,31,gradient(x-13,y-27,x+12,y+29,flowers[seed].colors));
          leaf(x,y+24,-1.16,.38);
        }
      }else{
        flower(401,509,.8,-.4);flower(598,521,.83,.6);flower(507,425,1.16,.16);
      }
    }
  }
  const caption=stage===4?flowers[seed].name:stage===3?'つぼみ':stage?'芽吹き':'窓辺の温室';
  g.fillStyle='#ffe4a0';g.textAlign='center';g.font='bold 34px serif';g.shadowColor='#3b1401';g.shadowBlur=4;
  g.fillText(caption,500,936);
  canvas.setAttribute('aria-label',[caption,...slots.filter(Boolean).map(id=>gifts[id].name)].join('、')+'の窓辺');
}
