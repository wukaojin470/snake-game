// 游戏常量
const GRID_SIZE = 20;
const CELL_SIZE = 20;
const INITIAL_SPEED = 150; // 毫秒
const MIN_SPEED = 50; // 最高速度

// 游戏元素
const gameBoard = document.getElementById('game-board');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const finalScoreElement = document.getElementById('final-score');
const gameOverElement = document.getElementById('game-over');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');
const restartBtn = document.getElementById('restart-btn');

// 游戏状态
let snake = [];
let food = {};
let direction = 'right';
let nextDirection = 'right';
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameInterval;
let gameRunning = false;
let gamePaused = false;
let speed = INITIAL_SPEED;

// 初始化游戏
function initGame() {
    // 创建网格
    createGrid();
    
    // 初始化蛇
    snake = [
        {x: 10, y: 10}, // 蛇头
        {x: 9, y: 10},
        {x: 8, y: 10}  // 蛇尾
    ];
    
    // 生成第一个食物
    generateFood();
    
    // 重置方向
    direction = 'right';
    nextDirection = 'right';
    
    // 重置分数
    score = 0;
    scoreElement.textContent = score;
    highScoreElement.textContent = highScore;
    
    // 更新游戏板
    updateGameBoard();
}

// 创建网格
function createGrid() {
    gameBoard.innerHTML = '';
    gameBoard.style.gridTemplateColumns = `repeat(${GRID_SIZE}, 1fr)`;
    gameBoard.style.gridTemplateRows = `repeat(${GRID_SIZE}, 1fr)`;
    
    for (let i = 0; i < GRID_SIZE * GRID_SIZE; i++) {
        const cell = document.createElement('div');
        cell.classList.add('grid-cell');
        cell.id = `cell-${i}`;
        gameBoard.appendChild(cell);
    }
}

// 生成食物
function generateFood() {
    // 创建一个临时数组，包含所有不在蛇身上的位置
    const emptyCells = [];
    
    for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
            // 检查这个位置是否在蛇身上
            const isSnakeCell = snake.some(segment => segment.x === x && segment.y === y);
            
            if (!isSnakeCell) {
                emptyCells.push({x, y});
            }
        }
    }
    
    // 如果有空位置，随机选择一个作为食物位置
    if (emptyCells.length > 0) {
        const randomIndex = Math.floor(Math.random() * emptyCells.length);
        food = emptyCells[randomIndex];
    }
}

// 更新游戏板显示
function updateGameBoard() {
    // 清除之前的状态
    document.querySelectorAll('.snake, .snake-head, .food').forEach(el => {
        el.className = 'grid-cell';
    });
    
    // 绘制蛇
    snake.forEach((segment, index) => {
        const cellIndex = segment.y * GRID_SIZE + segment.x;
        const cell = document.getElementById(`cell-${cellIndex}`);
        
        if (cell) {
            if (index === 0) {
                // 蛇头
                cell.classList.add('snake-head');
            } else {
                // 蛇身
                cell.classList.add('snake');
            }
        }
    });
    
    // 绘制食物
    const foodCellIndex = food.y * GRID_SIZE + food.x;
    const foodCell = document.getElementById(`cell-${foodCellIndex}`);
    
    if (foodCell) {
        foodCell.classList.add('food');
    }
}

// 移动蛇
function moveSnake() {
    if (gamePaused) return;
    
    // 更新方向
    direction = nextDirection;
    
    // 计算新的蛇头位置
    const head = {...snake[0]};
    
    switch (direction) {
        case 'up':
            head.y -= 1;
            break;
        case 'down':
            head.y += 1;
            break;
        case 'left':
            head.x -= 1;
            break;
        case 'right':
            head.x += 1;
            break;
    }
    
    // 检查是否撞墙
    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        gameOver();
        return;
    }
    
    // 检查是否撞到自己
    if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        gameOver();
        return;
    }
    
    // 将新的头部添加到蛇身
    snake.unshift(head);
    
    // 检查是否吃到食物
    if (head.x === food.x && head.y === food.y) {
        // 吃到食物，增加分数
        score += 10;
        scoreElement.textContent = score;
        
        // 生成新食物
        generateFood();
        
        // 增加速度（但不超过最高速度）
        if (speed > MIN_SPEED) {
            speed -= 2;
            clearInterval(gameInterval);
            gameInterval = setInterval(moveSnake, speed);
        }
    } else {
        // 没吃到食物，移除尾部
        snake.pop();
    }
    
    // 更新游戏板
    updateGameBoard();
}

// 游戏结束
function gameOver() {
    gameRunning = false;
    clearInterval(gameInterval);
    
    // 更新最高分
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snakeHighScore', highScore);
        highScoreElement.textContent = highScore;
    }
    
    // 显示游戏结束界面
    finalScoreElement.textContent = score;
    gameOverElement.style.display = 'block';
}

// 开始游戏
function startGame() {
    if (gameRunning) return;
    
    initGame();
    gameRunning = true;
    gamePaused = false;
    gameOverElement.style.display = 'none';
    speed = INITIAL_SPEED;
    
    gameInterval = setInterval(moveSnake, speed);
}

// 暂停游戏
function pauseGame() {
    if (!gameRunning) return;
    
    gamePaused = !gamePaused;
    pauseBtn.textContent = gamePaused ? '继续' : '暂停';
}

// 重置游戏
function resetGame() {
    clearInterval(gameInterval);
    gameRunning = false;
    gamePaused = false;
    pauseBtn.textContent = '暂停';
    
    initGame();
    gameOverElement.style.display = 'none';
}

// 键盘控制
document.addEventListener('keydown', e => {
    if (!gameRunning) return;
    
    // 防止反向移动（例如：当前向右移动时不能直接向左）
    switch (e.key) {
        case 'ArrowUp':
            if (direction !== 'down') nextDirection = 'up';
            break;
        case 'ArrowDown':
            if (direction !== 'up') nextDirection = 'down';
            break;
        case 'ArrowLeft':
            if (direction !== 'right') nextDirection = 'left';
            break;
        case 'ArrowRight':
            if (direction !== 'left') nextDirection = 'right';
            break;
    }
});

// 按钮事件监听
startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', pauseGame);
resetBtn.addEventListener('click', resetGame);
restartBtn.addEventListener('click', resetGame);

// 初始化游戏界面
initGame();