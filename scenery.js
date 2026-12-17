'use strict';

// Draw only outside the reading column. Each chapter has its own pair of motifs.
(() => {
  const chapters = {
    history: ['bonus','coins','island','star'],
    'hero-story': ['cloud','leaf','star','coins'],
    characters: ['egg','crown','leaf','island'],
    workshop: ['pencil','block'],
    mechanics: ['star','island','cloud','leaf'],
    game: ['coins','flag','block','star']
  };
  const makeLayer = (section, className) => {
    const layer = document.createElement('div');
    layer.className = className;
    layer.setAttribute('aria-hidden','true');
    const canvas = document.createElement('canvas');
    layer.append(canvas);
    section.append(layer);
    return layer;
  };

  function stars(ctx,w,h,seed) {
    // Stable positions when a section grows or its cards are filtered.
    function random() {
      seed = Math.imul(1664525, seed) + 1013904223 >>> 0;
      return seed / 4294967296;
    }
    for (let i=0; i<w*h/185; i++) {
      const x=Math.floor(random()*w), y=Math.floor(random()*h);
      ctx.fillStyle = i%4===0 ? '#ffeaa1' : '#9ebfff';
      ctx.globalAlpha = .18 + random()*.44;
      ctx.fillRect(x,y,1,1);
      if (i%10===0) {
        ctx.fillRect(x-1,y,3,1);
        ctx.fillRect(x,y-1,1,3);
      }
    }
    ctx.globalAlpha=1;
  }

  function drawEdge(c,w,h,layer) {
    const names=chapters[layer.parentNode.id];
    const side=Number(layer.classList.contains('east'));
    stars(c,w,h,21+17*side+names[side].length);
    const unit=Math.min(w*.8,49);
    const groups=Math.max(1,Math.round(h/245));
    const at=(img,x,y,size,alpha)=>{
      c.globalAlpha=alpha;
      c.drawImage(img,Math.round(x),Math.round(y),Math.round(size),Math.round(size*img.height/img.width));
    };
    for(let i=0;i<groups;i++){
      const name=names[(i*2+side)%names.length];
      const y=Math.round(h*(i+(side ? .61 : .39))/groups);
      const x=Math.round(w*(side ? .55 : .45));
      const size=Math.round(unit*.46);
      const glow=c.createRadialGradient(x,y,0,x,y,unit);
      glow.addColorStop(0,'#5274ee48');glow.addColorStop(1,'#365de000');
      c.globalAlpha=1;
      c.fillStyle=glow;
      c.fillRect(0,y-unit,w,unit*2);
      const {icons,cloud}=Art;
      at(cloud,side?w-unit*.69:-unit*.23,y+(side?-1:1)*unit,unit,.115);
      if(name==='bonus'){
        for(let a=-1;a<=1;a++) at(a?icons.brick:icons.block,x+size*(a-.5)*.62,y,size*.62,.58);
        at(icons.coin,x-size*.19,y-size*.8,size*.38,.86);
      }else if(name==='coins'){
        for(let a=-1;a<=1;a++) at(icons.coin,x+size*(a*.55-.2),y-(a===0 ? .73 : .36)*size,size*.4,.66);
      }else if(name==='island'){
        at(icons.pipe,x-size*.45,y-size*.3,size*.9,.52);
        at(icons.flower,x-size*.32,y-size*1.04,size*.64,.7);
      }else if(name==='cloud'){
        at(cloud,x-unit*.49,y-unit*.17,unit,.38);
        at(icons.star,x-size*.33,y-size*1.17,size*.66,.74);
      }else{
        at(icons[name],x-size*.47,y-size*.54,size*.94,.55);
      }
      at(cloud,side?w-unit*.45:-unit*.48,y+(side ? .83 : -1.47)*unit,unit*.85,.09);
    }
    c.globalAlpha=1;
  }

  const letter=Art.sprite([
    'yyyyyyyyyyyyyyyy','offfffffffffffeo','wofffffffffffoew',
    'wwofffffffffoeww','wwwofffffffoewww','wwwwofffffoewwww',
    'wwwwwoyyyoewwwww','wwwwzzwwwzzwwwww','wwwzzwwwwwzzwwww',
    'wwzzwwwwwwwzzwww','wzzwwwwwwwwwzzww','zzzzzzzzzzzzzzzz'
  ]);
  function drawPost(c,w,h) {
    stars(c,w,h,413);
    const clear=Math.min(w*.92,610*w/c.canvas.clientWidth);
    c.clearRect((w-clear)/2,0,clear,h*.35);
    const turf=h-11;
    const unit=Math.min(h,w*.51);
    // Keep silhouettes below the text on small screens.
    const short=w<290;
    const height=short?46:Math.min(126,Math.round(unit*.74));
    c.save();
    c.translate(0,turf-height);
    drawValley(c,w,height,height,25,2);
    c.restore();
    drawTurf(c,0,turf,w,12,2);
    const margin=(w-680/(c.canvas.clientWidth/w))/2;
    if(margin<49) return;
    const s=Math.min(1,margin/108);
    function scene(x,y,paint) {
      c.save();c.translate(Math.round(x),Math.round(y));c.scale(s,s);paint();c.restore();
    }
    scene(margin*.48,turf,()=>{
      // A pixel mailbox with a raised flag.
      const box=(color,...rect)=>{c.fillStyle=color;c.fillRect(...rect);};
      box('#121833',-4,-35,9,36);box('#a65433',-2,-30,5,31);box('#ffb058',-2,-31,2,31);
      box('#141833',-19,-50,37,23);box('#141833',-15,-54,29,6);
      box('#ee3248',-17,-49,33,20);box('#ff6259',-14,-52,27,4);
      box('#ff8c70',-13,-51,25,2);box('#b91e3b',-16,-33,31,4);
      box('#852240',3,-49,12,19);box('#171934',5,-46,10,15);
      box('#192349',-10,-61,4,21);box('#ffdc2f',-9,-60,2,19);box('#ffcc1d',-9,-60,9,5);
      c.drawImage(letter,6,-42,16,12);
      Art.drawIcon(c,'flower',-27,-15,13,16);
    });
    scene(w-margin*.5,turf,()=>{
      c.drawImage(Art.icons.pipe,-18,-34,36,35);
      Art.drawIcon(c,'flower',-13,-64,26,32);
      for(let i=0;i<3;i++) Art.drawIcon(c,'coin',i*18-24,-92-(i===1?10:0),12,16);
    });
    scene(margin*.67,h*.31,()=>{
      c.globalAlpha=.42;c.drawImage(Art.cloud,-39,-9,73,25);
      c.globalAlpha=.97;c.drawImage(letter,-16,-30,31,24);
      c.fillStyle='#ffcf24';c.fillRect(-28,-20,9,2);c.fillRect(-24,-15,6,2);
    });
    scene(w-margin*.52,h*.22,()=>{
      const halo=c.createRadialGradient(0,0,9,0,0,49);
      halo.addColorStop(0,'#f9d89066');halo.addColorStop(1,'#fad47900');
      c.fillStyle=halo;c.fillRect(-49,-49,98,98);
      c.fillStyle='#ffe195';
      for(let y=-15;y<16;y++){
        const radius=Math.round(Math.sqrt(243-y*y));
        const cut=Math.round(Math.sqrt(Math.max(0,222-(y+5)**2)));
        c.fillRect(-radius,y,Math.min(radius*2,Math.max(0,radius+8-cut)),1);
      }
      c.globalAlpha=.53;c.drawImage(Art.cloud,-9,8,47,17);
    });
  }

  const observer=new ResizeObserver(entries=>{
    for(const {target,contentRect:{width,height}} of entries){
      if(!width || !height) continue;
      const post=target.classList.contains('post-night');
      const scale=post?Math.min(4,Math.max(2,width/440)):Math.min(4,Math.max(2,width/61));
      const canvas=target.firstChild;
      canvas.width=Math.round(width/scale);
      canvas.height=Math.round(height/scale);
      const ctx=canvas.getContext('2d');
      ctx.imageSmoothingEnabled=false;
      (post?drawPost:drawEdge)(ctx,canvas.width,canvas.height,target);
    }
  });
  for (const id of Object.keys(chapters)) {
    const section=document.getElementById(id);
    observer.observe(makeLayer(section,'land-edge'));
    observer.observe(makeLayer(section,'land-edge east'));
  }
  observer.observe(makeLayer(document.getElementById('contact'),'post-night'));
})();
