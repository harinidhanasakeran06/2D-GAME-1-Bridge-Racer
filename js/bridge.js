
// ==========================================
// G0069 - BRIDGE RACER
// PHASE 1-10 : BRIDGE SYSTEM
// File: bridge.js
// ==========================================

let bridges = [];

let bridgeActive = false;
let bridgeCountdown = 0;
let bridgeAnimation = 0;
let bridgeCrossings = 0;

let activeBridge = null;

const BRIDGE_WIDTH = 110;
const BRIDGE_HEIGHT = 70;

// Create bridges for the current level
function createBridges() {

    bridges = [];

    const data = levelData[currentLevel];

    if (!data) return;

    data.gapPositions.forEach((position, index) => {

        bridges.push({

            id: index + 1,

            x: position,

            width: BRIDGE_WIDTH,

            height: BRIDGE_HEIGHT,

            active: false,

            activated: false,

            crossed: false,

            animation: 0,

            timer: 0,

            duration: data.bridgeDuration,

            triggerDistance: position - 100

        });

    });

    bridgeActive = false;
    bridgeCountdown = 0;
    bridgeAnimation = 0;
    bridgeCrossings = 0;

    activeBridge = null;
}

// Activate a bridge
function activateBridge(bridge) {

    if (!bridge || bridge.activated) {
        return false;
    }

    // Only one temporary bridge at a time
    if (activeBridge && activeBridge.active) {
        return false;
    }

    bridge.active = true;
    bridge.activated = true;
    bridge.animation = 0;
    bridge.timer = bridge.duration;

    activeBridge = bridge;

    bridgeActive = true;
    bridgeCountdown = bridge.duration / 1000;
    bridgeAnimation = 0;

    return true;
}

// Update bridge mechanics
function updateBridges(deltaTime = 16) {

    if (!Array.isArray(bridges)) return;

    const speed =
        typeof player !== "undefined"
            ? player.speed
            : 0;

    bridges.forEach(bridge => {

        // Trigger activation automatically
        if (
            !bridge.activated &&
            typeof player !== "undefined" &&
            player.distance >=
            bridge.triggerDistance / 10
        ) {

            activateBridge(bridge);

        }

        if (bridge.active) {

            // Bridge extension animation
            bridge.animation = Math.min(
                1,
                bridge.animation + deltaTime / 700
            );

            bridge.timer -= deltaTime;

            bridgeCountdown = Math.max(
                0,
                bridge.timer / 1000
            );

            bridgeAnimation = bridge.animation;

            // Check bridge crossing
            if (
                !bridge.crossed &&
                typeof player !== "undefined" &&
                player.distance >= bridge.x / 10 + 0.2
            ) {

                bridge.crossed = true;
                bridgeCrossings++;

                player.score += 100;

            }

            // Bridge expires
            if (bridge.timer <= 0) {

                bridge.active = false;

                if (activeBridge === bridge) {

                    activeBridge = null;
                    bridgeActive = false;
                    bridgeCountdown = 0;
                    bridgeAnimation = 0;

                }

            }

        }

    });

}

// Draw bridge and gap
function drawBridges() {

    if (
        typeof ctx === "undefined" ||
        typeof canvas === "undefined"
    ) {
        return;
    }

    const roadTop = 75;
    const roadBottom = canvas.height - 75;

    const roadHeight = roadBottom - roadTop;

    bridges.forEach(bridge => {

        // Convert world position into screen position
        const screenX =
            bridge.x -
            (typeof player !== "undefined"
                ? player.distance * 10
                : 0);

        const visibleX = screenX + player.x;

        if (
            visibleX < -BRIDGE_WIDTH ||
            visibleX > canvas.width + BRIDGE_WIDTH
        ) {
            return;
        }

        // Draw gap
        if (!bridge.active) {

            ctx.fillStyle = "#02060b";

            ctx.fillRect(
                visibleX,
                roadTop,
                BRIDGE_WIDTH,
                roadHeight
            );

            // Gap warning
            ctx.fillStyle = "#ff4757";
            ctx.font = "bold 14px Arial";
            ctx.textAlign = "center";

            ctx.fillText(
                "GAP",
                visibleX + BRIDGE_WIDTH / 2,
                canvas.height / 2
            );

        }

        // Draw active bridge
        if (bridge.active) {

            const extension =
                bridge.animation * BRIDGE_WIDTH;

            ctx.save();

            ctx.fillStyle = "#8b929a";

            ctx.fillRect(
                visibleX,
                roadTop,
                extension,
                roadHeight
            );

            // Bridge surface
            ctx.fillStyle = "#b8c1ca";

            ctx.fillRect(
                visibleX,
                roadTop + 8,
                extension,
                roadHeight - 16
            );

            // Bridge support lines
            ctx.strokeStyle = "#59636e";
            ctx.lineWidth = 3;

            for (
                let y = roadTop + 20;
                y < roadBottom;
                y += 35
            ) {

                ctx.beginPath();

                ctx.moveTo(
                    visibleX,
                    y
                );

                ctx.lineTo(
                    visibleX + extension,
                    y
                );

                ctx.stroke();

            }

            // Glow effect
            ctx.shadowColor = "#00e5ff";
            ctx.shadowBlur = 15;

            ctx.strokeStyle = "#00e5ff";
            ctx.lineWidth = 3;

            ctx.strokeRect(
                visibleX,
                roadTop,
                extension,
                roadHeight
            );

            ctx.restore();

            // Countdown display
            if (activeBridge === bridge) {

                ctx.fillStyle = "#ffffff";
                ctx.font = "bold 16px Arial";
                ctx.textAlign = "center";

                ctx.fillText(
                    "BRIDGE: " +
                    Math.ceil(bridge.timer / 1000) +
                    "s",
                    visibleX + BRIDGE_WIDTH / 2,
                    roadTop - 20
                );

            }

        }

    });

}

// Reset bridge system
function resetBridges() {

    bridges = [];

    bridgeActive = false;
    bridgeCountdown = 0;
    bridgeAnimation = 0;
    bridgeCrossings = 0;

    activeBridge = null;

}
