
// ==========================================
// G0069 - BRIDGE RACER
// PHASE 1-10 : BRIDGE SYSTEM
// File: js/bridge.js
// UPDATED VERSION - IMPROVED BRIDGE TIMING
// ==========================================

let bridges = [];

let bridgeActive = false;
let bridgeCountdown = 0;
let bridgeAnimation = 0;
let bridgeCrossings = 0;

let activeBridge = null;

const BRIDGE_WIDTH = 110;
const BRIDGE_HEIGHT = 70;

// Bridge configuration
const BRIDGE_TRIGGER_LEAD = 400;
const BRIDGE_EXTENSION_TIME = 400;

// ==========================================
// CREATE BRIDGES
// ==========================================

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

            // FIX: Activate the bridge much earlier
            triggerDistance:
                Math.max(0, position - BRIDGE_TRIGGER_LEAD)

        });

    });

    bridgeActive = false;
    bridgeCountdown = 0;
    bridgeAnimation = 0;
    bridgeCrossings = 0;

    activeBridge = null;

}

// ==========================================
// ACTIVATE BRIDGE
// ==========================================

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

    if (typeof playSound === "function") {
        playSound(650, 0.2);
    }

    return true;

}

// ==========================================
// UPDATE BRIDGE MECHANICS
// ==========================================

function updateBridges(deltaTime = 16) {

    if (!Array.isArray(bridges)) return;

    if (typeof player === "undefined") return;

    bridges.forEach(bridge => {

        // Automatically activate bridge before reaching gap
        if (
            !bridge.activated &&
            player.distance >=
            bridge.triggerDistance / 10
        ) {

            activateBridge(bridge);

        }

        if (!bridge.active) return;

        // FIX: Faster bridge extension
        bridge.animation = Math.min(
            1,
            bridge.animation +
            deltaTime / BRIDGE_EXTENSION_TIME
        );

        // Countdown
        bridge.timer -= deltaTime;

        bridgeCountdown = Math.max(
            0,
            bridge.timer / 1000
        );

        bridgeAnimation = bridge.animation;

        // Check bridge crossing
        if (
            !bridge.crossed &&
            player.distance >= bridge.x / 10 + 0.2
        ) {

            bridge.crossed = true;

            bridgeCrossings++;

            player.score += 100;

        }

        // Bridge expires after its duration
        if (bridge.timer <= 0) {

            bridge.active = false;

            if (activeBridge === bridge) {

                activeBridge = null;

                bridgeActive = false;

                bridgeCountdown = 0;

                bridgeAnimation = 0;

            }

        }

    });

}

// ==========================================
// DRAW BRIDGES AND GAPS
// ==========================================

function drawBridges() {

    if (
        typeof ctx === "undefined" ||
        typeof canvas === "undefined" ||
        typeof player === "undefined"
    ) {
        return;
    }

    const roadTop = 75;

    const roadBottom = canvas.height - 75;

    const roadHeight = roadBottom - roadTop;

    bridges.forEach(bridge => {

        // Convert world position to screen position
        const screenX =
            bridge.x -
            player.distance * 10;

        const visibleX = screenX + player.x;

        // Skip bridges outside canvas
        if (
            visibleX < -BRIDGE_WIDTH ||
            visibleX > canvas.width + BRIDGE_WIDTH
        ) {
            return;
        }

        // Draw gap when bridge is inactive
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

            // Bridge base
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

            // Bridge glow effect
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

            // Bridge countdown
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

// ==========================================
// RESET BRIDGE SYSTEM
// ==========================================

function resetBridges() {

    bridges = [];

    bridgeActive = false;

    bridgeCountdown = 0;

    bridgeAnimation = 0;

    bridgeCrossings = 0;

    activeBridge = null;

}

// ==========================================
// END OF BRIDGE SYSTEM
// ==========================================
