
"use strict";

// ============================================================
// G0069: BRIDGE RACER
// COMPLETE GAME - PHASES 1 TO 8
// HTML IDs: gameCanvas, startButton, gameOverlay, levelSelect
// ============================================================

// ---------------- DOM ELEMENTS ----------------

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startButton = document.getElementById("startButton");
const gameOverlay = document.getElementById("gameOverlay");
const levelSelect = document.getElementById("levelSelect");

const GAME_WIDTH = 960;
const GAME_HEIGHT = 540;

canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;

const ROAD_TOP = 310;
const ROAD_BOTTOM = 395;

const BRIDGE_REWARD = 100;
const FINISH_REWARD = 500;

const keys = Object.create(null);

let gameStarted = false;
let gamePaused = false;
let gameWon = false;
let gameOver = false;
let isFalling = false;

let currentLevel = 1;
let unlockedLevel = 1;

let score = 0;
let remainingTime = 120;
let finishProgress = 0;

let lastFrameTime = 0;
let stageTime = 0;

let fallTime = 0;
let fallRotation = 0;

let collisionFlash = 0;
let gameMessage = "";
let messageTimer = 0;

let bridges = [];
let movingPlatforms = [];

const allowedKeys = [
    "ArrowUp",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight"
];

// ---------------- PLAYER CAR ----------------

const car = {
    x: 125,
    y: 352,
    width: 58,
    height: 32,

    speed: 0,
    maxSpeed: 220,

    acceleration: 150,
    braking: 260,
    friction: 55,
    steeringSpeed: 285,

    wheelRotation: 0
};

// ---------------- LEVEL SETTINGS ----------------

const levels = {

    1: {
        name: "Level 1 - Beginner Bridge",
        description: "Learn to activate temporary bridges.",

        time: 120,
        bridgeDuration: 10,
        extensionSpeed: 1.8,
        maxSpeed: 190,

        roads: [
            { start: 60, end: 310 },
            { start: 390, end: 620 },
            { start: 700, end: 900 }
        ],

        platforms: []
    },

    2: {
        name: "Level 2 - Shifting Challenge",
        description: "Avoid moving obstacles and cross the gaps.",

        time: 85,
        bridgeDuration: 5.5,
        extensionSpeed: 2.2,
        maxSpeed: 220,

        roads: [
            { start: 60, end: 235 },
            { start: 330, end: 505 },
            { start: 600, end: 900 }
        ],

        platforms: [
            {
                x: 165,
                baseY: 330,
                width: 48,
                height: 13,
                amplitude: 27,
                frequency: 1.8,
                phase: 0
            },
            {
                x: 420,
                baseY: 372,
                width: 48,
                height: 13,
                amplitude: 25,
                frequency: 2.1,
                phase: 1.8
            },
            {
                x: 680,
                baseY: 330,
                width: 48,
                height: 13,
                amplitude: 27,
                frequency: 1.7,
                phase: 3.1
            },
            {
                x: 790,
                baseY: 372,
                width: 48,
                height: 13,
                amplitude: 22,
                frequency: 2.3,
                phase: 4.2
            }
        ]
    }
};

// ============================================================
// PHASE 8 - RESULT PANEL
// ============================================================

let resultPanel = null;

function buttonStyle(color) {

    return `
        border:0;
        border-radius:8px;
        padding:11px 16px;
        background:${color};
        color:white;
        font-weight:bold;
        cursor:pointer;
        font-size:14px;
        margin:4px;
    `;
}

function createResultPanel() {

    if (resultPanel) return;

    resultPanel = document.createElement("div");

    resultPanel.id = "gameResultPanel";

    resultPanel.style.cssText = `
        display:none;
        position:fixed;
        z-index:1000;
        left:50%;
        top:50%;
        transform:translate(-50%,-50%);
        width:min(420px,85vw);
        padding:25px;
        border-radius:18px;
        text-align:center;
        color:white;
        background:#0f172a;
        border:2px solid #38bdf8;
        box-shadow:0 18px 50px rgba(0,0,0,.45);
        font-family:Arial,sans-serif;
    `;

    const heading = document.createElement("h2");
    heading.id = "resultHeading";

    const details = document.createElement("p");
    details.id = "resultDetails";

    details.style.lineHeight = "1.7";

    const actions = document.createElement("div");

    actions.style.marginTop = "20px";

    const primary = document.createElement("button");

    primary.id = "resultPrimary";

    primary.style.cssText = buttonStyle("#16a34a");

    primary.addEventListener("click", handlePrimaryResultAction);

    const secondary = document.createElement("button");

    secondary.id = "resultSecondary";

    secondary.style.cssText = buttonStyle("#2563eb");

    secondary.textContent = "Replay Level";

    secondary.addEventListener("click", () => {
        beginLevel(currentLevel);
    });

    const menu = document.createElement("button");

    menu.id = "resultMenu";

    menu.textContent = "Main Menu";

    menu.style.cssText = buttonStyle("#475569");

    menu.addEventListener("click", returnToMenu);

    actions.append(primary, secondary, menu);

    resultPanel.append(heading, details, actions);

    document.body.appendChild(resultPanel);
}

function showResultPanel(won) {

    createResultPanel();

    const heading = document.getElementById("resultHeading");
    const details = document.getElementById("resultDetails");

    const primary = document.getElementById("resultPrimary");
    const secondary = document.getElementById("resultSecondary");

    if (won && currentLevel === 1) {

        heading.textContent = "LEVEL 1 COMPLETED!";
        heading.style.color = "#4ade80";

        details.innerHTML = `
            Excellent driving!<br>
            Final Score: <b>${score}</b><br>
            Status: Level 1 Completed<br>
            Level 2 is now unlocked!
        `;

        primary.textContent = "Next Level";

        secondary.textContent = "Replay Level 1";

    } else if (won && currentLevel === 2) {

        heading.textContent = "GAME COMPLETED!";

        heading.style.color = "#4ade80";

        details.innerHTML = `
            Congratulations!<br>
            You completed both levels!<br>
            Final Score: <b>${score}</b><br>
            Status: All Levels Completed
        `;

        primary.textContent = "Play Again";

        secondary.textContent = "Replay Level 2";

    } else {

        heading.textContent = "GAME OVER";

        heading.style.color = "#f87171";

        details.innerHTML = `
            You failed the level.<br>
            Final Score: <b>${score}</b><br>
            Status: Level Not Completed<br>
            Try again!
        `;

        primary.textContent = "Restart";

        secondary.textContent = "Replay Level";
    }

    resultPanel.style.display = "block";
}

function handlePrimaryResultAction() {

    if (gameWon && currentLevel === 1) {

        unlockedLevel = 2;

        updateLevelSelect();

        beginLevel(2);

    } else if (gameWon && currentLevel === 2) {

        beginLevel(1);

    } else {

        beginLevel(currentLevel);
    }
}

function hideResultPanel() {

    if (resultPanel) {
        resultPanel.style.display = "none";
    }
}

// ============================================================
// PHASE 8 - PAUSE AND RESUME
// ============================================================

let pausePanel = null;

function createPausePanel() {

    if (pausePanel) return;

    pausePanel = document.createElement("div");

    pausePanel.style.cssText = `
        display:none;
        position:fixed;
        z-index:999;
        top:50%;
        left:50%;
        transform:translate(-50%,-50%);
        background:#0f172a;
        color:white;
        padding:30px;
        width:300px;
        border-radius:15px;
        text-align:center;
        font-family:Arial;
        border:2px solid #38bdf8;
    `;

    pausePanel.innerHTML = `
        <h2>GAME PAUSED</h2>
        <p>Take a break!</p>
    `;

    const resume = document.createElement("button");

    resume.textContent = "Resume";

    resume.style.cssText = buttonStyle("#16a34a");

    resume.onclick = resumeGame;

    const restart = document.createElement("button");

    restart.textContent = "Restart";

    restart.style.cssText = buttonStyle("#2563eb");

    restart.onclick = () => beginLevel(currentLevel);

    const menu = document.createElement("button");

    menu.textContent = "Main Menu";

    menu.style.cssText = buttonStyle("#475569");

    menu.onclick = returnToMenu;

    pausePanel.append(resume, restart, menu);

    document.body.appendChild(pausePanel);
}

function pauseGame() {

    if (!gameStarted || gameOver || gameWon || isFalling) return;

    gamePaused = true;

    createPausePanel();

    pausePanel.style.display = "block";
}

function resumeGame() {

    gamePaused = false;

    if (pausePanel) {
        pausePanel.style.display = "none";
    }

    lastFrameTime = 0;
}

function togglePause() {

    if (gamePaused) {
        resumeGame();
    } else {
        pauseGame();
    }
}

// ============================================================
// LEVEL SELECTION AND GAME RESET
// ============================================================

function updateLevelSelect() {

    if (!levelSelect) return;

    const option = Array.from(levelSelect.options)
        .find(item => item.value === "2");

    if (option) {

        option.disabled = unlockedLevel < 2;

        option.textContent = unlockedLevel < 2
            ? "Level 2 - Locked"
            : "Level 2 - Shifting Challenge";
    }

    if (Number(levelSelect.value) > unlockedLevel) {
        levelSelect.value = "1";
    }
}

function resetPlayer() {

    car.x = 125;
    car.y = 352;
    car.speed = 0;
    car.wheelRotation = 0;

    isFalling = false;
    fallTime = 0;
    fallRotation = 0;

    collisionFlash = 0;
    finishProgress = 0;

    gameMessage = "";
    messageTimer = 0;

    for (const key of allowedKeys) {
        keys[key] = false;
    }
}

function resetGameStats() {

    score = 0;

    remainingTime = levels[currentLevel].time;

    gameWon = false;
    gameOver = false;
    gamePaused = false;

    finishProgress = 0;

    stageTime = 0;
}

function initializeBridges() {

    bridges = [];

    const roads = levels[currentLevel].roads;

    for (let i = 0; i < roads.length - 1; i++) {

        bridges.push({

            start: roads[i].end,
            end: roads[i + 1].start,

            active: false,
            progress: 0,
            timer: 0,

            crossed: false,
            rewarded: false
        });
    }
}

function initializeMovingPlatforms() {

    movingPlatforms = levels[currentLevel].platforms.map(platform => ({
        ...platform,
        y: platform.baseY
    }));
}

function beginLevel(levelNumber) {

    if (levelNumber > unlockedLevel) {
        showGameMessage("Complete Level 1 first!", 2);
        return;
    }

    currentLevel = levelNumber;

    if (levelSelect) {
        levelSelect.value = String(currentLevel);
    }

    resetPlayer();
    resetGameStats();

    initializeBridges();
    initializeMovingPlatforms();

    gameStarted = true;

    lastFrameTime = 0;

    hideResultPanel();

    if (pausePanel) {
        pausePanel.style.display = "none";
    }

    if (gameOverlay) {
        gameOverlay.style.display = "none";
    }

    updateLevelSelect();

    drawFrame();
}

function startGame() {

    const selectedLevel = levelSelect
        ? Number(levelSelect.value)
        : 1;

    beginLevel(selectedLevel);
}

function selectLevel() {

    const selectedLevel = Number(levelSelect.value);

    if (selectedLevel > unlockedLevel) {

        levelSelect.value = "1";

        return;
    }

    beginLevel(selectedLevel);
}

function returnToMenu() {

    gameStarted = false;

    gamePaused = false;

    gameWon = false;

    gameOver = false;

    resetPlayer();

    hideResultPanel();

    if (pausePanel) {
        pausePanel.style.display = "none";
    }

    if (gameOverlay) {
        gameOverlay.style.display = "flex";
    }

    updateLevelSelect();

    drawFrame();
}

// ============================================================
// COLLISION HELPERS
// ============================================================

function getCarRectangle(x = car.x, y = car.y) {

    return {

        left: x - car.width / 2,
        right: x + car.width / 2,

        top: y - car.height / 2,
        bottom: y + car.height / 2
    };
}

function checkRectangleCollision(a, b) {

    return (
        a.left < b.right &&
        a.right > b.left &&
        a.top < b.bottom &&
        a.bottom > b.top
    );
}

function showGameMessage(message, duration = 1.5) {

    gameMessage = message;

    messageTimer = duration;
}

function getCurrentRoad() {

    return levels[currentLevel].roads.find(road =>
        car.x >= road.start - car.width / 2 &&
        car.x <= road.end + car.width / 2
    );
}

function getBridgeUnderCar() {

    return bridges.find(bridge =>
        car.x + car.width / 2 > bridge.start &&
        car.x - car.width / 2 < bridge.end
    );
}

function isCarSupported() {

    if (getCurrentRoad()) return true;

    const bridge = getBridgeUnderCar();

    if (!bridge) return false;

    const extendedEnd =
        bridge.start +
        (bridge.end - bridge.start) * bridge.progress;

    return (
        bridge.active &&
        car.x + car.width / 2 <= extendedEnd + 4
    );
}

// ============================================================
// PHASE 4 - TEMPORARY BRIDGE MECHANIC
// ============================================================

function updateBridges(dt) {

    if (gameOver || gameWon || isFalling) return;

    bridges.forEach(bridge => {

        const triggerX = bridge.start - 55;

        // Automatically activate when the car approaches
        // an uncompleted bridge trigger.

        if (
            !bridge.crossed &&
            !bridge.active &&
            car.x >= triggerX &&
            car.x < bridge.end
        ) {

            bridge.active = true;

            bridge.progress = 0;

            bridge.timer = levels[currentLevel].bridgeDuration;

            showGameMessage("BRIDGE ACTIVATED!", 1.5);
        }

        // Animate bridge extension

        if (bridge.active) {

            bridge.progress = Math.min(
                1,
                bridge.progress +
                levels[currentLevel].extensionSpeed * dt
            );

            bridge.timer -= dt;

            if (bridge.timer <= 0) {

                if (car.x + car.width / 2 < bridge.end) {

                    bridge.active = false;

                    bridge.progress = 0;

                    showGameMessage("BRIDGE EXPIRED!", 1.5);
                }
            }
        }

        // Detect successful crossing

        if (
            bridge.active &&
            !bridge.crossed &&
            bridge.progress >= 1 &&
            car.x - car.width / 2 > bridge.end
        ) {

            bridge.crossed = true;

            bridge.active = false;

            if (!bridge.rewarded) {

                score += BRIDGE_REWARD;

                bridge.rewarded = true;
            }

            showGameMessage("BRIDGE CROSSED! +100", 2);
        }
    });
}

// ============================================================
// PHASE 5 - COLLISION AND FALLING
// ============================================================

function startFalling() {

    if (isFalling || gameOver || gameWon) return;

    isFalling = true;

    fallTime = 0;

    fallRotation = 0;

    car.speed = Math.max(car.speed, 70);

    showGameMessage("YOU MISSED THE BRIDGE!", 2);
}

function updateFalling(dt) {

    if (!isFalling) return;

    fallTime += dt;

    car.y += 220 * dt;

    fallRotation += 3.5 * dt;

    car.speed = Math.max(0, car.speed - 100 * dt);

    if (fallTime >= 1.2) {

        isFalling = false;

        finishGame(false);
    }
}

function checkBoundaryCollision() {

    if (
        car.y - car.height / 2 < ROAD_TOP ||
        car.y + car.height / 2 > ROAD_BOTTOM
    ) {

        collisionFlash = 0.2;

        car.y = Math.max(
            ROAD_TOP + car.height / 2,
            Math.min(
                ROAD_BOTTOM - car.height / 2,
                car.y
            )
        );
    }
}

function checkPlatformCollision() {

    if (currentLevel !== 2) return;

    const carRect = getCarRectangle();

    movingPlatforms.forEach(platform => {

        const platformRect = {

            left: platform.x - platform.width / 2,
            right: platform.x + platform.width / 2,

            top: platform.y - platform.height / 2,
            bottom: platform.y + platform.height / 2
        };

        if (checkRectangleCollision(carRect, platformRect)) {

            car.speed = Math.max(0, car.speed - 80);

            collisionFlash = 0.25;
        }
    });
}

// ============================================================
// PHASE 3 - PLAYER MOVEMENT
// ============================================================

function updatePlayer(dt) {

    if (isFalling || gameOver || gameWon) return;

    const settings = levels[currentLevel];

    if (keys.ArrowUp) {

        car.speed += car.acceleration * dt;

    } else if (keys.ArrowDown) {

        car.speed -= car.braking * dt;

    } else {

        car.speed -= car.friction * dt;
    }

    car.speed = Math.max(
        0,
        Math.min(settings.maxSpeed, car.speed)
    );

    if (keys.ArrowLeft) {

        car.y -= car.steeringSpeed * dt;
    }

    if (keys.ArrowRight) {

        car.y += car.steeringSpeed * dt;
    }

    checkBoundaryCollision();

    car.wheelRotation += car.speed * dt * 0.03;

    // Move the car forward

    const movement = car.speed * dt;

    car.x += movement;

    finishProgress = Math.min(
        100,
        ((car.x - 125) / (900 - 125)) * 100
    );

    checkPlatformCollision();

    // Detect whether the player is over a gap.

    if (!isCarSupported()) {

        startFalling();
    }
}

// ============================================================
// PHASE 7 - MOVING PLATFORMS
// ============================================================

function updateMovingPlatforms(dt) {

    if (currentLevel !== 2 || gameOver || gameWon || isFalling) {
        return;
    }

    stageTime += dt;

    movingPlatforms.forEach(platform => {

        platform.y = platform.baseY +
            Math.sin(
                stageTime * platform.frequency + platform.phase
            ) * platform.amplitude;
    });
}

// ============================================================
// PHASE 8 - WIN AND LOSE CONDITIONS
// ============================================================

function finishGame(won) {

    if (gameWon || gameOver) return;

    gameStarted = false;

    gamePaused = false;

    if (won) {

        const allBridgesCrossed = bridges.every(
            bridge => bridge.crossed
        );

        if (!allBridgesCrossed) {

            finishGame(false);

            return;
        }

        gameWon = true;

        score += FINISH_REWARD;

        if (currentLevel === 1) {

            unlockedLevel = 2;
        }

        updateLevelSelect();

    } else {

        gameOver = true;
    }

    showResultPanel(won);
}

function checkWinCondition() {

    if (gameOver || gameWon || isFalling) return;

    const allBridgesCrossed = bridges.every(
        bridge => bridge.crossed
    );

    if (
        car.x >= 880 &&
        allBridgesCrossed
    ) {

        finishGame(true);
    }
}

function checkLoseCondition() {

    if (gameOver || gameWon || isFalling) return;

    // Time runs out

    if (remainingTime <= 0) {

        remainingTime = 0;

        finishGame(false);

        return;
    }

    // Car reaches the finish without required objectives

    if (car.x >= 880) {

        const allBridgesCrossed = bridges.every(
            bridge => bridge.crossed
        );

        if (!allBridgesCrossed) {

            finishGame(false);
        }
    }
}

// ============================================================
// BACKGROUND DRAWING
// ============================================================

function drawSky() {

    const sky = ctx.createLinearGradient(
        0, 0, 0, GAME_HEIGHT
    );

    sky.addColorStop(0, "#38bdf8");

    sky.addColorStop(1, "#dbeafe");

    ctx.fillStyle = sky;

    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    ctx.fillStyle = "#ffdf55";

    ctx.beginPath();

    ctx.arc(820, 85, 42, 0, Math.PI * 2);

    ctx.fill();

    drawCloud(140, 90);

    drawCloud(430, 75);

    drawCloud(650, 150);
}

function drawCloud(x, y) {

    ctx.fillStyle = "white";

    ctx.beginPath();

    ctx.arc(x, y, 22, 0, Math.PI * 2);

    ctx.arc(x + 25, y - 12, 28, 0, Math.PI * 2);

    ctx.arc(x + 52, y, 22, 0, Math.PI * 2);

    ctx.fill();
}

function drawWater() {

    const water = ctx.createLinearGradient(
        0, 300, 0, 540
    );

    water.addColorStop(0, "#0284c7");

    water.addColorStop(1, "#082f49");

    ctx.fillStyle = water;

    ctx.fillRect(0, 300, GAME_WIDTH, 240);

    ctx.strokeStyle = "#7dd3fc";

    ctx.lineWidth = 3;

    for (let i = 0; i < 12; i++) {

        const x = i * 85;

        const y = 425 + (i % 3) * 20;

        ctx.beginPath();

        ctx.moveTo(x, y);

        ctx.quadraticCurveTo(
            x + 20, y - 10,
            x + 45, y
        );

        ctx.stroke();
    }

    ctx.fillStyle = "white";

    ctx.font = "bold 18px Arial";

    ctx.textAlign = "center";

    ctx.fillText(
        "DANGER ZONE - WATER",
        480,
        510
    );
}

function drawTree(x, y) {

    ctx.fillStyle = "#78350f";

    ctx.fillRect(x - 6, y, 12, 38);

    ctx.fillStyle = "#166534";

    ctx.beginPath();

    ctx.arc(x, y - 12, 27, 0, Math.PI * 2);

    ctx.fill();

    ctx.fillStyle = "#22c55e";

    ctx.beginPath();

    ctx.arc(x - 10, y - 22, 13, 0, Math.PI * 2);

    ctx.fill();
}

function drawLandscape() {

    ctx.fillStyle = "#27823b";

    ctx.fillRect(0, 270, GAME_WIDTH, 40);

    for (let i = 0; i < 45; i++) {

        ctx.fillStyle = i % 2 === 0
            ? "#4ade80"
            : "#166534";

        ctx.fillRect(
            i * 23 + 5,
            290 + (i % 3) * 8,
            5,
            12
        );
    }

    drawTree(35, 275);

    drawTree(930, 275);
}

// ============================================================
// ROAD DRAWING
// ============================================================

function drawRoad(road) {

    const roadHeight = ROAD_BOTTOM - ROAD_TOP;

    const width = road.end - road.start;

    ctx.fillStyle = "#1f2937";

    ctx.fillRect(
        road.start,
        ROAD_TOP + 8,
        width,
        roadHeight
    );

    ctx.fillStyle = "#444";

    ctx.fillRect(
        road.start,
        ROAD_TOP,
        width,
        roadHeight
    );

    ctx.fillStyle = "#f8fafc";

    ctx.fillRect(
        road.start,
        ROAD_TOP,
        width,
        6
    );

    ctx.fillRect(
        road.start,
        ROAD_BOTTOM - 6,
        width,
        6
    );

    ctx.strokeStyle = "#facc15";

    ctx.lineWidth = 4;

    ctx.setLineDash([25, 18]);

    ctx.beginPath();

    ctx.moveTo(road.start + 10, ROAD_TOP + 42);

    ctx.lineTo(road.end - 10, ROAD_TOP + 42);

    ctx.stroke();

    ctx.setLineDash([]);
}

function drawPlatform(start, end) {

    ctx.fillStyle = "#94a3b8";

    ctx.fillRect(
        start,
        302,
        end - start,
        105
    );

    ctx.strokeStyle = "#e2e8f0";

    ctx.lineWidth = 3;

    ctx.strokeRect(
        start,
        302,
        end - start,
        105
    );

    ctx.strokeStyle = "#475569";

    ctx.lineWidth = 2;

    for (let x = start + 8; x < end; x += 10) {

        ctx.beginPath();

        ctx.moveTo(x, 307);

        ctx.lineTo(x, 402);

        ctx.stroke();
    }
}

function drawPlatforms(roads) {

    const platformWidth = 32;

    roads.forEach((road, index) => {

        if (index < roads.length - 1) {

            drawPlatform(
                road.end - platformWidth,
                road.end
            );
        }

        if (index > 0) {

            drawPlatform(
                road.start,
                road.start + platformWidth
            );
        }
    });
}

// ============================================================
// BRIDGE DRAWING
// ============================================================

function drawBridges() {

    bridges.forEach(bridge => {

        const fullWidth = bridge.end - bridge.start;

        // Draw inactive gap

        ctx.fillStyle = "#0c4a6e";

        ctx.fillRect(
            bridge.start,
            ROAD_TOP + 8,
            fullWidth,
            ROAD_BOTTOM - ROAD_TOP - 16
        );

        if (bridge.active) {

            const extendedWidth =
                fullWidth * bridge.progress;

            // Bridge surface

            ctx.fillStyle = "#f59e0b";

            ctx.fillRect(
                bridge.start,
                ROAD_TOP + 8,
                extendedWidth,
                ROAD_BOTTOM - ROAD_TOP - 16
            );

            ctx.strokeStyle = "#fef3c7";

            ctx.lineWidth = 3;

            ctx.strokeRect(
                bridge.start,
                ROAD_TOP + 8,
                extendedWidth,
                ROAD_BOTTOM - ROAD_TOP - 16
            );

            // Bridge countdown

            ctx.fillStyle = "white";

            ctx.font = "bold 12px Arial";

            ctx.textAlign = "center";

            ctx.fillText(
                "Bridge: " + Math.max(0, bridge.timer).toFixed(1) + "s",
                bridge.start + fullWidth / 2,
                ROAD_TOP - 12
            );

        } else if (!bridge.crossed) {

            ctx.fillStyle = "#facc15";

            ctx.font = "bold 12px Arial";

            ctx.textAlign = "center";

            ctx.fillText(
                "TRIGGER",
                bridge.start - 32,
                ROAD_TOP - 12
            );
        }
    });
}

// ============================================================
// MOVING PLATFORM DRAWING
// ============================================================

function drawMovingPlatforms() {

    movingPlatforms.forEach(platform => {

        ctx.fillStyle = "#7c3aed";

        ctx.fillRect(
            platform.x - platform.width / 2,
            platform.y - platform.height / 2,
            platform.width,
            platform.height
        );

        ctx.strokeStyle = "#ddd6fe";

        ctx.lineWidth = 2;

        ctx.strokeRect(
            platform.x - platform.width / 2,
            platform.y - platform.height / 2,
            platform.width,
            platform.height
        );
    });
}

// ============================================================
// CAR DRAWING
// ============================================================

function drawCar() {

    ctx.save();

    ctx.translate(car.x, car.y);

    if (isFalling) {

        ctx.rotate(fallRotation);
    }

    // Shadow

    ctx.fillStyle = "rgba(0,0,0,0.3)";

    ctx.fillRect(-27, 13, 55, 8);

    // Wheels

    ctx.fillStyle = "#111827";

    ctx.fillRect(-21, -17, 13, 7);

    ctx.fillRect(10, -17, 13, 7);

    ctx.fillRect(-21, 10, 13, 7);

    ctx.fillRect(10, 10, 13, 7);

    // Car body

    ctx.fillStyle = "#ef4444";

    ctx.beginPath();

    ctx.roundRect(
        -29, -15,
        58, 30,
        9
    );

    ctx.fill();

    // Windows

    ctx.fillStyle = "#bae6fd";

    ctx.fillRect(-10, -11, 23, 22);

    // Front section

    ctx.fillStyle = "#fca5a5";

    ctx.fillRect(18, -9, 7, 18);

    // Headlights

    ctx.fillStyle = "#fef08a";

    ctx.fillRect(25, -11, 5, 7);

    ctx.fillRect(25, 4, 5, 7);

    ctx.restore();
}

// ============================================================
// PHASE 6 - SCORE AND TIMER HUD
// ============================================================

function drawHUD() {

    ctx.fillStyle = "rgba(15,23,42,0.9)";

    ctx.fillRect(0, 0, GAME_WIDTH, 75);

    ctx.textAlign = "left";

    ctx.fillStyle = "white";

    ctx.font = "bold 18px Arial";

    ctx.fillText(
        "G0069: BRIDGE RACER",
        20,
        27
    );

    ctx.font = "14px Arial";

    ctx.fillText(
        "Level: " + currentLevel,
        20,
        53
    );

    ctx.fillText(
        "Score: " + score,
        210,
        27
    );

    ctx.fillText(
        "Time: " + Math.ceil(remainingTime) + "s",
        210,
        53
    );

    ctx.fillText(
        "Speed: " + Math.round(car.speed) + " km/h",
        390,
        27
    );

    const crossed = bridges.filter(
        bridge => bridge.crossed
    ).length;

    ctx.fillText(
        "Bridges: " + crossed + "/" + bridges.length,
        390,
        53
    );

    // Progress bar

    ctx.fillStyle = "#334155";

    ctx.fillRect(620, 27, 220, 15);

    ctx.fillStyle = "#22c55e";

    ctx.fillRect(
        620,
        27,
        220 * finishProgress / 100,
        15
    );

    ctx.strokeStyle = "white";

    ctx.strokeRect(620, 27, 220, 15);

    ctx.fillStyle = "white";

    ctx.font = "12px Arial";

    ctx.fillText(
        "FINISH " + Math.round(finishProgress) + "%",
        850,
        39
    );

    ctx.textAlign = "right";

    ctx.fillStyle = "#e2e8f0";

    ctx.fillText(
        "P = Pause",
        940,
        62
    );

    ctx.textAlign = "left";
}

// ============================================================
// MESSAGE DISPLAY
// ============================================================

function drawGameMessage() {

    if (messageTimer <= 0) return;

    ctx.fillStyle = "rgba(15,23,42,0.85)";

    ctx.fillRect(
        270,
        105,
        420,
        48
    );

    ctx.fillStyle = "#facc15";

    ctx.font = "bold 19px Arial";

    ctx.textAlign = "center";

    ctx.fillText(
        gameMessage,
        480,
        135
    );

    ctx.textAlign = "left";
}

// ============================================================
// COMPLETE GAME DRAWING
// ============================================================

function drawFrame() {

    ctx.clearRect(
        0, 0,
        GAME_WIDTH,
        GAME_HEIGHT
    );

    drawSky();

    drawWater();

    drawLandscape();

    const roads = levels[currentLevel].roads;

    roads.forEach(drawRoad);

    drawPlatforms(roads);

    drawBridges();

    drawMovingPlatforms();

    drawCar();

    drawHUD();

    drawGameMessage();

    if (gamePaused) {

        ctx.fillStyle = "rgba(0,0,0,0.45)";

        ctx.fillRect(
            0, 0,
            GAME_WIDTH,
            GAME_HEIGHT
        );
    }
}

// ============================================================
// MAIN GAME UPDATE
// ============================================================

function updateGame(dt) {

    if (!gameStarted || gamePaused || gameOver || gameWon) {
        return;
    }

    if (isFalling) {

        updateFalling(dt);

        return;
    }

    remainingTime -= dt;

    if (remainingTime <= 0) {

        remainingTime = 0;

        finishGame(false);

        return;
    }

    if (messageTimer > 0) {

        messageTimer -= dt;
    }

    if (collisionFlash > 0) {

        collisionFlash -= dt;
    }

    updatePlayer(dt);

    if (isFalling) return;

    updateBridges(dt);

    updateMovingPlatforms(dt);

    checkWinCondition();

    checkLoseCondition();
}

// ============================================================
// GAME LOOP
// ============================================================

function gameLoop(timestamp) {

    if (!lastFrameTime) {
        lastFrameTime = timestamp;
    }

    let dt = (timestamp - lastFrameTime) / 1000;

    dt = Math.min(dt, 0.05);

    lastFrameTime = timestamp;

    updateGame(dt);

    drawFrame();

    requestAnimationFrame(gameLoop);
}

// ============================================================
// KEYBOARD CONTROLS
// ============================================================

document.addEventListener("keydown", event => {

    if (
        allowedKeys.includes(event.key) ||
        event.code === "Space"
    ) {

        event.preventDefault();
    }

    if (event.key.toLowerCase() === "p" ||
        event.code === "Space") {

        if (!event.repeat) {
            togglePause();
        }

        return;
    }

    if (event.key.toLowerCase() === "r") {

        if (gameStarted || gameOver || gameWon) {

            beginLevel(currentLevel);
        }

        return;
    }

    if (allowedKeys.includes(event.key)) {

        keys[event.key] = true;
    }
});

document.addEventListener("keyup", event => {

    if (allowedKeys.includes(event.key)) {

        keys[event.key] = false;
    }
});

window.addEventListener("blur", () => {

    if (gameStarted && !gamePaused) {

        pauseGame();
    }
});

// ============================================================
// BUTTON EVENTS
// ============================================================

if (startButton) {

    startButton.addEventListener("click", startGame);
}

if (levelSelect) {

    levelSelect.addEventListener("change", selectLevel);
}

// ============================================================
// INITIALIZE GAME
// ============================================================

function initializeGame() {

    createResultPanel();

    createPausePanel();

    updateLevelSelect();

    resetPlayer();

    resetGameStats();

    initializeBridges();

    initializeMovingPlatforms();

    gameStarted = false;

    if (gameOverlay) {

        gameOverlay.style.display = "flex";
    }

    drawFrame();

    requestAnimationFrame(gameLoop);

    console.log("G0069 Bridge Racer - Phases 1 to 8 Loaded!");
}

initializeGame();
