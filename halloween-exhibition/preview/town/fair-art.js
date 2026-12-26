import {drawCreatorHomeMotif2D} from './creator-home-painter.js';
// The fair hangs over the roadway. Nothing here adds a collision tile or
// blocks the passage from a creator's front door to the neighbouring bridge.
export const garlands={
 'lantern-town':[[32.5,13.5],[24.5,23],[41.5,29],[53.5,41],[24.5,36.5]],
 'creator-quarter':[[39.5,78.5],[39.5,70.5],[39.5,55.5],[39.5,39],[39.5,22],[39.5,10],[21.5,66],[57.5,66],[21.5,32],[57.5,32]]
};
export const sag=i=>3.34+.86*(i/8)**2;

function ellipse(c,x,y,a,b,colour){
 c.fillStyle=colour;c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fill();
}
function light(c,x,y,r,colour){
 const glow=c.createRadialGradient(x,y,0,x,y,r);
 glow.addColorStop(0,colour);glow.addColorStop(1,colour.slice(0,7)+'00');ellipse(c,x,y,r,r,glow);
}
function shape(c,coords,colour){
 c.fillStyle=colour;c.beginPath();coords.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();
}
export function pumpkin(c,x,y,size,body='#fa7f29',edge='#c73b16'){
 c.save();c.translate(x,y);c.scale(size,size);
 light(c,0,0,40,body+'99');
 shape(c,[[-3,-7],[-1,-15],[6,-17],[3,-12],[3,-7]],'#6b4833');
 shape(c,[[0,-11],[-3,-14],[-10,-14],[-8,-11]],'#a5ab47');
 for(const [offset,r,h,fill] of [[-9,6,9,edge],[9,6,9,edge],[-6,6,10,body],[6,6,10,body],[0,6,11,edge],[0,5,11,body]])ellipse(c,offset,0,r,h,fill);
 ellipse(c,-5,-8,2,.8,'#fff9bf');
 for(const d of [-1,1])shape(c,[[2*d,0],[7*d,-6],[10*d,0]],'#401a34');
 for(const d of [-1,1])shape(c,[[4*d,-1],[7*d,-4],[8*d,-1]],'#fffda0');
 shape(c,[[-10,2],[-6,4],[-2,4],[-2,6],[1,6],[1,4],[6,4],[10,2],[6,7],[4,7],[4,6],[2,6],[2,8],[-4,8]],'#fffda0');
 c.restore();
}
export function bunting(c,x,y,tile,t,alpha){
 c.save();c.translate(x,y);c.scale(tile/64,tile/64);c.globalAlpha*=alpha;
 c.beginPath();c.moveTo(-256,-269);c.quadraticCurveTo(0,-159,256,-269);
 c.strokeStyle='#391e36';c.lineWidth=3;c.stroke();c.strokeStyle='#e6aa59';c.lineWidth=1;c.stroke();
 for(let i=-8;i<=8;i++){
  const x=i*32,y=-sag(i)*64;
  c.save();c.translate(x,y);c.rotate(.1*Math.sin(2*t+x*.035));c.fillStyle='#efc985';c.fillRect(-1,0,2,12);
  if(i%4===0)pumpkin(c,0,23,.92);
  else if(i%2===0) {
   light(c,0,13,23,'#ffb333ba');
   shape(c,[[-6,6],[6,6],[5,19],[0,22],[-5,19]],'#713644');
   c.fillStyle='#ffdd87';c.fillRect(-4,8,8,10);c.fillStyle='#fffadd';c.fillRect(-2,9,4,7);
  }else{
   shape(c,[[-10,1],[10,1],[8,22],[0,31],[-8,22]],'#e7a95f');
   shape(c,[[-9,2],[9,2],[7,21],[0,28],[-7,21]],i%4===1?'#943159':'#502d74');
   shape(c,[[0,7],[4,14],[0,21],[-4,14]],'#ffc963');
  }
  c.restore();
 }
 c.restore();
}

// Fully deterministic expanding shells. Streams share a ballistic centre;
// gravity pulls the embers down as aerodynamic drag slows the outer points.
const tau=Math.PI*2;
const patterns=['amber','mint','orchid'].map((kind,index)=>{
 const points=[];
 const edge=(a,b,count)=>{for(let i=0;i<count;i++)points.push(a.map((v,j)=>v+(b[j]-v)*i/count));};
 const ring=(x,y,rx,ry,n)=>{for(let i=0;i<n;i++)points.push([x+rx*Math.cos(i*tau/n),y+ry*Math.sin(i*tau/n)]);};
 if(!index){
  ring(0,0,1,.77,64);edge([0,-.78],[.18,-1],7);
  for(const sign of [-1,1]){edge([.5*sign,-.48],[.28*sign,-.09],7);edge([.28*sign,-.09],[.58*sign,-.09],6);}
  const smile=[[-.7,.08],[-.31,.43],[.06,.26],[.3,.46],[.7,.08]];
  for(let i=0;i<4;i++)edge(smile[i],smile[i+1],9);
 }else if(index===1){
  const star=i=>[Math.sin(i*tau/10)*(i%2?.42:.89),-Math.cos(i*tau/10)*(i%2?.42:.89)];
  for(let i=0;i<10;i++)edge(star(i),star(i+1),9);
  ring(0,0,1.09,1.09,46);
 }else{
  for(let i=0;i<=75;i++){
   const angle=-2.17+i/75*4.34;
   points.push([-.08-Math.cos(angle)*.92,Math.sin(angle)*.92]);
   points.push([.55-Math.cos(angle*.65)*.84,Math.sin(angle*.65)*.78]);
  }
  ring(.62,.07,.15,.15,15);
 }
 return points;
});
function burst(c,x,y,radius,t,colour){
 if(t<0||t>2.6)return;
 const pos=(i,age)=>[x+i[0]*radius*(1-Math.exp(-3.5*age)),y+i[1]*radius*(1-Math.exp(-3.5*age))+radius*.17*age*age];
 c.save();c.globalCompositeOperation='lighter';
 c.globalAlpha=Math.min(1,(2.6-t)*.93);
 light(c,x,y,radius*(.72+t*.44),colour.colour+'32');
 if(t<.55)light(c,x,y,radius*(.62-t),'#fff4aad9');
 const pattern=patterns[['amber','mint','orchid'].indexOf(colour.id)];
 c.strokeStyle=colour.colour;c.lineWidth=1.75;
 c.beginPath();
 for(const point of pattern){c.moveTo(...pos(point,Math.max(0,t-.12)));c.lineTo(...pos(point,t));}
 c.stroke();
 for(let i=0;i<pattern.length;i++){
  const [px,py]=pos(pattern[i],t);
  const size=1.42+.5*Math.cos(t*14+i);
  c.fillStyle=i%3===0?'#fff9cc':colour.colour;
  c.fillRect(px-size,py-size,2*size,2*size);
 }
 c.restore();
}
export function volley(c,w,h,seconds,order){
 if(seconds<0||seconds>4.5)return;
 c.save();c.fillStyle='rgba(15,7,41,'+Math.min(.58,seconds*2,(4.5-seconds)*.45)+')';c.fillRect(0,0,w,h);
 const radius=Math.min(w*.27,h*.225);
 for(let i=0;i<3;i++){
  const x=w*[.29,.73,.51][i],y=h*[.31,.37,.485][i];
  const t=seconds-i*.61;
  if(t>=0&&t<.63){
   const u=t/.63;
   for(let n=0;n<17;n++){
    const a=Math.max(0,u-n*.011);
    const px=w*.5+(x-w*.5)*a,py=y+(h-y)*(1-a)**1.72;
    light(c,px,py,(19-n)*.81,order[i].colour+'cc');ellipse(c,px,py,2,2,'#fff8d2');
   }
  }else burst(c,x,y,radius*(i===2?1.18:.8),t-.63,order[i]);
 }
 c.restore();
}
export function drift(c,w,h,t,seed){
 for(let i=0;i<30;i++){
  const phase=t*(.06+i%4*.017)+i*.1817+seed;
  const x=(((i*167.4+seed)*.0031)%1)*w+Math.sin(phase*6)*21;
  const y=h-(phase%1)*h;
  const flutter=Math.sin(i+4*t);
  const r=1+i%3;
  c.globalAlpha=(.53+.25*flutter)*Math.sin((phase%1)*Math.PI);
  if(i%3===0){
   c.save();c.translate(x,y);c.rotate(i+2*t);
   shape(c,[[0,6],[r*2,0],[1,-5],[-r,0]],i%2?'#ffb34a':'#ffd58a');
   c.restore();
  }else{light(c,x,y,5*r,'#ff9b3890');ellipse(c,x,y,r*.69,r*.69,'#fffab7');}
 }
 c.globalAlpha=1;
 // A procession of bats with offset wingbeats. Hide between flights.
 for(let i=0;i<5;i++){
  const x=((t/18+.032*i+.03)%1)*w*2-90;
  if(x>w+24||x< -25)continue;
  const y=65+h*(.065+.072*Math.sin(t*.95+i*.52))+(i%3)*12;
  const lift=5+8*Math.sin(11*t+i*3);
  c.save();c.translate(x,y);c.rotate(-.21*Math.cos(t+i*.46));
  for(const sign of [-1,1])shape(c,[[0,1],[sign*5,-lift*.58],[sign*15,-lift],[sign*11,-lift*.21],[sign*9,-lift*.31],[sign*6,2],[sign*4,1],[0,5]],'#231429');
  ellipse(c,0,0,2.4,5,'#271729');c.restore();
 }
}
export function routeMarkers(c,project,position,queue,t){
 if(!queue.length)return;
 const start=project({...position,y:.03});
 if(start){
  c.save();c.lineDashOffset=-22*t;c.strokeStyle='#ffe3a7ca';c.lineWidth=3;c.setLineDash([3,8]);
  c.beginPath();c.moveTo(start.x,start.y);
  for(const node of queue){
   const pin=project({...node,y:.03});
   if(!pin)break;
   c.lineTo(pin.x,pin.y);
  }
  c.stroke();c.restore();
 }
 const goal=project({...queue[queue.length-1],y:.08});
 if(goal){
  c.beginPath();c.ellipse(goal.x,goal.y,15,6,0,0,tau);c.strokeStyle='#ffe091';c.lineWidth=2;c.stroke();
  light(c,goal.x,goal.y,29,'#feca5dca');
 }
}
export function seedLight(c,point,radius,item,t,picked){
 c.save();c.translate(point.x,point.y);c.scale(radius/20,radius/20);
 if(picked)c.globalAlpha=.65;
 const y=Math.sin(3.1*t)*3;
 pumpkin(c,0,y,1.13,item.colour,item.rim);
 if(!picked){
  for(let i=0;i<5;i++){
   const theta=i*tau/5+1.7*t;
   const x=21*Math.cos(theta),z=21*Math.sin(theta);
   ellipse(c,x,y+z,1.8,1.8,'#fff2ad');
  }
  shape(c,[[-6,y-27],[6,y-27],[0,y-21]],'#fff5b3');
 }else shape(c,[[-6,-1],[-1,3],[7,-7],[11,-3],[0,9],[-9,2]],'#fff5b3');
 c.restore();
}

const publicRooms={
 'candle-shop':['#582437','#ffc576','lantern'],
 workshop:['#174254','#e5bb7b','twin-stars'],
 library:['#27183d','#e9c494','open-book'],
 inn:['#174943','#efd994',null],
 clocktower:['#302557','#edd689','three-stars']
};
// The room fits the screen at every pullback. Paint only the empty extensions
// beyond the walls so no furnishing, resident or letter gets covered.
export function studioBorder(ctx,w,h,project,map,t){
 const top=project({x:map.width*.5,z:0,y:3.7}),bottom=project({x:map.width*.5,z:map.height+1,y:0});
 if(!top||!bottom)return;
 const house=map.creatorHome;
 const [roof,accent,motif]=house?[house.homePalette.roof,house.homePalette.trim,house.motif]:publicRooms[map.id]||publicRooms.inn;
 ctx.save();
 if(top.y>35){
  const gap=Math.min(h*.34,top.y-8),sky=ctx.createLinearGradient(0,0,0,gap);
  sky.addColorStop(0,roof+'ca');sky.addColorStop(1,roof+'00');
  ctx.fillStyle=sky;ctx.fillRect(0,0,w,gap);
  for(let i=0;i<33;i++){
   const x=(i*.618034%1)*w,y=(i*.29924%1)*gap;
   const a=.7+.25*Math.sin(t*1.8+i);
   ctx.globalAlpha=a;ellipse(ctx,x,y,.75,.75,'#fff4c8');
  }
  ctx.globalAlpha=1;
  const distance=Math.min(w*.145,76);
  for(const side of [-1,1])for(let i=0;i<3;i++){
   const x=side===-1?distance*(i+1)*.58:w-distance*(i+1)*.58;
   const y=Math.min(96,gap)*(i===1?.76:.45)+1.1*Math.sin(t*2+i);
   ctx.strokeStyle=accent+'99';ctx.lineWidth=.8;
   ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,y);ctx.stroke();
   const radius=i===1?6:3;
   light(ctx,x,y,radius*3,'#ffb147a0');
   shape(ctx,[[x,y-radius],[x+radius*.56,y],[x,y+radius],[x-radius*.56,y]],'#ffe09b');
  }
  if(gap>47){
   const x=w*.5,y=gap*(gap>90?.37:.5),r=Math.min(21,gap*.33);
   ctx.strokeStyle=accent+'9e';ctx.lineWidth=1;
   ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(x,-y*.2,x,y);
   ctx.quadraticCurveTo(x,-y*.2,w,0);ctx.stroke();
   light(ctx,x,y,r*2.3,accent+'60');
   ellipse(ctx,x,y,r,r,'#191932');ctx.stroke();
   if(motif)drawCreatorHomeMotif2D(ctx,motif,x,y+1,r*.92,accent);
   else{
    ctx.fillStyle='#ffe5ac';ctx.beginPath();
    ctx.arc(x,y,12,.28,4.9);ctx.arc(x+3.6,y-3.5,9.12,4.6,.86,true);ctx.fill();
   }
   if(gap>90){
    ctx.textAlign='center';ctx.font='600 14px "Yu Mincho",serif';ctx.fillStyle='#ffe5ac';
    ctx.fillText(house?.homeLabel||map.name,x,y+39,w*.69);
   }
  }
 }
 if(bottom.y<h-20){
  const gap=Math.min(h*.35,h-bottom.y);
  const carpet=ctx.createLinearGradient(0,h-gap,0,h);
  carpet.addColorStop(0,roof+'00');carpet.addColorStop(1,roof+'d5');
  ctx.fillStyle=carpet;ctx.fillRect(0,h-gap,w,gap);
  // A sparse roofline below the cutaway. Keep it below every walkable tile.
  if(gap>76){
   const step=w/16;
   for(let i=0;i<16;i++){
    const x=step*i,y=h-gap*(.32+.26*(i*.718%1));
    ctx.fillStyle='#15122999';ctx.fillRect(x,y,step+.5,h-y);
    shape(ctx,[[x,y],[x+step*.48,y-Math.min(15,step*.45)],[x+step,y]],'#17142dba');
    ctx.fillStyle=accent+'63';ctx.fillRect(x+step*.32,y+5,2,4);
    if(i%3)ctx.fillRect(x+step*.6,y+5,2,4);
   }
  }
  for(let i=0;i<19;i++){
   const phase=(i*.731+t*.18)%1;
   const x=(.45+i*.3451)%1*w,y=h-gap*(1-phase*.69);
   ctx.globalAlpha=.62*Math.sin(phase*Math.PI);
   ellipse(ctx,x,y,1.4,1.4,accent);
  }
 }
 ctx.restore();
}
