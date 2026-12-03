
"use strict";

// =============================================
// G0069 - BRIDGE RACER
// PHASE 1 + 2 + 3 + 4 + 5 + 6
// COMPLETE GAME CODE
// =============================================

// =============================================
// CANVAS AND HTML ELEMENTS
// =============================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startButton = document.getElementById("startButton");
const gameOverlay = document.getElementById("gameOverlay");
const levelSelect = document.getElementById("levelSelect");

const GAME_WIDTH = 960;
const GAME_HEIGHT = 540;

canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;

let gameStarted = false;
let currentLevel = 1;
let lastFrameTime = 0;

const keys = {};

const PLAY_AREA = {
    left: 60,
    right: 900
};

// =============================================
// PHASE 6 - SCORE AND TIMER VARIABLES
// =============================================

let score = 0;

const LEVEL_TIME = 90;
let remainingTime = LEVEL_TIME;

let gameWon = false;
let gameOver = false;

let finishProgress = 0;

const BRIDGE_REWARD = 100;

// =============================================
// PLAYER CAR - PHASE 3
// =============================================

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

// =============================================
// LEVEL CONFIGURATION - PHASE 2
// =============================================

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

// =============================================
// PHASE 4 - BRIDGE CONFIGURATION
// =============================================

const BRIDGE_DURATION = 9;
const BRIDGE_EXTENSION_SPEED = 1.5;

let bridges = [];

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

// =============================================
// PHASE 5 - COLLISION AND PHYSICS VARIABLES
// =============================================

let isFalling = false;
let fallTime = 0;
let fallRotation = 0;

let collisionFlash = 0;

let gameMessage = "";
let messageTimer = 0;

const ROAD_TOP = 310;
const ROAD_BOTTOM = 395;

const FALL_DURATION = 1.2;

// =============================================
// PHASE 5 - RECTANGLE COLLISION DETECTION
// =============================================

function getCarRectangle(x = car.x, y = car.y) {

    return {
        left: x - car.width / 2,
        right: x + car.width / 2,
        top: y - car.height / 2,
        bottom: y + car.height / 2
    };
}

function checkRectangleCollision(rect1, rect2) {

    return (
        rect1.left < rect2.right &&
        rect1.right > rect2.left &&
        rect1.top < rect2.bottom &&
        rect1.bottom > rect2.top
    );
}

// =============================================
// GAME MESSAGE
// =============================================

function showGameMessage(message, duration = 1.5) {

    gameMessage = message;
    messageTimer = duration;
}

// =============================================
// PHASE 6 - RESET SCORE AND TIMER
// =============================================

function resetGameStats() {

    score = 0;

    remainingTime = LEVEL_TIME;

    gameWon = false;
    gameOver = false;

    finishProgress = 0;
}

// =============================================
// PHASE 6 - UPDATE TIMER
// =============================================

function updateGameTimer(dt) {

    if (!gameStarted || gameWon || gameOver) {
        return;
    }

    remainingTime -= dt;

    remainingTime = Math.max(0, remainingTime);

    if (remainingTime <= 0) {

        gameOver = true;

        car.speed = 0;

        showGameMessage("TIME UP! GAME OVER", 5);
    }
}

// =============================================
// PHASE 6 - UPDATE FINISH PROGRESS
// =============================================

function updateFinishProgress() {

    const startPosition = 125;
    const finishPosition = 875;

    finishProgress =
        ((car.x - startPosition) /
        (finishPosition - startPosition)) * 100;

    finishProgress = Math.max(
        0,
        Math.min(100, finishProgress)
    );
}

// =============================================
// PHASE 6 - CHECK FINISH LINE
// =============================================

function checkFinishLine() {

    if (gameWon || gameOver || isFalling) {
        return;
    }

    const carRect = getCarRectangle();

    if (carRect.right >= 845) {

        gameWon = true;

        car.speed = 0;

        score += 500;

        finishProgress = 100;

        showGameMessage(
            "LEVEL COMPLETED! +500 POINTS",
            5
        );

        console.log("Level completed!");
    }
}

// =============================================
// BACKGROUND - PHASE 2
// =============================================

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

// =============================================
// WATER
// =============================================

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
        ctx.quadraticCurveTo(x + 20, y - 10, x + 45, y);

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

// =============================================
// LANDSCAPE
// =============================================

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

// =============================================
// ROAD
// =============================================

function drawRoad(road) {

    const roadY = ROAD_TOP;
    const roadHeight = ROAD_BOTTOM - ROAD_TOP;
    const width = road.end - road.start;

    ctx.fillStyle = "#1f2937";

    ctx.fillRect(
        road.start,
        roadY + 8,
        width,
        roadHeight
    );

    ctx.fillStyle = "#444444";

    ctx.fillRect(
        road.start,
        roadY,
        width,
        roadHeight
    );

    ctx.fillStyle = "#f8fafc";

    ctx.fillRect(
        road.start,
        roadY,
        width,
        6
    );

    ctx.fillRect(
        road.start,
        roadY + roadHeight - 6,
        width,
        6
    );

    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 4;
    ctx.setLineDash([25, 18]);

    ctx.beginPath();

    ctx.moveTo(
        road.start + 10,
        roadY + 42
    );

    ctx.lineTo(
        road.end - 10,
        roadY + 42
    );

    ctx.stroke();
    ctx.setLineDash([]);
}

// =============================================
// BRIDGE PLATFORMS
// =============================================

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

// =============================================
// PHASE 4 + 5 + 6 - BRIDGE ACTIVATION
// =============================================

function updateBridges(dt) {

    if (isFalling || gameOver || gameWon) return;

    bridges.forEach(bridge => {

        const triggerZone = {
            left: bridge.start - 65,
            right: bridge.start - 10,
            top: ROAD_TOP,
            bottom: ROAD_BOTTOM
        };

        const carRect = getCarRectangle();

        // Bridge trigger detection

        if (
            !bridge.active &&
            !bridge.crossed &&
            checkRectangleCollision(carRect, triggerZone)
        ) {

            bridge.active = true;
            bridge.progress = 0;
            bridge.timer = BRIDGE_DURATION;

            showGameMessage("BRIDGE ACTIVATED!");

            console.log("Bridge activated!");
        }

        if (!bridge.active) return;

        // Bridge extension animation

        if (bridge.progress < 1) {

            bridge.progress = Math.min(
                1,
                bridge.progress + BRIDGE_EXTENSION_SPEED * dt
            );
        }

        // Bridge countdown

        if (bridge.timer > 0) {

            bridge.timer = Math.max(
                0,
                bridge.timer - dt
            );
        }

        // Check whether car is on bridge

        const carOnBridge = isCarOnBridge(bridge);

        // =====================================
        // PHASE 6 - AWARD CROSSING POINTS
        // =====================================

        if (
            !bridge.crossed &&
            bridge.progress >= 1 &&
            carRect.left > bridge.end
        ) {

            bridge.crossed = true;

            score += BRIDGE_REWARD;

            showGameMessage(
                "BRIDGE CROSSED! +100 POINTS"
            );

            console.log(
                "Bridge crossed! Score:",
                score
            );
        }

        // Close bridge after timer expires

        if (
            bridge.timer <= 0 &&
            !carOnBridge
        ) {

            bridge.active = false;
            bridge.progress = 0;

            console.log("Bridge expired!");
        }
    });
}

// =============================================
// DRAW BRIDGES AND TRIGGER ZONES
// =============================================

function drawBridges() {

    bridges.forEach(bridge => {

        const gapWidth = bridge.end - bridge.start;

        // Trigger zone

        ctx.fillStyle = "rgba(250,204,21,0.30)";

        ctx.fillRect(
            bridge.start - 65,
            ROAD_TOP,
            55,
            ROAD_BOTTOM - ROAD_TOP
        );

        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 5]);

        ctx.strokeRect(
            bridge.start - 65,
            ROAD_TOP,
            55,
            ROAD_BOTTOM - ROAD_TOP
        );

        ctx.setLineDash([]);

        ctx.fillStyle = "#713f12";
        ctx.font = "bold 11px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            "TRIGGER",
            bridge.start - 37,
            300
        );

        // Inactive gap

        if (!bridge.active) {

            ctx.fillStyle = "#64748b";

            ctx.fillRect(
                bridge.start,
                345,
                gapWidth,
                10
            );

            ctx.fillStyle = "white";
            ctx.font = "bold 12px Arial";

            ctx.fillText(
                "GAP",
                bridge.start + gapWidth / 2,
                365
            );

            return;
        }

        // Bridge extension

        const extendedWidth =
            gapWidth * bridge.progress;

        // Bridge shadow

        ctx.fillStyle = "rgba(0,0,0,0.3)";

        ctx.fillRect(
            bridge.start,
            397,
            extendedWidth,
            8
        );

        // Bridge body

        const gradient = ctx.createLinearGradient(
            0, 310, 0, 395
        );

        gradient.addColorStop(0, "#cbd5e1");
        gradient.addColorStop(1, "#64748b");

        ctx.fillStyle = gradient;

        ctx.fillRect(
            bridge.start,
            ROAD_TOP,
            extendedWidth,
            ROAD_BOTTOM - ROAD_TOP
        );

        // Bridge border

        ctx.strokeStyle = "#f8fafc";
        ctx.lineWidth = 3;

        ctx.strokeRect(
            bridge.start,
            ROAD_TOP,
            extendedWidth,
            ROAD_BOTTOM - ROAD_TOP
        );

        // Bridge metal lines

        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 2;

        for (
            let x = bridge.start + 12;
            x < bridge.start + extendedWidth;
            x += 15
        ) {

            ctx.beginPath();

            ctx.moveTo(x, 312);
            ctx.lineTo(x, 393);

            ctx.stroke();
        }

        // Bridge countdown

        ctx.fillStyle = "rgba(15,23,42,0.9)";

        ctx.beginPath();

        ctx.roundRect(
            bridge.start + gapWidth / 2 - 48,
            245,
            96,
            42,
            8
        );

        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 13px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            `TIME: ${bridge.timer.toFixed(1)}s`,
            bridge.start + gapWidth / 2,
            271
        );
    });
}

// =============================================
// START AND FINISH
// =============================================

function drawCheckeredLine(x, y, width, height) {

    const square = 12;

    for (
        let row = 0;
        row < Math.ceil(height / square);
        row++
    ) {

        for (
            let col = 0;
            col < Math.ceil(width / square);
            col++
        ) {

            ctx.fillStyle = (row + col) % 2 === 0
                ? "#ffffff"
                : "#111827";

            ctx.fillRect(
                x + col * square,
                y + row * square,
                square,
                square
            );
        }
    }
}

function drawStartLine() {

    drawCheckeredLine(80, 310, 48, 85);

    ctx.fillStyle = "white";
    ctx.font = "bold 17px Arial";
    ctx.textAlign = "center";

    ctx.fillText("START", 105, 285);
}

function drawFinishLine() {

    drawCheckeredLine(845, 310, 45, 85);

    ctx.fillStyle = "white";
    ctx.fillRect(875, 205, 5, 105);

    ctx.fillStyle = "#ef4444";

    ctx.beginPath();

    ctx.moveTo(880, 208);
    ctx.lineTo(925, 220);
    ctx.lineTo(880, 235);

    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "white";
    ctx.font = "bold 17px Arial";

    ctx.fillText("FINISH", 870, 285);
}

// =============================================
// PLAYER CAR DRAWING
// =============================================

function drawWheel(x, y, rotation) {

    ctx.save();

    ctx.translate(x, y);
    ctx.rotate(rotation);

    ctx.fillStyle = "#111827";

    ctx.beginPath();

    ctx.roundRect(-7, -5, 14, 10, 3);

    ctx.fill();

    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;

    ctx.beginPath();

    ctx.moveTo(-4, 0);
    ctx.lineTo(4, 0);

    ctx.moveTo(0, -3);
    ctx.lineTo(0, 3);

    ctx.stroke();

    ctx.restore();
}

function drawPlayerCar() {

    const x = car.x;
    const y = car.y;

    ctx.save();

    // Falling rotation

    if (isFalling) {

        ctx.translate(x, y);
        ctx.rotate(fallRotation);
        ctx.translate(-x, -y);

        ctx.globalAlpha = Math.max(
            0.15,
            1 - fallTime / FALL_DURATION
        );
    }

    // Car shadow

    ctx.fillStyle = "rgba(0,0,0,0.3)";

    ctx.beginPath();

    ctx.ellipse(
        x,
        y + 16,
        32,
        8,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Wheels

    drawWheel(x - 18, y - 11, car.wheelRotation);
    drawWheel(x + 18, y - 11, car.wheelRotation);
    drawWheel(x - 18, y + 11, car.wheelRotation);
    drawWheel(x + 18, y + 11, car.wheelRotation);

    // Main body

    ctx.fillStyle = "#dc2626";

    ctx.beginPath();

    ctx.roundRect(
        x - 29,
        y - 13,
        58,
        26,
        7
    );

    ctx.fill();

    // Front section

    ctx.fillStyle = "#ef4444";

    ctx.beginPath();

    ctx.roundRect(
        x + 10,
        y - 11,
        17,
        22,
        5
    );

    ctx.fill();

    // Windshield

    ctx.fillStyle = "#bae6fd";

    ctx.beginPath();

    ctx.roundRect(
        x - 8,
        y - 10,
        19,
        20,
        4
    );

    ctx.fill();

    // Headlights

    ctx.fillStyle = "#fef08a";

    ctx.fillRect(x + 25, y - 9, 4, 6);
    ctx.fillRect(x + 25, y + 3, 4, 6);

    // Rear lights

    ctx.fillStyle = "#7f1d1d";

    ctx.fillRect(x - 29, y - 9, 4, 6);
    ctx.fillRect(x - 29, y + 3, 4, 6);

    // Collision outline

    if (collisionFlash > 0 && !isFalling) {

        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 4;

        ctx.strokeRect(
            x - 32,
            y - 18,
            64,
            36
        );
    }

    ctx.restore();
}

// =============================================
// PHASE 3 + 5 - PLAYER MOVEMENT
// =============================================

function updatePlayer(deltaTime) {

    if (!gameStarted || gameOver || gameWon) return;

    const dt = Math.min(deltaTime, 0.05);

    // =====================================
    // FALLING ANIMATION
    // =====================================

    if (isFalling) {

        fallTime += dt;

        car.y += 180 * dt;

        fallRotation += 2.5 * dt;

        car.speed = 0;

        if (fallTime >= FALL_DURATION) {

            console.log("Car fell into the gap!");

            resetPlayer();
            initializeBridges();

            showGameMessage("CAR RESET! TRY AGAIN");
        }

        return;
    }

    // =====================================
    // ACCELERATION
    // =====================================

    if (keys.ArrowUp) {

        car.speed += car.acceleration * dt;
    }

    // =====================================
    // BRAKING
    // =====================================

    if (keys.ArrowDown) {

        car.speed -= car.braking * dt;
    }

    // =====================================
    // NATURAL FRICTION
    // =====================================

    if (!keys.ArrowUp && !keys.ArrowDown) {

        car.speed -= car.friction * dt;
    }

    car.speed = Math.max(
        0,
        Math.min(car.speed, car.maxSpeed)
    );

    // =====================================
    // STEERING
    // =====================================

    let movement = 0;

    if (keys.ArrowLeft) {

        movement -= car.steeringSpeed * dt;
    }

    if (keys.ArrowRight) {

        movement += car.steeringSpeed * dt;
    }

    const proposedX = car.x + movement;

    const halfWidth = car.width / 2;
    const halfHeight = car.height / 2;

    // =====================================
    // ROAD BOUNDARY COLLISION
    // =====================================

    let boundaryCollision = false;

    const minimumX = PLAY_AREA.left + halfWidth;
    const maximumX = PLAY_AREA.right - halfWidth;

    if (
        proposedX < minimumX ||
        proposedX > maximumX
    ) {

        boundaryCollision = true;

        car.x = Math.max(
            minimumX,
            Math.min(maximumX, proposedX)
        );

    } else {

        car.x = proposedX;
    }

    // Vertical boundaries

    if (car.y - halfHeight < ROAD_TOP) {

        car.y = ROAD_TOP + halfHeight;
        boundaryCollision = true;
    }

    if (car.y + halfHeight > ROAD_BOTTOM) {

        car.y = ROAD_BOTTOM - halfHeight;
        boundaryCollision = true;
    }

    // =====================================
    // COLLISION FEEDBACK
    // =====================================

    if (boundaryCollision) {

        car.speed *= 0.5;

        collisionFlash = 0.35;

        showGameMessage("ROAD BOUNDARY HIT!", 0.7);

        console.log("Road boundary collision!");
    }

    // =====================================
    // GAP COLLISION DETECTION
    // =====================================

    const carRect = getCarRectangle();

    bridges.forEach(bridge => {

        if (isFalling) return;

        const gapRect = {
            left: bridge.start,
            right: bridge.end,
            top: ROAD_TOP,
            bottom: ROAD_BOTTOM
        };

        if (!checkRectangleCollision(carRect, gapRect)) {
            return;
        }

        const bridgeIsSafe =
            bridge.active &&
            bridge.progress >= 1 &&
            (bridge.timer > 0 || isCarOnBridge(bridge));

        if (!bridgeIsSafe) {

            isFalling = true;

            fallTime = 0;
            fallRotation = 0;

            car.speed = 0;

            showGameMessage(
                "WARNING! CAR FALLING!",
                1.2
            );

            console.log("Gap collision detected!");
        }
    });

    // =====================================
    // WHEEL ANIMATION
    // =====================================

    car.wheelRotation +=
        (car.speed / 220) * 12 * dt;

    // =====================================
    // COLLISION FEEDBACK TIMER
    // =====================================

    if (collisionFlash > 0) {

        collisionFlash = Math.max(
            0,
            collisionFlash - dt
        );
    }

    // =====================================
    // PHASE 6 - FINISH PROGRESS
    // =====================================

    updateFinishProgress();

    // =====================================
    // PHASE 6 - FINISH DETECTION
    // =====================================

    checkFinishLine();
}

// =============================================
// CHECK CAR ON BRIDGE
// =============================================

function isCarOnBridge(bridge) {

    const extendedWidth =
        (bridge.end - bridge.start) * bridge.progress;

    const bridgeRect = {
        left: bridge.start,
        right: bridge.start + extendedWidth,
        top: ROAD_TOP,
        bottom: ROAD_BOTTOM
    };

    return checkRectangleCollision(
        getCarRectangle(),
        bridgeRect
    );
}

// =============================================
// PHASE 6 - COMPLETE HUD SYSTEM
// =============================================

// HUD PANEL

function drawHUDPanel(x, y, width, height) {

    ctx.fillStyle = "rgba(15,23,42,0.92)";

    ctx.beginPath();

    ctx.roundRect(
        x,
        y,
        width,
        height,
        10
    );

    ctx.fill();

    ctx.strokeStyle = "rgba(255,255,255,0.2)";
    ctx.lineWidth = 1;

    ctx.stroke();
}

// =============================================
// SCORE HUD
// =============================================

function drawScoreHUD() {

    drawHUDPanel(18, 18, 145, 62);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 13px Arial";
    ctx.textAlign = "left";

    ctx.fillText("SCORE", 32, 40);

    ctx.fillStyle = "#facc15";
    ctx.font = "bold 23px Arial";

    ctx.fillText(
        score.toString(),
        32,
        67
    );
}

// =============================================
// LEVEL HUD
// =============================================

function drawLevelHUD() {

    drawHUDPanel(175, 18, 150, 62);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 13px Arial";
    ctx.textAlign = "left";

    ctx.fillText("CURRENT LEVEL", 189, 40);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 22px Arial";

    ctx.fillText(
        `LEVEL ${currentLevel}`,
        189,
        67
    );
}

// =============================================
// TIMER HUD
// =============================================

function drawTimerHUD() {

    drawHUDPanel(337, 18, 165, 62);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 13px Arial";
    ctx.textAlign = "left";

    ctx.fillText("TIME LEFT", 351, 40);

    const minutes = Math.floor(remainingTime / 60);

    const seconds = Math.floor(remainingTime % 60);

    const formattedTime =
        `${String(minutes).padStart(2, "0")}:` +
        `${String(seconds).padStart(2, "0")}`;

    ctx.fillStyle = remainingTime <= 15
        ? "#ef4444"
        : "#4ade80";

    ctx.font = "bold 23px Arial";

    ctx.fillText(
        formattedTime,
        351,
        67
    );
}

// =============================================
// SPEEDOMETER HUD
// =============================================

function drawSpeedometer() {

    drawHUDPanel(735, 18, 200, 62);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 13px Arial";
    ctx.textAlign = "left";

    ctx.fillText("SPEED", 750, 40);

    ctx.fillStyle = "#facc15";
    ctx.font = "bold 23px Arial";

    ctx.fillText(
        `${Math.round(car.speed)} km/h`,
        750,
        67
    );
}

// =============================================
// BRIDGE COUNTDOWN HUD
// =============================================

function drawBridgeHUD() {

    drawHUDPanel(515, 18, 205, 62);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 13px Arial";
    ctx.textAlign = "left";

    ctx.fillText("BRIDGE STATUS", 529, 40);

    const activeBridge = bridges.find(
        bridge => bridge.active
    );

    ctx.font = "bold 17px Arial";

    if (activeBridge) {

        ctx.fillStyle = "#4ade80";

        ctx.fillText(
            `${activeBridge.timer.toFixed(1)}s LEFT`,
            529,
            67
        );

    } else {

        const nextBridge = bridges.find(
            bridge => !bridge.crossed
        );

        if (nextBridge) {

            ctx.fillStyle = "#facc15";

            ctx.fillText(
                "WAITING",
                529,
                67
            );

        } else {

            ctx.fillStyle = "#4ade80";

            ctx.fillText(
                "ALL CROSSED",
                529,
                67
            );
        }
    }
}

// =============================================
// PHASE 6 - FINISH PROGRESS HUD
// =============================================

function drawProgressHUD() {

    const x = 490;
    const y = 460;
    const width = 445;
    const height = 60;

    drawHUDPanel(x, y, width, height);

    ctx.fillStyle = "white";
    ctx.font = "bold 13px Arial";
    ctx.textAlign = "left";

    ctx.fillText(
        "FINISH LINE PROGRESS",
        x + 15,
        y + 20
    );

    // Progress background

    ctx.fillStyle = "#334155";

    ctx.beginPath();

    ctx.roundRect(
        x + 15,
        y + 29,
        width - 30,
        13,
        7
    );

    ctx.fill();

    // Progress fill

    const progressWidth =
        (width - 30) * (finishProgress / 100);

    ctx.fillStyle = "#22c55e";

    if (progressWidth > 0) {

        ctx.beginPath();

        ctx.roundRect(
            x + 15,
            y + 29,
            progressWidth,
            13,
            7
        );

        ctx.fill();
    }

    ctx.fillStyle = "#facc15";
    ctx.font = "bold 12px Arial";
    ctx.textAlign = "right";

    ctx.fillText(
        `${Math.round(finishProgress)}%`,
        x + width - 15,
        y + 20
    );
}

// =============================================
// DRAW COMPLETE HUD
// =============================================

function drawHUD() {

    drawScoreHUD();

    drawLevelHUD();

    drawTimerHUD();

    drawBridgeHUD();

    drawSpeedometer();

    drawProgressHUD();
}

// =============================================
// CONTROL HELP
// =============================================

function drawControlHelp() {

    ctx.save();

    ctx.fillStyle = "rgba(15,23,42,0.85)";

    ctx.beginPath();

    ctx.roundRect(
        18, 445, 385, 72, 8
    );

    ctx.fill();

    ctx.fillStyle = "white";
    ctx.font = "13px Arial";
    ctx.textAlign = "left";

    ctx.fillText(
        "↑ Accelerate     ↓ Brake",
        32,
        472
    );

    ctx.fillText(
        "← Move Left     → Move Right",
        32,
        496
    );

    ctx.restore();
}

// =============================================
// GAMEPLAY FEEDBACK
// =============================================

function drawGameMessage() {

    if (!gameMessage || messageTimer <= 0) return;

    ctx.save();

    ctx.fillStyle = "rgba(15,23,42,0.92)";

    ctx.beginPath();

    ctx.roundRect(
        310,
        105,
        340,
        55,
        10
    );

    ctx.fill();

    ctx.fillStyle = isFalling || gameOver
        ? "#ef4444"
        : gameWon
            ? "#4ade80"
            : "#facc15";

    ctx.font = "bold 17px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        gameMessage,
        480,
        138
    );

    ctx.restore();
}

// =============================================
// LEVEL INFORMATION
// =============================================

function drawLevelInformation() {

    ctx.fillStyle = "white";
    ctx.font = "bold 22px Arial";
    ctx.textAlign = "left";

    ctx.fillText(
        levels[currentLevel].name,
        25,
        110
    );
}

// =============================================
// PHASE 6 - GAME OVER / WIN SCREEN
// =============================================

function drawGameResult() {

    if (!gameOver && !gameWon) return;

    ctx.save();

    ctx.fillStyle = "rgba(0,0,0,0.72)";

    ctx.fillRect(
        0,
        0,
        GAME_WIDTH,
        GAME_HEIGHT
    );

    ctx.fillStyle = "#0f172a";

    ctx.beginPath();

    ctx.roundRect(
        280,
        155,
        400,
        230,
        18
    );

    ctx.fill();

    ctx.strokeStyle = gameWon
        ? "#4ade80"
        : "#ef4444";

    ctx.lineWidth = 3;

    ctx.stroke();

    ctx.textAlign = "center";

    ctx.fillStyle = gameWon
        ? "#4ade80"
        : "#ef4444";

    ctx.font = "bold 34px Arial";

    ctx.fillText(
        gameWon ? "LEVEL COMPLETED!" : "GAME OVER!",
        480,
        215
    );

    ctx.fillStyle = "white";
    ctx.font = "bold 21px Arial";

    ctx.fillText(
        `FINAL SCORE: ${score}`,
        480,
        270
    );

    ctx.font = "16px Arial";

    ctx.fillText(
        gameWon
            ? "Congratulations! You reached the finish line."
            : "Time is up! Try again.",
        480,
        315
    );

    ctx.fillStyle = "#facc15";
    ctx.font = "bold 15px Arial";

    ctx.fillText(
        "Refresh the page to play again.",
        480,
        350
    );

    ctx.restore();
}

// =============================================
// DRAW COMPLETE ENVIRONMENT
// =============================================

function drawEnvironment() {

    ctx.clearRect(
        0,
        0,
        GAME_WIDTH,
        GAME_HEIGHT
    );

    const level = levels[currentLevel];

    drawSky();

    drawWater();

    drawLandscape();

    level.roads.forEach(drawRoad);

    drawPlatforms(level.roads);

    drawBridges();

    drawStartLine();

    drawFinishLine();

    drawLevelInformation();
}

// =============================================
// RESET PLAYER - PHASE 5
// =============================================

function resetPlayer() {

    car.x = 125;
    car.y = 352;

    car.speed = 0;
    car.wheelRotation = 0;

    isFalling = false;

    fallTime = 0;
    fallRotation = 0;

    collisionFlash = 0;

    gameMessage = "";
    messageTimer = 0;

    finishProgress = 0;

    Object.keys(keys).forEach(key => {
        keys[key] = false;
    });
}

// =============================================
// LEVEL SELECTION
// =============================================

function selectLevel() {

    currentLevel = Number(levelSelect.value);

    resetPlayer();

    resetGameStats();

    initializeBridges();

    drawEnvironment();

    drawPlayerCar();

    drawHUD();

    drawControlHelp();

    console.log(
        "Selected:",
        levels[currentLevel].name
    );
}

// =============================================
// START GAME
// =============================================

function startGame() {

    if (gameStarted) return;

    gameStarted = true;

    currentLevel = Number(levelSelect.value);

    resetPlayer();

    resetGameStats();

    initializeBridges();

    gameOverlay.style.display = "none";

    console.log("Bridge Racer initialized!");

    console.log("Phase 2 environment loaded.");

    console.log("Phase 3 player controls enabled.");

    console.log("Phase 4 bridge mechanic enabled.");

    console.log("Phase 5 collision and physics enabled.");

    console.log("Phase 6 score and timer HUD enabled.");
}

// =============================================
// KEYBOARD CONTROLS
// =============================================

const allowedKeys = [
    "ArrowUp",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight"
];

window.addEventListener("keydown", function(event) {

    if (allowedKeys.includes(event.key)) {

        event.preventDefault();

        keys[event.key] = true;
    }
});

window.addEventListener("keyup", function(event) {

    if (allowedKeys.includes(event.key)) {

        event.preventDefault();

        keys[event.key] = false;
    }
});

// Stop movement when window loses focus

window.addEventListener("blur", function() {

    allowedKeys.forEach(key => {
        keys[key] = false;
    });
});

// =============================================
// PHASE 6 - MAIN GAME LOOP
// =============================================

function gameLoop(timestamp) {

    const deltaTime = lastFrameTime
        ? (timestamp - lastFrameTime) / 1000
        : 0;

    lastFrameTime = timestamp;

    const dt = Math.min(deltaTime, 0.05);

    // Update timer

    updateGameTimer(dt);

    // Update bridge system

    updateBridges(dt);

    // Update player physics

    updatePlayer(dt);

    // Update gameplay messages

    if (messageTimer > 0) {

        messageTimer = Math.max(
            0,
            messageTimer - dt
        );

        if (messageTimer === 0) {
            gameMessage = "";
        }
    }

    // Draw game environment

    drawEnvironment();

    // Draw player

    drawPlayerCar();

    // Draw complete Phase 6 HUD

    drawHUD();

    // Draw controls

    drawControlHelp();

    // Draw messages

    drawGameMessage();

    // Draw game result screen

    drawGameResult();

    requestAnimationFrame(gameLoop);
}

// =============================================
// EVENT LISTENERS
// =============================================

startButton.addEventListener(
    "click",
    startGame
);

levelSelect.addEventListener(
    "change",
    selectLevel
);

// =============================================
// INITIALIZE GAME
// =============================================

function initializeGame() {

    initializeBridges();

    resetGameStats();

    drawEnvironment();

    drawPlayerCar();

    drawHUD();

    drawControlHelp();

    console.log("G0069: Bridge Racer");

    console.log("Phase 2 environment ready.");

    console.log("Phase 3 player car ready.");

    console.log("Phase 4 bridge mechanic ready.");

    console.log("Phase 5 collision and physics ready.");

    console.log("Phase 6 HUD ready.");

    requestAnimationFrame(gameLoop);
}

initializeGame();
