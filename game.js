
"use strict";

// =====================================
// G0069 - BRIDGE RACER
// PHASE 2: GAME ENVIRONMENT DESIGN
// =====================================

// Canvas initialization
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// HTML elements
const startButton = document.getElementById("startButton");
const gameOverlay = document.getElementById("gameOverlay");
const levelSelect = document.getElementById("levelSelect");

// Game settings
const GAME_WIDTH = 960;
const GAME_HEIGHT = 540;

let gameStarted = false;
let currentLevel = 1;

// Canvas configuration
function initializeCanvas() {
    canvas.width = GAME_WIDTH;
    canvas.height = GAME_HEIGHT;

    drawEnvironment();
}

// =====================================
// LEVEL CONFIGURATION
// =====================================

const levels = {
    1: {
        name: "Level 1 - Easy Track",
        roads: [
            { start: 60, end: 310 },
            { start: 390, end: 620 },
            { start: 700, end: 900 }
        ]
    },

    2: {
        name: "Level 2 - Challenging Track",
        roads: [
            { start: 60, end: 250 },
            { start: 340, end: 520 },
            { start: 610, end: 900 }
        ]
    }
};

// =====================================
// SKY AND BACKGROUND
// =====================================

function drawSky() {
    const sky = ctx.createLinearGradient(
        0, 0, 0, GAME_HEIGHT
    );

    sky.addColorStop(0, "#38bdf8");
    sky.addColorStop(1, "#dbeafe");

    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Sun
    ctx.fillStyle = "#ffdf55";
    ctx.beginPath();
    ctx.arc(820, 85, 42, 0, Math.PI * 2);
    ctx.fill();

    // Clouds
    drawCloud(140, 90);
    drawCloud(430, 75);
    drawCloud(650, 150);

    // Distant hills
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
    ctx.fillStyle = "rgba(255,255,255,0.9)";

    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.arc(x + 25, y - 12, 28, 0, Math.PI * 2);
    ctx.arc(x + 52, y, 22, 0, Math.PI * 2);
    ctx.fill();
}

// =====================================
// WATER / DANGEROUS AREA
// =====================================

function drawWater() {
    const water = ctx.createLinearGradient(
        0, 395, 0, GAME_HEIGHT
    );

    water.addColorStop(0, "#0284c7");
    water.addColorStop(1, "#082f49");

    ctx.fillStyle = water;
    ctx.fillRect(0, 300, GAME_WIDTH, 240);

    // Water waves
    ctx.strokeStyle = "#7dd3fc";
    ctx.lineWidth = 3;

    for (let i = 0; i < 12; i++) {
        const x = i * 85;

        ctx.beginPath();
        ctx.moveTo(x, 425 + (i % 3) * 20);
        ctx.quadraticCurveTo(
            x + 20, 415 + (i % 3) * 20,
            x + 45, 425 + (i % 3) * 20
        );
        ctx.stroke();
    }

    // Danger label
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 18px Arial";
    ctx.textAlign = "center";
    ctx.fillText("DANGER ZONE - WATER", 480, 510);
}

// =====================================
// LANDSCAPE DETAILS
// =====================================

function drawLandscape() {
    // Green land above the water
    ctx.fillStyle = "#27823b";
    ctx.fillRect(0, 270, GAME_WIDTH, 40);
    // Grass decoration
    for (let i = 0; i < 45; i++) {
        const x = i * 23 + 5;

        ctx.fillStyle = i % 2 === 0
            ? "#4ade80"
            : "#166534";

        ctx.fillRect(x, 290 + (i % 3) * 8, 5, 12);
    }

    // Decorative trees
    drawTree(35, 275);
    drawTree(930, 275);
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

// =====================================
// ROAD SECTION DRAWING
// =====================================

function drawRoad(road) {
    const roadY = 310;
    const roadHeight = 85;

    // Road shadow
    ctx.fillStyle = "#1f2937";
    ctx.fillRect(
        road.start,
        roadY + 8,
        road.end - road.start,
        roadHeight
    );

    // Road surface
    ctx.fillStyle = "#444444";
    ctx.fillRect(
        road.start,
        roadY,
        road.end - road.start,
        roadHeight
    );

    // Road upper and lower borders
    ctx.fillStyle = "#f8fafc";

    ctx.fillRect(
        road.start,
        roadY,
        road.end - road.start,
        6
    );

    ctx.fillRect(
        road.start,
        roadY + roadHeight - 6,
        road.end - road.start,
        6
    );

    // Yellow road center markings
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 4;
    ctx.setLineDash([25, 18]);

    ctx.beginPath();
    ctx.moveTo(road.start + 10, roadY + 42);
    ctx.lineTo(road.end - 10, roadY + 42);
    ctx.stroke();

    ctx.setLineDash([]);
}

// =====================================
// BRIDGE PLATFORMS
// =====================================

function drawPlatforms(roads) {
    const platformWidth = 32;

    roads.forEach((road, index) => {

        // Platform at the end of each road
        if (index < roads.length - 1) {
            drawPlatform(
                road.end - platformWidth,
                road.end
            );
        }

        // Platform at the beginning of the next road
        if (index > 0) {
            drawPlatform(
                road.start,
                road.start + platformWidth
            );
        }
    });
}

function drawPlatform(start, end) {
    const y = 302;
    const width = end - start;

    // Metal platform
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(start, y, width, 105);

    // Platform outline
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 3;
    ctx.strokeRect(start, y, width, 105);

    // Metal stripes
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2;

    for (let x = start + 8; x < end; x += 10) {
        ctx.beginPath();
        ctx.moveTo(x, y + 5);
        ctx.lineTo(x, y + 100);
        ctx.stroke();
    }
}

// =====================================
// START AND FINISH POINTS
// =====================================

function drawStartLine() {
    const x = 80;
    const y = 310;

    // Starting line
    drawCheckeredLine(x, y, 48, 85);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 17px Arial";
    ctx.textAlign = "center";
    ctx.fillText("START", 105, 285);
}

function drawFinishLine() {
    const x = 845;
    const y = 310;

    // Finishing line
    drawCheckeredLine(x, y, 45, 85);

    // Finish flag
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(875, 205, 5, 105);

    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.moveTo(880, 208);
    ctx.lineTo(925, 220);
    ctx.lineTo(880, 235);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 17px Arial";
    ctx.textAlign = "center";
    ctx.fillText("FINISH", 870, 285);
}

function drawCheckeredLine(x, y, width, height) {
    const square = 12;

    for (let row = 0; row < Math.ceil(height / square); row++) {
        for (let col = 0; col < Math.ceil(width / square); col++) {

            ctx.fillStyle =
                (row + col) % 2 === 0 ? "#ffffff" : "#111827";

            ctx.fillRect(
                x + col * square,
                y + row * square,
                square,
                square
            );
        }
    }
}

// =====================================
// LEVEL INFORMATION
// =====================================

function drawLevelInformation() {
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 22px Arial";
    ctx.textAlign = "left";

    ctx.fillText(
        levels[currentLevel].name,
        25,
        35
    );
}

// =====================================
// COMPLETE GAME ENVIRONMENT
// =====================================

function drawEnvironment() {

    const level = levels[currentLevel];

    ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    drawSky();
    drawWater();
    drawLandscape();

    // Draw road sections
    level.roads.forEach(road => {
        drawRoad(road);
    });

    // Draw platforms at both sides of each gap
    drawPlatforms(level.roads);

    // Start and finish
    drawStartLine();
    drawFinishLine();

    // Level title
    drawLevelInformation();
}

// =====================================
// LEVEL SELECTION
// =====================================

function selectLevel() {
    currentLevel = Number(levelSelect.value);

    drawEnvironment();

    console.log("Selected:", levels[currentLevel].name);
}

// =====================================
// START GAME
// =====================================

function startGame() {

    if (gameStarted) return;

    gameStarted = true;

    gameOverlay.style.display = "none";

    currentLevel = Number(levelSelect.value);

    drawEnvironment();

    console.log("Bridge Racer initialized!");
    console.log("Phase 2 environment loaded.");
    console.log("Current level:", levels[currentLevel].name);
}

// =====================================
// EVENT LISTENERS
// =====================================

startButton.addEventListener("click", startGame);

levelSelect.addEventListener("change", selectLevel);

// =====================================
// GAME INITIALIZATION
// =====================================

function initializeGame() {

    initializeCanvas();

    console.log("G0069: Bridge Racer");
    console.log("Canvas initialized successfully.");
    console.log("Phase 2 environment ready.");
}

// Start project
initializeGame();
