import * as THREE from '../maze/vendor/three.module.js';

// Paint one wraparound skyline. The horizon follows the camera's rotation,
// while the floating lanterns are nearer objects with parallax.
export function createLanternSky(scene,resources,makeCanvas){
 const sky=makeCanvas(2048,1024),ctx=sky.getContext('2d');
 if(!ctx?.createRadialGradient||!ctx.createLinearGradient||!ctx.fillText)return null;
 let seed=293;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const tau=Math.PI*2;
 const color=ctx.createLinearGradient(0,185,0,530);
 for(const [at,tone] of [[0,'#101337'],[.35,'#2b3063'],[.67,'#655388'],[.86,'#bd7790'],[.98,'#f5ba7e'],[1,'#cf9584']])color.addColorStop(at,tone);
 ctx.fillStyle=color;ctx.fillRect(0,0,2048,1024);
 function disk(x,y,r,fill){ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();}
 function glow(x,y,r,tone){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,tone);g.addColorStop(1,'#ffc57e00');disk(x,y,r,g);
 }
 for(let i=0;i<1800;i++){
  const x=rand()*2048,y=rand()*455,r=rand();
  if(r>.95)glow(x,y,7,'#ffce85ae');
  disk(x,y,.2+r*.7,'#fff3db');
  if(r>.985){ctx.fillRect(x-.38,y-3,.76,6);ctx.fillRect(x-2,y-.38,4,.76);}
 }
 glow(558,386,117,'#f8c383be');glow(558,386,47,'#fff39bd4');
 disk(558,386,20,'#ffefbd');disk(565,381,18,'#86648e');
 for(let i=0;i<70;i++){
  const x=rand()*2048,y=405+rand()*65;
  ctx.fillStyle='#ffd5ac1c';ctx.beginPath();ctx.ellipse(x,y,14+rand()*93,1+rand()*3,-.035,0,tau);ctx.fill();
 }
 for(let depth=0;depth<3;depth++){
  const tone=['#775780','#51476b','#363457'][depth];
  let x=0;
  while(x<2048){
   const y=478+depth*17+7*Math.sin(x*tau/256)+6*Math.cos(x*tau/128)-rand()*11;
   const w=5+rand()*13,h=rand()>.84?11+rand()*24:4+rand()*7;
   ctx.fillStyle=tone;ctx.fillRect(x,y,w+1,580-y);
   ctx.beginPath();ctx.moveTo(x-1,y);ctx.lineTo(x+w*.45,y-h);ctx.lineTo(x+w+1,y);ctx.fill();
   if(h>14){
    ctx.fillRect(x+w*.45,y-h-8,1,11);
    glow(x+w*.45,y-h-8,6,'#ffc561cf');disk(x+w*.45,y-h-8,1,'#fff3ad');
   }
   ctx.fillStyle='#ffd88a';
   for(let wy=y+4;wy<y+24;wy+=5)for(let wx=x+2;wx<x+w-1;wx+=4)if(rand()>.5)ctx.fillRect(wx,wy,1.25,2);
   x+=w;
  }
 }
 const keep=resource=>{resources.add(resource);return resource;};
 const texture=keep(new THREE.CanvasTexture(sky));texture.colorSpace=THREE.SRGBColorSpace;
 const dome=new THREE.Mesh(keep(new THREE.SphereGeometry(94,48,32)),keep(new THREE.MeshBasicMaterial({map:texture,side:THREE.BackSide,fog:false,depthWrite:false,toneMapped:false})));
 dome.renderOrder=-50;dome.name='lantern-sky';scene.add(dome);
 const paper=makeCanvas(96,96),c=paper.getContext('2d');
 const halo=c.createRadialGradient(48,48,0,48,48,47);halo.addColorStop(0,'#ffd88cfa');halo.addColorStop(.26,'#ff9e4a80');halo.addColorStop(1,'#ffac5f00');
 c.fillStyle=halo;c.fillRect(0,0,96,96);
 // A single carved lantern texture shared by all the floating lights.
 function carve(fill,points){
  c.fillStyle=fill;c.beginPath();c.moveTo(...points[0]);
  for(const [x,y]of points.slice(1))c.lineTo(x,y);c.fill();
 }
 carve('#7c492d',[[45,34],[48,24],[54,22],[51,26],[51,34]]);
 carve('#9eaa5a',[[49,31],[41,24],[33,24],[37,30]]);
 for(const [x,y,w,h,tone] of [[36,48,11,16,'#d35c29'],[60,48,11,16,'#cf582a'],[42,48,12,18,'#fa7f2e'],[54,48,12,18,'#f0792a'],[48,48,9,19,'#ff9d32']]){
  c.fillStyle=tone;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill();
 }
 const candle='#fffcad';
 carve(candle,[[33,46],[38,37],[44,46]]);
 carve(candle,[[52,46],[58,37],[63,46]]);
 carve(candle,[[31,49],[39,53],[42,53],[42,56],[47,56],[47,53],[56,53],[65,49],[57,60],[52,61],[52,58],[48,58],[48,62],[40,60]]);
 c.fillStyle='#ffd994';c.fillRect(47,67,2,7);
 const map=keep(new THREE.CanvasTexture(paper));map.colorSpace=THREE.SRGBColorSpace;
 const material=keep(new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,fog:false,toneMapped:false}));
 const lanterns=Array.from({length:19},(_,i)=>{
  const sprite=new THREE.Sprite(material);sprite.scale.setScalar(1.05+rand()*1.9);
  scene.add(sprite);return {sprite,angle:i*tau/19,radius:12+rand()*16,height:4+rand()*9};
 });
 return (eye,camera,time)=>{
  dome.visible=eye;if(eye)dome.position.copy(camera.position);
  for(const {sprite,angle,radius,height}of lanterns){
   sprite.visible=eye;
   if(eye)sprite.position.set(camera.position.x+Math.cos(angle+time*.011)*radius,height+.6*Math.sin(time*.6+angle*3),camera.position.z+Math.sin(angle+time*.011)*radius);
  }
 };
}
