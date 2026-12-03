
// ==========================================
// G0069 - BRIDGE RACER
// PHASE 1-10 : PLAYER SYSTEM
// File: player.js
// ==========================================

const player = {
    x: 130,
    y: 250,
    width: 65,
    height: 32,

    speed: 0,
    maxSpeed: 7,
    acceleration: 0.12,
    braking: 0.18,

    color: "#00d9ff",
    angle: 0,

    movingUp: false,
    movingDown: false,
    accelerating: false,
    brakingKey: false,

    crashed: false,
    falling: false,

    score: 0,
    distance: 0
};

// Reset player for a new race
function resetPlayer() {
    player.x = 130;
    player.y = 250;
    player.speed = 0;
    player.angle = 0;

    player.movingUp = false;
    player.movingDown = false;
    player.accelerating = false;
    player.brakingKey = false;

    player.crashed = false;
    player.falling = false;

    player.score = 0;
    player.distance = 0;
}

// Handle keyboard input
function handlePlayerInput(key, pressed) {

    switch (key.toLowerCase()) {

        case "arrowup":
            player.accelerating = pressed;
            break;

        case "arrowdown":
            player.brakingKey = pressed;
            break;

        case "arrowleft":
            player.movingUp = pressed;
            break;

        case "arrowright":
            player.movingDown = pressed;
            break;

    }
}

// Update player movement
function updatePlayer() {

    if (player.crashed || player.falling) {
        return;
    }

    // Acceleration
    if (player.accelerating) {
        player.speed += player.acceleration;
    } else {
        player.speed -= 0.025;
    }

    // Braking
    if (player.brakingKey) {
        player.speed -= player.braking;
    }

    // Speed limits
    player.speed = Math.max(
        0,
        Math.min(player.speed, player.maxSpeed)
    );

    // Vertical movement
    const movementSpeed = 3.5;

    if (player.movingUp) {
        player.y -= movementSpeed;
    }

    if (player.movingDown) {
        player.y += movementSpeed;
    }

    // Keep car inside the canvas
    if (typeof canvas !== "undefined") {

        player.y = Math.max(
            75,
            Math.min(
                player.y,
                canvas.height - player.height - 75
            )
        );

    }

    // Update horizontal position
    player.x += player.speed;

    // Update distance
    player.distance += player.speed * 0.1;
}

// Draw racing car
function drawPlayer() {

    if (typeof ctx === "undefined") {
        return;
    }

    ctx.save();

    // Car shadow
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(
        player.x + 5,
        player.y + player.height - 2,
        player.width,
        7
    );

    // Car body
    ctx.fillStyle = player.color;

    ctx.beginPath();

    ctx.roundRect(
        player.x,
        player.y,
        player.width,
        player.height,
        9
    );

    ctx.fill();

    // Car front
    ctx.fillStyle = "#ffffff";

    ctx.fillRect(
        player.x + player.width - 9,
        player.y + 6,
        7,
        6
    );

    // Windshield
    ctx.fillStyle = "#12334d";

    ctx.beginPath();

    ctx.roundRect(
        player.x + 28,
        player.y + 5,
        17,
        22,
        4
    );

    ctx.fill();

    // Wheels
    ctx.fillStyle = "#111111";

    ctx.fillRect(player.x + 9, player.y - 4, 13, 7);
    ctx.fillRect(player.x + 43, player.y - 4, 13, 7);

    ctx.fillRect(
        player.x + 9,
        player.y + player.height - 3,
        13,
        7
    );

    ctx.fillRect(
        player.x + 43,
        player.y + player.height - 3,
        13,
        7
    );

    // Headlights
    ctx.fillStyle = "#fff7a8";

    ctx.fillRect(
        player.x + player.width - 2,
        player.y + 5,
        4,
        7
    );

    ctx.fillRect(
        player.x + player.width - 2,
        player.y + 21,
        4,
        7
    );

    ctx.restore();
}
