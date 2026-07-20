/* 简单的贪吃蛇游戏（画布实现） */
(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('score');
  const startBtn = document.getElementById('startBtn');
  const pauseBtn = document.getElementById('pauseBtn');

  const width = canvas.width;
  const height = canvas.height;
  const cellSize = 20;
  const cols = width / cellSize; // 30
  const rows = height / cellSize; // 30

  let snake = [];
  let dir = { x: 1, y: 0 };
  let nextDir = { x: 1, y: 0 };
  let food = null;
  let score = 0;
  let running = false;
  let intervalId = null;
  const speed = 100; // 毫秒每帧

  function reset() {
    snake = [ { x: Math.floor(cols/2), y: Math.floor(rows/2) } ];
    dir = { x: 1, y: 0 };
    nextDir = { x: 1, y: 0 };
    spawnFood();
    score = 0;
    running = true;
    updateScore();
    if (intervalId) clearInterval(intervalId);
    intervalId = setInterval(tick, speed);
  }

  function pauseToggle() {
    if (!running) return;
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
      pauseBtn.textContent = '继续';
    } else {
      intervalId = setInterval(tick, speed);
      pauseBtn.textContent = '暂停';
    }
  }

  function updateScore() {
    scoreEl.textContent = '分数: ' + score;
  }

  function spawnFood() {
    let pos;
    while (true) {
      pos = { x: Math.floor(Math.random()*cols), y: Math.floor(Math.random()*rows) };
      if (!snake.some(s => s.x === pos.x && s.y === pos.y)) break;
    }
    food = pos;
  }

  function tick() {
    // apply nextDir but prevent reverse
    if (!(nextDir.x === -dir.x && nextDir.y === -dir.y)) {
      dir = nextDir;
    }

    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

    // 检查墙碰撞
    if (head.x < 0 || head.x >= cols || head.y < 0 || head.y >= rows) {
      gameOver();
      return;
    }

    // 自身碰撞
    if (snake.some(seg => seg.x === head.x && seg.y === head.y)) {
      gameOver();
      return;
    }

    snake.unshift(head);

    // 吃到食物
    if (food && head.x === food.x && head.y === food.y) {
      score += 1;
      updateScore();
      spawnFood();
    } else {
      snake.pop();
    }

    draw();
  }

  function gameOver() {
    running = false;
    if (intervalId) { clearInterval(intervalId); intervalId = null; }
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0,0,width,height);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.font = '36px sans-serif';
    ctx.fillStyle = '#ff6b6b';
    ctx.fillText('游戏结束', width/2, height/2 - 10);
    ctx.font = '20px sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText('按 开始 / 重置 重新开始', width/2, height/2 + 24);
  }

  function draw() {
    // 背景
    ctx.fillStyle = '#061024';
    ctx.fillRect(0,0,width,height);

    // 绘制食物
    if (food) {
      ctx.fillStyle = '#ff8b3d';
      ctx.fillRect(food.x*cellSize+2, food.y*cellSize+2, cellSize-4, cellSize-4);
    }

    // 绘制蛇
    for (let i = 0; i < snake.length; i++) {
      const s = snake[i];
      if (i === 0) ctx.fillStyle = '#00f5d4';
      else ctx.fillStyle = '#0ea5a0';
      ctx.fillRect(s.x*cellSize+1, s.y*cellSize+1, cellSize-2, cellSize-2);
    }

    // 小网格（可选）
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= width; x += cellSize) {
      ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,height); ctx.stroke();
    }
    for (let y = 0; y <= height; y += cellSize) {
      ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(width,y); ctx.stroke();
    }
  }

  // 控制输入
  window.addEventListener('keydown', (e) => {
    const key = e.key;
    if (key === 'ArrowUp' || key === 'w' || key === 'W') nextDir = { x: 0, y: -1 };
    if (key === 'ArrowDown' || key === 's' || key === 'S') nextDir = { x: 0, y: 1 };
    if (key === 'ArrowLeft' || key === 'a' || key === 'A') nextDir = { x: -1, y: 0 };
    if (key === 'ArrowRight' || key === 'd' || key === 'D') nextDir = { x: 1, y: 0 };
    // 空格暂停/继续
    if (key === ' ') {
      if (running) pauseToggle();
    }
  });

  // 按钮
  startBtn.addEventListener('click', () => { reset(); pauseBtn.textContent = '暂停'; });
  pauseBtn.addEventListener('click', () => { pauseToggle(); });

  // 初始化并绘制初始画面
  function init() {
    // 先画空白画布
    ctx.fillStyle = '#061024';
    ctx.fillRect(0,0,width,height);

    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.font = '24px sans-serif';
    ctx.fillText('点击 开始 / 重置 开始游戏', width/2, height/2);
  }

  init();

  // 暴露一个全局简易 API 便于调试（可选）
  window.SnakeGame = {
    start: reset,
    pause: pauseToggle,
    getScore: () => score
  };
})();
