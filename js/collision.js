
// ==========================================
// G0069 - BRIDGE RACER
// PHASE 1-10 : COLLISION SYSTEM
// File: collision.js
// ==========================================

let collisionDetected = false;
let fallingAnimation = 0;
let collisionMessage = "";

let obstacles = [];

// Create obstacles for current level
function createObstacles() {

    obstacles = [];

    const data = levelData[currentLevel];

    if (!data) return;

    data.obstacles.forEach((position, index) => {

        obstacles.push({
            id: index + 1,
            x: position,
            width: 35,
            height: 35,
            y: 140 + (index % 2) * 150,
            hit: false
        });

    });

}

// Check whether player is inside road boundaries
function checkRoadBoundaries() {

    if (!player) return false;

    const roadTop = 75;
    const roadBottom = canvas.height - 75;

    if (
        player.y < roadTop ||
        player.y + player.height > roadBottom
    ) {

        triggerCollision("ROAD BOUNDARY!");

        return true;

    }

    return false;

}

// Check gap collision
function checkGapCollision() {

    if (!player || player.falling) return false;

    for (const bridge of bridges) {

        const gapStart = bridge.x / 10;

        const gapEnd =
            (bridge.x + bridge.width) / 10;

        const playerStart = player.distance;

        const playerEnd =
            player.distance +
            player.width / 100;

        const insideGap =
            playerEnd >= gapStart &&
            playerStart <= gapEnd;

        if (insideGap) {

            if (!bridge.active || bridge.animation < 1) {

                triggerCollision("YOU FELL INTO THE GAP!");

                return true;

            }

        }

    }

    return false;

}

// Create and check obstacle collisions
function checkObstacleCollision() {

    if (!player || player.falling) return false;

    for (const obstacle of obstacles) {

        const obstacleDistance = obstacle.x / 10;

        const playerDistance = player.distance;

        const distanceDifference = Math.abs(
            obstacleDistance - playerDistance
        );

        const verticalCollision =
            player.y < obstacle.y + obstacle.height &&
            player.y + player.height > obstacle.y;

        if (
            distanceDifference < 0.7 &&
            verticalCollision &&
            !obstacle.hit
        ) {

            obstacle.hit = true;

            triggerCollision("OBSTACLE COLLISION!");

            return true;

        }

    }

    return false;

}

// Trigger collision and falling
function triggerCollision(message) {

    if (collisionDetected) return;

    collisionDetected = true;
    collisionMessage = message;

    player.crashed = true;
    player.falling = true;

    player.speed = 0;

    fallingAnimation = 0;

}

// Update falling animation
function updateFallingAnimation(deltaTime = 16) {

    if (!player || !player.falling) return;

    fallingAnimation += deltaTime;

    player.y += 2;
    player.x += 1;

    player.angle += 0.08;

    if (fallingAnimation >= 1200) {

        player.falling = false;

        if (typeof endGame === "function") {

            endGame(false, collisionMessage);

        }

    }

}

// Draw falling effect
function drawFallingEffect() {

    if (
        typeof ctx === "undefined" ||
        !player ||
        !player.falling
    ) {
        return;
    }

    ctx.save();

    ctx.globalAlpha = Math.max(
        0,
        1 - fallingAnimation / 1200
    );

    ctx.translate(
        player.x + player.width / 2,
        player.y + player.height / 2
    );

    ctx.rotate(player.angle);

    ctx.fillStyle = "#ff4757";

    ctx.font = "bold 20px Arial";

    ctx.fillText(
        "!",
        0,
        -35
    );

    ctx.restore();

}

// Draw obstacles
function drawObstacles() {

    if (typeof ctx === "undefined") return;

    obstacles.forEach(obstacle => {

        const screenX =
            player.x +
            (obstacle.x / 10 - player.distance) * 10;

        if (
            screenX < -50 ||
            screenX > canvas.width + 50
        ) {
            return;
        }

        ctx.save();

        ctx.fillStyle = obstacle.hit
            ? "#666666"
            : "#ff4757";

        ctx.fillRect(
            screenX,
            obstacle.y,
            obstacle.width,
            obstacle.height
        );

        ctx.fillStyle = "#ffffff";

        ctx.font = "bold 18px Arial";

        ctx.textAlign = "center";

        ctx.fillText(
            "!",
            screenX + obstacle.width / 2,
            obstacle.y + 24
        );

        ctx.restore();

    });

}

// Run all collision checks
function updateCollisions(deltaTime = 16) {

    if (
        !player ||
        player.crashed ||
        player.falling
    ) {

        updateFallingAnimation(deltaTime);

        return;

    }

    if (checkRoadBoundaries()) return;

    if (checkGapCollision()) return;

    if (checkObstacleCollision()) return;

}

// Reset collision system
function resetCollisions() {

    collisionDetected = false;
    fallingAnimation = 0;
    collisionMessage = "";

    obstacles = [];

}
