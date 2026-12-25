const points = {
  gate:[220,498], plaza:[330,495], fork:[373,483], avenue:[481,482],
  forecourt:[486,392], tower:[503,291], plazaWest:[166,448],
  stationPath:[157,383], station:[152,333], approach:[555,477],
  waterfront:[647,472], bank:[628,410], bridgeFoot:[637,376], bridge:[690,351],
  bridgeEnd:[747,335], northWalk:[602,326], south:[489,579],
  cafeWalk:[409,396], cafe:[390,377], park:[649,498], stationExit:[169,281],
  southWest:[347,575], southEast:[578,557],
  plazaRim:[142,496], plazaSouth:[230,536],plazaTop:[258,457],plazaBend:[322,466],
  towerWest:[440,302],towerEast:[555,302],parkLane:[625,561],bankTurn:[625,482],
};

const lanes = [
  ['gate','plaza',38], ['gate','plazaWest',33],
  ['plazaWest','plazaRim',17],['plazaRim','plazaSouth',18],['plazaSouth','plaza',21],
  ['plazaRim','gate',34],['gate','plazaSouth',32],['plazaWest','plazaTop',24],
  ['plazaTop','gate',30],['plazaTop','plazaBend',18],['plazaBend','plaza',21], ['plazaWest','stationPath',20],
  ['stationPath','station',20], ['plaza','fork',25], ['fork','avenue',23],
  ['avenue','forecourt',43], ['forecourt','tower',38], ['avenue','south',49],
  ['towerWest','towerEast',19],['towerEast','northWalk',14],['towerWest','forecourt',15],
  ['southEast','parkLane',15],['parkLane','bankTurn',14],
  ['plaza','southWest',25], ['southWest','south',24], ['south','southEast',23], ['southEast','park',20],
  ['avenue','approach',27], ['approach','waterfront',24], ['waterfront','bank',16],
  ['bank','bridgeFoot',8], ['bridgeFoot','bridge',8], ['bridge','bridgeEnd',8],
  ['tower','northWalk',10], ['northWalk','bridgeFoot',10],
  ['forecourt','cafeWalk',12], ['cafeWalk','cafe',12], ['waterfront','park',14],
  ['station','stationExit',14],
];

const places = {
  shops:{label:'乗り物のショップ',action:'車・バイク・自転車のお店へ',point:points.northWalk,sign:[608,280],venue:'avenueShops'},
  gate:{label:'時空の門',action:'作家街へ渡る',point:points.gate,sign:[220,399],link:'../town/?arrival=future-gate',
    scene:'青緑に光る結界が雨上がりの広場に浮かぶ。主人公が光へ手を伸ばす瞬間を横から描く。'},
  station:{label:'高架駅',action:'駅前を見学する',point:points.station,sign:[136,276],
    image:'./assets/street-station.webp', alt:'夕暮れのガラス張りの高架駅と、灯りのともった階段',
    scene:'ガラス屋根の駅で階段を見上げる瞬間と、ホームを通る電車の明かりを目で追う瞬間。',
    description:'駅前の広場。ここから眺めると、ガラス屋根の下を電車が通り抜けるのが見えます。'},
  tower:{label:'Atelier Tower',action:'マンションへ入る',point:points.tower,sign:[503,219],link:'../../../tower/?from=diorama',
    scene:'ガラスとブロンズの外壁に街の灯りが映る。アトリエに帰ってきた主人公をロビー側から迎える構図。'},
  cafe:{label:'カフェ',action:'カフェに入る',point:points.cafe,sign:[328,303],venue:'cafe'},
  park:{label:'水辺の公園',action:'公園に入る',point:points.park,sign:[663,442],venue:'park'},
  waterfront:{label:'水辺のデッキ',action:'水辺に立ち寄る',point:points.bridge,sign:[706,306],
    image:'./assets/street-deck.webp', alt:'運河のデッキから橋と向こう岸の灯りを見渡す夕景',
    scene:'デッキの欄干に手を置き、川面から橋へ視線を移す。空の青と対岸の温かい灯りが水に映る。',
    description:'水辺の歩道橋。日が落ちると、向かいの建物のネオンが水面に映ります。'},
  marketGate:{label:'高架の先',action:'高架をくぐって新しい街区へ',point:points.stationExit,sign:[215,224],
    cross:{area:'canal',arrival:'station'}},
  canalGate:{label:'運河の向こう',action:'橋を渡って新しい街区へ',point:points.bridgeEnd,sign:[784,268],
    cross:{area:'canal',arrival:'bridge'}, scene:'運河の橋を渡りながら、対岸の街の灯りを見つけた瞬間。'},
};

const canalPoints = {
  stationGate:[75,525], westSouth:[124,485], westMid:[158,369], westSquare:[195,210], station:[151,263],
  market:[316,199], middle:[497,204], east:[784,207], waterside:[810,149], eastMid:[849,332],
  eastSouth:[886,510], bridgeGate:[937,541], southWest:[174,525], south:[495,525],
  median:[494,409], crossing:[499,312], north:[504,102], upperEnd:[504,47],
  marketWalk:[323,525], marketFront:[323,489], fairGate:[864,392],
  manorGate:[655,205], southCourt:[495,577],
  sideWest:[419,385],sideEast:[581,385],sideGate:[424,511],sideLink:[593,514],
  canalNorth:[762,169],centralDock:[704,497],corner:[818,481],
};

const canalLanes = [
  ['stationGate','westSouth',26], ['westSouth','westMid',22], ['westMid','westSquare',20],
  ['westMid','station',14], ['station','westSquare',18], ['westSquare','market',19],
  ['market','middle',18], ['middle','east',16], ['east','waterside',19], ['east','eastMid',18],
  ['eastMid','eastSouth',23], ['eastSouth','bridgeGate',21],
  ['stationGate','southWest',24], ['westSouth','southWest',20], ['southWest','marketWalk',22],
  ['marketWalk','south',22], ['marketWalk','marketFront',14],
  ['south','eastSouth',30], ['south','median',39], ['median','crossing',34],
  ['sideGate','sideWest',10],['sideWest','median',12],['sideLink','sideEast',10],['sideEast','median',12],
  ['sideGate','marketFront',11],['sideLink','centralDock',11],['centralDock','corner',12],['corner','fairGate',13],
  ['east','canalNorth',14],['canalNorth','waterside',14],
  ['south','southCourt',28],
  ['crossing','middle',26], ['middle','north',23], ['north','upperEnd',11],
];

const canalPlaces = {
  stationGate:{label:'高架側の入口',action:'高架をくぐってTowerの街へ',point:canalPoints.stationGate,sign:[106,458],
    cross:{area:'tower',arrival:'station'}},
  canopy:{label:'ガラス屋根の市場前',action:'市場を眺める',point:canalPoints.market,sign:[316,139],
    image:'./assets/street-market.webp', alt:'アーチ形のガラス天井の下に、花や青果の店が並ぶ市場',
    scene:'ガラス屋根から差す夕暮れの光の中、市場を歩き、花屋の店先で一輪を選ぶ。',
    description:'高架のとなりのガラス屋根。夕方に灯りがともると、通りから店先が見渡せます。'},
  market:{label:'水辺のコンビニ',action:'コンビニに入る',point:canalPoints.marketFront,sign:[327,444],venue:'market'},
  manor:{label:'水鏡の屋敷',action:'水鏡の屋敷へ',point:canalPoints.manorGate,sign:[654,151],venue:'manor'},
  southCourt:{label:'運河の回遊広場',action:'広場でひと休み',point:canalPoints.southCourt,sign:[495,592],
    image:'./assets/street-south-court.webp', alt:'花の咲いた木を囲んで円形のベンチが並ぶ回遊広場',
    scene:'並木道が円形ベンチに続く広場。花の下で足を止め、木漏れ日と石畳の模様を眺める。',
    description:'並木道から続く回遊広場。高架側から運河までぐるりと歩き、対岸の灯りと街の暮らしを眺められます。'},
  avenue:{label:'中央大通り・乗り物のショップ',action:'通りの車・バイク・自転車のお店へ',point:canalPoints.crossing,sign:[519,260],venue:'avenueShops',
    description:'南北に伸びる並木道。南の広場、駅側の通り、運河の遊歩道へ歩いて行けます。'},
  waterside:{label:'運河の広場',action:'水辺の灯りを眺める',point:canalPoints.waterside,sign:[822,113],
    image:'./assets/street-canal-plaza.webp', alt:'運河に張り出した円形の広場と、対岸のタワー',
    scene:'運河に開けた円形広場で、水際の灯りと対岸に映るタワーを見渡す。水音の近さと広い空を表現する。',
    description:'運河沿いの円形広場。水面の向こうにTowerが見えます。'},
  fair:{label:'運河の遊園地',action:'遊園地に入る',point:canalPoints.fairGate,sign:[882,344],venue:'fair'},
  bridgeGate:{label:'運河側の入口',action:'橋を渡ってTowerの街へ',point:canalPoints.bridgeGate,sign:[886,477],
    cross:{area:'tower',arrival:'bridge'}},
};

// Building and attraction footprints, in the same coordinate space as paths.
// A tap on the picture itself can lead to its door even if the label is hidden.
const landmarks={
  tower:{tower:[505,156,110,126],station:[143,226,65,81],cafe:[328,329,65,49],park:[627,485,42,37],shops:[706,210,84,63]},
  canal:{canopy:[320,134,89,62],market:[295,402,96,69],manor:[621,146,63,53],fair:[730,387,82,82],waterside:[806,142,58,42]},
};
export function landmarkAt(area,[x,y]){
  return Object.keys(landmarks[area]||{}).find(name=>{
    const [cx,cy,w,h]=landmarks[area][name];
    return ((x-cx)/w)**2+((y-cy)/h)**2<=1;
  });
}

export const streetAreas = {
  tower:{title:'近未来街区',points,lanes,places,arrivals:{tower:[503,320],gate:[251,512],station:[163,306],bridge:[719,342]},
    image:'./assets/district-detailed.webp'},
  canal:{title:'運河街区',points:canalPoints,lanes:canalLanes,places:canalPlaces,
    arrivals:{station:[94,516],bridge:[912,528]}, image:'./assets/canal-detailed.webp',
    alt:'高架駅とガラス屋根の市場、並木の大通りと広い運河沿いの遊歩道がある街区'},
};

export const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const clamp=value=>Math.max(0,Math.min(1,value));
// The two street plans are static. Movement and route searches share their lane geometry.
const geometry=new WeakMap();
function streetGeometry(area) {
  if(!geometry.has(area)){
    const lanes=area.lanes.map(([from,to,radius])=>{
      const [x,y]=area.points[from], [endX,endY]=area.points[to];
      const dx=endX-x,dy=endY-y;
      return {x,y,dx,dy,radius,length2:dx*dx+dy*dy,radius2:radius*radius};
    });
    geometry.set(area,{lanes,visibility:new Map()});
  }
  return geometry.get(area);
}
export function walkable([x,y],area) {
  for(const lane of streetGeometry(area).lanes){
    const ox=x-lane.x,oy=y-lane.y;
    const t=clamp((ox*lane.dx+oy*lane.dy)/lane.length2);
    const ex=ox-t*lane.dx,ey=oy-t*lane.dy;
    if(ex*ex+ey*ey<=lane.radius2)return true;
  }
  return false;
}
// A lane is a segment with rounded ends. Intersect a proposed step with the
// rectangle and two discs of each lane. Their intervals must cover the entire
// step: checking only sampled points cuts across corners or thin strips of water.
export function canWalk(a,b,area) {
  const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
  if(!len)return walkable(a,area);
  const ux=dx/len,uy=dy/len,ranges=[];
  for(const lane of streetGeometry(area).lanes){
    const ox=lane.x-a[0],oy=lane.y-a[1];
    for(const [x,y] of [[ox,oy],[ox+lane.dx,oy+lane.dy]]){
      const radius2=lane.radius2-(x*uy-y*ux)**2;
      if(radius2<0)continue;
      const mid=x*ux+y*uy,span=Math.sqrt(radius2);
      if(mid+span>=0 && mid-span<=len)ranges.push([mid-span,mid+span]);
    }
    const size=Math.sqrt(lane.length2),vx=lane.dx/size,vy=lane.dy/size;
    let lo=0,hi=len;
    // Along and perpendicular to the lane, respectively.
    for(const [p,v,min,max] of [
      [-ox*vx-oy*vy,ux*vx+uy*vy,0,size],
      [ox*vy-oy*vx,uy*vx-ux*vy,-lane.radius,lane.radius],
    ]){
      if(Math.abs(v)<1e-9){if(p<min||p>max){hi=-1;break;}}
      else{
        const l=(min-p)/v,r=(max-p)/v;
        lo=Math.max(lo,Math.min(l,r));hi=Math.min(hi,Math.max(l,r));
      }
    }
    if(hi>=lo)ranges.push([lo,hi]);
  }
  let reached=0;
  for(const [start,end] of ranges.sort((a,b)=>a[0]-b[0])){
    if(start>reached+1e-7)break;
    reached=Math.max(reached,end);
    if(reached>=len-1e-7)return true;
  }
  return false;
}

function closest(point,a,b) {
  const x=b[0]-a[0],y=b[1]-a[1];
  const t=clamp(((point[0]-a[0])*x+(point[1]-a[1])*y)/(x*x+y*y||1));
  return [a[0]+t*x,a[1]+t*y];
}
// Forgive taps just past a kerb, preserving the route around buildings. An
// indoor floor uses its real boundary instead of a rectangular approximation.
export function snapGround(point,area,polygon,maxGap) {
  let gap=maxGap,nearest=null;
  function consider(p){
    const d=distance(point,p);
    if(d<=gap){gap=d;nearest=p;}
  }
  if(polygon){
    polygon.forEach((p,i)=>consider(closest(point,p,polygon[(i+1)%polygon.length])));
  }else{
    for(const [from,to,width] of area.lanes){
      const center=closest(point,area.points[from],area.points[to]);
      const d=distance(center,point);
      // Keep a small clearance so the next step has room to turn.
      const t=d?Math.min(1,(width-2)/d):1;
      consider(point.map((v,i)=>center[i]+(v-center[i])*t));
    }
  }
  return nearest;
}

// Project movement onto the edge being followed, never taking a step that
// crosses a railing. This lets an eight-way pad follow a curved or narrow lane.
export function steer(start,direction,step,area,polygon,clear) {
  const length=Math.hypot(...direction);
  if(!length||!step)return start;
  const dx=direction[0]/length,dy=direction[1]/length;
  const direct=[start[0]+dx*step,start[1]+dy*step];
  if(clear(start,direct))return direct;
  let best=start,score=.26;
  function slide(a,b,reach){
    const foot=closest(start,a,b);
    if(distance(start,foot)>reach+step+.1)return;
    const size=distance(a,b);
    if(!size)return;
    const tx=(b[0]-a[0])/size,ty=(b[1]-a[1])/size;
    const dot=tx*dx+ty*dy;
    if(Math.abs(dot)<=score)return;
    const amount=step*Math.sign(dot)*(.5+.5*Math.abs(dot));
    const next=[start[0]+tx*amount,start[1]+ty*amount];
    if(clear(start,next)){best=next;score=Math.abs(dot);}
  }
  if(polygon)polygon.forEach((a,i)=>slide(a,polygon[(i+1)%polygon.length],0));
  else for(const [a,b,width] of area.lanes)slide(area.points[a],area.points[b],width);
  if(best!==start)return best;
  // At the rounded end of a lane the next tangent can point towards the new
  // path before its centre line is reached. Bridge that small turn gently.
  for(const angle of [.28,.55,.8,1.07,1.27]){
    for(const sign of [-1,1]){
      const c=Math.cos(angle),s=sign*Math.sin(angle);
      const next=[start[0]+(dx*c-dy*s)*step,start[1]+(dy*c+dx*s)*step];
      if(clear(start,next))return next;
    }
  }
  return start;
}
export function walkingRoute(start,target,area) {
  if (!walkable(target,area)) return [];
  if (canWalk(start,target,area)) return [target];
  const vertices=[start,...Object.values(area.points),target];
  const previous=new Map();
  const costs=new Map([[0,0]]);
  const unseen=new Set(vertices.keys());
  const end=vertices.length-1;
  const visibility=streetGeometry(area).visibility;
  function connected(a,b) {
    if(a===0 || b===end)return canWalk(vertices[a],vertices[b],area);
    // Only the fixed street vertices have stable indices across different walks.
    const pair=Math.min(a,b)*end+Math.max(a,b);
    if(!visibility.has(pair))visibility.set(pair,canWalk(vertices[a],vertices[b],area));
    return visibility.get(pair);
  }
  while (unseen.size) {
    const next=[...unseen].sort((a,b)=>(costs.get(a) ?? Infinity)-(costs.get(b) ?? Infinity))[0];
    if (next===end || !costs.has(next)) break;
    unseen.delete(next);
    for (const vertex of unseen) {
      const cost=costs.get(next)+distance(vertices[next],vertices[vertex]);
      if (cost>=(costs.get(vertex) ?? Infinity) || !connected(next,vertex)) continue;
      costs.set(vertex,cost);
      previous.set(vertex,next);
    }
  }
  if (!costs.has(end)) return [];
  const path=[];
  for (let vertex=end;vertex!==0;vertex=previous.get(vertex)) path.unshift(vertices[vertex]);
  return path;
}
