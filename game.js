
"use strict";

// ============================================================
// G0069: BRIDGE RACER
// COMPLETE GAME - PHASES 1 TO 9
// HTML + CSS + VANILLA JAVASCRIPT
// ============================================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startButton = document.getElementById("startButton");
const gameOverlay = document.getElementById("gameOverlay");
const levelSelect = document.getElementById("levelSelect");

const GAME_WIDTH = 960;
const GAME_HEIGHT = 540;

canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;

const ROAD_TOP = 310;
const ROAD_BOTTOM = 395;

const BRIDGE_REWARD = 100;
const FINISH_REWARD = 500;

const keys = Object.create(null);

let gameStarted = false;
let gamePaused = false;
let gameWon = false;
let gameOver = false;
let isFalling = false;

let currentLevel = 1;
let unlockedLevel = 1;

let score = 0;
let remainingTime = 120;
let finishProgress = 0;

let lastFrameTime = 0;
let stageTime = 0;

let fallTime = 0;
let fallRotation = 0;

let collisionFlash = 0;
let gameMessage = "";
let messageTimer = 0;

let bridges = [];
let movingPlatforms = [];
let particles = [];

let animationTime = 0;
let carBounce = 0;
let screenShake = 0;

let audioContext = null;
let masterGain = null;
let musicGain = null;
let musicTimer = null;
let soundEnabled = true;
let musicEnabled = true;

const allowedKeys = [
    "ArrowUp",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight"
];

// ============================================================
// PHASE 9 - MODERN CSS DESIGN
// ============================================================

const style = document.createElement("style");

style.textContent = `
* {
    box-sizing: border-box;
}

body {
    margin: 0;
    min-height: 100vh;
    background:
        radial-gradient(circle at top, #17345c, #07111f 70%);
    color: white;
    font-family: 'Segoe UI', Arial, sans-serif;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 20px;
}

.game-container {
    width: min(1100px, 100%);
    padding: 15px;
    border-radius: 22px;
    background: linear-gradient(145deg, #162a45, #0a1426);
    border: 1px solid rgba(125,211,252,.3);
    box-shadow: 0 25px 80px rgba(0,0,0,.5);
}

.game-heading {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;
    padding: 8px 10px 15px;
}

.game-heading h1 {
    margin: 0;
    font-size: clamp(19px, 4vw, 29px);
    font-weight: 900;
    letter-spacing: 2px;
    color: #7dd3fc;
    text-shadow: 0 0 20px rgba(56,189,248,.4);
}

.game-heading span {
    color: #facc15;
}

.game-tools {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
}

.game-tools button,
#gameOverlay button,
.game-panel button,
#gameOverlay select {
    border: none;
    border-radius: 9px;
    padding: 11px 17px;
    font-weight: 700;
    color: white;
    cursor: pointer;
    background: #2563eb;
    transition: .25s ease;
}

.game-tools button:hover,
#gameOverlay button:hover,
.game-panel button:hover {
    transform: translateY(-3px);
    filter: brightness(1.2);
    box-shadow: 0 8px 20px rgba(0,0,0,.3);
}

#gameCanvas {
    width: 100%;
    height: auto;
    display: block;
    border-radius: 14px;
    background: #38bdf8;
    border: 2px solid rgba(125,211,252,.5);
    box-shadow: 0 10px 35px rgba(0,0,0,.35);
}

.game-controls-info {
    display: flex;
    justify-content: space-around;
    flex-wrap: wrap;
    gap: 10px;
    padding: 15px 5px 5px;
    color: #cbd5e1;
    font-size: 13px;
}

.game-controls-info span {
    background: rgba(255,255,255,.06);
    padding: 8px 12px;
    border-radius: 8px;
}

#gameOverlay {
    position: fixed;
    inset: 0;
    z-index: 900;
    display: flex;
    justify-content: center;
    align-items: center;
    background: rgba(2,8,23,.88);
    backdrop-filter: blur(12px);
}

.menu-card {
    width: min(470px, 90vw);
    padding: 35px 25px;
    text-align: center;
    border-radius: 24px;
    background: linear-gradient(145deg,#172f50,#0c1729);
    border: 2px solid #38bdf8;
    box-shadow: 0 0 55px rgba(14,165,233,.2);
    animation: menuAppear .5s ease;
}

.menu-card h1 {
    font-size: clamp(30px, 6vw, 45px);
    margin: 0 0 10px;
    color: #38bdf8;
    font-weight: 1000;
    letter-spacing: 2px;
}

.menu-card h2 {
    color: #facc15;
    font-size: 18px;
}

.menu-card p {
    color: #cbd5e1;
    line-height: 1.7;
}

.menu-card .menu-icon {
    font-size: 60px;
    margin: 12px;
}

.menu-card select {
    width: 100%;
    margin: 15px 0;
    background: #1e293b !important;
    border: 1px solid #38bdf8 !important;
}

#startButton {
    width: 100%;
    padding: 15px !important;
    font-size: 17px !important;
    background: linear-gradient(90deg,#0284c7,#2563eb) !important;
    letter-spacing: 1px;
}

.game-panel {
    position: fixed;
    display: none;
    z-index: 1100;
    left: 50%;
    top: 50%;
    transform: translate(-50%,-50%);
    width: min(430px,90vw);
    padding: 30px;
    text-align: center;
    color: white;
    background: linear-gradient(145deg,#172f50,#0c1729);
    border: 2px solid #38bdf8;
    border-radius: 20px;
    box-shadow: 0 20px 80px rgba(0,0,0,.65);
}

.game-panel h2 {
    color: #7dd3fc;
    font-size: 26px;
}

.game-panel p {
    color: #cbd5e1;
    line-height: 1.8;
}

.game-panel button {
    margin: 5px;
}

#gameResultPanel {
    z-index: 1200;
}

@keyframes menuAppear {
    from { opacity: 0; transform: scale(.85); }
    to { opacity: 1; transform: scale(1); }
}

@media(max-width:600px) {
    body { padding: 5px; }
    .game-container { padding: 7px; }
    .game-heading { justify-content: center; }
    .game-controls-info { font-size: 11px; }
}
`;

document.head.appendChild(style);

// ============================================================
// CREATE GAME INTERFACE
// ============================================================

function createGameInterface() {

    let container = canvas.parentElement;

    container.classList.add("game-container");

    const heading = document.createElement("div");
    heading.className = "game-heading";

    heading.innerHTML = `
        <h1>G0069: <span>BRIDGE RACER</span></h1>
        <div class="game-tools">
            <button id="musicButton">🎵 Music ON</button>
            <button id="soundButton">🔊 Sound ON</button>
            <button id="pauseButton">⏸ Pause</button>
        </div>
    `;

    container.insertBefore(heading, canvas);

    const controls = document.createElement("div");
    controls.className = "game-controls-info";

    controls.innerHTML = `
        <span>⬆ Accelerate</span>
        <span>⬇ Brake</span>
        <span>⬅ Move Up</span>
        <span>➡ Move Down</span>
        <span>P / Space = Pause</span>
        <span>R = Restart</span>
    `;

    container.appendChild(controls);

    document.getElementById("musicButton").onclick = toggleMusic;
    document.getElementById("soundButton").onclick = toggleSound;
    document.getElementById("pauseButton").onclick = togglePause;

    if (gameOverlay) {

        gameOverlay.innerHTML = `
            <div class="menu-card">
                <div class="menu-icon">🏎️</div>
                <h1>BRIDGE RACER</h1>
                <h2>G0069 - RACING CHALLENGE</h2>

                <p>
                    Race across dangerous gaps.
                    Activate temporary bridges.
                    Reach the finish line safely!
                </p>

                <p>🏁 Complete bridges to earn rewards</p>
                <p>⚡ Control your speed and avoid obstacles</p>

                <div id="levelSelectContainer"></div>

                <button id="startButton">
                    ▶ START RACING
                </button>

                <p style="font-size:12px;margin-top:20px">
                    Use Arrow Keys to Drive
                </p>
            </div>
        `;

        const select = document.createElement("select");
        select.id = "levelSelect";

        select.innerHTML = `
            <option value="1">Level 1 - Beginner Bridge</option>
            <option value="2" disabled>Level 2 - Locked</option>
        `;

        document.getElementById("levelSelectContainer")
            .appendChild(select);

        document.getElementById("startButton")
            .addEventListener("click", startGame);

        select.addEventListener("change", selectLevel);

    }
}

// ============================================================
// AUDIO SYSTEM - PHASE 9
// ============================================================

function initializeAudio() {

    if (audioContext) return;

    const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return;

    audioContext = new AudioContextClass();

    masterGain = audioContext.createGain();
    musicGain = audioContext.createGain();

    masterGain.gain.value = soundEnabled ? 0.3 : 0;
    musicGain.gain.value = musicEnabled ? 0.035 : 0;

    masterGain.connect(audioContext.destination);
    musicGain.connect(masterGain);
}

function playTone(frequency, duration, type = "sine", volume = 0.2) {

    if (!soundEnabled) return;

    initializeAudio();

    if (!audioContext) return;

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = type;
    oscillator.frequency.value = frequency;

    gain.gain.setValueAtTime(volume, audioContext.currentTime);

    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(masterGain);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
}

function playAccelerationSound() {
    playTone(120, 0.08, "sawtooth", 0.07);
}

function playBridgeSound() {
    playTone(440, 0.15);
    setTimeout(() => playTone(660, 0.2), 100);
    setTimeout(() => playTone(880, 0.2), 200);
}

function playCollisionSound() {
    playTone(100, 0.35, "square", 0.25);
}

function playVictorySound() {
    [523,659,784,1046].forEach((frequency,index) => {
        setTimeout(() => playTone(frequency,0.4),index*160);
    });
}

function playCrossingSound() {
    playTone(740,0.15);
    setTimeout(() => playTone(990,0.2),100);
}

function startBackgroundMusic() {

    initializeAudio();

    if (!audioContext || musicTimer) return;

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }

    const notes = [261.63,329.63,392,329.63,293.66,349.23,440,349.23];

    let index = 0;

    musicTimer = setInterval(() => {

        if (!musicEnabled || !gameStarted || gamePaused) return;

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = notes[index % notes.length];

        gain.gain.setValueAtTime(0.035,audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(
            0.001,
            audioContext.currentTime + 0.35
        );

        oscillator.connect(gain);
        gain.connect(musicGain);

        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.35);

        index++;

    },450);
}

function toggleMusic() {

    musicEnabled = !musicEnabled;

    initializeAudio();

    musicGain.gain.value = musicEnabled ? 0.035 : 0;

    document.getElementById("musicButton").textContent =
        musicEnabled ? "🎵 Music ON" : "🔇 Music OFF";
}

function toggleSound() {

    soundEnabled = !soundEnabled;

    initializeAudio();

    masterGain.gain.value = soundEnabled ? 0.3 : 0;

    document.getElementById("soundButton").textContent =
        soundEnabled ? "🔊 Sound ON" : "🔇 Sound OFF";
}

// ============================================================
// PLAYER
// ============================================================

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

// ============================================================
// LEVEL DATA
// ============================================================

const levels = {

    1: {
        name: "Level 1 - Beginner Bridge",
        description: "Learn to activate temporary bridges.",
        time: 120,
        bridgeDuration: 10,
        extensionSpeed: 1.8,
        maxSpeed: 190,

        roads: [
            {start:60,end:310},
            {start:390,end:620},
            {start:700,end:900}
        ],

        platforms: []
    },

    2: {
        name: "Level 2 - Shifting Challenge",
        description: "Avoid moving platforms and cross the gaps.",
        time: 85,
        bridgeDuration: 5.5,
        extensionSpeed: 2.2,
        maxSpeed: 220,

        roads: [
            {start:60,end:235},
            {start:330,end:505},
            {start:600,end:900}
        ],

        platforms: [
            {x:165,baseY:330,width:48,height:13,amplitude:27,frequency:1.8,phase:0},
            {x:420,baseY:372,width:48,height:13,amplitude:25,frequency:2.1,phase:1.8},
            {x:680,baseY:330,width:48,height:13,amplitude:27,frequency:1.7,phase:3.1},
            {x:790,baseY:372,width:48,height:13,amplitude:22,frequency:2.3,phase:4.2}
        ]
    }
};

// ============================================================
// RESULT PANEL
// ============================================================

let resultPanel = null;
let pausePanel = null;

function buttonStyle(color) {

    return `
        border:0;
        border-radius:9px;
        padding:12px 18px;
        background:${color};
        color:white;
        font-weight:bold;
        cursor:pointer;
        font-size:14px;
        margin:5px;
        transition:.25s;
    `;
}

function createResultPanel() {

    if (resultPanel) return;

    resultPanel = document.createElement("div");
    resultPanel.id = "gameResultPanel";
    resultPanel.className = "game-panel";

    resultPanel.innerHTML = `
        <h2 id="resultHeading"></h2>
        <p id="resultDetails"></p>
        <div id="resultActions"></div>
    `;

    document.body.appendChild(resultPanel);
}

function showResultPanel(won) {

    createResultPanel();

    const heading = document.getElementById("resultHeading");
    const details = document.getElementById("resultDetails");
    const actions = document.getElementById("resultActions");

    actions.innerHTML = "";

    if (won && currentLevel === 1) {

        heading.textContent = "🏆 LEVEL 1 COMPLETED!";
        heading.style.color = "#4ade80";

        details.innerHTML = `
            Excellent driving!<br>
            Final Score: <b>${score}</b><br>
            Status: Level 1 Completed<br>
            Level 2 is now unlocked!
        `;

        addResultButton("Next Level","#16a34a",() => beginLevel(2));
        addResultButton("Replay Level 1","#2563eb",() => beginLevel(1));

    } else if (won && currentLevel === 2) {

        heading.textContent = "🏆 GAME COMPLETED!";
        heading.style.color = "#4ade80";

        details.innerHTML = `
            Congratulations!<br>
            You completed both levels!<br>
            Final Score: <b>${score}</b><br>
            Status: All Levels Completed
        `;

        addResultButton("Play Again","#16a34a",() => beginLevel(1));
        addResultButton("Replay Level 2","#2563eb",() => beginLevel(2));

    } else {

        heading.textContent = "💥 GAME OVER";
        heading.style.color = "#f87171";

        details.innerHTML = `
            You failed the level.<br>
            Final Score: <b>${score}</b><br>
            Status: Level Not Completed<br>
            Try again!
        `;

        addResultButton("Restart","#16a34a",() => beginLevel(currentLevel));
        addResultButton("Replay Level","#2563eb",() => beginLevel(currentLevel));
    }

    addResultButton("Main Menu","#475569",returnToMenu);

    resultPanel.style.display = "block";
}

function addResultButton(label,color,callback) {

    const button = document.createElement("button");

    button.textContent = label;
    button.style.cssText = buttonStyle(color);
    button.onclick = callback;

    document.getElementById("resultActions").appendChild(button);
}

function hideResultPanel() {

    if (resultPanel) {
        resultPanel.style.display = "none";
    }
}

// ============================================================
// PAUSE PANEL
// ============================================================

function createPausePanel() {

    if (pausePanel) return;

    pausePanel = document.createElement("div");
    pausePanel.className = "game-panel";

    pausePanel.innerHTML = `
        <h2>⏸ GAME PAUSED</h2>
        <p>Take a break!</p>
    `;

    const resume = document.createElement("button");
    resume.textContent = "▶ Resume";
    resume.style.cssText = buttonStyle("#16a34a");
    resume.onclick = resumeGame;

    const restart = document.createElement("button");
    restart.textContent = "↻ Restart";
    restart.style.cssText = buttonStyle("#2563eb");
    restart.onclick = () => beginLevel(currentLevel);

    const menu = document.createElement("button");
    menu.textContent = "Main Menu";
    menu.style.cssText = buttonStyle("#475569");
    menu.onclick = returnToMenu;

    pausePanel.append(resume,restart,menu);

    document.body.appendChild(pausePanel);
}

function pauseGame() {

    if (!gameStarted || gameOver || gameWon || isFalling) return;

    gamePaused = true;

    createPausePanel();

    pausePanel.style.display = "block";
}

function resumeGame() {

    gamePaused = false;

    if (pausePanel) {
        pausePanel.style.display = "none";
    }

    lastFrameTime = 0;
}

function togglePause() {

    if (gamePaused) {
        resumeGame();
    } else {
        pauseGame();
    }
}

// ============================================================
// LEVEL SELECTION AND RESET
// ============================================================

function updateLevelSelect() {

    if (!levelSelect) return;

    const option = Array.from(levelSelect.options)
        .find(item => item.value === "2");

    if (option) {

        option.disabled = unlockedLevel < 2;

        option.textContent = unlockedLevel < 2
            ? "Level 2 - Locked"
            : "Level 2 - Shifting Challenge";
    }

    if (Number(levelSelect.value) > unlockedLevel) {
        levelSelect.value = "1";
    }
}

function resetPlayer() {

    car.x = 125;
    car.y = 352;
    car.speed = 0;
    car.wheelRotation = 0;

    isFalling = false;
    fallTime = 0;
    fallRotation = 0;

    collisionFlash = 0;
    finishProgress = 0;

    gameMessage = "";
    messageTimer = 0;

    particles = [];
    screenShake = 0;

    for (const key of allowedKeys) {
        keys[key] = false;
    }
}

function resetGameStats() {

    score = 0;
    remainingTime = levels[currentLevel].time;

    gameWon = false;
    gameOver = false;
    gamePaused = false;

    finishProgress = 0;
    stageTime = 0;
}

function initializeBridges() {

    bridges = [];

    const roads = levels[currentLevel].roads;

    for (let i = 0; i < roads.length - 1; i++) {

        bridges.push({
            start:roads[i].end,
            end:roads[i+1].start,
            active:false,
            progress:0,
            timer:0,
            crossed:false,
            rewarded:false,
            glow:0
        });
    }
}

function initializeMovingPlatforms() {

    movingPlatforms = levels[currentLevel].platforms.map(platform => ({
        ...platform,
        y:platform.baseY
    }));
}

function beginLevel(levelNumber) {

    if (levelNumber > unlockedLevel) {
        showGameMessage("Complete Level 1 first!",2);
        return;
    }

    initializeAudio();

    if (audioContext && audioContext.state === "suspended") {
        audioContext.resume();
    }

    currentLevel = levelNumber;

    if (levelSelect) {
        levelSelect.value = String(currentLevel);
    }

    resetPlayer();
    resetGameStats();

    initializeBridges();
    initializeMovingPlatforms();

    gameStarted = true;
    lastFrameTime = 0;

    hideResultPanel();

    if (pausePanel) {
        pausePanel.style.display = "none";
    }

    if (gameOverlay) {
        gameOverlay.style.display = "none";
    }

    updateLevelSelect();

    startBackgroundMusic();

    drawFrame();
}

function startGame() {

    const selectedLevel = levelSelect
        ? Number(levelSelect.value)
        : 1;

    beginLevel(selectedLevel);
}

function selectLevel() {

    const selectedLevel = Number(levelSelect.value);

    if (selectedLevel > unlockedLevel) {
        levelSelect.value = "1";
        return;
    }

    beginLevel(selectedLevel);
}

function returnToMenu() {

    gameStarted = false;
    gamePaused = false;
    gameWon = false;
    gameOver = false;

    resetPlayer();

    hideResultPanel();

    if (pausePanel) {
        pausePanel.style.display = "none";
    }

    if (gameOverlay) {
        gameOverlay.style.display = "flex";
    }

    updateLevelSelect();

    drawFrame();
}

// ============================================================
// COLLISION HELPERS
// ============================================================

function getCarRectangle(x = car.x,y = car.y) {

    return {
        left:x-car.width/2,
        right:x+car.width/2,
        top:y-car.height/2,
        bottom:y+car.height/2
    };
}

function checkRectangleCollision(a,b) {

    return (
        a.left < b.right &&
        a.right > b.left &&
        a.top < b.bottom &&
        a.bottom > b.top
    );
}

function showGameMessage(message,duration = 1.5) {

    gameMessage = message;
    messageTimer = duration;
}

function getCurrentRoad() {

    return levels[currentLevel].roads.find(road =>
        car.x >= road.start-car.width/2 &&
        car.x <= road.end+car.width/2
    );
}

function getBridgeUnderCar() {

    return bridges.find(bridge =>
        car.x+car.width/2 > bridge.start &&
        car.x-car.width/2 < bridge.end
    );
}

function isCarSupported() {

    if (getCurrentRoad()) return true;

    const bridge = getBridgeUnderCar();

    if (!bridge) return false;

    const extendedEnd =
        bridge.start +
        (bridge.end-bridge.start)*bridge.progress;

    return (
        bridge.active &&
        bridge.progress >= 1 &&
        car.x+car.width/2 <= extendedEnd+4
    );
}

// ============================================================
// PARTICLE EFFECTS - PHASE 9
// ============================================================

function createParticles(x,y,color,count = 18) {

    for (let i = 0; i < count; i++) {

        const angle = Math.random()*Math.PI*2;
        const speed = 40+Math.random()*130;

        particles.push({
            x,
            y,
            vx:Math.cos(angle)*speed,
            vy:Math.sin(angle)*speed,
            life:0.5+Math.random()*0.7,
            maxLife:0.7,
            size:2+Math.random()*5,
            color
        });
    }
}

function updateParticles(dt) {

    particles.forEach(p => {

        p.x += p.vx*dt;
        p.y += p.vy*dt;

        p.vy += 35*dt;

        p.life -= dt;
    });

    particles = particles.filter(p => p.life > 0);
}

function drawParticles() {

    particles.forEach(p => {

        ctx.globalAlpha = Math.max(0,p.life/p.maxLife);

        ctx.fillStyle = p.color;

        ctx.beginPath();
        ctx.arc(p.x,p.y,p.size,0,Math.PI*2);
        ctx.fill();
    });

    ctx.globalAlpha = 1;
}

// ============================================================
// TEMPORARY BRIDGE MECHANIC
// ============================================================

function updateBridges(dt) {

    if (gameOver || gameWon || isFalling) return;

    bridges.forEach(bridge => {

        const triggerX = bridge.start-55;

        if (
            !bridge.crossed &&
            !bridge.active &&
            car.x >= triggerX &&
            car.x < bridge.end
        ) {

            bridge.active = true;
            bridge.progress = 0;
            bridge.timer = levels[currentLevel].bridgeDuration;
            bridge.glow = 1;

            showGameMessage("🌉 BRIDGE ACTIVATED!",1.5);

            playBridgeSound();

            createParticles(bridge.start,ROAD_TOP+45,"#facc15",25);
        }

        if (bridge.active) {

            bridge.progress = Math.min(
                1,
                bridge.progress+
                levels[currentLevel].extensionSpeed*dt
            );

            bridge.timer -= dt;

            bridge.glow = Math.max(0,bridge.glow-dt);

            if (
                bridge.timer <= 0 &&
                car.x+car.width/2 < bridge.end
            ) {

                bridge.active = false;
                bridge.progress = 0;

                showGameMessage("BRIDGE EXPIRED!",1.5);
            }
        }

        if (
            bridge.active &&
            !bridge.crossed &&
            bridge.progress >= 1 &&
            car.x-car.width/2 > bridge.end
        ) {

            bridge.crossed = true;
            bridge.active = false;

            if (!bridge.rewarded) {

                score += BRIDGE_REWARD;
                bridge.rewarded = true;
            }

            createParticles(bridge.end,ROAD_TOP+40,"#4ade80",35);

            playCrossingSound();

            showGameMessage("🌟 BRIDGE CROSSED! +100",2);
        }
    });
}

// ============================================================
// FALLING AND PHYSICS
// ============================================================

function startFalling() {

    if (isFalling || gameOver || gameWon) return;

    isFalling = true;

    fallTime = 0;
    fallRotation = 0;

    car.speed = Math.max(car.speed,70);

    playCollisionSound();

    screenShake = 12;

    createParticles(car.x,car.y,"#ef4444",25);

    showGameMessage("YOU MISSED THE BRIDGE!",2);
}

function updateFalling(dt) {

    if (!isFalling) return;

    fallTime += dt;

    car.y += 220*dt;
    fallRotation += 3.5*dt;

    car.speed = Math.max(0,car.speed-100*dt);

    if (fallTime >= 1.2) {

        isFalling = false;

        finishGame(false);
    }
}

function checkBoundaryCollision() {

    if (
        car.y-car.height/2 < ROAD_TOP ||
        car.y+car.height/2 > ROAD_BOTTOM
    ) {

        collisionFlash = 0.2;

        car.y = Math.max(
            ROAD_TOP+car.height/2,
            Math.min(ROAD_BOTTOM-car.height/2,car.y)
        );
    }
}

function checkPlatformCollision() {

    if (currentLevel !== 2) return;

    const carRect = getCarRectangle();

    movingPlatforms.forEach(platform => {

        const platformRect = {
            left:platform.x-platform.width/2,
            right:platform.x+platform.width/2,
            top:platform.y-platform.height/2,
            bottom:platform.y+platform.height/2
        };

        if (checkRectangleCollision(carRect,platformRect)) {

            if (collisionFlash <= 0) {
                playCollisionSound();
            }

            car.speed = Math.max(0,car.speed-80);
            collisionFlash = 0.25;
            screenShake = 4;
        }
    });
}

// ============================================================
// PLAYER CONTROLS
// ============================================================

function updatePlayer(dt) {

    if (isFalling || gameOver || gameWon) return;

    const settings = levels[currentLevel];

    const previousSpeed = car.speed;

    if (keys.ArrowUp) {

        car.speed += car.acceleration*dt;

    } else if (keys.ArrowDown) {

        car.speed -= car.braking*dt;

    } else {

        car.speed -= car.friction*dt;
    }

    car.speed = Math.max(
        0,
        Math.min(settings.maxSpeed,car.speed)
    );

    if (keys.ArrowLeft) {
        car.y -= car.steeringSpeed*dt;
    }

    if (keys.ArrowRight) {
        car.y += car.steeringSpeed*dt;
    }

    checkBoundaryCollision();

    car.wheelRotation += car.speed*dt*0.03;

    carBounce = Math.sin(animationTime*15)*Math.min(1,car.speed/100)*1.5;

    car.x += car.speed*dt;

    if (keys.ArrowUp && car.speed > 10 && Math.floor(animationTime*3) !== Math.floor((animationTime-dt)*3)) {
        playAccelerationSound();
    }

    finishProgress = Math.min(
        100,
        ((car.x-125)/(900-125))*100
    );

    checkPlatformCollision();

    if (!isCarSupported()) {
        startFalling();
    }
}

// ============================================================
// MOVING PLATFORMS
// ============================================================

function updateMovingPlatforms(dt) {

    if (currentLevel !== 2 || gameOver || gameWon || isFalling) {
        return;
    }

    stageTime += dt;

    movingPlatforms.forEach(platform => {

        platform.y = platform.baseY+
            Math.sin(stageTime*platform.frequency+platform.phase)*
            platform.amplitude;
    });
}

// ============================================================
// WIN AND LOSE STATES
// ============================================================

function finishGame(won) {

    if (gameWon || gameOver) return;

    if (won) {

        const allBridgesCrossed = bridges.every(
            bridge => bridge.crossed
        );

        if (!allBridgesCrossed) {
            finishGame(false);
            return;
        }

        gameWon = true;

        score += FINISH_REWARD;

        if (currentLevel === 1) {
            unlockedLevel = 2;
        }

        updateLevelSelect();

        playVictorySound();

        createParticles(480,200,"#facc15",70);

    } else {

        gameOver = true;

        playCollisionSound();
    }

    gameStarted = false;
    gamePaused = false;

    showResultPanel(won);
}

function checkWinCondition() {

    if (gameOver || gameWon || isFalling) return;

    const allBridgesCrossed = bridges.every(
        bridge => bridge.crossed
    );

    if (car.x >= 880 && allBridgesCrossed) {
        finishGame(true);
    }
}

function checkLoseCondition() {

    if (gameOver || gameWon || isFalling) return;

    if (remainingTime <= 0) {

        remainingTime = 0;

        finishGame(false);

        return;
    }

    if (car.x >= 880) {

        const allBridgesCrossed = bridges.every(
            bridge => bridge.crossed
        );

        if (!allBridgesCrossed) {
            finishGame(false);
        }
    }
}

// ============================================================
// BACKGROUND GRAPHICS
// ============================================================

function drawSky() {

    const sky = ctx.createLinearGradient(0,0,0,GAME_HEIGHT);

    sky.addColorStop(0,"#0284c7");
    sky.addColorStop(0.6,"#7dd3fc");
    sky.addColorStop(1,"#dbeafe");

    ctx.fillStyle = sky;
    ctx.fillRect(0,0,GAME_WIDTH,GAME_HEIGHT);

    // Sun

    const sunGlow = ctx.createRadialGradient(820,85,5,820,85,70);

    sunGlow.addColorStop(0,"#fff7ad");
    sunGlow.addColorStop(1,"rgba(250,204,21,0)");

    ctx.fillStyle = sunGlow;
    ctx.fillRect(740,5,160,160);

    ctx.fillStyle = "#fef08a";

    ctx.beginPath();
    ctx.arc(820,85,35,0,Math.PI*2);
    ctx.fill();

    drawCloud(140,90);
    drawCloud(430,75);
    drawCloud(650,150);
}

function drawCloud(x,y) {

    ctx.fillStyle = "rgba(255,255,255,.9)";

    ctx.beginPath();

    ctx.arc(x,y,22,0,Math.PI*2);
    ctx.arc(x+25,y-12,28,0,Math.PI*2);
    ctx.arc(x+52,y,22,0,Math.PI*2);

    ctx.fill();
}

function drawWater() {

    const water = ctx.createLinearGradient(0,300,0,540);

    water.addColorStop(0,"#0284c7");
    water.addColorStop(1,"#082f49");

    ctx.fillStyle = water;
    ctx.fillRect(0,300,GAME_WIDTH,240);

    ctx.strokeStyle = "rgba(125,211,252,.6)";
    ctx.lineWidth = 2;

    for (let i=0;i<18;i++) {

        const x = (i*65+animationTime*25)%GAME_WIDTH;
        const y = 425+(i%4)*22;

        ctx.beginPath();
        ctx.moveTo(x,y);

        ctx.quadraticCurveTo(x+20,y-8,x+45,y);

        ctx.stroke();
    }

    ctx.fillStyle = "rgba(255,255,255,.8)";
    ctx.font = "bold 17px Arial";
    ctx.textAlign = "center";

    ctx.fillText("⚠ DANGER ZONE - WATER ⚠",480,510);
}

function drawTree(x,y) {

    ctx.fillStyle = "#78350f";
    ctx.fillRect(x-6,y,12,38);

    ctx.fillStyle = "#166534";

    ctx.beginPath();
    ctx.arc(x,y-12,27,0,Math.PI*2);
    ctx.fill();

    ctx.fillStyle = "#22c55e";

    ctx.beginPath();
    ctx.arc(x-10,y-22,13,0,Math.PI*2);
    ctx.fill();
}

function drawLandscape() {

    ctx.fillStyle = "#27823b";
    ctx.fillRect(0,270,GAME_WIDTH,40);

    for (let i=0;i<45;i++) {

        ctx.fillStyle = i%2===0 ? "#4ade80" : "#166534";

        ctx.fillRect(i*23+5,290+(i%3)*8,5,12);
    }

    drawTree(35,275);
    drawTree(930,275);
}

// ============================================================
// ROAD GRAPHICS - PHASE 9
// ============================================================

function drawRoad(road) {

    const roadHeight = ROAD_BOTTOM-ROAD_TOP;
    const width = road.end-road.start;

    ctx.fillStyle = "rgba(0,0,0,.25)";
    ctx.fillRect(road.start+5,ROAD_TOP+10,width,roadHeight);

    const roadGradient = ctx.createLinearGradient(
        0,ROAD_TOP,0,ROAD_BOTTOM
    );

    roadGradient.addColorStop(0,"#475569");
    roadGradient.addColorStop(0.5,"#334155");
    roadGradient.addColorStop(1,"#1e293b");

    ctx.fillStyle = roadGradient;
    ctx.fillRect(road.start,ROAD_TOP,width,roadHeight);

    // Road edges

    ctx.fillStyle = "#f8fafc";

    ctx.fillRect(road.start,ROAD_TOP,width,6);
    ctx.fillRect(road.start,ROAD_BOTTOM-6,width,6);

    // Yellow lane markings

    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 4;
    ctx.setLineDash([25,18]);

    ctx.beginPath();

    ctx.moveTo(road.start+10,ROAD_TOP+42);
    ctx.lineTo(road.end-10,ROAD_TOP+42);

    ctx.stroke();

    ctx.setLineDash([]);

    // Road reflectors

    for (let x=road.start+10;x<road.end;x+=45) {

        ctx.fillStyle = "#fef08a";

        ctx.fillRect(x,ROAD_TOP+8,5,5);
        ctx.fillRect(x,ROAD_BOTTOM-13,5,5);
    }
}

function drawPlatform(start,end) {

    const gradient = ctx.createLinearGradient(0,302,0,407);

    gradient.addColorStop(0,"#94a3b8");
    gradient.addColorStop(1,"#475569");

    ctx.fillStyle = gradient;
    ctx.fillRect(start,302,end-start,105);

    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 3;

    ctx.strokeRect(start,302,end-start,105);

    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2;

    for (let x=start+8;x<end;x+=10) {

        ctx.beginPath();
        ctx.moveTo(x,307);
        ctx.lineTo(x,402);
        ctx.stroke();
    }
}

function drawPlatforms(roads) {

    const platformWidth = 32;

    roads.forEach((road,index) => {

        if (index<roads.length-1) {
            drawPlatform(road.end-platformWidth,road.end);
        }

        if (index>0) {
            drawPlatform(road.start,road.start+platformWidth);
        }
    });
}

// ============================================================
// BRIDGE GRAPHICS - PHASE 9
// ============================================================

function drawBridges() {

    bridges.forEach(bridge => {

        const fullWidth = bridge.end-bridge.start;

        // Gap

        ctx.fillStyle = "#082f49";

        ctx.fillRect(
            bridge.start,
            ROAD_TOP+8,
            fullWidth,
            ROAD_BOTTOM-ROAD_TOP-16
        );

        // Bridge trigger indicator

        if (!bridge.active && !bridge.crossed) {

            ctx.fillStyle = "#facc15";

            ctx.font = "bold 12px Arial";
            ctx.textAlign = "center";

            ctx.fillText(
                "TRIGGER",
                bridge.start-32,
                ROAD_TOP-12
            );

            // Trigger glow

            ctx.globalAlpha = 0.4+Math.sin(animationTime*5)*0.3;

            ctx.fillStyle = "#facc15";

            ctx.beginPath();
            ctx.arc(bridge.start-32,ROAD_TOP+25,8,0,Math.PI*2);
            ctx.fill();

            ctx.globalAlpha = 1;
        }

        // Bridge extension animation

        if (bridge.active || bridge.crossed) {

            const extendedWidth = bridge.crossed
                ? fullWidth
                : fullWidth*bridge.progress;

            const gradient = ctx.createLinearGradient(
                bridge.start,ROAD_TOP,
                bridge.start,ROAD_BOTTOM
            );

            gradient.addColorStop(0,"#fbbf24");
            gradient.addColorStop(0.5,"#f59e0b");
            gradient.addColorStop(1,"#b45309");

            ctx.fillStyle = gradient;

            ctx.fillRect(
                bridge.start,
                ROAD_TOP+8,
                extendedWidth,
                ROAD_BOTTOM-ROAD_TOP-16
            );

            // Bridge deck lines

            ctx.strokeStyle = "#fef3c7";
            ctx.lineWidth = 2;

            for (let x=bridge.start;x<bridge.start+extendedWidth;x+=18) {

                ctx.beginPath();

                ctx.moveTo(x,ROAD_TOP+12);
                ctx.lineTo(x,ROAD_BOTTOM-12);

                ctx.stroke();
            }

            // Glowing outline

            ctx.strokeStyle = "#fde68a";
            ctx.lineWidth = 3;

            ctx.strokeRect(
                bridge.start,
                ROAD_TOP+8,
                extendedWidth,
                ROAD_BOTTOM-ROAD_TOP-16
            );

            // Countdown

            if (bridge.active) {

                ctx.fillStyle = "white";
                ctx.font = "bold 12px Arial";
                ctx.textAlign = "center";

                ctx.fillText(
                    "Bridge: "+Math.max(0,bridge.timer).toFixed(1)+"s",
                    bridge.start+fullWidth/2,
                    ROAD_TOP-12
                );
            }
        }
    });
}

function drawMovingPlatforms() {

    movingPlatforms.forEach(platform => {

        const x = platform.x-platform.width/2;
        const y = platform.y-platform.height/2;

        const gradient = ctx.createLinearGradient(
            x,y,x,y+platform.height
        );

        gradient.addColorStop(0,"#c084fc");
        gradient.addColorStop(1,"#6d28d9");

        ctx.fillStyle = gradient;

        ctx.fillRect(
            x,y,
            platform.width,
            platform.height
        );

        ctx.strokeStyle = "#ede9fe";
        ctx.lineWidth = 2;

        ctx.strokeRect(
            x,y,
            platform.width,
            platform.height
        );

        ctx.shadowColor = "#a855f7";
        ctx.shadowBlur = 10;

        ctx.strokeRect(
            x,y,
            platform.width,
            platform.height
        );

        ctx.shadowBlur = 0;
    });
}

// ============================================================
// IMPROVED RACING CAR GRAPHICS
// ============================================================

function drawWheel(x,y) {

    ctx.save();

    ctx.translate(x,y);
    ctx.rotate(car.wheelRotation);

    ctx.fillStyle = "#020617";

    ctx.beginPath();
    ctx.roundRect(-7,-11,14,22,4);
    ctx.fill();

    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(0,-7);
    ctx.lineTo(0,7);
    ctx.stroke();

    ctx.restore();
}

function drawCar() {

    ctx.save();

    ctx.translate(car.x,car.y+carBounce);

    if (isFalling) {
        ctx.rotate(fallRotation);
    }

    // Car shadow

    ctx.fillStyle = "rgba(0,0,0,.35)";

    ctx.beginPath();
    ctx.ellipse(0,18,35,8,0,0,Math.PI*2);
    ctx.fill();

    // Exhaust smoke

    if (keys.ArrowUp && car.speed>60) {

        ctx.fillStyle = "rgba(203,213,225,.5)";

        ctx.beginPath();
        ctx.arc(-34,4,3+Math.random()*3,0,Math.PI*2);
        ctx.fill();
    }

    // Wheels

    drawWheel(-19,-12);
    drawWheel(17,-12);
    drawWheel(-19,12);
    drawWheel(17,12);

    // Main car body

    const bodyGradient = ctx.createLinearGradient(0,-18,0,18);

    bodyGradient.addColorStop(0,"#fca5a5");
    bodyGradient.addColorStop(.4,"#ef4444");
    bodyGradient.addColorStop(1,"#991b1b");

    ctx.fillStyle = bodyGradient;

    ctx.beginPath();
    ctx.roundRect(-30,-15,60,30,9);
    ctx.fill();

    // Body outline

    ctx.strokeStyle = "#fecaca";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Windshield

    ctx.fillStyle = "#0c4a6e";

    ctx.beginPath();
    ctx.roundRect(-10,-11,24,22,5);
    ctx.fill();

    // Window reflection

    ctx.strokeStyle = "rgba(255,255,255,.65)";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(-5,-8);
    ctx.lineTo(5,-8);
    ctx.stroke();

    // Rear window

    ctx.fillStyle = "#7dd3fc";
    ctx.fillRect(-24,-8,6,16);

    // Headlights

    ctx.fillStyle = "#fef08a";

    ctx.fillRect(25,-11,5,7);
    ctx.fillRect(25,4,5,7);

    // Headlight glow

    ctx.shadowColor = "#fef08a";
    ctx.shadowBlur = 12;

    ctx.fillRect(27,-10,3,5);
    ctx.fillRect(27,5,3,5);

    ctx.shadowBlur = 0;

    // Racing stripe

    ctx.fillStyle = "#fef2f2";
    ctx.fillRect(-2,-14,5,28);

    ctx.restore();
}

// ============================================================
// HUD - PHASE 9
// ============================================================

function drawHUD() {

    const gradient = ctx.createLinearGradient(0,0,0,75);

    gradient.addColorStop(0,"#0f172a");
    gradient.addColorStop(1,"#1e293b");

    ctx.fillStyle = gradient;
    ctx.fillRect(0,0,GAME_WIDTH,75);

    ctx.fillStyle = "#7dd3fc";
    ctx.font = "bold 18px Arial";
    ctx.textAlign = "left";

    ctx.fillText("G0069: BRIDGE RACER",20,27);

    ctx.fillStyle = "white";
    ctx.font = "14px Arial";

    ctx.fillText("Level: "+currentLevel,20,53);
    ctx.fillText("Score: "+score,210,27);

    ctx.fillStyle = remainingTime<20 ? "#f87171" : "white";

    ctx.fillText(
        "Time: "+Math.ceil(remainingTime)+"s",
        210,53
    );

    ctx.fillStyle = "#4ade80";

    ctx.fillText(
        "Speed: "+Math.round(car.speed)+" km/h",
        390,27
    );

    const crossed = bridges.filter(
        bridge => bridge.crossed
    ).length;

    ctx.fillStyle = "white";

    ctx.fillText(
        "Bridges: "+crossed+"/"+bridges.length,
        390,53
    );

    // Progress bar

    ctx.fillStyle = "#334155";
    ctx.fillRect(620,27,220,15);

    const progressGradient = ctx.createLinearGradient(620,0,840,0);

    progressGradient.addColorStop(0,"#22c55e");
    progressGradient.addColorStop(1,"#86efac");

    ctx.fillStyle = progressGradient;

    ctx.fillRect(
        620,27,
        220*finishProgress/100,
        15
    );

    ctx.strokeStyle = "white";
    ctx.strokeRect(620,27,220,15);

    ctx.fillStyle = "white";
    ctx.font = "12px Arial";

    ctx.fillText(
        "FINISH "+Math.round(finishProgress)+"%",
        850,39
    );

    ctx.textAlign = "right";
    ctx.fillText("P = Pause",940,62);

    ctx.textAlign = "left";
}

function drawGameMessage() {

    if (messageTimer<=0) return;

    const alpha = Math.min(1,messageTimer);

    ctx.globalAlpha = alpha;

    ctx.fillStyle = "rgba(15,23,42,.9)";

    ctx.beginPath();
    ctx.roundRect(270,105,420,48,12);
    ctx.fill();

    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#facc15";
    ctx.font = "bold 19px Arial";
    ctx.textAlign = "center";

    ctx.fillText(gameMessage,480,135);

    ctx.globalAlpha = 1;
    ctx.textAlign = "left";
}

// ============================================================
// DRAW COMPLETE GAME
// ============================================================

function drawFrame() {

    ctx.save();

    if (screenShake>0) {

        ctx.translate(
            (Math.random()-.5)*screenShake,
            (Math.random()-.5)*screenShake
        );
    }

    ctx.clearRect(-20,-20,GAME_WIDTH+40,GAME_HEIGHT+40);

    drawSky();
    drawWater();
    drawLandscape();

    const roads = levels[currentLevel].roads;

    roads.forEach(drawRoad);

    drawPlatforms(roads);
    drawBridges();
    drawMovingPlatforms();
    drawParticles();
    drawCar();
    drawHUD();
    drawGameMessage();

    if (gamePaused) {

        ctx.fillStyle = "rgba(0,0,0,.45)";
        ctx.fillRect(0,0,GAME_WIDTH,GAME_HEIGHT);
    }

    if (collisionFlash>0) {

        ctx.fillStyle = "rgba(239,68,68,.15)";
        ctx.fillRect(0,0,GAME_WIDTH,GAME_HEIGHT);
    }

    ctx.restore();
}

// ============================================================
// MAIN GAME UPDATE
// ============================================================

function updateGame(dt) {

    animationTime += dt;

    if (!gameStarted || gamePaused || gameOver || gameWon) {
        return;
    }

    if (isFalling) {

        updateFalling(dt);
        updateParticles(dt);

        return;
    }

    remainingTime -= dt;

    if (remainingTime<=0) {

        remainingTime = 0;

        finishGame(false);

        return;
    }

    if (messageTimer>0) {
        messageTimer -= dt;
    }

    if (collisionFlash>0) {
        collisionFlash -= dt;
    }

    if (screenShake>0) {
        screenShake = Math.max(0,screenShake-25*dt);
    }

    // Bridge activation before support checking

    updateBridges(dt);

    updateMovingPlatforms(dt);

    updatePlayer(dt);

    updateParticles(dt);

    if (isFalling) return;

    checkWinCondition();

    checkLoseCondition();
}

// ============================================================
// GAME LOOP
// ============================================================

function gameLoop(timestamp) {

    if (!lastFrameTime) {
        lastFrameTime = timestamp;
    }

    let dt = (timestamp-lastFrameTime)/1000;

    dt = Math.min(dt,0.05);

    lastFrameTime = timestamp;

    updateGame(dt);

    drawFrame();

    requestAnimationFrame(gameLoop);
}

// ============================================================
// KEYBOARD CONTROLS
// ============================================================

document.addEventListener("keydown",event => {

    if (
        allowedKeys.includes(event.key) ||
        event.code==="Space"
    ) {
        event.preventDefault();
    }

    if (
        event.key.toLowerCase()==="p" ||
        event.code==="Space"
    ) {

        if (!event.repeat) togglePause();

        return;
    }

    if (event.key.toLowerCase()==="r") {

        if (gameStarted || gameOver || gameWon) {
            beginLevel(currentLevel);
        }

        return;
    }

    if (allowedKeys.includes(event.key)) {
        keys[event.key] = true;
    }
});

document.addEventListener("keyup",event => {

    if (allowedKeys.includes(event.key)) {
        keys[event.key] = false;
    }
});

window.addEventListener("blur",() => {

    if (gameStarted && !gamePaused) {
        pauseGame();
    }

});

// ============================================================
// BUTTON EVENTS
// ============================================================

if (startButton) {
    startButton.addEventListener("click",startGame);
}

if (levelSelect) {
    levelSelect.addEventListener("change",selectLevel);
}

// ============================================================
// INITIALIZE GAME
// ============================================================

function initializeGame() {

    createGameInterface();

    createResultPanel();
    createPausePanel();

    updateLevelSelect();

    resetPlayer();
    resetGameStats();

    initializeBridges();
    initializeMovingPlatforms();

    gameStarted = false;

    if (gameOverlay) {
        gameOverlay.style.display = "flex";
    }

    drawFrame();

    requestAnimationFrame(gameLoop);

    console.log(
        "G0069 Bridge Racer - Phases 1 to 9 Loaded Successfully!"
    );
}

initializeGame();

// ============================================================
// END OF G0069 BRIDGE RACER - PHASE 9
// ============================================================
