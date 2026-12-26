export function picture(c,img,w,h,focus){
  const factor=Math.max(w/img.width,h/img.height);
  const x=(w-img.width*factor)*focus;
  c.drawImage(img,x,(h-img.height*factor)*.5,img.width*factor,img.height*factor);
}
export function weather(c,style,seed){
  let value=seed+1;
  const random=()=>{value=Math.imul(1664525,value)+1013904223>>>0;return value/4294967296};
  c.save();
  if(style===1){
    c.fillStyle='#2b173024';c.fillRect(0,0,1920,1080);
    c.globalCompositeOperation='screen';
    for(let i=0;i<94;i++){
      const x=random()*1920,y=random()*1080,r=8+random()*50;
      const glow=c.createRadialGradient(x,y,1,x,y,r);
      glow.addColorStop(0,'#fffcdbbe');glow.addColorStop(.1,'#ffd16a85');glow.addColorStop(1,'#ffaf3500');
      c.fillStyle=glow;c.fillRect(x-r,y-r,2*r,2*r);
      if(i%6===0){
        c.fillStyle='#ffffe9ea';c.beginPath();
        for(let j=0;j<8;j++){
          const a=j*Math.PI/4,length=j%2?r*.07:r*.63;
          c.lineTo(x+Math.cos(a)*length,y+Math.sin(a)*length*1.45);
        }
        c.fill();
      }
    }
  }else if(style===2){
    c.fillStyle='#210d462a';c.fillRect(0,0,1920,1080);
    for(let i=0;i<56;i++){
      c.save();c.translate(random()*1920,random()*1080);
      c.rotate(random()*6);const r=3+random()*23;c.scale(r,r);
      c.fillStyle=i%3?'#ffcbebd9':'#fe8ca9c4';
      c.fill(new Path2D('M0 0 C-.93 -.2 -1 -1 -.18 -1.6 L.03 -1.36 L.28 -1.59 Q1 -.57 0 0'));
      c.restore();
    }
  }else if(style===3){
    c.fillStyle='#0715474d';c.fillRect(0,0,1920,1080);
    c.strokeStyle='#d0f8ff66';c.lineWidth=2;
    c.beginPath();
    for(let i=0;i<680;i++){
      const x=random()*1920,y=random()*1080,h=random()*46;
      c.moveTo(x,y);c.lineTo(x-8,y+h);
    }
    c.stroke();
  }
  c.restore();
}
