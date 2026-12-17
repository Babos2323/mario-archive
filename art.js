'use strict';

// Shared, low-resolution artwork. Every scene is drawn in whole pixels.
const Art = (() => {
  const ink = '#101738';
  const colors = {
    k: ink, w:'#fffdf0', z:'#c8e5ff', i:'#8299db', b:'#2d68f9', u:'#2431a4',
    a:'#60caff', r:'#fa2534', d:'#ac102a', p:'#ff7a66', y:'#ffcc17', e:'#fff582',
    o:'#f48010', n:'#893616', h:'#442034', t:'#ffad54', f:'#ffe2a1',
    g:'#28d565', l:'#a4f938', v:'#078157', j:'#085657', m:'#ff76aa'
  };
  function canvas(w,h,paint) {
    const c=document.createElement('canvas');
    c.width=w; c.height=h;
    const ctx=c.getContext('2d');
    ctx.imageSmoothingEnabled=false;
    paint(ctx, (key,...boxes) => {
      ctx.fillStyle=colors[key] || key;
      for(let i=0;i<boxes.length;i+=4) ctx.fillRect(...boxes.slice(i,i+4));
    });
    return c;
  }
  function outline(img, size=1, color=ink) {
    return canvas(img.width+size*2,img.height+size*2,(ctx,rect)=>{
      for(let x=0;x<=2*size;x++) for(let y=0;y<=2*size;y++) ctx.drawImage(img,x,y);
      ctx.globalCompositeOperation='source-in';
      rect(color,0,0,ctx.canvas.width,ctx.canvas.height);
      ctx.globalCompositeOperation='source-over';
      ctx.drawImage(img,size,size);
    });
  }
  function sprite(rows, border=true) {
    const result=canvas(Math.max(...rows.map(s=>s.length)),rows.length,(_,r)=>{
      rows.forEach((row,y)=>[...row].forEach((key,x)=>{ if (colors[key]) r(key,x,y,1,1); }));
    });
    return border ? outline(result) : result;
  }

  // The head and overalls are shared across the jump, idle and running frames.
  function profile(r) {
    // Profile, ear and moustache.
    r('k',21,4,5,4,23,8,2,2,25,8,2,5,22,12,3,3);
    r('k',6,6,15,8,8,12,14,4,11,15,8,2);
    r('h',6,7,9,6,7,12,6,3);
    r('t',8,8,4,5,11,11,3,4,13,6,9,10,21,8,2,6,22,9,4,3);
    r('f',14,7,4,5,20,7,2,4,21,9,4,2,22,10,4,1,15,14,5,1,8,9,2,3);
    r('n',7,7,7,2,6,9,2,4,10,9,2,3,11,11,2,2,8,13,2,1);
    r('k',18,7,2,4,19,11,2,2,17,12,7,2,16,13,6,1);
    r('w',18,7,1,1);
    r('#eb742e',12,14,3,2,14,15,6,1,23,11,2,1);
    // Cap.
    r('d',6,4,15,3,8,2,12,3,10,1,9,2,17,5,8,2);
    r('r',7,4,13,2,8,3,12,2,10,1,8,3,18,5,7,1);
    r('p',9,3,3,1,11,2,5,1,21,5,3,1);
    r('w',16,2,3,3,15,3,2,2);
    r('r',17,3,1,1);
  }
  function overalls(r) {
    r('d',6,17,14,6,4,19,6,5,7,22,4,3);
    r('r',7,17,13,4,5,18,6,4);
    r('p',6,18,3,1,5,19,2,1);
    r('u',10,16,4,4,12,19,4,3,19,17,2,5,11,21,11,4);
    r('b',11,16,2,3,13,18,2,5,20,18,1,4,12,21,9,4,10,23,4,3);
    r('a',11,17,1,2,13,19,1,2,15,21,4,1);
    r('y',13,22,2,2,19,22,2,2);
    r('e',13,22,1,1,19,22,1,1);
  }
  const jump=outline(canvas(35,34,(ctx,r)=>{
    ctx.translate(3,0);
    // Raised arm and glove.
    r('d',18,12,8,7,23,9,6,6,26,6,4,5);
    r('r',22,11,4,4,25,7,4,6);
    r('p',26,8,2,4);
    r('k',24,5,7,3,23,2,3,5);
    r('i',25,2,7,4,26,5,4,2);
    r('z',25,1,6,4,24,3,3,3,26,5,3,1);
    r('w',26,0,4,4,25,1,6,2,24,3,2,2);
    r('d',20,13,5,5,19,17,3,3);
    r('r',22,12,4,5,25,11,2,4);
    ctx.setTransform(1,0,0,1,0,2);
    // Boots and legs.
    r('k',1,26,5,3,3,28,5,3,6,30,4,2,5,24,5,5,22,22,9,6,24,19,7,9,26,18,4,1);
    r('n',2,26,5,2,4,27,5,3,7,29,2,2,25,20,5,6,24,22,6,5,26,19,3,1);
    r('#cb6320',3,26,3,1,5,28,2,1,26,20,3,4,25,23,2,2);
    r('t',27,20,2,1,29,21,1,4,3,26,2,1);
    r('#ffad29',30,20,1,6,23,27,7,1);
    r('u',7,23,16,5,9,27,6,3,15,27,3,2,19,21,5,6);
    r('b',9,23,13,4,10,26,5,2,20,21,3,4,8,24,2,2);
    r('a',20,21,3,1,21,22,2,1,10,27,3,1);
    overalls(r);
    r('k',1,20,6,5,2,21,6,3);
    r('z',0,21,6,3,1,23,4,2,2,20,3,2,5,21,2,2);
    r('w',1,21,4,2,2,20,2,2,0,22,2,1);
    profile(r);
  }));

  function groundPose(stride) {
    return outline(canvas(35,34,(ctx,r)=>{
      // Separate hands and boots swing in opposite directions.
      function boot(x,y) {
        ctx.save();
        ctx.translate(x,y);
        r('k',0,0,7,5,6,2,4,3);
        r('n',1,0,5,4,4,2,5,2);
        r('#cc6020',2,1,4,2,6,2,2,1);
        r('t',3,1,3,1);
        r('o',1,4,8,1);
        ctx.restore();
      }
      function glove(x,y) {
        ctx.save();
        ctx.translate(x,y);
        r('k',0,0,7,5,1,4,5,2);
        r('i',1,1,5,4);
        r('z',1,1,4,3,4,2,2,2);
        r('w',1,1,4,2,2,3,1,1);
        ctx.restore();
      }
      // Align the centre of the torso with the jumping sprite.
      ctx.translate(1,2);
      const near=Math.max(stride,0);
      const far=Math.max(-stride,0);
      const backX=8-stride*6;
      const frontX=16+near*5-far*12;
      const armX=5+stride*7;
      const armY=22-4*Math.abs(stride);
      r('d',18,17,5,6,21-stride*3,19,4,5);
      r('r',20,18,3,4);
      glove(20-stride*4,21-far*3);
      r('u',9,23,12,4,frontX,24-near*2-far,6,5);
      r('b',frontX+1,24-near*2-far,5,4);
      r('a',frontX+2,24-near*2-far,4,1);
      boot(frontX,27-near*3-far*2);
      r('u',backX,24-far*2,7,5,8,23,10,4);
      r('b',backX+1,24-far*2,5,4,9,23,9,3);
      r('a',backX+1,24-far*2,2,2);
      boot(backX,27);
      overalls(r);
      r('b',7,23,4,2);
      r('d',5,17,6,6,Math.min(armX+1,6),18,Math.abs(armX-5)+5,4);
      r('r',6,17,5,4,Math.min(armX+1,6),18,Math.abs(armX-5)+4,3);
      r('p',7,17,3,1);
      glove(armX,armY);
      profile(r);
    }));
  }
  const idle=groundPose(0);
  const running=[groundPose(1),idle,groundPose(-1),idle];
  const star=sprite([
    '......ee......','.....eyyy.....','.....eyyy.....','....eyyyyy....',
    'eeeeeyyyyyyyyy','eyyyyyyyyyyyyo','.yyyyyyyyyyyo.','..yyyyyyyyyo..',
    '...yyyyyyyo...','..eyyyyyyyyo..','..yyyyyyoyyo..','.eyyyo..oyyyo.',
    '.yyo......oyo.','.o..........o.'
  ]);
  const coin=sprite([
    '...yyyy...','..yeeeyo..','.yewyyeyo.','yewoyyeyoo',
    'yeyoyyeyoo','yeyoyyeyoo','yeyoyyeyoo','yeyoyyeyoo','yeyoyyeyoo',
    'yeyoyyeyoo','.yyyeeeyo.','.oyyyyyoo.','..oyyyoo..','...oooo...'
  ]);
  const brick=canvas(16,16,(_,r)=>{
    r('k',0,0,16,16);
    for(let i=0;i<3;i++) {
      const row=i===1 ? [[1,3],[5,7],[13,2]] : [[1,6],[8,7]];
      for(const [x,w] of row) {
        r('#bb4024',x,1+i*5,w,4); r('#fa7636',x,1+i*5,w,3);
        r('#ffb45c',x,1+i*5,w,1);
      }
    }
  });
  const block=sprite([
    '.kkkkkkkkkkkkkk.','kyeeeeeeeeeeeeok','kekyyyyyyyyyykok','keyyykkkkkkyyyok',
    'keyykkwwwwkkyyok','keyykwkkkkwkyyok','keyykkkyykwkyyok','keyyyyyykkwkyyok',
    'keyyyyykwwkkyyok','keyyyyykwkkyyyok','keyyyyykkkyyyyok','keyyyyywwwyyyyok',
    'keyyyyykkkyyyyok','kykyyyyyyyyyykok','kooooooooooooook','.kkkkkkkkkkkkkk.'
  ],false);
  function pipe(w,h) {
    return canvas(w,h,(_,r)=>{
      function part(x,y,width,height){
        r('k',x,y,width,height);
        r('#01643a',x+1,y+1,width-2,height-2);
        r('#10bb39',x+1,y+1,width*.72|0,height-2);
        r('#6cec27',x+2,y+1,width*.36|0,height-2);
        r('#d4fc5e',x+3,y+1,2,height-2);
        r('#53e52a',x+7,y+1,1,height-2);
        r('#04853d',x+width-6,y+1,3,height-2);
        r('#00bb58',x+width-2,y+1,1,height-2);
      }
      const top=Math.max(5,Math.round(w*.4));
      part(2,top-1,w-4,h-top+2); part(0,0,w,top);
      r('#acff47',2,1,w-4,1);
      r('#07213966',3,top,w-6,2);
    });
  }
  const flower=sprite([
    '....pppp....','...prrrrp...','..prwwwwrp..','.prwyyyywrp.',
    '.prwyeyywrp.','.prwyyyywrp.','..drwwwwrd..','...drrrrd...',
    '....dddd....','.....gg.....','lll..gg..lll','vgll.gg.llgv',
    '.vgglgglggv.','..vvvggvvv..','.....vv.....'
  ]);
  const egg=sprite([
    '....wwww....','...wwwllw...','..wwwggglw..','..wwwgggvw..',
    '.wwwwwvvwww.','.wwwwwwwwww.','wllwwwwwwwwz','ggglwwwwwwzz',
    'gggvwwwwwllz','wvvwwwwwgggl','wwwwwwwwgggv','.wzzzzzzvvz.',
    '..zzzzzzzi..','....iiii....'
  ]);
  const icons={jump,star,coin,brick,block,pipe:pipe(27,27),flower,egg,
    arcade:sprite(['.rrrrrrrrrrr.','rpeeeeeeeyyyr','rdrrrrrrrrrdr','.kkkkkkkkkkd.','.kbbbbbbbbkd.','.kbaabbabbkd.','.kbabbabbukd.','.kbbbbbuubkd.','.kuuuuuuukkd.','..rkkkkky.kd.','.zkzzzzzyyzid','ziiiiiiiiiizd','.krrrrrrrddk.','.krddkkdddrk.','.krddykdddrk.','.krdddddddrk.','.krrrrrrrrdk.','..kkkkkkkkk..']),
    pencil:sprite(['...........kk..','..........kppk.','.........kprrrk','........kzprrdk','.......kyzzrdk.','......keyyzzk..','.....keyyook...','....keyyook....','...keyyook.....','..keyyook......','.kewyook.......','.kfftok........','kffttk.........','kkttk..........','kkkk...........']),
    calendar:sprite(['...zz......zz...','rrrzzrrrrrrzzrrr','prriirrrrrriirrr','prrrrrrrrrrrrrrd','dddddddddddddddd','wwwwwwwwwwwwwwwz','wwwwwwwwwwwwwwwz','wwbbwwbbwwbbwrrz','wwbbwwbbwwbbwrrz','wwwwwwwwwwwwwwwz','wwbbwwbbwwbbwwwz','wwbbwwbbwwbbwwwz','wwwwwwwwwwwwwwwz','zzzzzzzzzzzzzzzi']),
    pad:sprite(['..zzzzz......zzzzz..','.wwwwwwzzzzzzwwwwww.','wwwwwwwwwwwwwwwwwwwz','wwwkkwwwwwwwwwwwrrwz','wwwkkwwwwwwwwwwwrrwz','wkkkkkkwiwiwwyywwwwz','zkkkkkkwiwiwwyywwwzi','zzwkkwwwwwwwwwwwwzzi','izzkkzzzzzzzzzzzzzii','iizzzziiiiiiizzzziii','.iiii........iiiiii.']),
    greenCap:sprite(['.....lllllll.....','...llgggggggg....','..lgggggwwwggg...','.lgggggwwgwwggg..','.ggggggwwgwwggg..','gggggggwwggwggg..','ggggggggwwwgggg..','ggggvvvvvvvvggggg','ggvvjjjjjvvvvvvvv','.vvv......jjjjjj.']),
    crown:sprite(['.......w.......','......wyy......','w.....yyyo....w','yy...eyyyo...yy','eyy.eyymmyo.yyo','eyyyyyymmyyyyyo','.yyayyyyyyyayo.','.yayayyyyyayao.','..yyyyymmyyyo..','..oyyyymmyyoo..','..eeeeeeeeeyo..','..ooooooooooo..']),
    shell:sprite(['......ww.......','..w..wzzw..w...','.wwllgggllww...','.zzgggggggzzl..','.lggggvgggggl..','lggwgvvvggwggl.','lwwwwvgvgwwwgl.','gzzzzggggzzzgv.','ggvvggggvvvvvv.','vvvvvvvvvvvvvvv','wwwwwwwwwwwwwww','.zzzzzzzzzzzzi.','..yyyyyoooooo..']),
    barrel:sprite(['..nnnnnnnn..','.notttttton.','notonnnnoton','izzzzzzzzzii','nnonnnnonoon','nontnnnonoon','nononntonnon','nonnontonnon','nonnotnonnon','nonotnnonnon','izzzzzzzzzii','nontnnnnonon','.noooooooon.','..nnnnnnnn..']),
    leaf:sprite(['..........ty','........ttyy','......ttyyyn','.....tyyynny','....tyyynnyy','...tyyynnyyo','..tyyynnyyo.','.tyyynnyyo..','.yyynnyyo...','.yynnyyo....','..nnyyo.....','.nn.........','nn..........']),
    flag:sprite(['zzwwkkwwkkwwkk','zzwwkkwwkkwwkk','zzkkwwkkwwkkww','zzkkwwkkwwkkww','zzwwkkwwkkwwkk','zzwwkkwwkkwwkk','zzkkwwkkwwkkww','zzkkwwkkwwkkww','zz............','zz............','zz............','zz............','zz............','zz............','zz............']),
  };
  const cloud=canvas(58,21,(_,r)=>{
    r('i',3,15,52,6,0,16,58,3,6,12,47,5,13,8,32,7);
    r('z',0,15,58,3,3,13,52,6,6,11,47,4,10,8,38,5,18,5,22,6,20,2,17,8,23,0,11,4);
    r('w',1,15,52,1,4,13,45,3,7,10,40,4,11,8,33,5,18,5,19,6,20,2,15,8,23,0,10,5,39,7,5,4,10,16,21,1);
  });

  function drawIcon(context,name,x,y,width,height) {
    const img=icons[name];
    context.drawImage(img,Math.round(x),Math.round(y),width,height || Math.round(width*img.height/img.width));
  }
  for(const el of document.querySelectorAll('canvas[data-art]')) {
    const img=icons[el.dataset.art];
    el.width=img.width; el.height=img.height;
    el.getContext('2d').drawImage(img,0,0);
  }
  return {canvas,outline,sprite,icons,drawIcon,cloud,pipe,idle,running};
})();

// Mountain silhouettes and turf are also used by the game and timeline.
function drawValley(c,w,h,base,offset=0,mode=0,cover=false) {
  function box(color,x,y,width,height) {
    c.fillStyle=color;
    c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(width),Math.ceil(height));
  }
  function hill(cx,radius,high,color,shade,light,edge,spots) {
    if(cx-radius>w || cx+radius<0) return;
    const top=base-high;
    for(let i=0;i<high;i++){
      const radiusAtY=radius*Math.sqrt(1-(1-Math.min(1,(i+1)/(high*.92)))**2);
      const half=Math.floor(radiusAtY);
      box(edge,cx-half-1,top+i,half*2+2,1);
      if(i<2)continue;
      const inside=Math.round(radius*Math.sqrt(1-(1-Math.min(1,(i-1)/(high*.92)))**2))-1;
      box(shade,cx-inside,top+i,inside*2,1);
      const bright=Math.floor(inside*.72);
      box(color,cx-inside,top+i,inside+bright,1);
      if(light && i<high*.76) box(light,cx-inside,top+i,Math.max(1,Math.floor(inside*.13)),1);
    }
    if(spots) {
      for(const [a,b] of [[-.27,.25],[.04,.21],[.32,.48],[-.47,.56],[-.19,.67]]){
        const x=cx+a*radius,y=top+b*high;
        const s=Math.max(1,Math.round(radius/17));
        box(shade,x,y,s*2,s*5);
        box(shade,x-1,y+1,s*2+2,s*5-2);
      }
    }
  }
  const night=mode===2, autumn=mode===1;
  const far=night?['#514a98','#373478',null,'#343177']:autumn?['#df7770','#ae5067',null,'#ac5669']:['#64beee','#4591df','#91ddff','#4d9ceb'];
  const middle=night?['#3d4185','#252457','#6459ae','#22204e']:autumn?['#a34a55','#7d3c59','#ee8655','#653860']:['#4bdd94','#1abb87','#8ff3a4','#12637c'];
  const near=night?['#4b3990','#2f2366','#855fc1','#221c4a']:autumn?['#814052','#5d2848','#bb4e47','#4b2744']:['#3ac755','#00945a','#8cf44c','#09654c'];
  const shrub=night?['#56459f','#312465','#a777e9','#191640']:autumn?['#e1673e','#ac3946','#f4ac52','#4b2744']:['#50dc33','#0b9a44','#adfb42','#093e49'];
  const unit=cover?Math.min(h, w*.8):h;
  function repeat(spacing,rate,fn) {
    const stride=Math.max(1,Math.round(unit*spacing));
    for(let x=-(Math.floor(offset*rate)%stride)-stride;x<w+stride;x+=stride)fn(x);
  }
  repeat(1.19,.17,x=>{
    for(const [p,r,s] of [[0,.22,.21],[.29,.19,.15],[.59,.23,.22],[.88,.18,.27]]){
      const center=x+unit*p;
      const low=cover && center<w*.46 && center>w*.05;
      hill(center,r*unit,unit*s*(low ? .57 : 1),...far,false);
    }
  });
  if(cover) {
    hill(w*.915,unit*.195,unit*.46,...middle,true);
    hill(w*.822,unit*.154,unit*.30,...middle,true);
    hill(w*.633,unit*.19,unit*.215,...middle,true);
    hill(w*.47,unit*.15,unit*.153,...middle,true);
    hill(w*.028,unit*.145,unit*.22,...middle,true);
    hill(w*.993,unit*.17,unit*.322,...near,true);
    hill(w*.75,unit*.13,unit*.17,...near,true);
    hill(w*.552,unit*.13,unit*.13,...near,true);
    hill(w*.154,unit*.125,unit*.115,...near,true);
  } else repeat(1.38,.33,x=>{
    hill(x+unit*.21,unit*.25,unit*.24,...middle,true);
    hill(x+unit*.56,unit*.19,unit*.43,...middle,true);
    hill(x+unit*.96,unit*.26,unit*.33,...middle,true);
    hill(x+unit*.65,unit*.23,unit*.21,...near,true);
    hill(x+unit*1.28,unit*.25,unit*.27,...near,true);
  });
  repeat(.69,.52,x=>{
    for(const [p,r,s] of [[.08,.12,.064],[.16,.065,.09],[.22,.06,.053],[.43,.07,.04],[.52,.083,.069],[.63,.081,.052]]) {
      hill(x+unit*p,unit*r,Math.ceil(unit*s),...shrub,false);
    }
  });
}

function drawTurf(ctx,x,y,w,height,mode=0) {
  const [ink,grass,glint,shadow,dirt,dark,rim]=[
    ['#112642','#90e826','#d8fa46','#37ac24','#c46125','#9c3d23','#fc9035'],
    ['#371933','#ffae2d','#ffe058','#d55527','#8c4145','#632f45','#b55b40'],
    ['#181537','#9685f5','#70e7fe','#5257ae','#55418c','#392a72','#7054a0']
  ][mode];
  const r=(c,a,b,width,h)=>{ctx.fillStyle=c;ctx.fillRect(a,b,width,h);};
  ctx.save();
  ctx.beginPath();ctx.rect(x,y,w,height);ctx.clip();
  r(dark,x,y,w,height);
  for(let row=0;row*6<height;row++){
    for(let i=x-((row%2)*6);i<x+w;i+=12){
      r(dirt,i,y+6+row*6,11,5);r(rim,i,y+6+row*6,11,1);
      r(rim,i,y+6+row*6,1,4);
    }
  }
  r(ink,x,y,w,8); r(shadow,x,y+1,w,6); r(grass,x,y+1,w,4); r(glint,x,y+1,w,1);
  for(let i=x;i<x+w;i+=10) {
    r(ink,i+2,y+7,5,3);r(shadow,i+3,y+6,3,3);r(grass,i+3,y+5,3,2);
    r(shadow,i+8,y+4,2,2);
  }
  ctx.restore();
}

function drawCover(){
  const view=document.querySelector('.valley');
  const w=view.clientWidth,h=view.clientHeight;
  if(!w || !h) return;
  const pixel=Math.max(2,Math.min(w/200,h/152));
  view.width=Math.round(w/pixel);view.height=Math.round(h/pixel);
  const c=view.getContext('2d');
  const base=Math.round(view.height*(w<=720 ? .95 : .91));
  view.parentElement.style.setProperty('--bottom',Math.floor(h*(view.height-base)/view.height)+'px');
  drawValley(c,view.width,view.height,base,0,0,true);
  drawTurf(c,0,base,view.width,view.height-base);
}
drawCover();
new ResizeObserver(drawCover).observe(document.querySelector('.hero'));

function drawCard(el,i) {
  const c=el.getContext('2d');
  c.imageSmoothingEnabled=false;
  const w=el.width,h=el.height;
  const r=(color,x,y,a,b)=>{c.fillStyle=color;c.fillRect(x,y,a,b);};
  const icon=(name,x,y,width)=>Art.drawIcon(c,name,x,y,width);
  const sky=c.createLinearGradient(0,0,0,h);
  const [top,bottom]=[
    ['#35216b','#b84c85'],['#182859','#026682'],['#266bf3','#83e7ff'],
    ['#ff6d57','#ffd454'],['#677d43','#b4cb79'],['#10a2e3','#adf5ed'],
    ['#463bbc','#ff86a6'],['#114eb8','#52d0f7'],['#180f50','#7047cb'],
    ['#ff9b0a','#ffda59'],['#387ada','#f6af91'],['#7137c2','#f58fd8']
  ][i];
  sky.addColorStop(0,top);sky.addColorStop(1,bottom);r(sky,0,0,w,h);
  if([2,3,5,7,10,11].includes(i)){
    c.drawImage(Art.cloud,9,16,51,17);c.drawImage(Art.cloud,147,7,59,20);
    drawValley(c,w,h,78,87*i,i===3?1:i===11?2:0);
    drawTurf(c,0,76,w,11,i===3?1:i===11?2:0);
  }else{
    for(let a=0;a<39;a++) r('#fff9cf88',(a*151)%w,(a*a*177)%h,1,1);
  }
  if(i===0){
    for(let a=0;a<3;a++){
      const x=30+a*61;
      r('#6cbee1',x,0,2,70);r('#6cbee1',x+13,0,2,70);
      for(let y=1;y<70;y+=6)r('#6cbee1',x,y,15,2);
    }
    for(let x=0;x<w;x+=5){
      const y=69-Math.floor(x/20);
      r('#241533',x,y,5,12);r('#ff6e52',x,y+1,5,2);r('#bf2942',x,y+8,5,2);
      r('#fb415e',x+((x/5)%2)*2,y+3,2,5);
    }
    icon('barrel',92,25,34);
  } else if (i===1){
    for(const x of [0,48,135,182]) c.drawImage(Art.icons.pipe,x,x%3===0?37:16,40,70);
    c.drawImage(Art.icons.pipe,84,54,46,46);icon('coin',96,15,22);
  } else if(i===2){
    icon('brick',59,24,32);icon('block',91,24,32);icon('brick',123,24,32);
    c.drawImage(Art.icons.pipe,176,49,32,32);
  } else if(i===4){
    r('#2c472f',0,0,w,4);r('#2c472f',0,82,w,4);
    for(let x=0;x<220;x+=22)r('#405c39',x,67,21,15);
    r('#2c472f',88,9,40,58);r('#e1eca6',90,11,36,54); r('#345a42',94,16,28,24);r('#8da94e',98,20,20,16);
    r('#2c472f',94,50,12,4);r('#2c472f',98,46,4,12);r('#2c472f',113,51,4,4);r('#2c472f',119,48,4,4);
  } else if(i===6){
    for(let j=0;j<4;j++)for(let a=0;a<24;a++)r((a+j)%2?'#283355':'#fff',a*10,56+j*10,10,10);
    icon('flag',90,9,45);
  } else if(i===8){
    for(const [x,y,a] of [[19,72,30],[178,29,14],[157,69,7]]) {
      c.fillStyle='#ff9986';c.beginPath();c.arc(x,y,a,0,Math.PI*2);c.fill();
      r('#ffcb6e',x-a-6,y-2,a*2+12,4);
    }
    icon('star',84,17,48);
  } else if(i===9) {
    for(let x=0;x<w;x+=12)r('#7f301633',x,0,1,h);
    for(let y=0;y<h;y+=12)r('#7f301633',0,y,w,1);
    for(let x=32;x<165;x+=24)icon('brick',x,64,24);
    icon('pencil',85,10,45);
  } else if(i===10) {
    for(let x=0;x<w;x+=16){
      const y=38+x*x%31;
      r('#254480',x,y,15,85-y);
      for(let b=y+4;b<80;b+=8)r('#ffae60',x+3,b,6,3);
    }
    icon('jump',84,8,47);
  } else icon(({3:'leaf',5:'egg',7:'star',11:'flower'})[i],86,15,43);
}
document.querySelectorAll('.card-art canvas').forEach(drawCard);
