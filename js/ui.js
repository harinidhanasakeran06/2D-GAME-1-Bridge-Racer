
// ==========================================
// G0069 - BRIDGE RACER
// PHASE 1-10 : USER INTERFACE
// File: ui.js
// ==========================================

let musicEnabled = true;
let soundEnabled = true;

let audioContext = null;

// Initialize audio
function getAudioContext() {

    if (!audioContext) {

        const AudioContextClass =
            window.AudioContext ||
            window.webkitAudioContext;

        if (AudioContextClass) {
            audioContext = new AudioContextClass();
        }

    }

    if (
        audioContext &&
        audioContext.state === "suspended"
    ) {
        audioContext.resume();
    }

    return audioContext;
}

// Play simple sound effects
function playSound(frequency = 440, duration = 0.15) {

    if (!soundEnabled) return;

    const audio = getAudioContext();

    if (!audio) return;

    const oscillator = audio.createOscillator();
    const gain = audio.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = frequency;

    gain.gain.setValueAtTime(
        0.08,
        audio.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audio.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(audio.destination);

    oscillator.start();
    oscillator.stop(audio.currentTime + duration);

}

// UI helpers
function getElement(id) {
    return document.getElementById(id);
}

// Draw HUD
function drawHUD() {

    if (typeof ctx === "undefined") return;

    // FIX: Define both canvas width and height
    const width = canvas.width;
    const height = canvas.height;

    const score = player.score || 0;
    const speed = Math.round(player.speed * 10);

    const remainingTime = Math.ceil(levelTimer);

    const progress = Math.min(
        100,
        (levelDistance /
            levelData[currentLevel].finishDistance) * 100
    );

    ctx.save();

    // HUD background
    ctx.fillStyle = "rgba(5, 15, 30, 0.88)";
    ctx.fillRect(0, 0, width, 58);

    ctx.font = "bold 17px Arial";
    ctx.textBaseline = "middle";

    ctx.fillStyle = "#00d9ff";
    ctx.textAlign = "left";

    ctx.fillText(
        "LEVEL " + currentLevel,
        20,
        29
    );

    ctx.fillStyle = "#ffffff";

    ctx.fillText(
        "SCORE: " + score,
        170,
        29
    );

    ctx.fillStyle =
        remainingTime <= 15
            ? "#ff4757"
            : "#ffffff";

    ctx.fillText(
        "TIME: " + remainingTime + "s",
        340,
        29
    );

    ctx.fillStyle = "#21e69a";

    ctx.fillText(
        "SPEED: " + speed,
        490,
        29
    );

    ctx.fillStyle = "#ffffff";

    ctx.fillText(
        "BRIDGES: " + bridgeCrossings,
        640,
        29
    );

    // Progress bar
    ctx.fillStyle = "#293b50";

    ctx.fillRect(
        20,
        height - 22,
        width - 40,
        10
    );

    ctx.fillStyle = "#00d9ff";

    ctx.fillRect(
        20,
        height - 22,
        (width - 40) * progress / 100,
        10
    );

    ctx.restore();

}

// Update external HUD if available
function updateHUD() {

    const scoreElement = getElement("scoreValue");
    const timerElement = getElement("timerValue");
    const levelElement = getElement("levelValue");
    const speedElement = getElement("speedValue");

    if (scoreElement) {
        scoreElement.textContent = player.score;
    }

    if (timerElement) {
        timerElement.textContent =
            Math.ceil(levelTimer);
    }

    if (levelElement) {
        levelElement.textContent = currentLevel;
    }

    if (speedElement) {
        speedElement.textContent =
            Math.round(player.speed * 10);
    }

}

// Pause game UI
function showPausePanel() {

    const panel = getElement("pausePanel");

    if (panel) {
        panel.style.display = "block";
    }

}

// Hide pause panel
function hidePausePanel() {

    const panel = getElement("pausePanel");

    if (panel) {
        panel.style.display = "none";
    }

}

// Show victory or game-over screen
function showResultScreen(won, message = "") {

    const panel = getElement("gameResultPanel");
    const heading = getElement("resultHeading");
    const details = getElement("resultDetails");
    const actions = getElement("resultActions");

    if (!panel) return;

    heading.textContent = won
        ? "🏆 VICTORY!"
        : "💥 GAME OVER";

    heading.style.color = won
        ? "#21e69a"
        : "#ff4757";

    details.textContent =
        message +
        " | Final Score: " +
        player.score;

    actions.innerHTML = "";

    const restartButton = document.createElement("button");

    restartButton.textContent = "↻ PLAY AGAIN";

    restartButton.onclick = function () {

        panel.style.display = "none";

        if (typeof restartGame === "function") {
            restartGame();
        }

    };

    actions.appendChild(restartButton);

    if (won && currentLevel === 1) {

        const nextButton = document.createElement("button");

        nextButton.textContent = "▶ NEXT LEVEL";

        nextButton.onclick = function () {

            panel.style.display = "none";

            if (typeof startNextLevel === "function") {
                startNextLevel();
            }

        };

        actions.appendChild(nextButton);

    }

    const menuButton = document.createElement("button");

    menuButton.textContent = "MAIN MENU";

    menuButton.onclick = function () {

        panel.style.display = "none";

        if (typeof returnToMenu === "function") {
            returnToMenu();
        }

    };

    actions.appendChild(menuButton);

    panel.style.display = "block";

}

// Update sound buttons
function updateSoundButtons() {

    const musicButton = getElement("musicButton");
    const soundButton = getElement("soundButton");

    if (musicButton) {

        musicButton.textContent = musicEnabled
            ? "🎵 Music ON"
            : "🎵 Music OFF";

    }

    if (soundButton) {

        soundButton.textContent = soundEnabled
            ? "🔊 Sound ON"
            : "🔇 Sound OFF";

    }

}

// Setup UI event listeners
function setupUI() {

    const pauseButton = getElement("pauseButton");
    const resumeButton = getElement("resumeButton");

    const restartButton = getElement("pauseRestartButton");
    const menuButton = getElement("pauseMenuButton");

    const musicButton = getElement("musicButton");
    const soundButton = getElement("soundButton");

    if (pauseButton) {

        pauseButton.addEventListener("click", function () {

            if (typeof togglePause === "function") {
                togglePause();
            }

        });

    }

    if (resumeButton) {

        resumeButton.addEventListener("click", function () {

            if (typeof togglePause === "function") {
                togglePause();
            }

        });

    }

    if (restartButton) {

        restartButton.addEventListener("click", function () {

            hidePausePanel();

            if (typeof restartGame === "function") {
                restartGame();
            }

        });

    }

    if (menuButton) {

        menuButton.addEventListener("click", function () {

            hidePausePanel();

            if (typeof returnToMenu === "function") {
                returnToMenu();
            }

        });

    }

    if (musicButton) {

        musicButton.addEventListener("click", function () {

            musicEnabled = !musicEnabled;

            updateSoundButtons();

        });

    }

    if (soundButton) {

        soundButton.addEventListener("click", function () {

            soundEnabled = !soundEnabled;

            updateSoundButtons();

            if (soundEnabled) {
                playSound(600, 0.15);
            }

        });

    }

    updateSoundButtons();

}

// IMPORTANT:
// setupUI() is called once from initializeGame()
// in game.js. Do not add another DOMContentLoaded
// listener here.
