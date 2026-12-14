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
const portraitCrop = [254, 138, 721, 953];

const ground = 308;
const platforms = [
  [0, ground, 300], [365, ground, 300], [740, ground, 300], [1117, ground, 523],
  [155, 229, 96], [397, 240, 90], [540, 204, 100], [820, 222, 98], [957, 166, 100],
  [1150, 245, 96], [1290, 201, 102], [1430, 238, 90],
];
const stars = [[116, 281], [200, 201], [442, 210], [592, 175], [873, 193], [1005, 135], [1195, 215], [1340, 173]];
const pipes = [
  { x: 254, y: 272, w: 40, left: 152, delay: 48 },
  { x: 773, y: 263, w: 44, left: 744, delay: 88 },
  { x: 1386, y: 268, w: 45, left: 1264, delay: 64 },
];
const levels = [
  {
    name: 'Луговая тропа', width: 1640, finish: 1550, platforms, stars, pipes,
    checkpoints: [49, 377, 740, 1125], enemySpeed: 1.15,
    palette: ['#303577', '#808de2', '#b9ccfa', '#414e91', '#262d64', '#ffdf95', '#83e7ba', '#ad6254'],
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
    palette: ['#422649', '#c17164', '#f7be94', '#673b57', '#412d53', '#ffe8af', '#ffd279', '#99514d'],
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
    palette: ['#191c48', '#514888', '#aaa2dc', '#3e3970', '#24234e', '#e1d7ff', '#a6a6fd', '#675496'],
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
const player = { x: 49, y: ground - 43, w: 42, h: 43, vy: 0, grounded: true };
let collected = new Set();
let state = 'ready';
let jumpQueued = false;
let camera = 0;
let elapsed = 0;
let lives = maxLives;
let enemies = [];
let levelIndex = 0;
let level = levels[0];
let surfaces = [];
let starsFromClearedLevels = 0;
let particles = [];

function updateScore() {
  score.textContent = '★ ' + collected.size + ' / ' + level.stars.length;
  levelLabel.textContent = (levelIndex + 1) + '/' + levels.length + ' · ' + level.name;
  livesLabel.textContent = '♥'.repeat(lives) + '♡'.repeat(maxLives - lives);
  livesLabel.setAttribute('aria-label', 'Жизни: ' + lives + ' из ' + maxLives);
}

function updateCamera() {
  const anchor = world.width * 0.35;
  camera = Math.round(Math.max(0, Math.min(level.width - world.width, player.x - anchor)));
}

function resizeView() {
  const viewWidth = compactView.matches ? 480 : wideViewWidth;
  if (world.width !== viewWidth) world.width = viewWidth;
  updateCamera();
}

function resetPosition(x = 49) {
  Object.assign(player, { x, y: ground - player.h, vy: 0, grounded: true });
  updateCamera();
}

function loadLevel() {
  level = levels[levelIndex];
  surfaces = [...level.platforms, ...level.pipes.map(({ x, y, w }) => [x, y, w])];
  lives = maxLives;
  resetPosition();
  enemies = level.pipes.map(pipe => ({
    pipe, x: pipe.x + (pipe.w - enemySize) / 2, y: pipe.y,
    ticks: 0, direction: -1, phase: 'hidden',
  }));
  collected = new Set();
  particles = [];
  updateScore();
}

function clearInput() {
  keyboard.clear();
  pointers.clear();
  jumpQueued = false;
  controls.forEach(button => button.classList.remove('active'));
}

function play() {
  clearInput();
  if (state === 'next') {
    starsFromClearedLevels += collected.size;
    levelIndex++;
  } else if (state === 'complete') {
    levelIndex = 0;
    starsFromClearedLevels = 0;
  }
  if (state !== 'paused') loadLevel();
  state = 'playing';
  overlay.hidden = true;
  world.focus({ preventScroll: true });
}

function end(won, reason = 'Марио упал!') {
  clearInput();
  state = 'ended';
  message.textContent = reason;
  result.textContent = 'Звёзды на уровне: ' + collected.size + ' из ' + level.stars.length + '.';
  start.textContent = 'Повторить уровень →';
  if (won && levelIndex < levels.length - 1) {
    state = 'next';
    message.textContent = 'Маяк найден!';
    start.textContent = 'Следующий уровень →';
  } else if (won) {
    state = 'complete';
    message.textContent = 'Все три маяка найдены!';
    const totalStars = levels.reduce((total, entry) => total + entry.stars.length, 0);
    result.textContent = 'Звёзды за всю игру: ' + (starsFromClearedLevels + collected.size) + ' из ' + totalStars + '.';
    start.textContent = 'Играть снова →';
  }
  overlay.hidden = false;
  start.focus({ preventScroll: true });
}

function loseLife(reason) {
  lives--;
  updateScore();
  if (lives === 0) {
    end(false, reason);
    return;
  }
  const safeX = level.checkpoints.filter(x => x <= player.x).at(-1) ?? level.checkpoints[0];
  clearInput();
  resetPosition(safeX);
  state = 'paused';
  message.textContent = reason;
  result.textContent = 'Осталось жизней: ' + lives + '. Звёзды сохранены.';
  start.textContent = 'Продолжить →';
  overlay.hidden = false;
  start.focus({ preventScroll: true });
}

function held(direction) {
  return [...keyboard].some(key => keyBindings[key] === direction) ||
    [...pointers.values()].some(button => button.dataset.key === direction);
}

function activeInput() {
  return state === 'playing' && (document.activeElement === world ||
    controls.includes(document.activeElement));
}

window.addEventListener('keydown', event => {
  const direction = keyBindings[event.code];
  if (!direction || !activeInput()) return;
  if (event.code === 'Space' && document.activeElement !== world) return;
  event.preventDefault();
  keyboard.add(event.code);
  if (direction === 'jump' && !event.repeat) jumpQueued = true;
});
window.addEventListener('keyup', event => keyboard.delete(event.code));
window.addEventListener('blur', clearInput);
document.addEventListener('focusin', () => {
  if (!activeInput()) clearInput();
});
start.addEventListener('click', play);
document.querySelector('#restart').addEventListener('click', () => {
  if (state === 'complete') {
    play();
    return;
  }
  state = 'ready';
  play();
});

for (const button of controls) {
  button.addEventListener('pointerdown', event => {
    if (event.button !== 0 || state !== 'playing') return;
    event.preventDefault();
    world.focus({ preventScroll: true });
    button.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, button);
    button.classList.add('active');
    if (button.dataset.key === 'jump') jumpQueued = true;
  });
  const release = event => {
    pointers.delete(event.pointerId);
    if (![...pointers.values()].includes(button)) button.classList.remove('active');
  };
  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('lostpointercapture', release);
  button.addEventListener('click', event => {
    if (event.detail === 0 && button.dataset.key === 'jump' && state === 'playing') jumpQueued = true;
  });
}

function stepEnemies(oldBottom) {
  for (const enemy of enemies) {
    if (enemy.phase === 'defeated') continue;
    const { pipe } = enemy;
    const distance = pipe.x - player.x;
    if (enemy.phase === 'hidden' && distance < 210 && distance > -90) {
      enemy.ticks++;
      if (enemy.ticks >= pipe.delay) enemy.phase = 'rising';
    }
    if (enemy.phase === 'rising') {
      enemy.y = Math.max(pipe.y - enemySize, enemy.y - 0.8);
      if (enemy.y <= pipe.y - enemySize) enemy.phase = 'walking';
    } else if (enemy.phase === 'walking') {
      enemy.x += enemy.direction * level.enemySpeed;
      if (enemy.x <= pipe.left) {
        enemy.x = pipe.left;
        enemy.direction = 1;
      }
      if (enemy.direction > 0 && enemy.x >= pipe.x - enemySize) {
        enemy.x = pipe.x - enemySize;
        enemy.direction = -1;
      }
      if (enemy.x + enemySize <= pipe.x) enemy.y = Math.min(ground - enemySize, enemy.y + 2.4);
    }

    const visibleBottom = enemy.phase === 'rising' ? pipe.y : enemy.y + enemySize;
    if (enemy.phase === 'hidden' || player.x + player.w <= enemy.x ||
        player.x >= enemy.x + enemySize || player.y >= visibleBottom ||
        player.y + player.h <= enemy.y) continue;

    if (player.vy >= 0 && oldBottom <= enemy.y + 7) {
      enemy.phase = 'defeated';
      burst(enemy.x + enemySize / 2, enemy.y, '#ff9976', 9);
      player.vy = -9;
      player.grounded = false;
    } else {
      loseLife('Жук задел Марио!');
      return;
    }
  }
}

function step() {
  if (state !== 'playing') return;
  const direction = Number(held('right')) - Number(held('left'));
  const oldX = player.x;
  player.x = Math.max(0, Math.min(level.width - player.w, player.x + direction * 4.5));
  for (const { x, y, w } of level.pipes) {
    if (player.y + player.h <= y || player.y >= ground) continue;
    if (direction > 0 && oldX + player.w <= x && player.x + player.w > x) player.x = x - player.w;
    if (direction < 0 && oldX >= x + w && player.x < x + w) player.x = x + w;
  }
  if (jumpQueued && player.grounded) {
    player.vy = -13;
    burst(player.x + player.w / 2, player.y + player.h, '#e1dcff', 5);
  }
  jumpQueued = false;

  const oldBottom = player.y + player.h;
  player.vy += 0.63;
  player.y += player.vy;
  player.grounded = false;
  if (player.vy >= 0) {
    const landing = surfaces.filter(([x, y, width]) =>
      player.x + player.w > x && player.x < x + width &&
      oldBottom <= y && player.y + player.h >= y);
    if (landing.length) {
      player.y = Math.min(...landing.map(([, y]) => y)) - player.h;
      player.vy = 0;
      player.grounded = true;
    }
  }

  level.stars.forEach(([x, y], index) => {
    if (collected.has(index)) return;
    if (x + 12 > player.x && x - 12 < player.x + player.w &&
        y + 12 > player.y && y - 12 < player.y + player.h) {
      collected.add(index);
      burst(x, y, '#ffd96a', 11);
      updateScore();
    }
  });

  stepEnemies(oldBottom);
  if (state !== 'playing') return;
  updateCamera();
  if (player.y > world.height + 35) loseLife('Марио упал!');
  else if (player.x + player.w >= level.finish && player.grounded) end(true);
}

function rect(color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function burst(x, y, color, count) {
  if (motion.matches) return;
  for (let i = 0; i < count; i++) {
    const angle = i * Math.PI * 2 / count;
    particles.push({ x, y, color, vx: Math.cos(angle) * 2, vy: Math.sin(angle) * 2 - 1, life: 24 });
  }
}

function drawParticles() {
  for (const particle of particles) {
    ctx.globalAlpha = particle.life / 24;
    rect(particle.color, particle.x, particle.y, 3, 3);
  }
  ctx.globalAlpha = 1;
}

function sky() {
  const [top, bottom, cloud, distant, near, glow] = level.palette;
  const gradient = ctx.createLinearGradient(0, 0, 0, world.height);
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);
  rect(gradient, 0, 0, world.width, world.height);

  const orbX = world.width * 0.8 - camera * 0.08;
  rect(glow, orbX + 13, 51, 56, 80);
  rect(glow, orbX, 65, 82, 52);

  for (let i = 0; i < 12; i++) {
    const drift = motion.matches ? 0 : elapsed / 165;
    const x = i * 132 - (camera * 0.21 + drift) % 264 - 40;
    const y = 38 + (i % 3) * 30;
    ctx.globalAlpha = 0.52;
    rect(cloud, x + 17, y, 48, 9);
    rect(cloud, x, y + 9, 87, 13);
    ctx.globalAlpha = 1;
    rect(glow, x + 96, y - 10, 2, 2);
  }
  for (let i = 0; i < 11; i++) {
    const x = i * 138 - camera * 0.4 - 55;
    const height = 28 + (i % 4) * 13 + levelIndex * 12;
    rect(distant, x, 285 - height, 156, height + 75);
    rect(distant, x + 18, 267 - height, 114, 24);
    rect(distant, x + 43, 251 - height, 62, 18);
  }
  for (let i = 0; i < 11; i++) {
    const x = i * 160 - camera * 0.58 - 50;
    rect(near, x, 289, 153, 71);
    rect(near, x + 18, 269 - (i % 2) * 12, 104, 22 + (i % 2) * 12);
  }
}

function drawEnemies() {
  for (const { x, y, w } of level.pipes) {
    rect('#1c2748', x + 3, y, w - 6, ground - y);
    rect('#4e8d8a', x + 6, y + 6, w - 12, ground - y - 6);
    rect('#78cbc0', x + 10, y + 7, 5, ground - y - 7);
    rect('#222443', x, y, w, 10);
    rect('#9ce6cf', x + 2, y + 3, w - 4, 4);
    rect('#30666f', x + w - 13, y + 11, 6, ground - y - 11);
    rect('#defff1', x + 7, y + 4, 8, 2);
  }
  for (const enemy of enemies) {
    if (enemy.phase === 'hidden' || enemy.phase === 'defeated') continue;
    const { x, y, pipe, phase } = enemy;
    ctx.save();
    if (phase === 'rising') {
      ctx.beginPath();
      ctx.rect(pipe.x, pipe.y - enemySize, pipe.w, enemySize);
      ctx.clip();
    }
    rect('#272038', x + 2, y + 5, 20, 15);
    rect('#f09564', x + 4, y + 4, 16, 11);
    rect('#ffe28a', x + 5, y + 8, 5, 4);
    rect('#632c58', x + 15, y + 7, 4, 5);
    const foot = phase === 'walking' && !motion.matches ? Math.floor(elapsed / 105) % 2 * 3 : 0;
    rect('#272038', x + 3, y + 19 + foot, 5, 4);
    rect('#272038', x + 16, y + 22 - foot, 5, 4);
    ctx.restore();
  }
}

function draw() {
  sky();
  ctx.save();
  ctx.translate(-camera, 0);
  for (const [x, y, width] of level.platforms) {
    const height = y === ground ? 52 : 20;
    rect('#212340', x, y, width, height);
    rect(level.palette[7], x + 2, y + 8, width - 4, height - 8);
    rect(level.palette[6], x, y, width, 5);
    rect('#44897e', x, y + 5, width, 4);
    for (let tile = 14; tile < width - 8; tile += 26) {
      rect('#713c49', x + tile, y + 15, 9, 4);
      if (height > 20) rect('#d17455', x + tile - 5, y + 30, 12, 4);
    }
    if (y === ground) {
      for (let tile = 14; tile < width - 10; tile += 55) {
        rect(level.palette[6], x + tile + 2, y - 8, 2, 8);
        rect(level.palette[5], x + tile, y - 9, 6, 3);
      }
    }
  }
  drawEnemies();
  level.stars.forEach(([x, y], index) => {
    if (collected.has(index)) return;
    const bob = motion.matches ? 0 : Math.sin(elapsed / 220 + index) * 3;
    ctx.save();
    ctx.translate(x, Math.round(y + bob));
    ctx.rotate(Math.PI / 4);
    rect('#60364b', -9, -9, 18, 18);
    rect('#ffcb58', -7, -7, 14, 14);
    rect('#fff4bb', -5, -5, 6, 6);
    ctx.restore();
    ctx.globalAlpha = motion.matches ? 0.5 : 0.55 + Math.sin(elapsed / 280 + index) * 0.3;
    rect('#fff4bb', x + 15, y - 11 + bob, 2, 7);
    rect('#fff4bb', x + 12, y - 9 + bob, 8, 2);
    ctx.globalAlpha = 1;
  });
  const finish = level.finish;
  rect('#15253e', finish, 219, 28, 89);
  rect('#81e8c1', finish + 7, 227, 14, 20);
  rect('#fcd575', finish + 5, 196, 18, 22);
  rect('#d86c54', finish - 2, 191, 32, 7);
  rect('#fff0a0', finish - 8, 205, 5, 4);
  rect('#fff0a0', finish + 31, 205, 5, 4);
  ctx.globalAlpha = motion.matches ? 0.28 : 0.28 + Math.sin(elapsed / 275) * 0.13;
  rect('#fff6a6', finish - 7, 192, 42, 28);
  ctx.globalAlpha = 1;

  drawParticles();
  const px = Math.round(player.x), py = Math.round(player.y);
  if (portrait.complete && portrait.naturalWidth) {
    ctx.imageSmoothingEnabled = false;
    const width = Math.round(player.h * portraitCrop[2] / portraitCrop[3]);
    ctx.drawImage(portrait, ...portraitCrop, px + Math.round((player.w - width) / 2), py, width, player.h);
  }
  ctx.restore();
}

let lastFrame = 0;
let accumulator = 0;
function frame(now) {
  elapsed = now;
  accumulator += Math.min(now - lastFrame, 50);
  lastFrame = now;
  while (accumulator >= 1000 / 60) {
    step();
    particles = particles.filter(particle => --particle.life > 0);
    for (const particle of particles) {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += 0.12;
    }
    accumulator -= 1000 / 60;
  }
  draw();
  requestAnimationFrame(frame);
}

loadLevel();
resizeView();
compactView.addEventListener('change', resizeView);
requestAnimationFrame(frame);
