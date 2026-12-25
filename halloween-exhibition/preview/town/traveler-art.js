import {scanAtlas} from '../diorama-city/atlas-layout.js?v=20261118-sprites-2';
import {loadArtImage} from '../maze/rpg-art.js?v=20261019-unified1';

const directions=['down','left','right','up'];

// Tower sprites use the third row for a rear three-quarter view. Both RPG
// renderers need a right-facing row instead. Keep guest RPG sheets intact.
export function travelerFrames(image,{host=false,guest=false,atlas=false}={}){
 const width=image.naturalWidth||image.width,height=image.naturalHeight||image.height;
 const layout={columns:4,rows:4,directions,idleColumn:host?1:0,walkColumns:host||guest?[0,1,2,3]:[1,2,3,2]};
 if(guest&&atlas)return {image,layout};
 const boxes=host||atlas?null:scanAtlas(image);
 if(!boxes&&!host&&!atlas){
  return {image,layout:{columns:1,rows:1,directions:[],idleColumn:0,walkColumns:[0],anchorX:.5,anchorY:1,contentHeight:Math.max(width,height)}};
 }
 const cell=224,canvas=document.createElement('canvas');
 canvas.width=canvas.height=4*cell;
 const ctx=canvas.getContext('2d');
 if(!ctx)return null;
 const scale=(cell-4)/(boxes?Math.max(...boxes.map(([l,t,r,b])=>Math.max(r-l,b-t))):Math.max(width,height)/4);
 for(let row=0;row<4;row++){
  const source=row===2?1:row;
  for(let col=0;col<4;col++){
   const [l,t,r,b]=boxes?.[source*4+col]||[col*width/4,source*height/4,(col+1)*width/4,(source+1)*height/4];
   const w=(r-l)*scale,h=(b-t)*scale;
   ctx.setTransform(row===2?-1:1,0,0,1,(col+.5)*cell,(row+1)*cell-2);
   ctx.drawImage(image,l,t,r-l,b-t,-w/2,-h,w,h);
  }
 }
 return {image:canvas,layout:{...layout,anchorY:boxes ? .99 : .94,contentHeight:boxes?cell-4:height/4*scale*.88}};
}

// Remote note profiles require an anonymous CORS response for WebGL. When
// the image cannot be used the original player remains available.
export async function loadTravelerAtlas(profile=globalThis.AtelierJourney?.profile?.()){
 // Guests keep the original Halloween edition of the host.
 if(profile?.guest||!profile?.avatar)return null;
 try{
  const src=new URL(profile.avatar);
  const remote=src.origin!==location.origin;
  if(remote&&!src.href.startsWith('https://assets.st-note.com/production/uploads/images/'))return null;
  function publicImage(){return Object.assign(new Image(),{crossOrigin:'anonymous',referrerPolicy:'no-referrer'});}
  const ImageClass=remote?publicImage:Image;
  const host=src.pathname.endsWith('/diorama-city/assets/host-portrait.webp');
  if(host)src.pathname=src.pathname.replace('host-portrait.webp','host-walk.webp');
  const image=await loadArtImage(src.href,{timeout:3500,priority:'high',ImageClass});
  return travelerFrames(image,{host,guest:profile.guest,atlas:profile.atlas});
 }catch{return null;}
}
