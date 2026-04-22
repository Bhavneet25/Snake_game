const board = document.querySelector('.board');
const startButton = document.querySelector('.btn-start');
const modal = document.querySelector('.modal');
const startGameModal = document.querySelector('.start-game');
const gameOverModal = document.querySelector('.game-over');
const restartButton = document.querySelector('.btn-restart');

const highScoreElement = document.querySelector('.high-score');
const scoreElement = document.querySelector('.score');
const timeElement = document.querySelector('.time');

const blockHeight = 50;
const blockWidth = 50;

let highScore = localStorage.getItem("highScore") || 0;
let score = 0;
let time = '00:00';

highScoreElement.innerHTML = highScore;

const cols = Math.floor(board.clientWidth / blockWidth);
const rows = Math.floor(board.clientHeight / blockHeight);

let intervalId = null;
let timerIntervalId = null;

let food = { x: Math.floor(Math.random() * rows), y: Math.floor(Math.random() * cols) };
const blocks = [];
let snake = [{ x: 1, y: 3 }];
let direction = 'ArrowDown';

// Event listener for controls
addEventListener('keydown', (event) => {
    // Prevent snake from reversing directly (Optional, but makes it more playable)
    if (event.key === 'ArrowUp' && direction !== 'ArrowDown') direction = "ArrowUp";
    else if (event.key === 'ArrowDown' && direction !== 'ArrowUp') direction = "ArrowDown";
    else if (event.key === 'ArrowLeft' && direction !== 'ArrowRight') direction = "ArrowLeft";
    else if (event.key === 'ArrowRight' && direction !== 'ArrowLeft') direction = "ArrowRight";
});

// Create the grid
for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
        const block = document.createElement('div');
        block.classList.add("block");
        board.appendChild(block);
        blocks[`${row}-${col}`] = block;
    }
}

function render() {
    let head = null;

    // 1. Calculate new head position
    if (direction === 'ArrowLeft') {
        head = { x: snake[0].x, y: snake[0].y - 1 }
    } else if (direction === 'ArrowRight') {
        head = { x: snake[0].x, y: snake[0].y + 1 }
    } else if (direction === 'ArrowDown') {
        head = { x: snake[0].x + 1, y: snake[0].y }
    } else if (direction === 'ArrowUp') {
        head = { x: snake[0].x - 1, y: snake[0].y }
    }

    // 2. WALL COLLISION LOGIC (Checked BEFORE updating the board)
    if (head.x < 0 || head.x >= rows || head.y < 0 || head.y >= cols) {
        handleGameOver();
        return;
    }

    // 3. SELF COLLISION LOGIC
    if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        handleGameOver();
        return;
    }

    // 4. Update the Snake array and handle food
    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
        // Remove food class from old spot
        blocks[`${food.x}-${food.y}`].classList.remove('food');
        
        // Generate new food location
        food = { x: Math.floor(Math.random() * rows), y: Math.floor(Math.random() * cols) };
        
        // Update Score
        score += 10;
        scoreElement.textContent = score;

        if (score > highScore) {
            highScore = score;
            localStorage.setItem("highScore", highScore.toString());
            highScoreElement.textContent = highScore;
        }
    } else {
        // Remove the tail only if food wasn't eaten
        let tail = snake.pop();
        blocks[`${tail.x}-${tail.y}`].classList.remove('fill');
    }

    // 5. Update the Visuals
    blocks[`${food.x}-${food.y}`].classList.add('food');
    snake.forEach(segment => {
        blocks[`${segment.x}-${segment.y}`].classList.add('fill');
    });
}

function handleGameOver() {
    clearInterval(intervalId);
    clearInterval(timerIntervalId);
    modal.style.display = 'flex';
    startGameModal.style.display = 'none';
    gameOverModal.style.display = 'flex';
}

function startTimer() {
    timerIntervalId = setInterval(() => {
        let [min, sec] = time.split(":").map(Number);
        if (sec == 59) {
            min += 1;
            sec = 0;
        } else {
            sec += 1;
        }
        time = `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
        timeElement.innerHTML = time;
    }, 1000);
}

startButton.addEventListener('click', () => {
    modal.style.display = "none";
    intervalId = setInterval(render, 300);
    startTimer();
});

restartButton.addEventListener('click', restartGame);

function restartGame() {
    // Clear all intervals
    clearInterval(intervalId);
    clearInterval(timerIntervalId);

    // Clean the board of all current fills and food
    blocks[`${food.x}-${food.y}`].classList.remove('food');
    snake.forEach(segment => {
        blocks[`${segment.x}-${segment.y}`].classList.remove('fill');
    });

    // Reset values
    score = 0;
    time = '00:00';
    scoreElement.innerHTML = score;
    timeElement.innerHTML = time;
    snake = [{ x: 1, y: 3 }];
    direction = 'ArrowDown';
    food = { x: Math.floor(Math.random() * rows), y: Math.floor(Math.random() * cols) };

    // Update UI
    modal.style.display = 'none';
    gameOverModal.style.display = 'none';

    // Restart logic
    intervalId = setInterval(render, 300);
    startTimer();
}