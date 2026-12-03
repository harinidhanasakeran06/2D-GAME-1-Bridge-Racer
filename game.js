
"use strict";

// =============================================
// G0069 - BRIDGE RACER
// PHASE 2 + PHASE 3 + PHASE 4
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
            timer: 0
        });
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

    const roadY = 310;
    const roadHeight = 85;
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
// PHASE 4 - BRIDGE ACTIVATION
// =============================================

function updateBridges(dt) {

    bridges.forEach(bridge => {

        const triggerStart = bridge.start - 65;
        const triggerEnd = bridge.start - 10;

        // Activate when the car reaches trigger zone
        if (
            !bridge.active &&
            car.x + car.width / 2 >= triggerStart &&
            car.x - car.width / 2 <= triggerEnd
        ) {

            bridge.active = true;
            bridge.progress = 0;
            bridge.timer = BRIDGE_DURATION;

            console.log("Bridge activated!");
        }

        if (!bridge.active) return;

        // Animate bridge extension
        if (bridge.progress < 1) {

            bridge.progress = Math.min(
                1,
                bridge.progress + BRIDGE_EXTENSION_SPEED * dt
            );
        }

        // Countdown
        if (bridge.timer > 0) {

            bridge.timer = Math.max(
                0,
                bridge.timer - dt
            );
        }

        // Detect car on bridge
        const carOnBridge =
            car.x + car.width / 2 > bridge.start &&
            car.x - car.width / 2 < bridge.end;

        // Expire after car leaves safely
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
// PHASE 4 - DRAW BRIDGES AND TRIGGER ZONES
// =============================================

function drawBridges() {

    bridges.forEach(bridge => {

        const gapWidth = bridge.end - bridge.start;

        // Trigger zone
        ctx.fillStyle = "rgba(250,204,21,0.30)";

        ctx.fillRect(
            bridge.start - 65,
            310,
            55,
            85
        );

        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 5]);

        ctx.strokeRect(
            bridge.start - 65,
            310,
            55,
            85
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

        // Bridge animation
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
            310,
            extendedWidth,
            85
        );

        // Bridge border
        ctx.strokeStyle = "#f8fafc";
        ctx.lineWidth = 3;

        ctx.strokeRect(
            bridge.start,
            310,
            extendedWidth,
            85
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

        // Countdown background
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

        // Countdown text
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 13px Arial";
        ctx.textAlign = "center";

        if (bridge.timer > 0) {

            ctx.fillText(
                `TIME: ${bridge.timer.toFixed(1)}s`,
                bridge.start + gapWidth / 2,
                271
            );

        } else {

            ctx.fillText(
                "CLEAR BRIDGE!",
                bridge.start + gapWidth / 2,
                271
            );
        }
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
// PLAYER CAR - PHASE 3
// =============================================

function drawWheel(x, y, rotation) {

    ctx.save();

    ctx.translate(x, y);
    ctx.rotate(rotation);

    ctx.fillStyle = "#111827";

    ctx.beginPath();

    ctx.roundRect(
        -7, -5, 14, 10, 3
    );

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

    ctx.restore();
}

// =============================================
// PHASE 3 - PLAYER MOVEMENT
// =============================================

function updatePlayer(deltaTime) {

    if (!gameStarted) return;

    const dt = Math.min(deltaTime, 0.05);

    // Accelerate
    if (keys.ArrowUp) {
        car.speed += car.acceleration * dt;
    }

    // Brake
    if (keys.ArrowDown) {
        car.speed -= car.braking * dt;
    }

    // Natural friction
    if (!keys.ArrowUp && !keys.ArrowDown) {
        car.speed -= car.friction * dt;
    }

    car.speed = Math.max(
        0,
        Math.min(car.speed, car.maxSpeed)
    );

    // Steering
    let movement = 0;

    if (keys.ArrowLeft) {
        movement -= car.steeringSpeed * dt;
    }

    if (keys.ArrowRight) {
        movement += car.steeringSpeed * dt;
    }

    const proposedX = car.x + movement;
    const halfWidth = car.width / 2;

    let blocked = false;

    // Bridge collision detection
    bridges.forEach(bridge => {

        const currentlyOnBridge =
            car.x + halfWidth > bridge.start &&
            car.x - halfWidth < bridge.end;

        const enteringGap =
            proposedX + halfWidth > bridge.start &&
            proposedX - halfWidth < bridge.end;

        if (
            enteringGap &&
            !currentlyOnBridge &&
            (
                !bridge.active ||
                bridge.progress < 1 ||
                bridge.timer <= 0
            )
        ) {

            blocked = true;

            if (movement > 0) {
                car.x = bridge.start - halfWidth;
            } else if (movement < 0) {
                car.x = bridge.end + halfWidth;
            }
        }
    });

    if (!blocked) {
        car.x = proposedX;
    }

    // Keep car within playable area
    car.x = Math.max(
        PLAY_AREA.left + halfWidth,
        Math.min(
            PLAY_AREA.right - halfWidth,
            car.x
        )
    );

    // Wheel animation
    car.wheelRotation +=
        (car.speed / 220) * 12 * dt;
}

// =============================================
// SPEEDOMETER
// =============================================

function drawSpeedometer() {

    ctx.save();

    ctx.fillStyle = "rgba(15,23,42,0.82)";

    ctx.beginPath();

    ctx.roundRect(
        735, 18, 200, 58, 10
    );

    ctx.fill();

    ctx.fillStyle = "white";
    ctx.font = "bold 15px Arial";
    ctx.textAlign = "left";

    ctx.fillText("SPEED", 750, 41);

    ctx.fillStyle = "#facc15";
    ctx.font = "bold 24px Arial";

    ctx.fillText(
        `${Math.round(car.speed)} km/h`,
        750,
        65
    );

    ctx.restore();
}

function drawControlHelp() {

    ctx.save();

    ctx.fillStyle = "rgba(15,23,42,0.78)";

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
// LEVEL INFORMATION
// =============================================

function drawLevelInformation() {

    ctx.fillStyle = "white";
    ctx.font = "bold 22px Arial";
    ctx.textAlign = "left";

    ctx.fillText(
        levels[currentLevel].name,
        25,
        35
    );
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

    // Draw temporary bridges and trigger zones
    drawBridges();

    drawStartLine();
    drawFinishLine();
    drawLevelInformation();
}

// =============================================
// RESET PLAYER
// =============================================

function resetPlayer() {

    car.x = 125;
    car.y = 352;
    car.speed = 0;
    car.wheelRotation = 0;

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
    initializeBridges();

    drawEnvironment();
    drawPlayerCar();
    drawSpeedometer();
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
    initializeBridges();

    gameOverlay.style.display = "none";

    console.log("Bridge Racer initialized!");
    console.log("Phase 2 environment loaded.");
    console.log("Phase 3 player controls enabled.");
    console.log("Phase 4 bridge mechanic enabled.");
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
// PHASE 4 - MAIN GAME LOOP
// =============================================

function gameLoop(timestamp) {

    const deltaTime = lastFrameTime
        ? (timestamp - lastFrameTime) / 1000
        : 0;

    lastFrameTime = timestamp;

    const dt = Math.min(deltaTime, 0.05);

    updateBridges(dt);
    updatePlayer(dt);

    drawEnvironment();
    drawPlayerCar();
    drawSpeedometer();
    drawControlHelp();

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

    drawEnvironment();
    drawPlayerCar();
    drawSpeedometer();
    drawControlHelp();

    console.log("G0069: Bridge Racer");
    console.log("Phase 2 environment ready.");
    console.log("Phase 3 player car ready.");
    console.log("Phase 4 bridge mechanic ready.");

    requestAnimationFrame(gameLoop);
}

initializeGame();
