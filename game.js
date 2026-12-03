"use strict";

// ============================================================
// G0069: BRIDGE RACER
// COMPLETE GAME: PHASES 1–7
// HTML requirements: gameCanvas, startButton, gameOverlay, levelSelect
// ============================================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startButton = document.getElementById("startButton");
const gameOverlay = document.getElementById("gameOverlay");
const levelSelect = document.getElementById("levelSelect");

const GAME_WIDTH = 960;
const GAME_HEIGHT = 540;

canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;

const PLAY_AREA = { left: 60, right: 900 };
const ROAD_TOP = 310;
const ROAD_BOTTOM = 395;
const FALL_DURATION = 1.2;
const BRIDGE_REWARD = 100;
const FINISH_REWARD = 500;

let gameStarted = false;
let currentLevel = 1;
let unlockedLevel = 1;
let lastFrameTime = 0;

const keys = Object.create(null);
const allowedKeys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];

let score = 0;
let remainingTime = 120;
let gameWon = false;
let gameOver = false;
let isFalling = false;
let fallTime = 0;
let fallRotation = 0;
let collisionFlash = 0;
let finishProgress = 0;
let gameMessage = "";
let messageTimer = 0;
let bridges = [];
let movingPlatforms = [];
let stageTime = 0;
let resultPanel = null;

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

// Each level has its own track, timer, bridge duration and difficulty.
const levels = {
    1: {
        name: "Level 1 - Beginner Bridge",
        description: "Learn the controls and activate the temporary bridges.",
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
        description: "Avoid moving platforms and cross the gaps before time runs out.",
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
            { x: 165, baseY: 330, width: 48, height: 13, amplitude: 27, frequency: 1.8, phase: 0 },
            { x: 420, baseY: 372, width: 48, height: 13, amplitude: 25, frequency: 2.1, phase: 1.8 },
            { x: 680, baseY: 330, width: 48, height: 13, amplitude: 27, frequency: 1.7, phase: 3.1 },
            { x: 790, baseY: 372, width: 48, height: 13, amplitude: 22, frequency: 2.3, phase: 4.2 }
        ]
    }
};

// ------------------------------------------------------------
// DOM RESULT PANEL
// ------------------------------------------------------------

function createResultPanel() {
    if (resultPanel) return;

    resultPanel = document.createElement("div");
    resultPanel.id = "gameResultPanel";
    resultPanel.style.cssText = `
        display:none; position:fixed; z-index:1000; left:50%; top:50%;
        transform:translate(-50%,-50%); width:min(390px,85vw);
        padding:24px; border-radius:16px; text-align:center;
        color:#fff; background:#0f172a; border:2px solid #38bdf8;
        box-shadow:0 18px 50px rgba(0,0,0,.45);
        font-family:Arial,sans-serif;
    `;

    const heading = document.createElement("h2");
    heading.id = "resultHeading";
    heading.style.margin = "0 0 12px";

    const details = document.createElement("p");
    details.id = "resultDetails";
    details.style.lineHeight = "1.5";

    const actions = document.createElement("div");
    actions.style.cssText = "display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:18px";

    const primary = document.createElement("button");
    primary.id = "resultPrimary";
    primary.style.cssText = buttonStyle("#16a34a");
    primary.addEventListener("click", handlePrimaryResultAction);

    const secondary = document.createElement("button");
    secondary.id = "resultSecondary";
    secondary.textContent = "Replay Level";
    secondary.style.cssText = buttonStyle("#2563eb");
    secondary.addEventListener("click", () => {
        hideResultPanel();
        beginLevel(currentLevel);
    });

    actions.append(primary, secondary);
    resultPanel.append(heading, details, actions);
    document.body.appendChild(resultPanel);
}

function buttonStyle(color) {
    return `border:0;border-radius:8px;padding:11px 16px;background:${color};
        color:white;font-weight:bold;cursor:pointer;font-size:14px`;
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
        details.textContent = `Great driving! You scored ${score} points. Level 2 is now unlocked.`;
        primary.textContent = "Continue to Level 2";
        primary.style.display = "inline-block";
        secondary.textContent = "Replay Level 1";
    } else if (won && currentLevel === 2) {
        heading.textContent = "GAME COMPLETED!";
        heading.style.color = "#4ade80";
        details.textContent = `Excellent! You completed both levels. Final score: ${score}.`;
        primary.textContent = "Play Level 1 Again";
        primary.style.display = "inline-block";
        secondary.textContent = "Replay Level 2";
    } else {
        heading.textContent = "GAME OVER";
        heading.style.color = "#f87171";
        details.textContent = `Final score: ${score}. Try again and activate each bridge in time.`;
        primary.textContent = "Try Again";
        primary.style.display = "inline-block";
        secondary.textContent = "Replay Level";
    }

    resultPanel.style.display = "block";
}

function handlePrimaryResultAction() {
    hideResultPanel();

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
    if (resultPanel) resultPanel.style.display = "none";
}

// ------------------------------------------------------------
// LEVEL SELECTION AND RESET
// ------------------------------------------------------------

function updateLevelSelect() {
    if (!levelSelect) return;

    const level2Option = Array.from(levelSelect.options).find(option => option.value === "2");
    if (level2Option) {
        level2Option.disabled = unlockedLevel < 2;
        level2Option.textContent = unlockedLevel < 2
            ? "Level 2 - Locked (Complete Level 1)"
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

    for (const key of allowedKeys) keys[key] = false;
}

function resetGameStats() {
    score = 0;
    remainingTime = levels[currentLevel].time;
    gameWon = false;
    gameOver = false;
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
            crossed: false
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
        showGameMessage("Complete Level 1 to unlock Level 2", 2);
        return;
    }

    currentLevel = levelNumber;
    if (levelSelect) levelSelect.value = String(currentLevel);

    resetPlayer();
    resetGameStats();
    initializeBridges();
    initializeMovingPlatforms();

    gameStarted = true;
    lastFrameTime = 0;
    hideResultPanel();

    if (gameOverlay) gameOverlay.style.display = "none";
    updateLevelSelect();

    console.log(`${levels[currentLevel].name} started.`);
}

function startGame() {
    const selectedLevel = levelSelect ? Number(levelSelect.value) : 1;

    if (selectedLevel > unlockedLevel) {
        if (levelSelect) levelSelect.value = "1";
        showGameMessage("Level 2 is locked. Complete Level 1 first.", 2);
        return;
    }

    beginLevel(selectedLevel);
}

function selectLevel() {
    const selectedLevel = Number(levelSelect.value);

    if (selectedLevel > unlockedLevel) {
        levelSelect.value = "1";
        showGameMessage("Complete Level 1 to unlock Level 2.", 2);
        return;
    }

    currentLevel = selectedLevel;
    resetPlayer();
    resetGameStats();
    initializeBridges();
    initializeMovingPlatforms();
    drawFrame();
}

// ------------------------------------------------------------
// COLLISION HELPERS
// ------------------------------------------------------------

function getCarRectangle(x = car.x, y = car.y) {
    return {
        left: x - car.width / 2,
        right: x + car.width / 2,
        top: y - car.height / 2,
        bottom: y + car.height / 2
    };
}

function checkRectangleCollision(a, b) {
    return a.left < b.right && a.right > b.left &&
           a.top < b.bottom && a.bottom > b.top;
}

function isCarOnBridge(bridge) {
    const extendedWidth = (bridge.end - bridge.start) * bridge.progress;
    const bridgeRect = {
        left: bridge.start,
        right: bridge.start + extendedWidth,
        top: ROAD_TOP,
        bottom: ROAD_BOTTOM
    };
    return checkRectangleCollision(getCarRectangle(), bridgeRect);
}

function showGameMessage(message, duration = 1.5) {
    gameMessage = message;
    messageTimer = duration;
}

// ------------------------------------------------------------
// BACKGROUND AND ENVIRONMENT DRAWING
// ------------------------------------------------------------

function drawSky() {
    const sky = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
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

    ctx.fillStyle = "#75bd65";
    ctx.beginPath();
    ctx.moveTo(0, 300);
    ctx.quadraticCurveTo(180, 180, 350, 300);
    ctx.quadraticCurveTo(530, 190, 720, 300);
    ctx.quadraticCurveTo(850, 210, 960, 300);
    ctx.lineTo(960, 540);
    ctx.lineTo(0, 540);
    ctx.closePath();
    ctx.fill();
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
    const water = ctx.createLinearGradient(0, 300, 0, 540);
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
        ctx.quadraticCurveTo(x + 20, y - 10, x + 45, y);
        ctx.stroke();
    }

    ctx.fillStyle = "white";
    ctx.font = "bold 18px Arial";
    ctx.textAlign = "center";
    ctx.fillText("DANGER ZONE - WATER", 480, 510);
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
        ctx.fillStyle = i % 2 === 0 ? "#4ade80" : "#166534";
        ctx.fillRect(i * 23 + 5, 290 + (i % 3) * 8, 5, 12);
    }

    drawTree(35, 275);
    drawTree(930, 275);
}

function drawRoad(road) {
    const roadHeight = ROAD_BOTTOM - ROAD_TOP;
    const width = road.end - road.start;

    ctx.fillStyle = "#1f2937";
    ctx.fillRect(road.start, ROAD_TOP + 8, width, roadHeight);

    ctx.fillStyle = "#444";
    ctx.fillRect(road.start, ROAD_TOP, width, roadHeight);

    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(road.start, ROAD_TOP, width, 6);
    ctx.fillRect(road.start, ROAD_BOTTOM - 6, width, 6);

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
    ctx.fillRect(start, 302, end - start, 105);

    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 3;
    ctx.strokeRect(start, 302, end - start, 105);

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
            drawPlatform(road.end - platformWidth, road.end);
        }
        if (index > 0) {
            drawPlatform(road.start, road.start + platformWidth);
        }
    });
}

// Level 2 moving platforms shift vertically and act as obstacles.
function updateMovingPlatforms(dt) {
    if (currentLevel !== 2 || gameOver || gameWon || isFalling) return;

    stageTime += dt;

    movingPlatforms.forEach(platform => {
        platform.y = platform.baseY +
            Math.sin(stageTime * platform.frequency + platform.phase) *
            platform.amplitude;
    });