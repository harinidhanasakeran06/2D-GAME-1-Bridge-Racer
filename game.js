
"use strict";

// =====================================
// G0069 - BRIDGE RACER
// PHASE 1: GAME INITIALIZATION
// =====================================

// Canvas initialization
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Game elements
const startButton = document.getElementById("startButton");
const gameOverlay = document.getElementById("gameOverlay");

// Game settings
const GAME_WIDTH = 960;
const GAME_HEIGHT = 540;

let gameStarted = false;

// =====================================
// CANVAS CONFIGURATION
// =====================================

function initializeCanvas() {

    canvas.width = GAME_WIDTH;
    canvas.height = GAME_HEIGHT;

    drawBackground();
}

// =====================================
// DRAW RACING BACKGROUND
// =====================================

function drawBackground() {

    // Sky
    const sky = ctx.createLinearGradient(
        0, 0, 0, GAME_HEIGHT
    );

    sky.addColorStop(0, "#87CEEB");
    sky.addColorStop(1, "#d9f0ff");

    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Grass
    ctx.fillStyle = "#27823b";
    ctx.fillRect(0, 300, GAME_WIDTH, 240);

    // Racing road
    ctx.fillStyle = "#444444";

    ctx.beginPath();
    ctx.moveTo(300, 540);
    ctx.lineTo(400, 180);
    ctx.lineTo(560, 180);
    ctx.lineTo(660, 540);
    ctx.closePath();

    ctx.fill();

    // Road border
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 5;

    ctx.beginPath();
    ctx.moveTo(300, 540);
    ctx.lineTo(400, 180);
    ctx.moveTo(660, 540);
    ctx.lineTo(560, 180);
    ctx.stroke();

    // Road center line
    ctx.strokeStyle = "#ffcc00";
    ctx.lineWidth = 4;
    ctx.setLineDash([25, 20]);

    ctx.beginPath();
    ctx.moveTo(480, 540);
    ctx.lineTo(480, 180);
    ctx.stroke();

    ctx.setLineDash([]);

    // Background decorations
    ctx.fillStyle = "#176329";

    ctx.beginPath();
    ctx.arc(100, 270, 55, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(850, 250, 65, 0, Math.PI * 2);
    ctx.fill();
}

// =====================================
// START GAME
// =====================================

function startGame() {

    if (gameStarted) return;

    gameStarted = true;

    gameOverlay.style.display = "none";

    console.log("Bridge Racer initialized!");
    console.log("Phase 1 completed successfully.");
}

// =====================================
// EVENT LISTENERS
// =====================================

startButton.addEventListener("click", startGame);

// =====================================
// GAME INITIALIZATION
// =====================================

function initializeGame() {

    initializeCanvas();

    console.log("G0069: Bridge Racer");
    console.log("Canvas initialized successfully.");
}

// Start the project
initializeGame();
