'use strict';

const world = document.querySelector('#world');
const ctx = world.getContext('2d');
const score = document.querySelector('#score');
const livesLabel = document.querySelector('#lives');
const levelLabel = document.querySelector('#level-label');
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const compactView = window.matchMedia('(max-width: 680px) and (orientation: portrait)');
const wideViewWidth = world.width;
const overlay = document.querySelector('#overlay');
const message = document.querySelector('#message');
const result = document.querySelector('#result');
const start = document.querySelector('#start');
const controls = [...document.querySelectorAll('[data-key]')];
const portrait = new Image();
portrait.src = 'mario-transparent.png';


const ground = 308;
const platforms = [
  [0, ground, 300], [365, ground, 300], [740, ground, 300], [1117, ground, 523],
  [155, 229, 96], [397, 240, 90], [540, 204, 100], [820, 222, 98], [957, 166, 100],
  [1150, 245, 96], [1290, 201, 102], [1430, 238, 90],
];
const meadowStars = [[116, 281], [200, 201], [442, 210], [592, 175], [873, 193], [1005, 135], [1195, 215], [1340, 173]];
const pipes = [
  { x: 254, y: 272, w: 40, left: 152, delay: 48 },
  { x: 773, y: 263, w: 44, left: 744, delay: 88 },
  { x: 1386, y: 268, w: 45, left: 1264, delay: 64 },
];
const levels = [
  {
    name: 'Луговая тропа', width: 1640, finish: 1550, platforms, stars:meadowStars, pipes,
    checkpoints: [49, 377, 740, 1125], enemySpeed: 1.15,
    palette: ['#145bda','#96edff','#b1eeff','#fff395'], shield: [630,145], lifts: [],
  },
  {
    name: 'Медные шахты', width: 1850, finish: 1770,
    platforms: [
      [0, ground, 270], [365, ground, 250], [725, ground, 260], [1088, ground, 262], [1456, ground, 394],
      [126, 234, 84], [276, 255, 67], [450, 218, 78], [618, 257, 65], [793, 212, 80],
      [915, 170, 64], [1000, 256, 63], [1186, 224, 80], [1361, 244, 62], [1555, 194, 80],
    ],
    stars: [[168, 205], [310, 226], [490, 190], [653, 228], [829, 185], [947, 143], [1032, 225], [1220, 196], [1393, 215], [1595, 167]],
    pipes: [
      { x: 220, y: 267, w: 40, left: 123, delay: 43 },
      { x: 559, y: 253, w: 42, left: 416, delay: 50 },
      { x: 870, y: 268, w: 41, left: 766, delay: 45 },
      { x: 1287, y: 258, w: 44, left: 1152, delay: 47 },
      { x: 1694, y: 255, w: 45, left: 1520, delay: 41 },
    ],
    checkpoints: [49, 370, 728, 1092, 1460], enemySpeed: 1.65,
    palette: ['#40245d','#ff9856','#ffce8f','#ffe58c'], shield: [1090,182],
    lifts: [[276,0,20],[618,0,28],[1000,0,31],[1361,0,32]],
  },
  {
    name: 'Небесный маяк', width: 2110, finish: 2020,
    platforms: [
      [0, ground, 250], [392, ground, 232], [778, ground, 230], [1171, ground, 250], [1581, ground, 224], [1915, ground, 195],
      [155, 229, 70], [280, 247, 66], [476, 216, 79], [647, 251, 65], [849, 230, 76],
      [1010, 248, 61], [1092, 213, 59], [1266, 212, 72], [1432, 250, 62], [1510, 214, 55],
      [1666, 219, 70], [1815, 249, 64], [1945, 232, 60],
    ],
    stars: [[185, 202], [313, 220], [509, 188], [680, 223], [878, 202], [1042, 219],
      [1122, 185], [1301, 184], [1463, 220], [1538, 186], [1700, 190], [1847, 219], [1974, 201]],
    pipes: [
      { x: 203, y: 266, w: 38, left: 95, delay: 30 },
      { x: 568, y: 250, w: 43, left: 439, delay: 30 },
      { x: 941, y: 251, w: 42, left: 818, delay: 32 },
      { x: 1363, y: 246, w: 41, left: 1215, delay: 28 },
      { x: 1754, y: 251, w: 39, left: 1625, delay: 26 },
      { x: 1966, y: 266, w: 39, left: 1918, delay: 30 },
    ],
    checkpoints: [49, 396, 782, 1174, 1585, 1915], enemySpeed: 2.2,
    palette: ['#100e45','#866adb','#8f9cef','#e6e9ff'], shield: [822,162],
    lifts: [[280,24,0],[647,30,7],[1010,18,14],[1432,19,16],[1815,19,19]],
  },
];
const enemySize = 24;
const maxLives = 3;
const keyBindings = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', Space: 'jump', KeyW: 'jump',
};
const keyboard = new Set();
const pointers = new Map();
const player = { w:32, h:43 };
const arcade = document.querySelector('.arcade');
const stage = document.querySelector('.stage');
const pauseButton = document.querySelector('#pause');
const fullButton = document.querySelector('#fullscreen');
const audioButton = document.querySelector('#audio');
const progress = document.querySelector('.track div');
const choices = [...document.querySelectorAll('[data-level]')];
const saveKey = 'mario-archive.stars.v1';
const best = levels.map((_,i) => {
  try {
    const value = JSON.parse(localStorage.getItem(saveKey))?.[i];
    return Number.isInteger(value) && value>=0 && value<=levels[i].stars.length ? value : null;
  } catch { return null; }
});
const totalStars = levels.reduce((n,entry)=>n+entry.stars.length,0);
let state = 'ready';
let levelIndex = 0;
let level = levels[0];
let collected, lives, enemies, surfaces, stars, shield, checkpoint;
let particles = [];
let camera = 0;
let elapsed = 0;
let ticks = 0;
let jumpQueue = 0;
let backdrop;
let audio;
let soundOn = false;

// Short, original arpeggios. No sounds are played before the user opts in.
const notes = {
  star:[988,1318,1976], jump:[330,495,660], bump:[294,196], hurt:[392,311,220,147],
  clear:[523,659,784,1047,1319,1568], shield:[659,988,1319,988], activate:[587,880],
};
function sound(name) {
  if(!soundOn || !audio) return;
  const length = name==='jump' ? .038 : name==='clear' ? .105 : .075;
  notes[name].forEach((frequency,i)=>{
    const at = audio.currentTime + i*length;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.frequency.value = frequency;
    oscillator.type = name==='hurt' ? 'triangle' : 'square';
    gain.gain.setValueAtTime(.0001,at);
    gain.gain.exponentialRampToValueAtTime(.034,at+.008);
    gain.gain.exponentialRampToValueAtTime(.0001,at+length);
    oscillator.connect(gain); gain.connect(audio.destination);
    oscillator.start(at); oscillator.stop(at+length+.01);
  });
}
audioButton.addEventListener('click',()=>{
  try {
    if(!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
    soundOn = !soundOn;
    if(soundOn) { audio.resume(); sound('activate'); }
    audioButton.setAttribute('aria-pressed',soundOn);
    audioButton.querySelector('use').setAttribute('href',soundOn?'#sound':'#mute');
  } catch { audioButton.hidden = true; }
  if(state==='playing') world.focus({preventScroll:true});
});

function updateScore() {
  score.textContent = '★ ' + collected.size + ' / ' + stars.length;
  levelLabel.textContent = (levelIndex + 1) + '/' + levels.length + ' · ' + level.name;
  livesLabel.textContent = '♥'.repeat(lives) + '♡'.repeat(maxLives-lives);
  livesLabel.setAttribute('aria-label','Жизни: '+lives+' из '+maxLives);
}
function updateMap() {
  choices.forEach((button,i)=>{
    const locked = i>0 && best[i-1]===null;
    button.disabled = locked;
    button.setAttribute('aria-current',i===levelIndex);
    button.querySelector('strong').textContent = locked ? 'Закрыт' :
      best[i]===null ? '' : '★ '+best[i]+'/'+levels[i].stars.length;
    button.title = locked ? 'Сначала пройди уровень «'+levels[i-1].name+'»' :
      i===levelIndex ? 'Перейти к игре' : 'Выбрать уровень «'+levels[i].name+'»';
  });
  pauseButton.disabled = state!=='playing';
}
function updateCamera() {
  camera = Math.round(Math.max(0,Math.min(level.width-world.width,player.x-world.width*.35)));
}
function resizeView() {
  world.width = compactView.matches ? 480 : wideViewWidth;
  arcade.style.setProperty('--ratio',world.width/world.height);
  ctx.imageSmoothingEnabled=false;
  updateCamera();
  buildBackdrop();
  draw();
}
function resetPosition(x=49) {
  Object.assign(player,{x,y:ground-player.h,vy:0,vx:0,grounded:true,facing:1,
    grace:6,riding:null,invulnerable:0,guard:false,walk:0,land:0});
  updateCamera();
}
function loadLevel() {
  level = levels[levelIndex];
  ticks = 0; lives = maxLives; checkpoint = 49;
  resetPosition();
  enemies = level.pipes.map(pipe=>({
    pipe,x:pipe.x+(pipe.w-enemySize)/2,y:pipe.y,ticks:0,direction:-1,phase:'hidden',
  }));
  // The moving platform and its star share one offset and are reset together.
  surfaces = level.platforms.map(([x,y,w])=>{
    const lift = level.lifts.find(([origin])=>origin===x);
    return {x,y,w,originX:x,originY:y,lift};
  });
  moveLifts();
  stars = level.stars.map(([x,y])=>({
    x,y,lift:surfaces.find(s=>s.lift && x>=s.x && x<s.x+s.w)
  }));
  surfaces.push(...level.pipes.map(({x,y,w})=>({x,y,w,pipe:true})));
  shield={x:level.shield[0],y:level.shield[1],taken:false};
  collected=new Set(); particles=[];
  updateScore(); updateMap();
  buildBackdrop();
}
function clearInput() {
  keyboard.clear(); pointers.clear(); jumpQueue=0;
  controls.forEach(button=>button.classList.remove('active'));
}
function showPanel(status,title,info,action,focus=true) {
  clearInput();
  state=status;
  message.textContent=title;
  result.textContent=info;
  start.textContent=action+' →';
  overlay.classList.toggle('celebrate',status==='next' || status==='complete');
  overlay.hidden=false;
  updateMap();
  if(focus) start.focus({preventScroll:true});
}
function preview(){
  loadLevel();
  lastStaticState=null;
  showPanel('ready',level.name,'Найди маяк. Голубой щит защитит от жука.',levelIndex===0?'Начать игру':'Начать уровень',false);
}
function play() {
  clearInput();
  if(state==='next') { levelIndex++; loadLevel(); }
  else if(state==='complete') { levelIndex=0; loadLevel(); }
  else if(state==='ended') loadLevel();
  state='playing';
  overlay.hidden=true;
  updateMap();
  world.focus({preventScroll:true});
  if(soundOn) audio.resume();
  const bounds=arcade.getBoundingClientRect();
  const header=parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header'),10);
  if(!arcade.classList.contains('maximized') && (bounds.top<header || bounds.bottom>innerHeight)){
    arcade.scrollIntoView({block:'center',behavior:'instant'});
  }
}
function pause() {
  if(state==='playing') showPanel('paused','Пауза',level.name+' · ★ '+collected.size+' / '+stars.length,'Продолжить',arcade.contains(document.activeElement));
}
function win() {
  const record=best[levelIndex];
  best[levelIndex]=Math.max(record??0,collected.size);
  try { localStorage.setItem(saveKey,JSON.stringify(best)); } catch {}
  sound('clear');
  for(let i=0;i<8;i++) burst(level.finish-180+i*31,95+Math.sin(i)*43,['#ffe650','#f56374','#54ffe2','#fff'][i%4],14,3.8);
  const title=collected.size===stars.length?'Все звёзды собраны!':'Маяк найден!';
  if(levelIndex<levels.length-1) {
    showPanel('next',title,'Звёзды на уровне: '+collected.size+' из '+stars.length+'. Дальше — '+levels[levelIndex+1].name+'.','Следующий уровень');
  } else {
    const recordTotal=best.reduce((n,count)=>n+(count??0),0);
    showPanel('complete','Все три маяка найдены!','Лучшие результаты в сумме: '+recordTotal+' из '+totalStars+' звёзд.','Играть снова');
  }
}
function loseLife(reason) {
  sound('hurt');
  lives--; updateScore();
  if(lives<=0) {
    showPanel('ended','Жизни закончились','Собрано звёзд: '+collected.size+' из '+stars.length+'.','Повторить уровень');
    return;
  }
  resetPosition(checkpoint);
  player.invulnerable=112;
  particles=[];
  showPanel('respawn',reason,'Осталось жизней: '+lives+'. Звёзды сохранены.','Продолжить');
}

start.addEventListener('click',play);
pauseButton.addEventListener('click',pause);
document.querySelector('#restart').addEventListener('click',()=>{
  state='ready'; loadLevel(); play();
});
choices.forEach((button,i)=>button.addEventListener('click',()=>{
  if(i!==levelIndex) { levelIndex=i; preview(); }
  arcade.scrollIntoView({block:'center'});
  (state==='playing'?world:start).focus({preventScroll:true});
}));

function setExpanded(on) {
  arcade.classList.toggle('maximized',on);
  document.body.classList.toggle('expanded',on);
  fullButton.querySelector('use').setAttribute('href',on?'#shrink':'#expand');
  fullButton.title=on?'Свернуть':'На весь экран';
  fullButton.setAttribute('aria-label',fullButton.title);
  if(!on) arcade.scrollIntoView({block:'center',behavior:'instant'});
  (state==='playing'?world:start).focus({preventScroll:true});
}
fullButton.addEventListener('click',async()=>{
  if(document.fullscreenElement===arcade) {
    await document.exitFullscreen();
  } else if(arcade.classList.contains('maximized')) {
    setExpanded(false);
  } else {
    setExpanded(true);
    // Keep an in-page full-window layout where Fullscreen API is unavailable.
    try { if(arcade.requestFullscreen) await arcade.requestFullscreen(); } catch {}
  }
});
document.addEventListener('fullscreenchange',()=>setExpanded(document.fullscreenElement===arcade));

function held(direction) {
  for(const key of keyboard) if(keyBindings[key]===direction) return true;
  for(const button of pointers.values()) if(button.dataset.key===direction) return true;
  return false;
}
window.addEventListener('keydown',event=>{
  if(event.altKey || event.ctrlKey || event.metaKey) return;
  if(event.code==='Escape' && arcade.classList.contains('maximized') && !document.fullscreenElement) {
    setExpanded(false); return;
  }
  if(!arcade.contains(document.activeElement)) return;
  if((event.code==='KeyP' || event.code==='Escape') && !event.repeat) {
    if(state==='paused' && event.code==='KeyP') play();
    else pause();
    return;
  }
  const action=keyBindings[event.code];
  if(state!=='playing' || !action) return;
  if(event.code==='Space' && document.activeElement!==world) return;
  event.preventDefault();
  keyboard.add(event.code);
  if(action==='jump' && !event.repeat) jumpQueue=8;
  controls.find(b=>b.dataset.key===action).classList.add('active');
});
window.addEventListener('keyup',event=>{
  keyboard.delete(event.code);
  const action=keyBindings[event.code];
  if(action && !held(action)) controls.find(b=>b.dataset.key===action).classList.remove('active');
});
window.addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{ if(document.hidden) pause(); });
document.addEventListener('focusin',event=>{
  if(!arcade.contains(event.target)) pause();
});
for(const button of controls) {
  button.addEventListener('pointerdown',event=>{
    if(event.button!==0 || state!=='playing') return;
    event.preventDefault();
    world.focus({preventScroll:true});
    button.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId,button);
    button.classList.add('active');
    if(button.dataset.key==='jump') jumpQueue=8;
  });
  const release=event=>{
    pointers.delete(event.pointerId);
    if(!held(button.dataset.key)) button.classList.remove('active');
  };
  button.addEventListener('pointerup',release);
  button.addEventListener('pointercancel',release);
  button.addEventListener('lostpointercapture',release);
  button.addEventListener('contextmenu',event=>event.preventDefault());
  button.addEventListener('click',event=>{
    if(event.detail===0 && button.dataset.key==='jump' && state==='playing') jumpQueue=8;
  });
}

function stepEnemies(oldBottom) {
  for(const enemy of enemies) {
    if(enemy.phase==='defeated') continue;
    const {pipe}=enemy;
    const distance=pipe.x-player.x;
    if(enemy.phase==='hidden' && distance<235 && distance>-90) {
      // A pipe never opens directly under a player standing on it.
      if(distance>player.w || distance<-pipe.w || player.y+player.h<pipe.y-32) enemy.ticks++;
      if(enemy.ticks>=pipe.delay) enemy.phase='rising';
    }
    if(enemy.phase==='rising') {
      enemy.y=Math.max(pipe.y-enemySize,enemy.y-.8);
      if(enemy.y<=pipe.y-enemySize) enemy.phase='walking';
    } else if(enemy.phase==='walking') {
      enemy.x+=enemy.direction*level.enemySpeed;
      if(enemy.x<=pipe.left) { enemy.x=pipe.left; enemy.direction=1; }
      if(enemy.direction>0 && enemy.x>=pipe.x-enemySize) { enemy.x=pipe.x-enemySize; enemy.direction=-1; }
      if(enemy.x+enemySize<=pipe.x) enemy.y=Math.min(ground-enemySize,enemy.y+2.4);
    }
    const bottom=enemy.phase==='rising'?pipe.y:enemy.y+enemySize;
    if(enemy.phase==='hidden' || player.x+player.w-3<=enemy.x || player.x+3>=enemy.x+enemySize ||
      player.y>=bottom || player.y+player.h<=enemy.y) continue;
    if(player.vy>=0 && oldBottom<=enemy.y+7) {
      enemy.phase='defeated';
      burst(enemy.x+12,enemy.y,'#ff9976',10); sound('bump');
      player.vy=held('jump')?-12:-9; player.grounded=false; player.riding=null; player.grace=0;
    } else if(!player.invulnerable) {
      if(!player.guard) { loseLife('Жук задел Марио!'); return; }
      player.guard=false; player.invulnerable=94;
      burst(player.x+16,player.y+20,'#69faff',20,3); sound('shield');
    }
  }
}
function starPosition(star) {
  const lift=star.lift;
  return lift ? [star.x+lift.x-lift.originX,star.y+lift.y-lift.originY] : [star.x,star.y];
}
function overlaps(x,y) {
  return x+12>player.x && x-12<player.x+player.w && y+12>player.y && y-12<player.y+player.h;
}
function moveLifts() {
  for(const s of surfaces) {
    if(!s.lift) continue;
    const angle=ticks*.039+s.originX*.03;
    const x=s.originX+Math.round(Math.sin(angle)*s.lift[1]);
    const y=s.originY+Math.round(Math.cos(angle)*s.lift[2]);
    if(player.riding===s) { player.x+=x-s.x; player.y+=y-s.y; }
    s.x=x; s.y=y;
  }
}
function step() {
  if(state!=='playing') return;
  ticks++;
  if(player.invulnerable>0) player.invulnerable--;
  if(player.land>0) player.land--;
  moveLifts();
  const direction=Number(held('right'))-Number(held('left'));
  if(direction) player.facing=direction;
  const accel=player.grounded?1.12:.85;
  player.vx+=Math.max(-accel,Math.min(accel,direction*4.65-player.vx));
  const oldX=player.x;
  player.x=Math.max(0,Math.min(level.width-player.w,player.x+player.vx));
  for(const {x,y,w} of level.pipes) {
    if(player.y+player.h<=y || player.y>=ground) continue;
    if(oldX+player.w<=x && player.x+player.w>x) {player.x=x-player.w; player.vx=0;}
    if(oldX>=x+w && player.x<x+w) {player.x=x+w; player.vx=0;}
  }
  if(player.grounded) player.walk+=Math.abs(player.x-oldX);

  // Six frames of grace at a ledge, plus eight frames of buffered input before landing.
  if(player.grounded) player.grace=6;
  if(jumpQueue>0 && player.grace>0) {
    player.vy=-13.2; player.grace=0; jumpQueue=0;
    player.land=0; sound('jump');
    burst(player.x+16,player.y+player.h,'#edffff',5);
  }
  if(jumpQueue>0) jumpQueue--;
  if(player.grace>0) player.grace--;
  const oldBottom=player.y+player.h;
  player.vy+=player.vy<0 && !held('jump')?1.03:.63;
  player.y+=player.vy;
  const wasGrounded=player.grounded;
  player.grounded=false; player.riding=null;
  if(player.vy>=0) {
    let landing=null;
    for(const s of surfaces) {
      if(player.x+player.w-2>s.x && player.x+2<s.x+s.w && oldBottom<=s.y+(s.lift?2:0)
        && player.y+player.h>=s.y && (!landing || s.y<landing.y)) landing=s;
    }
    if(landing) {
      if(!wasGrounded && player.vy>5) {
        burst(player.x+16,landing.y,'#fff6ce',5,1.3);player.land=5;
      }
      player.y=landing.y-player.h; player.vy=0; player.grounded=true;
      player.riding=landing.lift?landing:null;
      if(landing.y===ground) {
        const safe=level.checkpoints.find(pos=>pos>=landing.x && pos<landing.x+landing.w);
        if(safe!==undefined) checkpoint=safe;
      }
    }
  }
  stars.forEach((star,i)=>{
    if(collected.has(i)) return;
    const [x,y]=starPosition(star);
    if(overlaps(x,y)) {
      collected.add(i); burst(x,y,'#ffe848',12,3);
      sound('star'); updateScore();
    }
  });
  if(!shield.taken && overlaps(shield.x,shield.y)){
    shield.taken=true; player.guard=true;
    burst(shield.x,shield.y,'#96ffff',16,3); sound('shield');
  }
  stepEnemies(oldBottom);
  if(state!=='playing') return;
  updateCamera();
  if(player.y>world.height+35) loseLife('Марио упал!');
  else if(player.x+player.w>=level.finish && player.grounded) win();
}

function rect(color,x,y,w,h) {
  ctx.fillStyle=color;
  ctx.fillRect(Math.round(x),Math.round(y),w,h);
}
function burst(x,y,color,count,speed=2) {
  if(motion.matches) return;
  for(let i=0;i<count;i++) {
    const angle=i*Math.PI*2/count;
    particles.push({x,y,color,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-1,life:30});
  }
}
function drawParticles() {
  for(const p of particles) {
    ctx.globalAlpha=p.life/30;
    rect(p.color,p.x,p.y,4,4);
  }
  ctx.globalAlpha=1;
}
const beetle=Art.sprite([
  '..k......k..','...k....k...','...kkkkkk...','..krppprrk..',
  '.krppprrrdk.','krrrkrrkrrdk','krwwkrrkwwdk','krwwkddkwwdk',
  '.kddkkkkddk.','..kkkkkkkk..'
],false);
const shieldIcon=Art.sprite([
  '.....ww.....','...wwaaww...','.wwaaaaaaww.','waaaaawaaazw',
  'waawwawwwazw','waaaaawaaazw','waaaawaaaazw','.waaaaaaazw.',
  '.wbaaaaaazw.','..wbaaaazw..','...wbaazw...','....wzzw....','.....ww.....'
]);
const pipeArt=new Map();
const groundArt=new Map();
function buildBackdrop() {
  const scale=3;
  const w=Math.ceil((world.width+level.width*.45)/scale);
  // Cache the detailed scenery at a lower resolution than the moving sprites.
  backdrop=Art.canvas(w,120,(c,r)=>{
    drawValley(c,w,120,105,levelIndex*18,levelIndex);
    r(['#087e71','#3b224a','#251963'][levelIndex],0,105,w,16);
    if(levelIndex===1) {
      for(let x=0;x<w;x+=58) {
        const height=7+(x*7%16);
        r('#592647',x,0,58,4,x+14,4,34,height/3|0);
        r('#341c43',x,0,58,2,x+19,2,16,5,x+23,4,7,height);
        r('#341c43',x+24,6,5,height+2,x+41,2,5,8,x+42,3,3,10);
        r('#a55850',x+23,7,1,height-3);
        if(x%116===0) {
          r('#51233c',x+10,1,1,21,x+7,20,7,9);
          r('#ff8c35',x+8,22,5,6);
          r('#fff080',x+9,22,3,5);
        }
      }
    }
  });
  for(const {y,w} of level.pipes) {
    const key=w+'-'+y;
    if(!pipeArt.has(key)) pipeArt.set(key,Art.pipe(Math.round(w/2),Math.round((ground-y)/2)));
  }
  for(const [x,y,w] of level.platforms) {
    if(y!==ground) continue;
    const key=levelIndex+'-'+w;
    if(!groundArt.has(key)) groundArt.set(key,Art.canvas(Math.round(w/2),26,c=>drawTurf(c,0,0,c.canvas.width,26,levelIndex)));
  }
}

function sky() {
  const [top,bottom,cloud,glow]=level.palette;
  const gradient=ctx.createLinearGradient(0,0,0,320);
  gradient.addColorStop(0,top);gradient.addColorStop(1,bottom);
  rect(gradient,0,0,world.width,360);
  const x=world.width*.8-camera*.08;
  if(levelIndex!==1) {
    const halo=ctx.createRadialGradient(x+28,56,24,x+28,56,72);
    halo.addColorStop(0,glow+'88');halo.addColorStop(1,glow+'00');
    rect(halo,x-45,0,146,130);
    rect(glow,x,40,56,32);rect(glow,x+5,32,46,48);rect(glow,x+12,27,32,58);
    if(levelIndex===2) {
      rect('#b9beef',x+14,61,7,7);rect('#b9beef',x+33,38,10,9);
    }
    const drift=motion.matches?0:elapsed/130;
    ctx.globalAlpha=levelIndex===2 ? .22 : .78;
    for(let i=0;i<7;i++) {
      const px=i*196-(camera*.2+drift)%392-15;
      const width=i%2?109:82;
      ctx.drawImage(Art.cloud,Math.round(px),i%2?72:31,width,Math.round(width*.36));
    }
    ctx.globalAlpha=1;
  }
  for(let i=0;i<42;i++) {
    const px=(i*157+1000-camera*.09)%1000;
    const py=14+(i*37)%175;
    ctx.globalAlpha=motion.matches ? .68 : .57+Math.sin(elapsed/455+i)*.3;
    rect(cloud,px,py,2,2);
    if(i%6===0) { rect(glow,px-3,py,8,2);rect(glow,px,py-3,2,8); }
  }
  ctx.globalAlpha=1;
  ctx.drawImage(backdrop,-Math.round(camera*.43),0,backdrop.width*3,360);
  if(levelIndex===1){
    const shift=Math.round(camera*.43);
    for(let a=30;a<world.width+shift+40;a+=348) {
      const lamp=ctx.createRadialGradient(a-shift,74,0,a-shift,74,63);
      lamp.addColorStop(0,'#ffb93896');lamp.addColorStop(1,'#ff721900');
      rect(lamp,a-shift-64,10,128,128);
    }
  }
}
function drawPlatforms() {
  for(const {x,y,w,pipe,lift,originX,originY} of surfaces) {
    if(x>camera+world.width+8 || x+w<camera-8) continue;
    if(pipe) {
      ctx.drawImage(pipeArt.get(w+'-'+y),x,y,w,ground-y);
    } else if(y===ground) {
      ctx.drawImage(groundArt.get(levelIndex+'-'+w),x,y,w,52);
      for(let a=x+16;a<x+w-20;a+=86) {
        if(levelIndex===0 && a%3) Art.drawIcon(ctx,'flower',a,ground-20,17,20);
        else {
          rect(level.palette[2],a,ground-7,4,7);
          rect(level.palette[3],a+4,ground-11,4,11);
        }
      }
    } else {
      if(lift) {
        const horizontal=lift[1]>0;
        for(let i=-1;i<=1;i+=.25) {
          const ax=horizontal?i*lift[1]:0, ay=horizontal?0:i*lift[2];
          rect('#ffe68a99',originX+w*.5+ax,originY+ay,3,3);
        }
      }
      const main=lift?'#ffbd26':['#e45e32','#ba5363','#8074e4'][levelIndex];
      const shadow=lift?'#df661d':['#9c3829','#8c3555','#493b96'][levelIndex];
      rect('#151637',x,y,w,20);rect(shadow,x+2,y+2,w-4,15);
      rect(main,x+2,y+2,w-4,11);
      rect(lift?'#fff990':level.palette[3],x+2,y+2,w-4,3);
      if(lift) {
        rect('#522034',x+6,y+9,4,4);rect('#522034',x+w-10,y+9,4,4);
        for(let i=-1;i<=1;i++) {
          const mid=x+w/2+i*11;
          rect('#ffef7a',mid-2,y+7,4,2);rect('#ffef7a',mid-4,y+9,8,2);
        }
      } else {
        for(let a=x+19;a<x+w-5;a+=19) rect(shadow,a,y+2,2,15);
      }
    }
  }
}
function drawEnemies() {
  for(const {x,y,pipe,phase,ticks:age} of enemies) {
    if(phase==='hidden') {
      if(age>pipe.delay-18) {
        rect('#fffbd4',pipe.x+pipe.w/2-2,pipe.y-20,4,9);
        rect('#fffbd4',pipe.x+pipe.w/2-2,pipe.y-8,4,4);
      }
      continue;
    }
    if(phase==='defeated') continue;
    ctx.save();
    if(phase==='rising'){
      ctx.beginPath();ctx.rect(pipe.x,pipe.y-enemySize,pipe.w,enemySize);ctx.clip();
    }
    ctx.drawImage(beetle,Math.round(x),Math.round(y),24,20);
    const foot=phase==='walking' && !motion.matches ? Math.floor(elapsed/96)%2*2 : 0;
    rect('#131735',x+1+foot,y+19,7,5);rect('#131735',x+16-foot,y+19,7,5);
    ctx.restore();
  }
}
function drawFinish() {
  const x=level.finish;
  rect('#151637',x,209,36,99);
  rect('#eee2ff',x+4,216,28,92);
  for(let y=230;y<289;y+=34) rect('#f43847',x+4,y,28,12);
  rect('#152547',x+13,283,10,25);
  rect('#152547',x-6,181,48,38);
  rect('#ffb224',x,186,36,23);rect('#fff998',x+5,188,26,19);
  rect('#151637',x+14,162,8,18);rect('#f43847',x,174,36,7);rect('#f43847',x+8,168,20,8);
  ctx.globalAlpha=motion.matches ? .24 : .21+Math.sin(elapsed/220)*.13;
  rect('#fff7a4',x-16,180,69,32);rect('#fff7a4',x-38,189,111,12);
  ctx.globalAlpha=1;
}
function drawPlayer() {
  const px=Math.round(player.x+player.w/2);
  const py=Math.round(player.y+player.h);
  if(player.guard){
    ctx.fillStyle='#6befff45';ctx.strokeStyle='#cfffff';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(px,py-22,31,0,Math.PI*2);ctx.fill();ctx.stroke();
  }
  ctx.save();
  ctx.translate(px,py);ctx.scale(player.facing,1);
  if(player.invulnerable>0 && !motion.matches) ctx.globalAlpha=.75+Math.sin(ticks*.22)*.22;
  if(!player.grounded && !motion.matches) {
    Art.drawIcon(ctx,'jump',-23,-45,47,45);
  } else if(portrait.complete && portrait.naturalWidth) {
    const stride=motion.matches || !player.vx?0:Math.sin(player.walk*.23);
    const squash=motion.matches?0:Math.round(player.land*.7);
    const height=player.h-squash;
    const width=32+squash;
    const top=-height-Math.round(Math.abs(stride)*2);
    // Keep the supplied upper body intact and alternate the two boots while running.
    ctx.drawImage(portrait,254,138,721,770,-width/2,top,width,height-8);
    for(const side of [-1,1]){
      const source=side===-1?254:614;
      const lift=Math.round(Math.max(0,stride*side)*4);
      ctx.drawImage(portrait,source,908,360,183,side<0?-width/2:0,top+height-8,width/2,-top-height+8-lift);
    }
  } else Art.drawIcon(ctx,'jump',-22,-43,44,43);
  ctx.restore();
}
function draw() {
  sky();
  ctx.save();ctx.translate(-camera,0);
  drawPlatforms();drawFinish();drawEnemies();
  stars.forEach((star,i)=>{
    if(collected.has(i)) return;
    const [x,y]=starPosition(star);
    const dy=motion.matches?0:Math.round(Math.sin(elapsed/230+i)*3);
    Art.drawIcon(ctx,'star',x-13,y-13+dy,26,26);
    if(!motion.matches && Math.sin(elapsed/180+i)>.1){
      rect('#fffbd0',x+14,y-14+dy,2,8);rect('#fffbd0',x+11,y-11+dy,8,2);
    }
  });
  if(!shield.taken) {
    const dy=motion.matches?0:Math.round(Math.sin(elapsed/220)*4);
    ctx.drawImage(shieldIcon,shield.x-13,shield.y-15+dy,27,30);
  }
  drawPlayer();drawParticles();
  ctx.restore();
  progress.style.width=Math.max(0,Math.min(100,(player.x-49)/(level.finish-player.w-49)*100))+'%';
}

let lastFrame=0;
let accumulator=0;
let visible=false;
let lastStaticState;
let frameId;
function frame(now) {
  if(!visible) return;
  const frozen=state==='paused' || state==='respawn' || (motion.matches && state!=='playing');
  if(frozen && state===lastStaticState) {
    lastFrame=now;
    frameId=requestAnimationFrame(frame);
    return;
  }
  lastStaticState=frozen?state:null;
  accumulator+=Math.min(now-lastFrame,50);
  lastFrame=now;
  while(accumulator>=1000/60) {
    step();
    if(!frozen) {
      elapsed+=1000/60;
      particles=particles.filter(p=>--p.life>0);
      for(const p of particles){p.x+=p.vx;p.y+=p.vy;p.vy+=.12;}
    }
    accumulator-=1000/60;
  }
  draw();
  frameId=requestAnimationFrame(frame);
}

portrait.addEventListener('load',()=>{lastStaticState=null;});
preview();
resizeView();
compactView.addEventListener('change',resizeView);
new IntersectionObserver(entries=>{
  const active=entries.at(-1).isIntersecting;
  if(active && !visible) {lastFrame=performance.now();frameId=requestAnimationFrame(frame);}
  if(!active) cancelAnimationFrame(frameId);
  visible=active;
  if(!active) pause();
}).observe(stage);
