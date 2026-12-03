
// ==========================================
// G0069 - BRIDGE RACER
// PHASE 1-10 : LEVEL SYSTEM
// File: level.js
// ==========================================

let currentLevel = 1;

let levelData = {
    1: {
        name: "Beginner Bridge",
        time: 120,
        finishDistance: 1800,
        roadSpeed: 2,
        gapPositions: [500, 1050],
        obstacles: [800],
        bridgeDuration: 5000
    },

    2: {
        name: "Advanced Bridge",
        time: 100,
        finishDistance: 2400,
        roadSpeed: 3,
        gapPositions: [450, 950, 1500, 1950],
        obstacles: [700, 1200, 1750],
        bridgeDuration: 3500
    }
};

let levelTimer = 0;
let levelDistance = 0;
let levelCompleted = false;
let levelStarted = false;

let levelStartTime = 0;

// Reset level
function resetLevel(level = 1) {

    currentLevel = level;

    const data = levelData[currentLevel];

    if (!data) {
        currentLevel = 1;
    }

    levelTimer = levelData[currentLevel].time;
    levelDistance = 0;

    levelCompleted = false;
    levelStarted = true;

    levelStartTime = Date.now();

}

// Update level
function updateLevel() {

    if (!levelStarted || levelCompleted) {
        return;
    }

    // Update level timer
    const elapsed = (Date.now() - levelStartTime) / 1000;

    levelTimer = Math.max(
        0,
        levelData[currentLevel].time - elapsed
    );

    // Update distance
    if (typeof player !== "undefined") {
        levelDistance = player.distance;
    }

    // Time over
    if (levelTimer <= 0) {

        levelStarted = false;

        if (typeof endGame === "function") {
            endGame(false, "TIME UP!");
        }

        return;
    }

    // Finish line
    if (
        levelDistance >=
        levelData[currentLevel].finishDistance
    ) {

        levelCompleted = true;
        levelStarted = false;

        if (typeof handleLevelCompletion === "function") {
            handleLevelCompletion();
        }
    }
}

// Draw level environment
function drawLevel() {

    if (typeof ctx === "undefined" ||
        typeof canvas === "undefined") {
        return;
    }

    const width = canvas.width;
    const height = canvas.height;

    const roadTop = 75;
    const roadBottom = height - 75;

    // Background
    const sky = ctx.createLinearGradient(
        0, 0, 0, height
    );

    sky.addColorStop(0, "#102b45");
    sky.addColorStop(1, "#07111f");

    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Road shoulders
    ctx.fillStyle = "#35404b";
    ctx.fillRect(
        0,
        roadTop - 15,
        width,
        roadBottom - roadTop + 30
    );

    // Road
    ctx.fillStyle = "#202a34";
    ctx.fillRect(
        0,
        roadTop,
        width,
        roadBottom - roadTop
    );

    // Road boundary lines
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 4;

    ctx.beginPath();
    ctx.moveTo(0, roadTop);
    ctx.lineTo(width, roadTop);

    ctx.moveTo(0, roadBottom);
    ctx.lineTo(width, roadBottom);

    ctx.stroke();

    // Road center markings
    ctx.strokeStyle = "#e6e6e6";
    ctx.lineWidth = 3;
    ctx.setLineDash([30, 25]);

    const offset =
        typeof player !== "undefined"
            ? (player.distance * 10) % 55
            : 0;

    ctx.beginPath();

    ctx.moveTo(-offset, height / 2);
    ctx.lineTo(width, height / 2);

    ctx.stroke();

    ctx.setLineDash([]);

    // Finish line
    drawFinishLine();
}

// Draw finish line
function drawFinishLine() {

    if (typeof ctx === "undefined") {
        return;
    }

    const finishX =
        typeof player !== "undefined"
            ? player.x +
              (levelData[currentLevel].finishDistance -
              player.distance) * 10
            : 900;

    if (finishX < 0 || finishX > canvas.width + 100) {
        return;
    }

    const top = 75;
    const bottom = canvas.height - 75;

    const squareSize = 22;

    for (
        let y = top;
        y < bottom;
        y += squareSize
    ) {

        for (
            let x = finishX;
            x < finishX + squareSize * 2;
            x += squareSize
        ) {

            const row = Math.floor(
                (y - top) / squareSize
            );

            const column = Math.floor(
                (x - finishX) / squareSize
            );

            ctx.fillStyle =
                (row + column) % 2 === 0
                    ? "#ffffff"
                    : "#111111";

            ctx.fillRect(
                x,
                y,
                squareSize,
                squareSize
            );
        }
    }
}

// Get level information
function getLevelInfo() {

    return {
        level: currentLevel,
        name: levelData[currentLevel].name,
        time: Math.ceil(levelTimer),
        distance: Math.floor(levelDistance),
        finishDistance:
            levelData[currentLevel].finishDistance
    };

}

// Stop level
function stopLevel() {

    levelStarted = false;

}

// Unlock next level
function unlockNextLevel() {

    if (currentLevel === 1) {
        return 2;
    }

    return null;

}
