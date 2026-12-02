// ========================================
// THREE MONTHS WITH YOU
// Created especially for Jázmin
// ========================================


// ========================================
// 1. ELEMENTS
// ========================================

const scenes = document.querySelectorAll(".scene");
const startBtn = document.getElementById("startBtn");
const nextButtons = document.querySelectorAll(".next-btn");
const restartBtn = document.getElementById("restartBtn");
const musicToggle = document.getElementById("musicToggle");
const progressBar = document.getElementById("progressBar");

let currentScene = 0;

// ========================================
// 2. BACKGROUND MUSIC — OUR SOUNDTRACK
// ========================================

const bgMusic = new Audio("audio/Cupid.mp3");

const letterMusic = new Audio(
    "audio/JeTeLaisseraiDesMots.mp3"
);

bgMusic.preload = "auto";
letterMusic.preload = "auto";

const MUSIC_START = 35;
const MUSIC_END = 175;

const LETTER_MUSIC_START = 0;
const LETTER_MUSIC_END = 194;

const MUSIC_VOLUME = 0.50;
const LETTER_MUSIC_VOLUME = 0.65;

const CROSSFADE_DURATION = 1500;
const LOOP_FADE_DURATION = 0.75;

bgMusic.volume = MUSIC_VOLUME;
letterMusic.volume = 0;

let musicStarted = false;
let musicMuted = false;

let activeMusic = bgMusic;
let musicFadeFrame = null;
let musicTransitioning = false;

// ========================================
// 2.1 SMOOTH MUSIC LOOP
// ========================================

function getMusicSettings(audio) {
    return audio === bgMusic
        ? {
            start: MUSIC_START,
            end: MUSIC_END,
            volume: MUSIC_VOLUME
        }
        : {
            start: LETTER_MUSIC_START,
            end: LETTER_MUSIC_END,
            volume: LETTER_MUSIC_VOLUME
        };
}

function restartMusicLoop(audio) {

    if (audio !== activeMusic) return;

    const settings = getMusicSettings(audio);

    audio.volume = 0;
    audio.currentTime = settings.start;

    if (!musicMuted) {
        audio.play().catch(console.warn);
    }
}

function updateMusicLoop(audio) {

    if (
        audio !== activeMusic ||
        musicMuted ||
        musicTransitioning ||
        audio.paused
    ) return;

    const settings = getMusicSettings(audio);

    const end = Number.isFinite(audio.duration)
        ? Math.min(settings.end, audio.duration)
        : settings.end;

    const time = audio.currentTime;

    if (time >= end) {
        restartMusicLoop(audio);
        return;
    }

    const fadeIn = Math.min(
        1,
        Math.max(0,
            (time - settings.start) / LOOP_FADE_DURATION
        )
    );

    const fadeOut = Math.min(
        1,
        Math.max(0,
            (end - time) / LOOP_FADE_DURATION
        )
    );

    audio.volume =
        settings.volume * Math.min(fadeIn, fadeOut);
}

[bgMusic, letterMusic].forEach(audio => {

    audio.addEventListener("timeupdate", () => {
        updateMusicLoop(audio);
    });

    audio.addEventListener("ended", () => {
        restartMusicLoop(audio);
    });
});

// ========================================
// 2.2 CANCEL MUSIC TRANSITION
// ========================================

function cancelMusicTransition() {

    if (musicFadeFrame !== null) {
        cancelAnimationFrame(musicFadeFrame);
        musicFadeFrame = null;
    }

    musicTransitioning = false;
}

// ========================================
// 2.3 CINEMATIC CROSSFADE
// ========================================

function switchBackgroundMusic(newMusic) {

    if (activeMusic === newMusic) return;

    cancelMusicTransition();

    const oldMusic = activeMusic;
    const oldVolume = oldMusic.volume;

    const settings = getMusicSettings(newMusic);

    activeMusic = newMusic;

    newMusic.pause();
    newMusic.currentTime = settings.start;
    newMusic.volume = 0;

    if (musicMuted || !musicStarted) {

        oldMusic.pause();
        oldMusic.volume = 0;

        return;
    }

    musicTransitioning = true;

    newMusic.play().catch(error => {
        console.warn(error);
    });

    const transitionStart = performance.now();

    function animateCrossfade(now) {

        const progress = Math.min(
            (now - transitionStart) /
            CROSSFADE_DURATION,
            1
        );

        const eased =
            progress * progress * (3 - 2 * progress);

        oldMusic.volume =
            oldVolume * (1 - eased);

        newMusic.volume =
            settings.volume * eased;

        if (progress < 1) {

            musicFadeFrame =
                requestAnimationFrame(animateCrossfade);

        } else {

            oldMusic.pause();
            oldMusic.volume = 0;

            newMusic.volume = settings.volume;

            musicFadeFrame = null;
            musicTransitioning = false;
        }
    }

    musicFadeFrame =
        requestAnimationFrame(animateCrossfade);
}

// ========================================
// 2.4 START BACKGROUND MUSIC
// ========================================

function startMusic() {

    if (musicStarted) return;

    musicStarted = true;
    musicMuted = false;

    const settings = getMusicSettings(activeMusic);

    activeMusic.currentTime = settings.start;
    activeMusic.volume = settings.volume;

    activeMusic.play().catch(console.warn);

    musicToggle.textContent = "♫";
    musicToggle.classList.remove("muted");
}

// ========================================
// 2.5 MUSIC TOGGLE
// ========================================

musicToggle.addEventListener("click", () => {

    pop1();

    if (!musicStarted) {
        startMusic();
        return;
    }

    musicMuted = !musicMuted;

    if (musicMuted) {

        cancelMusicTransition();

        bgMusic.pause();
        letterMusic.pause();

        musicToggle.textContent = "♪";
        musicToggle.classList.add("muted");

    } else {

        const settings =
            getMusicSettings(activeMusic);

        activeMusic.volume = settings.volume;

        activeMusic.play().catch(console.warn);

        musicToggle.textContent = "♫";
        musicToggle.classList.remove("muted");
    }
});

// ========================================
// 3. POP SOUND EFFECTS
// ========================================

let activePop = null;
let popTimer = null;

function playPop(from, to) {

    clearTimeout(popTimer);

    if (activePop) {
        activePop.pause();
    }

    const pop = new Audio("audio/Pop.mp3");

    activePop = pop;

    pop.volume = 0.8;
    pop.currentTime = from;

    function stopPop() {
        pop.pause();
        pop.removeEventListener("timeupdate", checkTime);
    }

    function checkTime() {
        if (pop.currentTime >= to) {
            stopPop();
        }
    }

    pop.addEventListener("timeupdate", checkTime);

    pop.play().then(() => {

        if (activePop !== pop) {
            stopPop();
            return;
        }

        popTimer = setTimeout(
            stopPop,
            Math.max(0, to - pop.currentTime) * 1000
        );

    }).catch(console.warn);
}

function pop1() {
    playPop(0.0, 1.0);
}

function pop2() {
    playPop(1.9, 3.0);
}

function pop3() {
    playPop(4.2, 5.05);
}


// ========================================
// 4. SCENE NAVIGATION
// ========================================

function showScene(index) {

    if (index < 0 || index >= scenes.length) return;

    scenes.forEach(scene => {
        scene.classList.remove("active");
    });

    currentScene = index;

    // Change the soundtrack when entering the letter

    if (currentScene >= 5) {
        switchBackgroundMusic(letterMusic);
    } else {
        switchBackgroundMusic(bgMusic);
    }

    scenes[currentScene].classList.add("active");

    const progress =
        (currentScene / (scenes.length - 1)) * 100;

    progressBar.style.width = `${progress}%`;

    window.scrollTo({
        top: 0,
        behavior: "instant"
    });
}

startBtn.addEventListener("click", () => {

    pop1();
    startMusic();
    showScene(1);

});

nextButtons.forEach(button => {

    button.addEventListener("click", () => {

        if (currentScene % 2 === 0) {
            pop2();
        } else {
            pop3();
        }

        showScene(currentScene + 1);
    });
});

restartBtn.addEventListener("click", () => {

    pop1();

    showScene(0);
});


// ========================================
// 5. ANIMATED BACKGROUND
// ========================================

const backgroundCanvas =
    document.getElementById("backgroundCanvas");

const bgCtx = backgroundCanvas.getContext("2d");

let width;
let height;

let stars = [];
let particles = [];

const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;

function resizeBackground() {

    width = window.innerWidth;
    height = window.innerHeight;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    backgroundCanvas.width = width * dpr;
    backgroundCanvas.height = height * dpr;

    bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    createStars();
    createParticles();
}


// ========================================
// 6. STARS
// ========================================

function createStars() {

    const amount = width < 768 ? 90 : 180;

    stars = [];

    for (let i = 0; i < amount; i++) {

        stars.push({

            x: Math.random() * width,
            y: Math.random() * height,

            size: Math.random() * 1.5 + 0.3,

            phase: Math.random() * Math.PI * 2,

            speed: Math.random() * 0.002 + 0.0005

        });
    }
}


// ========================================
// 7. FLOATING PINK PARTICLES
// ========================================

function createParticles() {

    const amount = width < 768 ? 25 : 55;

    particles = [];

    for (let i = 0; i < amount; i++) {

        particles.push({

            x: Math.random() * width,
            y: Math.random() * height,

            size: Math.random() * 2.5 + 0.5,

            speed: Math.random() * 0.4 + 0.15,

            opacity: Math.random() * 0.5 + 0.15,

            phase: Math.random() * Math.PI * 2

        });
    }
}


// ========================================
// 8. BACKGROUND ANIMATION LOOP
// ========================================

let lastFrame = 0;

function animateBackground(time) {

    const delta = lastFrame
        ? Math.min((time - lastFrame) / 16.67, 2)
        : 1;

    lastFrame = time;

    bgCtx.clearRect(0, 0, width, height);

    // Soft pink glow

    const glow = bgCtx.createRadialGradient(
        width / 2,
        height / 2,
        0,
        width / 2,
        height / 2,
        Math.max(width, height) * 0.65
    );

    glow.addColorStop(0, "rgba(255, 89, 158, 0.07)");
    glow.addColorStop(1, "rgba(8, 6, 13, 0)");

    bgCtx.fillStyle = glow;
    bgCtx.fillRect(0, 0, width, height);


    // Draw stars

    stars.forEach(star => {

        const opacity = 0.25 + 0.65 *
            (Math.sin(time * star.speed + star.phase) + 1) / 2;

        bgCtx.beginPath();

        bgCtx.arc(
            star.x,
            star.y,
            star.size,
            0,
            Math.PI * 2
        );

        bgCtx.fillStyle =
            `rgba(255, 220, 240, ${opacity})`;

        bgCtx.fill();
    });


    // Draw floating particles

    particles.forEach(particle => {

        if (!reducedMotion) {
            particle.y -= particle.speed * delta;

            particle.x +=
                Math.sin(time * 0.001 + particle.phase)
                * 0.25 * delta;
        }

        if (particle.y < -10) {

            particle.y = height + 10;
            particle.x = Math.random() * width;
        }

        bgCtx.beginPath();

        bgCtx.arc(
            particle.x,
            particle.y,
            particle.size,
            0,
            Math.PI * 2
        );

        bgCtx.fillStyle =
            `rgba(255, 130, 185, ${particle.opacity})`;

        bgCtx.shadowBlur = 10;
        bgCtx.shadowColor = "#ff599e";

        bgCtx.fill();

        bgCtx.shadowBlur = 0;
    });

    if (!reducedMotion) {
        requestAnimationFrame(animateBackground);
    }
}


// ========================================
// 9. INITIALIZATION
// ========================================

window.addEventListener("resize", () => {
    resizeBackground();

    if (reducedMotion) {
        animateBackground(0);
    }
});

resizeBackground();

requestAnimationFrame(animateBackground);

showScene(0);


// ========================================
// 10. THREE-DIMENSIONAL ASCII HEART
// ========================================

const heartCanvas = document.getElementById("heartCanvas");
const heartCtx = heartCanvas.getContext("2d");

const asciiCharacters = ".:+*oO#@";

let heartPoints = [];
let heartDust = [];
let heartBursts = [];

let lastHeartTap = -10000;
let lastHeartFrame = 0;


// ========================================
// 10.1 GENERATE HEART GEOMETRY
// ========================================

function generateHeart() {

    heartPoints = [];

    const resolution = 240;
    const layers = 64;

    // Outer three-dimensional surface

    for (let i = 0; i < resolution; i++) {

        const angle =
            (i / resolution) * Math.PI * 2;

        const x =
            16 * Math.pow(Math.sin(angle), 3) / 18;

        const y = (
            13 * Math.cos(angle)
            - 5 * Math.cos(2 * angle)
            - 2 * Math.cos(3 * angle)
            - Math.cos(4 * angle)
        ) / 18;

        for (let j = 0; j < layers; j++) {

            const depthAngle =
                (j / layers) * Math.PI * 2;

            const radius =
                0.5 + 0.5 * Math.cos(depthAngle);

            heartPoints.push({

                x: x * radius,
                y: y * radius,
                z: 0.38 * Math.sin(depthAngle)

            });
        }
    }


    // Interior layers to fill empty spaces

    for (let i = 0; i < 180; i++) {

        const angle =
            (i / 180) * Math.PI * 2;

        const x =
            16 * Math.pow(Math.sin(angle), 3) / 18;

        const y = (
            13 * Math.cos(angle)
            - 5 * Math.cos(2 * angle)
            - 2 * Math.cos(3 * angle)
            - Math.cos(4 * angle)
        ) / 18;

        for (let radius = 0.05; radius < 1; radius += 0.025) {

            heartPoints.push({

                x: x * radius,
                y: y * radius,
                z: 0

            });
        }
    }
}


// ========================================
// 10.2 FLOATING HEARTS AND STARS
// ========================================

function generateHeartDust() {

    heartDust = [];

    for (let i = 0; i < 35; i++) {

        heartDust.push({

            angle: Math.random() * Math.PI * 2,

            radius: Math.random(),

            phase: Math.random() * Math.PI * 2,

            speed: Math.random() * 0.4 + 0.2,

            symbol: Math.random() > 0.7 ? "♡" : "✦"

        });
    }
}


// ========================================
// 10.3 INTERACTIVE HEART EXPLOSION
// ========================================

function createHeartBurst(x, y) {

    const colors = [
        "#ffb7d5",
        "#ff599e",
        "#ff85b8",
        "#ffcce5",
        "#a78bfa",
        "#fff4fa"
    ];

    const amount = reducedMotion ? 8 : 25;

    for (let i = 0; i < amount; i++) {

        const angle =
            Math.random() * Math.PI * 2;

        const speed =
            Math.random() * 3.5 + 1.5;

        heartBursts.push({

            x: x,
            y: y,

            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1,

            size: Math.random() * 15 + 8,

            life: 1,

            decay: Math.random() * 0.008 + 0.009,

            rotation: Math.random() * Math.PI * 2,

            rotationSpeed:
                (Math.random() - 0.5) * 0.06,

            color:
                colors[Math.floor(Math.random() * colors.length)],

            symbol: Math.random() > 0.5 ? "♡" : "♥"

        });
    }

    // Limit particles for mobile performance

    if (heartBursts.length > 100) {

        heartBursts.splice(
            0,
            heartBursts.length - 100
        );
    }
}


// ========================================
// 10.4 TOUCH AND CLICK INTERACTION
// ========================================

heartCanvas.addEventListener("pointerdown", event => {

    if (currentScene !== 1) return;

    const rect = heartCanvas.getBoundingClientRect();

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height * 0.47;

    const distance = Math.hypot(
        x - centerX,
        y - centerY
    );

    const interactionRadius =
        Math.min(rect.width, rect.height) * 0.43;

    // Only react near the heart

    if (distance > interactionRadius) return;

    const now = performance.now();

    // Prevent excessive simultaneous effects

    if (now - lastHeartTap < 150) return;

    lastHeartTap = now;

    pop2();

    createHeartBurst(x, y);
});


// ========================================
// 10.5 DRAW HEART EXPLOSION PARTICLES
// ========================================

function drawHeartBursts(delta) {

    heartBursts = heartBursts.filter(particle => {

        particle.x += particle.vx * delta;
        particle.y += particle.vy * delta;

        particle.vy += 0.025 * delta;

        particle.vx *= Math.pow(0.99, delta);

        particle.rotation +=
            particle.rotationSpeed * delta;

        particle.life -= particle.decay * delta;

        if (particle.life <= 0) return false;

        heartCtx.save();

        heartCtx.translate(
            particle.x,
            particle.y
        );

        heartCtx.rotate(particle.rotation);

        heartCtx.globalAlpha =
            Math.max(0, particle.life);

        heartCtx.font =
            `${particle.size}px Georgia`;

        heartCtx.textAlign = "center";
        heartCtx.textBaseline = "middle";

        heartCtx.fillStyle = particle.color;

        heartCtx.shadowBlur = 12;
        heartCtx.shadowColor = particle.color;

        heartCtx.fillText(
            particle.symbol,
            0,
            0
        );

        heartCtx.restore();

        return true;
    });
}

// ========================================
// 10.6 MAIN HEART ANIMATION
// ========================================

function animateHeart(time) {

    requestAnimationFrame(animateHeart);

    if (currentScene !== 1) {

        lastHeartFrame = 0;
        heartBursts = [];

        return;
    }

    // Limit rendering to approximately 30 FPS

    if (
        lastHeartFrame &&
        time - lastHeartFrame < 30
    ) return;

    const delta = lastHeartFrame
        ? Math.min((time - lastHeartFrame) / 16.67, 3)
        : 1;

    lastHeartFrame = time;

    const w = heartCanvas.clientWidth;
    const h = heartCanvas.clientHeight;

    if (!w || !h) return;

    const dpr = Math.min(
        window.devicePixelRatio || 1,
        2
    );

    const pixelWidth = Math.round(w * dpr);
    const pixelHeight = Math.round(h * dpr);

    if (
        heartCanvas.width !== pixelWidth ||
        heartCanvas.height !== pixelHeight
    ) {

        heartCanvas.width = pixelWidth;
        heartCanvas.height = pixelHeight;

        heartCtx.setTransform(
            dpr, 0, 0, dpr, 0, 0
        );
    }

    heartCtx.clearRect(0, 0, w, h);

    const seconds = time / 1000;

    const centerX = w / 2;
    const centerY = h * 0.47;


    // ========================================
    // SMOOTH THREE-DIMENSIONAL ROTATION
    // ========================================

    const rotation = reducedMotion
        ? 0
        : Math.sin(seconds * 0.7) * 0.55;

    const cos = Math.cos(rotation);
    const sin = Math.sin(rotation);


    // ========================================
    // REALISTIC DOUBLE HEARTBEAT
    // ========================================

    const beatPhase = seconds % 2.1;

    const firstBeat =
        0.055 * Math.exp(
            -Math.pow((beatPhase - 0.2) * 12, 2)
        );

    const secondBeat =
        0.035 * Math.exp(
            -Math.pow((beatPhase - 0.48) * 14, 2)
        );

    const tapElapsed =
        (time - lastHeartTap) / 1000;

    const tapBoost = tapElapsed >= 0 && tapElapsed < 0.8
        ? 0.13 * Math.sin(
            Math.PI * tapElapsed / 0.8
        )
        : 0;

    const heartbeat = reducedMotion
        ? 1
        : 1 + firstBeat + secondBeat + tapBoost;

    const scale =
        Math.min(w, h) * 0.43 * heartbeat;


    // ========================================
    // SOFT PINK GLOW
    // ========================================

    const glow = heartCtx.createRadialGradient(

        centerX,
        centerY,
        0,

        centerX,
        centerY,
        scale * 1.6
    );

    glow.addColorStop(
        0,
        "rgba(255, 89, 158, 0.050)"
    );

    glow.addColorStop(
        1,
        "rgba(255, 89, 158, 0)"
    );

    heartCtx.fillStyle = glow;
    heartCtx.fillRect(0, 0, w, h);


    // ========================================
    // PROJECT THREE-DIMENSIONAL POINTS
    // ========================================

    const cellWidth = 5.1;
    const cellHeight = 6.5;

    const characterGrid = new Map();

    for (const point of heartPoints) {

        const x =
            point.x * cos + point.z * sin;

        const z =
            point.z * cos - point.x * sin;

        const perspective = 3 / (3 - z);

        const screenX = Math.round(
            (centerX + x * scale * perspective)
            / cellWidth
        );

        const screenY = Math.round(
            (centerY - point.y * scale * perspective)
            / cellHeight
        );

        const key = `${screenX},${screenY}`;

        const existing = characterGrid.get(key);

        if (!existing || existing.z < z) {

            characterGrid.set(key, {

                x: screenX,
                y: screenY,
                z: z

            });
        }
    }


    // ========================================
    // AUTOMATIC GAP FILLING
    // ========================================

    const extraPoints = [];

    for (const point of characterGrid.values()) {

        const x = point.x;
        const y = point.y;
        const z = point.z;

        const horizontalGap = `${x + 1},${y}`;
        const horizontalEnd = `${x + 2},${y}`;

        const verticalGap = `${x},${y + 1}`;
        const verticalEnd = `${x},${y + 2}`;

        if (
            !characterGrid.has(horizontalGap) &&
            characterGrid.has(horizontalEnd)
        ) {

            extraPoints.push({

                x: x + 1,
                y: y,

                z: (
                    z + characterGrid.get(horizontalEnd).z
                ) / 2

            });
        }

        if (
            !characterGrid.has(verticalGap) &&
            characterGrid.has(verticalEnd)
        ) {

            extraPoints.push({

                x: x,
                y: y + 1,

                z: (
                    z + characterGrid.get(verticalEnd).z
                ) / 2

            });
        }
    }

    for (const point of extraPoints) {

        characterGrid.set(
            `${point.x},${point.y}`,
            point
        );
    }


    // ========================================
    // DRAW ASCII CHARACTERS
    // ========================================

    heartCtx.font = "9px monospace";

    heartCtx.textAlign = "center";
    heartCtx.textBaseline = "middle";

    for (const point of characterGrid.values()) {

        const brightness = Math.max(
            0,
            Math.min(1, point.z + 0.5)
        );

        const characterIndex = Math.floor(
            brightness * (asciiCharacters.length - 1)
        );

        const character =
            asciiCharacters[characterIndex];

        const red =
            Math.floor(160 + brightness * 95);

        const green =
            Math.floor(65 + brightness * 160);

        const blue =
            Math.floor(160 + brightness * 90);

        heartCtx.fillStyle =
            `rgb(${red}, ${green}, ${blue})`;

        heartCtx.fillText(

            character,

            point.x * cellWidth,

            point.y * cellHeight
        );
    }


    // ========================================
    // FLOATING HEARTS AND STARS
    // ========================================

    heartCtx.font = "11px Georgia";

    const dustTime = reducedMotion ? 0 : seconds;

    for (const particle of heartDust) {

        const radius = scale * (

            0.8 +

            (
                (particle.radius +
                dustTime * particle.speed * 0.15) % 1
            ) * 0.7
        );

        const x =
            centerX + Math.cos(particle.angle) * radius;

        const y =
            centerY + Math.sin(particle.angle) * radius;

        heartCtx.globalAlpha = (

            Math.sin(
                dustTime * 2 + particle.phase
            ) + 1

        ) * 0.35;

        heartCtx.fillStyle = "#ffb7d5";

        heartCtx.fillText(
            particle.symbol,
            x,
            y
        );
    }

    heartCtx.globalAlpha = 1;


    // ========================================
    // INTERACTIVE HEART EXPLOSION
    // ========================================

    drawHeartBursts(delta);


    // ========================================
    // JÁZMIN — PERSONALIZED NAME
    // ========================================

    const nameSize = Math.min(
        w * 0.085,
        29
    );

    heartCtx.font =
        `italic ${nameSize}px Georgia`;

    heartCtx.textAlign = "center";
    heartCtx.textBaseline = "middle";

    heartCtx.strokeStyle = "#301024";
    heartCtx.lineWidth = 5;

    heartCtx.strokeText(
        "Jázmin",
        centerX,
        centerY
    );

    const nameGlow = tapElapsed >= 0 && tapElapsed < 1
        ? 18 + 30 * (1 - tapElapsed)
        : 18;

    heartCtx.shadowBlur = nameGlow;
    heartCtx.shadowColor = "#ff599e";

    heartCtx.fillStyle = "#fff4fa";

    heartCtx.fillText(
        "Jázmin",
        centerX,
        centerY
    );

    heartCtx.shadowBlur = 0;
}


// ========================================
// 10.7 INITIALIZE THE HEART
// ========================================

generateHeart();

generateHeartDust();

requestAnimationFrame(animateHeart);


// ========================================
// 11. OUR MAGICAL LOVE TREE
// David & Jázmin
// ========================================

const treeCanvas = document.getElementById("treeCanvas");
const treeCtx = treeCanvas.getContext("2d");

const treeLayer = document.createElement("canvas");
const treeLayerCtx = treeLayer.getContext("2d");

let treeBranches = [];
let treeFlowers = [];
let fallingPetals = [];
let namePetals = [];

let treeStartTime = null;
let treeLastFrame = 0;
let treeWidth = 0;
let treeHeight = 0;
let treeDpr = 1;
let treeCached = false;
let lastTreeTap = -10000;

const flowerColors = [
    "#ff599e",
    "#ff85b8",
    "#ffb7d5",
    "#ffcce5",
    "#ffe4f1",
    "#d98bc8"
];

function treeRandom(min, max) {
    return min + Math.random() * (max - min);
}

function treeClamp(value) {
    return Math.max(0, Math.min(1, value));
}

function treeEase(value) {
    return value * value * (3 - 2 * value);
}

// ========================================
// 11.1 GENERATE FRACTAL BRANCHES
// ========================================

function createBranch(
    x, y, length, angle,
    thickness, depth, delay
) {

    const endX = x + Math.cos(angle) * length;
    const endY = y + Math.sin(angle) * length;

    treeBranches.push({

        x,
        y,
        endX,
        endY,
        thickness,
        depth,
        delay,

        duration: 0.8,

        curve: treeRandom(
            -length * 0.16,
            length * 0.16
        )

    });

    if (depth <= 0) {

        for (let i = 0; i < 20; i++) {

            const spread = treeRandom(
                3,
                treeWidth * 0.075
            );

            const direction = treeRandom(
                0,
                Math.PI * 2
            );

            treeFlowers.push({

                x: endX + Math.cos(direction) * spread,
                y: endY + Math.sin(direction) * spread,

                size: treeRandom(2.5, 5.5),

                color: flowerColors[
                    Math.floor(
                        Math.random() * flowerColors.length
                    )
                ],

                delay: delay + treeRandom(0.5, 1.5),

                rotation: treeRandom(0, Math.PI * 2)

            });
        }

        return;
    }

    const children = depth > 3 ? 2 : 3;

    for (let i = 0; i < children; i++) {

        const offset =
            (i - (children - 1) / 2)
            * treeRandom(0.65, 0.95);

        createBranch(

            endX,
            endY,

            length * treeRandom(0.63, 0.76),

            angle + offset + treeRandom(-0.12, 0.12),

            thickness * 0.65,

            depth - 1,

            delay + 0.45

        );
    }
}

// ========================================
// 11.2 EXTRA BLOSSOMS FOR A FULLER CROWN
// ========================================

function generateExtraBlossoms() {

    const centerX = treeWidth / 2;
    const centerY = treeHeight * 0.36;

    const radiusX = treeWidth * 0.43;
    const radiusY = treeHeight * 0.28;

    const amount = treeWidth < 450 ? 1100 : 1600;

    for (let i = 0; i < amount; i++) {

        const angle = treeRandom(0, Math.PI * 2);
        const radius = Math.sqrt(Math.random());

        const x =
            centerX + Math.cos(angle) * radiusX * radius;

        const y =
            centerY + Math.sin(angle) * radiusY * radius;

        treeFlowers.push({

            x,
            y,

            size: treeRandom(2, 5),

            color: flowerColors[
                Math.floor(
                    Math.random() * flowerColors.length
                )
            ],

            delay: treeRandom(3.2, 5.5),

            rotation: treeRandom(0, Math.PI * 2)

        });
    }
}

// ========================================
// 11.3 CREATE PARTICLE TEXT
// ========================================

function createPetalText(
    text, centerY, fontSize, delay, isHeart
) {

    const textCanvas = document.createElement("canvas");
    const textCtx = textCanvas.getContext("2d");

    textCanvas.width = Math.ceil(treeWidth);
    textCanvas.height = Math.ceil(treeHeight);

    textCtx.font = isHeart
        ? `${fontSize}px Georgia`
        : `italic bold ${fontSize}px Georgia`;

    textCtx.textAlign = "center";
    textCtx.textBaseline = "middle";

    textCtx.fillStyle = "#ffffff";

    textCtx.fillText(
        text,
        treeWidth / 2,
        centerY
    );

    const pixels = textCtx.getImageData(

        0,
        0,
        textCanvas.width,
        textCanvas.height

    ).data;

    const spacing = treeWidth < 450 ? 3 : 4;

    for (
        let y = 0;
        y < textCanvas.height;
        y += spacing
    ) {

        for (
            let x = 0;
            x < textCanvas.width;
            x += spacing
        ) {

            const index =
                (y * textCanvas.width + x) * 4;

            if (pixels[index + 3] > 150) {

                namePetals.push({

                    targetX: x,
                    targetY: y,

                    startX: treeRandom(
                        treeWidth * 0.05,
                        treeWidth * 0.95
                    ),

                    startY: treeRandom(
                        treeHeight * 0.05,
                        treeHeight * 0.85
                    ),

                    size: treeRandom(1.3, 2.4),

                    delay: delay + treeRandom(0, 0.4),

                    phase: treeRandom(0, Math.PI * 2),

                    color: isHeart

                        ? [
                            "#ff599e",
                            "#ff85b8",
                            "#ffb7d5"
                        ][Math.floor(Math.random() * 3)]

                        : [
                            "#fff4fa",
                            "#ffe4f1",
                            "#ffb7d5"
                        ][Math.floor(Math.random() * 3)]

                });
            }
        }
    }
}

// ========================================
// 11.4 GENERATE BOTH NAMES AND HEART
// ========================================

function generateNamePetals() {

    namePetals = [];

    const fontSize = Math.min(
        treeWidth * 0.19,
        treeHeight * 0.135,
        85
    );

    const heartSize = fontSize * 0.8;

    // David

    createPetalText(

        "David",

        treeHeight * 0.24,

        fontSize,

        6,

        false

    );

    // Heart

    createPetalText(

        "♡",

        treeHeight * 0.36,

        heartSize,

        7.3,

        true

    );

    // Jázmin

    createPetalText(

        "Jázmin",

        treeHeight * 0.48,

        fontSize,

        8.6,

        false

    );
}

// ========================================
// 11.5 INITIALIZE TREE
// ========================================

function initializeTree() {

    treeWidth = treeCanvas.clientWidth;
    treeHeight = treeCanvas.clientHeight;

    if (!treeWidth || !treeHeight) return false;

    treeDpr = Math.min(
        window.devicePixelRatio || 1,
        2
    );

    treeCanvas.width = Math.round(
        treeWidth * treeDpr
    );

    treeCanvas.height = Math.round(
        treeHeight * treeDpr
    );

    treeCtx.setTransform(
        treeDpr, 0, 0, treeDpr, 0, 0
    );

    treeLayer.width = treeCanvas.width;
    treeLayer.height = treeCanvas.height;

    treeLayerCtx.setTransform(
        treeDpr, 0, 0, treeDpr, 0, 0
    );

    treeBranches = [];
    treeFlowers = [];
    fallingPetals = [];
    namePetals = [];

    treeCached = false;

    // Main trunk and branches

    createBranch(

        treeWidth / 2,

        treeHeight * 0.94,

        treeHeight * 0.29,

        -Math.PI / 2 - 0.08,

        treeWidth * 0.045,

        5,

        0.8

    );

    // Additional volume

    generateExtraBlossoms();

    // Personalized particle composition

    generateNamePetals();

    return true;
}

// ========================================
// 11.6 DRAW INDIVIDUAL FLOWERS
// ========================================

function drawTreeFlower(
    ctx, x, y, size,
    color, rotation, opacity
) {

    ctx.save();

    ctx.translate(x, y);
    ctx.rotate(rotation);

    ctx.globalAlpha = opacity;
    ctx.fillStyle = color;

    for (let i = 0; i < 5; i++) {

        const angle = i * Math.PI * 2 / 5;

        ctx.beginPath();

        ctx.ellipse(

            Math.cos(angle) * size * 0.55,
            Math.sin(angle) * size * 0.55,

            size * 0.65,
            size * 0.4,

            angle,

            0,
            Math.PI * 2

        );

        ctx.fill();
    }

    ctx.beginPath();

    ctx.arc(
        0, 0,
        size * 0.25,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = "#fff4fa";
    ctx.fill();

    ctx.restore();
}

// ========================================
// 11.7 DRAW TREE AND BLOSSOMS
// ========================================

function drawTreeStructure(ctx, elapsed) {

    // Magical background glow

    const glow = ctx.createRadialGradient(

        treeWidth / 2,
        treeHeight * 0.36,
        0,

        treeWidth / 2,
        treeHeight * 0.36,
        Math.max(treeWidth, treeHeight) * 0.65

    );

    glow.addColorStop(
        0,
        "rgba(255, 89, 158, 0.025)"
    );

    glow.addColorStop(
        1,
        "rgba(255, 89, 158, 0)"
    );

    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, treeWidth, treeHeight);


    // Glowing seed

    ctx.beginPath();

    ctx.arc(

        treeWidth / 2,
        treeHeight * 0.94,

        4,

        0,
        Math.PI * 2

    );

    ctx.fillStyle = "#ffb7d5";
    ctx.shadowBlur = 20;
    ctx.shadowColor = "#ff599e";

    ctx.fill();

    ctx.shadowBlur = 0;


    // Growing trunk and branches

    for (const branch of treeBranches) {

        const progress = treeClamp(

            (elapsed - branch.delay)
            / branch.duration

        );

        if (progress <= 0) continue;

        const eased =
            1 - Math.pow(1 - progress, 3);

        const x =
            branch.x +
            (branch.endX - branch.x) * eased;

        const y =
            branch.y +
            (branch.endY - branch.y) * eased;

        ctx.beginPath();

        ctx.moveTo(
            branch.x,
            branch.y
        );

        ctx.quadraticCurveTo(

            (branch.x + x) / 2
            + branch.curve * eased,

            (branch.y + y) / 2,

            x,
            y

        );

        ctx.lineWidth = Math.max(
            0.7,
            branch.thickness
        );

        ctx.lineCap = "round";

        const gradient = ctx.createLinearGradient(

            branch.x,
            branch.y,

            x,
            y

        );

        gradient.addColorStop(
            0,
            branch.depth > 2
                ? "#713b54"
                : "#ae6989"
        );

        gradient.addColorStop(
            1,
            branch.depth > 2
                ? "#b97795"
                : "#e4a0bc"
        );

        ctx.strokeStyle = gradient;

        ctx.stroke();
    }


    // Blooming flowers

    for (const flower of treeFlowers) {

        const progress = treeClamp(

            (elapsed - flower.delay) / 0.8

        );

        if (progress <= 0) continue;

        drawTreeFlower(

            ctx,

            flower.x,
            flower.y,

            flower.size * progress,

            flower.color,

            flower.rotation,

            progress * 0.92

        );
    }
}

// ========================================
// 11.8 FALLING PETALS
// ========================================

function createFallingPetal(x, y) {

    fallingPetals.push({

        x,
        y,

        vx: treeRandom(-1.5, 1.5),
        vy: treeRandom(0.4, 1.3),

        size: treeRandom(2, 5),

        rotation: treeRandom(0, Math.PI * 2),

        rotationSpeed: treeRandom(-0.04, 0.04),

        phase: treeRandom(0, Math.PI * 2),

        life: 1,

        color: flowerColors[
            Math.floor(
                Math.random() * flowerColors.length
            )
        ]

    });

    if (fallingPetals.length > 140) {
        fallingPetals.shift();
    }
}

function drawFallingPetals(time, delta) {

    fallingPetals = fallingPetals.filter(petal => {

        petal.x += (

            petal.vx +
            Math.sin(time + petal.phase) * 0.6

        ) * delta;

        petal.y += petal.vy * delta;

        petal.rotation +=
            petal.rotationSpeed * delta;

        if (petal.y > treeHeight * 0.8) {
            petal.life -= 0.012 * delta;
        }

        if (
            petal.life <= 0 ||
            petal.y > treeHeight + 10
        ) {
            return false;
        }

        treeCtx.save();

        treeCtx.translate(
            petal.x,
            petal.y
        );

        treeCtx.rotate(petal.rotation);

        treeCtx.globalAlpha =
            Math.max(0, petal.life);

        treeCtx.fillStyle = petal.color;

        treeCtx.beginPath();

        treeCtx.ellipse(

            0,
            0,

            petal.size,
            petal.size * 0.55,

            0,

            0,
            Math.PI * 2

        );

        treeCtx.fill();

        treeCtx.restore();

        return true;
    });
}

// ========================================
// 11.9 TOUCH INTERACTION
// ========================================

treeCanvas.addEventListener("pointerdown", event => {

    if (
        currentScene !== 2 ||
        treeStartTime === null
    ) return;

    const now = performance.now();

    if (
        !reducedMotion &&
        now - treeStartTime < 4500
    ) return;

    if (now - lastTreeTap < 200) return;

    const rect = treeCanvas.getBoundingClientRect();

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    if (y > treeHeight * 0.72) return;

    lastTreeTap = now;

    pop3();

    const amount = reducedMotion ? 0 : 40;

    for (let i = 0; i < amount; i++) {

        createFallingPetal(

            x + treeRandom(-30, 30),

            y + treeRandom(-30, 30)

        );
    }
});

// ========================================
// 11.10 DRAW PERSONALIZED PARTICLES
// ========================================

function drawNamePetals(elapsed, time) {

    if (elapsed < 6) return;

    const backgroundProgress = treeClamp(
        (elapsed - 6) / 2
    );

    // Subtle shadow for readable names

    treeCtx.save();

    treeCtx.translate(
        treeWidth / 2,
        treeHeight * 0.36
    );

    treeCtx.scale(
        treeWidth * 0.43,
        treeHeight * 0.30
    );

    const nameGlow = treeCtx.createRadialGradient(

        0, 0, 0,

        0, 0, 1

    );

    nameGlow.addColorStop(

        0,

        `rgba(8, 6, 13, ${0.88 * backgroundProgress})`

    );

    nameGlow.addColorStop(

        0.65,

        `rgba(8, 6, 13, ${0.68 * backgroundProgress})`

    );

    nameGlow.addColorStop(
        1,
        "rgba(8, 6, 13, 0)"
    );

    treeCtx.fillStyle = nameGlow;

    treeCtx.fillRect(-1, -1, 2, 2);

    treeCtx.restore();


    // David, heart and Jázmin

    for (const petal of namePetals) {

        const progress = treeClamp(

            (elapsed - petal.delay) / 2.6

        );

        if (progress <= 0) continue;

        const eased = treeEase(progress);

        const x =
            petal.startX +
            (petal.targetX - petal.startX) * eased;

        const y =
            petal.startY +
            (petal.targetY - petal.startY) * eased;

        const sparkle = reducedMotion

            ? 1

            : 0.85 + Math.sin(

                time * 0.003 + petal.phase

            ) * 0.15;

        treeCtx.globalAlpha =
            Math.min(1, progress * 2) * sparkle;

        treeCtx.fillStyle = petal.color;

        treeCtx.beginPath();

        treeCtx.arc(

            x,
            y,

            petal.size,

            0,
            Math.PI * 2

        );

        treeCtx.fill();
    }

    treeCtx.globalAlpha = 1;
}

// ========================================
// 11.11 MAIN TREE ANIMATION
// ========================================

function animateTree(time) {

    requestAnimationFrame(animateTree);

    if (currentScene !== 2) {

        treeStartTime = null;
        treeLastFrame = 0;

        return;
    }

    // Approximately 30 FPS

    if (
        treeLastFrame &&
        time - treeLastFrame < 30
    ) return;

    const delta = treeLastFrame

        ? Math.min(
            (time - treeLastFrame) / 16.67,
            3
        )

        : 1;

    treeLastFrame = time;

    if (

        treeStartTime === null ||

        treeWidth !== treeCanvas.clientWidth ||

        treeHeight !== treeCanvas.clientHeight

    ) {

        if (!initializeTree()) return;

        treeStartTime = time;
    }

    const elapsed = reducedMotion

        ? 12

        : (time - treeStartTime) / 1000;

    treeCtx.clearRect(

        0,
        0,

        treeWidth,
        treeHeight

    );


    // Cache the fully grown tree

    if (elapsed >= 6.5 && !treeCached) {

        treeLayerCtx.clearRect(

            0,
            0,

            treeWidth,
            treeHeight

        );

        drawTreeStructure(treeLayerCtx, 12);

        treeCached = true;
    }

    if (treeCached) {

        treeCtx.drawImage(

            treeLayer,

            0,
            0,

            treeWidth,
            treeHeight

        );

    } else {

        drawTreeStructure(
            treeCtx,
            elapsed
        );
    }


    // Natural falling blossoms

    if (

        !reducedMotion &&

        elapsed > 4.5 &&

        treeFlowers.length &&

        Math.random() < 0.30 * delta

    ) {

        const flower = treeFlowers[

            Math.floor(
                Math.random() * treeFlowers.length
            )

        ];

        createFallingPetal(

            flower.x,
            flower.y

        );
    }


    // Draw the personalized composition

    drawNamePetals(elapsed, time);


    // Petals floating in front of the names

    drawFallingPetals(
        time / 1000,
        delta
    );
}

// ========================================
// 11.12 INITIALIZE ANIMATION
// ========================================

requestAnimationFrame(animateTree);

// ========================================
// 12. OUR MAGICAL CONSTELLATION
// David & Jázmin
// ========================================

const constellationCanvas =
    document.getElementById("constellationCanvas");

const constellationCtx =
    constellationCanvas.getContext("2d");

let constellationWidth = 0;
let constellationHeight = 0;

let constellationStart = null;
let constellationLastFrame = 0;

let skyStars = [];
let shootingStars = [];
let connectionPulses = [];
let constellationBursts = [];

let lastConstellationTap = -10000;

const constellationRandom = (min, max) =>
    min + Math.random() * (max - min);

const constellationClamp = value =>
    Math.max(0, Math.min(1, value));

// ========================================
// 12.1 INITIALIZE THE SKY
// ========================================

function initializeConstellation() {

    constellationWidth =
        constellationCanvas.clientWidth;

    constellationHeight =
        constellationCanvas.clientHeight;

    if (!constellationWidth ||
        !constellationHeight) return false;

    const dpr = Math.min(
        window.devicePixelRatio || 1,
        2
    );

    constellationCanvas.width =
        Math.round(constellationWidth * dpr);

    constellationCanvas.height =
        Math.round(constellationHeight * dpr);

    constellationCtx.setTransform(
        dpr, 0, 0, dpr, 0, 0
    );

    skyStars = [];
    shootingStars = [];
    connectionPulses = [];
    constellationBursts = [];

    const amount =
        constellationWidth < 450 ? 100 : 170;

    for (let i = 0; i < amount; i++) {

        skyStars.push({

            x: Math.random() * constellationWidth,
            y: Math.random() * constellationHeight,

            size: constellationRandom(0.4, 1.7),

            opacity: constellationRandom(0.2, 0.9),

            phase: Math.random() * Math.PI * 2,

            speed: constellationRandom(0.5, 2),

            color: [
                "#fff4fa",
                "#c4b5fd",
                "#ffb7d5"
            ][Math.floor(Math.random() * 3)]

        });
    }

    return true;
}

// ========================================
// 12.2 POSITIONS OF OUR STARS
// ========================================

function getConstellationPositions() {

    return {

        david: {

            x: constellationWidth * 0.16,
            y: constellationHeight * 0.58

        },

        jazmin: {

            x: constellationWidth * 0.84,
            y: constellationHeight * 0.58

        },

        center: {

            x: constellationWidth * 0.5,
            y: constellationHeight * 0.37

        }

    };
}

// ========================================
// 12.3 DRAW THE STARRY SKY
// ========================================

function drawConstellationSky(time, elapsed) {

    const ctx = constellationCtx;

    const opacity =
        constellationClamp(elapsed / 1.5);

    const nebula = ctx.createRadialGradient(

        constellationWidth / 2,
        constellationHeight * 0.4,
        0,

        constellationWidth / 2,
        constellationHeight * 0.4,

        constellationWidth * 0.65

    );

    nebula.addColorStop(
        0,
        "rgba(25, 35, 75, 0.12)"
    );

    nebula.addColorStop(
        0.5,
        "rgba(18, 18, 40, 0.05)"
    );

    nebula.addColorStop(
        1,
        "rgba(8, 6, 13, 0)"
    );

    ctx.fillStyle = nebula;

    ctx.fillRect(
        0, 0,
        constellationWidth,
        constellationHeight
    );

    for (const star of skyStars) {

        const twinkle = reducedMotion

            ? 0.8

            : 0.65 + Math.sin(
                time * star.speed + star.phase
            ) * 0.35;

        ctx.globalAlpha =
            star.opacity * twinkle * opacity;

        ctx.fillStyle = star.color;

        ctx.beginPath();

        ctx.arc(
            star.x,
            star.y,
            star.size,
            0,
            Math.PI * 2
        );

        ctx.fill();
    }

    ctx.globalAlpha = 1;
}

// ========================================
// 12.4 DRAW A MAGICAL STAR
// ========================================

function drawMagicalStar(
    x, y, size, color, opacity, time
) {

    const ctx = constellationCtx;

    ctx.save();

    ctx.translate(x, y);

    ctx.globalAlpha = opacity;

    const pulse = reducedMotion

        ? 1

        : 1 + Math.sin(time * 2.5) * 0.12;

    ctx.scale(pulse, pulse);

    const halo = ctx.createRadialGradient(
        0, 0, 0,
        0, 0, size * 4
    );

    halo.addColorStop(0, color);
    halo.addColorStop(0.25, color + "66");
    halo.addColorStop(1, color + "00");

    ctx.fillStyle = halo;

    ctx.beginPath();

    ctx.arc(
        0, 0,
        size * 4,
        0,
        Math.PI * 2
    );

    ctx.fill();

    ctx.fillStyle = "#fff4fa";

    ctx.shadowColor = color;
    ctx.shadowBlur = 18;

    ctx.beginPath();

    for (let i = 0; i < 8; i++) {

        const angle =
            i * Math.PI / 4 - Math.PI / 2;

        const radius =
            i % 2 === 0 ? size : size * 0.24;

        const px = Math.cos(angle) * radius;
        const py = Math.sin(angle) * radius;

        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }

    ctx.closePath();
    ctx.fill();

    ctx.restore();
}

// ========================================
// 12.5 THE CONNECTION BETWEEN US
// ========================================

function getConnectionPoint(progress) {

    const positions = getConstellationPositions();

    const start = positions.david;
    const end = positions.jazmin;

    return {

        x: start.x + (end.x - start.x) * progress,

        y: start.y -
            Math.sin(progress * Math.PI) *
            constellationHeight * 0.47

    };
}

function drawStarConnection(elapsed) {

    if (elapsed < 2.8) return;

    const ctx = constellationCtx;

    const progress = constellationClamp(
        (elapsed - 2.8) / 2
    );

    const positions = getConstellationPositions();

    const gradient = ctx.createLinearGradient(

        positions.david.x, 0,
        positions.jazmin.x, 0

    );

    gradient.addColorStop(0, "#ffb7d5");
    gradient.addColorStop(0.5, "#a78bfa");
    gradient.addColorStop(1, "#ffb7d5");

    ctx.save();

    ctx.strokeStyle = gradient;

    ctx.lineWidth = 1.4;

    ctx.globalAlpha = 0.65;

    ctx.shadowColor = "#c4b5fd";
    ctx.shadowBlur = 10;

    ctx.setLineDash([3, 6]);

    ctx.beginPath();

    for (let i = 0; i <= 80; i++) {

        const point = getConnectionPoint(
            i / 80 * progress
        );

        if (i === 0) {

            ctx.moveTo(point.x, point.y);

        } else {

            ctx.lineTo(point.x, point.y);

        }
    }

    ctx.stroke();

    ctx.restore();
}

// ========================================
// 12.6 HEART CONSTELLATION
// ========================================

function getHeartConstellationPoints() {

    const center = getConstellationPositions().center;

    const size = Math.min(

        constellationWidth * 0.009,
        constellationHeight * 0.011

    );

    const points = [];

    const amount = 24;

    for (let i = 0; i < amount; i++) {

        const t = i / amount * Math.PI * 2;

        const x =
            16 * Math.pow(Math.sin(t), 3);

        const y =

            13 * Math.cos(t) -

            5 * Math.cos(2 * t) -

            2 * Math.cos(3 * t) -

            Math.cos(4 * t);

        points.push({

            x: center.x + x * size,
            y: center.y - y * size

        });
    }

    points.push(points[0]);

    return points;
}

function drawHeartConstellation(elapsed, time) {

    if (elapsed < 4.8) return;

    const ctx = constellationCtx;

    const points = getHeartConstellationPoints();

    const progress = constellationClamp(
        (elapsed - 4.8) / 3
    );

    const total = progress * (points.length - 1);

    ctx.save();

    ctx.strokeStyle = "#ffb7d5";

    ctx.lineWidth = 1.3;

    ctx.shadowColor = "#ff599e";
    ctx.shadowBlur = 12;

    ctx.globalAlpha = 0.7;

    ctx.beginPath();

    ctx.moveTo(points[0].x, points[0].y);

    for (let i = 1; i < points.length; i++) {

        if (i <= total) {

            ctx.lineTo(points[i].x, points[i].y);

        } else {

            const fraction = total - (i - 1);

            if (fraction > 0) {

                const previous = points[i - 1];

                ctx.lineTo(

                    previous.x +
                    (points[i].x - previous.x) *
                    fraction,

                    previous.y +
                    (points[i].y - previous.y) *
                    fraction

                );
            }

            break;
        }
    }

    ctx.stroke();

    ctx.restore();

    for (let i = 0; i < points.length - 1; i++) {

        if (i > total) break;

        const point = points[i];

        drawMagicalStar(

            point.x,
            point.y,

            i % 4 === 0 ? 3.3 : 1.8,

            i % 2 === 0
                ? "#ffb7d5"
                : "#c4b5fd",

            0.9,

            time + i * 0.2

        );
    }

    // A soft glow inside the completed heart

    if (progress >= 1) {

        const center =
            getConstellationPositions().center;

        const glow = ctx.createRadialGradient(

            center.x,
            center.y,
            0,

            center.x,
            center.y,

            constellationWidth * 0.17

        );

        glow.addColorStop(
            0,
            "rgba(255, 89, 158, 0.025)"
        );

        glow.addColorStop(
            1,
            "rgba(255, 89, 158, 0)"
        );

        ctx.fillStyle = glow;

        ctx.fillRect(

            0, 0,
            constellationWidth,
            constellationHeight

        );
    }
}

// ========================================
// 12.7 DRAW DAVID AND JÁZMIN
// ========================================

function drawOurStars(elapsed, time) {

    const ctx = constellationCtx;

    const positions = getConstellationPositions();

    const starSize = Math.min(
        constellationWidth * 0.038,
        19
    );

    const fontSize = Math.min(
        constellationWidth * 0.055,
        28
    );

    const people = [

        {

            position: positions.david,
            name: "David",
            country: "Spain",
            color: "#c4b5fd",
            delay: 0.8

        },

        {

            position: positions.jazmin,
            name: "Jázmin",
            country: "Hungary",
            color: "#ffb7d5",
            delay: 1.8

        }

    ];

    for (const person of people) {

        const opacity = constellationClamp(

            (elapsed - person.delay) / 1.2

        );

        if (opacity <= 0) continue;

        const { x, y } = person.position;

        drawMagicalStar(

            x,
            y,
            starSize,
            person.color,
            opacity,
            time

        );

        const labelOpacity = constellationClamp(

            (elapsed - person.delay - 0.8) / 1.2

        );

        ctx.save();

        ctx.globalAlpha = labelOpacity;

        ctx.textAlign = "center";

        ctx.font =
            `italic bold ${fontSize}px Georgia`;

        ctx.fillStyle = person.color;

        ctx.shadowColor = person.color;
        ctx.shadowBlur = 12;

        ctx.fillText(

            person.name,

            x,

            y + starSize + 25

        );

        ctx.shadowBlur = 0;

        ctx.font = "12px Georgia";

        ctx.fillStyle = "#c4b5d5";

        ctx.fillText(

            person.country,

            x,

            y + starSize + 44

        );

        ctx.restore();
    }
}

// ========================================
// 12.8 SHOOTING STARS
// ========================================

function createShootingStar() {

    shootingStars.push({

        x: constellationRandom(
            0,
            constellationWidth * 0.8
        ),

        y: constellationRandom(
            0,
            constellationHeight * 0.3
        ),

        vx: constellationRandom(3, 6),

        vy: constellationRandom(1.5, 3),

        life: 1

    });
}

function drawShootingStars(delta) {

    const ctx = constellationCtx;

    shootingStars = shootingStars.filter(star => {

        star.x += star.vx * delta;
        star.y += star.vy * delta;

        star.life -= 0.018 * delta;

        if (star.life <= 0) return false;

        const gradient = ctx.createLinearGradient(

            star.x,
            star.y,

            star.x - star.vx * 12,
            star.y - star.vy * 12

        );

        gradient.addColorStop(
            0,
            `rgba(255,244,250,${star.life})`
        );

        gradient.addColorStop(
            1,
            "rgba(167,139,250,0)"
        );

        ctx.strokeStyle = gradient;

        ctx.lineWidth = 1.8;

        ctx.beginPath();

        ctx.moveTo(star.x, star.y);

        ctx.lineTo(

            star.x - star.vx * 12,
            star.y - star.vy * 12

        );

        ctx.stroke();

        return true;
    });
}

// ========================================
// 12.9 MAGICAL PARTICLE BURSTS
// ========================================

function createConstellationBurst(x, y, color) {

    for (let i = 0; i < 25; i++) {

        const angle = Math.random() * Math.PI * 2;

        const speed =
            constellationRandom(0.5, 3);

        constellationBursts.push({

            x,
            y,

            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,

            size: constellationRandom(1, 3),

            life: 1,

            color

        });
    }

    if (constellationBursts.length > 150) {

        constellationBursts =
            constellationBursts.slice(-150);

    }
}

function drawConstellationBursts(delta) {

    const ctx = constellationCtx;

    constellationBursts =
        constellationBursts.filter(particle => {

            particle.x += particle.vx * delta;
            particle.y += particle.vy * delta;

            particle.life -= 0.018 * delta;

            if (particle.life <= 0) return false;

            ctx.globalAlpha = particle.life;

            ctx.fillStyle = particle.color;

            ctx.beginPath();

            ctx.arc(

                particle.x,
                particle.y,
                particle.size,

                0,
                Math.PI * 2

            );

            ctx.fill();

            return true;
        });

    ctx.globalAlpha = 1;
}

// ========================================
// 12.10 SEND LIGHT TO EACH OTHER
// ========================================

function sendConnectionPulse(direction, interactive) {

    connectionPulses.push({

        progress: 0,

        direction,

        interactive,

        color: direction === 1
            ? "#c4b5fd"
            : "#ffb7d5"

    });

    if (connectionPulses.length > 8) {

        connectionPulses.shift();

    }
}

function drawConnectionPulses(delta, time) {

    connectionPulses =
        connectionPulses.filter(pulse => {

            pulse.progress += 0.009 * delta;

            if (pulse.progress >= 1) {

                const positions =
                    getConstellationPositions();

                const target = pulse.direction === 1

                    ? positions.jazmin

                    : positions.david;

                createConstellationBurst(

                    target.x,
                    target.y,
                    pulse.color

                );

                if (pulse.interactive) pop2();

                return false;
            }

            const progress = pulse.direction === 1

                ? pulse.progress

                : 1 - pulse.progress;

            const point =
                getConnectionPoint(progress);

            drawMagicalStar(

                point.x,
                point.y,

                5,

                pulse.color,

                1,

                time

            );

            // Sparkling trail

            for (let i = 1; i <= 12; i++) {

                const trailProgress = progress -

                    i * 0.008 * pulse.direction;

                if (
                    trailProgress < 0 ||
                    trailProgress > 1
                ) continue;

                const trail =
                    getConnectionPoint(trailProgress);

                constellationCtx.globalAlpha =
                    1 - i / 13;

                constellationCtx.fillStyle =
                    pulse.color;

                constellationCtx.beginPath();

                constellationCtx.arc(

                    trail.x,
                    trail.y,

                    2.5 * (1 - i / 13),

                    0,
                    Math.PI * 2

                );

                constellationCtx.fill();
            }

            constellationCtx.globalAlpha = 1;

            return true;
        });
}

// ========================================
// 12.11 INTERACTIVE STARS
// ========================================

constellationCanvas.addEventListener(
    "pointerdown",
    event => {

        if (
            currentScene !== 3 ||
            constellationStart === null
        ) return;

        const now = performance.now();

        if (
            !reducedMotion &&
            now - constellationStart < 4800
        ) return;

        if (now - lastConstellationTap < 350) return;

        const rect =
            constellationCanvas.getBoundingClientRect();

        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const positions = getConstellationPositions();

        const distanceDavid = Math.hypot(

            x - positions.david.x,
            y - positions.david.y

        );

        const distanceJazmin = Math.hypot(

            x - positions.jazmin.x,
            y - positions.jazmin.y

        );

        if (
            distanceDavid > 50 &&
            distanceJazmin > 50
        ) return;

        lastConstellationTap = now;

        pop1();

        if (reducedMotion) return;

        if (distanceDavid < distanceJazmin) {

            createConstellationBurst(

                positions.david.x,
                positions.david.y,
                "#c4b5fd"

            );

            sendConnectionPulse(1, true);

        } else {

            createConstellationBurst(

                positions.jazmin.x,
                positions.jazmin.y,
                "#ffb7d5"

            );

            sendConnectionPulse(-1, true);

        }
    }
);

// ========================================
// 12.12 FINAL CONSTELLATION MESSAGE
// ========================================

function drawConstellationMessage(elapsed) {

    if (elapsed < 8) return;

    const ctx = constellationCtx;

    ctx.save();

    ctx.globalAlpha = constellationClamp(

        (elapsed - 8) / 2

    );

    ctx.textAlign = "center";

    ctx.font = `italic ${Math.min(

        constellationWidth * 0.044,
        22

    )}px Georgia`;

    ctx.fillStyle = "#fff4fa";

    ctx.shadowColor = "#a78bfa";
    ctx.shadowBlur = 10;

    ctx.fillText(

        "Two hearts, one universe.",

        constellationWidth / 2,

        constellationHeight * 0.91

    );

    ctx.restore();
}

// ========================================
// 12.13 MAIN ANIMATION
// ========================================

let lastAutomaticPulse = 0;

let automaticDirection = 1;

function animateConstellation(time) {

    requestAnimationFrame(animateConstellation);

    if (currentScene !== 3) {

        constellationStart = null;
        constellationLastFrame = 0;

        return;
    }

    if (
        constellationLastFrame &&
        time - constellationLastFrame < 30
    ) return;

    const delta = constellationLastFrame

        ? Math.min(

            (time - constellationLastFrame) / 16.67,
            3

        )

        : 1;

    constellationLastFrame = time;

    if (

        constellationStart === null ||

        constellationWidth !==
            constellationCanvas.clientWidth ||

        constellationHeight !==
            constellationCanvas.clientHeight

    ) {

        if (!initializeConstellation()) return;

        constellationStart = time;

        lastAutomaticPulse = 0;

        automaticDirection = 1;
    }

    const elapsed = reducedMotion

        ? 12

        : (time - constellationStart) / 1000;

    const seconds = time / 1000;

    constellationCtx.clearRect(

        0, 0,

        constellationWidth,
        constellationHeight

    );

    drawConstellationSky(seconds, elapsed);

    drawStarConnection(elapsed);

    drawHeartConstellation(elapsed, seconds);

    drawOurStars(elapsed, seconds);

    drawConstellationMessage(elapsed);


    // Occasional shooting stars

    if (

        !reducedMotion &&

        elapsed > 3 &&

        shootingStars.length < 3 &&

        Math.random() < 0.008 * delta

    ) {

        createShootingStar();

    }


    // Automatic connection between both stars

    if (

        !reducedMotion &&

        elapsed > 5 &&

        elapsed - lastAutomaticPulse > 4

    ) {

        sendConnectionPulse(

            automaticDirection,
            false

        );

        automaticDirection *= -1;

        lastAutomaticPulse = elapsed;

    }

    drawShootingStars(delta);

    drawConnectionPulses(delta, seconds);

    drawConstellationBursts(delta);
}

// ========================================
// 12.14 INITIALIZE ANIMATION
// ========================================

requestAnimationFrame(animateConstellation);


// ========================================
// 13. OUR TIME TOGETHER
// David & Jázmin
// ========================================

// September 5th, 2026
// Approximate starting time: 16:00 CEST

const relationshipStart = new Date(
    "2026-09-05T16:00:00+02:00"
);

const timerMonths = document.getElementById("months");
const timerDays = document.getElementById("days");
const timerHours = document.getElementById("hours");
const timerMinutes = document.getElementById("minutes");
const timerSeconds = document.getElementById("seconds");

const timerHeartsContainer =
    document.querySelector(".timer-hearts");


// ========================================
// 13.1 ANIMATE CHANGING NUMBERS
// ========================================

function updateTimerNumber(element, value, digits) {

    const formattedValue =
        String(value).padStart(digits, "0");

    if (element.textContent === formattedValue) {
        return;
    }

    element.textContent = formattedValue;

    if (currentScene !== 4 || reducedMotion) {
        return;
    }

    element.classList.remove("tick");

    void element.offsetWidth;

    element.classList.add("tick");
}

// ========================================
// 13.2 CALCULATE OUR TIME TOGETHER
// ========================================

function updateLoveTimer() {

    const now = new Date();

    // Calendar date and time in Madrid and Hungary
    const formatter = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/Madrid",
        year: "numeric",
        month: "numeric"
    });

    const parts = formatter.formatToParts(now);

    const year = Number(
        parts.find(p => p.type === "year").value
    );

    const month = Number(
        parts.find(p => p.type === "month").value
    );

    let months = Math.max(
        0,
        (year - 2026) * 12 + (month - 9)
    );

    // Calculate each monthly anniversary at 16:00
    function getMonthlyAnniversary(count) {

        const date = new Date(
            Date.UTC(2026, 8 + count, 5, 16)
        );

        const offsetFormatter = new Intl.DateTimeFormat(
            "en-GB",
            {
                timeZone: "Europe/Madrid",
                timeZoneName: "longOffset"
            }
        );

        const offset = offsetFormatter
            .formatToParts(date)
            .find(p => p.type === "timeZoneName")
            .value
            .replace("GMT", "");

        const dateString = date
            .toISOString()
            .slice(0, 19);

        return new Date(
            dateString + (offset || "+00:00")
        );
    }

    let anniversary = getMonthlyAnniversary(months);

    if (now < anniversary && months > 0) {

        months--;

        anniversary = getMonthlyAnniversary(months);
    }

    const difference = Math.max(
        0,
        now.getTime() - anniversary.getTime()
    );

    const totalSeconds = Math.floor(
        difference / 1000
    );

    const days = Math.floor(
        totalSeconds / 86400
    );

    const hours = Math.floor(
        (totalSeconds % 86400) / 3600
    );

    const minutes = Math.floor(
        (totalSeconds % 3600) / 60
    );

    const seconds = totalSeconds % 60;

    updateTimerNumber(timerMonths, months, 2);

    updateTimerNumber(timerDays, days, 2);

    updateTimerNumber(timerHours, hours, 2);

    updateTimerNumber(timerMinutes, minutes, 2);

    updateTimerNumber(timerSeconds, seconds, 2);
}

// ========================================
// 13.3 CREATE FLOATING HEARTS
// ========================================

function createTimerHeart() {

    if (currentScene !== 4 || reducedMotion) {
        return;
    }

    if (timerHeartsContainer.children.length >= 15) {
        return;
    }

    const heart = document.createElement("span");

    heart.className = "timer-floating-heart";

    heart.textContent =
        Math.random() > 0.5 ? "♡" : "♥";

    heart.style.left =
        `${Math.random() * 100}%`;

    heart.style.fontSize =
        `${10 + Math.random() * 16}px`;

    heart.style.color =
        Math.random() > 0.5
            ? "#ffb7d5"
            : "#a78bfa";

    heart.style.setProperty(

        "--duration",

        `${6 + Math.random() * 5}s`

    );

    heart.style.setProperty(

        "--drift",

        `${-60 + Math.random() * 120}px`

    );

    timerHeartsContainer.appendChild(heart);

    heart.addEventListener(

        "animationend",

        () => heart.remove(),

        { once: true }

    );
}


// ========================================
// 13.4 INITIALIZE THE LOVE TIMER
// ========================================

updateLoveTimer();

setInterval(updateLoveTimer, 1000);

setInterval(createTimerHeart, 850);

// ========================================
// 14. A LETTER FROM MY HEART
// ========================================

const loveEnvelope = document.getElementById("envelope");
const loveEnvelopeHint = document.getElementById("envelopeHint");
const loveLetter = document.getElementById("letter");
const loveLetterText = document.getElementById("letterText");
const loveLetterNext = document.getElementById("letterNext");
const letterDudu = document.getElementById("letterDudu");

const loveEnvelopeContainer =
    document.querySelector(".envelope-container");

let loveLetterOpened = false;
let loveLetterOpeningTimeout;
let loveLetterTypingTimeout;


// ========================================
// 14.1 LETTER CONTENT
// ========================================

const anniversaryLetterContent = `HAPPYYYY THREE MONTHSSSS, BABYYYYY ♡

I genuinely don't know how three months have already passed since we became a couple. It feels like time goes so fast when I'm with you, but at the same time, it feels like I've known you for so much longer. You have become such an important part of my everyday life, and I'm so happy that out of all the people in this world, we somehow found each other.

My love, I hope you know how much I appreciate every little thing about you. The way you care about me, the way you ask me if I've eaten, the way you want me to get enough sleep even when you miss me, the way you comfort me whenever I'm feeling sad or overthinking, and the way you always manage to make me laugh. Even the smallest things you do mean so much to me, probably more than you realize.

I still think about those 103 reasons you wrote about why you love me. Do you even understand how special that made me feel? Knowing that you took your time to write all those things about me made me incredibly happy. I could write hundreds of reasons why I love you too, and I would probably keep finding new ones every single day.

I love our good morning and good night messages, our random conversations, our silly stickers, the videos we send each other, our jokes, the way we tease each other, and all those little moments that might seem insignificant to other people but mean everything to me. I love how we can be romantic one moment and laugh about the most ridiculous thing the next. That's something I find so beautiful about us.

You're my beautiful girl, my sweetheart, my love, my princess, mi amor, and the girl who makes my ordinary days feel so much more special. I hope I make you feel as loved, appreciated, and cared for as you make me feel.

Sometimes I really wish Spain and Hungary were just a few streets away from each other. I wish I could see you whenever I wanted, go on little dates with you, bring you flowers, watch movies together, and experience all those ordinary things that become extraordinary when you're sharing them with someone you love.

But even with all those kilometres between us, I'm grateful for what we have. Every day we spend getting to know each other, sharing our thoughts, laughing together, and making new memories is another little chapter of our story. And I hope we have many, many more chapters waiting for us.

I also want you to know that I love you on your good days and your bad days. You don't always have to be cheerful or know exactly what to say. I want you to feel comfortable being yourself with me, because loving someone isn't just about sharing the beautiful moments. It's also about listening, understanding, being patient, and caring for each other when things aren't so easy.

I made this little universe for you because a simple happy anniversary message didn't feel like enough. I wanted to create something with my own hands, something you could explore, something that would make you smile and remind you of how much you mean to me. Every little detail, every animation, every star and every heart was made while thinking about you.

If the stars could carry my words across the heavens, I would ask each of them to whisper your name. If the moon could deliver letters, I would send you one every night, written with all the affection my heart could possibly hold. And if distance were a sea, I would dream of the day its shores finally brought us together.

And before this little letter comes to an end, I have one more surprise waiting for you. I wish I could be there today to place your favourite flowers in your hands, but until that beautiful day comes, I have made you something that will never wither, never lose its beauty, and will always bloom whenever you come back to it.

Happy three months, my beautiful Jázmin. Thank you for every smile, every sweet message, every laugh, and every beautiful memory we have created together.

I LOVE YOU SOOOOOOO MUCHHHHH BABYYYYYYYYY ♡♡♡`;


// ========================================
// 14.2 TYPEWRITER EFFECT
// ========================================

function typeAnniversaryLetter() {

    const paragraphs = anniversaryLetterContent
        .trim()
        .split(/\n\s*\n/);

    let index = 0;

    loveLetterText.textContent = "";

    function showFullLetter() {

        clearTimeout(loveLetterTypingTimeout);

        loveLetterText.textContent =
            anniversaryLetterContent.trim();

        loveLetterNext.classList.remove("hidden");

        loveLetter.onclick = null;
    }

    function showNextParagraph() {

        if (index >= paragraphs.length) {

            loveLetterNext.classList.remove("hidden");

            loveLetter.onclick = null;

            return;
        }

        const paragraph = document.createElement("p");

        paragraph.className = "letter-paragraph";

        paragraph.textContent = paragraphs[index];

        loveLetterText.appendChild(paragraph);

        index++;

        loveLetterTypingTimeout = setTimeout(
            showNextParagraph,
            1500
        );
    }

    if (reducedMotion) {

        showFullLetter();

        return;
    }

    loveLetter.onclick = showFullLetter;

    showNextParagraph();
}

// ========================================
// 14.3 OPEN THE ENVELOPE
// ========================================

function openAnniversaryLetter() {

    if (loveLetterOpened || currentScene !== 5) {
        return;
    }

    loveLetterOpened = true;

    pop2();

    loveEnvelope.classList.add("open");
    letterDudu.classList.add("fade-out");

    loveEnvelope.setAttribute("aria-expanded", "true");

    loveEnvelopeHint.textContent =
        "A letter written just for you ♡";

    loveLetterOpeningTimeout = setTimeout(() => {

        loveEnvelopeContainer.classList.add("hidden");

        loveEnvelopeHint.classList.add("hidden");

        letterDudu.classList.add("hidden");

        loveLetter.classList.remove("hidden");

        pop1();

        typeAnniversaryLetter();

    }, reducedMotion ? 0 : 2400);
}

loveEnvelope.addEventListener(
    "click",
    openAnniversaryLetter
);


// ========================================
// 14.4 RESET THE LETTER
// ========================================

function resetAnniversaryLetter() {

    clearTimeout(loveLetterOpeningTimeout);
    clearTimeout(loveLetterTypingTimeout);

    loveLetterOpened = false;

    loveEnvelope.classList.remove("open");

    loveEnvelope.setAttribute("aria-expanded", "false");

    loveEnvelopeContainer.classList.remove("hidden");

    loveEnvelopeHint.classList.remove("hidden");

    letterDudu.classList.remove("hidden", "fade-out");

    loveEnvelopeHint.textContent =
        "A little piece of my heart, sealed for you.";

    loveLetter.classList.add("hidden");

    loveLetterNext.classList.add("hidden");

    loveLetterText.textContent = "";
}

restartBtn.addEventListener(
    "click",
    resetAnniversaryLetter
);

// ========================================
// 15. OUR MAGICAL ASCII LILY BOUQUET
// Specially made for Jázmin
// ========================================

const bouquetCanvas =
    document.getElementById("bouquetCanvas");

const bouquetCtx =
    bouquetCanvas.getContext("2d");

const bouquetPoints = [];
const bouquetParticles = [];
const bouquetFloatingPetals = [];
const bouquetSparkles = [];

const bouquetASCII = ".,:;-=+*#%@";

let bouquetRotation = 0;
let bouquetTilt = 0;
let bouquetInertia = 0;
let bouquetFloat = 0;
let bouquetLastFrame = 0;
let bouquetStartTime = 0;

let bouquetDragging = false;
let bouquetLastX = 0;
let bouquetPointerStartX = 0;

let bouquetWidth = 0;
let bouquetHeight = 0;

let bouquetWasActive = false;


// ========================================
// 15.1 MATHEMATICAL UTILITIES
// ========================================

function bouquetRandom(min, max) {

    return min + Math.random() * (max - min);
}

function bouquetClamp(value, min, max) {

    return Math.max(min, Math.min(max, value));
}

function bouquetNormalize(vector) {

    const length = Math.hypot(
        vector.x,
        vector.y,
        vector.z
    ) || 1;

    return {
        x: vector.x / length,
        y: vector.y / length,
        z: vector.z / length
    };
}

function bouquetCross(a, b) {

    return {
        x: a.y * b.z - a.z * b.y,
        y: a.z * b.x - a.x * b.z,
        z: a.x * b.y - a.y * b.x
    };
}

function addBouquetPoint(
    x, y, z, color, brightness = 0.8
) {

    bouquetPoints.push({
        x,
        y,
        z,
        color,
        brightness
    });
}


// ========================================
// 15.2 CREATE THREE-DIMENSIONAL LILIES
// ========================================

function createASCIILily(
    cx, cy, cz, size, direction, phase
) {

    const normal = bouquetNormalize(direction);

    const axisU = bouquetNormalize(
        bouquetCross(
            { x: 0, y: 1, z: 0 },
            normal
        )
    );

    const axisV = bouquetNormalize(
        bouquetCross(normal, axisU)
    );

    function localPoint(x, y, z, color, brightness) {

        addBouquetPoint(

            cx + (
                axisU.x * x +
                axisV.x * y +
                normal.x * z
            ) * size,

            cy + (
                axisU.y * x +
                axisV.y * y +
                normal.y * z
            ) * size,

            cz + (
                axisU.z * x +
                axisV.z * y +
                normal.z * z
            ) * size,

            color,

            brightness
        );
    }


    // Six curved lily petals

    for (let petal = 0; petal < 6; petal++) {

        const angle =
            petal * Math.PI / 3 + phase;

        const petalLength =
            petal % 2 === 0 ? 1 : 0.92;

        for (let i = 0; i <= 42; i++) {

            const t = i / 42;

            const radius =
                0.06 + t * petalLength;

            const petalWidth =
                0.27 *
                Math.pow(
                    Math.sin(Math.PI * t),
                    0.85
                );

            for (let j = 0; j <= 22; j++) {

                const side = j / 22 * 2 - 1;

                const lateral =
                    side * petalWidth;

                // Petal curvature and curled edges

                const depth =

                    0.42 *
                    Math.sin(t * Math.PI * 0.95)

                    - 0.42 * Math.pow(t, 3)

                    + Math.pow(
                        Math.abs(side), 2
                    ) * 0.12

                    * Math.sin(t * Math.PI);

                const x =

                    Math.cos(angle) * radius

                    - Math.sin(angle) * lateral;

                const y =

                    Math.sin(angle) * radius

                    + Math.cos(angle) * lateral;


                // Pink central stripe and pale edges

                let color;

                if (Math.abs(side) < 0.2) {

                    color = "#ff91ba";

                } else if (Math.abs(side) < 0.48) {

                    color = "#ffc1d9";

                } else {

                    color = "#fff0f5";
                }

                if (t < 0.15) {

                    color = "#d9e8a7";
                }

                // Small natural lily freckles

                if (
                    t > 0.2 &&
                    t < 0.65 &&
                    Math.abs(side) < 0.65 &&
                    Math.random() < 0.045
                ) {

                    color = "#bc527c";
                }

                const brightness =

                    0.65 +

                    Math.sin(t * Math.PI) * 0.25

                    - Math.abs(side) * 0.08;

                localPoint(
                    x, y, depth,
                    color,
                    brightness
                );
            }
        }
    }


    // Six golden stamens

    for (let stamen = 0; stamen < 6; stamen++) {

        const angle =
            stamen * Math.PI / 3 + phase + 0.25;

        for (let i = 0; i <= 28; i++) {

            const t = i / 28;

            const radius = 0.09 + t * 0.22;

            localPoint(

                Math.cos(angle) * radius,

                Math.sin(angle) * radius,

                t * 0.72,

                "#f5dfa4",

                0.95
            );
        }

        // Golden anthers

        for (let i = 0; i < 35; i++) {

            localPoint(

                Math.cos(angle) * 0.31
                    + bouquetRandom(-0.055, 0.055),

                Math.sin(angle) * 0.31
                    + bouquetRandom(-0.055, 0.055),

                0.72
                    + bouquetRandom(-0.035, 0.035),

                "#e5b467",

                0.95
            );
        }
    }


    // Central pistil

    for (let i = 0; i <= 35; i++) {

        localPoint(

            0,

            0,

            i / 35 * 0.85,

            "#d9e8a7",

            1
        );
    }
}


// ========================================
// 15.3 CREATE STEMS
// ========================================

function createBouquetStem(flower) {

    for (let i = 0; i <= 100; i++) {

        const t = i / 100;

        const x =

            flower.x * (1 - t)

            + flower.x * 0.08 * t;

        const y =

            flower.y * (1 - t)

            - 2.85 * t;

        const z =

            flower.z * (1 - t)

            + flower.z * 0.1 * t;

        for (let j = 0; j < 8; j++) {

            const angle =
                j / 8 * Math.PI * 2;

            addBouquetPoint(

                x + Math.cos(angle) * 0.035,

                y,

                z + Math.sin(angle) * 0.035,

                j % 2 === 0
                    ? "#79a77e"
                    : "#426d50",

                0.8
            );
        }
    }
}


// ========================================
// 15.4 CREATE LONG LILY LEAVES
// ========================================

function createBouquetLeaf(
    x, y, z, angle, length
) {

    for (let i = 0; i <= 35; i++) {

        const t = i / 35;

        const leafWidth =

            Math.sin(t * Math.PI) * 0.13;

        for (let j = 0; j <= 10; j++) {

            const side = j / 10 * 2 - 1;

            const lateral = side * leafWidth;

            const radius = t * length;

            addBouquetPoint(

                x + Math.cos(angle) * radius
                    - Math.sin(angle) * lateral,

                y + t * 0.85
                    + Math.sin(t * Math.PI) * 0.18,

                z + Math.sin(angle) * radius
                    + Math.cos(angle) * lateral,

                Math.abs(side) < 0.15
                    ? "#b3d5a5"
                    : "#689b70",

                0.65 + (1 - Math.abs(side)) * 0.25
            );
        }
    }
}


// ========================================
// 15.5 CREATE PINK RIBBON
// ========================================

function createBouquetRibbon() {

    // Ribbon wrapped around the stems

    for (let i = 0; i <= 100; i++) {

        const angle = i / 100 * Math.PI * 2;

        for (let j = 0; j <= 15; j++) {

            addBouquetPoint(

                Math.cos(angle) * 0.25,

                -2.05 + j / 15 * 0.23,

                Math.sin(angle) * 0.25,

                "#ff9bc4",

                0.9
            );
        }
    }


    // Two ribbon loops

    for (const side of [-1, 1]) {

        for (let i = 0; i <= 65; i++) {

            const t = i / 65;

            const angle = t * Math.PI * 2;

            for (let j = 0; j <= 12; j++) {

                const w = j / 12 * 2 - 1;

                addBouquetPoint(

                    side * (
                        0.12 +
                        Math.sin(Math.PI * t) * 0.7
                    ),

                    -1.95
                        + Math.sin(angle) * 0.22
                        + w * 0.085,

                    0.28
                        + Math.sin(Math.PI * t) * 0.15,

                    j % 3 === 0
                        ? "#ffd0e3"
                        : "#f37eaf",

                    0.9
                );
            }
        }


        // Hanging ribbon tails

        for (let i = 0; i <= 40; i++) {

            const t = i / 40;

            for (let j = 0; j <= 12; j++) {

                addBouquetPoint(

                    side * (
                        0.1 +
                        t * 0.43
                    ) + (j / 12 - 0.5) * 0.15,

                    -2.02 - t * 0.82,

                    0.3 + Math.sin(t * Math.PI) * 0.1,

                    "#ffb7d5",

                    0.85
                );
            }
        }
    }


    // Central knot

    for (let i = 0; i < 250; i++) {

        const a = bouquetRandom(0, Math.PI * 2);

        const b = bouquetRandom(0, Math.PI);

        addBouquetPoint(

            Math.cos(a) * Math.sin(b) * 0.17,

            -1.95 + Math.cos(b) * 0.13,

            0.34 + Math.sin(a) * Math.sin(b) * 0.12,

            "#ffd0e3",

            1
        );
    }
}

// ========================================
// 15.6 BUILD THE ENTIRE BOUQUET
// ========================================

function generateLilyBouquet() {

    bouquetPoints.length = 0;

    const flowers = [

        {
            x: 0,
            y: 1.65,
            z: 0.15,
            size: 0.95,
            direction: { x: 0, y: 0.3, z: 1 }
        },

        {
            x: -1.02,
            y: 0.95,
            z: 0.25,
            size: 0.87,
            direction: { x: -0.5, y: 0.2, z: 1 }
        },

        {
            x: 1.02,
            y: 0.95,
            z: 0.25,
            size: 0.87,
            direction: { x: 0.5, y: 0.2, z: 1 }
        },

        {
            x: -0.65,
            y: 0.05,
            z: 0.9,
            size: 0.78,
            direction: { x: -0.2, y: 0.1, z: 1 }
        },

        {
            x: 0.65,
            y: 0.05,
            z: 0.9,
            size: 0.78,
            direction: { x: 0.2, y: 0.1, z: 1 }
        },

        {
            x: -0.75,
            y: 1.15,
            z: -0.85,
            size: 0.8,
            direction: { x: -0.5, y: 0.4, z: -1 }
        },

        {
            x: 0.75,
            y: 1.15,
            z: -0.85,
            size: 0.8,
            direction: { x: 0.5, y: 0.4, z: -1 }
        }
    ];

    flowers.forEach((flower, index) => {

        createBouquetStem(flower);

        createASCIILily(

            flower.x,
            flower.y,
            flower.z,
            flower.size,
            flower.direction,
            index * 0.37
        );
    });


    // Leaves distributed around the bouquet

    for (let i = 0; i < 16; i++) {

        createBouquetLeaf(

            bouquetRandom(-0.35, 0.35),

            bouquetRandom(-1.9, -0.25),

            bouquetRandom(-0.25, 0.25),

            i * Math.PI * 2 / 16,

            bouquetRandom(0.65, 1.25)
        );
    }

    createBouquetRibbon();
}


// ========================================
// 15.7 RESIZE CANVAS
// ========================================

function resizeBouquetCanvas() {

    const rect =
        bouquetCanvas.getBoundingClientRect();

    if (!rect.width || !rect.height) {
        return;
    }

    const dpr = Math.min(
        window.devicePixelRatio || 1,
        2
    );

    bouquetWidth = rect.width;
    bouquetHeight = rect.height;

    bouquetCanvas.width =
        Math.round(bouquetWidth * dpr);

    bouquetCanvas.height =
        Math.round(bouquetHeight * dpr);

    bouquetCtx.setTransform(
        dpr, 0, 0, dpr, 0, 0
    );
}


// ========================================
// 15.8 PROJECT 3D POINTS ONTO THE SCREEN
// ========================================

function renderLilyBouquet() {

    const w = bouquetWidth;
    const h = bouquetHeight;

    bouquetCtx.clearRect(0, 0, w, h);

    const fontSize = w < 450 ? 6.5 : 8;

    const cellWidth = fontSize * 0.62;
    const cellHeight = fontSize * 0.95;

    const scale = Math.min(
        w / 4.9,
        h / 5.9
    );

    const cosY = Math.cos(bouquetRotation);
    const sinY = Math.sin(bouquetRotation);

    const cosX = Math.cos(bouquetTilt);
    const sinX = Math.sin(bouquetTilt);

    const grid = new Map();

    const cameraDistance = 9;

    for (const point of bouquetPoints) {

        // Rotate around vertical axis

        const rx =
            point.x * cosY + point.z * sinY;

        const rz =
            -point.x * sinY + point.z * cosY;

        // Slight vertical inclination

        const ry =
            point.y * cosX - rz * sinX;

        const depth =
            point.y * sinX + rz * cosX;

        // Perspective projection

        const perspective =

            cameraDistance /

            (cameraDistance - depth);

        const sx =

            w / 2 +

            rx * scale * perspective;

        const sy =

            h / 2 -

            (ry + 0.2) * scale * perspective;

            + bouquetFloat;

        if (
            sx < 0 || sx >= w ||
            sy < 0 || sy >= h
        ) {
            continue;
        }

        const gx = Math.round(sx / cellWidth);

        const gy = Math.round(sy / cellHeight);

        const key = gx + "," + gy;

        const existing = grid.get(key);

        // Only display the nearest surface

        if (!existing || depth > existing.depth) {

            const light = bouquetClamp(

                point.brightness *
                (0.85 + depth * 0.065),

                0.15,

                1
            );

            grid.set(key, {

                x: gx * cellWidth,

                y: gy * cellHeight,

                depth,

                color: point.color,

                light
            });
        }
    }


    // Draw the ASCII characters

    bouquetCtx.font =
        `${fontSize}px monospace`;

    bouquetCtx.textAlign = "center";

    bouquetCtx.textBaseline = "middle";

    for (const cell of grid.values()) {

        const index = Math.floor(

            cell.light *

            (bouquetASCII.length - 1)
        );

        bouquetCtx.fillStyle = cell.color;

        bouquetCtx.globalAlpha =
            0.5 + cell.light * 0.5;

        bouquetCtx.fillText(

            bouquetASCII[index],

            cell.x,

            cell.y
        );
    }

    bouquetCtx.globalAlpha = 1;
}


// ========================================
// 15.9 MAGICAL FLOWER PARTICLES
// ========================================

function createBouquetBurst(x, y) {

    for (let i = 0; i < 35; i++) {

        const angle =
            bouquetRandom(0, Math.PI * 2);

        const speed =
            bouquetRandom(0.5, 2.5);

        bouquetParticles.push({

            x,
            y,

            vx: Math.cos(angle) * speed,

            vy: Math.sin(angle) * speed - 1,

            life: 1,

            size: bouquetRandom(8, 15),

            symbol:
                Math.random() > 0.5 ? "♡" : "✦",

            color:
                Math.random() > 0.5
                    ? "#ffb7d5"
                    : "#fff0f5"
        });
    }

    if (bouquetParticles.length > 100) {

        bouquetParticles.splice(

            0,

            bouquetParticles.length - 100
        );
    }
}

function drawBouquetParticles() {

    for (
        let i = bouquetParticles.length - 1;
        i >= 0;
        i--
    ) {

        const p = bouquetParticles[i];

        p.x += p.vx;
        p.y += p.vy;

        p.vy += 0.015;

        p.life -= 0.018;

        if (p.life <= 0) {

            bouquetParticles.splice(i, 1);

            continue;
        }

        bouquetCtx.globalAlpha = p.life;

        bouquetCtx.fillStyle = p.color;

        bouquetCtx.font =
            `${p.size}px Georgia`;

        bouquetCtx.fillText(
            p.symbol, p.x, p.y
        );
    }

    bouquetCtx.globalAlpha = 1;
}

// ========================================
// 15.9.1 FLOATING LILY PETALS
// ========================================

function drawBouquetFloatingPetals(delta) {

    if (reducedMotion) return;

    if (
        bouquetFloatingPetals.length < 24 &&
        Math.random() < delta * 5
    ) {

        bouquetFloatingPetals.push({

            x: bouquetRandom(0, bouquetWidth),

            y: -15,

            size: bouquetRandom(3, 7),

            speed: bouquetRandom(15, 35),

            rotation: bouquetRandom(0, Math.PI * 2),

            rotationSpeed: bouquetRandom(-1, 1),

            phase: bouquetRandom(0, Math.PI * 2),

            opacity: bouquetRandom(0.25, 0.65),

            color: Math.random() > 0.5
                ? "#ffb7d5"
                : "#fff0f5"
        });
    }

    for (
        let i = bouquetFloatingPetals.length - 1;
        i >= 0;
        i--
    ) {

        const p = bouquetFloatingPetals[i];

        p.y += p.speed * delta;

        p.phase += delta * 1.5;

        p.x += Math.sin(p.phase) * 12 * delta;

        p.rotation += p.rotationSpeed * delta;

        if (p.y > bouquetHeight + 20) {

            bouquetFloatingPetals.splice(i, 1);

            continue;
        }

        bouquetCtx.save();

        bouquetCtx.translate(p.x, p.y);

        bouquetCtx.rotate(p.rotation);

        bouquetCtx.globalAlpha = p.opacity;

        bouquetCtx.fillStyle = p.color;

        bouquetCtx.beginPath();

        bouquetCtx.moveTo(0, -p.size);

        bouquetCtx.bezierCurveTo(
            p.size,
            -p.size * 0.5,
            p.size * 0.7,
            p.size * 0.5,
            0,
            p.size
        );

        bouquetCtx.bezierCurveTo(
            -p.size * 0.7,
            p.size * 0.5,
            -p.size,
            -p.size * 0.5,
            0,
            -p.size
        );

        bouquetCtx.fill();

        bouquetCtx.restore();
    }
}

// ========================================
// 15.9.2 MAGICAL BOUQUET SPARKLES
// ========================================

function drawBouquetSparkles(delta) {

    if (reducedMotion) return;

    if (
        bouquetSparkles.length < 18 &&
        Math.random() < delta * 7
    ) {

        bouquetSparkles.push({

            x: bouquetRandom(
                bouquetWidth * 0.18,
                bouquetWidth * 0.82
            ),

            y: bouquetRandom(
                bouquetHeight * 0.08,
                bouquetHeight * 0.65
            ),

            size: bouquetRandom(2, 5),

            life: 0,

            duration: bouquetRandom(1.2, 2.5),

            color: Math.random() > 0.5
                ? "#fff4fa"
                : "#ffb7d5"
        });
    }

    for (
        let i = bouquetSparkles.length - 1;
        i >= 0;
        i--
    ) {

        const s = bouquetSparkles[i];

        s.life += delta;

        if (s.life >= s.duration) {

            bouquetSparkles.splice(i, 1);

            continue;
        }

        const progress = s.life / s.duration;

        const glow = Math.sin(progress * Math.PI);

        const size = s.size * glow;

        bouquetCtx.save();

        bouquetCtx.translate(s.x, s.y);

        bouquetCtx.globalAlpha = glow * 0.85;

        bouquetCtx.fillStyle = s.color;

        bouquetCtx.shadowColor = s.color;

        bouquetCtx.shadowBlur = 12 * glow;

        bouquetCtx.beginPath();

        bouquetCtx.moveTo(0, -size);

        bouquetCtx.lineTo(size * 0.22, -size * 0.22);

        bouquetCtx.lineTo(size, 0);

        bouquetCtx.lineTo(size * 0.22, size * 0.22);

        bouquetCtx.lineTo(0, size);

        bouquetCtx.lineTo(-size * 0.22, size * 0.22);

        bouquetCtx.lineTo(-size, 0);

        bouquetCtx.lineTo(-size * 0.22, -size * 0.22);

        bouquetCtx.closePath();

        bouquetCtx.fill();

        bouquetCtx.restore();
    }
}

// ========================================
// 15.10 TOUCH AND DRAG INTERACTION
// ========================================

bouquetCanvas.addEventListener(
    "pointerdown",
    event => {

        if (currentScene !== 6) {
            return;
        }

        bouquetDragging = true;

        bouquetInertia = 0;

        bouquetLastX = event.clientX;

        bouquetPointerStartX = event.clientX;

        bouquetCanvas.setPointerCapture(
            event.pointerId
        );
    }
);

bouquetCanvas.addEventListener(
    "pointermove",
    event => {

        if (!bouquetDragging) {
            return;
        }

        const difference =
            event.clientX - bouquetLastX;

        bouquetRotation += difference * 0.012;

        bouquetInertia = bouquetClamp(
            difference * 0.018,
            -0.35,
            0.35
        );

        bouquetLastX = event.clientX;
    }
);

bouquetCanvas.addEventListener(
    "pointerup",
    event => {

        if (!bouquetDragging) {
            return;
        }

        bouquetDragging = false;

        const movement = Math.abs(

            event.clientX - bouquetPointerStartX
        );

        if (movement < 8) {

            const rect =
                bouquetCanvas.getBoundingClientRect();

            if (!reducedMotion) {

                createBouquetBurst(

                    event.clientX - rect.left,

                    event.clientY - rect.top
                );
            }

            pop3();
        }
    }
);

bouquetCanvas.addEventListener(
    "pointercancel",
    () => {

        bouquetDragging = false;
    }
);

bouquetCanvas.addEventListener(
    "lostpointercapture",
    () => {

        bouquetDragging = false;
    }
);


// ========================================
// 15.11 ANIMATE THE BOUQUET
// ========================================

function animateLilyBouquet(timestamp) {

    requestAnimationFrame(animateLilyBouquet);

    // Only animate while scene 7 is visible

    if (currentScene !== 6) {

        bouquetWasActive = false;

        return;
    }

    if (!bouquetWasActive) {

        resizeBouquetCanvas();

        bouquetRotation = 0;

        bouquetTilt = 0.06;

        bouquetStartTime = timestamp;

        bouquetLastFrame = timestamp;

        bouquetParticles.length = 0;

        bouquetFloatingPetals.length = 0;

        bouquetSparkles.length = 0;

        bouquetWasActive = true;
    }

    // Limit rendering to approximately 30 FPS

    if (timestamp - bouquetLastFrame < 33) {
        return;
    }

    const delta = Math.min(

        (timestamp - bouquetLastFrame) / 1000,

        0.1
    );

    bouquetLastFrame = timestamp;

    const elapsed =

        (timestamp - bouquetStartTime) / 1000;

    if (!bouquetDragging && !reducedMotion) {

        bouquetRotation += delta * 1.2;

        bouquetRotation += bouquetInertia * delta * 30;

        bouquetInertia *= Math.pow(0.94, delta * 30);

        if (Math.abs(bouquetInertia) < 0.001) {

            bouquetInertia = 0;
        }
    } 

    if (!reducedMotion) {

        bouquetTilt =

            0.06 +

            Math.sin(elapsed * 0.5) * 0.035;

            bouquetFloat = Math.sin(elapsed * 1.4) * 9;

    }

    renderLilyBouquet();

    drawBouquetFloatingPetals(delta);

    drawBouquetSparkles(delta);

    drawBouquetParticles();
}


// ========================================
// 15.12 INITIALIZE THE BOUQUET
// ========================================

generateLilyBouquet();

window.addEventListener(
    "resize",
    resizeBouquetCanvas
);

requestAnimationFrame(animateLilyBouquet);

// ========================================
// 16. OUR FOREVER - THE GRAND FINALE
// David & Jázmin
// ========================================

const finalCanvas =
    document.getElementById("finalCanvas");

const finalCtx =
    finalCanvas.getContext("2d");

const finalMessage =
    document.getElementById("finalMessage");

const finalParticles = [];
const finalStars = [];
const finalBursts = [];
const finalShootingStars = [];

let finalWidth = 0;
let finalHeight = 0;

let finalStartTime = 0;
let finalLastFrame = 0;

let finalWasActive = false;
let finalCelebrated = false;
let finalLastTap = 0;

const finalColors = [
    "#ff599e",
    "#ff91ba",
    "#ffb7d5",
    "#fff4fa",
    "#c4b5fd",
    "#a78bfa"
];

// ========================================
// 16.1 MATHEMATICAL UTILITIES
// ========================================

function finalRandom(min, max) {

    return min + Math.random() * (max - min);
}

function finalClamp(value, min, max) {

    return Math.max(min, Math.min(max, value));
}

function finalEase(t) {

    t = finalClamp(t, 0, 1);

    return t * t * (3 - 2 * t);
}

// ========================================
// 16.2 RESIZE THE CANVAS
// ========================================

function resizeFinalCanvas() {

    const rect =
        finalCanvas.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    const dpr = Math.min(
        window.devicePixelRatio || 1,
        2
    );

    finalWidth = rect.width;
    finalHeight = rect.height;

    finalCanvas.width =
        Math.round(finalWidth * dpr);

    finalCanvas.height =
        Math.round(finalHeight * dpr);

    finalCtx.setTransform(
        dpr, 0, 0, dpr, 0, 0
    );
}

// ========================================
// 16.3 GENERATE THE PARTICLE HEART
// ========================================

function generateFinalHeart() {

    finalParticles.length = 0;

    const count =
        finalWidth < 450 ? 1600 : 2800;

    for (let i = 0; i < count; i++) {

        const angle =
            finalRandom(0, Math.PI * 2);

        // Heart-shaped mathematical curve

        const x =
            16 * Math.pow(Math.sin(angle), 3);

        const y =
            13 * Math.cos(angle)
            - 5 * Math.cos(2 * angle)
            - 2 * Math.cos(3 * angle)
            - Math.cos(4 * angle);

        // Most particles concentrate near the edges

        const radius =
            Math.random() < 0.7
                ? finalRandom(0.82, 1)
                : finalRandom(0.12, 0.82);

        finalParticles.push({

            targetX: x * radius,

            targetY: y * radius,

            startX: finalRandom(-0.2, 1.2),

            startY: finalRandom(-0.2, 1.2),

            size: finalRandom(0.6, 1.8),

            phase: finalRandom(0, Math.PI * 2),

            delay: finalRandom(0, 0.9),

            speed: finalRandom(0.6, 1.8),

            color: finalColors[
                Math.floor(
                    Math.random() * finalColors.length
                )
            ]
        });
    }
}

// ========================================
// 16.4 GENERATE THE STARFIELD
// ========================================

function generateFinalStars() {

    finalStars.length = 0;

    const count =
        finalWidth < 450 ? 75 : 130;

    for (let i = 0; i < count; i++) {

        finalStars.push({

            x: Math.random(),

            y: Math.random(),

            size: finalRandom(0.4, 1.5),

            phase: finalRandom(0, Math.PI * 2),

            speed: finalRandom(0.5, 2),

            opacity: finalRandom(0.15, 0.65)
        });
    }
}

function drawFinalStars(elapsed) {

    for (const star of finalStars) {

        const twinkle =
            0.65 +
            Math.sin(
                elapsed * star.speed + star.phase
            ) * 0.35;

        finalCtx.globalAlpha =
            star.opacity * twinkle;

        finalCtx.fillStyle = "#fff4fa";

        finalCtx.beginPath();

        finalCtx.arc(

            star.x * finalWidth,

            star.y * finalHeight,

            star.size,

            0,

            Math.PI * 2
        );

        finalCtx.fill();
    }

    finalCtx.globalAlpha = 1;
}

// ========================================
// 16.5 DRAW THE MAGICAL HEART
// ========================================

function drawFinalHeart(elapsed) {

    const w = finalWidth;
    const h = finalHeight;

    const cx = w / 2;
    const cy = h * 0.47;

    const scale = Math.min(
        w / 37,
        h / 35
    );

    const heartbeat = elapsed > 8 && !reducedMotion

        ? 1
            + Math.pow(
                Math.max(
                    0,
                    Math.sin(elapsed * 3.2)
                ),
                8
            ) * 0.045

        : 1;

    const tapBoost = reducedMotion

        ? 0

        : Math.max(
            0,
            1 - (
                performance.now() - finalLastTap
            ) / 700
        ) * 0.08;

    const heartScale =
        scale * (heartbeat + tapBoost);


    // Soft pink aura

    const auraOpacity =
        finalEase((elapsed - 2) / 3) * 0.12;

    const aura = finalCtx.createRadialGradient(

        cx, cy, 0,

        cx, cy,

        Math.min(w, h) * 0.48
    );

    aura.addColorStop(
        0,
        `rgba(255, 89, 158, ${auraOpacity})`
    );

    aura.addColorStop(
        0.5,
        `rgba(167, 139, 250, ${auraOpacity * 0.35})`
    );

    aura.addColorStop(
        1,
        "rgba(255, 89, 158, 0)"
    );

    finalCtx.fillStyle = aura;

    finalCtx.fillRect(0, 0, w, h);


    // Move particles into the heart

    for (const p of finalParticles) {

        const progress = finalEase(

            (elapsed - 2 - p.delay) / 3
        );

        const targetX =
            cx + p.targetX * heartScale;

        const targetY =
            cy - p.targetY * heartScale;

        const driftX = reducedMotion

            ? 0

            : Math.sin(
                elapsed * p.speed + p.phase
            ) * 1.5;

        const driftY = reducedMotion

            ? 0

            : Math.cos(
                elapsed * p.speed + p.phase
            ) * 1.5;

        const x =

            p.startX * w * (1 - progress)

            + targetX * progress

            + driftX;

        const y =

            p.startY * h * (1 - progress)

            + targetY * progress

            + driftY;

        const twinkle =

            0.75 +

            Math.sin(
                elapsed * 2 + p.phase
            ) * 0.25;

        finalCtx.globalAlpha =

            (0.25 + progress * 0.65)

            * twinkle;

        finalCtx.fillStyle = p.color;

        finalCtx.beginPath();

        finalCtx.arc(

            x,

            y,

            p.size,

            0,

            Math.PI * 2
        );

        finalCtx.fill();
    }

    finalCtx.globalAlpha = 1;
}

// ========================================
// 16.6 REVEAL OUR NAMES
// ========================================

function drawFinalNames(elapsed) {

    if (elapsed < 5) return;

    const w = finalWidth;
    const h = finalHeight;

    const cx = w / 2;
    const cy = h * 0.47;

    const opacity =
        finalEase((elapsed - 5) / 3);

    const fontSize = Math.min(
        36,
        w * 0.066
    );

    finalCtx.save();

    finalCtx.globalAlpha = opacity;

    // Dark glow behind the names

    const shadow = finalCtx.createRadialGradient(

        cx, cy, 0,

        cx, cy, w * 0.38
    );

    shadow.addColorStop(
        0,
        "rgba(8, 6, 13, 0.94)"
    );

    shadow.addColorStop(
        0.55,
        "rgba(8, 6, 13, 0.75)"
    );

    shadow.addColorStop(
        1,
        "rgba(8, 6, 13, 0)"
    );

    finalCtx.fillStyle = shadow;

    finalCtx.fillRect(0, 0, w, h);


    // Our names

    finalCtx.textAlign = "center";

    finalCtx.textBaseline = "middle";

    finalCtx.font =
        `italic ${fontSize}px Georgia`;

    finalCtx.fillStyle = "#fff4fa";

    finalCtx.shadowColor = "#ff91ba";

    finalCtx.shadowBlur = 18;

    finalCtx.fillText(

        "David & Jázmin",

        cx,

        cy - 5
    );


    // Infinity symbol

    if (elapsed >= 8) {

        finalCtx.globalAlpha =
            finalEase((elapsed - 8) / 2);

        finalCtx.font =
            `${fontSize * 1.2}px Georgia`;

        finalCtx.fillStyle = "#ffb7d5";

        finalCtx.shadowBlur = 22;

        finalCtx.fillText(

            "∞",

            cx,

            cy + fontSize * 1.15
        );
    }

    finalCtx.restore();
}

// ========================================
// 16.7 MAGICAL CELEBRATION PARTICLES
// ========================================

function createFinalBurst(x, y, amount = 45) {

    if (reducedMotion) return;

    for (let i = 0; i < amount; i++) {

        const angle =
            finalRandom(0, Math.PI * 2);

        const speed =
            finalRandom(25, 150);

        finalBursts.push({

            x,

            y,

            vx: Math.cos(angle) * speed,

            vy: Math.sin(angle) * speed,

            life: 0,

            duration: finalRandom(1.2, 2.8),

            size: finalRandom(6, 15),

            symbol:
                Math.random() < 0.55
                    ? "♡"
                    : "✦",

            color: finalColors[
                Math.floor(
                    Math.random() * finalColors.length
                )
            ]
        });
    }

    if (finalBursts.length > 200) {

        finalBursts.splice(

            0,

            finalBursts.length - 200
        );
    }
}

function drawFinalBursts(delta) {

    for (
        let i = finalBursts.length - 1;
        i >= 0;
        i--
    ) {

        const p = finalBursts[i];

        p.life += delta;

        if (p.life >= p.duration) {

            finalBursts.splice(i, 1);

            continue;
        }

        p.x += p.vx * delta;
        p.y += p.vy * delta;

        p.vx *= Math.pow(0.98, delta * 30);

        p.vy *= Math.pow(0.98, delta * 30);

        finalCtx.globalAlpha =
            1 - p.life / p.duration;

        finalCtx.fillStyle = p.color;

        finalCtx.font =
            `${p.size}px Georgia`;

        finalCtx.textAlign = "center";

        finalCtx.textBaseline = "middle";

        finalCtx.fillText(
            p.symbol, p.x, p.y
        );
    }

    finalCtx.globalAlpha = 1;
}

// ========================================
// 16.8 SHOOTING STARS
// ========================================

function drawFinalShootingStars(delta) {

    if (reducedMotion) return;

    if (
        finalShootingStars.length < 3 &&
        Math.random() < delta * 0.45
    ) {

        finalShootingStars.push({

            x: finalRandom(
                finalWidth * 0.3,
                finalWidth
            ),

            y: finalRandom(
                -20,
                finalHeight * 0.35
            ),

            vx: -finalRandom(150, 260),

            vy: finalRandom(70, 130),

            life: 0,

            duration: finalRandom(0.7, 1.3)
        });
    }

    for (
        let i = finalShootingStars.length - 1;
        i >= 0;
        i--
    ) {

        const s = finalShootingStars[i];

        s.life += delta;

        if (s.life >= s.duration) {

            finalShootingStars.splice(i, 1);

            continue;
        }

        s.x += s.vx * delta;

        s.y += s.vy * delta;

        const opacity =

            Math.sin(
                s.life / s.duration * Math.PI
            );

        const tailX = s.x - s.vx * 0.22;

        const tailY = s.y - s.vy * 0.22;

        const gradient =
            finalCtx.createLinearGradient(

                s.x, s.y,

                tailX, tailY
            );

        gradient.addColorStop(
            0,
            `rgba(255, 244, 250, ${opacity})`
        );

        gradient.addColorStop(
            1,
            "rgba(196, 181, 253, 0)"
        );

        finalCtx.strokeStyle = gradient;

        finalCtx.lineWidth = 1.5;

        finalCtx.beginPath();

        finalCtx.moveTo(s.x, s.y);

        finalCtx.lineTo(tailX, tailY);

        finalCtx.stroke();
    }
}

// ========================================
// 16.9 INTERACTIVE HEART
// ========================================

finalCanvas.addEventListener(
    "pointerdown",
    event => {

        if (currentScene !== 7) return;

        const now = performance.now();

        if (now - finalLastTap < 250) return;

        finalLastTap = now;

        const rect =
            finalCanvas.getBoundingClientRect();

        createFinalBurst(

            event.clientX - rect.left,

            event.clientY - rect.top,

            45
        );

        pop2();
    }
);

// ========================================
// 16.10 ANIMATE THE GRAND FINALE
// ========================================

function animateGrandFinale(timestamp) {

    requestAnimationFrame(animateGrandFinale);

    // Only animate in scene 8

    if (currentScene !== 7) {

        finalWasActive = false;

        return;
    }

    // Initialize every time we enter the finale

    if (!finalWasActive) {

        resizeFinalCanvas();

        generateFinalHeart();

        generateFinalStars();

        finalBursts.length = 0;

        finalShootingStars.length = 0;

        finalMessage.classList.remove("visible");

        finalStartTime = timestamp;

        finalLastFrame = timestamp;

        finalLastTap = -10000;

        finalCelebrated = false;

        finalWasActive = true;
    }

    // Approximately 30 FPS

    if (timestamp - finalLastFrame < 33) return;

    const delta = Math.min(

        (timestamp - finalLastFrame) / 1000,

        0.1
    );

    finalLastFrame = timestamp;

    const elapsed = reducedMotion

        ? 12

        : (timestamp - finalStartTime) / 1000;

    finalCtx.clearRect(

        0, 0,

        finalWidth,

        finalHeight
    );

    drawFinalStars(elapsed);

    drawFinalHeart(elapsed);

    drawFinalNames(elapsed);

    if (elapsed >= 8) {

        drawFinalShootingStars(delta);
    }


    // The final celebration

    if (elapsed >= 10 && !finalCelebrated) {

        finalCelebrated = true;

        createFinalBurst(

            finalWidth / 2,

            finalHeight * 0.47,

            120
        );

        if (!reducedMotion) {

            pop3();
        }

        finalMessage.classList.add("visible");
    }

    drawFinalBursts(delta);
}

// ========================================
// 16.11 INITIALIZE THE GRAND FINALE
// ========================================

window.addEventListener(
    "resize",
    resizeFinalCanvas
);

requestAnimationFrame(animateGrandFinale);

// ========================================
// 17. BUBU & DUDU — INTERACTIVE SOUNDS
// ========================================

const bubuBear = document.querySelector(".tree-bubu");
const bubuSound = new Audio("audio/Bubu.mp3");

bubuSound.volume = 0.9;
bubuSound.preload = "auto";

bubuBear.addEventListener("click", () => {
    bubuSound.pause();
    bubuSound.currentTime = 17.00;
    bubuSound.play().catch(console.error);
});

bubuSound.addEventListener("timeupdate", () => {
    if (bubuSound.currentTime >= 19.50) {
        bubuSound.pause();
    }
});

// 17.2 DUDU — INTERACTIVE SOUND

const duduBear = document.querySelector(".tree-dudu");
const duduSound = new Audio("audio/Dudu.mp3");

duduSound.volume = 0.50;
duduSound.preload = "auto";

duduBear.addEventListener("click", () => {
    duduSound.pause();
    duduSound.currentTime = 13.00;
    duduSound.play().catch(console.error);
});

duduSound.addEventListener("timeupdate", () => {
    if (duduSound.currentTime >= 15.00) {
        duduSound.pause();
    }
});

// 17.3 DUDU & BUBU — HEART EXPLOSION

function createBearHeartBurst(bear) {

    const rect = bear.getBoundingClientRect();

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const colors = [
        "#ff599e",
        "#ff91ba",
        "#ffb7d5",
        "#ffcce5",
        "#fff4fa"
    ];

    for (let i = 0; i < 20; i++) {

        const heart = document.createElement("span");

        heart.className = "bear-heart";
        heart.textContent = Math.random() > 0.5 ? "♡" : "♥";

        const angle = Math.random() * Math.PI * 2;
        const distance = 40 + Math.random() * 100;

        heart.style.left = `${centerX}px`;
        heart.style.top = `${centerY}px`;

        heart.style.fontSize = `${12 + Math.random() * 14}px`;

        heart.style.color =
            colors[Math.floor(Math.random() * colors.length)];

        heart.style.setProperty(
            "--heart-x",
            `${Math.cos(angle) * distance}px`
        );

        heart.style.setProperty(
            "--heart-y",
            `${Math.sin(angle) * distance}px`
        );

        heart.style.setProperty(
            "--heart-rotation",
            `${Math.random() * 100 - 50}deg`
        );

        document.body.appendChild(heart);

        setTimeout(() => heart.remove(), 1500);
    }
}

bubuBear.addEventListener("click", () => {
    createBearHeartBurst(bubuBear);
});

duduBear.addEventListener("click", () => {
    createBearHeartBurst(duduBear);
});

// ========================================
// 17.4 DUDU — LOVE LETTER INTERACTION
// ========================================

letterDudu.addEventListener("click", () => {

    if (currentScene !== 5 || loveLetterOpened) {
        return;
    }

    duduSound.pause();
    duduSound.currentTime = 13.00;
    duduSound.play().catch(console.error);

    if (!reducedMotion) {
        createBearHeartBurst(letterDudu);
    }
});

// ========================================
// 18. DUDU & BUBU — MAGICAL STAR BURST
// ========================================

const constellationBears = document.querySelector(
    ".constellation-bears"
);

function createGoldenStarBurst() {

    if (reducedMotion || currentScene !== 3) return;

    const rect = constellationBears.getBoundingClientRect();

    const centerX = rect.left + rect.width * 0.78;
    const centerY = rect.top + rect.height * 0.73;

    const colors = [
        "#ffda75",
        "#ffd700",
        "#fff0a8",
        "#ffb84d",
        "#fff8dc"
    ];

    const symbols = ["✦", "✧", "★", "⋆"];

    for (let i = 0; i < 25; i++) {

        const star = document.createElement("span");

        star.className = "golden-star-particle";

        star.textContent =
            symbols[Math.floor(Math.random() * symbols.length)];

        const angle = Math.random() * Math.PI * 2;
        const distance = 40 + Math.random() * 110;

        star.style.left = `${centerX}px`;
        star.style.top = `${centerY}px`;

        star.style.fontSize = `${10 + Math.random() * 18}px`;

        star.style.color =
            colors[Math.floor(Math.random() * colors.length)];

        star.style.setProperty(
            "--star-x",
            `${Math.cos(angle) * distance}px`
        );

        star.style.setProperty(
            "--star-y",
            `${Math.sin(angle) * distance}px`
        );

        star.style.setProperty(
            "--star-rotation",
            `${Math.random() * 360 - 180}deg`
        );

        document.body.appendChild(star);

        setTimeout(() => star.remove(), 1500);
    }
}

constellationBears.addEventListener(
    "click",
    createGoldenStarBurst
);

// ========================================
// 18.1 DUDU & BUBU — CUTE LAUGHTER
// ========================================

const constellationLaugh = new Audio("audio/Bubu.mp3");

constellationLaugh.volume = 1.0;
constellationLaugh.preload = "auto";

constellationBears.addEventListener("click", () => {

    if (currentScene !== 3) return;

    constellationLaugh.pause();
    constellationLaugh.currentTime = 13.00;

    constellationLaugh.play().catch(console.error);
});

constellationLaugh.addEventListener("timeupdate", () => {

    if (constellationLaugh.currentTime >= 16.90) {
        constellationLaugh.pause();
    }
});

// ========================================
// 19. INTERACTIVE COUPLES — SCENE 5
// ========================================

const timerBears = document.querySelector(
    ".bears-couple .timer-couple-image"
);

const timerCats = document.querySelector(
    ".cats-couple .timer-couple-image"
);

const pinkHeartColors = [
    "#ff599e",
    "#ff91ba",
    "#ffb7d5",
    "#ffcce5",
    "#fff4fa"
];

const lavenderHeartColors = [
    "#a78bfa",
    "#c4b5fd",
    "#d8b4fe",
    "#e9d5ff",
    "#f3e8ff"
];

// 19.1 HEART PARTICLE EXPLOSION

function createCoupleHeartBurst(couple, colors) {

    if (reducedMotion || currentScene !== 4) return;

    const rect = couple.getBoundingClientRect();

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    for (let i = 0; i < 30; i++) {

        if (document.querySelectorAll(
            ".couple-heart-particle"
        ).length >= 120) break;

        const heart = document.createElement("span");

        heart.className = "couple-heart-particle";
        heart.textContent = Math.random() > 0.5 ? "♥" : "♡";
        heart.setAttribute("aria-hidden", "true");

        const angle = Math.random() * Math.PI * 2;
        const distance = 50 + Math.random() * 130;

        heart.style.left = `${centerX}px`;
        heart.style.top = `${centerY}px`;

        heart.style.fontSize = `${12 + Math.random() * 18}px`;

        heart.style.color =
            colors[Math.floor(Math.random() * colors.length)];

        heart.style.setProperty(
            "--burst-x",
            `${Math.cos(angle) * distance}px`
        );

        heart.style.setProperty(
            "--burst-y",
            `${Math.sin(angle) * distance - 40}px`
        );

        heart.style.setProperty(
            "--burst-rotation",
            `${Math.random() * 120 - 60}deg`
        );

        document.body.appendChild(heart);

        setTimeout(() => heart.remove(), 1800);
    }
}

// 19.2 DUDU & BUBU — KISS SOUND

const duduBubuKiss = new Audio("audio/DuduBubuKiss.mp3");

duduBubuKiss.volume = 1.0;
duduBubuKiss.preload = "auto";

let kissHeartsTriggered = false;

timerBears.addEventListener("click", () => {
    if (currentScene !== 4) return;

    duduBubuKiss.pause();
    duduBubuKiss.currentTime = 0;
    kissHeartsTriggered = false;

    duduBubuKiss.play().catch(console.error);
});

duduBubuKiss.addEventListener("timeupdate", () => {
    if (duduBubuKiss.currentTime >= 1.85 && !kissHeartsTriggered) {
        kissHeartsTriggered = true;

        createCoupleHeartBurst(timerBears, pinkHeartColors);
    }

    if (duduBubuKiss.currentTime >= 3) {
        duduBubuKiss.pause();
    }
});

// 19.3 GOMA & PEACH — MAGICAL SOUND

const gomaPeachMagic = new Audio("audio/GomaPeachMagic.mp3");

gomaPeachMagic.volume = 0.8;
gomaPeachMagic.preload = "auto";

timerCats.addEventListener("click", () => {
    if (currentScene !== 4) return;

    gomaPeachMagic.pause();
    gomaPeachMagic.currentTime = 0;

    gomaPeachMagic.play().catch(console.error);

    createCoupleHeartBurst(timerCats, lavenderHeartColors);
});

gomaPeachMagic.addEventListener("timeupdate", () => {
    if (gomaPeachMagic.currentTime >= 3) {
        gomaPeachMagic.pause();
    }
});

/* 20. DUDU - BOUQUET INTERACTION */

const bouquetDudu = document.getElementById("bouquetDudu");

const bouquetDuduSound = new Audio("audio/Dudu.mp3");
bouquetDuduSound.volume = 0.50;
bouquetDuduSound.preload = "auto";

bouquetDudu.addEventListener("click", () => {
    if (currentScene !== 6) return;

    bouquetDuduSound.pause();
    bouquetDuduSound.currentTime = 21.30;
    bouquetDuduSound.play().catch(console.error);

    if (!reducedMotion) {
    createBearHeartBurst(bouquetDudu);
    createLilyPetalBurst();
    }
});

bouquetDuduSound.addEventListener("timeupdate", () => {
    if (bouquetDuduSound.currentTime >= 22.20) {
        bouquetDuduSound.pause();
    }
});

function createLilyPetalBurst() {
    const rect = bouquetDudu.getBoundingClientRect();

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    for (let i = 0; i < 15; i++) {
        const petal = document.createElement("span");
        petal.className = "lily-petal-particle";

        const angle = Math.random() * Math.PI * 2;
        const distance = 50 + Math.random() * 130;

        petal.style.left = `${centerX}px`;
        petal.style.top = `${centerY}px`;

        petal.style.setProperty(
            "--petal-x",
            `${Math.cos(angle) * distance}px`
        );

        petal.style.setProperty(
            "--petal-y",
            `${Math.sin(angle) * distance - 60}px`
        );

        document.body.appendChild(petal);

        setTimeout(() => petal.remove(), 2200);
    }
}

/* 21. DUDU AND BUBU - FINAL INTERACTION */

const finalBears = document.getElementById("finalBears");

const finalKissSound = new Audio("audio/DuduBubuKiss.mp3");
finalKissSound.volume = 1.0;
finalKissSound.preload = "auto";

function createFinalCelebration() {
    const rect = finalBears.getBoundingClientRect();

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const heartColors = [
        "#ff599e",
        "#ff91ba",
        "#ffb7d5",
        "#a78bfa",
        "#c4b5fd",
        "#e9d5ff"
    ];

    const starColors = [
        "#ffd700",
        "#ffe9a7",
        "#fff4fa",
        "#ffffff"
    ];

    for (let i = 0; i < 60; i++) {
        if (document.querySelectorAll(
            ".final-celebration-particle"
        ).length >= 120) break;

        const particle = document.createElement("span");
        particle.className = "final-celebration-particle";
        particle.setAttribute("aria-hidden", "true");

        const isHeart = i < 40;
        const colors = isHeart ? heartColors : starColors;

        particle.textContent = isHeart
            ? (Math.random() > 0.5 ? "♥" : "♡")
            : (Math.random() > 0.5 ? "✦" : "✧");

        particle.style.color =
            colors[Math.floor(Math.random() * colors.length)];

        particle.style.fontSize = `${12 + Math.random() * 22}px`;

        particle.style.left = `${centerX}px`;
        particle.style.top = `${centerY}px`;

        const angle = Math.random() * Math.PI * 2;
        const distance = 70 + Math.random() * 160;

        particle.style.setProperty(
            "--burst-x",
            `${Math.cos(angle) * distance}px`
        );

        particle.style.setProperty(
            "--burst-y",
            `${Math.sin(angle) * distance - 50}px`
        );

        particle.style.setProperty(
            "--burst-rotation",
            `${Math.random() * 180 - 90}deg`
        );

        document.body.appendChild(particle);

        setTimeout(() => particle.remove(), 2500);
    }
}

finalBears.addEventListener("click", () => {
    if (currentScene !== 7) return;

    finalKissSound.pause();
    finalKissSound.currentTime = 2.00;
    finalKissSound.play().catch(console.error);

    if (!reducedMotion) {
        createFinalCelebration();
    }
});

finalKissSound.addEventListener("timeupdate", () => {
    if (finalKissSound.currentTime >= 3.20) {
        finalKissSound.pause();
    }
});

/* 22. GOMA - HEART INTERACTION */

const heartGoma = document.getElementById("heartGoma");

const heartGomaSound = new Audio("audio/GomaPeachMagic.mp3");
heartGomaSound.volume = 0.8;
heartGomaSound.preload = "auto";

heartGoma.addEventListener("click", () => {
    if (currentScene !== 1) return;

    heartGomaSound.pause();
    heartGomaSound.currentTime = 0;
    heartGomaSound.play().catch(console.error);

    if (!reducedMotion) {
    createGomaHeartBurst();
    }
});

heartGomaSound.addEventListener("timeupdate", () => {
    if (heartGomaSound.currentTime >= 3.00) {
        heartGomaSound.pause();
    }
});

function createGomaHeartBurst() {
    const rect = heartGoma.getBoundingClientRect();

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const colors = [
        "#ff599e",
        "#ff91ba",
        "#ffb7d5",
        "#a78bfa",
        "#c4b5fd",
        "#e9d5ff"
    ];

    for (let i = 0; i < 30; i++) {
        if (document.querySelectorAll(".bear-heart").length >= 120) break;

        const heart = document.createElement("span");
        heart.className = "bear-heart";
        heart.textContent = Math.random() > 0.5 ? "♥" : "♡";
        heart.setAttribute("aria-hidden", "true");

        const angle = Math.random() * Math.PI * 2;
        const distance = 50 + Math.random() * 120;

        heart.style.left = `${centerX}px`;
        heart.style.top = `${centerY}px`;
        heart.style.fontSize = `${12 + Math.random() * 18}px`;
        heart.style.color =
            colors[Math.floor(Math.random() * colors.length)];

        heart.style.setProperty(
            "--heart-x",
            `${Math.cos(angle) * distance}px`
        );

        heart.style.setProperty(
            "--heart-y",
            `${Math.sin(angle) * distance}px`
        );

        heart.style.setProperty(
            "--heart-rotation",
            `${Math.random() * 100 - 50}deg`
        );

        document.body.appendChild(heart);
        setTimeout(() => heart.remove(), 1500);
    }
}