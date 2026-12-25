import {scanAtlas} from '../halloween-exhibition/preview/diorama-city/atlas-layout.js';

import {decodeArtwork} from '../tower/public-directory.js';
const trip = window.AtelierJourney;
const serif = '"Yu Mincho","Noto Serif CJK JP","Hiragino Mincho ProN",serif';
const cache = new Map();
export const areas = {
  sky:'星灯りの天文台',tower:'マンション', city:'星灯りの街', palace:'魔法の入口', halloween:'ハロウィン',
  maze:'宮殿の地下', post:'星の郵便局', studio:'魔法の入口'
};

function picture(url) {
  if (!url) return Promise.resolve(null);
  if (!cache.has(url)) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = url;
    const ready = decodeArtwork(img).then(() => img).catch(() => { cache.delete(url); return null; });
    if (url.startsWith('blob:')) return ready;
    if (cache.size >= 18) cache.delete(cache.keys().next().value);
    cache.set(url,ready);
  }
  return cache.get(url);
}

// Use the same artwork and hinge coordinates as the ordinary palace entrance.
export async function palace() {
  const base = trip.home+'halloween-exhibition/preview/assets/palace/';
  const [walls,doors] = await Promise.all(['palace-normal-desktop.webp','gate-desktop.webp'].map(path=>picture(base+path)));
  if (!walls || !doors) throw new Error('宮殿の画像を読み込めませんでした。');
  const canvas = document.createElement('canvas');
  const w=canvas.width=walls.naturalWidth, h=canvas.height=walls.naturalHeight;
  const ctx=canvas.getContext('2d');
  ctx.drawImage(walls,0,0);
  ctx.drawImage(doors,w*.38157895,h*.30393199,w*.23744019,h*.43889479);
  return canvas;
}

export async function character(actor) {
  const image = await picture(actor?.avatar);
  if (!image) return null;
  const width = image.naturalWidth, height = image.naturalHeight;
  const cell = actor.atlas ? [0,0,width/4,height/4] : scanAtlas(image)?.[0] || [0,0,width,height];
  const [x,y,right,bottom] = cell;
  const canvas = document.createElement('canvas');
  canvas.width = right-x;
  canvas.height = bottom-y;
  canvas.getContext('2d').drawImage(image,x,y,canvas.width,canvas.height,0,0,canvas.width,canvas.height);
  return canvas;
}

export async function portrait(target,actor) {
  const frame = await character(actor);
  if (target.isConnected && frame) target.replaceChildren(frame);
}

function cover(ctx,image,x,y,w,h) {
  const scale = Math.max(w/image.width,h/image.height);
  const sw = w/scale, sh = h/scale;
  ctx.drawImage(image,(image.width-sw)/2,(image.height-sh)/2,sw,sh,x,y,w,h);
}

function fit(ctx,value,x,y,limit) {
  const letters = Array.from(value);
  let n = letters.length;
  while (n && ctx.measureText(letters.slice(0,n).join('') + (n<letters.length?'…':'')).width>limit) n--;
  ctx.fillText(letters.slice(0,n).join('')+(n<letters.length?'…':''),x,y);
}

function place(ctx,figure,x,base,height) {
  const scale = Math.min(height/figure.height,245/figure.width);
  const w = figure.width*scale, h = figure.height*scale;
  ctx.save();
  ctx.shadowColor = '#000a';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 10;
  ctx.drawImage(figure,x-w/2,base-h,w,h);
  ctx.restore();
}

// Draw off-screen first. Slow image decodes must never overwrite a newer selection.
export async function postcard(item,traveler,companions,showNames,caption) {
  const [background,actor,...visitors] = await Promise.all([
    trip.artFor(item).endsWith('/journey/door.webp') ? palace() : picture(trip.artFor(item)),character(traveler),...companions.map(character),
  ]);
  const board = document.createElement('canvas');
  board.width = 1600; board.height = 900;
  const ctx = board.getContext('2d');
  ctx.fillStyle = '#0d203e'; ctx.fillRect(0,0,1600,900);
  const landscape = background || await palace();
  if (landscape) cover(ctx,landscape,0,0,1600,900);
  const film = ctx.createLinearGradient(0,0,0,900);
  film.addColorStop(0,'#04112898'); film.addColorStop(.36,'#07132804');
  film.addColorStop(.64,'#08182b15'); film.addColorStop(1,'#010d25f2');
  ctx.fillStyle = film;ctx.fillRect(0,0,1600,900);
  ctx.strokeStyle = '#ffe6ae';ctx.lineWidth = 2;
  ctx.strokeRect(26,26,1548,848);ctx.strokeRect(34,34,1532,832);
  ctx.fillStyle = '#fce6b4';ctx.font = '500 34px '+serif;
  ctx.fillText('無名S note  Atelier   ✦   '+(item.id==='festival'?'魔法の入口':areas[item.zone]),72,102);
  ctx.textAlign = 'right';ctx.fillText(item.date.replaceAll('-',' . '),1526,102);
  ctx.textAlign = 'left';
  const cast = [actor,...visitors].filter(Boolean);
  const seats = [1130,1375,885];
  const textSpace = Math.min(800,Math.min(...seats.slice(0,cast.length))-217);
  cast.forEach((figure,i) => place(ctx,figure,seats[i],780,i===0?410:350));
  ctx.shadowColor = '#000e';ctx.shadowBlur = 12;
  ctx.fillStyle = '#ffedc6';ctx.font = '600 66px '+serif;
  fit(ctx,caption || item.title,74,698,textSpace);
  ctx.fillStyle = '#fff9ed';ctx.font = '36px '+serif;
  const author = item.name ? '　／　'+item.name : '';
  fit(ctx,caption ? item.title : item.id==='festival'?'2026年下半期 黄金世代　✦　交流記念':showNames ? areas[item.zone]+author : areas[item.zone],76,759,textSpace);
  ctx.font = '30px '+serif;
  const credits = [traveler,...companions].filter(p=>p.avatar).map(p=>p.name).join('　・　');
  fit(ctx,showNames && credits ? credits : '魔法の入口　✦　思い出の絵はがき',76,826,1440);
  return board;
}

export function diary(item,entries,traveler,companions,showNames,caption) {
  const lines = ['【魔法の入口🚪】'+item.title, item.date.replaceAll('-','.'),''];
  const others = entries.filter(record=>(record.zone==='halloween')===(item.zone==='halloween') && record.date===item.date && record.zone!=='studio' && record!==item);
  if (item.id==='festival') {
    lines.push('青い滑り台、水辺のベンチ、運河の観覧車。三つの印を集めて、黄金の旗の下で記念撮影！','','みんなもここから遊べます。',trip.home+'#rally','','#2026年下半期黄金世代','');
  }
  if (item.zone==='post') {
    const day = Math.floor(Date.parse(item.date)/86400000);
    lines.push('街の住人から届いた手紙',trip.dateMessage[day%trip.dateMessage.length][3],'');
  }
  const stops = [...new Map(others.map(record=>[record.title,record])).values()].slice(0,12).reverse();
  if (stops.length) {
    lines.push('この日、立ち寄った場所と作品','');
    for (const stop of stops) {
      lines.push('・'+stop.title);
      if (stop.url && stop.url!==item.url && !lines.includes(stop.url)) lines.push(stop.url);
    }
    lines.push('');
  }
  if (showNames) {
    if (traveler.name!=='ゲスト' || !traveler.guest) lines.push('わたし　'+traveler.name);
    if (companions.length) lines.push('絵はがきに登場するキャラクター　'+companions.map(p=>p.name).join('、'));
    if (item.name) lines.push('出会ったクリエイター　'+item.name);
    lines.push('');
  }
  if (caption) lines.push(caption,'');
  if (item.url) lines.push('作品はこちら',item.url,'');
  lines.push('無名S note Atelier｜魔法の入口🚪',trip.home);
  return lines.join('\n');
}

export async function download(canvas,item) {
  const blob = await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  if (!blob) throw new Error('image unavailable');
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = 'Atelier-'+item.zone+'-'+item.date+'.png';
  link.href = url;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
