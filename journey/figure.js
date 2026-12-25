// Original cut-paper characters. Angles, position and articulation are drawn for
// each pose. The stored designs contain palette and wardrobe indices only.
export const choices=[
 ['style','髪型',['ショート','ボブ','ロング','ポニー','ウェーブ']],
 ['hair','髪色',['黒藍','栗色','薄桜','銀','青緑','金茶','菫']],
 ['skin','肌色',['象牙','杏','小麦','褐色','深茶']],
 ['eye','瞳',['琥珀','エメラルド','青空','ラベンダー','墨']],
 ['suit','服',['星のコート','街のパーカー','リボンワンピ','書店のベスト']],
 ['dye','服の色',['ピーコック','ボルドー','ロイヤル','若葉','紫紺','珊瑚','墨青']],
 ['detail','小物',['なし','丸メガネ','星の髪留め','ベレー帽','ヘッドホン']]
];
const hair=['#30354c','#95503a','#ed8da8','#d1d9e9','#158693','#efa657','#9468bd'];
const skin=['#ffe6d3','#ffceaa','#d69768','#a36247','#754231'];
const eyes=['#ad5b1a','#249978','#2475bb','#8f56c8','#323652'];
const cloth=['#117a86','#a23755','#2857af','#518456','#6047a5','#d76548','#283951'];
export const swatches={hair,skin,eye:eyes,dye:cloth};
export function recipe(value){
  const design={};
  for(const [k,,values] of choices)design[k]=Number.isInteger(value?.[k])&&values[value[k]]?value[k]:0;
  return design;
}
export const example=recipe({style:1,hair:1,eye:1,detail:2});
function light(c,n){
  return '#'+c.slice(1).match(/../g).map(x=>Math.min(255,Math.max(0,parseInt(x,16)+n)).toString(16).padStart(2,'0')).join('');
}
export function figure(c,d,row=0,phase=0,walk=false,blink=false){
  const ink='#221e35',gold='#ffcc72',ivory='#fff7dd',coat=cloth[d.dye],locks=hair[d.hair],face=skin[d.skin];
  const side=row===1, back=row>1, skew=row===2, yaw=side?1:skew?.64:0;
  const pulse=walk?Math.cos(phase):0, lift=walk?Math.sin(phase):0;
  const bounce=walk?2.8*Math.cos(phase*2):Math.sin(phase)*1.25;
  const drift=walk?Math.sin(phase-.4)*3:Math.sin(phase)*.9;
  function fill(path,color,stroke=ink,width=2){
    if(color){c.fillStyle=color;c.fill(path)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(path)}
  }
  function p(path,...args){fill(new Path2D(path),...args)}
  function oval(x,y,rx,ry,...args){const a=new Path2D();a.ellipse(x,y,rx,ry,0,0,Math.PI*2);fill(a,...args)}
  function part(x,y,a,fn){c.save();c.translate(x,y);c.rotate(a);fn();c.restore()}
  function grad(color,y,h){
    const g=c.createLinearGradient(0,y,0,y+h);
    g.addColorStop(0,light(color,34));g.addColorStop(.46,color);g.addColorStop(.97,light(color,-35));return g;
  }
  function star(x,y,r){
    part(x,y,-.14,()=>{c.scale(r,r);p('M0 -1 L.26 -.3 L1 -.1 L.43 .27 L.57 1 L0 .63 L-.6 .94 L-.48 .22 L-1 -.18 L-.28 -.33Z',gold,'#7b4724',.14);p('M0 -.81L.05 .05L-.54 -.08Z',ivory,null)});
  }
  function segment(x,y,a,b,r,f,trim){
    const h=Math.hypot(a-x,b-y);
    part(x,y,Math.atan2(x-a,b-y),()=>{
      const k=new Path2D();k.roundRect(-r,-r*.75,r*2,h+r*1.5,r*.85);fill(k,f,ink,2.25);
      if(trim){c.fillStyle=trim;c.fillRect(-r+1,h-3,r*2-2,3)}
    });
  }
  function leg(sign){
    const far=yaw&&sign<0, swing=sign*pulse, kneeLift=Math.max(0,-sign*lift);
    const jointX=sign*(12-10*yaw),jointY=174+bounce;
    const footX=sign*(15-13*yaw)-swing*yaw*31;
    const footY=239-kneeLift*13+(back?-1:1)*swing*(1-yaw)*3-(far?4:0);
    const kneeX=(jointX+footX)*.5-yaw*(3+13*kneeLift)+(1-yaw)*kneeLift*sign*3,kneeY=(jointY+footY)*.5-5*kneeLift;
    const leg=far?'#292a45':'#474562';
    segment(jointX,jointY,kneeX,kneeY,10,leg);
    segment(kneeX,kneeY,footX,footY,8.7,leg,ivory);
    part(footX,footY,-kneeLift*yaw*.36,()=>{
      if(!yaw&&sign>0)c.scale(-1,1);
      p('M-10 -12 L9 -12 L11 8 Q9 13 0 13 H-16 Q-23 13 -19 4 L-11 -2Z',grad('#6d413c',-13,25));
      p('M-18 8 Q-5 10 10 8 L10 13 H-18Z','#2b263b',ink,1.4);
      p('M-9 -8L7 -8 M-10 -4L-2 -4 M-13 0L-6 0',null,gold,2.3);
    });
  }
  function sleeve(sign){
    const far=yaw&&sign<0;
    const x=sign*(24-yaw*19),y=123+bounce;
    const dx=pulse*yaw*sign*28, dy=walk?(1-yaw)*pulse*sign*7:0;
    const handX=x+dx+sign*(9-yaw*8)-yaw*7,handY=y+48+dy-Math.abs(dx)*.36;
    const midX=(handX+x)/2+sign*3+yaw*3,midY=(handY+y)/2+3;
    const color=far?light(coat,-38):d.suit===3?'#efdcbb':light(coat,14);
    oval(handX,handY+3,8.5,10,face);
    segment(x,y,midX,midY,11.7,color);
    segment(midX,midY,handX,handY-5,10,color,d.suit===1?ivory:gold);
  }
  c.save();c.lineJoin='round';c.lineCap='round';
  if(d.style===2||d.style===3){
    part(5+yaw*10,58,-.1-yaw*.13+drift*.026,()=>{
      if(d.style===2)c.scale(1.24,1);
      p('M-22 -9 C35 -31 33 8 30 46 Q25 70 42 86 Q10 99 14 85 L2 94 C-21 83 -37 20 -22 -9Z',grad(locks,0,97));
      p('M8 71 Q21 29 10 9 Q31 36 8 71',light(locks,28),null);
      if(d.style===3)oval(5,3,15,9,gold);
    });
  }
  leg(-1);leg(1);sleeve(-1);
  part(-yaw*2,114+bounce,yaw*.07-.016*drift,()=>{
    c.scale(1-yaw*.26,1);
    if(d.suit===2){
      p('M-21 16 Q-20 50 -43 80 Q0 97 43 80 Q20 50 21 16Z',grad(coat,22,70));
      p('M-39 76Q0 90 39 76 M-34 70 Q0 82 34 70',null,ivory,2.5);
    }
    p(d.suit===0?'M-25 7 Q0 -10 25 7 L34 72 L8 78 L0 60 L-8 78 L-34 72Z':'M-26 8 Q0 -9 26 8 Q24 36 30 60 Q0 70 -30 60Z',grad(coat,4,63));
    if(!back){
      p('M-18 1L0 36L18 1Z',ivory,ink,1.6);
      if(d.suit===1){
        p('M-24 4Q-40 2 -30 -9 L30 -9 Q40 4 24 8 L0 21Z',light(coat,20));
        p('M-6 17V36 M6 17V39 M-21 55 L-12 39 H12 L21 55Z',null,ivory,2);
      }else{
        p('M-20 4L-29 21L0 37L-11 5 M20 4L29 21L0 37L11 5',light(coat,25),ink,1.6);
        for(let i=0;i<3;i++)oval(0,39+i*10,2.6,2.6,gold,ink,1);
        if(d.suit===2)p('M0 14 L-14 7 L-15 24 L0 18 L15 24 L14 7Z','#ca4f69');
        star(0,16,7);
      }
    }else{p('M-17 3 L0 29 L17 3Z',light(coat,20));star(0,14,7)}
    if(d.suit!==2){
      p('M-24 6L27 54',null,ink,7);
      p('M-24 6L27 54',null,'#ca9564',4);
      p('M10 42H34V63Q22 68 10 63Z','#8e5138');
      p('M10 42H34L30 53H14Z','#c38151');oval(22,52,2,2,gold,null);
    }
  });
  sleeve(1);
  part(-yaw*6+drift*.31,66+bounce,-.008*drift,()=>{
    if(d.style===1||d.style===2){
      p('M-55 -2Q-61 38 -52 62 L-42 58 L-31 62 L40 57 L56 61 Q65 27 51 -14Z',grad(locks,-11,78));
    }
    const crown=grad(locks,-52,101);
    p('M-53 19 Q-70 -22 -35 -42 Q-14 -57 6 -50 Q32 -54 48 -30 Q70 -4 51 32 Q42 50 8 49 Q-38 52 -53 19Z',crown);
    if(d.style===4)for(const sign of [-1,1])for(let j=0;j<4;j++)oval(sign*(44+j*2),-16+j*19,14,17,crown,ink,1.7);
    if(!back){
      c.save();c.translate(-9*yaw,0);c.scale(1-.11*yaw,1);
      p('M-45 -15Q-55 11 -43 31Q-29 52 0 54Q45 49 48 14L41 -18Z',grad(face,7,100));
      for(const s of [-1,1]){
        if(side&&s<0)continue;
        oval(52*s-(side?24:0),18,7,9,face,ink,1.6);
        const x=s*21-(side?43:0);
        oval(x+s*5,28,9,4,'#e555693e',null);
        part(x,11,-s*.06,()=>{
          p('M-10 -12 Q0 -17 9 -13',null,light(locks,-20),2.6);
          if(blink) p('M-9 5 Q0 -1 9 5',null,ink,3.5);
          else{
            oval(0,5,10.2,12,'#fff',ink,1.8);
            oval(-yaw*2,5,7.6,11,grad(eyes[d.eye],12,-14),ink,1.9);
            oval(-yaw*2,1,4.2,7.1,ink,null);
            oval(-4,-.4,3.3,3.3,'white',null);oval(3,9,1.9,1.9,'#fffadf',null);
            p('M-10 0 Q-5 -10 10 -5 L13 -7',null,ink,3.3);
          }
        });
      }
      p(side?'M-39 35 Q-34 39 -29 34':'M-7 35 Q0 42 7 35',null,'#8f4244',2.3);
      if(d.detail===1){
        for(const s of [-1,1])if(!side||s>0)oval(s*21-(side?43:0),16,16,15,'#d3fdff21','#36273d',2.8);
        p(side?'M-6 13L25 10':'M-5 14Q0 11 5 14 M37 12L45 9 M-37 12L-45 9',null,ink,2.4);
      }
      c.restore();
      if(side)p('M5 -40 Q62 -34 55 13 Q49 44 21 45 Q36 5 5 -40Z',crown);
      p(d.style===0?'M-53 14Q-70 -30 -27 -46L-34 -54Q-8 -54 4 -44Q40 -55 49 -23L62 -13L50 -11L46 19L30 -11L7 -7L14 -20L-18 -4L-16 -21L-42 1L-44 -9Z':
        'M-52 25 Q-68 -30 -28 -44 Q4 -61 31 -40 Q63 -26 49 25 L37 -6 Q16 -7 1 -27 Q-1 -10 -29 -4 L-22 -15 L-43 -5Z',crown);
      p('M-43 -24 Q-26 -43 -3 -41 L-11 -37 Q-29 -35 -43 -24 M7 -39 Q27 -38 39 -22 L24 -29Z',light(locks,58),null);
      if(d.style===3||d.style===0)p('M-12 -47 Q-18 -67 -32 -51 Q-19 -55 -19 -44',locks,ink,1.9);
    }else{
      p('M-50 -19 Q-10 -70 39 -33 Q70 -12 48 34 L35 45 L37 37 L19 51 L13 44 L-8 52 L-30 42 L-38 47 L-54 25Z',crown);
      p('M-36 -22Q-4 -49 33 -25 Q4 -37 -36 -22',light(locks,38),null);
    }
    if(d.detail===2){star(39,-10,11);star(24,-16,5.5)}
    if(d.detail===3){
      p('M-56 -20 Q-59 -62 24 -57 Q77 -47 52 -18 L-50 -14Z',grad(coat,-52,35));
      p('M-51 -17Q0 -13 51 -20',null,ivory,3);star(29,-31,10);
    }
    if(d.detail===4){
      p('M-54 0C-55 -71 49 -76 54 0',null,ink,8);
      for(const s of [-1,1])if(!side||s>0){oval(51*s,10,11,20,coat);oval(54*s,9,7,14,gold)}
    }
  });
  c.restore();
}
export function draw(canvas,d,{row=0,phase=0,walk=false,flip=false,blink=false}={}){
  const c=canvas.getContext('2d'),k=canvas.height/270;
  c.clearRect(0,0,canvas.width,canvas.height);c.save();c.translate(canvas.width/2,0);
  c.scale(flip?-k:k,k);figure(c,d,row,phase,walk,blink);c.restore();
}
export function sheet(d,size=192){
  const board=document.createElement('canvas');board.width=board.height=size*4;
  const c=board.getContext('2d');
  for(let r=0;r<4;r++)for(let i=0;i<4;i++){
    c.save();c.translate((i+.5)*size,r*size);
    c.scale(size/270,size/270);
    figure(c,d,r,[0,0,Math.PI*.5,Math.PI][i],i>0);
    c.restore();
  }
  return board;
}
