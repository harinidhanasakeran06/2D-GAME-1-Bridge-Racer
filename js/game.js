
// ==========================================
// G0069 - BRIDGE RACER
// PHASE 1-10 : MAIN GAME CONTROLLER
// File: game.js
// ==========================================

// Canvas setup
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Game states
let gameRunning = false;
let gamePaused = false;
let gameOver = false;
let animationFrame = null;

let lastFrameTime = 0;

// Configure finish distances to match the
// distance units used by the player system.
levelData[1].finishDistance = 180;
levelData[2].finishDistance = 240;

// ==========================================
// INITIALIZE GAME
// ==========================================

function initializeGame() {

    setupUI();

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("keyup", handleKeyUp);

    const startButton = document.getElementById("startButton");

    if (startButton) {
        startButton.addEventListener("click", startGame);
    }

    const levelSelect = document.getElementById("levelSelect");

    if (levelSelect) {
        levelSelect.addEventListener("change", function () {
            currentLevel = Number(this.value);
        });
    }

    showMainMenu();

}

// ==========================================
// MAIN MENU
// ==========================================

function showMainMenu() {

    gameRunning = false;
    gamePaused = false;
    gameOver = false;

    stopLevel();

    document.getElementById("gameOverlay").style.display = "flex";

    hidePausePanel();

    const resultPanel = document.getElementById("gameResultPanel");

    if (resultPanel) {
        resultPanel.style.display = "none";
    }

}

// ==========================================
// START GAME
// ==========================================

function startGame() {

    const levelSelect = document.getElementById("levelSelect");

    const selectedLevel = levelSelect
        ? Number(levelSelect.value)
        : 1;

    if (selectedLevel === 2 && currentLevel !== 2) {
        currentLevel = 1;
    } else {
        currentLevel = selectedLevel;
    }

    document.getElementById("gameOverlay").style.display = "none";

    hidePausePanel();

    const resultPanel = document.getElementById("gameResultPanel");

    if (resultPanel) {
        resultPanel.style.display = "none";
    }

    prepareGame(currentLevel);

}

// ==========================================
// PREPARE GAME
// ==========================================

function prepareGame(level) {

    gameRunning = true;
    gamePaused = false;
    gameOver = false;

    currentLevel = level;

    resetPlayer();

    resetLevel(currentLevel);

    resetBridges();
    createBridges();

    resetCollisions();
    createObstacles();

    hidePausePanel();

    playSound(500, 0.2);

    lastFrameTime = performance.now();

    if (animationFrame) {
        cancelAnimationFrame(animationFrame);
    }

    gameLoop(lastFrameTime);

}

// ==========================================
// GAME LOOP
// ==========================================

function gameLoop(timestamp) {

    if (!gameRunning || gamePaused || gameOver) {
        return;
    }

    const deltaTime = Math.min(
        timestamp - lastFrameTime,
        50
    );

    lastFrameTime = timestamp;

    updateGame(deltaTime);

    drawGame();

    animationFrame = requestAnimationFrame(gameLoop);

}

// ==========================================
// UPDATE GAME
// ==========================================

function updateGame(deltaTime) {

    if (!gameRunning || gamePaused || gameOver) {
        return;
    }

    // Update player movement
    updatePlayer();

    // Keep the car in its racing position.
    // The road and obstacles move relative to it.
    player.x = 130;

    // Update bridge system
    updateBridges(deltaTime);

    // Update level timer and progress
    updateLevel();

    // Collision detection
    updateCollisions(deltaTime);

    // Update HUD
    updateHUD();

}

// ==========================================
// DRAW GAME
// ==========================================

function drawGame() {

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    // Draw road and environment
    drawLevel();

    // Draw temporary bridges
    drawBridges();

    // Draw obstacles
    drawObstacles();

    // Draw player
    drawPlayer();

    // Draw falling effect
    drawFallingEffect();

    // Draw HUD
    drawHUD();

}

// ==========================================
// KEYBOARD CONTROLS
// ==========================================

function handleKeyDown(event) {

    const key = event.key.toLowerCase();

    if (
        key.startsWith("arrow") ||
        key === " "
    ) {
        event.preventDefault();
    }

    // Pause / Resume
    if (key === "p" || key === " ") {

        if (gameRunning || gamePaused) {
            togglePause();
        }

        return;
    }

    // Restart
    if (key === "r" && (gameRunning || gameOver)) {

        restartGame();

        return;
    }

    if (!gameRunning || gamePaused || gameOver) {
        return;
    }

    handlePlayerInput(event.key, true);

}

function handleKeyUp(event) {

    handlePlayerInput(event.key, false);

}

// ==========================================
// PAUSE GAME
// ==========================================

function togglePause() {

    if (gameOver) return;

    if (gameRunning) {

        gamePaused = true;
        gameRunning = false;

        showPausePanel();

        const pauseButton = document.getElementById("pauseButton");

        if (pauseButton) {
            pauseButton.textContent = "▶ Resume";
        }

        return;

    }

    if (gamePaused) {

        gamePaused = false;
        gameRunning = true;

        hidePausePanel();

        const pauseButton = document.getElementById("pauseButton");

        if (pauseButton) {
            pauseButton.textContent = "⏸ Pause";
        }

        lastFrameTime = performance.now();

        animationFrame = requestAnimationFrame(gameLoop);

    }

}

// ==========================================
// RESTART GAME
// ==========================================

function restartGame() {

    const level = currentLevel;

    if (animationFrame) {
        cancelAnimationFrame(animationFrame);
    }

    prepareGame(level);

}

// ==========================================
// LEVEL COMPLETION
// ==========================================

function handleLevelCompletion() {

    gameRunning = false;
    gamePaused = false;

    playSound(750, 0.4);

    if (currentLevel === 1) {

        // Unlock Level 2
        const levelSelect = document.getElementById("levelSelect");

        if (levelSelect) {

            const secondOption = levelSelect.querySelector(
                'option[value="2"]'
            );

            if (secondOption) {
                secondOption.disabled = false;
            }

        }

        showResultScreen(
            true,
            "LEVEL 1 COMPLETED! Level 2 is unlocked."
        );

    } else {

        gameOver = true;

        showResultScreen(
            true,
            "CONGRATULATIONS! YOU COMPLETED BOTH LEVELS!"
        );

    }

}

// ==========================================
// START NEXT LEVEL
// ==========================================

function startNextLevel() {

    if (currentLevel !== 1) return;

    currentLevel = 2;

    const levelSelect = document.getElementById("levelSelect");

    if (levelSelect) {
        levelSelect.value = "2";
    }

    prepareGame(2);

}

// ==========================================
// GAME OVER / WIN
// ==========================================

function endGame(won, message = "") {

    if (gameOver) return;

    gameRunning = false;
    gamePaused = false;
    gameOver = true;

    stopLevel();

    if (animationFrame) {
        cancelAnimationFrame(animationFrame);
        animationFrame = null;
    }

    if (won) {
        playSound(800, 0.4);
    } else {
        playSound(150, 0.5);
    }

    showResultScreen(won, message);

}

// ==========================================
// RETURN TO MAIN MENU
// ==========================================

function returnToMenu() {

    if (animationFrame) {
        cancelAnimationFrame(animationFrame);
        animationFrame = null;
    }

    gameRunning = false;
    gamePaused = false;
    gameOver = false;

    currentLevel = 1;

    const levelSelect = document.getElementById("levelSelect");

    if (levelSelect) {
        levelSelect.value = "1";
    }

    showMainMenu();

}

// ==========================================
// INITIALIZE WHEN PAGE LOADS
// ==========================================

window.addEventListener("load", function () {

    initializeGame();

});
