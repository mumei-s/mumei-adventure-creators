// Seven by seven optical bench. Coordinates in plans are xy, from top left.
// The route defines a provable solution, never the path drawn on screen.
const charts=[
  ['白鳥の羽','朝いちばんの光が、閉じた扉のそばで待っている。','05 35 31','33','', '51 14'],
  ['薄明の舟','舟の帆に星がふたつ。運河まで送り届けよう。','01 21 25 55 52','23 54','41','03 34 63'],
  ['硝子のティアラ','光を折り返すと、遠くの星にも手が届く。','60 10 14 54 52 32','30 12 34 42','25 62','22 43 56'],
  ['夜汽車の窓','一本の光が同じ空を二度横切る。','04 54 51 21 26 66','14 53 31 25 46','42 16','11 63 35'],
  ['天の川の橋','星の橋を渡って、街へ帰ろう。','06 16 10 60 65 35 32 02','14 40 63 55 33 22','44 01 24','53 26 04'],
  ['十二階の鍵','すべての星がそろうと、屋上に最後の扉が現れる。','30 35 05 01 61 64 24 26','33 15 03 41 62 54 25','12 50 46','22 52 16']
];
const coords=str=>str?str.split(' ').map(pair=>[+pair[0],+pair[1]]):[];
const equal=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const vector=(a,b)=>b.map((x,i)=>Math.sign(x-a[i]));
export const count=charts.length;
export function level(index,today){
  const daily=index===count;
  const key=Date.parse(today+'T00:00:00Z')/86400000;
  const [title,story,line,gems,falseMirrors,blocks]=charts[daily?2+key%4:index];
  const rotate=daily?Math.floor(key/4)%4:0;
  function read(text){
    return coords(text).map(([x,y])=>{
      if(daily&&Math.floor(key/16)%2)x=6-x;
      for(let n=0;n<rotate;n++)[x,y]=[6-y,x];
      return [x,y];
    });
  }
  const path=read(line);
  const mirrors=path.slice(1,-1).map((point,i)=>{
    const [x,y]=vector(path[i],point),[u,v]=vector(point,path[i+2]);
    return {point,solution:(x*v+y*u)>0?1:0};
  });
  const solution=mirrors.map(m=>m.solution);
  for(const point of read(falseMirrors))mirrors.push({point,solution:null});
  const initial=mirrors.map(({solution:s},i)=>s===null?(i+index)%2:
    (s+(index===0?1:1+((daily?key:index)+i)%2))%3);
  return {title:daily?'今夜の星図':title,story:daily?today+'　今夜だけの光の道を見つけよう。':story,
    id:daily?'night-'+today:'sky-'+(index+1),start:path[0],direction:vector(path[0],path[1]),goal:path.at(-1),
    stars:read(gems),walls:read(blocks),mirrors,initial,solution};
}
export function trace(board,angles){
  let [x,y]=board.start,[dx,dy]=board.direction;
  const path=[[x,y]],seen=new Set(),lit=new Set();
  let arrived=false,loop=false;
  while(true){
    const state=[x,y,dx,dy].join(',');
    if(seen.has(state)){loop=true;break;}
    seen.add(state);x+=dx;y+=dy;
    if(x<0||x>6||y<0||y>6){path.push([x-dx*.55,y-dy*.55]);break;}
    const point=[x,y];path.push(point);
    if(equal(point,board.goal)){arrived=true;break;}
    if(equal(point,board.start)||board.walls.some(w=>equal(w,point)))break;
    const star=board.stars.findIndex(p=>equal(p,point));
    if(star!==-1)lit.add(star);
    const mirror=board.mirrors.findIndex(m=>equal(m.point,point));
    if(mirror<0)continue;
    if(angles[mirror]===0)[dx,dy]=[-dy,-dx];
    else if(angles[mirror]===1)[dx,dy]=[dy,dx];
  }
  return {path,lit,arrived,loop,win:arrived&&lit.size===board.stars.length};
}
