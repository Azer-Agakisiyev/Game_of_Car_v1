const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// ---- Ekranlar ----
const menuScreen = document.getElementById('menuScreen');
const shopScreen = document.getElementById('shopScreen');
const gameOverScreen = document.getElementById('gameOverScreen');
const scoreBoard = document.getElementById('scoreBoard');
const controls = document.getElementById('controls');

const playBtn = document.getElementById('playBtn');
const shopBtn = document.getElementById('shopBtn');
const shopBackBtn = document.getElementById('shopBackBtn');
const restartBtn = document.getElementById('restartBtn');
const menuBtn2 = document.getElementById('menuBtn2');
const leftBtn = document.getElementById('leftBtn');
const rightBtn = document.getElementById('rightBtn');

const menuHighScoreEl = document.getElementById('menuHighScore');
const shopBalanceEl = document.getElementById('shopBalance');
const scoreValueEl = document.getElementById('scoreValue');
const liveHighScoreEl = document.getElementById('liveHighScore');
const finalScoreEl = document.getElementById('finalScore');
const gameOverHighScoreEl = document.getElementById('gameOverHighScore');
const newRecordText = document.getElementById('newRecordText');
const carListEl = document.getElementById('carList');

// ============ YADDAŞ (localStorage) ============
const STORAGE_KEYS = {
  highScore: 'carGame_highScore',
  owned: 'carGame_owned',
  selected: 'carGame_selected'
};

function getHighScore() {
  return parseInt(localStorage.getItem(STORAGE_KEYS.highScore) || '0', 10);
}
function setHighScore(val) {
  localStorage.setItem(STORAGE_KEYS.highScore, Math.floor(val));
}
function getOwnedCars() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.owned)) || [0];
  } catch { return [0]; }
}
function setOwnedCars(arr) {
  localStorage.setItem(STORAGE_KEYS.owned, JSON.stringify(arr));
}
function getSelectedCar() {
  return parseInt(localStorage.getItem(STORAGE_KEYS.selected) || '0', 10);
}
function setSelectedCar(id) {
  localStorage.setItem(STORAGE_KEYS.selected, id);
}

// ============ MAĞAZA MAŞINLARI ============
const CARS = [
  { id: 0, name: 'Klassik Qırmızı', price: 0,   color: '#ff2e63', accent: '#ffffff', shape: 'sedan' },
  { id: 1, name: 'Okean Mavisi',    price: 50,  color: '#2196f3', accent: '#dff5ff', shape: 'sedan' },
  { id: 2, name: 'Meşə Yaşılı',     price: 100, color: '#2ecc71', accent: '#eafff0', shape: 'suv' },
  { id: 3, name: 'Qızıl Sarı',      price: 150, color: '#f1c40f', accent: '#fff8dc', shape: 'sedan' },
  { id: 4, name: 'Bənövşəyi İldırım', price: 250, color: '#9b59b6', accent: '#f3e5f5', shape: 'suv' },
  { id: 5, name: 'Qara Qartal',     price: 400, color: '#1c1c1c', accent: '#ff2e63', shape: 'sport' },
];

function renderShop() {
  const balance = getHighScore();
  const owned = getOwnedCars();
  const selected = getSelectedCar();
  shopBalanceEl.textContent = balance;

  carListEl.innerHTML = '';
  CARS.forEach(car => {
    const isOwned = owned.includes(car.id);
    const isSelected = selected === car.id;
    const canAfford = balance >= car.price;

    const card = document.createElement('div');
    card.className = 'car-card' + (isSelected ? ' selected' : '');

    const preview = document.createElement('div');
    preview.className = 'car-preview';
    preview.style.background = car.color;
    preview.style.border = `2px solid ${car.accent}`;
    card.appendChild(preview);

    const info = document.createElement('div');
    info.className = 'car-info';
    info.innerHTML = `<div class="car-name">${car.name}</div>
      <div class="car-price">${car.price === 0 ? 'Pulsuz' : car.price + ' 💰'}</div>`;
    card.appendChild(info);

    const btn = document.createElement('button');
    btn.className = 'car-buy-btn';
    if (isSelected) {
      btn.textContent = 'Seçilib';
      btn.classList.add('selected');
    } else if (isOwned) {
      btn.textContent = 'Seç';
      btn.classList.add('select');
      btn.onclick = () => { setSelectedCar(car.id); renderShop(); };
    } else if (canAfford) {
      btn.textContent = 'Al';
      btn.classList.add('buy');
      btn.onclick = () => {
        const newBalance = getHighScore() - car.price;
        setHighScore(newBalance);
        const ownedArr = getOwnedCars();
        ownedArr.push(car.id);
        setOwnedCars(ownedArr);
        setSelectedCar(car.id);
        renderShop();
      };
    } else {
      btn.textContent = 'Bağlı';
      btn.classList.add('locked');
    }
    card.appendChild(btn);
    carListEl.appendChild(card);
  });
}

function getSelectedCarData() {
  return CARS.find(c => c.id === getSelectedCar()) || CARS[0];
}

// ============ EKRAN KEÇİDLƏRİ ============
function showMenu() {
  menuScreen.classList.remove('hidden');
  shopScreen.classList.add('hidden');
  gameOverScreen.classList.add('hidden');
  scoreBoard.classList.add('hidden');
  controls.classList.add('hidden');
  menuHighScoreEl.textContent = getHighScore();
  running = false;
}

function showShop() {
  menuScreen.classList.add('hidden');
  shopScreen.classList.remove('hidden');
  renderShop();
}

playBtn.addEventListener('click', () => {
  menuScreen.classList.add('hidden');
  startGame();
});
shopBtn.addEventListener('click', showShop);
shopBackBtn.addEventListener('click', showMenu);
menuBtn2.addEventListener('click', showMenu);
restartBtn.addEventListener('click', startGame);

// ============ CANVAS ÖLÇÜLƏRİ ============
let width, height;
function resize() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
  calcRoad();
  setupPlayer();
}
window.addEventListener('resize', resize);

const LANES = 3;
let roadWidth, laneWidth, roadLeft;
function calcRoad() {
  roadWidth = Math.min(width * 0.8, 420);
  roadLeft = (width - roadWidth) / 2;
  laneWidth = roadWidth / LANES;
}
function laneCenterX(laneIndex) {
  return roadLeft + laneWidth * laneIndex + laneWidth / 2;
}

// ============ OYUNÇU ============
const player = { lane: 1, x: 0, y: 0, w: 0, h: 0, targetX: 0 };
function setupPlayer() {
  player.w = laneWidth * 0.55;
  player.h = player.w * 1.7;
  player.y = height - player.h - 40;
  player.x = laneCenterX(player.lane) - player.w / 2;
  player.targetX = player.x;
}

// ============ RƏQİB MAŞINLAR (fərqli formalar) ============
let obstacles = [];
let obstacleTimer = 0;
let obstacleInterval = 90;

const ENEMY_SHAPES = ['sedan', 'suv', 'sport', 'truck'];
const ENEMY_COLORS = ['#3498db', '#f1c40f', '#2ecc71', '#9b59b6', '#e67e22', '#e74c3c', '#1abc9c'];

function spawnObstacle() {
  const lane = Math.floor(Math.random() * LANES);
  const shape = ENEMY_SHAPES[Math.floor(Math.random() * ENEMY_SHAPES.length)];
  const w = laneWidth * (shape === 'truck' ? 0.62 : 0.55);
  const h = w * (shape === 'truck' ? 1.9 : shape === 'sport' ? 1.5 : 1.7);
  obstacles.push({
    lane, x: laneCenterX(lane) - w / 2, y: -h, w, h,
    color: ENEMY_COLORS[Math.floor(Math.random() * ENEMY_COLORS.length)],
    shape
  });
}

// ============ OYUN VƏZİYYƏTİ ============
let running = false;
let score = 0;
let speed = 6;
let roadLineOffset = 0;

function resetGame() {
  score = 0;
  speed = 6;
  obstacles = [];
  obstacleTimer = 0;
  obstacleInterval = 90;
  player.lane = 1;
  setupPlayer();
  scoreValueEl.textContent = '0';
  liveHighScoreEl.textContent = getHighScore();
}

function startGame() {
  resize();
  resetGame();
  shopScreen.classList.add('hidden');
  gameOverScreen.classList.add('hidden');
  scoreBoard.classList.remove('hidden');
  controls.classList.remove('hidden');
  running = true;
  requestAnimationFrame(loop);
}

function endGame() {
  running = false;
  const finalScore = Math.floor(score);
  const prevHigh = getHighScore();
  const isNewRecord = finalScore > prevHigh;

  if (isNewRecord) {
    setHighScore(finalScore);
  }

  finalScoreEl.textContent = finalScore;
  gameOverHighScoreEl.textContent = getHighScore();
  newRecordText.classList.toggle('hidden', !isNewRecord);

  scoreBoard.classList.add('hidden');
  controls.classList.add('hidden');
  gameOverScreen.classList.remove('hidden');
}

// ============ İDARƏETMƏ ============
function moveLeft() {
  if (player.lane > 0) {
    player.lane--;
    player.targetX = laneCenterX(player.lane) - player.w / 2;
  }
}
function moveRight() {
  if (player.lane < LANES - 1) {
    player.lane++;
    player.targetX = laneCenterX(player.lane) - player.w / 2;
  }
}
leftBtn.addEventListener('click', moveLeft);
rightBtn.addEventListener('click', moveRight);

let touchStartX = null;
canvas.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; });
canvas.addEventListener('touchend', (e) => {
  if (touchStartX === null) return;
  const diff = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(diff) > 30) diff > 0 ? moveRight() : moveLeft();
  touchStartX = null;
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') moveLeft();
  if (e.key === 'ArrowRight') moveRight();
});

// ============ ÇİZİM ============
function drawRoad() {
  ctx.fillStyle = '#333';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#222';
  ctx.fillRect(roadLeft, 0, roadWidth, height);

  // İSTİQAMƏT DÜZƏLİŞİ: xətlər sabit koordinatda çəkilir,
  // yalnız lineDashOffset dəyişir -> aşağı doğru (oyunçuya tərəf),
  // enemy maşınlarla EYNİ istiqamətdə axır, ziddiyyət qalmır.
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 4;
  ctx.setLineDash([25, 20]);
  ctx.lineDashOffset = -roadLineOffset;
  for (let i = 1; i < LANES; i++) {
    const x = roadLeft + laneWidth * i;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.lineDashOffset = 0;
}

// ---- Fərqli maşın formaları ----
function drawSedan(x, y, w, h, color, accent = '#fff') {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.roundRect(x + w * 0.15, y + h * 0.14, w * 0.7, h * 0.22, 5);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#fff';
  ctx.fillRect(x + w * 0.1, y + 2, w * 0.18, 6);
  ctx.fillRect(x + w * 0.72, y + 2, w * 0.18, 6);
}

function drawSUV(x, y, w, h, color, accent = '#fff') {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x - w * 0.04, y, w * 1.08, h, 8);
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.roundRect(x + w * 0.1, y + h * 0.1, w * 0.8, h * 0.32, 4);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#222';
  ctx.fillRect(x, y + h * 0.55, w, h * 0.12);
  ctx.fillStyle = '#fff';
  ctx.fillRect(x + w * 0.05, y + 2, w * 0.2, 6);
  ctx.fillRect(x + w * 0.75, y + 2, w * 0.2, 6);
}

function drawSport(x, y, w, h, color, accent = '#fff') {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.5, y);
  ctx.lineTo(x + w, y + h * 0.25);
  ctx.lineTo(x + w * 0.92, y + h);
  ctx.lineTo(x + w * 0.08, y + h);
  ctx.lineTo(x, y + h * 0.25);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.6;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.5, y + h * 0.12);
  ctx.lineTo(x + w * 0.78, y + h * 0.32);
  ctx.lineTo(x + w * 0.22, y + h * 0.32);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#fff';
  ctx.fillRect(x + w * 0.15, y + h * 0.28, w * 0.15, 5);
  ctx.fillRect(x + w * 0.7, y + h * 0.28, w * 0.15, 5);
}

function drawTruck(x, y, w, h, color, accent = '#fff') {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y + h * 0.28, w, h * 0.72, 6);
  ctx.fill();
  ctx.fillStyle = '#444';
  ctx.beginPath();
  ctx.roundRect(x + w * 0.08, y, w * 0.84, h * 0.34, 6);
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.roundRect(x + w * 0.16, y + h * 0.05, w * 0.68, h * 0.16, 4);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#fff';
  ctx.fillRect(x + w * 0.1, y + h * 0.02, w * 0.15, 5);
  ctx.fillRect(x + w * 0.75, y + h * 0.02, w * 0.15, 5);
}

function drawCarByShape(shape, x, y, w, h, color, accent) {
  switch (shape) {
    case 'suv': return drawSUV(x, y, w, h, color, accent);
    case 'sport': return drawSport(x, y, w, h, color, accent);
    case 'truck': return drawTruck(x, y, w, h, color, accent);
    default: return drawSedan(x, y, w, h, color, accent);
  }
}

function rectsCollide(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// ============ ƏSAS DÖVR ============
function loop() {
  if (!running) return;
  ctx.clearRect(0, 0, width, height);
  drawRoad();

  roadLineOffset += speed;
  if (roadLineOffset > 10000) roadLineOffset = 0;

  player.x += (player.targetX - player.x) * 0.25;
  const carData = getSelectedCarData();
  drawCarByShape(carData.shape, player.x, player.y, player.w, player.h, carData.color, carData.accent);

  obstacleTimer++;
  if (obstacleTimer >= obstacleInterval) {
    spawnObstacle();
    obstacleTimer = 0;
  }

  for (let i = obstacles.length - 1; i >= 0; i--) {
    const ob = obstacles[i];
    ob.y += speed; // enemy maşınlar həmişə oyunçuya tərəf (aşağı) hərəkət edir
    drawCarByShape(ob.shape, ob.x, ob.y, ob.w, ob.h, ob.color, '#ffffff');

    if (rectsCollide(player, ob)) {
      endGame();
      return;
    }
    if (ob.y > height) {
      obstacles.splice(i, 1);
      score += 10;
    }
  }

  score += 0.05;
  speed += 0.0018;               // vaxt keçdikcə sürət artır -> çətinləşir
  if (obstacleInterval > 38) obstacleInterval -= 0.02;

  scoreValueEl.textContent = Math.floor(score);
  liveHighScoreEl.textContent = Math.max(getHighScore(), Math.floor(score));

  requestAnimationFrame(loop);
}

// ============ BAŞLANĞIC ============
resize();
showMenu();