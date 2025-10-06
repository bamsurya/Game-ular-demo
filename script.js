const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const snakeColorPicker = document.getElementById("snakeColor");
const gameOverScreen = document.getElementById("gameOverScreen");
const finalScore = document.getElementById("finalScore");
const scoreDisplay = document.getElementById("scoreDisplay");

const cellSize = 20;
const GRID_COLS = Math.floor(canvas.width / cellSize);
const GRID_ROWS = Math.floor(canvas.height / cellSize);

let snake = [{ x: 5, y: 5 }];
let fruit = { x: -1, y: -1 };
let obstacles = [];
let direction = "RIGHT";
let score = 0;
let gameInterval;
let gameOver = false;
let snakeColor = "#00ff00";

function drawGrid() {
  ctx.strokeStyle = "#e0e0e0";
  for (let x = 0; x <= canvas.width; x += cellSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y <= canvas.height; y += cellSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
}

function drawSnake() {
  ctx.fillStyle = snakeColor;
  snake.forEach(seg => ctx.fillRect(seg.x * cellSize, seg.y * cellSize, cellSize, cellSize));
}

const appleImg = new Image();
appleImg.src = "assets/images/apple.png";

function drawFruit() {
  ctx.drawImage(
    appleImg,
    fruit.x * cellSize,
    fruit.y * cellSize,
    cellSize,
    cellSize
  );
}

function drawObstacles() {
  ctx.fillStyle = "#444";
  obstacles.forEach(o => ctx.fillRect(o.x * cellSize, o.y * cellSize, cellSize, cellSize));
}

async function loadRandomLevel() {
  try {
    const res = await fetch("data/levels.json");
    const levels = await res.json();
    const level = levels[Math.floor(Math.random() * levels.length)];
    obstacles = (level.obstacles || []).map(p => Array.isArray(p) ? {x:p[0],y:p[1]} : p);
    document.getElementById("level-name").textContent = level.name || "";
  } catch (e) {
    obstacles = [];
  }
}

function spawnFruit() {
  const forbidden = new Set();
  snake.forEach(s => forbidden.add(`${s.x},${s.y}`));
  obstacles.forEach(o => forbidden.add(`${o.x},${o.y}`));
  const free = [];
  for (let x = 0; x < GRID_COLS; x++) {
    for (let y = 0; y < GRID_ROWS; y++) {
      const k = `${x},${y}`;
      if (!forbidden.has(k)) free.push({x,y});
    }
  }
  fruit = free[Math.floor(Math.random() * free.length)];
}

function moveSnake() {
  const head = {...snake[0]};
  if (direction==="UP") head.y--;
  if (direction==="DOWN") head.y++;
  if (direction==="LEFT") head.x--;
  if (direction==="RIGHT") head.x++;

  if (head.x<0 || head.y<0 || head.x>=GRID_COLS || head.y>=GRID_ROWS ||
      snake.some(s=>s.x===head.x && s.y===head.y) ||
      obstacles.some(o=>o.x===head.x && o.y===head.y)) {
    endGame(); return;
  }

  snake.unshift(head);
  if (head.x===fruit.x && head.y===fruit.y) {
    score+=10; scoreDisplay.textContent = "Skor: " + score;
    spawnFruit();
  } else snake.pop();
}

function drawGame() {
  ctx.clearRect(0,0,canvas.width,canvas.height);
  drawGrid();
  drawObstacles();
  drawSnake();
  drawFruit();
}

function gameLoop() {
  moveSnake();
  drawGame();
}

function endGame() {
  clearInterval(gameInterval);
  gameOverScreen.classList.remove("hidden");
  finalScore.textContent = "Skor Akhir: " + score;
}

async function startGame() {
  await loadRandomLevel();
  snakeColor = snakeColorPicker.value;
  snake = [{x:5,y:5}];
  direction = "RIGHT";
  score = 0;
  scoreDisplay.textContent = "Skor: 0";
  gameOverScreen.classList.add("hidden");
  spawnFruit();
  clearInterval(gameInterval);
  gameInterval = setInterval(gameLoop, 120);
}

document.addEventListener("keydown", e => {
  if (e.key==="ArrowUp" && direction!=="DOWN") direction="UP";
  if (e.key==="ArrowDown" && direction!=="UP") direction="DOWN";
  if (e.key==="ArrowLeft" && direction!=="RIGHT") direction="LEFT";
  if (e.key==="ArrowRight" && direction!=="LEFT") direction="RIGHT";
});

startBtn.onclick = startGame;
restartBtn.onclick = startGame;